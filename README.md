[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ruirui120/best-roguelike-deckbuilder-game-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ruirui120/best-roguelike-deckbuilder-game-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# Kilnheart Menagerie — Deck of the Porcelain Beasts

A keeper with a kiln in its belly climbs fifteen floating islands to free a menagerie of cracked porcelain. Build a deck of fired beasts, read each enemy’s next move, and break the Crownkiln’s spell.

![The keeper faces a Cinder Boar, Jadeback and Dusk Moth with five beasts in hand](screenshots/1-combat.jpg)

## Run locally

From the repository root, serve the static files with any local web server. For example, with Python 3 installed, run

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory game
```

Open [the title screen](http://127.0.0.1:8080/) in desktop Chrome. The game uses local ES modules, inline SVG, CSS and synthesized Web Audio. It needs no build step, package install or internet connection.

Pick Apprentice, Keeper or Artisan. The seed controls the island layout, encounters, draws and offers. To replay a route, open [seed 74192](http://127.0.0.1:8080/?seed=74192), choose the same difficulty and repeat your choices. Reloading starts over.

## Play a turn

1. Travel to a glowing room. In a fight, check the symbols above the beasts. A sword with **6 × 2** means two separate hits of 6. Block absorbs hits until your next turn.
2. Spend your three Energy on the five cards in hand. Select an Attack and compare the damage previews before choosing a target. Skills without a target resolve immediately.
3. **Fire the kiln** by playing an Attack and a Skill in either order. Once per turn the Keeper’s Seal deals 3 damage to every enemy. Watch the two symbols over the keeper light up.
4. End your turn to discard the hand and let the beasts act. Draw five fresh cards. The discard pile reshuffles when the draw pile runs out.
5. After a win, take one of three rewards or skip the draft. Look for a market to trim the deck, a kiln to fire a card into its stronger **+** form, or a shrine to make a trade.

## Controls

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Choose difficulty, room, reward or trade | Arrow keys, then Enter | Click an option |
| Begin | Enter | Click Begin run |
| Play a card | 1–5, up to 9 after extra draws | Hover to inspect, click to play |
| Aim and confirm | Arrow keys, then Enter | Click a beast |
| Cancel aim or close a panel | Esc | Right-click |
| End turn with no target selected | Enter or Space | Click End Turn |
| View deck or map | D or G | Click Deck or the map |
| Inspect draw, discard or exhaust | A, S or X | Click a pile |
| Navigate a collection | Arrows, Page Up, Page Down, Enter | Click a row or page button |
| Drink a tonic in combat | Q or W | Click a bottle |
| Battle history | L | Click Battle log |
| Pause and open the guide | H or ? | Click the question mark |
| Toggle sound | M | Click the speaker |
| Return to the title with a new seed | R, confirm during a run | New run in the guide or on the result screen |

## Systems

- **Deck building.** Start with ten cards. Each of the 36 distinct cards has a fired version. Teal and gold ribbons mark uncommon and rare cards. Powers last all fight. Exhausted cards rejoin the deck after combat.
- **Glazes and flaws.** Glaze adds damage to each hit. Cracked increases incoming attack damage by 50%. Weakened reduces outgoing attacks by 25%. Ember burns through Block after acting. These three flaws lose one stack per round.
- **Beast encounters.** Eight ordinary beasts, two elite guardians and a two-phase boss use distinct intent cycles. Watch for multi-hit attacks, defenses, buffs and debuffs.
- **The Kiln Isles.** Branch through battles, elites, markets, kiln rests, shrines and treasure on the way to the boss. Gold buys cards, relics and card removal. Fourteen relics and four kinds of tonic in two slots change combat and recovery.
- **Run results.** Victory and defeat show floor, deck size, damage, turns, beasts freed, kiln fires, score and rank. Difficulty affects health, enemy strength and score.

## Checkpoints and packaging

The four playable checkpoints use the normal game renderer. [Combat](http://127.0.0.1:8080/?shot=combat&seed=74192), [map](http://127.0.0.1:8080/?shot=map&seed=74192), [reward](http://127.0.0.1:8080/?shot=reward&seed=74192) and [boss](http://127.0.0.1:8080/?shot=boss&seed=74192) match the capture order in `shots.json`. The screenshots are direct 1280×720 Chromium JPEG captures.

Run the regression tests and package the entry using Node.js 22.18 or later.

```sh
node --test tests/menagerie.test.mjs
mkdir -p /tmp/rogue-out
MAKEFUN_OUTPUT_DIR=/tmp/rogue-out node main.ts
```

The packager copies `game/` and `screenshots/` and writes `dossier.json` with the supplied make.fun library. Without the environment variable it writes to `/output`.

[MIT license](LICENSE)

<sub>Entered on [make.fun](https://make.fun/?ref=wp99nnnj&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
