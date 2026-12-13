// The three non-fishing screens: archipelago map, 72-species album, village
// (36 quests + 28-item shop + day log + 24 medals). All data-driven.
import { W, H, UI, FESTIVAL_DAY } from './config.js';
import { SPECIES, speciesAtLocation } from './data-species.js';
import { LOCATIONS, QUESTS, GEAR, MEDALS, GEAR_CAT_LABEL } from './data-world.js';
import { albumCount, albumPct, locationUnlocked, unlockText, questProgressOf, medalValue, gearEffects } from './world.js';
import { panel, text, button, bar, stars, buttons } from './ui.js';
import { drawFish, drawTopBar, drawPause } from './render.js';

function shortName(name) {
  const map = {
    'Arwana Super Red': 'Arwana S.Red',
    'Rainbowfish Sentani': 'Rainbowfish',
    'Semah Ikan Dewa': 'Semah Dewa',
    'Tuna Sirip Kuning': 'Tuna S.Kuning',
    'Kerapu Napoleon': 'K.Napoleon',
    'Sepat Mutiara': 'Sepat Mutiara',
    'Sidat Kembang': 'Sidat Kembang',
    'Rasbora Sumatera': 'Rasbora',
    'Hiu Karang Kecil': 'Hiu Karang',
    'Belida Borneo': 'Belida Borneo',
  };
  return map[name] || name;
}

