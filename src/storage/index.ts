import { createInitialState } from '../engine/initialState';
import type { SaveV3 } from '../engine/types';
import { validatedSave } from './validation';

export const SAVE_KEY = 'xianxia_rpg_save_v3';
export const THEME_KEY = 'xianxia_reader_theme_v2';
export const FONTSIZE_KEY = 'xianxia_reader_fontsize_v2';
export const themes = ['paper', 'sage', 'ink'] as const;
export const fontSizes = ['sm', 'md', 'lg'] as const;
export type Theme = typeof themes[number];
export type FontSize = typeof fontSizes[number];
export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

export function getBrowserStorage(): StorageLike | undefined {
  try { return window.localStorage; } catch { return undefined; }
}

export function createPersistence(storage: StorageLike | undefined) {
  function read(key: string) {
    try { return storage?.getItem(key) ?? null; } catch { return null; }
  }
  function write(key: string, value: string) {
    if (!storage) return false;
    try { storage.setItem(key, value); return true; } catch { return false; }
  }
  function readSetting<T extends string>(key: string, values: readonly T[], fallback: T) {
    const stored = read(key);
    return values.find((value) => value === stored) ?? fallback;
  }
  return {
    load(): SaveV3 {
      const raw = read(SAVE_KEY);
      if (!raw) return createInitialState();
      try {
        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return createInitialState();
        if (!('version' in parsed) || parsed.version !== 3) return createInitialState();
        const { rewardClaims: _rewardClaims, ...defaults } = createInitialState();
        const merged = { ...defaults, ...parsed };
        if (!Array.isArray(merged.unlockedEndings)) merged.unlockedEndings = [];
        if (!Array.isArray(merged.unlockedCharacters)) merged.unlockedCharacters = ['linchen'];
        return validatedSave(merged) ?? createInitialState();
      } catch { return createInitialState(); }
    },
    save: (state: SaveV3) => write(SAVE_KEY, JSON.stringify(state)),
    theme: () => readSetting(THEME_KEY, themes, 'paper'),
    fontSize: () => readSetting(FONTSIZE_KEY, fontSizes, 'md'),
    setTheme: (value: Theme) => write(THEME_KEY, value),
    setFontSize: (value: FontSize) => write(FONTSIZE_KEY, value),
  };
}
