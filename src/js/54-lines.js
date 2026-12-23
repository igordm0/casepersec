/* ===== 0.40: LINIE — zarabiają, ale nie otwierają =====
   Linia handluje jedną skrzynką i daje tylko $. Skiny i kolekcje są wyłącznie z ręcznego otwierania.
   Pętla: otwierasz ręcznie → rośnie mistrzostwo i kolekcja tej skrzynki → jej linia zarabia więcej → stać cię na kolejne.
   Co kilka-kilkanaście minut linia dorzuca darmową skrzynkę do magazynu, którą też otwierasz sam. */
let AUT = 0;
const LNP = Lines.LINE_PRICES,
  nf1 = (x) => x.toFixed(1).replace('.', ',');
const fms = (v) =>
  v >= 1e6 ? '$' + (v / 1e6).toFixed(2).replace('.', ',') + ' mln' : v >= 1e3 ? '$' + nf(Math.round(v)) : fm(v);
const L_ = () => (S.ln ||= Save.newLines());
/* mistrzostwo: tylko za skrzynki otwarte ręcznie */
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
const lnOne = (c) => c.price + keyOf(c),
  lnColl = (c) => {
    const p = collProg(c);
    return p.have / p.total;
  };
let fevT = 0,
  fev = 0,
  gRush = 0,
  gClk = 0;
const fevOn = () => fevT > Date.now();
const lnSpd = () => (fevOn() ? 4 : 1) * (gRush > Date.now() ? 5 : 1) * (hhInfo().on ? 1.5 : 1);
// liczby pochodzą z logic/lines.js, tu tylko podajemy stan gracza
const lnT = (c) => Lines.cycleTime(lnOne(c), L_().sp);
const lnRate = (c) =>
  Lines.lineRate({
    cost: lnOne(c),
    mastery: lmL(c.name),
    stars: lmS(c.name),
    collection: lnColl(c),
    speed: L_().sp,
    price: L_().vm,
    player: mult() * presM(),
  });
const lnFT = (c) => Lines.freeCaseTime(lnOne(c), L_().lk),
  lnCap = () => Lines.storageCap(L_().ml),
  lnFr = (c) => L_().fr[c] | 0,
  lnFrAll = () => Lines.freeTotal(L_().fr);
const lnFree = (c) => c.kind !== 'custom' && unlocked(c);
const lnNm = (c) =>
  c.name.replace(/ (Weapon Case|Case|Collection|Souvenir Package|Sticker Capsule|Capsule)$/, '').replace(/^The /, '') || c.name;
/* każda linia handluje inną skrzynką; '' = najlepiej zarabiająca z wolnych */
let lnPickC = [],
  lnPickT = 0;
function lnPick() {
  if (!D) return [];
  if (lnPickC.length === L_().s.length && Date.now() - lnPickT < 1500) return lnPickC;
  lnPickT = Date.now();
  const s = L_().s,
    used = new Set(s.map((x) => x.c).filter(Boolean)),
    Q = D.cases
      .filter((c) => lnFree(c) && !used.has(c.name))
      .map((c) => [c, lnRate(c)])
      .sort((a, b) => b[1] - a[1]);
  let q = 0;
  return (lnPickC = s.map((x) => {
    if (x.c) {
      const c = D.cases.find((y) => y.name === x.c);
      if (c && lnFree(c)) return c;
    }
    return Q[q] ? Q[q++][0] : null;
  }));
}
const lnSec = () => (D && S.ln ? lnPick().reduce((a, c) => a + (c ? lnRate(c) : 0), 0) * lnSpd() : 0);
function lmAdd(cs, n) {
  const l = L_(),
    a = lmL(cs.name);
  l.m[cs.name] = lmN(cs.name) + n;
  const b = lmL(cs.name);
  lnPickT = 0;
  if (b > a) {
    lmSumT = 0;
    setTimeout(() => toast(`🎓 ${lnNm(cs)}: mistrzostwo ${b}! Linia zarabia +${b * 15}%`, 2600), 900);
    sfx('win');
  }
  return b;
}

