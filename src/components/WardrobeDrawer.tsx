import React, { useState } from 'react';
import { Check, Coins, Lock, X } from 'lucide-react';
import {
  SKIN_TONES,
  WARDROBE_CATEGORIES,
  WARDROBE_ITEMS,
} from '../data/wardrobe';
import {
  EquippedOutfit,
  SkinToneId,
  WardrobeCategory,
  WardrobeItem,
} from '../types/game';

interface WardrobeDrawerProps {
  open: boolean;
  coins: number;
  ownedIds: string[];
  equipped: EquippedOutfit;
  skinTone: SkinToneId;
  onClose: () => void;
  onBuyOrEquip: (item: WardrobeItem) => void;
  onSelectSkinTone: (tone: SkinToneId) => void;
}

function ItemThumbnail({ item }: { item: WardrobeItem }) {
  const { category, styleVariant, primaryColor, secondaryColor, accentColor } =
    item;

  if (styleVariant === 'none') {
    return (
      <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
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
    return (
      <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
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
    if (styleVariant === 'tiara') {
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <path
            d="M10 44 L16 24 L25 34 L32 16 L39 34 L48 24 L54 44 Z"
            fill={primaryColor}
            stroke="#b45309"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon points="32,27 36,34 32,40 28,34" fill={secondaryColor} />
        </svg>
      );
    }
    if (styleVariant === 'bunny') {
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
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
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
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
    if (styleVariant === 'flower') {
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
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
          <circle cx="32" cy="46" r="5.5" fill="#38bdf8" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
        <ellipse cx="32" cy="37" rx="22" ry="13" fill={primaryColor} />
        <rect x="30" y="18" width="4" height="9" rx="2" fill={secondaryColor} />
        <ellipse cx="26" cy="25" rx="6" ry="3" fill={secondaryColor} />
        <ellipse cx="38" cy="25" rx="6" ry="3" fill={secondaryColor} />
      </svg>
    );
  }

  if (category === 'hair') {
    return (
      <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
        {styleVariant === 'buns' && (
          <>
            <circle cx="16" cy="18" r="9" fill={primaryColor} />
            <circle cx="48" cy="18" r="9" fill={primaryColor} />
          </>
        )}
        {styleVariant === 'pigtails' && (
          <>
            <ellipse cx="13" cy="36" rx="7" ry="15" fill={primaryColor} />
            <ellipse cx="51" cy="36" rx="7" ry="15" fill={primaryColor} />
            <circle cx="16" cy="24" r="4" fill={secondaryColor} />
            <circle cx="48" cy="24" r="4" fill={secondaryColor} />
          </>
        )}
        <path
          d="M16 32 C16 14 48 14 48 32 L48 48 Q32 42 16 48 Z"
          fill={primaryColor}
        />
        <circle cx="32" cy="36" r="12" fill="#ffe4cc" />
        <path d="M20 31 Q32 22 44 31" fill={primaryColor} />
      </svg>
    );
  }

  if (category === 'glasses') {
    return (
      <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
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
    if (styleVariant === 'cape') {
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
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
      <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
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
        <circle cx="19" cy="27" r="3.5" fill={accentColor} />
        <circle cx="45" cy="27" r="3.5" fill={accentColor} />
      </svg>
    );
  }

  // Props
  if (styleVariant === 'wand') {
    return (
      <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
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
      <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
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
        <circle cx="32" cy="26" r="3.5" fill={secondaryColor} />
      </svg>
    );
  }
  if (styleVariant === 'teddy') {
    return (
      <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
        <circle cx="21" cy="18" r="6" fill={primaryColor} />
        <circle cx="43" cy="18" r="6" fill={primaryColor} />
        <circle cx="32" cy="26" r="12" fill={primaryColor} />
        <ellipse cx="32" cy="45" rx="13" ry="12" fill={primaryColor} />
        <circle cx="32" cy="29" r="5" fill={secondaryColor} />
        <circle cx="28" cy="24" r="1.8" fill="#1e1b4b" />
        <circle cx="36" cy="24" r="1.8" fill="#1e1b4b" />
        <rect x="27" y="36" width="10" height="4" rx="2" fill={accentColor} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
      <path
        d="M22 26 Q32 10 42 26"
        fill="none"
        stroke={secondaryColor}
        strokeWidth="4"
      />
      <rect
        x="14"
        y="26"
        width="36"
        height="24"
        rx="6"
        fill={primaryColor}
        stroke="#ffffff"
        strokeWidth="2"
      />
      <polygon points="32,33 36,38 32,43 28,38" fill={accentColor} />
    </svg>
  );
}

export const WardrobeDrawer: React.FC<WardrobeDrawerProps> = ({
  open,
  coins,
  ownedIds,
  equipped,
  skinTone,
  onClose,
  onBuyOrEquip,
  onSelectSkinTone,
}) => {
  const [activeCategory, setActiveCategory] =
    useState<WardrobeCategory>('dress');

  const categoryItems = WARDROBE_ITEMS.filter(
    (item) => item.category === activeCategory
  );

  return (
    <div
      className={`absolute inset-x-0 bottom-0 z-30 transition-transform duration-300 ease-out ${
        open ? 'translate-y-0 pointer-events-auto' : 'translate-y-full pointer-events-none'
      }`}
      aria-hidden={!open}
    >
      {/* Subtle swipe-to-spin helper directly above drawer */}
      {open && (
        <div className="flex justify-center pb-2 pointer-events-none">
          <span className="text-xs font-bold text-[#6b2152] bg-[#fff7fb]/90 px-3 py-1 rounded-full shadow-sm">
            Drag doll left or right to spin
          </span>
        </div>
      )}

      <div className="bg-[#fff9fc] border-t-4 border-[#f9a8d4] rounded-t-3xl shadow-[0_-12px_32px_rgba(91,33,108,0.18)] flex flex-col h-[50dvh] max-h-[430px] min-h-[310px]">
        {/* Header Row: Title + Skin Tone Swatches + Close Button */}
        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2 border-b border-[#fce7f3]">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="font-display text-lg font-bold text-[#6b1d4f] whitespace-nowrap shrink-0">
              Dress-Up Shop
            </h2>
            <div
              className="flex items-center gap-1.5"
              role="group"
              aria-label="Doll skin tone"
            >
              {SKIN_TONES.map((tone) => {
                const active = tone.id === skinTone;
                return (
                  <button
                    key={tone.id}
                    type="button"
                    onClick={() => onSelectSkinTone(tone.id)}
                    title={tone.name}
                    aria-label={`Skin tone ${tone.name}`}
                    className={`w-7 h-7 rounded-full transition-transform active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#db2777] ${
                      active
                        ? 'ring-2 ring-[#db2777] ring-offset-2 scale-105'
                        : 'border border-black/15'
                    }`}
                    style={{ backgroundColor: tone.hex }}
                  />
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Back to Gem Game"
            className="min-w-[44px] min-h-[44px] px-3 rounded-2xl bg-[#ff4d8d] hover:bg-[#ec3b7c] text-white font-display font-semibold text-sm flex items-center justify-center gap-1.5 border-b-4 border-[#be185d] active:border-b-0 active:translate-y-0.5 transition-all whitespace-nowrap shrink-0"
          >
            <span>Play</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 px-3 py-2 overflow-x-auto no-scrollbar border-b border-[#fce7f3]">
          {WARDROBE_CATEGORIES.map((cat) => {
            const isActive = cat.id === activeCategory;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`min-h-[40px] px-3.5 rounded-xl font-display font-semibold text-sm whitespace-nowrap shrink-0 transition-all active:scale-95 ${
                  isActive
                    ? 'bg-[#8b5cf6] text-white border-b-3 border-[#6d28d9]'
                    : 'bg-[#f5ecff] text-[#5b21b6] hover:bg-[#ede0ff]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Items Grid */}
        <div className="flex-1 overflow-y-auto px-3 py-3">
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
                  className={`flex flex-col items-center justify-between p-2.5 rounded-2xl border-2 text-center transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-[#db2777] ${
                    isEquipped
                      ? 'bg-[#fdf2f8] border-[#ec4899] shadow-sm'
                      : isOwned
                        ? 'bg-white border-[#e9d5ff] hover:border-[#c084fc]'
                        : canAfford
                          ? 'bg-[#fffbeb] border-[#fcd34d] hover:border-[#f59e0b]'
                          : 'bg-[#f8fafc] border-[#e2e8f0] opacity-85'
                  }`}
                >
                  <div className="h-12 flex items-center justify-center">
                    <ItemThumbnail item={item} />
                  </div>

                  <span className="mt-1 text-xs font-extrabold text-[#3b1548] leading-tight line-clamp-1 w-full">
                    {item.name}
                  </span>

                  <div className="mt-1.5 w-full">
                    {isEquipped ? (
                      <div className="w-full py-1 px-1.5 rounded-lg bg-[#ec4899] text-white text-[11px] font-bold flex items-center justify-center gap-1 whitespace-nowrap">
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>Wearing</span>
                      </div>
                    ) : isOwned ? (
                      <div className="w-full py-1 px-1.5 rounded-lg bg-[#ede9fe] text-[#6d28d9] text-[11px] font-bold whitespace-nowrap">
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
        </div>
      </div>
    </div>
  );
};
