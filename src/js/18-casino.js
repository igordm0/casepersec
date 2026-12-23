/* ===== kasyno ===== */
let ctab = 'crash';
document.querySelectorAll('[data-c]').forEach((b) =>
  b.addEventListener('click', () => {
    if (cr.state === 'run' || bj.state !== 'idle') {
      toast('Poczekaj na koniec rundy');
      return;
    }
    ctab = b.dataset.c;
    document.querySelectorAll('[data-c]').forEach((x) => x.classList.toggle('on', x === b));
    ['crash', 'rou', 'jack', 'bj', 'bt', 'cf', 'mn'].forEach((k) => ($('c-' + k).hidden = k !== ctab));
    if (ctab === 'jack') renderJack();
    if (ctab === 'bt') btRender();
    if (ctab === 'cf') cfRender();
    renderCLock();
  }),
);
const CUNL = { crash: [1000, '📈 Crash'], rou: [2500, '🎡 Ruletka'], bj: [5000, '🃏 Blackjack'], jack: [10000, '💰 Jackpot'] };
function renderCLock() {
  S.unl = S.unl || {};
  if (!CUNL[ctab]) {
    $('cLock').hidden = true;
    return;
  }
  const lk = !S.unl[ctab],
    [pr, nm] = CUNL[ctab];
  $('cLock').hidden = !lk;
  $('c-' + ctab).hidden = lk;
  if (lk) {
    $('cLockT').textContent = `${nm} jest zablokowany`;
    $('cLockD').textContent = `Zapłać raz ${fm(pr)}, żeby odblokować tę grę na zawsze.`;
    $('cLockB').textContent = `🔓 Odblokuj za ${fm(pr)}`;
    $('cLockB').disabled = S.money < pr;
  }
}
$('cLockB').addEventListener('click', () => {
  const [pr, nm] = CUNL[ctab];
  if (S.unl[ctab]) return;
  if (!pay(pr)) {
    toast(`Potrzebujesz ${fm(pr)}`);
    return;
  }
  S.unl[ctab] = 1;
  for (let k = 0; k < 10; k++) setTimeout(spark, k * 60);
  toast(`🔓 ${nm} odblokowany!`, 2600);
  save();
  renderTop();
  renderCLock();
  if (ctab === 'jack') renderJack();
});
const betXp = (v) => {
  S.st.casIn = r2(S.st.casIn + v);
  addXp(Math.min(40, 2 + v));
};