function screenBg(ctx, state) {
  const g = ctx.createLinearGradient(0, 54, 0, H);
  g.addColorStop(0, '#123a56');
  g.addColorStop(1, '#081c2c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 54, W, H - 54);
  drawTopBar(ctx, state);
}

export function drawMap(ctx, state) {
  screenBg(ctx, state);
  text(ctx, 'PETA NUSANTARA — 8 perairan, 72 spesies', 24, 92, { font: 'bold 24px "Segoe UI", system-ui, sans-serif' });
  text(ctx, `Album ${albumCount(state)}/72 (${albumPct(state)}%) · Terkunjungi ${state.visited.size}/8 · Klik lokasi untuk berangkat`, 24, 116, { color: UI.dim, font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
  // stylised archipelago landmasses
  ctx.save();
  ctx.fillStyle = '#2e6b4f';
  ctx.strokeStyle = 'rgba(160,230,190,0.35)';
  const land = (pts) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  };
  land([[110, 150], [210, 170], [250, 300], [210, 420], [140, 400], [105, 260]]);            // Sumatra
  land([[240, 450], [420, 440], [470, 470], [300, 485], [240, 470]]);                        // Jawa
  land([[400, 220], [540, 200], [580, 300], [520, 400], [420, 390], [390, 300]]);            // Kalimantan
  land([[590, 210], [660, 200], [690, 260], [640, 300], [700, 340], [660, 380], [610, 320], [585, 260]]); // Sulawesi
  land([[720, 380], [800, 360], [830, 400], [760, 430], [715, 410]]);                        // Maluku/Banda
  land([[800, 200], [940, 190], [985, 260], [960, 350], [850, 370], [800, 300]]);            // Papua
  ctx.restore();
  // location nodes
  for (const loc of LOCATIONS) {
    const unlocked = locationUnlocked(state, loc);
    const here = state.locationId === loc.id;
    const selected = state.selectedLoc === loc.id;
    ctx.save();
    ctx.fillStyle = here ? UI.gold : (unlocked ? '#2fd4a7' : '#5a6b78');
    ctx.strokeStyle = selected ? '#fff' : 'rgba(0,0,0,0.4)';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.beginPath(); ctx.arc(loc.mapX, loc.mapY, here ? 15 : 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0a1c2c';
    ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.visited.has(loc.id) ? '✓' : (unlocked ? '●' : '🔒'), loc.mapX, loc.mapY + 4);
    ctx.restore();
    text(ctx, loc.name, loc.mapX, loc.mapY - 22, { align: 'center', color: here ? UI.gold : UI.ink, font: 'bold 14px "Segoe UI", system-ui, sans-serif', shadow: true });
    text(ctx, `${speciesAtLocation(loc.id).length} spesies`, loc.mapX, loc.mapY + 30, { align: 'center', color: UI.dim, font: '12px "Segoe UI", system-ui, sans-serif', shadow: true });
    if (here) text(ctx, 'KAMU DI SINI', loc.mapX, loc.mapY + 46, { align: 'center', color: UI.gold, font: 'bold 11px "Segoe UI", system-ui, sans-serif', shadow: true });
    buttons.push({ x: loc.mapX - 52, y: loc.mapY - 34, w: 104, h: 68, action: { type: 'selectLoc', id: loc.id } });
  }
  // info panel
  const loc = LOCATIONS[state.selectedLoc];
  const unlocked = locationUnlocked(state, loc);
  panel(ctx, 1010, 130, 256, 470);
  text(ctx, loc.name, 1026, 164, { font: 'bold 20px "Segoe UI", system-ui, sans-serif' });
  text(ctx, loc.region, 1026, 186, { color: UI.dim, font: 'bold 13px "Segoe UI", system-ui, sans-serif' });
  wrapText(ctx, loc.blurb, 1026, 214, 226, 18, { color: UI.ink, font: '14px "Segoe UI", system-ui, sans-serif' });
  const pool = speciesAtLocation(loc.id);
  const caughtHere = pool.filter((s) => state.album[s.id]).length;
  text(ctx, `Spesies di sini: ${pool.length}`, 1026, 290, { font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
  text(ctx, `Sudah tertangkap: ${caughtHere}/${pool.length}`, 1026, 312, { font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
  bar(ctx, 1026, 320, 224, 10, pool.length ? caughtHere / pool.length : 0, UI.accent);
  text(ctx, 'Bintang di sini:', 1026, 354, { color: UI.accent, font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
  const starsHere = pool.filter((s) => s.rarity >= 4).slice(0, 5);
  starsHere.forEach((s, i) => {
    drawFish(ctx, 1050, 378 + i * 34, 18, s, 1, { t: state.time, silhouette: !state.album[s.id] });
    text(ctx, state.album[s.id] ? shortName(s.name) : '???', 1082, 383 + i * 34, { font: 'bold 12px "Segoe UI", system-ui, sans-serif' });
    stars(ctx, 1198, 383 + i * 34, s.rarity, 10);
  });
  text(ctx, unlocked ? `Perjalanan: ${loc.travel} koin` : `Terkunci: ${unlockText(loc)}`, 1026, 560, { color: unlocked ? UI.gold : UI.danger, font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
  if (state.locationId === loc.id) {
    text(ctx, 'Kamu di sini sekarang', 1026, 584, { color: UI.accent, font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
  } else {
    button(ctx, 1026, 570, 224, 38, `⛵ BERANGKAT (${loc.travel} koin)`, { type: 'travel', id: loc.id }, { disabled: !unlocked || state.coins < loc.travel });
  }
  panel(ctx, 24, 612, 970, 76);
  text(ctx, `🎯 Misi utama: tangkap ARWANA EMAS sebelum Hari ${FESTIVAL_DAY} — hanya di Danau Sentani & Sungai Mahakam,`, 40, 638, { font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
  text(ctx, 'saat FAJAR + HUJAN. Umpan Hujan Emas menaikkan peluangnya 6×. Spot, jam, dan cuaca menentukan ikan.', 40, 662, { color: UI.dim, font: '14px "Segoe UI", system-ui, sans-serif' });
  if (state.paused) drawPause(ctx);
}

function wrapText(ctx, str, x, y, maxW, lh, opts = {}) {
  ctx.save();
  ctx.font = opts.font || '14px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = opts.color || UI.ink;
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lh;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, cy);
  ctx.restore();
  return cy;
}

function fitFont(ctx, str, maxW, basePx, minPx = 9, bold = true) {
  ctx.save();
  let font = `${bold ? 'bold ' : ''}${basePx}px "Segoe UI", system-ui, sans-serif`;
  for (let px = basePx; px >= minPx; px--) {
    font = `${bold ? 'bold ' : ''}${px}px "Segoe UI", system-ui, sans-serif`;
    ctx.font = font;
    if (ctx.measureText(str).width <= maxW) break;
  }
  ctx.restore();
  return font;
}

// Album species name fitted to its cell: shrink to one line when possible,
// otherwise wrap to two lines, ellipsising only as a last resort so no name
// is ever cut mid-glyph at the cell border.
function fitAlbumName(ctx, name, maxW) {
  const fontFor = (px) => `bold ${px}px "Segoe UI", system-ui, sans-serif`;
  ctx.save();
  for (const px of [11, 10, 9]) {
    ctx.font = fontFor(px);
    if (ctx.measureText(name).width <= maxW) { ctx.restore(); return { lines: [name], font: fontFor(px) }; }
  }
  ctx.font = fontFor(10);
  const words = name.split(' ');
  const lines = ['', ''];
  let li = 0;
  for (const w of words) {
    const test = lines[li] ? `${lines[li]} ${w}` : w;
    if (ctx.measureText(test).width <= maxW) lines[li] = test;
    else if (li === 0) { li = 1; lines[1] = w; }
    else lines[1] = `${lines[1]} ${w}`;
  }
  if (!lines[1]) {
    let s = name;
    while (s.length > 1 && ctx.measureText(`${s}…`).width > maxW) s = s.slice(0, -1);
    ctx.restore();
    return { lines: [`${s}…`], font: fontFor(10) };
  }
  if (ctx.measureText(lines[1]).width > maxW) {
    let s = lines[1];
    while (s.length > 1 && ctx.measureText(`${s}…`).width > maxW) s = s.slice(0, -1).trimEnd();
    lines[1] = `${s}…`;
  }
  ctx.restore();
  return { lines, font: fontFor(10) };
}

export function drawAlbum(ctx, state) {
  screenBg(ctx, state);
  const count = albumCount(state);
  text(ctx, 'ALBUM IKAN NUSANTARA', 24, 92, { font: 'bold 26px "Segoe UI", system-ui, sans-serif' });
  text(ctx, `${count}/72 spesies terkumpul (${albumPct(state)}%) · Total tangkapan ${state.totalCatches}`, 24, 118, { color: UI.accent, font: 'bold 16px "Segoe UI", system-ui, sans-serif' });
  bar(ctx, 560, 100, 420, 14, count / 72, UI.gold);
  if (state.bestFish) {
    const sp = SPECIES[state.bestFish.speciesId];
    text(ctx, `Rekor: ${sp.name} ${state.bestFish.weight} kg`, 1256, 112, { align: 'right', color: UI.gold, font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
  }
  const cols = 9, rows = 8;
  const cw = 134, ch = 72, gx = 24, gy = 132;
  SPECIES.forEach((sp, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = gx + col * (cw + 4);
    const y = gy + row * (ch + 4);
    const rec = state.album[sp.id];
    ctx.save();
    ctx.fillStyle = rec ? 'rgba(16,52,74,0.95)' : 'rgba(10,26,40,0.85)';
    ctx.strokeStyle = sp.legendary ? UI.gold : (rec ? 'rgba(120,200,230,0.4)' : 'rgba(90,120,145,0.3)');
    ctx.lineWidth = sp.legendary ? 2.4 : 1;
    ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    drawFish(ctx, x + 34, y + 26, 24, sp, 1, { t: state.time, silhouette: !rec });
    const fitted = fitAlbumName(ctx, rec ? shortName(sp.name) : '???', cw - 70);
    if (fitted.lines.length === 1) {
      text(ctx, fitted.lines[0], x + 66, y + 22, { font: fitted.font, color: rec ? UI.ink : UI.dim });
      stars(ctx, x + 66, y + 38, sp.rarity, 10);
    } else {
      text(ctx, fitted.lines[0], x + 66, y + 17, { font: fitted.font, color: rec ? UI.ink : UI.dim });
      text(ctx, fitted.lines[1], x + 66, y + 29, { font: fitted.font, color: rec ? UI.ink : UI.dim });
      stars(ctx, x + 66, y + 45, sp.rarity, 9);
    }
    const bottom = rec ? `Terbaik ${rec.best} kg · ×${rec.n}` : `${LOCATIONS[sp.locations[0]].name}`;
    text(ctx, bottom, x + 8, y + 64, { font: fitFont(ctx, bottom, cw - 12, 11, 9, !!rec), color: rec ? UI.gold : UI.dim });
  });
  panel(ctx, 24, 748, 1232, 40);
  text(ctx, 'Siluet gelap = belum tertangkap. Petunjuk lokasi di bawah tiap siluet. Arwana Emas (bingkai emas) hanya muncul fajar berhujan di Sentani & Mahakam.', 40, 773, { font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
  if (state.paused) drawPause(ctx);
}

export function drawDesa(ctx, state) {
  screenBg(ctx, state);
  text(ctx, 'DESA SENTANI — Quest, Toko & Catatan Hari', 24, 92, { font: 'bold 24px "Segoe UI", system-ui, sans-serif' });
  text(ctx, `Quest ${state.questsDone.size}/36 · Medali ${state.medalsEarned.size}/24 · Koin 🪙 ${state.coins}`, 24, 116, { color: UI.accent, font: 'bold 15px "Segoe UI", system-ui, sans-serif' });

  // --- quests column
  panel(ctx, 16, 128, 438, 560);
  text(ctx, '📜 QUEST WARGA (36)', 30, 156, { color: UI.gold, font: 'bold 17px "Segoe UI", system-ui, sans-serif' });
  const perPage = 7;
  const pages = Math.ceil(QUESTS.length / perPage);
  const page = Math.min(state.questPage, pages - 1);
  const slice = QUESTS.slice(page * perPage, page * perPage + perPage);
  slice.forEach((q, i) => {
    const y = 168 + i * 66;
    const done = state.questsDone.has(q.id);
    const prog = questProgressOf(state, q);
    ctx.save();
    ctx.fillStyle = done ? 'rgba(20,80,58,0.55)' : 'rgba(12,36,54,0.9)';
    ctx.beginPath(); ctx.roundRect(26, y, 418, 60, 7); ctx.fill();
    ctx.restore();
    text(ctx, done ? '✔' : '○', 36, y + 24, { color: done ? UI.accent : UI.dim, font: 'bold 17px "Segoe UI", system-ui, sans-serif' });
    text(ctx, `${q.title}`, 58, y + 22, { font: 'bold 14px "Segoe UI", system-ui, sans-serif', color: done ? UI.dim : UI.ink });
    text(ctx, `${q.giver} · 🪙 ${q.reward}`, 58, y + 40, { color: UI.dim, font: '12px "Segoe UI", system-ui, sans-serif' });
    const frac = q.type === 'weight' ? Math.min(1, prog / q.need) : Math.min(1, prog / q.need);
    bar(ctx, 300, y + 28, 96, 9, frac, done ? UI.accent : UI.gold);
    text(ctx, q.type === 'weight' ? `${prog}/${q.need} kg` : `${prog}/${q.need}`, 404, y + 38, { font: 'bold 12px "Segoe UI", system-ui, sans-serif' });
    if (i === 0 && !done) text(ctx, `“${q.line}”`, 58, y + 56, { color: UI.dim, font: 'italic 11px "Segoe UI", system-ui, sans-serif' });
  });
  button(ctx, 26, 640, 90, 32, '◀ SEBELUM', { type: 'questPage', d: -1 });
  text(ctx, `Halaman ${page + 1}/${pages}`, 235, 661, { align: 'center', font: 'bold 13px "Segoe UI", system-ui, sans-serif' });
  button(ctx, 354, 640, 90, 32, 'SELANJUT ▶', { type: 'questPage', d: 1 });

  // --- shop column
  panel(ctx, 466, 128, 440, 560);
  text(ctx, '🛒 TOKO PERALATAN (28)', 480, 156, { color: UI.gold, font: 'bold 17px "Segoe UI", system-ui, sans-serif' });
  const cats = ['rod', 'line', 'bait', 'acc'];
  cats.forEach((cat, i) => {
    button(ctx, 480 + i * 106, 166, 100, 30, GEAR_CAT_LABEL[cat], { type: 'shopCat', cat }, { active: state.shopCat === cat, font: 'bold 12px "Segoe UI", system-ui, sans-serif' });
  });
  const items = GEAR.filter((g) => g.cat === state.shopCat);
  items.forEach((g, i) => {
    const y = 206 + i * 52;
    const owned = state.gearOwned.has(g.id);
    const equipped = state.equipped[g.cat] === g.id;
    ctx.save();
    ctx.fillStyle = equipped ? 'rgba(20,80,58,0.55)' : 'rgba(12,36,54,0.9)';
    ctx.beginPath(); ctx.roundRect(476, y, 420, 47, 7); ctx.fill();
    ctx.restore();
    text(ctx, g.name, 486, y + 20, { font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
    text(ctx, g.desc, 486, y + 38, { color: UI.dim, font: '11px "Segoe UI", system-ui, sans-serif' });
    const fxBits = [];
    if (g.cast) fxBits.push(`jarak+${g.cast}`);
    if (g.zone) fxBits.push(`zona+${g.zone}`);
    if (g.bite && g.bite !== 1) fxBits.push(`sambar×${g.bite}`);
    if (g.rare) fxBits.push(`langka+${Math.round(g.rare * 100)}%`);
    if (g.deep) fxBits.push('zona dalam');
    if (g.golden) fxBits.push('ARWANA×6');
    if (fxBits.length) text(ctx, fxBits.join(' · '), 700, y + 20, { color: UI.accent, font: 'bold 11px "Segoe UI", system-ui, sans-serif' });
    if (equipped) {
      text(ctx, 'DIPAKAI', 888, y + 28, { align: 'right', color: UI.accent, font: 'bold 13px "Segoe UI", system-ui, sans-serif' });
    } else {
      button(ctx, 806, y + 8, 84, 30, owned ? 'PAKAI' : `🪙 ${g.price}`, { type: 'buy', id: g.id }, { disabled: !owned && state.coins < g.price, font: 'bold 12px "Segoe UI", system-ui, sans-serif' });
    }
  });
  const fx = gearEffects(state);
  text(ctx, `Efek terpasang: jarak +${fx.cast} · zona aman +${fx.zone} · sambar ×${fx.bite.toFixed(2)}`, 480, 662, { color: UI.accent, font: 'bold 12px "Segoe UI", system-ui, sans-serif' });
  text(ctx, `langka +${Math.round(fx.rare * 100)}%${fx.deep ? ' · zona dalam ✓' : ''}${fx.golden > 1 ? ` · Arwana ×${fx.golden}` : ''}`, 480, 680, { color: UI.accent, font: 'bold 12px "Segoe UI", system-ui, sans-serif' });

  // --- day log + medals column
  panel(ctx, 918, 128, 346, 300);
  text(ctx, `📒 CATATAN HARI ${state.day} — nilai hari ini`, 932, 156, { color: UI.gold, font: 'bold 16px "Segoe UI", system-ui, sans-serif' });
  const log = state.dayLog;
  const rows = [
    ['Tangkapan hari ini', `${log.catches} ikan`],
    ['Koin hari ini', `🪙 ${log.coins}`],
    ['Spesies baru hari ini', `${log.newSpecies}`],
    ['Quest selesai hari ini', `${log.quests}`],
    ['Senar putus hari ini', `${log.snaps}`],
    ['Lemparan hari ini', `${state.castsToday}/12`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 932, 186 + i * 26, { color: UI.dim, font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
    text(ctx, v, 1248, 186 + i * 26, { align: 'right', font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
  });
  if (log.best) {
    const sp = SPECIES[log.best.speciesId];
    drawFish(ctx, 975, 368, 34, sp, 1, { t: state.time });
    text(ctx, `Terbaik hari ini: ${sp.name}`, 1022, 362, { font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
    text(ctx, `${log.best.weight} kg`, 1022, 382, { color: UI.gold, font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
  } else {
    text(ctx, 'Belum ada tangkapan hari ini.', 932, 370, { color: UI.dim, font: 'italic 14px "Segoe UI", system-ui, sans-serif' });
  }
  text(ctx, `Festival: ${state.festivalSaved ? 'SELAMAT 🎉' : `${Math.max(0, FESTIVAL_DAY - state.day + 1)} hari lagi`}`, 932, 412, { color: state.festivalSaved ? UI.accent : UI.gold, font: 'bold 15px "Segoe UI", system-ui, sans-serif' });

  panel(ctx, 918, 440, 346, 248);
  text(ctx, `🏅 MEDALI (${state.medalsEarned.size}/24)`, 932, 468, { color: UI.gold, font: 'bold 16px "Segoe UI", system-ui, sans-serif' });
  MEDALS.forEach((m, i) => {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = 944 + col * 54;
    const y = 494 + row * 44;
    const earned = state.medalsEarned.has(m.id);
    ctx.save();
    ctx.fillStyle = earned ? '#e8b93c' : 'rgba(70,95,115,0.6)';
    ctx.strokeStyle = earned ? '#fff3b0' : 'rgba(140,170,195,0.4)';
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = earned ? '#5a3d08' : '#cfe0ee';
    ctx.textAlign = 'center';
    if (earned) {
      ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('★', x, y + 5);
    } else {
      // progress toward this medal, e.g. 16/25 (k = ribu for coin medals)
      const fmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : `${n}`);
      const prog = Math.min(m.need, Math.floor(medalValue(state, m)));
      const label = `${fmt(prog)}/${fmt(m.need)}`;
      ctx.font = `bold ${label.length > 5 ? 8 : 9}px "Segoe UI", system-ui, sans-serif`;
      ctx.fillText(label, x, y + 4);
    }
    ctx.restore();
  });
  text(ctx, '★ = diraih · angka = progres / kebutuhan medali', 932, 660, { color: UI.dim, font: '11px "Segoe UI", system-ui, sans-serif' });
  const nextMedal = MEDALS.find((m) => !state.medalsEarned.has(m.id));
  if (nextMedal) {
    text(ctx, `Berikutnya: ${nextMedal.name} — ${nextMedal.desc}`, 932, 678, { color: UI.dim, font: 'bold 12px "Segoe UI", system-ui, sans-serif' });
  } else {
    text(ctx, 'Semua medali terkumpul. Legenda!', 932, 678, { color: UI.gold, font: 'bold 13px "Segoe UI", system-ui, sans-serif' });
  }
  if (state.paused) drawPause(ctx);
}
