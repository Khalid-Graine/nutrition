import { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase.js';
import { saveTargets, useAuth, useTargets } from '../data.jsx';
import { DEFAULT_TARGETS, GROUPS, NUTRIENTS } from '../nutrients.js';
import { Card } from '../components/ui.jsx';

const MAIN = [
  { key: 'kcal', name: 'Energy', unit: 'kcal' },
  { key: 'protein', name: 'Protein', unit: 'g' },
  { key: 'netCarbs', name: 'Net Carbs', unit: 'g' },
  { key: 'fat', name: 'Fat', unit: 'g' },
];

export default function Settings() {
  const { user } = useAuth();
  const saved = useTargets();
  const [draft, setDraft] = useState(saved);
  const [showAll, setShowAll] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => setDraft(saved), [saved]);

  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));

  async function onSave() {
    const clean = {};
    for (const [k, v] of Object.entries(draft)) {
      const num = parseFloat(v);
      if (!Number.isNaN(num) && num > 0) clean[k] = num;
    }
    saveTargets(user.uid, clean).catch(console.error);
    setMsg('Saved ✅');
    setTimeout(() => setMsg(''), 2000);
  }

  return (
    <div className="max-w-xl mx-auto px-2 pb-32 pt-[calc(1rem+env(safe-area-inset-top))] space-y-4">
      <h1 className="text-2xl font-bold px-3">Settings</h1>

      <Card title="Daily Targets">
        {MAIN.map((t) => <TargetRow key={t.key} t={t} value={draft[t.key]} onChange={set} />)}
        <button onClick={() => setShowAll(!showAll)} className="text-accent mt-3">
          {showAll ? 'Hide other nutrients ▲' : 'Show all nutrients ▼'}
        </button>
        {showAll && GROUPS.map((g) => (
          <div key={g}>
            <h3 className="font-semibold text-white/80 mt-4">{g}</h3>
            {NUTRIENTS.filter((n) => n.group === g && n.key in DEFAULT_TARGETS && !MAIN.some((m) => m.key === n.key))
              .map((n) => <TargetRow key={n.key} t={n} value={draft[n.key]} onChange={set} />)}
          </div>
        ))}
        <div className="flex items-center gap-4 mt-5">
          <button onClick={onSave} className="bg-accent text-black font-bold rounded-full px-8 h-12">Save</button>
          <span>{msg}</span>
        </div>
      </Card>

      <Card title="Account">
        <p className="text-white/70 mb-3">Signed in as {user.email}</p>
        <button onClick={() => signOut(auth)} className="bg-line rounded-full px-6 h-11 font-semibold">Sign out</button>
      </Card>
    </div>
  );
}

function TargetRow({ t, value, onChange }) {
  return (
    <label className="flex items-center justify-between py-2 border-b border-line last:border-0">
      <span>{t.name}</span>
      <span className="flex items-center gap-2">
        <input type="number" inputMode="decimal" value={value ?? ''} onChange={(e) => onChange(t.key, e.target.value)}
          className="w-24 bg-bg rounded-lg px-3 h-10 text-right outline-none focus:ring-2 ring-accent" />
        <span className="w-10 text-white/60">{t.unit}</span>
      </span>
    </label>
  );
}
