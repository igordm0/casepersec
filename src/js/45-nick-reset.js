/* ===== nick, reset ===== */
const askNick = () => {
  $('nick').value = S.nick;
  $('m-nick').classList.add('on');
  setTimeout(() => $('nick').focus(), 50);
};
$('nickok').addEventListener('click', () => {
  const v = $('nick').value.trim();
  if (!v) {
    toast('Wpisz nick');
    return;
  }
  S.nick = v.slice(0, 16);
  $('m-nick').classList.remove('on');
  save();
  renderRank();
  renderProf();
  G.net && G.net.push(true);
  toast('Cześć, ' + S.nick + '!');
});
$('nick').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('nickok').click();
});
$('rename').addEventListener('click', askNick);
let rArm = false;
$('reset').addEventListener('click', () => {
  if (!rArm) {
    rArm = true;
    $('reset').textContent = 'Na pewno? Dotknij ponownie';
    setTimeout(() => {
      rArm = false;
      $('reset').textContent = 'Resetuj postęp';
    }, 3000);
    return;
  }
  const n = S.nick,
    pr = S.pres | 0,
    skk = S.sk || {};
  S = JSON.parse(JSON.stringify(BASE));
  S.nick = n;
  S.pres = pr;
  S.sk = SKID.reduce((a, id) => a + (skk[id] | 0), 0) <= 17 * pr ? skk : {};
  save();
  rArm = false;
  $('reset').textContent = 'Resetuj postęp';
  renderTop();
  renderLvl();
  renderProf();
  toast('Postęp zresetowany');
});
