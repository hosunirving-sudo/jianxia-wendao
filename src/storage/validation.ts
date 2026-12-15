import { isPortraitKey, portraitFlag } from '../assets/portraits';
import { CHARACTERS, ITEMS, REALMS, SKILLS } from '../content/catalog';
import { ENEMIES, MATERIALS, SWORD_FLAMES } from '../content/cultivation';
import { chapters, pageFromDef, resolveParagraphs, sectionAt } from '../engine/reading';
import { choiceClaim, pageClaim } from '../engine/rewards';
import { MAX_ENHANCE_LEVEL, MAX_FLAME_LEVEL, slots } from '../engine/rpg';
import { requirementTypes } from '../engine/types';
import type { Chapter, Counts, Equipment, RewindSnapshot, SavedPage, SaveV3 } from '../engine/types';

const record = (value: unknown): value is Record<string, unknown> => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const text = (value: unknown): value is string => typeof value === 'string';
const flag = (value: unknown): value is boolean => typeof value === 'boolean';
const number = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const integer = (value: unknown): value is number => number(value) && Number.isSafeInteger(value) && value >= 0;
const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every(text);
const nullableText = (value: unknown) => value === null || text(value);
const optional = (value: unknown, guard: (value: unknown) => boolean) => value === undefined || guard(value);
const known = (value: unknown, source: object): value is string => text(value) && Object.hasOwn(source, value);
const safeKey = (key: string) => !Object.hasOwn(Object.prototype, key) && key !== 'prototype';
const dictionary = (value: unknown, guard: (value: unknown, key: string) => boolean) =>
  record(value) && Object.entries(value).every(([key, entry]) => safeKey(key) && guard(entry, key));
const positive = (value: unknown): value is number => integer(value) && value > 0;
const realm = (value: unknown): value is number => integer(value) && value < REALMS.length;
const character = (value: unknown) => known(value, CHARACTERS);
const effects = (value: unknown) => record(value)
  && ['exp', 'spiritStones', 'reputation', 'rage', 'qingmei', 'truth'].every((key) => optional(value[key], number))
  && optional(value.addItem, (items) => Array.isArray(items) && items.every((item) => record(item) && known(item.id, ITEMS) && optional(item.qty, positive)))
  && optional(value.unlockSkill, (skills) => strings(skills) && skills.every((id) => known(id, SKILLS)))
  && optional(value.affinity, (affinity) => dictionary(affinity, number))
  && optional(value.flags, (flags) => dictionary(flags, flag))
  && optional(value.materials, (mats) => dictionary(mats, (qty, id) => known(id, MATERIALS) && positive(qty)))
  && optional(value.unlockFlame, (flames) => strings(flames) && flames.every((id) => known(id, SWORD_FLAMES)));

const endingIds = new Set(chapters.flatMap((chapter) => Object.values(chapter.sections)
  .flatMap(({ end }) => end.type === 'chapterEnd' && end.endingId ? [end.endingId] : [])));
const choices = new Map(chapters.flatMap((chapter) => Object.values(chapter.sections)
  .flatMap(({ end }) => end.type === 'choice' ? [[end.choiceId, end.options] as const] : [])));
const priorPageRewards: Record<string, [string, number][]> = {
  ch1: [['s3_cliff', 0]], ch2: [['c2_s1', 1], ['c2_s1', 3]], ch3: [['c3_s1', 1]], ch4: [['c4_s2_pavilion', 0]],
};
const priorChoiceRewards: Record<string, string> = {
  ch1: 'ch1_divorce', ch2: 'ch2_bond', ch3: 'ch3_wanghu', ch4: 'ch4_ambush', ch5: 'ch5_duel',
};

function equipment(value: unknown, inventory: unknown): value is Equipment {
  return record(value) && record(inventory) && slots.every((slot) => {
    const id = value[slot];
    return id === null || (known(id, ITEMS) && ITEMS[id].type === slot && positive(inventory[id]));
  });
}

