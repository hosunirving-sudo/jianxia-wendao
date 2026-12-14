import { chapters as chapterData } from '../content/chapters';
import { portraitFlag } from '../assets/portraits';
import { CHARACTERS, HEROINE_ROSTER_ORDER } from '../content/catalog';
import { resolvePortrait } from './portraitProgress';
import { choiceClaim, claimEffects, pageClaim } from './rewards';
import { heroineProgress, requirementMet } from './rpg';
import type { Chapter, PageDef, RewindSnapshot, SavedPage, SaveV3, StoryContext } from './types';

export const chapters: readonly Chapter[] = chapterData;
export const currentChapter = (state: SaveV3) => chapters[state.currentChapterIndex];
export const currentPage = (state: SaveV3): SavedPage | undefined => state.bookPages[state.currentPageIndex];
export const sectionAt = (chapter: Chapter, id: string) => Object.hasOwn(chapter.sections, id) ? chapter.sections[id] : undefined;

export const resolveParagraphs = (page: PageDef, state: SaveV3, context: StoryContext = {}) => page.paragraphs
  .map((paragraph) => typeof paragraph === 'function' ? paragraph(state, context) : paragraph)
  .filter((paragraph) => paragraph !== null);

export function pageFromDef(chapter: Chapter, sectionId: string, pageIdx: number): SavedPage {
  const section = chapter.sections[sectionId];
  const page = section.pages[pageIdx];
  return {
    sectionId, pageIdx, isChapterOpener: sectionId === chapter.startSection && pageIdx === 0,
    pageType: page.pageType ?? 'text', characterId: page.characterId ?? null,
    unlockCharacter: page.unlockCharacter ?? null, ...(page.portraitKey && { portraitKey: page.portraitKey }),
    inlinePortrait: page.inlinePortrait ?? null, portraitCaption: page.portraitCaption ?? null,
    location: page.location ?? chapter.defaultLocation, paragraphs: [], danmaku: page.danmaku ? [...page.danmaku] : null,
    entryEffects: page.entryEffects ? structuredClone(page.entryEffects) : null, effectsApplied: false, annotation: null,
    end: pageIdx === section.pages.length - 1 ? structuredClone(section.end) : null, choiceResolvedIndex: null,
  };
}

export function appendSection(state: SaveV3, sectionId: string, annotation: string | null = null): boolean {
  const chapter = currentChapter(state);
  const section = sectionAt(chapter, sectionId);
  if (!section?.pages.length) return false;
  section.pages.forEach((_, pageIdx) => {
    const page = pageFromDef(chapter, sectionId, pageIdx);
    if (pageIdx === 0) page.annotation = annotation;
    state.bookPages.push(page);
  });
  return true;
}

export function activatePage(state: SaveV3, context?: StoryContext): string[] {
  const page = currentPage(state);
  if (!page) return [];
  const notices: string[] = [];
  if (!page.effectsApplied) {
    const def = currentChapter(state).sections[page.sectionId].pages[page.pageIdx];
    page.paragraphs = resolveParagraphs(def, state, context);
    notices.push(...claimEffects(state, pageClaim(page.sectionId, page.pageIdx), page.entryEffects));
    page.effectsApplied = true;
  }
  const artKey = page.portraitKey ?? page.inlinePortrait;
  if (artKey && !state.flags[portraitFlag(artKey)]) {
    state.flags[portraitFlag(artKey)] = true;
    const art = resolvePortrait(artKey);
    if (art && art.character.portraitKeys.length > 1 && state.unlockedCharacters.includes(art.character.id)) {
      state.hasNewGalleryAlert = true;
      notices.push(`✦ 红颜录新增【${art.character.name} · ${art.label}】`);
    }
  }
  for (const id of [page.unlockCharacter, page.characterId]) {
    if (!id || !Object.hasOwn(CHARACTERS, id) || state.unlockedCharacters.includes(id)) continue;
    state.unlockedCharacters.push(id);
    state.hasNewGalleryAlert = true;
    if (!HEROINE_ROSTER_ORDER.includes(id)) continue;
    const progress = heroineProgress(state);
    const achievement = progress.achievements.find((entry) => entry.count === progress.count);
    notices.push(achievement
      ? `✦ 结缘【${CHARACTERS[id].name}】！达成红颜成就【${achievement.title}】· ${achievement.rewardText}`
      : `✦ 已收录【${CHARACTERS[id].name}】至红颜录（${progress.count}/${progress.total}）`);
  }
  if (page.end?.type === 'chapterEnd') {
    const chapter = currentChapter(state);
    if (!state.completedChapters.includes(chapter.id)) state.completedChapters.push(chapter.id);
    const { endingId } = page.end;
    if (endingId && !state.unlockedEndings.includes(endingId)) state.unlockedEndings.push(endingId);
  }
  return notices;
}

