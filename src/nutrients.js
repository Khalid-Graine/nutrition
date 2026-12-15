// Every nutrient the app knows about.
// `nums` are USDA FoodData Central nutrient numbers; the first one found wins.
// `scale` converts a fallback unit to ours (for example vitamin D in IU -> µg).

export const NUTRIENTS = [
  // General
  { key: 'kcal', name: 'Energy', unit: 'kcal', group: 'General', nums: ['208', '958', '957'] },
  { key: 'water', name: 'Water', unit: 'g', group: 'General', nums: ['255'] },
  { key: 'caffeine', name: 'Caffeine', unit: 'mg', group: 'General', nums: ['262'] },
  { key: 'alcohol', name: 'Alcohol', unit: 'g', group: 'General', nums: ['221'] },

  // Carbs
  { key: 'carbs', name: 'Carbs', unit: 'g', group: 'Carbohydrates', nums: ['205'] },
  { key: 'fiber', name: 'Fiber', unit: 'g', group: 'Carbohydrates', nums: ['291'] },
  { key: 'sugars', name: 'Sugars', unit: 'g', group: 'Carbohydrates', nums: ['269', '269.3'] },
  { key: 'addedSugars', name: 'Added Sugars', unit: 'g', group: 'Carbohydrates', nums: ['539'] },

  // Fats
  { key: 'fat', name: 'Fat', unit: 'g', group: 'Lipids', nums: ['204'] },
  { key: 'satFat', name: 'Saturated', unit: 'g', group: 'Lipids', nums: ['606'] },
  { key: 'monoFat', name: 'Monounsaturated', unit: 'g', group: 'Lipids', nums: ['645'] },
  { key: 'polyFat', name: 'Polyunsaturated', unit: 'g', group: 'Lipids', nums: ['646'] },
  { key: 'transFat', name: 'Trans', unit: 'g', group: 'Lipids', nums: ['605'] },
  { key: 'ala', name: 'Omega-3 (ALA)', unit: 'g', group: 'Lipids', nums: ['851', '619'] },
  { key: 'epa', name: 'Omega-3 (EPA)', unit: 'g', group: 'Lipids', nums: ['629'] },
  { key: 'dha', name: 'Omega-3 (DHA)', unit: 'g', group: 'Lipids', nums: ['621'] },
  { key: 'la', name: 'Omega-6 (LA)', unit: 'g', group: 'Lipids', nums: ['675', '618'] },
  { key: 'cholesterol', name: 'Cholesterol', unit: 'mg', group: 'Lipids', nums: ['601'] },

  // Protein
  { key: 'protein', name: 'Protein', unit: 'g', group: 'Protein', nums: ['203'] },
  { key: 'cystine', name: 'Cystine', unit: 'g', group: 'Protein', nums: ['507'] },
  { key: 'histidine', name: 'Histidine', unit: 'g', group: 'Protein', nums: ['512'] },
  { key: 'isoleucine', name: 'Isoleucine', unit: 'g', group: 'Protein', nums: ['503'] },
  { key: 'leucine', name: 'Leucine', unit: 'g', group: 'Protein', nums: ['504'] },
  { key: 'lysine', name: 'Lysine', unit: 'g', group: 'Protein', nums: ['505'] },
  { key: 'methionine', name: 'Methionine', unit: 'g', group: 'Protein', nums: ['506'] },
  { key: 'phenylalanine', name: 'Phenylalanine', unit: 'g', group: 'Protein', nums: ['508'] },
  { key: 'threonine', name: 'Threonine', unit: 'g', group: 'Protein', nums: ['502'] },
  { key: 'tryptophan', name: 'Tryptophan', unit: 'g', group: 'Protein', nums: ['501'] },
  { key: 'tyrosine', name: 'Tyrosine', unit: 'g', group: 'Protein', nums: ['509'] },
  { key: 'valine', name: 'Valine', unit: 'g', group: 'Protein', nums: ['510'] },

  // Vitamins
  { key: 'b1', name: 'B1 (Thiamine)', unit: 'mg', group: 'Vitamins', nums: ['404'] },
  { key: 'b2', name: 'B2 (Riboflavin)', unit: 'mg', group: 'Vitamins', nums: ['405'] },
  { key: 'b3', name: 'B3 (Niacin)', unit: 'mg', group: 'Vitamins', nums: ['406'] },
  { key: 'b5', name: 'B5 (Pantothenic Acid)', unit: 'mg', group: 'Vitamins', nums: ['410'] },
  { key: 'b6', name: 'B6 (Pyridoxine)', unit: 'mg', group: 'Vitamins', nums: ['415'] },
  { key: 'b12', name: 'B12 (Cobalamin)', unit: 'µg', group: 'Vitamins', nums: ['418'] },
  { key: 'folate', name: 'Folate', unit: 'µg', group: 'Vitamins', nums: ['435', '417'] },
  { key: 'vitA', name: 'Vitamin A', unit: 'µg', group: 'Vitamins', nums: ['320'] },
  { key: 'vitC', name: 'Vitamin C', unit: 'mg', group: 'Vitamins', nums: ['401'] },
  { key: 'vitD', name: 'Vitamin D', unit: 'µg', group: 'Vitamins', nums: ['328', '324'], scale: { '324': 0.025 } },
  { key: 'vitE', name: 'Vitamin E', unit: 'mg', group: 'Vitamins', nums: ['323'] },
  { key: 'vitK', name: 'Vitamin K', unit: 'µg', group: 'Vitamins', nums: ['430'] },

  // Minerals
  { key: 'calcium', name: 'Calcium', unit: 'mg', group: 'Minerals', nums: ['301'] },
  { key: 'copper', name: 'Copper', unit: 'mg', group: 'Minerals', nums: ['312'] },
  { key: 'iron', name: 'Iron', unit: 'mg', group: 'Minerals', nums: ['303'] },
  { key: 'magnesium', name: 'Magnesium', unit: 'mg', group: 'Minerals', nums: ['304'] },
  { key: 'manganese', name: 'Manganese', unit: 'mg', group: 'Minerals', nums: ['315'] },
  { key: 'phosphorus', name: 'Phosphorus', unit: 'mg', group: 'Minerals', nums: ['305'] },
  { key: 'potassium', name: 'Potassium', unit: 'mg', group: 'Minerals', nums: ['306'] },
  { key: 'selenium', name: 'Selenium', unit: 'µg', group: 'Minerals', nums: ['317'] },
  { key: 'sodium', name: 'Sodium', unit: 'mg', group: 'Minerals', nums: ['307'] },
  { key: 'zinc', name: 'Zinc', unit: 'mg', group: 'Minerals', nums: ['309'] },
];

