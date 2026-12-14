# Zombie Deck

Unofficial companion app for Zombicide 2nd Edition: it replaces the physical zombie spawn deck. Built with Expo and Expo Router, landscape only.

## Features

- Nine universes on an opening grid, each with its own menu, expansions, saved choices and game: Classic (Zombicide 1st Edition), Modern (2nd Edition), Fantasy (Black Plague, Green Horde, White Death), Sci-Fi (Invader, Dark Side), Western (Undead or Alive), Marvel Zombies in Zombie Mode and Hero Mode (with Team vs Team), Night of the Living Dead and Army of the Dead.
- Cards drawn like the printed ones, official art and frames, with their text redrawn in the player's language; the current Danger Level only, or all four.
- The core boxes and dozens of expansions and promos, switched on in each universe's menu; named Abominations and Necromancers dealt from their own decks and kept on the board until the players remove them.
- Cards of the deck: any card can be taken out of the next deck, set by set.
- Variants per universe: the Classic difficulty mixes, the easy or hard half of a deck, the PariZ Guillotine as an extra spawn zone; shared options and About on the opening grid.
- Draw, undo, shuffle, reshuffle, browse the discard; one or several spawn zones per draw; the share of cards that spawn an Abomination.
- The game is saved on the device, one per universe; works offline, with no account, ads or data collection.
- 10 languages (English, French, German, Spanish, Italian, Polish, Brazilian Portuguese, Russian, Ukrainian, Czech), screen reader support, optional vibration.
- An Android app on Google Play, with corrections over the air (EAS Update), and an offline web app for iPhone, iPad and any browser at https://zombiedeck.pages.dev.

Every universe, expansion and card rule in detail: [docs/features.md](docs/features.md).

## Development

```bash
npm ci
npx expo start     # dev server
npm test           # game engine and deck data tests
npm run typecheck
npm run lint
npm run build:web  # web app in dist/: Expo export, then the Workbox service worker
npx wrangler pages deploy dist --project-name zombiedeck   # publishes dist/ to https://zombiedeck.pages.dev (Cloudflare Pages)
```

## Project layout

- `src/app/`: screens (Expo Router routes)
- `public/`: copied as is into the web export: the page with its iOS home screen tags, the web app manifest and its icons, and `_headers` (Cloudflare Pages caching); `workbox-config.js` sets what the service worker keeps offline
- `src/components/`: shared settings rows, card faces, card back, discard sheet, buttons, artwork, background and hazard stripes
- `src/data/decks.ts`: cards transcribed from the physical decks
- `src/data/fantasy.ts`: the fantasy era cards (Black Plague, Green Horde and their expansions), checked against the printed cards
- `src/data/invader.ts`: the Invader and Dark Side Xeno cards, with their Mold and Pit spawns, and the Invader expansions
- `src/data/threat.ts`: how the fantasy deck sets its bosses apart in their own decks, with the rulebook quotes; a new boss goes in its lists
- `src/data/aotd.ts`: the Army of the Dead Zombie cards and the Zeus Orders deck; its rules around the shared engine are in `src/game/aotd.ts`
- `src/data/nold.ts`: the Night of the Living Dead Ghoul cards, with the easy, hard and Barricade parts
- `src/data/marvel.ts`: the Marvel Zombies cards of both modes (Zombie Mode and Hero Mode share the printed count grid), with the Team vs Team trimming
- `src/data/universes.ts`: the universes offered on the opening grid and the sets of each
- `src/game/`: game engine, types and saved state
- `src/i18n/`: one file per language; `fr.ts` defines the keys every language must provide
- `assets/<universe>/`: the artwork of each universe (`modern/`, `fantasy/`, `invader/`, `western/`, `classic/`, `nold/`, `aotd/`, `marvel/`), so a new universe gets its own folder
  - `zombies/`, `abominations/` and (Fantasy only) `necromancers/`: one illustration per zombie type: the official `<name>-official.png` cut-outs (256-colour PNG with alpha, used first) and the 1280 px tall `-cartoon.jpg` drawings (Modern subjects without official art); a Modern zombie type may have several pictures, picked by card number (`MODERN_VARIANTS`); the full-size masters live in the gitignored `.art-sources/`; named bosses go in `abominations/` or `necromancers/`, everything else in `zombies/`
  - `icons/`: expansion symbols printed above the Danger Levels
  - `backgrounds/` and `cards/`: its tile and menu background, its card back
- `assets/*.png`: app icon, adaptive icon, favicon and splash logo (the head of the store icon, `store/icon-512.png`), referenced by `app.json` (moving them changes the native build)

## Adding content