/* crash */
const cr = { state: 'idle', bet: 0, cp: 1, t0: 0, cashed: false, hist: [] };
const crM = (t) => Math.exp(0.0001 * t);
function crDraw(m, el) {
  const mm = Math.max(2, m),
    pts = [];
  for (let k = 0; k <= 40; k++) {
    const t = (el * k) / 40,
      v = crM(t);
    pts.push(`${((k / 40) * 86).toFixed(2)},${(94 - ((v - 1) / (mm - 1)) * 74).toFixed(2)}`);
  }
  $('crLine').setAttribute('points', pts.join(' '));
  $('crArea').setAttribute('points', `0,100 ${pts.join(' ')} 86,100`);
  const y = 94 - ((m - 1) / (mm - 1)) * 74,
    bx = $('crRk');
  bx.style.top = y + '%';
  bx.style.setProperty('--a', (m < 2 ? 12 + (m - 1) * 30 : Math.min(58, 42 + Math.log(m) * 7)) + 'deg');
  const cc = m >= 10 ? '#FF7AB8' : m >= 5 ? '#BBA6FF' : m >= 2 ? '#FFC95C' : '#6FE3A2';
  document.querySelector('#c-crash .crash').style.setProperty('--cc', cc);
  $('crMult').style.fontSize = '';
}
function crHist() {
  $('crHist').innerHTML = cr.hist
    .map(
      (v) => `<span style="color:${v >= 2 ? 'var(--green)' : v >= 1.5 ? 'var(--gold)' : 'var(--red)'}">${v.toFixed(2)}×</span>`,
    )
    .join('');
}
function crCash(at) {
  if (cr.cashed) return;
  cr.cashed = true;
  const w = r2(cr.bet * at * (1 + 0.006 * sk('h3')));
  hist('🚀', `Crash: wypłata ${at.toFixed(2)}×`, w - cr.bet);
  sfx('win');
  flashEl(document.querySelector('#c-crash .crash'), true);
  burst(document.querySelector('#c-crash .crash'), '#3ddc84');
  addMoney(w);
  S.st.casOut = r2(S.st.casOut + w);
  S.st.crBest = Math.max(S.st.crBest, at);
  if (at >= 2) mis('crash2');
  if (w > cr.bet) mis('cwin');
  $('crGo').textContent = `Wypłacono ${at.toFixed(2)}× (+${fm(w)})`;
  $('crGo').disabled = true;
  toast(`💸 +${fm(w)}`);
  if (at >= 10) ach('cr10');
  if (at >= 10 && w >= 5) announce(`🚀 Crash ${at.toFixed(2)}× (+${fm(w)})`, 3, w);
  renderTop();
  save();
}
function crLoop() {
  if (cr.state !== 'run') return;
  const el = performance.now() - cr.t0,
    m = crM(el);
  {
    // spóźniona klatka mogła przeskoczyć i auto-wypłatę, i wybuch: liczy się to, co było pierwsze
    const at = +$('crAuto').value;
    if (!cr.cashed && at >= 1.01 && at < cr.cp && m >= at) crCash(at);
  }
  if (m >= cr.cp) {
    cr.state = 'idle';
    {
      const bx = document.querySelector('#c-crash .crash'),
        q = $('crRk').getBoundingClientRect();
      bx.classList.remove('fly');
      bx.classList.add('bang');
      sfx('boom');
      vib(40);
      FX.spark(q.left + q.width / 2, q.top + q.height / 2, '#FF7A5C', 50, 520);
      FX.spark(q.left + q.width / 2, q.top + q.height / 2, '#FFC95C', 26, 340);
    }
    $('crMult').textContent = cr.cp.toFixed(2) + '×';
    $('crMult').style.color = 'var(--red)';
    $('crLine').setAttribute('stroke', '#FF3B30');
    cr.hist.unshift(cr.cp);
    cr.hist.length = Math.min(cr.hist.length, 12);
    crHist();
    if (!cr.cashed) {
      hist('🚀', `Crash wybuchł na ${cr.cp.toFixed(2)}×`, -cr.bet);
      insure(cr.bet);
      sfx('lose');
      flashEl(document.querySelector('#c-crash .crash'), false);
      toast(`💥 Rozbił się na ${cr.cp.toFixed(2)}× – stracone ${fm(cr.bet)}`, 2500);
      if (cr.bet >= 250) announce(`💀 Crash wybuchł na ${cr.cp.toFixed(2)}×: −${fm(cr.bet)}`, 5, cr.bet);
    }
    setTimeout(() => {
      if (cr.state === 'idle') {
        $('crGo').textContent = 'Postaw';
        $('crGo').disabled = false;
        $('crGo').classList.add('green');
      }
    }, 1200);
    save();
    return;
  }
  $('crMult').textContent = m.toFixed(2) + '×';
  crDraw(m, el);
  const auto = +$('crAuto').value;
  if (!cr.cashed && auto >= 1.01 && m >= auto) crCash(auto);
  requestAnimationFrame(crLoop);
}
$('crGo').addEventListener('click', () => {
  if (cr.state === 'run') {
    if (!cr.cashed) crCash(crM(performance.now() - cr.t0));
    return;
  }
  const bet = r2(+$('crBet').value);
  if (!(bet >= 0.01)) {
    toast('Podaj stawkę');
    return;
  }
  if (!pay(bet)) {
    toast('Za mało kasy');
    return;
  }
  cr.bet = bet;
  cr.cashed = false;
  cr.cp = Math.max(1, Math.floor(95 / (1 - Math.random())) / 100);
  cr.t0 = performance.now();
  cr.state = 'run';
  {
    const bx = document.querySelector('#c-crash .crash');
    bx.classList.remove('bang');
    bx.classList.add('fly');
  }
  S.st.bets++;
  betXp(bet);
  renderTop();
  save();
  $('crMult').style.color = '';
  $('crLine').setAttribute('stroke', '#34C759');
  $('crGo').textContent = 'Wypłać';
  $('crGo').classList.remove('green');
  requestAnimationFrame(crLoop);
});
crHist();

/* ruletka – kręci się sama co 22,5 s, wynik wspólny dla wszystkich (z numeru rundy) */
const SEQ = [0, 1, 8, 2, 9, 3, 10, 4, 11, 5, 12, 6, 13, 7, 14],
  col = (n) => (n === 0 ? 'g' : n <= 7 ? 'r' : 'b');
const R_CYC = 22500,
  R_BET = 15000;
let rBets = { r: 0, g: 0, b: 0 },
  rOth = { r: 0, g: 0, b: 0 },
  rIdx = -1,
  rDone = -1;
const rHist = [];
const rTile = (n) => `<div class="rt ${col(n)}">${n}</div>`;
$('rStrip').innerHTML = Array.from({ length: 8 }, () => SEQ.map(rTile).join('')).join('');
const rNum = (idx) => {
  let h = 2166136261;
  const s = 'rou' + idx;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 15;
};
const rTot = () => r2(rBets.r + rBets.g + rBets.b);
let rouDoc = null,
  rSyncT = 0;
