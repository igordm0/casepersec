// Rynek: kursy skinów i zlecenia. Wszystko wynika z nazwy i czasu, więc cała ekipa widzi to samo. Testy: tests/market.test.mjs
export const OFFER_MS = 20 * 6e4; // co ile zmieniają się okazje
export const ORDER_MS = 3 * 36e5; // co ile zmieniają się zlecenia
export const SELL_FEE = 0.92;
export const LOW = 0.8;
export const HIGH = 1.25;
export const FLOOR = 0.88; // taniej rynek nie sprzedaje, inaczej opłacałoby się kupować tylko pod upgrader

export const hash = (text) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const at = (seed, i) => rng((seed ^ Math.imul(i, 0x9e3779b1)) >>> 0)();
const noise = (seed, x) => {
  const i = Math.floor(x),
    f = x - i,
    k = f * f * (3 - 2 * f);
  return at(seed, i) * (1 - k) + at(seed, i + 1) * k;
};

/** Kurs skina: 0,8–1,25 ceny katalogowej. Fale: doba, 5 godzin i 50 minut. */
export function course(name, time) {
  const s = hash(name),
    x = 0.5 * noise(s, time / 864e5) + 0.33 * noise(s + 1, time / 18e6) + 0.17 * noise(s + 2, time / 3e6),
    spread = Math.max(0, Math.min(1, (x - 0.5) * 1.9 + 0.5));
  return LOW + (HIGH - LOW) * spread;
}
export function chart(name, time, hours = 24, points = 48) {
  return Array.from({ length: points }, (_, i) => course(name, time - ((points - 1 - i) / (points - 1)) * hours * 36e5));
}

/** Okazje: count skinów z listy cands ([{ n, w, v, r, st }] rosnąco po cenie), jeden w promocji. */
export function offers(cands, time, count = 8) {
  const id = Math.floor(time / OFFER_MS),
    r = rng(hash('okazje' + id)),
    out = [],
    seen = new Set();
  const lo = cands.findIndex((c) => c.v >= 0.5),
    span = Math.log(4000 / 0.5);
  for (let guard = 0; out.length < count && guard < 400; guard++) {
    const target = 0.5 * Math.exp(((out.length + r()) / count) * span);
    let a = lo,
      b = cands.length - 1;
    while (a < b) {
      const m = (a + b) >> 1;
      if (cands[m].v < target) a = m + 1;
      else b = m;
    }
    const c = cands[Math.min(cands.length - 1, a + Math.floor(r() * 12))];
    if (!c || seen.has(c.n)) continue;
    seen.add(c.n);
    out.push({ ...c, id: id + ':' + out.length });
  }
  const hot = Math.floor(r() * out.length);
  out.forEach((o, i) => {
    o.k = i === hot ? 0.85 : Math.max(FLOOR, course(o.n, id * OFFER_MS));
    o.hot = i === hot;
    o.price = Math.max(0.03, Math.round(o.v * o.k * 100) / 100);
  });
  return { id, ends: (id + 1) * OFFER_MS, list: out };
}

const GUNS = [
  'AK-47',
  'AWP',
  'M4A4',
  'M4A1-S',
  'Desert Eagle',
  'USP-S',
  'Glock-18',
  'P250',
  'MP9',
  'MAC-10',
  'UMP-45',
  'P90',
  'FAMAS',
  'Galil AR',
  'SSG 08',
  'Five-SeveN',
  'Tec-9',
  'MP7',
  'Nova',
  'XM1014',
];
/** Kolejność rzadkości w danych gry: 0..4 = Mil-Spec..★, 5 i 6 = Consumer, Industrial. */
export const rank = (r) => [2, 3, 4, 5, 6, 0, 1][r] ?? 0;
/**
 * Zlecenia: trzy naraz. kind 'buy' płaci mnożnik ceny za jednego skina, 'swap' daje skina o rzadkość wyżej za kilka sztuk.
 */
export function orders(time) {
  const id = Math.floor(time / ORDER_MS),
    r = rng(hash('zlecenia' + id)),
    gun = () => GUNS[Math.floor(r() * GUNS.length)],
    g1 = gun();
  let g2 = gun();
  while (g2 === g1) g2 = gun();
  return {
    id,
    ends: (id + 1) * ORDER_MS,
    list: [
      { id: id + ':0', kind: 'buy', gun: g1, min: 0, pay: 1.4 },
      r() < 0.5
        ? { id: id + ':1', kind: 'buy', gun: g2, min: 3, pay: 1.35 }
        : { id: id + ':1', kind: 'buy', gun: null, min: 4, st: r() < 0.4, pay: 1.3 },
      { id: id + ':2', kind: 'swap', need: 4, from: r() < 0.6 ? 0 : 1 },
    ],
  };
}
export const fitsOrder = (o, it) =>
  o.kind === 'swap' ? it.r === o.from : (!o.gun || it.n.startsWith(o.gun + ' | ')) && rank(it.r) >= o.min && (!o.st || !!it.st);
