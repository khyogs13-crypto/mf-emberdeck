# EMBERDECK — stoke Heat with every Attack, erupt, burn the deck

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/khyogs13-crypto/mf-emberdeck/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/khyogs13-crypto/mf-emberdeck/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**🔥 Emberdeck** — a two-act roguelike deckbuilder up a burning tower. Every Attack you play stokes your **Heat** meter; at full Heat your deck **erupts** in an Ember Burst: 10 damage to every foe and a fresh card drawn. Chain cheap attacks to erupt twice in a turn, or build poison, block-scaling, exhaust and draw/discard synergies instead — then take the Cinder Crown from the Vessel of the First Flame.

## What's inside

- 🗼 **Two acts** of branching tower map: battles, elites, mystery events, rest sites, shops and a boss per act (The Kiln King, then the Vessel of the First Flame)
- 🃏 **33 cards** (starter + common/uncommon/rare pool), every one upgradeable; rewards offer 1 of 3 after each fight
- 👹 **16 enemy types** with telegraphed intents — the badge above each foe shows exactly what it does next
- ☠️ Statuses: Vulnerable, Weak, Poison (ignores Block), Strength, Thorns; Block, Energy, draw/discard/exhaust piles
- ❤️‍🔥 **14 relics**, 5 potions, gold, card removal and upgrades at shops and rests, 6 mystery events
- ✨ Juice everywhere: pooled ember particles, trauma screen shake, hit-stop, floating damage numbers, card fan hover, turn banners, and fully procedural WebAudio sound (no audio files)
- ⌨️ Mouse, touch and keyboard (1–9 play cards, E ends turn, Esc pauses, M mutes, D views deck); respects `prefers-reduced-motion`
- 🌱 Seeded runs (`?seed=12345`), score summary, permadeath — the tower reshuffles every climb
- 📴 Fully offline: plain HTML/CSS/ES modules, no libraries, no network at runtime, original SVG creatures

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or hand the entry in exactly as the grader does (Node 22+):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

## Layout

- `game/index.html` + `game/src/` — the game (`cards.js`, `foes.js`, `treasures.js` data; `combat.js` engine; `run.js` map/run state; `render.js` screens; `fx.js` particles/shake; `audio.js` synth SFX; `sprites.js` SVG creatures; `main.js` controller)
- `main.ts` — entry program; `serve.ts` — tiny local static server; `vendor/makefun-game.ts` — the kit's dossier builder, copied unchanged
- `screenshots/` — cover, map, reward and title shots of the real game

---

<sub>Entered on [make.fun](https://make.fun/?ref=kn9de2q1&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
