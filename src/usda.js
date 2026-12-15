import { parseNutrients } from './nutrients.js';

const BASE = 'https://api.nal.usda.gov/fdc/v1';
const KEY = import.meta.env?.VITE_USDA_API_KEY || 'DEMO_KEY';
const DATA_TYPES = ['Foundation', 'SR Legacy', 'Survey (FNDDS)', 'Branded'];

async function get(path, params = {}) {
  const url = new URL(BASE + path);
  url.searchParams.set('api_key', KEY);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url);
  if (res.status === 429) throw new Error('Too many searches right now. Add your own free USDA key (see README).');
  if (!res.ok) throw new Error(`USDA error ${res.status}`);
  return res.json();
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
  const data = await get('/foods/search', {
    query,
    pageSize: 30,
    dataType: DATA_TYPES.join(','),
  });
  // Plain foods (USDA lab data) first, store brands after:
  // "egg" should show real eggs before a candy egg.
  const foods = (data.foods || []).map(toFood);
  return [...foods.filter((f) => f.source !== 'Branded'), ...foods.filter((f) => f.source === 'Branded')];
}

// Full details: more nutrients (like amino acids) and real portion sizes.
export async function getFood(fdcId) {
  return toFood(await get(`/food/${fdcId}`));
}
