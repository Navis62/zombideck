import type { CardSet, ClassicActivated, ClassicCard, ClassicHeader, ClassicLevel, ClassicZombie, ZombieCard } from '../game/types';

export const CLASSIC_SEASON_1 = 'classicSeason1';
export const CLASSIC_WALK_OF_THE_DEAD = 'classicWalkOfTheDead';
export const CLASSIC_ZOMBIE_DOGS = 'classicZombieDogs';
export const CLASSIC_TOXIC_CITY_MALL = 'classicToxicCityMall';
export const CLASSIC_PRISON_OUTBREAK = 'classicPrisonOutbreak';
export const CLASSIC_WALK_OF_THE_DEAD_2 = 'classicWalkOfTheDead2';
export const CLASSIC_TOXIC_CROWD = 'classicToxicCrowd';
export const CLASSIC_ANGRY_ZOMBIES = 'classicAngryZombies';
export const CLASSIC_RUE_MORGUE = 'classicRueMorgue';
export const CLASSIC_ANGRY_NEIGHBORS = 'classicAngryNeighbors';
export const CLASSIC_LOST_ZOMBIVORS = 'classicLostZombivors';
export const CLASSIC_VIP_1 = 'classicVip1';
export const CLASSIC_VIP_2 = 'classicVip2';
export const CLASSIC_MURDER_OF_CROWZ = 'classicMurderOfCrowz';
export const CLASSIC_GHOSTBUSTERS = 'classicGhostbusters';

/**
 * The 1st edition spawn cards, from Patrick Galbraith's Zombicide card database (images of each printed card):
 * #001-#144 were built from the official Zombicide app's card files, #145-#246 remade by players from the printed
 * cards, which the players should check against their own. Each line is one card, its levels from Blue to Red (the
 * card prints Red on top): "0" spawns nothing, "2R" spawns 2 Runners.
 * W Walker, R Runner, F Fatty, A Abomination; t Toxic, b Berserker, s Skinner before them (tW Toxic Walker);
 * D Dog, C Crawler, S Seeker, L Lost Zombivor, V VIP Walker, K Crow; Zu Zuul, Vc Vinz Clortho, Gz Gozer, Sp Stay Puft.
 * The Ghostbusters cards (#247-#262, Ghostbusters Packs #1 to #3 for Zombicide 1st Edition) are not in the database:
 * they come from the packs' rulebook and the printed cards.
 * No easier / harder split: every card is easy.
 */
const ZOMBIES: Readonly<Record<string, ClassicZombie>> = {
  W: 'walker', R: 'runner', F: 'fatty', A: 'abomination',
  tW: 'toxicWalker', tR: 'toxicRunner', tF: 'toxicFatty', tA: 'toxicAbomination',
  bW: 'berserkerWalker', bR: 'berserkerRunner', bF: 'berserkerFatty', bA: 'berserkerAbomination',
  sW: 'skinnerWalker', sR: 'skinnerRunner', sF: 'skinnerFatty', sA: 'skinnerAbomination',
  D: 'dog', C: 'crawler', S: 'seeker', L: 'lostZombivor', V: 'vip', K: 'crow',
  Zu: 'zuul', Vc: 'vinzClortho', Gz: 'gozer', Sp: 'stayPuft',
};

const idOf = (setId: string, number: number) => `${setId}-${String(number).padStart(3, '0')}`;

function level(token: string): ClassicLevel {
  if (token === '0') return null;
  const match = /^(\d+)(\w+)$/.exec(token);
  const zombie = match && ZOMBIES[match[2]];
  if (!match || !zombie) throw new Error(`Unknown Classic level "${token}"`);
  return { zombie, count: Number(match[1]) };
}

function spawns(setId: string, header: ClassicHeader, from: number, lines: readonly string[]): ClassicCard[] {
  return lines.map((line, index) => {
    const number = from + index;
    const [blue, yellow, orange, red] = line.split(' ').map(level);
    return {
      id: idOf(setId, number),
      setId,
      kind: 'classicSpawn',
      header,
      levels: [blue, yellow, orange, red],
    };
  });
}

