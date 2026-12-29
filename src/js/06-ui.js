/* ===== UI ogólne ===== */
/* komunikaty bez emoji na początku i w środku */
const noEmo = (m) => String(m).replace(/[\p{Extended_Pictographic}\uFE0F]+\s*/gu, '');
let tt,
  toastQ = null; // w trakcie losowania komunikat czeka, żeby nie zasłaniał taśmy
function toast(m, ms = 2200) {
  if (opOn() && $('op').dataset.s !== 'tape') {
    toastQ = [m, ms];
    return;
  }
  const t = $('toast');
  t.onclick = null;
  t.classList.remove('act');
  t.textContent = noEmo(m);
  t.classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => t.classList.remove('on'), ms);
}
const mq = [];
function msg(ico, t, b) {
  mq.push([ico, t, b]);
  msgTry();
}
/* awans czy poziom czekają, aż skończy się otwieranie i zamknie okno z dropem */
function msgTry() {
  if (mq.length && !opOn() && !document.querySelector('#m-msg.on,#m-item.on,#m-multi.on,.epic')) nextMsg();
}
every(400, msgTry);
function nextMsg() {
  const m = mq.shift();
  if (!m) {
    $('m-msg').classList.remove('on');
    return;
  }
  $('msgIco').textContent = m[0];
  $('msgT').textContent = m[1];
  $('msgB').textContent = m[2];
  $('m-msg').classList.add('on');
  const big = /^(🎖️|⭐|📚|👑|🥇|🥈|🥉)$/.test(m[0]);
  $('m-msg').classList.toggle('cel', big);
  if (big) {
    FX.confetti(m[0] === '⭐' ? 60 : 130);
    sfx(m[0] === '⭐' ? 'win' : 'gold');
    vib([20, 40, 30]);
  }
}
$('msgOk').addEventListener('click', nextMsg);
const need = (l) => Math.round(100 * l ** 1.55);
const RANKS = [
  ['Silver I', 'S1', '#9aa4b5'],
  ['Silver II', 'S2', '#9aa4b5'],
  ['Silver III', 'S3', '#a9b3c3'],
  ['Silver IV', 'S4', '#a9b3c3'],
  ['Silver Elite', 'SE', '#b8c2d2'],
  ['Silver Elite Master', 'SEM', '#c8d2e2'],
  ['Gold Nova I', 'GN1', '#e8c25a'],
  ['Gold Nova II', 'GN2', '#e8c25a'],
  ['Gold Nova III', 'GN3', '#f0c860'],
  ['Gold Nova Master', 'GNM', '#f5d06a'],
  ['Master Guardian I', 'MG1', '#6fb1ff'],
  ['Master Guardian II', 'MG2', '#6fb1ff'],
  ['Master Guardian Elite', 'MGE', '#7cc0ff'],
  ['Distinguished Master Guardian', 'DMG', '#8ecaff'],
  ['Legendary Eagle', 'LE', '#b98cff'],
  ['Legendary Eagle Master', 'LEM', '#c69cff'],
  ['Supreme Master First Class', 'SMFC', '#ff6b6b'],
  ['Global Elite', 'GE', '#f0b93a'],
];
const RK_T = [0, 1, 2, 4, 6, 8, 11, 14, 18, 22, 27, 33, 40, 48, 57, 68, 82, 100];
const rankI = (cd) => {
  let i = 0;
  for (let k = 0; k < RK_T.length; k++) if ((cd | 0) >= RK_T[k]) i = k;
  return i;
};
const cdN = () => Object.keys(S.cdone || {}).length;
const myR = () => rankI(cdN());
const KN = { case: 'skrzynek', collection: 'kolekcji', sticker: 'kapsuł', souvenir: 'pakietów pamiątkowych' };
const cdK = (k) => (D ? D.cases.filter((c) => c.kind !== 'custom' && kindOf(c) === k && S.cdone[c.name]).length : 0);
const badge = (l, full) => {
  const r = RANKS[rankI(l)];
  return `<span class="rk-b${rankI(l) === 17 ? ' ge' : ''}" style="--rkc:${r[2]}" title="${r[0]}">${full ? r[0] : r[1]}</span>`;
};
function addXp(n) {
  n = n * evXP() * (1 + 0.06 * sk('x1')) * (1 + 0.2 * pk('p6'));
  S.xp += Math.max(1, Math.round(n));
  if (D) {
    bpCheck();
    const L0 = bpLvl();
    S.bp.xp += Math.max(1, Math.round(n * (1 + 0.06 * sk('x3'))));
    if (bpLvl() > L0) {
      toast(`🎖️ Poziom karnetu ${bpLvl()}! Odbierz nagrody w Profilu`, 2600);
      $('profDot').classList.add('on');
    }
  }
  while (S.xp >= need(S.lvl)) {
    S.xp -= need(S.lvl);
    S.lvl++;
    const rew = r2((1 + S.lvl * 0.8) * (S.lvl % 5 === 0 ? 3 : 1));
    addMoney(rew);
    msg(
      '⭐',
      `Poziom ${S.lvl}!`,
      `Nagroda: ${fm(rew)}. Stuknięcie w skrzynkę daje teraz +${Math.round((cMult() - 1) * 100)}% za klik (+6% co poziom), auto-klikacz +${Math.round((mult() - 1) * 100)}%.${S.lvl % 5 === 0 ? ' Co 5 poziomów nagroda ×3!' : ''}`,
    );
    if (S.lvl >= 10) ach('lvl10');
  }
  renderLvl();
}
function renderLvl() {
  $('rankB').innerHTML = badge(cdN());
  $('lvlN').textContent = S.lvl;
  const x = Math.min(100, (S.xp / need(S.lvl)) * 100);
  $('xpBar').style.width = x + '%';
  $('coinwrap').style.setProperty('--xp', x.toFixed(1));
}
function setMon(v) {
  const t = fm(v);
  $('money').textContent = t;
  $('money2').textContent = t;
}
const CHEV = '<svg class="chev" viewBox="0 0 8 14" aria-hidden="true"><path d="M1.500 1.500L7 7l-5.500 5.500"/></svg>';
function renderTop() {
  requestAnimationFrame(tweenMoney);
  if (shownM == null) setMon(S.money);
  $('rate').textContent = '+' + fms((perSec() + lnSec()) * 60);
  $('rate2').innerHTML = `<b>${fm(perClick())}</b> za stuknięcie`;
  $('u1').textContent = fm(c1());
  $('u1').disabled = S.money < c1();
  $('u1d').textContent = `Poz. ${S.cl} → ${fm(r2((perClick() * (S.cl + 2)) / (S.cl + 1)))}`;
  $('u2').textContent = fm(c2());
  $('u2').disabled = S.money < c2();
  $('u2d').textContent = `Poz. ${S.al} → ${fm(r2((S.al + 1) * 0.08 * mult() * (1 + 0.08 * sk('k4')) * presM() * evC()))}/s`;
  const m3 = c3();
  $('u3').textContent = m3 === Infinity ? 'MAX' : fm(m3);
  $('u3').disabled = S.money < m3;
  $('u3d').textContent =
    `${(critCh() * 100).toFixed(1).replace('.0', '')}% na ×${critX().toFixed(1).replace('.0', '')}${S.cr < 10 ? ` → ${(Math.min(0.25, (S.cr + 1) * 0.025) * 100).toFixed(1).replace('.0', '')}%` : ''}`;
  $('m1').textContent = S.opened;
  $('m2').textContent = S.clicks;
  $('m3').textContent = fm(invVal());
  if (cur != null && D) {
    const one = oneCost(D.cases[cur]),
      cost = lnCost(D.cases[cur], cnt),
      frk = Math.min(cnt, lnFr(D.cases[cur].name));
    const cmp = true;
    $('openBtn').innerHTML = spinning
      ? 'Losowanie…'
      : frk
        ? cost
          ? `Otwórz <i>${frk} gratis + ${fm(cost)}</i>`
          : `Otwórz <i>gratis${frk > 1 ? ` ×${frk}` : ''}</i>`
        : cmp
          ? `Otwórz${cnt > 1 ? ` ×${cnt}` : ''} <i>${fm(cost)}</i>`
          : `Otwórz${cnt > 1 ? ` ×${cnt}` : ''} <i>${fm(cost)}</i>`;
    $('cvCost').innerHTML = cmp
      ? `<b>${fm(one)}</b>${keyOf(D.cases[cur]) ? ' z kluczem' : ''}${boostLvl() ? ` · 🔥${Math.round(SUR[boostLvl()] * 100)}%` : ''}${cnt > 1 ? ` · ×${cnt}` : ''}`
      : (keyOf(D.cases[cur])
          ? `Skrzynka <b>${fm(D.cases[cur].price)}</b> + klucz <b>${fm(D.key)}</b>${boostLvl() ? ` + 🔥 ${Math.round(SUR[boostLvl()] * 100)}%` : ''} = <b>${fm(one)}</b>`
          : `${{ souvenir: 'Pakiet', collection: 'Kolekcja', custom: 'Skrzynka' }[kindOf(D.cases[cur])] || 'Kapsuła'} <b>${fm(one)}</b>${boostLvl() ? ` (z 🍀 +${Math.round((one / (D.cases[cur].price + keyOf(D.cases[cur])) - 1) * 100)}%)` : ''} · bez klucza${D.cases[cur].ev ? ` · cena wg zawartości (średnio wypada ${fm(D.cases[cur].ev)})` : ''}`) +
        (cnt > 1 ? ` · ×${cnt} = <b>${fm(cost)}</b>` : '');
    $('openBtn').disabled = spinning || S.money < cost;
  }
  goalPay();
  if (worth() >= 1000) ach('k1');
}
let pane = 'click',
  lastMain = 'click';
