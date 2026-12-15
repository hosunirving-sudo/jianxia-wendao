import { CHARACTERS, BOOK_META } from '../content/catalog';
import { ENEMIES } from '../content/cultivation';
import type { PortraitKey } from '../assets/portraits';
import { resolvePortrait } from '../engine/portraitProgress';
import { choiceClaim } from '../engine/rewards';
import { chapters } from '../engine/reading';
import { requirementMet } from '../engine/rpg';
import type { Chapter, SavedPage, SaveV3 } from '../engine/types';

interface Props {
  chapter: Chapter; page: SavedPage; state: SaveV3;
  onArt: (key: PortraitKey) => void; onChoose: (index: number) => void; onRewind: () => void;
  onStartBattle: (battleId: string) => void;
  onContinue: () => void; onReplay: () => void; onSwordBox: () => void;
  onUrge: () => void; onShelf: () => void;
}

export function ReaderPage(props: Props) {
  const { chapter, page } = props;
  const character = CHARACTERS[page.characterId ?? ''];
  const splashKey = page.portraitKey ?? character?.portraitKeys[0];
  const splash = splashKey && resolvePortrait(splashKey);
  const inline = page.inlinePortrait && resolvePortrait(page.inlinePortrait);
  return <>
    {page.pageType === 'splash' && character && splash ? <div className="splash-page-card">
      <img className="splash-page-img" data-portrait={splash.key} src={splash.src} alt={character.name} decoding="async" />
      <div className="splash-scrim">
        <div className="splash-title-row"><div className="splash-name-group">
          <span className="vermilion-seal seal-sm">{character.sealChar}</span><span className="splash-name">{character.name}</span>
        </div><span className="splash-role-pill">{page.portraitCaption || character.role}</span></div>
        <div className="splash-quote">{character.quote}</div>
        <div className="splash-footer-row"><button type="button" className="btn-zoom-portrait" onClick={() => props.onArt(splash.key)}>🔍 高清赏图</button>
          <span>轻点右侧继续翻阅 ›</span></div>
      </div>
    </div> : <>
      {page.isChapterOpener && <div className="chapter-opener"><h1 className="chapter-opener-title">{chapter.title}</h1><p className="chapter-opener-sub">{chapter.subtitle}</p></div>}
      {page.annotation && <div className="page-annotation">{page.annotation}</div>}
      {inline && <button type="button" className="inline-portrait-card" onClick={() => props.onArt(inline.key)}>
        <img className="inline-portrait-img" data-portrait={inline.key} src={inline.src} alt={inline.character.name} decoding="async" />
        <span className="inline-portrait-fade"><span className="portrait-caption">{page.portraitCaption || inline.character.name}</span><span>点击赏图 ›</span></span>
      </button>}
      {page.paragraphs.map((paragraph, index) => typeof paragraph === 'string'
        ? <p className="book-para" key={index}>{paragraph}</p>
        : <div className={`book-${paragraph.type}`} key={index}>{paragraph.text}</div>)}
    </>}
    <PageEnd {...props} />
  </>;
}

function PageEnd({ chapter, page, state, onChoose, onRewind, onStartBattle, onContinue, onReplay, onSwordBox, onUrge, onShelf }: Props) {
  const { end } = page;
  if (end?.type === 'battle') {
    const enemy = ENEMIES[end.battleId];
    const cleared = state.currentPageIndex + 1 < state.bookPages.length;
    return <div className="page-end-box story-battle-box" data-no-turn>
      <div className="page-end-title">⚔️ {enemy ? `${enemy.name}（${enemy.realmLabel}）` : '硬核强敌对决'}</div>
      <div className="page-end-desc">
        {enemy?.tacticHint}
        {cleared && <><br /><strong className="text-gold">✓ 此战已胜，向右翻页继续后续剧情（亦可再次挑战磨砺剑法）。</strong></>}
      </div>
      <div className="page-end-actions wrap">
        <button className="btn-primary-xianxia" type="button" onClick={() => onStartBattle(end.battleId)}>
          {end.buttonLabel || `⚔️ 拔剑迎战 · ${enemy?.name ?? '强敌'}`}
        </button>
        <button className="btn-ghost-xianxia" type="button" onClick={onSwordBox}>📦 战前整备（炼器/炼丹/红颜助战）</button>
      </div>
    </div>;
  }
  if (end?.type === 'choice') {
    const resolved = page.choiceResolvedIndex;
    return <div className="inline-choice-wrap" data-no-turn>
      <div className="inline-choice-prompt">✦ {end.prompt}</div>
      {resolved === null && state.rewardClaims[choiceClaim(end.choiceId)] && <p className="muted-small">此处数值奖励已结算；重读仍可收录未获得的线索、功法与装备。</p>}
      {end.options.map((option, index) => {
        const met = option.reqCheck ? requirementMet(state, option.reqCheck) : false;
        const tone = option.reqCheck ? (met ? 'crush' : '') : (option.danger ? 'danger' : '');
        const label = option.danger ? '险途 · 极危' : option.reqCheck ? (met ? option.reqCheck.metText : option.reqCheck.unmetText) : (option.tag ?? '抉择');
        return <button type="button" className={`inline-choice-btn${met ? ' special-ready' : ''}${resolved === index ? ' picked-history' : ''}`}
          key={index} disabled={resolved !== null} onClick={() => onChoose(index)}>
          <span className="choice-head-row"><span>{resolved === index ? '✓ ' : ''}{option.label}</span><span className={`choice-pill ${tone}`}>{label}</span></span>
          <span className="choice-sub-line">{option.sub}{resolved !== null && !option.danger ? `（${option.percent}% 道友之选）` : ''}</span>
        </button>;
      })}
    </div>;
  }
  if (end?.type === 'badEnd') return <div className="page-end-box bad-end" data-no-turn>
    <div className="page-end-title">☠ {end.title}</div><div className="page-end-desc">{end.desc}</div>
    <div className="page-end-actions"><button className="btn-primary-xianxia" type="button" onClick={onRewind}>↺ 催动太古剑匣 · 翻回前一页逆转命运</button></div>
  </div>;
  if (end?.type !== 'chapterEnd') return null;
  const hasNext = chapter.number < chapters.length;
  const teaser = BOOK_META.nextChapterTeaser;
  return <div className="page-end-box" data-no-turn>
    <div className="page-end-title">✦ {end.endingTitle || (hasNext ? `第${chapter.number}章 · 完` : '已追至最新连载')}</div>
    <div className="page-end-desc">
      {end.endingId && <><span className="ending-badge">已解锁第五章结局 {state.unlockedEndings.length} / 2</span><br /></>}
      {end.cliffhanger}
      {!hasNext && <><br /><strong className="text-gold">{teaser.title}</strong>（{teaser.statusText}）· {state.urgeCount} 人催更</>}
    </div>
    <div className="page-end-actions wrap">
      {hasNext && <button className="btn-primary-xianxia" type="button" onClick={onContinue}>翻入第{chapter.number + 1}章 ›</button>}
      {end.endingId && <button className="btn-ghost-xianxia" type="button" onClick={onReplay}>↺ 返回结局分岔{state.unlockedEndings.length < 2 ? ' · 解锁另一结局' : ' · 重温双结局'}</button>}
      <button className="btn-ghost-xianxia" type="button" onClick={onSwordBox}>灵玉突破/换装</button>
      {!hasNext && <><button className="btn-primary-xianxia" type="button" onClick={onUrge}>🔥 催更第 {teaser.number} 章</button>
        <button className="btn-ghost-xianxia" type="button" onClick={onShelf}>返回书架</button></>}
    </div>
  </div>;
}
