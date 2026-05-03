import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { LevelBadge, ProgressRing, ModuleCard, StatCard, SocialProofBanner } from '../components/UI';
import nodesData from '../data/nodes.json';

function getModuleProgress(moduleId, completedNodes) {
  const allNodes = Object.values(nodesData.nodes).filter(n => n.moduleId === moduleId);
  const done = allNodes.filter(n => completedNodes.includes(n.id)).length;
  return allNodes.length > 0 ? Math.round((done / allNodes.length) * 100) : 0;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { userName, totalXP, level, badges, completedNodes, onboardingComplete } = useStore();
  const getLevelProgress = useStore(s => s.getLevelProgress);

  useEffect(() => {
    if (!onboardingComplete) navigate('/onboarding');
  }, [onboardingComplete]);

  const modules = nodesData.modules;
  const overallPct = Math.round((completedNodes.length / Object.keys(nodesData.nodes).length) * 100);
  const levelPct = getLevelProgress();

  const nextLevel = level === 'Beginner' ? 'Aware Citizen' : level === 'Aware Citizen' ? 'Responsible Voter' : null;

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🗳️</span>
            <div>
              <div className="font-black text-gray-900 text-lg">ElectionIQ</div>
              <div className="text-xs text-muted">Election Process Education</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <LevelBadge level={level} />
            <div className="flex items-center gap-1.5 bg-saffron-50 px-3 py-1.5 rounded-full border border-saffron-100">
              <span className="text-saffron-500">⚡</span>
              <span className="font-bold text-saffron-700 text-sm">{totalXP} XP</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Welcome hero */}
        <div className="card p-6 bg-gradient-to-br from-primary-600 to-primary-700 text-white overflow-hidden relative">
          <div className="absolute right-0 top-0 text-9xl opacity-10 -translate-y-4 translate-x-4">🗳️</div>
          <div className="relative z-10">
            <div className="text-primary-200 text-sm font-medium mb-2">Welcome back,</div>
            <h1 className="text-3xl font-black mb-1">{userName || 'Citizen'} 👋</h1>
            <p className="text-primary-100 text-sm mb-5">
              {overallPct === 0
                ? "Let's start your journey to becoming a Responsible Voter!"
                : overallPct === 100
                ? '🎓 You\'ve completed all modules! You\'re a Responsible Voter.'
                : `You're ${overallPct}% through your learning journey. Keep going!`}
            </p>

            {/* Level progress */}
            <div className="bg-white/10 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold">{level}</span>
                {nextLevel && <span className="text-primary-200">Next: {nextLevel}</span>}
              </div>
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-700"
                  style={{ width: `${levelPct}%` }}
                />
              </div>
              <div className="text-xs text-primary-200 text-right">{totalXP} XP earned</div>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard icon="⚡" label="Total XP" value={totalXP} color="text-saffron-600" />
          <StatCard icon="🏅" label="Badges" value={badges.length} color="text-primary-600" />
          <StatCard icon="✅" label="Nodes Done" value={completedNodes.length} color="text-blue-600" />
          <StatCard icon="📊" label="Completion" value={`${overallPct}%`} color="text-purple-600" />
        </div>

        {/* Social proof */}
        <SocialProofBanner message="68% of users in your state have started this course this month" />

        {/* Modules grid */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Learning Modules</h2>
            <span className="text-xs text-muted">{modules.length} modules · ~45 min total</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {modules.map((mod, i) => {
              const pct = getModuleProgress(mod.id, completedNodes);
              const prevModuleId = i > 0 ? modules[i - 1].id : null;
              const prevPct = prevModuleId ? getModuleProgress(prevModuleId, completedNodes) : 100;
              const locked = i > 0 && prevPct < 30;
              return (
                <ModuleCard
                  key={mod.id}
                  module={mod}
                  pct={pct}
                  locked={locked}
                  onClick={() => navigate(`/module/${mod.id}`)}
                />
              );
            })}
          </div>
        </section>

        {/* Badges */}
        {badges.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Your Badges 🏅</h2>
            <div className="flex flex-wrap gap-3">
              {badges.map((badge, i) => (
                <div
                  key={i}
                  className="card p-3 flex items-center gap-2 animate-bounce-in"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <span className="text-2xl">{badge.split(' ')[0]}</span>
                  <span className="text-sm font-semibold text-gray-700">{badge.slice(badge.indexOf(' ') + 1)}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Identity affirmation */}
        <div className="card p-5 bg-gradient-to-r from-primary-50 to-saffron-50 border-none text-center">
          <p className="text-base font-semibold text-gray-700 italic">
            "Democracy is not just a system of government — it's a responsibility you hold."
          </p>
          <p className="text-xs text-muted mt-2">Your vote shapes the future of 1.4 billion people.</p>
        </div>
      </main>
    </div>
  );
}
