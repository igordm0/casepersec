// Wspólne dla trzech wersji: dane skrzynek, losowanie, pieniądze.
export const RAR = ['Mil-Spec', 'Restricted', 'Classified', 'Covert', '★'];
const ODDS = [0.7, 0.2, 0.065, 0.025, 0.01]; // podkręcone względem gry, żeby w podglądzie coś się działo
const WEAR = [['FN', 0.1], ['MW', 0.25], ['FT', 0.35], ['WW', 0.15], ['BS', 0.15]];
const NAMES = ['Kilowatt Case', 'Recoil Case', 'Dreams & Nightmares Case', 'Fracture Case', 'Snakebite Case'];
export let D, CASES;
export const $$ = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const money = (v) => {
  const a = Math.abs(v),
    s = a >= 10000 ? Math.round(a).toLocaleString('pl-PL') : a.toFixed(2).replace('.', ',');
  return (v < 0 ? '−' : '') + '$' + s;
};
export const img = (hash) => D.cdn + hash + '/512fx384f';
export async function load() {
  D = await (await fetch('../data.json')).json();
  CASES = NAMES.map((n) => D.cases.find((c) => c.name === n))
    .filter(Boolean)
    .map((c) => ({ name: c.name, short: c.name.replace(' Case', ''), img: c.img, cost: Math.round((c.price + D.key) * 100) / 100, items: c.items, rare: c.rare }));
}
let id = 1;
export function make(name, wear) {
  const s = D.skins[name],
    has = Object.keys(s.p || {});
  let w = wear;
  if (!w || !s.p[w]) {
    let x = Math.random();
    w = WEAR.find(([, p]) => (x -= p) <= 0)?.[0] || 'FT';
    if (!s.p[w]) w = has[0];
  }
  const [gun, skin] = name.replace('★ ', '').split(' | ');
  return { id: id++, name, gun, skin: skin || 'Vanilla', w, r: Math.min(4, s.r), v: Math.max(0.03, s.p[w] || 0.03), img: img(s.img) };
}
export function roll(c) {
  let x = Math.random(),
    r = ODDS.findIndex((p) => (x -= p) <= 0);
  if (r < 0) r = 0;
  let pool = r === 4 ? c.rare : c.items.filter((n) => D.skins[n]?.r === r);
  if (!pool.length) pool = c.items;
  return make(pool[(Math.random() * pool.length) | 0]);
}
export const calm = matchMedia('(prefers-reduced-motion:reduce)');
/** Wylatująca liczba przy palcu. */
export function pop(host, x, y, text, cls = '') {
  const e = $$(`<b class="pop ${cls}">${text}</b>`);
  e.style.left = x + 'px';
  e.style.top = y + 'px';
  host.append(e);
  e.animate([{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 1 }, { transform: 'translate(-50%,-90px) scale(1)', opacity: 0 }], {
    duration: 750,
    easing: 'cubic-bezier(.2,.8,.3,1)',
  }).onfinish = () => e.remove();
}
