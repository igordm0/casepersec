/* ===== sezon tygodniowy ===== */
const wkEnd = () => {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  t.setDate(t.getDate() - ((t.getDay() + 6) % 7) + 7);
  return t.getTime();
};
const wkScore = () => (S.wk && S.wk.id === weekId() ? Math.max(0, r2(worth() - S.wk.base)) : 0);
const MED = ['', '🥇', '🥈', '🥉'],
  SEAS_R = [null, [1, 0.25], [0.6, 0.15], [0.35, 0.1]];
const crown = (p) =>
  p && p.st && p.st.pr
    ? `<span class="crown" title="Prestiż ${p.st.pr | 0}">👑${p.st.pr > 1 ? '<sub>' + (p.st.pr | 0) + '</sub>' : ''}</span>`
    : '';
const medal = (p) =>
  (p && p.md && p.wk === weekId() && MED[p.md] ? `<span class="medal" title="Medal z zeszłego sezonu">${MED[p.md]}</span>` : '') +
  (p && p.st && p.st.ic && ICONS[p.st.ic] ? `<span class="nic">${ICONS[p.st.ic]}</span>` : '') +
  crown(p);
function seasonInfo() {
  const l = Math.max(0, wkEnd() - Date.now()),
    d = Math.floor(l / 864e5),
    h = Math.floor((l % 864e5) / 36e5);
  return `<div class="seas"><b>Sezon tygodniowy</b> · koniec za ${d ? d + ' d ' : ''}${h} h<br><span class="mute">Liczy się, o ile urosła wartość twojego konta od poniedziałku (teraz: <b style="color:var(--green)">${fm(wkScore())}</b>). Nagrody: 🥇 25% zarobku + 1 poziom XP · 🥈 15% + 60% XP · 🥉 10% + 35% XP, do tego medal przy nicku na cały tydzień.</span></div>`;
}
function seasonTick() {
  if (!D) return;
  const w = weekId();
  if (!S.wk || !S.wk.id) {
    S.wk = { id: w, base: r2(worth()) };
    save();
    return;
  }
  if (S.wk.id !== w) {
    const sc = Math.max(0, r2(worth() - S.wk.base));
    S.wk = { id: w, base: r2(worth()), prev: { id: S.wk.id, sc, paid: 0 } };
    save();
  }
  seasonClaim();
}
function seasonClaim() {
  const p = S.wk && S.wk.prev;
  if (!p || p.paid || !G.rank || !G.uid) return;
  const L = G.rank
    .filter((x) => x.id !== G.uid)
    .map((x) => (x.wk === p.id ? +x.ws || 0 : x.pw === p.id ? +x.pws || 0 : 0))
    .filter((v) => v > 0);
  const place = p.sc > 0 ? 1 + L.filter((v) => v > p.sc).length : 99;
  p.paid = 1;
  if (place <= 3) {
    const R = SEAS_R[place],
      xp = Math.round(need(S.lvl) * R[0]),
      cash = r2(Math.max(10, p.sc * R[1]));
    addMoney(cash);
    addXp(xp);
    S.medal = { m: place, w: weekId() };
    hist(MED[place], `Sezon: ${place}. miejsce`, cash);
    sfx('gold');
    msg(
      MED[place],
      `${place}. miejsce w sezonie!`,
      `W zeszłym tygodniu twoje konto urosło o ${fm(p.sc)}. Nagroda: ${fm(cash)} + ${xp} XP i medal ${MED[place]} przy nicku przez cały tydzień.`,
    );
    announce(`${MED[place]} ${place}. miejsce w sezonie (+${fm(p.sc)})`, place === 1 ? 4 : 3, cash);
  }
  save();
  renderTop();
  try {
    G.net && G.net.push(true);
  } catch (e) {
    report('season', e);
  }
}
every(30000, seasonTick);
if (S.skv === 2 && skUsed() > skPts()) {
  S.sk = {};
  S.skv = 3;
  setTimeout(() => toast('🌳 Drzewko przebudowane – punkty zwrócone', 3500), 2500);
  save();
} else if (S.skv === 2) {
  S.skv = 3;
}
if (S.sk && S.skv !== 2 && S.skv !== 3) {
  const had = Object.values(S.sk).some((v) => v > 0);
  S.sk = {};
  S.skv = 2;
  if (had) setTimeout(() => toast('🌳 Drzewko zostało rozbudowane – punkty zwrócone, rozdaj je od nowa', 4000), 2500);
  save();
} else if (!S.skv) S.skv = 2;
G.pub = () => {
  const w = weekId();
  return {
    wk: S.wk ? S.wk.id : w,
    ws: wkScore(),
    pw: S.wk && S.wk.prev ? S.wk.prev.id : '',
    pws: S.wk && S.wk.prev ? S.wk.prev.sc : 0,
    md: S.medal && S.medal.w === w ? S.medal.m : 0,
    top: S.inv
      .slice()
      .sort((a, b) => priceOf(b) - priceOf(a))
      .slice(0, 12)
      .map((i) => ({
        n: i.n,
        w: i.w || '',
        st: !!i.st,
        sv: !!i.sv,
        r: i.r | 0,
        v: r2(priceOf(i)),
        ...(i.src ? { src: i.src } : {}),
      })),
    achs: Object.keys(S.ach).slice(0, 300),
    gab: gabItems()
      .slice(0, 8)
      .map((i) => ({
        n: i.n,
        w: i.w || '',
        st: !!i.st,
        sv: !!i.sv,
        r: i.r | 0,
        v: r2(priceOf(i)),
        ...(i.stk ? { stk: i.stk } : {}),
        ...(i.ph ? { ph: i.ph } : {}),
        ...(i.bp != null ? { bp: i.bp } : {}),
        ...(i.src ? { src: i.src } : {}),
      })),
  };
};
