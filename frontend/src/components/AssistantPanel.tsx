import { useState, useEffect, useRef } from 'react';
import { PERSONAS, type FlowConfig } from '../engine/decisionEngine';

interface Message {
  id: string;
  from: 'assistant' | 'user';
  text: string;
  ts: number;
}

interface AssistantPanelProps {
  flow: FlowConfig;
  currentNodeId: string | null;
  userName: string | null;
}

/** Contextual tips keyed by node type */
const NODE_TYPE_HINTS: Record<string, string> = {
  info:       'Read this carefully — it\'ll come up in the quiz!',
  quiz:       'Think before you click. Read all options first.',
  timeline:   'Use the step buttons — don\'t rush through.',
  simulation: 'Press the blue button on the EVM — just like the real thing!',
  completion: 'You earned this! Check your badge in the dashboard.',
};

export default function AssistantPanel({ flow, currentNodeId, userName }: AssistantPanelProps) {
  const persona = PERSONAS[flow.assistantPersona] || PERSONAS.friendly_guide;
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ─── Initialise with greeting ─────────────────────────────────────────────
  useEffect(() => {
    const greeting: Message = {
      id: 'greeting',
      from: 'assistant',
      text: flow.greeting,
      ts: Date.now(),
    };
    setMessages([greeting]);
  }, [flow.greeting]);

  // ─── Push contextual tip when node changes ────────────────────────────────
  useEffect(() => {
    if (!currentNodeId) return;
    // Extract node type from the ID suffix convention
    const type = currentNodeId.includes('quiz') ? 'quiz'
      : currentNodeId.includes('sim') ? 'simulation'
      : currentNodeId.includes('complete') ? 'completion'
      : currentNodeId.includes('timeline') || currentNodeId.includes('types') || currentNodeId.includes('process') || currentNodeId.includes('how') ? 'timeline'
      : 'info';

    const hint = NODE_TYPE_HINTS[type];
    if (!hint) return;

    setIsTyping(true);
    const timer = setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        { id: `hint-${currentNodeId}`, from: 'assistant', text: hint, ts: Date.now() },
      ]);
    }, 800);
    return () => clearTimeout(timer);
  }, [currentNodeId]);

  // ─── Auto-scroll ──────────────────────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // ─── Simple Q&A engine (keyword matching) ─────────────────────────────────
  const getResponse = (q: string): string => {
    const lower = q.toLowerCase();
    if (lower.includes('register') || lower.includes('registration'))
      return "To register as a voter, visit voters.eci.gov.in and fill Form 6. You'll need proof of age, address, and a photo. It takes about 10 minutes! 📋";
    if (lower.includes('evm') || lower.includes('machine'))
      return "An EVM (Electronic Voting Machine) has two units — the ballot unit (where you press buttons) and the control unit (with the polling officer). Each press is recorded instantly and securely. 🖱️";
    if (lower.includes('nota'))
      return 'NOTA means "None of the Above" — it\'s the last option on the ballot. Choosing NOTA means you reject all candidates but still exercised your democratic right. ✗';
    if (lower.includes('vvpat'))
      return 'VVPAT (Voter Verified Paper Audit Trail) shows a paper slip for 7 seconds after you vote, confirming your choice. It\'s the transparency mechanism of the EVM. 🧾';
    if (lower.includes('id') || lower.includes('document'))
      return 'On voting day, bring your Voter ID (EPIC) or any of these: Aadhaar, Passport, Driving Licence, Bank Passbook, PAN card, or MNREGA job card. 🪪';
    if (lower.includes('age') || lower.includes('eligible'))
      return 'You must be 18 years old on January 1st of the year of the electoral roll revision to register. There\'s no maximum age limit — every citizen can vote! ✅';
    if (lower.includes('result') || lower.includes('count'))
      return 'Votes are counted 2-3 days after polling. EVMs are unsealed at counting centres, tallied round by round, and results declared once all rounds are complete. 📊';
    if (lower.includes('booth') || lower.includes('polling'))
      return "Find your polling booth at voters.eci.gov.in using your Voter ID or Aadhaar number. You can only vote at your assigned booth. 🏫";
    if (lower.includes('secret') || lower.includes('private'))
      return "Your vote is completely secret. No one — not the polling officer, not exit pollsters — can see who you voted for. The EVM records no identity with your vote. 🔒";
    if (lower.includes('thank') || lower.includes('hello') || lower.includes('hi'))
      return `Happy to help, ${userName || 'friend'}! Ask me anything about elections — registration, voting, EVMs, counting, or anything else. 😊`;
    return `Great question! That's covered in one of the learning modules. Complete the current node and you'll find the answer soon. Or ask me something more specific! 🤔`;
  };

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: Message = { id: `u-${Date.now()}`, from: 'user', text: trimmed, ts: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        { id: `a-${Date.now()}`, from: 'assistant', text: getResponse(trimmed), ts: Date.now() },
      ]);
    }, 600 + Math.random() * 400);
  };

  return (
    <div className={`flex flex-col border border-border rounded-2xl bg-white overflow-hidden shadow-card transition-all duration-300 ${isOpen ? 'h-[420px]' : 'h-14'}`}>
      {/* Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-3 border-b border-border bg-gray-50 hover:bg-gray-100 transition-colors w-full text-left flex-shrink-0"
        aria-expanded={isOpen}
        aria-label="Toggle assistant panel"
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-lg flex-shrink-0"
          style={{ background: `${persona.color}15` }}
        >
          {persona.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-gray-800 text-sm">{persona.name}</div>
          <div className="text-xs text-muted truncate">Your learning assistant</div>
        </div>
        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${isTyping ? 'bg-green-400 animate-pulse-soft' : 'bg-gray-300'}`} />
        <span className="text-gray-400 text-sm flex-shrink-0">{isOpen ? '▾' : '▸'}</span>
      </button>

      {/* Messages */}
      {isOpen && (
        <>
          <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex gap-2 animate-fade-in ${msg.from === 'user' ? 'flex-row-reverse' : ''}`}
              >
                {msg.from === 'assistant' && (
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0 mt-0.5"
                    style={{ background: `${persona.color}15` }}
                  >
                    {persona.icon}
                  </div>
                )}
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                    msg.from === 'assistant'
                      ? 'bg-gray-100 text-gray-700 rounded-tl-sm'
                      : 'text-white rounded-tr-sm'
                  }`}
                  style={msg.from === 'user' ? { background: persona.color } : {}}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2 animate-fade-in">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                  style={{ background: `${persona.color}15` }}
                >
                  {persona.icon}
                </div>
                <div className="bg-gray-100 px-3 py-2 rounded-2xl rounded-tl-sm flex items-center gap-1">
                  {[0, 1, 2].map(i => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          <div className="px-3 py-2 flex gap-2 overflow-x-auto border-t border-border bg-gray-50">
            {flow.tips.slice(0, 2).map((tip, i) => (
              <button
                key={i}
                className="flex-shrink-0 text-xs bg-white border border-border rounded-full px-3 py-1.5 text-gray-600 hover:border-primary-300 hover:text-primary-600 transition-all"
                onClick={() => {
                  setInput(tip.length > 30 ? tip.slice(0, 30) + '?' : tip);
                }}
              >
                {tip.length > 28 ? tip.slice(0, 28) + '…' : tip}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="px-3 py-2 border-t border-border flex items-center gap-2 flex-shrink-0">
            <input
              type="text"
              className="flex-1 text-xs bg-gray-50 border border-border rounded-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent"
              placeholder={`Ask ${persona.name} anything…`}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
              aria-label="Ask the assistant a question"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm disabled:opacity-40 transition-all active:scale-95"
              style={{ background: persona.color }}
              aria-label="Send message"
            >
              ↑
            </button>
          </div>
        </>
      )}
    </div>
  );
}