// Rue Morgue #181 prints an extra activation at Blue on the scan: a misprint of the remake (reported by its players),
// every other card of the four, like the rulebook, gives none at Blue.
const extras = (setId: string, from: number, zombies: readonly ClassicActivated[]): ClassicCard[] =>
  zombies.map((zombie, index) => ({ id: idOf(setId, from + index), setId, kind: 'classicExtra', zombie }));

const CLASSIC_SEASON_1_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_SEASON_1, 'kickButt', 1, [
    '0 2R 2R 5W', // #001
    '1W 1W 6W 7W', // #002
    '1W 1R 1F 4R', // #003
    '2W 3W 4W 2R', // #004
    '0 4W 2F 5W', // #005
    '1W 1W 3R 7W', // #006
    '1W 2W 2W 4R', // #007
    '2W 3W 4W 2F', // #008
    '0 4W 2R 5W', // #009
    '1W 1W 3R 7W', // #010
    '1W 1R 1R 4F', // #011
    '1F 3W 4W 2R', // #012
    '0 2R 2R 5W', // #013
    '1W 1W 6W 7W', // #014
    '1W 1R 1F 4R', // #015
    '2W 3W 4W 2R', // #016
    '0 4W 2F 5W', // #017
    '1W 1W 3R 7W', // #018
    '1W 2W 2W 4R', // #019
    '2W 3W 4W 2F', // #020
    '0 4W 2R 5W', // #021
    '1W 1W 3R 7W', // #022
    '1W 1R 1R 4F', // #023
    '1F 3W 4W 2R', // #024
    '1W 2R 5W 3F', // #025
    '1W 2W 3W 7W', // #026
    '2W 2W 3R 4F', // #027
    '2W 1A 2R 5W', // #028
    '1W 4W 1A 6W', // #029
    '1W 2W 6W 1A', // #030
    '1R 1R 3W 8W', // #031
    '1F 3W 2F 5W', // #032
    '1W 2R 5W 3R', // #033
    '1W 2W 3R 7W', // #034
    '1R 1F 3W 4R', // #035
    '1A 3W 2R 5W', // #036
  ]),
  ...extras(CLASSIC_SEASON_1, 37, ['walker', 'walker', 'fatty', 'runner']),
  ...spawns(CLASSIC_SEASON_1, 'sewer', 41, [
    '1W 2W 1F 1W', // #041
    '1W 1R 2W 1F', // #042
  ]),
];

const CLASSIC_WALK_OF_THE_DEAD_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_WALK_OF_THE_DEAD, 'kickButt', 43, [
    '0 4W 4W 5W', // #043
    '1W 1W 6W 7W', // #044
    '1W 2W 2W 8W', // #045
    '2W 3W 4W 4W', // #046
    '0 4W 4W 5W', // #047
    '1W 1W 6W 7W', // #048
    '1W 2W 2W 8W', // #049
    '2W 3W 4W 4W', // #050
    '0 4W 4W 5W', // #051
    '1W 1W 6W 7W', // #052
    '1W 2W 2W 8W', // #053
    '2W 3W 4W 4W', // #054
  ]),
];

const CLASSIC_ZOMBIE_DOGS_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_ZOMBIE_DOGS, 'kickButt', 55, [
    '1D 2R 4D 5W', // #055
    '1W 1D 6W 7D', // #056
    '1D 1R 2D 4R', // #057
    '2W 3D 4W 4D', // #058
    '1D 4W 4D 5W', // #059
    '1W 1D 3R 7D', // #060
    '1D 2W 2D 4R', // #061
    '2D 3W 4D 2F', // #062
    '0 4D 2R 5D', // #063
    '1D 1W 6D 7W', // #064
    '1W 2D 1R 8W', // #065
    '1F 3D 4W 4D', // #066
  ]),
];

