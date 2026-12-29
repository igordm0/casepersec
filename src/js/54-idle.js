/* ===== 0.42: zarobek w tle — gablota, mistrzostwo, dostawy, gorączka, ulepszenia ===== */
const nf1 = (x) => x.toFixed(1).replace('.', ',');
const fms = (v) =>
  v >= 1e6 ? '$' + (v / 1e6).toFixed(2).replace('.', ',') + ' mln' : v >= 1e3 ? '$' + nf(Math.round(v)) : fm(v);
const L_ = () => (S.ln ||= Save.newLines());
/* mistrzostwo: tylko za skrzynki otwarte ręcznie; podnosi zarobek skinów z tej skrzynki w gablocie */
const LM = Lines.MASTERY;
const lmN = (c) => L_().m[c] | 0,
  lmL = (c) => Lines.masteryLevel(lmN(c)),
  lmS = (c) => L_().st[c] | 0;
let lmSum = 0,
  lmSumT = 0;
const lmAll = () => {
  if (Date.now() - lmSumT > 3000) {
    lmSumT = Date.now();
    lmSum = 0;
    const l = L_();
    for (const c in l.m) lmSum += lmL(c);
    for (const c in l.st) lmSum += 10 * lmS(c);
  }
  return lmSum;
};
function lmAdd(cs, n) {
  const l = L_(),
    a = lmL(cs.name);
  l.m[cs.name] = lmN(cs.name) + n;
  const b = lmL(cs.name);
  if (b > a) {
    lmSumT = 0;
    gabDirty();
    setTimeout(() => toast(`🎓 ${lnNm(cs)}: mistrzostwo ${b}! Skiny z niej zarabiają w gablocie +${b * 5}%`, 2800), 900);
    sfx('win');
  }
  return b;
}
function lmStar(name) {
  if (lmL(name) < 10 || lmS(name) >= 5) return;
  const l = L_();
  l.st[name] = lmS(name) + 1;
  l.m[name] = 0;
  lmSumT = 0;
  gabDirty();
  sfx('gold');
  FX.confetti(120);
  toast('★ Gwiazdka: skiny z tej skrzynki zarabiają +50% na stałe, mistrzostwo od zera', 3000);
  save();
}
const lnNm = (c) =>
  c.name.replace(/ (Weapon Case|Case|Collection|Souvenir Package|Sticker Capsule|Capsule)$/, '').replace(/^The /, '') || c.name;
const lnTime = (t) => (t < 60 ? `${Math.ceil(t)} s` : t < 3600 ? `${Math.ceil(t / 60)} min` : `${nf1(t / 3600)} h`);

/* --- gorączka i tempo --- */
let fevT = 0,
  fev = 0,
  gRush = 0,
  gClk = 0;
const fevOn = () => fevT > Date.now();
const gabSpd = () => (fevOn() ? 4 : 1) * (gRush > Date.now() ? 5 : 1) * (hhInfo().on ? 1.5 : 1);
const lnSec = () => (D && S.gabI ? gabSec() * gabSpd() : 0);

/* --- dostawy: co kilka minut darmowa skrzynka, otwierasz ją sam --- */
const lnCap = () => Lines.storageCap(L_().ml),
  lnFr = (c) => L_().fr[c] | 0,
  lnFrAll = () => Lines.freeTotal(L_().fr);
const dlvT = () => Gab.deliveryTime(L_().lk);
function dlvAdv(dt) {
  const l = L_();
  let n = 0;
  if (lnFrAll() >= lnCap()) return 0;
  l.dp = (+l.dp || 0) + dt / dlvT();
  while (l.dp >= 1 && lnFrAll() < lnCap()) {
    l.dp -= 1;
    // połowa dostaw to skrzynka, którą akurat kompletujesz, reszta losowa z odblokowanych
    const g = nextGoal(),
      A = D.cases.filter((c) => kindOf(c) === 'case' && unlocked(c)),
      c = g && kindOf(g.c) === 'case' && Math.random() < 0.5 ? g.c : rnd(A.length ? A : [D.cases[0]]);
    l.fr[c.name] = lnFr(c.name) + 1;
    n++;
  }
  l.dp = Math.min(1, l.dp);
  return n;
}
const dlvTop = () => {
  const f = L_().fr;
  let b = null;
  for (const c in f) if (f[c] > 0 && (!b || f[c] > f[b])) b = c;
  return b && D.cases.find((c) => c.name === b);
};

