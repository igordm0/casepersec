// CASEperSEC – logika gry
const VERSION = '__VERSION__';
// czas serwera (z nagłówka Date) – wspólne rundy liczą się tak samo na każdym urządzeniu, nawet przy złym zegarze
let SKEW = 0;
const NOW = () => Date.now() + SKEW;
// zmiana RESET_ID = pełny reset postępu wszystkich graczy (zostaje tylko nick i konto)
const RESET_ID = 'r3-2026-12-11';
const $ = (id) => document.getElementById(id);

/* --- diagnostyka: błędy nie giną po cichu, raport można skopiować w Profilu --- */
const LOG_KEY = 'casepersec-log';
let errLog = [];
try {
  errLog = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
  if (!Array.isArray(errLog)) errLog = [];
} catch (e) {
  errLog = [];
}
function report(where, e) {
  const text = `${where}: ${(e && (e.code || e.message)) || e}`.slice(0, 300);
  console.warn(where, e);
  const old = errLog.find((x) => x.m === text);
  if (old) {
    old.n++;
    old.t = Date.now();
  } else errLog.unshift({ t: Date.now(), n: 1, m: text, v: VERSION });
  errLog.length = Math.min(errLog.length, 20);
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(errLog));
  } catch (x) {
    /* brak miejsca: raport zostaje w pamięci */
  }
}
addEventListener(
  'error',
  (e) => {
    if (e.target && e.target.tagName === 'IMG')
      e.target.style.visibility = 'hidden'; // brakujący obrazek nie psuje układu
    else if (e.message) report(`błąd ${String(e.filename).split('/').pop()}:${e.lineno}:${e.colno}`, e.error || e.message);
  },
  true,
);
addEventListener('unhandledrejection', (e) => report('obietnica', e.reason));

const lsGet = (key) => {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    report('odczyt ' + key, e);
    return null;
  }
};
const lsJson = (key, fallback) => {
  try {
    return JSON.parse(lsGet(key) || 'null') ?? fallback;
  } catch (e) {
    report('dane ' + key, e);
    return fallback;
  }
};
const lsSet = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    report('zapis ' + key, e);
  }
};

/* --- jeden zarządca zegarów: w tle nic nie tyka, błąd w jednym nie zatrzymuje reszty --- */
const timers = [];
function every(ms, fn) {
  const t = {
    id: 0,
    start() {
      t.id ||= setInterval(() => {
        try {
          fn();
        } catch (e) {
          report('zegar', e);
        }
      }, ms);
    },
    stop() {
      clearInterval(t.id);
      t.id = 0;
    },
  };
  timers.push(t);
  if (!document.hidden) t.start();
  return t;
}
const timersOn = () => timers.forEach((t) => t.start()),
  timersOff = () => timers.forEach((t) => t.stop());

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fm = (n) => '$' + (+n || 0).toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const r2 = (x) => Math.round(x * 100) / 100;
/* podpis zapisu – wykrywa ręczną edycję zapisu, kodu i danych z chmury */
const _K = [99, 112, 115, 45, 52, 55, 120, 113, 33, 107].map((c) => String.fromCharCode(c)).join('') + '|v1';
const fnv = (t) => {
  let a = 2166136261,
    b = 0x9747b28c;
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i);
    a ^= c;
    a = Math.imul(a, 16777619);
    b ^= c + i;
    b = Math.imul(b, 0x5bd1e995);
    b ^= b >>> 13;
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
};
const sigOf = (o) => {
  const c = Object.assign({}, o);
  delete c.last;
  delete c.rev;
  delete c.sig;
  return fnv(_K + JSON.stringify(c));
};
const SIG_REQ = Date.parse('2026-12-11T12:00:00+01:00');
let loadCheat = null;
const nf = (n) => (+n || 0).toLocaleString('pl-PL', { maximumFractionDigits: 0 });
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const RC = ['#4b69ff', '#8847ff', '#d32ce6', '#eb4b4b', '#e4ae39', '#b0c3d9', '#5e98d9'];
const RK = (r) => [2, 3, 4, 5, 6, 0, 1][r] ?? 0;
const RN = ['Mil-Spec', 'Restricted', 'Classified', 'Covert', '★ Rzadki specjalny', 'Consumer', 'Industrial'];
const ODDS = [79.92, 15.98, 3.2, 0.64, 0.26];
const WORD = ['FN', 'MW', 'FT', 'WW', 'BS'],
  WLO = [0, 0.07, 0.15, 0.38, 0.45],
  WHI = [0.07, 0.15, 0.38, 0.45, 1];