const CLASSIC_TOXIC_CITY_MALL_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_TOXIC_CITY_MALL, 'toxic', 67, [
    '1tW 2tR 5tW 3tF', // #067
    '1tW 2tW 3tR 7tW', // #068
    '2tW 2tW 3tW 4tF', // #069
    '2tW 1tA 2tR 5tW', // #070
    '1tW 4tW 1tA 3tR', // #071
    '1tW 2tW 6tW 1tA', // #072
    '1tF 1tR 3tW 8tW', // #073
    '1tR 3tW 2tF 5tW', // #074
    '1tW 2tF 5tW 3tR', // #075
    '1tW 2tW 3tF 7tW', // #076
    '1tR 1tF 3tW 4tR', // #077
    '1tA 3tW 2tR 5tW', // #078
  ]),
];

const CLASSIC_PRISON_OUTBREAK_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_PRISON_OUTBREAK, 'berserker', 79, [
    '1bW 2bR 5bW 3bW', // #079
    '1bW 2bW 3bR 7bW', // #080
    '2bW 2bW 3bW 4bF', // #081
    '2bW 1bA 2bR 5bW', // #082
    '1bW 4bW 1bA 3bR', // #083
    '1bW 2bW 6bW 1bA', // #084
    '1bF 1bR 3bW 8bW', // #085
    '1bR 3bW 2bF 5bW', // #086
    '1bW 2bF 5bW 3bR', // #087
    '1bW 2bW 3bF 7bW', // #088
    '1bR 1bF 3bW 4bR', // #089
    '1bA 3bW 2bR 5bW', // #090
  ]),
  ...spawns(CLASSIC_PRISON_OUTBREAK, 'frag', 91, [
    '0 2R 2R 5W', // #091
    '1W 1W 6W 7W', // #092
    '1W 1R 1F 4R', // #093
    '2W 3W 4W 2R', // #094
    '0 4W 2F 5W', // #095
    '1W 1W 3R 7W', // #096
    '1W 2W 2W 4R', // #097
    '2W 3W 4W 2F', // #098
    '0 4W 2R 5W', // #099
    '1W 1W 3R 7W', // #100
    '1W 1R 1R 4F', // #101
    '1F 3W 4W 2R', // #102
    '0 2R 2R 5W', // #103
    '1W 1W 1A 7W', // #104
    '1W 1R 1F 4R', // #105
    '2W 3W 4W 2R', // #106
    '0 4W 2F 5W', // #107
    '1W 1W 3R 7W', // #108
    '1W 2W 2W 4R', // #109
    '1A 3W 4W 2F', // #110
    '0 1A 2R 5W', // #111
    '1W 1W 3R 7W', // #112
    '1W 1R 1R 1A', // #113
    '1F 3W 4W 2R', // #114
  ]),
  ...extras(CLASSIC_PRISON_OUTBREAK, 115, ['walker', 'walker', 'fatty', 'runner']),
  ...spawns(CLASSIC_PRISON_OUTBREAK, 'sewer', 119, [
    '1W 2W 1F 1W', // #119
    '1W 1R 2W 1F', // #120
  ]),
];

const CLASSIC_WALK_OF_THE_DEAD_2_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_WALK_OF_THE_DEAD_2, 'kickButt', 121, [
    '1W 2R 5W 3F', // #121
    '2W 2W 3R 7W', // #122
    '1R 3W 4W 4F', // #123
    '1W 2R 5W 6W', // #124
    '2W 1F 3R 7W', // #125
    '1F 3W 2F 4R', // #126
  ]),
  ...extras(CLASSIC_WALK_OF_THE_DEAD_2, 127, ['walker', 'walker', 'fatty', 'runner']),
  ...spawns(CLASSIC_WALK_OF_THE_DEAD_2, 'sewer', 131, [
    '1W 2W 1F 1W', // #131
    '1W 1R 2W 1F', // #132
  ]),
];

const CLASSIC_TOXIC_CROWD_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_TOXIC_CROWD, 'toxic', 133, [
    '0 4tW 4tW 3tR', // #133
    '1tW 1tR 6tW 7tW', // #134
    '2tW 3tW 1tR 8tW', // #135
    '0 4tW 4tW 3tF', // #136
    '1tW 1tF 3tR 7tW', // #137
    '1tR 3tW 1tF 8tW', // #138
  ]),
];

