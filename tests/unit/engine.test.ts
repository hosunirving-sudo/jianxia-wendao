import { describe, expect, it } from 'vitest';
import { transition } from '../../src/engine/game';
import { createInitialState } from '../../src/engine/initialState';
import { currentPage } from '../../src/engine/reading';
import { canBreakthrough, computedStats, heroineProgress, requirementMet } from '../../src/engine/rpg';
import { resolvePortrait, unlockedPortraits } from '../../src/engine/portraitProgress';
import { collectedEvidence, EVIDENCE, originalEvidenceKeys } from '../../src/engine/evidence';
import { ITEMS, REALMS } from '../../src/content/catalog';
import { planDanmaku } from '../../src/engine/danmaku';
import type { SaveV3 } from '../../src/engine/types';

type Terminal = 'chapterEnd' | 'badEnd';
const paths = [
  [0, [0], 'chapterEnd', 's3_cliff'], [0, [1], 'chapterEnd', 's3_cliff'], [0, [2], 'badEnd', 's2_kneel'],
  [1, [0], 'chapterEnd', 'c2_s3_qingmei'], [1, [1], 'chapterEnd', 'c2_s3_truth'],
  [2, [0], 'chapterEnd', 'c3_after_draw'], [2, [1], 'chapterEnd', 'c3_after_trap'], [2, [2], 'badEnd', 'c3_bad_fist'],
  [3, [0], 'chapterEnd', 'c4_s2_pavilion'], [3, [1], 'chapterEnd', 'c4_s2_pavilion'], [3, [2], 'badEnd', 'c4_bad_poison'],
  [4, [0, 0], 'chapterEnd', 'c5_end_qingmei'], [4, [1, 0], 'chapterEnd', 'c5_end_qingmei'],
  [4, [0, 1], 'chapterEnd', 'c5_end_truth'], [4, [1, 1], 'chapterEnd', 'c5_end_truth'],
  [5, [0, 0], 'chapterEnd', 'c6_return'], [5, [0, 1], 'chapterEnd', 'c6_return'], [5, [0, 2], 'badEnd', 'c6_bad_tide'],
  [5, [1, 0], 'chapterEnd', 'c6_return'], [5, [1, 1], 'chapterEnd', 'c6_return'], [5, [1, 2], 'badEnd', 'c6_bad_tide'],
] satisfies [number, number[], Terminal, string][];

function atChoice(state: SaveV3) {
  for (let step = 0; step < 45; step++) {
    if (currentPage(state)?.end?.type === 'choice') return state;
    state = transition(state, { type: 'next' }).state;
  }
  throw new Error('No choice encountered');
}
function follow(state: SaveV3, options: number[]) {
  let selected = 0;
  for (let step = 0; step < 45; step++) {
    const end = currentPage(state)?.end;
    if (end?.type === 'badEnd' || end?.type === 'chapterEnd') {
      expect(selected).toBe(options.length);
      return state;
    }
    const next = end?.type === 'choice'
      ? transition(state, { type: 'choose', index: options[selected++] }).state
      : end?.type === 'battle'
        ? transition(state, { type: 'finishBattle', enemyId: end.battleId, victory: true, consumedItems: {} }).state
        : transition(state, { type: 'next' }).state;
    expect(next).not.toBe(state);
    state = next;
  }
  throw new Error('Branch did not terminate');
}

const act = (state: SaveV3, action: Parameters<typeof transition>[1]) => transition(state, action).state;
const open = (index: number, seed = createInitialState()) => act(seed, { type: 'openChapter', index });
const text = (state: SaveV3, section: string) => state.bookPages.filter((page) => page.sectionId === section)
  .flatMap(({ paragraphs }) => paragraphs.map((p) => typeof p === 'string' ? p : p.text)).join('\n');
const rpg = ({ exp, spiritStones, reputation, rage, affinity, qingmeiScore, truthScore }: SaveV3) =>
  ({ exp, spiritStones, reputation, rage, affinity, qingmeiScore, truthScore });

