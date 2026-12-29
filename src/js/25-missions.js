/* ===== misje ===== */
const hash = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const MP = [
  ['open', '📦', (g) => `Otwórz ${g} skrzynek lub kapsuł`, [10, 25]],
  ['openSt', '🏷️', (g) => `Otwórz ${g} kapsuł z naklejkami`, [3, 8]],
  ['x5', '🎁', (g) => `Otwórz ${g}× pięć skrzynek naraz`, [1, 3]],
  ['pink', '💗', (g) => `Wylosuj ${g}× skina Classified lub lepszego`, [1, 2]],
  ['click', '👆', (g) => `Stuknij w skrzynkę ${g} razy`, [300, 800]],
  ['sell', '💵', (g) => `Sprzedaj skiny za łącznie ${fm(g)}`, 'sell'],
  ['crash2', '🚀', (g) => `Wypłać crash przy ×2 lub więcej (${g}×)`, [2, 4]],
  ['rou', '🎡', (g) => `Zagraj ${g} razy w ruletkę`, [3, 8]],
  ['jack', '💰', (g) => `Zagraj ${g} rundy jackpota`, [1, 3]],
  ['con', '📜', (g) => `Podpisz kontrakt (${g}×)`, [1, 2]],
  ['upg', '⬆️', (g) => `Spróbuj upgrade'u (${g}×)`, [2, 5]],
  ['cwin', '🍀', (g) => `Wygraj ${g} razy w kasynie`, [3, 6]],
  ['tr', '🔪', (g) => `Zrób ${g} udane wymiany w Drodze do noża`, [3, 6]],
  ['mk', '📈', (g) => `Kup lub sprzedaj ${g} skiny na rynku`, [2, 5]],
];
const WP = [
  ['open', '📦', (g) => `Otwórz ${g} skrzynek lub kapsuł`, [120, 200]],
  ['con', '📜', (g) => `Podpisz ${g} kontraktów`, [6, 10]],
  ['cwin', '🍀', (g) => `Wygraj ${g} razy w kasynie`, [20, 30]],
  ['pink', '💗', (g) => `Wylosuj ${g} skinów Classified lub lepszych`, [6, 10]],
  ['tr', '🔪', (g) => `Zrób ${g} udanych wymian w Drodze do noża`, [20, 35]],
];
const MTXT = (m, week) => ((week ? WP : MP).find((x) => x[0] === m.id) || MP.find((x) => x[0] === m.id))[2](m.goal);
function weekId() {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  return dstr(t);
}
function mkMis(pool, seed, n, frac, cash) {
  const r = rng(hash(seed)),
    p = pool.slice(),
    out = [];
  while (out.length < n && p.length) {
    const [id, ico, , g] = p.splice(Math.floor(r() * p.length), 1)[0];
    const gr = r();
    out.push({
      id,
      ico,
      goal: g === 'sell' ? Math.max(5, Math.round(Math.max(worth(), 20) * 0.1)) : Math.round(g[0] + gr * (g[1] - g[0])),
      prog: 0,
      xp: Math.round(need(S.lvl) * frac),
      cash,
      done: false,
      cl: false,
    });
  }
  return out;
}
const misSlot = () => {
  const n = new Date();
  return dstr(n) + '-' + Math.floor(n.getHours() / 2);
};
const misF = (id) =>
  ['open', 'openSt', 'click', 'rou', 'upg', 'cwin', 'crash2'].includes(id) ? misGM() : Math.min(1.5, misGM());
