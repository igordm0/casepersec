/* ===== skiny ===== */
const vanilla = (n) => n.startsWith('★') && !n.includes(' | ');
const isNW = (n) => vanilla(n) || !!(D && D.skins[n] && D.skins[n].nw);
const isSt = (n) => !!(D && D.skins[n] && D.skins[n].k === 'st');
const keyOf = (cs) => {
  const k = cs.key ?? D.key;
  return k ? r2(k * (1 - 0.05 * sk('c3'))) : k;
};
// skrzynki: stała dopłata; pamiątki/kolekcje/kapsuły: dopłata = wzrost średniej wartości dropu ×1,1 (zawsze trochę na minus)
const oneCost = (cs) => {
  const b = boostLvl(),
    base = (cs.price + keyOf(cs)) * (isDay(cs) ? 0.7 : 1);
  if (!b) return r2(base);
  const dsc = 1 - 0.07 * sk('h2');
  if (kindOf(cs) === 'case') return r2(base * (1 + SUR[b] * dsc));
  const e0 = evOf(cs, 0),
    e1 = evOf(cs, b);
  return r2(base * (1 + (e0 > 0 ? (e1 / e0 - 1) * 1.1 * dsc : 0)));
};
const wearOf = (f) => WORD[Math.min(4, WHI.findIndex((h) => f < h) < 0 ? 4 : WHI.findIndex((h) => f < h))];
function floatIn(n, w) {
  const sk = D.skins[n];
  if (w === 'V') return null;
  const i = WORD.indexOf(w);
  let lo = Math.max(WLO[i], sk.min),
    hi = Math.min(WHI[i], sk.max);
  if (lo >= hi) {
    lo = sk.min;
    hi = sk.max;
  }
  return lo + Math.random() * (hi - lo);
}
