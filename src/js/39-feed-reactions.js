/* ===== reakcje w feedzie ===== */
const RX = { f: '🔥', l: '😂', s: '💀', w: '😮' };
let RXD = lsJson('casepersec-rx', {});
const rxHTML = (f) =>
  `<span class="rx">${Object.entries(RX)
    .map(([k, e]) => {
      const n = f.re && f.re[k] | 0;
      return `<button data-fid="${esc(f.id)}" data-rx="${k}" class="${RXD[f.id] === k ? 'on' : ''}${n ? '' : ' z'}">${e}${n ? `<u>${n}</u>` : ''}</button>`;
    })
    .join('')}</span>`;
document.addEventListener(
  'click',
  (e) => {
    const b = e.target.closest('[data-rx]');
    if (!b) return;
    e.stopPropagation();
    const id = b.dataset.fid,
      k = b.dataset.rx;
    if (RXD[id]) {
      toast('Już zareagowałeś na ten wpis', 1200);
      return;
    }
    if (!G.net || !G.net.react) {
      toast('Reakcje wymagają internetu');
      return;
    }
    RXD[id] = k;
    const ks = Object.keys(RXD);
    if (ks.length > 300) delete RXD[ks[0]];
    lsSet('casepersec-rx', JSON.stringify(RXD));
    b.classList.add('on');
    G.net.react(id, k).catch((x) => {
      delete RXD[id];
      toast(G.txMsg(x, 'Nie udało się dodać reakcji'), 2500);
    });
  },
  true,
);
