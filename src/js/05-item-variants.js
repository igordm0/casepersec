/* ===== warianty: fazy Dopplera i % niebieskiego w Case Hardened ===== */
const DOPP = [
  ['Phase 1', 24.5, 1.05, '#c08aa8'],
  ['Phase 2', 24.5, 1.35, '#e07ab0'],
  ['Phase 3', 24.5, 1, '#7ab0a0'],
  ['Phase 4', 24.5, 1.25, '#6aa0e0'],
  ['Ruby', 0.8, 5, '#e0115f'],
  ['Sapphire', 0.8, 6, '#2f6bff'],
  ['Black Pearl', 0.4, 3.5, '#8a5cc8'],
];
const GAMP = [
  ['Phase 1', 24.8, 1.05, '#5fbf7a'],
  ['Phase 2', 24.8, 1.35, '#3fd38a'],
  ['Phase 3', 24.8, 1, '#5fa0a0'],
  ['Phase 4', 24.8, 1.25, '#3fa0d0'],
  ['Emerald', 0.8, 6, '#00e676'],
];
const DOPN = 1.24125,
  GAMN = 1.2012,
  CHN = 1.135;
const isGam = (n) => /\| Gamma Doppler/.test(n),
  isDop = (n) => /\| Doppler/.test(n) && !isGam(n),
  isCH = (n) => /\| Case Hardened/.test(n);
const phT = (n) => (isGam(n) ? GAMP : isDop(n) ? DOPP : null),
  phRow = (it) => {
    const T = it && it.ph && phT(it.n);
    return T ? T.find((x) => x[0] === it.ph) : null;
  };
