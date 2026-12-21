import React, { useEffect, useState } from 'react';
import { Check, Coins, Lock, X } from 'lucide-react';
import {
  DOLL_PRESETS,
  EYE_COLORS,
  HAIR_COLORS,
  SKIN_TONES,
  WARDROBE_CATEGORIES,
  WARDROBE_ITEMS,
} from '../data/wardrobe';
import {
  DollAppearance,
  DollGender,
  DollPreset,
  EquippedOutfit,
  EyeColorId,
  HairColorId,
  SkinToneId,
  WardrobeCategory,
  WardrobeItem,
} from '../types/game';

export type ShopTabId = 'doll' | WardrobeCategory;

interface WardrobeDrawerProps {
  open: boolean;
  initialTab: ShopTabId;
  coins: number;
  ownedIds: string[];
  activeGender: DollGender;
  equipped: EquippedOutfit;
  appearance: DollAppearance;
  onClose: () => void;
  onSelectGender: (gender: DollGender) => void;
  onBuyOrEquip: (item: WardrobeItem) => void;
  onSelectSkinTone: (tone: SkinToneId) => void;
  onSelectEyeColor: (eye: EyeColorId) => void;
  onSelectHairColor: (hairColor: HairColorId) => void;
  onApplyPreset: (preset: DollPreset) => void;
}

