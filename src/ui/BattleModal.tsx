import { useEffect, useRef, useState } from 'react';
import { enemySvg } from '../assets/enemySvg';
import { CHARACTERS, ITEMS } from '../content/catalog';
import { HEROINE_BONDS, MATERIALS, SWORD_FLAMES } from '../content/cultivation';
import {
  SKILL_COMBAT_META,
  createBattle,
  currentEnemyIntent,
  stepBattle,
} from '../engine/combat';
import type { BattleAction, BattleState } from '../engine/combat';
import { knowsSkill } from '../engine/rpg';
import type { Counts, SaveV3 } from '../engine/types';
import { SvgArt } from './common';
import { Modal } from './Overlays';

interface Props {
  enemyId: string;
  state: SaveV3;
  onFinish: (victory: boolean, consumedItems: Counts, openSwordBox?: boolean) => void;
}

const BATTLE_SKILL_IDS = ['draw_sword', 'cloud_step', 'frost_pierce', 'valley_guard'] as const;
const BATTLE_PILL_IDS = ['heal_pill', 'mana_pill', 'baoyan_pill'] as const;

export function BattleModal({ enemyId, state, onFinish }: Props) {
  const [battle, setBattle] = useState<BattleState>(() => createBattle(state, enemyId));
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = logRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [battle.log.length]);

  const intent = currentEnemyIntent(battle);
  const { player: p, enemyState: es, enemy } = battle;
  const flame = p.flameId ? SWORD_FLAMES[p.flameId] : null;

  function act(action: BattleAction) {
    setBattle((current) => stepBattle(current, action, state));
  }

  function closeModal() {
    if (battle.status === 'victory') onFinish(true, battle.consumedItems);
    else onFinish(false, battle.consumedItems);
  }

  const enemyHpPct = Math.max(0, Math.round((es.hp / es.maxHp) * 100));
  const playerHpPct = Math.max(0, Math.round((p.hp / p.maxHp) * 100));
  const playerMpPct = Math.max(0, Math.round((p.mp / p.maxMp) * 100));
  const intentIsCharge = intent.kind === 'charge' && es.stunned === 0;
  const intentIsShield = intent.kind === 'shield' || es.shield > 0;

  return <Modal className="battle-dialog" label={`硬核剑道对决：${enemy.name}`} onClose={closeModal}>
    <div className="battle-sheet">
      <div className="battle-top-bar">
        <div>
          <div className="battle-title-line">
            <span className="vermilion-seal seal-xs">战</span>
            <strong>{enemy.title}</strong>
            <span className={`battle-phase-pill${es.phase === 2 ? ' enraged' : ''}`}>
              {es.phase === 2 ? '💢 二阶段暴走' : `第 ${battle.turn} 回合`}
            </span>
          </div>
        </div>
        <button type="button" className="sheet-close-btn" onClick={closeModal} data-first-focus>
          {battle.status === 'victory' ? '领奖收剑' : '暂退'}
        </button>
      </div>

      {/* 敌方状态卡 */}
      <div className={`battle-enemy-card${es.phase === 2 ? ' phase2' : ''}`}>
        <div className="battle-enemy-head">
          <SvgArt className="battle-enemy-avatar" svg={enemySvg(enemy.svgKey)} />
          <div className="battle-enemy-info">
            <div className="battle-name-row">
              <strong>{enemy.name}</strong>
              <span className="battle-realm-tag">{enemy.realmLabel}</span>
            </div>
            <div className="battle-bar-wrap">
              <div className="battle-bar-track hp">
                <div className="battle-bar-fill enemy-hp" style={{ width: `${enemyHpPct}%` }} />
                <span className="battle-bar-text num">气血 {es.hp} / {es.maxHp}{es.shield > 0 ? ` (+盾 ${es.shield})` : ''}</span>
              </div>
            </div>
            <div className="battle-poise-row">
              <span>护体罡气：</span>
              <span className="poise-pips" aria-label={`罡气 ${es.poise}/${es.maxPoise}`}>
                {Array.from({ length: es.maxPoise }, (_, i) => (
                  <span key={i} className={`poise-pip${i < es.poise ? ' full' : ''}`}>◆</span>
                ))}
              </span>
              {es.stunned > 0 && <span className="status-chip stun">⚡眩晕({es.stunned})</span>}
              {es.vulnerable > 0 && <span className="status-chip vuln">💔易伤({es.vulnerable})</span>}
              {es.weakened > 0 && <span className="status-chip weak">🪶削弱({es.weakened})</span>}
              {es.burn > 0 && <span className="status-chip burn">🔥灼烧({es.burn})</span>}
              {es.frost > 0 && <span className="status-chip frost">❄️霜蚀({es.frost})</span>}
              {es.defShred > 0 && <span className="status-chip vuln">🛡️破甲({es.defShred})</span>}
            </div>
          </div>
        </div>

        <div className={`battle-intent-box${intentIsCharge ? ' danger' : ''}`}>
          <span className="intent-badge">{es.stunned > 0 ? '⚡ 已打断/冻结' : intentIsCharge ? '⚠️ 高危蓄力' : '敌方意图'}</span>
          <div className="intent-body">
            <strong>{es.stunned > 0 ? '敌方陷入僵直，本回合无法出手！' : intent.name}</strong>
            <span>{es.stunned > 0 ? '抓住破绽全力倾泻剑招与绝学！' : intent.hint}</span>
          </div>
        </div>
      </div>

      {/* 战况提示与实时战报 */}
      <div className="battle-banner">{battle.lastBanner}</div>
      <div className="battle-log" ref={logRef} aria-live="polite">
        {battle.log.map((entry) => (
          <div key={entry.id} className={`battle-log-line tone-${entry.tone}`}>{entry.text}</div>
        ))}
      </div>

      {/* 己方林尘状态 */}
      <div className="battle-player-card">
        <div className="battle-player-head">
          <strong>林尘</strong>
          <div className="battle-player-tags">
            {flame && <span className="status-chip burn">🔥{flame.name}</span>}
            {p.atkBuffTurns > 0 && <span className="status-chip buff">⚔️爆炎({p.atkBuffTurns})</span>}
            {p.guaranteedCrit && <span className="status-chip buff">⚡下剑必暴</span>}
            {p.poison > 0 && <span className="status-chip poison">☠️毒煞({p.poison})</span>}
          </div>
        </div>
        <div className="battle-bars-triple">
          <div className="battle-bar-track hp">
            <div className="battle-bar-fill player-hp" style={{ width: `${playerHpPct}%` }} />
            <span className="battle-bar-text num">血 {p.hp}/{p.maxHp}{p.shield > 0 ? ` +盾${p.shield}` : ''}</span>
          </div>
          <div className="battle-bar-track mp">
            <div className="battle-bar-fill player-mp" style={{ width: `${playerMpPct}%` }} />
            <span className="battle-bar-text num">灵 {p.mp}/{p.maxMp}</span>
          </div>
          <div className="battle-bar-track intent">
            <div className="battle-bar-fill player-intent" style={{ width: `${p.intent}%` }} />
            <span className="battle-bar-text num">剑意 {p.intent}%</span>
          </div>
        </div>
      </div>

      {/* 操作区 / 结算区 */}
      {battle.status === 'ongoing' ? (
        <div className="battle-controls">
          <div className="battle-actions-grid">
            <button type="button" className="battle-btn basic" onClick={() => act({ type: 'basic' })}>
              <span className="b-head"><strong>⚔️ 青云剑斩</strong><span className="b-cost">+16灵</span></span>
              <span className="b-sub">普攻回灵 · 削1罡气 · 剑意+18</span>
            </button>

            <button
              type="button"
              className={`battle-btn ultimate${p.intent >= 100 ? ' ready' : ''}`}
              disabled={p.intent < 100}
              onClick={() => act({ type: 'ultimate' })}
            >
              <span className="b-head"><strong>🌟 太古斩天剑</strong><span className="b-cost">100剑意</span></span>
              <span className="b-sub">必暴穿盾绝杀 · 破3罡气 · 引动异火</span>
            </button>

            {BATTLE_SKILL_IDS.map((skillId) => {
              const learned = knowsSkill(state, skillId);
              const meta = SKILL_COMBAT_META[skillId];
              const canCast = learned && p.mp >= meta.mp;
              const recommended = (skillId === 'draw_sword' && intentIsCharge)
                || (skillId === 'frost_pierce' && intentIsShield)
                || (skillId === 'valley_guard' && p.poison > 0)
                || (skillId === 'cloud_step' && intent.kind === 'heavy');
              return <button
                type="button"
                key={skillId}
                className={`battle-btn skill${recommended && canCast ? ' recommended' : ''}`}
                disabled={!canCast}
                onClick={() => act({ type: 'skill', skillId })}
              >
                <span className="b-head">
                  <strong>{meta.name}</strong>
                  <span className="b-cost">{learned ? `${meta.mp}灵` : '未领悟'}</span>
                </span>
                <span className="b-sub">{recommended && canCast ? `✦ 推荐：${meta.role}！` : meta.role}</span>
              </button>;
            })}
          </div>

          <div className="battle-sub-row">
            {/* 红颜助战援护 */}
            <div className="battle-assist-strip">
              {battle.assists.length === 0 ? (
                <span className="muted-small">未编排红颜助战（可在【红颜后宫】上阵最多2位）</span>
              ) : battle.assists.map((unit) => {
                const char = CHARACTERS[unit.characterId];
                const bond = HEROINE_BONDS[unit.characterId];
                const ready = unit.charge >= bond.assist.chargeCost;
                return <button
                  type="button"
                  key={unit.characterId}
                  className={`battle-chip-btn assist${ready ? ' ready' : ''}`}
                  disabled={!ready}
                  onClick={() => act({ type: 'assist', characterId: unit.characterId })}
                >
                  💖 {char.name}·{bond.assist.skillName} ({unit.charge}%)
                </button>;
              })}
            </div>

            {/* 战中丹药 */}
            <div className="battle-pill-strip">
              <span className="muted-small">丹药({p.itemUsesLeft}/3):</span>
              {BATTLE_PILL_IDS.map((itemId) => {
                const left = (state.inventory[itemId] ?? 0) - (battle.consumedItems[itemId] ?? 0);
                if (left <= 0) return null;
                return <button
                  type="button"
                  key={itemId}
                  className="battle-chip-btn pill"
                  disabled={p.itemUsesLeft <= 0}
                  onClick={() => act({ type: 'item', itemId })}
                >
                  💊 {ITEMS[itemId].name}×{left}
                </button>;
              })}
            </div>
          </div>
        </div>
      ) : battle.status === 'victory' ? (
        <div className="battle-result victory">
          <div className="battle-result-title">✦ 剑斩强敌 · 大获全胜！</div>
          <div className="battle-loot-line">
            修为 +{enemy.rewards.exp} · 灵石 +{enemy.rewards.spiritStones}
            {Object.entries(enemy.rewards.materials).map(([id, qty]) => ` · ${MATERIALS[id]?.name ?? id}×${qty}`).join('')}
          </div>
          {enemy.rewards.firstClearFlame && !state.unlockedFlames.includes(enemy.rewards.firstClearFlame) && (
            <div className="battle-loot-flame">🔥 首通必得异火：【{SWORD_FLAMES[enemy.rewards.firstClearFlame].name}】</div>
          )}
          <button type="button" className="btn-primary-xianxia wide" onClick={() => onFinish(true, battle.consumedItems)}>
            ✦ 收剑入匣 · 领取战利品
          </button>
        </div>
      ) : (
        <div className="battle-result defeat">
          <div className="battle-result-title">☠ 真气溃散 · 惜败退场</div>
          <div className="battle-loot-line">{enemy.tacticHint}</div>
          <div className="page-end-actions wrap">
            <button type="button" className="btn-primary-xianxia" onClick={() => setBattle(createBattle(state, enemyId))}>
              ↺ 立即重战
            </button>
            <button type="button" className="btn-ghost-xianxia" onClick={() => onFinish(false, battle.consumedItems, true)}>
              📦 去剑匣强化 / 炼丹 / 编队
            </button>
          </div>
        </div>
      )}
    </div>
  </Modal>;
}
