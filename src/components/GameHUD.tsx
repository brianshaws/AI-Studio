import React from 'react';
import {
  Coins,
  Lightbulb,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ToastBanner } from '../types/game';

interface GameHUDProps {
  coins: number;
  coinBumpKey: number;
  score: number;
  bestScore: number;
  movesCount: number;
  soundEnabled: boolean;
  shopOpen: boolean;
  affordableNewCount: number;
  toast: ToastBanner | null;
  onToggleSound: () => void;
  onToggleShop: () => void;
  onHint: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  coins,
  coinBumpKey,
  score,
  bestScore,
  movesCount,
  soundEnabled,
  shopOpen,
  affordableNewCount,
  toast,
  onToggleSound,
  onToggleShop,
  onHint,
}) => {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between">
      {/* Compact Top HUD Bar */}
      <header className="flex items-center justify-between gap-2 px-3 pt-3 pb-1">
        {/* Coin Bank */}
        <div
          key={coinBumpKey}
          className="pointer-events-auto animate-coin-bump flex items-center gap-2 bg-[#fff9eb] border-2 border-[#f59e0b] border-b-4 rounded-2xl px-3.5 py-1.5 shadow-sm"
          aria-live="polite"
        >
          <span className="w-7 h-7 rounded-full bg-[#fbbf24] border-2 border-[#fef08a] flex items-center justify-center shadow-inner shrink-0">
            <Coins className="w-4 h-4 text-[#78350f]" />
          </span>
          <span className="font-display text-xl font-bold text-[#78350f] tabular-nums leading-none">
            {coins}
          </span>
        </div>

        {/* Clean Title + Score / First-Move Hint (unboxed, never overlaps 3D scene) */}
        <div className="flex flex-col items-center text-center min-w-0 px-1">
          <span className="font-display text-sm sm:text-base font-bold text-[#6b1d4f] leading-tight whitespace-nowrap truncate max-w-full">
            Jewel Pop Boutique
          </span>
          <span className="text-[11px] font-bold text-[#83386b] tabular-nums whitespace-nowrap truncate max-w-full">
            {movesCount === 0 && !shopOpen
              ? 'Slide gems to match 3!'
              : `Score ${score} · Best ${bestScore}`}
          </span>
        </div>

        {/* Right Controls: Sound Toggle */}
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Turn sound on'}
          className="pointer-events-auto min-w-[44px] min-h-[44px] rounded-2xl bg-[#fff8fc] border-2 border-[#f472b6] border-b-4 text-[#9d174d] flex items-center justify-center active:border-b-2 active:translate-y-0.5 transition-all shrink-0"
        >
          {soundEnabled ? (
            <Volume2 className="w-5 h-5" />
          ) : (
            <VolumeX className="w-5 h-5 text-[#94a3b8]" />
          )}
        </button>
      </header>

      {/* Floating Combo / Coin / Shop Feedback Toast */}
      {toast && (
        <div
          key={toast.id}
          className="animate-float-up pointer-events-none absolute left-1/2 top-[38%] z-40"
        >
          <div
            className={`px-4 py-2 rounded-2xl border-2 shadow-md text-center whitespace-nowrap ${
              toast.tone === 'gold'
                ? 'bg-[#fef3c7] border-[#f59e0b] text-[#78350f]'
                : toast.tone === 'mint'
                  ? 'bg-[#d1fae5] border-[#10b981] text-[#065f46]'
                  : 'bg-[#fce7f3] border-[#ec4899] text-[#831843]'
            }`}
          >
            <div className="font-display text-lg font-bold leading-tight">
              {toast.text}
            </div>
            {toast.subtext && (
              <div className="text-xs font-extrabold leading-tight">
                {toast.subtext}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Thumb-Zone Action Bar (hidden when Dress-Up Drawer is open) */}
      {!shopOpen && (
        <footer className="flex items-center justify-between gap-2.5 px-3.5 pb-3 pt-1">
          <button
            type="button"
            onClick={onHint}
            className="pointer-events-auto min-h-[48px] px-4 rounded-2xl bg-[#fff8eb] border-2 border-[#fbbf24] border-b-4 text-[#92400e] font-display font-bold text-sm flex items-center justify-center gap-1.5 active:border-b-2 active:translate-y-0.5 transition-all whitespace-nowrap shrink-0"
          >
            <Lightbulb className="w-4 h-4 shrink-0" />
            <span>Hint</span>
          </button>

          <button
            type="button"
            onClick={onToggleShop}
            className="pointer-events-auto flex-1 min-h-[48px] px-5 rounded-2xl bg-[#ff4d8d] hover:bg-[#f43f82] text-white font-display font-bold text-base border-2 border-[#ff80b0] border-b-4 border-b-[#be185d] flex items-center justify-center gap-2 active:border-b-2 active:translate-y-0.5 transition-all whitespace-nowrap"
          >
            <Sparkles className="w-5 h-5 shrink-0" />
            <span>
              {affordableNewCount > 0
                ? `Dress Up (${affordableNewCount} Ready)`
                : 'Dress Up Doll'}
            </span>
          </button>
        </footer>
      )}
    </div>
  );
};
