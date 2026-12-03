# Marvel Zombies card parts and backgrounds: prompts for Codex

The two Marvel Zombies universes (Zombie Mode: S.H.I.E.L.D. agents; Hero Mode: X-Men Resistance zombies) show the
scans of the printed spawn cards today, with the app's translated labels laid over the printed English ones. The goal
is to draw the cards like the other universes instead: **blank card parts** taken from the look of the printed cards,
a **clean cut-out** of each character standing on them, and the app writes every text itself.

Look at the printed cards before drawing: the scans are in `.art-sources/marvel/` (`zombie-*.png` for Zombie Mode,
`hero-*.png` for Hero Mode, `back-*.png` for the card backs). What they share:
- a portrait card (ratio 63:88) with rounded corners and a comic-book look: a pale halftone-dot background with a soft
  light burst behind the character, grey-blue in Zombie Mode, pale green with dark red splatters at the edges in Hero
  Mode, amber-orange on Rush cards, red on Extra Activation and special action cards;
- a solid black vertical band along the right edge, about 18 % of the card width, full height;
- the character large on the left, standing on a small patch of ground, overlapping the black band;
- four Danger Level tabs stacked at the top right, running off the right edge: flat rectangles with a thick white
  outline, crimson, red-orange, amber and blue-grey from top to bottom, a big white "x9" in each (written by the app);
- on Extra Activation cards, four long bars in the same colours instead of the tabs ("ALL TROOPERS", "NO ONE");
- a slanted title plate at the bottom left with a thick white outline: upright condensed capitals in Zombie Mode,
  italic comic lettering with a slight 3D offset in Hero Mode (text written by the app);
- under the plate, on Rush and special cards, a cream paper rule box with a thin dark outline;
- a small dark tag at the bottom right holding the card number "#001".

## Instructions for Codex

1. **No text, no letters, no numbers, no logos** anywhere (no S.H.I.E.L.D. eagle, no X-Men "X", no Marvel logo
   added to anything): the app writes titles, counts, rules and numbers in ten languages. A logo already printed on a
   character's costume in the source scan stays as it is.
2. Every card part is a flat front view, no perspective, no drop shadow outside the part, the same ink line weight and
   halftone dot size on every part so that they fit together, in the style of the printed cards.
3. Save each file at the exact path and size given. PNG with transparency outside the part; JPEG quality 85 where the
   entry says JPEG. Keep each card part under 300 KB, each cut-out under 1.5 MB, each background under 600 KB.
4. Do not touch any other file: the code is wired separately. Report the files written, and for each cut-out what you
   had to repaint.

## 1. Card parts, `assets/marvel/cards/` (shared by both modes)

Tintable parts are drawn **neutral white / light grey** so that the app colours them per Danger Level or card kind.

