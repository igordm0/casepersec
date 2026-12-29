// Droga do noża: wymieniasz jednego skina na coraz lepsze. Czyste funkcje, testy: tests/ladder.test.mjs
export const EDGE = 0.9; // szansa = EDGE × wartość skina / wartość celu
export const MAX_CHANCE = 0.9;
export const MAX_TRADES = 10;
export const PERK_EVERY = 3;
export const LIFE = 0.3;
export const ENTRY = [0.5, 250]; // wartość skina na start
export const PERKS = {
  polisa: ['Polisa', 'przy wpadce dostajesz 10% wartości skina w kasie'],
  znajomi: ['Znajomości', 'każda szansa większa o 6%'],
  zycie: ['Drugie życie', 'pierwsza wpadka nie kończy drogi: zostajesz ze skinem wartym ok. 30% straconego'],
  nos: ['Nos do okazji', '3 razy możesz poprosić o inne oferty'],
  premia: ['Premia', '3% wartości w kasie po każdej udanej wymianie'],
};
export const TIERS = [
  { id: 'pewna', name: 'Spokojna', mul: 1.2 },
  { id: 'rowna', name: 'Odważna', mul: 1.9 },
  { id: 'ostra', name: 'Szalona', mul: 5 },
];
export const chance = (value, target, perks = []) =>
  Math.min(MAX_CHANCE, Math.max(0.002, ((EDGE * value) / target) * (perks.includes('znajomi') ? 1.06 : 1)));

/** Najbliższy skin do ceny target; pick losuje spośród sąsiadów, żeby oferty się nie powtarzały. */
export function nearest(cands, target, random, taken = new Set(), spread = 14) {
  let a = 0,
    b = cands.length - 1;
  while (a < b) {
    const m = (a + b) >> 1;
    if (cands[m].v < target) a = m + 1;
    else b = m;
  }
  for (let t = 0; t < 40; t++) {
    const c = cands[Math.max(0, Math.min(cands.length - 1, a + Math.floor((random() - 0.4) * (spread + t))))];
    if (c && !taken.has(c.n)) return c;
  }
  return cands[a];
}

/** Trzy oferty i czwarta: skok na najtańszy nóż powyżej wartości skina. */
export function deal(cands, knives, value, random) {
  const taken = new Set(),
    list = TIERS.map((t) => {
      const c = nearest(cands, value * t.mul, random, taken);
      taken.add(c.n);
      return { t: t.id, n: c.n, w: c.w, v: c.v, r: c.r, st: c.st };
    }).filter((o) => o.v > value * 1.02);
  const from = knives.findIndex((k) => k.v > value * 1.3),
    pool = from < 0 ? [] : knives.slice(from, from + 10),
    k = pool[Math.floor(random() * pool.length)];
  if (k) list.push({ t: 'noz', n: k.n, w: k.w, v: k.v, r: k.r, st: k.st });
  return list;
}
export const perkChoice = (owned, random) => {
  const left = Object.keys(PERKS).filter((p) => !owned.includes(p));
  const out = [];
  while (out.length < 3 && left.length) out.push(left.splice(Math.floor(random() * left.length), 1)[0]);
  return out;
};
