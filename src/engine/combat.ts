import { ENEMIES, HEROINE_BONDS, SWORD_FLAMES } from '../content/cultivation';
import type { EnemyDef, EnemyIntentDef } from '../content/cultivation';
import { CHARACTERS, ITEMS } from '../content/catalog';
import { computedStats, knowsSkill } from './rpg';
import type { SaveV3 } from './types';

export interface CombatLogEntry {
  id: number;
  tone: 'player' | 'enemy' | 'break' | 'assist' | 'system';
  text: string;
}

export interface AssistUnit {
  characterId: string;
  charge: number;
  usedCount: number;
}

export interface BattleState {
  enemyId: string;
  enemy: EnemyDef;
  turn: number;
  status: 'ongoing' | 'victory' | 'defeat';
  nextLogId: number;
  lastBanner: string;
  consumedItems: Record<string, number>;
  player: {
    hp: number;
    maxHp: number;
    mp: number;
    maxMp: number;
    shield: number;
    intent: number;
    atk: number;
    def: number;
    crit: number;
    evadeCounter: boolean;
    guaranteedCrit: boolean;
    critBonusMult: number;
    atkBuffTurns: number;
    poison: number;
    flameId: string | null;
    flameLevel: number;
    itemUsesLeft: number;
  };
  enemyState: {
    hp: number;
    maxHp: number;
    shield: number;
    poise: number;
    maxPoise: number;
    phase: 1 | 2;
    intentIdx: number;
    stunned: number;
    vulnerable: number;
    weakened: number;
    burn: number;
    frost: number;
    defShred: number;
  };
  assists: AssistUnit[];
  skills: Record<string, number>;
  log: CombatLogEntry[];
}

export type BattleAction =
  | { type: 'basic' }
  | { type: 'skill'; skillId: 'draw_sword' | 'cloud_step' | 'frost_pierce' | 'valley_guard' }
  | { type: 'ultimate' }
  | { type: 'item'; itemId: string }
  | { type: 'assist'; characterId: string };

export const SKILL_COMBAT_META = {
  draw_sword: { name: '拔剑术·听风', mp: 20, role: '破招打断', desc: '敌方【蓄力】时直接打断并眩晕，造成 2.15× 暴击！' },
  cloud_step: { name: '流云步·反击', mp: 18, role: '闪避反刺', desc: '本回合减伤 65% 并自动反刺，大幅积攒剑意。' },
  frost_pierce: { name: '青霜破气刺', mp: 28, role: '穿盾破罡', desc: '无视护盾并击碎 3 层护体罡气，破罡触发易伤！' },
  valley_guard: { name: '回澜定脉剑', mp: 24, role: '清毒护脉', desc: '净化中毒、回复 22% 气血并凝起护盾，稳守反击。' },
} as const;

export function currentEnemyIntent(battle: BattleState): EnemyIntentDef {
  const list = battle.enemyState.phase === 2 ? battle.enemy.phase2Pattern : battle.enemy.pattern;
  return list[battle.enemyState.intentIdx % list.length];
}

function pushLog(battle: BattleState, tone: CombatLogEntry['tone'], text: string) {
  battle.log.push({ id: battle.nextLogId++, tone, text });
  if (battle.log.length > 24) battle.log.shift();
}

