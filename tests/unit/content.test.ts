import { describe, expect, it } from 'vitest';
import { isPortraitKey, portraits } from '../../src/assets/portraits';
import { resolvePortrait } from '../../src/engine/portraitProgress';
import { BOOK_META, CHARACTERS, HEROINE_ROSTER_ORDER, HEROINE_SILHOUETTES, ITEMS, SKILLS } from '../../src/content/catalog';
import { ENEMIES } from '../../src/content/cultivation';
import { chapters } from '../../src/engine/reading';
import type { Effects } from '../../src/engine/types';

function verifyEffects(effects?: Effects) {
  for (const item of effects?.addItem ?? []) expect(Object.hasOwn(ITEMS, item.id), item.id).toBe(true);
  for (const id of effects?.unlockSkill ?? []) expect(Object.hasOwn(SKILLS, id), id).toBe(true);
}

describe('content integrity', () => {
  it('maps each portrait slot to exactly one character and marks pending heroine debuts', () => {
    const keys = Object.values(CHARACTERS).flatMap(({ portraitKeys }) => [...portraitKeys]);
    expect(keys.sort()).toEqual(Object.keys(portraits).sort());
    for (const key of keys) expect(resolvePortrait(key)?.src).toBeTruthy();
    expect(Object.values(HEROINE_SILHOUETTES).every((entry) => entry.unlockClue.includes('未连载'))).toBe(true);
    expect(CHARACTERS.liuruyan.role).toContain('退婚未婚妻');
    expect(CHARACTERS.mystery_xiyue.affinityKey).toBe('xiyue');
  });

  it.each([
    ['liuruyan', 'liuruyan.jpg'],
    ['suqingxue_sword', 'suqingxue-sword.jpg'],
    ['suqingxue_lantern', 'suqingxue-lantern.jpg'],
    ['mystery_xiyue', 'xiyue.jpg'],
    ['xiaolinger', 'xiaolinger.jpg'],
    ['muronglengyue', 'muronglengyue.jpg'],
    ['yeqingcheng', 'yeqingcheng.jpg'],
  ] as const)('resolves %s to its own JPEG', (key, filename) => {
    expect(resolvePortrait(key)?.src.split('/').at(-1)).toBe(filename);
  });

  it('validates graph reachability, no cycles, references, all nodes and terminal counts', () => {
    let nodes = 0, pages = 0, choices = 0, options = 0, deaths = 0;
    const choiceIds = new Set<string>();
    const endings = new Set<string>();
    const pageCounts: number[] = [];
    for (const [index, chapter] of chapters.entries()) {
      expect(chapter.id).toBe(`ch${index + 1}`);
      expect(chapter.number).toBe(index + 1);
      const reached = new Set<string>();
      let chapterPages = 0;
      function visit(id: string, chain: string[]) {
        expect(chain).not.toContain(id);
        expect(Object.hasOwn(chapter.sections, id)).toBe(true);
        if (reached.has(id)) return;
        reached.add(id);
        const section = chapter.sections[id];
        expect(section.pages.length).toBeGreaterThan(0);
        chapterPages += section.pages.length;
        for (const page of section.pages) {
          for (const id of [page.characterId, page.unlockCharacter]) {
            if (id) expect(Object.hasOwn(CHARACTERS, id), id).toBe(true);
          }
          if (page.pageType === 'splash') expect(resolvePortrait(page.portraitKey!)?.character.id).toBe(page.characterId);
          if (page.inlinePortrait) expect(isPortraitKey(page.inlinePortrait)).toBe(true);
          verifyEffects(page.entryEffects);
        }
        const { end } = section;
        if (end.type === 'goto') visit(end.target, [...chain, id]);
        if (end.type === 'battle') {
          expect(Object.hasOwn(ENEMIES, end.battleId), end.battleId).toBe(true);
          visit(end.nextSection, [...chain, id]);
        }
        if (end.type === 'badEnd') deaths++;
        if (end.type === 'choice') {
          choices++;
          expect(choiceIds.has(end.choiceId)).toBe(false);
          choiceIds.add(end.choiceId);
          for (const option of end.options) {
            options++;
            if (option.danger) {
              expect(option.percent).toBeUndefined();
              expect(chapter.sections[option.nextSection].end.type).toBe('badEnd');
            } else expect(option.percent).toBeGreaterThan(0);
            verifyEffects(option.effects);
            visit(option.nextSection, [...chain, id]);
          }
        }
        if (end.type === 'chapterEnd' && end.endingId) endings.add(end.endingId);
      }
      visit(chapter.startSection, []);
      expect(reached).toEqual(new Set(Object.keys(chapter.sections)));
      nodes += reached.size;
      pages += chapterPages;
      pageCounts.push(chapterPages);
    }
    expect(pageCounts).toEqual([12, 6, 9, 10, 12, 14, 9]);
    expect({ nodes, pages, choices, options, deaths }).toEqual({ nodes: 43, pages: 72, choices: 9, options: 23, deaths: 4 });
    expect(BOOK_META.publishedCount).toBe(chapters.length);
    expect(BOOK_META.nextChapterTeaser.number).toBe(chapters.length + 1);
    expect(endings).toEqual(new Set(['ending_qingmei', 'ending_truth']));
    expect(new Set(HEROINE_ROSTER_ORDER).size).toBe(10);
    expect(HEROINE_ROSTER_ORDER.every((id) => id in CHARACTERS || id in HEROINE_SILHOUETTES)).toBe(true);
  });
});
