/* ===== update 0.30: event, bonusy, wspólny boss (rdzeń) ===== */
const evOn = () => false; // świąteczny event zakończony 23.12.2026; nagrody liczą się w kasie
const evS = () =>
  S.ev ||
  (S.ev = {
    sf: 0,
    acc: 0,
    cal: {},
    shop: {},
    ic: {},
    on: 0,
    fs: 3,
    ft: Date.now(),
    fxp: 0,
    rush: 0,
    coin: 0,
    hunt: {},
    boss: null,
    pb: null,
  });
const evDay = (t = NOW()) => {
  const d = new Date(t);
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};
const HOLI = [1224, 1225, 1226, 1231, 101, 106];
// Happy Hour: codziennie 19–21, w weekendy i święta 18–22
function hhInfo() {
  const n = new Date(NOW()),
    big = [0, 6].includes(n.getDay()) || HOLI.includes((n.getMonth() + 1) * 100 + n.getDate()),
    a = big ? 18 : 19,
    b = big ? 22 : 21,
    h = n.getHours();
  const at = (x) => new Date(n.getFullYear(), n.getMonth(), n.getDate(), x).getTime();
  return { on: h >= a && h < b, a, b, left: h < a ? at(a) - n : h < b ? at(b) - n : 0, done: h >= b };
}
const evMs = (p) => (p && p.updated ? (p.updated.toMillis ? p.updated.toMillis() : +p.updated || 0) : 0);
const evMates = () => (window.G && G.rank ? G.rank.filter((p) => p.id !== G.uid && Date.now() - evMs(p) < 240000) : []);
const evOnl = () => Math.min(5, evMates().length);
const evLag = () => {
  if (!window.G || !G.rank) return false;
  const m = Math.max(0, ...G.rank.filter((p) => p.id !== G.uid).map((p) => +p.lvl || 0));
  return m >= 15 && S.lvl < m * 0.4;
};
const evXP = () => 1 + (hhInfo().on ? 1 : 0) + (S.ev && S.ev.fxp > Date.now() ? 1 : 0) + (evLag() ? 0.5 : 0) + 0.1 * evOnl();
const evC = () =>
  (1 + (hhInfo().on ? 1 : 0) + (S.ev && S.ev.rush > Date.now() ? 2 : 0) + 0.1 * evOnl()) * (1 + 0.05 * ((S.ev && S.ev.coin) | 0));
// baza nagród rosnąca z etapem gry (tyle, ile daje jedna misja)
const evM = () => (4 + S.lvl * 1.1) * (1 + myR() * 0.04) * (1 + 0.5 * (S.pres | 0));
function sfAdd(n, quiet) {
  if (!evOn() || !(n > 0)) return 0;
  const e = evS();
  e.acc = +((e.acc || 0) + n).toFixed(3);
  const k = Math.floor(e.acc);
  if (k > 0) {
    e.acc = +(e.acc - k).toFixed(3);
    e.sf += k;
    if (!quiet && k >= 5) toast(`❄️ +${k} śnieżynek`, 1500);
    evTop();
  }
  return k;
}
const BDMG = { click: 1, open: 6, con: 20, upg: 4, rou: 3, jack: 35, cwin: 4, crash2: 6, pink: 15 };
const perSec = () => r2(S.al * 0.08 * mult() * (1 + 0.08 * sk('k4')) * presM() * evC());
const critCh = () => Math.min(0.35, S.cr * 0.025 + 0.01 * sk('k2')),
  CRITX0 = 5;
const critX = () => CRITX0 + 0.4 * sk('k3');
const upD = () => 1 - 0.04 * sk('i3');
const c1 = () => r2(2 * 1.55 ** S.cl * upD()),
  c2 = () => r2(4 * 1.6 ** S.al * upD()),
  c3 = () => (S.cr >= 10 ? Infinity : r2(12 * 2.5 ** S.cr * upD()));