/* --- pętla linii --- */
const lnR = [];
let lnTk = Date.now(),
  lnUi = 0;
const lnFreeAdd = (c, dt) => Lines.accrueFree(L_(), c.name, dt, lnFT(c));
function lnAdv(dt) {
  const l = L_(),
    P = lnPick();
  l.s.forEach((x, i) => {
    const c = P[i];
    if (!c) return;
    const r = (lnR[i] = lnR[i] || {});
    x.p = (+x.p || 0) + dt / lnT(c);
    const k = Math.floor(x.p);
    if (k > 0) {
      x.p -= k;
      const v = r2(Math.max(0.01, lnRate(c) * lnT(c) * k));
      addMoney(v);
      l.cash = r2(l.cash + v);
      l.n += k;
      r.pay = (r.pay || 0) + v;
    }
  });
}
every(100, () => {
  const n = Date.now(),
    dt = Math.min(1.5, (n - lnTk) / 1000);
  lnTk = n;
  if (!D || G.away || gateOn || !S.nick) return;
  if (!fevOn() && fev > 0) fev = Math.max(0, fev - dt * 4);
  lnAdv(dt * lnSpd());
  lnPick().forEach((c, i) => {
    if (c && lnFreeAdd(c, dt) && lnR[i]) lnR[i].gift = 1;
  });
  if (pane === 'click') lnDraw();
  if (n - lnUi > 1000) {
    lnUi = n;
    renderTop();
  }
});
/* klik monety: przyspiesza linie i ładuje gorączkę */
function lnClick(crit) {
  const l = L_();
  if (D) lnAdv(crit ? 0.6 : 0.2);
  if (fevOn()) return;
  fev = Math.min(100, fev + (crit ? 5 : 2.5));
  if (fev >= 100) {
    fev = 0;
    fevT = Date.now() + 12e3;
    l.fv++;
    sfx('gold');
    vib([20, 30, 40]);
    toast('🔥 GORĄCZKA! Linie ×4 przez 12 sekund', 2200);
    FX.confetti(50, ['#FF8A54', '#FFC95C', '#FF5A2E']);
  }
}

/* --- rysowanie --- */
const GIFT =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.300v9.400L12 21l-8-4.300V7.300zM4 7.300l8 4.400 8-4.400M12 11.700V21"/></svg>';
const lnCell = (i) =>
  `<div class="lnc" data-i="${i}"><button class="lnx" data-ln="${i}"><span class="lni"><img alt=""></span><span class="lnm"><span class="lnh"><b></b><em></em></span><span class="lnp"><i></i><b></b></span><span class="lnq"></span></span></button><button class="lng2" data-lf="${i}">${GIFT}<b></b><small></small><i></i></button></div>`;
const lnOff = (c, q, nx) =>
  q
    ? `<div class="lnc add off"><b>Linia ${nx + q + 1}</b><small>${fms(c)}</small></div>`
    : `<button class="lnc add" data-lnadd><b>+ Nowa linia</b><small>${fms(c)}</small></button>`;
