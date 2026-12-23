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
let hidAt = 0,
  asleep = document.hidden;
function goSleep() {
  if (asleep) return;
  asleep = true;
  timersOff();
  save();
  hidAt = S.last;
}
function wakeUp() {
  if (!asleep || document.hidden) return;
  asleep = false;
  timersOn(); // najpierw zegary: błąd niżej nie może zostawić zamrożonej gry
  const from = hidAt;
  hidAt = 0;
  try {
    settleRoulette();
    if (from) offline(from, true);
    renderTop();
    renderProf();
  } catch (e) {
    report('powrót do gry', e);
  }
}
document.addEventListener('visibilitychange', () => (document.hidden ? goSleep() : wakeUp()));
// iPhone z ikony na ekranie nie zawsze zgłasza powrót, więc budzi też fokus i pierwszy dotyk
for (const ev of ['pageshow', 'focus', 'pointerdown']) addEventListener(ev, wakeUp, true);