const chM = (bp) => (bp <= 50 ? 0.85 + 0.6 * (bp / 50) ** 2 : Math.min(200, 1.45 * Math.exp((bp - 50) / 9))) / CHN;
const varM = (it) => {
  if (it.ph) {
    const R = phRow(it);
    if (R) return R[2] / (isGam(it.n) ? GAMN : DOPN);
  }
  if (it.bp != null && isCH(it.n)) return chM(it.bp);
  return 1;
};
function rollVar(it) {
  if (!D || !it || !it.n) return it;
  const T = phT(it.n),
    lk = 1 + 0.5 * pk('p3');
  if (T && !it.ph) {
    const W = T.map((c) => (c[1] < 2 ? c[1] * lk : c[1]));
    let x = Math.random() * W.reduce((a, c) => a + c, 0);
    for (let k = 0; k < T.length; k++) {
      x -= W[k];
      if (x <= 0) {
        it.ph = T[k][0];
        break;
      }
    }
    if (!it.ph) it.ph = T[0][0];
  }
  if (isCH(it.n) && it.bp == null) it.bp = Math.min(95, Math.round(-Math.log(1 - Math.random()) * 12 * (1 + 0.2 * pk('p3'))));
  if (it.src && ['jack', 'bt', 'cf'].includes(it.src.k) && isWpn(it.n) && !it.stk && Math.random() < 0.22)
    it.stk = rndStk(1 + Math.floor(Math.random() * 4));
  return it;
}
const varTxt = (it) => (it.ph ? it.ph : it.bp != null && isCH(it.n) ? (+it.bp || 0) + '% niebieskiego' : '');
const varChip = (it) => {
  if (it.ph) {
    const R = phRow(it);
    return R ? `<span class="vch${R[1] < 2 ? ' rare' : ''}" style="--vc:${R[3]}">${esc(it.ph)}</span>` : '';
  }
  if (it.bp != null && isCH(it.n))
    return `<span class="vch${it.bp >= 50 ? ' rare' : ''}" style="--vc:${it.bp >= 80 ? '#2f9bff' : it.bp >= 50 ? '#4ea8ff' : '#6b7a90'}">🔵 ${+it.bp || 0}%</span>`;
  return '';
};
const reItem = (i) => {
  const it = mkItem(i.n, i.f, i.st, i.sv);
  if (i.stk) it.stk = i.stk.slice(0, 4);
  if (i.ph) it.ph = i.ph;
  if (i.bp != null) it.bp = i.bp;
  if (i.src) it.src = i.src;
  return it;
};
function priceOf(it) {
  if (it.stk && it.stk.length && D) {
    const b = { ...it };
    delete b.stk;
    return r2(priceOf(b) + stkBonus(it));
  }
  const sk = D && D.skins[it.n];
  if (!sk) return it.v0 || DEF[it.r] || 0.05;
  if (it.ph || it.bp != null) {
    const vm = varM(it);
    if (vm !== 1) {
      const b = { ...it };
      delete b.ph;
      delete b.bp;
      return r2(priceOf(b) * vm);
    }
  }
  const i = WORD.indexOf(it.w);
  const pick = (t) => {
    if (!t) return null;
    if (t[it.w] != null) return t[it.w];
    let b = null,
      bd = 9;
    for (const k in t) {
      const d = Math.abs((k === 'V' ? i : WORD.indexOf(k)) - i);
      if (d < bd) {
        bd = d;
        b = t[k];
      }
    }
    return b;
  };
  if (it.sv && sk.v) {
    const sv = pick(sk.v);
    if (sv != null) return sv;
  }
  let v = it.st ? pick(sk.s) : null;
  if (v == null) {
    v = pick(sk.p);
    if (v != null && it.st) v *= 1.6;
  }
  return v ?? DEF[sk.r];
}
function mkItem(n, f, st, sv) {
  const sk = D.skins[n];
  let w = 'V';
  if (!isNW(n)) {
    if (f == null) f = sk.min + Math.random() * (sk.max - sk.min);
    w = wearOf(f);
  } else f = null;
  const it = { n, w, f, st: !!st && !!sk.st && !sv, r: sk.r };
  if (sv && sk.v) it.sv = true;
  return it;
}
const kindOf = (cs) => cs.kind || 'case';
// wartość oczekiwana zawartości (bez podkręcenia) – na tej podstawie wyceniamy pamiątki i kolekcje
function expPrice(n, sv) {
  const sk = D.skins[n];
  if (isNW(n)) return priceOf({ n, w: 'V', sv, r: sk.r });
  const lo = sk.min,
    hi = Math.max(sk.max, lo + 1e-6);
  let e = 0;
  for (let i = 0; i < 5; i++) {
    const ov = Math.max(0, Math.min(hi, WHI[i]) - Math.max(lo, WLO[i])) / (hi - lo);
    if (ov > 0) e += ov * priceOf({ n, w: WORD[i], sv: sv && !!sk.v, r: sk.r });
  }
  return e;
}
function evOf(cs, b = 0) {
  cs._ev = cs._ev || {};
  if (cs._ev[b] != null) return cs._ev[b];
  const sv = kindOf(cs) === 'souvenir',
    ts = [...new Set(cs.items.map((n) => D.skins[n].r))].sort((a, b) => RK(a) - RK(b));
  const w = ts.map((t, k) => Math.pow(0.2, k) * (b && k >= ts.length - 2 ? BMUL2[b] : 1)),
    sum = w.reduce((a, c) => a + c, 0);
  let ev = 0;
  ts.forEach((t, k) => {
    const its = cs.items.filter((n) => D.skins[n].r === t);
    ev += ((w[k] / sum) * its.reduce((a, n) => a + expPrice(n, sv), 0)) / its.length;
  });
  return (cs._ev[b] = ev);
}
function oddsFor(cs) {
  if (kindOf(cs) === 'case') {
    const od = odds().slice();
    if (!cs.rare.length) od[4] = 0;
    return od.map((p, t) => ({ t, p })).filter((x) => x.p > 0);
  }
  const ts = [...new Set(cs.items.map((n) => D.skins[n].r))].sort((a, b) => RK(a) - RK(b)),
    b = boostLvl();
  const w = ts.map((t, k) => Math.pow(0.2, k) * (b && k >= ts.length - 2 ? BMUL2[b] : 1)),
    sum = w.reduce((a, c) => a + c, 0);
  return ts.map((t, k) => ({ t, p: Math.round((w[k] / sum) * 10000) / 100 }));
}
function roll(cs) {
  if (cs.kind === 'custom') {
    let x = Math.random() * 100,
      c = cs.ci[cs.ci.length - 1];
    for (const e of cs.ci) {
      x -= e.p;
      if (x < 0) {
        c = e;
        break;
      }
    }
    const it = mkItem(c.n, floatIn(c.n, c.w), c.st);
    it.src = { k: 'case', p: c.p };
    return it;
  }
  const od = oddsFor(cs);
  let x = Math.random() * od.reduce((a, c) => a + c.p, 0),
    t = od[od.length - 1].t;
  for (const o of od) {
    x -= o.p;
    if (x < 0) {
      t = o.t;
      break;
    }
  }
  const pool = t === 4 ? cs.rare : cs.items.filter((n) => D.skins[n].r === t),
    tp = ((od.find((o) => o.t === t) || { p: 0 }).p / od.reduce((a, c) => a + c.p, 0)) * 100;
  const it = mkItem(
    rnd(pool.length ? pool : cs.items),
    null,
    kindOf(cs) === 'case' && Math.random() < 0.1 + 0.01 * sk('c2'),
    kindOf(cs) === 'souvenir',
  );
  it.src = { k: 'case', p: tp / Math.max(1, pool.length || cs.items.length) };
  return it;
}
const fullName = (it) => {
  const vt = varTxt(it) ? ' – ' + varTxt(it) : '';
  if (it.sv) return 'Souvenir ' + it.n + vt + (it.w === 'V' ? '' : ` (${it.w})`);
  const n = it.st ? (it.n.startsWith('★') ? it.n.replace('★ ', '★ StatTrak™ ') : 'StatTrak™ ' + it.n) : it.n;
  return n + vt + (it.w === 'V' ? '' : ` (${it.w})`);
};
const IMG = (u) =>
  !u ? '' : /^https?:/.test(u) ? u : ((D && D.cdn) || 'https://community.akamai.steamstatic.com/economy/image/') + u;
