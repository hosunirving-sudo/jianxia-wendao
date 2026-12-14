import { useState } from 'react';
import { CHARACTERS, HEROINE_ROSTER_ORDER, HEROINE_SILHOUETTES, ITEMS, RARITY_LABELS, SKILLS } from '../content/catalog';
import { heroineSilhouetteSvg } from '../assets/heroineSilhouetteSvg';
import { portraits } from '../assets/portraits';
import type { PortraitKey } from '../assets/portraits';
import { unlockedPortraits } from '../engine/portraitProgress';
import { collectedEvidence, EVIDENCE } from '../engine/evidence';
import { canBreakthrough, computedStats, currentRealm, hasBetterGear, heroineProgress, nextRealm } from '../engine/rpg';
import type { GameAction } from '../engine/game';
import type { Item, SaveV3 } from '../engine/types';
import { ProgressBar, SvgArt } from './common';
import { Drawer } from './Overlays';
import type { Art } from './Overlays';

type Tab = 'realm' | 'bag' | 'skills' | 'gallery';
const tabs: Record<Tab, string> = { realm: '境界修为', bag: '随身行囊', skills: '剑诀功法', gallery: '红颜录' };
interface Props { state: SaveV3; act: (action: GameAction) => void; onArt: (art: Art) => void; onClose: () => void }
type PanelProps = Omit<Props, 'onClose'>;

export function SwordBox({ state, act, onArt, onClose }: Props) {
  const [tab, setTab] = useState<Tab>('realm');
  const alerts = { realm: canBreakthrough(state), bag: hasBetterGear(state), skills: false, gallery: state.hasNewGalleryAlert };
  return <Drawer mark="匣" title="太古剑匣 · 林尘" closeLabel="收起" onClose={onClose}>
    <div className="sheet-tabs" role="group" aria-label="太古剑匣分类">{(Object.keys(tabs) as Tab[]).map((id) =>
      <button className={`sheet-tab-btn${tab === id ? ' active' : ''}`} type="button" aria-pressed={tab === id} key={id} onClick={() => {
        setTab(id);
        if (id === 'gallery') act({ type: 'clearGalleryAlert' });
      }}>{tabs[id]}{alerts[id] && <span className="tab-red-dot-inline" />}</button>)}</div>
    <div className="sheet-body" key={tab}>
      {tab === 'realm' && <RealmPanel state={state} act={act} onArt={onArt} />}
      {tab === 'bag' && <BagPanel state={state} act={act} />}
      {tab === 'skills' && <SkillsPanel state={state} act={act} />}
      {tab === 'gallery' && <GalleryPanel state={state} onArt={onArt} />}
    </div>
  </Drawer>;
}

function RealmPanel({ state, act, onArt }: PanelProps) {
  const realm = currentRealm(state);
  const next = nextRealm(state);
  const stats = computedStats(state);
  const ready = canBreakthrough(state);
  return <>
    <div className="protagonist-portrait-banner">
      <button type="button" className="portrait-thumb-button" onClick={() => onArt({ kind: 'portrait', key: 'linchen' })} aria-label="高清赏图：林尘">
        <img className="protagonist-thumb" src={portraits.linchen.src} alt="林尘" decoding="async" />
      </button>
      <div className="protagonist-banner-info"><div className="rpg-item-heading">
        <strong>林尘 · {realm.name}</strong><span className="num text-gold">修为 {state.exp}{next && `/${realm.expRequired}`}</span>
      </div><div className="realm-poetry">{realm.poetry}</div><div className="muted-small">点击左侧立绘可高清赏图</div></div>
    </div>
    <div className="rpg-card">{next
      ? <button className="btn-primary-xianxia wide" type="button" disabled={!ready} onClick={() => act({ type: 'breakthrough' })}>
        {ready ? `✦ 灵气圆满！突破至【${next.name}】` : `距【${next.name}】还需 ${Math.max(0, realm.expRequired - state.exp)} 修为`}</button>
      : <div className="realm-peak">已达当前连载境界上限</div>}</div>
    <div className="rpg-card"><div className="rpg-card-title"><span>人物属性</span><span className="num" style={{ fontSize: 12 }}>灵石 {state.spiritStones} · 声望 {state.reputation}</span></div>
      <div className="stats-grid">{([['气血上限', stats.maxHp], ['灵力上限', stats.maxMp], ['剑道攻击', stats.atk], ['护体防御', stats.def]] as const).map(([label, value]) =>
        <div className="stat-tile" key={label}><span>{label}</span><strong className="num">{value}</strong></div>)}</div>
    </div>
    <div className="rpg-card"><div className="rpg-card-title">法宝与羁绊</div>
      <div className="affinity-row"><span>主战法剑</span><strong>{ITEMS[state.equipped.weapon ?? '']?.name ?? '空'}</strong></div>
      <div className="affinity-row"><span>护体宝具</span><strong>{ITEMS[state.equipped.armor ?? '']?.name ?? '空'}</strong></div>
      <div className="affinity-row"><span>本命灵宝</span><strong className="text-gold">{ITEMS[state.equipped.relic ?? '']?.name ?? '尚未觉醒'}</strong></div>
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
  function row(item: Item) {
    const rarity = RARITY_LABELS[item.rarity];
    const consumable = item.type === 'consumable';
    const equipped = !consumable && state.equipped[item.type] === item.id;
    const count = state.inventory[item.id];
    const label = consumable ? '服用' : equipped ? '已装备' : '装备';
    return <div className="item-row" key={item.id}><div className="item-main">
      <div className="item-name-line"><span className="item-name">{item.name}</span><span className={`rarity-tag ${rarity.cls}`}>{rarity.label}</span>
        {count > 1 && <span className="num muted-small">×{count}</span>}</div><div className="item-desc">{item.desc}</div>
    </div><button className="btn-mini" type="button" aria-disabled={equipped} aria-label={`${label}：${item.name}`} onClick={() => {
      if (!equipped) act({ type: consumable ? 'use' : 'equip', id: item.id });
    }}>{label}</button></div>;
  }
  return <>
    <div className="rpg-card"><div className="rpg-card-title"><span>神兵法宝</span><span className="num" style={{ fontSize: 12 }}>灵石：{state.spiritStones}</span></div>
      {gear.length ? gear.map(row) : <div className="item-desc">暂无其他法宝</div>}</div>
    <div className="rpg-card"><div className="rpg-card-title">丹药灵散</div>{pills.length ? pills.map(row) : <div className="item-desc">暂无丹药</div>}</div>
  </>;
}