const CLASSIC_ANGRY_ZOMBIES_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_ANGRY_ZOMBIES, 'berserker', 139, [
    '0 4bW 4bW 3bR', // #139
    '1bW 1bF 6bW 7bW', // #140
    '2bW 3bW 1bF 4bR', // #141
    '0 4bW 4bW 3bF', // #142
    '1bW 1bR 3bR 7bW', // #143
    '1bR 3bW 1bF 8bW', // #144
  ]),
];

const CLASSIC_RUE_MORGUE_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_RUE_MORGUE, 'skinner', 145, [
    '0 2sR 2sR 5sW', // #145
    '1sW 1sW 6sW 7sW', // #146
    '1sW 1sR 1sF 4sR', // #147
    '2sW 3sW 4sW 2sR', // #148
    '0 4sW 2sF 5sW', // #149
    '1sW 1sW 3sR 7sW', // #150
    '1sW 2sW 2sW 4sR', // #151
    '2sW 3sW 4sW 2sF', // #152
    '0 4sW 2sR 5sW', // #153
    '1sW 1sW 3sR 7sW', // #154
    '1sW 1sR 1sR 4sF', // #155
    '1sF 3sW 4sW 2sR', // #156
    '0 2sR 2sR 5sW', // #157
    '1sW 1sW 6sW 7sW', // #158
    '1sW 1sR 1sF 4sR', // #159
    '2sW 3sW 4sW 2sR', // #160
    '0 4sW 2sF 5sW', // #161
    '1sW 1sW 3sR 7sW', // #162
    '1sW 2sW 2sW 4sR', // #163
    '2sW 3sW 4sW 2sF', // #164
    '0 4sW 2sR 5sW', // #165
    '1sW 1sW 3sR 7sW', // #166
    '1sW 1sR 1sR 4sF', // #167
    '1sF 3sW 4sW 2sR', // #168
    '1sW 2sR 5sW 3sF', // #169
    '1sW 2sW 3sR 7sW', // #170
    '2sW 2sW 3sW 4sF', // #171
    '2sW 1sA 2sR 5sW', // #172
    '1sW 4sW 1sA 6sW', // #173
    '1sW 2sW 6sW 1sA', // #174
    '1sR 1sR 3sW 8sW', // #175
    '1sF 3sW 2sF 5sW', // #176
    '1sW 2sR 5sW 3sR', // #177
    '1sW 2sW 3sR 7sW', // #178
    '1sR 1sF 3sW 4sR', // #179
    '1sA 3sW 2sR 5sW', // #180
  ]),
  ...extras(CLASSIC_RUE_MORGUE, 181, ['skinnerWalker', 'skinnerWalker', 'skinnerFatty', 'skinnerRunner']),
  ...spawns(CLASSIC_RUE_MORGUE, 'skinnerManhole', 185, [
    '1sW 2sW 1sF 1sR', // #185
    '1sW 1sR 2sW 1sF', // #186
  ]),
  ...spawns(CLASSIC_RUE_MORGUE, 'blueBed', 187, [
    '1C 1C 1C 1C', // #187
    '1C 1C 1C 1C', // #188
    '1C 1C 1C 1C', // #189
  ]),
  ...spawns(CLASSIC_RUE_MORGUE, 'greenBed', 190, [
    '1C 1C 1C 1C', // #190
    '1C 1C 1C 1C', // #191
    '1C 1C 1C 1C', // #192
  ]),
];

const CLASSIC_ANGRY_NEIGHBORS_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_ANGRY_NEIGHBORS, 'seeker', 193, [
    '1S 2S 3S 4S', // #193
    '1S 2S 3S 4S', // #194
    '1S 2S 3S 4S', // #195
    '1S 2S 3S 4S', // #196
    '1S 2S 3S 4S', // #197
    '1S 2S 3S 4S', // #198
    '1S 2S 3S 4S', // #199
    '1S 2S 3S 4S', // #200
    '1S 2S 3S 4S', // #201
    '1S 2S 3S 4S', // #202
    '1S 2S 3S 4S', // #203
    '1S 2S 3S 4S', // #204
  ]),
];

