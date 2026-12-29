/* ===== otwieranie: nakładka, taśma i moment trafienia =====
   stany (#op data-s): intro → spin → hit → (okno skina | tape w trybie turbo) → ukryta */
const OP = { on: false, tok: 0, skip: null, off: null, turbo: false };
OP.turbo = lsGet('casepersec-turbo') === '1';
const opOn = () => OP.on;
/* seria: kolejne otwarcia bez wychodzenia ze skrzynki */
const SER = { n: 0, hit: 0, sum: 0, best: 0, t: 0 };
const serReset = () => Object.assign(SER, { n: 0, hit: 0, sum: 0, best: 0, t: 0 });
function serAdd(ws, one) {
  if (Date.now() - SER.t > 3e5) serReset();
  SER.t = Date.now();
  ws.forEach((w) => {
    const v = w.v0 || priceOf(w);
    SER.n++;
    if (v > one) SER.hit++;
    SER.sum = r2(SER.sum + v - one);
    SER.best = Math.max(SER.best, v);
  });
  hudDraw();
}
const TIER = (r) => Math.max(0, RK(r) - 2); // 0 niebieski i niżej, 1 fiolet, 2 róż, 3 czerwony, 4 ★

function opShow() {
  OP.on = true;
  OP.tok++;
  $('op').hidden = false;
  document.body.classList.add('opening');
  return OP.tok;
}
function opHide(keep) {
  if (!OP.on) return;
  OP.on = false;
  OP.skip = null;
  if (OP.off) OP.off();
  OP.off = null;
  document.body.classList.remove('opening');
  const o = $('op');
  if (keep) o.classList.add('out');
  setTimeout(
    () => {
      if (OP.on) return;
      o.hidden = true;
      o.dataset.s = '';
      o.classList.remove('out');
      GLB.at = '';
      glSync();
      if (toastQ) {
        toast(...toastQ);
        toastQ = null;
      }
    },
    keep ? 260 : 0,
  );
}
$('op').addEventListener('pointerdown', (e) => {
  if (e.target.closest('button')) return;
  if (OP.skip) OP.skip();
});

