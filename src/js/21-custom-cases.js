/* ===== własne skrzynki graczy ===== */
const CUSTIDX = {};
let CUSTRAW = [];
const CB_FEE = 25,
  CB_MAX = 5;
const custEV = (ci) => ci.reduce((a, x) => a + (x.p / 100) * priceOf({ n: x.n, w: x.w, st: x.st, r: D.skins[x.n].r }), 0);
const custPrice = (ci) => r2(Math.max(2, custEV(ci) * 1.6));
function normCI(items) {
  const ok = (Array.isArray(items) ? items : [])
    .filter((x) => x && D.skins[x.n] && typeof x.p === 'number' && x.p > 0)
    .slice(0, 20)
    .map((x) => ({ n: x.n, w: isNW(x.n) ? 'V' : WORD.includes(x.w) ? x.w : 'FT', st: !!x.st && !!D.skins[x.n].st, p: +x.p }));
  const sm = ok.reduce((a, x) => a + x.p, 0);
  ok.forEach((x) => (x.p = (x.p / sm) * 100));
  return ok;
}
function applyCustom() {
  if (!D) return;
  const live = new Set();
  CUSTRAW.forEach((d) => {
    const ci = normCI(d.items);
    if (ci.length < 2) return;
    live.add(d.id);
    const top = ci.slice().sort((a, b) => RK(D.skins[b.n].r) - RK(D.skins[a.n].r))[0];
    const c = {
      id: d.id,
      name: String(d.name || 'Skrzynka').slice(0, 30),
      nick: String(d.nick || '?').slice(0, 16),
      uid: d.uid,
      opens: d.opens | 0,
      kind: 'custom',
      key: 0,
      lv: 1,
      ci,
      items: [...new Set(ci.map((x) => x.n))],
      rare: [],
      img: imgOf(top.n),
      gone: false,
    };
    c.ev = custEV(ci);
    c.price = custPrice(ci);
    if (CUSTIDX[d.id] != null) Object.assign(D.cases[CUSTIDX[d.id]], c);
    else {
      CUSTIDX[d.id] = D.cases.length;
      D.cases.push(c);
    }
  });
  for (const id in CUSTIDX) if (!live.has(id)) D.cases[CUSTIDX[id]].gone = true;
  if (pane === 'cases' && ckind === 'custom' && cur == null) renderCases();
}
function renderCustList() {
  const list = D.cases
    .map((c, i) => ({ c, i }))
    .filter((x) => x.c.kind === 'custom' && !x.c.gone)
    .sort((a, b) => (b.c.uid === G.uid) - (a.c.uid === G.uid) || b.c.opens - a.c.opens);
  $('cases').innerHTML =
    `<button class="case cnew" id="cbOpen"><div style="font-size:42px">＋</div><b>Stwórz własną skrzynkę</b><span style="font-size:13px">${fm(CB_FEE)}</span><small class="mute" style="font-size:11px">wybierasz skiny i szanse</small></button>` +
    list
      .map(
        ({ c, i }) =>
          `<button class="case${c.uid === G.uid ? ' mine' : ''}" data-ci="${i}"><img src="${esc(IMG(c.img))}" alt="" loading="lazy"><b>${esc(c.name)}</b><span>${fm(c.price)}</span><small class="mute" style="font-size:11px">od ${esc(c.nick)}${c.uid === G.uid ? ' (ty)' : ''} · ${nf(c.opens)} otw.</small></button>`,
      )
      .join('') +
    (list.length ? '' : '<div class="empty">Nikt jeszcze nie stworzył skrzynki – bądź pierwszy!</div>');
}
let cbSel = [];
const cbIt = (x) => ({ n: x.n, w: x.w, st: x.st, r: D.skins[x.n].r });
function cbRender() {
  const q = $('cbQ').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const res = q.length
    ? CANDS.filter((c) => {
        const nm = (c.st ? 'stattrak ' : '') + c.n.toLowerCase() + ' ' + c.w.toLowerCase();
        return q.every((w) => nm.includes(w));
      })
        .sort((a, b) => b.v - a.v)
        .slice(0, 40)
    : [];
  $('cbRes').innerHTML = q.length
    ? res.length
      ? res
          .map(
            (c, k) =>
              `<button data-ri="${k}" style="--rc:${RC[c.r]}"><img src="${esc(imgOf(c.n))}" alt=""><span>${c.st ? '<i class="st">ST</i> ' : ''}${esc(c.n)}${c.w !== 'V' ? ' · ' + c.w : ''}</span><b>${fm(c.v)}</b></button>`,
          )
          .join('')
      : '<p class="mute">Nic nie znaleziono</p>'
    : '<p class="mute">Wpisz nazwę broni lub skina, np. „AWP Asiimov”, „karambit”, „stattrak ak”.</p>';
  $('cbRes').res = res;
  const sum = cbSel.reduce((a, x) => a + (+x.p || 0), 0),
    ok = cbSel.length >= 2 && sum > 0,
    norm = ok ? cbSel.map((x) => ({ ...x, p: ((+x.p || 0) / sum) * 100 })) : [];
  const ev = ok ? custEV(norm.filter((x) => x.p > 0)) : 0;
  $('cbN').textContent = cbSel.length;
  $('cbSel').innerHTML = cbSel.length
    ? cbSel
        .map(
          (x, k) =>
            `<div class="cbrow" style="--rc:${RC[D.skins[x.n].r]}"><img src="${esc(imgOf(x.n))}" alt=""><span>${x.st ? '<i class="st">ST</i> ' : ''}${esc(x.n)}${x.w !== 'V' ? ' · ' + x.w : ''}<small>${fm(priceOf(cbIt(x)))}</small></span><input type="number" inputmode="decimal" min="0.01" max="100" step="0.01" value="${x.p}" data-pi="${k}"><em>%</em><button data-del="${k}">✕</button></div>`,
        )
        .join('')
    : '<p class="mute">Dodaj od 2 do 20 skinów z wyszukiwarki po lewej.</p>';
  $('cbSum').innerHTML = ok
    ? `Suma szans: <b style="color:${Math.abs(sum - 100) < 0.05 ? 'var(--win)' : 'var(--orange)'}">${sum.toFixed(2)}%</b>${Math.abs(sum - 100) < 0.05 ? '' : ' (przeskaluję do 100%)'}<br>Średnia wartość dropu: <b>${fm(ev)}</b> → cena skrzynki: <b style="font-size:18px">${fm(Math.max(2, ev * 1.6))}</b><br><span class="mute" style="font-size:12px">Cena = Σ (szansa × cena skina) + 60% marży (min. $2). Liczy się sama z aktualnych cen rynkowych.</span>`
    : '<span class="mute">Cena pojawi się po dodaniu min. 2 skinów z szansami.</span>';
}
function cbOpen() {
  if (!D) return;
  if (!G.login) {
    toast('Musisz być zalogowany');
    return;
  }
  const mine = CUSTRAW.filter((d) => d.uid === G.uid).length;
  if (mine >= CB_MAX) {
    toast(`Masz już ${CB_MAX} skrzynek – usuń którąś, żeby stworzyć nową`, 3000);
    return;
  }
  cbSel = [];
  $('cbName').value = '';
  $('cbQ').value = '';
  cbRender();
  $('m-cust').classList.add('on');
}
$('cases').addEventListener('click', (e) => {
  if (e.target.closest('#cbOpen')) cbOpen();
});
$('cbQ').addEventListener('input', cbRender);
$('cbRes').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ri]');
  if (!b) return;
  const c = $('cbRes').res[+b.dataset.ri];
  if (cbSel.length >= 20) {
    toast('Maksymalnie 20 skinów');
    return;
  }
  if (cbSel.some((x) => x.n === c.n && x.w === c.w && x.st === c.st)) {
    toast('Ten skin już jest w skrzynce');
    return;
  }
  cbSel.push({ n: c.n, w: c.w, st: c.st, p: 0 });
  cbAuto();
});
$('cbSel').addEventListener('input', (e) => {
  const i = e.target.dataset.pi;
  if (i == null) return;
  cbSel[+i].p = Math.max(0, +e.target.value || 0);
  const pos = e.target.selectionStart;
  cbRender();
  const el = $('cbSel').querySelector(`[data-pi="${i}"]`);
  if (el) {
    el.focus();
    try {
      el.setSelectionRange(pos, pos);
    } catch (x) {}
  }
});
$('cbSel').addEventListener('click', (e) => {
  const b = e.target.closest('[data-del]');
  if (!b) return;
  cbSel.splice(+b.dataset.del, 1);
  cbRender();
});
function cbAuto() {
  const w = cbSel.map((x) => 1 / Math.max(0.03, priceOf(cbIt(x)))),
    sm = w.reduce((a, c) => a + c, 0);
  cbSel.forEach((x, k) => (x.p = Math.max(0.01, Math.round((w[k] / sm) * 10000) / 100)));
  cbRender();
}
$('cbAuto').addEventListener('click', cbAuto);
$('cbX').addEventListener('click', () => $('m-cust').classList.remove('on'));
$('cbGo').addEventListener('click', () => {
  const name = $('cbName').value.trim().slice(0, 30);
  if (!name) {
    toast('Nazwij skrzynkę');
    return;
  }
  if (cbSel.length < 2) {
    toast('Dodaj co najmniej 2 skiny');
    return;
  }
  if (cbSel.some((x) => !(+x.p >= 0.01))) {
    toast('Każdy skin musi mieć szansę min. 0,01%');
    return;
  }
  if (!G.net || !G.net.createCase) {
    toast('Brak połączenia z serwerem');
    return;
  }
  const sm = cbSel.reduce((a, x) => a + +x.p, 0),
    items = cbSel.map((x) => ({ n: x.n, w: x.w, st: !!x.st, p: Math.round((x.p / sm) * 1e6) / 1e4 }));
  if (!pay(CB_FEE)) {
    toast(`Stworzenie skrzynki kosztuje ${fm(CB_FEE)}`);
    return;
  }
  $('cbGo').disabled = true;
  save();
  renderTop();
  G.net
    .createCase(name, items)
    .then(() => {
      $('m-cust').classList.remove('on');
      toast('⭐ Skrzynka stworzona! Znajomi już mogą ją otwierać', 3200);
      mis('cust');
    })
    .catch((e) => {
      addMoney(CB_FEE);
      renderTop();
      save();
      toast('Nie udało się zapisać skrzynki: ' + ((e && e.code) || e), 3500);
    })
    .finally(() => {
      $('cbGo').disabled = false;
    });
});
$('cvDel').addEventListener('click', (e) => {
  const cs = D.cases[cur];
  if (!cs || cs.kind !== 'custom' || cs.uid !== G.uid) return;
  if (!e.target.dataset.arm) {
    e.target.dataset.arm = 1;
    e.target.textContent = 'Na pewno usunąć?';
    setTimeout(() => {
      e.target.dataset.arm = '';
      e.target.textContent = '🗑️ Usuń';
    }, 3000);
    return;
  }
  G.net &&
    G.net
      .delCase(cs.id)
      .then(() => {
        toast('Skrzynka usunięta');
        cs.gone = true;
        $('back').click();
      })
      .catch(() => toast('Nie udało się usunąć'));
});
