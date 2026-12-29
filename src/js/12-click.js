/* ===== klikanie ===== */
/* anty auto-clicker: limit 14 klików/s, statystyka odstępów (rytm, rozkład), długość wciśnięć, ruch myszy, test człowieka */
const AC = {
  t: [],
  until: 0,
  strikes: 0,
  fastSec: 0,
  secStart: 0,
  secN: 0,
  dn: 0,
  dur: [],
  pos: null,
  same: 0,
  moves: 0,
  hid: 0,
  since: 0,
  next: 900 + Math.random() * 600,
  cap: null,
  kHit: 0,
  kAt: 0,
};
document.addEventListener(
  'pointermove',
  () => {
    AC.moves++;
  },
  { passive: true },
);
$('coin').addEventListener('pointerup', (e) => {
  if (!AC.dn) return;
  const d = performance.now() - AC.dn;
  AC.dn = 0;
  AC.dur.push(d);
  if (AC.dur.length > 30) AC.dur.shift();
  if (AC.dur.length >= 30) {
    const m = AC.dur.reduce((a, c) => a + c, 0) / AC.dur.length,
      sd = Math.sqrt(AC.dur.reduce((a, c) => a + (c - m) ** 2, 0) / AC.dur.length);
    if (sd < 0.5 || m < 2) {
      AC.dur = [];
      acBlock('identyczne wciśnięcia – makro');
    }
  }
});
function acBlock(why) {
  AC.strikes++;
  flag('auto-clicker: ' + why);
  const sec = Math.min(900, 30 * 2 ** (AC.strikes - 1));
  AC.until = Date.now() + sec * 1000;
  AC.t = [];
  AC.fastSec = 0;
  AC.kHit = 0;
  capEnd(false);
  toast(
    `🤖 Wykryto auto-clicker (${why}). Klikanie zablokowane na ${sec >= 60 ? Math.round(sec / 60) + ' min' : sec + ' s'}.`,
    5000,
  );
  $('coin').classList.add('locked');
  setTimeout(() => $('coin').classList.remove('locked'), sec * 1000);
}
// test człowieka: co ~200–350 szybkich kliknięć pojawia się cel w losowym miejscu; auto-clicker klika dalej w skrzynkę i wpada
function capStart() {
  if (AC.cap) return;
  const b = document.createElement('button');
  b.className = 'accap';
  b.innerHTML = '🎯<small>Dotknij mnie!</small>';
  const W = innerWidth,
    H = innerHeight;
  b.style.left = Math.round(W * 0.15 + Math.random() * W * 0.65) + 'px';
  b.style.top = Math.round(H * 0.18 + Math.random() * H * 0.6) + 'px';
  b.addEventListener('pointerdown', (ev) => {
    ev.stopPropagation();
    if (!ev.isTrusted) return;
    capEnd(true);
  });
  document.body.appendChild(b);
  AC.cap = { el: b, miss: 0, t: setTimeout(() => capEnd(null), 15000) };
  $('coin').classList.add('wait');
}
function capEnd(ok) {
  const c = AC.cap;
  if (!c) return;
  clearTimeout(c.t);
  c.el.remove();
  AC.cap = null;
  $('coin').classList.remove('wait');
  AC.since = 0;
  AC.next = 900 + Math.random() * 600;
  AC.same = 0;
  AC.fastSec = 0;
  AC.kHit = 0;
  if (ok) {
    const v = r2(perClick() * critX());
    addMoney(v);
    S.clicks++;
    S.st.crits++;
    S.st.clkM = r2(S.st.clkM + v);
    renderTop();
    save();
    sfx('crit');
    toast(`💥 Pewny KRYT! +${fm(v)}`, 1800);
  }
}
function acStats(iv) {
  const n = iv.length,
    m = iv.reduce((a, c) => a + c, 0) / n,
    v = iv.reduce((a, c) => a + (c - m) ** 2, 0) / n,
    sd = Math.sqrt(v),
    k = v ? iv.reduce((a, c) => a + (c - m) ** 4, 0) / n / (v * v) : 0;
  return { m, sd, cv: m ? sd / m : 0, k };
}
function acOk(e) {
  if (!e.isTrusted) {
    AC.fake = (AC.fake || 0) + 1;
    if (AC.fake === 5) flag('sztuczne kliknięcia ze skryptu');
    return false;
  }
  if (document.hidden) {
    if (++AC.hid === 10) acBlock('klikanie w ukrytej karcie');
    return false;
  }
  const now = performance.now();
  AC.dn = now;
  if (Date.now() < AC.until) {
    toast('🤖 Klikanie zablokowane – wyłącz auto-clicker', 1500);
    return false;
  }
  if (AC.cap) {
    if (++AC.cap.miss >= 20) acBlock('dalej klikał w skrzynkę zamiast w cel testu');
    else toast('🎯 Najpierw dotknij celu na ekranie', 1200);
    return false;
  }
  if (e.pointerType === 'mouse') {
    const p = Math.round(e.clientX) + ',' + Math.round(e.clientY);
    if (p === AC.pos && AC.moves === 0) AC.same++;
    else AC.same = 0;
    AC.pos = p;
    AC.moves = 0;
  }
  const t = AC.t;
  t.push(now);
  if (t.length > 40) t.shift();
  let inSec = 0;
  for (let i = t.length - 1; i >= 0 && now - t[i] < 1000; i--) inSec++;
  if (inSec > 16) return false;
  if (t.length >= 40) {
    const iv = [];
    for (let i = 1; i < t.length; i++) iv.push(t[i] - t[i - 1]);
    const st = acStats(iv);
    if (st.m < 250 && st.cv < 0.03) {
      acBlock('idealnie równe odstępy kliknięć');
      return false;
    }
    if (st.m < 200 && new Set(iv.map((x) => Math.round(x))).size <= 2) {
      acBlock('powtarzalny rytm klikania');
      return false;
    }
    if (st.cv < 0.06 && !AC.cap) {
      capStart();
      return false;
    }
    if (t.length >= 40 && now - AC.kAt > 2500) {
      AC.kAt = now;
      if (st.m < 200 && st.cv < 0.22 && st.k < 1.75) {
        if (++AC.kHit >= 3) {
          AC.kHit = 0;
          capStart();
          return false;
        }
      } else AC.kHit = 0;
    }
  }
  if (AC.same >= 250) {
    AC.same = 0;
    capStart();
    return false;
  }
  if (now - AC.secStart >= 1000) {
    AC.fastSec = AC.secN >= 12 && now - AC.secStart < 2000 ? AC.fastSec + 1 : 0;
    AC.secStart = now;
    AC.secN = 0;
  }
  AC.secN++;
  if (AC.fastSec >= 70) {
    AC.fastSec = 0;
    capStart();
    return false;
  }
  if (++AC.since >= AC.next && t.length >= 20 && now - t[t.length - 20] < 5000) {
    capStart();
    return false;
  }
  return true;
}
$('coin').addEventListener('pointerdown', (e) => {
  if (!acOk(e)) return;
  coinHit(e, $('coinwrap'));
});
/* stuknięcie w skrzynkę: metal, odskok, liczba i banknoty */
function coinHit(e, wrap) {
  const crit = Math.random() < critCh(),
    v = r2(perClick() * (crit ? critX() : 1));
  sfx(crit ? 'crit' : 'hit');
  addMoney(v);
  lnClick(crit);
  S.clicks++;
  if (crit) S.st.crits++;
  S.st.clkM = r2(S.st.clkM + v);
  mis('click');
  sfAdd(0.03);
  if (S.clicks >= 10000) ach('clk');
  if (S.clicks % 100 === 0) addXp(2);
  renderTop();
  const p = document.createElement('div');
  p.className = 'pop' + (crit ? ' crit' : '');
  p.textContent = (crit ? 'KRYT +' : '+') + fm(v);
  const r = wrap.getBoundingClientRect();
  p.style.left = e.clientX - r.left - 30 + wrap.scrollLeft + 'px';
  p.style.top = e.clientY - r.top - 24 + 'px';
  wrap.appendChild(p);
  setTimeout(() => p.remove(), 800);
  if (wrap === $('coinwrap')) {
    if (glOk() && fxOk()) CGL.hit(((e.clientX - r.left) / r.width - 0.5) * 2, crit);
    FX.bills(e.clientX, e.clientY, crit ? 9 : 1);
    comboHit();
  }
  FX.chips(e.clientX, e.clientY, crit ? 16 : 5);
  vib(crit ? 18 : 5);
}
const cmb = { n: 0, t: 0, tt: 0 };
function comboHit() {
  cmb.n++;
  clearTimeout(cmb.t);
  const b = $('combo');
  if (cmb.n >= 8) {
    b.innerHTML = `Seria <b>${cmb.n}</b>`;
    b.classList.add('on');
    if (cmb.n % 50 === 0) {
      sfx('cash');
      const r = $('coin').getBoundingClientRect();
      FX.bills(r.left + r.width / 2, r.top + r.height / 2, 24);
      vib(25);
    }
  }
  cmb.t = setTimeout(() => {
    cmb.n = 0;
    b.classList.remove('on');
  }, 1100);
}
$('u1').addEventListener('click', () => {
  if (pay(c1())) {
    S.cl++;
    renderTop();
    save();
  }
});
$('u2').addEventListener('click', () => {
  if (pay(c2())) {
    S.al++;
    renderTop();
    save();
  }
});
$('u3').addEventListener('click', () => {
  if (c3() !== Infinity && pay(c3())) {
    S.cr++;
    renderTop();
    save();
  }
});
