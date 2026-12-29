/* ===== rynek: okazje, kursy i zlecenia (liczby i testy: logic/market.js) ===== */
const mk_ = () => (S.mk ||= { b: {}, o: {} });
let mkTab = 'buy',
  candW = null,
  candK = null;
/* same bronie, noże i rękawice, rosnąco po cenie */
const wpnCands = () => (candW ||= CANDS.filter((c) => isWpn(c.n) && c.w && c.v >= 0.3 && c.v <= 20000));
const knfCands = () => (candK ||= CANDS.filter((c) => c.r === 4 && c.v >= 20 && c.v <= 20000));
let mkO = null;
function mkOffers() {
  const id = Math.floor(NOW() / Mk.OFFER_MS);
  if (!mkO || mkO.id !== id) mkO = Mk.offers(wpnCands(), NOW());
  return mkO;
}
const mkBought = (o) => !!mk_().b[o.id];
const mkHot = () => D && mkOffers().list.find((o) => o.hot && !mkBought(o));
const mkK = (n) => Mk.course(n, NOW());
const mkSell = (it) => r2(priceOf(it) * mkK(it.n) * Mk.SELL_FEE * (sellK() / 0.9));
const pct = (k) => {
  const p = Math.round((k - 1) * 100);
  return `<i class="pc2 ${p >= 0 ? 'gup' : 'gdn'}">${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)}%</i>`;
};
const mkSpark = (n, w = 100, h = 30, hours = 24, pts = 25) => {
  const c = Mk.chart(n, NOW(), hours, pts),
    y = (v) => (h - 3 - ((v - Mk.LOW) / (Mk.HIGH - Mk.LOW)) * (h - 6)).toFixed(1),
    p = c.map((v, i) => `${((i / (pts - 1)) * w).toFixed(1)},${y(v)}`).join(' ');
  return `<svg class="spk ${c[pts - 1] >= c[0] ? 'gup' : 'gdn'}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,${h} ${p} ${w},${h}"/><polyline points="${p}"/></svg>`;
};
const mkLeft = (t) => {
  const s = Math.max(0, Math.ceil((t - NOW()) / 1000)),
    h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${m} min` : `${m}:${String(s % 60).padStart(2, '0')}`;
};
const wName = (c) => `${c.st ? '<span class="st">ST</span> ' : ''}${esc(Gab.weaponOf(c.n))}`;
const sName = (n) => esc(n.split(' | ')[1] || 'Vanilla');

function mkRender() {
  if (!D) return;
  document.querySelectorAll('#mkTabs button').forEach((b) => b.classList.toggle('on', b.dataset.mt === mkTab));
  const box = $('mkBody');
  box.dataset.t = mkTab;
  if (mkTab === 'buy') {
    const o = mkOffers();
    box.innerHTML = o.list
      .map(
        (c, i) =>
          `<button class="mkc${c.hot ? ' deal' : ''}${mkBought(c) ? ' sold' : ''}" data-mo="${i}" style="--rc:${RC[c.r]}">${c.hot ? '<u>Okazja −15%</u>' : pct(c.k)}<img src="${esc(imgOf(c.n))}" alt=""><span class="mkn"><b>${wName(c)}</b><small>${sName(c.n)}${c.w !== 'V' ? ', ' + c.w : ''}</small></span><em>${mkBought(c) ? 'Kupione' : fm(c.price)}</em></button>`,
      )
      .join('');
  } else if (mkTab === 'sell') {
    const L = S.inv
      .filter((i) => isWpn(i.n))
      .map((it) => ({ it, k: mkK(it.n), v: mkSell(it) }))
      .sort((a, b) => b.v - sellVal(b.it) - (a.v - sellVal(a.it)))
      .slice(0, 60);
    box.innerHTML = L.length
      ? L.map(
          ({ it, k, v }) =>
            `<button class="mkc${v > sellVal(it) ? '' : ' low'}" data-ms="${it.id}" style="--rc:${RC[it.r]}">${pct(k)}<img src="${esc(imgOf(it.n))}" alt=""><span class="mkn"><b>${wName(it)}</b><small>${sName(it.n)}${it.w && it.w !== 'V' ? ', ' + it.w : ''}</small></span><em>${fm(v)}</em></button>`,
        ).join('')
      : '<div class="empty">Nie masz skinów na sprzedaż. Otwórz skrzynkę albo kup coś w okazjach.</div>';
  } else {
    const o = Mk.orders(NOW());
    box.innerHTML = o.list
      .map((x, i) => {
        const done = mk_().o[x.id],
          fit = S.inv.filter((it) => isWpn(it.n) && Mk.fitsOrder(x, it)),
          rw = x.kind === 'swap' ? mkSwapFor(x) : null,
          ok = !done && fit.length >= (x.need || 1),
          pic = rw
            ? rw.n
            : x.gun
              ? wpnCands().find((c) => c.n.startsWith(x.gun + ' | ') && Mk.rank(c.r) >= Math.max(3, x.min))?.n
              : trPoster();
        const t =
          x.kind === 'swap'
            ? [`Oddaj ${x.need} skiny ${RN[x.from]}`, `Dostajesz ${esc(rw.n)} (${fm(rw.v)})`]
            : x.gun
              ? [`Kupię skina ${x.gun}${x.min ? ` ${RN[1]} lub lepszego` : ''}`, `Płacę ${Math.round(x.pay * 100)}% ceny`]
              : [`Kupię ${x.st ? 'StatTrak™ ' : ''}Classified lub lepszy`, `Płacę ${Math.round(x.pay * 100)}% ceny`];
        return `<div class="mko${done ? ' done' : ''}" style="--rc:${RC[rw ? rw.r : 3]}"><img src="${esc(imgOf(pic || trPoster()))}" alt=""><div><b>${t[0]}</b><span>${t[1]}</span><small>${done ? 'Zrobione' : fit.length ? `Pasuje: ${fit.length}` : 'Nie masz jeszcze pasujących skinów'}</small></div><button class="btn" data-mz="${i}" ${ok ? '' : 'disabled'}>${done ? 'Gotowe' : x.kind === 'swap' ? 'Wymień' : 'Wybierz skina'}</button></div>`;
      })
      .join('');
  }
  mkClock();
}
function mkClock() {
  $('mkInfo').textContent = !D
    ? ''
    : mkTab === 'buy'
      ? `Nowe okazje za ${mkLeft(mkOffers().ends)}`
      : mkTab === 'sell'
        ? 'Sklep zawsze daje 90%. Rynek raz mniej, raz więcej.'
        : `Nowe zlecenia za ${mkLeft(Mk.orders(NOW()).ends)}`;
}
/* nagroda w zleceniu wymiany: konkretny skin, ten sam dla całej ekipy */
function mkSwapFor(x) {
  const r = Mk.rng(Mk.hash('swap' + x.id)),
    [a, b] = x.from ? [3, 14] : [0.6, 3.5],
    L = wpnCands().filter((c) => c.r === x.from + 1 && c.v >= a && c.v <= b && !c.st);
  return L[Math.floor(r() * L.length)] || L[0];
}
$('mkTabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-mt]');
  if (!b) return;
  mkTab = b.dataset.mt;
  mkRender();
  $('p-work').scrollTop = 0;
});
/* --- arkusz z wykresem --- */
let mkCur = null;
function mkSheet(c) {
  mkCur = c;
  const k = c.buy ? c.o.k : mkK(c.n),
    ch = Mk.chart(c.n, NOW(), 24, 49),
    lo = Math.min(...ch),
    hi = Math.max(...ch);
  $('mkS').style.setProperty('--rc', RC[c.r]);
  $('mkS').innerHTML =
    `<div class="mkp"><img src="${esc(imgOf(c.n))}" alt=""></div><div class="mkd"><h2>${c.st ? '<span class="st">StatTrak™</span> ' : ''}${esc(c.n)}</h2><p class="mute">${c.w && c.w !== 'V' ? WFULL[c.w] + ', ' : ''}cena katalogowa ${fm(c.v)}</p><div class="mkch">${mkSpark(c.n, 300, 84, 24, 49)}<span>${Math.round(hi * 100)}%</span><span>${Math.round(lo * 100)}%</span></div><p class="mute">Kurs z ostatniej doby. Teraz ${Math.round(mkK(c.n) * 100)}% ceny.</p></div>`;
  $('mkGo').textContent = c.buy ? `Kup za ${fm(c.o.price)}` : `Sprzedaj za ${fm(c.sell)}`;
  $('mkGo').disabled = c.buy ? S.money < c.o.price : false;
  $('mkX').textContent = c.buy && S.money < c.o.price ? `Brakuje ${fm(c.o.price - S.money)}` : 'Zamknij';
  $('m-mk').dataset.k = k >= 1 ? 'gup' : 'gdn';
  $('m-mk').classList.add('on');
}
$('mkX').addEventListener('click', () => $('m-mk').classList.remove('on'));
$('mkGo').addEventListener('click', () => {
  const c = mkCur;
  if (!c) return;
  $('m-mk').classList.remove('on');
  mkCur = null;
  if (c.buy) {
    const o = c.o;
    if (mkBought(o) || mkOffers().id !== +o.id.split(':')[0]) {
      toast('Ta okazja już się skończyła', 2000);
      return mkRender();
    }
    if (!pay(o.price)) return toast(`Potrzebujesz ${fm(o.price)}`);
    const pre = String(mkOffers().id) + ':';
    for (const id in mk_().b) if (!id.startsWith(pre)) delete mk_().b[id];
    mk_().b[o.id] = 1;
    const it = withSrc({ k: 'mk' }, () => addInv(mkItem(o.n, floatIn(o.n, o.w), o.st)));
    mis('mk');
    hist('📈', `Rynek: kupno ${esc(o.n)}`, -o.price);
    save();
    renderTop();
    mkRender();
    showItem(it, 'win');
    $('dRar').textContent = RN[it.r] + ' · kupiony na rynku';
  } else {
    const i = S.inv.findIndex((x) => x.id === c.id);
    if (i < 0) return;
    const v = mkSell(S.inv[i]);
    S.inv.splice(i, 1);
    addMoney(v);
    S.st.sold = r2(S.st.sold + v);
    mis('sell', v);
    mis('mk');
    hist('📈', `Rynek: sprzedaż ${esc(c.n)}`, v);
    sfx('win');
    toast(`Sprzedano na rynku za ${fm(v)}`, 2000);
    save();
    renderTop();
    mkRender();
  }
});
$('mkBody').addEventListener('click', (e) => {
  const a = e.target.closest('[data-mo]'),
    s = e.target.closest('[data-ms]'),
    z = e.target.closest('[data-mz]');
  if (a) {
    const o = mkOffers().list[+a.dataset.mo];
    if (!mkBought(o)) mkSheet({ ...o, buy: true, o });
  } else if (s) {
    const it = S.inv.find((i) => i.id === +s.dataset.ms);
    if (it) mkSheet({ n: it.n, w: it.w, st: it.st, r: it.r, v: priceOf(it), id: it.id, sell: mkSell(it) });
  } else if (z) mkOrder(+z.dataset.mz);
});
/* --- zlecenia --- */
let mkOr = null,
  mkSel = [];
function mkOrder(i) {
  const x = Mk.orders(NOW()).list[i];
  if (mk_().o[x.id]) return;
  mkOr = x;
  const fit = S.inv
    .filter((it) => isWpn(it.n) && Mk.fitsOrder(x, it))
    .sort((a, b) => (x.kind === 'swap' ? 1 : -1) * (priceOf(a) - priceOf(b)));
  mkSel = fit.slice(0, x.need || 1).map((f) => f.id);
  mkOrDraw(fit);
  $('m-ord').classList.add('on');
}
function mkOrDraw(
  fit = S.inv
    .filter((it) => isWpn(it.n) && Mk.fitsOrder(mkOr, it))
    .sort((a, b) => (mkOr.kind === 'swap' ? 1 : -1) * (priceOf(a) - priceOf(b))),
) {
  const x = mkOr,
    sel = fit.filter((f) => mkSel.includes(f.id)),
    v = sel.reduce((a, f) => a + priceOf(f), 0);
  $('orT').textContent = x.kind === 'swap' ? `Wybierz ${x.need} skiny` : 'Którego skina oddajesz?';
  $('orG').innerHTML = fit
    .slice(0, 80)
    .map((it) => tile(it, `data-oi="${it.id}"`, true, mkSel.includes(it.id) ? 'sel' : ''))
    .join('');
  const full = sel.length === (x.need || 1);
  $('orGo').disabled = !full;
  $('orGo').textContent = x.kind === 'swap' ? `Wymień ${sel.length} z ${x.need}` : full ? `Oddaj za ${fm(v * x.pay)}` : 'Oddaj';
}
$('orG').addEventListener('click', (e) => {
  const b = e.target.closest('[data-oi]');
  if (!b) return;
  const id = +b.dataset.oi,
    need = mkOr.need || 1,
    k = mkSel.indexOf(id);
  if (need === 1) mkSel = [id];
  else if (k >= 0) mkSel.splice(k, 1);
  else if (mkSel.length < need) mkSel.push(id);
  const y = $('orG').scrollTop;
  mkOrDraw();
  $('orG').scrollTop = y;
});
$('orX').addEventListener('click', () => $('m-ord').classList.remove('on'));
$('orGo').addEventListener('click', () => {
  const x = mkOr;
  if (!x || mk_().o[x.id] || !Mk.orders(NOW()).list.some((o) => o.id === x.id)) {
    $('m-ord').classList.remove('on');
    toast('To zlecenie już wygasło', 2000);
    return mkRender();
  }
  const items = S.inv.filter((it) => mkSel.includes(it.id) && Mk.fitsOrder(x, it));
  if (items.length !== (x.need || 1)) return;
  takeInv(items.map((i) => i.id));
  const pre = x.id.split(':')[0] + ':';
  for (const id in mk_().o) if (!id.startsWith(pre)) delete mk_().o[id];
  mk_().o[x.id] = 1;
  $('m-ord').classList.remove('on');
  mis('mk');
  addXp(Math.round(need(S.lvl) * 0.05));
  if (x.kind === 'swap') {
    const rw = mkSwapFor(x),
      it = withSrc({ k: 'mk' }, () => addInv(mkItem(rw.n, floatIn(rw.n, rw.w), rw.st)));
    hist('📈', `Zlecenie: ${esc(rw.n)}`, 0);
    showItem(it, 'win');
  } else {
    const v = r2(priceOf(items[0]) * x.pay);
    addMoney(v);
    S.st.sold = r2(S.st.sold + v);
    hist('📈', `Zlecenie: ${esc(items[0].n)}`, v);
    sfx('gold');
    burst($('mkBody'), '#FFC95C', 30);
    toast(`Zlecenie zrobione: +${fm(v)}`, 2400);
  }
  save();
  renderTop();
  mkRender();
});
let mkSeen = 0;
every(1000, () => {
  if (!D || pane !== 'work' || wtab !== 'mk') return;
  const id = mkOffers().id;
  if (mkSeen && mkSeen !== id && mkTab === 'buy') mkRender();
  mkSeen = id;
  mkClock();
});