describe('chapter paths', () => {
  it.each(paths)('chapter index %i, options %j ends in %s (%s)', (index, options, end, section) => {
    const state = follow(transition(createInitialState(), { type: 'openChapter', index }).state, options);
    expect(currentPage(state)).toMatchObject({ sectionId: section, end: { type: end } });
    expect(state.completedChapters.includes(`ch${index + 1}`)).toBe(end === 'chapterEnd');
  });

  it('replays chapter 5 and preserves both formal endings', () => {
    const start = transition(createInitialState(), { type: 'openChapter', index: 4 }).state;
    const qingmei = follow(start, [0, 0]);
    expect(qingmei.unlockedEndings).toEqual(['ending_qingmei']);
    const atFork = act(qingmei, { type: 'revisitEndingFork' });
    expect(currentPage(atFork)).toMatchObject({ end: { choiceId: 'ch5_ending_fork' }, choiceResolvedIndex: null });
    const truth = follow(atFork, [1]);
    expect(rpg(truth)).toEqual(rpg(qingmei));
    expect(truth.choiceLog.ch5_duel).toBe(0);
    expect(truth.unlockedEndings).toEqual(['ending_qingmei', 'ending_truth']);
    expect(truth.completedChapters).toEqual(['ch5']);
  });

  it('resuming the current chapter via the shared catalog action does not change page, rewards or state', () => {
    let state = atChoice(transition(createInitialState(), { type: 'openChapter', index: 0 }).state);
    state = transition(state, { type: 'choose', index: 0 }).state;
    state = transition(state, { type: 'next' }).state;
    expect(currentPage(state)?.effectsApplied).toBe(true);
    expect(state.exp).toBe(80);
    const resumed = transition(state, { type: 'openChapter', index: 0 });
    expect(resumed.state).toBe(state);
    expect(resumed.direction).toBeUndefined();
    state = transition(transition(resumed.state, { type: 'prev' }).state, { type: 'next' }).state;
    expect(state.exp).toBe(80);
    expect(state.inventory.sword_box_jade).toBe(1);
  });
});