/* --- pętla --- */
let lnTk = Date.now(),
  lnUi = 0,
  gabAcc = 0,
  gabFx = [];
every(200, () => {
  const n = Date.now(),
    dt = Math.min(1.5, (n - lnTk) / 1000);
  lnTk = n;
  if (!D || G.away || gateOn || !S.nick) return;
  if (!fevOn() && fev > 0) fev = Math.max(0, fev - dt * 4);
  gabAdv(dt);
  if (dlvAdv(dt)) {
    sfx('drop');
    toast('📦 Dostawa: darmowa skrzynka czeka w zakładce Graj', 2200);
  }
  if (n - lnUi > 1000) {
    lnUi = n;
    renderTop();
    vitDraw();
  }
  if (pane === 'click') fevDraw();
});
function gabAdv(dt) {
  const v = lnSec() * dt;
  if (!v) return;
  gabAcc += v;
  if (gabAcc >= 0.01) {
    const p = Math.floor(gabAcc * 100) / 100;
    gabAcc -= p;
    addMoney(p);
    gl_().cash = r2(gl_().cash + p);
    S.st.gabE = r2((S.st.gabE || 0) + p);
  }
  if (pane !== 'click' || !fxOk()) return;
  // każdy skin co kilka sekund wyrzuca swoją wypłatę
  gabInfo().rows.forEach((r, i) => {
    const f = (gabFx[i] ||= { t: i * 0.6, v: 0 });
    f.v += r.pay * gabSpd() * dt;
    f.t += dt * (fevOn() ? 3 : 1);
    if (f.t < 4.2 || f.v < 0.005) return;
    const e = $('vit').querySelector(`[data-vs="${i}"]`);
    if (e) vitFloat(e, '+' + fm(f.v));
    f.t = 0;
    f.v = 0;
  });
}
function vitFloat(e, t) {
  const d = document.createElement('span');
  d.className = 'vf';
  d.textContent = t;
  e.appendChild(d);
  setTimeout(() => d.remove(), 1100);
}
/* stuknięcie w skrzynkę: skiny w gablocie od razu dorzucają swoje i ładuje się gorączka */
function lnClick(crit) {
  if (D) gabAdv(crit ? 0.6 : 0.2);
  if (fevOn()) return;
  fev = Math.min(100, fev + (crit ? 5 : 2.5));
  if (fev >= 100) {
    fev = 0;
    fevT = Date.now() + 12e3;
    L_().fv++;
    sfx('gold');
    vib([20, 30, 40]);
    toast('🔥 GORĄCZKA! Gablota ×4 przez 12 sekund', 2200);
    FX.confetti(50, ['#FF8A54', '#f2a900', '#FF5A2E']);
  }
}
function fevDraw() {
  $('fevB').style.width = (fevOn() ? (fevT - Date.now()) / 120 : fev) + '%';
  $('fevW').classList.toggle('on', fevOn());
  $('fevT').textContent = fevOn() ? `Gorączka ×4 · ${Math.ceil((fevT - Date.now()) / 1000)} s` : 'Stukaj, żeby odpalić gorączkę';
  const hot = fevOn() || gRush > Date.now();
  document.body.classList.toggle('frenzy', hot);
  if (glOk() && GLB.hot !== hot && fxOk()) {
    GLB.hot = hot;
    CGL.fever(hot); // w gorączce wieko jest uchylone, a ze środka bije światło
  }
}
function lnGo(c, free) {
  if (spinning || !c) return;
  const n = free ? Math.min(S.mo || 1, Math.max(1, lnFr(c.name))) : null;
  go('cases');
  ckind = kindOf(c);
  document.querySelectorAll('#caseTabs button').forEach((x) => x.classList.toggle('on', x.dataset.k === ckind));
  openView(D.cases.indexOf(c));
  if (n) {
    cnt = n;
    renderCnt();
    renderTop();
  }
}

/* --- ulepszenia w jednym pasku --- */
const UPM = { ml: [100, 1.5], lk: [100, 1.45], of: [150, 2.5] },
  upc = (k) => r2(UPM[k][0] * UPM[k][1] ** L_()[k]);
