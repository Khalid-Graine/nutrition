import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { MEALS, addEntry, deleteEntry, getEntry, updateEntry, useAuth, useTargets } from '../data.jsx';
import { getFood } from '../usda.js';
import { GROUPS, HIGHLIGHTED, NUTRIENTS, fmt, macroSplit, netCarbs, scale } from '../nutrients.js';
import { Bar, Card, NutrientBar, Ring } from '../components/ui.jsx';

const BASE_UNITS = [
  { label: 'g', grams: 1 },
  { label: 'oz', grams: 28.3495 },
];

export default function FoodDetail() {
  const { fdcId, entryId } = useParams();
  const [params] = useSearchParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const targets = useTargets();

  const [food, setFood] = useState(state?.food || null);
  const [entry, setEntry] = useState(null);
  const [amount, setAmount] = useState('');
  const [unitLabel, setUnitLabel] = useState('g');
  const [meal, setMeal] = useState(params.get('meal') || 'breakfast');
  const [error, setError] = useState('');
  const date = entry?.date || params.get('date');

  // Load the food (new) or the saved entry (edit).
  useEffect(() => {
    let alive = true;
    if (entryId) {
      getEntry(user.uid, entryId).then((e) => {
        if (!alive) return;
        if (!e) { setError('This food was deleted.'); return; }
        setEntry(e);
        setFood(e.food);
        setAmount(String(e.amount));
        setUnitLabel(e.unitLabel);
        setMeal(e.meal);
      });
    } else {
      getFood(fdcId)
        .then((full) => {
          if (!alive) return;
          setFood((prev) => ({
            ...full,
            per100: { ...(prev?.per100 || {}), ...full.per100 },
            portions: full.portions.length ? full.portions : prev?.portions || [],
          }));
        })
        .catch((err) => {
          if (!alive) return;
          if (!state?.food) setError(err.message);
          // else: keep the search result's nutrients; fine for logging
        });
    }
    return () => { alive = false; };
  }, [fdcId, entryId, user.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const units = useMemo(() => [...(food?.portions || []), ...BASE_UNITS], [food]);

  // First time we know the food: start with 1 serving if it has one, else 100 g.
  useEffect(() => {
    if (!food || entryId || amount !== '') return;
    if (food.portions?.length) { setAmount('1'); setUnitLabel(food.portions[0].label); }
    else { setAmount('100'); setUnitLabel('g'); }
  }, [food]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <Screen onClose={() => navigate(-1)} title="Food"><p className="p-6 text-red-400">{error}</p></Screen>;
  if (!food) return <Screen onClose={() => navigate(-1)} title="Food"><p className="p-6 text-white/60">Loading…</p></Screen>;

  const unit = units.find((u) => u.label === unitLabel) || BASE_UNITS[0];
  const qty = parseFloat(amount) || 0;
  const grams = qty * unit.grams;
  const n = scale(food.per100, grams);
  const split = macroSplit(n);
  const title = food.name + (food.brand ? ` [${food.brand}]` : '');

  function save() {
    if (!qty) return;
    const data = { meal, amount: qty, unitLabel: unit.label, unitGrams: unit.grams, grams };
    if (entry) updateEntry(user.uid, entry.id, data);
    else addEntry(user.uid, { ...data, date, food: { ...food, brand: food.brand || '' } });
    navigate(`/?d=${date}`, { replace: true });
  }

  function remove() {
    if (!confirm('Delete this food from your diary?')) return;
    deleteEntry(user.uid, entry.id);
    navigate(`/?d=${date}`, { replace: true });
  }

  return (
    <Screen onClose={() => navigate(-1)} title={title}
      footer={
        <div className="flex gap-3">
          {entry && <button onClick={remove} className="h-14 px-5 rounded-full bg-line font-bold">Delete</button>}
          <button onClick={save} disabled={!qty}
            className="flex-1 h-14 rounded-full bg-[#eef1f8] text-black font-bold tracking-widest disabled:opacity-40">
            SAVE
          </button>
        </div>
      }>
      <Card className="!px-0 !py-0">
        <Row label="Amount">
          <input type="number" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)}
            className="w-32 bg-transparent border border-line rounded-lg px-3 h-11 text-right outline-none focus:ring-2 ring-accent" />
        </Row>
        <Row label="Serving Size">
          <select value={unit.label} onChange={(e) => setUnitLabel(e.target.value)}
            className="bg-transparent text-right max-w-[60%] outline-none">
            {units.map((u) => (
              <option key={u.label} value={u.label} className="bg-card">
                {u.label}{u.grams !== 1 && !BASE_UNITS.includes(u) ? ` (${Math.round(u.grams * 10) / 10} g)` : ''}
              </option>
            ))}
          </select>
        </Row>
        <Row label="Group" last>
          <select value={meal} onChange={(e) => setMeal(e.target.value)} className="bg-transparent text-right outline-none">
            {MEALS.map((m) => <option key={m.key} value={m.key} className="bg-card">{m.name}</option>)}
          </select>
        </Row>
      </Card>

      <p className="text-center my-5 leading-7">
        Source: <span className="text-accent">{food.brand ? food.brand : 'USDA'} · {food.source}</span><br />
        <span className="font-semibold">Nutrition for {fmt(grams)} g</span>
      </p>

      <Card title="Energy Summary">
        <div className="flex items-center justify-around py-2">
          <Ring size={130} stroke={10} parts={[
            { value: split.protein, color: '#5ed38c' },
            { value: split.carbs, color: '#46cbdc' },
            { value: split.fat, color: '#c07ed6' },
          ]}>
            <span className="text-2xl font-semibold">{Math.round(n.kcal || 0)}</span><span>kcal</span>
          </Ring>
          <div className="space-y-2 text-lg">
            <div className="text-protein">Protein ({Math.round(split.protein * 100)}%) - <b className="text-white">{fmt(n.protein || 0)}g</b></div>
            <div className="text-carbs">Net Carbs ({Math.round(split.carbs * 100)}%) - <b className="text-white">{fmt(netCarbs(n) || 0)}g</b></div>
            <div className="text-fat">Fat ({Math.round(split.fat * 100)}%) - <b className="text-white">{fmt(n.fat || 0)}g</b></div>
          </div>
        </div>
      </Card>

      <Card title="Macronutrient Targets" className="mt-4">
        <Bar label="Energy" value={n.kcal || 0} target={targets.kcal} unit="kcal" color="#ff8a5c" />
        <Bar label="Protein" value={n.protein || 0} target={targets.protein} unit="g" color="#5ed38c" />
        <Bar label="Net Carbs" value={netCarbs(n) || 0} target={targets.netCarbs} unit="g" color="#46cbdc" />
        <Bar label="Fat" value={n.fat || 0} target={targets.fat} unit="g" color="#c07ed6" />
      </Card>

      <Card title="Highlighted Targets" className="mt-4">
        <div className="grid grid-cols-2 gap-x-6">
          {HIGHLIGHTED.map((k) => <NutrientBar key={k} k={k} values={n} targets={targets} compact />)}
        </div>
      </Card>

      <Card title="Complete Nutrient Summary" className="mt-4">
        {GROUPS.map((g) => {
          const list = NUTRIENTS.filter((x) => x.group === g && food.per100[x.key] != null);
          if (!list.length) return null;
          return (
            <div key={g} className="mb-3">
              <h3 className="font-semibold text-white/90 mt-3">{g}</h3>
              {list.map((x) => <NutrientBar key={x.key} k={x.key} values={n} targets={targets} />)}
            </div>
          );
        })}
        <p className="text-sm text-white/50 mt-2">
          Only nutrients that USDA lists for this food are shown.
        </p>
      </Card>
    </Screen>
  );
}

function Screen({ title, onClose, children, footer }) {
  return (
    <div className="max-w-xl mx-auto pb-32">
      <header className="sticky top-0 z-10 bg-card rounded-b-3xl flex items-center gap-3 px-4 min-h-[4.5rem] pt-[env(safe-area-inset-top)]">
        <button onClick={onClose} className="text-3xl w-8" aria-label="Close">×</button>
        <h1 className="text-lg font-bold leading-tight line-clamp-2">{title}</h1>
      </header>
      <div className="px-2 pt-4">{children}</div>
      {footer && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-xl bg-card rounded-t-3xl px-6 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <div className="max-w-xl mx-auto">{footer}</div>
        </div>
      )}
    </div>
  );
}

function Row({ label, children, last }) {
  return (
    <div className={`flex items-center justify-between px-5 min-h-[4.5rem] ${last ? '' : 'border-b border-line'}`}>
      <span className="font-semibold text-lg">{label}</span>
      {children}
    </div>
  );
}
