// Deterministic screenshot staging: every shot is a real game state reached
// through the game's own cast accounting (registerCast), catch resolution
// (applyCatch) and day rollover (sleepDay), never a mock-up. Simulated casts
// count toward the 12-per-day cap exactly as in play, multi-day progress is
// spread over real slept days, and the day log therefore only ever shows the
// final day's own numbers.
import { SPECIES } from './data-species.js';
import { CASTS_PER_DAY } from './config.js';
import { resolveCatch, applyCatch, buyGear, seedAmbient, registerCast, sleepDay } from './world.js';

function speciesByName(name) {
  return SPECIES.findIndex((s) => s.name === name);
}

// One simulated cast through real accounting: the cast is registered at the
// throw (as in play), then the catch resolves and applies. If the day's 12
// casts are used up, the day rolls over through sleepDay first.
function simCast(state, speciesName, depth = 'tengah', perfect = false) {
  if (state.castsToday >= CASTS_PER_DAY) sleepDay(state);
  registerCast(state);
  const id = speciesByName(speciesName);
  const caught = resolveCatch(state, depth, id);
  return { caught, result: applyCatch(state, caught, { perfect }) };
}

// A cast that catches nothing (still counts toward the day). A snap also
// records the broken line in the day log, as the reel minigame does.
function simMiss(state, snap = false) {
  if (state.castsToday >= CASTS_PER_DAY) sleepDay(state);
  registerCast(state);
  if (snap) state.dayLog.snaps += 1;
}

function gotoLoc(state, locId) {
  state.locationId = locId;
  state.visited.add(locId);
}

// Sleep forward to a target day through the real rollover (casts reset, day
// log cleared, weather rerolled, time back to fajar), then pin the day's
// weather so the staged catches land under known conditions.
function startDay(state, targetDay, weather) {
  while (state.day < targetDay) sleepDay(state);
  if (weather) state.weather = weather;
  state.timeIdx = 0;
}

