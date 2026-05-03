import { useState, lazy, Suspense } from 'react';
import { useStore } from '../store/useStore';
import { IdentityAffirmation, FactBox, Checklist, SocialProofBanner } from '../components/UI';

const Certificate = lazy(() => import('../components/Certificate'));

// ─── Markdown-lite renderer ───────────────────────────────────────────────────
function RenderContent({ text }) {
  if (!text) return null;
  const parts = text.split('\n').map((line, i) => {
    const bold = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    if (line.startsWith('•')) {
      return <li key={i} className="ml-4 text-gray-700" dangerouslySetInnerHTML={{ __html: bold.slice(1).trim() }} />;
    }
    return <p key={i} className="text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: bold }} />;
  });
  return <div className="space-y-1.5">{parts}</div>;
}

// ─── INFO NODE ────────────────────────────────────────────────────────────────
export function InfoNode({ node, onNext }) {
  const completeNode = useStore(s => s.completeNode);
  const isComplete = useStore(s => s.isNodeComplete(node.id));

  const handleNext = async () => {
    if (!isComplete) await completeNode(node.id, node.xp || 10);
    onNext(node.next?.[0]);
  };

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Icon + Title */}
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary-50 flex items-center justify-center text-3xl flex-shrink-0">
          {node.icon || '📖'}
        </div>
        <div>
          <div className="section-label mb-1">Learning</div>
          <h2 className="text-xl font-bold text-gray-900 leading-tight">{node.title}</h2>
        </div>
      </div>

      {/* Content */}
      <div className="card p-5">
        <RenderContent text={node.content} />
      </div>

      {/* Extras */}
      {node.identity && <IdentityAffirmation text={node.identity} />}
      {node.fact && <FactBox fact={node.fact} />}
      {node.socialProof && <SocialProofBanner message={node.socialProof} />}
      {node.checklist && (
        <div className="card p-5">
          <h4 className="font-semibold text-gray-800 mb-3 text-sm">What you'll need:</h4>
          <Checklist items={node.checklist} />
        </div>
      )}

      {/* XP preview */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted">
          {isComplete ? '✓ Already completed' : `Complete to earn ${node.xp || 10} XP`}
        </span>
        <button onClick={handleNext} className="btn-primary">
          {isComplete ? 'Continue →' : 'Got it! →'}
        </button>
      </div>
    </div>
  );
}

// ─── QUIZ NODE ────────────────────────────────────────────────────────────────
export function QuizNode({ node, onNext }) {
  const completeNode = useStore(s => s.completeNode);
  const isComplete = useStore(s => s.isNodeComplete(node.id));
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);

  const correct = node.options?.find(o => o.correct);

  const handleSelect = (opt) => {
    if (revealed) return;
    setSelected(opt.id);
    setRevealed(true);
    if (opt.correct && !isComplete) {
      completeNode(node.id, node.xp || 25);
    } else if (!isComplete) {
      completeNode(node.id, Math.floor((node.xp || 25) / 2));
    }
  };

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-saffron-50 flex items-center justify-center text-3xl flex-shrink-0">
          🎯
        </div>
        <div>
          <div className="section-label mb-1">Quick Check</div>
          <h2 className="text-xl font-bold text-gray-900 leading-tight">{node.title}</h2>
        </div>
      </div>

      <div className="card p-5">
        <p className="font-semibold text-gray-800 mb-4">{node.question}</p>
        <div className="space-y-3">
          {node.options?.map(opt => {
            let cls = 'w-full text-left px-4 py-3 rounded-xl border-2 font-medium text-sm transition-all duration-200 ';
            if (!revealed) cls += 'border-border hover:border-primary-300 hover:bg-primary-50 cursor-pointer';
            else if (opt.correct) cls += 'border-primary-400 bg-primary-50 text-primary-800';
            else if (opt.id === selected && !opt.correct) cls += 'border-red-300 bg-red-50 text-red-700';
            else cls += 'border-border text-gray-400 cursor-not-allowed';

            return (
              <button key={opt.id} className={cls} onClick={() => handleSelect(opt)}>
                <span className="mr-3 font-bold text-gray-500">{opt.id.toUpperCase()}.</span>
                {opt.text}
                {revealed && opt.correct && <span className="ml-2">✓</span>}
                {revealed && opt.id === selected && !opt.correct && <span className="ml-2">✗</span>}
              </button>
            );
          })}
        </div>
      </div>

      {revealed && (
        <div className="card p-4 border-l-4 border-primary-400 animate-fade-in">
          <p className="text-sm font-semibold text-primary-700 mb-1">
            {selected === correct?.id ? '🎉 Correct!' : `💡 The answer is: ${correct?.text}`}
          </p>
          <p className="text-sm text-gray-600">{node.explanation}</p>
        </div>
      )}

      {revealed && (
        <div className="flex justify-end">
          <button onClick={() => onNext(node.next?.[0])} className="btn-primary animate-fade-in">
            Continue →
          </button>
        </div>
      )}
    </div>
  );
}

