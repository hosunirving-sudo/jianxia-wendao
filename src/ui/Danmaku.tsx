import { useEffect, useState } from 'react';
import { planDanmaku } from '../engine/danmaku';

export function Danmaku({ lines }: { lines: readonly string[] }) {
  const [items, setItems] = useState<ReturnType<typeof planDanmaku>>([]);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!motion.matches) setItems(planDanmaku(lines));
    const sync = () => setItems(motion.matches ? [] : planDanmaku(lines));
    motion.addEventListener('change', sync);
    return () => motion.removeEventListener('change', sync);
  }, [lines]);
  return <div className="danmaku-layer" aria-hidden="true">{items.map((item, index) =>
    <div key={index} className={`danmaku-item${item.gold ? ' gold' : ''}`}
      style={{ top: item.top, animationDelay: `${item.delay}ms`, animationDuration: `${item.duration}s` }}>{item.text}</div>
  )}</div>;
}