export function createBattle(state: SaveV3, enemyId: string): BattleState {
  const enemy = ENEMIES[enemyId];
  if (!enemy) throw new Error(`Unknown enemy: ${enemyId}`);
  const stats = computedStats(state);
  const flameId = state.equippedFlame && SWORD_FLAMES[state.equippedFlame] ? state.equippedFlame : null;
  const flameLevel = flameId ? Math.max(1, state.flameLevels[flameId] ?? 1) : 1;
  const assists: AssistUnit[] = state.assistTeam
    .filter((id) => state.unlockedCharacters.includes(id) && HEROINE_BONDS[id])
    .slice(0, 2)
    .map((characterId) => ({ characterId, charge: 55, usedCount: 0 }));

  const battle: BattleState = {
    enemyId,
    enemy,
    turn: 1,
    status: 'ongoing',
    nextLogId: 1,
    lastBanner: enemy.tacticHint,
    consumedItems: {},
    player: {
      hp: stats.maxHp,
      maxHp: stats.maxHp,
      mp: stats.maxMp,
      maxMp: stats.maxMp,
      shield: 0,
      intent: Math.min(40, Math.round(state.rage * 0.4)),
      atk: stats.atk,
      def: stats.def,
      crit: stats.crit,
      evadeCounter: false,
      guaranteedCrit: false,
      critBonusMult: 0,
      atkBuffTurns: 0,
      poison: 0,
      flameId,
      flameLevel,
      itemUsesLeft: 3,
    },
    enemyState: {
      hp: enemy.maxHp,
      maxHp: enemy.maxHp,
      shield: 0,
      poise: enemy.maxPoise,
      maxPoise: enemy.maxPoise,
      phase: 1,
      intentIdx: 0,
      stunned: 0,
      vulnerable: 0,
      weakened: 0,
      burn: 0,
      frost: 0,
      defShred: 0,
    },
    assists,
    skills: { ...state.skills },
    log: [],
  };

  pushLog(battle, 'system', `⚔️ 遭遇【${enemy.name}】（${enemy.realmLabel}）！${enemy.tacticHint}`);
  return battle;
}

function effectivePlayerAtk(battle: BattleState): number {
  let atk = battle.player.atk;
  if (battle.player.atkBuffTurns > 0) atk *= 1.35;
  const flame = battle.player.flameId ? SWORD_FLAMES[battle.player.flameId] : null;
  if (flame?.id === 'jiuyou_flame' && battle.player.hp <= battle.player.maxHp * 0.45) {
    atk *= 1.25;
  }
  return Math.round(atk);
}

function gainIntent(battle: BattleState, base: number) {
  const flame = battle.player.flameId ? SWORD_FLAMES[battle.player.flameId] : null;
  const mult = flame?.id === 'jiuyou_flame' && battle.player.hp <= battle.player.maxHp * 0.45 ? 2 : 1;
  battle.player.intent = Math.min(100, battle.player.intent + base * mult);
}

function dealDamageToEnemy(
  battle: BattleState,
  opts: {
    mult: number;
    poiseDamage: number;
    ignoreShield?: boolean;
    forceCrit?: boolean;
    bonusCritMult?: number;
    label: string;
    rng: () => number;
  },
) {
  const es = battle.enemyState;
  const p = battle.player;
  const flame = p.flameId ? SWORD_FLAMES[p.flameId] : null;
  const flameScale = 1 + (p.flameLevel - 1) * 0.12;
  const effectiveDef = Math.round(battle.enemy.def * (es.defShred > 0 ? 0.65 : 1));
  const raw = Math.max(8, effectivePlayerAtk(battle) * opts.mult - effectiveDef * 0.55);

  const isCrit = opts.forceCrit || p.guaranteedCrit || opts.rng() < p.crit;
  let dmg = raw * (isCrit ? 1.55 + (opts.bonusCritMult ?? 0) + p.critBonusMult : 1);
  if (es.vulnerable > 0) dmg *= 1.4;
  if (flame?.shieldBreakMult && (es.shield > 0 || es.vulnerable > 0)) {
    dmg *= 1 + flame.shieldBreakMult;
  }
  p.guaranteedCrit = false;
  p.critBonusMult = 0;

  let finalDmg = Math.max(6, Math.round(dmg));
  const hadShield = es.shield > 0;
  let shieldAbsorbed = 0;
  if (es.shield > 0 && !opts.ignoreShield) {
    shieldAbsorbed = Math.min(es.shield, finalDmg);
    es.shield -= shieldAbsorbed;
    finalDmg -= shieldAbsorbed;
  }
  es.hp = Math.max(0, es.hp - finalDmg);

  const poiseHit = opts.poiseDamage + (p.atkBuffTurns > 0 ? 1 : 0);
  if (poiseHit > 0 && es.poise > 0) {
    es.poise = Math.max(0, es.poise - poiseHit);
    if (es.poise === 0) {
      es.vulnerable = Math.max(es.vulnerable, 2);
      es.shield = 0;
      battle.lastBanner = '💥 护体罡气击碎！敌方护盾崩解，陷入【易伤】2 回合！';
      pushLog(battle, 'break', `💥 罡气崩碎！【${battle.enemy.name}】门户大开，2 回合承伤 +40%！`);
    }
  }

  // Flame passives
  if (flame?.burnDamage) {
    const burnVal = Math.round(flame.burnDamage * flameScale);
    es.burn = Math.max(es.burn, burnVal);
  }
  if (flame?.frostReduce) {
    es.frost = Math.max(es.frost, 2);
    p.shield += Math.round(p.maxHp * 0.05);
  }
  if (flame?.lifestealPct && isCrit && finalDmg > 0) {
    const heal = Math.max(4, Math.round(finalDmg * flame.lifestealPct));
    p.hp = Math.min(p.maxHp, p.hp + heal);
    pushLog(battle, 'assist', `🔥 【九幽魔焰】暴击噬血，回复 ${heal} 点气血！`);
  }

  const critTag = isCrit ? '【暴击】' : '';
  const shieldNote = shieldAbsorbed > 0 ? `（破盾 ${shieldAbsorbed}）` : opts.ignoreShield && hadShield ? '（穿盾直伤）' : '';
  pushLog(battle, 'player', `⚔️ ${opts.label}${critTag}造成 ${finalDmg} 点伤害${shieldNote}！`);

  // Check phase 2 transition
  if (es.hp > 0 && es.phase === 1 && es.hp <= es.maxHp * battle.enemy.phase2Threshold) {
    es.phase = 2;
    es.intentIdx = 0;
    es.poise = es.maxPoise;
    battle.lastBanner = `💢 二阶段暴走！${battle.enemy.phase2Quote}`;
    pushLog(battle, 'enemy', `💢 ${battle.enemy.phase2Quote}`);
  }
}

