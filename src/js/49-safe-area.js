/* ===== marginesy na Dynamic Island w poziomie ===== */
function sides() {
  const cs = getComputedStyle($('sab'));
  let l = parseFloat(cs.paddingLeft) || 0,
    r = parseFloat(cs.paddingRight) || 0;
  const st = navigator.standalone || matchMedia('(display-mode: standalone)').matches,
    land = innerWidth > innerHeight,
    notch = Math.max(screen.width, screen.height) >= 812;
  if (st && land && notch && !l && !r) {
    l = r = 44;
  }
  const s = document.documentElement.style;
  s.setProperty('--sl', l + 'px');
  s.setProperty('--sr', r + 'px');
  $('dbg').textContent = `${VERSION} · okno ${innerWidth}×${innerHeight} · boki ${l}/${r}px`;
}
sides();
addEventListener('resize', sides);
addEventListener('orientationchange', () => setTimeout(sides, 300));
