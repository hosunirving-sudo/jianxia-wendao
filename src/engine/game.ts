import { createInitialState } from './initialState';
import { activatePage, appendSection, branch, chapters, currentPage, restartChapter, revisitEndingFork, rewind } from './reading';
import { applyRpgAction } from './rpg';
import type { RpgAction } from './rpg';
import type { Direction, SaveV3 } from './types';

type SimpleAction = 'next' | 'prev' | 'rewind' | 'continueChapter' | 'revisitEndingFork' | 'urge' | 'clearGalleryAlert' | 'reset';
export type GameAction = RpgAction
  | { type: 'openChapter' | 'restartChapter'; index: number }
  | { type: 'choose'; index: number }
  | { [Type in SimpleAction]: { type: Type } }[SimpleAction];
export interface Transition { state: SaveV3; direction?: Direction; notices: string[] }

export function transition(previous: SaveV3, action: GameAction): Transition {
  const same = (...notices: string[]): Transition => ({ state: previous, notices });
  if (action.type === 'reset') return { state: createInitialState(), notices: ['已重置存档，可重新翻开书卷'] };
  if (action.type === 'openChapter' && previous.started && action.index === previous.currentChapterIndex && currentPage(previous)) {
    return same(); // Shared by catalog and bookshelf; no page activation or replay.
  }
  const state = structuredClone(previous);
  const page = currentPage(state);
  const moved = (direction: Direction, ...notices: string[]): Transition => ({ state, direction, notices });
  const entered = (direction: Direction, ...notices: string[]) => moved(direction, ...activatePage(state), ...notices);
  switch (action.type) {
    case 'openChapter':
    case 'restartChapter':
      if (!chapters[action.index] || !restartChapter(state, action.index)) return same();
      return entered('next');
    case 'continueChapter': {
      // Only advancing from the ending page imports its route, not a catalog jump
      // or a replay (the choice log can remember a stale Chapter 5 choice).
      if (page?.end?.type !== 'chapterEnd' || !restartChapter(state, state.currentChapterIndex + 1)) return same();
      return moved('next', ...activatePage(state, { fromEndingId: page.end.endingId }));
    }
    case 'next':
      if (!page) return same();
      if (state.currentPageIndex + 1 < state.bookPages.length || (page.end?.type === 'goto' && appendSection(state, page.end.target))) {
        state.currentPageIndex++;
        return entered('next');
      }
      if (page.end?.type === 'choice') return same('请先在本页末尾做出抉择');
      if (page.end?.type === 'battle') return same('请先拔剑迎战，击败眼前强敌');
      if (page.end?.type === 'badEnd') return same('请先催动太古剑匣逆转命运');
      return same();
    case 'prev':
      if (state.currentPageIndex === 0) return same('已是本章第一页');
      state.currentPageIndex--;
      return moved('prev');
    case 'choose':
      return branch(state, action.index) ? entered('next') : same();
    case 'rewind':
      return page?.end?.type === 'badEnd' && rewind(state)
        ? moved('prev', '时光倒流，已回到抉择一页') : same();
    case 'revisitEndingFork':
      return revisitEndingFork(state) ? moved('prev') : same();
    case 'urge':
      state.urgeCount++;
      state.hasUrged = true;
      return { state, notices: [`催更成功！当前催更热度：${state.urgeCount}`] };
    case 'clearGalleryAlert':
      if (!state.hasNewGalleryAlert) return same();
      state.hasNewGalleryAlert = false;
      return { state, notices: [] };
    case 'finishBattle': {
      const result = applyRpgAction(state, action);
      const notices = result.notices ?? (result.notice ? [result.notice] : []);
      if (action.victory && page?.end?.type === 'battle' && page.end.battleId === action.enemyId) {
        if (state.currentPageIndex + 1 >= state.bookPages.length && appendSection(state, page.end.nextSection, `⚔️ 硬核破敌 · 斩落强敌`)) {
          state.currentPageIndex++;
          return moved('next', ...notices, ...activatePage(state));
        }
      }
      return { state: result.changed ? state : previous, notices };
    }
    default: {
      const result = applyRpgAction(state, action);
      const notices = result.notices ?? (result.notice ? [result.notice] : []);
      return { state: result.changed ? state : previous, notices };
    }
  }
}
