/* ===== kolekcje: zbierz wszystkie skiny z pojemnika ===== */
function collProg(cs) {
  const total = cs.items.length + (cs.rare.length ? 1 : 0);
  const have = cs.items.filter((n) => S.got[n]).length + (cs.rare.length && cs.rare.some((n) => S.got[n]) ? 1 : 0);
  return { have, total, done: have >= total };
}
// nagroda rośnie stopniowo z każdą skompletowaną kolekcją (k = ile już masz)
const collRew = (cs) => {
  const t = cs.items.length + (cs.rare.length ? 1 : 0),
    k = Object.keys(S.cdone || {}).length;
  const sb = (1 + 0.08 * sk('c1')) * (1 + 0.25 * pk('p2'));
  return {
    cash: r2(Math.max(5, (cs.price + keyOf(cs)) * t * Math.min(2, 0.5 + 0.08 * k)) * sb),
    xp: Math.round(need(S.lvl) * Math.min(0.6, 0.08 + 0.03 * k) * sb),
    tok: 0,
    gift: cs.rare.length ? 'kn' : 'top',
    k,
  };
};
const giftTxt = (rw) => (rw.gift === 'kn' ? '★ nóż/rękawice z tej skrzynki' : '🎁 gwarantowany skin najwyższej rzadkości');
function checkColl(n) {
  D.cases.forEach((cs) => {
    if (cs.kind === 'custom' || S.cdone[cs.name] || !(cs.items.includes(n) || cs.rare.includes(n))) return;
    if (collProg(cs).done) toast(`📚 Kolekcja ${cs.name} skompletowana! Odbierz nagrodę w Misjach`, 3500);
  });
  misDot();
}
function renderColl() {
  if (!D) return;
  const list = D.cases
    .filter((c) => unlocked(c) && c.kind !== 'custom')
    .map((c) => ({ c, p: collProg(c) }))
    .sort((a, b) => (S.cdone[a.c.name] ? 1 : 0) - (S.cdone[b.c.name] ? 1 : 0) || b.p.have / b.p.total - a.p.have / a.p.total);
  $('misColl').innerHTML = list
    .map(({ c, p }) => {
      const rw = collRew(c),
        cl = S.cdone[c.name];
      return `<div class="mi${p.done ? ' done' : ''}${cl ? ' claimed' : ''}"><i><img src="${esc(IMG(c.img))}" alt="" style="width:34px;height:26px;object-fit:contain"></i><div><b>${esc(c.name)}</b><span class="mute">${p.have} / ${p.total} skinów · nagroda (${rw.k + 1}. kolekcja): ${fm(rw.cash)} + ${rw.xp} XP + ${giftTxt(rw)}</span><div class="mbar"><span style="width:${(p.have / p.total) * 100}%"></span></div></div>${cl ? '<span class="mute">✓ odebrane</span>' : p.done ? `<button class="btn green" data-cc="${esc(c.name)}">Odbierz</button>` : ''}</div>`;
    })
    .join('');
}
