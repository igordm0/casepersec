import assert from 'node:assert/strict';
import test from 'node:test';
import * as L from '../src/logic/lines.js';

test('poziom mistrzostwa rośnie dokładnie na progach', () => {
  assert.equal(L.masteryLevel(0), 0);
  assert.equal(L.masteryLevel(4), 0);
  assert.equal(L.masteryLevel(5), 1);
  assert.equal(L.masteryLevel(999), 9);
  assert.equal(L.masteryLevel(1e9), 10);
});
test('linia zarabia mniej, niż kosztuje ręczne otwieranie', () => {
  // maksymalne mistrzostwo i gwiazdki, bez ulepszeń: wciąż poniżej $1/s na skrzynce za $2,64
  const rate = L.lineRate({ cost: 2.64, mastery: 10, stars: 5, collection: 1 });
  assert.ok(rate > 0.1 && rate < 1, String(rate));
  assert.ok(L.lineRate({ cost: 2.64, mastery: 3 }) > L.lineRate({ cost: 2.64, mastery: 2 }));
});
test('darmowe skrzynki nie przekraczają magazynu', () => {
  const s = { ml: 1 };
  L.accrueFree(s, 'A', 1e6, 10);
  assert.equal(L.freeTotal(s.fr), 12);
  assert.equal(L.accrueFree(s, 'A', 1e6, 10), 0);
  assert.ok(s.fp.A <= 1);
});
test('postęp darmowej skrzynki sumuje się z małych kroków', () => {
  const s = { ml: 0 };
  let n = 0;
  for (let i = 0; i < 101; i++) n += L.accrueFree(s, 'A', 1, 10);
  assert.equal(n, 10);
});
test('zakup ulepszeń: ×1, ×10, maks', () => {
  const o = { level: 0, max: 20, cost: 10, growth: 2, money: 75 };
  assert.deepEqual(L.bulkPlan({ ...o, limit: 1 }), { n: 1, c: 10 });
  assert.deepEqual(L.bulkPlan({ ...o, limit: 0 }), { n: 3, c: 70 });
  assert.equal(L.bulkPlan({ ...o, limit: 10 }).n, 10);
  assert.equal(L.bulkPlan({ ...o, limit: 0, money: 0 }).n, 1); // pokazuje cenę następnego
  assert.equal(L.bulkPlan({ ...o, level: 20, limit: 1 }).max, true);
});
test('nieobecność: limit godzin, pełna stawka tylko dla karty w tle', () => {
  assert.deepEqual(L.awayCredit(1e6, 6, 0.5), { counted: 21600, effective: 10800 });
  assert.deepEqual(L.awayCredit(300, 6, 0.5, true), { counted: 300, effective: 300 });
  assert.deepEqual(L.awayCredit(1200, 6, 0.5, true), { counted: 1200, effective: 900 });
  assert.equal(L.awayCredit(-50, 6, 0.5).counted, 0); // cofnięty zegar telefonu
});
