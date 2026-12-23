/* ===== profil: poziom, nagroda dnia, osiągnięcia ===== */
const ACH = [
  ['first', '📦', 'Pierwsza skrzynka', 'Otwórz skrzynkę', 1],
  ['c100', '🗃️', 'Kolekcjoner', 'Otwórz 100 skrzynek', 25],
  ['c500', '🏭', 'Fabryka skrzynek', 'Otwórz 500 skrzynek', 100],
  ['pink', '💗', 'Różowo', 'Wylosuj Classified', 3],
  ['red', '🔴', 'Czerwień', 'Wylosuj Covert', 10],
  ['knife', '🔪', '★ Złoty strzał', 'Wylosuj nóż lub rękawice', 100],
  ['st', '📟', 'StatTrak™', 'Zdobądź StatTrak™', 3],
  ['fn', '💎', 'Fabrycznie nowy', 'Float poniżej 0.01', 20],
  ['bs', '🧱', 'Złom', 'Float powyżej 0.99', 10],
  ['con', '📜', 'Kontraktor', 'Podpisz kontrakt', 5],
  ['conK', '🗡️', 'Kosa z kontraktu', 'Kontrakt na ★', 75],
  ['upg', '⬆️', 'Upgrade', 'Udany upgrade', 5],
  ['upgL', '🍀', 'Farciarz', 'Upgrade z szansą poniżej 10%', 30],
  ['cr10', '🚀', 'Na księżyc', 'Wypłać crash ×10', 30],
  ['green', '🟢', 'Zielone!', 'Traf zielone w ruletce', 20],
  ['jack', '💰', 'Jackpot', 'Wygraj jackpot', 10],
  ['bj21', '🃏', 'Oczko', 'Trafij blackjacka z ręki', 10],
  ['k1', '💵', 'Tysiącznik', 'Konto warte $1 000', 50],
  ['clk', '👆', 'Klikacz', '10 000 kliknięć', 20],
  ['d7', '📅', 'Tydzień z rzędu', '7 dni nagrody pod rząd', 15],
  ['lvl10', '⭐', 'Weteran', 'Poziom 10', 25],
];
const ROM = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
  'XIII',
  'XIV',
  'XV',
  'XVI',
  'XVII',
  'XVIII',
];
const T = (S) => S.st;
// [id, ikona, nazwa, opis(goal), getter, progi, bazowa nagroda]
const FAM = [
  ['lnfo', '🎁', 'Darmocha', (g) => `Otwórz ${nf(g)} darmowych skrzynek`, () => L_().fo | 0, [1, 10, 50, 200, 1000, 5000], 3],
  ['lnl', '🧰', 'Park linii', (g) => `Miej ${nf(g)} linie`, () => L_().s.length, [2, 3, 4, 5, 6], 8],
  [
    'lnm',
    '🎓',
    'Mistrz skrzynek',
    (g) => `Zdobądź łącznie ${nf(g)} poziomów mistrzostwa`,
    () => lmAll(),
    [5, 20, 50, 100, 200, 400, 800],
    5,
  ],
  [
    'lns',
    '⭐',
    'Gwiazdor',
    (g) => `Zdobądź ${nf(g)} gwiazdek`,
    () => Object.values(L_().st).reduce((a, x) => a + x, 0),
    [1, 5, 20, 50, 100],
    20,
  ],
  ['lnf', '🔥', 'Gorączka', (g) => `Odpal gorączkę ${nf(g)} razy`, () => L_().fv, [1, 10, 50, 200, 1000], 3],
  ['fbg', '🎁', 'Złoty refleks', (g) => `Złap ${nf(g)} złotych paczek`, () => L_().pk, [1, 10, 50, 200, 1000], 4],
  [
    'op',
    '📦',
    'Otwieracz',
    (g) => `Otwórz ${nf(g)} skrzynek`,
    () => S.opened,
    [1, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000],
    1,
  ],
  ['ock', '🧰', 'Klasyk', (g) => `Otwórz ${nf(g)} skrzynek z bronią`, () => T(S).oCase, [10, 100, 500, 1000, 5000, 20000], 2],
  ['ost', '🏷️', 'Naklejkarz', (g) => `Otwórz ${nf(g)} kapsuł z naklejkami`, () => T(S).oSt, [10, 50, 250, 1000, 5000], 2],
  ['osv', '🏆', 'Pamiątkarz', (g) => `Otwórz ${nf(g)} pakietów pamiątkowych`, () => T(S).oSv, [5, 25, 100, 500, 2000], 3],
  ['ocl', '🗂️', 'Archiwista', (g) => `Otwórz ${nf(g)} kolekcji`, () => T(S).oCol, [10, 50, 250, 1000, 5000], 2],
  ['kn', '🔪', 'Nożownik', (g) => `Wylosuj ${nf(g)} ★ ze skrzynek`, () => T(S).knives, [1, 3, 5, 10, 25, 50, 100, 250], 60],
  ['cv', '🔴', 'Czerwona seria', (g) => `Wylosuj ${nf(g)} Covert`, () => T(S).cov, [1, 5, 10, 25, 50, 100, 250, 500, 1000], 8],
  ['std', '📟', 'Licznik', (g) => `Wylosuj ${nf(g)} StatTrak™`, () => T(S).stD, [1, 10, 50, 100, 500, 1000], 3],
  ['dry', '🥶', 'Pechowiec', (g) => `${nf(g)} skrzynek z rzędu bez ★`, () => T(S).maxDry, [100, 250, 500, 1000, 2000, 5000], 15],
  ['dryc', '🧊', 'Szara strefa', (g) => `${nf(g)} dropów z rzędu bez czerwonego`, () => T(S).maxDryC, [100, 250, 500, 1000], 10],
  [
    'wo',
    '💵',
    'Majątek',
    (g) => `Konto warte ${fm(g)}`,
    () => worth(),
    [100, 500, 1000, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1e6, 1e7],
    5,
  ],
  [
    'bd',
    '💎',
    'Łowca',
    (g) => `Pojedynczy drop wart ${fm(g)}`,
    () => (S.best ? S.best.v : 0),
    [10, 50, 100, 500, 1000, 5000, 10000, 50000],
    5,
  ],
  ['lv', '⭐', 'Weteran', (g) => `Poziom ${g}`, () => S.lvl, [5, 10, 15, 20, 25, 30, 35, 40, 50, 60, 75, 100, 150, 200], 4],
  [
    'clk',
    '👆',
    'Klikacz',
    (g) => `${nf(g)} kliknięć`,
    () => S.clicks,
    [100, 1000, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1e6],
    2,
  ],
  ['crt', '💥', 'Krytyk', (g) => `${nf(g)} trafień krytycznych`, () => T(S).crits, [10, 100, 1000, 5000, 20000], 3],
  ['cm', '🪙', 'Robotnik', (g) => `Zarób ${fm(g)} klikaniem`, () => T(S).clkM, [10, 100, 1000, 10000, 100000], 4],
  ['ucl', '🖱️', 'Mocny palec', (g) => `Ulepszenie kliku poz. ${g}`, () => S.cl, [5, 10, 20, 30, 40, 50], 4],
  ['ual', '🤖', 'Bez wysiłku', (g) => `Auto-klikacz poz. ${g}`, () => S.al, [5, 10, 20, 30, 40, 50], 4],
  ['ct', '📜', 'Kontraktor', (g) => `Podpisz ${nf(g)} kontraktów`, () => T(S).contracts, [1, 10, 25, 50, 100, 250, 500, 1000], 4],
  ['ctk', '🗡️', 'Alchemik', (g) => `${nf(g)} ★ z kontraktów`, () => T(S).conK, [1, 3, 10, 25], 80],
  ['up', '⬆️', 'Ryzykant', (g) => `${nf(g)} udanych upgrade'ów`, () => T(S).upW, [1, 10, 25, 50, 100, 250, 500], 4],
  ['upa', '🎰', 'Upgrader', (g) => `${nf(g)} prób upgrade'u`, () => T(S).upgrades, [10, 50, 100, 500, 1000], 3],
  ['bt', '🎲', 'Hazardzista', (g) => `${nf(g)} zakładów w kasynie`, () => T(S).bets, [10, 50, 100, 500, 1000, 5000, 10000], 3],
  ['cw', '🏦', 'Wygrany', (g) => `Wygraj łącznie ${fm(g)} w kasynie`, () => T(S).casOut, [100, 1000, 10000, 100000, 1e6], 6],
  ['cb', '🚀', 'Astronauta', (g) => `Wypłać crash ×${g}`, () => T(S).crBest, [2, 5, 10, 25, 50, 100], 5],
  ['bjh', '🃏', 'Krupier', (g) => `Zagraj ${nf(g)} rozdań blackjacka`, () => T(S).bjH, [10, 100, 500, 1000, 5000], 3],
  ['bjb', '♠️', 'Oczko', (g) => `Traf ${nf(g)} blackjacków`, () => T(S).bj21, [1, 10, 50, 100], 6],
  ['jw', '💰', 'Jackpot', (g) => `Wygraj ${nf(g)} jackpotów`, () => T(S).jackW, [1, 5, 25, 100, 250], 8],
  ['rg', '🟢', 'Zielony', (g) => `Traf zielone ${nf(g)} razy`, () => T(S).rouG, [1, 5, 25, 100], 10],
  ['sp', '💸', 'Inwestor', (g) => `Wydaj ${fm(g)} na skrzynki`, () => T(S).spent, [100, 1000, 10000, 100000, 1e6, 1e7], 5],
  ['sd', '🛒', 'Handlarz', (g) => `Sprzedaj skiny za ${fm(g)}`, () => T(S).sold, [100, 1000, 10000, 100000, 1e6], 5],
  [
    'uq',
    '🎒',
    'Kolekcjoner',
    (g) => `Zdobądź ${nf(g)} różnych skinów`,
    () => Object.keys(S.got).length,
    [25, 50, 100, 250, 500, 1000, 2000, 3000],
    5,
  ],
  [
    'cd',
    '📚',
    'Komplet',
    (g) => `Ukończ ${nf(g)} kolekcji`,
    () => Object.keys(S.cdone).length,
    [1, 3, 5, 10, 20, 40, 80, 120],
    15,
  ],
  ['md', '🎯', 'Misjonarz', (g) => `Wykonaj ${nf(g)} misji`, () => T(S).misD, [10, 50, 100, 250, 500, 1000, 2500], 5],
  ['ds', '📅', 'Wierny', (g) => `${nf(g)} dni nagrody z rzędu`, () => T(S).maxStreak, [3, 7, 14, 30, 60, 100, 180, 365], 5],
  ['pt', '⏱️', 'Maniak', (g) => `Graj łącznie ${g} h`, () => T(S).play / 3600, [1, 5, 10, 24, 50, 100, 250, 500, 1000], 6],
  [
    'ac',
    '🏅',
    'Łowca trofeów',
    (g) => `Zdobądź ${nf(g)} osiągnięć`,
    () => Object.keys(S.ach).length,
    [10, 25, 50, 100, 150, 200, 250],
    10,
  ],
];
const ACHT = [];
ACH.forEach((a) => {
  a[4] = r2(a[4] * 2);
  a[5] = 0;
});
FAM.forEach(([k, ico, nm, desc, get, goals, base]) =>
  goals.forEach((g, i) => {
    const id = `t_${k}${i}`,
      rew = r2(base * 1.5 * Math.pow(2.2, i));
    ACH.push([id, ico, `${nm} ${ROM[i]}`, desc(g), rew, 0]);
    ACHT.push({ id, k, i, get, g });
  }),
);
RANKS.forEach((r, i) => {
  if (i) {
    const id = 'rk' + i;
    ACH.push([id, '🎖️', r[0], `Zdobądź rangę ${r[0]}`, r2(10 * Math.pow(1.5, i)), 0]);
    ACHT.push({ id, k: 'rk', i, get: () => myR(), g: i });
  }
});
function ach(id, quiet) {
  if (S.ach[id]) return 0;
  const a = ACH.find((x) => x[0] === id);
  if (!a) return 0;
  S.ach[id] = Date.now();
  addMoney(a[4]);
  if (!quiet) {
    toast(`🏆 ${a[2]} · +${fm(a[4])}${a[5] ? ` + 🎟️×${a[5]}` : ''}`, 3000);
    if (pane === 'prof') renderProf();
  }
  return a[4];
}
function checkAch() {
  let n = 0,
    sum = 0,
    last = null;
  for (let pass = 0; pass < 2; pass++)
    for (const t of ACHT) {
      if (S.ach[t.id]) continue;
      let v = 0;
      try {
        v = t.get();
      } catch (e) {
        if (D) report('statystyka', e);
      }
      if (v >= t.g) {
        sum += ach(t.id, true);
        n++;
        last = t.id;
      }
    }
  if (!n) return;
  const a = ACH.find((x) => x[0] === last);
  toast(n === 1 ? `🏆 ${a[2]} · +${fm(sum)}` : `🏆 ${n} nowych osiągnięć · +${fm(sum)}`, 3200);
  renderTop();
  if (pane === 'prof') renderProf();
  save();
}
every(3000, () => {
  if (D) checkAch();
});
