import { useState } from 'react';
import { CHARACTERS, HEROINE_ROSTER_ORDER, HEROINE_SILHOUETTES, ITEMS, RARITY_LABELS, SKILLS } from '../content/catalog';
import {
  ALCHEMY_RECIPES,
  ENEMIES,
  HEROINE_BONDS,
  MATERIALS,
  SHURA_EVENTS,
  SWORD_FLAMES,
  TRIAL_ORDER,
  affinityTierFor,
} from '../content/cultivation';
import { heroineSilhouetteSvg } from '../assets/heroineSilhouetteSvg';
import { portraits } from '../assets/portraits';
import type { PortraitKey } from '../assets/portraits';
import { unlockedPortraits } from '../engine/portraitProgress';
import { collectedEvidence, EVIDENCE } from '../engine/evidence';
import {
  MAX_ENHANCE_LEVEL,
  MAX_FLAME_LEVEL,
  availableShuraEvents,
  canBreakthrough,
  computedStats,
  currentRealm,
  enhancedItemBonus,
  flameUpgradeCost,
  gearEnhanceCost,
  hasBetterGear,
  heroineProgress,
  nextRealm,
} from '../engine/rpg';
import type { GameAction } from '../engine/game';
import type { Item, SaveV3 } from '../engine/types';
import { ProgressBar, SvgArt } from './common';
import { Drawer } from './Overlays';
import type { Art } from './Overlays';

type Tab = 'realm' | 'bag' | 'skills' | 'trials' | 'gallery';
const tabs: Record<Tab, string> = {
  realm: '境界修为',
  bag: '随身行囊',
  skills: '剑诀功法',
  trials: '秘境试炼',
  gallery: '红颜录',
};

interface Props {
  state: SaveV3;
  act: (action: GameAction) => void;
  onArt: (art: Art) => void;
  onStartBattle: (enemyId: string) => void;
  onClose: () => void;
}
type PanelProps = Omit<Props, 'onClose'>;

export function SwordBox({ state, act, onArt, onStartBattle, onClose }: Props) {
  const [tab, setTab] = useState<Tab>('realm');
  const unclaimedShura = availableShuraEvents(state).some((ev) => !state.unlockedBondEvents.includes(ev.id));
  const alerts: Record<Tab, boolean> = {
    realm: canBreakthrough(state),
    bag: hasBetterGear(state),
    skills: false,
    trials: false,
    gallery: state.hasNewGalleryAlert || unclaimedShura,
  };
  return <Drawer mark="匣" title="太古剑匣 · 林尘" closeLabel="收起" onClose={onClose}>
    <div className="sheet-tabs scrollable" role="group" aria-label="太古剑匣分类">{(Object.keys(tabs) as Tab[]).map((id) =>
      <button className={`sheet-tab-btn${tab === id ? ' active' : ''}`} type="button" aria-pressed={tab === id} key={id} onClick={() => {
        setTab(id);
        if (id === 'gallery') act({ type: 'clearGalleryAlert' });
      }}>{tabs[id]}{alerts[id] && <span className="tab-red-dot-inline" />}</button>)}</div>
    <div className="sheet-body" key={tab}>
      {tab === 'realm' && <RealmPanel state={state} act={act} onArt={onArt} />}
      {tab === 'bag' && <BagPanel state={state} act={act} />}
      {tab === 'skills' && <SkillsPanel state={state} act={act} />}
      {tab === 'trials' && <TrialsPanel state={state} onStartBattle={onStartBattle} />}
      {tab === 'gallery' && <GalleryPanel state={state} act={act} onArt={onArt} />}
    </div>
  </Drawer>;
}