function pageEnd(value: unknown, chapter: Chapter, expected: string | null) {
  if (expected === null) return value === null;
  if (!record(value) || value.type !== expected) return false;
  const target = (id: unknown) => text(id) && Boolean(sectionAt(chapter, id));
  switch (value.type) {
    case 'goto': return target(value.target);
    case 'battle': return known(value.battleId, ENEMIES) && target(value.nextSection) && optional(value.buttonLabel, text);
    case 'badEnd': return text(value.title) && text(value.desc);
    case 'chapterEnd': return optional(value.cliffhanger, text) && optional(value.isLatestPublished, flag)
      && optional(value.endingId, (id) => text(id) && endingIds.has(id)) && optional(value.endingTitle, text);
    case 'choice': {
      const count = text(value.choiceId) ? choices.get(value.choiceId)?.length : undefined;
      return count !== undefined && text(value.prompt) && Array.isArray(value.options) && value.options.length === count
        && value.options.every((opt) => record(opt) && text(opt.label)
          && (opt.danger === true && opt.percent === undefined || integer(opt.percent) && opt.percent <= 100) && target(opt.nextSection)
          && optional(opt.tag, text) && optional(opt.sub, text) && optional(opt.danger, flag) && optional(opt.effects, effects)
          && optional(opt.reqCheck, (check) => record(check) && requirementTypes.some((type) => type === check.type)
            && text(check.metText) && text(check.unmetText)));
    }
  }
  return false;
}

function page(value: unknown, chapter: Chapter): value is SavedPage {
  if (!record(value) || !text(value.sectionId) || !integer(value.pageIdx)) return false;
  const section = sectionAt(chapter, value.sectionId);
  if (!section || value.pageIdx >= section.pages.length) return false;
  return flag(value.isChapterOpener) && (value.pageType === 'text' || value.pageType === 'splash')
    && (value.pageType !== 'splash' || character(value.characterId))
    && [value.characterId, value.unlockCharacter].every((id) => id === null || character(id))
    && optional(value.portraitKey, isPortraitKey) && (value.inlinePortrait === null || isPortraitKey(value.inlinePortrait))
    && nullableText(value.portraitCaption) && text(value.location) && Array.isArray(value.paragraphs)
    && value.paragraphs.every((p) => text(p) || (record(p) && (p.type === 'system' || p.type === 'climax') && text(p.text)))
    && (value.danmaku === null || strings(value.danmaku)) && (value.entryEffects === null || effects(value.entryEffects))
    && flag(value.effectsApplied) && nullableText(value.annotation)
    && pageEnd(value.end, chapter, value.pageIdx === section.pages.length - 1 ? section.end.type : null)
    && (value.choiceResolvedIndex === null || (integer(value.choiceResolvedIndex) && record(value.end)
      && value.end.type === 'choice' && Array.isArray(value.end.options) && value.choiceResolvedIndex < value.end.options.length));
}

function progress(value: unknown): value is RewindSnapshot {
  if (!record(value) || !integer(value.currentChapterIndex) || value.currentChapterIndex >= chapters.length
    || !Array.isArray(value.bookPages) || !integer(value.currentPageIndex)) return false;
  const chapter = chapters[value.currentChapterIndex];
  if (value.bookPages.length ? value.currentPageIndex >= value.bookPages.length : value.currentPageIndex !== 0) return false;
  if (!value.bookPages.every((entry) => page(entry, chapter))) return false;
  const pages: SavedPage[] = value.bookPages;
  const seen = new Set<string>();
  for (const [i, entry] of pages.entries()) {
    const key = `${entry.sectionId}/${entry.pageIdx}`;
    if (seen.has(key) || entry.isChapterOpener !== (i === 0)) return false;
    seen.add(key);
    const next = pages[i + 1];
    if (i === 0 && (entry.sectionId !== chapter.startSection || entry.pageIdx !== 0)) return false;
    if (!next) continue;
    if (!entry.end) {
      if (next.sectionId !== entry.sectionId || next.pageIdx !== entry.pageIdx + 1) return false;
    } else {
      const target = entry.end.type === 'goto' ? entry.end.target
        : entry.end.type === 'battle' ? entry.end.nextSection
          : entry.end.type === 'choice' && entry.choiceResolvedIndex !== null
            ? entry.end.options[entry.choiceResolvedIndex]?.nextSection : null;
      if (next.pageIdx !== 0 || next.sectionId !== target) return false;
    }
  }
  return ['exp', 'spiritStones', 'reputation', 'rage', 'qingmeiScore', 'truthScore'].every((key) => number(value[key]))
    && dictionary(value.inventory, (qty, key) => known(key, ITEMS) && positive(qty))
    && dictionary(value.skills, (level, key) => known(key, SKILLS) && positive(level) && level <= SKILLS[key].maxLevel)
    && dictionary(value.affinity, number) && dictionary(value.flags, flag)
    && dictionary(value.choiceLog, (index, key) => integer(index) && index < (choices.get(key)?.length ?? 0))
    && optional(value.rewardClaims, (claims) => dictionary(claims, flag));
}

