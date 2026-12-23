/* ===== naklejanie ===== */
let stkIt = null;
function openStk(it) {
  stkIt = it;
  renderStkM();
  $('m-stk').classList.add('on');
}
function renderStkM() {
  const it = stkIt;
  if (!it) return;
  const L = it.stk || [];
  $('stkW').innerHTML =
    `<img src="${esc(imgOf(it.n))}" alt=""><div><b>${esc(fullName(it))}</b><div class="mute">wartość ${fm(priceOf(it))}${L.length ? ` · naklejki +${fm(stkBonus(it))}` : ''}</div></div>`;
  $('stkSlots').innerHTML = [0, 1, 2, 3]
    .map((k) =>
      L[k]
        ? `<div class="sslot on"><img src="${esc(imgOf(L[k]))}" alt=""><small>${esc(L[k].replace('Sticker | ', ''))}</small><em>+${fm(stkP(L[k]) * stkK(stkP(L[k])))}</em><button class="ghost" data-sx="${k}" title="Zdrap (naklejka przepada)">✕</button></div>`
        : `<div class="sslot"><small>wolne miejsce</small></div>`,
    )
    .join('');
  const st = S.inv.filter((i) => isSt(i.n)).sort((a, b) => priceOf(b) - priceOf(a));
  $('stkInv').innerHTML = st.length
    ? st.map((i) => tile(i, `data-sa="${i.id}"`, true, '')).join('')
    : '<div class="empty">Nie masz naklejek – zdobądź je z kapsuł w zakładce Skrzynki.</div>';
  $('stkInfo').innerHTML =
    `Naklejka podnosi wartość broni o część swojej ceny: do $1 → 3%, do $10 → 6%, do $100 → 10%, do $1000 → 15%, droższe → 22%. Naklejka zostaje na broni na zawsze (sprzedaje się razem z nią). Zdrapanie usuwa ją bez zwrotu.`;
}
$('stkInv').addEventListener('click', (e) => {
  const el = e.target.closest('[data-sa]');
  if (!el || !stkIt) return;
  if ((stkIt.stk || []).length >= 4) {
    toast('Broń ma już 4 naklejki');
    return;
  }
  const st = S.inv.find((i) => i.id === +el.dataset.sa);
  if (!st) return;
  const before = priceOf(stkIt);
  takeInv([st.id]);
  stkIt.stk = [...(stkIt.stk || []), st.n];
  stkIt.v0 = priceOf(stkIt);
  sfx('win');
  burst(el, '#f0b93a', 14);
  save();
  renderTop();
  renderStkM();
  toast(`🏷️ Naklejono! Wartość ${fm(before)} → ${fm(priceOf(stkIt))}`, 2200);
});
$('stkSlots').addEventListener('click', (e) => {
  const b = e.target.closest('[data-sx]');
  if (!b || !stkIt) return;
  if (!b.dataset.arm) {
    b.dataset.arm = 1;
    b.textContent = 'Na pewno?';
    setTimeout(() => {
      if (b.isConnected) {
        delete b.dataset.arm;
        b.textContent = '✕';
      }
    }, 3000);
    return;
  }
  stkIt.stk.splice(+b.dataset.sx, 1);
  if (!stkIt.stk.length) delete stkIt.stk;
  stkIt.v0 = priceOf(stkIt);
  sfx('lose');
  save();
  renderTop();
  renderStkM();
});
$('stkOk').addEventListener('click', () => {
  $('m-stk').classList.remove('on');
  if (stkIt && shown === stkIt) showItem(stkIt, 'inv');
  if (pane === 'inv') renderInv();
});