function RealmPanel({ state, act, onArt }: Pick<PanelProps, 'state' | 'act' | 'onArt'>) {
  const realm = currentRealm(state);
  const next = nextRealm(state);
  const stats = computedStats(state);
  const ready = canBreakthrough(state);
  const flame = state.equippedFlame ? SWORD_FLAMES[state.equippedFlame] : null;
  const needPill = Boolean(next?.tribulation) && !(state.inventory.zhuji_pill > 0) && state.reputation < 160;
  return <>
    <div className="protagonist-portrait-banner">
      <button type="button" className="portrait-thumb-button" onClick={() => onArt({ kind: 'portrait', key: 'linchen' })} aria-label="高清赏图：林尘">
        <img className="protagonist-thumb" src={portraits.linchen.src} alt="林尘" decoding="async" />
      </button>
      <div className="protagonist-banner-info"><div className="rpg-item-heading">
        <strong>林尘 · {realm.name}</strong><span className="num text-gold">修为 {state.exp}{next && `/${realm.expRequired}`}</span>
      </div><div className="realm-poetry">{realm.poetry}</div><div className="muted-small">点击左侧立绘可高清赏图</div></div>
    </div>
    <div className="rpg-card">
      {next
        ? <button className="btn-primary-xianxia wide" type="button" disabled={!ready} onClick={() => act({ type: 'breakthrough' })}>
          {ready
            ? (next.tribulation ? `⚡ 渡劫飞升！突破至【${next.name}】` : `✦ 灵气圆满！突破至【${next.name}】`)
            : `距【${next.name}】还需 ${Math.max(0, realm.expRequired - state.exp)} 修为`}</button>
        : <div className="realm-peak">已臻金丹剑骨极境</div>}
      {needPill && <div className="muted-small" style={{ marginTop: 6 }}>⚡ 渡劫提示：跨越大境界需【九转筑基圣丹】（随身行囊→丹房炼制）或声望 ≥ 160。</div>}
      <button
        className="btn-ghost-xianxia wide"
        type="button"
        style={{ marginTop: 8 }}
        disabled={state.spiritStones < 15}
        onClick={() => act({ type: 'meditate' })}
      >
        🧘 洞府闭关吐纳（耗 15 灵石 → 修为 +{36 + state.realmIndex * 6} · 剑意 +12）
      </button>
    </div>
    <div className="rpg-card"><div className="rpg-card-title"><span>人物属性</span><span className="num" style={{ fontSize: 12 }}>灵石 {state.spiritStones} · 声望 {state.reputation}</span></div>
      <div className="stats-grid">{([
        ['气血上限', stats.maxHp],
        ['灵力上限', stats.maxMp],
        ['剑道攻击', stats.atk],
        ['护体防御', stats.def],
      ] as const).map(([label, value]) =>
        <div className="stat-tile" key={label}><span>{label}</span><strong className="num">{value}</strong></div>)}</div>
      <div className="muted-small" style={{ marginTop: 6 }}>会心暴击：{Math.round(stats.crit * 100)}% · 助战红颜：{state.assistTeam.map((id) => CHARACTERS[id]?.name).filter(Boolean).join('、') || '未编排'}</div>
    </div>
    <div className="rpg-card"><div className="rpg-card-title">法宝、异火与羁绊</div>
      <div className="affinity-row"><span>主战法剑</span><strong>{ITEMS[state.equipped.weapon ?? '']?.name ?? '空'}{(state.enhancements[state.equipped.weapon ?? ''] ?? 0) > 0 ? ` +${state.enhancements[state.equipped.weapon!]}` : ''}</strong></div>
      <div className="affinity-row"><span>护体宝具</span><strong>{ITEMS[state.equipped.armor ?? '']?.name ?? '空'}{(state.enhancements[state.equipped.armor ?? ''] ?? 0) > 0 ? ` +${state.enhancements[state.equipped.armor!]}` : ''}</strong></div>
      <div className="affinity-row"><span>本命灵宝</span><strong className="text-gold">{ITEMS[state.equipped.relic ?? '']?.name ?? '尚未觉醒'}</strong></div>
      <div className="affinity-row"><span>附锋异火</span><strong className="text-gold">{flame ? `${flame.name} (Lv.${state.flameLevels[flame.id] ?? 1})` : '尚未收服'}</strong></div>
      <div className="affinity-row"><span>苏清雪 · 陆苍穹</span><strong className="num">好感 {state.affinity.suqingxue} / 赏识 {state.affinity.elderlu}</strong></div>
    </div>
    <div className="rpg-card"><div className="rpg-card-title">断魂谷 · 证据簿</div>
      <div className="item-desc">{collectedEvidence(state).map((key) => EVIDENCE[key]).join(' · ') || '尚未搜集到线索'}</div></div>
  </>;
}

