import type { CSSProperties, ReactNode } from 'react';
import { chapters } from '../engine/reading';
import type { SaveV3 } from '../engine/types';

export const themeLabels = { paper: '宣纸', sage: '护眼', ink: '玄墨' };

export function Capsule({ compact = false }: { compact?: boolean }) {
  return <div className={`wx-capsule${compact ? ' compact' : ''}`} aria-hidden="true">
    <span className="wx-dots">•••</span><span className="wx-divider" /><span className="wx-circle">◎</span>
  </div>;
}

export function ProgressBar({ value }: { value: number }) {
  return <div className="progress-bar-track sm" role="progressbar" aria-label="完成进度" aria-valuenow={value}>
    <div className="progress-bar-fill gold" style={{ width: `${value}%` }} />
  </div>;
}

export function ChapterList({ state, onOpen, catalog = false, children }: {
  state: SaveV3; onOpen: (index: number) => void; catalog?: boolean; children?: ReactNode;
}) {
  return <div className={catalog ? 'chapter-list catalog-list' : 'chapter-list'}>
    {chapters.map((chapter, index) => {
      const current = state.started && index === state.currentChapterIndex;
      const done = state.completedChapters.includes(chapter.id);
      return <button className="chapter-item chapter-button" type="button" key={chapter.id} onClick={() => onOpen(index)}
        aria-current={current ? 'true' : undefined}>
        <span className="chapter-item-main"><span className="chapter-item-title">{chapter.title}</span>
          <span className="chapter-item-sub">{chapter.subtitle}</span></span>
        <span className={`chapter-badge ${current ? 'current' : done ? 'done' : 'new'}`}>
          {current ? (catalog ? '续读' : '在读') : done ? (catalog ? '已读' : '已读完') : catalog ? '阅读' : '点击翻阅'}
        </span>
      </button>;
    })}
    {children}
  </div>;
}

export function SvgArt({ svg, className }: { svg: string; className?: string }) {
  // The only raw markup in UI comes from in-repo SVG generators, never from saves/story.
  return <div className={className} dangerouslySetInnerHTML={{ __html: svg }} />;
}

export type Style = CSSProperties;
