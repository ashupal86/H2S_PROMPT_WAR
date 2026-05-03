import { useState } from 'react';

// ─── XP Badge popup ─────────────────────────────────────────────────────────
export function XPToast({ xp, visible }) {
  if (!visible) return null;
  return (
    <div className="fixed top-6 right-6 z-50 animate-bounce-in">
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-5 py-3 rounded-2xl shadow-elevated flex items-center gap-2 font-bold text-lg">
        <span>⚡</span>
        <span>+{xp} XP</span>
      </div>
    </div>
  );
}

// ─── Badge unlock popup ──────────────────────────────────────────────────────
export function BadgeToast({ badge, visible }) {
  if (!visible || !badge) return null;
  return (
    <div className="fixed top-20 right-6 z-50 animate-bounce-in">
      <div className="bg-white border border-primary-200 shadow-elevated px-5 py-4 rounded-2xl flex items-center gap-3">
        <span className="text-3xl">{badge.split(' ')[0]}</span>
        <div>
          <div className="text-xs font-bold text-primary-600 uppercase tracking-wider">Badge Unlocked!</div>
          <div className="font-semibold text-gray-800 text-sm">{badge.slice(badge.indexOf(' ') + 1)}</div>
        </div>
      </div>
    </div>
  );
}

// ─── Progress Ring ───────────────────────────────────────────────────────────
export function ProgressRing({ pct, size = 80, stroke = 6, color = '#16a34a' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size} className="rotate-[-90deg]">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
      />
    </svg>
  );
}

// ─── Level Badge ─────────────────────────────────────────────────────────────
export function LevelBadge({ level }) {
  const config = {
    'Beginner': { color: 'bg-gray-100 text-gray-600', icon: '🌱' },
    'Aware Citizen': { color: 'bg-blue-50 text-blue-700', icon: '📚' },
    'Responsible Voter': { color: 'bg-primary-50 text-primary-700', icon: '🗳️' },
  };
  const { color, icon } = config[level] || config['Beginner'];
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${color}`}>
      {icon} {level}
    </span>
  );
}

// ─── Module Card ─────────────────────────────────────────────────────────────
export function ModuleCard({ module, pct, locked, onClick }) {
  return (
    <button
      onClick={locked ? undefined : onClick}
      disabled={locked}
      className={`w-full text-left card p-5 transition-all duration-200 ${
        locked ? 'opacity-40 cursor-not-allowed' : 'card-hover'
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
          style={{ background: `${module.color}15` }}
        >
          {module.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-gray-900 text-sm leading-tight">{module.title}</h3>
            {pct === 100 && <span className="text-primary-500 text-sm flex-shrink-0">✓</span>}
          </div>
          <p className="text-xs text-muted mb-3 line-clamp-1">{module.description}</p>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${module.color}, ${module.color}cc)` }}
            />
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-muted">{pct}% complete</span>
            <span className="text-xs font-medium text-saffron-600">+{module.xp} XP</span>
          </div>
        </div>
      </div>
    </button>
  );
}

// ─── Social Proof Banner ─────────────────────────────────────────────────────
export function SocialProofBanner({ message }) {
  return (
    <div className="flex items-center gap-2 px-4 py-2.5 bg-primary-50 border border-primary-100 rounded-xl text-sm text-primary-700">
      <span>👥</span>
      <span>{message}</span>
    </div>
  );
}

// ─── Identity Affirmation ────────────────────────────────────────────────────
export function IdentityAffirmation({ text }) {
  if (!text) return null;
  return (
    <div className="flex items-start gap-3 px-4 py-3 bg-gradient-to-r from-primary-50 to-saffron-50 border border-primary-100 rounded-xl">
      <span className="text-lg mt-0.5">💡</span>
      <p className="text-sm font-medium text-gray-700 italic">"{text}"</p>
    </div>
  );
}

// ─── Fact Box ────────────────────────────────────────────────────────────────
export function FactBox({ fact }) {
  if (!fact) return null;
  return (
    <div className="flex items-start gap-3 px-4 py-3 bg-saffron-50 border border-saffron-100 rounded-xl">
      <span className="text-saffron-500 text-lg">📌</span>
      <p className="text-sm text-gray-700">{fact}</p>
    </div>
  );
}

// ─── Checklist ───────────────────────────────────────────────────────────────
export function Checklist({ items }) {
  if (!items?.length) return null;
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
          <span className="text-primary-500 mt-0.5 flex-shrink-0">✓</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

// ─── Shimmer Placeholder ─────────────────────────────────────────────────────
export function Shimmer({ className = '' }) {
  return (
    <div className={`animate-pulse bg-gray-100 rounded-xl ${className}`} />
  );
}

// ─── Stat Card ───────────────────────────────────────────────────────────────
export function StatCard({ icon, label, value, color = 'text-primary-600' }) {
  return (
    <div className="card p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-xl flex-shrink-0">
        {icon}
      </div>
      <div>
        <div className={`text-lg font-bold ${color}`}>{value}</div>
        <div className="text-xs text-muted">{label}</div>
      </div>
    </div>
  );
}
