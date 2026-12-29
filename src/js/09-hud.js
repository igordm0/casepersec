/* ===== pasek telemetryczny, „Więcej” i liczniki ===== */
/* sesja kasyna: seria wygranych i bilans, liczone od wejścia do gry */
const CAS = { w: 0, sum: 0, n: 0 };
function casTick(d) {
  CAS.n++;
  CAS.sum = r2(CAS.sum + d);
  CAS.w = d > 0 ? CAS.w + 1 : d < 0 ? 0 : CAS.w;
  hudDraw();
}
const signed = (v) => `${v >= 0 ? '+' : '−'}${fms(Math.abs(v))}`;
const HUDK = {};
function hudSet(id, name, val, cls = '', p = null) {
  const key = name + val + cls + p;
  if (HUDK[id] === key) return;
  HUDK[id] = key;
  const e = $(id);
  e.className = 'tc ' + cls;
  e.innerHTML = `<small>${name}</small><b>${val}</b>${p == null ? '' : `<u><i style="width:${p.toFixed(1)}%"></i></u>`}`;
}
/* dwa zmienne okienka: zwykle seria otwarć i licznik bez ★, w kasynie wygrane i bilans, w wymianie kontrakt */
function hudDraw() {
  if (!S || !S.st) return;
  if (pane === 'casino') {
    hudSet('hA', 'Seria wygranych', CAS.w, CAS.w >= 3 ? 'hot' : '');
    hudSet('hB', 'Bilans sesji', CAS.n ? signed(CAS.sum) : '$0', CAS.sum > 0 ? 'up' : CAS.sum < 0 ? 'dn' : '');
    return;
  }
  if (pane === 'work' && wtab === 'con') {
    const n = conNeed();
    hudSet('hA', 'Kontrakt', `${conSel.length}/${n}`, conSel.length >= n ? 'hot' : '', (conSel.length / n) * 100);
  } else hudSet('hA', 'Seria', SER.n ? `${SER.n}<i>${SER.hit} traf.</i>` : '0', SER.n >= 10 ? 'hot' : '');
  // średnio ★ wypada co ~385 skrzynek; pasek pokazuje, ile z tej średniej już minęło (szanse się nie zmieniają)
  const d = S.st.dry | 0;
  hudSet('hB', 'Bez ★', d, d >= 385 ? 'hot' : '', Math.min(100, (d / 385) * 100));
}
function hudTog() {
  $('hSnd').classList.toggle('on', SND_ON);
  $('hSnd').setAttribute('aria-pressed', SND_ON);
  $('hFx').classList.toggle('on', FXON);
  $('hFx').setAttribute('aria-pressed', FXON);
}
$('hSnd').addEventListener('click', () => {
  setSnd(!SND_ON);
  toast(SND_ON ? 'Dźwięk włączony' : 'Dźwięk wyłączony', 1200);
});
$('hFx').addEventListener('click', () => {
  $('fxBtn').click();
  hudTog();
  toast(FXON ? 'Pełne efekty' : 'Efekty ograniczone: bez sceny 3D, wstrząsów i wibracji', 1800);
});
/* piąty moduł mieści resztę ekranów */
const moreOpen = (v) => {
  $('more').classList.toggle('on', v);
  $('moreB').setAttribute('aria-expanded', v);
};
$('moreB').addEventListener('click', (e) => {
  e.stopPropagation();
  moreOpen(!$('more').classList.contains('on'));
});
document.addEventListener('pointerdown', (e) => {
  if ($('more').classList.contains('on') && !e.target.closest('#more,#moreB')) moreOpen(false);
});
every(1000, () => {
  hudDraw();
  $('moreDot').classList.toggle(
    'on',
    ['evDot', 'misDot', 'chatDot', 'profDot'].some((i) => $(i).classList.contains('on')),
  );
  $('moreB').classList.toggle('par', ['ev', 'mis', 'rank', 'prof'].includes(pane));
});