function BagPanel({ state, act }: Pick<PanelProps, 'state' | 'act'>) {
  const items = Object.keys(state.inventory).map((id) => ITEMS[id]).filter((item) => item && state.inventory[item.id] > 0);
  const gear = items.filter((item) => item.type !== 'consumable');
  const pills = items.filter((item) => item.type === 'consumable');

  function gearRow(item: Item) {
    if (item.type === 'consumable') return null;
    const rarity = RARITY_LABELS[item.rarity];
    const equipped = state.equipped[item.type] === item.id;
    const lvl = state.enhancements[item.id] ?? 0;
    const cost = gearEnhanceCost(lvl);
    const bonus = enhancedItemBonus(item.id, lvl);
    const canForge = lvl < MAX_ENHANCE_LEVEL && state.spiritStones >= cost.spiritStones && (state.materials.xuantie ?? 0) >= cost.xuantie;
    const label = equipped ? '已装备' : '装备';
    return <div className="item-row" key={item.id}><div className="item-main">
      <div className="item-name-line">
        <span className="item-name">{item.name}{lvl > 0 ? ` +${lvl}` : ''}</span>
        <span className={`rarity-tag ${rarity.cls}`}>{rarity.label}</span>
      </div>
      <div className="item-desc">
        {item.desc}
        <br />
        <span className="num">
          {bonus.atk > 0 ? `攻+${bonus.atk} ` : ''}
          {bonus.def > 0 ? `防+${bonus.def} ` : ''}
          {bonus.hp > 0 ? `血+${bonus.hp} ` : ''}
          {bonus.mp > 0 ? `灵+${bonus.mp} ` : ''}
          {bonus.crit > 0 ? `暴+${Math.round(bonus.crit * 100)}%` : ''}
        </span>
      </div>
    </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <button className="btn-mini" type="button" aria-disabled={equipped} aria-label={`${label}：${item.name}`} onClick={() => {
          if (!equipped) act({ type: 'equip', id: item.id });
        }}>{label}</button>
        <button className="btn-mini" type="button" disabled={!canForge} onClick={() => act({ type: 'enhanceGear', id: item.id })}>
          {lvl >= MAX_ENHANCE_LEVEL ? '满阶' : `淬炼(${cost.spiritStones}石/${cost.xuantie}铁)`}
        </button>
      </div>
    </div>;
  }

  function pillRow(item: Item) {
    if (item.type !== 'consumable') return null;
    const rarity = RARITY_LABELS[item.rarity];
    const count = state.inventory[item.id];
    const label = item.isGift ? '红颜赠礼' : '服用';
    return <div className="item-row" key={item.id}><div className="item-main">
      <div className="item-name-line"><span className="item-name">{item.name}</span><span className={`rarity-tag ${rarity.cls}`}>{rarity.label}</span>
        {count > 1 && <span className="num muted-small">×{count}</span>}</div><div className="item-desc">{item.desc}</div>
    </div><button className="btn-mini" type="button" disabled={Boolean(item.isGift)} aria-label={`${label}：${item.name}`} onClick={() => {
      if (!item.isGift) act({ type: 'use', id: item.id });
    }}>{label}</button></div>;
  }

  return <>
    <div className="rpg-card">
      <div className="rpg-card-title"><span>灵材储藏</span><span className="num" style={{ fontSize: 12 }}>灵石：{state.spiritStones}</span></div>
      <div className="material-chips">
        {Object.values(MATERIALS).map((mat) => (
          <span className="material-chip" key={mat.id}>{mat.name} <strong className="num">×{state.materials[mat.id] ?? 0}</strong></span>
        ))}
      </div>
    </div>
    <div className="rpg-card"><div className="rpg-card-title"><span>神兵法宝 · 炼器强化</span><span className="muted-small">强化可大幅提升硬核战力</span></div>
      {gear.length ? gear.map(gearRow) : <div className="item-desc">暂无其他法宝</div>}</div>
    <div className="rpg-card"><div className="rpg-card-title">丹药灵散</div>{pills.length ? pills.map(pillRow) : <div className="item-desc">暂无丹药</div>}</div>
    <div className="rpg-card">
      <div className="rpg-card-title"><span>🔥 丹房炼丹炉</span><span className="muted-small">战备丹药/筑基圣丹/红颜香囊</span></div>
      {ALCHEMY_RECIPES.map((recipe) => {
        const rarity = RARITY_LABELS[recipe.rarity];
        const matOk = Object.entries(recipe.materials).every(([id, need]) => (state.materials[id] ?? 0) >= need);
        const canCraft = state.spiritStones >= recipe.spiritStones && matOk;
        const reqText = `${recipe.spiritStones}灵石 · ` + Object.entries(recipe.materials)
          .map(([id, need]) => `${MATERIALS[id]?.name ?? id}×${need}`).join(' + ');
        return <div className="item-row" key={recipe.id}><div className="item-main">
          <div className="item-name-line"><span className="item-name">{recipe.name}</span><span className={`rarity-tag ${rarity.cls}`}>{rarity.label}</span></div>
          <div className="item-desc">{recipe.desc}<br /><span className="muted-small">耗材：{reqText}</span></div>
        </div><button className="btn-mini" type="button" disabled={!canCraft} onClick={() => act({ type: 'craftPill', id: recipe.id })}>炼制</button></div>;
      })}
    </div>
  </>;
}