const WFULL = { FN: 'Factory New', MW: 'Minimal Wear', FT: 'Field-Tested', WW: 'Well-Worn', BS: 'Battle-Scarred', V: 'Vanilla' };
const DEF = [0.05, 0.3, 1.5, 6, 120, 0.02, 0.03];
const BMUL = [1, 1.25, 1.6, 2],
  SUR = [0, 0.25, 0.6, 1],
  BMUL2 = [1, 1.5, 2.5, 4];
const boostKind = () => {
  const cs = typeof cur !== 'undefined' && cur != null && D ? D.cases[cur] : null,
    k = cs ? cs.kind || 'case' : typeof ckind !== 'undefined' ? ckind : 'case';
  return k === 'custom' ? 'none' : k === 'case' ? 'c' : 'o';
};
const boostLvl = () => {
  const k = AUT ? 'none' : boostKind();
  return k === 'none' ? 0 : k === 'c' ? S.bl | 0 : S.bl2 | 0;
};
function odds() {
  const b = boostLvl();
  if (!b) return ODDS;
  const w = ODDS.map((o, t) => o * (t >= 2 ? BMUL[b] : 1)),
    sum = w.reduce((a, c) => a + c, 0);
  return w.map((x) => Math.round((x / sum) * 10000) / 100);
}
const KEY = 'casepersec-v2';
let G0reset = false;
if (G0hardChk()) {
}
function G0hardChk() {
  try {
    if (localStorage.getItem('casepersec-arid') !== RESET_ID) {
      localStorage.removeItem('casepersec-logged');
      return true;
    }
  } catch (e) {
    report('base', e);
  }
  return false;
}
const BASE = {
  nick: '',
  money: 5,
  cl: 0,
  al: 0,
  cr: 0,
  inv: [],
  opened: 0,
  clicks: 0,
  best: null,
  uid: 1,
  xp: 0,
  lvl: 1,
  ach: {},
  daily: { last: '', streak: 0 },
  last: 0,
  st: {
    oCus: 0,
    contracts: 0,
    upgrades: 0,
    bets: 0,
    upW: 0,
    upL: 0,
    spent: 0,
    knives: 0,
    cov: 0,
    dry: 0,
    maxDry: 0,
    dryC: 0,
    maxDryC: 0,
    crits: 0,
    clkM: 0,
    play: 0,
    sold: 0,
    casIn: 0,
    casOut: 0,
    crBest: 0,
    bjH: 0,
    bjW: 0,
    bj21: 0,
    jackW: 0,
    rouG: 0,
    oCase: 0,
    oSt: 0,
    oSv: 0,
    oCol: 0,
    stD: 0,
    conK: 0,
    misD: 0,
    maxStreak: 0,
  },
  boost: { until: 0, lvl: 0 },
  mis: null,
  got: {},
  cdone: {},
  jroom: 0,
  unl: {},
  tok: 0,
  bp: null,
  bl: 0,
  mo: 1,
  rid: RESET_ID,
};
let D = null,
  COLL = {},
  CANDS = [];
