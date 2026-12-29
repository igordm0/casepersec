/* ===== Wieża: osiem pięter, na każdym pułapka ===== */
const tw = { on: false, mode: 'mid', bet: 0, f: 0, log: [], trap: null, dead: -1 };
function twRender() {
  const [n] = Gm.TOWER[tw.mode];
  $('twG').style.setProperty('--n', n);
  $('twG').innerHTML = Array.from({ length: Gm.FLOORS }, (_, k) => {
    const f = Gm.FLOORS - 1 - k,
      l = tw.log[f],
      act = tw.on && f === tw.f,
      m = Gm.towerMul(tw.mode, f + 1);
    return `<div class="twr${act ? ' act' : ''}${l ? ' dn' : ''}"><span>×${m >= 100 ? Math.round(m) : m.toFixed(2).replace('.', ',')}</span>${Array.from({ length: n }, (_, i) => `<button data-tw="${i}" ${act ? '' : 'disabled'} class="${l && l.p === i ? (l.ok ? 'gem' : 'bad') : l && l.t.includes(i) ? 'trap' : ''}" aria-label="pole ${i + 1}">${l && l.p === i ? (l.ok ? '💎' : '💥') : l && l.t.includes(i) ? '💣' : ''}</button>`).join('')}</div>`;
  }).join('');
  document.querySelectorAll('#twM button').forEach((b) => b.classList.toggle('on', b.dataset.tm === tw.mode));
  $('twBet').disabled = tw.on;
  $('twGo').disabled = tw.on && !tw.f;
  $('twGo').classList.toggle('green', tw.on);
  $('twGo').textContent = tw.on
    ? tw.f
      ? `Wypłać ${fm(casPay(tw.bet, Gm.towerMul(tw.mode, tw.f)))}`
      : 'Wybierz pole na dole'
    : 'Wchodzę';
}
function twEnd(win) {
  const x = win ? Gm.towerMul(tw.mode, tw.f) : 0,
    v = win ? casPay(tw.bet, x) : 0;
  tw.on = false;
  casEnd('🗼', 'Wieża', tw.bet, x, v);
  if (win) {
    sfx(x >= 10 ? 'gold' : 'win');
    flashEl($('twG'), true);
    burst($('twG'), '#3ddc84');
    toast(`+${fm(v)}`);
  } else {
    sfx('boom');
    vib(40);
    flashEl($('twG'), false);
  }
  renderTop();
  save();
  twRender();
}
$('twGo').addEventListener('click', () => {
  if (tw.on) {
    if (tw.f) twEnd(true);
    return;
  }
  const bet = casBet('twBet');
  if (!bet) return;
  Object.assign(tw, { on: true, bet, f: 0, log: [] });
  save();
  renderTop();
  twRender();
});
$('twG').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tw]');
  if (!b || !tw.on) return;
  const p = +b.dataset.tw,
    t = Gm.towerTrap(tw.mode, Math.random),
    ok = !t.includes(p);
  tw.log[tw.f] = { p, ok, t };
  if (!ok) return twEnd(false);
  tw.f++;
  sfx('drop');
  if (tw.f >= Gm.FLOORS) twEnd(true);
  else twRender();
});
$('twM').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tm]');
  if (!b) return;
  if (tw.on) return toast('Dokończ rundę, zanim zmienisz poziom', 1600);
  tw.mode = b.dataset.tm;
  tw.log = [];
  twRender();
});

/* ===== Kości: wybierasz szansę, rzut 0,00–99,99 ===== */
let dcCh = 50,
  dcBusy = false,
  dcLast = [];
function dcRender() {
  $('dcR').value = dcCh;
  $('dcZ').style.width = dcCh + '%';
  $('dcC').textContent = dcCh + '%';
  $('dcX').textContent = '×' + Gm.diceMul(dcCh).toFixed(2).replace('.', ',');
  $('dcGo').textContent = `Rzuć poniżej ${dcCh}`;
  $('dcH').innerHTML = dcLast
    .map((x) => `<span class="${x[1] ? 'gup' : 'gdn'}">${x[0].toFixed(2).replace('.', ',')}</span>`)
    .join('');
}
$('dcR').addEventListener('input', () => {
  dcCh = +$('dcR').value;
  dcRender();
});
$('dcQ').addEventListener('click', (e) => {
  const b = e.target.closest('[data-d]');
  if (!b) return;
  dcCh = +b.dataset.d;
  dcRender();
});
$('dcGo').addEventListener('click', () => {
  if (dcBusy) return;
  const bet = casBet('dcBet');
  if (!bet) return;
  const roll = Math.floor(Math.random() * 10000) / 100,
    win = roll < dcCh,
    x = win ? Gm.diceMul(dcCh) : 0,
    v = win ? casPay(bet, x) : 0;
  casEnd('🎲', 'Kości', bet, x, v);
  save();
  dcBusy = true;
  const n = $('dcN'),
    T = fxOk() ? 520 : 60,
    t0 = performance.now();
  $('dcD').style.left = roll + '%';
  n.className = 'dcn';
  const run = (t) => {
    const k = Math.min(1, (t - t0) / T);
    n.textContent = (k < 1 ? Math.random() * 100 : roll).toFixed(2).replace('.', ',');
    if (k < 1) return requestAnimationFrame(run);
    dcBusy = false;
    n.classList.add(win ? 'gup' : 'gdn');
    dcLast = [[roll, win], ...dcLast].slice(0, 12);
    sfx(win ? 'win' : 'drop');
    if (win) toast(`+${fm(v)}`, 1200);
    if (x >= 8) burst(n, '#FFC95C', 40);
    renderTop();
    dcRender();
  };
  requestAnimationFrame(run);
  renderTop();
});
