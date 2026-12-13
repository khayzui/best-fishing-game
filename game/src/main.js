// Arwana Emas Terakhir — boot, game loop, autotest. 72 species, 8 waters,
// 36 quests, 28 gear, 24 medals: catch the Golden Arowana before Day 14 ends.
import { W, H } from './config.js';
import { RNG, seedFromQuery } from './random.js';
import { Sound } from './sound.js';
import {
  createState, updateFishing, updateAmbient, loadGame,
  resolveCatch, applyCatch, buyGear, travelTo, albumCount,
  registerCast, sleepDay,
} from './world.js';
import { resetButtons } from './ui.js';
import { drawFishingScene } from './render.js';
import { drawMap, drawAlbum, drawDesa } from './screens.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const qs = new URLSearchParams(location.search);
const seed = seedFromQuery(qs, 7);
const rng = new RNG(seed);
const state = createState(rng);
const sound = new Sound();

const shotName = qs.get('shot');
const autotest = qs.get('autotest') === '1';
if (shotName) {
  stageShot(state, shotName);
} else if (!autotest) {
  loadGame(state);
}
const input = createInput(canvas, state, sound, { W, H });

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
}
window.addEventListener('resize', resize);
resize();

function frameTransform() {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  const ox = (canvas.width - W * scale) / 2;
  const oy = (canvas.height - H * scale) / 2;
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  ctx.fillStyle = '#06121e';
  ctx.fillRect(-ox / scale, -oy / scale, canvas.width / scale, canvas.height / scale);
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.paused) {
    updateAmbient(state, dt);
    updateFishing(state, dt, input, sound);
  }
  input.castPressed = false;
  frameTransform();
  resetButtons();
  if (state.screen === 'map') drawMap(ctx, state);
  else if (state.screen === 'album') drawAlbum(ctx, state);
  else if (state.screen === 'desa') drawDesa(ctx, state);
  else drawFishingScene(ctx, state);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Headless full-loop test: cast resolution -> catch -> album -> quest -> buy -> travel.
if (autotest) {
  const details = [];
  const check = (name, cond) => details.push({ name, ok: !!cond });
  try {
    const before = albumCount(state);
    registerCast(state);
    const c1 = resolveCatch(state, 'tengah');
    const r1 = applyCatch(state, c1, { perfect: true });
    check('catch counted', state.totalCatches === 1);
    check('album incremented or repeat', albumCount(state) >= before);
    check('coins paid', state.coins > 120);
    check('day log updated', state.dayLog.catches === 1);
    // quest: force Lele Lokal for quest 0
    registerCast(state);
    const lele = resolveCatch(state, 'dalam', 0);
    applyCatch(state, lele);
    check('quest 0 completed', state.questsDone.has(0));
    check('medal first catch', state.medalsEarned.has(0));
    // buy upgrade
    state.coins += 2000;
    const buy = buyGear(state, 2);
    check('buy rod ok', buy.ok && state.equipped.rod === 2);
    // travel
    const tr = travelTo(state, 2);
    check('travel Mahakam ok', tr.ok && state.locationId === 2);
    // golden arowana path
    registerCast(state);
    const golden = resolveCatch(state, 'dangkal', 12);
    applyCatch(state, golden);
    check('golden saves festival', state.festivalSaved === true);
    // cast accounting + day rollover: casts cover catches, sleep resets the log
    check('casts cover catches today', state.castsToday >= state.dayLog.catches);
    const castsBefore = state.castsToday;
    registerCast(state);
    check('cast counted', state.castsToday === castsBefore + 1);
    const dayBefore = state.day;
    sleepDay(state);
    check('sleep resets day log', state.day === dayBefore + 1 && state.castsToday === 0
      && state.dayLog.catches === 0 && state.dayLog.quests === 0 && state.dayLog.coins === 0);
    // screens render without throwing
    for (const s of ['map', 'album', 'desa', 'fishing']) {
      state.screen = s;
      resetButtons();
      if (s === 'map') drawMap(ctx, state);
      else if (s === 'album') drawAlbum(ctx, state);
      else if (s === 'desa') drawDesa(ctx, state);
      else drawFishingScene(ctx, state);
      check(`render ${s}`, true);
    }
  } catch (err) {
    details.push({ name: `exception: ${err.message}`, ok: false });
  }
  window.__autotest = { ok: details.every((d) => d.ok), details };
}

window.__game = { state };
