import { CHARACTERS, HEROINE_ACHIEVEMENTS, HEROINE_ROSTER_ORDER, ITEMS, REALMS, SKILLS } from '../content/catalog';
import {
  ALCHEMY_RECIPES,
  ENEMIES,
  HEROINE_BONDS,
  MATERIALS,
  SHURA_EVENTS,
  SWORD_FLAMES,
  affinityTierFor,
} from '../content/cultivation';
import type { Counts, Effects, Equipment, ReqCheck, SaveV3 } from './types';

export const slots: (keyof Equipment)[] = ['weapon', 'armor', 'relic'];
export const MAX_ENHANCE_LEVEL = 10;
export const MAX_FLAME_LEVEL = 5;
export const currentRealm = (state: SaveV3) => REALMS[state.realmIndex];
export const nextRealm = (state: SaveV3) => REALMS[state.realmIndex + 1];
export const canBreakthrough = (state: SaveV3) => Boolean(nextRealm(state)) && state.exp >= currentRealm(state).expRequired;

export function heroineProgress(state: SaveV3) {
  const count = HEROINE_ROSTER_ORDER.filter((id) => state.unlockedCharacters.includes(id)).length;
  return {
    count, total: HEROINE_ROSTER_ORDER.length,
    achievements: HEROINE_ACHIEVEMENTS.map((achievement) => ({ ...achievement, achieved: count >= achievement.count })),
  };
}

export function gearEnhanceCost(level: number) {
  return {
    spiritStones: 20 * (level + 1),
    xuantie: Math.min(5, level + 1),
  };
}

export function flameUpgradeCost(level: number) {
  return {
    spiritStones: 45 * level,
    flame_shard: level,
  };
}

export function enhancedItemBonus(itemId: string, level: number) {
  const item = ITEMS[itemId];
  if (!item || item.type === 'consumable') return { hp: 0, mp: 0, atk: 0, def: 0, crit: 0 };
  const mult = 1 + level * 0.16;
  const flatAtk = item.type === 'weapon' ? level * 3 : item.type === 'relic' ? level * 1 : 0;
  const flatDef = item.type === 'armor' ? level * 2 : item.type === 'relic' ? level * 1 : 0;
  const flatHp = item.type === 'armor' ? level * 16 : item.type === 'relic' ? level * 10 : 0;
  return {
    hp: Math.round((item.hpBonus ?? 0) * mult) + flatHp,
    mp: Math.round((item.mpBonus ?? 0) * mult),
    atk: Math.round((item.atkBonus ?? 0) * mult) + flatAtk,
    def: Math.round((item.defBonus ?? 0) * mult) + flatDef,
    crit: (item.critBonus ?? 0) + (item.type === 'weapon' ? level * 0.006 : 0),
  };
}

export function computedStats(state: SaveV3) {
  const { maxHp, maxMp, atk, def, crit } = currentRealm(state);
  const stats = { maxHp, maxMp, atk, def, crit };
  for (const slot of slots) {
    const id = state.equipped[slot];
    if (!id) continue;
    const bonus = enhancedItemBonus(id, state.enhancements[id] ?? 0);
    stats.maxHp += bonus.hp;
    stats.maxMp += bonus.mp;
    stats.atk += bonus.atk;
    stats.def += bonus.def;
    stats.crit += bonus.crit;
  }
  if (state.equippedFlame && SWORD_FLAMES[state.equippedFlame]) {
    const flame = SWORD_FLAMES[state.equippedFlame];
    const lvl = Math.max(1, state.flameLevels[flame.id] ?? 1);
    const scale = 1 + (lvl - 1) * 0.2;
    stats.atk += Math.round(flame.atkBonus * scale);
    stats.crit += flame.critBonus + (lvl - 1) * 0.01;
  }
  for (const id of state.unlockedCharacters) {
    const char = CHARACTERS[id];
    if (!char?.isHeroine || !char.affinityKey) continue;
    const tier = affinityTierFor(state.affinity[char.affinityKey] ?? 0);
    stats.atk += tier.atkBonus;
    stats.maxHp += tier.hpBonus;
    stats.crit += tier.critBonus;
  }
  let multiplier = 1;
  for (const achievement of heroineProgress(state).achievements) {
    if (!achievement.achieved) continue;
    stats.atk += achievement.bonus.atk ?? 0;
    stats.crit += achievement.bonus.crit ?? 0;
    multiplier += achievement.bonus.allPct ?? 0;
  }
  for (const stat of ['maxHp', 'maxMp', 'atk', 'def'] as const) stats[stat] = Math.round(stats[stat] * multiplier);
  stats.crit = Math.min(0.85, Number(stats.crit.toFixed(3)));
  return stats;
}