const rReal = () => {
  const idx = Math.floor(NOW() / R_CYC);
  if (!rouDoc || rouDoc.idx !== idx) return [];
  return Object.entries(rouDoc.bets || {})
    .filter(([u]) => u !== G.uid)
    .map(([u, b]) => ({ uid: u, ...b }));
};
function rSync() {
  clearTimeout(rSyncT);
  rSyncT = setTimeout(() => {
    if (!G.net || !G.net.tx) return;
    const idx = Math.floor(NOW() / R_CYC),
      mine = { n: String(S.nick || '?').slice(0, 16), r: rBets.r, g: rBets.g, b: rBets.b },
      has = rTot() > 0;
    G.net
      .tx('rou', 'cur', (cur) => {
        const bets = cur && cur.idx === idx ? { ...(cur.bets || {}) } : {};
        if (has) bets[G.uid] = mine;
        else delete bets[G.uid];
        return { idx, bets };
      })
      .catch(() => {});
  }, 250);
}
function rRender() {
  const k = { r: 'rbR', g: 'rbG', b: 'rbB' },
    rp = rReal();
  for (const c in k) {
    const pl = rp.reduce((a, p) => a + (+p[c] || 0), 0);
    $(k[c]).textContent = `Ty ${fm(rBets[c])} · wszyscy ${fm(rBets[c] + rOth[c] + pl)}`;
  }
  const me = rTot() ? [{ n: (S.nick || 'Ty') + ' (ty)', r: rBets.r, g: rBets.g, b: rBets.b, me: 1 }] : [],
    all = [...me, ...rp];
  $('rPl').innerHTML = all.length
    ? '<b class="mute" style="font-size:12px">Gracze w tej rundzie</b>' +
      all
        .map(
          (p) =>
            `<span class="rpl${p.me ? ' me' : ''}"><b class="rtag">GRACZ</b> ${esc(p.n)}${p.r ? ` <i class="cr">${fm(p.r)}</i>` : ''}${p.g ? ` <i class="cg">${fm(p.g)}</i>` : ''}${p.b ? ` <i class="cb">${fm(p.b)}</i>` : ''}</span>`,
        )
        .join('')
    : '<span class="mute" style="font-size:12px">Nikt z graczy nie obstawił jeszcze tej rundy</span>';
  $('rHist').innerHTML = rHist
    .map((n) => `<span style="background:${col(n) === 'r' ? '#c0392b' : col(n) === 'g' ? '#2fbf6c' : '#2c3140'}">${n}</span>`)
    .join('');
}
function rPay(n, bets, silent) {
  const tot = r2(bets.r + bets.g + bets.b);
  if (!tot) return;
  const c = col(n),
    w = r2(bets[c] * (c === 'g' ? 14 : 2) * (1 + 0.006 * sk('h3')));
  hist('🎡', `Ruletka: wypadło ${n}`, w - tot);
  if (w < tot) insure(tot - w, silent);
  if (!silent) {
    sfx(w > tot ? 'win' : 'lose');
    flashEl($('c-rou'), w > tot);
    if (w > tot) burst($('c-rou'), c === 'g' ? '#3ddc84' : '#f0b93a');
  }
  if (c === 'g' && bets.g) S.st.rouG++;
  if (w) {
    addMoney(w);
    S.st.casOut = r2(S.st.casOut + w);
    if (w > tot) mis('cwin');
    if (!silent) toast(`🎉 Wypadło ${n} – wygrywasz ${fm(w)}`, 2600);
    if (c === 'g') ach('green');
    if (c === 'g' && w >= 5) announce(`🎡 Ruletka: ${c === 'g' ? 'zielone' : 'trafienie'} (+${fm(w)})`, c === 'g' ? 4 : 2, w);
  } else {
    if (!silent) toast(`Wypadło ${n} – tym razem nic`, 2200);
    if (tot >= 250) announce(`💀 Ruletka: wypadło ${n}, −${fm(tot)}`, 5, tot);
  }
  renderTop();
}
document.querySelector('.bets').addEventListener('click', (e) => {
  const b = e.target.closest('[data-b]');
  if (!b) return;
  if (NOW() % R_CYC > R_BET - 400) {
    toast('Zakłady zamknięte – poczekaj na następną rundę');
    return;
  }
  const a = r2(+$('rAmt').value);
  if (!(a >= 0.01)) return;
  if (!pay(a)) {
    toast('Za mało kasy');
    return;
  }
  if (!rTot()) {
    S.st.bets++;
    mis('rou');
  }
  betXp(a);
  rBets[b.dataset.b] = r2(rBets[b.dataset.b] + a);
  S.rpend = { idx: Math.floor(NOW() / R_CYC), b: { ...rBets } };
  save();
  rRender();
  renderTop();
  rSync();
});
$('rClear').addEventListener('click', () => {
  if (NOW() % R_CYC > R_BET - 400 || !rTot()) return;
  addMoney(rTot());
  rBets = { r: 0, g: 0, b: 0 };
  S.rpend = null;
  save();
  rRender();
  renderTop();
  rSync();
});
function rTick() {
  const now = NOW(),
    idx = Math.floor(now / R_CYC),
    t = now % R_CYC;
  if (idx !== rIdx) {
    rIdx = idx;
    rOth = { r: 0, g: 0, b: 0 };
    if (!rHist.length) {
      for (let k = 1; k <= 12; k++) rHist.push(rNum(idx - k));
    }
    rRender();
  }
  if (t < R_BET) {
    if (Math.random() < 0.18) {
      const c = Math.random() < 0.07 ? 'g' : Math.random() < 0.5 ? 'r' : 'b';
      rOth[c] = r2(rOth[c] + Math.exp(Math.random() * 6) / 4);
    }
    const sec = Math.ceil((R_BET - t) / 1000);
    $('rStat').textContent = `⏱️ Zakłady: ${sec} s`;
    $('rStat').className = 'rstat' + (sec <= 3 ? ' hot' : '');
    if (pane === 'casino' && ctab === 'rou') rRender();
  } else if (rDone !== idx) {
    rDone = idx;
    const n = rNum(idx),
      bets = { ...rBets };
    rBets = { r: 0, g: 0, b: 0 };
    S.rpend = null;
    save();
    $('rStat').textContent = '🎡 Losowanie…';
    $('rStat').className = 'rstat';
    const fin = () => {
      rHist.unshift(n);
      rHist.length = Math.min(rHist.length, 14);
      rPay(n, bets, false);
      rRender();
      $('rStat').textContent = `Wypadło ${n}`;
      save();
    };
    if (pane === 'casino' && ctab === 'rou' && !document.hidden)
      spinStrip($('rStrip'), 68, SEQ.length * 6 + SEQ.indexOf(n), 4500, fin);
    else setTimeout(fin, 100);
  }
}
// zakład z przeładowania strony – rozlicz po fakcie (wynik zależy tylko od numeru rundy)
function settleRoulette(delay = 0) {
  const p = S.rpend;
  if (!p || p.idx == null) return;
  const now = NOW(),
    idx = Math.floor(now / R_CYC);
  if (idx === p.idx && now % R_CYC < R_BET) {
    rBets = { ...p.b };
    return;
  }
  S.rpend = null; // najpierw kasujemy, żeby nie wypłacić dwa razy
  rBets = { r: 0, g: 0, b: 0 };
  setTimeout(() => {
    rPay(rNum(p.idx), p.b, false);
    save();
  }, delay);
}
settleRoulette(1500);
every(250, rTick);