function migrateLegacy(state: SaveV3, progress: RewindSnapshot): RewindSnapshot {
  const chapter = chapters[progress.currentChapterIndex];
  const flags = { ...progress.flags };
  if (progress.choiceLog.ch1_divorce === 1) flags.hasJadeClue = true;
  if (progress.choiceLog.ch3_wanghu === 1) flags.hasWangHuTestimony = true;
  const rewardClaims = { ...progress.rewardClaims };
  for (const [id, index] of Object.entries(progress.choiceLog)) {
    if (choices.get(id)?.[index]?.effects) rewardClaims[choiceClaim(id)] = true;
  }
  for (const id of state.completedChapters) {
    for (const [section, index] of priorPageRewards[id] ?? []) rewardClaims[pageClaim(section, index)] = true;
    if (priorChoiceRewards[id]) rewardClaims[choiceClaim(priorChoiceRewards[id])] = true;
  }
  if (progress.inventory.sword_box_jade) rewardClaims[pageClaim('s3_cliff', 0)] = true;
  if (progress.inventory.spirit_iron_sword) rewardClaims[pageClaim('c3_s1', 1)] = true;
  if (state.unlockedCharacters.includes('suqingxue')) flags[portraitFlag('suqingxue_sword')] = true;
  const visitedPages = progress.bookPages.slice(0, progress.currentPageIndex + 1);
  if (state.completedChapters.includes('ch2') || Object.hasOwn(progress.choiceLog, 'ch2_bond')
      || visitedPages.some((page) => page.sectionId === 'c2_s1' && page.pageIdx >= 2
        || page.sectionId === 'c4_s1')) {
    flags[portraitFlag('suqingxue_lantern')] = true;
  }
  if (state.completedChapters.includes('ch4')) {
    flags.hasEvidenceLetter = true;
    flags[portraitFlag('suqingxue_lantern')] = true;
  }
  const context = { ...state, ...progress, flags, rewardClaims } as SaveV3;
  const lastVisited = progress.bookPages.reduce((latest, page, index) => page.effectsApplied ? Math.max(latest, index) : latest, progress.currentPageIndex);
  const bookPages = progress.bookPages.map((old, index) => {
    const page = pageFromDef(chapter, old.sectionId, old.pageIdx);
    const visited = index <= lastVisited;
    if (old.effectsApplied && old.entryEffects) rewardClaims[pageClaim(old.sectionId, old.pageIdx)] = true;
    return { ...page, paragraphs: visited ? resolveParagraphs(chapter.sections[old.sectionId].pages[old.pageIdx], context) : [],
      effectsApplied: visited, annotation: old.annotation, choiceResolvedIndex: old.choiceResolvedIndex };
  });
  return { ...progress, bookPages, flags, rewardClaims };
}

