/* ===== warsztat: upgrader ===== */
let upSel = [],
  upTarget = null,
  upBusy = false,
  needleDeg = 0;
const upV = () =>
  upSel.reduce((a, id) => {
    const i = S.inv.find((x) => x.id === id);
    return a + (i ? priceOf(i) : 0);
  }, 0);
const UPF = () => 0.85 + 0.006 * sk('h1'),
  UPMAX = 0.65;
const upChance = () => (upTarget && upV() > 0 ? Math.min(UPMAX, (upV() / upTarget.v) * UPF()) : 0);
function renderUpg() {
  const lk = myR() < 2;
  $('upLock').hidden = !lk;
  $('upMain').hidden = lk;
  if (lk) {
    $('upLockD').textContent = `Upgrader odblokujesz przy randze ${RANKS[2][0]} – skompletuj 2 pojemniki (masz ${cdN()}).`;
    return;
  }
  const ids = new Set(S.inv.map((i) => i.id));
  upSel = upSel.filter((id) => ids.has(id));
  const V = upV();
  $('upVal').textContent = fm(V);
  const s = S.inv.slice().sort((a, b) => priceOf(b) - priceOf(a));
  $('upInv').innerHTML = s.length
    ? s.map((it) => tile(it, `data-uid="${it.id}"`, true, upSel.includes(it.id) ? 'sel' : '')).join('')
    : '<div class="empty">Brak skinów.</div>';
  renderTargets();
}
let upWant = 50,
  upAuto = true;