/* jackpot – wspólny dla wszystkich: boty liczone identycznie u każdego gracza (z numeru rundy), wpłaty graczy zapisane w bazie */
const BOTS = [
  'DonejtZa2zl',
  'Sub_od_Babci',
  'Mod_z_Banem',
  'Kapitan_Lag',
  'PanPing999',
  'Ziomek_z_Czatu',
  'Hejterek_PL',
  'KlipNaYT',
  'KEKW_Krzysiek',
  'Pog_Pawel',
  'Zbysiu_z_Raidu',
  'WujekSamoZlo',
  'TataStreamera',
  'MamaWolaNaObiad',
  'Ziemniak_Esport',
  'Sebix_ze_Szczecina',
  'Karyna_GG',
  'Janusz_Biznesu',
  'Grazyna_Gamba',
  'Bombel_420',
  'Kuzyn_Mariusza',
  'StreamSnajper',
  'Kebab_po_Streamie',
  'Wasaty_Mod',
  'Dzban_z_Lobby',
  'Kocur_AFK',
  'Bigos_Gaming',
  'Pierogi_Pro',
  'Szwagier_na_Prime',
  'TikTokowy_Typ',
  'Gimbus_2009',
  'Boomer_z_Neostrady',
  'Pan_z_Biedry',
  'Zbyszek_z_Osiedla',
  'Ferdek_z_Kanapy',
  'Wiedzmin_z_Balut',
  'Lurker_Lucjan',
  'Emotka_Monka',
  'Jasiu_Spamer',
  'Pan_Od_Donejtow',
  'Raid_Rafal',
  'Klikbajt_Kuba',
  'Hype_Train_Henryk',
  'Subathon_Stefan',
  'Czat_Wyciszony',
  'Banan_za_Spam',
  'Gamba_Gienek',
  'Patus_z_Discorda',
];
const WHALE = 'Maciek_Kurierzyna 🚚';
const PCOL = ['#4b9bff', '#f0b93a', '#b86bff', '#3ddc84', '#ff6fb1', '#5fe0d6', '#c9d1dc', '#ff9f43', '#7f8cff', '#a3e048'];
const JMAX = 50,
  JPER = 10,
  J_SPIN = 5000,
  J_GAP = 11000;
let jSel = [],
  jBusy = false;
const JR = [
  { n: 'Mała', min: 0, max: 10, lo: 0.1, hi: 10 },
  { n: 'Średnia', min: 0, max: 100, lo: 1, hi: 100 },
  { n: 'Duża', min: 0, max: 1000, lo: 10, hi: 1000 },
  { n: 'Wielka', min: 0, max: 5000, lo: 50, hi: 5000 },
  { n: 'Mega', min: 0, max: 10000, lo: 100, hi: 10000 },
  { n: 'High roller', min: 0, max: 25000, lo: 250, hi: 25000 },
  { n: 'Bez limitu', min: 0, max: 1e12, lo: 1000, hi: 150000 },
];
const rLim = (x) => (x.max >= 1e11 ? 'bez limitu' : 'do ' + fm(x.max).replace(',00', ''));
if ((S.jroom || 0) >= JR.length) S.jroom = 0;
const room = () => JR[S.jroom || 0];
const hs = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
const mb32 = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const JDOC = {},
  JC = {},
  JPLAN = {},
  JHIST = {},
  jSpun = {};
