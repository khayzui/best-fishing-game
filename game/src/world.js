// Simulation: state, bite tables, catch resolution, quests, medals, gear, days.
// Everything countable in the game flows through applyCatch() so the album,
// quests, medals, day log and HUD can never disagree.
import { SPECIES, GOLDEN_ID, speciesAtLocation } from './data-species.js';
import { LOCATIONS, QUESTS, GEAR, MEDALS } from './data-world.js';
import { TIMES, CASTS_PER_DAY, FESTIVAL_DAY } from './config.js';

const SAVE_KEY = 'arwana-emas-terakhir-v1';

export function gearById(id) { return GEAR.find((g) => g.id === id); }

export function gearEffects(state) {
  const fx = { cast: 0, zone: 0, bite: 1, rare: 0, deep: false, drain: 1, golden: 1 };
  for (const cat of ['rod', 'line', 'bait', 'acc']) {
    const g = gearById(state.equipped[cat]);
    if (!g) continue;
    fx.cast += g.cast || 0;
    fx.zone += g.zone || 0;
    fx.bite *= g.bite || 1;
    fx.rare += g.rare || 0;
    fx.deep = fx.deep || !!g.deep;
    fx.drain *= g.drain || 1;
    fx.golden *= g.golden || 1;
  }
  return fx;
}

export function createState(rng) {
  const state = {
    rng,
    screen: 'fishing',          // fishing | map | album | desa
    paused: false,
    coins: 120,
    day: 1,
    castsToday: 0,
    timeIdx: 0,                  // fajar
    weather: 'hujan',            // start: the golden dawn is possible on day 1
    locationId: 5,               // Danau Sentani, home
    selectedLoc: 5,
    album: {},                   // speciesId -> {n, best}
    totalCatches: 0,
    bestFish: null,              // {speciesId, weight}
    questsDone: new Set(),
    questProgress: {},           // questId -> progress for count quests
    medalsEarned: new Set(),
    gearOwned: new Set([0, 6, 11, 20]),
    equipped: { rod: 0, line: 6, bait: 11, acc: 20 },
    visited: new Set([5]),
    stats: { perfect: 0, night: 0, rain: 0, dawn: 0, rare4: 0, rarity5: 0, maxWeight: 0, golden: 0, coinsEarned: 0 },
    dayLog: freshDayLog(),
    festivalSaved: false,
    festivalOver: false,
    // fishing transient
    fish: freshFishing(),
    message: '',
    messageT: 0,
    questPage: 0,
    shopCat: 'rod',
    albumPage: 0,
    shotFreeze: false,
    time: 0,
    ambient: [],
    particles: [],
    catchBanner: null,
  };
  seedAmbient(state);
  return state;
}

export function freshDayLog() {
  return { catches: 0, coins: 0, best: null, newSpecies: 0, quests: 0, snaps: 0 };
}

export function freshFishing() {
  return {
    phase: 'idle',       // idle | charging | fly | wait | bite | reel | caught | message
    power: 0,
    aimX: 820,
    bobberX: 820,
    bobberY: 330,
    depth: 'tengah',
    flyT: 0,
    waitT: 0,
    biteWindow: 0,
    ringR: 0,
    hooked: null,        // {species, weight, coins}
    distance: 100,
    tension: 20,
    stamina: 100,
    snapT: 0,
    burstT: 0,
    burst: 0,
    jumpT: 0,
    perfect: false,
    fishX: 0,
    fishY: 0,
    reelClickT: 0,
  };
}

export function seedAmbient(state) {
  state.ambient = [];
  const pool = speciesAtLocation(state.locationId);
  for (let i = 0; i < 9; i++) {
    const sp = pool[i % pool.length];
    state.ambient.push({
      species: sp,
      x: state.rng.range(320, 1220),
      y: state.rng.range(380, 660),
      dir: state.rng.chance(0.5) ? 1 : -1,
      speed: state.rng.range(12, 34),
      size: state.rng.range(26, 54),
      phase: state.rng.range(0, 6.28),
    });
  }
}

export function timeName(state) { return TIMES[state.timeIdx]; }
export function location(state) { return LOCATIONS[state.locationId]; }
export function albumCount(state) { return Object.keys(state.album).length; }
export function albumPct(state) { return Math.floor((albumCount(state) / SPECIES.length) * 100); }

export function rollWeather(state) {
  const table = location(state).weather;
  const items = Object.entries(table).map(([w, weight]) => ({ w, weight }));
  state.weather = state.rng.weighted(items, (i) => i.weight).w;
}