let S = JSON.parse(JSON.stringify(BASE));
const BAK = 'casepersec-bak';
const loadRaw = () => {
  for (const k of [KEY, BAK]) {
    try {
      const raw = localStorage.getItem(k);
      if (raw) {
        const o = JSON.parse(raw);
        if (o && typeof o.money === 'number') return o;
      }
    } catch (e) {
      report('base', e);
    }
  }
  return null;
};
try {
  let o = loadRaw();
  if (o) {
    let mk = null;
    mk = lsGet('casepersec-sg');
    if (o.sig ? o.sig !== sigOf(o) : mk && o.rid === RESET_ID) {
      loadCheat = 'ręcznie edytowany zapis gry';
      let b = null;
      b = JSON.parse(lsGet(BAK) || 'null');
      o =
        b && b.sig && b.sig === sigOf(b) && b.rid === RESET_ID
          ? b
          : { nick: o.nick || '', rid: RESET_ID, money: 5, cheat: o.cheat | 0, cheatL: o.cheatL || '' };
      o.rev = Date.now();
    }
  }
  if (o && o.rid !== RESET_ID) {
    o = { nick: '', rid: RESET_ID, rev: Date.now(), money: 5 };
    try {
      localStorage.removeItem(BAK);
    } catch (e) {
      report('base', e);
    }
    G0reset = true;
  }
  if (o) {
    S = Object.assign(S, o);
    S.st = Object.assign({}, BASE.st, o.st);
    S.daily = Object.assign({}, BASE.daily, o.daily);
    S.ach = o.ach || {};
    S.boost = Object.assign({ until: 0, lvl: 0 }, o.boost);
  }
} catch (e) {
  report('wczytanie zapisu', e);
}
function fixState() {
  const fixed = Save.repairSave(S, BASE);
  if (fixed.length) report('naprawiony zapis', fixed.join(', '));
}
fixState();
try {
  navigator.storage && navigator.storage.persist && navigator.storage.persist();
} catch (e) {
  report('base', e);
}
let lastBak = 0,
  lastSave = 0,
  prevCore = '',
  wiping = false;
const core = () => {
  const o = Object.assign({}, S);
  delete o.last;
  delete o.rev;
  delete o.sig;
  return JSON.stringify(o);
};
prevCore = core();
setTimeout(() => {
  _M = S.money;
}, 0);
let saveBad = false;
const save = () => {
  if (wiping) return;
  S.last = Date.now();
  const c = core();
  if (c !== prevCore) {
    S.rev = Date.now();
    prevCore = c;
  }
  chkM();
  S.sig = sigOf(S);
  const j = JSON.stringify(S);
  try {
    localStorage.setItem('casepersec-sg', '1');
    localStorage.setItem(KEY, j);
    lastSave = Date.now();
    saveBad = false;
  } catch (e) {
    localStorage.removeItem(BACKUPS); // zapis gry jest ważniejszy niż stare kopie
    try {
      localStorage.setItem(KEY, j);
      lastSave = Date.now();
      saveBad = false;
    } catch (e2) {
      if (!saveBad) toast('⚠️ Telefon nie ma miejsca na zapis gry. Postęp trzyma tylko konto', 5000);
      saveBad = true;
      report('zapis gry', e2);
    }
    return;
  }
  if (Date.now() - lastBak > 60000) {
    lastBak = Date.now();
    try {
      localStorage.setItem(BAK, j);
    } catch (e) {
      report('kopia zapisu', e);
    }
    backup();
  }
};
/* kopie: dwie zwykłe (co min. 6 h) i jedna sprzed ryzykownej operacji, np. wczytania stanu z innego urządzenia */
const BACKUPS = 'casepersec-backups';
const backupList = () => {
  try {
    return JSON.parse(localStorage.getItem(BACKUPS) || '[]') || [];
  } catch (e) {
    report('lista kopii', e);
    return [];
  }
};
function backup(why) {
  if (!S.nick || (!S.opened && !S.clicks)) return;
  const list = Save.pushBackup(
    backupList(),
    { t: Date.now(), why: why || '', money: S.money, opened: S.opened, lvl: S.lvl, data: JSON.stringify(G.SS()) },
    6 * 36e5,
  );
  try {
    localStorage.setItem(BACKUPS, JSON.stringify(list));
  } catch (e) {
    report('kopia zapasowa', e);
  }
}
let _M = null;
const syncM = () => {
  _M = S.money;
};
function chkM() {
  if (_M != null && Math.abs(S.money - _M) > 0.005) {
    const d = S.money;
    S.money = _M;
    flag(`ręczna zmiana kasy (${fm(d)})`);
  }
}
const addMoney = (v) => {
  if (!Number.isFinite(v)) return report('kwota', String(v)); // NaN zniszczyłby cały stan konta
  chkM();
  S.money = r2(S.money + v);
  _M = S.money;
};
const pay = (v) => {
  chkM();
  v = r2(v);
  if (!(v > 0) || S.money < v) return false;
  S.money = r2(S.money - v);
  _M = S.money;
  return true;
};
const dstr = (d) =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
