/* ===== pętle ===== */
every(1000, () => {
  if (G.away) return;
  if (document.visibilityState === 'visible' && G.active && G.active()) S.st.play++;
  if (perSec()) {
    addMoney(perSec());
    renderTop();
  }
});
every(5000, save);
addEventListener('pagehide', save);
// W tle zegary stoją, a po powrocie zarobek liczony jest raz, z czasu nieobecności (wcześniej ginął albo liczył się podwójnie).
let hidAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    timersOff();
    save();
    hidAt = S.last;
    return;
  }
  settleRoulette();
  if (hidAt) offline(hidAt, true);
  hidAt = 0;
  timersOn();
  renderTop();
  renderProf();
});
