import type { PortraitKey } from '../assets/portraits';

export type Rarity = 'common' | 'spirit' | 'xuan' | 'earth';
export type Slot = 'weapon' | 'armor' | 'relic';
export type Equipment = Record<Slot, string | null>;
export type Counts = Record<string, number>;
export type Flags = Record<string, boolean>;

interface BaseItem { id: string; name: string; rarity: Rarity; desc: string }
export interface ConsumableEffect {
  exp?: number;
  healHp?: number;
  restoreMp?: number;
  atkBuff?: number;
  breakthroughBonus?: number;
  giftAffinity?: number;
}
export type Item = BaseItem & (
  | { type: 'consumable'; effect: ConsumableEffect; battleUsable?: boolean; isGift?: boolean }
  | { type: Slot; power: number; hpBonus?: number; mpBonus?: number; atkBonus?: number; defBonus?: number; critBonus?: number }
);
export interface Skill { id: string; name: string; maxLevel: number; upgradeBaseCost: number; desc: string }
export interface Silhouette { id: string; name: string; role: string; silhouetteKey: string; unlockClue: string; teaserQuote: string }
export interface Character extends Omit<Silhouette, 'silhouetteKey' | 'unlockClue' | 'teaserQuote'> {
  title: string; sealChar: string; quote: string; bio: string; isHeroine: boolean;
  portraitKeys: readonly PortraitKey[];
  affinityKey: string | null; affinityLabel?: string; silhouetteKey?: string; unlockClue?: string; teaserQuote?: string;
}
export interface Achievement { id: string; title: string; count: number; rewardText: string; bonus: { atk?: number; crit?: number; allPct?: number } }
export type Paragraph = string | { type: 'climax' | 'system'; text: string };
export interface StoryContext { fromEndingId?: string }
// Resolve these beats once on entry, before applying the page reward.
export type StoryParagraph = Paragraph | ((state: SaveV3, context: StoryContext) => Paragraph | null);
export interface Effects {
  exp?: number; spiritStones?: number; reputation?: number; rage?: number; qingmei?: number; truth?: number;
  addItem?: { id: string; qty?: number }[]; unlockSkill?: string[]; affinity?: Counts; flags?: Flags;
  materials?: Counts; unlockFlame?: string[];
}
export interface PageDef {
  pageType?: 'text' | 'splash'; characterId?: string; unlockCharacter?: string;
  portraitKey?: PortraitKey; inlinePortrait?: PortraitKey;
  portraitCaption?: string; location?: string; paragraphs: StoryParagraph[]; danmaku?: string[]; entryEffects?: Effects;
}
export const requirementTypes = ['realmOrSword', 'qingmeiRoute', 'truthRoute', 'cloudStep', 'valleyGuard', 'valleyEdge', 'zhujiReady'] as const;
export interface ReqCheck { type: typeof requirementTypes[number]; metText: string; unmetText: string }
export type Option = {
  label: string; nextSection: string; tag?: string; sub?: string; effects?: Effects; reqCheck?: ReqCheck;
} & ({ danger: true; percent?: number } | { danger?: false; percent: number });
export type PageEnd =
  | { type: 'goto'; target: string }
  | { type: 'choice'; choiceId: string; prompt: string; options: Option[] }
  | { type: 'battle'; battleId: string; nextSection: string; buttonLabel?: string }
  | { type: 'badEnd'; title: string; desc: string }
  | { type: 'chapterEnd'; cliffhanger?: string; isLatestPublished?: boolean; endingId?: string; endingTitle?: string };
export interface Section { pages: PageDef[]; end: PageEnd }
export interface Chapter { id: string; number: number; title: string; shortTitle: string; subtitle: string; defaultLocation: string; startSection: string; sections: Record<string, Section> }
export interface SavedPage {
  sectionId: string; pageIdx: number; isChapterOpener: boolean; pageType: 'text' | 'splash'; characterId: string | null;
  unlockCharacter: string | null; portraitKey?: PortraitKey; inlinePortrait: PortraitKey | null; portraitCaption: string | null;
  location: string; paragraphs: Paragraph[]; danmaku: string[] | null; entryEffects: Effects | null;
  effectsApplied: boolean; annotation: string | null; end: PageEnd | null; choiceResolvedIndex: number | null;
}
export interface RewindSnapshot {
  currentChapterIndex: number; bookPages: SavedPage[]; currentPageIndex: number; exp: number; spiritStones: number;
  reputation: number; rage: number; qingmeiScore: number; truthScore: number; inventory: Counts; skills: Counts;
  affinity: Counts; flags: Flags; choiceLog: Counts;
  // Optional only on legacy v3 snapshots.
  realmIndex?: number; equipped?: Equipment; rewardClaims?: Flags;
}
export interface SaveV3 extends Omit<RewindSnapshot, 'realmIndex' | 'equipped'> {
  version: 3; started: boolean; completedChapters: string[]; urgeCount: number; hasUrged: boolean;
  realmIndex: number; unlockedEndings: string[]; equipped: Equipment; unlockedCharacters: string[];
  rewardClaims: Flags;
  hasNewGalleryAlert: boolean; rewindSnapshot: RewindSnapshot | null;
  // Cultivation, Collection, Harem & Hardcore Combat progression (defaulted on legacy v3 loads).
  enhancements: Counts;
  materials: Counts;
  unlockedFlames: string[];
  equippedFlame: string | null;
  flameLevels: Counts;
  assistTeam: string[];
  clearedTrials: string[];
  dualCultivateCount: Counts;
  unlockedBondEvents: string[];
  defeatedBosses: string[];
}
export type Direction = 'next' | 'prev' | 'none';