function SkillsPanel({ state, act }: Pick<PanelProps, 'state' | 'act'>) {
  return <>
    <div className="rpg-card"><div className="rpg-card-title"><span>已悟剑诀</span><span className="num" style={{ fontSize: 12 }}>可用灵石：{state.spiritStones}</span></div>
      {Object.entries(state.skills).map(([id, level]) => {
        const skill = SKILLS[id];
        if (!skill) return null;
        const max = level >= skill.maxLevel;
        const cost = skill.upgradeBaseCost * level;
        return <div key={id} className="item-row"><div className="item-main"><div className="item-name-line">
          <span className="item-name">{skill.name}</span><span className="rarity-tag rarity-xuan">Lv.{level}/{skill.maxLevel}</span></div>
          <div className="item-desc">{skill.desc}</div></div>
          <button className="btn-mini" type="button" disabled={max || state.spiritStones < cost} onClick={() => act({ type: 'upgrade', id })}>
            {max ? '满级' : `研习 (${cost}灵石)`}</button></div>;
      })}</div>

    <div className="rpg-card">
      <div className="rpg-card-title"><span>🔥 太古剑火 · 异火剑灵图鉴</span><span className="num" style={{ fontSize: 12 }}>火种残片 ×{state.materials.flame_shard ?? 0}</span></div>
      {Object.values(SWORD_FLAMES).map((flame) => {
        const unlocked = state.unlockedFlames.includes(flame.id);
        const equipped = state.equippedFlame === flame.id;
        const lvl = state.flameLevels[flame.id] ?? 1;
        const upCost = flameUpgradeCost(lvl);
        const canUp = unlocked && lvl < MAX_FLAME_LEVEL && state.spiritStones >= upCost.spiritStones && (state.materials.flame_shard ?? 0) >= upCost.flame_shard;
        const rarity = RARITY_LABELS[flame.rarity];
        return <div key={flame.id} className="item-row flame-card" style={{ borderLeftColor: flame.color }}>
          <div className="item-main">
            <div className="item-name-line">
              <span className="item-name">{flame.name}</span>
              <span className={`rarity-tag ${rarity.cls}`}>{flame.element}</span>
              {unlocked && <span className="num muted-small">Lv.{lvl}</span>}
            </div>
            <div className="item-desc">
              {unlocked ? `${flame.passiveName}：${flame.desc}` : `未收服 · ${flame.unlockHint}`}
            </div>
          </div>
          {unlocked ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <button className="btn-mini" type="button" disabled={equipped} onClick={() => act({ type: 'equipFlame', id: flame.id })}>
                {equipped ? '已附锋' : '附锋'}
              </button>
              <button className="btn-mini" type="button" disabled={!canUp} onClick={() => act({ type: 'upgradeFlame', id: flame.id })}>
                {lvl >= MAX_FLAME_LEVEL ? '极境' : `蕴养(${upCost.flame_shard}片)`}
              </button>
            </div>
          ) : <span className="muted-small">未解锁</span>}
        </div>;
      })}
    </div>
  </>;
}

