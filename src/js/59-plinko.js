/* ===== Plinko: kulka i dwanaście rzędów kołków (tabele: logic/games.js) ===== */
let plMode = 'mid',
  plBalls = [],
  plRaf = 0,
  plC = null,
  plG = null;
const plCol = (k) => {
  const d = Math.abs(k - Gm.ROWS / 2) / (Gm.ROWS / 2);
  return `hsl(${Math.round(262 + d * 128)} 88% ${Math.round(64 - d * 4)}%)`;
};
function plSetup() {
  document.querySelectorAll('#plM button').forEach((b) => b.classList.toggle('on', b.dataset.pm === plMode));
  $('plT').innerHTML = Gm.PLINKO[plMode]
    .map((m, k) => `<b style="--c:${plCol(k)}">${m >= 100 ? m : String(m).replace('.', ',')}</b>`)
    .join('');
  const c = $('plC'),
    r = c.getBoundingClientRect(),
    q = Math.min(2, devicePixelRatio || 1);
  if (!r.width) return;
  c.width = r.width * q;
  c.height = r.height * q;
  plC = c.getContext('2d');
  plC.setTransform(q, 0, 0, q, 0, 0);
  const gap = r.width / (Gm.ROWS + 1);
  plG = { w: r.width, h: r.height, gap, dy: (r.height - 26) / Gm.ROWS, top: 18, rad: Math.min(8, gap * 0.23) };
  plDraw(performance.now());
}
const plXY = (row, k) => [plG.w / 2 + (k - row / 2) * plG.gap, plG.top + row * plG.dy];
function plDraw(t) {
  const c = plC,
    g = plG;
  c.clearRect(0, 0, g.w, g.h);
  for (let row = 1; row <= Gm.ROWS; row++)
    for (let k = 0; k <= row; k++) {
      const [x, y] = plXY(row, k - 0.5 + 0.5),
        hot = plBalls.some((b) => b.hit && b.hit[0] === row && b.hit[1] === k && t - b.hit[2] < 160);
      c.beginPath();
      c.arc(x, y - g.dy * 0.35, hot ? 5.5 : 3.2, 0, 7);
      c.fillStyle = hot ? '#fff' : 'rgba(255,255,255,.5)';
      c.fill();
    }
  for (const b of plBalls) {
    const p = Math.max(0, (t - b.t0) / b.step),
      row = Math.min(Gm.ROWS - 1, Math.floor(p)),
      f = Math.min(1, p - row),
      k0 = b.path.slice(0, row).reduce((a, x) => a + x, 0),
      k1 = k0 + b.path[row],
      [x0, y0] = plXY(row, k0),
      [x1, y1] = plXY(row + 1, k1),
      x = x0 + (x1 - x0) * f,
      y = y0 + (y1 - y0) * (f * f * 0.8 + f * 0.2) - Math.sin(f * Math.PI) * g.dy * 0.28;
    if (row !== b.row) {
      b.row = row;
      b.hit = [row, k0, t];
      if (plBalls.length < 5) sfx('tick');
    }
    const gr = c.createRadialGradient(x - 2, y - 3, 1, x, y, g.rad);
    gr.addColorStop(0, '#fff3cf');
    gr.addColorStop(0.45, '#ffc44d');
    gr.addColorStop(1, '#ff6a35');
    c.beginPath();
    c.arc(x, y, g.rad, 0, 7);
    c.fillStyle = gr;
    c.fill();
  }
}
function plLoop(t) {
  plBalls.filter((b) => t - b.t0 >= b.step * Gm.ROWS).forEach(plLand);
  plBalls = plBalls.filter((b) => !b.done);
  if (pane === 'casino' && ctab === 'plk' && plG) plDraw(t);
  plRaf = plBalls.length ? requestAnimationFrame(plLoop) : 0;
}
function plLand(b) {
  b.done = true;
  S.plp = r2(Math.max(0, (S.plp || 0) - b.v));
  casEnd('🟡', 'Plinko', b.bet, b.x, b.v);
  const e = $('plT').children[b.k];
  if (e) {
    e.classList.remove('hit');
    void e.offsetWidth;
    e.classList.add('hit');
  }
  sfx(b.x >= 3 ? 'win' : 'drop');
  if (b.x >= 8 && e) burst(e, '#FFC95C', 40);
  $('plR').innerHTML =
    `<span class="${b.x >= 1 ? 'gup' : 'gdn'}">${b.x >= 1 ? '+' : ''}${fm(b.v)}</span>` +
    [...$('plR').children]
      .slice(0, 6)
      .map((x) => x.outerHTML)
      .join('');
  renderTop();
  save();
}
$('plGo').addEventListener('click', () => {
  if (plBalls.length >= 12) return toast('Poczekaj, aż spadnie kilka kulek', 1400);
  if (!plG) plSetup();
  const bet = casBet('plBet');
  if (!bet) return;
  const path = Gm.plinkoPath(Math.random),
    k = path.reduce((a, x) => a + x, 0),
    x = Gm.PLINKO[plMode][k],
    v = casPay(bet, x);
  S.plp = r2((S.plp || 0) + v);
  save();
  renderTop();
  plBalls.push({ path, k, x, v, bet, t0: performance.now(), step: fxOk() ? 175 : 60, row: -1 });
  if (!plRaf) plRaf = requestAnimationFrame(plLoop);
});
$('plM').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pm]');
  if (!b) return;
  if (plBalls.length) return toast('Najpierw niech spadną kulki', 1400);
  plMode = b.dataset.pm;
  plSetup();
});
addEventListener('resize', () => ctab === 'plk' && pane === 'casino' && plSetup());
