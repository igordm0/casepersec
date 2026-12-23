/* ===== wspólny czas + wymuszanie aktualizacji (wszyscy grają tą samą wersją) ===== */
let verReload = false;
async function syncVer() {
  try {
    const t0 = Date.now(),
      r = await fetch('ver.txt?t=' + t0, { cache: 'no-store' }),
      t1 = Date.now();
    if (!r.ok) return;
    const d = Date.parse(r.headers.get('date'));
    if (d) {
      const sk = d + 500 - (t0 + t1) / 2;
      SKEW = Math.abs(sk) > 1500 ? Math.round(sk) : 0;
    }
    const v = (await r.text()).trim();
    if (v && v !== VERSION && !verReload) {
      // serwer może chwilę podawać stary plik gry przy nowym numerze: najwyżej jedno przeładowanie na 3 min
      const last = +sessionStorage.getItem('casepersec-rel') || 0;
      if (Date.now() - last < 180000) return;
      verReload = true;
      const go = () => {
        if (spinning || cr.state === 'run' || bj.state !== 'idle' || mn.on || whBusy || document.querySelector('.modal.on')) {
          setTimeout(go, 2000);
          return;
        }
        toast('🔄 Nowa wersja gry – aktualizuję…', 2500);
        save();
        sessionStorage.setItem('casepersec-rel', Date.now());
        setTimeout(() => location.reload(), 1200);
      };
      go();
    }
  } catch (e) {
    if (navigator.onLine) report('sprawdzenie wersji', e);
  }
}
syncVer();
every(45000, syncVer);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) syncVer();
});
