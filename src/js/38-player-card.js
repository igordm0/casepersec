/* ===== profil gracza: najlepsze skiny + osiągnięcia ===== */
function plTopHTML(p) {
  const t = p.top || [];
  if (!t.length) return '<p class="mute">Brak skinów w ekwipunku (albo gracz nie grał jeszcze w nowej wersji).</p>';
  return (
    '<div class="pltop">' +
    t
      .map(
        (i) =>
          `<div style="--rc:${RC[i.r] || RC[0]}"><img src="${esc(imgOf(i.n))}" alt="" loading="lazy"><small>${i.st ? '<span class="st">ST</span> ' : ''}${i.sv ? '<span class="sv">SV</span> ' : ''}${esc(i.n)}${i.w && i.w !== 'V' ? ' (' + esc(i.w) + ')' : ''}</small><b>${fm(i.v)}</b>${srcTag(i)}</div>`,
      )
      .join('') +
    '</div>'
  );
}
function plAchHTML(p) {
  const a = p.achs || [];
  if (!a.length) return '<p class="mute">Brak osiągnięć do pokazania.</p>';
  const H = new Set(a);
  const out = [];
  FAM.forEach(([k, ico, nm, desc, get, goals]) => {
    let top = -1;
    goals.forEach((g, i) => {
      if (H.has(`t_${k}${i}`)) top = i;
    });
    if (top >= 0)
      out.push(
        `<span class="${top === goals.length - 1 ? 'mx' : ''}" title="${esc(nm)} ${ROM[top]} – ${top + 1}/${goals.length}">${ico}<small>${esc(nm)} <b>${ROM[top]}</b></small></span>`,
      );
  });
  let rk = 0;
  RANKS.forEach((r, i) => {
    if (i && H.has('rk' + i)) rk = i;
  });
  if (rk) out.push(`<span title="Najwyższa ranga">🎖️<small>${esc(RANKS[rk][0])}</small></span>`);
  ACH.filter((x) => !x[0].startsWith('t_') && !/^rk\d/.test(x[0]) && H.has(x[0])).forEach((x) =>
    out.push(`<span title="${esc(x[3])}">${x[1]}<small>${esc(x[2])}</small></span>`),
  );
  return `<p class="mute" style="margin:0 0 6px">${a.length}/${ACH.length} osiągnięć · pokazane najwyższe poziomy</p><div class="plach">${out.join('')}</div>`;
}
