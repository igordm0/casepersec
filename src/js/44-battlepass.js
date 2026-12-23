/* ===== karnet bojowy (sezon = miesiąc) ===== */
const BP_T = 50,
  BP_XP = 650,
  BP_PREM = 750;
const MON = [
  'Styczeń',
  'Luty',
  'Marzec',
  'Kwiecień',
  'Maj',
  'Czerwiec',
  'Lipiec',
  'Sierpień',
  'Wrzesień',
  'Październik',
  'Listopad',
  'Grudzień',
];
const seasonId = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
};
function bpCheck() {
  if (!S.bp || S.bp.s !== seasonId()) {
    const had = S.bp && S.bp.s;
    S.bp = { s: seasonId(), xp: 0, cl: {}, cp: {}, prem: false };
    if (had)
      setTimeout(
        () => msg('🎖️', 'Nowy sezon karnetu!', `Startuje sezon ${MON[new Date().getMonth()]}. 50 poziomów nagród czeka.`),
        500,
      );
  }
}
const bpLvl = () => {
  bpCheck();
  return Math.min(BP_T, Math.floor(S.bp.xp / BP_XP));
};
function bpRew(t, p) {
  if (!p) {
    if (t === 50) return { k: 'cov' };
    if (t % 10 === 0) return { k: 'cls' };
    return { k: '$', v: r2(3 + t * 1.5) };
  }
  if (t % 25 === 0) return { k: 'kn' };
  if (t % 10 === 0) return { k: 'cov' };
  if (t % 5 === 0) return { k: 'cls' };
  return { k: '$', v: r2(6 + t * 3) };
}
const rewTxt = (r) =>
  r.k === '$'
    ? fm(r.v).replace(',00', '')
    : r.k === 'tok'
      ? `🎟️ ×${r.n}`
      : r.k === 'cls'
        ? '💗 Skin'
        : r.k === 'cov'
          ? '🔴 Covert'
          : '🔪 ★';
const rewCol = (r) =>
  r.k === 'cls' ? RC[2] : r.k === 'cov' ? RC[3] : r.k === 'kn' ? RC[4] : r.k === 'tok' ? '#3ddc84' : '#c9d1dc';
