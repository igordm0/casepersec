/* ===== anty-cheat ===== */
const CHEAT_SEEN = {};
function flag(r) {
  S.cheat = (S.cheat || 0) + 1;
  S.cheatL = String(r).slice(0, 40);
  if (!CHEAT_SEEN[r]) {
    CHEAT_SEEN[r] = 1;
    try {
      announce(`🚨 Anty-cheat: ${r}`, 5, 0);
    } catch (e) {
      report('anticheat', e);
    }
  }
  msg(
    '🚨',
    'Wykryto nieuczciwą grę',
    `Powód: ${r}. Każde wykrycie jest widoczne w rankingu dla wszystkich graczy (licznik: ${S.cheat}).`,
  );
  try {
    S.sig = sigOf(S);
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {
    report('anticheat', e);
  }
  setTimeout(() => {
    try {
      G.net && G.net.push(true);
    } catch (e) {
      report('anticheat', e);
    }
  }, 500);
}
every(1000, chkM);
