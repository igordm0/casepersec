/* ===== Droga do noża: jeden skin, dziesięć wymian (liczby i testy: logic/ladder.js) ===== */
const TR_FREE = 2 * 36e5;
const tr_ = () => (S.tr ||= { run: null, free: 0, k: 0, best: 0, w: 0, wv: 0 });
const trWeek = () => Math.floor((NOW() / 864e5 + 3) / 7);
const trFreeAt = () => Math.min(NOW(), S.tr?.free || 0) + TR_FREE;
let trBusy = false;
/* nóż na plakacie: ten sam przez cały dzień */
let trPn = null;
const trPoster = () => {
  const d = evDay();
  if (!trPn || trPn[0] !== d) {
    const L = knfCands().filter((c) => /Karambit|Butterfly|M9|Talon|Skeleton/.test(c.n) && c.v > 300);
    trPn = [d, L[Mk.hash('plakat' + d) % L.length].n];
  }
  return trPn[1];
};
const trItem = (o) => mkItem(o.n, floatIn(o.n, o.w), o.st);
const trDeal = (r) => Lad.deal(wpnCands(), knfCands(), r.v, Math.random);
function trStart(it, free) {
  const t = tr_();
  t.run = { it, v: priceOf(it), step: 0, perks: [], log: [], nos: 0, pick: null, v0: priceOf(it), free: !!free };
  t.run.deal = trDeal(t.run);
  save();
  renderTop();
  sfx('open');
  trRender();
}
const trMark = (v) => {
  const t = tr_();
  t.best = Math.max(t.best || 0, v);
  if (t.w !== trWeek()) {
    t.w = trWeek();
    t.wv = 0;
  }
  t.wv = Math.max(t.wv || 0, v);
};
function trTrade(i) {
  const t = tr_(),
    r = t.run,
    o = r && r.deal[i];
  if (!o || trBusy || r.pick) return;
  const from = r.it,
    p = Lad.chance(r.v, o.v, r.perks),
    win = Math.random() < p;
  let note = '',
    end = null;
  // wynik zapisany od razu, animacja tylko go pokazuje
  if (win) {
    r.log.push(from.n);
    r.it = trItem(o);
    r.v = priceOf(r.it);
    r.step++;
    if (r.perks.includes('premia')) {
      const c = r2(r.v * 0.03);
      addMoney(c);
      note = `Premia: +${fm(c)}`;
    }
    trMark(r.v);
    mis('tr');
    addXp(Math.min(80, 6 + r.v * 0.2));
    if (r.it.r === 4 && !r.kn) {
      r.kn = 1;
      t.k = (t.k | 0) + 1;
      announce(`🔪 Droga do noża: ${fullName(r.it)}`, 4, r.v);
    }
    if (r.step >= Lad.MAX_TRADES) r.deal = [];
    else {
      if (r.step % Lad.PERK_EVERY === 0) {
        const c = Lad.perkChoice(r.perks, Math.random);
        if (c.length) r.pick = c;
      }
      r.deal = trDeal(r);
    }
  } else if (r.perks.includes('zycie') && !r.used) {
    r.used = 1;
    const c = Lad.nearest(wpnCands(), Math.max(0.3, r.v * Lad.LIFE), Math.random);
    r.it = trItem(c);
    r.v = priceOf(r.it);
    r.deal = trDeal(r);
    note = 'Drugie życie: zostajesz w grze z tańszym skinem';
  } else {
    const c = r.perks.includes('polisa') ? r2(r.v * 0.1) : 0;
    if (c) addMoney(c);
    hist('🔪', `Droga do noża: strata ${esc(from.n)}`, c - r.v0);
    end = { it: from, v: r.v, step: r.step, c };
    t.run = null;
  }
  save();
  trBusy = true;
  trShow({ from, o, p, win, note, end });
}
/* pokaz: wskaźnik jedzie po pasku szansy i staje na zielonym albo czerwonym */
function trShow({ from, o, p, win, note, end }) {
  const pos = win ? p * (0.08 + Math.random() * 0.84) : p + (1 - p) * (0.08 + Math.random() * 0.84),
    b = $('drRes');
  b.hidden = false;
  b.className = 'drres';
  b.style.setProperty('--rc', RC[o.r]);
  b.innerHTML =
    `<div class="drv"><figure style="--rc:${RC[from.r]}"><img src="${esc(imgOf(from.n))}" alt=""><figcaption>${esc(from.n)}</figcaption></figure><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h13l-3.500-3.500M20 15H7l3.500 3.500"/></svg><figure class="to" style="--rc:${RC[o.r]}"><img src="${esc(imgOf(o.n))}" alt=""><figcaption>${esc(o.n)}</figcaption></figure></div><div class="drbar"><i style="width:${p * 100}%"></i><u></u></div><p class="drt">Szansa ${Math.round(p * 1000) / 10}%</p>`.replace(
      '.',
      '.',
    );
  const n = b.querySelector('u'),
    T = fxOk() ? 2100 : 500;
  n.animate([{ left: '0%' }, { left: '96%', offset: 0.28 }, { left: '4%', offset: 0.55 }, { left: pos * 100 + '%' }], {
    duration: T,
    easing: 'cubic-bezier(.3,.1,.2,1)',
    fill: 'forwards',
  });
  for (let k = 0; k < 14; k++) setTimeout(() => trBusy && sfx('tick'), (T * k * k) / 210);
  setTimeout(() => {
    b.classList.add(win ? 'win' : 'lose');
    vib(win ? [20, 30, 40] : 40);
    if (win) {
      sfx(o.r === 4 ? 'gold' : 'win');
      const q = b.querySelector('.to').getBoundingClientRect();
      FX.spark(q.left + q.width / 2, q.top + q.height / 2, RC[o.r], o.r === 4 ? 90 : 34, 480);
      if (o.r === 4) FX.confetti(140);
    } else sfx('boom');
    b.querySelector('.drt').textContent = win ? 'Wymiana udana!' : note || 'Wpadka';
    if (win && note) toast(note, 1800);
    setTimeout(
      () => {
        trBusy = false;
        b.hidden = true;
        renderTop();
        trRender(end);
      },
      win ? 1000 : 1300,
    );
  }, T + 60);
}
function trTake() {
  const t = tr_(),
    r = t.run;
  if (!r || trBusy) return;
  t.run = null;
  const it = withSrc({ k: 'dr' }, () => addInv(r.it));
  hist('🔪', `Droga do noża: ${esc(it.n)} po ${r.step} wymianach`, r2(r.v - r.v0));
  save();
  renderTop();
  if (it.r === 4) showcase(it, r.v / Math.max(0.01, r.v0));
  else showItem(it, 'win');
  trRender();
}
const trTop = () =>
  [{ nick: `${S.nick || 'Ty'} (ty)`, v: tr_().w === trWeek() ? tr_().wv : 0, me: 1 }]
    .concat(
      (G.rank || [])
        .filter((p) => p.id !== G.uid && p.st && p.st.bi === trWeek())
        .map((p) => ({ nick: p.nick, v: +p.st.bd || 0 })),
    )
    .filter((x) => x.v > 0)
    .sort((a, b) => b.v - a.v)
    .slice(0, 4);