describe('story and RPG integration', () => {
  it.each([0, 1, 2, 3, 4, 5, 6, 7])('tailors confrontation and verdict for evidence mask %i; both endings remain open', (mask) => {
    const seed = createInitialState();
    seed.flags.hasValleyEcho = true; // Even a later chapter's evidence cannot alter this earlier verdict.
    for (const [i, key] of originalEvidenceKeys.entries()) seed.flags[key] = Boolean(mask & (1 << i));
    const expose = follow(open(4, seed), [1, 1]);
    const orthodox = follow(open(4, seed), [0, 0]);
    const accusations = text(expose, 'c5_duel_expose');
    const verdict = text(expose, 'c5_s2_aftermath');
    const count = originalEvidenceKeys.filter((key) => seed.flags[key]).length;
    expect(verdict).toContain(count ? `录下 ${count} 项线索` : '眼下并无可呈的案证');
    for (const [i, key] of originalEvidenceKeys.entries()) {
      expect(verdict.includes(EVIDENCE[key])).toBe(seed.flags[key]);
      expect(accusations.includes(['蚀灵玉', '王虎', '赵王密信'][i])).toBe(seed.flags[key]);
    }
    expect(text(orthodox, 'c5_orthodox_finish')).toContain('从侧门溜向了后山剑冢');
    expect(text(orthodox, 'c5_s2_aftermath')).toContain('才将断魂谷的疑情一一禀明');
    expect(orthodox.unlockedEndings).toEqual(['ending_qingmei']);
    expect(expose.unlockedEndings).toEqual(['ending_truth']);
  });

  it.each(REALMS.map(({ index, name }) => [index, name] as const))('uses actual realm index %i (%s) throughout the prose', (index, name) => {
    const seed = { ...createInitialState(), realmIndex: index };
    expect(text(follow(open(0, seed), [0]), 's3_cliff')).toContain(name);
    expect(text(atChoice(open(2, seed)), 'c3_s2')).toContain(name);
    expect(text(atChoice(open(3, seed)), 'c4_s1')).toContain(name);
    expect(text(follow(open(4, seed), [0, 0]), 'c5_s2_aftermath')).toContain(`以${name}的修为`);
  });

  it('uses a breakthrough made mid-duel on the next narrative page without rewriting past prose', () => {
    const seed = { ...createInitialState(), exp: 100 };
    let state = atChoice(open(4, seed));
    state = act(state, { type: 'choose', index: 0 });
    const duel = text(state, 'c5_duel_orthodox');
    state = act(state, { type: 'breakthrough' });
    state = act(state, { type: 'finishBattle', enemyId: 'boss_zhaotianba', victory: true, consumedItems: {} });
    state = act(state, { type: 'next' });
    expect(text(state, 'c5_duel_orthodox')).toContain(duel);
    expect(text(state, 'c5_s2_aftermath')).toContain(`以${REALMS[1].name}的修为`);
  });

  it.each([[30, 20], [10, 0], [4, 0], [0, 0]])('settles the forge purchase once (%i → %i)', (balance, expected) => {
    const start = open(2, { ...createInitialState(), spiritStones: balance });
    const result = transition(start, { type: 'next' });
    expect(result.state.spiritStones).toBe(expected);
    expect(result.state.inventory.spirit_iron_sword).toBe(1);
    expect(text(result.state, 'c3_s1')).toContain(balance < 10 ? '折价' : '付了十块灵石');
    const replay = act(result.state, { type: 'restartChapter', index: 2 });
    expect(rpg(act(replay, { type: 'next' }))).toEqual(rpg(result.state));
  });

  it.each([[0, false, false], [1, false, true], [0, true, true]])('checks realm %i or equipped sword %s for Wang Hu', (realmIndex, equip, clean) => {
    let state = atChoice(open(2, { ...createInitialState(), realmIndex }));
    if (equip) state = act(state, { type: 'equip', id: 'spirit_iron_sword' });
    const victory = follow(state, [0]);
    expect(text(victory, 'c3_after_draw')).toContain(clean ? '一剑破招' : '第一剑被拳风震开');
    expect(text(victory, 'c3_after_draw')).toContain('竹林石桥，拦苏');
    expect(victory.flags.hasWangHuTestimony).toBeUndefined();
  });

  it.each([[false, false], [true, false], [false, true], [true, true]])('ambush checks learned skill %s and carried pendant %s independently', (skill, pendant) => {
    const seed = createInitialState();
    if (skill) seed.skills.cloud_step = 1;
    if (pendant) seed.inventory.qingxue_pendant = 1;
    const before = atChoice(open(3, seed));
    expect(text(before, 'c4_s1').includes('退入桥墩背风处')).toBe(skill);
    expect(text(before, 'c4_s1').includes('雪莲玉佩暖意骤起')).toBe(pendant);
    const cleared = follow(before, [0]);
    expect(cleared.skills.cloud_step).toBe(1);
    expect(text(cleared, 'c4_s1')).toBe(text(before, 'c4_s1'));
  });

  it('keeps additive rewards, consumables and route scores stable across alternate replays while adding missing evidence and gear', () => {
    let state = createInitialState();
    for (const [index, original, alternate] of [[0, 0, 1], [1, 1, 0], [2, 0, 1], [3, 0, 1], [4, 0, 1]]) {
      const pick = (choice: number) => index === 4 ? [choice, 0] : [choice];
      state = follow(open(index, state), pick(original));
      const originalState = state;
      state = follow(act(state, { type: 'restartChapter', index }), pick(alternate));
      expect(rpg(state)).toEqual(rpg(originalState));
      const replayed = state;
      state = follow(act(state, { type: 'restartChapter', index }), pick(alternate));
      expect(state).toMatchObject({ inventory: replayed.inventory, flags: replayed.flags, rewardClaims: replayed.rewardClaims });
      expect(rpg(state)).toEqual(rpg(originalState));
    }
    expect(state.flags).toMatchObject({ hasJadeClue: true, hasWangHuTestimony: true, hasEvidenceLetter: true });
    expect(state.inventory).toMatchObject({ heal_pill: 2, breakthrough_pill: 1, spirit_iron_sword: 1,
      sword_box_jade: 1, qingxue_pendant: 1, qingshuang_sword: 1, jade_mirror: 1 });
    const used = act(state, { type: 'use', id: 'breakthrough_pill' });
    expect(follow(open(2, used), [0]).inventory.breakthrough_pill).toBeUndefined();
  });

  it.each(Object.values(ITEMS).filter((item) => item.type === 'consumable' && !item.isGift))('%s grants real cultivation', (item) => {
    const seed = createInitialState();
    seed.inventory[item.id] = 1;
    const consumed = act(seed, { type: 'use', id: item.id });
    expect(consumed.exp).toBeGreaterThan(seed.exp);
    expect(consumed.inventory[item.id]).toBeUndefined();
  });

  it('sets the jade clue and uses a dedicated investigation dialogue instead of the oath', () => {
    const investigate = follow(open(0), [1]);
    const oath = follow(open(0), [0]);
    expect(text(investigate, 's3_cliff')).toContain('借条讨得回，凶手却不会认账');
    expect(text(oath, 's3_cliff')).toContain('肯拿破铁剑约战');
    expect(investigate.flags.hasJadeClue).toBe(true);
    expect(oath.flags.hasJadeClue).toBeUndefined();
  });

  it.each([[0, false, false], [75, false, false], [0, true, false], [75, true, true]])('bonus dialogue requires affinity %i and keepsake %s', (affinity, token, expected) => {
    const seed = createInitialState();
    seed.affinity.suqingxue = seed.affinity.xiyue = affinity;
    if (token) seed.inventory.qingxue_pendant = seed.inventory.sword_box_jade = 1;
    expect(text(follow(open(4, seed), [0, 0]), 'c5_end_qingmei').includes('听见这玉响三声')).toBe(expected);
    expect(text(follow(open(4, seed), [1, 1]), 'c5_end_truth').includes('不许喊我前辈')).toBe(expected);
  });

  it('unlocks individual Qingxue scenes and collects Xiyue in Chapter 5 only at the truth finale', () => {
    const debut = atChoice(open(0));
    expect(unlockedPortraits(debut, 'suqingxue')).toEqual(['suqingxue_sword']);
    const lantern = atChoice(open(1, debut));
    expect(unlockedPortraits(lantern, 'suqingxue')).toEqual(['suqingxue_sword', 'suqingxue_lantern']);
    expect(unlockedPortraits(open(3), 'suqingxue')).toEqual(['suqingxue_lantern']);
    const romance = follow(open(4, lantern), [0, 0]);
    expect(unlockedPortraits(romance, 'mystery_xiyue')).toEqual([]);
    const truth = follow(act(romance, { type: 'revisitEndingFork' }), [1]);
    expect(unlockedPortraits(truth, 'mystery_xiyue')).toEqual(['mystery_xiyue']);
    expect(resolvePortrait('mystery_xiyue')).toMatchObject({ label: '银发剑魂', src: expect.stringMatching(/xiyue(?:-manifestation)?\.(svg|jpg)/) });
    expect(resolvePortrait('suqingxue_sword')?.label).not.toBe(resolvePortrait('suqingxue_lantern')?.label);
  });
});

