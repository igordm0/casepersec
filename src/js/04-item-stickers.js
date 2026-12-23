/* ===== naklejki na broni ===== */
const isWpn = (n) =>
  !!(D && D.skins[n]) &&
  !n.startsWith('★') &&
  !isSt(n) &&
  / \| /.test(n) &&
  !/^(Patch|Graffiti|Sealed Graffiti|Music Kit|Charm)/.test(n);
let STKP = null;
const stkPool = () =>
  STKP ||
  (STKP = Object.keys(D.skins)
    .filter((n) => isSt(n))
    .sort((a, b) => priceOf({ n: a, w: 'V', r: D.skins[a].r }) - priceOf({ n: b, w: 'V', r: D.skins[b].r })));
const rndStk = (k) => {
  const P = stkPool();
  if (!P.length) return undefined;
  const o = [];
  for (let i = 0; i < k; i++) o.push(P[Math.min(P.length - 1, Math.floor(Math.pow(Math.random(), 2.6) * P.length))]);
  return o;
};
const stkP = (n) => priceOf({ n, w: 'V', r: (D.skins[n] || {}).r | 0 });
const stkK = (p) => (p < 1 ? 0.03 : p < 10 ? 0.06 : p < 100 ? 0.1 : p < 1000 ? 0.15 : 0.22);
const stkBonus = (it) => (it.stk || []).reduce((a, n) => a + stkP(n) * stkK(stkP(n)), 0);
const stkRow = (it) =>
  it.stk && it.stk.length
    ? `<span class="stkr">${it.stk.map((n) => `<img src="${esc(imgOf(n))}" alt="" title="${esc(n)}">`).join('')}</span>`
    : '';
