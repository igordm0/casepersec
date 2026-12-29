// Nowe gry kasyna: tabele wypłat i szanse. Testy (w tym dokładny zwrot): tests/games.test.mjs
export const RETURN = 0.97;

/* Plinko: 12 rzędów kołków, 13 dołków. Prawdopodobieństwo dołka to dwumian. */
export const ROWS = 12;
export const PLINKO = {
  low: [9, 3, 1.6, 1.3, 1.1, 1, 0.5, 1, 1.1, 1.3, 1.6, 3, 9],
  mid: [28, 10, 4, 1.9, 1.1, 0.6, 0.3, 0.6, 1.1, 1.9, 4, 10, 28],
  high: [160, 23, 7.8, 2, 0.7, 0.2, 0.2, 0.2, 0.7, 2, 7.8, 23, 160],
};
export const binom = (n, k) => {
  let c = 1;
  for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
  return c;
};
export const plinkoReturn = (table) => table.reduce((a, m, k) => a + (m * binom(ROWS, k)) / 2 ** ROWS, 0);
export const plinkoPath = (random) => Array.from({ length: ROWS }, () => (random() < 0.5 ? 0 : 1));

/* Wieża: 8 pięter. Na każdym jest n pól, z czego bad to pułapki. */
export const TOWER = { easy: [4, 1], mid: [3, 1], hard: [2, 1], mad: [3, 2] };
export const FLOORS = 8;
export const towerMul = (mode, floor) => {
  const [n, bad] = TOWER[mode];
  return floor ? RETURN * (n / (n - bad)) ** floor : 1;
};
export const towerTrap = (mode, random) => {
  const [n, bad] = TOWER[mode],
    p = Array.from({ length: n }, (_, i) => i),
    out = [];
  while (out.length < bad) out.push(p.splice(Math.floor(random() * p.length), 1)[0]);
  return out;
};

/* Kości: rzut 0,00–99,99. */
export const diceMul = (chance) => RETURN / (chance / 100);

/* Automat: 3 bębny × 3 rzędy, 5 linii. Symbole to rzadkości: 0 Mil-Spec … 3 Covert, 4 ★ (zastępuje każdy). */
export const REEL = [30, 22, 14, 8, 4]; // wagi symboli
export const LINES = [
  [1, 1, 1],
  [0, 0, 0],
  [2, 2, 2],
  [0, 1, 2],
  [2, 1, 0],
];
export const PAY = [2.6, 6, 18, 70, 550]; // mnożnik stawki na linię za trzy takie same
export const slotSpin = (random) => {
  const sum = REEL.reduce((a, b) => a + b, 0),
    one = () => {
      let x = random() * sum;
      return Math.max(
        0,
        REEL.findIndex((w) => (x -= w) < 0),
      );
    };
  return Array.from({ length: 3 }, () => Array.from({ length: 3 }, one)); // [bęben][rząd]
};
/** Symbol wygrywający na linii albo -1. ★ zastępuje dowolny. */
export const lineWin = (a, b, c) => {
  const s = [a, b, c].filter((x) => x !== 4);
  return !s.length ? 4 : s.every((x) => x === s[0]) ? s[0] : -1;
};
export function slotResult(grid) {
  const wins = [];
  LINES.forEach((l, i) => {
    const s = lineWin(grid[0][l[0]], grid[1][l[1]], grid[2][l[2]]);
    if (s >= 0) wins.push({ line: i, s, x: PAY[s] / LINES.length });
  });
  return { wins, x: wins.reduce((a, w) => a + w.x, 0) };
}
export function slotReturn() {
  const sum = REEL.reduce((a, b) => a + b, 0),
    p = REEL.map((w) => w / sum);
  let r = 0;
  for (let a = 0; a < 5; a++)
    for (let b = 0; b < 5; b++)
      for (let c = 0; c < 5; c++) {
        const s = lineWin(a, b, c);
        if (s >= 0) r += p[a] * p[b] * p[c] * PAY[s];
      }
  return r;
}
