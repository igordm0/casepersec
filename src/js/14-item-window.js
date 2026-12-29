/* ===== okno przedmiotu ===== */
let shown = null,
  gGain = null;
function showItem(it, mode) {
  shown = it;
  gGain = null;
  const v = priceOf(it),
    box = $('m-item');
  box.style.setProperty('--rc', RC[it.r]);
  $('dImg').innerHTML = `<img src="${esc(imgOf(it.n))}" alt="">`;
  $('dRar').textContent =
    (mode === 'win' ? '🎉 Wygrana · ' : '') +
    RN[it.r] +
    (it.src ? ` · ${SRCI[it.src.k] || ''} ${SRCN[it.src.k] || ''}${it.src.p != null ? ' ' + fmtP(it.src.p) : ''}` : '');
  $('dRar').style.color = RC[it.r];
  $('dName').innerHTML =
    (it.st ? '<span class="st">StatTrak™</span> ' : '') +
    (it.sv ? '<span class="sv">Souvenir</span> ' : '') +
    esc(it.n) +
    ' ' +
    varChip(it);
  $('dWear').textContent =
    it.w === 'V' ? (isSt(it.n) ? 'Naklejka' : 'Vanilla (bez floata)') : `${WFULL[it.w]} · float ${it.f.toFixed(6)}`;
  $('dPrice').innerHTML =
    fm(v) +
    (it.stk && it.stk.length ? ` <small class="mute" style="font-size:13px">(w tym naklejki +${fm(stkBonus(it))})</small>` : '');
  {
    const c = dropCtx,
      x = c ? v / Math.max(0.01, c.one) : 0,
      m = [];
    if (S.inv.includes(it) && !isSt(it.n)) gGain = gabGain(it);
    if (gGain && gGain.d * 60 >= 0.01) m.push(`<span class="gb2">W gablocie +${fm(gGain.d * 60)}/min</span>`);
    if (c) {
      m.push(
        `<span class="${v >= c.one ? 'up2' : 'dn2'}">${v >= c.one ? '+' : '−'}${fm(Math.abs(v - c.one))} · ${c.one < 0.01 ? 'gratis' : `×${x >= 10 ? Math.round(x) : x.toFixed(2).replace('.', ',')}`}</span>`,
      );
      if (!c.had[0] && c.cp1) m.push('<span class="nw">Nowy w kolekcji</span>');
    }
    $('dMeta').innerHTML =
      m.join('') +
      (c && c.cp1
        ? `<div class="dcol"><small>Kolekcja <b>${c.cp1.have}/${c.cp1.total}</b> · mistrzostwo <b>${lmL(c.cs.name)}</b>${lmL(c.cs.name) < 10 ? ` (${lmN(c.cs.name)}/${LM[lmL(c.cs.name)]})` : ''}</small><div class="xpbar"><i style="width:${(c.cp0.have / c.cp0.total) * 100}%" data-w="${(c.cp1.have / c.cp1.total) * 100}"></i></div></div>`
        : '');
    const b = $('dMeta').querySelector('[data-w]');
    if (b) setTimeout(() => (b.style.width = b.dataset.w + '%'), 450);
    box.classList.toggle('rv', mode === 'drop' || mode === 'win');
    box.dataset.t = RK(it.r);
    if ((mode === 'drop' || mode === 'win') && !(it.stk && it.stk.length)) countUp($('dPrice'), v, 650);
    if (mode === 'drop' && RK(it.r) >= 4)
      setTimeout(() => {
        const r = $('dImg').getBoundingClientRect();
        FX.spark(r.left + r.width / 2, r.top + r.height / 2, RC[it.r], 40, 460);
      }, 120);
  }
  $('dStk').innerHTML =
    it.stk && it.stk.length
      ? it.stk
          .map((n) => `<span><img src="${esc(imgOf(n))}" alt=""><small>${esc(n.replace('Sticker | ', ''))}</small></span>`)
          .join('')
      : '';
  if (mode === 'drop' && pane !== 'cases') mode = 'drop2';
  $('dActs').innerHTML =
    (mode === 'drop'
      ? '<button class="ghost" data-a="keep">Zachowaj</button><button class="ghost" data-a="again">Otwórz kolejną<kbd>spacja</kbd></button><button class="btn green" data-a="sellagain">Sprzedaj i otwórz ponownie<kbd>⇧+spacja</kbd></button>'
      : `<button class="ghost" data-a="keep">${mode === 'inv' ? 'Zamknij' : 'Zachowaj'}</button>`) +
    (isWpn(it.n) && S.inv.includes(it) ? `<button class="ghost" data-a="stk">Naklejki ${(it.stk || []).length}/4</button>` : '') +
    (gGain && gGain.d * 60 >= 0.01 ? '<button class="btn gold" data-a="gab">Do gabloty</button>' : '') +
    `<button class="btn" data-a="sell">Sprzedaj ${fm(sellVal(it))}</button>`;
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
  if (a === 'sell') {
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