function candAt(target, r) {
  let lo = 0,
    hi = CANDS.length - 1;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (CANDS[m].v < target) lo = m + 1;
    else hi = m;
  }
  return CANDS[Math.max(0, Math.min(CANDS.length - 1, lo + Math.floor((r() - 0.5) * 16)))];
}
function seedItem(c, r) {
  const sk = D.skins[c.n];
  let f = null;
  if (c.w !== 'V') {
    const i = WORD.indexOf(c.w);
    let lo = Math.max(WLO[i], sk.min),
      hi = Math.min(WHI[i], sk.max);
    if (lo >= hi) {
      lo = sk.min;
      hi = sk.max;
    }
    f = lo + r() * (hi - lo);
  }
  return { n: c.n, w: c.w, f, st: !!c.st, r: sk.r };
}
function botPlan(ri, rid) {
  const k = ri + ':' + rid;
  if (JPLAN[k]) return JPLAN[k];
  const R = JR[ri],
    r = mb32(hs('jb' + k)),
    names = BOTS.slice();
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [names[i], names[j]] = [names[j], names[i]];
  }
  const out = [];
  let t = 1200 + r() * 3000;
  const wAt = r() < 0.4 ? Math.floor(r() * Math.min(10, names.length)) : -1;
  names.forEach((nm, ix) => {
    const whale = ix === wAt,
      cnt = whale ? 3 + Math.floor(r() * 4) : 1 + Math.floor(r() * (r() < 0.8 ? 4 : 7)),
      tv = whale ? R.hi * (0.75 + r() * 0.25) : Math.exp(Math.log(R.lo) + r() * (Math.log(R.hi) - Math.log(R.lo))),
      items = [];
    for (let j = 0; j < cnt; j++) items.push(seedItem(candAt(tv / cnt, r), r));
    out.push({ name: whale ? WHALE : nm, bot: true, whale, at: t, items });
    t += 1500 + r() * 5500;
  });
  const ks = Object.keys(JPLAN);
  if (ks.length > 80) delete JPLAN[ks[0]];
  return (JPLAN[k] = out);
}
function jState(ri, R) {
  const ev = [
    ...botPlan(ri, R.rid).map((b) => ({ ...b, at: R.start + b.at })),
    ...(R.pl || []).map((p) => ({ name: p.nick, uid: p.uid, real: true, at: p.at, items: p.items || [], v0: p.v })),
  ].sort((a, b) => a.at - b.at);
  const parts = [];
  let n = 0,
    drawAt = null,
    ci = 0;
  for (const e of ev) {
    const items = e.items.slice(0, JMAX - n);
    if (!items.length) break;
    n += items.length;
    parts.push({
      ...e,
      me: e.uid && e.uid === G.uid,
      items,
      v: e.real && e.v0 != null && items.length === e.items.length ? e.v0 : items.reduce((a, i) => a + priceOf(i), 0),
      col: e.uid === G.uid ? '#ff5a3c' : e.whale ? '#f0b93a' : PCOL[ci++ % PCOL.length],
    });
    if (n >= JMAX) {
      drawAt = e.at;
      break;
    }
  }
  return { parts, drawAt };
}
const J_BL = 216e5; // co 6 h numeracja rund startuje od nowa (rid = blok*1000), żeby nie odtwarzać całej historii po każdym włączeniu gry
function jCur(ri) {
  const now = NOW(),
    d0 = JDOC[ri],
    bl = Math.floor(now / J_BL),
    base = bl * 1000,
    d = d0 && d0.rid >= base ? d0 : null;
  let c = JC[ri];
  if (c && c.R.rid < base) {
    JHIST[ri + ':' + c.R.rid] = c;
    c = null;
  }
  if (!c || (d && d.rid > c.R.rid) || (d && d.rid === c.R.rid && d !== c.d)) {
    const R =
      d && d.rid != null ? { rid: d.rid, start: d.start, pl: d.pl || [] } : c ? c.R : { rid: base, start: bl * J_BL, pl: [] };
    if (d && d.rid === R.rid) R.pl = d.pl || [];
    c = JC[ri] = { R, d, st: jState(ri, R) };
  }
  let g = 0;
  while (c.st.drawAt != null && now >= c.st.drawAt + J_GAP && g++ < 990) {
    JHIST[ri + ':' + c.R.rid] = c;
    const R = { rid: c.R.rid + 1, start: c.st.drawAt + J_GAP, pl: d && d.rid === c.R.rid + 1 ? d.pl || [] : [] };
    c = JC[ri] = { R, d, st: jState(ri, R) };
  }
  const ks = Object.keys(JHIST);
  if (ks.length > 40) for (const k of ks.slice(0, ks.length - 40)) delete JHIST[k];
  return c;
}
const jPh = (c) => {
  const now = NOW(),
    a = c.st.drawAt;
  return a == null || now < a ? 'open' : now < a + J_SPIN ? 'spin' : 'done';
};
const jVis = (c) => {
  const now = NOW();
  return c.st.parts.filter((p) => p.at <= now);
};
const jItems = (ps) => ps.reduce((a, p) => a + p.items.length, 0),
  jPot = (ps) => ps.reduce((a, p) => a + p.v, 0);
