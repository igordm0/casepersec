import assert from 'node:assert/strict';
import test from 'node:test';
import * as G from '../src/logic/gablota.js';

const it = (n, o = {}) => ({ n, r: 0, st: false, f: 0.2, cs: [], ...o });
const bonus = (l, id) => G.sets(l).find((s) => s.id === id).bonus;

test('droższy skin zarabia więcej, ale wartość oddaje coraz wolniej', () => {
  const per = (v) => G.skinRate(v) * 60;
  assert.ok(per(1) > 0.2 && per(1) < 0.5, String(per(1)));
  assert.ok(per(100) > 4 && per(100) < 8, String(per(100)));
  assert.ok(per(1000) > 18 && per(1000) < 35, String(per(1000)));
  assert.ok(per(1000) / 1000 < per(100) / 100);
});
test('gablota daje dużo więcej niż dawne 0,5% wartości na godzinę', () => {
  for (const v of [1, 10, 100, 1000, 5000]) assert.ok(G.skinRate(v) * 3600 > v * 0.005 * 20, String(v));
});
test('zestawy: skrzynka, broń, StatTrak, wyposażenie', () => {
  assert.equal(bonus([it('AK-47 | A', { cs: ['K'] }), it('M4A4 | B', { cs: ['K', 'X'] })], 'case'), 0);
  assert.equal(bonus([it('AK-47 | A', { cs: ['K'] }), it('M4A4 | B', { cs: ['K'] }), it('P90 | C', { cs: ['K'] })], 'case'), 0.3);
  assert.equal(
    bonus(
      ['A', 'B', 'C', 'D', 'E'].map((s) => it('AK-47 | ' + s)),
      'gun',
    ),
    0.6,
  );
  assert.equal(
    bonus(
      ['A', 'B', 'C', 'D'].map((s) => it('AK-47 | ' + s, { st: true })),
      'st',
    ),
    0.3,
  );
  const full = ['Glock-18 | A', 'MP9 | A', 'M4A1-S | A', 'AWP | A', '★ Karambit | A', '★ Sport Gloves | A'].map((n) => it(n));
  assert.equal(bonus(full, 'load'), 1);
  assert.equal(bonus(full.slice(1), 'load'), 0);
  assert.equal(G.setBonus(G.sets([])), 0);
});
test('każda broń z danych gry ma typ albo jest strzelbą/ciężką', async () => {
  const { readFile } = await import('node:fs/promises');
  const d = JSON.parse(await readFile(new URL('../data.json', import.meta.url), 'utf8'));
  const other = new Set();
  for (const n in d.skins) if (n.includes(' | ') && !n.startsWith('Sticker') && G.typeOf(n) < 0) other.add(G.weaponOf(n));
  assert.deepEqual([...other].sort(), ['M249', 'MAG-7', 'Negev', 'Nova', 'Sawed-Off', 'XM1014']);
});
test('zamiana linii: zwrot za linie i ta sama siła ulepszeń', () => {
  const p = [0, 50, 500, 4000, 20000, 100000];
  assert.deepEqual(G.fromLines({ s: [{}, {}, {}], sp: 0, vm: 0 }, p), { refund: 550, light: 0 });
  const r = G.fromLines({ s: [{}], sp: 5, vm: 25 }, p);
  assert.equal(r.refund, 0);
  assert.ok(Math.abs(G.lightMul(r.light) / (1.06 ** 5 * 2) - 1) < 0.04);
  assert.deepEqual(G.fromLines(undefined, p), { refund: 0, light: 0 });
});
test('układanie: nie gorsze niż najdroższe skiny i liczy się szybko', () => {
  const guns = ['AK-47', 'AWP', 'MP9', 'Glock-18', '★ Karambit', '★ Sport Gloves', 'Nova', 'M4A4'];
  const list = Array.from({ length: 600 }, (_, i) =>
    it(`${guns[(i * 7) % 8]} | S${i}`, { cs: ['K' + (i % 9)], st: i % 6 === 0, r: i % 5, rate: G.skinRate(0.1 * 1.012 ** i) }),
  );
  const total = (l) => l.reduce((a, x) => a + x.rate, 0) * (1 + G.setBonus(G.sets(l)));
  const t0 = performance.now(),
    b = G.bestLayout(list, 8);
  assert.ok(performance.now() - t0 < 400, String(performance.now() - t0));
  assert.equal(new Set(b).size, 8);
  const top = [...list].sort((a, x) => x.rate - a.rate).slice(0, 8);
  assert.ok(total(b) > total(top));
  assert.deepEqual(G.bestLayout(list.slice(0, 3), 8).length, 3);
});
