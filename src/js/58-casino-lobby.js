/* ===== kasyno: lista gier, jeden stół i wspólne funkcje zakładów ===== */
const CG = {
  crash: 'Crash',
  plk: 'Plinko',
  sl: 'Automat',
  tw: 'Wieża',
  dc: 'Kości',
  mn: 'Miny',
  rou: 'Ruletka',
  jack: 'Jackpot',
  bj: 'Blackjack',
  bt: 'Battle',
  cf: 'Coinflip',
};
function casOpen(k) {
  k = CG[k] ? k : ctab || lsGet('casepersec-cas') || 'plk';
  if (!CG[k]) k = 'plk';
  if (k !== ctab && (cr.state === 'run' || bj.state !== 'idle' || slBusy || tw.on || mn.on)) {
    toast('Dokończ rundę, zanim zmienisz grę');
    return;
  }
  if (k !== ctab) Object.assign(CAS, { w: 0, sum: 0, n: 0 });
  ctab = k;
  lsSet('casepersec-cas', k);
  $('cName').textContent = CG[k];
  document.querySelectorAll('#cLobby .cgt').forEach((b) => b.classList.toggle('on', b.dataset.c === k));
  Object.keys(CG).forEach((x) => ($('c-' + x).hidden = x !== k));
  $('cStage').scrollTop = 0;
  ({ jack: renderJack, bt: btRender, cf: cfRender, plk: plSetup, sl: slSetup, tw: twRender, dc: dcRender })[k]?.();
  renderCLock();
  lobbyInfo();
  hudDraw();
}
$('p-casino').addEventListener('click', (e) => {
  const b = e.target.closest('[data-c]');
  if (b) casOpen(b.dataset.c);
});
function lobbyInfo() {
  if (pane !== 'casino' || !D) return;
  const t = (k, x) => {
    const e = document.querySelector(`#cLobby [data-c="${k}"] small`);
    if (e && e.textContent !== x) e.textContent = x;
  };
  for (const k in CUNL) {
    const lk = !(S.unl || {})[k];
    document.querySelector(`#cLobby [data-c="${k}"]`).classList.toggle('lk', lk);
    if (lk) t(k, `odblokuj za ${fms(CUNL[k][0])}`);
  }
  const u = S.unl || {};
  if (u.crash) t('crash', S.st.crBest > 1 ? `twój rekord ×${(+S.st.crBest).toFixed(2)}` : 'wypłać, zanim spadnie');
  if (u.rou) t('rou', `losowanie za ${Math.max(0, Math.ceil((R_BET - (NOW() % R_CYC)) / 1000))} s`.replace('za 0 s', 'trwa'));
  if (u.jack) t('jack', 'jeden bierze wszystko');
  const ob = BTL.filter((x) => x.status === 'open').length;
  t('bt', ob ? `otwarte: ${ob}` : 'stwórz pojedynek');
}
every(1000, lobbyInfo);
/* --- wspólne: zakład, wygrana, strata --- */
function casBet(id) {
  const b = r2(+$(id).value);
  if (!(b >= 0.01)) {
    toast('Podaj stawkę');
    return 0;
  }
  if (!pay(b)) {
    toast('Za mało kasy');
    return 0;
  }
  S.st.bets++;
  betXp(b);
  return b;
}
/* v = wypłata razem ze stawką; małe zwroty poniżej stawki to nadal przegrana rundy */
function casEnd(ico, name, bet, x, v) {
  if (v > 0) {
    addMoney(v);
    S.st.casOut = r2(S.st.casOut + v);
  }
  hist(ico, `${name}: ${x ? x.toFixed(2) + '×' : 'strata'}`, r2(v - bet));
  if (v > bet) mis('cwin');
  else if (v < bet) insure(bet - v, true);
  if (x >= 10 && v >= 50) announce(`${ico} ${name} ${x.toFixed(2)}× (+${fm(v)})`, x >= 100 ? 4 : 3, v);
}
const casPay = (bet, x) => r2(bet * x * (1 + 0.006 * sk('h3')));
