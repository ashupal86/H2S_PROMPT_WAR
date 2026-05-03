import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { NodeRenderer } from '../engine/NodeRenderer';
import { LevelBadge, XPToast, BadgeToast } from '../components/UI';
import nodesData from '../data/nodes.json';

function getModuleNodes(moduleId) {
  return Object.values(nodesData.nodes).filter(n => n.moduleId === moduleId);
}

function getModuleProgress(moduleId, completedNodes) {
  const all = getModuleNodes(moduleId);
  const done = all.filter(n => completedNodes.includes(n.id)).length;
  return all.length > 0 ? Math.round((done / all.length) * 100) : 0;
}

function Sidebar({ module, currentNodeId, completedNodes, onSelectNode, sidebarOpen, setSidebarOpen }) {
  const nodes = getModuleNodes(module.id);

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-30 w-72 bg-white border-r border-border
          flex flex-col transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Module header */}
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
              style={{ background: `${module.color}15` }}
            >
              {module.icon}
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-sm leading-tight">{module.title}</h2>
              <div className="text-xs text-muted">{nodes.length} lessons</div>
            </div>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${getModuleProgress(module.id, completedNodes)}%`,
                background: `linear-gradient(90deg, ${module.color}, ${module.color}cc)`,
              }}
            />
          </div>
          <div className="text-xs text-muted text-right mt-1">
            {getModuleProgress(module.id, completedNodes)}% complete
          </div>
        </div>

        {/* Node list */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {nodes.map((node, i) => {
            const isActive = node.id === currentNodeId;
            const isDone = completedNodes.includes(node.id);

            return (
              <button
                key={node.id}
                onClick={() => { onSelectNode(node.id); setSidebarOpen(false); }}
                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 transition-all duration-200 text-sm ${
                  isActive
                    ? 'bg-primary-50 text-primary-700 font-semibold'
                    : isDone
                    ? 'text-gray-500 hover:bg-gray-50'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${
                  isActive ? 'bg-primary-500 text-white' :
                  isDone ? 'bg-primary-100 text-primary-600' :
                  'bg-gray-100 text-gray-400'
                }`}>
                  {isDone ? '✓' : i + 1}
                </div>
                <span className="truncate">{node.title}</span>
                {node.type === 'quiz' && <span className="ml-auto text-saffron-500 flex-shrink-0">🎯</span>}
                {node.type === 'simulation' && <span className="ml-auto text-primary-500 flex-shrink-0">🖱️</span>}
              </button>
            );
          })}
        </div>
      </aside>
    </>
  );
}