describe('Chapter 6 convergence, encounters and rewards', () => {
  it.each([[0, '昨夜你与苏清雪并肩走尽千丈云阶', 'ending_qingmei'], [1, '昨夜曦月在外门剑冢凝了一道淡影', 'ending_truth']] as const)(
    'advances from Chapter 5 ending %i with a route-specific opener', (route, opening, ending) => {
      const ch5 = follow(open(4), [0, route]);
      const entered = act(ch5, { type: 'continueChapter' });
      expect(entered).toMatchObject({ currentChapterIndex: 5, unlockedEndings: [ending], rewindSnapshot: null });
      expect(text(entered, 'c6_gate')).toContain(opening);
      expect(rpg(entered)).toEqual(rpg(ch5));
      expect(text(open(5, ch5), 'c6_gate')).toContain('外门大比翌日，你沿白玉长阶登上内门');
      expect(text(act(entered, { type: 'restartChapter', index: 5 }), 'c6_gate')).not.toContain(opening);
      expect(act(entered, { type: 'continueChapter' })).toBe(entered);
      const done = follow(entered, [0, 1]);
      expect(act(done, { type: 'continueChapter' }).currentChapterIndex).toBe(6);
      expect(text(done, 'c6_return')).toContain('为这一剑出谷，剑在，人也在');
    });

  it('unlocks Xiyue on the backed splash from Qingmei after her first physical appearance', () => {
    let state = act(follow(open(4), [0, 0]), { type: 'continueChapter' });
    expect(unlockedPortraits(state, 'mystery_xiyue')).toEqual([]);
    state = act(atChoice(state), { type: 'choose', index: 0 });
    for (let i = 0; i < 3; i++) state = act(state, { type: 'next' });
    expect(unlockedPortraits(state, 'mystery_xiyue')).toEqual([]);
    expect(text(state, 'c6_valley')).toContain('第一次凝出真身');
    const splash = transition(state, { type: 'next' });
    expect(currentPage(splash.state)).toMatchObject({ pageType: 'splash', portraitKey: 'mystery_xiyue' });
    expect(unlockedPortraits(splash.state, 'mystery_xiyue')).toEqual(['mystery_xiyue']);
    expect(unlockedPortraits(splash.state, 'suqingxue')).toEqual(['suqingxue_lantern']);
    expect(splash.notices.join('')).toContain('曦月');
  });

  it.each([0, 1, 2, 3, 4, 5, 6, 7])('connects only the earlier clues actually held (mask %i)', (mask) => {
    const seed = createInitialState();
    const lines = ['赵天霸腰间的【蚀灵玉】', '【王虎口供】', '【赵王密信】'];
    for (const [i, key] of originalEvidenceKeys.entries()) seed.flags[key] = Boolean(mask & (1 << i));
    const gate = text(atChoice(open(5, seed)), 'c6_gate');
    for (const [i, line] of lines.entries()) expect(gate.includes(line)).toBe(Boolean(mask & (1 << i)));
    expect(gate.includes('你此前并无旧案凭证')).toBe(mask === 0);
  });

  it.each([[false, false], [true, false], [false, true], [true, true]])(
    'requires both affinity threshold %s and keepsake %s for extended rapport', (affinity, token) => {
      const seed = createInitialState();
      seed.affinity.suqingxue = affinity ? 55 : 20;
      seed.affinity.xiyue = affinity ? 30 : 10;
      if (token) seed.inventory.qingxue_pendant = seed.inventory.sword_box_jade = 1;
      const valley = text(follow(open(5, seed), [0, 1]), 'c6_valley');
      expect(valley.includes('怀中雪莲玉佩连响三声')).toBe(affinity && token);
      expect(valley.includes('前辈两个字，今天不收')).toBe(affinity && token);
      expect(valley).toContain('剑匣锁芯');
    });

  it.each([[false, '用剑鞘卡住出水口'], [true, '《流云步》三折换位']] as const)(
    'changes the covert route with Flowing Cloud Step learned=%s', (learned, line) => {
      const seed = createInitialState();
      if (learned) seed.skills.cloud_step = 1;
      const before = atChoice(open(5, seed));
      const end = currentPage(before)?.end;
      if (end?.type !== 'choice') throw new Error('Missing gate choice');
      expect(requirementMet(before, end.options[1].reqCheck!)).toBe(learned);
      const done = follow(before, [1, 0]);
      expect(text(done, 'c6_cast')).toContain(line);
      expect(text(done, 'c6_return')).toContain('戒角磨掉的一小块');
      expect(collectedEvidence(done)).toEqual(['hasValleyCast', 'hasValleyEcho']);
    });

  it.each([
    [0, false, false, false, '等曦月喊出「落」，贴着铜槽削断引线'],
    [0, false, true, false, '你的剑压不下眼前的返流'],
    [0, true, false, false, '等曦月喊出「落」，贴着铜槽削断引线'],
    [0, true, true, true, '《青霜破气刺》的寒芒沿引线一闪'],
    [3, false, false, true, '凭自身修为压住回流'],
  ] as const)('uses realm %i, equipped sword %s and Frost Pierce %s to cut the array', (realmIndex, sword, learned, ready, line) => {
    const seed = { ...createInitialState(), realmIndex };
    seed.inventory.qingshuang_sword = 1;
    if (sword) seed.equipped.weapon = 'qingshuang_sword';
    if (learned) seed.skills.frost_pierce = 1;
    const valley = atChoice(act(atChoice(open(5, seed)), { type: 'choose', index: 0 }));
    const end = currentPage(valley)?.end;
    if (end?.type !== 'choice') throw new Error('Missing tide choice');
    expect(requirementMet(valley, end.options[1].reqCheck!)).toBe(ready);
    const done = follow(valley, [1]);
    const cut = text(done, 'c6_sever');
    expect(cut).toContain(`以${REALMS[realmIndex].name}的修为催动手中${sword ? '青霜灵剑' : '缺口铁剑'}`);
    expect(cut).toContain(line);
    expect(text(done, 'c6_return')).toContain('王执事跌跪在石阶上');
  });

  it('uses the upgraded inner-sect skill in the guard route and awards working equipment', () => {
    const seed = { ...createInitialState(), realmIndex: 4, exp: 0 };
    let state = atChoice(open(5, seed));
    expect(state.skills.valley_guard).toBe(1);
    state = atChoice(act(state, { type: 'choose', index: 0 }));
    expect(text(follow(state, [0]), 'c6_hold')).toContain('才学的《回澜定脉剑》只能守半息');
    const before = state.spiritStones;
    state = act(state, { type: 'upgrade', id: 'valley_guard' });
    expect(state).toMatchObject({ skills: { valley_guard: 2 }, spiritStones: before - 55 });
    state = follow(state, [0]);
    expect(text(state, 'c6_hold')).toContain('你已将《回澜定脉剑》研至第二重');
    expect(text(state, 'c6_return')).toContain('另遣人守住谷底水门');
    expect(state.inventory.valley_sword).toBe(1);
    expect(state.exp).toBe(225);
    expect(canBreakthrough(state)).toBe(true);
    state = act(state, { type: 'breakthrough' });
    expect(state).toMatchObject({ realmIndex: 5, exp: 75 });
    const stats = computedStats(state);
    state = act(state, { type: 'equip', id: 'valley_sword' });
    expect(computedStats(state).atk).toBe(stats.atk - 4 + 28);
    expect(computedStats(state).crit - stats.crit).toBeCloseTo(0.09);
  });

  it('reaches realm 5 through a six-chapter playthrough with earned elixirs and supports higher Xianxia realms', () => {
    let state = open(0);
    for (const [i, picks] of [[0], [0], [1], [0], [0, 0], [0, 0]].entries()) {
      state = follow(state, picks);
      if (i < 5) state = act(state, { type: 'continueChapter' });
    }
    for (const id of ['heal_pill', 'heal_pill', 'marrow_pill', 'breakthrough_pill']) state = act(state, { type: 'use', id });
    for (let i = 0; i < REALMS.length - 1; i++) state = act(state, { type: 'breakthrough' });
    expect(state.realmIndex).toBeGreaterThanOrEqual(5);
    expect(canBreakthrough(state)).toBe(false);
  });

  it('settles all Chapter 6 story rewards once while allowing the missing evidence on alternating replays', () => {
    let state = follow(open(5), [0, 0]);
    const first = state;
    expect(state).toMatchObject({ exp: 235, spiritStones: 135, reputation: 100, affinity: { suqingxue: 48, elderlu: 17 } });
    expect(collectedEvidence(state)).toEqual(['hasValleyLedger', 'hasValleyEcho']);
    expect(Object.keys(state.rewardClaims).sort()).toEqual([
      'choice:ch6_entry', 'choice:ch6_tide', 'page:c6_gate/1', 'page:c6_return/0', 'page:c6_return/1',
    ]);
    for (const picks of [[1, 1], [1, 0], [0, 1], [0, 0]]) {
      state = follow(act(state, { type: 'restartChapter', index: 5 }), picks);
      expect(rpg(state)).toEqual(rpg(first));
      expect(state).toMatchObject({ inventory: first.inventory, skills: first.skills, rewardClaims: first.rewardClaims,
        completedChapters: ['ch6'], unlockedCharacters: first.unlockedCharacters });
      expect(collectedEvidence(state)).toEqual(['hasValleyLedger', 'hasValleyCast', 'hasValleyEcho']);
    }
  });

  it('restores the exact pre-tide state after breakthrough, training, item use and swapping gear in the dead end', () => {
    const seed = { ...createInitialState(), realmIndex: 4, exp: 500 };
    seed.inventory.qingshuang_sword = seed.inventory.qingxue_pendant = 1;
    const before = atChoice(act(atChoice(open(5, seed)), { type: 'choose', index: 1 }));
    const end = currentPage(before)?.end;
    if (end?.type !== 'choice') throw new Error('Missing tide choice');
    expect(end.options[2]).toMatchObject({ danger: true, sub: expect.stringContaining('死局警告') });
    expect(end.options[2]).not.toHaveProperty('percent');
    let failed = follow(before, [2]);
    expect(currentPage(failed)?.annotation).toBeNull();
    failed = act(act(failed, { type: 'breakthrough' }), { type: 'equip', id: 'qingshuang_sword' });
    failed = act(act(failed, { type: 'equip', id: 'qingxue_pendant' }), { type: 'upgrade', id: 'valley_guard' });
    failed = act(failed, { type: 'use', id: 'heal_pill' });
    expect(failed).toMatchObject({ realmIndex: 5, equipped: { weapon: 'qingshuang_sword', relic: 'qingxue_pendant' } });
    const rewound = act(failed, { type: 'rewind' });
    expect(rewound).toMatchObject({ ...before, rewindSnapshot: null });
    expect(follow(rewound, [1]).completedChapters).toEqual(['ch6']);
  });
});