| File | Size | Subject |
|---|---|---|
| `count-tab.png` | 300x190 | One Danger Level tab, blank and neutral white: a flat rectangle with a thick white outline and a thin black ink line outside it, a very faint halftone in the fill, slightly uneven comic-book edges. Its right end is cut straight (it runs off the card). |
| `extra-bar.png` | 560x150 | One Extra Activation bar, blank and neutral white: the same style as the tab, but long and low, straight right end. |
| `title-plate.png` | 480x160 | The Zombie Mode title plate, blank and neutral white: a slightly slanted parallelogram (left and right sides leaning about 6°) with a thick white outline and a thin black ink line outside it, flat fill. |
| `title-plate-hero.png` | 480x170 | The Hero Mode title plate, blank and neutral white: a parallelogram leaning about 10° with a comic offset shadow of the same shape below right (darker grey), thick white outline. |
| `rule-box.png` | 640x300 | The rule box, blank: a cream paper panel (#EFE6CC) with a fine paper grain, a thin dark brown outline, square corners, room for four to six lines of dark text. |
| `number-tag.png` | 200x100 | The card number tag, blank: a small near-black rectangle with a slightly lighter edge, as printed at the bottom right. |

## 2. Card backgrounds, `assets/marvel/zombie-mode/cards/` and `assets/marvel/hero-mode/cards/`

Each is a whole card, **900x1257 JPEG**, square corners (the app rounds them), with the black band along the right
edge (x from 740 to 900, full height) already painted, and nothing else on it: no character, no tab, no plate.

| File | Subject |
|---|---|
| `zombie-mode/cards/background-spawn.jpg` | Pale grey-blue halftone dots, denser at the edges, a soft white light burst behind where the character stands (left two thirds, centred at about 40 % height), a few darker blue-grey streaks. |
| `zombie-mode/cards/background-rush.jpg` | The same layout in warm amber-orange halftone with a lighter yellow burst. |
| `zombie-mode/cards/background-special.jpg` | The same layout in red halftone (crimson to scarlet), for Extra Activation and special action cards. |
| `zombie-mode/cards/background-hero.jpg` | For Super Hero! cards: pale blue with straight white light rays fanning out from behind the figure (centre at about 45 % height), halftone in the darker rays. |
| `hero-mode/cards/background-spawn.jpg` | Pale mint-green halftone dots, a soft light burst behind the character, dark red blood splatters and drips at the top corners and edges only. |
| `hero-mode/cards/background-rush.jpg` | The same layout in amber-orange halftone, the splatters kept. |
| `hero-mode/cards/background-special.jpg` | The same layout in red halftone, darker splatters. |
| `hero-mode/cards/background-hero.jpg` | For Zombie Hero! cards: pale green with white light rays fanning out from behind the figure, splatters at the corners. |

## 3. Silhouettes, `assets/marvel/zombie-mode/` and `assets/marvel/hero-mode/`

Transparent PNG, 700x1000, the figure standing, feet near the bottom edge, as printed on the cards.

| File | Subject |
|---|---|
| `zombie-mode/super-hero-silhouette.png` | A solid black heroic figure, broad shoulders, arms held slightly away from the body, with a white outlined six-pointed star emblem on the chest and a few tiny white specks. |
| `hero-mode/zombie-hero-silhouette.png` | A solid black hulking zombie figure, hunched shoulders and long arms, with white jagged eyes and teeth on the face and a few white specks. |
| `zombie-mode/bystander-silhouette.png` | A solid black civilian figure, arms crossed, from the knees up, with a few light grey highlights. |
| `hero-mode/hidden-bystander-silhouette.png` | A civilian's head and shoulders in black with a dark red fill on one side (a hiding figure), from the chest up. |

## 4. Clean cut-outs of the characters

Already done (the model to follow): `assets/marvel/hero-mode/walker-clean.png`, `runner-clean.png`,
`brute-clean.png`: the character whole, on a transparent background, standing on its patch of ground.

For each source below, cut the character out of the scan and **restore only what the printed labels hide** (Danger
tabs, title plate, rule box, number tag, black band): continue the limbs, costume, weapon and ground exactly as drawn,
same ink and colouring, nothing new added, no change to the face or the pose. Remove the card background, the light
burst and the halftone entirely. PNG with alpha, the character about 1300 px tall, transparent margin of 20 px.

| Source in `.art-sources/marvel/` | Output |
|---|---|
| `zombie-trooper.png` | `assets/marvel/zombie-mode/trooper-clean.png` |
| `zombie-guard.png` | `assets/marvel/zombie-mode/guard-clean.png` (with the riot shield) |
| `zombie-specialist.png` | `assets/marvel/zombie-mode/specialist-clean.png` (with the electric baton and its sparks) |
| `zombie-specialist-airdrop.png` | `assets/marvel/zombie-mode/specialist-airdrop-clean.png` |
| `zombie-troopers-open-fire.png` | `assets/marvel/zombie-mode/troopers-open-fire-clean.png` |
| `zombie-hydra-soldier.png` | `assets/marvel/common/hydra-soldier-clean.png` |
| `zombie-sentinel.png` | `assets/marvel/common/sentinel-clean.png` |
| `zombie-silver-surfer.png` | `assets/marvel/zombie-mode/silver-surfer-clean.png` (with his board) |
| `hero-multiple-man-multiplication.png` | `assets/marvel/hero-mode/multiple-man-multiplication-clean.png` (both figures) |
| `hero-overdrive.png` | `assets/marvel/hero-mode/overdrive-clean.png` |
| `hero-hydra-soldier.png` | `assets/marvel/common/hydra-soldier-clean.png` |
| `hero-sentinel.png` | `assets/marvel/common/sentinel-clean.png` |
| `hero-silver-surfer.png` | `assets/marvel/hero-mode/silver-surfer-clean.png` (with his board) |

## 5. Game backgrounds, `assets/marvel/backgrounds/`

The scenery behind the menu and the game table of each mode: **1920x960 JPEG**. The cards and buttons sit on top, so
keep it dark and calm in the middle and on the right (the command column), with the interest on the left and at the
edges. Comic-book painting with ink lines and a light halftone, no people in the foreground, no text, no logos, no
recognisable characters.

| File | Subject |
|---|---|
| `zombie-mode.jpg` | Zombie Mode (the players are the zombies, the enemies are an armed agency): a big American city street at night under military quarantine: concrete barricades and steel crowd barriers, searchlight beams crossing the sky, a parked armoured troop carrier, an abandoned police car, broken shop windows, wet asphalt reflecting the lights. Cold grey-blue palette with a few warm orange lights. |
| `hero-mode.jpg` | Hero Mode (the players are the last living heroes, the enemies are zombies): the same kind of city by day after the fall: a wrecked street with burnt cars, a toppled bus, torn posters, smoke columns between skyscrapers, a sickly green haze, distant shambling silhouettes very small and blurred on the horizon. Desaturated greens and rust reds. |

## 6. Weapon profile, `assets/marvel/cards/`

The "Troopers Open Fire!" card prints the Troopers' Sidearm under a dark blue plate: a pale panel with the weapon's
**type**, **Range**, **Dice** and **Accuracy**, each value after its icon (`0-1`, `1`, `5+`). The app draws the plate
(the tinted `extra-bar.png`) and writes the name and the three values; it needs the blank panel and the four icons.
The user attaches two crops of printed cards as reference: the Sidearm of "Troopers Open Fire!" and, larger and more
detailed, the "Missile Barrage" weapon of a Super Hero. Copy their look; do not copy their text.

| File | Size | Subject |
|---|---|---|
| `weapon-profile.png` | 600x110 PNG | The blank profile panel: a flat pale beige paper panel (#E9E1C8) with a fine grain and a faint halftone, a thin dark navy ink frame (#2C3547) about 4 px, square corners, no divider, no icon, no text. It sits right under the plate, so its top edge is straight; its left end may be cut straight too. |
| `icon-weapon-ranged.png` | 128x128 PNG | The weapon type icon of a ranged weapon, as printed on the left of the panel: a soft mid-grey disc with a lighter centre, and on it the white ranged-attack mark (three sharp claw-like streaks fanning out from the lower left towards the upper right, like a shot leaving a barrel), slightly worn print look. Transparent outside the disc. |
| `icon-range.png` | 128x128 PNG | The Range icon: a short straight arrow pointing to the lower left at 45° (the head at the lower left, as printed), a solid triangular head and a small perpendicular bar at its tail, in flat dark ink. Transparent background. |
| `icon-dice.png` | 128x128 PNG | The Dice icon: one six-sided die seen slightly from above (top face and one side face visible), rounded edges, dark ink outline and pips, the faces filled with a light grey. Transparent background. |
| `icon-accuracy.png` | 128x128 PNG | The Accuracy icon: a crosshair, a thin circle with four short ticks crossing it at top, bottom, left and right and a small dot in the middle, in flat dark ink. Transparent background. |

- The dark ink of `icon-range.png` and `icon-accuracy.png` is near-black (#1C1812) and flat, with no grey shade, so
  the app can tint them; `icon-dice.png` and `icon-weapon-ranged.png` keep their two tones.
- The four icons share the same line weight and fill the canvas with an even margin of about 8 px, so they line up at
  the same size next to the values.
- Same rules as above: no letters, numbers or logos; under 60 KB per icon and 150 KB for the panel. Write only these
  five files and report them.
