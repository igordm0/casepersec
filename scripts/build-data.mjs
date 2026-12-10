// Buduje data.json dla CASEperSEC: prawdziwe skrzynki CS2 + aktualne ceny.
// Uruchamiane codziennie przez GitHub Actions (.github/workflows/data.yml).
// Źródła: ByMykel/CSGO-API (zawartość skrzynek, floaty) i publiczne API Skinport (ceny).
import { writeFileSync, readFileSync, existsSync } from 'node:fs';

const API = 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en';
const KEY_PRICE = 2.49; // cena klucza w sklepie Steam (USD)
const WEARS = [['FN', 'Factory New'], ['MW', 'Minimal Wear'], ['FT', 'Field-Tested'], ['WW', 'Well-Worn'], ['BS', 'Battle-Scarred']];
const TIER = { 'Mil-Spec Grade': 0, 'Restricted': 1, 'Classified': 2, 'Covert': 3, 'Consumer Grade': 5, 'Industrial Grade': 6 };
const CDN = 'https://community.akamai.steamstatic.com/economy/image/';
const shortImg = u => (u || '').startsWith(CDN) ? u.slice(CDN.length) : (u || '');

const getJSON = async (url, opts) => {
  const r = await fetch(url, opts);
  if (!r.ok) throw new Error(`${url} -> HTTP ${r.status}`);
  return r.json();
};

const [crates, skins, stickers] = await Promise.all([getJSON(`${API}/crates.json`), getJSON(`${API}/skins.json`), getJSON(`${API}/stickers.json`)]);
const stickerById = new Map(stickers.map(s => [s.id, s]));
const STIER = { 'High Grade': 0, 'Remarkable': 1, 'Exotic': 2, 'Extraordinary': 3 };
const MAX_CAPSULES = 70, MAX_SOUVENIRS = 200;

let market;
if (process.env.PRICES_FILE) market = JSON.parse(readFileSync(process.env.PRICES_FILE, 'utf8')); // test lokalny
else market = await getJSON('https://api.skinport.com/v1/items?app_id=730&currency=USD&tradable=0', { headers: { 'Accept-Encoding': 'br' } });

// Ceny: najpierw prawdziwe transakcje (mediana sprzedaży 30 → 90 → 7 dni),
// potem najtańsza oferta, a dopiero na końcu „sugerowana” cena Skinporta (bywa zawyżona przy rzadkich przedmiotach).
let sales = [];
if (!process.env.PRICES_FILE) {
  try { sales = await getJSON('https://api.skinport.com/v1/sales/history?app_id=730&currency=USD', { headers: { 'Accept-Encoding': 'br' } }); }
  catch (e) { console.warn('Historia sprzedaży niedostępna:', e.message); }
}
const sold = new Map();
for (const h of sales) for (const q of [h.last_30_days, h.last_90_days, h.last_7_days]) if (q && q.volume > 0 && q.median) { sold.set(h.market_hash_name, q.median); break; }
const price = new Map();
let fromSales = 0;
for (const m of market) {
  let p = sold.get(m.market_hash_name);
  if (p) fromSales++;
  else p = (m.min_price && m.suggested_price) ? Math.min(m.min_price, m.suggested_price) : (m.min_price ?? m.suggested_price ?? m.median_price);
  if (p) price.set(m.market_hash_name, Math.round(p * 100) / 100);
}
console.log(`Ceny z transakcji: ${fromSales}, z ofert: ${price.size - fromSales}`);
const skinById = new Map(skins.map(s => [s.id, s]));

const out = { updated: new Date().toISOString(), currency: 'USD', key: KEY_PRICE, cdn: CDN, cases: [], skins: {} };

function addSkin(ref, rare, souv) {
  const s = skinById.get(ref.id);
  const name = ref.name;
  if (out.skins[name]) { if (souv && !out.skins[name].v) addSouv(name, s); return name; }
  const tier = rare ? 4 : TIER[ref.rarity?.name] ?? 0;
  const wears = s?.wears?.length ? s.wears.map(w => WEARS.find(x => x[1] === w.name)?.[0]).filter(Boolean) : [];
  const st = !!s?.stattrak;
  const p = {}, ps = {};
  if (wears.length) {
    for (const [k, full] of WEARS) {
      if (!wears.includes(k)) continue;
      const v = price.get(`${name} (${full})`); if (v) p[k] = v;
      if (st) {
        const stName = rare ? name.replace('★ ', '★ StatTrak™ ') : `StatTrak™ ${name}`;
        const vs = price.get(`${stName} (${full})`); if (vs) ps[k] = vs;
      }
    }
  } else {
    // nóż "vanilla" – bez stanu zużycia
    const v = price.get(name); if (v) p.V = v;
    if (st) { const vs = price.get(name.replace('★ ', '★ StatTrak™ ')); if (vs) ps.V = vs; }
  }
  out.skins[name] = {
    r: tier,
    img: shortImg(ref.image || s?.image),
    min: s?.min_float ?? 0, max: s?.max_float ?? 1,
    st: st ? 1 : 0,
    p, ...(Object.keys(ps).length ? { s: ps } : {})
  };
  if (souv) addSouv(name, s);
  return name;
}
function addSouv(name, s) {
  const pv = {};
  for (const [k, full] of WEARS) { const v = price.get(`Souvenir ${name} (${full})`); if (v) pv[k] = v; }
  if (Object.keys(pv).length) out.skins[name].v = pv;
}