function SkillsPanel({ state, act }: Pick<PanelProps, 'state' | 'act'>) {
  return <div className="rpg-card"><div className="rpg-card-title"><span>已悟剑诀</span><span className="num" style={{ fontSize: 12 }}>可用灵石：{state.spiritStones}</span></div>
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
    })}</div>;
}

function GalleryPanel({ state, onArt }: Pick<PanelProps, 'state' | 'onArt'>) {
  const progress = heroineProgress(state);
  const [selected, setSelected] = useState<Partial<Record<string, PortraitKey>>>({});
  return <>
    <div className="heroine-achievement-card"><div className="ach-header-row">
      <span className="ach-title-main">红颜结缘 · 已解锁 <span className="num">{progress.count} / {progress.total}</span></span>
      <span className="muted-small">点剪影可窥探天机</span></div>
      <ProgressBar value={Math.round(progress.count / progress.total * 100)} />
      <div className="milestone-row">{progress.achievements.map((achievement) =>
        <span className={`milestone-pill${achievement.achieved ? ' achieved' : ''}`} key={achievement.id}>
          <span className="milestone-pill-name">{achievement.achieved ? '✦ ' : ''}{achievement.count}人·{achievement.title}</span>
          <span className="milestone-pill-reward">{achievement.rewardText}</span></span>)}</div>
    </div>
    <div className="gallery-grid">{HEROINE_ROSTER_ORDER.map((id) => {
      const character = CHARACTERS[id];
      const entry = character || HEROINE_SILHOUETTES[id];
      const variants = unlockedPortraits(state, id);
      const preferred = selected[id];
      const active = preferred && variants.includes(preferred) ? preferred : variants[0];
      const role = active && character.affinityKey
        ? `${character.role} · ${character.affinityLabel || '好感'} ${state.affinity[character.affinityKey] ?? 0}` : entry.role;
      return <div className="gallery-entry" key={id}>
        <button type="button" className={`gallery-card${active ? '' : ' silhouette'}`}
          onClick={() => onArt(active ? { key: active, kind: 'portrait' } : { id, kind: 'silhouette' })}>
          {active ? <img className="gallery-card-img" data-portrait={active} src={portraits[active].src} alt={entry.name} loading="lazy" decoding="async" />
            : <SvgArt svg={heroineSilhouetteSvg(entry.silhouetteKey ?? 'umbrella', `gallery-${id}`)} />}
          <span className="gallery-card-overlay"><span className="gallery-card-name">{!active && character ? '？？？' : entry.name}</span>
            <span className="gallery-card-sub">{role}</span>{!active && <span className="silhouette-clue-tag">{entry.unlockClue}</span>}
          </span>
        </button>
        {variants.length > 1 && <div className="gallery-variants" role="group" aria-label={`${entry.name} · 场景立绘`}>
          {variants.map((key) => <button type="button" key={key} className="btn-mini" aria-pressed={active === key}
            onClick={() => setSelected((previous) => ({ ...previous, [id]: key }))}>{portraits[key].label}</button>)}
        </div>}
      </div>;
    })}</div>
  </>;
}