let lnKey = '';
function lnDraw() {
  const l = L_(),
    P = lnPick(),
    g = $('lns'),
    nx = l.s.length;
  if (lnKey !== nx || !g.children.length) {
    lnKey = nx;
    g.innerHTML =
      l.s.map((_, i) => lnCell(i)).join('') +
      LNP.slice(nx)
        .map((c, q) => lnOff(c, q, nx))
        .join('');
  }
  const ad = g.querySelector('[data-lnadd]');
  if (ad) ad.classList.toggle('can', S.money >= LNP[nx]);
  const full = lnFrAll() >= lnCap();
  l.s.forEach((x, i) => {
    const e = g.children[i],
      c = P[i],
      r = (lnR[i] = lnR[i] || {});
    if (!e || !c) return;
    const q = (k) => e.querySelector(k);
    if (e.dataset.c !== c.name) {
      e.dataset.c = c.name;
      q('.lni img').src = IMG(c.img);
      q('.lnh b').textContent = lnNm(c);
    }
    const m = lmL(c.name),
      s = lmS(c.name),
      T = lnT(c) / lnSpd(),
      v = lnRate(c) * lnT(c),
      n = lnFr(c.name),
      bar = q('.lnp i');
    bar.style.width = T < 0.5 ? '100%' : x.p * 100 + '%';
    bar.classList.toggle('rs', x.p < (r.lp || 0));
    r.lp = x.p;
    const set = (k, t) => {
      const z = q(k);
      if (z.textContent !== t) z.textContent = t;
    };
    set('.lnp b', '+' + fm(v));
    set('.lnh em', (s ? '★'.repeat(s) + ' ' : '') + 'M' + m);
    const pr = collProg(c);
    set(
      '.lnq',
      m < 10
        ? `${lmN(c.name)}/${LM[m]} otwarć do M${m + 1} · ${S.cdone[c.name] ? 'kolekcja ✓' : `${pr.have}/${pr.total}`}`
        : `mistrzostwo MAX · ${pr.have}/${pr.total}`,
    );
    const f = q('.lng2');
    f.classList.toggle('has', n > 0);
    set('.lng2 b', n ? '×' + n : '');
    set('.lng2 small', n ? 'Otwórz' : full ? 'pełny' : lnTime(lnFT(c) * (1 - ((l.fp || {})[c.name] || 0))));
    q('.lng2 i').style.height = (n ? 0 : ((l.fp || {})[c.name] || 0) * 100) + '%';
    if (r.pay) {
      if (T >= 0.5 || Math.random() < 0.12) lnFloat(e, '+' + fm(r.pay), '');
      r.pay = 0;
    }
    if (r.gift) {
      r.gift = 0;
      lnFloat(e, 'Darmowa skrzynka!', 'nw');
      sfx('drop');
    }
  });
  $('lnCapT').textContent = `Magazyn ${lnFrAll()}/${lnCap()}`;
  $('fevB').style.width = (fevOn() ? (fevT - Date.now()) / 120 : fev) + '%';
  $('fevW').classList.toggle('on', fevOn());
  $('fevT').textContent = fevOn() ? `Gorączka ×4 · ${Math.ceil((fevT - Date.now()) / 1000)} s` : 'Klikaj, żeby odpalić gorączkę';
  document.body.classList.toggle('frenzy', fevOn() || gRush > Date.now());
}
function lnFloat(e, t, c) {
  if (!fxOk() && !c) return;
  const d = document.createElement('span');
  d.className = 'lnf ' + c;
  d.textContent = t;
  e.appendChild(d);
  setTimeout(() => d.remove(), c ? 1500 : 900);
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
    setRolls(c);
    renderTop();
  }
}
$('lns').addEventListener('click', (e) => {
  const a = e.target.closest('[data-lnadd]');
  if (a) {
    const l = L_(),
      c = LNP[l.s.length];
    if (!pay(c)) {
      toast(`Nowa linia kosztuje ${fms(c)}`, 1800);
      return;
    }
    l.s.push({ c: '', p: 0 });
    lnPickT = 0;
    sfx('gold');
    burst(a, '#FF9C5A', 40);
    toast(`Masz ${l.s.length} ${l.s.length < 5 ? 'linie' : 'linii'}!`, 2000);
    save();
    renderTop();
    lnDraw();
    return;
  }
  const f = e.target.closest('[data-lf]');
  if (f) {
    const c = lnPick()[+f.dataset.lf];
    if (lnFr(c.name)) lnGo(c, 1);
    else
      toast(
        lnFrAll() >= lnCap()
          ? 'Magazyn pełny. Otwórz darmowe skrzynki, żeby wpadały następne'
          : `Ta linia da darmową skrzynkę za ${lnTime(lnFT(c) * (1 - ((L_().fp || {})[c.name] || 0)))}`,
        2400,
      );
    return;
  }
  const b = e.target.closest('[data-ln]');
  if (b) lnOpen(+b.dataset.ln);
});