export function restartChapter(state: SaveV3, index: number) {
  const chapter = chapters[index];
  if (!chapter) return false;
  state.started = true;
  state.currentChapterIndex = index;
  state.bookPages = [];
  state.currentPageIndex = 0;
  state.rewindSnapshot = null;
  return appendSection(state, chapter.startSection);
}

function takeSnapshot(state: SaveV3): RewindSnapshot {
  const { currentChapterIndex, bookPages, currentPageIndex, exp, spiritStones, reputation, rage,
    qingmeiScore, truthScore, inventory, skills, affinity, flags, choiceLog, realmIndex, equipped, rewardClaims } = state;
  return structuredClone({ currentChapterIndex, bookPages, currentPageIndex, exp, spiritStones,
    reputation, rage, qingmeiScore, truthScore, inventory, skills, affinity, flags, choiceLog, realmIndex, equipped, rewardClaims });
}

export function branch(state: SaveV3, index: number) {
  const page = currentPage(state);
  if (page?.end?.type !== 'choice' || page.choiceResolvedIndex !== null) return false;
  const option = page.end.options[index];
  if (!option || !sectionAt(currentChapter(state), option.nextSection)?.pages.length) return false;
  state.rewindSnapshot = takeSnapshot(state);
  const notices = claimEffects(state, choiceClaim(page.end.choiceId), option.effects);
  if (option.reqCheck?.type === 'realmOrSword' && requirementMet(state, option.reqCheck)) notices.unshift('境界/神兵破招达成');
  const tag = option.tag ? `「${option.tag}」` : '';
  const reward = notices.length ? ` · ${notices.join(' · ')}` : '';
  const annotation = option.danger ? null : `✦ ${option.percent}% 道友与你同选${tag}${reward}`;
  page.choiceResolvedIndex = index;
  state.choiceLog[page.end.choiceId] = index;
  state.bookPages.length = state.currentPageIndex + 1;
  appendSection(state, option.nextSection, annotation);
  state.currentPageIndex++;
  return true;
}

export function rewind(state: SaveV3) {
  const snapshot = state.rewindSnapshot;
  if (!snapshot) return restartChapter(state, state.currentChapterIndex);
  // Legacy snapshots cannot reconstruct equipment/realm before the choice. Keep the
  // loaded values (adapter freezes that baseline) instead of fabricating lost history.
  const { realmIndex = state.realmIndex, equipped = state.equipped, rewardClaims = state.rewardClaims, ...rest } = snapshot;
  Object.assign(state, rest, { realmIndex, equipped, rewardClaims, rewindSnapshot: null });
  return true;
}

export function revisitEndingFork(state: SaveV3) {
  const end = currentPage(state)?.end;
  if (end?.type !== 'chapterEnd' || !end.endingId) return false;
  const index = state.bookPages.findIndex(({ end }) => end?.type === 'choice' && end.choiceId === 'ch5_ending_fork');
  if (index < 0) return false;
  state.bookPages.length = index + 1;
  state.currentPageIndex = index;
  state.bookPages[index].choiceResolvedIndex = null;
  state.rewindSnapshot = null;
  return true;
}
