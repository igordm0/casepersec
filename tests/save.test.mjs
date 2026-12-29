import assert from 'node:assert/strict';
import test from 'node:test';
import * as Save from '../src/logic/save.js';

const base = () => ({
  money: 0,
  cl: 0,
  al: 0,
  cr: 0,
  lvl: 1,
  xp: 0,
  opened: 0,
  clicks: 0,
  inv: [],
  uid: 1,
  got: {},
  st: { won: 0, lost: 0 },
});

test('dobry zapis przechodzi bez zmian', () => {
  const s = { ...base(), money: 12.5, inv: [{ id: 1, n: 'A' }], uid: 2, cdone: {}, ach: {}, unl: {}, daily: {} };
  const before = JSON.stringify(s);
  assert.deepEqual(Save.repairSave(s, base()), []);
  assert.equal(JSON.stringify(s), before);
});
test('NaN, null i zły typ wracają do bezpiecznych wartości', () => {
  const s = { ...base(), money: NaN, xp: null, st: { won: NaN, lost: 3 }, inv: 'x', got: [] };
  const fixed = Save.repairSave(s, base());
  assert.equal(s.money, 0);
  assert.equal(s.xp, 0);
  assert.deepEqual(s.st, { won: 0, lost: 3 });
  assert.deepEqual(s.inv, []);
  assert.deepEqual(s.got, {});
  assert.ok(fixed.includes('money') && fixed.includes('st.won'));
});
test('powtórzone id skinów dostają nowe numery, żaden skin nie znika', () => {
  const s = { ...base(), uid: 3, inv: [{ id: 1, n: 'A' }, { id: 1, n: 'B' }, { id: 7, n: 'C' }, null] };
  Save.repairSave(s, base());
  assert.equal(s.inv.length, 3);
  assert.equal(new Set(s.inv.map((i) => i.id)).size, 3);
  assert.ok(s.uid > 7);
});
test('drużyna z 0.38 zamienia się na linie raz', () => {
  const s = {
    ...base(),
    opened: 100,
    f: { t: 5e5, pt: 9, r: { off: 2 }, pk: 4 },
    cst: { X: { o: 40 }, Y: { o: 5 }, Stara: { o: 9 } },
  };
  const r = Save.migrateLines(s, (n) => n !== 'Stara');
  assert.ok(r.fromTeam.cash > 0 && r.fromTeam.cash <= 20000);
  assert.equal(s.f, undefined);
  assert.deepEqual(s.ln.m, { X: 40, Y: 5 });
  assert.equal(s.ln.of, 2);
  assert.equal(s.opened, 100);
  assert.equal(
    Save.migrateLines(s, () => true),
    null,
  );
});
test('linie z 0.39: licznik automatycznych otwarć znika, ulepszenia zostają', () => {
  const s = {
    ...base(),
    opened: 500,
    ln: {
      s: [
        { c: 'X', p: 0.4 },
        { c: '', p: 0 },
      ],
      sp: 3,
      n: 120,
      m: { X: 160 },
      st: { X: 2 },
    },
    cst: { X: { o: 40 } },
  };
  assert.ok(Save.migrateLines(s, () => true).fromOldLines);
  assert.equal(s.opened, 380);
  assert.deepEqual(s.ln.m, { X: 40 });
  assert.equal(s.ln.sp, 3);
  assert.equal(s.ln.st.X, 2);
  assert.equal(s.ln.s.length, 2);
});
test('kopie: rzadko, najwyżej trzy, ta sprzed konfliktu zostaje', () => {
  const h = 36e5;
  let l = Save.pushBackup(null, { t: 1, data: 'a' }, 6 * h);
  l = Save.pushBackup(l, { t: h, data: 'b' }, 6 * h);
  assert.equal(l.length, 1);
  l = Save.pushBackup(l, { t: h, why: 'konto', data: 'k' }, 6 * h);
  for (let i = 1; i < 6; i++) l = Save.pushBackup(l, { t: i * 7 * h, data: 'n' + i }, 6 * h);
  assert.deepEqual(
    l.map((b) => b.data),
    ['n5', 'n4', 'k'],
  );
});
test('dane od innych graczy nie wniosą HTML', () => {
  const ts = new (class Timestamp {})();
  const o = Save.cleanRemote({
    nick: '<img src=x onerror=alert(1)>',
    st: { pr: '"><b>' },
    sr: [{ n: "AWP | Man-o'-war", v: NaN }],
    t: ts,
  });
  assert.ok(!/[<>"]/.test(JSON.stringify([o.nick, o.st.pr]).replace(/["[\],]/g, '')));
  assert.equal(o.sr[0].n, "AWP | Man-o'-war");
  assert.equal(o.sr[0].v, 0);
  assert.equal(o.t, ts);
});
test('linie z 0.41 zamieniają się w gablotę raz, mistrzostwo i darmowe skrzynki zostają', () => {
  const s = {
    ...base(),
    ln: {
      v: 2,
      mg: 1,
      s: [
        { c: 'X', p: 0.5 },
        { c: '', p: 0 },
      ],
      sp: 4,
      vm: 0,
      ml: 3,
      m: { X: 77 },
      st: { X: 1 },
      fr: { X: 2 },
      fp: {},
    },
    ev: { boss: { id: 1, d: 320, cl: { 0: 1 } }, pb: null },
  };
  const conv = () => ({ refund: 50, light: 4 });
  assert.deepEqual(Save.migrateGablota(s, conv), { refund: 50, light: 4, levels: 2 });
  assert.equal(s.gl.l, 4);
  assert.deepEqual([s.ln.v, s.ln.m.X, s.ln.st.X, s.ln.fr.X, s.ln.ml], [3, 77, 1, 2, 3]);
  assert.equal(s.ev.boss, null);
  assert.equal(Save.migrateGablota(s, conv), null);
  assert.equal(
    Save.migrateLines(s, () => true),
    null,
  );
  assert.equal(s.ln.m.X, 77);
});
