/* ===== update 0.30: zakładka Event ===== */
const PNV = '0.43';
function evTop() {
  const h = hhInfo(),
    c = $('hhChip');
  c.hidden = !h.on;
  if (h.on) {
    const m = Math.floor(h.left / 6e4),
      s = Math.floor((h.left % 6e4) / 1e3);
    $('hhT').textContent =
      m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} h` : `${m}:${String(s).padStart(2, '0')}`;
  }
}
/* --- prezenty --- */
const evGift = (k) => {
  const it = giftSkin(k, '🎄 Event');
  it.src = { k: 'ev' };
  return it;
};
/* --- koło fortuny --- */
const WH = [
  ['cash', 3, 20, '#222a35'],
  ['sf', 15, 17, '#2f3947'],
  ['xp', 0.1, 14, '#35557a'],
  ['cash', 8, 11, '#222a35'],
  ['sf', 40, 9, '#2f3947'],
  ['boost', 15, 8, '#35557a'],
  ['cls', 0, 8, RC[2]],
  ['spin', 1, 5, '#4a5668'],
  ['cash', 25, 4, '#3a4656'],
  ['sf', 150, 2.2, '#4a5668'],
  ['cov', 0, 1.5, RC[3]],
  ['kn', 0, 0.3, RC[4]],
];
const WHX = [0, 4, 2, 6, 3, 10, 1, 5, 8, 7, 9, 11],
  WHC = 7200000,
  WHM = 4;
const whLbl = (w) =>
  w[0] === 'cash' || (w[0] === 'sf' && !evOn())
    ? fm(evM() * (w[0] === 'sf' ? w[1] / 12 : w[1])).replace(/,\d\d$/, '')
    : w[0] === 'sf'
      ? w[1] + ' ❄️'
      : w[0] === 'xp'
        ? nf(need(S.lvl) * w[1]) + ' XP'
        : w[0] === 'boost'
          ? '2× XP 15m'
          : w[0] === 'spin'
            ? '+1 spin'
            : w[0] === 'cls'
              ? 'Classified'
              : w[0] === 'cov'
                ? 'Covert'
                : '★ NÓŻ';
function whFree() {
  const e = evS(),
    n = Date.now();
  if (e.ft > n) e.ft = n;
  if (e.fs >= WHM) {
    e.ft = n;
    return e.fs;
  }
  const k = Math.floor((n - e.ft) / WHC);
  if (k > 0) {
    e.fs = Math.min(WHM, e.fs + k);
    e.ft += k * WHC;
  }
  return e.fs;
}
let whRot = 0,
  whBusy = false;
function whRender() {
  const n = WHX.length,
    a = 360 / n;
  $('whl').style.background =
    `conic-gradient(from ${-a / 2}deg,${WHX.map((i, k) => `${WH[i][3]} ${k * a}deg ${(k + 1) * a - 0.8}deg,rgba(255,255,255,.55) ${(k + 1) * a - 0.8}deg ${(k + 1) * a}deg`).join(',')})`;
  $('whl').innerHTML = WHX.map((i, k) => `<span style="transform:rotate(${k * a}deg)"><b>${whLbl(WH[i])}</b></span>`).join('');
  whInfo();
}
function whInfo() {
  const f = whFree(),
    e = evS();
  $('whGo').disabled = whBusy || (!f && (!evOn() || e.sf < 40));
  $('whGo').textContent = whBusy ? 'Kręci się…' : f ? `Zakręć za darmo (${f})` : evOn() ? 'Zakręć za 40 ❄️' : 'Brak spinów';
  const l = WHC - (Date.now() - e.ft);
  $('whN').textContent =
    e.fs >= WHM
      ? `Pełny zapas: ${WHM} spiny. Wykorzystaj, żeby naliczały się kolejne.`
      : `Następny darmowy spin za ${Math.floor(l / 36e5)} h ${Math.floor((l % 36e5) / 6e4)} min · zapas maks. ${WHM}`;
}
$('whGo').addEventListener('click', () => {
  if (whBusy || !D) return;
  const e = evS();
  if (whFree() > 0) {
    if (e.fs >= WHM) e.ft = Date.now();
    e.fs--;
  } else {
    if (!evOn() || e.sf < 40) return;
    e.sf -= 40;
  }
  let x = Math.random() * WH.reduce((a, w) => a + w[2], 0),
    i = 0;
  for (; i < WH.length - 1; i++) {
    x -= WH[i][2];
    if (x < 0) break;
  }
  const w = WH[i],
    txt = whLbl(w);
  let it = null; // nagroda zapisana od razu, animacja tylko ją pokazuje
  if (w[0] === 'cash') addMoney(r2(evM() * w[1]));
  else if (w[0] === 'sf') {
    if (evOn()) e.sf += w[1];
    else addMoney(r2((evM() * w[1]) / 12));
  } else if (w[0] === 'boost') e.fxp = Math.max(Date.now(), e.fxp || 0) + 9e5;
  else if (w[0] === 'spin') e.fs++;
  else if (w[0] !== 'xp') it = evGift(w[0]);
  if (w[0] === 'xp') addXp(Math.round((need(S.lvl) * w[1]) / evXP()));
  S.st.whl = (S.st.whl | 0) + 1;
  save();
  whBusy = true;
  whInfo();
  evTop();
  const k = WHX.indexOf(i),
    a = 360 / WHX.length,
    to = 360 * 6 - k * a + (Math.random() - 0.5) * a * 0.7;
  whRot = Math.ceil(whRot / 360) * 360 + to;
  $('whl').style.transform = `rotate(${whRot}deg)`;
  let t = 0;
  const tk = () => {
    if (!whBusy) return;
    sfx('tick');
    t++;
    if (t < 34) setTimeout(tk, 45 + t * t * 0.32);
  };
  tk();
  setTimeout(() => {
    whBusy = false;
    sfx(it ? 'gold' : 'win');
    burst($('whl'), w[3], 26);
    toast(`🎡 ${txt}!`, 2400);
    if (it) it.r === 4 ? showcase(it, 0) : showItem(it, 'inv');
    renderTop();
    if (pane === 'ev') evRender();
    evDot();
  }, 4300);
});
const ICONS = ['', '❄️', '🎅', '🎄', '⛄', '🦌', '🔥', '🐐', '⚡', '👾', '🍀', '🦈'];
/* --- skrzynka dnia i list gończy --- */
let dcC = null,
  dcI = -1;
function dayCase() {
  if (!D) return null;
  const t = evDay();
  if (dcC === t) return D.cases[dcI];
  const L = D.cases
    .map((c, i) => ({ c, i }))
    .filter((x) => kindOf(x.c) === 'case' && x.c.rare.length && x.c.price < 12)
    .sort((a, b) => (a.c.name < b.c.name ? -1 : 1));
  // bez skrzynek, na których z rabatem dałoby się zarabiać w kółko
  const ev = (c) =>
    [0, 1, 2, 3, 4].reduce((a, r) => {
      const l = r === 4 ? c.rare : c.items.filter((n) => D.skins[n].r === r);
      return a + (l.length ? ((ODDS[r] / 100) * l.reduce((s, n) => s + expPrice(n, false), 0)) / l.length : 0);
    }, 0);
  const r = rng(hash('dc' + t));
  for (let k = 0; k < 60 && L.length; k++) {
    const x = L.splice(Math.floor(r() * L.length), 1)[0];
    if (ev(x.c) <= (x.c.price + keyOf(x.c)) * 0.7 * 0.85) {
      dcC = t;
      dcI = x.i;
      return x.c;
    }
  }
  dcC = t;
  dcI = -1;
  return null;
}
const isDay = (c) => !!c && D && dayCase() === c;
const HW = [
  'AK-47',
  'AWP',
  'M4A4',
  'M4A1-S',
  'Desert Eagle',
  'USP-S',
  'Glock-18',
  'P250',
  'MP9',
  'MAC-10',
  'UMP-45',
  'P90',
  'FAMAS',
  'Galil AR',
  'SSG 08',
  'Five-SeveN',
  'Tec-9',
  'MP7',
  'Nova',
  'XM1014',
];
const HT = [
  { t: 'dowolny skin', f: () => true, sf: 20, m: 4 },
  { t: 'Restricted lub lepszy', f: (i) => RK(i.r) >= 3, sf: 50, m: 10 },
  { t: 'Classified lub lepszy', f: (i) => RK(i.r) >= 4, sf: 130, m: 30 },
];
const huntL = () => {
  const r = rng(hash('hunt' + evDay())),
    p = HW.slice();
  return HT.map((t) => ({ w: p.splice(Math.floor(r() * p.length), 1)[0], ...t }));
};
function huntChk(it) {
  if (!it || it.sv || !it.n) return;
  const e = evS(),
    t = evDay();
  if (e.hunt.d !== t) e.hunt = { d: t };
  huntL().forEach((h, k) => {
    if (e.hunt[k] || !it.n.startsWith(h.w + ' | ') || !h.f(it)) return;
    e.hunt[k] = 1;
    const c = r2(evM() * h.m);
    addMoney(c);
    if (evOn()) e.sf += h.sf;
    setTimeout(
      () => {
        sfx('gold');
        toast(`🎯 List gończy: ${h.w}! +${fm(c)}${evOn() ? ` · +${h.sf} ❄️` : ''}`, 3500);
        if (pane === 'ev') evRender();
      },
      spinning ? 3200 : 300,
    );
  });
}
function dayRender() {
  const c = dayCase(),
    e = evS(),
    t = evDay();
  $('dayBox').innerHTML = c
    ? `<img src="${esc(IMG(c.img))}" alt=""><div><b>${esc(c.name)}</b><small>−30% ceny · otwarta dla wszystkich, nawet bez odblokowania · 2× XP${evOn() ? ' i śnieżynki' : ''}</small><span><s>${fm(c.price + keyOf(c))}</s> <b>${fm((c.price + keyOf(c)) * 0.7)}</b></span></div><button class="btn" id="dayGo">Otwieraj</button>`
    : '<p class="mute">Dziś bez skrzynki dnia.</p>';
  $('huntL').innerHTML = huntL()
    .map((h, k) => {
      const ok = e.hunt.d === t && e.hunt[k];
      return `<div class="mi${ok ? ' claimed' : ''}"><i>${['🥉', '🥈', '🥇'][k]}</i><div><b>${h.w} – ${h.t}</b><span class="mute">wylosuj ze skrzynki · ${fm(evM() * h.m)}${evOn() ? ` + ${h.sf} ❄️` : ''}</span></div>${ok ? '<span class="mute">✓ złapany</span>' : ''}</div>`;
    })
    .join('');
}
$('dayBox').addEventListener('click', (e) => {
  if (!e.target.closest('#dayGo') || spinning) return;
  const c = dayCase();
  if (!c) return;
  document.querySelector('#rail [data-p=cases]').click();
  ckind = 'case';
  document.querySelectorAll('#caseTabs button').forEach((x) => x.classList.toggle('on', x.dataset.k === 'case'));
  openView(D.cases.indexOf(c));
});
/* --- całość --- */
let evTab = 'whl';
function evBon() {
  const h = hhInfo(),
    e = evS(),
    o = evMates(),
    L = (t) => {
      const m = Math.ceil((t - Date.now()) / 6e4);
      return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : m + ' min';
    };
  const B = [
    [
      h.on,
      `Happy Hour: 2× kasa i XP`,
      h.on ? `jeszcze ${L(Date.now() + h.left)}` : h.done ? 'jutro od 19 (weekend od 18)' : `dziś ${h.a}:00–${h.b}:00`,
    ],
    [
      o.length > 0,
      `Razem raźniej: +${Math.min(5, o.length) * 10}%`,
      o.length ? `online: ${o.map((p) => esc(p.nick)).join(', ')}` : '+10% kasy i XP za każdego znajomego online',
    ],
    [evLag(), 'Pościg: +50% XP', 'gdy masz poziom poniżej 40% lidera'],
    [e.fxp > Date.now(), 'Eliksir: +100% XP', e.fxp > Date.now() ? L(e.fxp) : 'z koła fortuny'],
    [e.rush > Date.now(), 'Turbo: +200% kasy', e.rush > Date.now() ? L(e.rush) : 'po prestiżu'],
  ];
  $('evBon').innerHTML = B.map((b) => `<span class="${b[0] ? 'on' : ''}"><b>${b[1]}</b><small>${b[2]}</small></span>`).join('');
}
function evRender() {
  if (!D) return;
  evTop();
  evBon();
  document.querySelectorAll('#evTabs [data-et]').forEach((b) => b.classList.toggle('on', b.dataset.et === evTab));
  ['whl', 'day'].forEach((k) => ($('et-' + k).hidden = k !== evTab));
  ({ whl: whRender, day: dayRender })[evTab]();
}
$('evTabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-et]');
  if (!b) return;
  evTab = b.dataset.et;
  evRender();
});
const evDot = () => {
  const w = whFree() > 0;
  $('evDot').classList.toggle('on', w);
  document.querySelectorAll('#evTabs [data-et]').forEach((x) => x.classList.toggle('has', x.dataset.et === 'whl' && w));
};
let hhWas = null;
every(1000, () => {
  evTop();
  const h = hhInfo().on;
  if (hhWas === false && h) {
    toast('⚡ HAPPY HOUR! 2× kasa i XP – wołaj ekipę!', 5000);
    sfx('gold');
  }
  hhWas = h;
  if (pane === 'ev' && !whBusy && !spinning) {
    evBon();
    if (evTab === 'whl') whInfo();
  }
});
every(5000, () => {
  if (!D || G.away) return;
  evDot();
});
/* --- Miny --- */
const mn = { on: false, bet: 0, n: 3, b: [], o: [] };
const mnX = (k, m = mn.n) => {
  let x = 0.97;
  for (let i = 0; i < k; i++) x *= (25 - i) / (25 - m - i);
  return k ? x : 1;
};
function mnRender() {
  const k = mn.o.length;
  $('mnG').innerHTML = Array.from({ length: 25 }, (_, i) => {
    const op = mn.o.includes(i),
      bm = !mn.on && mn.b.includes(i);
    return `<button data-mn="${i}" class="${op ? 'gem' : bm ? 'bomb' + (mn.hit === i ? ' hit' : '') : ''}" ${mn.on && !op ? '' : 'disabled'} aria-label="pole ${i + 1}">${op ? '💎' : bm ? '💣' : ''}</button>`;
  }).join('');
  $('mnGo').textContent = mn.on
    ? k
      ? `Wypłać ${fm(mn.bet * mnX(k))} (${mnX(k).toFixed(2)}×)`
      : 'Odkryj pierwsze pole'
    : 'Postaw';
  $('mnGo').disabled = mn.on && !k;
  $('mnGo').classList.toggle('green', mn.on);
  $('mnNx').textContent = mn.on
    ? 25 - mn.n - k > 0
      ? `Następny 💎: ${mnX(k + 1).toFixed(2)}× · szansa ${Math.round(((25 - mn.n - k) / (25 - k)) * 100)}%`
      : ''
    : `Pierwszy 💎: ${mnX(1, +$('mnN').value).toFixed(2)}× · trzy: ${mnX(3, +$('mnN').value).toFixed(2)}×`;
  $('mnN').disabled = $('mnBet').disabled = mn.on;
}
function mnEnd(w) {
  mn.on = false;
  const box = $('mnG');
  if (w) {
    const v = r2(mn.bet * mnX(mn.o.length) * (1 + 0.006 * sk('h3')));
    addMoney(v);
    S.st.casOut = r2(S.st.casOut + v);
    hist('💣', `Miny: wypłata ${mnX(mn.o.length).toFixed(2)}×`, v - mn.bet);
    if (v > mn.bet) mis('cwin');
    sfx('win');
    flashEl(box, true);
    burst(box, '#6fd08c');
    toast(`💎 +${fm(v)}`);
    if (mnX(mn.o.length) >= 10 && v >= 5) announce(`💣 Miny ${mnX(mn.o.length).toFixed(2)}× (+${fm(v)})`, 3, v);
  } else {
    hist('💣', 'Miny: wybuch', -mn.bet);
    insure(mn.bet);
    sfx('boom');
    flashEl(box, false);
    if (mn.bet >= 250) announce(`💣 Wszedł na minę: −${fm(mn.bet)}`, 5, mn.bet);
  }
  renderTop();
  save();
  mnRender();
}
$('mnGo').addEventListener('click', () => {
  if (mn.on) {
    if (mn.o.length) mnEnd(true);
    return;
  }
  const bet = r2(+$('mnBet').value);
  if (!(bet >= 0.01)) {
    toast('Podaj stawkę');
    return;
  }
  if (!pay(bet)) {
    toast('Za mało kasy');
    return;
  }
  mn.bet = bet;
  mn.n = +$('mnN').value;
  mn.o = [];
  mn.hit = null;
  const p = Array.from({ length: 25 }, (_, i) => i);
  mn.b = [];
  while (mn.b.length < mn.n) mn.b.push(p.splice(Math.floor(Math.random() * p.length), 1)[0]);
  mn.on = true;
  S.st.bets++;
  betXp(bet);
  renderTop();
  save();
  mnRender();
});
$('mnG').addEventListener('click', (e) => {
  const b = e.target.closest('[data-mn]');
  if (!b || !mn.on) return;
  const i = +b.dataset.mn;
  if (mn.o.includes(i)) return;
  if (mn.b.includes(i)) {
    mn.hit = i;
    mnEnd(false);
    return;
  }
  mn.o.push(i);
  sfx('drop');
  if (mn.o.length >= 25 - mn.n || mnX(mn.o.length) >= 1000) mnEnd(true);
  else mnRender();
});
$('mnN').addEventListener('change', mnRender);
mnRender();
/* --- co nowego + paczka na start --- */
const pnOpen = () => {
  $('m-pn').classList.add('on');
  $('pnBody').scrollTop = 0;
};
let pnSeen = false;
pnSeen = lsGet('casepersec-pn') === PNV;
$('pnBtn').addEventListener('click', pnOpen);
$('pnOk').addEventListener('click', () => {
  $('m-pn').classList.remove('on');
  pnSeen = true;
  lsSet('casepersec-pn', PNV);
});
let rdyAt = 0;
every(1500, () => {
  if (!D || G.away || !S.nick || !G.login || !G.synced || gateOn) {
    rdyAt = 0;
    return;
  }
  if (!rdyAt) rdyAt = Date.now();
  if (Date.now() - rdyAt < 4000 || spinning || document.querySelector('.modal.on')) return;
  if (!pnSeen) {
    pnOpen();
    return;
  }
  const e = evS(),
    n = Date.now();
  if (!e.bye) {
    e.bye = 1;
    const sf = e.sf | 0,
      c = r2((sf * evM()) / 12);
    if (c > 0) addMoney(c);
    e.sf = 0;
    const it = evGift('kn');
    save();
    renderTop();
    sfx('gold');
    msg(
      '🎁',
      'Koniec eventu',
      `Nóż z Wigilii dostajesz od razu: ${fullName(it)} (${fm(it.v0)}).${sf ? ` ${nf(sf)} śnieżynek zamieniło się na ${fm(c)}.` : ''}`,
    );
    return;
  }
  if (!e.wb) {
    e.wb = 1;
    e.vis = n;
    const c = r2(Math.max(100, Math.min(5000, worth() * 0.08 + evM() * 15)));
    addMoney(c);
    e.fs += 3;
    e.fxp = n + 36e5;
    if (S.pres) e.rush = n + 864e5;
    const it = evGift('cov');
    save();
    renderTop();
    sfx('gold');
    burst($('money'), '#f2a900');
    msg(
      '🎁',
      'Paczka na powrót!',
      `${fm(c)}, 3 dodatkowe spiny kołem, 2× XP przez godzinę i ${fullName(it)} (${fm(it.v0)}).${S.pres ? ' Do tego Turbo: +200% kasy z kliku przez 24 h za twój prestiż.' : ''} Koło czeka w zakładce Dziś.`,
    );
    evDot();
    return;
  }
  if (e.vis && n - e.vis > 1728e5) {
    const dn = Math.min(7, Math.floor((n - e.vis) / 864e5)),
      c = r2(evM() * 6 * dn);
    e.vis = n;
    addMoney(c);
    e.fs += 2;
    e.fxp = Math.max(n, e.fxp || 0) + 36e5;
    save();
    renderTop();
    msg(
      '👋',
      'Dobrze cię widzieć!',
      `Nie było cię ${dn}${dn === 7 ? '+' : ''} dni. Na rozgrzewkę: ${fm(c)}, 2 spiny kołem i 2× XP przez godzinę.`,
    );
    return;
  }
  if (!e.vis || n - e.vis > 6e5) e.vis = n;
});
