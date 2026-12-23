/* ===== ranking i feed ===== */
const G = (window.G = {
  RID: RESET_ID,
  uid: null,
  rank: null,
  feed: null,
  net: null,
  S: () => JSON.parse(JSON.stringify(S)),
  worth: () => worth(),
});
G.loadRev = S.rev || 0;
G.stats = myStats;
G.setCustom = (l) => {
  CUSTRAW = l || [];
  applyCustom();
};
G.setBattles = (l) => {
  const old = {};
  BTL.forEach((x) => (old[x.id] = x));
  BTL = (l || []).map((x) => {
    const o = old[x.id];
    if (o && o._r && o.seed === x.seed && JSON.stringify(o.slots) === JSON.stringify(x.slots)) x._r = o._r;
    return x;
  });
  btCheck();
  if (pane === 'casino' && ctab === 'bt') btRender();
};
G.setRou = (d) => {
  rouDoc = d;
  if (pane === 'casino' && ctab === 'rou') rRender();
};
G.setJack = (m) => {
  for (const k in m) JDOC[k] = m[k];
  if (pane === 'casino' && ctab === 'jack') jRender();
};
const localFeed = [];
function announce(name, r, v) {
  const e = {
    at: Date.now(),
    nick: S.nick || 'Ty',
    name: String(name).slice(0, 60),
    r: Math.max(0, Math.min(5, r | 0)),
    v: r2(v),
  };
  if (G.net) G.net.drop(e);
  else {
    localFeed.unshift(e);
    localFeed.length = Math.min(localFeed.length, 20);
    renderFeed();
  }
}
G.setRank = (l) => {
  G.rank = l;
  $('net').textContent = '🟢 Online';
  if (pane === 'rank') renderRank();
  try {
    seasonClaim();
  } catch (e) {
    report('ranking', e);
  }
};
G.setFeed = (l) => {
  G.feed = l;
  renderFeed();
};
G.txMsg = (e, d) =>
  e && (e.code === 'resource-exhausted' || /exhaust|quota/i.test(e.message || ''))
    ? '⚠️ Serwer gry chwilowo przeciążony – spróbuj za chwilę'
    : e && e.code === 'unavailable'
      ? '⚠️ Brak połączenia z serwerem'
      : d;
G.netErr = (e) => {
  report('sieć', e);
  $('net').textContent = '⚪ Offline – ranking pokaże się po połączeniu z internetem';
};
let rSort = 'cd';
const RSORT = {
  cd: ['Skompletowane', (p) => p.st?.cd || 0, (v) => String(v)],
  wk: ['Sezon', (p) => (p.wk === weekId() ? +p.ws || 0 : 0), fm],
  worth: ['Wartość konta', (p) => p.worth, fm],
  o: ['Skrzynki', (p) => p.st?.o ?? p.opened ?? 0, nf],
  kn: ['★ noże', (p) => p.st?.kn || 0, nf],
  md: ['Maks bez ★', (p) => p.st?.md || 0, nf],
  lvl: ['Poziom', (p) => +p.lvl || 0, (v) => 'poz. ' + v],
  ac: ['Osiągnięcia', (p) => p.st?.ac || 0, nf],
  bv: ['Najlepszy drop', (p) => p.best || 0, fm],
};
let rankList = [];
function renderRank() {
  const me = Object.assign(
    {
      id: G.uid,
      nick: S.nick || 'Ty',
      worth: worth(),
      lvl: S.lvl,
      opened: S.opened,
      best: S.best ? S.best.v : 0,
      bestName: S.best ? S.best.name : '',
      st: myStats(),
    },
    G.pub(),
  );
  $('rankInfo').innerHTML = rSort === 'wk' ? seasonInfo() : '';
  const list = (G.rank || []).filter((p) => p.id !== G.uid);
  list.push(me);
  const [, get, f] = RSORT[rSort];
  list.sort((a, b) => get(b) - get(a));
  rankList = list;
  $('rankSort').innerHTML = Object.entries(RSORT)
    .map(([k, [l]]) => `<button class="ghost${k === rSort ? ' on' : ''}" data-rs="${k}">${l}</button>`)
    .join('');
  {
    const P = list.slice(0, 3),
      ord = [1, 0, 2],
      PC = ['#f0b93a', '#c9d1dc', '#d08a4e'];
    $('podium').innerHTML =
      P.length >= 2
        ? ord
            .filter((k) => P[k])
            .map((k) => {
              const p = P[k];
              return `<div class="pd p${k + 1}" style="--pc:${PC[k]}" data-pi="${k}"><span class="pm">${['🥇', '🥈', '🥉'][k]}</span><b>${esc(p.nick)}${crown(p)}</b><em>${f(get(p))}</em><div class="ps">${k + 1}</div></div>`;
            })
            .join('')
        : '';
  }
  $('rank').innerHTML = list
    .map(
      (p, i) =>
        `<div class="rrow${p.id === G.uid ? ' me' : ''}" data-pi="${i}"><span class="pos">${i + 1}</span><span>${medal(p)}${esc(p.nick)}${p.st && p.st.ch ? `<span class="chf" title="Anty-cheat: ${esc(p.st.cl || '')}">🚨${p.st.ch}</span>` : ''}${badge((p.st && p.st.cd) || 0)}${p.id === G.uid ? ' <span class="mute">(ty)</span>' : ''}${rSort !== 'cd' ? `<i class="cdchip">kolekcje ${p.st?.cd || 0}</i>` : ''}</span><b>${f(get(p))}${rSort === 'bv' && (p.bestName || p.st?.bn) ? `<small class="mute" style="display:block;font:400 11px system-ui;max-width:180px;overflow:hidden;text-overflow:ellipsis">${esc(p.st?.bn || p.bestName)}</small>` : ''}</b></div>`,
    )
    .join('');
}