// Bite weight for one species under current conditions. Spots and times matter:
// depth, time of day, weather, rarity and bait all move the number.
export function biteWeight(state, sp, depth) {
  const fx = gearEffects(state);
  let w = [0, 100, 55, 26, 9, 2.2][sp.rarity];
  if (sp.depth === depth) w *= 2.4;
  else if (Math.abs(['dangkal', 'tengah', 'dalam'].indexOf(sp.depth) - ['dangkal', 'tengah', 'dalam'].indexOf(depth)) === 1) w *= 0.55;
  else w *= 0.12;
  if (sp.times.includes(timeName(state))) w *= 2.0; else w *= 0.25;
  if (sp.weather.includes(state.weather)) w *= 1.7; else w *= 0.5;
  w *= 1 + fx.rare * (sp.rarity - 1);
  if (sp.legendary) {
    // The Golden Arowana: Sentani/Mahakam, dawn, rain. Umpan Hujan Emas multiplies it.
    const ok = (state.locationId === 5 || state.locationId === 2)
      && timeName(state) === 'fajar' && state.weather === 'hujan';
    w = ok ? 0.9 * fx.golden : 0.004;
  }
  return w;
}

export function pickSpecies(state, depth) {
  const pool = speciesAtLocation(state.locationId);
  return state.rng.weighted(pool, (sp) => biteWeight(state, sp, depth));
}

export function rollWeight(state, sp) {
  const r = Math.pow(state.rng.next(), 1.6);
  return Math.round((sp.wMin + r * (sp.wMax - sp.wMin)) * 100) / 100;
}

export function catchCoins(sp, weight) {
  const sizeFactor = 0.7 + 0.6 * ((weight - sp.wMin) / Math.max(0.01, sp.wMax - sp.wMin));
  return Math.max(2, Math.round(sp.coins * sizeFactor));
}

// Resolve one catch fully (used by gameplay, autotest and screenshot staging alike).
export function resolveCatch(state, depth, forcedSpeciesId = null) {
  const sp = forcedSpeciesId !== null ? SPECIES[forcedSpeciesId] : pickSpecies(state, depth);
  const weight = rollWeight(state, sp);
  return { species: sp, weight, coins: catchCoins(sp, weight) };
}

export function applyCatch(state, caught, opts = {}) {
  const sp = caught.species;
  const isNew = !state.album[sp.id];
  if (isNew) state.album[sp.id] = { n: 0, best: 0 };
  state.album[sp.id].n += 1;
  state.album[sp.id].best = Math.max(state.album[sp.id].best, caught.weight);
  state.totalCatches += 1;
  state.coins += caught.coins;
  state.stats.coinsEarned += caught.coins;
  state.stats.maxWeight = Math.max(state.stats.maxWeight, caught.weight);
  if (sp.rarity >= 4) state.stats.rare4 += 1;
  if (sp.rarity === 5) state.stats.rarity5 += 1;
  const t = timeName(state);
  if (t === 'malam') state.stats.night += 1;
  if (t === 'fajar') state.stats.dawn += 1;
  if (state.weather === 'hujan') state.stats.rain += 1;
  if (opts.perfect) state.stats.perfect += 1;
  if (!state.bestFish || caught.weight > state.bestFish.weight) {
    state.bestFish = { speciesId: sp.id, weight: caught.weight };
  }
  state.dayLog.catches += 1;
  state.dayLog.coins += caught.coins;
  if (isNew) state.dayLog.newSpecies += 1;
  if (!state.dayLog.best || caught.weight > state.dayLog.best.weight) {
    state.dayLog.best = { speciesId: sp.id, weight: caught.weight };
  }
  if (sp.legendary) {
    state.stats.golden += 1;
    state.festivalSaved = true;
  }
  const doneQuests = updateQuests(state, caught);
  const newMedals = updateMedals(state);
  return { isNew, doneQuests, newMedals };
}

function questSatisfied(state, q, caught) {
  switch (q.type) {
    case 'species': return caught && caught.species.name === q.target;
    case 'loc': return state.locationId === q.target;
    case 'weight': return caught && caught.weight >= q.need;
    case 'rarity': return caught && caught.species.rarity >= q.target;
    case 'total': return true;
    case 'album': return albumCount(state) >= q.need;
    default: return false;
  }
}

