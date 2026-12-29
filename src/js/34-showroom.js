/* ===== gablota: wystawione skiny zarabiają (liczby i testy: logic/gablota.js) ===== */
const gl_ = () => (S.gl ||= { l: 0, s: 0, cash: 0 });
const gabItems = () => S.gabI || [],
  gabMax = () => Gab.SLOT_PRICES.filter((p) => !p).length + gl_().s + pk('p4');
const gabSlotPrice = () => Gab.SLOT_PRICES[Gab.SLOT_PRICES.filter((p) => !p).length + gl_().s];
if (S && S.gab && S.gab.length && !S.gabI) {
  S.gabI = S.gab.map((id) => S.inv.find((i) => i.id === id)).filter(Boolean);
  takeInv(S.gabI.map((i) => i.id));
  delete S.gab;
  save();
}
/* w których skrzynkach jest skin (z nożami włącznie) */
let csOf = null;
const casesOf = (n) => {
  if (!csOf) {
    csOf = {};
    D.cases.forEach((c) => {
      if (c.kind !== 'custom') [...c.items, ...(c.rare || [])].forEach((x) => (csOf[x] ||= []).push(c.name));
    });
  }
  return csOf[n] || [];
};
/* dane skina dla logiki: rate = sam skin z mistrzostwem jego skrzynki, bez premii gabloty */
const gabRow = (it) => {
  const cs = casesOf(it.n);
  let m = 0,
    s = 0;
  cs.forEach((c) => {
    m = Math.max(m, lmL(c));
    s = Math.max(s, lmS(c));
  });
  return { it, id: it.id, n: it.n, r: it.r, st: !!it.st, f: it.f, cs, m, s, rate: Gab.skinRate(priceOf(it), m, s) };
};
const gabMul = () => Gab.lightMul(gl_().l) * mult() * presM() * (1 + 0.3 * pk('p4'));
let gabC = null,
  gabCT = 0;
function gabInfo() {
  if (gabC && Date.now() - gabCT < 800) return gabC;
  gabCT = Date.now();
  if (!D) return { rows: [], sets: [], bonus: 0, sum: 0 };
  const rows = gabItems().map(gabRow),
    sets = Gab.sets(rows),
    bonus = Gab.setBonus(sets),
    k = gabMul() * (1 + bonus);
  rows.forEach((r) => (r.pay = r.rate * k));
  return (gabC = { rows, sets, bonus, k, sum: rows.reduce((a, r) => a + r.pay, 0) });
}
const gabDirty = () => {
  gabC = null;
};
const gabSec = () => gabInfo().sum;
/* ile zyska gablota, gdy trafi do niej ten skin (najlepsze miejsce) */
function gabGain(it) {
  if (!D || isSt(it.n)) return null;
  const cur = gabInfo().rows.map((r) => r),
    row = gabRow(it),
    k = gabMul(),
    tot = (l) => l.reduce((a, r) => a + r.rate, 0) * (1 + Gab.setBonus(Gab.sets(l))) * k,
    now = tot(cur);
  if (cur.length < gabMax()) return { d: tot([...cur, row]) - now, out: null };
  let best = null;
  cur.forEach((r, i) => {
    const l = cur.slice();
    l[i] = row;
    const d = tot(l) - now;
    if (!best || d > best.d) best = { d, out: r.it };
  });
  return best;
}
function gabSet(ids) {
  const want = new Set(ids),
    old = gabItems(),
    back = old.filter((i) => !want.has(i.id)),
    add = S.inv.filter((i) => want.has(i.id));
  S.inv.push(...back);
  takeInv(add.map((i) => i.id));
  S.gabI = [...old.filter((i) => want.has(i.id)), ...add].slice(0, gabMax());
  gabDirty();
  save();
  renderTop();
  vitKey = '';
  vitDraw();
  try {
    G.net && G.net.push(true);
  } catch (e) {
    report('gablota', e);
  }
  return { back: back.length, add: add.length };
}
const gabCands = () => [...gabItems(), ...S.inv].filter((i) => !isSt(i.n));
const gabBest = () => Gab.bestLayout(gabCands().map(gabRow), gabMax()).map((r) => r.id);

/* --- gablota na ekranie Graj --- */
let vitKey = '';
const setTxt = (s) =>
  s.key != null && s.id === 'case' ? lnNm({ name: s.key }) : s.key != null && s.id === 'gun' ? s.key : s.name;
