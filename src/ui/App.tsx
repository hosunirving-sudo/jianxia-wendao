import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { transition } from '../engine/game';
import type { GameAction } from '../engine/game';
import { chapters, currentChapter, currentPage } from '../engine/reading';
import type { Direction } from '../engine/types';
import { createPersistence, getBrowserStorage } from '../storage';
import type { FontSize, Theme } from '../storage';
import { Bookshelf } from './Bookshelf';
import { BattleModal } from './BattleModal';
import { Reader } from './Reader';
import { Catalog, ConfirmDialog, Lightbox, ToastLayer, Toasts } from './Overlays';
import type { Art, Confirmation, Notice } from './Overlays';
import { SwordBox } from './SwordBox';

type View = 'bookshelf' | 'reader';
type DrawerName = 'catalog' | 'swordbox';

export function App() {
  const [persistence] = useState(() => createPersistence(getBrowserStorage()));
  const [state, setState] = useState(persistence.load);
  const latest = useRef(state);
  const [theme, setTheme] = useState(persistence.theme);
  const [fontSize, setFontSize] = useState(persistence.fontSize);
  const [danmaku, setDanmaku] = useState(false);
  const [view, setView] = useState<View>('bookshelf');
  const [motion, setMotion] = useState<{ id: number; direction: Direction }>({ id: 0, direction: 'none' });
  const [drawer, setDrawer] = useState<DrawerName | null>(null);
  const [battleEnemyId, setBattleEnemyId] = useState<string | null>(null);
  const [art, setArt] = useState<Art | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const shell = useRef<HTMLDivElement>(null);
  const focusNextView = useRef(false);
  const timers = useRef(new Set<number>());
  const nextNotice = useRef(0);

  useLayoutEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useLayoutEffect(() => { document.documentElement.dataset.fontsize = fontSize; }, [fontSize]);
  useLayoutEffect(() => {
    if (focusNextView.current) {
      focusNextView.current = false;
      shell.current?.querySelector<HTMLElement>('[data-view-heading]')?.focus({ preventScroll: true });
    }
  }, [view]);
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const notify = useCallback((text: string) => {
    const id = nextNotice.current++;
    setNotices((current) => [...current, { id, text }]);
    const timeout = window.setTimeout(() => {
      timers.current.delete(timeout);
      setNotices((current) => current.filter((notice) => notice.id !== id));
    }, 2450);
    timers.current.add(timeout);
  }, []);

  const act = useCallback((action: GameAction) => {
    const previous = latest.current;
    const result = transition(previous, action);
    if (result.state !== previous) {
      latest.current = result.state;
      setState(result.state);
      if (!persistence.save(result.state)) notify('无法保存至此浏览器，本次进度仅保留在当前页面');
    }
    if (result.direction) {
      const direction = result.direction;
      setMotion((current) => ({ id: current.id + 1, direction }));
    }
    result.notices.forEach(notify);
  }, [persistence, notify]);

  function show(next: View) {
    setDrawer(null);
    if (view !== next) {
      focusNextView.current = true;
      setView(next);
    }
  }
  function enter(index: number, restart = false) {
    act({ type: restart ? 'restartChapter' : 'openChapter', index });
    show('reader');
  }
  function ask(title: string, text: string, label: string, accept: () => void) {
    setConfirmation({ title, text, label, accept: () => { setConfirmation(null); accept(); } });
  }
  function openChapter(index: number) {
    const current = latest.current;
    const chapter = chapters[index];
    if (!chapter) return;
    if (current.started && index !== current.currentChapterIndex) {
      const continueLater = currentPage(current)?.end?.type !== 'chapterEnd';
      const readBefore = current.completedChapters.includes(chapter.id);
      if (continueLater || readBefore) {
        ask('切换章节？', `将从头阅读「${chapter.shortTitle}」，覆盖当前章的阅读位置与分支；已结算的数值奖励不会重复发放。`,
          '确认切换', () => enter(index));
        return;
      }
    }
    enter(index);
  }
  function continueChapter() {
    const current = latest.current;
    const next = chapters[current.currentChapterIndex + 1];
    if (!next) return;
    const advance = () => act({ type: 'continueChapter' });
    if (current.completedChapters.includes(next.id)) {
      ask('切换章节？', `将从头阅读「${next.shortTitle}」，已结算的数值奖励不会重复发放。`, '确认切换', advance);
    } else advance();
  }
  function confirmRestart() {
    const index = latest.current.currentChapterIndex;
    ask('从头重读本章？', `将清除「${currentChapter(latest.current).shortTitle}」当前阅读位置与分支。修为、物品和已解锁内容会保留，已结算的数值奖励不会重复发放。`,
      '确认重读', () => enter(index, true));
  }
  function confirmReset() {
    ask('重置本卷存档？', '将清除阅读进度、修为、背包、红颜录与已解锁结局；纸色和字号不会改变。此操作不可撤销。',
      '确认重置', () => act({ type: 'reset' }));
  }
  function changeTheme(value: Theme) {
    setTheme(value);
    persistence.setTheme(value);
  }
  function changeFontSize(value: FontSize) {
    setFontSize(value);
    persistence.setFontSize(value);
  }

  const layer = confirmation ? 'confirm-overlay' : battleEnemyId ? 'battle-dialog' : art ? 'lightbox-dialog' : drawer ? 'drawer-dialog' : 'app';
  function startBattle(enemyId: string) {
    setDrawer(null);
    setBattleEnemyId(enemyId);
  }
  return <ToastLayer.Provider value={{ notices, layer }}>
    <div id="desktop-backdrop" aria-hidden="true" />
    <div id="app-shell" ref={shell}>
      {view === 'bookshelf' ? <Bookshelf state={state} theme={theme} onTheme={changeTheme}
        onOpen={openChapter} onReset={confirmReset} onUrge={() => act({ type: 'urge' })} /> :
        <Reader state={state} theme={theme} fontSize={fontSize} danmaku={danmaku} motion={motion}
          blocked={Boolean(drawer || art || confirmation || battleEnemyId)} act={act} onTheme={changeTheme} onFontSize={changeFontSize}
          onDanmaku={() => setDanmaku((enabled) => !enabled)} onArt={(key) => setArt({ key, kind: 'portrait' })}
          onStartBattle={startBattle}
          onSwordBox={() => setDrawer('swordbox')} onCatalog={() => setDrawer('catalog')} onShelf={() => show('bookshelf')}
          onContinue={continueChapter} onReplay={() => act({ type: 'revisitEndingFork' })} />}
      {drawer === 'catalog' && <Catalog state={state} onOpen={openChapter} onRestart={confirmRestart} onClose={() => setDrawer(null)} />}
      {drawer === 'swordbox' && <SwordBox state={state} act={act} onArt={setArt} onStartBattle={startBattle} onClose={() => setDrawer(null)} />}
      {battleEnemyId && <BattleModal enemyId={battleEnemyId} state={state} onFinish={(victory, consumedItems, openSwordBox) => {
        const id = battleEnemyId;
        setBattleEnemyId(null);
        act({ type: 'finishBattle', enemyId: id, victory, consumedItems });
        if (openSwordBox) setDrawer('swordbox');
      }} />}
      {art && <Lightbox art={art} state={state} onClose={() => setArt(null)} onUrge={() => { act({ type: 'urge' }); setArt(null); }} />}
      {confirmation && <ConfirmDialog confirmation={confirmation} onClose={() => setConfirmation(null)} />}
      {layer === 'app' && <Toasts notices={notices} />}
    </div>
  </ToastLayer.Provider>;
}