const imgOf = (n) => (D && D.skins[n] ? IMG(D.skins[n].img) : '');
/* kafel skina: data-k (0–6) steruje światłem rzadkości, .wt to stan, .fl pozycja floata */
function tile(it, attrs = '', price = true, cls = '') {
  const [wpn, skin] = it.n.split(' | '),
    w = it.w && it.w !== 'V' ? `<i class="wt w-${it.w}">${it.w}</i>` : '';
  return `<div class="it ${cls}" data-k="${RK(it.r)}" style="--rc:${RC[it.r]}" ${attrs}>${w}<img src="${esc(imgOf(it.n))}" alt="" loading="lazy"><b>${it.st ? '<span class="st">ST</span> ' : ''}${it.sv ? '<span class="sv">SV</span> ' : ''}${esc(wpn)}</b><small>${esc(skin || 'Vanilla')}</small>${varChip(it)}${price ? `<em>${fm(priceOf(it))}</em>` : ''}${price && it.f != null && w ? `<u class="fl" style="--f:${(it.f * 100).toFixed(1)}%"></u>` : ''}${srcTag(it)}${stkRow(it)}</div>`;
}
const SRCI = {
    mk: '📈',
    dr: '🔪',
    aut: '🤖',
    lin: '🎰',
    ev: '🎄',
    case: '📦',
    upg: '⬆️',
    con: '📜',
    cf: '🪙',
    jack: '💰',
    bt: '⚔️',
    coll: '🎁',
    bp: '🎖️',
  },
  SRCN = {
    mk: 'Rynek',
    dr: 'Droga do noża',
    aut: 'automat',
    lin: 'linia',
    ev: 'event',
    case: 'skrzynka',
    upg: 'upgrader',
    con: 'kontrakt',
    cf: 'coinflip',
    jack: 'jackpot',
    bt: 'battle',
    coll: 'nagroda za kolekcję',
    bp: 'karnet',
  };
