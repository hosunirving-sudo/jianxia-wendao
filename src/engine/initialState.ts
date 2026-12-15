import { BOOK_META } from '../content/catalog';
import type { SaveV3 } from './types';

export function createInitialState(): SaveV3 {
  return {
    version: 3,
    started: false,
    currentChapterIndex: 0,
    bookPages: [],
    currentPageIndex: 0,
    completedChapters: [],
    urgeCount: BOOK_META.nextChapterTeaser.baseUrgeCount,
    hasUrged: false,

    realmIndex: 0,
    exp: 10,
    spiritStones: 30,
    reputation: 0,
    rage: 0,
    qingmeiScore: 0,
    truthScore: 0,
    unlockedEndings: [],

    equipped: {
      weapon: 'rusty_sword',
      armor: 'linen_robe',
      relic: null,
    },
    inventory: {
      rusty_sword: 1,
      linen_robe: 1,
      heal_pill: 1,
    },
    skills: {
      basic_sword: 1,
    },
    affinity: {
      suqingxue: 30,
      elderlu: 5,
      liuruyan: -20,
      xiyue: 10,
      xiaolinger: 15,
      muronglengyue: 10,
      yeqingcheng: 10,
    },
    flags: {},
    choiceLog: {},
    rewardClaims: {},
    unlockedCharacters: ['linchen'],
    hasNewGalleryAlert: false,
    rewindSnapshot: null,

    enhancements: {},
    materials: {
      xuantie: 2,
      spirit_herb: 2,
    },
    unlockedFlames: [],
    equippedFlame: null,
    flameLevels: {},
    assistTeam: [],
    clearedTrials: [],
    dualCultivateCount: {},
    unlockedBondEvents: [],
    defeatedBosses: [],
  };
}