const CLASSIC_LOST_ZOMBIVORS_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_LOST_ZOMBIVORS, 'zombivor', 205, [
    '1L 1L 1L 1L', // #205
    '1L 1L 1L 1L', // #206
    '1L 1L 1L 1L', // #207
    '1L 1L 1L 1L', // #208
    '1L 1L 1L 1L', // #209
    '1L 1L 1L 1L', // #210
  ]),
];

const CLASSIC_VIP_1_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_VIP_1, 'vip', 211, [
    '0 4V 4V 5V', // #211
    '1V 1V 6V 7V', // #212
    '1V 2V 2V 8V', // #213
    '2V 3V 4V 4V', // #214
    '0 4V 4V 5V', // #215
    '1V 1V 6V 7V', // #216
    '1V 2V 2V 8V', // #217
    '2V 3V 4V 4V', // #218
    '0 4V 4V 5V', // #219
    '1V 1V 6V 7V', // #220
    '1V 2V 2V 8V', // #221
    '2V 3V 4V 4V', // #222
  ]),
];

const CLASSIC_VIP_2_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_VIP_2, 'vip', 223, [
    '0 4V 4V 5V', // #223
    '1V 1V 6V 7V', // #224
    '1V 2V 2V 8V', // #225
    '2V 3V 4V 4V', // #226
    '0 4V 4V 5V', // #227
    '1V 1V 6V 7V', // #228
    '1V 2V 2V 8V', // #229
    '2V 3V 4V 4V', // #230
    '0 4V 4V 5V', // #231
    '1V 1V 6V 7V', // #232
    '1V 2V 2V 8V', // #233
    '2V 3V 4V 4V', // #234
  ]),
];

const CLASSIC_MURDER_OF_CROWZ_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_MURDER_OF_CROWZ, 'crowz', 235, [
    '2K 3K 4K 5K', // #235
    '2K 3K 4K 5K', // #236
    '2K 3K 4K 5K', // #237
    '2K 3K 4K 5K', // #238
    '2K 3K 4K 5K', // #239
    '2K 3K 4K 5K', // #240
    '2K 3K 4K 5K', // #241
    '2K 3K 4K 5K', // #242
    '2K 3K 4K 5K', // #243
    '2K 3K 4K 5K', // #244
    '2K 3K 4K 5K', // #245
    '2K 3K 4K 5K', // #246
  ]),
];
// Ghostbusters Pack #1: Zuul on #247-#250; Pack #2: Vinz Clortho on #251-#254, Gozer on #255-#258; Pack #3: Stay Puft
// on #259-#262. Each card spawns its
// Abomination at every Danger Level.
// The three packs make one set: they are sold and played together.
const CLASSIC_GHOSTBUSTERS_CARDS: ClassicCard[] = [
  ...spawns(CLASSIC_GHOSTBUSTERS, 'zuul', 247, Array(4).fill('1Zu 1Zu 1Zu 1Zu')),
  ...spawns(CLASSIC_GHOSTBUSTERS, 'vinzClortho', 251, Array(4).fill('1Vc 1Vc 1Vc 1Vc')),
  ...spawns(CLASSIC_GHOSTBUSTERS, 'gozer', 255, Array(4).fill('1Gz 1Gz 1Gz 1Gz')),
  ...spawns(CLASSIC_GHOSTBUSTERS, 'stayPuft', 259, Array(4).fill('1Sp 1Sp 1Sp 1Sp')),
];
const easy = () => false;

