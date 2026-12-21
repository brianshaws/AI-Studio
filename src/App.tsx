/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { GameHUD } from './components/GameHUD';
import { LearningDrawer } from './components/LearningDrawer';
import { ShopTabId, WardrobeDrawer } from './components/WardrobeDrawer';
import {
  ALL_LETTER_SYMBOLS,
  ALL_NUMBER_SYMBOLS,
  getKindForSymbolKey,
  LEARNING_SYMBOLS_BY_KEY,
  pickNextTargetKey,
  resolveLearningSet,
} from './data/learning';
import {
  DEFAULT_APPEARANCE_BY_GENDER,
  DEFAULT_EQUIPPED_BY_GENDER,
  STARTER_OWNED_IDS,
  WARDROBE_ITEMS,
} from './data/wardrobe';
import {
  GameSceneManager,
  MatchEventPayload,
} from './three/GameSceneManager';
import {
  DollGender,
  DollPreset,
  EyeColorId,
  HairColorId,
  LearningMode,
  PlayerProgress,
  SkinToneId,
  ToastBanner,
  WardrobeItem,
} from './types/game';

const STORAGE_KEY = 'jewel_pop_boutique_progress_v2';
const LEGACY_STORAGE_KEY = 'jewel_pop_boutique_progress_v1';
const TARGET_BONUS_COINS = 15;
const TOTAL_SYMBOLS_COUNT =
  ALL_LETTER_SYMBOLS.length + ALL_NUMBER_SYMBOLS.length;

