import React from 'react';
import {
  BookOpen,
  Coins,
  Lightbulb,
  Palette,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DollGender,
  LearningMode,
  LearningSymbol,
  ToastBanner,
} from '../types/game';

interface GameHUDProps {
  coins: number;
  coinBumpKey: number;
  score: number;
  masteredCount: number;
  totalSymbols: number;
  movesCount: number;
  soundEnabled: boolean;
  drawerOpen: boolean;
  affordableNewCount: number;
  activeGender: DollGender;
  learningMode: LearningMode;
  setLabel: string;
  targetSymbol: LearningSymbol;
  toast: ToastBanner | null;
  onToggleSound: () => void;
  onSelectGender: (gender: DollGender) => void;
  onOpenDollStyle: () => void;
  onOpenShop: () => void;
  onOpenLearn: () => void;
  onHint: () => void;
  onSpeakTarget: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  coins,
  coinBumpKey,
  score,
  masteredCount,
  totalSymbols,
  movesCount,
  soundEnabled,
  drawerOpen,
  affordableNewCount,
  activeGender,
  learningMode,
  setLabel,
  targetSymbol,
  toast,
  onToggleSound,
  onSelectGender,
  onOpenDollStyle,
  onOpenShop,
  onOpenLearn,
  onHint,
  onSpeakTarget,
}) => {
  const modeShort =
    learningMode === 'abc'
      ? 'ABC'
      : learningMode === 'case_mix'
        ? 'Aa'
        : '123';

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between">
      {/* Compact Top HUD Bar */}
      <header className="flex items-center justify-between gap-2 px-3 pt-3 pb-1">
        {/* Coin Bank */}
        <div
          key={coinBumpKey}
          className="pointer-events-auto animate-coin-bump flex items-center gap-2 bg-[#fffbeb] border-2 border-[#f59e0b] border-b-4 rounded-2xl px-3 py-1.5 shadow-sm shrink-0"
          aria-live="polite"
        >
          <span className="w-7 h-7 rounded-full bg-[#fbbf24] border-2 border-[#fef08a] flex items-center justify-center shadow-inner shrink-0">
            <Coins className="w-4 h-4 text-[#78350f]" />
          </span>
          <span className="font-display text-xl font-bold text-[#78350f] tabular-nums leading-none">
            {coins}
          </span>
        </div>

        {/* Clean Title + Learning Progress Metadata (unboxed) */}
        <div className="flex flex-col items-center text-center min-w-0 px-1">
          <span className="font-display text-sm sm:text-base font-bold text-[#1e3a8a] leading-tight whitespace-nowrap truncate max-w-full">
            Jewel Pop Boutique
          </span>
          <span className="text-[11px] font-bold text-[#334155] tabular-nums whitespace-nowrap truncate max-w-full">
            {movesCount === 0 && !drawerOpen
              ? 'Slide 3 matching tiles!'
              : `Stars ${masteredCount}/${totalSymbols} · Score ${score}`}
          </span>
        </div>

        {/* Sound Toggle */}
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Turn sound on'}
          className="pointer-events-auto min-w-[44px] min-h-[44px] rounded-2xl bg-[#f0f9ff] border-2 border-[#38bdf8] border-b-4 text-[#0369a1] flex items-center justify-center active:border-b-2 active:translate-y-0.5 transition-all shrink-0"
        >
          {soundEnabled ? (
            <Volume2 className="w-5 h-5" />
          ) : (
            <VolumeX className="w-5 h-5 text-[#94a3b8]" />
          )}
        </button>
      </header>

      {/* Top-Left Boy / Girl Doll Selector + Customize Look (unobstructed beside the 3D doll) */}
      {!drawerOpen && (
        <div className="absolute left-3 top-[74px] z-20 pointer-events-auto flex flex-col gap-1.5">
          <div
            className="flex flex-col gap-1 bg-white/95 border-2 border-[#7dd3fc] border-b-4 rounded-2xl p-1 shadow-sm"
            role="group"
            aria-label="Choose boy or girl doll"
          >
            <button
              type="button"
              onClick={() => onSelectGender('girl')}
              className={`min-h-[34px] px-2.5 rounded-xl font-display font-bold text-xs whitespace-nowrap transition-all active:scale-95 ${
                activeGender === 'girl'
                  ? 'bg-[#ec4899] text-white shadow-xs'
                  : 'text-[#475569] hover:bg-[#fdf2f8]'
              }`}
            >
              Girl
            </button>
            <button
              type="button"
              onClick={() => onSelectGender('boy')}
              className={`min-h-[34px] px-2.5 rounded-xl font-display font-bold text-xs whitespace-nowrap transition-all active:scale-95 ${
                activeGender === 'boy'
                  ? 'bg-[#2563eb] text-white shadow-xs'
                  : 'text-[#475569] hover:bg-[#eff6ff]'
              }`}
            >
              Boy
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenDollStyle}
            aria-label="Customize doll skin tone, hair, and eyes"
            className="min-h-[36px] px-2.5 rounded-xl bg-[#fffdf7] border-2 border-[#a78bfa] border-b-3 text-[#5b21b6] font-display font-bold text-[11px] flex items-center justify-center gap-1 active:scale-95 transition-transform whitespace-nowrap shadow-xs"
          >
            <Palette className="w-3.5 h-3.5 shrink-0" />
            <span>Look</span>
          </button>
        </div>
      )}

      {/* Top-Right Doll Educational Target Speech Prompt */}
      {!drawerOpen && (
        <div className="absolute right-3 top-[74px] z-20 pointer-events-auto">
          <button
            type="button"
            onClick={onSpeakTarget}
            aria-label={`Match ${targetSymbol.upperLabel} for ${targetSymbol.word} bonus. Tap to hear.`}
            className="flex flex-col items-center bg-[#fffdf9] border-2 border-[#fbbf24] border-b-4 rounded-2xl px-2.5 py-2 shadow-sm active:scale-95 transition-transform min-w-[82px]"
          >
            <div className="flex items-center gap-1 text-[10px] font-extrabold text-[#b45309] whitespace-nowrap">
              <Volume2 className="w-3 h-3 shrink-0" />
              <span>Find +15</span>
            </div>
            <div className="font-display text-2xl font-bold text-[#1e3a8a] leading-none mt-0.5">
              {learningMode === 'case_mix'
                ? `${targetSymbol.upperLabel}${targetSymbol.lowerLabel}`
                : targetSymbol.upperLabel}
            </div>
            <div className="text-[11px] font-extrabold text-[#475569] leading-tight mt-0.5 whitespace-nowrap">
              {targetSymbol.word}
            </div>
          </button>
        </div>
      )}

      {/* Floating Match / Phonics / Coin / Shop Feedback Toast */}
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
                  : 'bg-[#e0f2fe] border-[#0284c7] text-[#0c4a6e]'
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

      {/* Bottom Thumb-Zone Action Bar */}
      {!drawerOpen && (
        <footer className="flex items-center justify-between gap-2 px-3 pb-3 pt-1">
          <button
            type="button"
            onClick={onOpenLearn}
            className="pointer-events-auto min-h-[48px] px-3 rounded-2xl bg-[#f5f3ff] border-2 border-[#a78bfa] border-b-4 text-[#5b21b6] font-display font-bold text-sm flex items-center justify-center gap-1.5 active:border-b-2 active:translate-y-0.5 transition-all whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>
              {modeShort} · {setLabel}
            </span>
          </button>

          <button
            type="button"
            onClick={onHint}
            aria-label="Show hint"
            className="pointer-events-auto min-w-[48px] min-h-[48px] px-3 rounded-2xl bg-[#fff8eb] border-2 border-[#fbbf24] border-b-4 text-[#92400e] font-display font-bold text-sm flex items-center justify-center gap-1 active:border-b-2 active:translate-y-0.5 transition-all whitespace-nowrap shrink-0"
          >
            <Lightbulb className="w-4 h-4 shrink-0" />
            <span className="hidden min-[370px]:inline">Hint</span>
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            className="pointer-events-auto flex-1 min-h-[48px] px-3.5 rounded-2xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-display font-bold text-sm sm:text-base border-2 border-[#60a5fa] border-b-4 border-b-[#1e40af] flex items-center justify-center gap-1.5 active:border-b-2 active:translate-y-0.5 transition-all whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              {affordableNewCount > 0
                ? `Dress Up (${affordableNewCount})`
                : 'Dress Up'}
            </span>
          </button>
        </footer>
      )}
    </div>
  );
};
