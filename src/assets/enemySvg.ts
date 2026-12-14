export function enemySvg(enemyKey: string): string {
  const glyphs: Record<string, { char: string; color: string; ring: string }> = {
    wanghu: { char: '虎', color: '#c94a38', ring: '#d8b36a' },
    shadowwolf: { char: '影', color: '#4ca992', ring: '#6b8cc7' },
    zhaotianba: { char: '霸', color: '#d8b36a', ring: '#c94a38' },
  };
  const g = glyphs[enemyKey] || glyphs.wanghu;
  return `
    <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <rect width="64" height="64" fill="var(--svg-sky-top)" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="${g.ring}" stroke-width="2" stroke-dasharray="5 3" opacity="0.8" />
      <circle cx="32" cy="32" r="19" fill="${g.color}" opacity="0.22" />
      <text x="32" y="40" text-anchor="middle" fill="${g.color}" font-size="26" font-family="STKaiti, Kaiti SC, serif" font-weight="700">${g.char}</text>
    </svg>
  `;
}
