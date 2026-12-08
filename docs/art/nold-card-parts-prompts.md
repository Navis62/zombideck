# Night of the Living Dead card parts: prompts for Codex

The Night of the Living Dead universe (Night of the Living Dead: A Zombicide Game, 2020) will draw its Ghoul cards
like the other universes: **blank card parts** taken from the look of the printed cards, a **clean cut-out** of each
Ghoul standing on the card background, and the app writes every text itself, in ten languages.

The card background is already done: `assets/nold/cards/background-spawn.jpg` (736x1024, sepia field with distant
ghouls). Every size below is given for a card of that size, **736x1024**.

## The printed cards

References are in `.art-sources/nold/` (scans from the Tabletop Simulator mod, small: about 237x367):

- `card-walker-23.jpg`, `card-breaker-30.jpg`, `card-fatty-34.jpg` are **spawn cards**:
  - an off-white paper title strip across the top, about 13 % of the card height, with a slightly torn, uneven bottom edge and a soft dark shadow under it;
  - the title in black condensed capitals at the top left, the card number small at the top right;
  - the Ghoul in black and white (blue-grey tint) standing on the brown background;
  - on the right, four count boxes stacked from top to bottom (Red, Orange, Yellow, Blue). Each box is a white square with a thick, slightly rough black ink outline and "x9" in big black condensed type. A coloured strip touches each box on its right and runs off the right edge of the card.
- `card-relative-38.jpg` is a **Relative card**:
  - the title strip is mid-grey, not white, and taller (about 20 % of the card height). It holds the title and a two-line italic quote under it, right-aligned.
  - Instead of the first three count boxes there is one tall white text panel ("1 Relative / Survivors shift to Romero ID"). The three coloured strips stay beside it, one per level.
  - Lower down, a separate wide white box at the Blue level reads "NOTHING!", with its blue strip.
- `card-barricade-walkers-43.jpg`, `card-barricade-fatties-45.jpg` and `card-barricade-breakers-46.jpg` are **Barricade & Door Opening cards**:
  - a near-black frame: a wide black top band with the two-line title in white condensed capitals and the number;
  - a black bottom band with a two-line white italic quote;
  - thin black edges on the left and right;
  - the Ghoul and the background show through the window in the middle;
  - the same tall white text panel and wide Blue box as the Relative card, but the panel holds a round icon above "On every Zone with: WALKERS".
- `card-back.jpg` is the card back.
- `rulebook-walker.png` and `rulebook-relative.png` are the Walker and the Relative (Johnny) as the rulebook prints them, a little larger than on the cards.

## Instructions for Codex

1. **No text, no letters, no numbers** on any card part: the app writes titles, counts, rules, quotes and numbers. The
   only exception is the card back (section 3), which keeps its printed logo.
2. Every card part is a flat front view, no perspective, no drop shadow outside the part, the same ink line weight on
   every part (the thick, slightly rough black outline of the printed boxes) so that they fit together.
3. Save each file at the exact path and size given. PNG with transparency outside the part; JPEG quality 85 where the
   entry says JPEG. Keep each card part under 200 KB, each cut-out under 1.5 MB, the card back under 400 KB.
4. Do not touch any other file: the code is wired separately. Report the files written, and for each cut-out what you
   had to repaint.

## 1. Card parts, `assets/nold/cards/`

Tintable parts are drawn **neutral white / light grey** so that the app colours them per Danger Level.

| File | Size | Subject |
|---|---|---|
| `title-strip.png` | 736x150 | The spawn card title strip, blank: off-white paper (#EDE8DD) with a faint paper grain, straight top edge, a slightly torn and uneven bottom edge (small irregular bites, no big tears), a soft dark shadow just under that edge. Transparent below the shadow. |
| `title-strip-relative.png` | 736x220 | The Relative title strip, blank: the same strip in mid-grey (#77746F) with a faint grain, taller, the same torn bottom edge and shadow. |
| `frame-barricade.png` | 736x1024 | The Barricade & Door Opening frame, blank: near-black (#141414) with a very faint grain. Top band 0 to 220 px with a slightly torn bottom edge. Bottom band 870 to 1024 px with a slightly torn top edge. Left and right edges 12 px wide. **Transparent window** in between, where the background and the Ghoul show. |
| `count-box.png` | 135x135 | One count box, blank: a white square (#F4F2EC) with a thick (about 7 px) slightly rough black ink outline on all four sides, flat fill. |
| `level-strip.png` | 80x135 | One Danger Level strip, blank and neutral white: a flat rectangle with the same black outline on its top, left and bottom sides, the right end cut straight (it runs off the card). The app tints it red, orange, yellow or blue. |
| `text-panel.png` | 330x430 | The tall text panel of the Relative and Barricade cards, blank: the same white and the same black outline as `count-box.png`, square corners. |
| `text-box.png` | 330x130 | The wide Blue-level box ("NOTHING!", "Nothing happens"), blank: the same white and outline. |
| `icon-barricade.png` | 160x160 | The round icon of the Barricade & Door Opening cards: a black disc with a thin dark edge and, on it, the bright green (#4FD14F) open-barricade mark (broken boards / an opened door, as printed). Look at the three Barricade references and copy the mark as closely as their size allows. Transparent outside the disc. |

## 2. Clean cut-outs of the Ghouls, `assets/nold/zombies/`

Cut each Ghoul out of its source and **restore only what the printed labels hide**: the title strip, the count boxes,
the text panel and the Barricade frame. Continue the limbs, clothes, the brick and the ground exactly as drawn, in the
same black and white rendering with its blue-grey tint. Add nothing new, and change neither the face nor the pose.
Remove the brown background entirely.

PNG with alpha, the Ghoul about 1000 px tall, transparent margin of 20 px. The card scans are small, so redraw the
detail at that size in the same style, sharp, without upscaling blur.

| Source in `.art-sources/nold/` | Output |
|---|---|
| `rulebook-walker.png`, `card-walker-23.jpg` | `walker-official.png`: the old man in a dark suit, arms low and bent, as on the card (the rulebook figure is the same ghoul, use it for the detail) |
| `card-breaker-30.jpg` | `breaker-official.png`: the man in a plaid shirt, the brick raised in his right hand |
| `card-fatty-34.jpg` | `fatty-official.png`: the heavy shirtless man in white shorts, arms spread |
| `rulebook-relative.png`, `card-relative-38.jpg` | `relative-official.png`: Johnny, dark suit, striped tie, gloved hands, as on the card |

## 3. Card back, `assets/nold/cards/back.jpg`

**736x1024 JPEG**: the printed card back of `card-back.jpg` redrawn sharp at that size. It shows the "NIGHT OF THE
LIVING DEAD" title in white distressed lettering, the crowd of sepia ghouls below it and the Zombicide logo at the
bottom right, on a near-black ground.
- Keep the layout, the lettering and the logo exactly as printed: this is the official back, not a new design.
- Leave out the tiny vertical copyright line on the left edge.
- Square corners: the app rounds them.
