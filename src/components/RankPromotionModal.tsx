import { Award, Sparkles, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { getLevelInfo, type RankPromotionEvent } from '../lib/constants';

interface RankPromotionModalProps {
  event: RankPromotionEvent | null;
  displayName?: string;
  onClose: () => void;
}

const CONFETTI_COLORS = [
  '#FF7A00', // Bang Chan Orange
  '#5AC8FA', // Nayeon Sky Blue
  '#FF2E93', // Changbin Hot Pink
  '#A3E635', // Jeongyeon Yellow-Green
  '#9333EA', // Han Purple
  '#FB923C', // Jihyo Apricot
  '#2DD4BF', // Mina Mint
  '#FACC15', // Lee Know Yellow
  '#F472B6', // Momo Pink
  '#38BDF8', // Seungmin Light Blue
];

export function RankPromotionModal({
  event,
  displayName,
  onClose,
}: RankPromotionModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!event) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [event, onClose]);

  useEffect(() => {
    if (!event) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      rot: number;
      vRot: number;
      shape: 'rect' | 'circle' | 'ribbon';
      alpha: number;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const particles: Particle[] = [];
    const count = event.isTierPromotion ? 160 : 105;

    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? w * 0.22 : w * 0.78;
      const originY = h * 0.56;
      const angle = (fromLeft ? -Math.PI * 0.34 : -Math.PI * 0.66) + (Math.random() - 0.5) * 0.85;
      const speed = 7 + Math.random() * 11;
      particles.push({
        x: originX + (Math.random() - 0.5) * 60,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 3,
        size: 5 + Math.random() * 6,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        shape: i % 5 === 0 ? 'circle' : i % 3 === 0 ? 'ribbon' : 'rect',
        alpha: 1,
      });
    }

    const start = performance.now();
    const duration = 4200;

    const tick = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      let active = 0;
      for (const p of particles) {
        p.vy += 0.24; // gravity
        p.vx *= 0.99; // air drag
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        if (elapsed > duration - 1200) {
          p.alpha = Math.max(0, 1 - (elapsed - (duration - 1200)) / 1200);
        }

        if (p.alpha <= 0 || p.y > window.innerHeight + 40) continue;
        active++;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
          ctx.fillRect(-p.size * 0.9, -p.size * 0.25, p.size * 1.8, p.size * 0.5);
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7);
        }
        ctx.restore();
      }

      if (elapsed < duration && active > 0) {
        animId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [event]);

  if (!event) return null;

  const afterInfo = getLevelInfo(event.nextXp);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rank-promotion-title"
    >
      {/* Celebratory Multi-Artist Confetti Overlay */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-50"
        aria-hidden="true"
      />

      {/* Promotion Badge Card */}
      <div className="relative z-[51] w-full max-w-md rounded-2xl border border-white/20 bg-[#121318] p-6 sm:p-7 text-center shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close rank promotion celebration"
          className="absolute right-3.5 top-3.5 rounded-md p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Glowing Badge Emblem */}
        <div
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 shadow-lg"
          style={{
            borderColor: event.tierColor,
            backgroundColor: `${event.tierColor}20`,
            boxShadow: `0 0 36px ${event.tierColor}45`,
          }}
        >
          {event.isTierPromotion ? (
            <Award className="h-10 w-10" style={{ color: event.tierColor }} />
          ) : (
            <Sparkles className="h-9 w-9" style={{ color: event.tierColor }} />
          )}
        </div>

        <p
          className="mt-4 text-xs font-bold uppercase tracking-[0.22em]"
          style={{ color: event.tierColor }}
        >
          {event.isTierPromotion ? 'Rank Tier Promotion!' : 'Level Up Unlocked!'}
        </p>

        <h2
          id="rank-promotion-title"
          className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white"
        >
          {event.isTierPromotion ? `${event.newTier} Tier` : `Level ${event.newLevel}`}
        </h2>

        <p className="mt-2 text-sm text-zinc-300">
          {displayName ? (
            <>
              Congrats <span className="font-semibold text-white">{displayName}</span>!{' '}
            </>
          ) : null}
          {event.isTierPromotion
            ? `You climbed from ${event.prevTier} (Lv.${event.prevLevel}) to ${event.newTier} (Lv.${event.newLevel}).`
            : `You reached Level ${event.newLevel} in the ${event.newTier} rank.`}
        </p>

        {/* Level + Tier Progression Summary */}
        <div className="mt-5 rounded-xl border border-white/10 bg-black/35 p-4 text-left space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono-tabular">
            <span className="text-zinc-400">
              Lv.{event.prevLevel} → <strong className="text-white">Lv.{event.newLevel}</strong>
            </span>
            <span className="font-semibold" style={{ color: event.tierColor }}>
              {event.nextXp.toLocaleString()} XP
            </span>
          </div>

          <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${afterInfo.progressPct}%`,
                backgroundColor: event.tierColor,
              }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono-tabular">
            <span>{event.newTier} Badge Active</span>
            <span>
              {afterInfo.isMax
                ? 'MAX LEVEL'
                : `${afterInfo.nextLevelXp.toLocaleString()} XP for Lv.${afterInfo.level + 1}`}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-full px-5 py-2.5 text-sm font-bold text-[#0B0B0D] transition-opacity hover:opacity-90 cursor-pointer"
          style={{ backgroundColor: event.tierColor }}
        >
          Keep Contributing
        </button>
      </div>
    </div>
  );
}