function loadInitialProgress(): PlayerProgress {
  const defaults: PlayerProgress = {
    coins: 40,
    score: 0,
    bestScore: 0,
    movesCount: 0,
    ownedIds: [...STARTER_OWNED_IDS],
    activeGender: 'girl',
    equippedByGender: {
      girl: { ...DEFAULT_EQUIPPED_BY_GENDER.girl },
      boy: { ...DEFAULT_EQUIPPED_BY_GENDER.boy },
    },
    appearanceByGender: {
      girl: { ...DEFAULT_APPEARANCE_BY_GENDER.girl },
      boy: { ...DEFAULT_APPEARANCE_BY_GENDER.boy },
    },
    soundEnabled: true,
    learningMode: 'abc',
    learningSetId: 'letters_af',
    masteredKeys: [],
  };

  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ??
      localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress> & {
      equipped?: Partial<PlayerProgress['equippedByGender']['girl']>;
      skinTone?: SkinToneId;
    };
    const ownedSet = new Set([
      ...STARTER_OWNED_IDS,
      ...(Array.isArray(parsed.ownedIds) ? parsed.ownedIds : []),
    ]);
    const mode: LearningMode =
      parsed.learningMode === 'abc' ||
      parsed.learningMode === 'case_mix' ||
      parsed.learningMode === 'numbers'
        ? parsed.learningMode
        : 'abc';
    const resolvedSet = resolveLearningSet(
      mode,
      typeof parsed.learningSetId === 'string'
        ? parsed.learningSetId
        : defaults.learningSetId
    );
    const activeGender: DollGender =
      parsed.activeGender === 'boy' ? 'boy' : 'girl';

    return {
      coins:
        typeof parsed.coins === 'number'
          ? Math.max(0, parsed.coins)
          : defaults.coins,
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
      activeGender,
      equippedByGender: {
        girl: {
          ...DEFAULT_EQUIPPED_BY_GENDER.girl,
          ...(parsed.equipped ?? {}),
          ...(parsed.equippedByGender?.girl ?? {}),
        },
        boy: {
          ...DEFAULT_EQUIPPED_BY_GENDER.boy,
          ...(parsed.equippedByGender?.boy ?? {}),
        },
      },
      appearanceByGender: {
        girl: {
          ...DEFAULT_APPEARANCE_BY_GENDER.girl,
          ...(parsed.skinTone ? { skinTone: parsed.skinTone } : {}),
          ...(parsed.appearanceByGender?.girl ?? {}),
        },
        boy: {
          ...DEFAULT_APPEARANCE_BY_GENDER.boy,
          ...(parsed.appearanceByGender?.boy ?? {}),
        },
      },
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      learningMode: mode,
      learningSetId: resolvedSet.id,
      masteredKeys: Array.isArray(parsed.masteredKeys)
        ? parsed.masteredKeys.filter((k) => typeof k === 'string')
        : [],
    };
  } catch {
    return defaults;
  }
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(loadInitialProgress);
  const [activeDrawer, setActiveDrawer] = useState<'none' | 'shop' | 'learn'>(
    'none'
  );
  const [shopInitialTab, setShopInitialTab] = useState<ShopTabId>('dress');
  const [coinBumpKey, setCoinBumpKey] = useState(0);
  const [toast, setToast] = useState<ToastBanner | null>(null);

  const activeGender = progress.activeGender;
  const activeOutfit = progress.equippedByGender[activeGender];
  const activeAppearance = progress.appearanceByGender[activeGender];

  const activeSet = useMemo(
    () => resolveLearningSet(progress.learningMode, progress.learningSetId),
    [progress.learningMode, progress.learningSetId]
  );

  const [targetKey, setTargetKey] = useState<string>(() =>
    pickNextTargetKey(activeSet, progress.masteredKeys)
  );

  const targetSymbol =
    LEARNING_SYMBOLS_BY_KEY[targetKey] ??
    LEARNING_SYMBOLS_BY_KEY[activeSet.symbolKeys[0]];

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
      }, 1450);
    },
    []
  );

  useEffect(() => {
    soundEngine.setEnabled(progress.soundEnabled);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    if (!activeSet.symbolKeys.includes(targetKey)) {
      setTargetKey(pickNextTargetKey(activeSet, progress.masteredKeys));
    }
  }, [activeSet, progress.masteredKeys, targetKey]);

  useEffect(() => {
    sceneRef.current?.setLearningConfig(
      progress.learningMode,
      progress.learningSetId
    );
  }, [progress.learningMode, progress.learningSetId]);

  useEffect(() => {
    const preferredKind = getKindForSymbolKey(activeSet, targetKey);
    sceneRef.current?.setPreferredHintKind(preferredKind);
  }, [activeSet, targetKey]);

  const handleMatchStepRef = useRef<(payload: MatchEventPayload) => void>(
    () => {}
  );
  const handleMoveCompletedRef = useRef<(shuffled: boolean) => void>(() => {});
  const handleDollTappedRef = useRef<() => void>(() => {});

  handleDollTappedRef.current = () => {
    soundEngine.speak(
      `Find ${targetSymbol.spokenShort}! ${targetSymbol.spokenPhrase}`,
      'high'
    );
  };

  handleMatchStepRef.current = (payload: MatchEventPayload) => {
    const matchedTarget = payload.matchedSymbols.find(
      (s) => s.key === targetKey
    );
    const primarySym = matchedTarget ?? payload.matchedSymbols[0];
    const bonusCoins = matchedTarget ? TARGET_BONUS_COINS : 0;
    const totalCoinsGained = payload.coinsEarned + bonusCoins;
    const newlyMatchedKeys = payload.matchedSymbols.map((s) => s.key);

    setProgress((prev) => {
      const nextScore =
        prev.score + payload.scoreEarned + (matchedTarget ? 100 : 0);
      const nextMastered = new Set([...prev.masteredKeys, ...newlyMatchedKeys]);
      return {
        ...prev,
        coins: prev.coins + totalCoinsGained,
        score: nextScore,
        bestScore: Math.max(prev.bestScore, nextScore),
        masteredKeys: Array.from(nextMastered),
      };
    });
    setCoinBumpKey((k) => k + 1);

    if (matchedTarget) {
      soundEngine.playTargetBonus();
      soundEngine.speak(`Awesome! ${matchedTarget.spokenPhrase}`, 'high');
      sceneRef.current?.celebrateTargetMatch();
      showToast(
        `${matchedTarget.upperLabel} · ${matchedTarget.word}!`,
        `Star Earned! +${totalCoinsGained} Coins`,
        'mint'
      );
      const updatedMastered = Array.from(
        new Set([...progress.masteredKeys, ...newlyMatchedKeys])
      );
      setTargetKey(
        pickNextTargetKey(activeSet, updatedMastered, matchedTarget.key)
      );
    } else if (primarySym) {
      if (payload.comboLevel === 1) {
        soundEngine.speak(primarySym.spokenPhrase, 'normal');
      }
      const comboText =
        payload.comboLevel >= 2
          ? `Combo x${payload.comboLevel} · +${totalCoinsGained} Coins`
          : `+${totalCoinsGained} Coins`;
      showToast(
        `${primarySym.upperLabel} · ${primarySym.word}`,
        comboText,
        'gold'
      );
    }
  };

  handleMoveCompletedRef.current = (shuffled: boolean) => {
    setProgress((prev) => ({
      ...prev,
      movesCount: prev.movesCount + 1,
    }));
    if (shuffled) {
      showToast('Fresh Tiles!', 'New matches ready', 'mint');
    }
  };

  // Mount unified 3D WebGL scene once
  const initialProgressRef = useRef(progress);
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const init = initialProgressRef.current;
    const manager = new GameSceneManager(
      mountEl,
      init.activeGender,
      init.equippedByGender[init.activeGender],
      init.appearanceByGender[init.activeGender],
      init.learningMode,
      init.learningSetId,
      {
        onMatchStep: (payload) => handleMatchStepRef.current(payload),
        onMoveCompleted: (shuffled) => handleMoveCompletedRef.current(shuffled),
        onDollTapped: () => handleDollTappedRef.current(),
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

  useEffect(() => {
    sceneRef.current?.setDrawerState(
      activeDrawer !== 'none',
      activeDrawer === 'shop'
    );
  }, [activeDrawer]);

  const handleToggleSound = useCallback(() => {
    setProgress((prev) => {
      const next = !prev.soundEnabled;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playSelect();
      return { ...prev, soundEnabled: next };
    });
  }, []);

  const handleHint = useCallback(() => {
    const preferredKind = getKindForSymbolKey(activeSet, targetKey);
    sceneRef.current?.showHint(preferredKind);
  }, [activeSet, targetKey]);

  const handleSpeakTarget = useCallback(() => {
    soundEngine.playSelect();
    soundEngine.speak(
      `Match ${targetSymbol.spokenShort}! ${targetSymbol.spokenPhrase}`,
      'high'
    );
    sceneRef.current?.celebrateTargetMatch();
  }, [targetSymbol]);

  const handleSelectGender = useCallback(
    (gender: DollGender) => {
      if (gender === progress.activeGender) return;
      soundEngine.playEquip();
      const nextOutfit = progress.equippedByGender[gender];
      const nextAppearance = progress.appearanceByGender[gender];
      setProgress((prev) => ({
        ...prev,
        activeGender: gender,
      }));
      sceneRef.current?.updateDollCharacter(
        gender,
        nextOutfit,
        nextAppearance,
        true
      );
    },
    [progress.activeGender, progress.appearanceByGender, progress.equippedByGender]
  );

  const handleSelectSkinTone = useCallback(
    (skinTone: SkinToneId) => {
      soundEngine.playSelect();
      const nextAppearance = { ...activeAppearance, skinTone };
      setProgress((prev) => ({
        ...prev,
        appearanceByGender: {
          ...prev.appearanceByGender,
          [prev.activeGender]: nextAppearance,
        },
      }));
      sceneRef.current?.updateDollCharacter(
        activeGender,
        activeOutfit,
        nextAppearance,
        false
      );
    },
    [activeAppearance, activeGender, activeOutfit]
  );

  const handleSelectEyeColor = useCallback(
    (eyeColor: EyeColorId) => {
      soundEngine.playSelect();
      const nextAppearance = { ...activeAppearance, eyeColor };
      setProgress((prev) => ({
        ...prev,
        appearanceByGender: {
          ...prev.appearanceByGender,
          [prev.activeGender]: nextAppearance,
        },
      }));
      sceneRef.current?.updateDollCharacter(
        activeGender,
        activeOutfit,
        nextAppearance,
        false
      );
    },
    [activeAppearance, activeGender, activeOutfit]
  );

  const handleSelectHairColor = useCallback(
    (hairColor: HairColorId) => {
      soundEngine.playSelect();
      const nextAppearance = { ...activeAppearance, hairColor };
      setProgress((prev) => ({
        ...prev,
        appearanceByGender: {
          ...prev.appearanceByGender,
          [prev.activeGender]: nextAppearance,
        },
      }));
      sceneRef.current?.updateDollCharacter(
        activeGender,
        activeOutfit,
        nextAppearance,
        false
      );
    },
    [activeAppearance, activeGender, activeOutfit]
  );

  const handleApplyPreset = useCallback(
    (preset: DollPreset) => {
      soundEngine.playEquip();
      const nextOutfit = {
        ...progress.equippedByGender[preset.gender],
        hair: preset.hairId,
        dress: preset.outfitId,
      };
      const nextAppearance = { ...preset.appearance };
      setProgress((prev) => ({
        ...prev,
        activeGender: preset.gender,
        equippedByGender: {
          ...prev.equippedByGender,
          [preset.gender]: nextOutfit,
        },
        appearanceByGender: {
          ...prev.appearanceByGender,
          [preset.gender]: nextAppearance,
        },
      }));
      sceneRef.current?.updateDollCharacter(
        preset.gender,
        nextOutfit,
        nextAppearance,
        true
      );
      showToast(`Hi, ${preset.name}!`, 'Ready to play!', 'pink');
    },
    [progress.equippedByGender, showToast]
  );

  const handleSelectLearningMode = useCallback((mode: LearningMode) => {
    soundEngine.playSelect();
    setProgress((prev) => {
      const nextSet = resolveLearningSet(mode, prev.learningSetId);
      return {
        ...prev,
        learningMode: mode,
        learningSetId: nextSet.id,
      };
    });
    const modeSpeech =
      mode === 'abc'
        ? 'Alphabet mode!'
        : mode === 'case_mix'
          ? 'Big and small letters!'
          : 'Numbers mode!';
    soundEngine.speak(modeSpeech, 'high');
  }, []);

  const handleSelectLearningSet = useCallback((setId: string) => {
    soundEngine.playSelect();
    setProgress((prev) => ({
      ...prev,
      learningSetId: setId,
    }));
  }, []);

  const handleBuyOrEquip = useCallback(
    (item: WardrobeItem) => {
      const alreadyOwned = progress.ownedIds.includes(item.id);
      if (alreadyOwned) {
        if (activeOutfit[item.category] === item.id) return;
        const nextOutfit = {
          ...activeOutfit,
          [item.category]: item.id,
        };
        setProgress((prev) => ({
          ...prev,
          equippedByGender: {
            ...prev.equippedByGender,
            [prev.activeGender]: nextOutfit,
          },
        }));
        sceneRef.current?.updateDollCharacter(
          activeGender,
          nextOutfit,
          activeAppearance,
          true
        );
        soundEngine.playEquip();
        showToast(item.name, 'Awesome look!', 'pink');
        return;
      }

      if (progress.coins < item.price) {
        soundEngine.playInvalid();
        const needed = item.price - progress.coins;
        showToast(
          `Need ${needed} more coins`,
          'Match letters or numbers!',
          'pink'
        );
        return;
      }

      const nextOutfit = {
        ...activeOutfit,
        [item.category]: item.id,
      };
      setProgress((prev) => ({
        ...prev,
        coins: prev.coins - item.price,
        ownedIds: [...prev.ownedIds, item.id],
        equippedByGender: {
          ...prev.equippedByGender,
          [prev.activeGender]: nextOutfit,
        },
      }));
      sceneRef.current?.updateDollCharacter(
        activeGender,
        nextOutfit,
        activeAppearance,
        true
      );
      soundEngine.playBuy();
      showToast(`Unlocked ${item.name}!`, 'New item equipped', 'mint');
    },
    [
      activeAppearance,
      activeGender,
      activeOutfit,
      progress.coins,
      progress.ownedIds,
      showToast,
    ]
  );

  const affordableNewCount = useMemo(() => {
    return WARDROBE_ITEMS.filter(
      (item) =>
        !progress.ownedIds.includes(item.id) &&
        item.price > 0 &&
        progress.coins >= item.price
    ).length;
  }, [progress.coins, progress.ownedIds]);

  return (
    <main className="w-full h-[100dvh] bg-gradient-to-b from-[#7dd3fc] via-[#e0f2fe] to-[#ddd6fe] flex items-center justify-center overflow-hidden">
      {/* Android Portrait Frame */}
      <div className="relative w-full h-full sm:max-w-[450px] sm:max-h-[920px] sm:rounded-[32px] sm:border-4 sm:border-white/85 sm:shadow-[0_24px_64px_rgba(30,58,138,0.24)] overflow-hidden bg-[#bae6fd]">
        {/* Isolated WebGL Canvas Container */}
        <div
          ref={canvasMountRef}
          className="absolute inset-0 w-full h-full"
          aria-label="3D Alphabet and Number Matching and Boy or Girl Doll Dress-Up Stage"
        />

        {/* Semantic Portrait Game HUD */}
        <GameHUD
          coins={progress.coins}
          coinBumpKey={coinBumpKey}
          score={progress.score}
          masteredCount={progress.masteredKeys.length}
          totalSymbols={TOTAL_SYMBOLS_COUNT}
          movesCount={progress.movesCount}
          soundEnabled={progress.soundEnabled}
          drawerOpen={activeDrawer !== 'none'}
          affordableNewCount={affordableNewCount}
          activeGender={activeGender}
          learningMode={progress.learningMode}
          setLabel={activeSet.label}
          targetSymbol={targetSymbol}
          toast={toast}
          onToggleSound={handleToggleSound}
          onSelectGender={handleSelectGender}
          onOpenDollStyle={() => {
            soundEngine.playSelect();
            setShopInitialTab('doll');
            setActiveDrawer('shop');
          }}
          onOpenShop={() => {
            soundEngine.playSelect();
            setShopInitialTab('dress');
            setActiveDrawer('shop');
          }}
          onOpenLearn={() => {
            soundEngine.playSelect();
            setActiveDrawer('learn');
          }}
          onHint={handleHint}
          onSpeakTarget={handleSpeakTarget}
        />

        {/* Slide-up Dress-Up & Doll Customizer Drawer */}
        <WardrobeDrawer
          open={activeDrawer === 'shop'}
          initialTab={shopInitialTab}
          coins={progress.coins}
          ownedIds={progress.ownedIds}
          activeGender={activeGender}
          equipped={activeOutfit}
          appearance={activeAppearance}
          onClose={() => {
            soundEngine.playSelect();
            setActiveDrawer('none');
          }}
          onSelectGender={handleSelectGender}
          onBuyOrEquip={handleBuyOrEquip}
          onSelectSkinTone={handleSelectSkinTone}
          onSelectEyeColor={handleSelectEyeColor}
          onSelectHairColor={handleSelectHairColor}
          onApplyPreset={handleApplyPreset}
        />

        {/* Slide-up Learning Mode & Star Chart Drawer */}
        <LearningDrawer
          open={activeDrawer === 'learn'}
          learningMode={progress.learningMode}
          learningSetId={progress.learningSetId}
          masteredKeys={progress.masteredKeys}
          onClose={() => {
            soundEngine.playSelect();
            setActiveDrawer('none');
          }}
          onSelectMode={handleSelectLearningMode}
          onSelectSet={handleSelectLearningSet}
        />
      </div>
    </main>
  );
}
