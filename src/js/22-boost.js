/* ===== podkręcenie dropu: dopłata do każdego otwarcia za lepsze szanse ===== */
const BLV = [
  ['Wyłączone', 'Zwykłe szanse i zwykła cena.'],
  ['Podkręcenie I', 'Różowe, czerwone i ★ ×1,25 · każde otwarcie +25% ceny'],
  ['Podkręcenie II', 'Różowe, czerwone i ★ ×1,6 · każde otwarcie +60% ceny'],
  ['Podkręcenie III', 'Różowe, czerwone i ★ ×2 · każde otwarcie +100% ceny'],
];
const BLV2 = [
  ['Wyłączone', 'Zwykłe szanse i zwykła cena.'],
  ['Szczęście I', 'Dwie najwyższe rzadkości ×1,5 · dopłata liczona z zawartości'],
  ['Szczęście II', 'Dwie najwyższe rzadkości ×2,5 · dopłata liczona z zawartości'],
  ['Szczęście III', 'Dwie najwyższe rzadkości ×4 · dopłata liczona z zawartości'],
];
function renderBoostBtn() {
  const k = boostKind(),
    b = boostLvl(),
    L = k === 'c' ? BLV : BLV2,
    M = k === 'c' ? BMUL : BMUL2;
  $('boostOpen').hidden = k === 'none';
  $('boostOpen').textContent = b ? L[b][0] : k === 'c' ? 'Podkręć drop' : 'Podkręć szczęście';
  $('cvBoost').hidden = k === 'none';
  $('cvBoost').textContent = b ? `×${String(M[b]).replace('.', ',')}` : k === 'c' ? 'Podkręć' : 'Podkręć';
  $('cvBoost').classList.toggle('on', !!b);
  document.body.classList.toggle('boosted', !!b && pane === 'cases' && cur != null);
}
const openBoost = () => {
  const k = boostKind();
  if (k === 'none') return;
  const L = k === 'c' ? BLV : BLV2,
    cur0 = k === 'c' ? S.bl | 0 : S.bl2 | 0;
  $('bT').textContent = k === 'c' ? 'Podkręć drop: skrzynki' : 'Podkręć szczęście – pamiątki, kolekcje i kapsuły';
  $('bD').textContent =
    k === 'c'
      ? 'Działa przy każdym otwarciu skrzynki, dopóki nie wyłączysz: szanse na różowe, czerwone i ★ rosną, a otwarcie jest droższe o stały procent. Średnio wychodzi trochę gorzej niż bez podkręcenia.'
      : 'Osobne ustawienie dla pamiątek, kolekcji i kapsuł z naklejkami: dwie najwyższe rzadkości w danym pakiecie są dużo częstsze. Dopłatę gra liczy dla każdego pakietu osobno – o ile rośnie średnia wartość dropu, plus 10%. Im droższe skiny na górze, tym większa dopłata.';
  $('bOpts').innerHTML = L.map(
    (b, i) =>
      `<button data-bi="${i}" data-bk="${k}" class="${cur0 === i ? 'on' : ''}"><b>${i ? (k === 'c' ? '🔥 ' : '🍀 ') : ''}${b[0]}</b><span>${b[1]}</span>${
        i && k === 'o' && cur != null
          ? `<em>${fm(
              r2(
                (() => {
                  const s0 = S.bl2;
                  S.bl2 = i;
                  const v = oneCost(D.cases[cur]);
                  S.bl2 = s0;
                  return v;
                })(),
              ),
            )} / otwarcie</em>`
          : ''
      }</button>`,
  ).join('');
  $('m-boost').classList.add('on');
};
$('boostOpen').addEventListener('click', openBoost);
$('cvBoost').addEventListener('click', () => {
  if (!spinning) openBoost();
});
$('bX').addEventListener('click', () => $('m-boost').classList.remove('on'));
$('bOpts').addEventListener('click', (e) => {
  const el = e.target.closest('[data-bi]');
  if (!el) return;
  const v = +el.dataset.bi,
    k = el.dataset.bk;
  if (k === 'c') S.bl = v;
  else S.bl2 = v;
  $('m-boost').classList.remove('on');
  if (v) {
    for (let q = 0; q < 10; q++) setTimeout(spark, q * 60);
    toast(
      `${k === 'c' ? '🔥' : '🍀'} ${(k === 'c' ? BLV : BLV2)[v][0]} włączone – działa przy każdym otwarciu, dopóki nie wyłączysz`,
      3200,
    );
  } else toast('Podkręcenie wyłączone');
  save();
  renderBoostBtn();
  renderTop();
  renderOdds();
});
function spark() {
  const e = document.createElement('div');
  e.className = 'spark';
  e.textContent = rnd(['🔥', '✨', '💥', '⭐']);
  e.style.left = 10 + Math.random() * 80 + 'vw';
  e.style.top = 40 + Math.random() * 50 + 'vh';
  document.body.appendChild(e);
  setTimeout(() => e.remove(), 1700);
}
