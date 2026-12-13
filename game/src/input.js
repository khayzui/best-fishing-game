// Keyboard + mouse input. Cast is hold-and-release (mouse or SPACE);
// the same hold reels during the tension minigame, so a catch is read, not mashed.
import { hitButton } from './ui.js';
import { travelTo, buyGear, sleepDay, saveGame } from './world.js';
import { QUESTS } from './data-world.js';

export function createInput(canvas, state, sound, view) {
  const input = { mouseX: 820, mouseY: 330, castHeld: false, castPressed: false };

  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * view.W,
      y: ((e.clientY - r.top) / r.height) * view.H,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    input.mouseX = p.x;
    input.mouseY = p.y;
  });

  canvas.addEventListener('mousedown', (e) => {
    sound.ensure();
    const p = toGame(e);
    input.mouseX = p.x;
    input.mouseY = p.y;
    const btn = hitButton(p.x, p.y);
    if (btn) {
      handleAction(state, btn.action, sound);
      return;
    }
    input.castHeld = true;
    input.castPressed = true;
  });

  window.addEventListener('mouseup', () => { input.castHeld = false; });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      sound.ensure();
      if (!input.castHeld) input.castPressed = true;
      input.castHeld = true;
    } else if (e.key === '1') setScreen(state, 'fishing', sound);
    else if (e.key === '2') setScreen(state, 'map', sound);
    else if (e.key === '3') setScreen(state, 'album', sound);
    else if (e.key === '4') setScreen(state, 'desa', sound);
    else if (e.key === 'p' || e.key === 'P') { state.paused = !state.paused; sound.click(); }
    else if (e.key === 'm' || e.key === 'M') {
      sound.muted = !sound.muted;
      state.message = sound.muted ? 'Suara mati' : 'Suara hidup';
      state.messageT = 1.2;
    } else if (e.key === 'ArrowLeft' && state.screen === 'fishing') {
      input.mouseX = Math.max(430, input.mouseX - 40);
    } else if (e.key === 'ArrowRight' && state.screen === 'fishing') {
      input.mouseX = Math.min(1240, input.mouseX + 40);
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') input.castHeld = false;
  });

  return input;
}

export function setScreen(state, screen, sound) {
  state.screen = screen;
  sound.click();
}

export function handleAction(state, action, sound) {
  if (!action) return;
  switch (action.type) {
    case 'screen':
      setScreen(state, action.screen, sound);
      break;
    case 'pause':
      state.paused = !state.paused;
      sound.click();
      break;
    case 'sleep':
      sleepDay(state);
      state.message = `Hari ${state.day} dimulai. Cuaca: ${state.weather}. Festival ${Math.max(0, 14 - state.day + 1)} hari lagi!`;
      state.messageT = 3.5;
      saveGame(state);
      sound.travel();
      break;
    case 'selectLoc':
      state.selectedLoc = action.id;
      sound.click();
      break;
    case 'travel': {
      const r = travelTo(state, action.id);
      if (r.ok) {
        state.screen = 'fishing';
        state.message = `Tiba di ${state.locationId !== undefined ? '' : ''}perairan baru. Selamat memancing!`;
        state.message = 'Tiba! Perhatikan zona, jam, dan cuaca.';
        state.messageT = 3;
        saveGame(state);
        sound.travel();
      } else {
        state.message = r.why;
        state.messageT = 2.5;
        sound.snap();
      }
      break;
    }
    case 'buy': {
      const r = buyGear(state, action.id);
      if (r.ok) {
        state.message = r.bought ? 'Gear baru dibeli dan dipakai!' : 'Gear dipakai.';
        state.messageT = 2;
        saveGame(state);
        sound.coin();
      } else {
        state.message = r.why;
        state.messageT = 2;
        sound.snap();
      }
      break;
    }
    case 'shopCat':
      state.shopCat = action.cat;
      sound.click();
      break;
    case 'questPage': {
      const pages = Math.ceil(QUESTS.length / 7);
      state.questPage = Math.max(0, Math.min(pages - 1, state.questPage + action.d));
      sound.click();
      break;
    }
    default:
      break;
  }
}