function endOfEnemyTurn(battle: BattleState, rng: () => number) {
  const es = battle.enemyState;
  const p = battle.player;

  if (es.hp <= 0) {
    battle.status = 'victory';
    battle.lastBanner = `✦ 剑斩【${battle.enemy.name}】，大获全胜！`;
    pushLog(battle, 'system', `✦ 胜负已分！【${battle.enemy.name}】败退，战利品已备妥。`);
    return;
  }

  // Enemy burn tick
  if (es.burn > 0) {
    const burnDmg = es.burn;
    es.hp = Math.max(0, es.hp - burnDmg);
    pushLog(battle, 'break', `🔥 青莲异火灼烧【${battle.enemy.name}】，造成 ${burnDmg} 点真伤！`);
    es.burn = Math.max(0, Math.round(es.burn * 0.7) - 2);
    if (es.hp <= 0) {
      battle.status = 'victory';
      battle.lastBanner = `✦ 异火焚敌，斩杀【${battle.enemy.name}】！`;
      pushLog(battle, 'system', `✦ 【${battle.enemy.name}】在异火中倒下！`);
      return;
    }
  }

  // Enemy action
  const intent = currentEnemyIntent(battle);
  if (es.stunned > 0) {
    es.stunned--;
    pushLog(battle, 'break', `⚡ 【${battle.enemy.name}】处于眩晕/冰封状态，无法出手！`);
  } else {
    let enemyAtk = battle.enemy.atk * intent.mult;
    if (es.weakened > 0) enemyAtk *= 0.7;
    if (es.frost > 0) enemyAtk *= 0.8;
    let dmg = Math.max(6, Math.round(enemyAtk - p.def * 0.6));

    if (p.evadeCounter) {
      dmg = Math.max(3, Math.round(dmg * 0.35));
      pushLog(battle, 'player', `💨 《流云步》残影卸劲！承伤骤降 65%，并顺势回刺一剑！`);
    }

    let shieldUsed = 0;
    if (p.shield > 0) {
      shieldUsed = Math.min(p.shield, dmg);
      p.shield -= shieldUsed;
      dmg -= shieldUsed;
    }
    p.hp = Math.max(0, p.hp - dmg);

    if (intent.shield) {
      es.shield += intent.shield;
      pushLog(battle, 'enemy', `🛡️ 【${battle.enemy.name}】施展「${intent.name}」，凝起 ${intent.shield} 点护盾！`);
    }
    if (intent.poison && dmg > 0) {
      p.poison += intent.poison;
      pushLog(battle, 'enemy', `☠️ 【${battle.enemy.name}】「${intent.name}」造成 ${dmg} 伤害并附加剧毒(${intent.poison}/回合)！`);
    } else if (intent.healPct) {
      const vamp = Math.round(es.maxHp * intent.healPct);
      es.hp = Math.min(es.maxHp, es.hp + vamp);
      pushLog(battle, 'enemy', `🩸 【${battle.enemy.name}】「${intent.name}」造成 ${dmg} 伤害${shieldUsed ? `(护盾挡${shieldUsed})` : ''}并吸血 ${vamp}！`);
    } else {
      pushLog(battle, 'enemy', `💥 【${battle.enemy.name}】施展「${intent.name}」，造成 ${dmg} 点伤害${shieldUsed ? `（护盾抵消 ${shieldUsed}）` : ''}！`);
    }

    if (p.evadeCounter && p.hp > 0) {
      dealDamageToEnemy(battle, { mult: 1.05, poiseDamage: 1, label: '流云反刺', rng });
      if (es.hp <= 0) {
        battle.status = 'victory';
        battle.lastBanner = `✦ 反手一剑斩杀【${battle.enemy.name}】！`;
        return;
      }
    }

    // Charge assists on taking damage
    for (const unit of battle.assists) {
      unit.charge = Math.min(100, unit.charge + (dmg > 0 ? 18 : 10));
    }
  }

  // Player poison tick
  if (p.hp > 0 && p.poison > 0) {
    const pDmg = p.poison;
    p.hp = Math.max(0, p.hp - pDmg);
    p.poison = Math.max(0, p.poison - 4);
    pushLog(battle, 'enemy', `☠️ 毒煞攻心，气血流失 ${pDmg} 点！`);
  }

  if (p.hp <= 0) {
    battle.status = 'defeat';
    battle.lastBanner = '☠ 真气溃散，暂退调息！建议强化法宝、炼制丹药或调整红颜助战后再战。';
    pushLog(battle, 'system', '☠ 你力竭败退！可在太古剑匣强化武器、双修突破或备齐丹药后卷土重来。');
    return;
  }

  // Advance turn & tick durations
  p.evadeCounter = false;
  if (p.atkBuffTurns > 0) p.atkBuffTurns--;
  if (es.vulnerable > 0) es.vulnerable--;
  if (es.weakened > 0) es.weakened--;
  if (es.frost > 0) es.frost--;
  if (es.defShred > 0) es.defShred--;
  if (es.poise === 0 && es.vulnerable === 0) es.poise = es.maxPoise;

  es.intentIdx++;
  battle.turn++;
  p.mp = Math.min(p.maxMp, p.mp + 6);
  for (const unit of battle.assists) {
    unit.charge = Math.min(100, unit.charge + 24);
  }
}

