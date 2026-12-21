export type GemKind = 'ruby' | 'sapphire' | 'emerald' | 'sunburst' | 'amethyst' | 'tangerine';

export interface GemCell {
  id: number;
  kind: GemKind;
  row: number;
  col: number;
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
    fromRow: number;
    toRow: number;
    col: number;
  }>;
}

export type WardrobeCategory =
  | 'dress'
  | 'hat'
  | 'hair'
  | 'glasses'
  | 'wings'
  | 'prop';

export type SkinToneId = 'peach' | 'honey' | 'caramel' | 'cocoa';

export interface SkinToneOption {
  id: SkinToneId;
  name: string;
  hex: string;
  blushHex: string;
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
  equipped: EquippedOutfit;
  skinTone: SkinToneId;
  soundEnabled: boolean;
}

export interface ToastBanner {
  id: number;
  text: string;
  subtext?: string;
  tone: 'gold' | 'pink' | 'mint';
}
