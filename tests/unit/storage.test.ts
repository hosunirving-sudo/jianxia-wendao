import { describe, expect, it } from 'vitest';
import fixture from '../fixtures/legacy-save-v3.json';
import { transition } from '../../src/engine/game';
import { createInitialState } from '../../src/engine/initialState';
import { currentPage } from '../../src/engine/reading';
import { unlockedPortraits } from '../../src/engine/portraitProgress';
import { createPersistence, FONTSIZE_KEY, SAVE_KEY, THEME_KEY } from '../../src/storage';

function memory(entries: [string, string][] = []) {
  const map = new Map(entries);
  return { map, persistence: createPersistence({ getItem: (key) => map.get(key) ?? null, setItem: (key, value) => { map.set(key, value); } }) };
}

describe('v3 persistence', () => {
  it('migrates a genuine legacy chapter 3 dead-end save without losing progress or re-charging the sword', () => {
    const { map, persistence } = memory([[SAVE_KEY, JSON.stringify(fixture)]]);
    expect(fixture.rewindSnapshot).not.toHaveProperty('realmIndex');
    const loaded = persistence.load();
    expect(loaded).toMatchObject({ currentChapterIndex: 2, currentPageIndex: 4, exp: 105, spiritStones: 30,
      inventory: fixture.inventory, equipped: fixture.equipped, affinity: fixture.affinity, choiceLog: fixture.choiceLog,
      rewardClaims: { 'page:c3_s1/1': true, 'page:s3_cliff/0': true, 'choice:ch1_divorce': true },
      rewindSnapshot: { realmIndex: 0, equipped: fixture.equipped } });
    expect(loaded.bookPages[0].paragraphs.join('')).toContain('大比前一日清晨');
    expect(currentPage(loaded)?.end?.type).toBe('badEnd');
    expect(persistence.save(loaded)).toBe(true);
    const saved = JSON.parse(map.get(SAVE_KEY)!);
    expect(saved.version).toBe(3);
    const expectedNewKeys = [
      'rewardClaims', 'enhancements', 'materials', 'unlockedFlames', 'equippedFlame',
      'flameLevels', 'assistTeam', 'clearedTrials', 'dualCultivateCount', 'unlockedBondEvents', 'defeatedBosses',
    ];
    expect(Object.keys(saved).sort()).toEqual([...Object.keys(fixture), ...expectedNewKeys].sort());
    expect(persistence.load()).toEqual(loaded);
    const upgraded = transition(loaded, { type: 'breakthrough' }).state;
    const reset = transition(upgraded, { type: 'rewind' }).state;
    expect(reset.realmIndex).toBe(0);
    expect(reset.exp).toBe(105);
    expect(currentPage(reset)?.choiceResolvedIndex).toBeNull();
    const replay = transition(reset, { type: 'restartChapter', index: 2 }).state;
    expect(transition(replay, { type: 'next' }).state).toMatchObject({ spiritStones: 30, exp: 105, inventory: fixture.inventory });
  });

  it('recovers legacy evidence, portrait unlocks and old consumable IDs without altering route or loot', () => {
    const legacy = { ...fixture, completedChapters: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'], unlockedEndings: ['ending_truth'],
      choiceLog: { ...fixture.choiceLog, ch1_divorce: 1, ch3_wanghu: 1 },
      inventory: { ...fixture.inventory, mana_pill: 1 }, flags: { hasEvidenceLetter: true } };
    const { persistence } = memory([[SAVE_KEY, JSON.stringify(legacy)]]);
    const loaded = persistence.load();
    expect(loaded.flags).toMatchObject({ hasJadeClue: true, hasWangHuTestimony: true, hasEvidenceLetter: true });
    expect(loaded).toMatchObject({ qingmeiScore: fixture.qingmeiScore, truthScore: fixture.truthScore, inventory: legacy.inventory });
    expect(unlockedPortraits(loaded, 'suqingxue')).toEqual(['suqingxue_sword', 'suqingxue_lantern']);
    expect(unlockedPortraits(loaded, 'mystery_xiyue')).toEqual(['mystery_xiyue']);
    expect(transition(loaded, { type: 'use', id: 'mana_pill' }).state.exp).toBe(loaded.exp + 35);
  });

  it.each([0, 1])('resumes a legacy five-chapter v3 file from ending %i and saves Chapter 6 unchanged', (route) => {
    const act = (state: ReturnType<typeof createInitialState>, action: Parameters<typeof transition>[1]) => transition(state, action).state;
    const seed = { ...createInitialState(), exp: 510, realmIndex: 4, completedChapters: ['ch1', 'ch2', 'ch3', 'ch4'] };
    seed.inventory.qingshuang_sword = 1;
    seed.equipped.weapon = 'qingshuang_sword';
    let ch5 = act(seed, { type: 'openChapter', index: 4 });
    for (let i = 0; i < 14 && !ch5.completedChapters.includes('ch5'); i++) {
      const end = currentPage(ch5)?.end;
      ch5 = act(ch5, end?.type === 'choice'
        ? { type: 'choose', index: end.choiceId === 'ch5_duel' ? 0 : route }
        : end?.type === 'battle'
          ? { type: 'finishBattle', enemyId: end.battleId, victory: true, consumedItems: {} }
          : { type: 'next' });
    }
    const finalPage = currentPage(ch5)!;
    if (finalPage.end?.type !== 'chapterEnd' || !finalPage.end.endingId || !ch5.rewindSnapshot) throw new Error('Missing old ending');
    const ending = finalPage.end.endingId;
    finalPage.end.isLatestPublished = true;
    finalPage.end.cliffhanger = '第 6 章，敬请期待。';
    finalPage.paragraphs.push({ type: 'system', text: '可在下方催更第 6 章。' });
    const { rewardClaims: _newClaims, ...legacy } = ch5;
    const { realmIndex: _realm, equipped: _gear, rewardClaims: _claims, ...oldSnapshot } = ch5.rewindSnapshot;
    for (const old of [{ ...legacy, rewindSnapshot: oldSnapshot }, ch5]) {
      const { persistence } = memory([[SAVE_KEY, JSON.stringify(old)]]);
      const loaded = persistence.load();
      expect(loaded).toMatchObject({ completedChapters: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'], unlockedEndings: [ending],
        exp: ch5.exp, realmIndex: 4, equipped: seed.equipped, inventory: seed.inventory, rewindSnapshot: { realmIndex: 4, equipped: seed.equipped } });
      expect(JSON.stringify(currentPage(loaded))).not.toContain('催更第 6');
      let next = act(loaded, { type: 'continueChapter' });
      expect(next).toMatchObject({ version: 3, currentChapterIndex: 5, exp: ch5.exp, equipped: seed.equipped, unlockedEndings: [ending] });
      expect(JSON.stringify(currentPage(next))).toContain(route === 0 ? '昨夜你与苏清雪并肩' : '昨夜曦月在外门剑冢');
      next = act(next, { type: 'next' });
      next = act(next, { type: 'choose', index: 1 });
      for (let i = 0; i < 5; i++) next = act(next, { type: 'next' });
      next = act(next, { type: 'breakthrough' });
      expect(next.realmIndex).toBe(5);
      expect(currentPage(next)?.end).toMatchObject({ choiceId: 'ch6_tide' });
      expect(persistence.save(next)).toBe(true);
      expect(persistence.load()).toEqual(next);
    }
  });

  it('keeps broken input intact until a deliberate save and falls back to a fresh state', () => {
    const { map, persistence } = memory([[SAVE_KEY, '{invalid']]);
    expect(persistence.load()).toEqual(createInitialState());
    expect(map.get(SAVE_KEY)).toBe('{invalid');
    for (const payload of [{ ...fixture, currentPageIndex: 999 }, { ...fixture, equipped: { weapon: 'nonexistent' } }, { ...fixture, version: 4 }]) {
      map.set(SAVE_KEY, JSON.stringify(payload));
      expect(persistence.load()).toEqual(createInitialState());
    }
  });

  it('loads, writes and validates the legacy theme and font keys', () => {
    const { map, persistence } = memory([[THEME_KEY, 'ink'], [FONTSIZE_KEY, 'lg']]);
    expect(persistence.theme()).toBe('ink');
    expect(persistence.fontSize()).toBe('lg');
    persistence.setTheme('sage');
    persistence.setFontSize('sm');
    expect(map.get(THEME_KEY)).toBe('sage');
    expect(map.get(FONTSIZE_KEY)).toBe('sm');
    map.set(THEME_KEY, 'bad');
    map.set(FONTSIZE_KEY, 'bad');
    expect(persistence.theme()).toBe('paper');
    expect(persistence.fontSize()).toBe('md');
  });

  it('does not throw when localStorage is unavailable or denied', () => {
    const reject = () => { throw new Error('denied'); };
    for (const adapter of [undefined, { getItem: reject, setItem: reject }]) {
      const persistence = createPersistence(adapter);
      expect(persistence.load()).toEqual(createInitialState());
      expect(persistence.save(createInitialState())).toBe(false);
      expect(persistence.theme()).toBe('paper');
    }
  });
});