export const CLASSIC_SETS: readonly CardSet[] = [
  { id: CLASSIC_SEASON_1, optional: true, core: true, isHard: easy, cards: CLASSIC_SEASON_1_CARDS },
  { id: CLASSIC_WALK_OF_THE_DEAD, optional: true, isHard: easy, cards: CLASSIC_WALK_OF_THE_DEAD_CARDS },
  { id: CLASSIC_ZOMBIE_DOGS, optional: true, isHard: easy, cards: CLASSIC_ZOMBIE_DOGS_CARDS },
  { id: CLASSIC_TOXIC_CITY_MALL, optional: true, isHard: easy, cards: CLASSIC_TOXIC_CITY_MALL_CARDS },
  { id: CLASSIC_PRISON_OUTBREAK, optional: true, core: true, isHard: easy, cards: CLASSIC_PRISON_OUTBREAK_CARDS },
  { id: CLASSIC_WALK_OF_THE_DEAD_2, optional: true, isHard: easy, cards: CLASSIC_WALK_OF_THE_DEAD_2_CARDS },
  { id: CLASSIC_TOXIC_CROWD, optional: true, isHard: easy, cards: CLASSIC_TOXIC_CROWD_CARDS },
  { id: CLASSIC_ANGRY_ZOMBIES, optional: true, isHard: easy, cards: CLASSIC_ANGRY_ZOMBIES_CARDS },
  { id: CLASSIC_RUE_MORGUE, optional: true, core: true, isHard: easy, cards: CLASSIC_RUE_MORGUE_CARDS },
  { id: CLASSIC_ANGRY_NEIGHBORS, optional: true, isHard: easy, cards: CLASSIC_ANGRY_NEIGHBORS_CARDS },
  { id: CLASSIC_LOST_ZOMBIVORS, optional: true, isHard: easy, cards: CLASSIC_LOST_ZOMBIVORS_CARDS },
  { id: CLASSIC_VIP_1, optional: true, isHard: easy, cards: CLASSIC_VIP_1_CARDS },
  { id: CLASSIC_VIP_2, optional: true, isHard: easy, cards: CLASSIC_VIP_2_CARDS },
  { id: CLASSIC_MURDER_OF_CROWZ, optional: true, isHard: easy, cards: CLASSIC_MURDER_OF_CROWZ_CARDS },
  { id: CLASSIC_GHOSTBUSTERS, optional: true, isHard: easy, cards: CLASSIC_GHOSTBUSTERS_CARDS },
];

/**
 * How each series of cards was designed, from the Zombie card distribution chart of "Designer's Note: Metagame for
 * Fun" (Zombicide Compendium #1, pp. 86-91), which covers #1-#144: the soft matrix (easy cards, no Abomination), its
 * copy, the hard matrix (Abominations) and the hard "compact" one (6 cards, more zombies, no Abomination), the Extra
 * Activations and the sewers. Prison Outbreak's second soft series (#103-#114) is the "soft matrix with Abominations".
 * Rue Morgue, published later, repeats the Season 1 layout card for card: its manholes and bed cards count as sewers.
 * The boxes published after the chart are sorted the same way: VIP #1 and #2 print the Walk of the Dead #1 soft grid
 * with VIP Walkers, Angry Neighbors (1/2/3/4 Seekers) and Murder of Crowz (2/3/4/5 Crowz) are steady and without
 * Abomination, so soft; a Lost Zombivor takes five Wounds and its card leaves the game, a boss rather, so hard, like the
 * Ghostbusters Abominations.
 */
type ClassicMatrix = 'soft' | 'softCopy' | 'hard' | 'extra' | 'sewer';

