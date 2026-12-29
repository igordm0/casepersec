/* ===== skrzynki ===== */
let cur = null,
  spinning = false,
  cnt = 1;
let ckind = 'case';
const unlocked = (c) => !c.cn || cdK(kindOf(c)) >= c.cn || isDay(c);
const cBadge = (c) => {
  if (c.kind === 'custom') return '';
  if (S.cdone[c.name]) return '<i class="cdb ok" title="Skompletowana">✓</i>';
  const p = collProg(c);
  return p.done
    ? '<i class="cdb rdy" title="Skompletowana – odbierz nagrodę w Misjach">odbierz</i>'
    : `<i class="cdb">${p.have}/${p.total}</i>`;
};
function refreshGot() {
  if (cur == null || !D) return;
  const cs = D.cases[cur];
  document.querySelectorAll('#contents [data-var]').forEach((el) => {
    const n = el.dataset.var;
    el.classList.toggle('got', !!(n === '__rare' ? cs.rare.some((x) => S.got[x]) : S.got[n]));
  });
}
function renderCases() {
  if (!D) return; // dane jeszcze się wczytują, ekran pokazuje szkielet
  $('pricesInfo').textContent = {
    case: `Ceny rynkowe ze Skinporta z ${new Date(D.updated).toLocaleDateString('pl-PL')}. Do skrzynki potrzebujesz klucza – zawsze ${fm(D.key)}. Nowe skrzynki odblokowujesz, kompletując inne skrzynki (ekran Misje).`,
    sticker:
      'Kapsuły z naklejkami otwierasz bez klucza. Naklejki nie mają stanu zużycia. Kolejne kapsuły odblokowujesz, kompletując inne kapsuły.',
    souvenir:
      'Pakiety pamiątkowe z turniejów: bez klucza, każdy skin wypada jako Souvenir. Z każdej mapy jeden pakiet, najstarszy jaki istnieje. Cena liczona z wartości zawartości.',
    custom:
      'Skrzynki stworzone przez graczy. Cena liczy się sama: średnia wartość tego, co wypada (szansa × cena każdego skina) + 60%, min. $2. Otwierasz tylko po 1, bez XP, bez misji i bez osiągnięć – to zabawa, nie sposób na zarabianie. Możesz otwierać skrzynki znajomych i stworzyć własne.',
    collection:
      'Kolekcje map i operacji (Assault, Aztec, Militia…): skiny, których nie ma w żadnej skrzynce. Bez klucza, bez StatTrak™. Cena liczona z wartości zawartości.',
  }[ckind];
  if (ckind === 'custom') {
    renderCustList();
    return;
  }
  const list = D.cases
    .map((c, i) => ({ c, i }))
    .filter((x) => kindOf(x.c) === ckind)
    .sort((a, b) => isDay(b.c) - isDay(a.c) || (a.c.cn || 0) - (b.c.cn || 0) || a.c.price - b.c.price);
  $('cases').innerHTML = list
    .map(({ c, i }) =>
      unlocked(c)
        ? `<button class="case${S.cdone[c.name] ? ' cdn' : ''}" data-ci="${i}">${cBadge(c)}<img src="${esc(IMG(c.img))}" alt="" loading="lazy"><b>${esc(c.name)}</b>${isDay(c) ? '<i class="dcb">Dziś −30%</i>' : ''}<span>${isDay(c) ? `<s>${fm(c.price + keyOf(c))}</s> ` : ''}${fm((c.price + keyOf(c)) * (isDay(c) ? 0.7 : 1))}</span>${((p) => `<u class="cpb"><i style="width:${(p.have / p.total) * 100}%"></i></u>`)(collProg(c))}${lnFr(c.name) ? `<i class="cfr2">gratis ×${lnFr(c.name)}</i>` : ''}${lmL(c.name) || lmS(c.name) ? `<i class="cmx">${'★'.repeat(lmS(c.name))} M${lmL(c.name)}</i>` : ''}</button>`
        : `<button class="case locked" data-lk="${i}"><img src="${esc(IMG(c.img))}" alt="" loading="lazy"><b>${esc(c.name)}</b><svg class="lki" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.500" width="14" height="10" rx="3"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/></svg><div class="lockb">Ukończ ${c.cn}, masz ${cdK(kindOf(c))}</div></button>`,
    )
    .join('');
}
$('caseTabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  ckind = b.dataset.k;
  document.querySelectorAll('#caseTabs button').forEach((x) => x.classList.toggle('on', x === b));
  renderCases();
  renderBoostBtn();
});
$('cases').addEventListener('click', (e) => {
  const l = e.target.closest('[data-lk]');
  if (l) {
    const c = D.cases[+l.dataset.lk];
    toast(
      `🔒 Skompletuj ${c.cn} ${KN[kindOf(c)] || 'pojemników'} tego typu (masz ${cdK(kindOf(c))}) – kolekcje znajdziesz w Misjach`,
      3500,
    );
    return;
  }
  const b = e.target.closest('[data-ci]');
  if (b) openView(+b.dataset.ci);
});
function renderOdds() {
  if (cur == null) return;
  if (D.cases[cur].kind === 'custom') {
    const cs = D.cases[cur];
    $('odds').innerHTML =
      `<span style="--rc:var(--gold)">⭐ Skrzynka gracza ${esc(cs.nick)}</span><span style="--rc:var(--green)">Cena = średnia wartość dropu ${fm(cs.ev)} + 60%</span><span style="--rc:var(--label3)">${nf(cs.opens)} otwarć</span>` +
      cstChip(cs);
    return;
  }
  const cs = D.cases[cur],
    od = oddsFor(cs),
    b = boostLvl(),
    cp = collProg(cs);
  $('odds').innerHTML =
    (b
      ? `<span style="--rc:var(--orange)">${kindOf(cs) === 'case' ? '🔥 Podkręcone!' : '🍀 Szczęście ×' + String(BMUL2[b]).replace('.', ',')}</span>`
      : '') +
    od
      .map(
        (o) =>
          `<span style="--rc:${RC[o.t]}">${RN[o.t]} ${o.p}%${b && (kindOf(cs) === 'case' ? RK(o.t) >= 4 : od.indexOf(o) >= od.length - 2) ? ' ↑' : ''}</span>`,
      )
      .join('') +
    (kindOf(cs) === 'case'
      ? '<span style="--rc:#C4561B">StatTrak™ 10%</span>'
      : kindOf(cs) === 'souvenir'
        ? '<span style="--rc:var(--gold)">Wszystko jako Souvenir</span>'
        : '') +
    `<span style="--rc:var(--green)">Kolekcja ${cp.have}/${cp.total}</span>` +
    (lmL(cs.name) >= 10 && lmS(cs.name) < 5
      ? `<button class="btn green" data-star="${esc(cs.name)}">Zdobądź ★: jej skiny +50% w gablocie</button>`
      : `<span style="--rc:var(--gold)">${lmS(cs.name) ? '★'.repeat(lmS(cs.name)) + ' ' : ''}Mistrzostwo ${lmL(cs.name)}${lmL(cs.name) < 10 ? `, ${lmN(cs.name)}/${LM[lmL(cs.name)]} otwarć` : ''}</span>`) +
    cstChip(cs);
}
function cstChip(cs) {
  const c0 = (S.cst || {})[cs.name];
  return c0 && c0.o
    ? `<span style="--rc:${c0.n >= 0 ? 'var(--green)' : 'var(--red)'}">Otwarto ${nf(c0.o)}× · bilans <b style="color:${c0.n >= 0 ? 'var(--green)' : 'var(--red)'}">${c0.n >= 0 ? '+' : '−'}${fm(Math.abs(c0.n))}</b></span>`
    : '<span style="--rc:var(--label3)">Jeszcze nie otwierałeś</span>';
}
function openView(i) {
  cur = i;
  const cs = D.cases[i];
  $('caseList').hidden = true;
  $('caseView').hidden = false;
  $('cvImg').src = IMG(cs.img);
  $('cvName').textContent = cs.name;
  renderCnt();
  renderOdds();
  renderBoostBtn();
  $('cvDel').hidden = !(cs.kind === 'custom' && cs.uid === G.uid);
  if (cs.kind === 'custom') {
    $('contents').innerHTML = cs.ci
      .slice()
      .sort((a, b) => a.p - b.p)
      .map((e) => {
        const it = { n: e.n, w: e.w, st: e.st, r: D.skins[e.n].r };
        return tile(it, `data-var="${esc(e.n)}"`, true, S.got[e.n] ? 'got' : '').replace(
          /<\/div>$/,
          `<i class="chn">${e.p < 1 ? e.p.toFixed(2) : e.p.toFixed(1)}%</i></div>`,
        );
      })
      .join('');
    setRolls(cs);
    renderTop();
    $('p-cases').scrollTop = 0;
    return;
  }
  const sv = kindOf(cs) === 'souvenir',
    its = cs.items.map((n) => ({ n, w: isNW(n) ? 'V' : 'FT', r: D.skins[n].r, st: false, sv })).sort((a, b) => RK(b.r) - RK(a.r));
  const rare = cs.rare.length
    ? `<div class="it${cs.rare.some((n) => S.got[n]) ? ' got' : ''}" data-var="__rare" style="--rc:${RC[4]}"><img src="${esc(imgOf(cs.rare[0]))}" alt="" loading="lazy"><b>★ Rzadki przedmiot</b><small>${cs.rare.length} wariantów</small><em>${fm(Math.min(...cs.rare.map((n) => priceOf({ n, w: 'FT', r: 4 }))))}+</em></div>`
    : '';
  $('contents').innerHTML = rare + its.map((it) => tile(it, `data-var="${esc(it.n)}"`, true, S.got[it.n] ? 'got' : '')).join('');
  setRolls(cs);
  renderTop();
  $('p-cases').scrollTop = 0;
}
$('back').addEventListener('click', () => {
  if (spinning) return;
  cur = null;
  $('caseView').hidden = true;
  $('caseList').hidden = false;
  renderBoostBtn();
  renderCases();
});
function setRolls(cs) {
  $('rolls').className = cnt > 1 ? (cnt > 5 ? 'm5 m10' : 'm5') : '';
  $('rolls').innerHTML = Array.from(
    { length: cnt },
    () =>
      `<div class="roul"><div class="strip">${Array.from({ length: 12 }, () => tile(roll(cs), '', false)).join('')}</div></div>`,
  ).join('');
}
const MO_PRICE = { 2: 250, 3: 1000, 4: 3000, 5: 8000, 6: 16000, 7: 32000, 8: 64000, 9: 128000, 10: 256000 };
let moArm = 0;
function renderCnt() {
  const mo = S.mo || 1;
  if (cnt > mo) cnt = mo;
  document.querySelectorAll('#cntSel button').forEach((x) => {
    const n = +x.dataset.n,
      lk = n > mo;
    x.classList.toggle('on', n === cnt);
    x.classList.toggle('lk', lk);
    x.textContent = lk ? `×${n}` : `×${n}`;
    x.title = lk ? `Ulepszenie: otwieranie ×${n} za ${fm(MO_PRICE[n])}` : '';
  });
}
$('cntSel').addEventListener('click', (e) => {
  const b = e.target.closest('[data-n]');
  if (!b || spinning) return;
  const n = +b.dataset.n,
    mo = S.mo || 1;
  if (n > mo) {
    if (n !== mo + 1) {
      toast(`Najpierw kup ulepszenie ×${mo + 1} (${fm(MO_PRICE[mo + 1])})`, 2600);
      return;
    }
    if (moArm !== n) {
      moArm = n;
      toast(`⬆️ Ulepszenie: otwieranie ×${n} naraz za ${fm(MO_PRICE[n])} – dotknij jeszcze raz, żeby kupić`, 3200);
      setTimeout(() => {
        if (moArm === n) moArm = 0;
      }, 3500);
      return;
    }
    moArm = 0;
    if (!pay(MO_PRICE[n])) {
      toast(`Potrzebujesz ${fm(MO_PRICE[n])}`);
      return;
    }
    S.mo = n;
    for (let k = 0; k < 8; k++) setTimeout(spark, k * 60);
    toast(`✅ Odblokowano otwieranie ×${n}!`, 2600);
    save();
  }
  cnt = n;
  renderCnt();
  if (cur != null) setRolls(D.cases[cur]);
  renderTop();
});
let lastMulti = [];
$('openBtn').addEventListener('click', doOpen);
let crateSeen = null,
  dropCtx = null;