const misGM = () => Math.min(2.5, 1 + (S.lvl - 1) * 0.025 + myR() * 0.03);
function newMis() {
  if (!D) return;
  const t = misSlot(),
    w = weekId();
  let ch = false;
  if (!S.mis) S.mis = {};
  if (S.mis.day !== t) {
    S.mis.day = t;
    S.mis.d = mkMis(MP, 'd' + t, 3, 0.3, 0);
    ch = true;
  }
  if (S.mis.week !== w) {
    S.mis.week = w;
    S.mis.w = mkMis(WP, 'w' + w, 1, 1.5, 0);
    ch = true;
  }
  (S.mis.d || []).forEach((m) => {
    if (m.v !== 5) {
      m.v = 5;
      const rb = 1 + myR() * 0.04;
      m.cash = r2((4 + S.lvl * 1.1) * rb);
      m.xp = Math.round(need(S.lvl) * 0.18 * rb);
      m.tok = 0;
      if (m.id !== 'sell' && !m.gs) {
        m.goal = Math.max(1, Math.round(m.goal * misF(m.id)));
        m.gs = 1;
        m.prog = Math.min(m.prog, m.goal);
        m.done = m.done && m.prog >= m.goal;
      }
      ch = true;
    }
  });
  (S.mis.w || []).forEach((m) => {
    if (m.v !== 4) {
      m.v = 4;
      const rb = 1 + myR() * 0.04;
      m.cash = r2((45 + S.lvl * 14) * rb);
      m.xp = Math.round(need(S.lvl) * 1.8 * rb);
      m.tok = 0;
      if (m.id !== 'sell' && !m.gs) {
        m.goal = Math.max(1, Math.round(m.goal * misF(m.id)));
        m.gs = 1;
        m.prog = Math.min(m.prog, m.goal);
      }
      ch = true;
    }
  });
  if (ch) {
    save();
    if (pane === 'mis') renderMis();
  }
  misDot();
}
function mis(id, amt = 1) {
  if (!S.mis || !S.mis.d) return;
  [...S.mis.d, ...(S.mis.w || [])].forEach((m) => {
    if (m.id !== id || m.done) return;
    m.prog = Math.min(m.goal, m.prog + amt);
    if (m.prog >= m.goal) {
      m.done = true;
      toast(`🎯 Misja wykonana: ${MTXT(m, S.mis.w.includes(m))} – odbierz w zakładce Misje`, 3200);
      misDot();
    }
  });
  if (pane === 'mis') renderMis();
}
const misDot = () => {
  const any =
    (S.mis && [...(S.mis.d || []), ...(S.mis.w || [])].some((m) => m.done && !m.cl)) ||
    (D && D.cases.some((c) => c.kind !== 'custom' && !S.cdone[c.name] && collProg(c).done));
  $('misDot').classList.toggle('on', !!any);
};
function misRow(m, k, week) {
  const pct = Math.min(100, (m.prog / m.goal) * 100),
    pg = m.id === 'sell' ? `${fm(m.prog)} / ${fm(m.goal)}` : `${Math.floor(m.prog)} / ${m.goal}`;
  return `<div class="mi${m.done ? ' done' : ''}${m.cl ? ' claimed' : ''}"><i>${m.ico}</i><div><b>${MTXT(m, week)}</b><span class="mute">${pg} · nagroda ${m.xp} XP + ${fm(m.cash)}${m.tok ? ` + 🎟️×${m.tok}` : ''}</span><div class="mbar"><span style="width:${pct}%"></span></div></div>${m.cl ? '<span class="mute">✓ odebrane</span>' : m.done ? `<button class="btn green" data-mc="${week ? 'w' : 'd'}${k}">Odbierz</button>` : ''}</div>`;
}
function renderMis() {
  newMis();
  if (!S.mis || !S.mis.d) {
    $('misDay').innerHTML = '<div class="empty">Ładowanie…</div>';
    return;
  }
  $('misDay').innerHTML = S.mis.d.map((m, k) => misRow(m, k, false)).join('');
  $('misWeek').innerHTML = S.mis.w.map((m, k) => misRow(m, k, true)).join('');
  const n = new Date(),
    mid = new Date(n.getFullYear(), n.getMonth(), n.getDate(), Math.floor(n.getHours() / 2) * 2 + 2),
    left = mid - n;
  $('misReset').textContent = `nowe za ${Math.floor(left / 36e5)} h ${Math.floor((left % 36e5) / 6e4)} min`;
  const ri = myR();
  $('misRank').innerHTML =
    `<div class="mute">Twoja ranga</div><div style="margin:4px 0">${badge(cdN(), true)}</div><div class="xpbar" style="width:100%;height:8px"><i style="width:${ri < 17 ? Math.min(100, ((cdN() - RK_T[ri]) / (RK_T[ri + 1] - RK_T[ri])) * 100) : 100}%"></i></div><div class="mute" style="margin-top:4px">${ri < 17 ? `${RANKS[ri + 1][0]} przy ${RK_T[ri + 1]} skompletowanych (masz ${cdN()})` : 'Masz Global Elite!'} · ranga rośnie za kompletowanie kolekcji</div>`;
  renderColl();
  misDot();
}
document.querySelector('#p-mis').addEventListener('click', (e) => {
  const cc = e.target.closest('[data-cc]');
  if (cc) {
    const cs = D.cases.find((c) => c.name === cc.dataset.cc);
    if (!cs || S.cdone[cs.name] || !collProg(cs).done) return;
    const rw = collRew(cs);
    const r0 = myR(),
      u0 = D.cases.filter(unlocked).length;
    S.cdone[cs.name] = Date.now();
    setTimeout(() => {
      const nu = D.cases.filter(unlocked).length - u0,
        r1 = myR();
      if (r1 > r0) {
        const R = RANKS[r1];
        msg(
          '🎖️',
          `Awans: ${R[0]}!`,
          `Masz ${cdN()} skompletowanych pojemników.` +
            (nu ? ` Odblokowano ${nu} nowych do otwierania!` : '') +
            (r1 < 17 ? ` Następna ranga przy ${RK_T[r1 + 1]} skompletowanych.` : ' Global Elite – szczyt drabinki!'),
        );
        if (r1 >= 8) announce(`🎖️ Awans na ${R[0]}`, Math.min(4, Math.floor(r1 / 4)), 0);
      } else if (nu) toast(`🔓 Odblokowano ${nu} nowe pojemniki do otwierania!`, 3500);
      renderLvl();
      renderCases();
    }, 400);
    addMoney(rw.cash);
    addXp(rw.xp);
    sfAdd(60);
    S.tok = (S.tok | 0) + rw.tok;
    let g;
    SRCX = { k: 'coll' };
    if (rw.gift === 'kn') g = addInv(mkItem(rnd(cs.rare), null, Math.random() < 0.25));
    else {
      const top = Math.max(...cs.items.map((n) => RK(D.skins[n].r))),
        pool = cs.items.filter((n) => RK(D.skins[n].r) === top);
      g = addInv(mkItem(rnd(pool), null, false, kindOf(cs) === 'souvenir'));
    }
    SRCX = null;
    for (let k = 0; k < 16; k++) setTimeout(spark, k * 70);
    announce(`📚 Skompletował ${cs.name} → ${fullName(g)}`, Math.max(3, g.r === 4 ? 4 : 3), g.v0);
    msg('📚', `Kolekcja ${cs.name} skompletowana!`, `Nagroda: ${fm(rw.cash)} + ${rw.xp} XP + ${fullName(g)} (${fm(g.v0)})!`);
    save();
    renderTop();
    renderMis();
    return;
  }
  const b = e.target.closest('[data-mc]');
  if (!b) return;
  const m = (b.dataset.mc[0] === 'w' ? S.mis.w : S.mis.d)[+b.dataset.mc.slice(1)];
  if (!m || !m.done || m.cl) return;
  m.cl = true;
  S.st.misD++;
  sfAdd(b.dataset.mc[0] === 'w' ? 80 : 12);
  {
    const mb = 1 + 0.08 * sk('c4');
    m.cash = r2(m.cash * mb);
    m.xp = Math.round(m.xp * mb);
  }
  addMoney(m.cash);
  addXp(m.xp);
  if (m.tok) S.tok = (S.tok | 0) + m.tok;
  toast(`🎯 +${m.xp} XP i ${fm(m.cash)}${m.tok ? ` + 🎟️×${m.tok}` : ''}`);
  save();
  renderTop();
  renderMis();
});
every(60000, () => {
  newMis();
  if (pane === 'mis') renderMis();
});
