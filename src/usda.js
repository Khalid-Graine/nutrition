import { parseNutrients } from './nutrients.js';

const BASE = 'https://api.nal.usda.gov/fdc/v1';
const KEY = import.meta.env?.VITE_USDA_API_KEY || 'DEMO_KEY';
const DATA_TYPES = ['Foundation', 'SR Legacy', 'Survey (FNDDS)', 'Branded'];

async function call(path, body) {
  const url = `${BASE}${path}?api_key=${encodeURIComponent(KEY.trim())}`;
  const res = await fetch(url, body
    ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
    : undefined);
  if (res.ok) return res.json();
  if (res.status === 429) throw new Error('Too many searches right now. Add your own free USDA key (see README).');
  if (res.status === 403) throw new Error('USDA key is not working. Check VITE_USDA_API_KEY in .env, then restart.');
  // Show USDA's own reason, so problems are easy to find.
  let why = '';
  try { const j = await res.json(); why = j.message || j.error?.message || JSON.stringify(j); } catch { /* not JSON */ }
  throw new Error(`USDA error ${res.status}${why ? `: ${why}` : ''}`);
}

function niceName(s = '') {
  // USDA often shouts in CAPS: "PROTEIN POWDER" -> "Protein Powder"
  return /[A-Z]/.test(s) && s === s.toUpperCase() ? s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : s;
}

// Turn one USDA food (search result or details) into our simple shape.
export function toFood(raw) {
  const portions = [];
  if (raw.servingSize && /^(g|grm|ml|mlt)$/i.test(raw.servingSizeUnit || '')) {
    portions.push({ label: niceName(raw.householdServingFullText || 'serving'), grams: raw.servingSize });
  }
  for (const p of raw.foodPortions || []) {
    if (!p.gramWeight) continue;
    const unit = p.measureUnit?.name && p.measureUnit.name !== 'undetermined' ? p.measureUnit.name : '';
    const label = (p.portionDescription && p.portionDescription !== 'Quantity not specified')
      ? p.portionDescription
      : [p.amount ?? p.value ?? 1, unit, p.modifier].filter(Boolean).join(' ');
    portions.push({ label: niceName(label), grams: p.gramWeight });
  }
  return {
    fdcId: raw.fdcId,
    name: niceName(raw.description),
    brand: niceName(raw.brandName || raw.brandOwner || ''),
    source: raw.dataType || '',
    per100: parseNutrients(raw.foodNutrients),
    // Same name twice (USDA does that) would confuse the unit picker.
    portions: portions.filter((p, i) => portions.findIndex((q) => q.label === p.label) === i),
  };
}

export async function searchFoods(query) {
  // POST with JSON: USDA reads the list of data types correctly this way.
  const data = await call('/foods/search', { query, pageSize: 30, dataType: DATA_TYPES });
  // Plain foods (USDA lab data) first, store brands after:
  // "egg" should show real eggs before a candy egg.
  const foods = (data.foods || []).map(toFood);
  return [...foods.filter((f) => f.source !== 'Branded'), ...foods.filter((f) => f.source === 'Branded')];
}

// Full details: more nutrients (like amino acids) and real portion sizes.
export async function getFood(fdcId) {
  return toFood(await call(`/food/${fdcId}`));
}
