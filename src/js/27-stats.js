/* ===== statystyki ===== */
const hm = (s) => {
  s = Math.floor(s || 0);
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${m} min` : `${m} min`;
};
// [klucz w rankingu, etykieta, format]
const STATDEF = [
  ['fl', 'Łączne mistrzostwo', nf],
  ['bv', 'Najlepszy drop', fm],
  ['o', 'Otwarte skrzynki', nf],
  ['kn', '★ noże i rękawice', nf],
  ['md', 'Najwięcej skrzynek bez ★', (v) => nf(v)],
  ['dr', 'Obecnie bez ★', nf],
  ['cv', 'Covert (czerwone)', nf],
  ['mc', 'Najwięcej dropów bez czerwonego', nf],
  ['sd', 'StatTrak™ dropy', nf],
  ['sp', 'Wydane na skrzynki', fm],
  ['so', 'Sprzedane skiny', fm],
  ['ck', 'Kliknięcia', nf],
  ['cr', 'Trafienia krytyczne', nf],
  ['cm', 'Zarobione klikaniem', fm],
  ['ct', 'Kontrakty', nf],
  ['ck2', '★ z kontraktów', nf],
  ['pbi', '🔪 Noże z Drogi do noża', nf],
  ['pbd', 'Najdroższy skin z Drogi', fm],
  ['uw', 'Upgrade udane', nf],
  ['ua', 'Upgrade próby', nf],
  ['bt', 'Zakłady w kasynie', nf],
  ['ci', 'Postawione w kasynie', fm],
  ['co', 'Wygrane w kasynie', fm],
  ['cb', 'Bilans kasyna', (v) => (v >= 0 ? '+' : '') + fm(v)],
  ['xb', 'Najwyższy crash', (v) => '×' + (+v).toFixed(2)],
  ['oc', 'Otwarte skrzynki graczy', nf],
  ['bw', '⚔️ Wygrane battle', nf],
  ['bp', '⚔️ Rozegrane battle', nf],
  ['bh', 'Rozdania blackjacka', nf],
  ['bb', 'Trafione blackjacki', nf],
  ['jw', 'Wygrane jackpoty', nf],
  ['rg', 'Zielone w ruletce', nf],
  ['uq', 'Różne skiny', nf],
  ['cd', 'Ukończone kolekcje', nf],
  ['mi', 'Wykonane misje', nf],
  ['ms', 'Najdłuższa seria dni', nf],
  ['ac', 'Osiągnięcia', nf],
  ['pt', 'Czas gry', hm],
  ['ch', '🚨 Wykrycia anty-cheatu', nf],
];
function myStats() {
  const t = S.st;
  return {
    fl: lmAll(),
    bn: S.best ? String(S.best.name).slice(0, 60) : '',
    br: S.best && S.best.r != null ? S.best.r : 3,
    oc: t.oCus,
    o: S.opened,
    kn: t.knives,
    md: t.maxDry,
    dr: t.dry,
    cv: t.cov,
    mc: t.maxDryC,
    sd: t.stD,
    bv: S.best ? S.best.v : 0,
    sp: t.spent,
    so: t.sold,
    ck: S.clicks,
    cr: t.crits,
    cm: t.clkM,
    ct: t.contracts,
    ck2: t.conK,
    uw: t.upW,
    ua: t.upgrades,
    bt: t.bets,
    ci: t.casIn,
    co: t.casOut,
    cb: r2(t.casOut - t.casIn),
    xb: t.crBest,
    bh: t.bjH,
    bb: t.bj21,
    jw: t.jackW,
    rg: t.rouG,
    uq: Object.keys(S.got).length,
    cd: Object.keys(S.cdone).length,
    mi: t.misD,
    ms: t.maxStreak,
    ac: Object.keys(S.ach).length,
    pt: Math.floor(t.play),
    ch: S.cheat | 0,
    bw: t.btW | 0,
    bp: t.btP | 0,
    cl: S.cheatL || '',
    pr: S.pres | 0,
    ...evPub(),
  };
}
function evPub() {
  const d = S.tr || {};
  // bi, bd, pbi, pbd: pola po dawnej wspólnej skrzyni, teraz tydzień i wynik Drogi do noża
  return {
    bi: d.w === trWeek() ? d.w : 0,
    bd: d.w === trWeek() ? r2(d.wv || 0) : 0,
    pbi: d.k | 0,
    pbd: r2(d.best || 0),
    ic: evS().on | 0,
  };
}
const statsHTML = (st) =>
  STATDEF.map(([k, l, f]) =>
    k === 'bv'
      ? `<div class="sti wide" style="--rc:${RC[st && st.br != null ? st.br : 3]}"><span>${l}</span><b>${st && st.bn ? esc(st.bn) : '—'}</b><em>${st && st.bv ? fm(st.bv) : ''}</em></div>`
      : `<div class="sti"><span>${l}</span><b>${st && st[k] != null ? f(st[k]) : '—'}</b></div>`,
  ).join('');
