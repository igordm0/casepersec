/* ===== coinflip 1v1 o skiny ===== */
let FLIPS = [],
  cfSel = [];
const CF_ANIM = 4200;
const cfItem = (i) => ({
  n: i.n,
  w: i.w || '',
  f: i.f == null ? null : +(+i.f).toFixed(6),
  st: !!i.st,
  sv: !!i.sv,
  r: i.r | 0,
  ...(i.stk ? { stk: i.stk.slice(0, 4) } : {}),
  ...(i.ph ? { ph: i.ph } : {}),
  ...(i.bp != null ? { bp: i.bp } : {}),
});
const cfVal = (items) => r2(items.reduce((a, i) => a + priceOf(i), 0));
const cfSelV = () => cfVal(cfSel.map((id) => S.inv.find((x) => x.id === id)).filter(Boolean));
const cfWin = (f) => {
  if (f.res) return f.res;
  const pc = f.v / (f.v + f.j.v),
    x = mb32(hs(f.seed + ':cf'))();
  return x < pc ? 'c' : 'j';
};
G.setFlips = (l) => {
  FLIPS = l;
  cfPay();
  if (pane === 'casino' && ctab === 'cf') cfRender();
};
function cfPay() {
  S.fpaid = S.fpaid || {};
  let ch = false;
  for (const f of FLIPS) {
    if (S.fpaid[f.id]) continue;
    const me = f.uid === G.uid ? 'c' : f.j && f.j.uid === G.uid ? 'j' : null;
    if (!me) continue;
    if (f.status === 'cancel' && me === 'c') {
      f.items.forEach((i) => {
        if (D.skins[i.n]) addInv(reItem(i));
      });
      S.fpaid[f.id] = 1;
      ch = true;
      toast('🪙 Coinflip anulowany – skiny wróciły', 2000);
      continue;
    }
    if (f.status !== 'done' || NOW() < (f.jat || 0) + CF_ANIM) continue;
    const w = cfWin(f),
      mine = me === 'c' ? f.v : f.j.v;
    S.fpaid[f.id] = 1;
    ch = true;
    if (w === me) {
      withSrc({ k: 'cf', p: (mine / (f.v + f.j.v)) * 100 }, () =>
        [...f.items, ...f.j.items].forEach((i) => {
          if (D.skins[i.n]) addInv(reItem(i));
        }),
      );
      const tot = f.v + f.j.v;
      hist('🪙', 'Coinflip: wygrana', tot - mine);
      S.st.cfW = (S.st.cfW | 0) + 1;
      if (tot >= 50) announce(`🪙 Coinflip ${fm(tot)} wygrany`, tot >= 1000 ? 4 : 3, tot);
    } else {
      hist('🪙', 'Coinflip: przegrana', -mine);
      if (mine >= 250) announce(`💀 Coinflip przegrany: −${fm(mine)}`, 5, mine);
    }
  }
  const ks = Object.keys(S.fpaid);
  if (ks.length > 200) ks.slice(0, ks.length - 200).forEach((k) => delete S.fpaid[k]);
  if (ch) {
    save();
    renderTop();
    if (pane === 'inv') renderInv();
  }
}
every(1000, () => {
  if (FLIPS.some((f) => f.status === 'done' && !(S.fpaid || {})[f.id])) cfPay();
});
function cfRender() {
  if (!D) return;
  const V = cfSelV();
  const inv = S.inv
    .slice()
    .filter((i) => priceOf(i) >= 0.5)
    .sort((a, b) => priceOf(b) - priceOf(a));
  $('cfInv').innerHTML = inv.length
    ? inv.map((it) => tile(it, `data-cfu="${it.id}"`, true, cfSel.includes(it.id) ? 'sel' : '')).join('')
    : '<div class="empty">Brak skinów (min. $0,50).</div>';
  $('cfVal').innerHTML = `Wybrane: <b>${cfSel.length}/6</b> · <b style="color:var(--green)">${fm(V)}</b>`;
  $('cfNew').disabled = !cfSel.length || V < 1;
  $('cfBot').disabled = !cfSel.length || V < 1;
  const open = FLIPS.filter((f) => f.status === 'open'),
    done = FLIPS.filter((f) => f.status === 'done').slice(0, 8);
  const row = (f) => {
    const mine = f.uid === G.uid,
      ok = V >= f.v * 0.9 && V <= f.v * 1.1,
      live = f.status === 'done' && NOW() < (f.jat || 0) + CF_ANIM;
    return `<div class="cfr${mine ? ' me' : ''}${f.status === 'done' ? ' done' : ''}"><div class="cfside ct"><b>${esc(f.nick)}</b>${cfStack(f.items)}<em>${fm(f.v)}</em></div><div class="cfvs">${f.status === 'done' ? (live ? '<span class="spin">🪙</span>' : `<span class="${cfWin(f) === 'c' ? 'l' : 'r'}">🏆</span>`) : 'VS'}</div>
      <div class="cfside t">${f.j ? `<b>${esc(f.j.nick)}</b>${cfStack(f.j.items)}<em>${fm(f.j.v)}</em>` : `<span class="mute">czeka na rywala<br>${fm(f.v * 0.9)} – ${fm(f.v * 1.1)}</span>`}</div>
      <div class="cfact">${f.status === 'open' ? (mine ? `<button class="ghost" data-cfx="${f.id}">Anuluj</button>` : `<button class="btn" data-cfj="${f.id}" ${ok ? '' : 'disabled'} title="${ok ? '' : 'Wybierz skiny za ' + fm(f.v * 0.9) + ' – ' + fm(f.v * 1.1)}">Dołącz</button>`) : `<button class="ghost" data-cfw="${f.id}">${live ? '▶ Oglądaj' : 'Powtórka'}</button>`}</div></div>`;
  };
  $('cfList').innerHTML =
    (open.length ? open.map(row).join('') : '<p class="mute">Brak otwartych gier – stwórz pierwszą albo zagraj z botem.</p>') +
    (done.length ? '<h4 class="cfh">Ostatnie rozstrzygnięte</h4>' + done.map(row).join('') : '');
}
const cfStack = (items) =>
  `<span class="cfst">${items
    .slice(0, 4)
    .map((i) => `<img src="${esc(imgOf(i.n))}" alt="" loading="lazy" style="--rc:${RC[i.r] || '#888'}">`)
    .join('')}${items.length > 4 ? `<i>+${items.length - 4}</i>` : ''}</span>`;
