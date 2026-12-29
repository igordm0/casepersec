/* ===== historia (ostatnie 50 dropów i zakładów) ===== */
function hist(ico, txt, d) {
  if (!S.hist) S.hist = [];
  S.hist.unshift({ t: Date.now(), i: ico, x: String(txt).slice(0, 90), d: r2(d || 0) });
  if (S.hist.length > 50) S.hist.length = 50;
  if (pane === 'casino') casTick(r2(d || 0));
}
function spinStrip(strip, tw, idx, dur, cb) {
  const box = strip.parentElement;
  strip.style.transition = 'none';
  strip.style.transform = 'translateX(0)';
  void strip.offsetWidth;
  const f = strip.children[0],
    tileW = (f ? f.getBoundingClientRect().width : tw) + (parseFloat(getComputedStyle(strip).columnGap) || 0);
  const target = idx * tileW + tileW / 2 - 2 - box.clientWidth / 2 + (Math.random() - 0.5) * tileW * 0.6;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  strip.style.transition = reduce ? 'none' : `transform ${dur}ms cubic-bezier(.12,.75,.15,1)`;
  strip.style.transform = `translateX(${-target}px)`;
  if (!reduce) {
    const main = !box.parentElement || box.parentElement.querySelector('.strip') === strip;
    let last = -1,
      hot = null;
    const t0 = performance.now();
    const tk = () => {
      if (performance.now() - t0 > dur + 80) return;
      const m = new DOMMatrixReadOnly(getComputedStyle(strip).transform),
        i = Math.floor((-m.m41 + box.clientWidth / 2) / tileW);
      if (i !== last) {
        if (last >= 0 && main) {
          sfx('tick');
          vib(4);
        }
        if (hot) hot.classList.remove('mkh');
        hot = strip.children[i];
        if (hot && hot.classList.contains('it')) hot.classList.add('mkh');
        last = i;
      }
      requestAnimationFrame(tk);
    };
    if (main || strip.children.length < 60) requestAnimationFrame(tk);
  }
  setTimeout(cb, reduce ? 300 : dur + 250);
}
document.querySelectorAll('.quick').forEach((q) =>
  q.addEventListener('click', (e) => {
    const b = e.target.closest('[data-q]');
    if (!b) return;
    const inp = $(q.dataset.for);
    let v = +inp.value || 0;
    v = b.dataset.q === 'half' ? v / 2 : b.dataset.q === 'dbl' ? v * 2 : S.money;
    inp.value = Math.max(0.01, r2(Math.min(v, S.money))).toFixed(2);
  }),
);
