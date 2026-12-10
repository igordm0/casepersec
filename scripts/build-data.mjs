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

const price = new Map();
for (const m of market) {
  const p = m.suggested_price ?? m.median_price ?? m.min_price;
  if (p) price.set(m.market_hash_name, Math.round(p * 100) / 100);
}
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
// Pakiety pamiątkowe (Souvenir) – kolekcje map, bez klucza, skiny z dopiskiem Souvenir
let nSouv = 0;
for (const c of crates.filter(c => c.type === 'Souvenir').reverse()) {
  if (nSouv >= MAX_SOUVENIRS) break;
  const cp = price.get(c.market_hash_name || c.name);
  if (!cp || !c.contains?.length) continue;
  const items = c.contains.filter(i => TIER[i.rarity?.name] != null).map(i => addSkin(i, false, true)).filter(n => out.skins[n].v);
  if (items.length < 5) continue;
  out.cases.push({ name: c.name, img: shortImg(c.image), price: cp, date: c.first_sale_date, items: [...new Set(items)], rare: [], kind: 'souvenir', key: 0 });
  nSouv++;
}
out.cases.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
out.tv = 2;

const json = JSON.stringify(out);
if (out.cases.length < 10) throw new Error(`Za mało skrzynek z cenami (${out.cases.length}) – nie nadpisuję danych`);
writeFileSync('data.json', json);
console.log(`OK: ${out.cases.length} skrzynek, ${Object.keys(out.skins).length} skinów, ${(json.length / 1024).toFixed(0)} KB`);
