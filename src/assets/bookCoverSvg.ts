export function bookCoverSvg(): string {
  return `
    <svg viewBox="0 0 200 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="青云剑骨水墨封面">
      <defs>
        <linearGradient id="coverSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--svg-sky-top)" />
          <stop offset="100%" stop-color="var(--svg-sky-bot)" />
        </linearGradient>
        <radialGradient id="swordAura" cx="50%" cy="46%" r="44%">
          <stop offset="0%" stop-color="var(--accent-gold)" stop-opacity="0.45" />
          <stop offset="100%" stop-color="var(--accent-gold)" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="280" fill="url(#coverSky)" />
      <circle cx="150" cy="48" r="22" fill="var(--svg-moon)" opacity="0.88" />
      <circle cx="100" cy="135" r="78" fill="url(#swordAura)" />
      <!-- 远山层叠 -->
      <path d="M0 198 Q42 152 84 184 T168 164 L200 186 L200 280 L0 280 Z" fill="var(--svg-mountain-far)" opacity="0.85" />
      <path d="M0 220 Q56 176 112 206 T200 196 L200 280 L0 280 Z" fill="var(--svg-mountain-mid)" />
      <path d="M0 246 Q68 220 132 248 T200 232 L200 280 L0 280 Z" fill="var(--svg-mountain-near)" />
      <!-- 云雾 -->
      <ellipse cx="95" cy="208" rx="88" ry="12" fill="var(--svg-mist)" />
      <!-- 太古剑影 -->
      <g transform="translate(100,132)">
        <path d="M0 -88 L7 -68 L5 36 L-5 36 L-7 -68 Z" fill="var(--accent-gold)" opacity="0.92" />
        <path d="M0 -88 L0 36" stroke="#fff8e6" stroke-width="1.2" opacity="0.7" />
        <path d="M-24 36 Q0 28 24 36 L16 44 Q0 38 -16 44 Z" fill="var(--accent-gold)" />
        <rect x="-3.5" y="42" width="7" height="24" rx="2" fill="var(--accent-cinnabar)" />
        <circle cx="0" cy="70" r="5" fill="var(--accent-gold)" />
      </g>
      <!-- 垂直古风书名框与朱砂印 -->
      <rect x="14" y="16" width="24" height="82" rx="4" fill="var(--accent-cinnabar)" opacity="0.92" />
      <text x="26" y="37" text-anchor="middle" fill="#fff6eb" font-size="13" font-family="STKaiti, Kaiti SC, serif" font-weight="700">青</text>
      <text x="26" y="54" text-anchor="middle" fill="#fff6eb" font-size="13" font-family="STKaiti, Kaiti SC, serif" font-weight="700">云</text>
      <text x="26" y="71" text-anchor="middle" fill="#fff6eb" font-size="13" font-family="STKaiti, Kaiti SC, serif" font-weight="700">剑</text>
      <text x="26" y="88" text-anchor="middle" fill="#fff6eb" font-size="13" font-family="STKaiti, Kaiti SC, serif" font-weight="700">骨</text>
    </svg>
  `;
}
