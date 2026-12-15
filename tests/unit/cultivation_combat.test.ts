import { describe, expect, it } from 'vitest';
import { createBattle, currentEnemyIntent, stepBattle } from '../../src/engine/combat';
import { transition } from '../../src/engine/game';
import { createInitialState } from '../../src/engine/initialState';
import { currentPage } from '../../src/engine/reading';
import { availableShuraEvents, computedStats } from '../../src/engine/rpg';

const act = (state: ReturnType<typeof createInitialState>, action: Parameters<typeof transition>[1]) => transition(state, action).state;

describe('hardcore tactical combat engine', () => {
  it('interrupts enemy charge intent with draw_sword, stunning and dealing crit damage', () => {
    const state = createInitialState();
    state.realmIndex = 3;
    state.skills.draw_sword = 2;
    let battle = createBattle(state, 'trial_cliff_wolf');
    // Turn 1 is strike -> use basic
    expect(currentEnemyIntent(battle).kind).toBe('strike');
    battle = stepBattle(battle, { type: 'basic' }, state, () => 0.99);
    // Turn 2 is charge -> use draw_sword to interrupt!
    expect(currentEnemyIntent(battle).kind).toBe('charge');
    const hpBefore = battle.player.hp;
    const enemyHpBefore = battle.enemyState.hp;
    battle = stepBattle(battle, { type: 'skill', skillId: 'draw_sword' }, state, () => 0.99);
    expect(battle.player.hp).toBe(hpBefore); // Enemy was stunned and dealt 0 damage!
    expect(battle.enemyState.hp).toBeLessThan(enemyHpBefore);
    expect(battle.log.some((entry) => entry.text.includes('一剑斩断'))).toBe(true);
  });

  it('pierces enemy shield and breaks poise with frost_pierce, triggering vulnerable', () => {
    const state = createInitialState();
    state.realmIndex = 4;
    state.skills.frost_pierce = 2;
    let battle = createBattle(state, 'trial_flame_golem');
    battle.enemyState.shield = 120;
    battle.enemyState.poise = 3;
    battle.enemyState.stunned = 1; // isolate player attack from golem's turn-1 shield cast
    const enemyHpBefore = battle.enemyState.hp;
    battle = stepBattle(battle, { type: 'skill', skillId: 'frost_pierce' }, state, () => 0.99);
    expect(battle.enemyState.hp).toBeLessThan(enemyHpBefore);
    expect(battle.enemyState.vulnerable).toBeGreaterThan(0);
    expect(battle.enemyState.shield).toBe(0);
    expect(battle.log.some((entry) => entry.text.includes('穿盾直伤'))).toBe(true);
  });

  it('supports heroine battle assists and combat pills without ending the turn', () => {
    const state = createInitialState();
    state.realmIndex = 4;
    state.unlockedCharacters.push('suqingxue', 'mystery_xiyue');
    state.assistTeam = ['suqingxue', 'mystery_xiyue'];
    state.inventory.heal_pill = 2;
    state.inventory.baoyan_pill = 1;
    let battle = createBattle(state, 'boss_zhaotianba');
    battle.player.hp = Math.round(battle.player.maxHp * 0.5);
    battle.player.poison = 20;
    battle.assists[0].charge = 100;
    const turnBefore = battle.turn;
    battle = stepBattle(battle, { type: 'assist', characterId: 'suqingxue' }, state, () => 0.99);
    expect(battle.turn).toBe(turnBefore);
    expect(battle.player.poison).toBe(0);
    expect(battle.player.shield).toBeGreaterThan(0);
    battle = stepBattle(battle, { type: 'item', itemId: 'baoyan_pill' }, state, () => 0.99);
    expect(battle.turn).toBe(turnBefore);
    expect(battle.player.atkBuffTurns).toBe(3);
    expect(battle.consumedItems.baoyan_pill).toBe(1);
  });
});

