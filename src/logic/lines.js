// Ekonomia linii: czyste funkcje, bez DOM i bez stanu gry. Testy: tests/lines.test.mjs
export const MASTERY = [5, 15, 30, 60, 100, 160, 250, 400, 600, 1000]; // ręczne otwarcia na kolejne poziomy
export const LINE_PRICES = [0, 50, 500, 4000, 20000, 100000];
export const BASE_COST = 2.64; // najtańsza skrzynka z kluczem = punkt odniesienia

export function masteryLevel(opens) {
  let level = 0;
  while (level < MASTERY.length && opens >= MASTERY[level]) level++;
  return level;
}

/** Zarobek jednej linii w $/s (bez gorączki i bonusów czasowych). collection = 0..1 */
export function lineRate({ cost, mastery = 0, stars = 0, collection = 0, speed = 0, price = 0, player = 1 }) {
  return (
    0.03 *
    Math.max(0.01, cost) ** 0.35 *
    (1 + 0.15 * mastery) *
    (1 + collection) *
    (1 + 0.5 * stars) *
    1.06 ** speed *
    (1 + 0.04 * price) *
    player
  );
}

/** Co ile sekund linia wypłaca. */
export const cycleTime = (cost, speed = 0) =>
  Math.max(3, Math.min(12, 3 * (cost / BASE_COST) ** 0.3)) / Math.min(4, 1.06 ** speed);

/** Co ile sekund linia odkłada darmową skrzynkę. */
export const freeCaseTime = (cost, delivery = 0) => (480 * Math.max(0.35, (cost / BASE_COST) ** 0.8)) / (1 + 0.06 * delivery);

export const storageCap = (level = 0) => 10 + 2 * level;
export const freeTotal = (free = {}) => Object.values(free).reduce((sum, n) => sum + n, 0);

/** Dolicza czas do darmowej skrzynki. Zmienia lines.fr (sztuki) i lines.fp (postęp), zwraca liczbę nowych. */
export function accrueFree(lines, name, seconds, everySeconds) {
  lines.fr ||= {};
  lines.fp ||= {};
  const cap = storageCap(lines.ml);
  if (freeTotal(lines.fr) >= cap) return 0;
  let progress = (lines.fp[name] || 0) + seconds / everySeconds,
    added = 0;
  while (progress >= 1 && freeTotal(lines.fr) < cap) {
    progress -= 1;
    lines.fr[name] = (lines.fr[name] || 0) + 1;
    added++;
  }
  lines.fp[name] = Math.min(1, progress);
  return added;
}

/** Plan zakupu ulepszenia. limit = 0 oznacza „ile się da". */
export function bulkPlan({ level, max, cost, growth, limit, money }) {
  if (level >= max) return { n: 0, c: 0, max: true };
  const most = Math.min(max - level, limit || 999);
  let total = 0,
    n = 0,
    next = cost;
  while (n < most) {
    const sum = Math.round((total + next) * 100) / 100;
    if (!limit && n && sum > money) break;
    total = sum;
    n++;
    next *= growth;
    if (!limit && total > money) break;
  }
  return { n, c: total };
}

/** Ile sekund zarobku zaliczyć za nieobecność: pierwsze 10 min w pełni (karta w tle), dalej z przelicznikiem. */
export function awayCredit(secondsAway, capHours, factor, stillOpen = false) {
  const counted = Math.max(0, Math.min(secondsAway, capHours * 3600)),
    full = stillOpen ? Math.min(counted, 600) : 0;
  return { counted, effective: full + (counted - full) * factor };
}
