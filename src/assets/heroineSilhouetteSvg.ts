export function heroineSilhouetteSvg(silhouetteKey: string, idPrefix: string): string {
  const poses: Record<string, string> = {
    umbrella: `
      <!-- 执油纸伞佳人立影 -->
      <path d="M44 64 Q90 30 136 64 L90 58 Z" fill="#0d0f13" />
      <line x1="90" y1="58" x2="86" y2="146" stroke="#0d0f13" stroke-width="2.5" />
      <circle cx="96" cy="84" r="11" fill="#0d0f13" />
      <path d="M84 96 Q96 92 108 98 L120 186 Q94 196 70 186 Z" fill="#0d0f13" />
      <path d="M106 106 Q130 128 134 156" stroke="#0d0f13" stroke-width="5" stroke-linecap="round" fill="none" />
    `,
    guqin: `
      <!-- 怀抱古琴仙子侧影 -->
      <circle cx="88" cy="70" r="12" fill="#0d0f13" />
      <path d="M78 60 Q92 50 100 66" fill="#0d0f13" />
      <path d="M74 84 Q90 80 104 88 L124 188 Q88 198 58 188 Z" fill="#0d0f13" />
      <path d="M48 124 L132 108 L134 118 L50 134 Z" fill="#171b22" stroke="#d4af68" stroke-width="0.9" stroke-opacity="0.55" />
    `,
    sword: `
      <!-- 御剑凌空飘带女剑修 -->
      <circle cx="90" cy="60" r="11.5" fill="#0d0f13" />
      <path d="M82 54 Q66 64 54 88" stroke="#0d0f13" stroke-width="4" fill="none" stroke-linecap="round" />
      <path d="M78 73 Q92 70 102 78 L116 154 L66 156 Z" fill="#0d0f13" />
      <path d="M62 84 Q42 110 38 148" stroke="#0d0f13" stroke-width="3.2" fill="none" stroke-linecap="round" />
      <path d="M104 84 Q128 106 144 134" stroke="#0d0f13" stroke-width="3.2" fill="none" stroke-linecap="round" />
      <path d="M36 168 L148 164 L142 170 L36 172 Z" fill="#151920" stroke="#d4af68" stroke-width="1" stroke-opacity="0.65" />
    `,
    fan: `
      <!-- 轻摇团扇剪影 -->
      <circle cx="90" cy="64" r="12" fill="#0d0f13" />
      <path d="M80 56 Q90 44 100 56" fill="#0d0f13" />
      <path d="M74 78 Q90 74 106 80 L122 188 L60 188 Z" fill="#0d0f13" />
      <circle cx="114" cy="106" r="17" fill="#14181f" stroke="#d4af68" stroke-width="1" stroke-opacity="0.5" />
      <line x1="114" y1="123" x2="114" y2="140" stroke="#d4af68" stroke-width="1.4" stroke-opacity="0.55" />
    `,
    fox: `
      <!-- 九尾狐影环绕女修 -->
      <path d="M40 162 Q22 112 52 84 Q46 124 62 156 Z" fill="#0d0f13" opacity="0.72" />
      <path d="M140 162 Q158 112 128 84 Q134 124 118 156 Z" fill="#0d0f13" opacity="0.72" />
      <path d="M56 170 Q38 134 58 110" stroke="#0d0f13" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.65" />
      <path d="M124 170 Q142 134 122 110" stroke="#0d0f13" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.65" />
      <circle cx="90" cy="68" r="11.5" fill="#0d0f13" />
      <polygon points="80,60 76,46 86,56" fill="#0d0f13" />
      <polygon points="100,60 104,46 94,56" fill="#0d0f13" />
      <path d="M76 82 Q90 78 104 84 L116 188 L64 188 Z" fill="#0d0f13" />
    `,
    veil: `
      <!-- 披纱飞天圣女剪影 -->
      <path d="M42 94 Q68 54 90 66 Q112 54 138 94 Q122 128 134 166" stroke="#0d0f13" stroke-width="4.5" fill="none" opacity="0.75" />
      <circle cx="90" cy="64" r="12" fill="#0d0f13" />
      <path d="M74 78 Q90 74 106 80 L118 188 L62 188 Z" fill="#0d0f13" />
      <circle cx="90" cy="64" r="24" fill="none" stroke="#d4af68" stroke-width="0.9" stroke-dasharray="4 3" stroke-opacity="0.55" />
    `,
    pill: `
      <!-- 双马尾古灵精怪丹童剪影 -->
      <circle cx="90" cy="72" r="12" fill="#0d0f13" />
      <circle cx="72" cy="68" r="7" fill="#0d0f13" />
      <circle cx="108" cy="68" r="7" fill="#0d0f13" />
      <path d="M68 74 Q58 98 62 118" stroke="#0d0f13" stroke-width="4.5" fill="none" stroke-linecap="round" />
      <path d="M112 74 Q122 98 118 118" stroke="#0d0f13" stroke-width="4.5" fill="none" stroke-linecap="round" />
      <path d="M74 86 Q90 82 106 86 L118 188 L62 188 Z" fill="#0d0f13" />
      <ellipse cx="124" cy="138" rx="9" ry="12" fill="#171b22" stroke="#d4af68" stroke-width="1" stroke-opacity="0.6" />
    `,
    lotus: `
      <!-- 莲台静坐女剑圣剪影 -->
      <circle cx="90" cy="68" r="11.5" fill="#0d0f13" />
      <path d="M80 58 Q90 46 100 58" fill="#0d0f13" />
      <path d="M74 82 Q90 78 106 84 L124 148 Q90 158 56 148 Z" fill="#0d0f13" />
      <path d="M44 162 Q68 144 90 156 Q112 144 136 162 Q112 178 90 170 Q68 178 44 162 Z" fill="#151920" stroke="#d4af68" stroke-width="1" stroke-opacity="0.58" />
      <line x1="66" y1="138" x2="114" y2="138" stroke="#d4af68" stroke-width="1.4" stroke-opacity="0.6" />
    `,
  };
  const poseSvg = poses[silhouetteKey] || poses.umbrella;
  return `
    <svg viewBox="0 0 180 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="未结缘剪影">
      <defs>
        <linearGradient id="silBg_${idPrefix}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2a2d34" />
          <stop offset="100%" stop-color="#14161a" />
        </linearGradient>
        <radialGradient id="silMoon_${idPrefix}" cx="50%" cy="38%" r="44%">
          <stop offset="0%" stop-color="#e5c887" stop-opacity="0.34" />
          <stop offset="100%" stop-color="#e5c887" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="180" height="240" fill="url(#silBg_${idPrefix})" />
      <circle cx="90" cy="84" r="52" fill="url(#silMoon_${idPrefix})" />
      <circle cx="90" cy="82" r="36" fill="#d8b976" opacity="0.16" />
      <path d="M0 198 Q48 172 96 190 T180 182 L180 240 L0 240 Z" fill="#0b0d10" opacity="0.7" />
      ${poseSvg}
    </svg>
  `;
}