const MAINP = ['click', 'ev', 'mis', 'cases', 'inv', 'work', 'casino', 'rank', 'prof'],
  TITLE = {
    click: 'Graj',
    ev: 'Dziś',
    mis: 'Misje',
    cases: 'Skrzynki',
    inv: 'Ekwipunek',
    work: 'Wymiana',
    casino: 'Kasyno',
    rank: 'Ekipa',
    prof: 'Profil',
  };
const go = (p) => document.querySelector(`#rail [data-p=${p}]`).click();
function navSync(b) {
  const det = !MAINP.includes(pane);
  document.body.classList.toggle('is-detail', det);
  document.body.className = document.body.className.replace(/\bpane-\w+/g, '').trim() + ' pane-' + pane;
  $('navBack').hidden = !det;
  $('navT').textContent = TITLE[pane];
  document.querySelectorAll('#rail [data-p]').forEach((x) => x.classList.toggle('par', det && x.dataset.p === lastMain));
  const p = $('p-' + pane);
  if (p && !(pane === 'cases' && cur != null)) p.scrollTop = 0;
  moreOpen(false);
  if (pane === 'click') renderHome();
  hudDraw();
  navFx();
}
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-go]');
  if (!g) return;
  go(g.dataset.go);
  if (g.dataset.gw) wkTab(g.dataset.gw);
  if (g.dataset.gt) {
    evTab = g.dataset.gt;
    evRender();
  }
});
document.querySelectorAll('#rail [data-p]').forEach((b) =>
  b.addEventListener('click', () => {
    if (MAINP.includes(pane)) lastMain = pane;
    pane = b.dataset.p;
    navSync(b);
    document.querySelectorAll('#rail [data-p]').forEach((x) => x.classList.toggle('on', x === b));
    document.querySelectorAll('.pane').forEach((p) => p.classList.toggle('on', p.id === 'p-' + pane));
    ({
      inv: renderInv,
      work: renderWork,
      cases: () => {
        if (cur == null) renderCases();
      },
      casino: () => {
        casOpen(ctab);
        renderJack();
      },
      rank: () => {
        renderRank();
        renderChat();
      },
      prof: renderProf,
      mis: renderMis,
      ev: evRender,
    })[pane]?.();
    renderBoostBtn();
    if (pane === 'work') wkTab(wtab);
    glSync(); // dopiero teraz ekran jest widoczny i ma rozmiar
  }),
);