describe('Xianxia cultivation, forging, alchemy, flames and harem systems', () => {
  it('enhances gear, crafts pills, nurtures flames and supports tribulation breakthrough', () => {
    let state = createInitialState();
    state.spiritStones = 300;
    state.materials = { xuantie: 5, spirit_herb: 6, beast_core: 4, flame_shard: 3, love_token: 2 };
    const atkBefore = computedStats(state).atk;
    state = act(state, { type: 'enhanceGear', id: 'rusty_sword' });
    expect(state.enhancements.rusty_sword).toBe(1);
    expect(computedStats(state).atk).toBeGreaterThan(atkBefore);

    state = act(state, { type: 'craftPill', id: 'craft_zhuji' });
    expect(state.inventory.zhuji_pill).toBe(1);

    // Tribulation breakthrough to 筑基初期 (index 7) consumes zhuji_pill and unlocks taigu_thunder
    state.realmIndex = 6;
    state.exp = 600;
    state = act(state, { type: 'breakthrough' });
    expect(state.realmIndex).toBe(7);
    expect(state.inventory.zhuji_pill).toBeUndefined();
    expect(state.unlockedFlames).toContain('taigu_thunder');

    state = act(state, { type: 'equipFlame', id: 'taigu_thunder' });
    expect(state.equippedFlame).toBe('taigu_thunder');
    state = act(state, { type: 'upgradeFlame', id: 'taigu_thunder' });
    expect(state.flameLevels.taigu_thunder).toBe(2);
  });

  it('supports heroine gifting, dual cultivation, assist deployment and Shura-field events', () => {
    let state = createInitialState();
    state.spiritStones = 200;
    state.inventory.love_gift = 3;
    state.unlockedCharacters.push('suqingxue', 'mystery_xiyue', 'yeqingcheng');
    state.affinity.suqingxue = 50;
    state.affinity.xiyue = 50;

    state = act(state, { type: 'toggleAssist', id: 'suqingxue' });
    state = act(state, { type: 'toggleAssist', id: 'mystery_xiyue' });
    expect(state.assistTeam).toEqual(['suqingxue', 'mystery_xiyue']);
    // Max 2 deployed
    const capped = act(state, { type: 'toggleAssist', id: 'yeqingcheng' });
    expect(capped.assistTeam).toEqual(['suqingxue', 'mystery_xiyue']);

    state = act(state, { type: 'giftHeroine', id: 'suqingxue' });
    expect(state.affinity.suqingxue).toBe(75);

    const expBefore = state.exp;
    state = act(state, { type: 'dualCultivate', id: 'mystery_xiyue' });
    expect(state.exp).toBeGreaterThan(expBefore);
    expect(state.affinity.xiyue).toBeGreaterThanOrEqual(68);
    expect(state.dualCultivateCount.mystery_xiyue).toBe(1);

    // Shura-field event between Qingxue & Xiyue is now available!
    const shuras = availableShuraEvents(state);
    expect(shuras.some((ev) => ev.id === 'shura_qingxue_xiyue')).toBe(true);
    const expPreShura = state.exp;
    state = act(state, { type: 'claimShura', id: 'shura_qingxue_xiyue' });
    expect(state.unlockedBondEvents).toContain('shura_qingxue_xiyue');
    expect(state.exp).toBe(expPreShura + 60);
  });

  it('plays Chapter 7 through all three new heroines, Shura-field choice and hardcore boss battle', () => {
    let state = act(createInitialState(), { type: 'openChapter', index: 6 });
    expect(state.unlockedCharacters).toContain('xiaolinger');
    state = act(state, { type: 'next' });
    expect(state.unlockedFlames).toContain('qinglian_fire');
    state = act(state, { type: 'next' });
    expect(state.unlockedCharacters).toContain('yeqingcheng');
    state = act(state, { type: 'next' });
    expect(state.unlockedCharacters).toContain('muronglengyue');
    expect(currentPage(state)?.end?.type).toBe('choice');
    state = act(state, { type: 'choose', index: 1 });
    state = act(state, { type: 'next' });
    state = act(state, { type: 'next' });
    expect(currentPage(state)?.end).toMatchObject({ type: 'battle', battleId: 'boss_shenwujiu' });
    // Cannot skip battle with next
    expect(transition(state, { type: 'next' }).notices[0]).toContain('迎战');
    // Winning battle advances to victory section and awards rewards
    state = act(state, { type: 'finishBattle', enemyId: 'boss_shenwujiu', victory: true, consumedItems: {} });
    expect(state.defeatedBosses).toContain('boss_shenwujiu');
    expect(state.inventory.xuantian_sword).toBe(1);
    expect(state.inventory.zhuji_pill).toBe(1);
    expect(state.unlockedFlames).toContain('taigu_thunder');
    state = act(state, { type: 'next' });
    expect(state.completedChapters).toContain('ch7');
  });
});
