/* ===== blackjack ===== */
const SU = ['♠', '♥', '♦', '♣'],
  RA = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const bj = { state: 'idle', bet: 0, deck: [], p: [], d: [] };
const shoe = () => {
  const d = [];
  for (let k = 0; k < 6; k++) for (const s of SU) for (const r of RA) d.push({ r, s });
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
};
const draw = () => {
  if (bj.deck.length < 20) bj.deck = shoe();
  return bj.deck.pop();
};
const cv = (c) => (c.r === 'A' ? 11 : 'JQK'.includes(c.r) ? 10 : +c.r);
const tot = (h) => {
  let t = 0,
    a = 0;
  for (const c of h) {
    t += cv(c);
    if (c.r === 'A') a++;
  }
  while (t > 21 && a) {
    t -= 10;
    a--;
  }
  return t;
};
const isBJ = (h) => h.length === 2 && tot(h) === 21;
const cardH = (c, hide) =>
  hide
    ? '<div class="pc back"></div>'
    : `<div class="pc${c.s === '♥' || c.s === '♦' ? ' red' : ''}"><span>${c.r}${c.s}</span><i>${c.s}</i></div>`;
function bjRender() {
  const hide = bj.state === 'play';
  $('bjD').innerHTML = bj.d.map((c, i) => cardH(c, hide && i === 1)).join('');
  $('bjP').innerHTML = bj.p.map((c) => cardH(c)).join('');
  $('bjDT').textContent = bj.d.length ? (hide ? cv(bj.d[0]) : tot(bj.d)) : '';
  $('bjPT').textContent = bj.p.length ? tot(bj.p) : '';
  const play = bj.state === 'play';
  $('bjHit').disabled = !play;
  $('bjStand').disabled = !play;
  $('bjDbl').disabled = !play || bj.p.length !== 2 || S.money < bj.bet;
  $('bjDeal').disabled = bj.state !== 'idle';
}
function bjEnd() {
  const p = tot(bj.p),
    d = tot(bj.d),
    pb = isBJ(bj.p),
    db = isBJ(bj.d);
  let mult = 0,
    msg;
  if (p > 21) {
    msg = 'Fura! Przegrywasz';
  } else if (pb && !db) {
    mult = 2.5;
    msg = 'BLACKJACK! 🎉';
    ach('bj21');
  } else if (db && !pb) {
    msg = 'Krupier ma blackjacka';
  } else if (d > 21) {
    mult = 2;
    msg = 'Krupier fura – wygrywasz!';
  } else if (p > d) {
    mult = 2;
    msg = 'Wygrywasz!';
  } else if (p === d) {
    mult = 1;
    msg = 'Remis – zwrot stawki';
  } else msg = 'Krupier wygrywa';
  const w = r2(bj.bet * mult * (mult > 1 ? 1 + 0.006 * sk('h3') : 1));
  hist('🃏', `Blackjack ${mult > 1 ? 'wygrana' : mult === 1 ? 'remis' : 'przegrana'}`, w - bj.bet);
  if (mult < 1) insure(bj.bet - w);
  sfx(mult > 1 ? 'win' : mult === 1 ? 'msg' : 'lose');
  if (mult !== 1) flashEl($('c-bj'), mult > 1);
  if (mult > 1) burst($('c-bj'), '#3ddc84');
  if (!mult && bj.bet >= 250) announce(`💀 Blackjack: −${fm(bj.bet)}`, 5, bj.bet);
  if (w) {
    addMoney(w);
    S.st.casOut = r2(S.st.casOut + w);
  }
  S.st.bjH++;
  if (mult > 1) S.st.bjW++;
  if (mult === 2.5) S.st.bj21++;
  if (mult > 1) {
    mis('cwin');
    if (false) announce(`🃏 Blackjack +${fm(w - bj.bet)}`, mult === 2.5 ? 4 : 2, w);
  }
  $('bjMsg').textContent = msg + (w ? ` (+${fm(w)})` : '');
  bj.state = 'idle';
  bjRender();
  renderTop();
  save();
}
function bjDealer() {
  bj.state = 'dealer';
  bjRender();
  const step = () => {
    if (tot(bj.d) < 17 && tot(bj.p) <= 21 && !isBJ(bj.p)) {
      bj.d.push(draw());
      bjRender();
      setTimeout(step, 550);
    } else bjEnd();
  };
  setTimeout(step, 500);
}
$('bjDeal').addEventListener('click', () => {
  if (bj.state !== 'idle') return;
  const b = r2(+$('bjBet').value);
  if (!(b >= 0.01)) {
    toast('Podaj stawkę');
    return;
  }
  if (!pay(b)) {
    toast('Za mało kasy');
    return;
  }
  bj.bet = b;
  bj.p = [draw(), draw()];
  bj.d = [draw(), draw()];
  bj.state = 'play';
  S.st.bets++;
  betXp(b);
  $('bjMsg').textContent = 'Dobierasz czy pas?';
  renderTop();
  save();
  bjRender();
  if (isBJ(bj.p) || isBJ(bj.d)) {
    bj.state = 'dealer';
    bjRender();
    setTimeout(bjEnd, 700);
  }
});
$('bjHit').addEventListener('click', () => {
  if (bj.state !== 'play') return;
  bj.p.push(draw());
  bjRender();
  if (tot(bj.p) > 21) {
    bj.state = 'dealer';
    setTimeout(bjEnd, 400);
  } else if (tot(bj.p) === 21) bjDealer();
});
$('bjStand').addEventListener('click', () => {
  if (bj.state === 'play') bjDealer();
});
$('bjDbl').addEventListener('click', () => {
  if (bj.state !== 'play' || bj.p.length !== 2) return;
  if (!pay(bj.bet)) {
    toast('Za mało kasy na podwojenie');
    return;
  }
  bj.bet = r2(bj.bet * 2);
  renderTop();
  bj.p.push(draw());
  bjRender();
  if (tot(bj.p) > 21) {
    bj.state = 'dealer';
    setTimeout(bjEnd, 400);
  } else bjDealer();
});
bjRender();