/* droga taśmy: krótki rozpęd, długie hamowanie (całka z prędkości zapisana w tablicy) */
const RUN = (() => {
  const n = 240,
    t = [0];
  let s = 0;
  for (let i = 1; i <= n; i++) {
    const u = (i - 0.5) / n,
      a = Math.min(1, u / 0.07);
    s += a * a * (3 - 2 * a) * Math.pow(1 - u, 1.75);
    t.push(s);
  }
  return (u) => {
    const x = Math.max(0, Math.min(1, u)) * n,
      i = Math.min(n - 1, Math.floor(x));
    return (t[i] + (t[i + 1] - t[i]) * (x - i)) / s;
  };
})();
/* taśma JS: rozpęd i hamowanie → zacięcie na krawędzi karty → przeskok z odbiciem → wyśrodkowanie */
function reel(strip, idx, o, cb) {
  const box = strip.parentElement,
    ch = strip.children,
    W = ch[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(strip).columnGap) || 0),
    half = box.clientWidth / 2 - W / 2,
    edge = idx - 0.5,
    land = idx + (Math.random() - 0.5) * 0.5,
    T1 = o.main,
    T2 = o.snag,
    T3 = o.slip,
    T4 = 190,
    t0 = performance.now() + (o.delay || 0),
    flat = o.many;
  let done = false,
    last = -1,
    lt = 0,
    boost = 0,
    pt = t0;
  const at = (t) => {
    if (t <= 0) return 0;
    if (t < T1) return RUN(t / T1) * (edge - 0.03);
    t -= T1;
    if (t < T2) return edge - 0.03 - Math.sin((t / T2) * Math.PI) * 0.045; // ząb opiera się o krawędź
    t -= T2;
    if (t < T3) {
      const u = t / T3 - 1;
      return edge - 0.03 + (land - edge + 0.03) * (1 + 2.1 * u * u * u + 1.1 * u * u);
    }
    t -= T3;
    const u = Math.min(1, t / T4);
    return land + (idx - land) * (1 - (1 - u) * (1 - u) * (1 - u));
  };
  const total = T1 + T2 + T3 + T4;
  const fin = () => {
    if (done) return;
    done = true;
    strip.style.transform = `translate3d(${half - idx * W}px,0,0)`;
    cb();
  };
  const step = (now) => {
    if (done) return;
    if (o.fast && o.fast()) boost += (now - pt) * 7;
    pt = now;
    const t = now - t0 + boost,
      p = at(t);
    strip.style.transform = `translate3d(${(half - p * W).toFixed(1)}px,0,0)`;
    const i = Math.round(p);
    if (i !== last) {
      if (last >= 0 && o.lead && now - lt > 26) {
        const slow = Math.min(1, (now - lt) / 260);
        smp('tick' + (i % 3), 0.55 + slow * 0.6, 1.16 - slow * 0.3);
        vib(slow > 0.35 ? 8 : 3);
        lt = now;
      }
      if (ch[last]) ch[last].classList.remove('at');
      if (ch[i]) {
        ch[i].classList.add('at');
        if (o.lead) o.lead(ch[i], t / T1);
      }
      last = i;
    }
    if (!flat)
      for (let k = Math.max(0, i - 5); k <= Math.min(ch.length - 1, i + 5); k++) {
        const d = k - p;
        ch[k].style.transform =
          `perspective(700px) rotateY(${(-d * 7).toFixed(2)}deg) translateZ(${(-Math.abs(d) * 9).toFixed(1)}px)`;
      }
    if (t >= total) return fin();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  setTimeout(fin, (o.delay || 0) + total + 1200); // karta w tle zatrzymuje klatki, wynik i tak przychodzi
}
/* karta na taśmie; ★ jak w grze zostaje zakryta aż do okna z wynikiem */
const reelTile = (it) =>
  it.r === 4
    ? `<div class="it rs" data-k="6" style="--rc:${RC[4]}"><i class="rstar"></i><b>Rzadki specjalny</b><small>nóż albo rękawice</small></div>`
    : tile(it, '', false);
const reelItems = (cs, win, idx) => Array.from({ length: idx + 8 }, (_, i) => reelTile(i === idx ? win : roll(cs))).join('');

