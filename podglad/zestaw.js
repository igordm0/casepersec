// Wersja 1. Zestaw: to, co wydropisz, zakładasz. Założone skiny zarabiają same.
import { CASES, $$, img, money, esc, make, roll, pop, calm, RAR } from './core.js';
const FIELD = ['#1f49c4', '#5b2ac2', '#a81f92', '#b3222b', '#a96f06'];
const SLOTS = [
  ['Pistolet', /^(Glock|USP|P2000|P250|Five|Tec|CZ75|Dual|Desert|R8|Zeus)/, 'Glock-18 | Block-18'],
  ['SMG', /^(MAC|MP|UMP|P90|PP)/, 'MAC-10 | Light Box'],
  ['Ciężka', /^(Nova|XM|MAG|Sawed|M249|Negev)/, 'Nova | Dark Sigil'],
  ['Karabin', /^(AK|M4|AUG|SG 5|FAMAS|Galil)/, 'AK-47 | Inheritance'],
  ['Snajperka', /^(AWP|SSG|SCAR|G3SG1)/, 'AWP | Chrome Cannon'],
  ['Nóż', /(Knife|Bayonet|Karambit|Daggers)/, null],
  ['Rękawice', /(Gloves|Wraps)/, null],
];
const slotOf = (it) => SLOTS.findIndex(([, re]) => re.test(it.gun));
const rate = (it) => (it ? 0.09 * it.v ** 0.55 * (1 + 0.3 * it.r) : 0);
export function mount(root) {
  const S = { cash: 30, eq: Array(7).fill(null), f: 3, c: 0, busy: false, drop: null };
  S.eq[0] = make('Glock-18 | Block-18', 'FT');
  S.eq[1] = make('MAC-10 | Light Box', 'MW');
  S.eq[3] = make('M4A1-S | Black Lotus', 'FT');
  const el = $$(`<section class="z">
    <div class="z-word" aria-hidden="true"></div>
    <div class="z-strip" hidden><div></div></div>
    <button class="z-gun"><img alt=""></button>
    <header><b class="z-cash"></b><span class="z-rate"></span></header>
    <div class="z-what"></div>
    <div class="z-slots"></div>
    <aside><button class="z-prev" aria-label="Poprzednia skrzynka">‹</button><img class="z-case" alt=""><button class="z-next" aria-label="Następna skrzynka">›</button><b class="z-cname"></b><button class="z-open"></button></aside>
    <div class="z-drop" hidden></div>
  </section>`);
  root.append(el);
  const q = (s) => el.querySelector(s),
    ghost = SLOTS.map((s, i) => (s[2] ? make(s[2]).img : make(CASES.flatMap((c) => c.rare).find((n) => SLOTS[i][1].test(n)) || CASES[0].rare[0]).img));
  const full = () => S.eq.every(Boolean),
    perSec = () => S.eq.reduce((a, x) => a + rate(x), 0) * (full() ? 2 : 1);
  const paint = (it) => {
    el.style.setProperty('--f', FIELD[it ? it.r : 0]);
    q('.z-word').textContent = it ? it.gun : SLOTS[S.f][0];
  };
  function cash() {
    q('.z-cash').textContent = money(S.cash);
    const c = CASES[S.c];
    q('.z-open').disabled = S.busy || S.cash < c.cost;
    q('.z-open').textContent = S.cash < c.cost ? `Brakuje ${money(c.cost - S.cash)}` : `Otwórz za ${money(c.cost)}`;
  }
  function draw() {
    const it = S.eq[S.f],
      n = S.eq.filter(Boolean).length;
    paint(it);
    q('.z-gun').hidden = S.busy || !!S.drop;
    q('.z-gun').classList.toggle('empty', !it);
    q('.z-gun img').src = it ? it.img : ghost[S.f];
    q('.z-what').hidden = S.busy || !!S.drop;
    q('.z-what').innerHTML = it ? `<b>${esc(it.skin)}</b><span>${RAR[it.r]} ${it.w}, wart ${money(it.v)}</span>` : `<b>${SLOTS[S.f][0]}: puste miejsce</b><span>Wydropisz i załóż, zacznie zarabiać</span>`;
    q('.z-rate').textContent = `${money(perSec())} na sekundę${full() ? ', komplet ×2' : `, ${n} z 7 do kompletu ×2`}`;
    q('.z-slots').innerHTML = SLOTS.map(
      ([name], i) =>
        `<button data-i="${i}" class="${i === S.f ? 'on' : ''} ${S.eq[i] ? '' : 'no'}" style="--c:${S.eq[i] ? FIELD[S.eq[i].r] : 'transparent'}"><img src="${S.eq[i] ? S.eq[i].img : ghost[i]}" alt=""><span>${name}</span><b>${S.eq[i] ? '+' + money(rate(S.eq[i])) : ''}</b></button>`,
    ).join('');
    const c = CASES[S.c];
    q('.z-case').src = img(c.img);
    q('.z-cname').textContent = c.short;
    cash();
  }

  q('.z-slots').addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (!b || S.busy || S.drop) return;
    S.f = +b.dataset.i;
    draw();
  });
  const step = (d) => () => {
    if (S.busy) return;
    S.c = (S.c + d + CASES.length) % CASES.length;
    draw();
  };
  q('.z-prev').onclick = step(-1);
  q('.z-next').onclick = step(1);
  // strzał: klikanie zarabia, a moc zależy od broni w ręku
  q('.z-gun').addEventListener('pointerdown', (e) => {
    const it = S.eq[S.f],
      v = it ? 0.05 + it.v * 0.012 : 0.02;
    S.cash += v;
    cash();
    const r = el.getBoundingClientRect();
    pop(el, e.clientX - r.left, e.clientY - r.top, '+' + money(v));
    if (!calm.matches)
      q('.z-gun img').animate([{ transform: 'none' }, { transform: 'translate(26px,-6px) rotate(5deg)', offset: 0.18 }, { transform: 'none' }], { duration: 230, easing: 'cubic-bezier(.2,.9,.3,1)' });
  });
  let raf = 0;
  q('.z-open').onclick = () => {
    const c = CASES[S.c];
    if (S.busy || S.cash < c.cost) return;
    if (S.drop) keep(false);
    S.cash -= c.cost;
    S.busy = true;
    draw();
    const win = roll(c),
      N = 34,
      row = Array.from({ length: N + 4 }, (_, i) => (i === N ? win : roll(c)));
    const strip = q('.z-strip'),
      tr = strip.firstElementChild;
    strip.hidden = false;
    tr.innerHTML = row.map((x) => `<figure style="--c:${FIELD[x.r]}"><img src="${x.img}" alt=""></figure>`).join('');
    const W = tr.firstElementChild.offsetWidth,
      mid = strip.clientWidth * 0.5,
      end = N * W + W * (0.3 + Math.random() * 0.4) - mid,
      T = calm.matches ? 600 : 4300,
      t0 = performance.now();
    let last = -1,
      lastT = 0;
    const run = (t) => {
      const k = Math.min(1, (t - t0) / T),
        x = end * (1 - (1 - k) ** 4);
      tr.style.transform = `translateX(${-x}px)`;
      const i = Math.floor((x + mid) / W);
      // tło bierze kolor skina pod środkiem, ale najwyżej 2 razy na sekundę, żeby nie migało
      if (i !== last && t - lastT > 480 && row[i]) {
        last = i;
        lastT = t;
        paint(row[i]);
      }
      if (k < 1) return (raf = requestAnimationFrame(run));
      setTimeout(() => land(win), 260);
    };
    raf = requestAnimationFrame(run);
  };
  function land(win) {
    if (!el.isConnected) return;
    S.busy = false;
    S.drop = win;
    q('.z-strip').hidden = true;
    const i = slotOf(win),
      old = S.eq[i],
      d = rate(win) - rate(old);
    S.f = i;
    draw();
    paint(win);
    const box = q('.z-drop');
    box.hidden = false;
    box.innerHTML = `<img src="${win.img}" alt=""><div class="z-dt"><b>${esc(win.skin)}</b><span>${RAR[win.r]} ${win.w}, wart ${money(win.v)}</span><em class="${d > 0 ? 'up' : 'dn'}">${
      old ? (d > 0 ? `Lepszy od Twojego o ${money(d)} na sekundę` : `Słabszy od Twojego o ${money(-d)} na sekundę`) : `Nowe miejsce w zestawie: +${money(d)} na sekundę`
    }</em><div><button data-k="1" class="${d > 0 ? 'main' : ''}">Załóż</button><button data-k="0" class="${d > 0 ? '' : 'main'}">Sprzedaj za ${money(win.v)}</button></div></div>`;
    if (!calm.matches) box.firstElementChild.animate([{ transform: 'scale(.55) rotate(-9deg)', opacity: 0 }, { transform: 'scale(1.06) rotate(1deg)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1)' });
  }
  function keep(wear) {
    const w = S.drop,
      i = slotOf(w);
    if (wear) {
      if (S.eq[i]) S.cash += S.eq[i].v;
      S.eq[i] = w;
    } else S.cash += w.v;
    S.drop = null;
    q('.z-drop').hidden = true;
    draw();
  }
  q('.z-drop').addEventListener('click', (e) => e.target.dataset.k && keep(e.target.dataset.k === '1'));
  const iv = setInterval(() => {
    S.cash += perSec() / 5;
    cash();
  }, 200);
  draw();
  return () => {
    clearInterval(iv);
    cancelAnimationFrame(raf);
  };
}