function giftSkin(k, lab = '🎖️ Karnet') {
  const all = D.cases.filter((c) => kindOf(c) === 'case' && c.rare.length),
    ul = all.filter(unlocked),
    c = rnd(ul.length ? ul : all);
  let pool =
    k === 'kn'
      ? c.rare
      : k === 'cov'
        ? c.items.filter((n) => D.skins[n].r === 3)
        : c.items.filter((n) => D.skins[n].r === (Math.random() < 0.8 ? 2 : 3));
  if (!pool.length) pool = c.items;
  const it = withSrc({ k: 'bp' }, () => addInv(mkItem(rnd(pool), null, Math.random() < 0.1)));
  dropAch(it);
  if (it.r === 4) announce(`${lab}: ${fullName(it)}`, it.r, it.v0);
  return it;
}
function bpClaim(t, p) {
  if (!D || t > bpLvl() || (p && !S.bp.prem)) return null;
  const key = p ? 'cp' : 'cl';
  if (S.bp[key][t]) return null;
  S.bp[key][t] = 1;
  const r = bpRew(t, p);
  if (r.k === '$') {
    addMoney(r.v);
    return { txt: fm(r.v) };
  }
  if (r.k === 'tok') {
    S.tok = (S.tok | 0) + r.n;
    return { txt: `${r.n}× żeton` };
  }
  const it = giftSkin(r.k);
  return { txt: fullName(it), it };
}
const bpCan = () => {
  const L = bpLvl();
  let n = 0;
  for (let t = 1; t <= L; t++) {
    if (!S.bp.cl[t]) n++;
    if (S.bp.prem && !S.bp.cp[t]) n++;
  }
  return n;
};
function bpAfter(got) {
  if (!got.length) return;
  save();
  renderTop();
  renderProf();
  const its = got.filter((g) => g.it);
  if (got.length === 1 && its.length === 1) showItem(its[0].it, 'inv');
  else msg('🎖️', `Odebrano ${got.length} nagród`, got.map((g) => g.txt).join(' · '));
}
function renderPass() {
  bpCheck();
  const L = bpLvl(),
    d = daily(),
    now = new Date(),
    end = new Date(now.getFullYear(), now.getMonth() + 1, 1),
    days = Math.ceil((end - now) / 864e5);
  $('bpSeason').textContent = `Sezon: ${MON[now.getMonth()]} · zostało ${days} dni`;
  $('bpLvl').textContent = L;
  const inL = L >= BP_T ? BP_XP : S.bp.xp % BP_XP;
  $('bpXpT').textContent = L >= BP_T ? 'MAX' : `${inL} / ${BP_XP} XP`;
  $('bpBar').style.width = (inL / BP_XP) * 100 + '%';
  let h = '';
  for (let t = 1; t <= BP_T; t++) {
    const f = bpRew(t, false),
      p = bpRew(t, true),
      cf = S.bp.cl[t],
      cp = S.bp.cp[t],
      ok = t <= L;
    h += `<div class="bpc${ok ? ' ok' : ''}${t === L + 1 ? ' next' : ''}"><i>${t}</i><button data-bt="${t}" data-bp="0" class="${cf ? 'got' : ok ? 'can' : ''}" style="--rc:${rewCol(f)}">${cf ? '✓' : rewTxt(f)}</button><button data-bt="${t}" data-bp="1" class="prem ${cp ? 'got' : ok && S.bp.prem ? 'can' : ''}" style="--rc:${rewCol(p)}">${cp ? '✓' : rewTxt(p)}</button></div>`;
  }
  const tr = $('bpTrack'),
    sl = tr.scrollLeft;
  tr.innerHTML = '<div class="bpc lab"><i>Poz.</i><span>Darmowe</span><span>Premium</span></div>' + h;
  tr.scrollLeft = sl || Math.max(0, (L - 2) * 64);
  const bonus = 250 + 50 * Math.min(Math.max(0, d.next - 1), 6);
  $('dGo').textContent = d.avail ? `Bonus dnia: +${bonus} XP karnetu` : `✓ Bonus odebrany · seria ${S.daily.streak} dni`;
  $('dGo').disabled = !d.avail;
  const n = bpCan();
  $('bpAll').textContent = n ? `Odbierz wszystko (${n})` : 'Nic do odebrania';
  $('bpAll').disabled = !n;
  $('bpPrem').hidden = S.bp.prem;
  $('bpPrem').textContent = `Premium ${fm(BP_PREM)}`;
  $('bpInfo').textContent =
    `XP do karnetu zdobywasz za wszystko: skrzynki, klikanie, kontrakty, kasyno, misje. Codzienny bonus rośnie z serią dni (do +550 XP). Premium daje drugi rząd nagród: więcej kasy, skiny Classified+, Coverty i 2× ★.`;
}
$('bpTrack').addEventListener('click', (e) => {
  const b = e.target.closest('[data-bt]');
  if (!b) return;
  const t = +b.dataset.bt,
    p = b.dataset.bp === '1';
  if (p && !S.bp.prem) {
    toast(`Odblokuj Premium za ${fm(BP_PREM)}, żeby odbierać te nagrody`);
    return;
  }
  if (t > bpLvl()) {
    toast(`Dostępne od ${t}. poziomu karnetu`);
    return;
  }
  const g = bpClaim(t, p);
  if (g) bpAfter([g]);
});
$('bpAll').addEventListener('click', () => {
  const got = [],
    L = bpLvl();
  for (let t = 1; t <= L; t++) {
    const a = bpClaim(t, false);
    if (a) got.push(a);
    if (S.bp.prem) {
      const b = bpClaim(t, true);
      if (b) got.push(b);
    }
  }
  bpAfter(got);
});
$('bpPrem').addEventListener('click', () => {
  if (S.bp.prem) return;
  if (!pay(BP_PREM)) {
    toast(`Premium kosztuje ${fm(BP_PREM)}`);
    return;
  }
  S.bp.prem = true;
  for (let k = 0; k < 12; k++) setTimeout(spark, k * 60);
  toast('⭐ Karnet Premium odblokowany!', 3000);
  save();
  renderTop();
  renderProf();
});

