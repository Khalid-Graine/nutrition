import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MEALS, useEntries, useTargets } from '../data.jsx';
import { addDays, label, toKey } from '../dates.js';
import { fmt, HIGHLIGHTED, macroSplit, netCarbs, scale, sum } from '../nutrients.js';
import { Bar, NutrientBar, Ring } from '../components/ui.jsx';

export default function Diary() {
  const [params, setParams] = useSearchParams();
  const date = params.get('d') || toKey();
  sessionStorage.setItem('diaryDate', date);
  const go = (n) => setParams({ d: addDays(date, n) }, { replace: true });

  const entries = useEntries(date);
  const targets = useTargets();

  // Each entry stores its food's per-100 g values + grams eaten.
  const withTotals = useMemo(
    () => (entries || []).map((e) => ({ ...e, n: scale(e.food.per100, e.grams) })),
    [entries],
  );
  const totals = useMemo(() => sum(withTotals.map((e) => e.n)), [withTotals]);

  return (
    <div className="pb-28">
      <div className="bg-card rounded-b-3xl pt-[env(safe-area-inset-top)]">
        <header className="flex items-center justify-between px-4 h-16 border-b border-line mx-2">
          <span className="w-8" />
          <div className="flex items-center gap-6">
            <button onClick={() => go(-1)} className="text-3xl px-2" aria-label="Day before">‹</button>
            <h1 className="text-2xl font-bold min-w-[7rem] text-center">{label(date)}</h1>
            <button onClick={() => go(1)} className="text-3xl px-2" aria-label="Day after">›</button>
          </div>
          {date !== toKey() ? (
            <button onClick={() => setParams({}, { replace: true })} className="text-sm text-accent w-8">Today</button>
          ) : <span className="w-8" />}
        </header>
        <SummaryCards totals={totals} targets={targets} />
      </div>

      <div className="mt-5 space-y-4 max-w-xl mx-auto">
        {entries === null ? (
          <p className="text-center text-white/50 py-10">Loading…</p>
        ) : (
          MEALS.map((m) => (
            <MealGroup key={m.key} meal={m} date={date} entries={withTotals.filter((e) => e.meal === m.key)} />
          ))
        )}
      </div>
    </div>
  );
}