export function questProgressOf(state, q) {
  if (state.questsDone.has(q.id)) return q.need;
  if (q.type === 'album') return Math.min(q.need, albumCount(state));
  if (q.type === 'total') return Math.min(q.need, state.totalCatches);
  if (q.type === 'weight') return state.stats.maxWeight >= q.need ? q.need : Math.round(state.stats.maxWeight * 10) / 10;
  return state.questProgress[q.id] || 0;
}

export function updateQuests(state, caught) {
  const done = [];
  for (const q of QUESTS) {
    if (state.questsDone.has(q.id)) continue;
    if (q.type === 'species' || q.type === 'weight') {
      if (questSatisfied(state, q, caught)) completeQuest(state, q, done);
    } else if (q.type === 'loc' || q.type === 'rarity') {
      if (questSatisfied(state, q, caught)) {
        state.questProgress[q.id] = (state.questProgress[q.id] || 0) + 1;
        if (state.questProgress[q.id] >= q.need) completeQuest(state, q, done);
      }
    } else if (q.type === 'total' || q.type === 'album') {
      if (questSatisfied(state, q, caught)) completeQuest(state, q, done);
    }
  }
  return done;
}

function completeQuest(state, q, done) {
  state.questsDone.add(q.id);
  state.coins += q.reward;
  state.dayLog.quests += 1;
  state.dayLog.coins += q.reward;
  done.push(q);
}

export function medalValue(state, m) {
  switch (m.check) {
    case 'catches': return state.totalCatches;
    case 'species': return albumCount(state);
    case 'rarity5': return state.stats.rarity5;
    case 'weight': return state.stats.maxWeight;
    case 'night': return state.stats.night;
    case 'rain': return state.stats.rain;
    case 'quests': return state.questsDone.size;
    case 'visited': return state.visited.size;
    case 'golden': return state.stats.golden;
    case 'coins': return state.stats.coinsEarned;
    case 'perfect': return state.stats.perfect;
    case 'dawn': return state.stats.dawn;
    case 'rare4': return state.stats.rare4;
    default: return 0;
  }
}

export function updateMedals(state) {
  const fresh = [];
  for (const m of MEDALS) {
    if (!state.medalsEarned.has(m.id) && medalValue(state, m) >= m.need) {
      state.medalsEarned.add(m.id);
      fresh.push(m);
    }
  }
  return fresh;
}

export function locationUnlocked(state, loc) {
  if (loc.unlock.type === 'start') return true;
  if (loc.unlock.type === 'album') return albumPct(state) >= loc.unlock.value;
  if (loc.unlock.type === 'coins') return true; // travel cost gates it instead
  return true;
}

export function unlockText(loc) {
  if (loc.unlock.type === 'album') return `Album ${loc.unlock.value}%`;
  if (loc.unlock.type === 'start') return 'Rumah';
  return `Perjalanan ${loc.travel} koin`;
}

export function travelTo(state, locId) {
  const loc = LOCATIONS[locId];
  if (!locationUnlocked(state, loc)) return { ok: false, why: `Terkunci: butuh ${unlockText(loc)}` };
  if (state.coins < loc.travel) return { ok: false, why: `Koin kurang: perjalanan ${loc.travel}` };
  state.coins -= loc.travel;
  state.locationId = locId;
  state.selectedLoc = locId;
  state.visited.add(locId);
  state.fish = freshFishing();
  rollWeather(state);
  seedAmbient(state);
  updateMedals(state);
  return { ok: true };
}

export function buyGear(state, gearId) {
  const g = gearById(gearId);
  if (state.gearOwned.has(gearId)) {
    state.equipped[g.cat] = gearId;
    return { ok: true, equipped: true };
  }
  if (state.coins < g.price) return { ok: false, why: 'Koin kurang' };
  state.coins -= g.price;
  state.gearOwned.add(gearId);
  state.equipped[g.cat] = gearId;
  return { ok: true, bought: true };
}

export function advanceTime(state) {
  state.timeIdx = (state.timeIdx + 1) % TIMES.length;
}

export function sleepDay(state) {
  state.day += 1;
  state.castsToday = 0;
  state.timeIdx = 0;
  state.dayLog = freshDayLog();
  state.fish = freshFishing();
  rollWeather(state);
  seedAmbient(state);
  if (state.day > FESTIVAL_DAY && !state.festivalSaved) state.festivalOver = true;
}

