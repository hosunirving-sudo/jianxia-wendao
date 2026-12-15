import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent, TouchEvent } from 'react';
import type { PortraitKey } from '../assets/portraits';
import { currentChapter, currentPage } from '../engine/reading';
import { canBreakthrough, currentRealm, hasBetterGear } from '../engine/rpg';
import type { GameAction } from '../engine/game';
import type { Direction, SaveV3 } from '../engine/types';
import { fontSizes, themes } from '../storage';
import type { FontSize, Theme } from '../storage';
import { Capsule, themeLabels } from './common';
import { Danmaku } from './Danmaku';
import { ReaderPage } from './ReaderPage';

export interface ReaderProps {
  state: SaveV3; motion: { id: number; direction: Direction }; blocked: boolean;
  theme: Theme; fontSize: FontSize; danmaku: boolean; act: (action: GameAction) => void;
  onTheme: (theme: Theme) => void; onFontSize: (size: FontSize) => void; onDanmaku: () => void;
  onArt: (key: PortraitKey) => void; onStartBattle: (battleId: string) => void;
  onCatalog: () => void; onSwordBox: () => void; onShelf: () => void;
  onContinue: () => void; onReplay: () => void;
}
const interaction = 'button, a, input, select, textarea, [data-no-turn], [contenteditable]';
const isInteractive = (target: EventTarget | null) => target instanceof Element && Boolean(target.closest(interaction));
const sizeLabels = { sm: 'A-', md: '标准', lg: 'A+' };

export function Reader(props: ReaderProps) {
  const { state, motion, blocked, act } = props;
  const viewport = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const ignoreTapUntil = useRef(0);
  const [menu, setMenu] = useState(false);
  const chapter = currentChapter(state);
  const page = currentPage(state);
  const realm = currentRealm(state);
  const alert = canBreakthrough(state) || hasBetterGear(state) || state.hasNewGalleryAlert;

  useLayoutEffect(() => {
    if (viewport.current) viewport.current.scrollTop = 0;
    setMenu(false);
    // Page transitions, not RPG updates (equipment/consumables/skills), reset scroll.
  }, [motion.id]);
  function turn(type: 'next' | 'prev') {
    setMenu(false);
    act({ type });
  }
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (blocked || event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey) return;
      if (event.key === 'Escape') {
        setMenu(false);
        return;
      }
      if (isInteractive(event.target)) return;
      if (event.key === 'ArrowRight' || event.code === 'Space') {
        event.preventDefault(); turn('next');
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault(); turn('prev');
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  function tap(event: MouseEvent<HTMLElement>) {
    if (blocked || isInteractive(event.target) || performance.now() < ignoreTapUntil.current) return;
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - left) / width;
    if (x < 0.35) turn('prev');
    else if (x > 0.65) turn('next');
    else setMenu((open) => !open);
  }
  function startTouch(event: TouchEvent) {
    ignoreTapUntil.current = 0; // A new physical touch is not the prior swipe's synthetic click.
    touch.current = event.touches.length === 1 && !isInteractive(event.target)
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  }
  function endTouch(event: TouchEvent) {
    const start = touch.current;
    touch.current = null;
    if (!start || blocked || event.changedTouches.length !== 1 || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      ignoreTapUntil.current = performance.now() + 350;
      turn(dx < 0 ? 'next' : 'prev');
    }
  }
  if (!page) return null;
  return <section className="view active" aria-label="沉浸翻页阅读">
    <header className="reader-header-line" aria-live="polite">
      <span className="reader-meta-left" data-view-heading tabIndex={-1}>{chapter.shortTitle}</span>
      <span className="reader-meta-right">{page.location}</span>
    </header>
    {props.danmaku && page.danmaku && <Danmaku key={motion.id} lines={page.danmaku} />}
    <main ref={viewport} id="reader-viewport" className="reader-viewport" onClick={tap} onTouchStart={startTouch}
      onTouchEnd={endTouch} onTouchCancel={() => { touch.current = null; }}>
      <article key={motion.id} className={`reader-page${motion.direction !== 'none' ? ` turn-${motion.direction}` : ''}`}>
        <ReaderPage chapter={chapter} page={page} state={state} onArt={props.onArt}
          onChoose={(index) => { setMenu(false); act({ type: 'choose', index }); }}
          onStartBattle={(battleId) => { setMenu(false); props.onStartBattle(battleId); }}
          onRewind={() => act({ type: 'rewind' })} onContinue={props.onContinue} onReplay={props.onReplay}
          onSwordBox={props.onSwordBox} onUrge={() => act({ type: 'urge' })} onShelf={props.onShelf} />
      </article>
    </main>
    <footer className="reader-footer-line"><span className="reader-meta-left">林尘 · {realm.name}</span>
      <span className="reader-meta-right num" aria-live="polite">第 {state.currentPageIndex + 1} / {state.bookPages.length} 页</span></footer>
    <button className={`spirit-orb${alert ? ' has-alert' : ''}`} type="button" aria-label="开启太古剑匣面板" title="太古剑匣（境界/行囊/功法）" onClick={props.onSwordBox}>
      <span className="orb-inner">玉</span>{alert && <span className="orb-alert-dot" />}
    </button>
    <button type="button" className="reader-menu-trigger" onClick={() => setMenu((open) => !open)} aria-expanded={menu}>阅读菜单</button>
    {menu && <>
      <div className="reader-menu-bar top"><div className="menu-top-left">
        <button className="icon-nav-btn" type="button" onClick={props.onShelf}>‹ 书架</button><span className="menu-ch-name">{chapter.shortTitle}</span>
      </div><div className="menu-top-right"><button className={`pill-btn${props.danmaku ? ' active' : ''}`} type="button"
        onClick={props.onDanmaku} aria-pressed={props.danmaku}>弹幕{props.danmaku ? '开' : '关'}</button><Capsule compact /></div></div>
      <div className="reader-menu-bar bottom"><div className="menu-control-row">
        <span className="menu-label">字号</span><div className="seg-group">{fontSizes.map((size) =>
          <button key={size} className={`seg-btn${props.fontSize === size ? ' active' : ''}`} type="button" aria-pressed={props.fontSize === size} onClick={() => props.onFontSize(size)}>{sizeLabels[size]}</button>)}</div>
        <span className="menu-label">纸色</span><div className="theme-swatches">{themes.map((theme) =>
          <button key={theme} className={`swatch-btn${props.theme === theme ? ' active' : ''}`} type="button" aria-pressed={props.theme === theme} onClick={() => props.onTheme(theme)}>{themeLabels[theme]}</button>)}</div>
      </div><div className="menu-action-row">
        <button className="menu-action-btn" type="button" onClick={props.onCatalog}>📖 目录</button>
        <button className="menu-action-btn gold" type="button" onClick={props.onSwordBox}>✦ 太古剑匣</button>
        <button className="menu-action-btn" type="button" onClick={() => turn('prev')}>‹ 上一页</button>
        <button className="menu-action-btn" type="button" onClick={() => turn('next')}>下一页 ›</button>
      </div></div>
    </>}
  </section>;
}
