// Zapis gry: naprawa uszkodzonych pól, migracje i kopie zapasowe. Czyste funkcje, testy: tests/save.test.mjs
export const MAX_BACKUPS = 3;

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v, fallback, min = 0) => (Number.isFinite(+v) && v !== null && +v >= min ? +v : fallback);

/** Uzupełnia brakujące pola i naprawia zepsute (NaN, null, zły typ). Zwraca listę naprawionych pól. */
export function repairSave(state, base) {
  const fixed = [];
  const check = (obj, key, fallback, min) => {
    const ok = typeof obj[key] === 'number' && Number.isFinite(obj[key]) && obj[key] >= min;
    if (!ok && obj[key] !== undefined) fixed.push(key);
    if (!ok) obj[key] = num(obj[key], fallback, min);
  };
  for (const key of ['money', 'cl', 'al', 'cr', 'opened', 'clicks', 'xp']) check(state, key, base[key] ?? 0, 0);
  check(state, 'lvl', 1, 1);
  check(state, 'uid', 1, 1);
  for (const key of ['got', 'cdone', 'ach', 'unl', 'daily', 'st']) {
    if (!isObj(state[key])) {
      if (state[key] !== undefined) fixed.push(key);
      state[key] = JSON.parse(JSON.stringify(base[key] ?? {}));
    }
  }
  for (const key in base.st || {}) {
    const v = state.st[key];
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      if (v !== undefined) fixed.push('st.' + key);
      state.st[key] = base.st[key];
    }
  }
  if (!Array.isArray(state.inv)) {
    if (state.inv !== undefined) fixed.push('inv');
    state.inv = [];
  }
  const seen = new Set();
  const items = state.inv.filter((it) => {
    if (!isObj(it) || typeof it.n !== 'string') return false;
    if (seen.has(it.id) || !Number.isFinite(it.id)) it.id = state.uid++;
    seen.add(it.id);
    if (it.id >= state.uid) state.uid = it.id + 1;
    return true;
  });
  if (items.length !== state.inv.length) fixed.push('inv');
  state.inv = items;
  return fixed;
}

export const newLines = () => ({
  v: 2,
  mg: 0, // 1 = mistrzostwo przeliczone z ręcznych otwarć
  s: [{ c: '', p: 0 }],
  sp: 0,
  ml: 0,
  lk: 0,
  vm: 0,
  of: 0,
  m: {},
  st: {},
  n: 0,
  cash: 0,
  fv: 0,
  pk: 0,
  fr: {},
  fp: {},
  fo: 0,
});

/** Stare systemy → linie. known(name) mówi, czy skrzynka nadal istnieje. Zwraca opis zmian albo null. */
export function migrateLines(state, known) {
  const lines = (state.ln ||= newLines()),
    out = { fromTeam: null, fromOldLines: false };
  if (state.f) {
    // drużyna / fabryka z wersji 0.36–0.38
    const team = state.f,
      total = Math.max(team.tm || 0, team.t || 0),
      level = Math.max(0, Math.floor(5 * Math.log10(total / 10 + 1)));
    lines.sp = Math.max(lines.sp | 0, Math.min(8, Math.floor(level / 8)));
    lines.vm = Math.max(lines.vm | 0, Math.min(8, Math.floor(Math.sqrt(team.pt || 0))));
    lines.of = Math.max(lines.of | 0, team.r?.off | 0);
    lines.pk = Math.max(lines.pk | 0, team.pk | 0);
    delete state.f;
    if (level > 0) {
      while (lines.s.length < Math.min(3, 1 + Math.floor(level / 15))) lines.s.push({ c: '', p: 0 });
      out.fromTeam = { level, cash: Math.round(Math.min(20000, 0.012 * level ** 1.5 * 3600) * 100) / 100 };
    }
  }
  if (!(lines.v >= 2)) {
    // linie z 0.39 same otwierały skrzynki: mistrzostwo liczymy od nowa z ręcznych otwarć
    state.opened = Math.max(0, (state.opened | 0) - (lines.n | 0));
    out.fromOldLines = true;
  }
  if (!(lines.v >= 2) || !lines.mg) {
    lines.v = Math.max(2, lines.v | 0);
    lines.mg = 1;
    lines.n = 0;
    lines.m = {};
    for (const name in state.cst || {}) {
      const opens = state.cst[name]?.o | 0;
      if (opens && known(name)) lines.m[name] = opens;
    }
    lines.s.forEach((slot) => Object.assign(slot, { c: '', p: 0 }));
  } else if (!out.fromTeam) return null;
  const fresh = newLines();
  for (const key in fresh) lines[key] ??= fresh[key];
  return out;
}

/** Linie (do 0.41) → gablota (0.42). Raz: zwrot za linie i podświetlenie o sile dawnych ulepszeń. */
export function migrateGablota(state, convert) {
  const lines = (state.ln ||= newLines());
  if (lines.v >= 3) return null;
  const { refund, light } = convert(lines);
  state.gl = { l: light, s: 0, cash: 0, ...state.gl };
  Object.assign(lines, { v: 3, s: [{ c: '', p: 0 }], sp: 0, vm: 0 });
  // wspólnych skrzyń już nie ma: nieodebrane poziomy wypłacamy każdemu, kto dołożył swoją część
  const boss = state.ev?.boss,
    levels = boss ? [60, 150, 300, 500, 800].filter((min, k) => boss.d >= min && !boss.cl?.[k]).length : 0;
  if (state.ev) state.ev.boss = state.ev.pb = null;
  return { refund, light, levels };
}

/** Dokłada kopię na początek listy. Zwykłe kopie rzadziej niż co minGapMs, kopie specjalne zawsze. */
export function pushBackup(list, entry, minGapMs = 0) {
  const old = Array.isArray(list) ? list.filter((b) => b && b.data && Number.isFinite(b.t)) : [];
  if (!entry.why && old.some((b) => !b.why && entry.t - b.t < minGapMs)) return old;
  const next = [entry, ...old],
    keep = [];
  for (const why of [true, false]) keep.push(...next.filter((b) => !!b.why === why).slice(0, why ? 1 : MAX_BACKUPS - 1));
  return keep.sort((a, b) => b.t - a.t);
}

/** Dane od innych graczy: usuwa znaki, którymi dałoby się wstrzyknąć HTML. Nazwy skinów mają tylko apostrofy, więc zostają. */
export function cleanRemote(value, depth = 0) {
  if (typeof value === 'string') return value.replace(/[<>"`]/g, '').slice(0, 2000);
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (depth > 8 || value === null || typeof value !== 'object') return typeof value === 'object' ? null : value;
  if (Array.isArray(value)) return value.slice(0, 500).map((v) => cleanRemote(v, depth + 1));
  if (Object.getPrototypeOf(value) !== Object.prototype) return value; // np. Timestamp z Firestore
  const out = {};
  for (const key of Object.keys(value))
    if (key !== '__proto__') out[key.replace(/[<>"`]/g, '')] = cleanRemote(value[key], depth + 1);
  return out;
}
