/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { GameHUD } from './components/GameHUD';
import { WardrobeDrawer } from './components/WardrobeDrawer';
import {
  DEFAULT_EQUIPPED,
  STARTER_OWNED_IDS,
  WARDROBE_ITEMS,
} from './data/wardrobe';
import {
  GameSceneManager,
  MatchEventPayload,
} from './three/GameSceneManager';
import {
  PlayerProgress,
  SkinToneId,
  ToastBanner,
  WardrobeItem,
} from './types/game';

const STORAGE_KEY = 'jewel_pop_boutique_progress_v1';

function loadInitialProgress(): PlayerProgress {
  const defaults: PlayerProgress = {
    coins: 40,
    score: 0,
    bestScore: 0,
    movesCount: 0,
    ownedIds: [...STARTER_OWNED_IDS],
    equipped: { ...DEFAULT_EQUIPPED },
    skinTone: 'peach',
    soundEnabled: true,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const ownedSet = new Set([
      ...STARTER_OWNED_IDS,
      ...(Array.isArray(parsed.ownedIds) ? parsed.ownedIds : []),
    ]);
    return {
      coins: typeof parsed.coins === 'number' ? Math.max(0, parsed.coins) : defaults.coins,
      score: typeof parsed.score === 'number' ? Math.max(0, parsed.score) : 0,
      bestScore:
        typeof parsed.bestScore === 'number'
          ? Math.max(0, parsed.bestScore)
          : 0,
      movesCount:
        typeof parsed.movesCount === 'number'
          ? Math.max(0, parsed.movesCount)
          : 0,
      ownedIds: Array.from(ownedSet),
      equipped: {
        ...DEFAULT_EQUIPPED,
        ...(parsed.equipped ?? {}),
      },
      skinTone: parsed.skinTone ?? defaults.skinTone,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return defaults;
  }
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(loadInitialProgress);
  const [shopOpen, setShopOpen] = useState(false);
  const [coinBumpKey, setCoinBumpKey] = useState(0);
  const [toast, setToast] = useState<ToastBanner | null>(null);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<GameSceneManager | null>(null);
  const toastCounterRef = useRef(1);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (text: string, subtext?: string, tone: ToastBanner['tone'] = 'gold') => {
      const id = toastCounterRef.current++;
      setToast({ id, text, subtext, tone });
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? null : prev));
      }, 1200);
    },
    []
  );

  // Sync sound engine enabled state & persist progress in localStorage
  useEffect(() => {
    soundEngine.setEnabled(progress.soundEnabled);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [progress]);

  // Keep callbacks fresh in ref so WebGL canvas mounts once and never tears down
  const handleMatchStepRef = useRef<(payload: MatchEventPayload) => void>(
    () => {}
  );
  const handleMoveCompletedRef = useRef<(shuffled: boolean) => void>(() => {});

  handleMatchStepRef.current = (payload: MatchEventPayload) => {
    setProgress((prev) => {
      const nextScore = prev.score + payload.scoreEarned;
      return {
        ...prev,
        coins: prev.coins + payload.coinsEarned,
        score: nextScore,
        bestScore: Math.max(prev.bestScore, nextScore),
      };
    });
    setCoinBumpKey((k) => k + 1);

    const praise =
      payload.comboLevel >= 3
        ? `Super x${payload.comboLevel}!`
        : payload.comboLevel === 2
          ? 'Combo x2!'
          : payload.matchCount >= 4
            ? 'Awesome!'
            : 'Nice Match!';
    showToast(`+${payload.coinsEarned} Coins`, praise, 'gold');
  };

  handleMoveCompletedRef.current = (shuffled: boolean) => {
    setProgress((prev) => ({
      ...prev,
      movesCount: prev.movesCount + 1,
    }));
    if (shuffled) {
      showToast('Fresh Gems!', 'New matches ready', 'mint');
    }
  };

  // Mount unified 3D WebGL scene once
  const initialProgressRef = useRef(progress);
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const manager = new GameSceneManager(
      mountEl,
      initialProgressRef.current.equipped,
      initialProgressRef.current.skinTone,
      {
        onMatchStep: (payload) => handleMatchStepRef.current(payload),
        onMoveCompleted: (shuffled) => handleMoveCompletedRef.current(shuffled),
      }
    );
    sceneRef.current = manager;

    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      manager.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Update 3D camera framing when Dress-Up Shop opens/closes
  useEffect(() => {
    sceneRef.current?.setShopOpen(shopOpen);
  }, [shopOpen]);

  const handleToggleSound = useCallback(() => {
    setProgress((prev) => {
      const next = !prev.soundEnabled;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playSelect();
      return { ...prev, soundEnabled: next };
    });
  }, []);

  const handleToggleShop = useCallback(() => {
    soundEngine.playSelect();
    setShopOpen((open) => !open);
  }, []);

  const handleHint = useCallback(() => {
    sceneRef.current?.showHint();
  }, []);

  const handleBuyOrEquip = useCallback(
    (item: WardrobeItem) => {
      const alreadyOwned = progress.ownedIds.includes(item.id);
      if (alreadyOwned) {
        if (progress.equipped[item.category] === item.id) return;
        const nextEquipped = {
          ...progress.equipped,
          [item.category]: item.id,
        };
        setProgress((prev) => ({ ...prev, equipped: nextEquipped }));
        sceneRef.current?.updateOutfit(nextEquipped, true);
        soundEngine.playEquip();
        showToast(item.name, 'Looking fabulous!', 'pink');
        return;
      }

      if (progress.coins < item.price) {
        soundEngine.playInvalid();
        const needed = item.price - progress.coins;
        showToast(`Need ${needed} more coins`, 'Match gems to earn!', 'pink');
        return;
      }

      const nextEquipped = {
        ...progress.equipped,
        [item.category]: item.id,
      };
      setProgress((prev) => ({
        ...prev,
        coins: prev.coins - item.price,
        ownedIds: [...prev.ownedIds, item.id],
        equipped: nextEquipped,
      }));
      sceneRef.current?.updateOutfit(nextEquipped, true);
      soundEngine.playBuy();
      showToast(`Unlocked ${item.name}!`, 'New outfit equipped', 'mint');
    },
    [progress.coins, progress.equipped, progress.ownedIds, showToast]
  );

  const handleSelectSkinTone = useCallback((tone: SkinToneId) => {
    setProgress((prev) => ({ ...prev, skinTone: tone }));
    sceneRef.current?.updateSkinTone(tone);
    soundEngine.playSelect();
  }, []);

  const affordableNewCount = useMemo(() => {
    return WARDROBE_ITEMS.filter(
      (item) =>
        !progress.ownedIds.includes(item.id) &&
        item.price > 0 &&
        progress.coins >= item.price
    ).length;
  }, [progress.coins, progress.ownedIds]);

  return (
    <main className="w-full h-[100dvh] bg-gradient-to-b from-[#bae6fd] via-[#fbcfe8] to-[#e9d5ff] flex items-center justify-center overflow-hidden">
      {/* Android Portrait Frame: fills 100% edge-to-edge on phones, centered crisp portrait frame on wide screens */}
      <div className="relative w-full h-full sm:max-w-[450px] sm:max-h-[920px] sm:rounded-[32px] sm:border-4 sm:border-white/80 sm:shadow-[0_24px_64px_rgba(112,26,87,0.25)] overflow-hidden bg-[#fbcfe8]">
        {/* Isolated WebGL Canvas Container */}
        <div
          ref={canvasMountRef}
          className="absolute inset-0 w-full h-full"
          aria-label="3D Gem Matching and Doll Dress-Up Stage"
        />

        {/* Semantic Portrait Game HUD */}
        <GameHUD
          coins={progress.coins}
          coinBumpKey={coinBumpKey}
          score={progress.score}
          bestScore={progress.bestScore}
          movesCount={progress.movesCount}
          soundEnabled={progress.soundEnabled}
          shopOpen={shopOpen}
          affordableNewCount={affordableNewCount}
          toast={toast}
          onToggleSound={handleToggleSound}
          onToggleShop={handleToggleShop}
          onHint={handleHint}
        />

        {/* Slide-up Dress-Up Shop Drawer */}
        <WardrobeDrawer
          open={shopOpen}
          coins={progress.coins}
          ownedIds={progress.ownedIds}
          equipped={progress.equipped}
          skinTone={progress.skinTone}
          onClose={() => {
            soundEngine.playSelect();
            setShopOpen(false);
          }}
          onBuyOrEquip={handleBuyOrEquip}
          onSelectSkinTone={handleSelectSkinTone}
        />
      </div>
    </main>
  );
}