function PresetFaceIcon({ preset }: { preset: DollPreset }) {
  const skin =
    SKIN_TONES.find((s) => s.id === preset.appearance.skinTone)?.hex ??
    '#ffdfc4';
  const hair =
    HAIR_COLORS.find((h) => h.id === preset.appearance.hairColor)?.hex ??
    '#6d432a';
  const eye =
    EYE_COLORS.find((e) => e.id === preset.appearance.eyeColor)?.hex ??
    '#432818';

  return (
    <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
      {preset.hairId === 'hair_curls' && (
        <>
          <circle cx="18" cy="22" r="10" fill={hair} />
          <circle cx="46" cy="22" r="10" fill={hair} />
          <circle cx="32" cy="14" r="12" fill={hair} />
        </>
      )}
      {preset.hairId === 'hair_spiky' && (
        <path
          d="M16 28 L20 12 L28 20 L34 9 L41 19 L49 14 L48 28 Z"
          fill={hair}
        />
      )}
      {preset.hairId === 'hair_bob' && (
        <path
          d="M15 32 C15 12 49 12 49 32 L49 46 Q32 42 15 46 Z"
          fill={hair}
        />
      )}
      <circle cx="32" cy="34" r="16" fill={skin} />
      {preset.hairId === 'hair_bob' && (
        <path d="M16 30 Q32 19 48 30 Q46 18 32 18 Q18 18 16 30 Z" fill={hair} />
      )}
      <circle cx="26" cy="34" r="2.8" fill={eye} />
      <circle cx="38" cy="34" r="2.8" fill={eye} />
      <circle cx="27" cy="33" r="0.9" fill="#ffffff" />
      <circle cx="39" cy="33" r="0.9" fill="#ffffff" />
      <path
        d="M27 41 Q32 45 37 41"
        fill="none"
        stroke="#c2416b"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ItemThumbnail({
  item,
  hairHex,
}: {
  item: WardrobeItem;
  hairHex: string;
}) {
  const { category, styleVariant, primaryColor, secondaryColor, accentColor } =
    item;

  if (styleVariant === 'none') {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
        <circle
          cx="32"
          cy="32"
          r="20"
          fill="#f1f5f9"
          stroke="#cbd5e1"
          strokeWidth="3"
          strokeDasharray="5 4"
        />
        <path
          d="M23 23 L41 41 M41 23 L23 41"
          stroke="#94a3b8"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (category === 'dress') {
    const isPants =
      styleVariant === 'sporty' ||
      styleVariant === 'hero' ||
      styleVariant === 'explorer' ||
      styleVariant === 'astronaut' ||
      styleVariant === 'knight';
    if (isPants) {
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
          <path
            d="M14 16 L24 12 L40 12 L50 16 L46 28 L42 26 L42 36 L22 36 L22 26 L18 28 Z"
            fill={primaryColor}
            stroke="#cbd5e1"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect x="22" y="36" width="8.5" height="18" rx="3" fill={secondaryColor} />
          <rect x="33.5" y="36" width="8.5" height="18" rx="3" fill={secondaryColor} />
          <polygon
            points="32,18 33.8,22.5 38.5,22.5 34.7,25.3 36.2,29.8 32,27 27.8,29.8 29.3,25.3 25.5,22.5 30.2,22.5"
            fill={accentColor}
          />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
        <circle cx="20" cy="18" r="6" fill={secondaryColor} />
        <circle cx="44" cy="18" r="6" fill={secondaryColor} />
        <path
          d="M23 14 L41 14 L38 28 L52 54 Q32 59 12 54 L26 28 Z"
          fill={primaryColor}
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect
          x="24"
          y="26"
          width="16"
          height="5"
          rx="2.5"
          fill={secondaryColor}
        />
        <circle cx="32" cy="28.5" r="3.5" fill={accentColor} />
      </svg>
    );
  }

  if (category === 'hat') {
    if (styleVariant === 'cap') {
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
          <path d="M12 40 C12 20 50 20 50 40 Z" fill={primaryColor} />
          <path
            d="M10 40 L56 40 Q58 45 48 46 L14 44 Z"
            fill={primaryColor}
          />
          <circle cx="31" cy="30" r="6" fill={secondaryColor} />
          <circle cx="31" cy="19" r="3" fill={accentColor} />
        </svg>
      );
    }
    if (styleVariant === 'crown' || styleVariant === 'tiara') {
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
          <path
            d="M10 46 L14 22 L25 32 L32 16 L39 32 L50 22 L54 46 Z"
            fill={primaryColor}
            stroke="#b45309"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="36" r="4.5" fill={secondaryColor} />
          <circle cx="20" cy="38" r="3" fill={accentColor} />
          <circle cx="44" cy="38" r="3" fill={accentColor} />
        </svg>
      );
    }
    if (styleVariant === 'dino') {
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
          <polygon points="22,22 28,11 33,22" fill={secondaryColor} />
          <polygon points="34,21 41,12 45,24" fill={secondaryColor} />
          <path d="M12 45 C12 21 52 21 52 45 Z" fill={primaryColor} />
        </svg>
      );
    }
    if (styleVariant === 'bunny') {
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
          <ellipse
            cx="22"
            cy="24"
            rx="7"
            ry="18"
            transform="rotate(-12 22 24)"
            fill={primaryColor}
            stroke="#e2e8f0"
            strokeWidth="2"
          />
          <ellipse
            cx="22"
            cy="25"
            rx="3.5"
            ry="11"
            transform="rotate(-12 22 25)"
            fill={secondaryColor}
          />
          <ellipse
            cx="42"
            cy="24"
            rx="7"
            ry="18"
            transform="rotate(12 42 24)"
            fill={primaryColor}
            stroke="#e2e8f0"
            strokeWidth="2"
          />
          <ellipse
            cx="42"
            cy="25"
            rx="3.5"
            ry="11"
            transform="rotate(12 42 25)"
            fill={secondaryColor}
          />
          <path
            d="M14 48 Q32 34 50 48"
            fill="none"
            stroke={accentColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      );
    }
    if (styleVariant === 'wizard') {
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
          <ellipse cx="32" cy="48" rx="24" ry="7" fill={primaryColor} />
          <path d="M18 46 L34 10 L46 46 Z" fill={primaryColor} />
          <path
            d="M20 42 Q32 46 44 42"
            fill="none"
            stroke={secondaryColor}
            strokeWidth="4"
          />
          <circle cx="33" cy="30" r="4" fill={secondaryColor} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
        <ellipse
          cx="32"
          cy="35"
          rx="21"
          ry="13"
          fill="none"
          stroke={primaryColor}
          strokeWidth="6"
        />
        <circle cx="16" cy="32" r="6" fill={secondaryColor} />
        <circle cx="32" cy="23" r="6.5" fill={accentColor} />
        <circle cx="48" cy="32" r="6" fill="#c084fc" />
      </svg>
    );
  }

  if (category === 'hair') {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
        {styleVariant === 'buns' && (
          <>
            <circle cx="16" cy="18" r="9" fill={hairHex} />
            <circle cx="48" cy="18" r="9" fill={hairHex} />
          </>
        )}
        {styleVariant === 'pigtails' && (
          <>
            <ellipse cx="13" cy="36" rx="7" ry="15" fill={hairHex} />
            <ellipse cx="51" cy="36" rx="7" ry="15" fill={hairHex} />
            <circle cx="16" cy="24" r="4" fill={secondaryColor} />
            <circle cx="48" cy="24" r="4" fill={secondaryColor} />
          </>
        )}
        {styleVariant === 'spiky' && (
          <path
            d="M15 30 L18 12 L27 21 L33 9 L41 20 L49 13 L49 30 Z"
            fill={hairHex}
          />
        )}
        {styleVariant === 'curls' && (
          <>
            <circle cx="17" cy="24" r="10" fill={hairHex} />
            <circle cx="47" cy="24" r="10" fill={hairHex} />
            <circle cx="32" cy="16" r="12" fill={hairHex} />
          </>
        )}
        {styleVariant === 'mohawk' && (
          <ellipse cx="32" cy="18" rx="8" ry="12" fill={hairHex} />
        )}
        <path
          d="M16 32 C16 16 48 16 48 32 L48 44 Q32 40 16 44 Z"
          fill={hairHex}
        />
        <circle cx="32" cy="36" r="12" fill="#ffe4cc" />
        <path d="M20 31 Q32 22 44 31" fill={hairHex} />
      </svg>
    );
  }

  if (category === 'glasses') {
    if (styleVariant === 'shades') {
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
          <line
            x1="28"
            y1="30"
            x2="36"
            y2="30"
            stroke={primaryColor}
            strokeWidth="4"
          />
          <rect
            x="9"
            y="24"
            width="20"
            height="15"
            rx="4"
            fill={secondaryColor}
            stroke={primaryColor}
            strokeWidth="4"
          />
          <rect
            x="35"
            y="24"
            width="20"
            height="15"
            rx="4"
            fill={secondaryColor}
            stroke={primaryColor}
            strokeWidth="4"
          />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
        <line
          x1="27"
          y1="32"
          x2="37"
          y2="32"
          stroke={primaryColor}
          strokeWidth="3.5"
        />
        <circle
          cx="19"
          cy="33"
          r="11"
          fill={secondaryColor}
          fillOpacity="0.65"
          stroke={primaryColor}
          strokeWidth="4"
        />
        <circle
          cx="45"
          cy="33"
          r="11"
          fill={secondaryColor}
          fillOpacity="0.65"
          stroke={primaryColor}
          strokeWidth="4"
        />
      </svg>
    );
  }

  if (category === 'wings') {
    if (styleVariant === 'jetpack') {
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
          <rect x="24" y="24" width="16" height="10" fill={secondaryColor} />
          <rect x="14" y="14" width="13" height="28" rx="6" fill={primaryColor} stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="37" y="14" width="13" height="28" rx="6" fill={primaryColor} stroke="#94a3b8" strokeWidth="1.5" />
          <polygon points="16,42 25,42 20.5,55" fill={accentColor} />
          <polygon points="39,42 48,42 43.5,55" fill={accentColor} />
        </svg>
      );
    }
    if (styleVariant === 'cape') {
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
          <path
            d="M22 14 L42 14 L52 52 Q32 58 12 52 Z"
            fill={primaryColor}
            stroke={secondaryColor}
            strokeWidth="2.5"
          />
          <circle cx="32" cy="17" r="4.5" fill={secondaryColor} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
        <path
          d="M32 32 C22 12 6 14 10 30 C12 38 22 36 26 36 C16 42 16 54 26 50 C30 48 31 40 32 34 Z"
          fill={primaryColor}
          stroke={secondaryColor}
          strokeWidth="2"
        />
        <path
          d="M32 32 C42 12 58 14 54 30 C52 38 42 36 38 36 C48 42 48 54 38 50 C34 48 33 40 32 34 Z"
          fill={primaryColor}
          stroke={secondaryColor}
          strokeWidth="2"
        />
      </svg>
    );
  }

  // Props
  if (styleVariant === 'soccer') {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
        <circle
          cx="32"
          cy="32"
          r="20"
          fill="#ffffff"
          stroke="#cbd5e1"
          strokeWidth="2"
        />
        <polygon points="32,23 39,28 36,37 28,37 25,28" fill="#1e293b" />
        <polygon points="32,12 37,16 27,16" fill="#1e293b" />
        <polygon points="14,27 19,29 17,37 12,34" fill="#1e293b" />
        <polygon points="50,27 45,29 47,37 52,34" fill="#1e293b" />
      </svg>
    );
  }
  if (styleVariant === 'rocket') {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
        <path d="M22 44 L14 52 L24 50 Z" fill={primaryColor} />
        <path d="M42 44 L50 52 L40 50 Z" fill={primaryColor} />
        <path
          d="M32 10 C40 18 42 30 40 46 L24 46 C22 30 24 18 32 10 Z"
          fill={secondaryColor}
          stroke="#94a3b8"
          strokeWidth="1.5"
        />
        <path d="M32 10 C36 14 38 19 39 23 L25 23 C26 19 28 14 32 10 Z" fill={primaryColor} />
        <circle cx="32" cy="31" r="5" fill={accentColor} />
      </svg>
    );
  }
  if (styleVariant === 'wand') {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
        <line
          x1="18"
          y1="52"
          x2="38"
          y2="28"
          stroke={primaryColor}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <polygon
          points="41,10 44,19 54,19 46,25 49,34 41,28 33,34 36,25 28,19 38,19"
          fill={primaryColor}
          stroke="#d97706"
          strokeWidth="1.5"
        />
        <circle cx="41" cy="23" r="4" fill={secondaryColor} />
      </svg>
    );
  }
  if (styleVariant === 'lollipop') {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
        <line
          x1="32"
          y1="38"
          x2="32"
          y2="56"
          stroke="#cbd5e1"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="32" cy="26" r="15" fill={primaryColor} />
        <circle
          cx="32"
          cy="26"
          r="9"
          fill="none"
          stroke={secondaryColor}
          strokeWidth="3.5"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
      <circle cx="21" cy="18" r="6" fill={primaryColor} />
      <circle cx="43" cy="18" r="6" fill={primaryColor} />
      <circle cx="32" cy="26" r="12" fill={primaryColor} />
      <ellipse cx="32" cy="45" rx="13" ry="12" fill={primaryColor} />
      <circle cx="32" cy="29" r="5" fill={secondaryColor} />
      <rect x="27" y="36" width="10" height="4" rx="2" fill={accentColor} />
    </svg>
  );
}