const fmtP = (p) =>
  p >= 10
    ? Math.round(p) + '%'
    : p >= 1
      ? p.toFixed(1).replace('.0', '') + '%'
      : p >= 0.1
        ? p.toFixed(2) + '%'
        : p >= 0.01
          ? p.toFixed(3) + '%'
          : p.toPrecision(2) + '%';
const srcTag = (it) =>
  it && it.src
    ? `<i class="srcb${it.src.p != null && it.src.p < 1 ? ' rare' : ''}" title="Zdobyty: ${SRCN[it.src.k] || it.src.k}${it.src.p != null ? ' – szansa ' + fmtP(it.src.p) : ''}">${SRCI[it.src.k] || '❔'}${it.src.p != null ? ' ' + fmtP(it.src.p) : ''}</i>`
    : '';
const invVal = () => S.inv.reduce((a, i) => a + priceOf(i), 0) + (S.gabI || []).reduce((a, i) => a + priceOf(i), 0);
const worth = () => S.money + invVal();
let SRCX = null;
const withSrc = (src, fn) => {
  SRCX = src;
  try {
    return fn();
  } finally {
    SRCX = null;
  }
};
const addInv = (it) => {
  rollVar(it);
  if (SRCX && !it.src) it.src = { ...SRCX };
  if (it.src && it.src.p != null) it.src.p = +(+it.src.p).toPrecision(3);
  const isNew = !S.got[it.n];
  S.got[it.n] = 1;
  if (D && isNew) checkColl(it.n);
  it.id = S.uid++;
  it.v0 = priceOf(it);
  S.inv.push(it);
  if (it.src && it.src.k === 'case' && !(cur != null && D.cases[cur] && D.cases[cur].kind === 'custom')) huntChk(it);
  if (!S.best || it.v0 > S.best.v) S.best = { name: fullName(it), v: it.v0, r: it.r };
  return it;
};
const takeInv = (ids) => {
  const set = new Set(ids),
    out = S.inv.filter((i) => set.has(i.id));
  S.inv = S.inv.filter((i) => !set.has(i.id));
  return out;
};
const sellK = () => 0.9 + 0.015 * sk('i2'),
  sellVal = (it) => r2(priceOf(it) * sellK());
const sellId = (id) => {
  const i = S.inv.findIndex((x) => x.id === id);
  if (i < 0) return 0;
  const v = sellVal(S.inv[i]);
  addMoney(v);
  S.st.sold = r2(S.st.sold + v);
  S.inv.splice(i, 1);
  mis('sell', v);
  return v;
};
function trackDrop(w, cs) {
  const t = S.st;
  if (kindOf(cs) === 'case') {
    if (w.r === 4) {
      t.knives++;
      t.dry = 0;
    } else {
      t.dry++;
      t.maxDry = Math.max(t.maxDry, t.dry);
    }
  }
  if (w.r === 3 || w.r === 4) {
    t.cov += w.r === 3 ? 1 : 0;
    t.dryC = 0;
  } else {
    t.dryC++;
    t.maxDryC = Math.max(t.maxDryC, t.dryC);
  }
  if (w.st) t.stD++;
}
function dropAch(it) {
  ach('first');
  if (S.opened >= 100) ach('c100');
  if (S.opened >= 500) ach('c500');
  if (RK(it.r) >= 4) ach('pink');
  if (RK(it.r) >= 5) ach('red');
  if (it.r === 4) ach('knife');
  if (it.st) ach('st');
  if (it.f != null && it.f < 0.01) ach('fn');
  if (it.f != null && it.f > 0.99) ach('bs');
}
