import { portraitFlag, portraits } from '../assets/portraits';
import type { PortraitKey } from '../assets/portraits';
import { CHARACTERS } from '../content/catalog';
import type { SaveV3 } from './types';

export function unlockedPortraits(state: SaveV3, characterId: string): PortraitKey[] {
  const character = CHARACTERS[characterId];
  if (!character || !state.unlockedCharacters.includes(characterId)) return [];
  return character.portraitKeys.filter((key) => character.portraitKeys.length === 1 || state.flags[portraitFlag(key)]);
}

export function resolvePortrait(key: PortraitKey) {
  const character = Object.values(CHARACTERS).find((entry) => entry.portraitKeys.includes(key));
  return character ? { ...portraits[key], key, character } : undefined;
}
