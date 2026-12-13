# best-fishing-game

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/khayzui/best-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/khayzui/best-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Arwana Emas Terakhir (The Last Golden Arowana)** — 72 Indonesian fish species across 8 named waters (Danau Toba to Raja Ampat), 36 villager quests, 28 rods/lines/baits/boats, 24 medals, a filling collection album with best-weight records, day/night + weather bite tables and a tension-reel minigame — because the Golden Arowana must be caught before the dry season ends on Day 14 or Danau Sentani's festival loses its blessing.

![Catch](screenshots/1-catch.jpg)
![Album](screenshots/2-album.jpg)
![Map](screenshots/3-map.jpg)
![Village](screenshots/4-quest.jpg)

## The game

You are the young angler of Danau Sentani. The dry season ends on **Day 14**: catch the legendary **Golden Arowana** before then, or the village festival loses its blessing and the lake market closes for a year. The Golden Arowana only rises at **dawn in the rain** at Danau Sentani and Sungai Mahakam — and the *Umpan Hujan Emas* (Golden Rain Bait) makes it six times more likely to notice you.

## What's inside

- **72 real Indonesian fish species** — lele, gabus, patin jambal, belida, arwana super red, semah ikan dewa, rainbowfish Sentani, kerapu tikus, kerapu napoleon, tuna sirip kuning, and 62 more. Each has its own waters, depth zone (dangkal/tengah/dalam), active hours (fajar/siang/senja/malam), favourite weather, rarity (1–5★), weight range, coin value, body shape and colours, and a one-line story. Fish are drawn from their species data, so a tuna looks like a tuna and a ray looks like a ray.
- **8 named waters** — Danau Toba, Raja Ampat, Sungai Mahakam, Laut Banda, Teluk Tomini, Danau Sentani, Selat Sunda, Kepulauan Seribu — each with its own landmark (volcano, karst islands, mangroves, stilt village, lighthouse), weather table, species pool, travel cost and unlock condition.
- **A catch you read, not mash**: aim at a depth zone, charge the cast, watch the bobber, strike when the shrinking gold ring touches the green ring for a PERFECT hook, then reel against a tension needle — hold to reel, release to ease, keep the needle in the green zone while the fish bursts, or the line snaps.
- **36 villager quests** from named villagers (catch a species, fill a location quota, land a 15 kg giant, collect 10 rarity-4 fish…), each paying coins.
- **28 gear items** in the village shop: 6 rods, 5 lines, 9 baits, 8 accessories/boats. Gear changes cast reach, safe-zone width, bite speed, rare-species odds, deep-zone access and stamina drain.
- **A collection album** of all 72 species with silhouettes, best-weight records and completion %, plus **24 medals** and a **day log** that shows what the day was worth (catches, coins, best fish, quests, snapped lines).
- **Systems that remember**: progress saves to localStorage — album, best weights, coins, gear, quests, medals, visited waters, day and festival state.
- Day/night cycle and four weathers that genuinely move the bite tables; synthesised WebAudio sounds (splash, bite plip, reel clicks, catch fanfare); zero network requests; every pixel drawn in canvas code.

## Controls

- **Mouse**: aim at a depth zone · **hold mouse or SPACE**: charge the cast, release to throw
- **SPACE / click** when the gold ring meets the green ring: hook the fish (PERFECT in the green)
- **Hold SPACE / mouse** to reel, release to ease tension — keep the needle in the green zone
- **1–4**: Memancing (fish) / Peta (map) / Album / Desa (village: quests, shop, day log, medals)
- **P**: pause · **M**: mute · **🌙 TIDUR**: sleep to the next day

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

Hand in the entry (writes `out/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22+, no dependencies, no build step. Open `game/index.html` in desktop Chrome and play offline.

## Structure

- `game/src/data-species.js` — the 72-species table (bite data + drawing data)
- `game/src/data-world.js` — 8 locations, 36 quests, 28 gear, 24 medals
- `game/src/world.js` — simulation: bite tables, catch resolution, quests, medals, days, saves
- `game/src/render.js` — sky, landmarks, layered water, angler, line, fish, HUD
- `game/src/screens.js` — archipelago map, album grid, village (quests/shop/log/medals)
- `game/src/input.js` — keyboard + mouse, hold-and-release casting
- `game/src/sound.js` — synthesised WebAudio effects
- `game/src/shots.js` — deterministic screenshot staging through real catch resolution
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes the dossier

<sub>Entered on [make.fun](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200&ref=khayzu003) · ref=khayzu003 · MIT licensed</sub>