// ─── TIMELINE NODE ────────────────────────────────────────────────────────────
export function TimelineNode({ node, onNext }) {
  const completeNode = useStore(s => s.completeNode);
  const isComplete = useStore(s => s.isNodeComplete(node.id));
  const [activeStep, setActiveStep] = useState(0);
  const items = node.items || [];

  const handleNext = async () => {
    if (!isComplete) await completeNode(node.id, node.xp || 15);
    onNext(node.next?.[0]);
  };

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-3xl flex-shrink-0">
          📅
        </div>
        <div>
          <div className="section-label mb-1">Timeline</div>
          <h2 className="text-xl font-bold text-gray-900">{node.title}</h2>
        </div>
      </div>

      {/* Step selector */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {items.map((item, i) => (
          <button
            key={i}
            onClick={() => setActiveStep(i)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
              activeStep === i
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {item.year}
          </button>
        ))}
      </div>

      {/* Active step card */}
      <div className="card p-5 animate-fade-in" key={activeStep}>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center text-2xl flex-shrink-0">
            {items[activeStep]?.icon}
          </div>
          <div>
            <div className="font-bold text-gray-900 mb-1">{items[activeStep]?.label}</div>
            <div className="text-sm text-gray-600">{items[activeStep]?.desc}</div>
          </div>
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex items-center gap-2">
        {items.map((_, i) => (
          <button
            key={i}
            onClick={() => setActiveStep(i)}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === activeStep ? 'w-6 bg-primary-500' : i < activeStep ? 'w-2 bg-primary-300' : 'w-2 bg-gray-200'
            }`}
          />
        ))}
        <span className="ml-auto text-xs text-muted">{activeStep + 1} / {items.length}</span>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveStep(Math.max(0, activeStep - 1))}
          disabled={activeStep === 0}
          className="btn-secondary disabled:opacity-30 text-sm px-4 py-2"
        >
          ← Prev
        </button>
        {activeStep < items.length - 1 ? (
          <button onClick={() => setActiveStep(activeStep + 1)} className="btn-primary text-sm px-4 py-2">
            Next →
          </button>
        ) : (
          <button onClick={handleNext} className="btn-primary">
            Done! →
          </button>
        )}
      </div>
    </div>
  );
}

// ─── EVM SIMULATION NODE ──────────────────────────────────────────────────────
export function SimulationNode({ node, onNext }) {
  const completeNode = useStore(s => s.completeNode);
  const isComplete = useStore(s => s.isNodeComplete(node.id));
  const [voted, setVoted] = useState(null);
  const [vvpatVisible, setVvpatVisible] = useState(false);
  const [done, setDone] = useState(false);

  const candidates = node.candidates || [];

  const handleVote = async (cand) => {
    if (voted) return;
    setVoted(cand);
    setVvpatVisible(true);

    // VVPAT shows for 7 seconds
    setTimeout(() => {
      setVvpatVisible(false);
      setDone(true);
      if (!isComplete) completeNode(node.id, node.xp || 50);
    }, 3000);
  };

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-saffron-50 flex items-center justify-center text-3xl flex-shrink-0">
          🖱️
        </div>
        <div>
          <div className="section-label mb-1">Simulation</div>
          <h2 className="text-xl font-bold text-gray-900">{node.title}</h2>
          <p className="text-sm text-muted mt-1">{node.content}</p>
        </div>
      </div>

      {/* EVM Machine */}
      <div className="card overflow-hidden">
        {/* EVM Header */}
        <div className="bg-gray-800 px-5 py-3 flex items-center justify-between">
          <div>
            <div className="text-white font-bold text-sm">Electronic Voting Machine</div>
            <div className="text-gray-400 text-xs">Lok Sabha Election — Sample Constituency</div>
          </div>
          <div className={`w-3 h-3 rounded-full ${voted ? 'bg-green-400' : 'bg-yellow-400 animate-pulse-soft'}`} />
        </div>

        {/* EVM Body */}
        <div className="p-5 bg-gray-50 space-y-2">
          {!voted && (
            <p className="text-xs text-gray-500 text-center mb-4 font-medium">
              Press the blue button next to your candidate
            </p>
          )}
          {candidates.map((cand, i) => (
            <div
              key={cand.id}
              className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all duration-200 ${
                voted?.id === cand.id
                  ? 'border-primary-400 bg-primary-50'
                  : voted
                  ? 'border-gray-200 bg-white opacity-50'
                  : 'border-gray-200 bg-white hover:border-primary-300 cursor-pointer'
              }`}
              onClick={() => handleVote(cand)}
            >
              <span className="text-2xl w-8 text-center">{cand.symbol}</span>
              <div className="flex-1">
                <div className="font-semibold text-gray-800 text-sm">{cand.name}</div>
                <div className="text-xs text-gray-500">{cand.party}</div>
              </div>
              <div className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all ${
                voted?.id === cand.id
                  ? 'bg-primary-500 border-primary-500'
                  : 'bg-blue-500 border-blue-600 cursor-pointer hover:bg-blue-600'
              }`}>
                {voted?.id === cand.id
                  ? <span className="text-white text-sm">✓</span>
                  : <span className="text-white text-xs font-bold">{i + 1}</span>
                }
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* VVPAT slip */}
      {vvpatVisible && voted && (
        <div className="card p-4 border-l-4 border-saffron-400 bg-saffron-50 animate-bounce-in">
          <div className="text-xs font-bold text-saffron-600 uppercase tracking-wider mb-2">
            VVPAT Slip — Verify Your Vote
          </div>
          <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-saffron-200">
            <span className="text-2xl">{voted.symbol}</span>
            <div>
              <div className="font-bold text-gray-800">{voted.name}</div>
              <div className="text-xs text-gray-500">{voted.party}</div>
            </div>
          </div>
          <p className="text-xs text-saffron-600 mt-2">
            This slip will be visible for 7 seconds and then automatically destroyed.
          </p>
        </div>
      )}

      {done && (
        <div className="card p-5 border border-primary-200 bg-primary-50 animate-fade-in text-center space-y-2">
          <div className="text-4xl">🗳️</div>
          <div className="font-bold text-primary-800 text-lg">Vote Cast Successfully!</div>
          <p className="text-sm text-primary-700">
            You voted for <strong>{voted?.name}</strong>. Your vote is secret and secure.
          </p>
          <div className="flex items-center justify-center gap-2 mt-2">
            <div className="w-2 h-4 bg-saffron-500 rounded-sm" />
            <div className="w-2 h-4 bg-white border border-gray-300 rounded-sm" />
            <div className="w-2 h-4 bg-primary-600 rounded-sm" />
            <p className="text-xs text-gray-500 ml-2">Indelible ink applied ✓</p>
          </div>
        </div>
      )}

      {done && (
        <div className="flex justify-end animate-fade-in">
          <button onClick={() => onNext(node.next?.[0])} className="btn-primary">
            Continue →
          </button>
        </div>
      )}
    </div>
  );
}

// ─── COMPLETION NODE ──────────────────────────────────────────────────────────
export function CompletionNode({ node, onNext, onNavigateModule }) {
  const completeNode = useStore(s => s.completeNode);
  const isComplete = useStore(s => s.isNodeComplete(node.id));
  const [showCert, setShowCert] = useState(false);
  const isFinal = !node.nextModule;

  const handleComplete = async () => {
    if (!isComplete) await completeNode(node.id, node.xp || 25, node.badge);
    if (node.nextModule && onNavigateModule) {
      onNavigateModule(node.nextModule);
    } else {
      setShowCert(true); // final module → show certificate
    }
  };

  return (
    <>
      {/* Certificate modal — lazy loaded */}
      <Suspense fallback={null}>
        <Certificate
          visible={showCert}
          onClose={() => { setShowCert(false); onNext?.(null); }}
        />
      </Suspense>

      <div className="space-y-6 animate-bounce-in text-center">
        <div className="text-7xl">{isFinal ? '🎓' : '🎉'}</div>
        <div>
          <div className="section-label mb-2">
            {isFinal ? 'All Modules Complete!' : 'Module Complete'}
          </div>
          <h2 className="text-2xl font-bold text-gray-900">{node.title}</h2>
        </div>

        <div className="card p-6 space-y-4">
          <p className="text-gray-700">{node.content}</p>
          {node.badge && (
            <div className="flex flex-col items-center gap-2 py-4">
              <span className="text-5xl animate-bounce-in">{node.badge.split(' ')[0]}</span>
              <span className="font-bold text-gray-800">{node.badge}</span>
              <span className="badge-green">Badge Unlocked!</span>
            </div>
          )}
          <div className="flex items-center justify-center gap-2 text-saffron-600 font-bold text-lg">
            <span>⚡</span>
            <span>+{node.xp || 25} XP Earned</span>
          </div>
        </div>

        <div className="flex flex-col gap-3 items-center">
          <button onClick={handleComplete} className="btn-primary text-base px-8 py-4 w-full justify-center">
            {node.nextModule
              ? `Next: ${node.nextModule.replace(/_/g, ' ')} →`
              : '🎓 Get Your Certificate'}
          </button>
          {isFinal && (
            <button onClick={() => onNext?.(null)} className="btn-ghost text-sm">
              Skip to Dashboard →
            </button>
          )}
        </div>
      </div>
    </>
  );
}
