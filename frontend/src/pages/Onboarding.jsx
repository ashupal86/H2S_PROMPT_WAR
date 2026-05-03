import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';

const AGE_GROUPS = [
  { id: 'teen', label: 'Teen', range: '14–17', icon: '🎒', color: 'border-purple-300 hover:border-purple-500' },
  { id: 'young_adult', label: 'Young Adult', range: '18–25', icon: '🎓', color: 'border-primary-300 hover:border-primary-500' },
  { id: 'adult', label: 'Adult', range: '26–50', icon: '💼', color: 'border-blue-300 hover:border-blue-500' },
  { id: 'senior', label: 'Senior', range: '50+', icon: '🏡', color: 'border-saffron-300 hover:border-saffron-500' },
];

const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh',
];

export default function Onboarding() {
  const navigate = useNavigate();
  const setOnboarding = useStore(s => s.setOnboarding);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ userName: '', ageGroup: '', language: 'en', state: '' });

  const steps = ['Welcome', 'About You', 'Your State', 'Ready!'];

  const canProceed = () => {
    if (step === 0) return form.userName.trim().length > 1;
    if (step === 1) return !!form.ageGroup;
    if (step === 2) return !!form.state;
    return true;
  };

  const handleFinish = () => {
    setOnboarding(form);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-mesh flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-3">
            <span className="text-4xl">🗳️</span>
            <div>
              <div className="font-black text-2xl text-gray-900">ElectionIQ</div>
              <div className="text-xs text-muted">Learn • Vote • Lead</div>
            </div>
          </div>
        </div>

        {/* Step progress */}
        <div className="flex items-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div className={`h-1.5 w-full rounded-full transition-all duration-500 ${
                i <= step ? 'bg-primary-500' : 'bg-gray-200'
              }`} />
              <span className={`text-xs font-medium ${i === step ? 'text-primary-600' : 'text-muted'}`}>
                {s}
              </span>
            </div>
          ))}
        </div>

        {/* Step cards */}
        <div className="card p-8 animate-slide-up" key={step}>
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black text-gray-900 mb-2">
                  India's democracy needs <span className="text-gradient">you.</span>
                </h1>
                <p className="text-gray-500 text-sm leading-relaxed">
                  In just 10 minutes, you'll learn everything about how elections work — 
                  from registration to results.
                </p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">What should we call you?</label>
                <input
                  className="input"
                  placeholder="Your first name..."
                  value={form.userName}
                  onChange={e => setForm(f => ({ ...f, userName: e.target.value }))}
                  autoFocus
                />
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span>🔒</span>
                <span>No account needed. Your progress is saved locally.</span>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-gray-900 mb-2">
                  Hey {form.userName}! 👋
                </h2>
                <p className="text-gray-500 text-sm">How old are you? We'll tailor the content for you.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {AGE_GROUPS.map(ag => (
                  <button
                    key={ag.id}
                    onClick={() => setForm(f => ({ ...f, ageGroup: ag.id }))}
                    className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                      form.ageGroup === ag.id
                        ? 'border-primary-500 bg-primary-50'
                        : `border-gray-200 bg-white ${ag.color}`
                    }`}
                  >
                    <div className="text-2xl mb-2">{ag.icon}</div>
                    <div className="font-bold text-gray-800 text-sm">{ag.label}</div>
                    <div className="text-xs text-muted">{ag.range}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-gray-900 mb-2">Which state are you from?</h2>
                <p className="text-gray-500 text-sm">We'll show you state-relevant election content.</p>
              </div>
              <select
                className="input"
                value={form.state}
                onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
              >
                <option value="">Select your state...</option>
                {STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Language</label>
                <div className="flex gap-3">
                  {[{ id: 'en', label: 'English 🇬🇧' }, { id: 'hi', label: 'हिन्दी 🇮🇳' }].map(lang => (
                    <button
                      key={lang.id}
                      onClick={() => setForm(f => ({ ...f, language: lang.id }))}
                      className={`flex-1 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                        form.language === lang.id
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-border hover:border-gray-300'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 text-center">
              <div className="text-6xl animate-bounce-in">🎉</div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">
                  You're all set, {form.userName}!
                </h2>
                <p className="text-gray-500 text-sm">
                  Your personalised election learning journey begins now.
                  Complete all 5 modules to become a <strong>Responsible Voter</strong>.
                </p>
              </div>
              <div className="bg-primary-50 border border-primary-100 rounded-2xl p-4 space-y-2 text-left">
                {[
                  ['🎯', 'Node-based interactive learning'],
                  ['⚡', 'Earn XP and unlock badges'],
                  ['🗳️', 'Try the EVM simulator'],
                  ['📊', 'Track your progress'],
                ].map(([icon, text]) => (
                  <div key={text} className="flex items-center gap-2 text-sm text-gray-700">
                    <span>{icon}</span><span>{text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            {step > 0 ? (
              <button onClick={() => setStep(s => s - 1)} className="btn-ghost">← Back</button>
            ) : <div />}
            {step < steps.length - 1 ? (
              <button
                onClick={() => setStep(s => s + 1)}
                disabled={!canProceed()}
                className="btn-primary"
              >
                Continue →
              </button>
            ) : (
              <button onClick={handleFinish} className="btn-primary text-base px-8">
                Start Learning 🚀
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