function vitDraw() {
  if (!D || pane !== 'click') return;
  const g = gabInfo(),
    L = g.rows,
    n = gabMax(),
    nx = gabSlotPrice(),
    key = L.map((r) => r.id).join() + '|' + n + '|' + (nx || 0),
    cols = Math.ceil((n + (nx ? 1 : 0)) / 2);
  if (key !== vitKey) {
    vitKey = key;
    const cell = (k) => {
      const r = L[k];
      return r
        ? `<button class="vs" data-vs="${k}" style="--rc:${RC[r.r] || '#888'};--d:${(k * 0.7).toFixed(1)}s"><i class="vl"></i><img src="${esc(imgOf(r.n))}" alt=""><span class="vp"><b>${esc(Gab.weaponOf(r.n))}</b><em></em></span></button>`
        : `<button class="vs add" data-vs="${k}"><i class="vplus"></i><span class="vp"><b>Wstaw skina</b></span></button>`;
    };
    const cells = Array.from({ length: n }, (_, k) => cell(k));
    if (nx)
      cells.push(
        `<button class="vs lock" data-vbuy><i class="vplus"></i><span class="vp"><b>Nowe miejsce</b><em>${fms(nx)}</em></span></button>`,
      );
    $('vit').style.setProperty('--vn', cols);
    $('vit').innerHTML =
      `<div class="vrow">${cells.slice(0, cols).join('')}</div><div class="vrow">${cells.slice(cols).join('')}</div>`;
  }
  const sp = gabSpd();
  $('vit')
    .querySelectorAll('.vs:not(.add):not(.lock)')
    .forEach((e, i) => {
      const t = '+' + fm(L[i].pay * 60 * sp) + '/min',
        m = e.querySelector('em');
      if (m.textContent !== t) m.textContent = t;
    });
  const lk = $('vit').querySelector('[data-vbuy]');
  if (lk) lk.classList.toggle('can', S.money >= nx);
  $('vitSum').innerHTML = L.length ? `<b>${fm(g.sum * 60 * sp)}</b> na minutę` : 'Wstaw skiny, a zaczną zarabiać';
  const on = g.sets.filter((s) => s.bonus),
    off = g.sets
      .filter((s) => !s.max && s.have > 1)
      .sort((a, b) => b.have / b.need - a.have / a.need)
      .slice(0, Math.max(1, 3 - on.length));
  const h =
    on.map((s) => `<span class="on">${esc(setTxt(s))} <b>+${Math.round(s.bonus * 100)}%</b></span>`).join('') +
    off.map((s) => `<span>${esc(setTxt(s))} ${s.have}/${s.need}</span>`).join('');
  if ($('vitSets').dataset.h !== h) {
    $('vitSets').dataset.h = h;
    $('vitSets').innerHTML = h || '<span>Łącz skiny w zestawy, żeby zarabiały więcej</span>';
  }
}
$('vit').addEventListener('click', (e) => {
  if (e.target.closest('[data-vbuy]')) {
    const c = gabSlotPrice();
    if (!pay(c)) return toast(`Nowe miejsce w gablocie kosztuje ${fms(c)}`, 1800);
    gl_().s++;
    gabDirty();
    vitKey = '';
    sfx('gold');
    burst($('vit'), '#FFC95C', 40);
    toast('Gablota ma nowe miejsce!', 2000);
    save();
    renderTop();
    vitDraw();
    return;
  }
  if (e.target.closest('[data-vs]')) openGabPick();
});
function gabAuto() {
  if (!D) return;
  const before = gabInfo().sum,
    ids = gabBest();
  if (!ids.length) return toast('Najpierw zdobądź jakiegoś skina', 2000);
  gabSet(ids);
  const d = gabInfo().sum - before;
  if (d > 1e-6) {
    sfx('gold');
    burst($('vit'), '#FFC95C', 40);
    toast(`Gablota ułożona: +${fm(d * 60)} na minutę`, 2600);
  } else toast('Gablota jest już ułożona najlepiej, jak się da', 2200);
}
$('gabAuto').addEventListener('click', gabAuto);
$('vitSets').addEventListener('click', () => {
  const g = gabInfo(),
    tip = {
      load: 'pistolet, SMG, karabin, snajperka, nóż i rękawice naraz',
      case: '3 lub 5 skinów z tej samej skrzynki',
      gun: '3 lub 5 skinów na tę samą broń',
      st: '4 skiny StatTrak™',
      mix: 'skiny w pięciu różnych kolorach',
      tone: '5 skinów w jednym kolorze',
      new: '2 skiny z floatem poniżej 0,01',
    };
  $('stG').innerHTML = g.sets
    .map(
      (s) =>
        `<div class="${s.bonus ? 'on' : ''}"><b>${esc(s.name)}</b><small>${tip[s.id]}</small><span class="xpbar"><i style="width:${Math.min(100, (s.have / s.need) * 100)}%"></i></span><em>${s.bonus ? `+${Math.round(s.bonus * 100)}%` : `${s.have} z ${s.need}`}</em></div>`,
    )
    .join('');
  $('m-sets').classList.add('on');
});
$('stOk').addEventListener('click', () => $('m-sets').classList.remove('on'));

