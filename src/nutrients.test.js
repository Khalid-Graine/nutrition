import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNutrients, scale, sum, netCarbs, macroSplit } from './nutrients.js';
import { toFood } from './usda.js';

// Shape of a USDA search result (Branded)
const searchItem = {
  fdcId: 1, description: 'PROTEIN POWDER', brandName: 'ACME', dataType: 'Branded',
  servingSize: 30, servingSizeUnit: 'GRM', householdServingFullText: '1 scoop',
  foodNutrients: [
    { nutrientNumber: '208', unitName: 'KCAL', value: 400 },
    { nutrientNumber: '268', unitName: 'KJ', value: 1674 },
    { nutrientNumber: '203', unitName: 'G', value: 80 },
    { nutrientNumber: '204', unitName: 'G', value: 5 },
    { nutrientNumber: '205', unitName: 'G', value: 10 },
    { nutrientNumber: '291', unitName: 'G', value: 3 },
    { nutrientNumber: '324', unitName: 'IU', value: 400 },
  ],
};

// Shape of a USDA details result (SR Legacy)
const detailItem = {
  fdcId: 2, description: 'Chicken, broilers or fryers, breast, meat only, raw', dataType: 'SR Legacy',
  foodNutrients: [
    { nutrient: { number: '208', unitName: 'kcal' }, amount: 120 },
    { nutrient: { number: '203', unitName: 'g' }, amount: 22.5 },
    { nutrient: { number: '505', unitName: 'g' }, amount: 2.1 },
  ],
  foodPortions: [
    { amount: 1, modifier: 'breast', gramWeight: 118, measureUnit: { name: 'undetermined' } },
    { amount: 1, modifier: 'breast', gramWeight: 118, measureUnit: { name: 'undetermined' } },
  ],
};

test('reads both USDA shapes', () => {
  const a = parseNutrients(searchItem.foodNutrients);
  assert.equal(a.kcal, 400); // kJ row ignored
  assert.equal(a.protein, 80);
  assert.equal(a.vitD, 10); // 400 IU -> 10 µg
  const b = parseNutrients(detailItem.foodNutrients);
  assert.equal(b.kcal, 120);
  assert.equal(b.lysine, 2.1);
});

test('builds food with portions', () => {
  const f = toFood(searchItem);
  assert.equal(f.name, 'Protein Powder');
  assert.equal(f.brand, 'Acme');
  assert.deepEqual(f.portions, [{ label: '1 scoop', grams: 30 }]);
  const c = toFood(detailItem);
  assert.deepEqual(c.portions, [{ label: '1 breast', grams: 118 }]); // repeat removed
});

test('math', () => {
  const n = scale({ kcal: 120, protein: 22.5 }, 228);
  assert.ok(Math.abs(n.kcal - 273.6) < 1e-9);
  assert.deepEqual(sum([{ a: 1 }, { a: 2, b: 3 }]), { a: 3, b: 3 });
  assert.equal(netCarbs({ carbs: 10, fiber: 3 }), 7);
  const s = macroSplit({ protein: 10, carbs: 0, fat: 0 });
  assert.equal(s.protein, 1);
});