const CLASSIC_MATRICES: Readonly<Record<string, readonly (readonly [number, number, ClassicMatrix])[]>> = {
  [CLASSIC_SEASON_1]: [[1, 12, 'soft'], [13, 24, 'softCopy'], [25, 36, 'hard'], [37, 40, 'extra'], [41, 42, 'sewer']],
  [CLASSIC_WALK_OF_THE_DEAD]: [[43, 54, 'soft']],
  [CLASSIC_ZOMBIE_DOGS]: [[55, 66, 'soft']],
  [CLASSIC_TOXIC_CITY_MALL]: [[67, 78, 'hard']],
  [CLASSIC_PRISON_OUTBREAK]: [[79, 90, 'hard'], [91, 102, 'soft'], [103, 114, 'softCopy'], [115, 118, 'extra'], [119, 120, 'sewer']],
  [CLASSIC_WALK_OF_THE_DEAD_2]: [[121, 126, 'hard'], [127, 130, 'extra'], [131, 132, 'sewer']],
  [CLASSIC_TOXIC_CROWD]: [[133, 138, 'hard']],
  [CLASSIC_ANGRY_ZOMBIES]: [[139, 144, 'hard']],
  [CLASSIC_RUE_MORGUE]: [[145, 156, 'soft'], [157, 168, 'softCopy'], [169, 180, 'hard'], [181, 184, 'extra'], [185, 192, 'sewer']],
  [CLASSIC_ANGRY_NEIGHBORS]: [[193, 204, 'soft']],
  [CLASSIC_LOST_ZOMBIVORS]: [[205, 210, 'hard']],
  [CLASSIC_VIP_1]: [[211, 222, 'soft']],
  [CLASSIC_VIP_2]: [[223, 234, 'soft']],
  [CLASSIC_MURDER_OF_CROWZ]: [[235, 246, 'soft']],
  [CLASSIC_GHOSTBUSTERS]: [[247, 262, 'hard']],
};

/**
 * The deck combinations CMON suggests to set the difficulty ("Zombie cards' secrets", zombicide.com, 13 October 2012,
 * copied unchanged in Compendium #1), written for Season 1 and applied here to every box by the matrix of its cards:
 * Predictable #1-#12, Sunday Walk in Zombieland #1-#24, No Sudden Death #1-#12 + #25-#36 + #41-#42, On Your Guard
 * #1-#12 + #25-#42, Zombie Hell #25-#42.
 */
export type ClassicMix = 'full' | 'predictable' | 'sundayWalk' | 'noSuddenDeath' | 'onYourGuard' | 'zombieHell';

const CLASSIC_MIX_MATRICES: Record<ClassicMix, readonly ClassicMatrix[]> = {
  full: ['soft', 'softCopy', 'hard', 'extra', 'sewer'],
  predictable: ['soft'],
  sundayWalk: ['soft', 'softCopy'],
  noSuddenDeath: ['soft', 'hard', 'sewer'],
  onYourGuard: ['soft', 'hard', 'extra', 'sewer'],
  zombieHell: ['hard', 'extra', 'sewer'],
};

/** The combinations that promise no Abomination, which Prison Outbreak's soft copy would otherwise bring. */
const WITHOUT_ABOMINATION: ReadonlySet<ClassicMix> = new Set(['predictable', 'sundayWalk']);

export const CLASSIC_MIXES = Object.keys(CLASSIC_MIX_MATRICES) as ClassicMix[];

export const parseClassicMix = (raw: string | null): ClassicMix => CLASSIC_MIXES.find((mix) => mix === raw) ?? 'full';

function matrixOf(card: ZombieCard): ClassicMatrix | undefined {
  const number = Number(card.id.slice(-3));
  return CLASSIC_MATRICES[card.setId]?.find(([from, to]) => number >= from && number <= to)?.[2];
}

const ABOMINATIONS: ReadonlySet<ClassicZombie> = new Set([
  'abomination',
  'toxicAbomination',
  'berserkerAbomination',
  'skinnerAbomination',
  'zuul',
  'vinzClortho',
  'gozer',
  'stayPuft',
]);

const spawnsAbomination = (card: ZombieCard) =>
  card.kind === 'classicSpawn' && card.levels.some((level) => level !== null && ABOMINATIONS.has(level.zombie));

/** The deck without the cards the combination leaves out. */
export function mixClassicDeck(cards: readonly ZombieCard[], mix: ClassicMix): ZombieCard[] {
  return cards.filter((card) => {
    const matrix = matrixOf(card);
    if (!matrix) return true; // a box added later and not sorted yet stays whole
    if (WITHOUT_ABOMINATION.has(mix) && spawnsAbomination(card)) return false;
    return CLASSIC_MIX_MATRICES[mix].includes(matrix);
  });
}