/* --- wybór skinów --- */
let gabPick = [];
function openGabPick() {
  gabPick = gabItems().map((i) => i.id);
  renderGabPick();
  $('m-gab').classList.add('on');
}
function renderGabPick() {
  const rows = gabCands()
      .map(gabRow)
      .sort((a, b) => b.rate - a.rate),
    k = gabMul();
  $('gabInv').innerHTML =
    rows
      .slice(0, 150)
      .map(
        (r) =>
          `<div class="gpk" data-gp="${r.id}">${tile(r.it, '', false, gabPick.includes(r.id) ? 'sel' : '')}<em>+${fm(r.rate * k * 60)}/min</em></div>`,
      )
      .join('') || '<div class="empty">Nie masz jeszcze skinów. Otwórz skrzynkę.</div>';
  const sel = rows.filter((r) => gabPick.includes(r.id)),
    s = Gab.sets(sel),
    b = Gab.setBonus(s);
  $('gabPN').innerHTML =
    `${gabPick.length} z ${gabMax()} <span>${fm(sel.reduce((a, r) => a + r.rate, 0) * (1 + b) * k * 60)} na minutę</span>`;
  $('gabSt').innerHTML =
    s
      .filter((x) => x.bonus || x.have > 1)
      .sort((a, c) => c.bonus - a.bonus || c.have / c.need - a.have / a.need)
      .slice(0, 4)
      .map(
        (x) =>
          `<span class="${x.bonus ? 'on' : ''}">${esc(setTxt(x))} ${x.bonus ? `<b>+${Math.round(x.bonus * 100)}%</b>` : `${x.have}/${x.need}`}</span>`,
      )
      .join('') || '<span>Wybierz skiny, a pokażę premie za zestawy</span>';
}
$('gabInv').addEventListener('click', (e) => {
  const el = e.target.closest('[data-gp]');
  if (!el) return;
  const id = +el.dataset.gp,
    k = gabPick.indexOf(id);
  if (k >= 0) gabPick.splice(k, 1);
  else if (gabPick.length < gabMax()) gabPick.push(id);
  else return toast(`Gablota mieści ${gabMax()} skinów. Najpierw jakiegoś odznacz`);
  const y = $('gabInv').scrollTop;
  renderGabPick();
  $('gabInv').scrollTop = y;
});
$('gabAll').addEventListener('click', () => {
  gabPick = gabBest();
  renderGabPick();
  $('gabInv').scrollTop = 0;
});
$('gabSave').addEventListener('click', () => {
  const r = gabSet(gabPick);
  $('m-gab').classList.remove('on');
  sfx('win');
  if (r.back) toast(`Do ekwipunku ${r.back === 1 ? 'wrócił 1 skin' : `wróciły skiny: ${r.back}`}`, 1800);
});
$('gabCancel').addEventListener('click', () => $('m-gab').classList.remove('on'));

/* --- gablota w profilu gracza --- */
function gabHTML(list) {
  return `<div class="vit mini"><div class="vrow" style="--vn:${Math.max(4, list.length)}">${list
    .map(
      (it, k) =>
        `<div class="vs" style="--rc:${RC[it.r] || '#888'};--d:${k * 0.4}s"><i class="vl"></i><img src="${esc(imgOf(it.n))}" alt=""><span class="vp"><b>${it.st ? '<span class="st">ST</span> ' : ''}${esc(it.n)}</b>${varChip(it)}<em>${fm(it.v != null ? it.v : priceOf(it))}</em></span></div>`,
    )
    .join('')}</div></div>`;
}
