import type { ImageSourcePropType } from 'react-native';

import type { UniverseId } from '@/game/types';

/**
 * A painting shown in place of the zombie figures, on the universe's carousel card and in its menu. Kept out of
 * `src/data/universes.ts`, which the tests load in Node, where an image cannot be required.
 */
export const UNIVERSE_PORTRAITS: Partial<Record<UniverseId, ImageSourcePropType>> = {
  nold: require('../../assets/nold/backgrounds/girl-portrait.jpg'),
};