const UPG = [
  [
    'gl',
    'Światła',
    'gablota zarabia o 6% więcej',
    () => gl_().l,
    () => r2(60 * 1.4 ** gl_().l),
    80,
    () => {
      gl_().l++;
      gabDirty();
    },
    () => `×${nf1(Gab.lightMul(gl_().l))}`,
    '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900V16h7v-2.100A6 6 0 0 0 12 3z"/>',
    '#FFC44D',
  ],
  [
    'ml',
    'Magazyn',
    'miejsce na 2 darmowe skrzynki więcej',
    () => L_().ml,
    () => upc('ml'),
    20,
    () => L_().ml++,
    () => `${lnCap()} szt.`,
    '<path d="M12 3l7 4v8l-7 4-7-4V7z"/><path d="M5 7l7 4 7-4M12 11v8"/>',
    '#BB8CFF',
  ],
  [
    'lk',
    'Dostawy',
    'darmowe skrzynki o 6% częściej',
    () => L_().lk,
    () => upc('lk'),
    25,
    () => L_().lk++,
    () => `+${L_().lk * 6}%`,
    '<path d="M12 3.500l2.500 5.300 5.800.7-4.300 4 1.100 5.800L12 16.500l-5.100 2.800L8 13.500l-4.300-4 5.800-.7z"/>',
    '#54E594',
  ],
  [
    'cl',
    'Siła klika',
    'więcej $ za klik',
    () => S.cl,
    () => c1(),
    999,
    () => S.cl++,
    () => fm(perClick()),
    '<path d="M9 11V5.500a1.700 1.700 0 0 1 3.400 0V10l4.900 1.100a2.600 2.600 0 0 1 2 2.900l-.6 4.200a3.300 3.300 0 0 1-3.300 2.800h-3.200a4 4 0 0 1-3.100-1.500L5.400 15a1.700 1.700 0 0 1 2.500-2.200L9 13.700z"/>',
    '#FF9A4D',
  ],
  [
    'cr',
    'Kryt',
    '+2,5% szansy na kryta',
    () => S.cr,
    () => c3(),
    10,
    () => S.cr++,
    () => `${nf1(critCh() * 100)}%`,
    '<path d="M13 2.500L5 13.500h6l-1 8 8-11h-6z"/>',
    '#FF6B5E',
  ],
  [
    'al',
    'Auto-klik',
    'stuka w skrzynkę za ciebie',
    () => S.al,
    () => c2(),
    999,
    () => S.al++,
    () => fm(perSec()) + '/s',
    '<circle cx="12" cy="12" r="3.200"/><path d="M12 2.800v3M12 18.200v3M2.800 12h3M18.200 12h3M5.500 5.500l2.100 2.100M16.400 16.400l2.100 2.100M5.500 18.500l2.100-2.100M16.400 7.600l2.100-2.100"/>',
    '#9DB4D6',
  ],
  [
    'of',
    'Noc',
    '+1 h zarobku, gdy cię nie ma',
    () => L_().of,
    () => upc('of'),
    10,
    () => L_().of++,
    () => `${6 + L_().of} h`,
    '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',
    '#8F9BFF',
  ],
];
let upK = 1;
upK = +lsGet('casepersec-upk') || 1;
const UP_GROWTH = { gl: 1.4, cl: 1.55, cr: 2.5, al: 1.6 };
const upPlan = (u) =>
  Lines.bulkPlan({
    level: u[3](),
    max: u[5],
    cost: u[4](),
    growth: UPM[u[0]] ? UPM[u[0]][1] : UP_GROWTH[u[0]],
    limit: upK,
    money: S.money,
  });
$('ups').innerHTML = UPG.map(
  (u) =>
    `<button class="upb" data-u="${u[0]}" style="--c:${u[9]}"><span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">${u[8]}</svg></span><span class="upx"><b>${u[1]}</b><small></small></span><span class="upc"></span></button>`,
).join('');
function upDraw() {
  if (!D) return;
  $('ups')
    .querySelectorAll('.upb')
    .forEach((e, i) => {
      const u = UPG[i],
        p = upPlan(u);
      e.querySelector('small').textContent = `poz. ${u[3]()} · ${u[7]()}`;
      e.querySelector('.upc').textContent = p.max ? 'MAX' : (p.n > 1 ? `+${p.n} · ` : '') + fms(p.c);
      e.classList.toggle('can', !p.max && S.money >= p.c);
      e.classList.toggle('mx', !!p.max);
      e.title = u[2];
    });
  document.querySelectorAll('#upK button').forEach((b) => b.classList.toggle('on', +b.dataset.k === upK));
}
$('ups').addEventListener('click', (e) => {
  const b = e.target.closest('[data-u]');
  if (!b) return;
  const u = UPG.find((x) => x[0] === b.dataset.u),
    p = upPlan(u);
  if (p.max) return;
  if (S.money < p.c) {
    toast(`${u[1]}: ${u[2]}. Potrzebujesz ${fm(p.c)}`, 2200);
    return;
  }
  let n = 0;
  while (n < p.n && u[3]() < u[5] && S.money >= u[4]() && pay(u[4]())) {
    u[6]();
    n++;
  }
  if (!n) return;
  sfx('win');
  burst(b, u[9], 14);
  save();
  renderTop();
  upDraw();
});
$('upK').addEventListener('click', (e) => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  upK = +b.dataset.k;
  lsSet('casepersec-upk', upK);
  upDraw();
});