function SummaryCards({ totals, targets }) {
  const ref = useRef(null);
  const [page, setPage] = useState(0);
  const pages = 3;
  const scrollTo = (i) => {
    const el = ref.current;
    const next = (i + pages) % pages;
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
  };

  const kcal = totals.kcal || 0;
  const split = macroSplit(totals);
  const remaining = targets.kcal - kcal;
  const nc = netCarbs(totals) || 0;

  return (
    <div className="pb-3">
      <div ref={ref} onScroll={(e) => setPage(Math.round(e.target.scrollLeft / e.target.clientWidth))}
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar">
        {/* 1. Energy */}
        <div className="snap-center shrink-0 w-full px-5 pt-3">
          <h2 className="font-bold tracking-wide mb-3">ENERGY SUMMARY</h2>
          <div className="flex justify-around">
            <div className="flex flex-col items-center gap-2">
              <Ring size={110} parts={[
                { value: split.carbs * Math.min(1, kcal / targets.kcal), color: '#46cbdc' },
                { value: split.fat * Math.min(1, kcal / targets.kcal), color: '#c07ed6' },
                { value: split.protein * Math.min(1, kcal / targets.kcal), color: '#5ed38c' },
              ]}>
                <span className="text-2xl font-semibold">{Math.round(kcal)}</span><span>kcal</span>
              </Ring>
              <span className="font-semibold">Eaten</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Ring size={110} parts={[{ value: 1, color: '#ffd6e8' }]}>
                <span className="text-2xl font-semibold">{Math.round(targets.kcal)}</span><span>kcal</span>
              </Ring>
              <span className="font-semibold">Target</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Ring size={110} parts={[{ value: Math.abs(remaining) / targets.kcal, color: remaining < 0 ? '#d90f0f' : '#ff8a5c' }]}>
                <span className="text-2xl font-semibold">{Math.abs(Math.round(remaining))}</span><span>kcal</span>
              </Ring>
              <span className="font-semibold">{remaining < 0 ? 'Over' : 'Left'}</span>
            </div>
          </div>
        </div>

        {/* 2. Targets */}
        <div className="snap-center shrink-0 w-full px-5 pt-3">
          <div className="flex justify-between font-bold tracking-wide mb-1">
            <span>TARGETS</span><span>LEFT</span>
          </div>
          <Bar label="Energy" value={kcal} target={targets.kcal} unit="kcal" color="#ff8a5c"
            right={`${fmt(Math.max(0, targets.kcal - kcal), 'kcal')} kcal`} />
          <Bar label="Protein" value={totals.protein || 0} target={targets.protein} unit="g" color="#5ed38c"
            right={`${fmt(Math.max(0, targets.protein - (totals.protein || 0)))} g`} />
          <Bar label="Net Carbs" value={nc} target={targets.netCarbs} unit="g" color="#46cbdc"
            right={`${fmt(Math.max(0, targets.netCarbs - nc))} g`} />
          <Bar label="Fat" value={totals.fat || 0} target={targets.fat} unit="g" color="#c07ed6"
            right={`${fmt(Math.max(0, targets.fat - (totals.fat || 0)))} g`} />
        </div>

        {/* 3. Highlighted nutrients */}
        <div className="snap-center shrink-0 w-full px-5 pt-3">
          <h2 className="font-bold tracking-wide mb-1">HIGHLIGHTED NUTRIENTS</h2>
          <div className="grid grid-cols-2 gap-x-6">
            {HIGHLIGHTED.map((k) => <NutrientBar key={k} k={k} values={totals} targets={targets} compact />)}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-5 mt-3">
        <button onClick={() => scrollTo(page - 1)} className="text-xl px-2" aria-label="Previous card">‹</button>
        {Array.from({ length: pages }, (_, i) => (
          <button key={i} onClick={() => scrollTo(i)} aria-label={`Card ${i + 1}`}
            className={`w-3 h-3 rounded-full ${i === page ? 'bg-white' : 'bg-line'}`} />
        ))}
        <button onClick={() => scrollTo(page + 1)} className="text-xl px-2" aria-label="Next card">›</button>
      </div>
    </div>
  );
}

function MealGroup({ meal, date, entries }) {
  const [open, setOpen] = useState(true);
  const kcal = entries.reduce((s, e) => s + (e.n.kcal || 0), 0);
  return (
    <section className="bg-card rounded-3xl overflow-hidden">
      <div className="flex items-center h-16 px-4">
        <Link to={`/add?date=${date}&meal=${meal.key}`} className="text-teal-400 text-3xl w-10" aria-label={`Add to ${meal.name}`}>+</Link>
        <button onClick={() => setOpen(!open)} className="flex-1 flex items-center justify-between">
          <span className="text-xl font-semibold">{meal.name}</span>
          <span className="flex items-center gap-3 text-white/60">
            {entries.length > 0 && <span>{Math.round(kcal)} kcal</span>}
            <span className={`transition-transform ${open ? 'rotate-180' : ''}`}>⌄</span>
          </span>
        </button>
      </div>
      {open && entries.map((e) => (
        <Link key={e.id} to={`/entry/${e.id}`} className="flex items-center gap-3 px-4 py-3 border-t border-line">
          <span className="text-xl">🍎</span>
          <div className="flex-1 min-w-0">
            <div className="font-semibold truncate">{e.food.name}{e.food.brand ? ` [${e.food.brand}]` : ''}</div>
            <div className="text-white/70">
              {e.unitLabel === 'g' || e.unitLabel === 'oz' ? `${e.amount} ${e.unitLabel}` : `${e.amount} x ${e.unitLabel}`}
            </div>
          </div>
          <div className="text-right shrink-0">{fmt(e.n.kcal || 0, 'kcal')}<br /><span className="text-white/70">kcal</span></div>
        </Link>
      ))}
    </section>
  );
}