describe('rewind snapshots', () => {
  it.each([0, 2, 3])('restores realm, equipped gear and resources after a dead end in chapter index %i', (index) => {
    const seed = createInitialState();
    seed.exp = 100;
    seed.inventory.spirit_iron_sword = 1;
    seed.inventory.qingxue_pendant = 1;
    const before = atChoice(transition(seed, { type: 'openChapter', index }).state);
    let failed = follow(before, [2]);
    expect(failed.rewindSnapshot).toMatchObject({ realmIndex: before.realmIndex, equipped: before.equipped });
    failed = transition(failed, { type: 'breakthrough' }).state;
    failed = transition(failed, { type: 'equip', id: 'spirit_iron_sword' }).state;
    failed = transition(failed, { type: 'equip', id: 'qingxue_pendant' }).state;
    expect(failed.realmIndex).toBe(1);
    expect(failed.equipped.weapon).toBe('spirit_iron_sword');
    expect(failed.equipped.relic).toBe('qingxue_pendant');
    const back = transition(failed, { type: 'rewind' }).state;
    expect(back).toEqual(before);
    expect(currentPage(back)?.choiceResolvedIndex).toBeNull();
    expect(transition(back, { type: 'choose', index: 0 }).state.bookPages.length).toBeGreaterThan(back.bookPages.length);
  });
});

it('awards the two-heroine milestone and computes the attack bonus without mutating the input', () => {
  const initial = createInitialState();
  const beforeChoice = atChoice(transition(initial, { type: 'openChapter', index: 0 }).state);
  expect(heroineProgress(beforeChoice)).toMatchObject({ count: 2, total: 10 });
  expect(computedStats(beforeChoice).atk - computedStats(initial).atk).toBe(5);
  expect(initial.unlockedCharacters).toEqual(['linchen']);
});

it('plans deterministic local danmaku timings when given a random source', () => {
  expect(planDanmaku(['甲', '乙'], () => 0)).toEqual([
    { text: '甲', gold: true, delay: 0, top: 6, duration: 5.4 },
    { text: '乙', gold: false, delay: 520, top: 36, duration: 5.4 },
  ]);
});