export function stageShot(state, name) {
  state.shotFreeze = true;
  if (name === 'catch') {
    // Cover shot: 6 catches over 3 days at Laut Banda; the big rarity-4 tuna
    // is catch #6, landed on day 3 with 3 of 12 casts used.
    gotoLoc(state, 3); // Laut Banda
    state.selectedLoc = 3;
    state.weather = 'cerah';
    seedAmbient(state);
    // Day 1-2: two catches a day.
    simCast(state, 'Cakalang', 'tengah');
    simCast(state, 'Tongkol', 'tengah');
    startDay(state, 2, 'cerah');
    simCast(state, 'Kembung', 'dangkal');
    simCast(state, 'Kakap Merah', 'dalam');
    // Day 3: one miss, then the tuna at siang as catch #6.
    startDay(state, 3, 'cerah');
    simMiss(state);
    simCast(state, 'Layang', 'dangkal');
    const big = simCast(state, 'Tuna Sirip Kuning', 'tengah', true);
    state.fish.phase = 'caught';
    state.fish.hooked = big.caught;
    state.fish.jumpT = 0.55; // frozen at jump apex
    state.fish.tension = 58;
    state.fish.stamina = 0;
    state.fish.distance = 0;
    state.catchBanner = { caught: big.caught, result: big.result, t: 0 };
    state.screen = 'fishing';
  } else if (name === 'album') {
    // 47 real catches spread over 9 slept days (5-6 catches + 1 miss a day),
    // so the album genuinely fills within the 12-casts-per-day cap.
    const plan = [
      ['Lele Lokal', 5], ['Mujair', 5], ['Betok Puyu', 5], ['Sepat Mutiara', 5],
      ['Pelangi Merah', 5], ['Rainbowfish Sentani', 5], ['Nila Merah', 5], ['Gurame', 5],
      ['Cupang Alam', 5], ['Tambakan', 5], ['Pelangi Biru', 5], ['Arwana Irian', 5],
      ['Patin Jambal', 2], ['Gabus Haruan', 2], ['Baung', 2], ['Belida Borneo', 2],
      ['Hampala', 2], ['Jelawat', 2], ['Botia Macan', 2], ['Toman', 2],
      ['Arwana Super Red', 2], ['Semah Ikan Dewa', 2], ['Lais', 2], ['Juaro', 2],
      ['Mas Lokal', 0], ['Tawes', 0], ['Jurung', 0], ['Nilem', 6],
      ['Tor Soro', 6], ['Sidat Kembang', 6], ['Bandeng', 7], ['Baronang', 7],
      ['Ekor Kuning', 7], ['Kurisi', 7], ['Kembung', 7], ['Belanak', 7],
      ['Kakap Merah', 3], ['Tuna Sirip Kuning', 3], ['Cakalang', 3], ['Tongkol', 3],
      ['Kerapu Macan', 1], ['Jenaha', 1], ['Kuwe', 1], ['Pari Karang', 1],
      ['Kakap Putih', 4], ['Alu-alu', 4], ['Bilis', 4],
    ];
    const perDay = [6, 5, 5, 5, 5, 5, 5, 5, 6];
    const weathers = ['hujan', 'cerah', 'berawan', 'cerah', 'hujan', 'berawan', 'cerah', 'berawan', 'cerah'];
    let idx = 0;
    perDay.forEach((count, d) => {
      startDay(state, d + 1, weathers[d]);
      simMiss(state);
      for (let i = 0; i < count; i++) {
        const [spName, locId] = plan[idx++];
        gotoLoc(state, locId);
        simCast(state, spName, SPECIES[speciesByName(spName)].depth);
      }
    });
    gotoLoc(state, 5);
    state.selectedLoc = 5;
    state.screen = 'album';
  } else if (name === 'map') {
    // 24 catches over 3 days, so the map's album progress fits the daily cap.
    const plan = [
      ['Lele Lokal', 5], ['Mujair', 5], ['Pelangi Merah', 5], ['Gurame', 5],
      ['Patin Jambal', 2], ['Gabus Haruan', 2], ['Hampala', 2], ['Belida Borneo', 2],
      ['Bandeng', 7], ['Baronang', 7], ['Kembung', 7], ['Ekor Kuning', 7],
      ['Mas Lokal', 0], ['Semah Ikan Dewa', 0], ['Tawes', 0],
      ['Kakap Merah', 3], ['Tuna Sirip Kuning', 3], ['Cakalang', 3],
      ['Kakap Putih', 4], ['Bilis', 4], ['Alu-alu', 4],
      ['Kerapu Macan', 1], ['Kuwe', 1], ['Jenaha', 1],
    ];
    const perDay = [9, 8, 7];
    const weathers = ['cerah', 'berawan', 'cerah'];
    let idx = 0;
    perDay.forEach((count, d) => {
      startDay(state, d + 1, weathers[d]);
      simMiss(state);
      for (let i = 0; i < count; i++) {
        const [spName, locId] = plan[idx++];
        gotoLoc(state, locId);
        simCast(state, spName, SPECIES[speciesByName(spName)].depth);
      }
    });
    gotoLoc(state, 5);
    state.selectedLoc = 1; // Raja Ampat selected: shows unlock + stars
    state.screen = 'map';
  } else if (name === 'quest') {
    // Six days of real progress: 14 perfect catches over days 1-5 build 18
    // lifetime quests, then day 6 lands 9 catches in 11 casts (one snapped
    // line) and finishes 5 more quests, for 23/36 lifetime and 9/24 medals.
    // Day 1-2 rain earns the rain medal; two fajar catches a day earn dawn.
    const days = [
      { weather: 'hujan', casts: [['Lele Lokal', 5], ['Mujair', 5], null, ['Pelangi Merah', 5]] },
      { weather: 'hujan', casts: [['Gabus Haruan', 2], ['Nila Merah', 5], null, ['Betok Puyu', 5]] },
      { weather: 'cerah', casts: [['Gurame', 5], ['Ikan Kaca', 5], null, ['Hampala', 2]] },
      { weather: 'berawan', casts: [['Bandeng', 7], ['Patin Jambal', 2], null] },
      { weather: 'cerah', casts: [['Toman', 2], ['Kakap Merah', 3], null, ['Cakalang', 3]] },
    ];
    days.forEach((day, d) => {
      startDay(state, d + 1, day.weather);
      for (const entry of day.casts) {
        if (entry === null) { simMiss(state); continue; }
        const [spName, locId] = entry;
        gotoLoc(state, locId);
        simCast(state, spName, SPECIES[speciesByName(spName)].depth, true);
      }
    });
    // Day 6: a snapped line, three new species with their quests, repeats.
    startDay(state, 6, 'berawan');
    simMiss(state, true);
    gotoLoc(state, 5); simCast(state, 'Lele Lokal', 'dalam');
    gotoLoc(state, 5); simCast(state, 'Mujair', 'tengah');
    gotoLoc(state, 5); simCast(state, 'Rainbowfish Sentani', 'dangkal', true);
    gotoLoc(state, 5); simCast(state, 'Gurame', 'tengah');
    gotoLoc(state, 3); simCast(state, 'Tuna Sirip Kuning', 'tengah', true);
    gotoLoc(state, 7); simCast(state, 'Bandeng', 'tengah');
    gotoLoc(state, 3); simCast(state, 'Kakap Merah', 'dalam');
    gotoLoc(state, 0); simCast(state, 'Semah Ikan Dewa', 'dalam', true);
    gotoLoc(state, 5); simCast(state, 'Gabus Haruan', 'tengah');
    simMiss(state);
    gotoLoc(state, 5);
    state.selectedLoc = 5;
    buyGear(state, 2);  // Joran Karbon Ringan
    buyGear(state, 15); // Udang Hidup
    buyGear(state, 24); // Perahu Sampan
    state.shopCat = 'rod';
    state.questPage = 0;
    state.screen = 'desa';
  }
  return state;
}