function daily() {
  const t = dstr(new Date()),
    y = dstr(new Date(Date.now() - 864e5));
  return {
    avail: S.daily.last !== t,
    next: S.daily.last === y || S.daily.last === t ? S.daily.streak + (S.daily.last === t ? 0 : 1) : 1,
  };
}
function renderProf() {
  if (pane === 'prof') renderBackups();
  $('pfNick').innerHTML =
    esc(S.nick || 'Ty') + (evS().on ? ' ' + ICONS[evS().on] : '') + crown({ st: { pr: S.pres | 0 } }) + badge(cdN(), true);
  {
    const R = RANKS[myR()];
    $('pfAv').style.setProperty('--rkc', R[1]);
    $('pfAv').textContent = myR() >= 17 ? '👑' : myR() >= 13 ? '🦅' : myR() >= 9 ? '⭐' : myR() >= 5 ? '🔰' : '🎯';
  }
  $('pfChips').innerHTML =
    `<span>wartość konta<b>${fm(worth())}</b></span><span>skompletowane<b>${cdN()}</b></span><span>osiągnięcia<b>${Object.keys(S.ach).length}</b></span><span>prestiż<b>${S.pres | 0}</b></span><span>punkty drzewka<b>${skFree()}/${skPts()}</b></span>`;
  $('pfLvl').textContent = 'Poziom ' + S.lvl;
  $('pfXp').style.width = Math.min(100, (S.xp / need(S.lvl)) * 100) + '%';
  $('pfXpT').textContent =
    `${S.xp} / ${need(S.lvl)} XP do poziomu ${S.lvl + 1} · nagroda ${fm(r2((1 + (S.lvl + 1) * 0.8) * ((S.lvl + 1) % 5 === 0 ? 3 : 1)))}`;
  $('pfBonus').textContent =
    (myR() < 17
      ? `Ranga = etap gry: następna (${RANKS[myR() + 1][0]}) przy ${RK_T[myR() + 1]} skompletowanych pojemnikach (masz ${cdN()}). `
      : 'Masz Global Elite! ') +
    `Poziom wzmacnia monetę: +${Math.round((cMult() - 1) * 100)}% za klik, auto-klikacz +${Math.round((mult() - 1) * 100)}%. Nowe skrzynki odblokowujesz, kompletując inne tego samego typu.`;
  const d = daily();
  renderPass();
  $('achN').textContent = `${Object.keys(S.ach).filter((k) => ACH.some((a) => a[0] === k)).length}/${ACH.length}`;
  $('pfStats').innerHTML = statsHTML(myStats());
  const singles = ACH.filter((a) => !a[0].startsWith('t_') && !/^rk\d/.test(a[0]));
  const fams = FAM.map(([k, ico, nm, desc, get, goals]) => {
    const done = goals.filter((g, i) => S.ach[`t_${k}${i}`]).length,
      i = Math.min(done, goals.length - 1),
      a = ACH.find((x) => x[0] === `t_${k}${i}`);
    let v = 0;
    try {
      v = get();
    } catch (e) {
      if (D) report('statystyka', e); // przed wczytaniem skrzynek część liczników jest pusta
    }
    const full = done === goals.length,
      pr = full ? 100 : Math.min(100, (v / goals[i]) * 100);
    return `<div class="ach${done ? ' on' : ''}${full ? ' full' : ''}"><i>${ico}</i><div><b>${a[2]} <small class="mute">${done}/${goals.length}</small></b><span>${full ? 'Ukończone! ' : ''}${a[3]} · ${fm(a[4])}${a[5] ? ` + 🎟️×${a[5]}` : ''}</span><u class="achp"><s style="width:${pr}%"></s></u></div></div>`;
  });
  const rkDone = RANKS.filter((r, i) => i && S.ach['rk' + i]).length;
  fams.push(
    `<div class="ach${rkDone ? ' on' : ''}"><i>🎖️</i><div><b>Drabinka rang <small class="mute">${rkDone}/17</small></b><span>Każda nowa ranga = osiągnięcie</span><u class="achp"><s style="width:${(rkDone / 17) * 100}%"></s></u></div></div>`,
  );
  $('achs').innerHTML =
    fams.join('') +
    singles
      .map(
        (a) =>
          `<div class="ach${S.ach[a[0]] ? ' on' : ''}"><i>${a[1]}</i><div><b>${a[2]}</b><span>${a[3]} · ${fm(a[4])}${a[5] ? ` + 🎟️×${a[5]}` : ''}</span></div></div>`,
      )
      .join('');
  $('profDot').classList.toggle('on', d.avail || bpCan() > 0 || skFree() > 0);
  saveInfo();
  renderAcct();
  renderHist();
  renderSk();
  renderGab();
}
$('dGo').addEventListener('click', () => {
  const d = daily();
  if (!d.avail) return;
  const bonus = Math.round((250 + 50 * Math.min(Math.max(0, d.next - 1), 6)) * (1 + 0.15 * sk('x2')));
  S.daily = { last: dstr(new Date()), streak: d.next };
  S.st.maxStreak = Math.max(S.st.maxStreak, d.next);
  bpCheck();
  const L0 = bpLvl();
  S.bp.xp += bonus;
  addXp(20);
  if (d.next >= 7) ach('d7');
  toast(`📅 +${bonus} XP karnetu${bpLvl() > L0 ? ` · poziom karnetu ${bpLvl()}!` : ''}`, 2600);
  save();
  renderTop();
  renderProf();
});
