import { bookCoverSvg } from '../assets/bookCoverSvg';
import { BOOK_META } from '../content/catalog';
import { chapters, currentChapter } from '../engine/reading';
import { currentRealm } from '../engine/rpg';
import type { SaveV3 } from '../engine/types';
import type { Theme } from '../storage';
import { Capsule, ChapterList, ProgressBar, SvgArt, themeLabels } from './common';

const cover = bookCoverSvg();
const nextTheme: Record<Theme, Theme> = { paper: 'sage', sage: 'ink', ink: 'paper' };

export function Bookshelf({ state, theme, onTheme, onOpen, onReset, onUrge }: {
  state: SaveV3; theme: Theme; onTheme: (value: Theme) => void;
  onOpen: (index: number) => void; onReset: () => void; onUrge: () => void;
}) {
  const teaser = BOOK_META.nextChapterTeaser;
  const displayedTheme = nextTheme[theme];
  return <section className="view active" aria-label="问道书斋首页">
    <header className="mp-topbar"><div className="mp-brand">
      <span className="vermilion-seal seal-sm">道</span><span className="mp-title">问道书斋</span><span className="mp-badge-beta">互动小说</span>
    </div><div className="mp-actions-right">
      <button className="pill-btn" type="button" onClick={() => onTheme(displayedTheme)} aria-label={`切换阅读主题：${themeLabels[displayedTheme]}`}>
        {themeLabels[displayedTheme]}
      </button><Capsule />
    </div></header>
    <main className="bookshelf-scroll">
      <article className="hero-book-card">
        <div className="hero-book-top">
          <SvgArt className="book-cover-frame" svg={cover} />
          <div className="hero-book-meta">
            <div className="book-status-row"><span className="status-pill live"><span className="pulse-dot" />连载中 · 已发布 {chapters.length} 章</span>
              <span className="update-red-dot">{state.completedChapters.length >= chapters.length ? '已追至最新' : '新章待读'}</span></div>
            <h1 className="book-title" tabIndex={-1} data-view-heading>{BOOK_META.title}</h1>
            <p className="book-author">作者：{BOOK_META.author} · {BOOK_META.genre}</p>
            <div className="book-tags">{BOOK_META.tags.map((tag) => <span className="book-tag" key={tag}>{tag}</span>)}</div>
            <div className="hero-progress-box"><div className="progress-text-row">
              <span>{state.started ? `当前境界：${currentRealm(state).name}${state.unlockedEndings.length ? ` · 第五章结局 ${state.unlockedEndings.length}/2` : ''}` : '当前修为：未踏仙途'}</span>
              <span>{state.completedChapters.length}/{chapters.length} 章</span></div>
              <ProgressBar value={Math.round(state.completedChapters.length / chapters.length * 100)} />
            </div>
          </div>
        </div>
        <p className="book-summary">{BOOK_META.summary}</p>
        <div className="hero-cta-row">
          <button className="btn-primary-xianxia" type="button" onClick={() => onOpen(state.currentChapterIndex)}>
            {state.started ? `继续翻阅 · 第${currentChapter(state).number}章` : '翻开书卷 · 开始第1章'}
          </button>
          <button className="btn-ghost-xianxia" type="button" onClick={onReset} title="重开本卷存档">重开</button>
        </div>
      </article>
      <section className="directory-section">
        <div className="section-header"><div className="section-title-wrap"><span className="title-ornament">❖</span><h2>连载目录</h2></div>
          <span className="section-sub">点击章节即刻翻阅</span></div>
        <ChapterList state={state} onOpen={onOpen}>
          <div className="chapter-item locked"><div className="chapter-item-main"><div className="chapter-item-title">{teaser.title}</div>
            <div className="chapter-item-sub">{teaser.statusText} · 已有 {state.urgeCount} 位道友催更</div></div>
            <button className="btn-urge" type="button" onClick={onUrge}>{state.hasUrged ? '已催更 +1' : `催更第 ${teaser.number} 章`}</button>
          </div>
        </ChapterList>
      </section>
    </main>
  </section>;
}
