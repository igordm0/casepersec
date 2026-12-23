/* ===== prestiż ===== */
function renderPres() {
  const ok = myR() >= 17,
    c = cdN();
  $('prDesc').innerHTML =
    `${S.pres ? `Masz już <b>👑×${S.pres}</b>. ` : ''}Po osiągnięciu <b>Global Elite</b> (100 skompletowanych) możesz zacząć od nowa: tracisz kasę, skiny, poziom, ulepszenia i kolekcje, a zwykłe drzewko się zeruje. Na start dostajesz <b>Turbo: +200% kasy z kliku przez 24 h</b>. Zostają osiągnięcia, statystyki, <b>mistrzostwo skrzynek</b> i <b>drzewko prestiżu</b> – za każdy prestiż dostajesz <b>+2 punkty prestiżu</b> na mocne, stałe bonusy oraz koronę 👑 przy nicku.`;
  $('prBar').style.width = Math.min(100, (c / RK_T[17]) * 100) + '%';
  $('prProg').textContent = ok ? 'Gotowe – możesz zrobić prestiż!' : `${c} / ${RK_T[17]} skompletowanych`;
  $('prGo').disabled = !ok;
  $('prGo').textContent = ok ? 'Zrób prestiż' : 'Wymaga Global Elite';
}
let prArm = 0;
$('prGo').addEventListener('click', () => {
  if (myR() < 17) return;
  if (Date.now() - prArm > 5000) {
    prArm = Date.now();
    $('prGo').textContent = 'Na pewno? Dotknij jeszcze raz';
    return;
  }
  const keep = {
    nick: S.nick,
    sk: {},
    skv: 3,
    pk: S.pk || {},
    ln: Object.assign({}, L_(), { s: [{ c: '', p: 0 }], sp: 0, ml: 0, lk: 0, vm: 0, fr: {}, fp: {} }),
    pres: (S.pres | 0) + 1,
    ach: S.ach,
    st: S.st,
    hist: S.hist,
    medal: S.medal,
    daily: S.daily,
    unl: {},
    snd: S.snd,
    ev: Object.assign(evS(), { rush: Date.now() + 864e5 }),
  };
  const keepM = r2(S.money * 0.1 * pk('p5')),
    startK = r2(300 * sk('i4'));
  S = Object.assign(JSON.parse(JSON.stringify(BASE)), keep);
  S.money = r2(5 + startK + keepM);
  S.wk = { id: weekId(), base: S.money };
  hist('👑', `Prestiż ${S.pres}!`, 0);
  syncM && syncM();
  save();
  announce(`👑 Prestiż ${S.pres}! Zaczyna od nowa z bonusami prestiżu`, 4, 0);
  try {
    G.net && G.net.push(true);
  } catch (e) {
    report('prestige', e);
  }
  setTimeout(() => location.reload(), 600);
});

$('podium').addEventListener('click', (e) => {
  const r = e.target.closest('[data-pi]');
  if (r) {
    const x = $('rank').querySelector(`[data-pi="${r.dataset.pi}"]`);
    if (x) x.click();
  }
});
