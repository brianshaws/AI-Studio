import {
  GemKind,
  LearningMode,
  LearningSet,
  LearningSymbol,
} from '../types/game';
import { GEM_KINDS } from '../game/match3Engine';

const ALPHABET_RAW: Array<[string, string]> = [
  ['A', 'Apple'],
  ['B', 'Bear'],
  ['C', 'Cat'],
  ['D', 'Duck'],
  ['E', 'Elephant'],
  ['F', 'Frog'],
  ['G', 'Giraffe'],
  ['H', 'Hat'],
  ['I', 'Igloo'],
  ['J', 'Jellyfish'],
  ['K', 'Kite'],
  ['L', 'Lion'],
  ['M', 'Moon'],
  ['N', 'Nest'],
  ['O', 'Octopus'],
  ['P', 'Panda'],
  ['Q', 'Queen'],
  ['R', 'Rainbow'],
  ['S', 'Sun'],
  ['T', 'Tiger'],
  ['U', 'Umbrella'],
  ['V', 'Violin'],
  ['W', 'Whale'],
  ['X', 'Xylophone'],
  ['Y', 'Yo-yo'],
  ['Z', 'Zebra'],
];

const NUMBERS_RAW: Array<[string, string, number]> = [
  ['1', 'One', 1],
  ['2', 'Two', 2],
  ['3', 'Three', 3],
  ['4', 'Four', 4],
  ['5', 'Five', 5],
  ['6', 'Six', 6],
  ['7', 'Seven', 7],
  ['8', 'Eight', 8],
  ['9', 'Nine', 9],
  ['10', 'Ten', 10],
];

export const ALL_LETTER_SYMBOLS: LearningSymbol[] = ALPHABET_RAW.map(
  ([letter, word]) => ({
    key: letter,
    upperLabel: letter,
    lowerLabel: letter.toLowerCase(),
    word,
    spokenPhrase: `${letter}! ${letter} is for ${word}!`,
    spokenShort: letter,
    kind: 'letter',
  })
);

export const ALL_NUMBER_SYMBOLS: LearningSymbol[] = NUMBERS_RAW.map(
  ([num, word, count]) => ({
    key: num,
    upperLabel: num,
    lowerLabel: num,
    word,
    spokenPhrase: `${word}! Number ${word}!`,
    spokenShort: word,
    dotCount: count,
    kind: 'number',
  })
);

export const LEARNING_SYMBOLS_BY_KEY: Record<string, LearningSymbol> = {};
[...ALL_LETTER_SYMBOLS, ...ALL_NUMBER_SYMBOLS].forEach((sym) => {
  LEARNING_SYMBOLS_BY_KEY[sym.key] = sym;
});

export const LEARNING_SETS: LearningSet[] = [
  {
    id: 'letters_af',
    label: 'A – F',
    modeGroup: 'letters',
    symbolKeys: ['A', 'B', 'C', 'D', 'E', 'F'],
  },
  {
    id: 'letters_gl',
    label: 'G – L',
    modeGroup: 'letters',
    symbolKeys: ['G', 'H', 'I', 'J', 'K', 'L'],
  },
  {
    id: 'letters_mr',
    label: 'M – R',
    modeGroup: 'letters',
    symbolKeys: ['M', 'N', 'O', 'P', 'Q', 'R'],
  },
  {
    id: 'letters_sx',
    label: 'S – X',
    modeGroup: 'letters',
    symbolKeys: ['S', 'T', 'U', 'V', 'W', 'X'],
  },
  {
    id: 'letters_uz',
    label: 'U – Z',
    modeGroup: 'letters',
    symbolKeys: ['U', 'V', 'W', 'X', 'Y', 'Z'],
  },
  {
    id: 'numbers_16',
    label: '1 – 6',
    modeGroup: 'numbers',
    symbolKeys: ['1', '2', '3', '4', '5', '6'],
  },
  {
    id: 'numbers_510',
    label: '5 – 10',
    modeGroup: 'numbers',
    symbolKeys: ['5', '6', '7', '8', '9', '10'],
  },
];

export const LEARNING_MODES: Array<{
  id: LearningMode;
  shortLabel: string;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'abc',
    shortLabel: 'ABC',
    title: 'Alphabet A–Z',
    subtitle: 'Match 3 matching letters',
  },
  {
    id: 'case_mix',
    shortLabel: 'Aa',
    title: 'Big & Small',
    subtitle: 'Match A with a together',
  },
  {
    id: 'numbers',
    shortLabel: '123',
    title: 'Numbers 1–10',
    subtitle: 'Count dots & match numbers',
  },
];

export function getSetsForMode(mode: LearningMode): LearningSet[] {
  const group = mode === 'numbers' ? 'numbers' : 'letters';
  return LEARNING_SETS.filter((s) => s.modeGroup === group);
}

export function resolveLearningSet(
  mode: LearningMode,
  setId: string
): LearningSet {
  const validSets = getSetsForMode(mode);
  return validSets.find((s) => s.id === setId) ?? validSets[0];
}

export function getSymbolMapForSet(
  set: LearningSet
): Record<GemKind, LearningSymbol> {
  const map = {} as Record<GemKind, LearningSymbol>;
  GEM_KINDS.forEach((kind, idx) => {
    const key = set.symbolKeys[idx];
    map[kind] = LEARNING_SYMBOLS_BY_KEY[key];
  });
  return map;
}

export function getKindForSymbolKey(
  set: LearningSet,
  symbolKey: string
): GemKind | null {
  const idx = set.symbolKeys.indexOf(symbolKey);
  if (idx < 0) return null;
  return GEM_KINDS[idx];
}

export function pickNextTargetKey(
  set: LearningSet,
  masteredKeys: string[],
  currentKey?: string
): string {
  const unmastered = set.symbolKeys.filter(
    (k) => !masteredKeys.includes(k) && k !== currentKey
  );
  if (unmastered.length > 0) {
    return unmastered[0];
  }
  const candidates = set.symbolKeys.filter((k) => k !== currentKey);
  return candidates[Math.floor(Math.random() * candidates.length)] ?? set.symbolKeys[0];
}
