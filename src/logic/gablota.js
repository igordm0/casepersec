// Gablota: ile zarabiają wystawione skiny. Czyste funkcje, testy: tests/gablota.test.mjs
export const SLOT_PRICES = [0, 0, 0, 0, 0, 400, 4000, 30000]; // pięć miejsc na start, trzy do kupienia
export const TYPES = [
  ['pistolet', /^(Glock|USP|P2000|P250|Five|Tec|CZ75|Dual|Desert|R8|Zeus)/],
  ['SMG', /^(MAC|MP|UMP|P90|PP)/],
  ['karabin', /^(AK|M4A|AUG|SG 5|FAMAS|Galil)/],
  ['snajperka', /^(AWP|SSG|SCAR|G3SG1)/],
  ['nóż', /(Knife|Bayonet|Karambit|Daggers)/],
  ['rękawice', /(Gloves|Wraps)/],
];
export const weaponOf = (name) => name.replace('★ ', '').split(' | ')[0].trim();
export const typeOf = (name) => {
  const w = weaponOf(name);
  return TYPES.findIndex(([, re]) => re.test(w));
};

/** Zarobek skina w $/s. Droższy zarabia więcej, ale coraz wolniej, więc tanie też się opłaca wystawić. */
export const skinRate = (value, mastery = 0, stars = 0) =>
  0.0045 * Math.max(0.01, value) ** 0.64 * (1 + 0.05 * mastery + 0.5 * stars);

const most = (list) => {
  const m = new Map();
  for (const k of list) m.set(k, (m.get(k) || 0) + 1);
  let best = [null, 0];
  for (const e of m) if (e[1] > best[1]) best = e;
  return best;
};
const tier = (have, steps) => {
  let bonus = 0,
    next = null;
  for (const [need, b] of steps) {
    if (have >= need) bonus = b;
    else {
      next = need;
      break;
    }
  }
  return { have, bonus, next };
};

/**
 * Zestawy. items: [{ n, r, st, f, cs: [nazwy skrzynek] }]. Premie się dodają.
 * Zwraca listę { id, name, have, need, bonus, max } – także tych jeszcze nieskompletowanych.
 */
export function sets(items) {
  const [caseName, caseN] = most(items.flatMap((i) => [...new Set(i.cs || [])])),
    [weapon, weaponN] = most(items.map((i) => weaponOf(i.n))),
    [rarity, rarityN] = most(items.map((i) => i.r)),
    colors = new Set(items.map((i) => i.r)).size,
    st = items.filter((i) => i.st).length,
    clean = items.filter((i) => i.f != null && i.f < 0.01).length,
    types = new Set(items.map((i) => typeOf(i.n)).filter((t) => t >= 0)).size;
  const row = (id, name, have, steps, key = null) => {
    const t = tier(have, steps);
    return { id, name, key, have, need: t.next ?? steps[steps.length - 1][0], bonus: t.bonus, max: t.next == null };
  };
  return [
    row('load', 'Pełne wyposażenie', types, [[6, 1]]),
    row(
      'case',
      'Jedna skrzynka',
      caseN,
      [
        [3, 0.3],
        [5, 0.8],
      ],
      caseName,
    ),
    row(
      'gun',
      'Jedna broń',
      weaponN,
      [
        [3, 0.25],
        [5, 0.6],
      ],
      weapon,
    ),
    row('st', 'StatTrak™', st, [[4, 0.3]]),
    row('mix', 'Wszystkie kolory', Math.min(5, colors), [[5, 0.4]]),
    row('tone', 'Jeden kolor', rarityN, [[5, 0.3]], rarity),
    row('new', 'Prosto z fabryki', clean, [[2, 0.25]]),
  ];
}
export const setBonus = (list) => list.reduce((a, s) => a + s.bonus, 0);
/** Podświetlenie: +6% za poziom. */
export const lightMul = (level) => 1.06 ** level;
/** Darmowa dostawa: co ile sekund wpada skrzynka. */
export const deliveryTime = (level) => 540 / (1 + 0.06 * level);

/** Linie (0.39–0.41) → gablota. Zwraca kwotę zwrotu i poziom podświetlenia o tej samej sile. */
export function fromLines(lines, linePrices) {
  const extra = Math.max(0, (lines?.s?.length || 1) - 1);
  let refund = 0;
  for (let i = 1; i <= extra; i++) refund += linePrices[i] || 0;
  const power = 1.06 ** (lines?.sp | 0) * (1 + 0.04 * (lines?.vm | 0));
  return { refund, light: Math.min(60, Math.round(Math.log(power) / Math.log(1.06))) };
}

/**
 * Najlepszy układ gabloty. list: skiny z polem rate (zarobek bez premii). Zwraca wybrane elementy.
 * Punkty startowe to najdroższe skiny i każdy możliwy zestaw, potem zamiany po jednym skinie, dopóki pomagają.
 */
export function bestLayout(list, slots) {
  const all = [...list].sort((a, b) => b.rate - a.rate);
  if (all.length <= slots) return all;
  const total = (l) => l.reduce((a, i) => a + i.rate, 0) * (1 + setBonus(sets(l)));
  const fill = (seed) => {
    const out = [...new Set(seed)].slice(0, slots);
    for (const i of all) {
      if (out.length >= slots) break;
      if (!out.includes(i)) out.push(i);
    }
    return out;
  };
  const group = (key) => {
    const m = new Map();
    for (const i of all) for (const k of [].concat(key(i))) if (k != null) m.set(k, [...(m.get(k) || []), i]);
    return [...m.values()].filter((g) => g.length >= 3).sort((a, b) => b[0].rate - a[0].rate);
  };
  const byType = TYPES.map((_, t) => all.find((i) => typeOf(i.n) === t)).filter(Boolean),
    seeds = [
      [],
      byType,
      all.filter((i) => i.st).slice(0, 4),
      ...group((i) => i.cs)
        .slice(0, 12)
        .flatMap((g) => [g.slice(0, 3), g.slice(0, 5)]),
      ...group((i) => weaponOf(i.n))
        .slice(0, 12)
        .flatMap((g) => [g.slice(0, 3), g.slice(0, 5)]),
    ].map(fill);
  seeds.sort((a, b) => total(b) - total(a));
  const pool = [...new Set([...all.slice(0, 40), ...seeds.slice(0, 4).flat(), ...byType])];
  let best = seeds[0],
    bestT = total(best);
  for (let round = 0; round < 6; round++) {
    let better = null;
    for (let k = 0; k < best.length; k++)
      for (const c of pool) {
        if (best.includes(c)) continue;
        const next = best.slice();
        next[k] = c;
        const t = total(next);
        if (t > bestT + 1e-9) {
          bestT = t;
          better = next;
        }
      }
    if (!better) break;
    best = better;
  }
  return best;
}
