/* ===== efekty ogólne ===== */
function flashEl(el, ok) {
  if (!el) return;
  el.classList.remove('fxw', 'fxl');
  void el.offsetWidth;
  el.classList.add(ok ? 'fxw' : 'fxl');
  setTimeout(() => el.classList.remove('fxw', 'fxl'), 1100);
}
let shownM = null;
function tweenMoney() {
  const tgt = S.money;
  if (shownM == null || Math.abs(tgt - shownM) < 0.005 || Math.abs(tgt - shownM) > tgt * 5 + 1e6) {
    shownM = tgt;
    setMon(tgt);
    return;
  }
  {
    const d = tgt - shownM;
    if (d > Math.max(1, perClick() * critX() * 3) && d > tgt * 0.002) {
      const g = $('gain');
      g.textContent = '+' + fm(d);
      g.classList.remove('on');
      void g.offsetWidth;
      g.classList.add('on');
    }
  }
  const from = shownM,
    t0 = performance.now(),
    D0 = Math.min(700, 200 + (Math.abs(tgt - from) / Math.max(1, tgt)) * 900);
  const up = tgt > from;
  $('money').classList.toggle('mup', up);
  $('money').classList.toggle('mdn', !up);
  const st = () => {
    const k = Math.min(1, (performance.now() - t0) / D0),
      e = 1 - Math.pow(1 - k, 3);
    shownM = from + (tgt - from) * e;
    setMon(shownM);
    if (k < 1) requestAnimationFrame(st);
    else {
      shownM = tgt;
      setMon(tgt);
      setTimeout(() => $('money').classList.remove('mup', 'mdn'), 300);
    }
  };
  requestAnimationFrame(st);
}