- **Cards:** add a set to `CARD_SETS` in `src/data/decks.ts` (`optional: true` for an expansion, `replaces` if it swaps out another set, `addsZombies: true` if it should bring its share of the upgrade kit's Abomination cards, and `isHard` for its harder cards), then its `set.<id>` name in every file of `src/i18n/`. The tests check that every expansion has a name in every language.
- **Invader cards:** add a set to `INVADER_SETS` in `src/data/invader.ts` (ids keep the printed number; the easy/hard split comes from each card range, see `abominationHalves` and `hardXeno`), a new Xeno or Abomination to `InvaderXeno` or `InvaderAbomination` (`src/game/types.ts`) with its `zombie.<type>.other` name in every language and its illustration in `INVADER_ART` (`src/components/zombie-art.tsx`). Shared card-number helpers live in `src/data/card-number.ts`.
- **Zombie type:** add it to `ZombieType` in `src/game/types.ts`, its `zombie.<type>.other` name in every language (plus `zombie.<type>.rush` if it has Rush cards and `zombie.<type>.all` if it has Extra Activation cards), its illustration in `assets/<universe>/zombies/` (`abominations/` or `necromancers/` for a boss) and in `MODERN_OFFICIAL` (official art) or `MODERN_ART` (drawing), or `FANTASY_OFFICIAL` (`src/components/zombie-art.tsx`) and, if the cards print one, its symbol in `ZOMBIE_SYMBOLS` (`src/components/card-face.tsx`).
- **Universe:** add its id to `UniverseId` (`src/game/types.ts`) and `UNIVERSE_IDS` (`src/game/engine.ts`), its sets, the zombies it shows and whether its core boxes replace each other to `UNIVERSES` (`src/data/universes.ts`), its carousel card to `PLAYABLE` (`src/app/index.tsx`), its look to the `Record<UniverseId, …>` tables the typecheck then asks for (`SCENERY`, `CARD_BACKS`, `BORDERS`, `BOSS_LOOK`, its zombie art) and its `universe.*` names in every language.
- **Language:** copy `src/i18n/en.ts`, translate it, then add it to `TRANSLATIONS` and `LANGUAGE_NAMES` in `src/i18n/translations.ts`.

## Disclaimer

Fan-made and unofficial. Zombicide is a trademark of CMON Global Limited; this app is not affiliated with or endorsed by CMON. Card counts and terms are transcribed from the published games for players who own them.

The Classic artwork (`assets/classic/`: the colour zombies of the universe tile and menu, the zombie silhouettes, the box symbols, the card back and the blank card faces, recoloured for each box) comes from the official Zombicide 1st Edition material on zombicide.com; the cross on the Abomination silhouettes is cut as on the printed cards. The Marvel Zombies characters (`assets/marvel/`: the cut-outs on the cards, portraits, card backs) come from scans of the printed Zombicide: Marvel Zombies cards (Tabletop Simulator mod), cut out with the parts hidden by the printed labels restored, © CMON Global Limited and Marvel; the Marvel card backgrounds, frame parts, silhouettes and game backgrounds are original. The Western artwork (`assets/western/`: zombies, Abominations, card back) is cropped from the official Zombicide: Undead or Alive and promo artwork and from scans of the printed cards (Tabletop Simulator mod). The Invader Xeno and Abomination artwork, carousel and menu heroes and card back (`assets/invader/`) come from the official renders on zombicide.com, from CMON pack preview illustrations (Iron Maiden Eddies, Stepmother) and from scans or photos of the printed cards (Seeker Workers, Xenomoths, Thraex, Gutslug, Shaila, Synkrasis, Dim Butcher, Biters). The Fantasy zombies, Abominations and Necromancers listed in `docs/art/fantasy-official-art.md` are cut from the Fantasy rulebooks and from the zombicide.com Fantasy galleries. The Modern zombies and Abominations (`assets/modern/**/*-official.png`) are official art too, cut out and in part restored or redrawn from the printed cards and product pictures (the Iron Maiden Eddies shared with the other universes keep their source). Zombie Marie Antoinette and the Guillotine token (`assets/modern/icons/guillotine-token.png`) are cut from the official PariZ art. All of it is © CMON Global Limited, used in this non-commercial fan app; the About screen credits it. The Night of the Living Dead Ghouls and card back (`assets/nold/`) are cut out and redrawn from scans of the printed cards and rulebook (Tabletop Simulator mod), and the portrait on its tile is cropped from an official wallpaper (© 2020 Image Ten, Inc.); its card background and frame parts are original. The Army of the Dead Shamblers, Alphas, Valentine, the Queen and Zeus (`assets/aotd/`) come from the official rulebook, with the Shambler and Alpha redrawn from the printed poses, and its card back from a CMON product picture (© CMON Global Limited); its bokeh backgrounds are original. The Modern, Invader and Fantasy card frame parts and the Modern and Fantasy pictures without an official render are original.

## License

The source code is released under the MIT License (see `LICENSE`). It does not cover the Zombicide name, rules or card contents, which belong to CMON.

## Support

If this app is useful at your table, you can [buy me a coffee](https://buymeacoffee.com/navis62) to help me keep building and improving apps.
