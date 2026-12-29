/* ===== efekty: jeden canvas na cząsteczki, liczniki, wibracje ===== */
let FXON = true;
FXON = lsGet('casepersec-fx') !== '0';
const lessM = matchMedia('(prefers-reduced-motion:reduce)');
const fxOk = () => FXON && !lessM.matches;
/* iPhone nie ma navigator.vibrate; dotyk daje tam ukryty systemowy przełącznik */
let hapEl = null,
  hapT = 0;
function haptic() {
  if (!hapEl) {
    if (!/iP(hone|od)/.test(navigator.userAgent)) return;
    hapEl = document.createElement('label');
    hapEl.setAttribute('aria-hidden', 'true');
    hapEl.style.display = 'none';
    const i = document.createElement('input');
    i.type = 'checkbox';
    i.setAttribute('switch', '');
    hapEl.appendChild(i);
    document.head.appendChild(hapEl);
  }
  const n = performance.now();
  if (n - hapT < 34) return;
  hapT = n;
  hapEl.click();
}
const vib = (p) => {
  try {
    if (!fxOk()) return;
    if (navigator.vibrate) navigator.vibrate(p);
    else haptic();
  } catch (e) {
    report('fx', e);
  }
};
const FX = {
  p: [],
  c: null,
  x: null,
  on: false,
  last: 0,
  size() {
    const c = FX.c,
      d = Math.min(2, devicePixelRatio || 1);
    c.width = innerWidth * d;
    c.height = innerHeight * d;
    FX.x.setTransform(d, 0, 0, d, 0, 0);
  },
  add(o) {
    if (!fxOk()) return;
    if (!FX.c) {
      FX.c = $('fx');
      FX.x = FX.c.getContext('2d');
      FX.size();
      addEventListener('resize', FX.size);
    }
    if (FX.p.length < 420) FX.p.push(o);
    if (!FX.on) {
      FX.on = true;
      FX.last = performance.now();
      requestAnimationFrame(FX.tick);
    }
  },
  tick(t) {
    const x = FX.x,
      dt = Math.min(0.04, (t - FX.last) / 1000);
    FX.last = t;
    x.clearRect(0, 0, innerWidth, innerHeight);
    FX.p = FX.p.filter((p) => {
      p.l -= dt;
      if (p.l <= 0 || p.y > innerHeight + 40) return false;
      p.vy += p.g * dt;
      p.vx *= 1 - p.dr * dt;
      p.vy *= 1 - p.dr * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += p.vr * dt;
      x.save();
      x.globalAlpha = Math.min(1, p.l / p.fade);
      x.translate(p.x, p.y);
      x.rotate(p.r);
      if (p.k === 'coin') {
        const w = Math.abs(Math.cos(p.r * 2.2));
        x.rotate(-p.r);
        x.scale(Math.max(0.15, w), 1);
        x.fillStyle = p.c2;
        x.beginPath();
        x.arc(0, 0, p.s, 0, 7);
        x.fill();
        x.fillStyle = p.c;
        x.beginPath();
        x.arc(0, 0, p.s * 0.72, 0, 7);
        x.fill();
      } else if (p.k === 'bill') {
        x.scale(1, Math.cos(p.r * 2.4));
        x.fillStyle = '#5f8f5a';
        x.fillRect(-9, -4.5, 18, 9);
        x.fillStyle = '#a9cf9c';
        x.fillRect(-7.5, -3.2, 15, 6.4);
        x.fillStyle = '#3f6b3d';
        x.fillRect(-2, -2.4, 4, 4.8);
      } else if (p.k === 'chip') {
        // iskra: krótka kreska w kierunku lotu
        x.rotate(Math.atan2(p.vy, p.vx) - p.r);
        x.fillStyle = p.c;
        x.fillRect(-p.s * 2.4, -0.7, p.s * 4.8, 1.4);
      } else if (p.k === 'conf') {
        x.scale(1, Math.cos(p.r * 3));
        x.fillStyle = p.c;
        x.fillRect(-p.s, -p.s * 0.6, p.s * 2, p.s * 1.2);
      } else {
        x.fillStyle = p.c;
        x.shadowColor = p.c;
        x.shadowBlur = p.s * 2;
        x.beginPath();
        x.arc(0, 0, p.s * Math.min(1, p.l / p.fade), 0, 7);
        x.fill();
      }
      x.restore();
      return true;
    });
    if (FX.p.length) requestAnimationFrame(FX.tick);
    else {
      FX.on = false;
      x.clearRect(0, 0, innerWidth, innerHeight);
    }
  },
  spark(x, y, c, n = 20, v = 260) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28,
        s = v * (0.3 + Math.random() * 0.9);
      FX.add({
        k: 'dot',
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        g: 260,
        dr: 2.2,
        r: 0,
        vr: 0,
        s: 2 + Math.random() * 3,
        c,
        l: 0.6 + Math.random() * 0.5,
        fade: 0.4,
      });
    }
  },
  // iskry z metalu
  chips(x, y, n, c = '#ffd27a', v = 300) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * Math.random(),
        s = v * (0.35 + Math.random());
      FX.add({
        k: 'chip',
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        g: 980,
        dr: 1.2,
        r: 0,
        vr: 0,
        s: 1.2 + Math.random() * 1.6,
        c,
        l: 0.24 + Math.random() * 0.3,
        fade: 0.16,
      });
    }
  },
  bills(x, y, n) {
    for (let i = 0; i < n; i++)
      FX.add({
        k: 'bill',
        x,
        y,
        vx: (Math.random() - 0.5) * 300,
        vy: -170 - Math.random() * 210,
        g: 640,
        dr: 1.1,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 7,
        s: 1,
        l: 1.15,
        fade: 0.3,
      });
  },
  coins(x, y, n, c, c2) {
    for (let i = 0; i < n; i++)
      FX.add({
        k: 'coin',
        x,
        y,
        vx: (Math.random() - 0.5) * 340,
        vy: -180 - Math.random() * 230,
        g: 900,
        dr: 0.2,
        r: Math.random() * 6,
        vr: 3 + Math.random() * 6,
        s: 5 + Math.random() * 4,
        c,
        c2,
        l: 1.1,
        fade: 0.3,
      });
  },
  confetti(n = 110, cs) {
    const C = cs || ['#f2a900', '#e6ebf2', '#94a0b2', '#3e4958'];
    for (let i = 0; i < n; i++) {
      const L = i % 2;
      FX.add({
        k: 'conf',
        x: L ? -10 : innerWidth + 10,
        y: innerHeight * (0.55 + Math.random() * 0.3),
        vx: (L ? 1 : -1) * (260 + Math.random() * 620),
        vy: -420 - Math.random() * 520,
        g: 720,
        dr: 1,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 9,
        s: 4 + Math.random() * 4,
        c: C[i % C.length],
        l: 2.2 + Math.random() * 1.2,
        fade: 0.6,
      });
    }
  },
};
const cssCol = (c) => {
  const m = /^var\((--[\w-]+)\)/.exec(c || '');
  return m ? getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim() : c || '#38C27F';
};
const cntT = new Map();
function countUp(el, to, ms = 700, f = fm, from = 0) {
  cancelAnimationFrame(cntT.get(el));
  if (!fxOk()) {
    el.textContent = f(to);
    return;
  }
  const t0 = performance.now();
  const st = (t) => {
    const k = Math.min(1, (t - t0) / ms),
      e = 1 - Math.pow(1 - k, 4);
    el.textContent = f(from + (to - from) * e);
    if (k < 1) cntT.set(el, requestAnimationFrame(st));
  };
  cntT.set(el, requestAnimationFrame(st));
}
function burst(el, col, n = 28) {
  const r = el.getBoundingClientRect();
  FX.spark(
    r.left + r.width / 2,
    r.top + r.height / 2,
    cssCol(col),
    Math.min(60, Math.round(n * 1.3)),
    Math.max(220, Math.min(520, r.width * 1.4)),
  );
}