function renderTargets() {
  const V = upV(),
    q = $('upSearch').value.trim().toLowerCase(),
    T = (V * UPF()) / (upWant / 100);
  $('upRange').value = upWant;
  $('upMul').textContent =
    V > 0 ? '×' + (T / V).toFixed(2).replace('.', ',') : '×' + (UPF() / (upWant / 100)).toFixed(2).replace('.', ',');
  document.querySelectorAll('#upPre [data-p]').forEach((b) => b.classList.toggle('on', +b.dataset.p === upWant));
  let list = [];
  if (V > 0) {
    list = CANDS.filter((c) => c.v > V * 1.02 && (!q || c.n.toLowerCase().includes(q)))
      .map((c) => ({ c, d: Math.abs(Math.log(c.v / T)) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 60);
    if (upAuto || !upTarget || upTarget.v <= V * 1.02) upTarget = list[0] ? list[0].c : null;
    list = list.map((x) => x.c).sort((a, b) => a.v - b.v);
  } else upTarget = null;
  $('upTargets').innerHTML =
    V > 0
      ? list.length
        ? list
            .map(
              (c) =>
                `<button data-k="${CANDS.indexOf(c)}" class="${upTarget === c ? 'on' : ''}" style="--rc:${RC[c.r]}"><img src="${esc(imgOf(c.n))}" alt="" loading="lazy"><span>${c.st ? '<span class="st">ST</span> ' : ''}${esc(c.n)}${c.w !== 'V' ? ' (' + c.w + ')' : ''}</span><b>${fm(c.v)} · ${(Math.min(UPMAX, (V / c.v) * UPF()) * 100).toFixed(c.v > V * 9 ? 1 : 0)}%</b></button>`,
            )
            .join('')
        : '<span class="mute">Brak pasujących celów.</span>'
      : '<span class="mute">Najpierw wybierz skiny po lewej, potem ustaw szansę suwakiem.</span>';
  {
    const a = upSel
        .map((id) => S.inv.find((i) => i.id === id))
        .filter(Boolean)
        .sort((x, y) => priceOf(y) - priceOf(x)),
      c = upTarget,
      card = (im, t, v, r) =>
        `<div class="uv" style="--rc:${r}">${im ? `<img src="${esc(im)}" alt="">` : '<i>?</i>'}<small>${t}</small><b>${v}</b></div>`;
    $('upVs').innerHTML =
      card(
        a[0] && imgOf(a[0].n),
        a.length ? (a.length > 1 ? a.length + ' skiny' : esc(a[0].n)) : 'Wybierz skiny',
        a.length ? fm(V) : '',
        a[0] ? RC[a[0].r] : '#7583A1',
      ) +
      `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>` +
      card(c && imgOf(c.n), c ? esc(c.n) + (c.w !== 'V' ? ' · ' + c.w : '') : 'Cel', c ? fm(c.v) : '', c ? RC[c.r] : '#7583A1');
  }
  const ch = upChance();
  $('upChance').textContent = (Math.round(ch * 1000) / 10).toString().replace('.', ',') + '%';
  $('gArc').setAttribute('stroke-dasharray', `${(ch > 0 ? ch : upWant / 100) * 264} 264`);
  $('gArc').style.opacity = ch > 0 ? 1 : 0.35;
  {
    const a = (((ch > 0 ? ch : upWant / 100) * 360 - 90) * Math.PI) / 180;
    $('gKnob').setAttribute('cx', 50 + 42 * Math.cos(a));
    $('gKnob').setAttribute('cy', 50 + 42 * Math.sin(a));
  }
  $('upGo').disabled = !upTarget || upBusy;
  const sel = $('upTargets').querySelector('.on');
  if (sel && upAuto) {
    const l = $('upTargets');
    l.scrollTop = sel.offsetTop - l.offsetTop - l.clientHeight / 2 + 20;
  }
}
$('upRange').addEventListener('input', () => {
  if (upBusy) return;
  upWant = +$('upRange').value;
  upAuto = true;
  renderTargets();
});
{
  const g = document.querySelector('#w-upg .gauge');
  let drag = false;
  const setA = (e) => {
    const r = g.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    let a = (Math.atan2(x, -y) * 180) / Math.PI;
    if (a < 0) a += 360;
    const p = Math.max(1, Math.min(Math.round(UPMAX * 100), Math.round(a / 3.6)));
    if (p !== upWant) {
      upWant = p;
      upAuto = true;
      renderTargets();
      sfx('tick');
    }
  };
  g.addEventListener('pointerdown', (e) => {
    if (upBusy) return;
    drag = true;
    g.setPointerCapture(e.pointerId);
    g.classList.add('drag');
    setA(e);
  });
  g.addEventListener('pointermove', (e) => {
    if (drag && !upBusy) setA(e);
  });
  const end = () => {
    drag = false;
    g.classList.remove('drag');
  };
  g.addEventListener('pointerup', end);
  g.addEventListener('pointercancel', end);
}
$('upPre').addEventListener('click', (e) => {
  const b = e.target.closest('[data-p]');
  if (!b || upBusy) return;
  upWant = +b.dataset.p;
  upAuto = true;
  renderTargets();
});
$('upInv').addEventListener('click', (e) => {
  if (upBusy) return;
  const el = e.target.closest('[data-uid]');
  if (!el) return;
  const id = +el.dataset.uid,
    i = upSel.indexOf(id);
  if (i >= 0) upSel.splice(i, 1);
  else if (upSel.length < 6) upSel.push(id);
  else toast('Maksymalnie 6 skinów');
  upAuto = true;
  renderUpg();
});
$('upTargets').addEventListener('click', (e) => {
  if (upBusy) return;
  const b = e.target.closest('[data-k]');
  if (!b) return;
  upTarget = CANDS[+b.dataset.k];
  upAuto = false;
  renderTargets();
});
$('upSearch').addEventListener('input', () => {
  upAuto = true;
  renderTargets();
});
$('upGo').addEventListener('click', () => {
  if (upBusy || !upTarget) return;
  const ch = upChance(),
    tg = upTarget;
  if (!ch) return;
  upBusy = true;
  $('upGo').disabled = true;
  const lost = takeInv(upSel);
  upSel = [];
  save();
  renderTop();
  const roll = Math.random(),
    win = roll < ch;
  // pozycja zatrzymania: wygrana = wewnątrz zielonego łuku (0..ch), przegrana = poza nim
  const stop = win ? roll : ch + (1 - ch) * ((roll - ch) / (1 - ch));
  needleDeg += 1800 + ((stop * 360 - (needleDeg % 360) + 360) % 360);
  const nd = $('gNeedle'),
    gg = document.querySelector('#w-upg .gauge');
  gg.classList.remove('uw', 'ul');
  gg.classList.add('spin');
  $('upRes').textContent = '';
  nd.style.transformBox = 'view-box';
  nd.style.transformOrigin = '50px 50px';
  nd.style.transition = 'transform 3.6s cubic-bezier(.12,.82,.16,1)';
  nd.style.transform = `rotate(${needleDeg}deg)`;
  {
    let last = -1;
    const t0 = performance.now();
    const tk = () => {
      const el = performance.now() - t0;
      if (el > 3600) return;
      const m = new DOMMatrixReadOnly(getComputedStyle(nd).transform),
        a = ((Math.atan2(m.b, m.a) * 180) / Math.PI + 360) % 360,
        seg = Math.floor(a / 15);
      if (seg !== last) {
        if (last >= 0) sfx('tick');
        last = seg;
      }
      requestAnimationFrame(tk);
    };
    requestAnimationFrame(tk);
  }
  setTimeout(() => {
    gg.classList.remove('spin');
    gg.classList.add(win ? 'uw' : 'ul');
    $('upRes').textContent = win ? 'WYGRANA!' : 'PUDŁO';
    if (!win) {
      gg.classList.add('shk');
      setTimeout(() => gg.classList.remove('shk'), 500);
    } else burst(gg, '#3ddc84');
    setTimeout(() => {
      gg.classList.remove('uw', 'ul');
      $('upRes').textContent = '';
    }, 2600);
  }, 3650);
  S.st.upgrades++;
  S.st[win ? 'upW' : 'upL']++;
  addXp(15);
  mis('upg');
  setTimeout(() => {
    upBusy = false;
    {
      const lv0 = lost.reduce((a, i) => a + priceOf(i), 0);
      if (win) hist('⬆️', `Upgrade ${Math.round(ch * 100)}% → ${tg.n}`, (tg.v || 0) - lv0);
      else hist('⬆️', `Upgrade ${Math.round(ch * 100)}% nie wszedł`, -lv0);
      if (!win) sfx('lose');
    }
    if (win) {
      const it = withSrc({ k: 'upg', p: ch * 100 }, () => addInv(mkItem(tg.n, floatIn(tg.n, tg.w), tg.st)));
      {
        const lv1 = lost.reduce((a, i) => a + priceOf(i), 0),
          tx = it.v0 / Math.max(0.01, lv1);
        if (isEpic(it, tx)) showcase(it, tx);
        else sfx('win');
      }
      ach('upg');
      if (ch < 0.1) ach('upgL');
      if (ch <= 0.2 && it.v0 >= 5) announce(`⬆️ Upgrade ${Math.round(ch * 100)}% → ${fullName(it)}`, it.r, it.v0);
      showItem(it, 'win');
    } else {
      const lv = lost.reduce((a, i) => a + priceOf(i), 0);
      toast(`Nie udało się 😢 Straciłeś ${fm(lv)}`, 3000);
      if (lv >= 250) announce(`💀 Upgrade ${Math.round(ch * 100)}% nie wszedł: −${fm(lv)}`, 5, lv);
    }
    upTarget = null;
    upAuto = true;
    save();
    renderTop();
    renderUpg();
  }, 3900);
});