/* --- skąd leci kasa --- */
$('money').parentElement.addEventListener('click', () => {
  const row = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`,
    g = gabInfo(),
    s = gabSpd();
  $('rtR').innerHTML =
    g.rows.map((r) => row(esc(r.n), fm(r.pay * 60 * s))).join('') +
    row('Auto-klik', fm(perSec() * 60)) +
    row('<b>Razem na minutę</b>', fm((g.sum * s + perSec()) * 60));
  $('rtN').textContent =
    `W gablocie liczy się cena skina, mistrzostwo jego skrzynki (+5% za poziom), światła (×${nf1(Gab.lightMul(gl_().l))}) i premie za zestawy (+${Math.round(g.bonus * 100)}%).`;
  $('m-rate').classList.add('on');
});
$('rtOk').addEventListener('click', () => $('m-rate').classList.remove('on'));

/* --- złota paczka: losowa nagroda za obecność --- */
let pkEl = null,
  pkAt = Date.now() + 9e4;
const pkGap = () => (3.5 + Math.random() * 4) * 6e4;
function pkSpawn(now) {
  if (pkEl) return;
  const b = document.createElement('button');
  b.id = 'gpk';
  b.setAttribute('aria-label', 'Złota paczka');
  b.innerHTML =
    '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 22l24-11 24 11v23L32 57 8 45z" fill="#E89B12"/><path d="M8 22l24 11v24L8 45z" fill="#FFC53D"/><path d="M8 22l24-11 24 11-24 11z" fill="#FFE59A"/><path d="M19 16.800l24 11.200v9l-6-3v-3L13 19.600z" fill="#FF6A3A"/></svg>';
  const w = innerWidth,
    h = innerHeight;
  b.style.left = w * 0.2 + Math.random() * w * 0.55 + 'px';
  b.style.top = h * 0.24 + Math.random() * h * 0.45 + 'px';
  b.style.setProperty('--dx', (Math.random() < 0.5 ? -1 : 1) * w * 0.14 + 'px');
  document.body.appendChild(b);
  pkEl = b;
  sfx('open');
  const off = () => {
    if (pkEl === b) {
      pkEl = null;
      pkAt = Date.now() + pkGap();
    }
    b.remove();
  };
  b._t = setTimeout(off, now ? 25000 : 16000);
  b.addEventListener('click', (e) => {
    if (!e.isTrusted) return;
    clearTimeout(b._t);
    const r = b.getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2;
    FX.spark(x, y, '#f2a900', 50, 480);
    FX.bills(x, y, 18);
    sfx('gold');
    vib([20, 30, 40]);
    off();
    pkRew();
  });
}
function pkRew() {
  const l = L_(),
    q = Math.random(),
    n = Date.now();
  l.pk++;
  if (q < 0.32) {
    gClk = n + 25e3;
    toast('⚡ Klik ×7 przez 25 sekund!', 2600);
  } else if (q < 0.62) {
    gRush = n + 30e3;
    toast('🚀 Gablota ×5 przez 30 sekund!', 2600);
  } else if (q < 0.88) {
    const v = r2(evM() * 3 + gabSec() * 600);
    addMoney(v);
    hist('🎁', 'Złota paczka', v);
    toast(`💰 Złota paczka: +${fm(v)}`, 2600);
  } else {
    evS().fs++;
    toast('🎡 Złota paczka: darmowy spin kołem!', 2600);
  }
  renderTop();
  save();
}
every(500, () => {
  const n = Date.now(),
    c = gClk > n ? ['Klik ×7', gClk] : gRush > n ? ['Gablota ×5', gRush] : null,
    b = $('buffT');
  b.hidden = !c;
  if (c) b.innerHTML = `${c[0]} <b>${Math.ceil((c[1] - n) / 1000)} s</b>`;
  if (
    pane === 'click' &&
    !pkEl &&
    n > pkAt &&
    D &&
    S.nick &&
    !gateOn &&
    document.visibilityState === 'visible' &&
    !document.querySelector('.modal.on') &&
    (!G.active || G.active())
  )
    pkSpawn();
});

/* --- praca pod nieobecność: $ z gabloty i dostawy --- */
let offPaid = 0; // ta sama nieobecność płaci raz, nawet gdy naraz wczyta się gra i konto
function offline(from = S.last, stillOpen = false) {
  if (!from || !D || G.away || from === offPaid) return;
  offPaid = from;
  const l = L_(),
    away = (Date.now() - from) / 1000,
    cap = (6 + l.of + sk('i1')) * 3600,
    { counted: dt, effective } = Lines.awayCredit(away, cap / 3600, 0.5 + 0.04 * sk('i1'), stillOpen);
  if (dt < 1) return;
  lnTk = Date.now();
  const ln = r2(gabSec() * effective),
    ac = r2(effective * r2(S.al * 0.08 * mult() * (1 + 0.08 * sk('k4')) * presM())),
    fr = dlvAdv(dt);
  addMoney(r2(ln + ac));
  gl_().cash = r2(gl_().cash + ln);
  S.last = Date.now();
  save();
  renderTop();
  if (dt < 60 || (!ln && !ac && !fr)) return; // krótka przerwa: zarobek wpada bez okienka
  const h = Math.floor(dt / 3600),
    mi = Math.floor((dt % 3600) / 60),
    row = (a, b, c) => `<div><span>${a}</span><b${c ? ` style="color:var(${c})"` : ''}>${b}</b></div>`,
    top = dlvTop();
  $('bkT').textContent =
    `Nie było cię ${h ? h + ' h ' : ''}${mi} min${away > cap + 60 ? ` (limit ${Math.round(cap / 3600)} h, zwiększysz go ulepszeniem Noc)` : ''}`;
  $('bkR').innerHTML =
    (ln ? row('Gablota', '+' + fm(ln), '--green') : '') +
    (ac ? row('Auto-klik', '+' + fm(ac), '--green') : '') +
    row('Darmowe skrzynki', `${lnFrAll()} do otwarcia`, '--gold');
  $('bkB').innerHTML = top
    ? `<button class="bkf" data-bf="${esc(top.name)}"><img src="${esc(IMG(top.img))}" alt=""><b>×${lnFr(top.name)}</b><small>Otwórz teraz</small></button>`
    : '';
  $('bkB').hidden = !top;
  $('m-back').classList.add('on');
  sfx('win');
}
$('bkOk').addEventListener('click', () => {
  $('m-back').classList.remove('on');
  const r = $('money').getBoundingClientRect();
  FX.bills(r.left + r.width / 2, r.bottom, 24);
});
$('bkB').addEventListener('click', (e) => {
  const b = e.target.closest('[data-bf]');
  if (b) {
    $('m-back').classList.remove('on');
    lnGo(
      D.cases.find((c) => c.name === b.dataset.bf),
      1,
    );
  }
});
/* migracje starych zapisów (logika i testy: logic/save.js) */
function runMigrations() {
  if (!D) return;
  const names = new Set(D.cases.map((c) => c.name)),
    old = Save.migrateLines(S, (n) => names.has(n)),
    had = !!(S.opened || S.clicks),
    now = Save.migrateGablota(S, (l) => Gab.fromLines(l, Lines.LINE_PRICES));
  lmSumT = 0;
  gabDirty();
  if (old && old.fromTeam) addMoney(old.fromTeam.cash);
  if (!now) return;
  const cash = r2(now.refund + (now.levels ? evM() * 6 * now.levels : 0));
  if (cash) addMoney(cash);
  // pusta gablota nic nie daje, więc na start układamy ją z tego, co gracz ma
  if (had && !gabItems().length && S.inv.length) {
    S.gabI = [];
    const ids = new Set(gabBest());
    S.gabI = takeInv([...ids]);
    gabDirty();
  }
  if (had && cash)
    msg(
      '🎁',
      'Linie zamienione na gablotę',
      `Zwrot za linie i dawne skrzynie: ${fm(cash)}. Teraz zarabiają twoje skiny w gablocie na ekranie Graj.`,
    );
}
every(500, () => {
  if (pane === 'click') upDraw();
});