for (const c of crates) {
  if (c.type !== 'Case' || !c.contains?.length) continue;
  const cp = price.get(c.market_hash_name || c.name);
  if (!cp) continue; // bez ceny skrzynki nie da się jej sensownie wycenić
  const items = c.contains.map(i => addSkin(i, false));
  const rare = (c.contains_rare || []).map(i => addSkin(i, true));
  out.cases.push({ name: c.name, img: shortImg(c.image), price: cp, date: c.first_sale_date, items, rare: [...new Set(rare)] });
}
// Kapsuły z naklejkami – bez klucza, naklejki bez stanu zużycia
const caps = crates.filter(c => c.type === 'Sticker Capsule' && c.contains?.length && price.get(c.market_hash_name || c.name))
  .sort((a, b) => (b.first_sale_date || '').localeCompare(a.first_sale_date || ''));
let nCaps = 0;
for (const c of caps) {
  if (nCaps >= MAX_CAPSULES) break;
  const items = [];
  for (const i of c.contains) {
    const st = stickerById.get(i.id);
    const name = st?.market_hash_name || st?.name || (i.name.startsWith('Sticker | ') ? i.name : 'Sticker | ' + i.name);
    const v = price.get(name);
    const tier = STIER[i.rarity?.name];
    if (!v || tier == null) continue;
    if (!out.skins[name]) out.skins[name] = { r: tier, img: shortImg(i.image || st?.image), min: 0, max: 0, st: 0, nw: 1, k: 'st', p: { V: v } };
    items.push(name);
  }
  if (items.length < 4) continue;
  out.cases.push({ name: c.name, img: shortImg(c.image), price: price.get(c.market_hash_name || c.name), date: c.first_sale_date, items: [...new Set(items)], rare: [], kind: 'sticker', key: 0 });
  nCaps++;
}
// Pakiety pamiątkowe (Souvenir) – po jednym na mapę (kolekcję), zawsze najstarszy dostępny z ceną
const souvColl = c => { const cnt = {}; for (const i of c.contains || []) for (const col of skinById.get(i.id)?.collections || []) cnt[col.name] = (cnt[col.name] || 0) + 1;
  return Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]?.[0]; };
const souvMaps = new Set();
let nSouv = 0;
for (const c of crates.filter(c => c.type === 'Souvenir')) { // kolejność API = chronologiczna (od najstarszych)
  const map = souvColl(c);
  if (!map || souvMaps.has(map)) continue;
  const cp = price.get(c.market_hash_name || c.name);
  if (!cp || !c.contains?.length) continue;
  const items = c.contains.filter(i => TIER[i.rarity?.name] != null).map(i => addSkin(i, false, true)).filter(n => out.skins[n].v);
  if (items.length < 5) continue;
  souvMaps.add(map);
  out.cases.push({ name: c.name, img: shortImg(c.image), price: cp, date: c.first_sale_date, items: [...new Set(items)], rare: [], kind: 'souvenir', key: 0, map: map.replace(/^The | Collection$/g, '') });
  nSouv++;
}
console.log(`Pamiątki: ${nSouv} map`);
// Kolekcje (np. Assault, Aztec, Militia) – skiny z kolekcji, które nie należą do żadnej skrzynki; cena liczona w grze z zawartości
const caseColls = new Set();
for (const c of crates) if (c.type === 'Case') for (const i of c.contains || []) for (const col of skinById.get(i.id)?.collections || []) caseColls.add(col.name);
const colls = new Map();
for (const sk of skins) {
  if (sk.name.startsWith('★')) continue;
  for (const col of sk.collections || []) {
    if (caseColls.has(col.name) || !/^The .+ Collection$/.test(col.name)) continue;
    if (!colls.has(col.name)) colls.set(col.name, { img: col.image, list: [] });
    colls.get(col.name).list.push(sk);
  }
}
let nColl = 0;
for (const [cname, c] of colls) {
  const items = c.list.filter(sk => TIER[sk.rarity?.name] != null).map(sk => addSkin({ id: sk.id, name: sk.name, rarity: sk.rarity, image: sk.image }, false)).filter(n => Object.keys(out.skins[n].p).length);
  if (items.length < 5) continue;
  out.cases.push({ name: cname.replace(/^The /, ''), img: shortImg(c.img), price: 0, items: [...new Set(items)], rare: [], kind: 'collection', key: 0 });
  nColl++;
}
console.log(`Kolekcje: ${nColl}`);
out.cases.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
out.tv = 2;

// Zabezpieczenia przed absurdalnymi cenami:
// gorszy stan zużycia nie może być wart >30% więcej niż najbliższy lepszy, a StatTrak™ max 3× zwykła wersja.
const WK = WEARS.map(w => w[0]);
let fixed = 0;
for (const sk of Object.values(out.skins)) {
  for (const t of [sk.p, sk.s, sk.v]) {
    if (!t) continue;
    let best = null;
    for (const k of WK) { if (t[k] == null) continue; if (best != null && t[k] > best * 1.3) { t[k] = Math.round(best * 1.3 * 100) / 100; fixed++; } best = t[k]; }
  }
  if (sk.s) for (const k in sk.s) if (sk.p[k] && sk.s[k] > sk.p[k] * 3) { sk.s[k] = Math.round(sk.p[k] * 3 * 100) / 100; fixed++; }
}
console.log(`Poprawione podejrzane ceny: ${fixed}`);
const json = JSON.stringify(out);
if (out.cases.length < 10) throw new Error(`Za mało skrzynek z cenami (${out.cases.length}) – nie nadpisuję danych`);
writeFileSync('data.json', json);
console.log(`OK: ${out.cases.length} skrzynek, ${Object.keys(out.skins).length} skinów, ${(json.length / 1024).toFixed(0)} KB`);