export function hasBetterGear(state: SaveV3) {
  return Object.entries(state.inventory).some(([id, count]) => {
    const item = ITEMS[id];
    if (!item || item.type === 'consumable' || count <= 0) return false;
    const equipped = ITEMS[state.equipped[item.type] ?? ''];
    return item.power > (equipped && equipped.type !== 'consumable' ? equipped.power : 0);
  });
}

export const hasItem = (state: SaveV3, id: string) => (state.inventory[id] ?? 0) > 0;
export const knowsSkill = (state: SaveV3, id: string, level = 1) => (state.skills[id] ?? 0) >= level;
export const weaponName = (state: SaveV3) => ITEMS[state.equipped.weapon ?? '']?.name ?? '长剑';
export function hasWangHuEdge(state: SaveV3) {
  const sword = ITEMS[state.equipped.weapon ?? ''];
  return state.realmIndex >= 1 || (sword?.type === 'weapon' && sword.power >= 14);
}

export function hasValleyEdge(state: SaveV3) {
  const sword = ITEMS[state.equipped.weapon ?? ''];
  return state.realmIndex >= 3 || (knowsSkill(state, 'frost_pierce') && sword?.type === 'weapon' && sword.power >= 24);
}

export function requirementMet(state: SaveV3, check: ReqCheck) {
  switch (check.type) {
    case 'realmOrSword': return hasWangHuEdge(state);
    case 'qingmeiRoute': return state.qingmeiScore >= state.truthScore;
    case 'truthRoute': return state.truthScore > state.qingmeiScore;
    case 'cloudStep': return knowsSkill(state, 'cloud_step');
    case 'valleyGuard': return knowsSkill(state, 'valley_guard', 2);
    case 'valleyEdge': return hasValleyEdge(state);
    case 'zhujiReady': return state.realmIndex >= 6 || hasItem(state, 'zhuji_pill');
  }
}

export function checkAffinityUnlocks(state: SaveV3): string[] {
  const notices: string[] = [];
  if ((state.affinity.suqingxue ?? 0) >= 90 && !state.unlockedFlames.includes('xuanshuang_spirit')) {
    state.unlockedFlames.push('xuanshuang_spirit');
    state.flameLevels.xuanshuang_spirit = 1;
    if (!state.equippedFlame) state.equippedFlame = 'xuanshuang_spirit';
    notices.push('✦ 冰心共鸣！解锁太古剑灵【玄霜冰魄剑灵】');
  }
  if ((state.affinity.yeqingcheng ?? 0) >= 90 && !state.unlockedFlames.includes('jiuyou_flame')) {
    state.unlockedFlames.push('jiuyou_flame');
    state.flameLevels.jiuyou_flame = 1;
    notices.push('✦ 魔渊血契！解锁异火【九幽噬魂魔焰】');
  }
  return notices;
}

export function availableShuraEvents(state: SaveV3) {
  return SHURA_EVENTS.filter((ev) => ev.requiredHeroines.every((id) => {
    const char = CHARACTERS[id];
    return char?.affinityKey && state.unlockedCharacters.includes(id)
      && (state.affinity[char.affinityKey] ?? 0) >= ev.minAffinityEach;
  }));
}