export const NUTRIENT_BY_KEY = Object.fromEntries(NUTRIENTS.map((n) => [n.key, n]));
export const GROUPS = ['General', 'Carbohydrates', 'Lipids', 'Protein', 'Vitamins', 'Minerals'];

// Starting targets (the user changes these in Settings).
// Energy and macros match the user's current Cronometer setup; the rest are common adult daily values.
export const DEFAULT_TARGETS = {
  kcal: 1800, protein: 150, netCarbs: 165, fat: 60,
  water: 3700, fiber: 38, addedSugars: 36, satFat: 20, cholesterol: 300,
  b1: 1.2, b2: 1.3, b3: 16, b5: 5, b6: 1.3, b12: 2.4, folate: 400,
  vitA: 900, vitC: 90, vitD: 15, vitE: 15, vitK: 120,
  calcium: 1000, copper: 0.9, iron: 8, magnesium: 400, manganese: 2.3,
  phosphorus: 700, potassium: 3400, selenium: 55, sodium: 2300, zinc: 11,
  cystine: 0.8, histidine: 1.1, isoleucine: 1.5, leucine: 3.3, lysine: 3.0,
  methionine: 0.8, phenylalanine: 1.3, threonine: 1.6, tryptophan: 0.4, tyrosine: 1.3, valine: 1.9,
};

// Shown on the "Highlighted" card, like Cronometer.
export const HIGHLIGHTED = ['fiber', 'sodium', 'satFat', 'magnesium', 'epa', 'cholesterol', 'addedSugars', 'iron'];
// For these, going OVER the target is bad (bar turns red).
export const LIMITS = new Set(['sodium', 'satFat', 'cholesterol', 'addedSugars', 'transFat']);

// --- reading USDA data -------------------------------------------------

// USDA sends nutrients in two shapes:
//   search results: { nutrientNumber, unitName, value }
//   food details:   { nutrient: { number, unitName }, amount }
function readRow(row) {
  if (row.nutrient) {
    return { num: String(row.nutrient.number ?? ''), unit: row.nutrient.unitName, value: row.amount };
  }
  return { num: String(row.nutrientNumber ?? ''), unit: row.unitName, value: row.value };
}

// Turn a USDA nutrient list (values per 100 g) into { key: amountPer100g }.
export function parseNutrients(foodNutrients = []) {
  const byNum = {};
  for (const row of foodNutrients) {
    const { num, unit, value } = readRow(row);
    if (!num || typeof value !== 'number') continue;
    if (num === '208' && unit && unit.toUpperCase() !== 'KCAL') continue; // skip kJ
    if (!(num in byNum)) byNum[num] = value;
  }
  const out = {};
  for (const n of NUTRIENTS) {
    for (const num of n.nums) {
      if (num in byNum) {
        out[n.key] = byNum[num] * (n.scale?.[num] ?? 1);
        break;
      }
    }
  }
  return out;
}

// Amounts for `grams` of a food, from its per-100 g values.
export function scale(per100, grams) {
  const out = {};
  const f = grams / 100;
  for (const [k, v] of Object.entries(per100 || {})) out[k] = v * f;
  return out;
}

// Add up many nutrient maps.
export function sum(list) {
  const out = {};
  for (const m of list) for (const [k, v] of Object.entries(m)) out[k] = (out[k] || 0) + v;
  return out;
}

export function netCarbs(n) {
  if (n.carbs == null) return undefined;
  return Math.max(0, n.carbs - (n.fiber || 0));
}

// Share of calories from protein / net carbs / fat (4 / 4 / 9 kcal per gram).
export function macroSplit(n) {
  const p = (n.protein || 0) * 4;
  const c = (netCarbs(n) || 0) * 4;
  const f = (n.fat || 0) * 9;
  const total = p + c + f;
  if (!total) return { protein: 0, carbs: 0, fat: 0 };
  return { protein: p / total, carbs: c / total, fat: f / total };
}

export function fmt(v, unit) {
  if (v == null || Number.isNaN(v)) return '–';
  return v.toFixed(v > 0 && v < 1 && unit !== 'kcal' ? 2 : 1);
}
