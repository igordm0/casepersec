// Wersja 2. Sterta: rozbijasz skrzynię, skiny naprawdę wypadają na piasek i zostają. Rzucasz nimi do skupu.
import { CASES, $$, img, money, esc, roll, pop, calm, RAR } from './core.js';
const COL = ['#2f6bff', '#8a3dff', '#f02fc2', '#ff3b30', '#ffb700'];
const HITS = 8;
export function mount(root) {
  const { Engine, Bodies, Body, Composite, Constraint } = Matter;
  const S = { cash: 6, c: 0, hp: 0, combo: 0, last: 0, busy: false, sold: 0 };
  const el = $$(`<section class="s">
    <svg class="s-bg" viewBox="0 0 900 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle cx="700" cy="92" r="46" fill="#fff3b0"/>
      <path d="M0 262 L150 262 L150 196 L214 196 L214 232 L330 232 L330 168 Q362 128 394 168 L394 232 L520 232 L520 204 L640 204 L640 246 L900 246 L900 420 L0 420Z" fill="#e79a4b"/>
      <path d="M0 262h150v-14H0zM214 232h116v-12H214zM394 232h126v-12H394zM520 204h120v-12H520z" fill="#f5b566"/>
      <path d="M350 232v-40q12-18 24 0v40zM60 300v-20q10-14 20 0v20zM560 246v-26h16v26zM598 246v-26h16v26z" fill="#a85a26"/>
      <path d="M0 300 Q230 270 470 298 T900 288 V420 H0Z" fill="#ffd083"/>
      <path d="M0 356 Q300 334 560 352 T900 346 V420 H0Z" fill="#fbbf63"/>
    </svg>
    <div class="s-skins"></div>
    <div class="s-crate"><button aria-label="Uderz w skrzynię"><img alt=""></button><div class="s-pips">${'<i></i>'.repeat(HITS)}</div><p></p></div>
    <button class="s-bin" aria-label="Sprzedaj całą stertę"><b>Skup</b><span></span></button>
    <header><b></b><span></span></header>
    <div class="s-combo" hidden></div>
    <div class="s-cases"></div>
    <div class="s-show" hidden></div>
  </section>`);
  root.append(el);
  const q = (s) => el.querySelector(s),
    W = el.clientWidth,
    H = el.clientHeight,
    ground = H - 40,
    binW = 168,
    engine = Engine.create({ gravity: { y: 1.5 } }),
    items = new Map();
  const wall = (x, y, w, h, o = {}) => Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.9, ...o });
  const binX = W - 26 - binW / 2;
  Composite.add(engine.world, [
    wall(W / 2, ground + 50, W * 2, 100),
    wall(q('.s-cases').getBoundingClientRect().right - el.getBoundingClientRect().left - 34, H / 2, 80, H * 4),
    wall(W + 40, H / 2, 80, H * 4),
    wall(binX - binW / 2 + 6, ground - 40, 12, 84),
  ]);
  const cash = (v) => {
    S.cash += v;
    q('header b').textContent = money(S.cash);
  };
  const pile = () => [...items.values()].reduce((a, x) => a + x.it.v, 0);
  function draw() {
    const c = CASES[S.c],
      lack = c.cost - S.cash;
    q('.s-crate img').src = img(c.img);
    q('.s-crate p').textContent = S.hp ? '' : lack > 0 ? `Brakuje ${money(lack)}` : `Otwarcie ${money(c.cost)}`;
    [...q('.s-pips').children].forEach((p, i) => p.classList.toggle('on', i < S.hp));
    q('header b').textContent = money(S.cash);
    q('header span').textContent = items.size ? `Sterta: ${items.size} szt., ${money(pile())}` : 'Stukaj w skrzynię';
    q('.s-bin span').textContent = items.size ? `Weź wszystko za ${money(pile())}` : 'Wrzuć tu skina';
  }
  q('.s-cases').innerHTML = CASES.map((c, i) => `<button data-c="${i}" aria-label="${esc(c.name)}"><img src="${img(c.img)}" alt=""><span>${money(c.cost)}</span></button>`).join('');
  const pick = () => q('.s-cases').querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === S.c));
  q('.s-cases').onclick = (e) => {
    const b = e.target.closest('[data-c]');
    if (!b || S.hp) return;
    S.c = +b.dataset.c;
    pick();
    draw();
  };
  const crate = q('.s-crate button');
  crate.addEventListener('pointerdown', (e) => {
    if (S.busy) return;
    const now = performance.now(),
      c = CASES[S.c];
    S.combo = now - S.last < 700 ? Math.min(30, S.combo + 1) : 0;
    S.last = now;
    const m = 1 + Math.floor(S.combo / 10),
      v = 0.12 * m;
    cash(v);
    q('.s-combo').hidden = m < 2;
    q('.s-combo').textContent = `Seria ×${m}`;
    const r = el.getBoundingClientRect();
    pop(el, e.clientX - r.left, e.clientY - r.top, '+' + money(v), 's-pop');
    if (!calm.matches) crate.animate([{ transform: 'scale(.9,1.06) rotate(-3deg)' }, { transform: 'scale(1.07,.95) rotate(2deg)', offset: 0.4 }, { transform: 'none' }], { duration: 210 });
    if (!S.hp && S.cash < c.cost) return draw();
    if (!S.hp) cash(-c.cost);
    S.hp++;
    draw();
    if (S.hp >= HITS) burst(c);
  });
  function burst(c) {
    S.busy = true;
    const it = roll(c),
      show = q('.s-show');
    show.hidden = false;
    show.style.setProperty('--c', COL[it.r]);
    show.innerHTML = `<img src="${it.img}" alt=""><div><b>${esc(it.gun)}</b><span>${esc(it.skin)}</span><em>${money(it.v)}</em></div>`;
    if (!calm.matches) {
      show.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.12)', opacity: 1, offset: 0.55 }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1)' });
      crate.animate([{ transform: 'none' }, { transform: 'scale(1.35)', opacity: 0 }], { duration: 240, fill: 'forwards' });
    }
    setTimeout(
      () => {
        if (!el.isConnected) return;
        show.hidden = true;
        spawn(it, W * 0.5, H * 0.34);
        S.hp = 0;
        S.busy = false;
        crate.getAnimations().forEach((a) => a.cancel());
        if (!calm.matches) crate.animate([{ transform: 'translateY(-260px)' }, { transform: 'translateY(0) scale(1.08,.9)', offset: 0.75 }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.5,0,.9,.6)' });
        draw();
      },
      it.r >= 3 ? 1900 : 1000,
    );
  }
  function spawn(it, x, y) {
    const knife = it.r === 4,
      w = knife ? 92 : 124,
      h = knife ? 44 : 40,
      b = Bodies.rectangle(x, y, w, h, { restitution: 0.25, friction: 0.7, density: 0.002, chamfer: { radius: 8 } }),
      n = $$(`<div class="s-it" style="--c:${COL[it.r]}"><img src="${it.img}" alt="${esc(it.name)}" draggable="false"></div>`);
    Body.setVelocity(b, { x: Math.random() * 7 - 1, y: -7 });
    Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.25);
    q('.s-skins').append(n);
    items.set(b.id, { b, n, it });
    n.dataset.id = b.id;
    Composite.add(engine.world, b);
    if (items.size > 32) sell([...items.values()].sort((a, z) => a.it.v - z.it.v)[0]);
  }
  function sell(x) {
    if (!items.delete(x.b.id)) return;
    Composite.remove(engine.world, x.b);
    x.n.animate([{ opacity: 1 }, { opacity: 0, scale: 0.2 }], { duration: 200 }).onfinish = () => x.n.remove();
    cash(x.it.v);
    pop(el, binX, ground - 120, '+' + money(x.it.v), 's-pop big');
    draw();
  }
  q('.s-bin').onclick = () => [...items.values()].forEach((x, i) => setTimeout(() => sell(x), i * 60));
  // przeciąganie i rzucanie
  let drag = null;
  const at = (e) => {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  q('.s-skins').addEventListener('pointerdown', (e) => {
    const n = e.target.closest('.s-it');
    if (!n) return;
    const x = items.get(+n.dataset.id);
    if (!x) return;
    n.setPointerCapture?.(e.pointerId);
    drag = Constraint.create({ pointA: at(e), bodyB: x.b, stiffness: 0.12, damping: 0.1, length: 0 });
    Composite.add(engine.world, drag);
  });
  const move = (e) => drag && (drag.pointA = at(e)),
    up = () => {
      if (drag) Composite.remove(engine.world, drag);
      drag = null;
    };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  let raf = 0,
    prev = performance.now();
  const loop = (t) => {
    Engine.update(engine, Math.min(33, t - prev));
    prev = t;
    for (const x of items.values()) {
      const p = x.b.position;
      x.n.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%) rotate(${x.b.angle}rad)`;
      if (p.x > binX - binW / 2 + 14 && p.y > ground - 66 && drag?.bodyB !== x.b) sell(x);
      else if (p.y > H + 200) Body.setPosition(x.b, { x: W / 2, y: 0 });
    }
    if (t - S.last > 900 && !q('.s-combo').hidden) q('.s-combo').hidden = true;
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  // skup sam zabiera najtańszą rzecz, też gdy nie klikasz
  const iv = setInterval(() => {
    const x = [...items.values()].sort((a, z) => a.it.v - z.it.v)[0];
    if (x && drag?.bodyB !== x.b && items.size > 3) sell(x);
  }, 5000);
  for (let i = 0; i < 5; i++) spawn(roll(CASES[i % CASES.length]), W * (0.4 + i * 0.03), 60 - i * 70);
  pick();
  draw();
  return () => {
    clearInterval(iv);
    cancelAnimationFrame(raf);
    Engine.clear(engine);
  };
}
