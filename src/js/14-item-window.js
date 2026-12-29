/* ===== okno przedmiotu ===== */
let shown = null,
  gGain = null;
/* skala floata: pięć stref jak w grze i znacznik, który dojeżdża na miejsce */
const floatBar = (f) =>
  `<div class="flt2"><i style="flex:7"></i><i style="flex:8"></i><i style="flex:23"></i><i style="flex:7"></i><i style="flex:55"></i><u style="--f:${(f * 100).toFixed(2)}%"></u></div>`;
const conFits = (it) => isWpn(it.n) && it.r !== 4 && !it.sv && S.inv.includes(it);
function showItem(it, mode) {
  shown = it;
  gGain = null;
  const v = priceOf(it),
    box = $('m-item'),
    fresh = mode === 'drop' || mode === 'win',
    [wpn, skin] = it.n.split(' | ');
  box.style.setProperty('--rc', RC[it.r]);
  box.dataset.k = RK(it.r);
  $('dImg').innerHTML = `<img src="${esc(imgOf(it.n))}" alt="">`;
  $('dRar').innerHTML =
    `<b>${RN[it.r].replace('★ Rzadki specjalny', '★ Exceedingly Rare')}</b>` +
    (it.src ? `<span>${SRCN[it.src.k] || ''}${it.src.p != null ? ' ' + fmtP(it.src.p) : ''}</span>` : '');
  $('dName').innerHTML =
    `<small>${it.st ? '<span class="st">StatTrak™</span> ' : ''}${it.sv ? '<span class="sv">Souvenir</span> ' : ''}${esc(wpn)}</small>${esc(skin || 'Vanilla')} ${varChip(it)}`;
  $('dWear').innerHTML =
    it.w === 'V'
      ? isSt(it.n)
        ? 'Naklejka'
        : 'Vanilla, bez floata'
      : `<span>${WFULL[it.w]}</span><i>${it.f.toFixed(6)}</i>${floatBar(it.f)}`;
  $('dPrice').innerHTML = fm(v);
  {
    const c = dropCtx,
      x = c ? v / Math.max(0.01, c.one) : 0,
      m = [];
    if (it.stk && it.stk.length) m.push(`<span>w tym naklejki ${fm(stkBonus(it))}</span>`);
    if (S.inv.includes(it) && !isSt(it.n)) gGain = gabGain(it);
    if (gGain && gGain.d * 60 >= 0.01) m.push(`<span class="gb2">W gablocie +${fm(gGain.d * 60)}/min</span>`);
    if (c) {
      m.unshift(
        `<span class="${v >= c.one ? 'up2' : 'dn2'}">${v >= c.one ? '+' : '−'}${fm(Math.abs(v - c.one))} · ${c.one < 0.01 ? 'gratis' : `×${x >= 10 ? Math.round(x) : x.toFixed(2).replace('.', ',')}`}</span>`,
      );
      if (!c.had[0] && c.cp1) m.push('<span class="nw">Nowy w kolekcji</span>');
    }
    $('dMeta').innerHTML =
      m.join('') +
      (c && c.cp1
        ? `<div class="dcol"><small>Kolekcja <b>${c.cp1.have}/${c.cp1.total}</b></small><div class="xpbar"><i style="width:${(c.cp0.have / c.cp0.total) * 100}%" data-w="${(c.cp1.have / c.cp1.total) * 100}"></i></div></div>`
        : '');
    const b = $('dMeta').querySelector('[data-w]');
    if (b) setTimeout(() => (b.style.width = b.dataset.w + '%'), 450);
    box.classList.remove('rv');
    void box.offsetWidth;
    box.classList.toggle('rv', fresh);
    if (fresh && !(it.stk && it.stk.length)) {
      countUp($('dPrice'), v, 700);
      if (mode === 'drop')
        setTimeout(() => shown === it && box.classList.contains('on') && smp('cash', v >= (c ? c.one : 0) ? 0.8 : 0.35), 560);
    }
  }
  $('dStk').innerHTML =
    it.stk && it.stk.length
      ? it.stk
          .map((n) => `<span><img src="${esc(imgOf(n))}" alt=""><small>${esc(n.replace('Sticker | ', ''))}</small></span>`)
          .join('')
      : '';
  if (mode === 'drop' && pane !== 'cases') mode = 'drop2';
  const inInv = S.inv.includes(it),
    nx = mode === 'drop' && cur != null ? lnCost(D.cases[cur], 1) : 0;
  /* pod kciukiem: Zachowaj, Do kontraktu, Sprzedaj; niżej kolejne otwarcie */
  $('dActs').innerHTML =
    `<div class="qa"><button class="ghost" data-a="keep">${mode === 'inv' ? 'Zamknij' : 'Zachowaj'}</button>` +
    (conFits(it)
      ? `<button class="ghost" data-a="con">${conSel.includes(it.id) ? 'W kontrakcie' : 'Do kontraktu'}</button>`
      : '') +
    (inInv ? `<button class="btn green" data-a="sell">Sprzedaj <i>${fm(sellVal(it))}</i></button>` : '') +
    '</div>' +
    (mode === 'drop'
      ? `<div class="qa nx"><button class="btn" data-a="again">Otwórz kolejną <i>${nx > 0 ? fm(nx) : 'gratis'}</i><kbd>spacja</kbd></button><button class="ghost" data-a="sellagain">Sprzedaj i otwórz<kbd>shift + spacja</kbd></button></div>`
      : '') +
    ((x) => (x ? `<div class="qa x2">${x}</div>` : ''))(
      (gGain && gGain.d * 60 >= 0.01 ? '<button class="ghost" data-a="gab">Wstaw do gabloty</button>' : '') +
        (isWpn(it.n) && inInv && mode !== 'drop'
          ? `<button class="ghost" data-a="stk">Naklejki ${(it.stk || []).length}/4</button>`
          : ''),
    );
  box.classList.add('on');
}
$('dActs').addEventListener('click', (e) => {
  const a = e.target.closest('[data-a]')?.dataset.a;
  if (!a) return;
  if (a === 'stk') {
    $('m-item').classList.remove('on');
    openStk(shown);
    return;
  }
  $('m-item').classList.remove('on');
  if (a === 'gab' && gGain) {
    const ids = gabItems()
      .filter((i) => i !== gGain.out)
      .map((i) => i.id);
    gabSet([...ids, shown.id]);
    sfx('gold');
    toast(`W gablocie: +${fm(gGain.d * 60)} na minutę`, 2200);
    rerender();
  }
  if (a === 'con') conPut(shown);
  if (a === 'sell') {
    sfx('cash');
    const v = sellId(shown.id);
    toast('Sprzedano za ' + fm(v));
    rerender();
  }
  if (a === 'again') $('openBtn').click();
  if (a === 'sellagain') {
    const v = sellId(shown.id);
    toast('Sprzedano za ' + fm(v));
    rerender();
    setTimeout(() => $('openBtn').click(), 60);
  }
});
function rerender() {
  renderTop();
  save();
  ({ inv: renderInv, work: renderWork, casino: renderJack })[pane]?.();
}