function TrialsPanel({ state, onStartBattle }: Pick<PanelProps, 'state' | 'onStartBattle'>) {
  return <>
    <div className="rpg-card">
      <div className="rpg-card-title"><span>⚔️ 秘境试炼 · 硬核刷宝</span><span className="muted-small">已破 {state.clearedTrials.length}/{TRIAL_ORDER.length} 关</span></div>
      <div className="item-desc">硬核回合策略副本！观察敌方下回合意图：蓄力时用《拔剑术·听风》破招打断，开盾时用《青霜破气刺》穿盾破罡，战前记得强化兵器、炼丹并编排红颜助战！</div>
    </div>
    {TRIAL_ORDER.map((enemyId) => {
      const enemy = ENEMIES[enemyId];
      const cleared = state.clearedTrials.includes(enemyId);
      const lootText = Object.entries(enemy.rewards.materials).map(([id, qty]) => `${MATERIALS[id]?.name ?? id}×${qty}`).join(' · ');
      return <div className="rpg-card" key={enemyId}>
        <div className="rpg-card-title">
          <span>{enemy.title} · {enemy.name}</span>
          <span className="rarity-tag rarity-xuan">{enemy.realmLabel}</span>
        </div>
        <div className="item-desc" style={{ marginBottom: 6 }}>
          {enemy.tacticHint}
          <br />
          <span className="muted-small">掉落：修为+{enemy.rewards.exp} · 灵石+{enemy.rewards.spiritStones} · {lootText}</span>
          {enemy.rewards.firstClearFlame && (
            <><br /><strong className="text-gold">{cleared ? '✓ 已收服首通异火：' : '🔥 首通解锁异火：'}{SWORD_FLAMES[enemy.rewards.firstClearFlame].name}</strong></>
          )}
        </div>
        <button type="button" className="btn-primary-xianxia wide" onClick={() => onStartBattle(enemyId)}>
          ⚔️ 踏入秘境 · 迎战【{enemy.name}】
        </button>
      </div>;
    })}
  </>;
}

