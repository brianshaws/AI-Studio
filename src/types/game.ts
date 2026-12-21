export type GemKind =
  | 'ruby'
  | 'sapphire'
  | 'emerald'
  | 'sunburst'
  | 'amethyst'
  | 'tangerine';

export type LearningMode = 'abc' | 'case_mix' | 'numbers';

export type LetterCase = 'upper' | 'lower';

export interface LearningSymbol {
  key: string;
  upperLabel: string;
  lowerLabel: string;
  word: string;
  spokenPhrase: string;
  spokenShort: string;
  dotCount?: number;
  kind: 'letter' | 'number';
}

export interface LearningSet {
  id: string;
  label: string;
  modeGroup: 'letters' | 'numbers';
  symbolKeys: [string, string, string, string, string, string];
}

export interface GemCell {
  id: number;
  kind: GemKind;
  row: number;
  col: number;
  letterCase: LetterCase;
}

export interface GridCoord {
  row: number;
  col: number;
}

export interface MatchGroup {
  cells: GridCoord[];
  kind: GemKind;
}

export interface SwapMoveResult {
  valid: boolean;
  from: GridCoord;
  to: GridCoord;
}

export interface CascadeStep {
  matchedCells: GridCoord[];
  matchedKinds: GemKind[];
  coinsEarned: number;
  scoreEarned: number;
  comboLevel: number;
  movedTiles: Array<{
    id: number;
    fromRow: number;
    toRow: number;
    col: number;
  }>;
  spawnedTiles: Array<{
    id: number;
    kind: GemKind;
    letterCase: LetterCase;
    fromRow: number;
    toRow: number;
    col: number;
  }>;
}

export type DollGender = 'girl' | 'boy';

export type WardrobeCategory =
  | 'dress'
  | 'hat'
  | 'hair'
  | 'glasses'
  | 'wings'
  | 'prop';

export type SkinToneId =
  | 'fair'
  | 'peach'
  | 'tan'
  | 'honey'
  | 'caramel'
  | 'cocoa';

export type EyeColorId = 'brown' | 'blue' | 'green' | 'hazel' | 'violet';

export type HairColorId =
  | 'chestnut'
  | 'blonde'
  | 'black'
  | 'copper'
  | 'pink'
  | 'sky';

export interface SkinToneOption {
  id: SkinToneId;
  name: string;
  hex: string;
  blushHex: string;
}

export interface EyeColorOption {
  id: EyeColorId;
  name: string;
  hex: string;
}

export interface HairColorOption {
  id: HairColorId;
  name: string;
  hex: string;
}

export interface DollAppearance {
  skinTone: SkinToneId;
  eyeColor: EyeColorId;
  hairColor: HairColorId;
}

export interface DollPreset {
  id: string;
  name: string;
  gender: DollGender;
  appearance: DollAppearance;
  hairId: string;
  outfitId: string;
}

export interface WardrobeItem {
  id: string;
  name: string;
  category: WardrobeCategory;
  price: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  styleVariant: string;
  starter?: boolean;
}

export type EquippedOutfit = Record<WardrobeCategory, string>;

export interface PlayerProgress {
  coins: number;
  score: number;
  bestScore: number;
  movesCount: number;
  ownedIds: string[];
  activeGender: DollGender;
  equippedByGender: Record<DollGender, EquippedOutfit>;
  appearanceByGender: Record<DollGender, DollAppearance>;
  soundEnabled: boolean;
  learningMode: LearningMode;
  learningSetId: string;
  masteredKeys: string[];
}

export interface ToastBanner {
  id: number;
  text: string;
  subtext?: string;
  tone: 'gold' | 'pink' | 'mint';
}
