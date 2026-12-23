/* ===== ekwipunek ===== */
let sortI = 0;
const SORTS2 = [
  ['Cena ↓', (a, b) => priceOf(b) - priceOf(a)],
  ['Cena ↑', (a, b) => priceOf(a) - priceOf(b)],
  ['Rzadkość', (a, b) => RK(b.r) - RK(a.r) || priceOf(b) - priceOf(a)],
  ['Najnowsze', (a, b) => b.id - a.id],
  ['Nazwa', (a, b) => a.n.localeCompare(b.n) || priceOf(b) - priceOf(a)],
];
const INV = { r: 'all', k: 'all', q: '', max: '', sel: new Set(), mode: false };
const kindIt = (it) => (isSt(it.n) ? 'stk' : it.r === 4 ? 'kn' : it.sv ? 'sv' : it.st ? 'st' : 'w');
function invList() {
  const q = INV.q.toLowerCase().split(/\s+/).filter(Boolean),
    mx = parseFloat(String(INV.max).replace(',', '.'));
  return S.inv
    .filter(
      (it) =>
        (INV.r === 'all' || it.r === +INV.r) &&
        (INV.k === 'all' || (INV.k === 'st' ? it.st : INV.k === 'sv' ? it.sv : kindIt(it) === INV.k)) &&
        (!q.length || q.every((w) => fullName(it).toLowerCase().includes(w))) &&
        (!(mx > 0) || priceOf(it) <= mx),
    )
    .sort(SORTS2[sortI % SORTS2.length][1]);
}
function renderInv() {
  if (!D) return;
  const ids = new Set(S.inv.map((i) => i.id));
  INV.sel.forEach((id) => {
    if (!ids.has(id)) INV.sel.delete(id);
  });
  const l = invList(),
    cnt = {};
  S.inv.forEach((i) => (cnt[i.r] = (cnt[i.r] || 0) + 1));
  $('invsum').textContent = `${S.inv.length} przedm. · ${fm(invVal())}`;
  $('sortBtn').textContent = SORTS2[sortI % SORTS2.length][0];
  $('invR').innerHTML =
    `<button class="ghost${INV.r === 'all' ? ' on' : ''}" data-ir="all">Wszystkie</button>` +
    [5, 6, 0, 1, 2, 3, 4]
      .filter((r) => cnt[r])
      .map(
        (r) =>
          `<button class="ghost${INV.r === String(r) ? ' on' : ''}" data-ir="${r}" style="border-left:3px solid ${RC[r]}">${RN[r].replace('★ Rzadki specjalny', '★')} <span class="mute">${cnt[r]}</span></button>`,
      )
      .join('');
  const lv = l.reduce((a, i) => a + priceOf(i), 0),
    sv = [...INV.sel].reduce((a, id) => {
      const i = S.inv.find((x) => x.id === id);
      return a + (i ? priceOf(i) : 0);
    }, 0);
  $('invFsum').textContent = l.length === S.inv.length ? '' : `Pokazano ${l.length} · ${fm(lv)}`;
  $('selMode').classList.toggle('on', INV.mode);
  $('selMode').textContent = INV.mode ? 'Gotowe' : 'Zaznacz';
  $('sellSel').hidden = !INV.mode;
  $('sellSel').textContent =
    `Sprzedaj zaznaczone (${INV.sel.size}) ${fm(sv * sellK())} · −${Math.round((1 - sellK()) * 1000) / 10}%`;
  $('sellSel').disabled = !INV.sel.size;
  $('selAll').hidden = !INV.mode;
  $('sellVis').textContent =
    `Sprzedaj widoczne (${l.length}) ${fm(lv * sellK())} · −${Math.round((1 - sellK()) * 1000) / 10}% opłaty`;
  $('sellVis').title = `Wartość rynkowa ${fm(lv)}, sklep bierze ${Math.round((1 - sellK()) * 1000) / 10}% prowizji`;
  $('sellVis').disabled = !l.length;
  $('sellVis').dataset.arm = '';
  $('inv').innerHTML = l.length
    ? l.map((it) => tile(it, `data-id="${it.id}"`, true, INV.sel.has(it.id) ? 'sel' : '')).join('')
    : `<div class="empty">${S.inv.length ? 'Nic nie pasuje do filtrów.' : 'Pusto. Otwórz pierwszą skrzynkę!'}</div>`;
}
$('sortBtn').addEventListener('click', () => {
  sortI = (sortI + 1) % SORTS2.length;
  renderInv();
});
$('invR').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ir]');
  if (!b) return;
  INV.r = b.dataset.ir;
  renderInv();
});
$('invK').addEventListener('change', (e) => {
  INV.k = e.target.value;
  renderInv();
});
$('invQ').addEventListener('input', (e) => {
  INV.q = e.target.value;
  renderInv();
});
$('invMax').addEventListener('input', (e) => {
  INV.max = e.target.value;
  renderInv();
});
$('fltB').addEventListener('click', () => {
  const o = $('p-inv').classList.toggle('flt');
  $('fltB').classList.toggle('on', o);
});
$('selMode').addEventListener('click', () => {
  INV.mode = !INV.mode;
  if (!INV.mode) INV.sel.clear();
  renderInv();
});
$('selAll').addEventListener('click', () => {
  const l = invList();
  const all = l.every((i) => INV.sel.has(i.id));
  l.forEach((i) => (all ? INV.sel.delete(i.id) : INV.sel.add(i.id)));
  renderInv();
});
$('inv').addEventListener('click', (e) => {
  const el = e.target.closest('[data-id]');
  if (!el) return;
  const id = +el.dataset.id;
  if (INV.mode) {
    INV.sel.has(id) ? INV.sel.delete(id) : INV.sel.add(id);
    renderInv();
    return;
  }
  const it = S.inv.find((x) => x.id === id);
  if (it) showItem(it, 'inv');
});
$('sellSel').addEventListener('click', () => {
  let t = 0,
    n = 0;
  [...INV.sel].forEach((id) => {
    t += sellId(id);
    n++;
  });
  INV.sel.clear();
  toast(`Sprzedano ${n} przedm. za ${fm(t)}`);
  rerender();
});
$('sellVis').addEventListener('click', (e) => {
  const l = invList();
  if (!l.length) return;
  const b = e.target;
  if (!b.dataset.arm && (l.some((i) => RK(i.r) >= 5) || l.length > 20)) {
    b.dataset.arm = 1;
    b.textContent = `Na pewno? ${l.length} przedm.${l.some((i) => i.r === 4) ? ' (w tym ★!)' : ''} – dotknij jeszcze raz`;
    setTimeout(() => {
      if (b.dataset.arm) {
        b.dataset.arm = '';
        renderInv();
      }
    }, 3500);
    return;
  }
  let t = 0;
  l.forEach((i) => (t += sellId(i.id)));
  toast(`Sprzedano ${l.length} przedm. za ${fm(t)}`);
  rerender();
});
$('sellBlue').addEventListener('click', () => {
  let s = 0;
  S.inv.filter((i) => RK(i.r) <= 2).forEach((i) => (s += sellId(i.id)));
  toast(s ? 'Sprzedano szare i niebieskie za ' + fm(s) : 'Brak szarych i niebieskich przedmiotów');
  rerender();
});