function jWin(ri, c) {
  const d = JDOC[ri];
  if (d && d.rid === c.R.rid && d.res) {
    const w = c.st.parts.find((p) => p.name === d.res.name && (!d.res.uid || p.uid === d.res.uid));
    if (w) return w;
  }
  const P = jPot(c.st.parts),
    r = mb32(hs('jw' + ri + ':' + c.R.rid));
  let x = r() * P;
  for (const p of c.st.parts) {
    x -= p.v;
    if (x <= 0) return p;
  }
  return c.st.parts[c.st.parts.length - 1];
}
function jTick() {
  if (!CANDS.length) return;
  JR.forEach((R, ri) => {
    const c = jCur(ri),
      ph = jPh(c),
      d = JDOC[ri];
    // zapisz wynik w bazie, gdy w rundzie są prawdziwi gracze (wszyscy widzą ten sam wynik)
    if (ph !== 'open' && d && d.rid === c.R.rid && !d.res && (d.pl || []).length && G.net && G.net.tx && !c.resW) {
      c.resW = 1;
      const w = jWin(ri, c);
      G.net
        .tx('jack', String(ri), (cur) =>
          cur && cur.rid === c.R.rid && !cur.res ? { ...cur, res: { name: w.name, uid: w.uid || null } } : undefined,
        )
        .catch(() => {});
    }
    if (
      ph === 'spin' &&
      ri === (S.jroom || 0) &&
      pane === 'casino' &&
      ctab === 'jack' &&
      !document.hidden &&
      !jSpun[ri + ':' + c.R.rid]
    ) {
      jSpun[ri + ':' + c.R.rid] = 1;
      jSpin(ri, c);
    }
  });
  jResolve();
  if (pane === 'casino' && ctab === 'jack') jRender();
}
function jSpin(ri, c) {
  const win = jWin(ri, c),
    ps = c.st.parts,
    P = jPot(ps);
  jBusy = true;
  const pick = () => {
    let y = Math.random() * P;
    for (const p of ps) {
      y -= p.v;
      if (y <= 0) return p;
    }
    return ps[0];
  };
  $('jStrip').innerHTML = Array.from({ length: 50 }, (_, i) => (i === 42 ? win : pick()))
    .map(
      (p) => `<div class="jtile${p.real ? ' real' : ''}" style="background:${p.col}">${p.real ? '⭐ ' : ''}${esc(p.name)}</div>`,
    )
    .join('');
  spinStrip($('jStrip'), 90, 42, 4600, () => {
    jBusy = false;
  });
}
// rozliczenie mojej wpłaty (także po przeładowaniu strony)
function jResolve() {
  const jl = S.jlive;
  if (!jl) return;
  if (jl.rid == null) {
    if (Array.isArray(jl.items)) S.inv.push(...jl.items);
    S.jlive = null;
    save();
    return;
  }
  const c0 = jCur(jl.ri);
  let c = c0.R.rid === jl.rid ? c0 : JHIST[jl.ri + ':' + jl.rid];
  if (!c) {
    if (c0.R.rid < jl.rid) return;
    c = {
      R: { rid: jl.rid, start: jl.start, pl: [jl.entry] },
      st: jState(jl.ri, { rid: jl.rid, start: jl.start, pl: [jl.entry] }),
    };
  }
  if (c.st.drawAt == null || NOW() < c.st.drawAt + J_SPIN) return;
  const me = c.st.parts.find((p) => p.uid === G.uid);
  S.jlive = null;
  const R = JR[jl.ri];
  if (!me) {
    S.inv.push(...jl.items);
    toast('↩️ Pula zapełniła się przed twoją wpłatą – skiny wróciły do ekwipunku', 3500);
    save();
    renderTop();
    return;
  }
  const win = jWin(jl.ri, c),
    P = jPot(c.st.parts);
  if (win.uid === G.uid) {
    const others = c.st.parts
      .filter((p) => p !== me)
      .flatMap((p) => p.items.map((i) => mkItem(i.n, i.f, i.st)))
      .sort((a, b) => priceOf(a) - priceOf(b));
    let fee = 0;
    const keep = [];
    for (const i of others) {
      const v = priceOf(i);
      if (fee + v <= P * Math.max(0.02, 0.05 - 0.006 * sk('h1'))) fee += v;
      else keep.push(i);
    }
    S.inv.push(...jl.items);
    withSrc({ k: 'jack', p: (me.v / Math.max(0.01, P)) * 100 }, () => keep.forEach(addInv));
    const won = keep.reduce((a, i) => a + priceOf(i), 0) + me.v;
    S.st.jackW++;
    hist('💰', `Jackpot ${R.n}: wygrana`, won - me.v);
    sfx('win');
    flashEl($('c-jack'), true);
    burst($('c-jack'), '#f0b93a', 40);
    S.st.casOut = r2(S.st.casOut + won);
    ach('jack');
    mis('cwin');
    msg(
      '💰',
      'Wygrałeś jackpot!',
      `${R.n}: pula ${fm(P)} – twoja szansa była ${((me.v / P) * 100).toFixed(1)}%. Dostajesz skiny warte ${fm(won)} (kasyno wzięło ${fm(fee)}).`,
    );
    if (P / me.v >= 5 && P >= 10)
      announce(`💰 Jackpot ×${Math.round(P / me.v)}: ${fm(P)} (${((me.v / P) * 100).toFixed(1)}% szans)`, 3, P);
  } else {
    hist('💰', `Jackpot ${R.n}: przegrana`, -me.v);
    sfx('lose');
    flashEl($('c-jack'), false);
    toast(`${R.n}: pulę ${fm(P)} wygrał ${win.real ? '⭐ ' : ''}${win.name} 😢`, 3500);
    if (me.v >= 250) announce(`💀 Przegrał ${fm(me.v)} w jackpocie (${((me.v / P) * 100).toFixed(0)}% szans)`, 5, me.v);
  }
  save();
  renderTop();
  if (pane === 'casino' && ctab === 'jack') renderJack();
}
function jRender() {
  if (!CANDS.length) return;
  const ri = S.jroom || 0,
    c = jCur(ri),
    ph = jPh(c),
    vis = ph === 'open' ? jVis(c) : c.st.parts,
    P = jPot(vis),
    n = jItems(vis);
  $('jRooms').innerHTML = JR.map((x, i) => {
    const q = jCur(i),
      qp = jPh(q),
      qv = qp === 'open' ? jVis(q) : q.st.parts,
      real = qv.filter((p) => p.real).length,
      mine = qv.some((p) => p.me);
    return `<button class="ghost${ri === i ? ' on' : ''}${real ? ' hasreal' : ''}" data-jr="${i}">${x.n} <span class="mute">${rLim(x)}</span><small class="jrl">${fm(jPot(qv))} · ${qp === 'open' ? jItems(qv) + '/' + JMAX : 'losuje'}${real ? ` · 👥 ${real}` : ''}${mine ? ' · ⭐ ty' : ''}</small></button>`;
  }).join('');
  $('jPot').textContent = fm(P);
  $('jCnt').textContent = `${n}/${JMAX} skinów · ${vis.length} graczy`;
  const left = JMAX - n,
    win = ph === 'done' ? jWin(ri, c) : null;
  $('jTimer').textContent =
    ph === 'spin' ? 'Losowanie…' : ph === 'done' ? `🏆 ${win.real ? '⭐ ' : ''}${win.name}` : `Zostało ${left} miejsc`;
  $('jTimer').className = 'big' + (ph === 'open' && left <= 8 ? ' hot' : '');
  $('jBar').innerHTML = P ? vis.map((p) => `<i style="flex:${p.v};background:${p.col}"></i>`).join('') : '';
  $('jPlayers').innerHTML = vis.length
    ? vis
        .slice()
        .sort((a, b) => !!b.real - !!a.real || b.v - a.v)
        .map(
          (p) =>
            `<div class="${p.me ? 'me ' : ''}${p.real ? 'real' : ''}${p.whale ? ' whale' : ''}${win && win === p ? ' win' : ''}"><i style="background:${p.col}"></i><span>${p.real ? '<b class="rtag">GRACZ</b> ' : '🤖 '}${esc(p.name)}${p.me ? ' (ty)' : ''} · ${p.items.length} skin.</span><b>${fm(p.v)}</b><span class="mute">${P ? ((p.v / P) * 100).toFixed(1) : 0}%</span></div>`,
        )
        .join('')
    : '<span class="mute">Pusta pula – wrzuć skiny jako pierwszy. Każdy wpłaca raz na rundę, maks. 10 skinów. Losowanie startuje przy 50 skinach – wrzuć ostatnie i zasnajp boty! Rundy są wspólne dla wszystkich graczy. Kasyno bierze 5%.</span>';
  const me = vis.some((p) => p.me) || (S.jlive && S.jlive.ri === ri && S.jlive.rid === c.R.rid);
  $('jGo').disabled = ph !== 'open' || me;
  $('jGo').textContent =
    ph !== 'open'
      ? 'Runda się kończy…'
      : me
        ? '✓ Jesteś w tej rundzie'
        : left <= 8
          ? `🎯 Snajp! (${left} miejsc)`
          : 'Dołącz do rundy';
}
function renderJack() {
  if (!D) return;
  const ids = new Set(S.inv.map((i) => i.id));
  jSel = jSel.filter((id) => ids.has(id));
  const s = S.inv.slice().sort((a, b) => priceOf(b) - priceOf(a));
  $('jInv').innerHTML = s.length
    ? s.map((it) => tile(it, `data-jid="${it.id}"`, true, jSel.includes(it.id) ? 'sel' : '')).join('')
    : '<div class="empty">Brak skinów do wrzucenia.</div>';
  const V = jSel.reduce((a, id) => a + priceOf(S.inv.find((i) => i.id === id)), 0),
    R = room();
  $('jVal').textContent = `${jSel.length} skin. · ${fm(V)} · wpłata ${rLim(R)}`;
  $('jVal').style.color = V && (V < R.min || V > R.max) ? 'var(--red)' : '';
  jRender();
}
$('jAll').addEventListener('click', () => {
  const R = room(),
    c = jCur(S.jroom || 0),
    cap = Math.min(JPER, JMAX - jItems(jVis(c)));
  let tot = 0;
  jSel = [];
  S.inv
    .slice()
    .sort((a, b) => priceOf(b) - priceOf(a))
    .forEach((it) => {
      const v = priceOf(it);
      if (jSel.length < cap && tot + v <= R.max) {
        jSel.push(it.id);
        tot += v;
      }
    });
  if (!jSel.length) {
    toast('Brak skinów mieszczących się w limicie pokoju');
    return;
  }
  toast(`🔥 ALL IN: ${jSel.length} skinów za ${fm(tot)}`);
  renderJack();
});
$('jRooms').addEventListener('click', (e) => {
  const b = e.target.closest('[data-jr]');
  if (!b || jBusy) return;
  S.jroom = +b.dataset.jr;
  jSel = [];
  renderJack();
});
$('jInv').addEventListener('click', (e) => {
  const el = e.target.closest('[data-jid]');
  if (!el) return;
  const id = +el.dataset.jid,
    i = jSel.indexOf(id);
  if (i >= 0) jSel.splice(i, 1);
  else if (jSel.length < JPER) jSel.push(id);
  renderJack();
});
$('jGo').addEventListener('click', () => {
  const ri = S.jroom || 0,
    R = JR[ri],
    c = jCur(ri);
  if (jPh(c) !== 'open') return;
  if (!G.net || !G.net.tx) {
    toast('Jackpot wymaga połączenia z internetem');
    return;
  }
  if (S.jlive) {
    toast('Masz już wpłatę w trwającej rundzie – poczekaj na wynik', 3000);
    return;
  }
  if (c.R.pl.some((p) => p.uid === G.uid)) {
    toast(`Już jesteś w tej rundzie – jedna wpłata na rundę`, 3000);
    return;
  }
  const free = JMAX - jItems(jVis(c));
  if (jSel.length > free) {
    toast(`W puli zostało miejsca na ${free} skin.`);
    return;
  }
  const mine = takeInv(jSel),
    V = r2(mine.reduce((a, i) => a + priceOf(i), 0));
  if (!mine.length || V < 0.1 || V < R.min || V > R.max) {
    S.inv.push(...mine);
    toast(
      !mine.length || V < 0.1 ? 'Wybierz skiny warte łącznie min. $0,10' : `W pokoju „${R.n}” wpłata musi być ${rLim(R)}`,
      2800,
    );
    renderJack();
    return;
  }
  jSel = [];
  const entry = {
    uid: G.uid,
    nick: String(S.nick || '?').slice(0, 16),
    items: mine.map((i) => ({ n: i.n, w: i.w, f: i.f == null ? null : i.f, st: !!i.st, r: i.r })),
    v: V,
    at: NOW(),
  };
  const rid = c.R.rid,
    start = c.R.start;
  S.jlive = { ri, rid, start, items: mine, entry };
  save();
  renderTop();
  renderJack();
  $('jGo').disabled = true;
  G.net
    .tx('jack', String(ri), (cur) => {
      if (cur && cur.rid > rid) return undefined;
      const base = cur && cur.rid === rid ? cur : { rid, start, pl: [], res: null };
      if ((base.pl || []).some((p) => p.uid === G.uid) || (base.pl || []).length >= 12 || base.res) return undefined;
      return { rid, start, pl: [...(base.pl || []), entry], res: null };
    })
    .then(() => {
      S.st.bets++;
      mis('jack');
      betXp(V);
      const left = JMAX - jItems(jVis(jCur(ri)));
      toast(left <= 0 ? `🎯 Snajp! Domknąłeś pulę – losowanie!` : `✅ Wpłacono ${fm(V)} – zostało ${left} miejsc`, 2600);
      save();
      jRender();
    })
    .catch((e) => {
      S.inv.push(...mine);
      S.jlive = null;
      save();
      toast(G.txMsg(e, 'Nie udało się dołączyć – runda się zmieniła, spróbuj jeszcze raz'), 3500);
      renderJack();
    });
});
every(500, () => {
  if (D) jTick();
});
