import React from 'react';
import { Check, Star, Volume2, X } from 'lucide-react';
import {
  ALL_LETTER_SYMBOLS,
  ALL_NUMBER_SYMBOLS,
  getSetsForMode,
  LEARNING_MODES,
  resolveLearningSet,
} from '../data/learning';
import { soundEngine } from '../audio/soundEngine';
import { LearningMode, LearningSymbol } from '../types/game';

interface LearningDrawerProps {
  open: boolean;
  learningMode: LearningMode;
  learningSetId: string;
  masteredKeys: string[];
  onClose: () => void;
  onSelectMode: (mode: LearningMode) => void;
  onSelectSet: (setId: string) => void;
}

export const LearningDrawer: React.FC<LearningDrawerProps> = ({
  open,
  learningMode,
  learningSetId,
  masteredKeys,
  onClose,
  onSelectMode,
  onSelectSet,
}) => {
  const activeSet = resolveLearningSet(learningMode, learningSetId);
  const availableSets = getSetsForMode(learningMode);
  const stickerList: LearningSymbol[] =
    learningMode === 'numbers' ? ALL_NUMBER_SYMBOLS : ALL_LETTER_SYMBOLS;
  const masteredCountInList = stickerList.filter((s) =>
    masteredKeys.includes(s.key)
  ).length;

  return (
    <div
      className={`absolute inset-x-0 bottom-0 z-30 transition-transform duration-300 ease-out ${
        open
          ? 'translate-y-0 pointer-events-auto'
          : 'translate-y-full pointer-events-none'
      }`}
      aria-hidden={!open}
    >
      <div className="bg-[#fff9fc] border-t-4 border-[#a78bfa] rounded-t-3xl shadow-[0_-12px_32px_rgba(91,33,108,0.18)] flex flex-col h-[62dvh] max-h-[520px] min-h-[340px]">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2 border-b border-[#f3e8ff]">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-[#4c1d95] whitespace-nowrap">
              Learn &amp; Match
            </h2>
            <p className="text-xs font-bold text-[#6d28d9] tabular-nums whitespace-nowrap">
              {masteredCountInList} / {stickerList.length} stars earned · Tap any card to hear it
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to Game"
            className="min-w-[44px] min-h-[44px] px-3.5 rounded-2xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-display font-semibold text-sm flex items-center justify-center gap-1.5 border-b-4 border-[#5b21b6] active:border-b-0 active:translate-y-0.5 transition-all whitespace-nowrap shrink-0"
          >
            <span>Play</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
          {/* Mode Selector (ABC / Aa / 123) */}
          <div>
            <div className="text-xs font-extrabold text-[#6b2152] mb-2">
              Choose Learning Mode
            </div>
            <div className="grid grid-cols-3 gap-2">
              {LEARNING_MODES.map((m) => {
                const active = m.id === learningMode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectMode(m.id)}
                    className={`min-h-[68px] p-2 rounded-2xl border-2 text-center flex flex-col items-center justify-center transition-all active:scale-95 ${
                      active
                        ? 'bg-[#8b5cf6] border-[#6d28d9] border-b-4 text-white shadow-sm'
                        : 'bg-white border-[#e9d5ff] text-[#4c1d95] hover:border-[#c4b5fd]'
                    }`}
                  >
                    <span className="font-display text-lg font-bold leading-tight whitespace-nowrap">
                      {m.shortLabel}
                    </span>
                    <span
                      className={`text-[11px] font-bold leading-tight mt-0.5 ${
                        active ? 'text-[#ede9fe]' : 'text-[#7c3aed]'
                      }`}
                    >
                      {m.id === 'abc'
                        ? 'Letters'
                        : m.id === 'case_mix'
                          ? 'Big & Small'
                          : 'Numbers'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Letter / Number Set Picker */}
          <div>
            <div className="text-xs font-extrabold text-[#6b2152] mb-2">
              {learningMode === 'numbers'
                ? 'Choose Number Set'
                : 'Choose Letter Set'}
            </div>
            <div className="flex flex-wrap gap-2">
              {availableSets.map((set) => {
                const active = set.id === activeSet.id;
                const setCompleted = set.symbolKeys.every((k) =>
                  masteredKeys.includes(k)
                );
                return (
                  <button
                    key={set.id}
                    type="button"
                    onClick={() => onSelectSet(set.id)}
                    className={`min-h-[42px] px-3.5 rounded-xl border-2 font-display font-bold text-sm flex items-center gap-1.5 whitespace-nowrap transition-all active:scale-95 ${
                      active
                        ? 'bg-[#ff4d8d] border-[#be185d] border-b-4 text-white'
                        : 'bg-white border-[#fbcfe8] text-[#831843] hover:border-[#f472b6]'
                    }`}
                  >
                    <span>{set.label}</span>
                    {setCompleted && (
                      <Check className="w-3.5 h-3.5 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Phonics & Counting Sticker Chart */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold text-[#6b2152]">
                {learningMode === 'numbers'
                  ? 'Number Star Chart (1–10)'
                  : 'Alphabet Star Chart (A–Z)'}
              </span>
              <span className="text-[11px] font-bold text-[#7c3aed] flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5" />
                <span>Tap to speak</span>
              </span>
            </div>

            <div
              className={`grid gap-1.5 pb-2 ${
                learningMode === 'numbers' ? 'grid-cols-5' : 'grid-cols-6'
              }`}
            >
              {stickerList.map((sym) => {
                const mastered = masteredKeys.includes(sym.key);
                const inCurrentSet = activeSet.symbolKeys.includes(sym.key);
                return (
                  <button
                    key={sym.key}
                    type="button"
                    onClick={() => {
                      soundEngine.playSelect();
                      soundEngine.speak(sym.spokenPhrase, 'high');
                    }}
                    className={`min-h-[48px] rounded-xl border-2 flex flex-col items-center justify-center p-1 transition-transform active:scale-95 ${
                      mastered
                        ? 'bg-[#fef3c7] border-[#f59e0b] text-[#78350f]'
                        : inCurrentSet
                          ? 'bg-[#fdf2f8] border-[#f472b6] text-[#831843]'
                          : 'bg-white border-[#e2e8f0] text-[#475569]'
                    }`}
                    aria-label={`${sym.upperLabel} ${sym.word}${mastered ? ', mastered' : ''}`}
                  >
                    <span className="font-display text-base font-bold leading-none">
                      {learningMode === 'case_mix'
                        ? `${sym.upperLabel}${sym.lowerLabel}`
                        : sym.upperLabel}
                    </span>
                    <span className="mt-1 flex items-center justify-center">
                      {mastered ? (
                        <Star className="w-3.5 h-3.5 fill-[#f59e0b] text-[#d97706]" />
                      ) : (
                        <span className="text-[9px] font-bold leading-none opacity-80 truncate max-w-[42px]">
                          {sym.word}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
