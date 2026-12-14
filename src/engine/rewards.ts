import { ITEMS } from '../content/catalog';
import { applyEffects, hasItem } from './rpg';
import type { Effects, SaveV3 } from './types';

export const pageClaim = (sectionId: string, index: number) => `page:${sectionId}/${index}`;
export const choiceClaim = (choiceId: string) => `choice:${choiceId}`;

// Quantitative settlement belongs to a story event, not to each option or visit.
// Revisits can still reveal new clues, recipes/skills and unique equipment.
export function claimEffects(state: SaveV3, key: string, effects?: Effects | null) {
  if (!effects) return [];
  const { flags, unlockSkill, addItem } = effects;
  const newGear = addItem?.filter(({ id }) => ITEMS[id]?.type !== 'consumable' && !hasItem(state, id));
  if (state.rewardClaims[key]) return applyEffects(state, { flags, unlockSkill, addItem: newGear });
  state.rewardClaims[key] = true;
  return applyEffects(state, {
    ...effects, addItem: addItem?.filter(({ id }) => ITEMS[id]?.type === 'consumable' || !hasItem(state, id)),
  });
}