// skrzynka drży, pęka i dopiero wtedy rusza losowanie (raz na skrzynkę, przy kolejnych otwarciach bez czekania)
function crateIntro(cs) {
  const b = $('rolls').querySelector('.roul');
  if (!b || !cs.img) return 0;
  const d = document.createElement('div');
  d.className = 'crin';
  d.innerHTML = `<img src="${esc(IMG(cs.img))}" alt="">`;
  b.appendChild(d);
  sfx('charge');
  vib([10, 60, 10, 50, 14, 40, 18]);
  setTimeout(() => {
    const r = b.getBoundingClientRect();
    FX.spark(r.left + r.width / 2, r.top + r.height / 2, '#FFC95C', 46, 520);
    sfx('open');
    vib(30);
    d.classList.add('go');
    setTimeout(() => d.remove(), 420);
  }, 820);
  return 900;
}
// darmowa sztuka pokrywa skrzynkę z kluczem; dopłata za podkręcenie zostaje
const lnCost = (cs, n) => {
  const one = oneCost(cs),
    f = kindOf(cs) === 'custom' ? 0 : Math.min(n, lnFr(cs.name));
  return r2(Math.max(0, one * n - f * Math.min(one, (cs.price + keyOf(cs)) * (isDay(cs) ? 0.7 : 1))));
};
// auto-sprzedaż: tanie dropy od razu na $, ★ i skiny powyżej progu zostają (kolekcja i tak się zalicza)
function autoSell(wins) {
  const lim = S.asl || 0;
  if (!lim) return;
  wins.forEach((w) => {
    if (w.r === 4 || priceOf(w) >= lim) return;
    w.sold = sellId(w.id);
  });
}
// dropy opłacone przed zamknięciem gry
function settlePending() {
  if (S.plp > 0) {
    addMoney(S.plp); // wypłaty z Plinko i Automatu, które nie zdążyły dolecieć
    S.plp = 0;
  }
  const p = S.pend;
  S.pend = null;
  if (!p || !Array.isArray(p.w) || !p.w.length) return;
  const cs = D.cases.find((c) => c.name === p.c),
    got = p.w.filter((w) => w && D.skins[w.n]);
  got.forEach((w) => {
    addInv(w);
    if (cs && !p.cus) trackDrop(w, cs);
  });
  if (cs && !p.cus && got.length) lmAdd(cs, got.length);
  save();
  if (got.length)
    setTimeout(
      () =>
        toast(`📦 Dodano ${got.length} ${got.length === 1 ? 'skin' : 'skiny'} z otwierania przerwanego zamknięciem gry`, 4000),
      2500,
    );
}
function doOpen() {
  if (spinning || cur == null || pane !== 'cases') return;
  if (cnt > (S.mo || 1)) {
    cnt = S.mo || 1;
    renderCnt();
  }
  if (D.cases[cur].kind === 'custom' && cnt !== 1) {
    cnt = 1;
    renderCnt();
    setRolls(D.cases[cur]);
  }
  const cs = D.cases[cur];
  const one = oneCost(cs),
    n = cnt,
    frN = kindOf(cs) === 'custom' ? 0 : Math.min(n, lnFr(cs.name)),
    cost = lnCost(cs, n);
  if (cost > 0 && !pay(cost)) {
    toast(n > 1 ? `Na ${n} skrzynek potrzebujesz ${fm(cost)}` : 'Za mało kasy – poklikaj jeszcze!');
    return;
  }
  if (frN) {
    const l = L_();
    l.fr[cs.name] -= frN;
    if (l.fr[cs.name] <= 0) delete l.fr[cs.name];
    l.fo = (l.fo | 0) + frN;
  }
  if (boostLvl()) for (let k = 0; k < 6; k++) setTimeout(spark, k * 70);
  if (kindOf(cs) === 'custom' && G.net && G.net.openCustom) G.net.openCustom(cs.id, n);
  const isCus = kindOf(cs) === 'custom';
  if (!isCus) S.opened += n;
  S.st.spent = r2(S.st.spent + cost);
  {
    const k = kindOf(cs),
      f = { case: 'oCase', sticker: 'oSt', souvenir: 'oSv', collection: 'oCol', custom: 'oCus' }[k];
    if (f) S.st[f] += n;
  }
  spinning = true;
  if (!isCus) {
    addXp(Math.min(60, 6 + one * 2) * n * (isDay(cs) ? 2 : 1));
    sfAdd(n * 0.25 * (isDay(cs) ? 2 : 1) * (hhInfo().on ? 2 : 1));
  }
  if (!isCus) mis('open', n);
  if (cs.kind === 'sticker') mis('openSt', n);
  if (n >= 5) mis('x5');
  renderTop();
  save();
  setRolls(cs);
  const was = S.cdone[cs.name],
    intro = n === 1 && fxOk() && crateSeen !== cs.name ? crateIntro(cs) : 0;
  crateSeen = cs.name;
  document.body.classList.add('rolling');
  if (!intro) sfx('open');
  const strips = [...$('rolls').querySelectorAll('.strip')],
    wins = [],
    W = 0;
  let done = 0;
  strips.forEach(() => wins.push(roll(cs)));
  // opłacone dropy zapisujemy od razu: zamknięcie gry w trakcie animacji ich nie zabierze
  S.pend = { c: cs.name, cus: isCus, one, w: wins };
  save();
  strips.forEach((st, k) => {
    const win = wins[k];
    const items = [];
    for (let i = 0; i < 48; i++) items.push(i === 40 ? win : roll(cs));
    st.innerHTML = items.map((it) => tile(it, '', false)).join('');
    setTimeout(
      () =>
        spinStrip(st, W, 40, (was ? 2600 : 5000) + k * (n > 5 ? 160 : 350), () => {
          {
            const wt = st.children[40];
            wt.classList.add('won');
            st.classList.add('fin');
            vib(12);
          }
          if (++done < n) return;
          setTimeout(
            () => {
              spinning = false;
              S.pend = null;
              document.body.classList.remove('rolling');
              const had = wins.map((w) => !!S.got[w.n]),
                cp0 = isCus ? null : collProg(cs);
              if (!isCus) lmAdd(cs, wins.length);
              S.cst = S.cst || {};
              {
                const c0 = S.cst[cs.name] || { o: 0, n: 0 };
                c0.o += wins.length;
                c0.n = r2(c0.n + wins.reduce((a, w) => a + priceOf(rollVar(w)), 0) - one * wins.length);
                S.cst[cs.name] = c0;
              }
              wins.forEach((w) => {
                addInv(w);
                const d0 = S.st.dry;
                if (!isCus) {
                  trackDrop(w, cs);
                  dropAch(w);
                }
                if (RK(w.r) >= 4) mis('pink');
                {
                  const x = w.v0 / Math.max(0.01, one);
                  if (x >= 20 && w.v0 >= 5)
                    announce(
                      fullName(w) +
                        ` ×${Math.round(x)}` +
                        (w.r === 4 && kindOf(cs) === 'case' && d0 >= 150 ? ` 🥶 po ${d0 + 1} skrz.` : ''),
                      w.r,
                      w.v0,
                    );
                }
              });
              autoSell(wins);
              save();
              renderTop();
              renderOdds();
              {
                const best = wins.reduce((a, w) => (RK(w.r) > RK(a.r) ? w : a), wins[0]);
                wins.forEach((w) => hist(w.r === 4 ? '★' : '📦', `${cs.name} → ${fullName(w)}`, w.v0 - one));
                const top = wins.reduce((a, w) => (w.v0 > a.v0 ? w : a), wins[0]),
                  tx = top.v0 / Math.max(0.01, one);
                if (isEpic(top, tx)) showcase(top, tx);
                else dropSfx(best.r);
              }
              refreshGot();
              const cp1 = isCus ? null : collProg(cs);
              dropCtx = { cs, one: r2(cost / n), had, cp0, cp1 };
              if (n > 1) showMulti(wins);
              else if (wins[0].sold) toast(`${fullName(wins[0])} sprzedany za ${fm(wins[0].sold)}`, 1800);
              else showItem(wins[0], 'drop');
              dropCtx = null;
            },
            fxOk() ? 480 : 60,
          );
        }),
      intro,
    );
  });
}
function showMulti(ws) {
  lastMulti = ws;
  const here = pane === 'cases';
  $('mmAgain').hidden = !here;
  $('mmSellAgain').hidden = !here;
  $('mmGrid').style.gridTemplateColumns = `repeat(${Math.min(5, ws.length)},minmax(0,1fr))`;
  $('mmAgain').textContent = `Otwórz ponownie ×${ws.length}`;
  $('mmSellAgain').textContent = `Sprzedaj i otwórz ponownie ×${ws.length}`;
  $('mmGrid').innerHTML = ws.map((w) => tile(w, `data-mid="${w.id}"`, true, w.sold ? 'sold' : '')).join('');
  const left = ws.filter((w) => !w.sold).length;
  $('mmHint').textContent =
    left < ws.length
      ? `Auto-sprzedaż: ${ws.length - left} szt. za ${fm(ws.reduce((a, w) => a + (w.sold || 0), 0))}`
      : 'Dotknij skina, żeby go sprzedać od razu.';
  $('mmHint').classList.toggle('on', left < ws.length);
  $('mmSell').hidden = !left;
  $('mmKeep').textContent = left ? 'Zachowaj wszystkie' : 'Zamknij';
  $('mmSellAgain').hidden = !here || !left;
  {
    const t = ws.reduce((a, w) => a + priceOf(w), 0);
    countUp($('mmTot'), t, 900);
    const c = dropCtx,
      d = c ? t - c.one * ws.length : 0;
    $('mmDif').innerHTML = c
      ? `<span class="${d >= 0 ? 'up2' : 'dn2'}">${d >= 0 ? '+' : '−'}${fm(Math.abs(d))}</span>` +
        (c.had.filter((h) => !h).length && c.cp1 ? `<span class="nw">Kolekcja ${c.cp1.have}/${c.cp1.total}</span>` : '')
      : '';
    [...$('mmGrid').children].forEach((e, i) => (e.style.animationDelay = i * 55 + 'ms'));
  }
  $('m-multi').classList.add('on');
}
$('mmGrid').addEventListener('click', (e) => {
  const el = e.target.closest('[data-mid]');
  if (!el) return;
  const v = sellId(+el.dataset.mid);
  if (v) {
    el.classList.add('sold');
    toast('Sprzedano za ' + fm(v));
    rerender();
  }
});
$('mmKeep').addEventListener('click', () => $('m-multi').classList.remove('on'));
$('mmSell').addEventListener('click', () => {
  let t = 0;
  lastMulti.forEach((w) => (t += sellId(w.id)));
  $('m-multi').classList.remove('on');
  toast('Sprzedano za ' + fm(t));
  rerender();
});
$('mmAgain').addEventListener('click', () => {
  $('m-multi').classList.remove('on');
  $('openBtn').click();
});
$('mmSellAgain').addEventListener('click', () => {
  let t = 0;
  lastMulti.forEach((w) => (t += sellId(w.id)));
  $('m-multi').classList.remove('on');
  toast('Sprzedano za ' + fm(t));
  rerender();
  setTimeout(() => $('openBtn').click(), 60);
});