export function registerCast(state) {
  state.castsToday += 1;
  if (state.castsToday % 3 === 0) advanceTime(state);
  if (state.castsToday >= CASTS_PER_DAY) {
    state.message = `Hari ${state.day} selesai. Tidur untuk hari berikutnya.`;
    state.messageT = 4;
  }
}

// --- Fishing state machine -------------------------------------------------

export function depthForX(state, x) {
  const fx = gearEffects(state);
  if (x < 640) return 'dangkal';
  if (x < 920) return 'tengah';
  return fx.deep ? 'dalam' : 'tengah';
}

export function updateFishing(state, dt, input, sound) {
  const f = state.fish;
  if (state.screen !== 'fishing' || state.paused || state.shotFreeze) return;
  const fx = gearEffects(state);

  if (f.phase === 'idle') {
    f.aimX = Math.max(430, Math.min(1240, input.mouseX || f.aimX));
    if (input.castPressed) {
      f.phase = 'charging';
      f.power = 0;
    }
  } else if (f.phase === 'charging') {
    f.power = Math.min(100, f.power + dt * 95);
    if (!input.castHeld) {
      const reach = 430 + (f.power / 100) * (640 + fx.cast * 4);
      f.bobberX = Math.max(440, Math.min(1245, f.aimX * 0.35 + reach * 0.65));
      f.depth = depthForX(state, f.bobberX);
      f.phase = 'fly';
      f.flyT = 0;
      registerCast(state);
      sound.cast();
    }
  } else if (f.phase === 'fly') {
    f.flyT += dt * 2.2;
    if (f.flyT >= 1) {
      f.phase = 'wait';
      f.waitT = state.rng.range(1.2, 3.4) / fx.bite;
      f.bobberY = 330;
      splash(state, f.bobberX, 330, 10);
      sound.splash();
    }
  } else if (f.phase === 'wait') {
    f.waitT -= dt;
    f.bobberY = 330 + Math.sin(state.time * 3) * 3;
    if (f.waitT <= 0) {
      f.phase = 'bite';
      f.biteWindow = 0.85;
      f.ringR = 46;
      sound.bite();
      splash(state, f.bobberX, 330, 6);
    }
  } else if (f.phase === 'bite') {
    f.biteWindow -= dt;
    f.ringR = Math.max(6, f.ringR - dt * 52);
    f.bobberY = 336 + Math.sin(state.time * 22) * 2;
    if (input.castPressed) {
      const perfect = f.ringR >= 14 && f.ringR <= 26;
      const good = f.ringR > 26 || perfect;
      if (good) {
        f.hooked = resolveCatch(state, f.depth);
        f.perfect = perfect;
        f.phase = 'reel';
        f.distance = 100;
        f.tension = 25;
        f.stamina = 40 + f.hooked.weight * 6 + f.hooked.species.rarity * 14;
        f.snapT = 0;
        f.burstT = state.rng.range(0.8, 1.6);
        f.burst = 0;
        if (perfect) sound.hookPerfect(); else sound.bite();
      } else {
        missFish(state, sound, 'Terlalu lambat! Ikan lepas.');
      }
    } else if (f.biteWindow <= 0) {
      missFish(state, sound, 'Ikan pergi... tekan SPACE saat lingkaran mengecil!');
    }
  } else if (f.phase === 'reel') {
    const zoneHalf = 22 + fx.zone * 0.55;
    const zoneLo = 50 - zoneHalf;
    const zoneHi = 50 + zoneHalf;
    f.burstT -= dt;
    if (f.burstT <= 0) {
      f.burst = state.rng.range(0.5, 1.0);
      f.burstT = state.rng.range(1.0, 2.2);
    }
    if (f.burst > 0) f.burst -= dt;
    const pulling = f.burst > 0;
    if (input.castHeld) {
      const inZone = f.tension >= zoneLo && f.tension <= zoneHi;
      f.distance -= dt * (inZone ? 16 : 9) * (f.stamina <= 0 ? 2.2 : 1);
      f.tension += dt * (pulling ? 34 : 17);
      f.stamina -= dt * 9 * fx.drain * (inZone ? 1.35 : 1);
      f.reelClickT -= dt;
      if (f.reelClickT <= 0) { sound.reel(); f.reelClickT = 0.09; }
    } else {
      f.tension -= dt * 30;
      f.distance += dt * (pulling ? 7 : 2.5);
      f.stamina += dt * 1.5;
    }
    if (pulling) f.tension += dt * 10;
    f.tension = Math.max(0, Math.min(100, f.tension));
    f.distance = Math.max(0, Math.min(115, f.distance));
    f.stamina = Math.max(0, Math.min(160, f.stamina));
    const angle = Math.sin(state.time * 1.7) * 0.5;
    f.fishX = 300 + (f.distance / 100) * (f.bobberX - 300) + Math.sin(angle) * 30;
    f.fishY = 400 + (f.distance / 100) * 190 + Math.cos(state.time * 2.3) * 14;
    if (f.tension > 94) {
      f.snapT += dt;
      if (f.snapT > 0.75) {
        state.dayLog.snaps += 1;
        sound.snap();
        missFish(state, sound, 'SENAR PUTUS! Jaga jarum di zona hijau.');
        return;
      }
    } else f.snapT = Math.max(0, f.snapT - dt);
    if (f.distance <= 0) {
      const result = applyCatch(state, f.hooked, { perfect: f.perfect });
      state.catchBanner = { caught: f.hooked, result, t: 0 };
      f.phase = 'caught';
      f.jumpT = 0;
      splash(state, 330, 330, 26);
      sound.catchFanfare(f.hooked.species.rarity);
      if (result.doneQuests.length) sound.quest();
      saveGame(state);
    }
  } else if (f.phase === 'caught') {
    f.jumpT += dt;
    if (state.catchBanner) state.catchBanner.t += dt;
    if (f.jumpT > 3.4 || input.castPressed) {
      f.phase = 'idle';
      f.hooked = null;
      state.catchBanner = null;
      if (state.castsToday >= CASTS_PER_DAY) sleepDay(state);
    }
  } else if (f.phase === 'message') {
    f.jumpT += dt;
    if (f.jumpT > 1.6) { f.phase = 'idle'; if (state.castsToday >= CASTS_PER_DAY) sleepDay(state); }
  }
}

