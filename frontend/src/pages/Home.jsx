import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';

const FEATURES = [
  { icon: '🎯', title: 'Node-Based Learning', desc: 'Each concept is a single interactive card — never overwhelming.' },
  { icon: '⚡', title: 'Earn XP & Badges', desc: 'Complete modules, ace quizzes, and level up your civic knowledge.' },
  { icon: '🗳️', title: 'EVM Simulator', desc: 'Experience the real voting process before election day.' },
  { icon: '📊', title: 'Track Progress', desc: 'See exactly how far you\'ve come and what\'s next.' },
];

const STATS = [
  { value: '9.3 Cr+', label: 'First-time voters in 2024' },
  { value: '543', label: 'Lok Sabha constituencies' },
  { value: '96 Cr+', label: 'Registered voters in India' },
  { value: '5', label: 'Interactive modules' },
];

export default function Home() {
  const navigate = useNavigate();
  const { onboardingComplete } = useStore();

  const handleCTA = () => {
    navigate(onboardingComplete ? '/dashboard' : '/onboarding');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-border px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🗳️</span>
          <span className="font-black text-gray-900 text-xl">ElectionIQ</span>
        </div>
        <div className="flex items-center gap-3">
          {onboardingComplete && (
            <button onClick={() => navigate('/dashboard')} className="btn-ghost text-sm">
              Dashboard
            </button>
          )}
          <button onClick={handleCTA} className="btn-primary text-sm px-5 py-2.5">
            {onboardingComplete ? 'Continue Learning →' : 'Start Free →'}
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center bg-mesh">
        <div className="inline-flex items-center gap-2 badge-green mb-6 px-4 py-2 text-sm">
          <span>🇮🇳</span>
          <span>India's #1 Election Education Platform</span>
        </div>
        <h1 className="text-5xl sm:text-6xl font-black text-gray-900 leading-tight mb-6 max-w-3xl mx-auto">
          Understand Elections.
          <br />
          <span className="text-gradient">Exercise Your Vote.</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
          Learn how India's democracy works through interactive node-based modules, 
          EVM simulation, and gamified quizzes. From registration to results — in 45 minutes.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button onClick={handleCTA} className="btn-primary text-base px-8 py-4 text-lg">
            🚀 Start Learning Free
          </button>
          <button
            onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
            className="btn-secondary text-base px-8 py-4"
          >
            See How It Works
          </button>
        </div>
        <div className="mt-6 text-sm text-muted">No account required · 100% free · Takes ~45 minutes</div>
      </section>

      {/* Stats */}
      <section className="bg-gray-50 border-y border-border py-10">
        <div className="max-w-4xl mx-auto px-6 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {STATS.map(s => (
            <div key={s.label}>
              <div className="text-3xl font-black text-primary-600 mb-1">{s.value}</div>
              <div className="text-sm text-muted">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <div className="section-label mb-3">Why ElectionIQ</div>
          <h2 className="text-3xl font-black text-gray-900">Learning democracy has never felt this good</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {FEATURES.map(f => (
            <div key={f.title} className="card p-6 flex items-start gap-4 card-hover">
              <div className="w-12 h-12 rounded-2xl bg-primary-50 flex items-center justify-center text-2xl flex-shrink-0">
                {f.icon}
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-1">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modules preview */}
      <section className="bg-gray-50 border-y border-border py-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-black text-gray-900 mb-2">5 Modules. Zero Boredom.</h2>
          <p className="text-gray-500 text-sm mb-10">Each module unlocks the next. Earn XP. Level up.</p>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              { icon: '🏛️', label: 'Intro to Elections', color: '#16a34a' },
              { icon: '📋', label: 'Voter Registration', color: '#2563eb' },
              { icon: '🎤', label: 'Candidates & Campaigns', color: '#7c3aed' },
              { icon: '🖱️', label: 'EVM Voting Sim', color: '#f97316' },
              { icon: '📊', label: 'Counting & Results', color: '#0891b2' },
            ].map((m, i) => (
              <div
                key={m.label}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-border bg-white shadow-soft text-sm font-medium text-gray-700"
              >
                <span>{m.icon}</span>
                <span>{m.label}</span>
                {i < 4 && <span className="text-gray-300 text-xs ml-1">→</span>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <div className="card p-10 bg-gradient-to-br from-primary-600 to-primary-700 text-white">
          <h2 className="text-3xl font-black mb-3">Your vote is your voice.</h2>
          <p className="text-primary-100 mb-8 text-lg">Don't let it go unheard. Learn. Register. Vote.</p>
          <button onClick={handleCTA} className="bg-white text-primary-700 font-bold px-10 py-4 rounded-xl text-lg hover:bg-primary-50 transition-all duration-200 active:scale-95">
            {onboardingComplete ? 'Continue Learning →' : 'Start for Free →'}
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center text-xs text-muted">
        <p>ElectionIQ — Election Process Education Platform</p>
        <p className="mt-1">Built with ❤️ for Indian democracy · Powered by Google Cloud</p>
      </footer>
    </div>
  );
}
