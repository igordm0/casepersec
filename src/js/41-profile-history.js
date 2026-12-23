/* ===== historia w profilu ===== */
function renderHist() {
  const H = S.hist || [];
  $('histL').innerHTML = H.length
    ? H.map((h) => {
        const m = Math.floor((Date.now() - h.t) / 6e4);
        return `<div class="hr"><i>${h.i}</i><span>${esc(h.x)}<small>${m < 1 ? 'teraz' : m < 60 ? m + ' min temu' : m < 1440 ? Math.floor(m / 60) + ' h temu' : Math.floor(m / 1440) + ' d temu'}</small></span><b style="color:${h.d > 0 ? 'var(--green)' : h.d < 0 ? 'var(--red)' : 'var(--label2)'}">${h.d > 0 ? '+' : h.d < 0 ? '−' : ''}${fm(Math.abs(h.d))}</b></div>`;
      }).join('')
    : '<p class="mute">Tu pojawią się twoje ostatnie dropy i zakłady.</p>';
  const sum = H.reduce((a, h) => a + h.d, 0);
  $('histSum').innerHTML = H.length
    ? `bilans: <b style="color:${sum >= 0 ? 'var(--green)' : 'var(--red)'}">${sum >= 0 ? '+' : '−'}${fm(Math.abs(sum))}</b>`
    : '';
}
$('sndBtn').classList.toggle('on', SND_ON);
$('sndBtn').addEventListener('click', () => setSnd(!SND_ON));
$('rankSort').addEventListener('click', (e) => {
  const b = e.target.closest('[data-rs]');
  if (!b) return;
  rSort = b.dataset.rs;
  renderRank();
});
$('rank').addEventListener('click', (e) => {
  const r = e.target.closest('[data-pi]');
  if (!r) return;
  const p = rankList[+r.dataset.pi];
  if (!p) return;
  $('plT').innerHTML =
    medal(p) +
    esc(p.nick) +
    badge((p.st && p.st.cd) || 0, true) +
    (p.lvl ? ` <span class="mute" style="font-size:14px">poz. ${p.lvl}</span>` : '');
  $('plSub').innerHTML =
    `Wartość konta ${fm(p.worth)}` +
    (p.st && p.st.ch
      ? `<br><b style="color:var(--red)">🚨 Anty-cheat wykrył nieuczciwą grę ${p.st.ch}× – ostatnio: ${esc(p.st.cl || '?')}</b>`
      : '');
  $('plGab').innerHTML =
    p.gab && p.gab.length ? gabHTML(p.gab, false) : '<p class="mute">Ten gracz nie ustawił jeszcze gabloty.</p>';
  $('plTop').innerHTML = plTopHTML(p);
  $('plAch').innerHTML = plAchHTML(p);
  $('plStats').innerHTML = p.st
    ? statsHTML(p.st)
    : '<p class="mute">Ten gracz nie ma jeszcze statystyk – pojawią się, gdy zagra w nowej wersji.</p>';
  $('plBt').hidden = !p.id || p.id === G.uid;
  $('plBt').dataset.id = p.id || '';
  $('m-player').classList.add('on');
});
$('plOk').addEventListener('click', () => $('m-player').classList.remove('on'));
$('plBt').addEventListener('click', () => {
  const id = $('plBt').dataset.id;
  $('m-player').classList.remove('on');
  btNew(id);
});
function renderFeed() {
  const l = G.feed || localFeed;
  const L = l.filter((f) => f.r !== 1);
  const isLoss = (f) => f.r === 5 && /^💀/.test(f.name),
    isAlert = (f) => f.r === 5 && !isLoss(f);
  const isCas = (f) => /^(🚀|🎡|🃏|💰)/.test(f.name);
  const col = (f) =>
    isLoss(f)
      ? 'var(--red)'
      : isAlert(f)
        ? 'var(--orange)'
        : isCas(f)
          ? 'var(--green)'
          : f.r === 4
            ? 'var(--gold)'
            : f.r === 3
              ? '#e05aa0'
              : RC[f.r] || RC[0];
  const vcol = (f) => (isLoss(f) ? 'var(--red)' : isAlert(f) ? 'var(--orange)' : 'var(--green)');
  const ago = (f) => {
    const ms = f.t && f.t.toMillis ? f.t.toMillis() : f.at;
    if (!ms) return '';
    const m = Math.floor((Date.now() - ms) / 6e4);
    return m < 1 ? 'teraz' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h';
  };
  const val = (f) => (!f.v ? '' : isLoss(f) ? `−${fm(f.v)}` : fm(f.v));
  const txt = (f) =>
    esc(
      f.name
        .replace(/^💀\s*/, '')
        .replace(/:?\s*−\$[\d\s,.]+$/, '')
        .replace(/\s*\(\+\$[\d\s,.]+\)$/, ''),
    );
  const row = (f) =>
    `<div class="${isLoss(f) ? 'loss' : isAlert(f) ? 'alert' : f.r === 4 ? 'gold' : ''}" style="--rc:${col(f)}"><span class="fi">${isLoss(f) ? '💀' : isAlert(f) ? '🚨' : f.r === 4 ? '★' : '●'}</span><span class="fn"><b>${esc(f.nick)}</b> ${txt(f)}<small>${ago(f)}</small></span><em class="v" style="color:${vcol(f)}">${val(f)}</em>${f.id ? rxHTML(f) : ''}</div>`;
  const wins = L.filter((f) => !isLoss(f) && !isAlert(f) && f.v),
    losses = L.filter(isLoss);
  const bw = wins.slice().sort((a, b) => b.v - a.v)[0],
    bl = losses.slice().sort((a, b) => b.v - a.v)[0];
  $('feedTop').innerHTML =
    (bl
      ? `<div class="fcard loss"><span>Największa przegrana</span><b>${esc(bl.nick)}</b><small>${txt(bl)}</small><em>−${fm(bl.v)}</em></div>`
      : '') +
    (bw
      ? `<div class="fcard win" style="--rc:var(--green)"><span>Największa wygrana</span><b>${esc(bw.nick)}</b><small>${txt(bw)}</small><em>${fm(bw.v)}</em></div>`
      : '');
  $('feed').innerHTML = L.length
    ? L.map((f) => row(f).replace('<div class=""', isCas(f) ? '<div class="cas"' : '<div class=""')).join('')
    : '<div style="--rc:var(--line)" class="mute">Na razie cisza…</div>';
  if (L[0])
    $('ticker').innerHTML =
      `<span style="color:${col(L[0])}">${isLoss(L[0]) ? '💀' : '🔔'}</span> ${esc(L[0].nick)}: ${txt(L[0])} <b style="color:${vcol(L[0])}">${val(L[0])}</b>`;
}