/* rozbłysk krawędzi ekranu w kolorze trafienia, siła zależna od rzadkości */
function edgeFlash(r) {
  const e = $('opE');
  e.style.setProperty('--rc', RC[r]);
  e.dataset.t = TIER(r);
  e.classList.remove('go');
  void e.offsetWidth;
  e.classList.add('go');
}
const LAND = ['land0', 'land1', 'land2', 'land3', 'black'];
/* chwila trafienia: zamrożenie, światło, wstrząs przy czerwonych i ★; potem next() */
function opHit(best, turbo, next) {
  const o = $('op'),
    k = TIER(best.r),
    tok = OP.tok,
    fx = fxOk(),
    later = (ms, f) => setTimeout(() => OP.tok === tok && f(), fx ? ms : Math.min(ms, 60));
  if (OP.off) OP.off();
  OP.off = null;
  OP.skip = null;
  o.style.setProperty('--rc', RC[best.r]);
  o.dataset.k = k;
  o.dataset.s = 'hit';
  smp(LAND[k]);
  vib(k >= 3 ? [30, 40, 60] : k === 2 ? [18, 30, 18] : 14);
  if (k < 4) edgeFlash(best.r);
  if (turbo && k < 3) return later(130, next);
  if (k < 2) return later(330, next);
  o.classList.add('frz'); // zamrożenie: wszystko poza kartą gaśnie i stoi
  const f = k === 2 ? 160 : k === 3 ? 210 : 250;
  later(f, () => {
    o.classList.remove('frz');
    if (k === 2) return later(190, next);
    if (k === 3) {
      shake();
      const r = $('rolls').getBoundingClientRect();
      FX.chips(r.left + r.width / 2, r.top + r.height / 2, 46, RC[3], 620);
      return later(360, next);
    }
    o.dataset.s = 'dark'; // ★: ciemność, dwa uderzenia serca, złoto
    smp('heart', 1, 1, 0.12);
    later(820, () => {
      o.dataset.s = 'gold';
      smp('gold');
      edgeFlash(4);
      shake();
      vib([40, 30, 80, 30, 120]);
      later(260, next);
    });
  });
}
function shake() {
  if (!fxOk()) return;
  document.body.classList.remove('shake');
  void document.body.offsetWidth;
  document.body.classList.add('shake');
  setTimeout(() => document.body.classList.remove('shake'), 460);
}
let introSeen = null;
/* całe otwarcie: scena ze skrzynką, taśmy, trafienie */
function opRun(cs, wins, done) {
  const n = wins.length,
    turbo = OP.turbo,
    tok = opShow(),
    o = $('op'),
    fx = fxOk(),
    first = introSeen !== cs.name;
  introSeen = cs.name;
  let fast = false;
  o.classList.toggle('trb', turbo);
  o.classList.remove('frz');
  o.dataset.k = 0;
  o.style.setProperty('--rc', '#94a0b2');
  $('opN').textContent = cs.name + (n > 1 ? ` ×${n}` : '');
  tapeDraw();
  const idx = turbo ? 15 : first ? 40 : 30;
  $('rolls').className = n > 1 ? (n > 5 ? 'm5 m10' : 'm5') : '';
  $('rolls').innerHTML = wins.map((w) => `<div class="roul"><div class="strip">${reelItems(cs, w, idx)}</div></div>`).join('');
  const spin = () => {
    if (OP.tok !== tok || o.dataset.s === 'spin') return;
    o.dataset.s = 'spin';
    const main = !fx ? 60 : turbo ? 560 : first ? 3300 : 2350,
      snag = !fx || turbo ? 0 : 130,
      slip = !fx ? 30 : turbo ? 150 : 400;
    let left = n;
    OP.skip = () => (fast = true);
    if (fx && !turbo) OP.off = hum((main + snag) / 1000);
    let heart = false;
    $('rolls')
      .querySelectorAll('.strip')
      .forEach((st, k) =>
        reel(
          st,
          idx,
          {
            main,
            snag,
            slip,
            delay: fx ? k * (turbo ? 40 : n > 5 ? 110 : 200) : 0,
            many: n > 1,
            fast: () => fast,
            lead:
              k === 0
                ? (el, u) => {
                    o.style.setProperty('--rc', el.style.getPropertyValue('--rc'));
                    o.dataset.k = Math.max(0, +el.dataset.k - 2);
                    // blisko końca i dobra karta obok: bicie serca
                    if (!heart && !turbo && u > 0.7 && n === 1 && [1, 2].some((j) => +st.children[idx - j]?.dataset.k >= 5)) {
                      heart = true;
                      smp('heart', 0.8);
                    }
                  }
                : null,
          },
          () => {
            if (OP.tok !== tok) return;
            st.classList.add('fin');
            st.children[idx].classList.add('won');
            if (n > 1 && left > 1) smp(LAND[Math.min(3, TIER(wins[k].r))], 0.6);
            if (--left) return;
            const best = wins.reduce((a, w) => (RK(w.r) > RK(a.r) ? w : a), wins[0]);
            opHit(best, turbo, () => done(turbo && TIER(best.r) < 3));
          },
        ),
      );
  };
  if (!fx || turbo || !glOk()) return spin();
  o.dataset.s = 'intro';
  GLB.at = '';
  glPut('open', $('opGl'), cs);
  let gone = false;
  const go2 = () => {
    if (gone) return;
    gone = true;
    spin();
  };
  OP.skip = () => CGL.skip();
  setTimeout(go2, first ? 2600 : 1400);
  CGL.open(first, (ev) => {
    if (OP.tok !== tok || gone) return;
    if (ev === 'drop') {
      smp('drop');
      vib(20);
    } else if (ev === 'latch') {
      smp('latch', 1, 0.96 + Math.random() * 0.08);
      vib(12);
      FX.chips(innerWidth * (0.42 + Math.random() * 0.16), innerHeight * 0.6, 7);
    } else if (ev === 'lid') {
      smp('lid');
      if (first) smp('riser', 0.8);
      vib([10, 20, 10]);
    } else if (ev === 'burst') {
      const f = $('opF');
      f.classList.remove('go');
      void f.offsetWidth;
      f.classList.add('go');
    } else if (ev === 'done') go2();
  });
}
/* turbo: taśma ostatnich trafień i liczniki zamiast okna po każdym dropie */
let tape = [];
function tapeDraw() {
  const l = tape[0];
  $('opTL').innerHTML = tape
    .slice(0, 14)
    .map(
      (w, i) =>
        `<i class="tp${i < (tape.fresh || 0) ? ' new' : ''}${w.hit ? ' hit' : ''}" data-k="${RK(w.r)}" style="--rc:${RC[w.r]}"><img src="${esc(imgOf(w.n))}" alt=""><b>${fms(w.v)}</b></i>`,
    )
    .join('');
  $('opTN').innerHTML = l
    ? `<b style="color:${RC[l.r]}">${l.st ? 'ST ' : ''}${esc(l.n)}</b><span>${l.w && l.w !== 'V' ? l.w + ' · ' : ''}${fm(l.v)}</span>`
    : '';
  $('opTC').innerHTML =
    `<span>Seria<b>${SER.n}</b></span><span>Trafienia<b class="gup">${SER.hit}</b></span><span>Bilans<b class="${SER.sum >= 0 ? 'gup' : 'gdn'}">${SER.sum >= 0 ? '+' : '−'}${fms(Math.abs(SER.sum))}</b></span>`;
}
function tapeAdd(ws, one) {
  ws.forEach((w) => tape.unshift({ n: w.n, r: w.r, w: w.w, st: w.st, v: w.v0, hit: w.v0 > one, id: w.id, sold: !!w.sold }));
  tape.fresh = ws.length;
  tape.length = Math.min(tape.length, 40);
}
function turboEnd(cs) {
  const o = $('op');
  o.dataset.s = 'tape';
  tapeDraw();
  const c = lnCost(cs, cnt);
  $('opGo').innerHTML = `Otwórz${cnt > 1 ? ` ×${cnt}` : ''} <i>${c > 0 ? fm(c) : 'gratis'}</i>`;
  $('opGo').disabled = S.money < c;
  const last = tape.slice(0, tape.fresh || 0).filter((w) => !w.sold && S.inv.some((i) => i.id === w.id));
  $('opSell').hidden = !last.length;
  $('opSell').innerHTML = `Sprzedaj <i>${fm(last.reduce((a, w) => a + sellVal(S.inv.find((i) => i.id === w.id)), 0))}</i>`;
}
$('opGo').addEventListener('click', () => doOpen());
$('opSell').addEventListener('click', () => {
  let t = 0;
  tape.slice(0, tape.fresh || 0).forEach((w) => {
    if (S.inv.some((i) => i.id === w.id)) t += sellId(w.id);
    w.sold = true;
  });
  $('opSell').hidden = true;
  sfx('cash');
  renderTop();
  save();
  if (cur != null) turboEnd(D.cases[cur]);
  toast(`Sprzedano za ${fm(t)}`, 1200);
});
$('opX').addEventListener('click', () => {
  if (!spinning) opHide(true);
});
function turboSet(v) {
  OP.turbo = v;
  lsSet('casepersec-turbo', v ? '1' : '0');
  $('trbB').classList.toggle('on', v);
  $('trbB').setAttribute('aria-pressed', v);
}
$('trbB').addEventListener('click', () => {
  turboSet(!OP.turbo);
  toast(OP.turbo ? 'Turbo: bez sceny i okien, liczy trafienia. Czerwone i ★ pokazują się w całości' : 'Turbo wyłączone', 2600);
});
