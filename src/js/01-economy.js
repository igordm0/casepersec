/* ===== ekonomia ===== */
const mult = () => 1 + 0.02 * (S.lvl - 1);
const cMult = () => 1 + 0.06 * (S.lvl - 1);
const perClick = () =>
  r2((0.05 + S.cl * 0.05) * cMult() * (1 + 0.08 * sk('k1')) * presM() * evC() * (gClk > Date.now() ? 7 : 1) * (fevOn() ? 2 : 1));
const sk = (id) => (S && S.sk && S.sk[id]) | 0;
const pk = (id) => (S && S.pk && S.pk[id]) | 0;
const presM = () => (1 + 0.03 * sk('x4')) * (1 + 0.15 * pk('p1'));
