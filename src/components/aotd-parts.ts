import type { ImageSourcePropType } from 'react-native';

import type { DangerLevel } from '@/game/types';

export const AOTD_PARTS = {
  titleBand: require('../../assets/aotd/cards/title-band.png'),
  zeusTitle: require('../../assets/aotd/cards/zeus-title-band.png'),
  zeusPanel: require('../../assets/aotd/cards/zeus-order-panel.png'),
  counts: {
    red: require('../../assets/aotd/cards/count-box-red.png'),
    orange: require('../../assets/aotd/cards/count-box-orange.png'),
    yellow: require('../../assets/aotd/cards/count-box-yellow.png'),
    blue: require('../../assets/aotd/cards/count-box-blue.png'),
  } satisfies Record<DangerLevel, ImageSourcePropType>,
};