/* spacja = otwórz ponownie, Shift+spacja = sprzedaj i otwórz ponownie */
document.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' && e.key !== ' ') return;
  const tg = e.target;
  if (tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable)) return;
  if (pane !== 'cases' || cur == null) return;
  e.preventDefault();
  if (e.repeat || spinning) return;
  if ($('m-item').classList.contains('on')) {
    const b = $('dActs').querySelector(e.shiftKey ? '[data-a=sellagain]' : '[data-a=again]');
    if (b) b.click();
    return;
  }
  if ($('m-multi').classList.contains('on')) {
    $(e.shiftKey ? 'mmSellAgain' : 'mmAgain').click();
    return;
  }
  if (document.querySelector('.modal.on')) return;
  $('openBtn').click();
});

$('odds').addEventListener('click', (e) => {
  const b = e.target.closest('[data-star]');
  if (!b) return;
  lmStar(b.dataset.star);
  renderOdds();
});
/* próg auto-sprzedaży przy ręcznym otwieraniu */
$('aslSel').value = String(S.asl || 0);
$('aslSel').addEventListener('change', (e) => {
  S.asl = +e.target.value || 0;
  save();
  toast(S.asl ? `Dropy poniżej ${fm(S.asl)} sprzedadzą się same. ★ zawsze zostają` : 'Auto-sprzedaż wyłączona', 2600);
});
