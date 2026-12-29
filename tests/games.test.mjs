import assert from 'node:assert/strict';
import test from 'node:test';
import * as G from '../src/logic/games.js';
import { rng } from '../src/logic/market.js';

test('plinko: dołki symetryczne, zwrot 96–98%', () => {
  for (const [k, t] of Object.entries(G.PLINKO)) {
    assert.equal(t.length, G.ROWS + 1);
    assert.deepEqual(t, [...t].reverse());
    const r = G.plinkoReturn(t);
    assert.ok(r > 0.96 && r < 0.985, `${k} ${r}`);
  }
});
test('automat: zwrot policzony dokładnie i w symulacji', () => {
  const r = G.slotReturn();
  assert.ok(r > 0.955 && r < 0.985, String(r));
  const rnd = rng(3);
  let s = 0;
  for (let i = 0; i < 4e5; i++) s += G.slotResult(G.slotSpin(rnd)).x;
  assert.ok(Math.abs(s / 4e5 - r) < 0.05, String(s / 4e5));
});
test('automat: ★ zastępuje inne symbole', () => {
  assert.equal(G.lineWin(2, 4, 2), 2);
  assert.equal(G.lineWin(4, 4, 4), 4);
  assert.equal(G.lineWin(1, 4, 2), -1);
});
test('wieża i kości: zwrot 97% na każdym kroku', () => {
  for (const [m, [n, bad]] of Object.entries(G.TOWER))
    for (let f = 1; f <= G.FLOORS; f++) assert.ok(Math.abs(G.towerMul(m, f) * ((n - bad) / n) ** f - 0.97) < 1e-9);
  assert.equal(G.towerTrap('mad', rng(1)).length, 2);
  for (const c of [2, 50, 95]) assert.ok(Math.abs(G.diceMul(c) * (c / 100) - 0.97) < 1e-9);
});
