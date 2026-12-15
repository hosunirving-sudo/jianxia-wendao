import { createContext, useContext, useId, useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { CHARACTERS, HEROINE_SILHOUETTES } from '../content/catalog';
import { heroineSilhouetteSvg } from '../assets/heroineSilhouetteSvg';
import type { PortraitKey } from '../assets/portraits';
import { resolvePortrait } from '../engine/portraitProgress';
import { currentRealm } from '../engine/rpg';
import type { SaveV3 } from '../engine/types';
import { ChapterList, SvgArt } from './common';

export type Art = { kind: 'portrait'; key: PortraitKey } | { kind: 'silhouette'; id: string };
export type Confirmation = { title: string; text: string; label: string; accept: () => void };
export type Notice = { id: number; text: string };
export const ToastLayer = createContext<{ notices: Notice[]; layer: string }>({ notices: [], layer: 'app' });

export function Modal({ className, label, children, onClose, describedBy }: {
  className: string; label: string; children: ReactNode; onClose: () => void; describedBy?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { notices, layer } = useContext(ToastLayer);
  useLayoutEffect(() => {
    const node = dialog.current!;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    node.showModal(); // Inert background, native focus trap and topmost Escape.
    node.querySelector<HTMLElement>('[data-first-focus]')?.focus({ preventScroll: true });
    return () => {
      node.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={dialog} className={`overlay-dialog ${className}`} aria-label={label} aria-describedby={describedBy}
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    {children}
    {layer === className && <Toasts notices={notices} />}
  </dialog>;
}

export function Drawer({ mark, title, closeLabel, children, onClose }: {
  mark: string; title: string; closeLabel: string; children: ReactNode; onClose: () => void;
}) {
  return <Modal className="drawer-dialog" label={title} onClose={onClose}>
    <div className="bottom-sheet">
      <div className="sheet-header"><div className="sheet-title-wrap"><span className="vermilion-seal seal-xs">{mark}</span><h3>{title}</h3></div>
        <button className="sheet-close-btn" type="button" onClick={onClose} data-first-focus>{closeLabel}</button></div>
      {children}
    </div>
  </Modal>;
}

export function Catalog({ state, onOpen, onRestart, onClose }: {
  state: SaveV3; onOpen: (index: number) => void; onRestart: () => void; onClose: () => void;
}) {
  return <Drawer mark="目" title="连载目录" closeLabel="关闭" onClose={onClose}>
    <div className="sheet-body"><ChapterList state={state} catalog onOpen={onOpen} />
      <button className="btn-ghost-xianxia" type="button" onClick={onRestart}>从头重读本章</button>
    </div>
  </Drawer>;
}

export function ConfirmDialog({ confirmation, onClose }: { confirmation: Confirmation; onClose: () => void }) {
  const desc = useId();
  return <Modal className="confirm-overlay" label={confirmation.title} onClose={onClose} describedBy={desc}>
    <div className="confirm-card">
      <h2>{confirmation.title}</h2><p id={desc}>{confirmation.text}</p>
      <div className="page-end-actions wrap"><button className="btn-ghost-xianxia" type="button" onClick={onClose} data-first-focus>取消</button>
        <button className="btn-primary-xianxia" type="button" onClick={confirmation.accept}>{confirmation.label}</button></div>
    </div>
  </Modal>;
}

export function Lightbox({ art, state, onClose, onUrge }: {
  art: Art; state: SaveV3; onClose: () => void; onUrge: () => void;
}) {
  const idPrefix = `lightbox-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const portrait = art.kind === 'portrait' ? resolvePortrait(art.key) : undefined;
  const silChar = art.kind === 'silhouette' ? CHARACTERS[art.id] : undefined;
  const unlockedNoArt = Boolean(silChar && state.unlockedCharacters.includes(silChar.id));
  const character = portrait?.character ?? (unlockedNoArt ? silChar : undefined);
  const entry = art.kind === 'silhouette' ? silChar ?? HEROINE_SILHOUETTES[art.id] : character;
  if (!entry) return null;
  return <Modal className="lightbox-dialog" label={portrait ? '高清人物立绘' : unlockedNoArt ? '红颜档案' : '红颜剪影预告'} onClose={onClose}>
    <div className="portrait-lightbox">
      <div className="lightbox-content">
        {portrait ? <img className="lightbox-img" data-portrait={portrait.key} src={portrait.src} alt={entry.name} decoding="async" />
          : <SvgArt className="lightbox-silhouette-wrap" svg={heroineSilhouetteSvg(entry.silhouetteKey ?? 'umbrella', idPrefix)} />}
        <div className="lightbox-meta">
          <div className="lightbox-head"><div className="splash-name-group"><span className="vermilion-seal seal-xs">{character ? character.sealChar : '缘'}</span>
            <span className="splash-name lightbox-name">{entry.name}</span>
            <span className="splash-role-pill">{character ? (character.affinityKey
              ? `${character.affinityLabel || '好感'} ${state.affinity[character.affinityKey] ?? 0}` : currentRealm(state).name) : entry.role}</span>
          </div><button className="sheet-close-btn" type="button" onClick={onClose} data-first-focus>关闭</button></div>
          <div className="lightbox-note">{portrait ? `${portrait.character.title} · ${portrait.label}` : unlockedNoArt ? `${character!.title} · 高清立绘待替换` : entry.unlockClue}</div>
          <div className="splash-quote">{character ? character.quote : entry.teaserQuote}</div>
          <p className="lightbox-bio">{character ? character.bio : `推进连载剧情与她正式结缘后，即可点亮高清立绘并激活红颜录属性加成（当前催更热度：${state.urgeCount}）。`}</p>
          {!portrait && !unlockedNoArt && <div className="page-end-actions"><button className="btn-primary-xianxia" type="button" onClick={onUrge}>🔥 催更解锁后续章节</button></div>}
        </div>
      </div>
    </div>
  </Modal>;
}

export function Toasts({ notices }: { notices: Notice[] }) {
  return <div className="toast-container" aria-live="polite" aria-atomic="false">{notices.map(({ id, text }) =>
    <div className="xianxia-toast" key={id}>{text}</div>)}</div>;
}
