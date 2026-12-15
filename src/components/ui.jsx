import { Link, useLocation } from 'react-router-dom';
import { fmt, NUTRIENT_BY_KEY, LIMITS } from '../nutrients.js';

// A progress bar like Cronometer's: label + "value / target unit" + percent.
export function Bar({ label, value, target, unit, color, limit, right }) {
  const pct = target ? (value / target) * 100 : null;
  const over = pct != null && pct > 100;
  const fill = over && limit ? '#d90f0f' : over ? '#86df9f' : color || '#f4f6fb';
  return (
    <div className="py-2">
      <div className="flex justify-between items-baseline gap-2 text-[15px]">
        <span className="truncate">
          <span className="font-semibold">{label}</span>
          {target ? <span className="text-white/80"> - {fmt(value, unit)} / {fmt(target, unit)} {unit}</span> : null}
        </span>
        <span className={`shrink-0 ${over ? 'font-bold' : ''}`}>
          {right ?? (pct != null ? `${Math.round(pct)}%` : `${fmt(value, unit)} ${unit}`)}
        </span>
      </div>
      {pct != null ? (
        <div className="h-2.5 mt-1.5 rounded-full bg-line overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%`, background: fill }} />
        </div>
      ) : (
        <div className="mt-2 border-b border-dashed border-white/40" />
      )}
    </div>
  );
}

// Bar for one nutrient key, using its name/unit and the user's target.
export function NutrientBar({ k, values, targets, compact }) {
  const n = NUTRIENT_BY_KEY[k];
  if (!n) return null;
  const v = values[k] ?? 0;
  const t = targets[k];
  if (compact) {
    const pct = t ? (v / t) * 100 : null;
    const over = pct > 100;
    return (
      <div className="py-1.5">
        <div className="flex justify-between text-[15px]">
          <span className="font-semibold truncate">{n.name}</span>
          <span className={over && LIMITS.has(k) ? 'font-bold' : ''}>
            {pct != null ? `${Math.round(pct)}%` : `${fmt(v, n.unit)} ${n.unit}`}
          </span>
        </div>
        {pct != null ? (
          <div className="h-2.5 mt-1 rounded-full bg-line overflow-hidden">
            <div className="h-full rounded-full"
              style={{ width: `${Math.min(pct, 100)}%`, background: over && LIMITS.has(k) ? '#d90f0f' : '#f4f6fb' }} />
          </div>
        ) : <div className="mt-2 border-b border-dashed border-white/40" />}
      </div>
    );
  }
  return <Bar label={n.name} value={v} target={t} unit={n.unit} limit={LIMITS.has(k)} />;
}

// Donut ring. `parts` = [{ value, color }], values add up to 1 (or less).
export function Ring({ parts, size = 120, stroke = 12, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#3a3d4f" strokeWidth={stroke} fill="none" />
        {parts.map((p, i) => {
          const len = Math.max(0, Math.min(1, p.value)) * c;
          const el = (
            <circle key={i} cx={size / 2} cy={size / 2} r={r} stroke={p.color} strokeWidth={stroke} fill="none"
              strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
        {children}
      </div>
    </div>
  );
}

export function Card({ title, children, className = '' }) {
  return (
    <section className={`bg-card rounded-3xl px-5 py-4 ${className}`}>
      {title && <h2 className="text-lg font-semibold mb-2">{title}</h2>}
      {children}
    </section>
  );
}

const TABS = [
  { to: '/', label: 'Diary', icon: '📒' },
  { to: '/add', label: '', icon: '+', big: true },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

export function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-xl bg-card rounded-t-3xl pb-[env(safe-area-inset-bottom)] z-20">
      <div className="max-w-xl mx-auto flex items-center justify-around h-20">
        {TABS.map((t) =>
          t.big ? (
            <Link key={t.to} to={t.to} aria-label="Add food"
              className="w-16 h-16 -mt-6 rounded-full bg-accent text-black text-4xl flex items-center justify-center shadow-lg">
              {t.icon}
            </Link>
          ) : (
            <Link key={t.to} to={t.to}
              className={`flex flex-col items-center text-sm ${pathname === t.to ? 'text-accent' : 'text-white/50'}`}>
              <span className="text-2xl">{t.icon}</span>
              {t.label}
            </Link>
          ),
        )}
      </div>
    </nav>
  );
}
