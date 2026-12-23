/* ===== drzewko prestiżu ===== */
const PKT = [
    ['p1', 'Złota moneta', '+15% do kliku i auto-klikacza'],
    ['p2', 'Weteran kolekcji', '+25% kasy i XP za skompletowanie'],
    ['p3', 'Łowca rzadkości', '×1,5 szansy na Ruby/Sapphire/Emerald/Black Pearl i więcej niebieskiego w CH'],
    ['p4', 'Gablota VIP', '+1 miejsce w gablocie i +30% jej dochodu'],
    ['p5', 'Złoty spadochron', 'po prestiżu zatrzymujesz 10% kasy'],
    ['p6', 'Mistrz nauki', '+20% XP ze wszystkiego'],
  ],
  PKMAX = 3;
const pkPts = () => 2 * (S.pres | 0),
  pkUsed = () => PKT.reduce((a, n) => a + pk(n[0]), 0),
  pkFree = () => Math.max(0, pkPts() - pkUsed());
function renderPk() {
  const f = pkFree();
  $('pkPts').innerHTML = S.pres
    ? `<b style="color:var(--gold);font-size:16px">${f}</b> wolnych punktów prestiżu · wydane ${pkUsed()}/${pkPts()} <span class="mute">· 2 punkty za każdy prestiż · to drzewko zostaje na zawsze</span>`
    : '<span class="mute">Odblokujesz po pierwszym prestiżu (Global Elite). Każdy prestiż = 2 punkty na stałe, mocne bonusy.</span>';
  $('pkTree').innerHTML = PKT.map((n) => {
    const l = pk(n[0]);
    return `<button class="skn pkn${l ? ' has' : ''}${l >= PKMAX ? ' max' : ''}${!S.pres ? ' lk' : ''}" data-pk="${n[0]}" style="--sc:#f0b93a"><b>${n[1]} <u>${l}/${PKMAX}</u></b><small>${n[2]} (za poziom)</small><span class="pips">${[0, 1, 2].map((i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span></button>`;
  }).join('');
}
$('pkTree').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pk]');
  if (!b) return;
  const id = b.dataset.pk;
  if (!S.pres) {
    toast('Drzewko prestiżu odblokujesz po pierwszym prestiżu', 2200);
    return;
  }
  if (pk(id) >= PKMAX) {
    toast('Ta umiejętność jest na maksa');
    return;
  }
  if (pkFree() < 1) {
    toast('Brak punktów prestiżu – zrób kolejny prestiż', 2200);
    return;
  }
  S.pk = S.pk || {};
  S.pk[id] = pk(id) + 1;
  sfx('gold');
  burst(b, '#f0b93a', 20);
  save();
  renderPk();
  renderSk();
  renderTop();
});