function GalleryPanel({ state, act, onArt }: Pick<PanelProps, 'state' | 'act' | 'onArt'>) {
  const progress = heroineProgress(state);
  const [selected, setSelected] = useState<Partial<Record<string, PortraitKey>>>({});
  const [focusedId, setFocusedId] = useState<string | null>(() => {
    const first = HEROINE_ROSTER_ORDER.find((id) => state.unlockedCharacters.includes(id) && HEROINE_BONDS[id]);
    return first ?? null;
  });
  const [sceneModal, setSceneModal] = useState<{ title: string; tag: string; paragraphs: string[] } | null>(null);

  const focusedChar = focusedId ? CHARACTERS[focusedId] : null;
  const focusedBond = focusedId ? HEROINE_BONDS[focusedId] : null;
  const focusedAff = focusedBond ? (state.affinity[focusedBond.affinityKey] ?? 0) : 0;
  const focusedTier = affinityTierFor(focusedAff);
  const readyShura = availableShuraEvents(state);

  function triggerDual(charId: string) {
    const bond = HEROINE_BONDS[charId];
    const char = CHARACTERS[charId];
    if (!bond || !char) return;
    const minReq = charId === 'liuruyan' ? 10 : 30;
    const aff = state.affinity[bond.affinityKey] ?? 0;
    if (aff >= minReq && state.spiritStones >= bond.dualCost) {
      const idx = (state.dualCultivateCount[charId] ?? 0) % bond.dualScenes.length;
      setSceneModal({
        title: `${char.name} · 灵力双修`,
        tag: '激情双修',
        paragraphs: [bond.dualScenes[idx]],
      });
    }
    act({ type: 'dualCultivate', id: charId });
  }

  return <>
    <div className="heroine-achievement-card"><div className="ach-header-row">
      <span className="ach-title-main">红颜后宫 · 已结缘 <span className="num">{progress.count} / {progress.total}</span></span>
      <span className="muted-small">助战 {state.assistTeam.length}/2 · 香囊 ×{state.inventory.love_gift ?? 0}</span></div>
      <ProgressBar value={Math.round(progress.count / progress.total * 100)} />
      <div className="milestone-row">{progress.achievements.map((achievement) =>
        <span className={`milestone-pill${achievement.achieved ? ' achieved' : ''}`} key={achievement.id}>
          <span className="milestone-pill-name">{achievement.achieved ? '✦ ' : ''}{achievement.count}人·{achievement.title}</span>
          <span className="milestone-pill-reward">{achievement.rewardText}</span></span>)}</div>
    </div>

    {/* 互动/双修/虐恋/修罗场剧情阅读框 */}
    {sceneModal && (
      <div className="harem-scene-box">
        <div className="rpg-card-title">
          <span>✦ {sceneModal.title}</span>
          <span className="shura-badge">{sceneModal.tag}</span>
        </div>
        {sceneModal.paragraphs.map((p, idx) => <p key={idx} style={{ margin: 0 }}>{p}</p>)}
        <button type="button" className="btn-mini" style={{ alignSelf: 'flex-end' }} onClick={() => setSceneModal(null)}>收起密谈</button>
      </div>
    )}

    {/* 选中红颜深度互动面板 */}
    {focusedChar && focusedBond && state.unlockedCharacters.includes(focusedChar.id) && (
      <div className="harem-detail-card">
        <div className="rpg-card-title">
          <span>💖 {focusedChar.name} · 【{focusedTier.name}】</span>
          <span className="num text-gold">{focusedChar.affinityLabel || '好感'} {focusedAff}</span>
        </div>
        <div className="item-desc">
          羁绊属性：攻+{focusedTier.atkBonus} · 血+{focusedTier.hpBonus} · 暴+{Math.round(focusedTier.critBonus * 100)}%
          <br />
          援护绝技【{focusedBond.assist.skillName}】：{focusedBond.assist.desc}
        </div>
        <div className="harem-action-row">
          <button
            type="button"
            className="btn-mini"
            onClick={() => act({ type: 'toggleAssist', id: focusedChar.id })}
          >
            {state.assistTeam.includes(focusedChar.id) ? '✓ 已上阵助战（卸下）' : '⚔️ 编入战斗助战'}
          </button>
          <button
            type="button"
            className="btn-mini"
            disabled={(state.inventory.love_gift ?? 0) <= 0}
            onClick={() => act({ type: 'giftHeroine', id: focusedChar.id })}
          >
            💝 赠香囊(+25好感)
          </button>
          <button
            type="button"
            className="btn-mini"
            onClick={() => triggerDual(focusedChar.id)}
          >
            💞 灵力双修({focusedBond.dualCost}灵石→+{focusedBond.dualExp}修为)
          </button>
        </div>
        {/* 专属心动/虐恋密谈 */}
        <div className="harem-action-row">
          {focusedBond.bondEvents.map((ev) => {
            const unlocked = focusedAff >= ev.minAffinity;
            return <button
              key={ev.id}
              type="button"
              className="btn-mini"
              disabled={!unlocked}
              onClick={() => setSceneModal({ title: ev.title, tag: ev.tag, paragraphs: ev.paragraphs })}
            >
              {unlocked ? `📖 ${ev.tag}·${ev.title}` : `🔒 ${ev.title}(需好感${ev.minAffinity})`}
            </button>;
          })}
        </div>
      </div>
    )}

    {/* 多女主修罗场触发区 */}
    <div className="rpg-card">
      <div className="rpg-card-title"><span>🔥 后宫修罗场事件</span><span className="num muted-small">已触发 {readyShura.length}/{SHURA_EVENTS.length}</span></div>
      {SHURA_EVENTS.map((ev) => {
        const ready = readyShura.some((item) => item.id === ev.id);
        const claimed = state.unlockedBondEvents.includes(ev.id);
        const names = ev.requiredHeroines.map((id) => CHARACTERS[id]?.name ?? id).join(' × ');
        return <div className="item-row" key={ev.id}>
          <div className="item-main">
            <div className="item-name-line">
              <span className="item-name">{ev.title}</span>
              <span className="shura-badge">{claimed ? '已阅' : ready ? '可触发' : '未达成'}</span>
            </div>
            <div className="item-desc">条件：{names} 双方好感均 ≥ {ev.minAffinityEach}（{ev.rewardText}）</div>
          </div>
          <button
            type="button"
            className="btn-mini"
            disabled={!ready}
            onClick={() => {
              setSceneModal({ title: ev.title, tag: '修罗场', paragraphs: ev.paragraphs });
              if (!claimed) act({ type: 'claimShura', id: ev.id });
            }}
          >
            {claimed ? '重温' : '触发'}
          </button>
        </div>;
      })}
    </div>

    {/* 红颜图鉴网格 */}
    <div className="gallery-grid">{HEROINE_ROSTER_ORDER.map((id) => {
      const character = CHARACTERS[id];
      const entry = character || HEROINE_SILHOUETTES[id];
      const isUnlocked = Boolean(character && state.unlockedCharacters.includes(id));
      const variants = unlockedPortraits(state, id);
      const preferred = selected[id];
      const active = preferred && variants.includes(preferred) ? preferred : variants[0];
      const role = isUnlocked && character.affinityKey
        ? `${character.role} · ${character.affinityLabel || '好感'} ${state.affinity[character.affinityKey] ?? 0}` : entry.role;
      const inAssist = state.assistTeam.includes(id);
      return <div className="gallery-entry" key={id}>
        <button type="button" className={`gallery-card${active ? '' : ' silhouette'}`}
          onClick={() => {
            if (isUnlocked && HEROINE_BONDS[id]) setFocusedId(id);
            onArt(active ? { key: active, kind: 'portrait' } : { id, kind: 'silhouette' });
          }}>
          {active ? <img className="gallery-card-img" data-portrait={active} src={portraits[active].src} alt={entry.name} loading="lazy" decoding="async" />
            : <SvgArt svg={heroineSilhouetteSvg(entry.silhouetteKey ?? 'umbrella', `gallery-${id}`)} />}
          <span className="gallery-card-overlay">
            <span className="gallery-card-name">
              {!isUnlocked && character ? '？？？' : entry.name}
              {inAssist ? ' ⚔️' : ''}
            </span>
            <span className="gallery-card-sub">{role}</span>
            {!isUnlocked && <span className="silhouette-clue-tag">{entry.unlockClue}</span>}
            {isUnlocked && !active && <span className="silhouette-clue-tag">已结缘 · 待换高清立绘</span>}
          </span>
        </button>
        <div className="gallery-variants" role="group" aria-label={`${entry.name} · 场景立绘`}>
          {isUnlocked && HEROINE_BONDS[id] && (
            <button type="button" className="btn-mini" aria-pressed={focusedId === id} onClick={() => setFocusedId(id)}>
              {focusedId === id ? '✓ 互动中' : '互动/双修'}
            </button>
          )}
          {variants.length > 1 && variants.map((key) => <button type="button" key={key} className="btn-mini" aria-pressed={active === key}
            onClick={() => setSelected((previous) => ({ ...previous, [id]: key }))}>{portraits[key].label}</button>)}
        </div>
      </div>;
    })}</div>
  </>;
}
