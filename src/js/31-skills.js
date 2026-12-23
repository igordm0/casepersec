/* ===== drzewko umiejętności za rangę ===== */
const SKT = [
  [
    '🖱️ Kliker',
    '#ff7a3c',
    [
      ['k1', 'Mocna ręka', '+8% za klik monety'],
      ['k2', 'Celne oko', '+1% szansy na kryta'],
      ['k3', 'Ciężki kryt', '+0,4× do mnożnika kryta'],
      ['k4', 'Automat', '+8% do auto-klikacza'],
    ],
  ],
  [
    '💼 Inwestor',
    '#3ddc84',
    [
      ['i1', 'Nocna zmiana', 'offline: +1 h limitu, +4% zarobku'],
      ['i2', 'Handlarz', '+1,5% więcej za sprzedaż'],
      ['i3', 'Oszczędny', 'ulepszenia monety tańsze o 4%'],
      ['i4', 'Kapitał startowy', '+$300 na start po prestiżu'],
    ],
  ],
  [
    '📦 Kolekcjoner',
    '#4ea8ff',
    [
      ['c1', 'Kolekcjoner', '+8% kasy i XP za skompletowanie'],
      ['c2', 'StatTrak™', '+1% szansy na StatTrak™'],
      ['c3', 'Ślusarz', 'klucze do skrzynek tańsze o 5%'],
      ['c4', 'Zleceniobiorca', '+8% nagród z misji'],
    ],
  ],
  [
    '🎲 Hazardzista',
    '#a66bff',
    [
      ['h1', 'Zimna krew', 'upgrader +0,6 pkt szansy, jackpot −0,6% prowizji'],
      ['h2', 'Podkręcacz', 'podkręcanie tańsze o 7%'],
      ['h3', 'Kasyno VIP', '+0,6% do wygranych w crash, ruletce, BJ'],
      ['h4', 'Ubezpieczenie', '2% zwrotu przegranej w crash, ruletce, BJ'],
    ],
  ],
  [
    '⭐ Weteran',
    '#f0b93a',
    [
      ['x1', 'Szybka nauka', '+6% XP ze wszystkiego'],
      ['x2', 'Rutyna', '+15% XP z bonusu dnia'],
      ['x3', 'Karnet+', '+6% XP karnetu bojowego'],
      ['x4', 'Pasjonat', '+3% do kliku i auto-klikacza'],
    ],
  ],
];
const SKMAX = 5,
  SKID = SKT.flatMap((b) => b[2].map((n) => n[0]));
const skPts = () => myR(),
  skUsed = () => SKID.reduce((a, id) => a + sk(id), 0),
  skFree = () => Math.max(0, skPts() - skUsed());
const skBr = (bi) => SKT[bi][2].reduce((a, n) => a + sk(n[0]), 0),
  skReq = (ni) => ni * 2;
function skCan(br, ni) {
  const id = SKT[br][2][ni][0];
  if (sk(id) >= SKMAX || skFree() < 1) return false;
  return skBr(br) >= skReq(ni);
}
function insure(v, silent) {
  const k = sk('h4');
  if (!k || !(v > 0)) return;
  const r = r2(v * 0.02 * k);
  if (r <= 0) return;
  addMoney(r);
  if (!silent) setTimeout(() => toast(`🛡️ Ubezpieczenie: zwrot ${fm(r)}`, 1600), 900);
}
function renderSk() {
  const f = skFree();
  $('skPts').innerHTML =
    `<b style="color:var(--gold);font-size:18px">${f}</b> wolnych punktów · wydane ${skUsed()}/${skPts()} <span class="mute">· 1 punkt za każdą rangę · to drzewko zeruje się przy prestiżu</span>`;
  renderPk();
  $('skTree').innerHTML = SKT.map(
    (b, bi) =>
      `<div class="skb" style="--sc:${b[1]}"><h4>${b[0].replace(/^\S+ /, '')}<span>${skBr(bi)} pkt</span></h4>${b[2]
        .map((n, ni) => {
          const l = sk(n[0]),
            can = skCan(bi, ni),
            need = skReq(ni),
            lock = skBr(bi) < need;
          return `${ni ? '<div class="skl' + (lock ? '' : ' on') + '"></div>' : ''}<button class="skn${l ? ' has' : ''}${l >= SKMAX ? ' max' : ''}${lock ? ' lk' : ''}" data-sb="${bi}" data-sn="${ni}" ${can ? '' : 'aria-disabled="true"'}><b>${n[1]} <u>${l}/${SKMAX}</u></b><small>${n[2]}</small><span class="pips">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span>${lock ? `<em>wydaj ${need} pkt w tej gałęzi</em>` : ''}</button>`;
        })
        .join('')}</div>`,
  ).join('');
  $('skReset').disabled = !skUsed();
  $('skReset').textContent = skUsed()
    ? S.skr && Date.now() - S.skr < 864e5
      ? `Reset (${fm(skResetCost())})`
      : 'Reset (darmowy raz na dobę)'
    : 'Reset';
  $('skBtn').innerHTML =
    `<span>Drzewko umiejętności<small>${f ? f + ' wolnych punktów' : 'Punkty dostajesz za rangi'}</small></span>${f ? `<em style="color:var(--link)">${f}</em>` : ''}${CHEV}`;
  renderPres();
}
const skResetCost = () => r2(Math.max(50, worth() * 0.05));
$('skTree').addEventListener('click', (e) => {
  const b = e.target.closest('[data-sb]');
  if (!b) return;
  const bi = +b.dataset.sb,
    ni = +b.dataset.sn,
    n = SKT[bi][2][ni];
  if (!skCan(bi, ni)) {
    toast(
      sk(n[0]) >= SKMAX
        ? 'Ta umiejętność jest już na maksa'
        : skFree() < 1
          ? 'Brak wolnych punktów – zdobądź wyższą rangę (kompletuj pojemniki)'
          : false
            ? ''
            : `Wydaj najpierw ${skReq(ni)} pkt w tej gałęzi`,
      2600,
    );
    return;
  }
  S.sk = S.sk || {};
  S.sk[n[0]] = (S.sk[n[0]] | 0) + 1;
  sfx('win');
  burst(b, SKT[bi][1], 16);
  save();
  renderSk();
  renderTop();
  renderProf();
});
$('skReset').addEventListener('click', () => {
  if (!skUsed()) return;
  const paid = S.skr && Date.now() - S.skr < 864e5;
  if (paid) {
    const c = skResetCost();
    if (S.money < c) {
      toast(`Reset kosztuje ${fm(c)}`);
      return;
    }
    addMoney(-c);
  }
  S.sk = {};
  S.skr = Date.now();
  save();
  renderSk();
  renderTop();
  toast('🌳 Punkty zwrócone – rozdaj je od nowa', 2200);
});
$('skBtn').addEventListener('click', () => {
  renderSk();
  $('m-sk').classList.add('on');
});
$('skOk').addEventListener('click', () => $('m-sk').classList.remove('on'));
