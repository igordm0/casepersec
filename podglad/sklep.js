// Wersja 3. Sklep: skiny ze skrzynek wieszasz na ścianie, ustawiasz marżę, a klienci kupują też bez Ciebie.
import { CASES, $$, img, money, esc, roll, pop, calm, RAR } from './core.js';
const COL = ['#2f63d8', '#7b3fd0', '#c92da6', '#d8332c', '#e0a100'];
const MK = [
  [0.1, 7],
  [0.3, 18],
  [0.6, 40],
];
const WANT = [
  ['karabin', /^(AK|M4|AUG|SG 5|FAMAS|Galil)/],
  ['pistolet', /^(Glock|USP|P2000|P250|Five|Tec|CZ75|Dual|Desert|R8)/],
  ['snajperkę', /^(AWP|SSG|SCAR|G3SG1)/],
  ['SMG', /^(MAC|MP|UMP|P90|PP)/],
  ['coś różowego lub lepszego', null],
];
export function mount(root) {
  const S = { cash: 25, c: 0, busy: false, hooks: Array(8).fill(null), back: [], orders: [], sold: 0 };
  const el = $$(`<section class="k">
    <div class="k-wall"></div>
    <div class="k-orders"></div>
    <div class="k-counter">
      <div class="k-cases"><button class="k-prev" aria-label="Poprzednia skrzynka">‹</button><img class="k-case" alt=""><button class="k-next" aria-label="Następna skrzynka">›</button></div>
      <button class="k-open"><b></b><span></span></button>
      <div class="k-note"></div>
      <button class="k-till"><b></b><span>Zadzwoń po klientów</span></button>
    </div>
    <div class="k-show" hidden></div>
  </section>`);
  root.append(el);
  const q = (s) => el.querySelector(s);
  const price = (h) => h.it.v * (1 + MK[h.m][0]);
  const dur = (h) => MK[h.m][1] * (1 + 0.35 * Math.log10(1 + h.it.v));
  function cash(v) {
    S.cash += v;
    q('.k-till b').textContent = money(S.cash);
    const c = CASES[S.c];
    q('.k-open').disabled = S.busy || S.cash < c.cost;
    q('.k-open b').textContent = `Otwórz ${c.short}`;
    q('.k-open span').textContent = S.cash < c.cost ? `brakuje ${money(c.cost - S.cash)}` : money(c.cost);
  }
  function wall() {
    q('.k-wall').innerHTML = S.hooks
      .map((h, i) =>
        h
          ? `<div class="k-h" style="--c:${COL[h.it.r]}"><img src="${h.it.img}" alt="${esc(h.it.name)}"><button data-i="${i}" aria-label="Zmień marżę: ${esc(h.it.name)}"><b>${money(price(h))}</b><span>+${MK[h.m][0] * 100}%</span><i></i></button></div>`
          : '<div class="k-h free"></div>',
      )
      .join('');
    const n = S.hooks.filter(Boolean).length;
    q('.k-note').innerHTML = !n
      ? '<b>Ściana jest pusta</b>Otwórz skrzynkę, żeby mieć co sprzedawać.'
      : `<b>${n} z 8 haków zajęte${S.back.length ? `, ${S.back.length} na zapleczu` : ''}</b>Stuknij metkę: większa marża, dłuższe czekanie.`;
  }
  function orders() {
    q('.k-orders').innerHTML = S.orders
      .map((o, i) => `<div class="k-o"><b>Kupię ${WANT[o.w][0]}</b><span>Płacę podwójnie, czekam jeszcze <time data-o="${i}">${Math.ceil(o.t)}</time> s</span></div>`)
      .join('');
  }
  const newOrder = () => {
    let w;
    do w = (Math.random() * WANT.length) | 0;
    while (S.orders.some((o) => o.w === w));
    S.orders.push({ w, t: 60 + Math.random() * 60 });
  };
  const fits = (it) => S.orders.findIndex((o) => (WANT[o.w][1] ? WANT[o.w][1].test(it.gun) : it.r >= 2));
  function hang(it) {
    const i = S.hooks.indexOf(null);
    if (i < 0) S.back.push(it);
    else S.hooks[i] = { it, m: 0, p: 0 };
    wall();
    if (i >= 0 && !calm.matches) q('.k-wall').children[i].animate([{ transform: 'translateY(-14px) rotate(-7deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], { duration: 700, easing: 'ease-out' });
  }
  q('.k-wall').onclick = (e) => {
    const b = e.target.closest('[data-i]');
    if (!b) return;
    const h = S.hooks[+b.dataset.i];
    h.m = (h.m + 1) % MK.length;
    h.p = 0;
    wall();
  };
  function sold(i) {
    const h = S.hooks[i],
      card = q('.k-wall').children[i],
      r = card.getBoundingClientRect(),
      o = el.getBoundingClientRect();
    cash(price(h));
    S.sold++;
    S.hooks[i] = null;
    const ghost = card.cloneNode(true);
    Object.assign(ghost.style, { position: 'absolute', left: r.left - o.left + 'px', top: r.top - o.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0 });
    ghost.classList.add('gone');
    el.append(ghost);
    ghost.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(6px) rotate(4deg)', opacity: 1, offset: 0.35 }, { transform: 'translateY(90px) rotate(14deg)', opacity: 0 }], { duration: 900, easing: 'ease-in' }).onfinish = () => ghost.remove();
    pop(el, r.left - o.left + r.width / 2, r.top - o.top + 30, '+' + money(price(h)), 'k-pop');
    if (S.back.length) hang(S.back.shift());
    else wall();
  }
  const step = (d) => () => {
    if (S.busy) return;
    S.c = (S.c + d + CASES.length) % CASES.length;
    q('.k-case').src = img(CASES[S.c].img);
    cash(0);
  };
  q('.k-prev').onclick = step(-1);
  q('.k-next').onclick = step(1);
  q('.k-till').addEventListener('pointerdown', (e) => {
    cash(0.08);
    S.hooks.forEach((h) => h && (h.p += 0.35));
    const r = el.getBoundingClientRect();
    pop(el, e.clientX - r.left, e.clientY - r.top - 20, '+$0,08', 'k-pop');
    if (!calm.matches) q('.k-till').animate([{ transform: 'translateY(4px)' }, { transform: 'none' }], { duration: 120 });
  });
  q('.k-open').onclick = () => {
    const c = CASES[S.c];
    if (S.busy || S.cash < c.cost) return;
    S.busy = true;
    cash(-c.cost);
    const it = roll(c),
      s = q('.k-show');
    s.hidden = false;
    s.className = 'k-show dark';
    s.style.setProperty('--c', COL[it.r]);
    s.innerHTML = `<img src="${it.img}" alt=""><p>Co to będzie?</p>`;
    if (!calm.matches) {
      q('.k-case').animate([{ transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'none' }], { duration: 160, iterations: 5 });
      s.firstElementChild.animate([{ transform: 'translateY(120px) scale(.4)' }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    setTimeout(() => {
      if (!el.isConnected) return;
      s.className = 'k-show';
      const o = fits(it);
      s.innerHTML = `<img src="${it.img}" alt=""><h2>${esc(it.gun)} ${esc(it.skin)}</h2><p>${RAR[it.r]} ${it.w}, wart ${money(it.v)}</p><div>${o >= 0 ? `<button data-a="o">Oddaj klientowi za ${money(it.v * 2)}</button>` : ''}<button data-a="h" class="${o >= 0 ? 'q' : ''}">Powieś na ścianie</button></div>`;
      s.onclick = (e) => {
        const a = e.target.dataset.a;
        if (!a) return;
        s.hidden = true;
        S.busy = false;
        if (a === 'o') {
          S.orders.splice(o, 1);
          cash(it.v * 2);
          orders();
        } else hang(it);
        cash(0);
      };
    }, 1500);
  };
  const DT = 0.25;
  const iv = setInterval(() => {
    S.hooks.forEach((h, i) => {
      if (!h) return;
      h.p += DT;
      const bar = q('.k-wall').children[i]?.querySelector('i');
      if (bar) bar.style.transform = `scaleX(${Math.min(1, h.p / dur(h))})`;
      if (h.p >= dur(h)) sold(i);
    });
    const n = S.orders.length;
    S.orders = S.orders.filter((o) => (o.t -= DT) > 0);
    if (S.orders.length < 2 && !S.busy) newOrder();
    if (S.orders.length !== n) orders();
    else if (!S.busy) q('.k-orders').querySelectorAll('time').forEach((t, i) => (t.textContent = Math.ceil(S.orders[i].t)));
  }, DT * 1000);
  newOrder();
  newOrder();
  for (let i = 0; i < 5; i++) S.hooks[i] = { it: roll(CASES[i % CASES.length]), m: i % 3, p: 0 };
  step(0)();
  wall();
  orders();
  return () => clearInterval(iv);
}