export function stepBattle(previous: BattleState, action: BattleAction, state: SaveV3, rng: () => number = Math.random): BattleState {
  if (previous.status !== 'ongoing') return previous;
  const battle = structuredClone(previous);
  const p = battle.player;
  const es = battle.enemyState;

  if (action.type === 'item') {
    const item = ITEMS[action.itemId];
    const available = (state.inventory[action.itemId] ?? 0) - (battle.consumedItems[action.itemId] ?? 0);
    if (!item || item.type !== 'consumable' || !item.battleUsable || available <= 0 || p.itemUsesLeft <= 0) {
      return previous;
    }
    battle.consumedItems[action.itemId] = (battle.consumedItems[action.itemId] ?? 0) + 1;
    p.itemUsesLeft--;
    if (item.effect.healHp) {
      const heal = Math.round(p.maxHp * item.effect.healHp);
      p.hp = Math.min(p.maxHp, p.hp + heal);
      p.poison = Math.max(0, p.poison - 10);
      battle.lastBanner = `💊 服下【${item.name}】，回复 ${heal} 点气血！`;
      pushLog(battle, 'assist', `💊 服下【${item.name}】，气血 +${heal}，并逼出部分寒毒！`);
    }
    if (item.effect.restoreMp) {
      const mpGain = Math.round(p.maxMp * item.effect.restoreMp);
      p.mp = Math.min(p.maxMp, p.mp + mpGain);
      gainIntent(battle, 22);
      battle.lastBanner = `💊 服下【${item.name}】，灵力 +${mpGain}，剑意大涨！`;
      pushLog(battle, 'assist', `💊 服下【${item.name}】，回复 ${mpGain} 灵力并提振剑意！`);
    }
    if (item.effect.atkBuff) {
      p.atkBuffTurns = 3;
      battle.lastBanner = `🔥 服下【${item.name}】！3 回合剑道攻击 +35%，破罡 +1！`;
      pushLog(battle, 'assist', `🔥 【${item.name}】药力轰然炸开！3 回合攻击 +35% 且每次攻击额外破罡 +1！`);
    }
    return battle;
  }

  if (action.type === 'assist') {
    const unit = battle.assists.find((u) => u.characterId === action.characterId);
    const bond = HEROINE_BONDS[action.characterId];
    const char = CHARACTERS[action.characterId];
    if (!unit || !bond || !char || unit.charge < bond.assist.chargeCost) return previous;
    unit.charge = 0;
    unit.usedCount++;
    const assist = bond.assist;
    battle.lastBanner = `💖 ${char.name}援护·【${assist.skillName}】！`;
    pushLog(battle, 'assist', `💖 ${char.name}踏光援护：「${assist.voiceLine}」`);

    switch (assist.effectType) {
      case 'shield_cleanse': {
        const shield = Math.round(p.maxHp * 0.35);
        const heal = Math.round(p.maxHp * 0.25);
        p.shield += shield;
        p.hp = Math.min(p.maxHp, p.hp + heal);
        p.poison = 0;
        pushLog(battle, 'assist', `❄️ 【${assist.skillName}】净化全部剧毒，气血 +${heal}，寒冰护盾 +${shield}！`);
        break;
      }
      case 'break_crit': {
        es.poise = Math.max(0, es.poise - 2);
        if (es.poise === 0) {
          es.vulnerable = Math.max(es.vulnerable, 2);
          es.shield = 0;
        }
        p.guaranteedCrit = true;
        p.critBonusMult = 0.65;
        pushLog(battle, 'break', `⚡ 【${assist.skillName}】震碎 2 层罡气，下一剑必定暴击且增伤 65%！`);
        break;
      }
      case 'weaken_vuln': {
        es.weakened = Math.max(es.weakened, 2);
        es.vulnerable = Math.max(es.vulnerable, 2);
        pushLog(battle, 'assist', `🪶 【${assist.skillName}】敌方攻击 -30%、易伤 +40%（持续 2 回合）！`);
        break;
      }
      case 'burn_mp': {
        const burst = Math.round(p.atk * 1.35 + es.burn * 2);
        es.hp = Math.max(0, es.hp - burst);
        es.burn = Math.max(es.burn, 24);
        const mpGain = Math.round(p.maxMp * 0.45);
        p.mp = Math.min(p.maxMp, p.mp + mpGain);
        gainIntent(battle, 30);
        pushLog(battle, 'assist', `🔥 【${assist.skillName}】青莲丹火引爆造成 ${burst} 真伤，灵力 +${mpGain}，剑意 +30！`);
        break;
      }
      case 'freeze_frost': {
        es.stunned = Math.max(es.stunned, 1);
        es.frost = Math.max(es.frost, 2);
        pushLog(battle, 'break', `❄️ 【${assist.skillName}】绝对冰封！敌方本回合冻结无法行动！`);
        break;
      }
      case 'drain_shred': {
        const drainDmg = Math.round(p.atk * 1.45);
        es.hp = Math.max(0, es.hp - drainDmg);
        const heal = Math.round(drainDmg * 0.45);
        p.hp = Math.min(p.maxHp, p.hp + heal);
        es.defShred = Math.max(es.defShred, 3);
        pushLog(battle, 'assist', `☂️ 【${assist.skillName}】红伞嗜血造成 ${drainDmg} 伤害，回复 ${heal} 气血并削甲 3 回合！`);
        break;
      }
    }

    if (es.hp <= 0) {
      battle.status = 'victory';
      battle.lastBanner = `✦ 与${char.name}合击斩杀【${battle.enemy.name}】！`;
      pushLog(battle, 'system', `✦ 红颜合击绝杀！【${battle.enemy.name}】彻底败亡！`);
    }
    return battle;
  }

  // Turn-ending player combat actions
  if (action.type === 'basic') {
    const basicLvl = Math.max(1, state.skills.basic_sword ?? 1);
    const mult = 0.98 + (basicLvl - 1) * 0.08;
    p.mp = Math.min(p.maxMp, p.mp + 16);
    gainIntent(battle, 18);
    battle.lastBanner = '⚔️ 青云直刺，回灵聚剑意！';
    dealDamageToEnemy(battle, { mult, poiseDamage: 1, label: '青云剑斩', rng });
  } else if (action.type === 'ultimate') {
    if (p.intent < 100) return previous;
    p.intent = 0;
    const flame = p.flameId ? SWORD_FLAMES[p.flameId] : null;
    const mult = 2.75 + (flame?.id === 'taigu_thunder' ? 0.65 : 0.2);
    battle.lastBanner = `🌟 剑意圆满·【太古斩天剑】${flame ? `×${flame.name}` : ''}！`;
    dealDamageToEnemy(battle, {
      mult,
      poiseDamage: 3,
      ignoreShield: true,
      forceCrit: true,
      label: flame ? `太古斩天剑·${flame.name}` : '太古斩天剑',
      rng,
    });
  } else if (action.type === 'skill') {
    const meta = SKILL_COMBAT_META[action.skillId];
    if (!knowsSkill(state, action.skillId) || p.mp < meta.mp) return previous;
    p.mp -= meta.mp;
    const lvl = state.skills[action.skillId] ?? 1;
    const lvlBonus = (lvl - 1) * 0.1;
    const nextIntent = currentEnemyIntent(battle);

    if (action.skillId === 'draw_sword') {
      gainIntent(battle, 22);
      if (nextIntent.kind === 'charge' && es.stunned === 0) {
        const flame = p.flameId ? SWORD_FLAMES[p.flameId] : null;
        const thunderBonus = flame?.interruptBonus ?? 0;
        es.stunned = thunderBonus > 0 ? 2 : 1;
        battle.lastBanner = `⚡ 完美破招打断！敌方蓄力溃散，陷入眩晕${es.stunned}回合！`;
        pushLog(battle, 'break', `⚡ 听风辨位抢攻半息！一剑斩断【${nextIntent.name}】蓄力，敌方重创眩晕！`);
        dealDamageToEnemy(battle, {
          mult: 2.05 + lvlBonus + thunderBonus,
          poiseDamage: 2,
          forceCrit: true,
          label: '拔剑术·破招绝斩',
          rng,
        });
      } else {
        battle.lastBanner = '⚔️ 拔剑听风，疾掠斩击！';
        dealDamageToEnemy(battle, { mult: 1.25 + lvlBonus, poiseDamage: 1, label: '拔剑术·听风', rng });
      }
    } else if (action.skillId === 'cloud_step') {
      p.evadeCounter = true;
      gainIntent(battle, 26);
      battle.lastBanner = '💨 踏七星流云步！本回合减伤 65% 并准备反刺！';
      pushLog(battle, 'player', '💨 脚踏《流云步》凝出三道残影，准备卸劲反击！');
    } else if (action.skillId === 'frost_pierce') {
      gainIntent(battle, 24);
      const vsShield = es.shield > 0 ? 0.35 : 0;
      battle.lastBanner = '❄️ 《青霜破气刺》穿盾破罡！';
      dealDamageToEnemy(battle, {
        mult: 1.45 + lvlBonus + vsShield,
        poiseDamage: 3,
        ignoreShield: true,
        label: '青霜破气刺',
        rng,
      });
    } else if (action.skillId === 'valley_guard') {
      gainIntent(battle, 16);
      p.poison = 0;
      const heal = Math.round(p.maxHp * (0.22 + lvl * 0.02));
      const shield = Math.round(p.maxHp * (0.24 + lvl * 0.02));
      p.hp = Math.min(p.maxHp, p.hp + heal);
      p.shield += shield;
      battle.lastBanner = `🌊 《回澜定脉剑》清毒护脉！气血 +${heal}，护盾 +${shield}！`;
      pushLog(battle, 'player', `🌊 《回澜定脉剑》疏导暗伤，净化剧毒，回复 ${heal} 气血并凝起 ${shield} 护盾！`);
      dealDamageToEnemy(battle, { mult: 0.78 + lvlBonus * 0.5, poiseDamage: 1, label: '回澜剑波', rng });
    }
  }

  endOfEnemyTurn(battle, rng);
  return battle;
}
