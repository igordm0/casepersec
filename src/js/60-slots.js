/* ===== Automat ze skinami: trzy bębny, pięć linii (wypłaty: logic/games.js) ===== */
let slSym = null,
  slBusy = false,
  slAuto = false;
/* symbole: skiny ze skrzynki dnia, codziennie inne */
function slSyms() {
  const c = dayCase() || D.cases.find((x) => x.name === 'Kilowatt Case') || D.cases.find((x) => kindOf(x) === 'case');
  if (slSym && slSym.c === c.name) return slSym;
  const one = (r) => {
    const l = c.items.filter((n) => D.skins[n].r === r);
    return l[Mk.hash('sl' + evDay() + r) % l.length] || c.items[0];
  };
  return (slSym = { c: c.name, s: [one(0), one(1), one(2), one(3), c.rare[Mk.hash('sln' + evDay()) % c.rare.length]] });
}
const slCell = (s) => `<div class="sc" data-s="${s}" style="--rc:${RC[s]}"><img src="${esc(imgOf(slSyms().s[s]))}" alt=""></div>`;
let slGrid = [
  [0, 2, 1],
  [3, 4, 0],
  [1, 2, 3],
];
function slSetup() {
  if (!D || slBusy) return;
  $('slW').innerHTML =
    slGrid.map((r) => `<div class="sr"><div class="srt">${r.map(slCell).join('')}</div></div>`).join('') +
    '<svg class="sll" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true"></svg>';
  $('slP').innerHTML = [4, 3, 2, 1, 0]
    .map(
      (s) =>
        `<div style="--rc:${RC[s]}"><img src="${esc(imgOf(slSyms().s[s]))}" alt=""><span>${s === 4 ? '★ zastępuje każdy' : RN[s]}</span><b>×${String(Gm.PAY[s] / Gm.LINES.length).replace('.', ',')}</b></div>`,
    )
    .join('');
}
const slSpinN = () => Math.max(0, Math.min(4, Gm.slotSpin(Math.random)[0][0]));
function slGo() {
  if (slBusy) return;
  const bet = casBet('slBet');
  if (!bet) {
    slAuto = false;
    slBtn();
    return;
  }
  slBusy = true;
  const grid = Gm.slotSpin(Math.random),
    res = Gm.slotResult(grid),
    v = casPay(bet, res.x);
  // wynik rozliczony od razu, bębny tylko go pokazują; saldo na ekranie rośnie dopiero po zatrzymaniu
  S.plp = r2((S.plp || 0) + v);
  save();
  renderTop();
  slBtn();
  $('slM').textContent = '';
  const W = $('slW'),
    H = W.querySelector('.sr').clientHeight / 3;
  W.querySelector('.sll').innerHTML = '';
  W.querySelectorAll('.sr').forEach((r, i) => {
    const N = 12 + i * 6,
      t = r.firstElementChild,
      T = fxOk() ? 800 + i * 380 : 150;
    t.innerHTML =
      grid[i].map(slCell).join('') + Array.from({ length: N }, () => slCell(slSpinN())).join('') + slGrid[i].map(slCell).join('');
    t.animate(
      [
        { transform: `translateY(${-(N + 3) * H}px)` },
        { transform: `translateY(${H * 0.12}px)`, offset: 0.9 },
        { transform: 'none' },
      ],
      {
        duration: T,
        easing: 'cubic-bezier(.25,.5,.3,1)',
      },
    );
    setTimeout(() => sfx('drop'), T * 0.92);
  });
  setTimeout(
    () => {
      slGrid = grid;
      slBusy = false;
      S.plp = r2(Math.max(0, (S.plp || 0) - v));
      casEnd('🎰', 'Automat', bet, res.x, v);
      const cells = [...W.querySelectorAll('.sr')].map((r) => [...r.firstElementChild.children].slice(0, 3));
      cells.forEach((c, i) => {
        const t = W.querySelectorAll('.srt')[i];
        while (t.children.length > 3) t.lastElementChild.remove();
        c.forEach((x) => x.classList.toggle('dim', !!res.wins.length));
      });
      res.wins.forEach((w) =>
        Gm.LINES[w.line].forEach((row, i) => {
          cells[i][row].classList.remove('dim');
          cells[i][row].classList.add('w');
        }),
      );
      W.querySelector('.sll').innerHTML = res.wins
        .map(
          (w) =>
            `<polyline points="${Gm.LINES[w.line].map((row, i) => `${50 + i * 100},${50 + row * 100}`).join(' ')}" style="stroke:${RC[w.s]}"/>`,
        )
        .join('');
      $('slM').innerHTML = res.x
        ? `<b class="${v >= bet ? 'gup' : ''}">+${fm(v)}</b> (${res.x.toFixed(2).replace('.', ',')}×)`
        : 'Nic tym razem';
      if (v > bet) {
        sfx(res.x >= 10 ? 'gold' : 'win');
        flashEl(W, true);
        if (res.x >= 5) burst(W, '#f2a900', 50);
      }
      renderTop();
      save();
      slBtn();
      if (slAuto && pane === 'casino' && ctab === 'sl') setTimeout(() => slAuto && slGo(), res.x ? 1100 : 450);
      else {
        slAuto = false;
        slBtn();
      }
    },
    fxOk() ? 1660 : 250,
  );
}
function slBtn() {
  $('slGo').disabled = slBusy;
  $('slGo').textContent = slBusy ? 'Kręci się…' : 'Kręć';
  $('slA').classList.toggle('on', slAuto);
  $('slA').textContent = slAuto ? 'Zatrzymaj' : 'Kręć bez przerwy';
}
$('slGo').addEventListener('click', slGo);
$('slA').addEventListener('click', () => {
  slAuto = !slAuto;
  slBtn();
  if (slAuto) slGo();
});