function missFish(state, sound, text) {
  state.fish.phase = 'message';
  state.fish.jumpT = 0;
  state.fish.hooked = null;
  state.message = text;
  state.messageT = 2.2;
}

export function splash(state, x, y, n) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y,
      vx: state.rng.range(-70, 70),
      vy: state.rng.range(-160, -40),
      life: state.rng.range(0.35, 0.8),
      t: 0,
      size: state.rng.range(2, 4.5),
    });
  }
}

export function updateAmbient(state, dt) {
  state.time += dt;
  if (state.messageT > 0) state.messageT -= dt;
  for (const a of state.ambient) {
    a.x += a.dir * a.speed * dt;
    a.y += Math.sin(state.time * 1.4 + a.phase) * 6 * dt;
    if (a.x > 1260) a.dir = -1;
    if (a.x < 300) a.dir = 1;
  }
  state.particles = state.particles.filter((p) => {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 420 * dt;
    return p.t < p.life;
  });
}

// --- Persistence -----------------------------------------------------------

export function saveGame(state) {
  try {
    const data = {
      coins: state.coins, day: state.day, totalCatches: state.totalCatches,
      album: state.album, bestFish: state.bestFish,
      questsDone: [...state.questsDone], questProgress: state.questProgress,
      medalsEarned: [...state.medalsEarned], gearOwned: [...state.gearOwned],
      equipped: state.equipped, visited: [...state.visited], stats: state.stats,
      locationId: state.locationId, festivalSaved: state.festivalSaved,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch { /* storage unavailable: play continues in memory */ }
}

export function loadGame(state) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const d = JSON.parse(raw);
    state.coins = d.coins ?? state.coins;
    state.day = d.day ?? 1;
    state.totalCatches = d.totalCatches ?? 0;
    state.album = d.album ?? {};
    state.bestFish = d.bestFish ?? null;
    state.questsDone = new Set(d.questsDone ?? []);
    state.questProgress = d.questProgress ?? {};
    state.medalsEarned = new Set(d.medalsEarned ?? []);
    state.gearOwned = new Set(d.gearOwned ?? [0, 6, 11, 20]);
    state.equipped = d.equipped ?? state.equipped;
    state.visited = new Set(d.visited ?? [5]);
    state.stats = { ...state.stats, ...(d.stats ?? {}) };
    state.locationId = d.locationId ?? 5;
    state.selectedLoc = state.locationId;
    state.festivalSaved = !!d.festivalSaved;
    seedAmbient(state);
    return true;
  } catch {
    return false;
  }
}

export { GOLDEN_ID, FESTIVAL_DAY };
