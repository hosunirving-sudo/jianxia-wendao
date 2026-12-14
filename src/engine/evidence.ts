import type { SaveV3 } from './types';

export const EVIDENCE = {
  hasJadeClue: '蚀灵玉疑点',
  hasWangHuTestimony: '王虎口供',
  hasEvidenceLetter: '赵王密信', // Retain the key already used in v3.
  hasValleyLedger: '内门值簿副本',
  hasValleyCast: '禁谷掌印拓泥',
  hasValleyEcho: '断魂留影石',
} as const;
export const originalEvidenceKeys = ['hasJadeClue', 'hasWangHuTestimony', 'hasEvidenceLetter'] as const;
export const evidenceKeys = Object.keys(EVIDENCE) as (keyof typeof EVIDENCE)[];
export const collectedEvidence = (state: SaveV3) => evidenceKeys.filter((key) => state.flags[key]);