// These helpers mutate only the private draft created by the game transition.
export function applyEffects(state: SaveV3, effects?: Effects | null): string[] {
  if (!effects) return [];
  const notices: string[] = [];
  for (const [key, label] of [['exp', '修为'], ['spiritStones', '灵石'], ['reputation', '声望']] as const) {
    const value = effects[key];
    if (!value) continue;
    const applied = key === 'spiritStones' && value < 0 ? Math.max(value, -Math.max(0, state[key])) : value;
    state[key] += applied;
    notices.push(`${label} ${applied < 0 ? '−' : '+'}${Math.abs(applied)}${applied !== value ? '（折价）' : ''}`);
  }
  if (effects.rage) {
    state.rage = Math.min(100, state.rage + effects.rage);
    notices.push(`剑意 +${effects.rage}`);
  }
  state.qingmeiScore += effects.qingmei ?? 0;
  state.truthScore += effects.truth ?? 0;
  for (const { id, qty = 1 } of effects.addItem ?? []) {
    const item = ITEMS[id];
    if (!item) continue;
    state.inventory[id] = (state.inventory[id] ?? 0) + qty;
    notices.push(`获得【${item.name}】`);
    if (item.type === 'relic' && !state.equipped.relic) state.equipped.relic = id;
  }
  for (const [matId, qty] of Object.entries(effects.materials ?? {})) {
    if (!MATERIALS[matId] || qty <= 0) continue;
    state.materials[matId] = (state.materials[matId] ?? 0) + qty;
    notices.push(`获得【${MATERIALS[matId].name}】×${qty}`);
  }
  for (const flameId of effects.unlockFlame ?? []) {
    if (!SWORD_FLAMES[flameId] || state.unlockedFlames.includes(flameId)) continue;
    state.unlockedFlames.push(flameId);
    state.flameLevels[flameId] = 1;
    if (!state.equippedFlame) state.equippedFlame = flameId;
    notices.push(`✦ 吞噬异火【${SWORD_FLAMES[flameId].name}】！`);
  }
  for (const id of effects.unlockSkill ?? []) {
    if (!Object.hasOwn(SKILLS, id) || state.skills[id]) continue;
    state.skills[id] = 1;
    notices.push(`领悟《${SKILLS[id].name}》`);
  }
  for (const [npc, value] of Object.entries(effects.affinity ?? {})) state.affinity[npc] = (state.affinity[npc] ?? 0) + value;
  Object.assign(state.flags, effects.flags);
  notices.push(...checkAffinityUnlocks(state));
  return notices;
}

export type RpgAction =
  | { type: 'breakthrough' }
  | { type: 'meditate' }
  | { type: 'equip' | 'use' | 'upgrade' | 'enhanceGear' | 'craftPill' | 'equipFlame' | 'upgradeFlame' | 'giftHeroine' | 'dualCultivate' | 'toggleAssist' | 'claimShura'; id: string }
  | { type: 'finishBattle'; enemyId: string; victory: boolean; consumedItems: Counts };

