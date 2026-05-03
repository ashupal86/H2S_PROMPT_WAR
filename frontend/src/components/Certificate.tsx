import { useRef, useEffect, useState } from 'react';
import { useStore } from '../store/useStore';

interface CertificateProps {
  visible: boolean;
  onClose: () => void;
}

export default function Certificate({ visible, onClose }: CertificateProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { userName, badges, totalXP, level } = useStore();
  const [downloaded, setDownloaded] = useState(false);
  const [copied, setCopied] = useState(false);

  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  useEffect(() => {
    if (!visible || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 900;
    const H = 620;
    canvas.width = W;
    canvas.height = H;

    // ── Background ──────────────────────────────────────────────────────────
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#f0fdf4');
    bgGrad.addColorStop(0.5, '#ffffff');
    bgGrad.addColorStop(1, '#fff7ed');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // ── Outer border ────────────────────────────────────────────────────────
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 8;
    roundRect(ctx, 16, 16, W - 32, H - 32, 20);
    ctx.stroke();

    // ── Inner decorative border ─────────────────────────────────────────────
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    roundRect(ctx, 28, 28, W - 56, H - 56, 14);
    ctx.stroke();

    // ── Tricolor stripe (top) ───────────────────────────────────────────────
    const stripeH = 8;
    const stripeY = 40;
    const stripeX = 44;
    const stripeW = (W - 88) / 3;
    ctx.fillStyle = '#f97316'; ctx.fillRect(stripeX, stripeY, stripeW, stripeH);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(stripeX + stripeW, stripeY, stripeW, stripeH);
    ctx.fillStyle = '#16a34a'; ctx.fillRect(stripeX + stripeW * 2, stripeY, stripeW, stripeH);

    // Ashok Chakra dots on stripe
    ctx.fillStyle = '#1e40af';
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const cx = W / 2 + Math.cos(angle) * 10;
      const cy = stripeY + stripeH / 2 + Math.sin(angle) * 10;
      ctx.beginPath();
      ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // ── Ballot box emoji ────────────────────────────────────────────────────
    ctx.font = '52px serif';
    ctx.textAlign = 'center';
    ctx.fillText('🗳️', W / 2, 130);

    // ── Platform name ────────────────────────────────────────────────────────
    ctx.fillStyle = '#16a34a';
    ctx.font = 'bold 22px Inter, Arial, sans-serif';
    ctx.letterSpacing = '3px';
    ctx.fillText('ELECTIONIQ', W / 2, 170);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = '#6b7280';
    ctx.font = '13px Inter, Arial, sans-serif';
    ctx.fillText('Election Process Education Platform', W / 2, 192);

    // ── "Certificate of Completion" ─────────────────────────────────────────
    ctx.fillStyle = '#374151';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Certificate of Completion', W / 2, 235);

    // ── Divider ─────────────────────────────────────────────────────────────
    const divGrad = ctx.createLinearGradient(150, 0, W - 150, 0);
    divGrad.addColorStop(0, 'transparent');
    divGrad.addColorStop(0.5, '#16a34a');
    divGrad.addColorStop(1, 'transparent');
    ctx.strokeStyle = divGrad;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(150, 248); ctx.lineTo(W - 150, 248); ctx.stroke();

    // ── "This certifies that" ───────────────────────────────────────────────
    ctx.fillStyle = '#6b7280';
    ctx.font = '15px Inter, Arial, sans-serif';
    ctx.fillText('This certifies that', W / 2, 285);

    // ── User Name ───────────────────────────────────────────────────────────
    const name = userName || 'A Responsible Citizen';
    ctx.fillStyle = '#111827';
    ctx.font = `bold ${name.length > 20 ? 36 : 44}px Georgia, serif`;
    ctx.fillText(name, W / 2, 345);

    // ── Underline ───────────────────────────────────────────────────────────
    const nameW = ctx.measureText(name).width;
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - nameW / 2, 354);
    ctx.lineTo(W / 2 + nameW / 2, 354);
    ctx.stroke();

    // ── Body text ───────────────────────────────────────────────────────────
    ctx.fillStyle = '#374151';
    ctx.font = '15px Inter, Arial, sans-serif';
    ctx.fillText('has successfully completed all modules of the', W / 2, 385);
    ctx.font = 'bold 16px Inter, Arial, sans-serif';
    ctx.fillStyle = '#16a34a';
    ctx.fillText('Election Process Education Program', W / 2, 408);

    ctx.fillStyle = '#374151';
    ctx.font = '14px Inter, Arial, sans-serif';
    ctx.fillText(`and achieved the rank of  `, W / 2 - 50, 432);
    ctx.fillStyle = '#f97316';
    ctx.font = 'bold 14px Inter, Arial, sans-serif';
    ctx.fillText(level, W / 2 + 50, 432);

    // ── XP + Badges row ─────────────────────────────────────────────────────
    ctx.fillStyle = '#6b7280';
    ctx.font = '13px Inter, Arial, sans-serif';
    ctx.fillText(`⚡ ${totalXP} XP Earned    🏅 ${badges.length} Badges Unlocked`, W / 2, 458);

    // ── Date + horizontal rule ──────────────────────────────────────────────
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(60, 490); ctx.lineTo(W - 60, 490); ctx.stroke();

    // Left: date
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px Inter, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Issued: ${today}`, 70, 520);

    // Right: URL
    ctx.textAlign = 'right';
    ctx.fillText('electioniq.in  |  Powered by Google Cloud', W - 70, 520);

    // Center: Seal
    ctx.textAlign = 'center';
    ctx.font = '28px serif';
    ctx.fillText('🏛️', W / 2, 525);

    // ── Tricolor bottom stripe ──────────────────────────────────────────────
    const bStripeY = H - 50;
    ctx.fillStyle = '#f97316'; ctx.fillRect(stripeX, bStripeY, stripeW, stripeH);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(stripeX + stripeW, bStripeY, stripeW, stripeH);
    ctx.fillStyle = '#16a34a'; ctx.fillRect(stripeX + stripeW * 2, bStripeY, stripeW, stripeH);

  }, [visible, userName, badges, totalXP, level, today]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `ElectionIQ_Certificate_${(userName || 'Voter').replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  const getShareText = () =>
    `🗳️ I just completed the Election Process Education Program on ElectionIQ and became a Responsible Voter!\n\nLearn how India's elections work — it takes just 45 minutes.\n👉 https://electioniq.in\n\n#ElectionIQ #Vote2024 #Democracy #ResponsibleVoter`;

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(getShareText())}`, '_blank');
  };

  const shareLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent('https://electioniq.in')}&summary=${encodeURIComponent(getShareText())}`, '_blank');
  };

  const shareTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(getShareText())}`, '_blank');
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(getShareText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Your completion certificate"
    >
      <div className="bg-white rounded-3xl shadow-hover max-w-3xl w-full overflow-hidden animate-bounce-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-white font-black text-xl">🎓 Your Certificate is Ready!</h2>
            <p className="text-primary-100 text-sm">Share your achievement on social media</p>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white text-2xl leading-none"
            aria-label="Close certificate"
          >
            ×
          </button>
        </div>

        {/* Canvas */}
        <div className="p-4 bg-gray-50 overflow-x-auto">
          <canvas
            ref={canvasRef}
            className="w-full max-w-full rounded-xl shadow-card mx-auto block"
            style={{ maxHeight: '380px', objectFit: 'contain' }}
            aria-label="Certificate of completion for ElectionIQ"
          />
        </div>

        {/* Action buttons */}
        <div className="p-5 space-y-4">
          {/* Download */}
          <button
            onClick={handleDownload}
            className="w-full btn-primary justify-center text-base py-3.5"
          >
            {downloaded ? '✅ Downloaded!' : '⬇️ Download Certificate (PNG)'}
          </button>

          {/* Share row */}
          <div>
            <p className="text-xs text-muted text-center mb-3 font-medium uppercase tracking-wider">
              Share your achievement
            </p>
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={shareWhatsApp}
                className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border border-border hover:border-green-300 hover:bg-green-50 transition-all"
                aria-label="Share on WhatsApp"
              >
                <span className="text-2xl">💬</span>
                <span className="text-xs font-medium text-gray-600">WhatsApp</span>
              </button>
              <button
                onClick={shareLinkedIn}
                className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border border-border hover:border-blue-300 hover:bg-blue-50 transition-all"
                aria-label="Share on LinkedIn"
              >
                <span className="text-2xl">💼</span>
                <span className="text-xs font-medium text-gray-600">LinkedIn</span>
              </button>
              <button
                onClick={shareTwitter}
                className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border border-border hover:border-sky-300 hover:bg-sky-50 transition-all"
                aria-label="Share on Twitter/X"
              >
                <span className="text-2xl">🐦</span>
                <span className="text-xs font-medium text-gray-600">Twitter</span>
              </button>
              <button
                onClick={copyLink}
                className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border border-border hover:border-gray-300 hover:bg-gray-50 transition-all"
                aria-label="Copy share text"
              >
                <span className="text-2xl">{copied ? '✅' : '📋'}</span>
                <span className="text-xs font-medium text-gray-600">{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Identity nudge */}
          <p className="text-center text-xs text-gray-400 pb-1">
            🇮🇳 Share this to inspire others to learn about their democratic rights
          </p>
        </div>
      </div>
    </div>
  );
}

// Helper: rounded rectangle path
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
