import { load } from './core.js';
import * as zestaw from './zestaw.js';
import * as sterta from './sterta.js';
import * as sklep from './sklep.js';
const V = { 1: zestaw, 2: sterta, 3: sklep },
  app = document.getElementById('app');
let stop = null;
function show(n) {
  stop?.();
  app.replaceChildren();
  document.body.className = 'b' + n;
  document.querySelectorAll('#sw button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === String(n)));
  stop = V[n].mount(app);
  history.replaceState(null, '', '#' + n);
}
document.getElementById('sw').addEventListener('click', (e) => e.target.dataset.v && show(+e.target.dataset.v));
document.addEventListener('gesturestart', (e) => e.preventDefault());
try {
  await load();
  show(+location.hash.slice(1) in V ? +location.hash.slice(1) : 1);
} catch (e) {
  console.error(e);
  app.innerHTML = '<p class="load">Nie udało się wczytać skinów. Odśwież stronę.</p>';
}
