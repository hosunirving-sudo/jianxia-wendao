import { HEROINE_ACHIEVEMENTS, HEROINE_ROSTER_ORDER, ITEMS, REALMS, SKILLS } from '../content/catalog';
import type { Effects, Equipment, ReqCheck, SaveV3 } from './types';

export const slots: (keyof Equipment)[] = ['weapon', 'armor', 'relic'];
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

export function computedStats(state: SaveV3) {
  const { maxHp, maxMp, atk, def, crit } = currentRealm(state);
  const stats = { maxHp, maxMp, atk, def, crit };
  for (const slot of slots) {
    const item = ITEMS[state.equipped[slot] ?? ''];
    if (!item || item.type === 'consumable') continue;
    stats.maxHp += item.hpBonus ?? 0;
    stats.maxMp += item.mpBonus ?? 0;
    stats.atk += item.atkBonus ?? 0;
    stats.def += item.defBonus ?? 0;
    stats.crit += item.critBonus ?? 0;
  }
  let multiplier = 1;
  for (const achievement of heroineProgress(state).achievements) {
    if (!achievement.achieved) continue;
    stats.atk += achievement.bonus.atk ?? 0;
    stats.crit += achievement.bonus.crit ?? 0;
    multiplier += achievement.bonus.allPct ?? 0;
  }
  for (const stat of ['maxHp', 'maxMp', 'atk', 'def'] as const) stats[stat] = Math.round(stats[stat] * multiplier);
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
  }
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
  for (const id of effects.unlockSkill ?? []) {
    if (!Object.hasOwn(SKILLS, id) || state.skills[id]) continue;
    state.skills[id] = 1;
    notices.push(`领悟《${SKILLS[id].name}》`);
  }
  for (const [npc, value] of Object.entries(effects.affinity ?? {})) state.affinity[npc] = (state.affinity[npc] ?? 0) + value;
  Object.assign(state.flags, effects.flags);
  return notices;
}

export type RpgAction = { type: 'breakthrough' } | { type: 'equip' | 'use' | 'upgrade'; id: string };
export function applyRpgAction(state: SaveV3, action: RpgAction): { changed: boolean; notice?: string } {
  if (action.type === 'breakthrough') {
    if (!canBreakthrough(state)) return { changed: false };
    state.exp -= currentRealm(state).expRequired;
    state.realmIndex++;
    return { changed: true, notice: `✦ 恭喜突破至【${currentRealm(state).name}】！` };
  }
  if (action.type === 'upgrade') {
    const skill = Object.hasOwn(SKILLS, action.id) ? SKILLS[action.id] : undefined;
    const level = state.skills[action.id];
    if (!skill || !level || level >= skill.maxLevel) return { changed: false, notice: '已臻化境' };
    const cost = skill.upgradeBaseCost * level;
    if (state.spiritStones < cost) return { changed: false, notice: `灵石不足（需要 ${cost} 灵石）` };
    state.spiritStones -= cost;
    state.skills[action.id]++;
    return { changed: true, notice: `《${skill.name}》精进至 Lv.${level + 1}！` };
  }
  const item = Object.hasOwn(ITEMS, action.id) ? ITEMS[action.id] : undefined;
  if (action.type === 'equip') {
    if (!item || item.type === 'consumable' || !state.inventory[item.id] || state.equipped[item.type] === item.id) return { changed: false };
    state.equipped[item.type] = item.id;
    return { changed: true, notice: `已装备【${item.name}】` };
  }
  if (!item || item.type !== 'consumable') return { changed: false, notice: '无法使用该物品' };
  if (!state.inventory[item.id]) return { changed: false, notice: '数量不足' };
  if (--state.inventory[item.id] === 0) delete state.inventory[item.id];
  state.exp += item.effect.exp;
  return { changed: true, notice: `服用【${item.name}】：修为 +${item.effect.exp}` };
}