function trRender(end) {
  if (!D || trBusy) return;
  const t = tr_(),
    r = t.run,
    box = $('drMain');
  $('w-dro').classList.toggle('run', !!r);
  if (!r) {
    const left = trFreeAt() - NOW(),
      L = S.inv
        .filter((i) => isWpn(i.n) && priceOf(i) >= Lad.ENTRY[0] && priceOf(i) <= Lad.ENTRY[1])
        .sort((a, b) => priceOf(b) - priceOf(a)),
      top = trTop();
    $('drTrail').innerHTML = '';
    box.innerHTML =
      `<div class="drhero"><img src="${esc(imgOf(trPoster()))}" alt=""><div>${
        end
          ? `<h2>Koniec drogi</h2><p>${esc(end.it.n)} przepadł przy wymianie nr ${end.step + 1}.${end.c ? ` Polisa oddała ${fm(end.c)}.` : ''}</p>`
          : '<h2>Droga do noża</h2><p>Wystaw jednego skina i wymieniaj go na coraz lepsze. Możesz skończyć po każdej udanej wymianie.</p>'
      }<button class="btn" id="drFree" ${left > 0 ? 'disabled' : ''}>${left > 0 ? `Darmowy start za ${mkLeft(trFreeAt())}` : 'Zacznij za darmo'}</button>${
        top.length
          ? `<div class="drtop"><b>Najlepsi w tym tygodniu</b>${top.map((x, i) => `<span class="${x.me ? 'me' : ''}">${i + 1}. ${esc(x.nick)}<em>${fm(x.v)}</em></span>`).join('')}</div>`
          : ''
      }</div></div>` +
      `<div class="drpick"><div class="sec"><h2>Albo wystaw swojego</h2><span class="mute">od ${fm(Lad.ENTRY[0])} do ${fm(Lad.ENTRY[1])}</span></div><div class="grid">${
        L.slice(0, 60)
          .map((it) => tile(it, `data-ds="${it.id}"`))
          .join('') || '<div class="empty">Nie masz skina w tym przedziale. Skorzystaj z darmowego startu.</div>'
      }</div></div>`;
    return;
  }
  $('drTrail').innerHTML = Array.from({ length: Lad.MAX_TRADES + 1 }, (_, i) => {
    const n = i < r.log.length ? r.log[i] : i === r.step ? r.it.n : null;
    return `<i class="${i < r.step ? 'dn' : i === r.step ? 'on' : ''}${i && i % Lad.PERK_EVERY === 0 ? ' pk' : ''}">${n ? `<img src="${esc(imgOf(n))}" alt="">` : i === Lad.MAX_TRADES ? '★' : i}</i>`;
  }).join('');
  const cur = `<div class="drcur" style="--rc:${RC[r.it.r]}"><i class="vl"></i><img src="${esc(imgOf(r.it.n))}" alt=""><b>${r.it.st ? '<span class="st">ST</span> ' : ''}${esc(r.it.n)}</b><em>${fm(r.v)}</em><button class="btn green" id="drTake">Zabieram i kończę</button>${
    r.perks.length
      ? `<div class="drpk">${r.perks.map((p) => `<span class="${p === 'zycie' && r.used ? 'off' : ''}" title="${Lad.PERKS[p][1]}">${Lad.PERKS[p][0]}</span>`).join('')}</div>`
      : ''
  }</div>`;
  let right;
  if (r.pick)
    right = `<div class="drside"><h2>Wybierz wsparcie</h2><div class="drpks">${r.pick.map((p) => `<button data-dp="${p}"><b>${Lad.PERKS[p][0]}</b><span>${Lad.PERKS[p][1]}</span></button>`).join('')}</div></div>`;
  else if (!r.deal.length)
    right = `<div class="drside"><h2>Meta!</h2><p>Zrobiłeś ${Lad.MAX_TRADES} wymian i zamieniłeś ${fm(r.v0)} na ${fm(r.v)}. Zabierz skina.</p></div>`;
  else
    right = `<div class="drside"><div class="drh"><h2>Na co wymieniasz?</h2>${r.perks.includes('nos') && r.nos < 3 ? `<button class="ghost sm" id="drNos">Inne oferty (${3 - r.nos})</button>` : ''}</div><div class="drofs">${r.deal
      .map((o, i) => {
        const p = Lad.chance(r.v, o.v, r.perks) * 100,
          T = Lad.TIERS.find((x) => x.id === o.t);
        return `<button class="drof ${o.t}" data-do="${i}" style="--rc:${RC[o.r]}"><small>${T ? T.name : 'Skok na ★'}</small><img src="${esc(imgOf(o.n))}" alt=""><b>${wName(o)}</b><span>${sName(o.n)}${o.w !== 'V' ? ', ' + o.w : ''}</span><em>${fm(o.v)}</em><u style="--p:${p}%"><i></i><s>${p >= 10 ? Math.round(p) : p.toFixed(1).replace('.', ',')}%</s></u></button>`;
      })
      .join('')}</div></div>`;
  box.innerHTML = cur + right;
}
$('w-dro').addEventListener('click', (e) => {
  if (trBusy) return;
  const q = (s) => e.target.closest(s),
    t = tr_();
  let b;
  if (q('#drFree')) {
    if (t.run || trFreeAt() > NOW()) return;
    t.free = NOW();
    trStart(trItem(Lad.nearest(wpnCands(), 1.5, Math.random)), true);
  } else if ((b = q('[data-ds]'))) {
    if (t.run) return;
    const [it] = takeInv([+b.dataset.ds]);
    if (it) trStart(it);
  } else if ((b = q('[data-do]'))) trTrade(+b.dataset.do);
  else if (q('#drTake')) trTake();
  else if ((b = q('[data-dp]'))) {
    const r = t.run;
    if (!r || !r.pick || !r.pick.includes(b.dataset.dp)) return;
    r.perks.push(b.dataset.dp);
    r.pick = null;
    sfx('win');
    save();
    trRender();
  } else if (q('#drNos')) {
    const r = t.run;
    if (!r || r.nos >= 3) return;
    r.nos++;
    r.deal = trDeal(r);
    save();
    trRender();
  }
});
every(1000, () => {
  const b = $('drFree');
  if (!b || pane !== 'work' || wtab !== 'dro' || !D || trBusy) return;
  const left = trFreeAt() - NOW();
  b.disabled = left > 0;
  b.textContent = left > 0 ? `Darmowy start za ${mkLeft(trFreeAt())}` : 'Zacznij za darmo';
});
