/* ===== warianty i ceny stanów ===== */
function wearRows(n) {
  const sk = D.skins[n];
  if (isNW(n)) return [[isSt(n) ? 'Naklejka' : 'Vanilla', '—', sk.p.V, sk.s && sk.s.V]];
  return WORD.map((w, i) => [w, i])
    .filter(([w, i]) => WLO[i] < sk.max && WHI[i] > sk.min)
    .map(([w, i]) => [
      WFULL[w] + ' (' + w + ')',
      `${Math.max(WLO[i], sk.min).toFixed(2)}–${Math.min(WHI[i], sk.max).toFixed(2)}`,
      sk.p[w],
      sk.s ? sk.s[w] : sk.v ? sk.v[w] : null,
    ]);
}
function showSkinVar(n, fromRare) {
  const sk = D.skins[n];
  $('varT').textContent = n;
  $('varBack').hidden = !fromRare;
  const rows = wearRows(n);
  $('varB').innerHTML =
    `<div class="vhead"><img src="${esc(IMG(sk.img))}" alt=""><div><b style="color:${RC[sk.r]}">${RN[sk.r]}</b><div class="mute">${isNW(n) ? (isSt(n) ? 'Naklejka – bez stanu zużycia' : 'Vanilla – bez floata') : `Zakres floata: ${sk.min.toFixed(2)}–${sk.max.toFixed(2)}`}${sk.st ? ' · dostępny StatTrak™' : ''}</div></div></div>
  <table class="vt"><tr><th>Stan</th><th>Float</th><th style="text-align:right">Cena</th>${sk.st || sk.v ? `<th style="text-align:right">${sk.st ? 'StatTrak™' : 'Souvenir'}</th>` : ''}</tr>${rows.map((r) => `<tr><td>${r[0]}</td><td class="mute">${r[1]}</td><td class="n">${r[2] != null ? fm(r[2]) : '—'}</td>${sk.st || sk.v ? `<td class="n ${sk.st ? 'st' : 'sv'}">${r[3] != null ? fm(r[3]) : '—'}</td>` : ''}</tr>`).join('')}</table>
  <p class="mute" style="margin:8px 0 0">„—” oznacza, że nikt teraz nie wystawia tego stanu na rynku – w grze cena liczy się wtedy z najbliższego stanu.</p>`;
  $('m-var').classList.add('on');
}
function showRareVar() {
  const cs = D.cases[cur];
  $('varT').textContent = `★ Rzadkie przedmioty – ${cs.name}`;
  $('varBack').hidden = true;
  const list = cs.rare
    .map((n) => {
      const v = Object.values(D.skins[n].p);
      return { n, lo: v.length ? Math.min(...v) : null, hi: v.length ? Math.max(...v) : null };
    })
    .sort((a, b) => (b.hi || 0) - (a.hi || 0));
  $('varB').innerHTML =
    `<p class="mute" style="margin:0 0 8px">${cs.rare.length} wariantów, każdy z równą szansą w ramach 0,26%. Dotknij, żeby zobaczyć ceny stanów.</p><div class="vlist">${list.map((x) => `<button data-vn="${esc(x.n)}"><img src="${esc(imgOf(x.n))}" alt="" loading="lazy"><b>${esc(x.n.replace('★ ', ''))}</b><span class="mute">${x.lo != null ? (x.lo === x.hi ? fm(x.lo) : fm(x.lo) + ' – ' + fm(x.hi)) : 'brak ceny'}</span></button>`).join('')}</div>`;
  $('m-var').classList.add('on');
}
$('contents').addEventListener('click', (e) => {
  const el = e.target.closest('[data-var]');
  if (!el || !D) return;
  el.dataset.var === '__rare' ? showRareVar() : showSkinVar(el.dataset.var, false);
});
$('varB').addEventListener('click', (e) => {
  const b = e.target.closest('[data-vn]');
  if (b) showSkinVar(b.dataset.vn, true);
});
$('varBack').addEventListener('click', showRareVar);
$('varX').addEventListener('click', () => $('m-var').classList.remove('on'));