/* --- ulepszenia w jednym pasku --- */
const UPM = { sp: [60, 1.45], vm: [80, 1.35], ml: [100, 1.5], lk: [100, 1.45], of: [150, 2.5] },
  upc = (k) => r2(UPM[k][0] * UPM[k][1] ** L_()[k]);
const UPG = [
  [
    'sp',
    'Szybkość',
    'linie zarabiają szybciej o 6%',
    () => L_().sp,
    () => upc('sp'),
    25,
    () => L_().sp++,
    () => `×${nf1(1.06 ** L_().sp)}`,
    '<path d="M4 17a8.500 8.500 0 1 1 16 0"/><path d="M12 16l4.500-6.500"/>',
    '#5EB0FF',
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
    'vm',
    'Ceny',
    'linie zarabiają o 4% więcej',
    () => L_().vm,
    () => upc('vm'),
    200,
    () => L_().vm++,
    () => `+${L_().vm * 4}%`,
    '<path d="M4 19l6-7 4 3.500L20 7"/><path d="M15 7h5v5"/>',
    '#54E594',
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
    '#FFC44D',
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
    'klika monetę za ciebie',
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
    '+1 h pracy, gdy cię nie ma',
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
const UP_GROWTH = { cl: 1.55, cr: 2.5, al: 1.6 };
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

/* --- okno linii --- */
let lnI = 0,
  lnSort = 'z';
function lnOpen(i) {
  lnI = i;
  lnBox();
  $('m-line').classList.add('on');
}
const lnTime = (t) => (t < 60 ? `${Math.ceil(t)} s` : t < 3600 ? `${Math.ceil(t / 60)} min` : `${nf1(t / 3600)} h`);
function lnBox() {
  const l = L_(),
    cs = lnPick()[lnI];
  if (!cs) return;
  const m = lmL(cs.name),
    s = lmS(cs.name),
    n = lmN(cs.name),
    auto = !l.s[lnI].c,
    p = collProg(cs);
  $('lnT').textContent = `Linia ${lnI + 1}`;
  $('lnCur').innerHTML =
    `<img src="${esc(IMG(cs.img))}" alt=""><div><b>${esc(lnNm(cs))}${auto ? ' <u>auto</u>' : ''}</b><span>zarabia ${fm(lnRate(cs) * 60)}/min</span><span>kolekcja ${p.have}/${p.total}: +${Math.round((p.have / p.total) * 100)}% · darmowa co ${lnTime(lnFT(cs))}</span></div><div class="lnmx"><b>${s ? '★'.repeat(s) + ' ' : ''}Mistrzostwo ${m}/10: +${m * 15}%</b><div class="xpbar"><i style="width:${m >= 10 ? 100 : ((n - (m ? LM[m - 1] : 0)) / (LM[m] - (m ? LM[m - 1] : 0))) * 100}%"></i></div>${m >= 10 && s < 5 ? `<button class="btn green" data-star="${esc(cs.name)}">Zdobądź ★ +50% na stałe</button>` : `<button class="btn" data-lgo="${esc(cs.name)}">${m >= 10 ? 'Otwieraj' : `Otwórz jeszcze ${LM[m] - n}, żeby zarabiać +15%`}</button>`}</div>`;
  document.querySelectorAll('#lnS button').forEach((b) => b.classList.toggle('on', b.dataset.s === lnSort));
  const P = lnPick(),
    A = D.cases.filter(lnFree),
    f = {
      z: (a, b) => lnRate(b) - lnRate(a),
      k: (a, b) => lnColl(b) - lnColl(a) || lnOne(a) - lnOne(b),
      m: (a, b) => lmN(b.name) - lmN(a.name),
    }[lnSort];
  $('lnG').innerHTML =
    `<button class="lnk${auto ? ' on' : ''}" data-lc=""><span class="lka">Auto</span><b>Najlepiej płatna</b><small>sama się zmienia</small></button>` +
    A.sort(f)
      .slice(0, 60)
      .map((c) => {
        const q = collProg(c),
          i = P.indexOf(c);
        return `<button class="lnk${l.s[lnI].c === c.name ? ' on' : ''}" data-lc="${esc(c.name)}"${i >= 0 && i !== lnI ? ' data-used="1"' : ''}><img src="${esc(IMG(c.img))}" alt="" loading="lazy"><b>${esc(lnNm(c))}</b><small>${i >= 0 && i !== lnI ? `linia ${i + 1} · ` : ''}${lnSort === 'k' ? `${q.have}/${q.total}` : lnSort === 'm' ? `M${lmL(c.name)} · ${lmN(c.name)} otw.` : `${fm(lnRate(c) * 60)}/min`}</small></button>`;
      })
      .join('');
}
$('m-line').addEventListener('click', (e) => {
  const q = (k) => e.target.closest(k);
  let a;
  if ((a = q('[data-lc]'))) {
    const l = L_(),
      nm = a.dataset.lc,
      cur0 = lnPick()[lnI].name;
    const o = nm ? l.s.findIndex((x, i) => i !== lnI && x.c === nm) : -1;
    if (o >= 0) l.s[o].c = cur0;
    l.s[lnI].c = nm;
    l.s[lnI].p = 0;
    lnPickT = 0;
    save();
    lnBox();
    sfx('tap');
  } else if ((a = q('[data-s]'))) {
    lnSort = a.dataset.s;
    lnBox();
  } else if ((a = q('[data-lgo]'))) {
    $('m-line').classList.remove('on');
    lnGo(D.cases.find((c) => c.name === a.dataset.lgo));
  } else if ((a = q('[data-star]'))) {
    const c = a.dataset.star,
      l = L_();
    if (lmL(c) < 10 || lmS(c) >= 5) return;
    l.st[c] = lmS(c) + 1;
    l.m[c] = 0;
    lmSumT = lnPickT = 0;
    sfx('gold');
    FX.confetti(120);
    toast('★ Gwiazdka: linia +50% na stałe, mistrzostwo od zera', 2600);
    save();
    lnBox();
  } else if (q('#lnOk')) $('m-line').classList.remove('on');
});

/* --- zarobki: skąd leci kasa --- */
$('money').parentElement.addEventListener('click', () => {
  const row = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`,
    P = lnPick().filter(Boolean),
    ls = P.reduce((a, c) => a + lnRate(c), 0);
  $('rtR').innerHTML =
    P.map((c, i) => row(`${i + 1}. ${esc(lnNm(c))}`, fm(lnRate(c) * 60))).join('') +
    row('Auto-klik', fm(perSec() * 60)) +
    (gabPH() ? row('Gablota', fm(gabPH() / 60)) : '') +
    row('<b>Razem na minutę</b>', fm((ls + perSec()) * 60 + gabPH() / 60));
  $('rtN').textContent =
    'Linię podnosisz ręcznym otwieraniem jej skrzynki: +15% za poziom mistrzostwa i do +100% za pełną kolekcję.';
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
    FX.spark(x, y, '#FFC95C', 50, 480);
    FX.coins(x, y, 18, '#FFD36E', '#E8920C');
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
    toast('🚀 Linie ×5 przez 30 sekund!', 2600);
  } else if (q < 0.88) {
    const v = r2(evM() * 3 + (lnSec() / lnSpd()) * 600);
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
    c = gClk > n ? ['Klik ×7', gClk] : gRush > n ? ['Linie ×5', gRush] : null,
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

/* --- instrukcja --- */
function howShow() {
  const c = D.cases.find((x) => x.name === 'Kilowatt Case') || D.cases[0],
    im = `<img src="${esc(IMG(c.img))}" alt="">`,
    it = c.items
      .slice(-3)
      .map((n) => `<img src="${esc(imgOf(n))}" alt="">`)
      .join('');
  $('hwG').innerHTML = [
    [
      `<div class="hw3">${it}</div><span class="hwb">M3 → M4</span>`,
      'Otwierasz skrzynki',
      'Tylko tak zdobywasz skiny i kolekcje. Każde otwarcie podnosi mistrzostwo tej skrzynki.',
    ],
    [
      `${im}<span class="hwb g">+$ co kilka sekund</span>`,
      'Jej linia zarabia więcej',
      'Linie dają $ cały czas, także gdy cię nie ma. Im lepiej znasz skrzynkę, tym więcej płaci.',
    ],
    [
      `${im}<span class="hwb">gratis ×2</span>`,
      'Dostajesz darmowe skrzynki',
      'Linie odkładają je do magazynu. Gdy jest pełny, nowe nie wpadają, więc wracaj i otwieraj.',
    ],
  ]
    .map(([p, t, d], i) => `<div><div class="hwi">${p}</div><b>${i + 1}. ${t}</b><span>${d}</span></div>`)
    .join('');
  $('m-how').classList.add('on');
  lsSet('casepersec-how-ln2', '1');
}
$('hwOk').addEventListener('click', () => $('m-how').classList.remove('on'));
$('hwQ').addEventListener('click', howShow);
every(700, () => {
  if (!D || gateOn || !S.nick || pane !== 'click' || !pnSeen || mq.length || document.querySelector('.modal.on')) return;
  let v = 0;
  v = lsGet('casepersec-how-ln2');
  if (!v) howShow();
});

/* --- praca pod nieobecność: tylko $ i darmowe skrzynki --- */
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
  const P = lnPick().filter(Boolean),
    ln = r2(P.reduce((a, c) => a + lnRate(c), 0) * effective),
    ac = r2(effective * r2(S.al * 0.08 * mult() * (1 + 0.08 * sk('k4')) * presM())),
    gb = r2(((gabPH() * dt) / 3600) * 0.75),
    f0 = lnFrAll();
  for (let t = 0; t < dt; t += 60) P.forEach((c) => lnFreeAdd(c, Math.min(60, dt - t)));
  const fr = lnFrAll() - f0;
  addMoney(r2(ln + ac + gb));
  l.cash = r2(l.cash + ln);
  S.last = Date.now();
  save();
  renderTop();
  if (dt < 60 || (!ln && !ac && !gb && !fr)) return; // krótka przerwa: zarobek wpada bez okienka
  const h = Math.floor(dt / 3600),
    mi = Math.floor((dt % 3600) / 60),
    row = (a, b, c) => `<div><span>${a}</span><b${c ? ` style="color:var(${c})"` : ''}>${b}</b></div>`,
    top = P.filter((c) => lnFr(c.name)).sort((a, b) => lnFr(b.name) - lnFr(a.name))[0];
  $('bkT').textContent =
    `Linie pracowały ${h ? h + ' h ' : ''}${mi} min${away > cap + 60 ? ` (limit ${Math.round(cap / 3600)} h, zwiększysz go ulepszeniem Noc)` : ''}`;
  $('bkR').innerHTML =
    (ln ? row('Linie', '+' + fm(ln), '--green') : '') +
    (ac ? row('Auto-klik', '+' + fm(ac), '--green') : '') +
    (gb ? row('Gablota', '+' + fm(gb), '--green') : '') +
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
  FX.coins(r.left + r.width / 2, r.bottom, 24, '#FFD36E', '#E8920C');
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
    done = Save.migrateLines(S, (n) => names.has(n));
  if (!done) return;
  lmSumT = lnPickT = 0;
  if (done.fromTeam) {
    addMoney(done.fromTeam.cash);
    const n = L_().s.length;
    msg(
      '🎁',
      'Drużyna zamieniona na linie',
      `Za poziom ${done.fromTeam.level} dostajesz ${fm(done.fromTeam.cash)} i ${n} ${n < 2 ? 'linię' : 'linie'} na start.`,
    );
  }
  if (done.fromOldLines)
    lnPick()
      .filter(Boolean)
      .slice(0, 3)
      .forEach((c) => (L_().fr[c.name] = lnFr(c.name) + 3));
}
every(500, () => {
  if (pane === 'click') upDraw();
});
