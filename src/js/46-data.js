/* ===== dane skrzynek ===== */
async function fetchData() {
  for (let n = 0; ; n++) {
    try {
      const r = await fetch('data.json', { cache: 'no-cache', signal: AbortSignal.timeout?.(20000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      if (!Array.isArray(d.cases) || !d.cases.length || !d.skins) throw new Error('niepełne dane');
      return d;
    } catch (e) {
      if (n >= 3) throw e;
      await new Promise((ok) => setTimeout(ok, 800 * 2 ** n));
    }
  }
}
const loadData = () =>
  fetchData()
    .then((d) => {
      D = d;
      COLL = {};
      D.cases.forEach((c, i) => c.items.forEach((n) => (COLL[n] = COLL[n] || []).push(i)));
      CANDS = [];
      for (const n in D.skins) {
        const sk = D.skins[n];
        for (const w in sk.p) CANDS.push({ n, w, v: sk.p[w], r: sk.r, st: false });
        if (sk.s) for (const w in sk.s) CANDS.push({ n, w, v: sk.s[w], r: sk.r, st: true });
      }
      CANDS.sort((a, b) => a.v - b.v);
      const gate = (list, free, per) =>
        list
          .sort((a, b) => a.price - b.price)
          .forEach((c, i) => {
            c.cn = i < free ? 0 : Math.floor((i - free) / per) + 1;
            c.lv = 1;
          });
      D.cases.forEach((c) => {
        const k = kindOf(c);
        if (k === 'souvenir' || k === 'collection') {
          c.mk = c.price || 0;
          c.ev = evOf(c);
          c.price = r2(Math.max(0.25, c.ev * 1.15));
        }
      });
      gate(
        D.cases.filter((c) => kindOf(c) === 'collection'),
        2,
        1,
      );
      gate(
        D.cases.filter((c) => kindOf(c) === 'case'),
        3,
        1,
      );
      gate(
        D.cases.filter((c) => kindOf(c) === 'sticker'),
        3,
        1,
      );
      gate(
        D.cases.filter((c) => kindOf(c) === 'souvenir'),
        2,
        1,
      );
      S.inv.forEach((i) => {
        S.got[i.n] = 1;
      });
      runMigrations();
      settlePending();
      setTimeout(() => offline(offSince), 500);
      newMis();
      applyCustom();
      renderBoostBtn();
      S.tok = 0;
      if (loadCheat) {
        const r = loadCheat;
        loadCheat = null;
        setTimeout(() => flag(r), 1500);
      }
      if (G0reset) {
        save();
        msg(
          '🔄',
          'Wielki reset!',
          'Gra wystartowała od nowa – wszystkie konta, postępy, ranking i feed zostały usunięte. Załóż nowe konto i wybierz nick. Każdy zaczyna od zera z $5. Powodzenia!',
        );
      }
      renderCases();
      renderTop();
      ({ inv: renderInv, work: renderWork, casino: renderJack, rank: renderRank })[pane]?.();
    })
    .catch((e) => {
      report('dane skrzynek', e);
      if (D) return; // dane są, błąd dotyczy późniejszego kroku i jest w raporcie
      const html =
        '<div class="empty err"><b>Nie udało się wczytać skrzynek</b><span>Sprawdź internet. Twój postęp jest bezpieczny.</span><button class="btn" data-retry>Spróbuj ponownie</button></div>';
      $('cases').innerHTML = html;
      $('vit').innerHTML = html;
    });
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-retry]');
  if (!b) return;
  skeletons();
  loadData();
});
// szkielet ekranu, zanim przyjdą dane
function skeletons() {
  $('vit').innerHTML = `<div class="vrow">${'<div class="vs skel"></div>'.repeat(4)}</div>`.repeat(2);
  $('cases').innerHTML = '<div class="case skel"></div>'.repeat(12);
}
skeletons();
loadData();
