/* ===== nowy wygląd: ekran Graj, motyw, arkusze ===== */
$('navBack').addEventListener('click', () => go(lastMain));
document.body.classList.add('pane-click');
let goalC = null,
  goalT = 0;
function nextGoal() {
  if (goalC && Date.now() - goalT < 2500) return goalC;
  goalT = Date.now();
  const L = D.cases
    .filter((c) => c.kind !== 'custom' && !S.cdone[c.name] && unlocked(c))
    .map((c) => ({ c, p: collProg(c) }))
    .sort(
      (a, b) =>
        b.p.done - a.p.done ||
        b.p.have / b.p.total - a.p.have / a.p.total ||
        (kindOf(b.c) === 'case') - (kindOf(a.c) === 'case') ||
        a.c.price + keyOf(a.c) - (b.c.price + keyOf(b.c)),
    );
  const g = L[0];
  if (!g) return (goalC = null);
  const k = kindOf(g.c),
    nx = D.cases.filter((c) => kindOf(c) === k && c.cn === cdK(k) + 1)[0],
    r = myR();
  return (goalC = { ...g, nx, rk: r < 17 && RK_T[r + 1] === cdN() + 1 ? RANKS[r + 1][0] : null });
}
/* skrzynka stojąca na blacie: następny cel, a bez celu ostatnio otwierana */
const homeCase = () => (nextGoal() || {}).c || D.cases.find((c) => kindOf(c) === 'case');
function renderGoal() {
  const g = nextGoal(),
    b = $('goal'),
    c = homeCase();
  b.hidden = !c;
  if (!c) return;
  const key = c.name + (g ? `${g.p.have}${g.p.done}${g.nx ? g.nx.name : ''}` : '') + lnFr(c.name);
  if (b.dataset.k === key) return goalPay();
  b.dataset.k = key;
  const done = g && g.p.done;
  b.innerHTML = `<button class="gl1" data-g="v"><img src="${esc(IMG(c.img))}" alt=""><span><b>${esc(shortCase(c))}</b><small>${done ? 'Kolekcja gotowa' : g ? `${g.p.have}/${g.p.total}${g.rk ? `, ranga ${g.rk}` : ''}` : 'Wszystko zebrane'}</small></span>${g ? `<u class="xpbar"><i style="width:${(g.p.have / g.p.total) * 100}%"></i></u>` : ''}</button><button class="btn${done ? ' green' : ''}" data-g="${done ? 'd' : 'o'}">${done ? 'Odbierz' : 'Otwórz <i></i>'}</button>`;
  goalPay();
  glSync();
}
/* cena i stan przycisku na bieżąco, pasek w przycisku pokazuje, ile już uzbierane */
function goalPay() {
  if (pane !== 'click' || !D) return;
  const o = $('goal').querySelector('[data-g=o]');
  if (!o) return;
  const c = lnCost(homeCase(), 1),
    t = c > 0 ? fm(c) : 'gratis',
    ok = S.money >= c;
  if (o.lastElementChild.textContent !== t) o.lastElementChild.textContent = t;
  o.classList.toggle('no', !ok);
  o.style.setProperty('--p', ok ? '100%' : ((S.money / c) * 100).toFixed(1) + '%');
}
$('goal').addEventListener('click', (e) => {
  const g = nextGoal(),
    a = e.target.closest('[data-g]')?.dataset.g,
    c = homeCase();
  if (!a || spinning) return;
  if (a === 'd') {
    renderMis();
    const b = [...document.querySelectorAll('#p-mis [data-cc]')].find((x) => x.dataset.cc === g.c.name);
    if (b) {
      b.click();
      goalC = null;
      goalT = 0;
      renderGoal();
    } else go('mis');
    return;
  }
  if (a === 'o' && S.money < lnCost(c, 1)) {
    toast(`Brakuje ${fm(lnCost(c, 1) - S.money)}. Stukaj w skrzynkę`, 1600);
    return;
  }
  lnGo(c, a === 'o' && lnFr(c.name) ? 1 : 0);
  if (a === 'o') {
    if (!lnFr(c.name)) cnt = 1;
    renderCnt();
    doOpen();
  }
});
const art = (id, k, h) => {
  const e = $(id);
  if (e.dataset.k !== String(k)) {
    e.dataset.k = k;
    e.innerHTML = h();
  }
};
function renderHome() {
  if (!D || pane !== 'click') return;
  renderGoal();
  glSync();
  vitDraw();
  const d = (S.mis && S.mis.d) || [],
    rd = [...d, ...((S.mis && S.mis.w) || [])].filter((m) => m.done && !m.cl).length,
    dn = d.filter((m) => m.done).length,
    nn = d.length || 3;
  $('hMis').textContent = rd ? `Odbierz ${rd}` : 'Misje';
  $('hMisD').textContent = rd ? 'nagroda czeka' : ($('misReset').textContent || 'co 2 h').replace('nowe ', '');
  $('hMis').closest('.hc').classList.toggle('rdy', !!rd);
  {
    const pr = (d.reduce((a, m) => a + Math.min(1, m.prog / m.goal), 0) / nn) * 100;
    art('aMis', Math.round(pr) + dn / 10, () => `<i class="aring">${dn}/${nn}</i>`);
  }
  {
    const r = S.tr && S.tr.run,
      left = trFreeAt() - Date.now();
    $('hTr').textContent = r ? fm(r.v) : 'Do noża';
    $('hTrD').textContent = r ? `wymiana ${r.step + 1}/${Lad.MAX_TRADES}` : left > 0 ? 'wystaw skina' : 'darmowy start';
    $('hTr')
      .closest('.hc')
      .classList.toggle('rdy', !!r || left <= 0);
    art('aTr', r ? r.it.n : 'k', () => `<img src="${esc(imgOf(r ? r.it.n : trPoster()))}" alt="">`);
    const o = mkHot();
    $('hMk').textContent = 'Rynek';
    $('hMkD').textContent = o ? `okazja ${fms(o.price)}` : 'okazje co 20 min';
    art('aMk', o ? o.n : '-', () => (o ? `<img src="${esc(imgOf(o.n))}" alt="">` : ''));
    const dc = dlvTop(),
      n = lnFrAll();
    $('hDl').textContent = n ? `Dostawa ×${n}` : 'Dostawa';
    $('hDlD').textContent = n >= lnCap() ? 'magazyn pełny' : `za ${lnTime(dlvT() * (1 - (L_().dp || 0)))}`;
    $('hDl')
      .closest('.hc')
      .classList.toggle('rdy', n > 0);
    art('aDl', dc ? dc.name : '-', () => `<img src="${esc(IMG((dc || D.cases.find((c) => kindOf(c) === 'case')).img))}" alt="">`);
  }
  const f = whFree(),
    l = WHC - (Date.now() - evS().ft);
  $('hWh').textContent = f ? `Koło ×${f}` : 'Koło';
  $('hWhD').textContent = f ? 'darmowy spin' : `za ${Math.floor(l / 36e5)} h ${Math.floor((l % 36e5) / 6e4)} min`;
  $('hWh').closest('.hc').classList.toggle('rdy', !!f);
}
$('p-click').addEventListener('scroll', (e) => document.body.classList.toggle('scr', e.target.scrollTop > 24), { passive: true });
/* podpowiedzi dla nowych graczy */
function tipTick() {
  const t = $('tip');
  let el = null,
    tx = '';
  if (D && S.nick && !gateOn && !document.querySelector('.modal.on') && !spinning && S.lvl < 4 && !S.pres) {
    if (S.clicks < 12 && !S.opened) {
      if (pane === 'click') {
        el = $('coin');
        tx = 'Stukaj w skrzynkę, żeby zarobić pierwszą kasę';
      }
    } else if (!S.opened && S.money >= 3) {
      if (pane === 'click') {
        el = $('goal');
        tx = 'Stać cię na pierwszą skrzynkę!';
      } else if (pane === 'cases' && cur != null) {
        el = $('openBtn');
        tx = 'Otwórz i zobacz, co wypadnie';
      } else if (pane === 'cases') {
        el = $('cases').querySelector('[data-ci]');
        tx = 'Wybierz skrzynkę';
      }
    } else if (S.opened && S.opened < 4 && pane === 'click') {
      el = $('goal');
      tx = 'Zbierz wszystkie skiny ze skrzynki, a odblokujesz następną';
    }
  }
  if (!el || el.hidden) {
    t.classList.remove('on');
    return;
  }
  const r = el.getBoundingClientRect();
  t.textContent = tx;
  t.classList.add('on');
  const sd = !!el.closest('#rail');
  t.classList.toggle('sd', sd);
  if (sd) {
    t.classList.remove('dn');
    t.style.left = r.right + 12 + 'px';
    t.style.top = r.top + r.height / 2 + 'px';
    return;
  }
  const up = el.id !== 'coin' && r.top > 90;
  t.classList.toggle('dn', !up);
  t.style.left = Math.max(130, Math.min(innerWidth - 130, r.left + r.width / 2)) + 'px';
  t.style.top = (up ? r.top - 10 : r.bottom + 10) + 'px';
}
every(500, tipTick);
/* drobne reakcje interfejsu */
document.addEventListener(
  'pointerdown',
  (e) => {
    const b = e.target.closest('button,.rrow,.mi,.lrow');
    if (!b || b.disabled || b.id === 'coin' || b.closest('#mnG')) return;
    if (b.dataset.g === 'o' || b.id === 'openBtn' || b.id === 'opGo' || b.closest('#op')) return vib(6);
    if (b.closest('#rail')) sfx('nav');
    else sfx('tap');
    vib(4);
  },
  { passive: true },
);
function navFx() {
  document.body.classList.remove('nav');
  void document.body.offsetWidth;
  document.body.classList.add('nav');
  clearTimeout(navFx.t);
  navFx.t = setTimeout(() => document.body.classList.remove('nav'), 900);
}
const tiltOf = (box, sel, k = 16) =>
  box.addEventListener(
    'pointermove',
    (e) => {
      const i = box.querySelector(sel);
      if (!i || !fxOk()) return;
      const r = box.getBoundingClientRect();
      i.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * k * 2 + 'deg');
      i.style.setProperty('--rx', -((e.clientY - r.top) / r.height - 0.5) * k + 'deg');
    },
    { passive: true },
  );
