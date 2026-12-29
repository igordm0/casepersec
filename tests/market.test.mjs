import assert from 'node:assert/strict';
import test from 'node:test';
import * as M from '../src/logic/market.js';

const T = 1.8e12,
  cands = Array.from({ length: 4000 }, (_, i) => ({
    n: `B${i % 700} | S${i}`,
    w: 'FT',
    v: 0.03 * 1.0032 ** i,
    r: i % 5,
    st: false,
  }));

test('kurs trzyma się widełek, zmienia się płynnie i jest taki sam u wszystkich', () => {
  for (let i = 0; i < 200; i++) {
    const a = M.course('skin' + i, T + i * 1e7),
      b = M.course('skin' + i, T + i * 1e7 + 6e4);
    assert.ok(a >= M.LOW && a <= M.HIGH);
    assert.ok(Math.abs(a - b) < 0.03, `skok ${a} ${b}`);
    assert.equal(a, M.course('skin' + i, T + i * 1e7));
  }
  assert.equal(M.chart('x', T).at(-1), M.course('x', T));
});
test('okazje: osiem różnych skinów, jedna w promocji, nowe co 20 minut', () => {
  const a = M.offers(cands, T);
  assert.equal(a.list.length, 8);
  assert.equal(new Set(a.list.map((o) => o.n)).size, 8);
  assert.equal(a.list.filter((o) => o.hot).length, 1);
  assert.ok(a.list.every((o) => o.hot || o.k >= M.FLOOR));
  assert.deepEqual(M.offers(cands, a.ends - 1).list, a.list);
  assert.notDeepEqual(M.offers(cands, a.ends).list, a.list);
});
test('kupno i natychmiastowa sprzedaż nigdy nie zarabia', () => {
  for (let k = 0; k < 300; k++) {
    const o = M.offers(cands, T + k * M.OFFER_MS);
    for (const x of o.list) if (!x.hot) assert.ok(M.course(x.n, T + k * M.OFFER_MS) * M.SELL_FEE <= x.k + 1e-9);
  }
});
test('zlecenia pasują do właściwych skinów', () => {
  const o = { kind: 'buy', gun: 'AWP', min: 3, pay: 1.3 };
  assert.ok(M.fitsOrder(o, { n: 'AWP | X', r: 1 }));
  assert.ok(!M.fitsOrder(o, { n: 'AWP | X', r: 0 }));
  assert.ok(!M.fitsOrder(o, { n: 'AK-47 | X', r: 3 }));
  for (let k = 0; k < 100; k++) {
    const l = M.orders(T + k * M.ORDER_MS).list;
    assert.equal(l.length, 3);
    assert.equal(l[2].kind, 'swap');
  }
});
