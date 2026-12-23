/* ===== wielki drop na środku ekranu (★ albo duża przebitka) ===== */
const isEpic = (it, x) => it && (it.r === 4 || (x >= 15 && it.v0 >= 1) || (RK(it.r) >= 5 && x >= 5 && it.v0 >= 1));
function showcase(it, x) {
  if (!it) return;
  const gold = it.r === 4,
    c = RC[it.r] || '#fff';
  sfx(gold ? 'gold' : 'red');
  setTimeout(() => sfx('boom'), 120);
  document.querySelectorAll('.epic').forEach((e) => e.remove());
  const d = document.createElement('div');
  d.className = 'epic' + (gold ? ' gold' : '');
  d.style.setProperty('--ec', c);
  d.innerHTML = `<div class="ep-rays"></div><div class="ep-glow"></div><div class="ep-card"><div class="ep-tag">${gold ? '★ RZADKI PRZEDMIOT ★' : x >= 50 ? '💥 GIGA PRZEBITKA 💥' : '🔥 WIELKI DROP 🔥'}</div>
   <img src="${esc(imgOf(it.n))}" alt=""><div class="ep-name">${it.st ? '<span class="st">StatTrak™</span> ' : ''}${it.sv ? '<span class="sv">Souvenir</span> ' : ''}${esc(it.n)}</div>
   <div class="ep-row"><b class="ep-price">${fm(it.v0)}</b>${x >= 1.5 ? `<b class="ep-x">×${x >= 100 ? Math.round(x) : x.toFixed(1).replace('.0', '')}</b>` : ''}</div><small class="ep-hint">dotknij, żeby zamknąć</small></div>`;
  for (let k = 0; k < 40; k++) {
    const p = document.createElement('i');
    p.style.setProperty('--a', (k / 40) * 360 + Math.random() * 9 + 'deg');
    p.style.setProperty('--d', 160 + Math.random() * 320 + 'px');
    p.style.animationDelay = 0.25 + Math.random() * 0.3 + 's';
    d.appendChild(p);
  }
  d.addEventListener('pointerdown', () => d.remove());
  document.body.appendChild(d);
  document.body.classList.add('shake');
  setTimeout(() => document.body.classList.remove('shake'), 600);
  setTimeout(() => {
    d.classList.add('out');
    setTimeout(() => d.remove(), 400);
  }, 3600);
}
