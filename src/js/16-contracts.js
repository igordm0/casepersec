/* ===== wymiana: zakładki i kontrakty ===== */
let wtab = 'dro',
  conTier = 0,
  conSel = [];
const WTABS = ['dro', 'mk', 'con', 'upg'];
function wkTab(k) {
  if (upBusy || trBusy) return;
  wtab = k;
  document.querySelectorAll('#wkTabs [data-w]').forEach((x) => x.classList.toggle('on', x.dataset.w === k));
  WTABS.forEach((x) => ($('w-' + x).hidden = x !== k));
  renderWork();
}
$('wkTabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-w]');
  if (b) wkTab(b.dataset.w);
});
function renderWork() {
  if (!D) return;
  ({ dro: trRender, mk: mkRender, con: renderCon, upg: renderUpg })[wtab]();
}
const NEXT = { 5: 6, 6: 0, 0: 1, 1: 2, 2: 3, 3: 4 },
  CTIERS = [5, 6, 0, 1, 2, 3];
const conNeed = () => (conTier === 3 ? 5 : 10);
/* „Do kontraktu” z okna skina: dokłada do rozpoczętego kontraktu albo zaczyna nowy w tej rzadkości */
function conPut(it) {
  const old = conSel.map((id) => S.inv.find((i) => i.id === id)).filter(Boolean);
  if (it.r !== conTier || (old.length && old[0].st !== it.st) || old.length >= conNeed()) {
    conTier = it.r;
    conSel = [];
  }
  if (!conSel.includes(it.id)) conSel.push(it.id);
  smp('casing');
  hudDraw();
  const n = conSel.length,
    m = conNeed();
  toast(n >= m ? 'Kontrakt gotowy do podpisu: Wymiana → Kontrakty' : `Kontrakt ${RN[conTier]}: ${n} z ${m}`, 1800);
}
function renderCon() {
  const ids = new Set(S.inv.map((i) => i.id));
  conSel = conSel.filter((id) => ids.has(id));
  $('conTiers').innerHTML = CTIERS.map(
    (t) =>
      `<button class="ghost${t === conTier ? ' on' : ''}" data-t="${t}" style="border-left:3px solid ${RC[t]}">${RN[t]} → ${t === 3 ? '★' : RN[NEXT[t]]}</button>`,
  ).join('');
  const sel = conSel.map((id) => S.inv.find((i) => i.id === id)),
    n = conNeed(),
    st = sel[0]?.st;
  $('conTitle').textContent = `${sel.length}/${n} · ${RN[conTier]} → ${conTier === 3 ? '★ nóż / rękawice' : RN[NEXT[conTier]]}`;
  $('conVal').textContent = 'Wkład: ' + fm(sel.reduce((a, i) => a + priceOf(i), 0));
  $('conSlots').style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`;
  $('conSlots').innerHTML = Array.from({ length: n }, (_, k) =>
    sel[k] ? `<div class="f" style="--rc:${RC[sel[k].r]}"><img src="${esc(imgOf(sel[k].n))}" alt=""></div>` : '<div></div>',
  ).join('');
  $('conGo').disabled = sel.length !== n;
  {
    const k = conMaxN();
    $('conMax').textContent = `Maks (${k})`;
    $('conMax').disabled = !k;
  }
  const pool = S.inv.filter((i) => i.r === conTier && !isSt(i.n) && !i.sv).sort((a, b) => priceOf(a) - priceOf(b));
  $('conInv').innerHTML = pool.length
    ? pool
        .map((it) => {
          const s = conSel.includes(it.id),
            ok = s || (sel.length < n && (st === undefined || it.st === st));
          return tile(it, `data-cid="${it.id}"`, true, s ? 'sel' : ok ? '' : 'dim');
        })
        .join('')
    : `<div class="empty">Nie masz skinów ${RN[conTier]}${conTier >= 5 ? ' (wypadają z Kolekcji – zakładka 🗂️ w Skrzynkach; pamiątek Souvenir nie da się wrzucić do kontraktu, jak w CS2)' : ''}. Otwórz kilka skrzynek!</div>`;
  const outs = conOutcomes(sel);
  $('conOuts').innerHTML = outs.length
    ? outs
        .map(
          (o) =>
            `<div style="--rc:${RC[o.r]}"><img src="${esc(imgOf(o.n))}" alt=""><span>${o.st ? 'ST ' : ''}${esc(o.n)}${o.w !== 'V' ? ' (' + o.w + ')' : ''}</span><b>${fm(o.v)}</b><span class="mute">${(o.p * 100).toFixed(1)}%</span></div>`,
        )
        .join('') +
      `<div style="--rc:var(--gold);display:block"><b>Średnio: ${fm(outs.reduce((a, o) => a + o.p * o.v, 0))}</b></div>`
    : '<div class="mute" style="border:0;display:block">Dodaj skiny do kontraktu.</div>';
}
function conOutcomes(sel) {
  if (!sel.length) return [];
  const t = sel[0].r,
    res = new Map();
  const avg =
    sel.reduce((a, i) => {
      const sk = D.skins[i.n];
      return a + (sk.max > sk.min && i.f != null ? (i.f - sk.min) / (sk.max - sk.min) : 0);
    }, 0) / sel.length;
  const st = sel.every((i) => i.st);
  for (const it of sel) {
    const cs = (COLL[it.n] || []).filter(
      (ci) =>
        D.cases[ci].kind !== 'custom' &&
        (t === 3 ? D.cases[ci].rare : D.cases[ci].items.filter((x) => D.skins[x].r === NEXT[t])).length,
    );
    for (const ci of cs) {
      const c = D.cases[ci],
        outs = t === 3 ? c.rare : c.items.filter((x) => D.skins[x].r === NEXT[t]);
      for (const o of outs) {
        const p = 1 / sel.length / cs.length / outs.length;
        res.set(o, (res.get(o) || 0) + p);
      }
    }
  }
  const tot = [...res.values()].reduce((a, b) => a + b, 0) || 1;
  return [...res.entries()]
    .map(([n, p]) => {
      const sk = D.skins[n];
      const f = vanilla(n) ? null : sk.min + avg * (sk.max - sk.min);
      const it = { n, w: f == null ? 'V' : wearOf(f), f, st: st && !!sk.st, r: sk.r };
      return { ...it, p: p / tot, v: priceOf(it) };
    })
    .sort((a, b) => b.v - a.v);
}
$('conTiers').addEventListener('click', (e) => {
  const b = e.target.closest('[data-t]');
  if (!b) return;
  conTier = +b.dataset.t;
  conSel = [];
  renderCon();
});
$('conInv').addEventListener('click', (e) => {
  const el = e.target.closest('[data-cid]');
  if (!el || el.classList.contains('dim')) return;
  const id = +el.dataset.cid,
    i = conSel.indexOf(id);
  if (i >= 0) conSel.splice(i, 1);
  else if (conSel.length < conNeed()) conSel.push(id);
  renderCon();
});
$('conClear').addEventListener('click', () => {
  conSel = [];
  renderCon();
});
$('conAuto').addEventListener('click', () => {
  const n = conNeed(),
    cand = S.inv.filter((i) => i.r === conTier && !isSt(i.n) && !i.sv);
  let st = conSel.length
    ? S.inv.find((i) => i.id === conSel[0]).st
    : cand.filter((i) => !i.st).length >= n
      ? false
      : cand.filter((i) => i.st).length >= n
        ? true
        : false;
  cand
    .filter((i) => i.st === st && !conSel.includes(i.id))
    .sort((a, b) => priceOf(a) - priceOf(b))
    .forEach((i) => {
      if (conSel.length < n) conSel.push(i.id);
    });
  if (conSel.length < n) toast(`Masz za mało pasujących skinów (${conSel.length}/${n})`);
  renderCon();
});
function conRun(sel) {
  const outs = conOutcomes(sel);
  let x = Math.random(),
    pick = outs[outs.length - 1];
  for (const o of outs) {
    x -= o.p;
    if (x <= 0) {
      pick = o;
      break;
    }
  }
  takeInv(sel.map((i) => i.id));
  const it = addInv({ n: pick.n, w: pick.w, f: pick.f, st: pick.st, r: pick.r, src: { k: 'con', p: pick.p * 100 } });
  hist('📜', 'Kontrakt → ' + fullName(it), it.v0 - sel.reduce((a, i) => a + priceOf(i), 0));
  S.st.contracts++;
  addXp(30);
  mis('con');
  ach('con');
  if (it.r === 4) {
    ach('conK');
    S.st.conK++;
  }
  dropAch(it);
  {
    const x =
      it.v0 /
      Math.max(
        0.01,
        sel.reduce((a, i) => a + priceOf(i), 0),
      );
    if (x >= 5 && it.v0 >= 10) announce(`📜 Kontrakt ×${Math.round(x)} → ` + fullName(it), it.r, it.v0);
  }
  return it;
}
function conMaxN() {
  const n = conNeed(),
    c = S.inv.filter((i) => i.r === conTier && !isSt(i.n) && !i.sv);
  return Math.floor(c.filter((i) => !i.st).length / n) + Math.floor(c.filter((i) => i.st).length / n);
}
$('conMax').addEventListener('click', () => {
  const n = conNeed(),
    k = conMaxN();
  if (!k) {
    toast(`Potrzebujesz min. ${n} skinów ${RN[conTier]} (bez Souvenir)`);
    return;
  }
  const b = $('conMax');
  if (!b.dataset.arm) {
    b.dataset.arm = 1;
    b.textContent = `Na pewno? ${k} kontrakt. z najtańszych – dotknij jeszcze raz`;
    setTimeout(() => {
      b.dataset.arm = '';
      renderCon();
    }, 3500);
    return;
  }
  b.dataset.arm = '';
  conSel = [];
  const res = [];
  let inV = 0;
  for (const st of [false, true]) {
    let pool = S.inv.filter((i) => i.r === conTier && !isSt(i.n) && !i.sv && i.st === st).sort((a, b) => priceOf(a) - priceOf(b));
    while (pool.length >= n) {
      const sel = pool.splice(0, n);
      inV += sel.reduce((a, i) => a + priceOf(i), 0);
      res.push(conRun(sel));
    }
  }
  save();
  renderTop();
  renderCon();
  const outV = res.reduce((a, i) => a + priceOf(i), 0);
  toast(`📜 ${res.length} kontraktów: wkład ${fm(inV)} → ${fm(outV)}`, 3500);
  showMulti(res);
  {
    const top = res.reduce((a, i) => (i.v0 > a.v0 ? i : a), res[0]),
      tx = top.v0 / Math.max(0.01, inV / res.length);
    if (isEpic(top, tx)) showcase(top, tx);
  }
});
let conBusy = false;
$('conGo').addEventListener('click', () => {
  if (conBusy) return;
  const sel = conSel.map((id) => S.inv.find((i) => i.id === id));
  if (sel.length !== conNeed() || sel.some((x) => !x)) return;
  conBusy = true;
  $('conGo').disabled = true;
  const sl = $('conSlots');
  sl.classList.add('signing');
  sfx('open');
  setTimeout(() => {
    sl.classList.remove('signing');
    conBusy = false;
    $('conGo').disabled = false;
    const outs = conOutcomes(sel);
    let x = Math.random(),
      pick = outs[outs.length - 1];
    for (const o of outs) {
      x -= o.p;
      if (x <= 0) {
        pick = o;
        break;
      }
    }
    takeInv(conSel);
    conSel = [];
    const it = addInv({ n: pick.n, w: pick.w, f: pick.f, st: pick.st, r: pick.r, src: { k: 'con', p: pick.p * 100 } });
    hist('📜', 'Kontrakt → ' + fullName(it), it.v0 - sel.reduce((a, i) => a + priceOf(i), 0));
    {
      const tx =
        it.v0 /
        Math.max(
          0.01,
          sel.reduce((a, i) => a + priceOf(i), 0),
        );
      if (isEpic(it, tx)) showcase(it, tx);
      else dropSfx(it.r);
    }
    S.st.contracts++;
    addXp(30);
    mis('con');
    ach('con');
    if (it.r === 4) {
      ach('conK');
      S.st.conK++;
    }
    dropAch(it);
    {
      const x =
        it.v0 /
        Math.max(
          0.01,
          sel.reduce((a, i) => a + priceOf(i), 0),
        );
      if (x >= 5 && it.v0 >= 10) announce(`📜 Kontrakt ×${Math.round(x)} → ` + fullName(it), it.r, it.v0);
    }
    save();
    renderTop();
    renderCon();
    showItem(it, 'win');
  }, 1100);
});