export default function ModulePage() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const { completedNodes, xpAnimation, newBadge, onboardingComplete, totalXP } = useStore();
  const navigateToNode = useStore(s => s.navigateToNode);

  useEffect(() => {
    if (!onboardingComplete) navigate('/onboarding');
  }, [onboardingComplete]);

  const module = nodesData.modules.find(m => m.id === moduleId);
  const [currentNodeId, setCurrentNodeId] = useState(module?.startNode || null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ─── KEY FIX: reset node state whenever the module changes ───────────────
  useEffect(() => {
    const mod = nodesData.modules.find(m => m.id === moduleId);
    if (mod) {
      setCurrentNodeId(mod.startNode);
      setSidebarOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [moduleId]);

  if (!module) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-5xl">🔍</div>
          <p className="text-gray-600">Module not found</p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">← Dashboard</button>
        </div>
      </div>
    );
  }

  const handleNext = (nextNodeId) => {
    if (nextNodeId) {
      setCurrentNodeId(nextNodeId);
      navigateToNode(moduleId, nextNodeId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/dashboard');
    }
  };

  const handleNavigateModule = (nextModuleId) => {
    navigate(`/module/${nextModuleId}`);
  };

  const pct = getModuleProgress(moduleId, completedNodes);

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* XP / Badge toasts */}
      <XPToast xp={totalXP} visible={xpAnimation} />
      <BadgeToast badge={newBadge} visible={!!newBadge} />

      {/* Top bar */}
      <header className="bg-white border-b border-border sticky top-0 z-20">
        <div className="flex items-center gap-4 px-4 py-3">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden btn-ghost p-2">
            <span className="text-xl">☰</span>
          </button>
          <button onClick={() => navigate('/dashboard')} className="btn-ghost text-sm px-3 py-2">
            ← Dashboard
          </button>
          <div className="flex-1 px-4 hidden sm:block">
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden max-w-xs">
              <div
                className="h-full rounded-full transition-all duration-700 bg-primary-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LevelBadge level={useStore.getState().level} />
            <div className="flex items-center gap-1 text-sm font-bold text-saffron-600 bg-saffron-50 px-3 py-1.5 rounded-full">
              ⚡ {useStore.getState().totalXP}
            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1">
        <Sidebar
          module={module}
          currentNodeId={currentNodeId}
          completedNodes={completedNodes}
          onSelectNode={setCurrentNodeId}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        {/* Main content */}
        <main className="flex-1 min-w-0 p-4 lg:p-8">
          <div className="max-w-2xl mx-auto">
            {currentNodeId ? (
              <NodeRenderer
                nodeId={currentNodeId}
                onNext={handleNext}
                onNavigateModule={handleNavigateModule}
              />
            ) : (
              <div className="card p-10 text-center">
                <div className="text-5xl mb-4">{module.icon}</div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">{module.title}</h2>
                <p className="text-gray-500 text-sm mb-6">{module.description}</p>
                <button
                  onClick={() => setCurrentNodeId(module.startNode)}
                  className="btn-primary text-base px-8"
                >
                  Start Module →
                </button>
              </div>
            )}
          </div>
        </main>

        {/* Right stats panel */}
        <aside className="hidden xl:flex flex-col w-64 border-l border-border bg-white p-5 space-y-6">
          <div>
            <div className="section-label mb-3">Your Progress</div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <div style={{ width: 64, height: 64 }}>
                  <svg width="64" height="64" className="rotate-[-90deg]">
                    <circle cx="32" cy="32" r="26" fill="none" stroke="#e2e8f0" strokeWidth="6" />
                    <circle
                      cx="32" cy="32" r="26" fill="none"
                      stroke="#16a34a" strokeWidth="6"
                      strokeDasharray={163.4}
                      strokeDashoffset={163.4 - (pct / 100) * 163.4}
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
                    />
                  </svg>
                </div>
                <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-gray-800">
                  {pct}%
                </div>
              </div>
              <div>
                <div className="font-semibold text-gray-800 text-sm">{module.title}</div>
                <div className="text-xs text-muted">{completedNodes.filter(n => nodesData.nodes[n]?.moduleId === moduleId).length} / {getModuleNodes(moduleId).length} nodes</div>
              </div>
            </div>
          </div>

          <div>
            <div className="section-label mb-3">XP This Module</div>
            <div className="text-2xl font-black text-saffron-500">
              +{Object.values(nodesData.nodes)
                .filter(n => n.moduleId === moduleId && completedNodes.includes(n.id))
                .reduce((acc, n) => acc + (n.xp || 0), 0)} XP
            </div>
            <div className="text-xs text-muted">of {module.xp} XP possible</div>
          </div>

          <div>
            <div className="section-label mb-3">Did You Know?</div>
            <div className="bg-primary-50 border border-primary-100 rounded-xl p-3">
              <p className="text-xs text-gray-700 leading-relaxed">
                India has over <strong>96 crore</strong> registered voters — more than the entire population of the European Union.
              </p>
            </div>
          </div>

          <div>
            <div className="section-label mb-3">Social Proof</div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <span>👥</span>
                <span>2,847 learners completed this module today</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <span>🏆</span>
                <span>85% got the quiz right on first try</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