export const WardrobeDrawer: React.FC<WardrobeDrawerProps> = ({
  open,
  initialTab,
  coins,
  ownedIds,
  activeGender,
  equipped,
  appearance,
  onClose,
  onSelectGender,
  onBuyOrEquip,
  onSelectSkinTone,
  onSelectEyeColor,
  onSelectHairColor,
  onApplyPreset,
}) => {
  const [activeTab, setActiveTab] = useState<ShopTabId>(initialTab);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  const currentHairHex =
    HAIR_COLORS.find((h) => h.id === appearance.hairColor)?.hex ?? '#6d432a';

  const categoryItems =
    activeTab === 'doll'
      ? []
      : WARDROBE_ITEMS.filter((item) => item.category === activeTab);

  const presetsForGender = DOLL_PRESETS.filter(
    (p) => p.gender === activeGender
  );

  return (
    <div
      className={`absolute inset-x-0 bottom-0 z-30 transition-transform duration-300 ease-out ${
        open
          ? 'translate-y-0 pointer-events-auto'
          : 'translate-y-full pointer-events-none'
      }`}
      aria-hidden={!open}
    >
      {open && (
        <div className="flex justify-center pb-2 pointer-events-none">
          <span className="text-xs font-bold text-[#1e3a8a] bg-white/95 px-3 py-1 rounded-full shadow-sm">
            Drag buddy left or right to spin
          </span>
        </div>
      )}

      <div className="bg-[#f8fbff] border-t-4 border-[#60a5fa] rounded-t-3xl shadow-[0_-12px_32px_rgba(30,58,138,0.18)] flex flex-col h-[52dvh] max-h-[450px] min-h-[325px]">
        {/* Header Row */}
        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2 border-b border-[#e0f2fe]">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="font-display text-lg font-bold text-[#1e3a8a] whitespace-nowrap shrink-0">
              Dress-Up Shop
            </h2>
            {/* Quick Boy / Girl switch right in shop header too */}
            <div className="flex items-center bg-[#e0f2fe] p-0.5 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => onSelectGender('girl')}
                className={`px-2.5 py-1 rounded-lg font-display font-bold text-xs whitespace-nowrap transition-colors ${
                  activeGender === 'girl'
                    ? 'bg-[#ec4899] text-white'
                    : 'text-[#334155]'
                }`}
              >
                Girl
              </button>
              <button
                type="button"
                onClick={() => onSelectGender('boy')}
                className={`px-2.5 py-1 rounded-lg font-display font-bold text-xs whitespace-nowrap transition-colors ${
                  activeGender === 'boy'
                    ? 'bg-[#2563eb] text-white'
                    : 'text-[#334155]'
                }`}
              >
                Boy
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Back to Matching Game"
            className="min-w-[44px] min-h-[44px] px-3 rounded-2xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-display font-semibold text-sm flex items-center justify-center gap-1.5 border-b-4 border-[#1e40af] active:border-b-0 active:translate-y-0.5 transition-all whitespace-nowrap shrink-0"
          >
            <span>Play</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Tabs (Doll first + 6 item categories) */}
        <div className="flex items-center gap-1.5 px-3 py-2 overflow-x-auto no-scrollbar border-b border-[#e0f2fe]">
          <button
            type="button"
            onClick={() => setActiveTab('doll')}
            className={`min-h-[40px] px-3.5 rounded-xl font-display font-semibold text-sm whitespace-nowrap shrink-0 transition-all active:scale-95 ${
              activeTab === 'doll'
                ? 'bg-[#8b5cf6] text-white border-b-3 border-[#6d28d9]'
                : 'bg-[#ede9fe] text-[#5b21b6] hover:bg-[#ddd6fe]'
            }`}
          >
            Doll
          </button>
          {WARDROBE_CATEGORIES.map((cat) => {
            const isActive = cat.id === activeTab;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveTab(cat.id)}
                className={`min-h-[40px] px-3.5 rounded-xl font-display font-semibold text-sm whitespace-nowrap shrink-0 transition-all active:scale-95 ${
                  isActive
                    ? 'bg-[#2563eb] text-white border-b-3 border-[#1e40af]'
                    : 'bg-[#e0f2fe] text-[#0369a1] hover:bg-[#bae6fd]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto px-3.5 py-3">
          {activeTab === 'doll' ? (
            <div className="space-y-3.5 pb-3">
              {/* Quick-Pick Buddy Versions */}
              <div>
                <div className="text-xs font-extrabold text-[#334155] mb-1.5">
                  Choose a {activeGender === 'girl' ? 'Girl' : 'Boy'} Doll
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {presetsForGender.map((preset) => {
                    const isMatch =
                      appearance.skinTone === preset.appearance.skinTone &&
                      appearance.hairColor === preset.appearance.hairColor &&
                      appearance.eyeColor === preset.appearance.eyeColor;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onApplyPreset(preset)}
                        className={`flex flex-col items-center p-1.5 rounded-2xl border-2 transition-all active:scale-95 ${
                          isMatch
                            ? 'bg-[#eff6ff] border-[#2563eb]'
                            : 'bg-white border-[#e2e8f0] hover:border-[#93c5fd]'
                        }`}
                      >
                        <PresetFaceIcon preset={preset} />
                        <span className="text-xs font-extrabold text-[#1e293b] mt-0.5">
                          {preset.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Skin Color Swatches */}
              <div>
                <div className="text-xs font-extrabold text-[#334155] mb-1.5">
                  Skin Color
                </div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {SKIN_TONES.map((tone) => {
                    const active = tone.id === appearance.skinTone;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => onSelectSkinTone(tone.id)}
                        aria-label={`Skin color ${tone.name}`}
                        title={tone.name}
                        className={`w-10 h-10 rounded-full transition-transform active:scale-90 ${
                          active
                            ? 'ring-3 ring-[#2563eb] ring-offset-2 scale-105'
                            : 'border-2 border-black/15'
                        }`}
                        style={{ backgroundColor: tone.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Hair Color Swatches */}
              <div>
                <div className="text-xs font-extrabold text-[#334155] mb-1.5">
                  Hair Color
                </div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {HAIR_COLORS.map((hc) => {
                    const active = hc.id === appearance.hairColor;
                    return (
                      <button
                        key={hc.id}
                        type="button"
                        onClick={() => onSelectHairColor(hc.id)}
                        aria-label={`Hair color ${hc.name}`}
                        title={hc.name}
                        className={`w-10 h-10 rounded-full transition-transform active:scale-90 ${
                          active
                            ? 'ring-3 ring-[#2563eb] ring-offset-2 scale-105'
                            : 'border-2 border-black/15'
                        }`}
                        style={{ backgroundColor: hc.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Eye Color Swatches */}
              <div>
                <div className="text-xs font-extrabold text-[#334155] mb-1.5">
                  Eye Color
                </div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {EYE_COLORS.map((ec) => {
                    const active = ec.id === appearance.eyeColor;
                    return (
                      <button
                        key={ec.id}
                        type="button"
                        onClick={() => onSelectEyeColor(ec.id)}
                        aria-label={`Eye color ${ec.name}`}
                        title={ec.name}
                        className={`w-10 h-10 rounded-full transition-transform active:scale-90 ${
                          active
                            ? 'ring-3 ring-[#2563eb] ring-offset-2 scale-105'
                            : 'border-2 border-black/15'
                        }`}
                        style={{ backgroundColor: ec.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5 pb-3">
              {categoryItems.map((item) => {
                const isOwned = ownedIds.includes(item.id);
                const isEquipped = equipped[item.category] === item.id;
                const canAfford = coins >= item.price;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onBuyOrEquip(item)}
                    className={`flex flex-col items-center justify-between p-2.5 rounded-2xl border-2 text-center transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-[#2563eb] ${
                      isEquipped
                        ? 'bg-[#eff6ff] border-[#2563eb] shadow-sm'
                        : isOwned
                          ? 'bg-white border-[#dbeafe] hover:border-[#93c5fd]'
                          : canAfford
                            ? 'bg-[#fffbeb] border-[#fcd34d] hover:border-[#f59e0b]'
                            : 'bg-[#f8fafc] border-[#e2e8f0] opacity-85'
                    }`}
                  >
                    <div className="h-11 flex items-center justify-center">
                      <ItemThumbnail item={item} hairHex={currentHairHex} />
                    </div>

                    <span className="mt-1 text-xs font-extrabold text-[#1e293b] leading-tight line-clamp-1 w-full">
                      {item.name}
                    </span>

                    <div className="mt-1.5 w-full">
                      {isEquipped ? (
                        <div className="w-full py-1 px-1.5 rounded-lg bg-[#2563eb] text-white text-[11px] font-bold flex items-center justify-center gap-1 whitespace-nowrap">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>Wearing</span>
                        </div>
                      ) : isOwned ? (
                        <div className="w-full py-1 px-1.5 rounded-lg bg-[#e0f2fe] text-[#0369a1] text-[11px] font-bold whitespace-nowrap">
                          Wear
                        </div>
                      ) : (
                        <div
                          className={`w-full py-1 px-1.5 rounded-lg text-[11px] font-extrabold tabular-nums flex items-center justify-center gap-1 whitespace-nowrap ${
                            canAfford
                              ? 'bg-[#fbbf24] text-[#78350f]'
                              : 'bg-[#e2e8f0] text-[#475569]'
                          }`}
                        >
                          {canAfford ? (
                            <Coins className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <Lock className="w-3 h-3 shrink-0" />
                          )}
                          <span>{item.price}</span>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