export function applyRpgAction(state: SaveV3, action: RpgAction): { changed: boolean; notice?: string; notices?: string[] } {
  if (action.type === 'breakthrough') {
    const target = nextRealm(state);
    if (!target || !canBreakthrough(state)) return { changed: false };
    const notices: string[] = [];
    if (target.tribulation) {
      if ((state.inventory.zhuji_pill ?? 0) > 0) {
        state.inventory.zhuji_pill--;
        if (state.inventory.zhuji_pill <= 0) delete state.inventory.zhuji_pill;
        notices.push('消耗【九转筑基圣丹】护道渡劫，天雷化剑元！');
      } else if (state.reputation < 160) {
        return { changed: false, notice: `跨越【${target.name}】大境界需消耗【九转筑基圣丹】（可在丹房炼制）或声望达 160 强渡天劫！` };
      }
    }
    state.exp -= currentRealm(state).expRequired;
    state.realmIndex++;
    notices.unshift(`✦ 恭喜突破至【${currentRealm(state).name}】！`);
    if (state.realmIndex >= 7 && !state.unlockedFlames.includes('taigu_thunder')) {
      state.unlockedFlames.push('taigu_thunder');
      state.flameLevels.taigu_thunder = 1;
      notices.push('✦ 渡劫引动紫霄剑雷！解锁【太古紫霄雷灵】');
    }
    return { changed: true, notices };
  }

  if (action.type === 'meditate') {
    const cost = 15;
    if (state.spiritStones < cost) return { changed: false, notice: `洞府闭关需消耗 ${cost} 灵石聚灵` };
    state.spiritStones -= cost;
    const gain = 36 + state.realmIndex * 6;
    state.exp += gain;
    state.rage = Math.min(100, state.rage + 12);
    return { changed: true, notice: `✦ 洞府吐纳一周天！修为 +${gain}，剑意 +12` };
  }

  if (action.type === 'upgrade') {
    const skill = Object.hasOwn(SKILLS, action.id) ? SKILLS[action.id] : undefined;
    const level = state.skills[action.id];
    if (!skill || !level || level >= skill.maxLevel) return { changed: false, notice: '已臻化境' };
    const cost = skill.upgradeBaseCost * level;
    if (state.spiritStones < cost) return { changed: false, notice: `灵石不足（需要 ${cost} 灵石）` };
    state.spiritStones -= cost;
    state.skills[action.id] = level + 1;
    return { changed: true, notice: `《${skill.name}》精进至第 ${level + 1} 重！` };
  }

  if (action.type === 'enhanceGear') {
    const item = ITEMS[action.id];
    if (!item || item.type === 'consumable' || !state.inventory[action.id]) return { changed: false };
    const lvl = state.enhancements[action.id] ?? 0;
    if (lvl >= MAX_ENHANCE_LEVEL) return { changed: false, notice: '此宝已淬炼至满阶 +10' };
    const cost = gearEnhanceCost(lvl);
    if (state.spiritStones < cost.spiritStones) return { changed: false, notice: `灵石不足（需 ${cost.spiritStones} 灵石）` };
    if ((state.materials.xuantie ?? 0) < cost.xuantie) return { changed: false, notice: `玄铁精魄不足（需 ${cost.xuantie} 块，可在秘境试炼获取）` };
    state.spiritStones -= cost.spiritStones;
    state.materials.xuantie -= cost.xuantie;
    if (state.materials.xuantie <= 0) delete state.materials.xuantie;
    state.enhancements[action.id] = lvl + 1;
    return { changed: true, notice: `✦ 炼器成功！【${item.name}】淬炼至 +${lvl + 1}！` };
  }

  if (action.type === 'craftPill') {
    const recipe = ALCHEMY_RECIPES.find((r) => r.id === action.id);
    if (!recipe) return { changed: false };
    if (state.spiritStones < recipe.spiritStones) return { changed: false, notice: `灵石不足（需 ${recipe.spiritStones} 灵石）` };
    for (const [matId, need] of Object.entries(recipe.materials)) {
      if ((state.materials[matId] ?? 0) < need) {
        return { changed: false, notice: `【${MATERIALS[matId]?.name ?? matId}】不足（需 ${need}）` };
      }
    }
    state.spiritStones -= recipe.spiritStones;
    for (const [matId, need] of Object.entries(recipe.materials)) {
      state.materials[matId] -= need;
      if (state.materials[matId] <= 0) delete state.materials[matId];
    }
    state.inventory[recipe.itemId] = (state.inventory[recipe.itemId] ?? 0) + 1;
    return { changed: true, notice: `🔥 丹成出炉！炼得【${recipe.name}】×1` };
  }

  if (action.type === 'equipFlame') {
    if (!state.unlockedFlames.includes(action.id) || !SWORD_FLAMES[action.id]) return { changed: false };
    state.equippedFlame = action.id;
    return { changed: true, notice: `🔥 太古剑匣引动【${SWORD_FLAMES[action.id].name}】附锋！` };
  }

  if (action.type === 'upgradeFlame') {
    if (!state.unlockedFlames.includes(action.id) || !SWORD_FLAMES[action.id]) return { changed: false };
    const lvl = state.flameLevels[action.id] ?? 1;
    if (lvl >= MAX_FLAME_LEVEL) return { changed: false, notice: '该剑火已达太古极境 Lv.5' };
    const cost = flameUpgradeCost(lvl);
    if (state.spiritStones < cost.spiritStones) return { changed: false, notice: `灵石不足（需 ${cost.spiritStones} 灵石）` };
    if ((state.materials.flame_shard ?? 0) < cost.flame_shard) return { changed: false, notice: `太古火种残片不足（需 ${cost.flame_shard} 片）` };
    state.spiritStones -= cost.spiritStones;
    state.materials.flame_shard -= cost.flame_shard;
    if (state.materials.flame_shard <= 0) delete state.materials.flame_shard;
    state.flameLevels[action.id] = lvl + 1;
    return { changed: true, notice: `🔥 【${SWORD_FLAMES[action.id].name}】蕴养升阶至 Lv.${lvl + 1}！` };
  }

  if (action.type === 'giftHeroine') {
    const char = CHARACTERS[action.id];
    if (!char?.isHeroine || !char.affinityKey || !state.unlockedCharacters.includes(action.id)) return { changed: false };
    if ((state.inventory.love_gift ?? 0) <= 0) return { changed: false, notice: '行囊中暂无【雪莲幽兰香囊】，可在丹房炼制或秘境获取' };
    state.inventory.love_gift--;
    if (state.inventory.love_gift <= 0) delete state.inventory.love_gift;
    state.affinity[char.affinityKey] = (state.affinity[char.affinityKey] ?? 0) + 25;
    const extra = checkAffinityUnlocks(state);
    return { changed: true, notices: [`💝 赠予【${char.name}】雪莲幽兰香囊，好感 +25！`, ...extra] };
  }

  if (action.type === 'dualCultivate') {
    const bond = HEROINE_BONDS[action.id];
    const char = CHARACTERS[action.id];
    if (!bond || !char || !state.unlockedCharacters.includes(action.id)) return { changed: false };
    const aff = state.affinity[bond.affinityKey] ?? 0;
    const minReq = action.id === 'liuruyan' ? 10 : 30;
    if (aff < minReq) return { changed: false, notice: `需与【${char.name}】好感达到 ${minReq} 方可开启灵力双修（可先赠礼培养羁绊）` };
    if (state.spiritStones < bond.dualCost) return { changed: false, notice: `布设双修聚灵阵需 ${bond.dualCost} 灵石` };
    state.spiritStones -= bond.dualCost;
    state.exp += bond.dualExp;
    state.rage = Math.min(100, state.rage + 15);
    state.affinity[bond.affinityKey] = aff + bond.dualAffinity;
    state.dualCultivateCount[action.id] = (state.dualCultivateCount[action.id] ?? 0) + 1;
    const extra = checkAffinityUnlocks(state);
    return {
      changed: true,
      notices: [`💞 与【${char.name}】灵力双修圆满！修为 +${bond.dualExp} · 好感 +${bond.dualAffinity}`, ...extra],
    };
  }

  if (action.type === 'toggleAssist') {
    if (!HEROINE_BONDS[action.id] || !state.unlockedCharacters.includes(action.id)) return { changed: false };
    const exists = state.assistTeam.includes(action.id);
    if (exists) {
      state.assistTeam = state.assistTeam.filter((id) => id !== action.id);
      return { changed: true, notice: `【${CHARACTERS[action.id].name}】已卸下战斗援护` };
    }
    if (state.assistTeam.length >= 2) {
      return { changed: false, notice: '战斗助战最多同时携带 2 位红颜，请先卸下一位' };
    }
    state.assistTeam.push(action.id);
    return { changed: true, notice: `✦ 【${CHARACTERS[action.id].name}】已编入助战阵容！` };
  }

  if (action.type === 'claimShura') {
    const ev = SHURA_EVENTS.find((item) => item.id === action.id);
    if (!ev || state.unlockedBondEvents.includes(ev.id)) return { changed: false };
    const ready = availableShuraEvents(state).some((item) => item.id === ev.id);
    if (!ready) return { changed: false };
    state.unlockedBondEvents.push(ev.id);
    state.exp += ev.bonusExp;
    if (ev.id === 'shura_qingxue_qingcheng') state.spiritStones += 50;
    return { changed: true, notice: `🔥 触发修罗场【${ev.title}】！${ev.rewardText}` };
  }

  if (action.type === 'finishBattle') {
    const enemy = ENEMIES[action.enemyId];
    if (!enemy) return { changed: false };
    // Deduct items consumed during battle
    for (const [itemId, used] of Object.entries(action.consumedItems)) {
      if (used <= 0 || !state.inventory[itemId]) continue;
      state.inventory[itemId] = Math.max(0, state.inventory[itemId] - used);
      if (state.inventory[itemId] <= 0) delete state.inventory[itemId];
    }
    if (!action.victory) {
      return { changed: true, notice: `暂退调息：可强化兵器、炼丹或编排红颜助战后再战【${enemy.name}】！` };
    }
    const notices: string[] = [];
    const firstClear = enemy.isStoryBoss
      ? !state.defeatedBosses.includes(enemy.id)
      : !state.clearedTrials.includes(enemy.id);

    if (!enemy.isStoryBoss || firstClear) {
      state.exp += enemy.rewards.exp;
      state.spiritStones += enemy.rewards.spiritStones;
      if (enemy.rewards.reputation) state.reputation += enemy.rewards.reputation;
      notices.push(`✦ 斩破【${enemy.name}】！修为 +${enemy.rewards.exp} · 灵石 +${enemy.rewards.spiritStones}`);

      const matParts: string[] = [];
      for (const [matId, qty] of Object.entries(enemy.rewards.materials)) {
        if (!MATERIALS[matId] || qty <= 0) continue;
        state.materials[matId] = (state.materials[matId] ?? 0) + qty;
        matParts.push(`${MATERIALS[matId].name}×${qty}`);
      }
      if (matParts.length) notices.push(`掉落灵材：${matParts.join(' · ')}`);
    } else {
      notices.push(`✦ 再破【${enemy.name}】！（主线首胜奖励已结算，可去【秘境试炼】刷取灵材）`);
    }

    if (firstClear) {
      if (enemy.isStoryBoss) state.defeatedBosses.push(enemy.id);
      else state.clearedTrials.push(enemy.id);
      if (enemy.rewards.firstClearFlame && !state.unlockedFlames.includes(enemy.rewards.firstClearFlame)) {
        const flame = SWORD_FLAMES[enemy.rewards.firstClearFlame];
        state.unlockedFlames.push(flame.id);
        state.flameLevels[flame.id] = 1;
        if (!state.equippedFlame) state.equippedFlame = flame.id;
        notices.push(`🔥 首通奇遇！收服太古剑火【${flame.name}】！`);
      }
      if (enemy.rewards.firstClearItem && ITEMS[enemy.rewards.firstClearItem]) {
        state.inventory[enemy.rewards.firstClearItem] = (state.inventory[enemy.rewards.firstClearItem] ?? 0) + 1;
        notices.push(`获得首通秘宝【${ITEMS[enemy.rewards.firstClearItem].name}】！`);
      }
    }
    return { changed: true, notices };
  }

  const item = Object.hasOwn(ITEMS, action.id) ? ITEMS[action.id] : undefined;
  if (!item || !state.inventory[action.id]) return { changed: false };
  if (action.type === 'equip') {
    if (item.type === 'consumable') return { changed: false };
    state.equipped[item.type] = action.id;
    return { changed: true, notice: `已装备【${item.name}】` };
  }
  if (item.type !== 'consumable') return { changed: false };
  if (item.isGift) return { changed: false, notice: '请前往【红颜后宫】将此信物赠予心仪红颜' };
  const expGain = item.effect.exp ?? 0;
  state.inventory[action.id]--;
  if (state.inventory[action.id] <= 0) delete state.inventory[action.id];
  state.exp += expGain;
  return { changed: true, notice: `服用【${item.name}】，修为 +${expGain}！` };
}