export function validatedSave(value: unknown): SaveV3 | null {
  if (!record(value) || value.version !== 3 || !progress(value)) return null;
  if (!flag(value.started) || value.started !== Boolean(value.bookPages.length)
    || !strings(value.completedChapters) || !value.completedChapters.every((id) => chapters.some((chapter) => chapter.id === id))
    || !integer(value.urgeCount) || !flag(value.hasUrged) || !realm(value.realmIndex) || !equipment(value.equipped, value.inventory)
    || !strings(value.unlockedEndings) || !value.unlockedEndings.every((id) => endingIds.has(id))
    || !strings(value.unlockedCharacters) || !value.unlockedCharacters.every(character) || !flag(value.hasNewGalleryAlert)) return null;

  if (!optional(value.enhancements, (v) => dictionary(v, (lvl, id) => known(id, ITEMS) && integer(lvl) && lvl <= MAX_ENHANCE_LEVEL))) return null;
  if (!optional(value.materials, (v) => dictionary(v, (qty, id) => known(id, MATERIALS) && positive(qty)))) return null;
  if (!optional(value.unlockedFlames, (v) => strings(v) && v.every((id) => known(id, SWORD_FLAMES)))) return null;
  if (!optional(value.equippedFlame, (v) => v === null || known(v, SWORD_FLAMES))) return null;
  if (!optional(value.flameLevels, (v) => dictionary(v, (lvl, id) => known(id, SWORD_FLAMES) && positive(lvl) && lvl <= MAX_FLAME_LEVEL))) return null;
  if (!optional(value.assistTeam, (v) => strings(v) && v.length <= 2 && v.every(character))) return null;
  if (!optional(value.clearedTrials, (v) => strings(v) && v.every((id) => known(id, ENEMIES)))) return null;
  if (!optional(value.dualCultivateCount, (v) => dictionary(v, (n, id) => known(id, CHARACTERS) && integer(n)))) return null;
  if (!optional(value.unlockedBondEvents, strings)) return null;
  if (!optional(value.defeatedBosses, (v) => strings(v) && v.every((id) => known(id, ENEMIES)))) return null;

  let rewindSnapshot: RewindSnapshot | null = null;
  if (value.rewindSnapshot !== null) {
    const snapshot = value.rewindSnapshot;
    if (!record(snapshot) || !progress(snapshot) || snapshot.currentChapterIndex !== value.currentChapterIndex
      || snapshot.bookPages[snapshot.currentPageIndex]?.end?.type !== 'choice'
      || snapshot.bookPages[snapshot.currentPageIndex]?.choiceResolvedIndex !== null
      || !optional(snapshot.realmIndex, realm) || !optional(snapshot.equipped, (gear) => equipment(gear, snapshot.inventory))) return null;
    const equipped = snapshot.equipped ?? { ...value.equipped };
    if (!snapshot.equipped) for (const slot of slots) {
      const itemId = equipped[slot];
      if (itemId && !snapshot.inventory[itemId]) equipped[slot] = null;
    }
    rewindSnapshot = { ...snapshot, realmIndex: snapshot.realmIndex ?? value.realmIndex, equipped };
  }
  const { currentChapterIndex, bookPages, currentPageIndex, exp, spiritStones, reputation, rage,
    qingmeiScore, truthScore, inventory, skills, affinity, flags, choiceLog, started, completedChapters,
    urgeCount, hasUrged, realmIndex, unlockedEndings, equipped, unlockedCharacters, hasNewGalleryAlert, rewardClaims } = value;
  const state: SaveV3 = {
    version: 3, currentChapterIndex, bookPages, currentPageIndex, exp, spiritStones, reputation, rage,
    qingmeiScore, truthScore, inventory, skills, affinity, flags, choiceLog, started, completedChapters,
    urgeCount, hasUrged, realmIndex, unlockedEndings, equipped, unlockedCharacters, hasNewGalleryAlert,
    rewardClaims: rewardClaims ?? {}, rewindSnapshot,
    enhancements: (value.enhancements as Counts | undefined) ?? {},
    materials: (value.materials as Counts | undefined) ?? {},
    unlockedFlames: (value.unlockedFlames as string[] | undefined) ?? [],
    equippedFlame: (value.equippedFlame as string | null | undefined) ?? null,
    flameLevels: (value.flameLevels as Counts | undefined) ?? {},
    assistTeam: (value.assistTeam as string[] | undefined) ?? [],
    clearedTrials: (value.clearedTrials as string[] | undefined) ?? [],
    dualCultivateCount: (value.dualCultivateCount as Counts | undefined) ?? {},
    unlockedBondEvents: (value.unlockedBondEvents as string[] | undefined) ?? [],
    defeatedBosses: (value.defeatedBosses as string[] | undefined) ?? [],
  };
  if (!rewardClaims) {
    Object.assign(state, migrateLegacy(state, state));
    if (rewindSnapshot) state.rewindSnapshot = migrateLegacy(state, rewindSnapshot);
    const seenQingxue = state.flags[portraitFlag('suqingxue_lantern')];
    const seenXiyue = state.unlockedEndings.includes('ending_truth');
    const additions = [seenQingxue && 'suqingxue', seenXiyue && 'mystery_xiyue'].filter((id): id is string => typeof id === 'string');
    state.unlockedCharacters = [...new Set([...state.unlockedCharacters, ...additions])];
    if (seenXiyue) state.flags[portraitFlag('mystery_xiyue')] = true;
  }
  if (chapters[state.currentChapterIndex].id === 'ch5') {
    state.bookPages = state.bookPages.map((saved) => {
      if (saved.end?.type !== 'chapterEnd' || !saved.end.endingId) return saved;
      const section = chapters[state.currentChapterIndex].sections[saved.sectionId];
      const system = section.pages[saved.pageIdx].paragraphs.find((p) => typeof p === 'object' && p.type === 'system');
      return { ...saved, end: structuredClone(section.end), paragraphs: saved.paragraphs.map((p) =>
        typeof system === 'object' && typeof p === 'object' && p.type === 'system' ? { ...system } : p) };
    });
  }
  return state;
}
