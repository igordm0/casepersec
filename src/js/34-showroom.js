/* ===== gablota ===== */
let gabPick = [];
every(10000, () => {
  if (G.away || !gabPH()) return;
  S.gabAcc = (S.gabAcc || 0) + (gabPH() * 10) / 3600;
  if (S.gabAcc >= 0.01) {
    const v = Math.floor(S.gabAcc * 100) / 100;
    S.gabAcc -= v;
    addMoney(v);
    S.st.gabE = r2((S.st.gabE || 0) + v);
    renderTop();
  }
});
if (S && S.gab && S.gab.length && !S.gabI) {
  S.gabI = S.gab.map((id) => S.inv.find((i) => i.id === id)).filter(Boolean);
  takeInv(S.gabI.map((i) => i.id));
  delete S.gab;
  save();
}
const gabItems = () => S.gabI || [];
function gabHTML(list, own) {
  const slots = Array.from({ length: own ? gabMax() : Math.max(5, list.length) }, (_, k) => list[k]);
  return `<div class="gab"><div class="gab-glass"></div><div class="gab-row" style="--gn:${slots.length}">${slots.map((it, k) => (it ? `<div class="gab-s" style="--rc:${RC[it.r] || '#888'};--d:${k * 0.4}s" ${own ? 'data-gabe="1"' : ''}><div class="gab-light"></div><div class="gab-it"><img src="${esc(imgOf(it.n))}" alt=""></div><div class="gab-ped"></div><div class="gab-plate"><b>${it.st ? '<span class="st">ST</span> ' : ''}${it.sv ? '<span class="sv">SV</span> ' : ''}${esc(it.n)}</b>${varChip(it)}<small>${it.w && it.w !== 'V' ? esc(it.w) + ' · ' : ''}${fm(it.v != null ? it.v : priceOf(it))}</small>${it.src ? `<span class="gab-src">${SRCI[it.src.k] || ''} ${it.src.p != null ? fmtP(it.src.p) : SRCN[it.src.k] || ''}</span>` : ''}</div></div>` : `<div class="gab-s empty" ${own ? 'data-gabe="1"' : ''}><div class="gab-ped"></div><div class="gab-plate"><small>${own ? '＋ dodaj skin' : 'pusto'}</small></div></div>`)).join('')}</div></div>`;
}
function renderGab() {
  const L = gabItems();
  $('gabBox').innerHTML = gabHTML(L, true);
  $('gabSum').innerHTML = L.length
    ? `${L.length}/${gabMax()} · ${fm(L.reduce((a, i) => a + priceOf(i), 0))} · <b style="color:var(--green)">+${fm(gabPH())}/h</b>`
    : 'pusta · skiny w gablocie dają pasywny dochód';
}
document.addEventListener('pointermove', (e) => {
  const s = e.target.closest && e.target.closest('.gab');
  if (!s) return;
  const r = s.getBoundingClientRect(),
    x = (e.clientX - r.left) / r.width - 0.5,
    y = (e.clientY - r.top) / r.height - 0.5;
  s.style.setProperty('--rx', -y * 8 + 'deg');
  s.style.setProperty('--ry', x * 10 + 'deg');
});
function openGabPick() {
  gabPick = gabItems().map((i) => i.id);
  renderGabPick();
  $('m-gab').classList.add('on');
}
function renderGabPick() {
  const all = [...gabItems(), ...S.inv].sort((a, b) => priceOf(b) - priceOf(a));
  $('gabInv').innerHTML =
    all.map((it) => tile(it, `data-gp="${it.id}"`, true, gabPick.includes(it.id) ? 'sel' : '')).join('') ||
    '<div class="empty">Brak skinów.</div>';
  const v = all.filter((i) => gabPick.includes(i.id)).reduce((a, i) => a + priceOf(i), 0);
  $('gabPN').innerHTML = `${gabPick.length}/${gabMax()} · <span style="color:var(--green)">+${fm(v * gabR())}/h</span>`;
}
$('gabInv').addEventListener('click', (e) => {
  const el = e.target.closest('[data-gp]');
  if (!el) return;
  const id = +el.dataset.gp,
    k = gabPick.indexOf(id);
  if (k >= 0) gabPick.splice(k, 1);
  else if (gabPick.length < gabMax()) gabPick.push(id);
  else toast(`Gablota mieści ${gabMax()} skinów`);
  renderGabPick();
});
$('gabSave').addEventListener('click', () => {
  const old = gabItems(),
    keep = old.filter((i) => gabPick.includes(i.id)),
    back = old.filter((i) => !gabPick.includes(i.id)),
    add = S.inv.filter((i) => gabPick.includes(i.id));
  S.inv.push(...back);
  takeInv(add.map((i) => i.id));
  S.gabI = [...keep, ...add];
  save();
  renderGab();
  renderTop();
  $('m-gab').classList.remove('on');
  sfx('win');
  if (back.length) toast(`${back.length} skin(y) wróciły do ekwipunku`, 1800);
  try {
    G.net && G.net.push(true);
  } catch (e) {
    report('showroom', e);
  }
});
$('gabCancel').addEventListener('click', () => $('m-gab').classList.remove('on'));
$('gabEdit').addEventListener('click', openGabPick);
$('gabBox').addEventListener('click', (e) => {
  if (e.target.closest('[data-gabe]')) openGabPick();
});