tiltOf($('dImg'), 'img', 18);
$('fxBtn').classList.toggle('on', FXON);
document.documentElement.classList.toggle('nofx', !FXON);
$('fxBtn').addEventListener('click', () => {
  FXON = !FXON;
  lsSet('casepersec-fx', FXON ? '1' : '0');
  $('fxBtn').classList.toggle('on', FXON);
  document.documentElement.classList.toggle('nofx', !FXON);
  hudTog();
});
hudTog();
turboSet(OP.turbo);
/* ekran startowy */
{
  const t0 = Date.now(),
    sp = $('splash'),
    iv = setInterval(() => {
      if ((D && Date.now() - t0 > 900) || Date.now() - t0 > 7000) {
        glSync();
        clearInterval(iv);
        sp.classList.add('out');
        navFx();
        setTimeout(() => sp.remove(), 520);
      }
    }, 80);
}
every(1000, () => {
  renderHome();
  $('avL').textContent = (S.nick || 'C').slice(0, 1).toUpperCase();
  $('avDot').classList.toggle('on', $('profDot').classList.contains('on'));
});
const MCL = {
  'm-sk': 'skOk',
  'm-cf': 'cfOk',
  'm-gab': 'gabCancel',
  'm-sets': 'stOk',
  'm-perk': '',
  'm-stk': 'stkOk',
  'm-msg': 'msgOk',
  'm-var': 'varX',
  'm-boost': 'bX',
  'm-multi': 'mmKeep',
  'm-cust': 'cbX',
  'm-bt': 'btX',
  'm-chal': 'chNo',
  'm-player': 'plOk',
  'm-pn': 'pnOk',
};
const mClose = (m) => {
  if (m.id === 'm-item') {
    const k = m.querySelector('[data-a=keep]');
    if (k) k.click();
  } else if (m.id === 'm-acct') {
    if (!gateOn) $('acCancel').click();
  } else if (MCL[m.id]) $(MCL[m.id]).click();
};
document.querySelectorAll('.modal').forEach((m) => {
  const bx = m.querySelector('.box');
  let y0 = null,
    dy = 0;
  m.addEventListener('click', (e) => {
    if (e.target === m) mClose(m);
  });
  bx.addEventListener(
    'touchstart',
    (e) => {
      y0 =
        bx.scrollTop <= 0 && getComputedStyle(m).alignItems === 'flex-end' && !e.target.closest('input,select,.grid,.gauge')
          ? e.touches[0].clientY
          : null;
      dy = 0;
    },
    { passive: true },
  );
  bx.addEventListener(
    'touchmove',
    (e) => {
      if (y0 == null) return;
      dy = e.touches[0].clientY - y0;
      if (dy < 0) {
        y0 = null;
        dy = 0;
        bx.style.transform = '';
        return;
      }
      bx.style.transition = 'none';
      bx.style.transform = `translateY(${dy}px)`;
    },
    { passive: true },
  );
  bx.addEventListener('touchend', () => {
    if (y0 == null) return;
    bx.style.transition = 'transform .25s';
    bx.style.transform = '';
    if (dy > 110) mClose(m);
    y0 = null;
  });
});
function icoRender() {
  $('icoG').innerHTML = ICONS.map(
    (x, i) => `<button data-ico="${i}" class="${(evS().on | 0) === i ? 'on' : ''}">${x || 'Brak'}</button>`,
  ).join('');
}
$('icoG').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ico]');
  if (!b) return;
  evS().on = +b.dataset.ico;
  save();
  icoRender();
  renderProf();
  try {
    G.net && G.net.push();
  } catch (x) {}
});
icoRender();

/* elementy z role="button" działają też z klawiatury */
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role="button"][tabindex]')) {
    e.preventDefault();
    e.target.click();
  }
});

$('hDl')
  .closest('.hc')
  .addEventListener('click', () => {
    const c = dlvTop();
    if (c) lnGo(c, 1);
    else toast(`Darmowa skrzynka wpadnie za ${lnTime(dlvT() * (1 - (L_().dp || 0)))}`, 2200);
  });