$('cfInv').addEventListener('click', (e) => {
  const el = e.target.closest('[data-cfu]');
  if (!el) return;
  const id = +el.dataset.cfu,
    k = cfSel.indexOf(id);
  if (k >= 0) cfSel.splice(k, 1);
  else if (cfSel.length < 6) cfSel.push(id);
  else toast('Maksymalnie 6 skinów');
  cfRender();
});
$('cfNew').addEventListener('click', () => {
  if (!G.net || !G.uid) {
    toast('Coinflip z graczami wymaga internetu');
    return;
  }
  const sel = cfSel.map((id) => S.inv.find((x) => x.id === id)).filter(Boolean);
  if (!sel.length) return;
  const items = sel.map(cfItem),
    v = cfVal(items);
  takeInv(cfSel);
  cfSel = [];
  save();
  renderTop();
  $('cfNew').disabled = true;
  G.net
    .add('flips', { uid: G.uid, nick: String(S.nick || '?').slice(0, 16), items, v, status: 'open', at: NOW() })
    .then(() => {
      sfx('open');
      toast('🪙 Coinflip wystawiony – czekamy na rywala', 2200);
    })
    .catch((e) => {
      sel.forEach((i) => addInv(reItem(i)));
      save();
      renderTop();
      cfRender();
      toast(G.txMsg(e, 'Nie udało się wystawić'), 3000);
    });
});
$('cfList').addEventListener('click', (e) => {
  const j = e.target.closest('[data-cfj]'),
    x = e.target.closest('[data-cfx]'),
    w = e.target.closest('[data-cfw]');
  if (w) {
    const f = FLIPS.find((q) => q.id === w.dataset.cfw);
    if (f) cfShow(f);
    return;
  }
  if (x) {
    G.net
      .tx('flips', x.dataset.cfx, (cur) => {
        if (!cur || cur.status !== 'open' || cur.uid !== G.uid) return undefined;
        return { ...cur, status: 'cancel' };
      })
      .catch((err) => toast(G.txMsg(err, 'Ktoś już dołączył'), 2500));
    return;
  }
  if (j) {
    const f = FLIPS.find((q) => q.id === j.dataset.cfj);
    if (!f) return;
    const sel = cfSel.map((id) => S.inv.find((q) => q.id === id)).filter(Boolean),
      items = sel.map(cfItem),
      v = cfVal(items);
    if (v < f.v * 0.9 || v > f.v * 1.1) {
      toast(`Wybierz skiny za ${fm(f.v * 0.9)} – ${fm(f.v * 1.1)}`, 2500);
      return;
    }
    takeInv(cfSel);
    cfSel = [];
    save();
    renderTop();
    G.net
      .tx('flips', f.id, (cur) => {
        if (!cur || cur.status !== 'open' || cur.uid === G.uid) return undefined;
        const seed = Math.floor(Math.random() * 2e9),
          nx = {
            ...cur,
            j: { uid: G.uid, nick: String(S.nick || '?').slice(0, 16), items, v },
            status: 'done',
            seed,
            jat: NOW(),
          };
        nx.res = cfWin(nx);
        return nx;
      })
      .then((nx) => {
        cfShow({ ...nx, id: f.id });
      })
      .catch((err) => {
        sel.forEach((i) => addInv(reItem(i)));
        save();
        renderTop();
        cfRender();
        toast(G.txMsg(err, 'Nie udało się – ktoś był szybszy'), 3000);
      });
  }
});
// gra z botem (lokalnie, 47,5% szans)
$('cfBot').addEventListener('click', () => {
  const sel = cfSel.map((id) => S.inv.find((x) => x.id === id)).filter(Boolean);
  if (!sel.length) return;
  const items = sel.map(cfItem),
    v = cfVal(items);
  const r = mb32(hs('cfb' + Date.now() + Math.random())),
    bi = [];
  let left = v;
  for (let k = 0; k < 6 && left > v * 0.08; k++) {
    const c = candAt(k < 5 ? left * (0.35 + r() * 0.5) : left, r);
    if (c.v > left * 1.15) continue;
    bi.push(seedItem(c, r));
    left -= c.v;
  }
  const bv = cfVal(bi);
  if (!bi.length || bv < v * 0.8) {
    toast('Bot nie znalazł pasujących skinów – spróbuj inny zestaw', 2500);
    return;
  }
  takeInv(cfSel);
  cfSel = [];
  const f = {
    id: 'bot' + Date.now(),
    uid: G.uid,
    nick: S.nick || 'Ty',
    items,
    v,
    j: { uid: 'bot', nick: BOTS[Math.floor(Math.random() * BOTS.length)], items: bi, v: bv },
    status: 'done',
    jat: NOW(),
    bot: true,
  };
  f.res = Math.random() < 0.475 * (1 + (v - bv) / (v + bv)) ? 'c' : 'j';
  save();
  renderTop();
  cfShow(f);
  setTimeout(() => {
    if (f.res === 'c') {
      withSrc({ k: 'cf', p: 47.5 }, () => [...items, ...bi].forEach((i) => addInv(reItem(i))));
      hist('🪙', `Coinflip z botem: wygrana`, bv);
    } else hist('🪙', 'Coinflip z botem: przegrana', -v);
    save();
    renderTop();
    cfRender();
  }, CF_ANIM);
});
function cfShow(f) {
  const w = cfWin(f),
    el = $('m-cf'),
    t0 = f.jat || NOW(),
    left = Math.max(0, t0 + CF_ANIM - NOW());
  const pc = f.v / (f.v + f.j.v);
  $('cfStage').innerHTML =
    `<div class="cfp ct"><div class="cfav">CT</div><b>${esc(f.nick)}</b><em>${fm(f.v)} · ${(pc * 100).toFixed(1)}%</em>${cfStack(f.items)}</div>
    <div class="coin3d"><div class="cin" id="cfCoin"><div class="cf-face ct">CT</div><div class="cf-face t">T</div></div><div class="cfsh"></div></div>
    <div class="cfp t"><div class="cfav">T</div><b>${esc(f.j.nick)}</b><em>${fm(f.j.v)} · ${((1 - pc) * 100).toFixed(1)}%</em>${cfStack(f.j.items)}</div>`;
  $('cfRes').textContent = '';
  el.classList.add('on');
  el.classList.remove('wc', 'wj');
  const coin = $('cfCoin'),
    turns = 8 + Math.floor(left / 600),
    end = turns * 360 + (w === 'c' ? 0 : 180);
  coin.style.transition = 'none';
  coin.style.transform = 'rotateY(0deg)';
  void coin.offsetWidth;
  if (left > 300) {
    sfx('open');
    coin.style.transition = `transform ${left}ms cubic-bezier(.15,.65,.2,1)`;
    coin.style.transform = `rotateY(${end}deg)`;
  } else coin.style.transform = `rotateY(${w === 'c' ? 0 : 180}deg)`;
  clearTimeout(cfShow.t);
  cfShow.t = setTimeout(() => {
    el.classList.add(w === 'c' ? 'wc' : 'wj');
    const me = f.uid === G.uid ? 'c' : f.j.uid === G.uid ? 'j' : null,
      tot = f.v + f.j.v;
    $('cfRes').innerHTML = `🏆 <b>${esc(w === 'c' ? f.nick : f.j.nick)}</b> zabiera ${fm(tot)}`;
    if (me) {
      if (me === w) {
        sfx('win');
        burst($('cfStage'), '#f0b93a', 40);
      } else sfx('lose');
    } else sfx('msg');
    cfRender();
  }, left);
}
$('cfOk').addEventListener('click', () => $('m-cf').classList.remove('on'));
