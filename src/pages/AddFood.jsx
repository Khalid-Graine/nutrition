import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { searchFoods } from '../usda.js';
import { toKey } from '../dates.js';
import { fmt } from '../nutrients.js';

// Pick a meal from the clock when the user tapped the big + button.
function mealForNow() {
  const h = new Date().getHours();
  if (h < 11) return 'breakfast';
  if (h < 16) return 'lunch';
  if (h < 21) return 'dinner';
  return 'snacks';
}

export default function AddFood() {
  const [params] = useSearchParams();
  const date = params.get('date') || sessionStorage.getItem('diaryDate') || toKey();
  const meal = params.get('meal') || mealForNow();
  const navigate = useNavigate();

  const [q, setQ] = useState(sessionStorage.getItem('lastSearch') || '');
  const [results, setResults] = useState(() => JSON.parse(sessionStorage.getItem('lastResults') || 'null'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function onSearch(e) {
    e.preventDefault();
    const text = q.trim();
    if (!text) return;
    setLoading(true);
    setError('');
    try {
      const foods = await searchFoods(text);
      setResults(foods);
      sessionStorage.setItem('lastSearch', text);
      sessionStorage.setItem('lastResults', JSON.stringify(foods));
    } catch (err) {
      setError(err.message || 'Search failed. Check your internet.');
      setResults(null); // don't leave the old list showing
    } finally {
      setLoading(false);
    }
  }

  function pick(food) {
    navigate(`/food/${food.fdcId}?date=${date}&meal=${meal}`, { state: { food } });
  }

  return (
    <div className="max-w-xl mx-auto pb-10 pt-[env(safe-area-inset-top)]">
      <header className="flex items-center gap-3 px-4 h-16">
        <Link to={`/?d=${date}`} className="text-3xl w-8" aria-label="Back">×</Link>
        <h1 className="text-xl font-bold">Add Food</h1>
      </header>

      <form onSubmit={onSearch} className="px-4 flex gap-2">
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search foods (e.g. greek yogurt)"
          className="flex-1 bg-card rounded-2xl px-4 h-12 outline-none focus:ring-2 ring-accent"
          enterKeyHint="search"
        />
        <button className="bg-accent text-black font-bold rounded-2xl px-5" disabled={loading}>
          {loading ? '…' : 'Go'}
        </button>
      </form>

      {error && <p className="text-red-400 px-4 mt-3">{error}</p>}

      <ul className="mt-4 bg-card rounded-3xl mx-2 overflow-hidden">
        {results?.length === 0 && <li className="px-4 py-6 text-white/60">No foods found. Try other words.</li>}
        {results?.map((f) => (
          <li key={f.fdcId} className="border-b border-line last:border-0">
            <button onClick={() => pick(f)} className="w-full flex items-center gap-3 px-4 py-3 text-left">
              <div className="flex-1 min-w-0">
                <div className="font-semibold">{f.name}</div>
                <div className="text-sm text-white/60 truncate">
                  {f.brand || 'USDA'} · {f.source}
                </div>
              </div>
              <div className="text-right shrink-0 text-sm">
                {fmt(f.per100.kcal, 'kcal')} kcal<br /><span className="text-white/60">per 100 g</span>
              </div>
            </button>
          </li>
        ))}
      </ul>
      {!results && (
        <p className="text-center text-white/50 mt-10 px-6">
          Type a food and tap Go 🔍<br />Foods come from the USDA list (free).
        </p>
      )}
    </div>
  );
}
