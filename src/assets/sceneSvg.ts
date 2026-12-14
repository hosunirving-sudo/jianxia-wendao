export function sceneSvg(sceneKey: string, idPrefix = 'scene'): string {
  const configs: Record<string, { moonX: number; moonR: number; accent: string; detail: string }> = {
    hall: {
      moonX: 320,
      moonR: 16,
      accent: 'var(--accent-cinnabar)',
      detail: `
        <path d="M120 88 L155 48 L245 48 L280 88 Z" fill="var(--svg-mountain-near)" opacity="0.9" />
        <path d="M145 48 L200 28 L255 48 Z" fill="var(--accent-gold)" opacity="0.45" />
        <line x1="168" y1="52" x2="168" y2="88" stroke="var(--accent-gold)" stroke-width="2" opacity="0.6" />
        <line x1="232" y1="52" x2="232" y2="88" stroke="var(--accent-gold)" stroke-width="2" opacity="0.6" />
      `,
    },
    cliff: {
      moonX: 78,
      moonR: 20,
      accent: 'var(--accent-gold)',
      detail: `
        <path d="M250 92 L292 24 L322 44 L360 18 L400 92 Z" fill="var(--svg-mountain-near)" />
        <path d="M304 12 L308 42 L300 42 Z" fill="var(--accent-gold)" opacity="0.85" />
        <ellipse cx="210" cy="70" rx="130" ry="12" fill="var(--svg-mist)" />
      `,
    },
    bamboo: {
      moonX: 335,
      moonR: 19,
      accent: 'var(--accent-jade)',
      detail: `
        <g stroke="var(--accent-jade)" stroke-width="2.4" opacity="0.55">
          <line x1="58" y1="92" x2="64" y2="8" />
          <line x1="88" y1="92" x2="82" y2="12" />
          <line x1="126" y1="92" x2="132" y2="18" />
          <line x1="276" y1="92" x2="270" y2="10" />
          <line x1="308" y1="92" x2="315" y2="20" />
        </g>
        <ellipse cx="200" cy="76" rx="160" ry="14" fill="var(--svg-mist)" />
      `,
    },
    arena: {
      moonX: 200,
      moonR: 24,
      accent: 'var(--accent-gold)',
      detail: `
        <rect x="85" y="68" width="230" height="24" rx="3" fill="var(--svg-mountain-near)" />
        <line x1="85" y1="68" x2="315" y2="68" stroke="var(--accent-gold)" stroke-width="1.5" opacity="0.7" />
        <path d="M196 14 L204 14 L201 66 L199 66 Z" fill="var(--accent-gold)" opacity="0.45" />
      `,
    },
  };
  const c = configs[sceneKey] || configs.hall;
  return `
    <svg viewBox="0 0 400 92" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="scBg_${idPrefix}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--svg-sky-top)" />
          <stop offset="100%" stop-color="var(--svg-sky-bot)" />
        </linearGradient>
      </defs>
      <rect width="400" height="92" fill="url(#scBg_${idPrefix})" />
      <circle cx="${c.moonX}" cy="28" r="${c.moonR}" fill="var(--svg-moon)" opacity="0.72" />
      <path d="M0 78 Q60 44 125 66 T260 52 T400 72 L400 92 L0 92 Z" fill="var(--svg-mountain-far)" opacity="0.75" />
      <path d="M0 84 Q85 56 170 76 T340 64 L400 80 L400 92 L0 92 Z" fill="var(--svg-mountain-mid)" opacity="0.85" />
      ${c.detail}
    </svg>
  `;
}
