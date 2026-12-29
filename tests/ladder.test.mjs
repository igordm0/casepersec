import assert from 'node:assert/strict';
import test from 'node:test';
import * as L from '../src/logic/ladder.js';
import { rng } from '../src/logic/market.js';

const cands = Array.from({ length: 4000 }, (_, i) => ({
    n: `B${i % 700} | S${i}`,
    w: 'FT',
    v: 0.03 * 1.0032 ** i,
    r: i % 5,
    st: false,
  })),
  knives = Array.from({ length: 300 }, (_, i) => ({ n: `★ N${i} | S`, w: 'FN', v: 60 * 1.012 ** i, r: 4, st: false }));

test('oferty: trzy stopnie ryzyka i skok na nóż', () => {
  const r = rng(5);
  for (const v of [1, 10, 80, 400]) {
    const d = L.deal(cands, knives, v, r);
    assert.deepEqual(
      d.map((o) => o.t),
      ['pewna', 'rowna', 'ostra', 'noz'],
    );
    assert.ok(d[0].v < d[1].v && d[1].v < d[2].v);
    assert.ok(d[3].v > v);
    assert.equal(new Set(d.slice(0, 3).map((o) => o.n)).size, 3);
  }
});
test('szansa maleje z ceną celu, a pojedyncza wymiana nigdy nie jest na plus', () => {
  assert.ok(L.chance(10, 12) > L.chance(10, 20));
  for (const m of [1.05, 1.2, 1.9, 5, 60]) assert.ok(L.chance(1, m) * m <= 0.96, String(m));
  assert.ok(L.chance(1, 1.01, Object.keys(L.PERKS)) <= L.MAX_CHANCE);
});
test('umiejętności: trzy do wyboru, bez powtórek', () => {
  const c = L.perkChoice(['polisa', 'nos'], rng(1));
  assert.equal(c.length, 3);
  assert.ok(!c.includes('polisa') && !c.includes('nos'));
  assert.equal(L.perkChoice(Object.keys(L.PERKS), rng(1)).length, 0);
});
test('zwykła gra nie zarabia w nieskończoność', () => {
  const r = rng(77);
  let sum = 0;
  const N = 20000;
  for (let i = 0; i < N; i++) {
    let v = 1,
      perks = [],
      cash = 0;
    for (let s = 1; s <= L.MAX_TRADES; s++) {
      const m = [1.2, 1.9][s % 2];
      if (r() >= L.chance(1, m, perks)) {
        if (perks.includes('polisa')) cash += v * 0.1;
        v = 0;
        break;
      }
      v *= m;
      if (perks.includes('premia')) cash += v * 0.03;
      if (s % L.PERK_EVERY === 0) perks.push(L.perkChoice(perks, r)[0]);
      if (v >= 4) break;
    }
    sum += v + cash;
  }
  assert.ok(sum / N < 1.02, String(sum / N));
});
