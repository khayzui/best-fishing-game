// Scene rendering: sky, landmarks, layered water, angler, line, fish, HUD.
// Fish are drawn from species shape+palette data so they look like their species.
import { W, H, WATER_Y, SKY, UI, TIME_LABEL, TIME_ICON, WEATHER_LABEL, WEATHER_ICON, DEPTH_LABEL, FESTIVAL_DAY } from './config.js';
import { SPECIES } from './data-species.js';
import { location, timeName, albumCount, albumPct, gearEffects, gearById } from './world.js';
import { panel, text, button, bar, stars } from './ui.js';

export function drawFish(ctx, x, y, size, sp, dir = 1, opts = {}) {
  const [body, belly, fin, stripe] = opts.silhouette ? ['#16283a', '#16283a', '#16283a', '#16283a'] : sp.palette;
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (opts.rot) ctx.rotate(opts.rot);
  const wig = Math.sin((opts.t || 0) * 6 + (opts.phase || 0)) * 0.06;
  ctx.rotate(wig);
  ctx.fillStyle = body;
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;

  const ellipse = (cx, cy, rx, ry) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); };
  const poly = (pts, fill) => {
    ctx.fillStyle = fill || fin;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fill();
  };

  if (sp.shape === 4) { // pari: wide wings
    poly([[-s * 0.5, 0], [0, -s * 0.34], [s * 0.62, 0], [0, s * 0.3]], body);
    ctx.strokeStyle = fin; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-s * 0.5, 0); ctx.quadraticCurveTo(-s * 0.95, s * 0.1, -s * 1.25, s * 0.3); ctx.stroke();
    ctx.fillStyle = belly; ellipse(s * 0.18, s * 0.05, s * 0.2, s * 0.09);
  } else if (sp.shape === 1) { // panjang: eel / gabus / barakuda
    ellipse(0, 0, s * 0.72, s * 0.2);
    poly([[-s * 0.62, 0], [-s * 1.0, -s * 0.2], [-s * 0.95, s * 0.2]]);
    poly([[s * 0.1, -s * 0.16], [s * 0.3, -s * 0.34], [s * 0.44, -s * 0.14]]);
    ctx.fillStyle = belly; ellipse(s * 0.15, s * 0.08, s * 0.42, s * 0.09);
  } else if (sp.shape === 2) { // pipih: gurame / kuwe / napoleon
    ellipse(0, 0, s * 0.5, s * 0.42);
    poly([[-s * 0.42, 0], [-s * 0.78, -s * 0.34], [-s * 0.74, s * 0.34]]);
    poly([[s * 0.05, -s * 0.38], [s * 0.3, -s * 0.55], [s * 0.42, -s * 0.3]]);
    poly([[s * 0.05, s * 0.38], [s * 0.3, s * 0.55], [s * 0.42, s * 0.3]]);
    ctx.fillStyle = belly; ellipse(s * 0.12, s * 0.14, s * 0.28, s * 0.2);
  } else if (sp.shape === 3) { // tuna: pointed + forked tail
    poly([[s * 0.78, 0], [s * 0.2, -s * 0.3], [-s * 0.5, -s * 0.16], [-s * 0.5, s * 0.16], [s * 0.2, s * 0.3]], body);
    poly([[-s * 0.48, 0], [-s * 0.92, -s * 0.36], [-s * 0.82, 0], [-s * 0.92, s * 0.36]]);
    poly([[s * 0.15, -s * 0.26], [s * 0.34, -s * 0.46], [s * 0.42, -s * 0.22]]);
    ctx.fillStyle = belly; ellipse(s * 0.2, s * 0.1, s * 0.3, s * 0.1);
    ctx.fillStyle = stripe; ctx.fillRect(-s * 0.45, -s * 0.03, s * 0.85, s * 0.06);
  } else if (sp.shape === 5) { // lele: catfish with whiskers
    ellipse(0, 0, s * 0.6, s * 0.26);
    poly([[-s * 0.5, 0], [-s * 0.95, -s * 0.26], [-s * 0.88, s * 0.26]]);
    poly([[s * 0.05, -s * 0.22], [s * 0.26, -s * 0.4], [s * 0.4, -s * 0.2]]);
    ctx.fillStyle = belly; ellipse(s * 0.2, s * 0.1, s * 0.3, s * 0.1);
    ctx.strokeStyle = stripe; ctx.lineWidth = 1.6;
    for (const dy of [-0.06, 0.04]) {
      ctx.beginPath(); ctx.moveTo(s * 0.55, s * dy);
      ctx.quadraticCurveTo(s * 0.85, s * (dy + 0.1), s * 1.05, s * (dy + 0.22)); ctx.stroke();
    }
  } else if (sp.shape === 6) { // arwana: long body, big scales, long fin, barbels
    ellipse(0, 0, s * 0.68, s * 0.24);
    poly([[-s * 0.55, -s * 0.05], [-s * 0.95, -s * 0.3], [-s * 0.9, s * 0.05]]);
    poly([[-s * 0.5, s * 0.16], [s * 0.3, s * 0.3], [s * 0.45, s * 0.14]]);
    poly([[s * 0.1, -s * 0.2], [s * 0.35, -s * 0.36], [s * 0.48, -s * 0.16]]);
    ctx.strokeStyle = stripe; ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-s * 0.3 + i * s * 0.2, 0, s * 0.13, -1.1, 1.1);
      ctx.stroke();
    }
    ctx.fillStyle = belly; ellipse(s * 0.25, s * 0.08, s * 0.28, s * 0.08);
    ctx.strokeStyle = stripe;
    ctx.beginPath(); ctx.moveTo(s * 0.62, -s * 0.04); ctx.lineTo(s * 0.82, -s * 0.16); ctx.stroke();
  } else if (sp.shape === 7) { // ramping: small slender
    ellipse(0, 0, s * 0.55, s * 0.16);
    poly([[-s * 0.45, 0], [-s * 0.8, -s * 0.22], [-s * 0.72, 0], [-s * 0.8, s * 0.22]]);
    ctx.fillStyle = stripe; ctx.fillRect(-s * 0.4, -s * 0.025, s * 0.8, s * 0.05);
    ctx.fillStyle = belly; ellipse(s * 0.15, s * 0.06, s * 0.28, s * 0.06);
  } else { // 0 oval
    ellipse(0, 0, s * 0.56, s * 0.3);
    poly([[-s * 0.46, 0], [-s * 0.85, -s * 0.3], [-s * 0.8, s * 0.3]]);
    poly([[s * 0.05, -s * 0.26], [s * 0.28, -s * 0.44], [s * 0.42, -s * 0.2]]);
    poly([[s * 0.1, s * 0.24], [s * 0.3, s * 0.4], [s * 0.42, s * 0.18]]);
    ctx.fillStyle = belly; ellipse(s * 0.18, s * 0.1, s * 0.3, s * 0.12);
    ctx.fillStyle = stripe; ctx.fillRect(-s * 0.12, -s * 0.26, s * 0.08, s * 0.52);
  }

  if (!opts.silhouette) {
    ctx.fillStyle = '#10181f';
    ctx.beginPath(); ctx.arc(s * 0.42, -s * 0.06, Math.max(1.6, s * 0.045), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(s * 0.44, -s * 0.08, Math.max(0.8, s * 0.018), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawSky(ctx, state) {
  const t = timeName(state);
  const [top, horizon, sunCol] = SKY[t];
  const g = ctx.createLinearGradient(0, 54, 0, WATER_Y);
  g.addColorStop(0, top);
  g.addColorStop(1, horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 54, W, WATER_Y - 54);
  // sun / moon
  const sunPos = { fajar: [1050, 280], siang: [980, 110], senja: [1080, 285], malam: [1020, 120] }[t];
  ctx.save();
  ctx.fillStyle = sunCol;
  ctx.shadowColor = sunCol;
  ctx.shadowBlur = t === 'malam' ? 12 : 30;
  ctx.beginPath(); ctx.arc(sunPos[0], sunPos[1], t === 'malam' ? 22 : 30, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (t === 'malam') {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 60; i++) {
      const sx = (i * 173) % W;
      const sy = 60 + ((i * 97) % 200);
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
  // clouds
  ctx.fillStyle = t === 'malam' ? 'rgba(40,55,85,0.85)' : 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 290 + state.time * (6 + i * 2)) % (W + 240)) - 120;
    const cy = 84 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy - 8, 40, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 36, cy - 5, 36, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLandmark(ctx, state) {
  const loc = location(state);
  ctx.save();
  ctx.fillStyle = loc.hill;
  const kind = loc.landmark;
  if (kind === 'volcano' || kind === 'volcanoSea') {
    ctx.beginPath();
    ctx.moveTo(560, WATER_Y); ctx.lineTo(760, 150); ctx.lineTo(820, 150); ctx.lineTo(1020, WATER_Y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.moveTo(745, 168); ctx.lineTo(760, 150); ctx.lineTo(820, 150); ctx.lineTo(835, 168);
    ctx.lineTo(800, 178); ctx.lineTo(775, 170); ctx.closePath(); ctx.fill();
    ctx.fillStyle = loc.hill;
    ctx.beginPath(); ctx.ellipse(420, WATER_Y, 150, 26, 0, Math.PI, Math.PI * 2); ctx.fill();
  } else if (kind === 'karst') {
    for (const [x, hgt, wdt] of [[520, 120, 70], [640, 165, 86], [790, 130, 74], [930, 180, 96], [1080, 110, 66]]) {
      ctx.beginPath();
      ctx.moveTo(x - wdt, WATER_Y);
      ctx.quadraticCurveTo(x - wdt * 0.5, WATER_Y - hgt, x, WATER_Y - hgt);
      ctx.quadraticCurveTo(x + wdt * 0.5, WATER_Y - hgt, x + wdt, WATER_Y);
      ctx.closePath(); ctx.fill();
    }
  } else if (kind === 'mangrove') {
    for (let i = 0; i < 9; i++) {
      const x = 430 + i * 92;
      ctx.fillRect(x - 4, WATER_Y - 46, 8, 46);
      ctx.beginPath(); ctx.ellipse(x, WATER_Y - 62, 44, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = loc.hill; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 14, WATER_Y); ctx.lineTo(x, WATER_Y - 22); ctx.lineTo(x + 14, WATER_Y); ctx.stroke();
    }
  } else if (kind === 'stilt') {
    ctx.beginPath(); ctx.ellipse(700, WATER_Y, 420, 30, 0, Math.PI, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const x = 860 + i * 96;
      ctx.fillStyle = '#6b4a2f';
      ctx.fillRect(x, WATER_Y - 52, 62, 36);
      ctx.fillStyle = '#8a5a33';
      ctx.beginPath(); ctx.moveTo(x - 8, WATER_Y - 52); ctx.lineTo(x + 31, WATER_Y - 76); ctx.lineTo(x + 70, WATER_Y - 52); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + 8, WATER_Y - 16); ctx.lineTo(x + 8, WATER_Y + 8); ctx.moveTo(x + 54, WATER_Y - 16); ctx.lineTo(x + 54, WATER_Y + 8); ctx.stroke();
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(x + 24, WATER_Y - 42, 14, 14);
    }
  } else if (kind === 'lighthouse') {
    ctx.beginPath(); ctx.ellipse(880, WATER_Y, 190, 30, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e8e8'; ctx.fillRect(862, WATER_Y - 130, 34, 118);
    ctx.fillStyle = '#c9403a'; ctx.fillRect(862, WATER_Y - 104, 34, 18); ctx.fillRect(862, WATER_Y - 66, 34, 18);
    ctx.fillStyle = '#333'; ctx.fillRect(858, WATER_Y - 142, 42, 14);
    ctx.fillStyle = '#ffe98a'; ctx.fillRect(870, WATER_Y - 138, 18, 8);
    ctx.beginPath(); ctx.ellipse(560, WATER_Y, 170, 24, 0, Math.PI, Math.PI * 2); ctx.fillStyle = loc.hill; ctx.fill();
  } else if (kind === 'bay') {
    ctx.beginPath();
    ctx.moveTo(380, WATER_Y); ctx.quadraticCurveTo(620, 190, 900, WATER_Y); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(820, WATER_Y); ctx.quadraticCurveTo(1030, 220, 1240, WATER_Y); ctx.closePath(); ctx.fill();
  } else { // islands
    for (const [x, wdt] of [[520, 110], [760, 140], [1010, 120]]) {
      ctx.beginPath(); ctx.ellipse(x, WATER_Y, wdt, 22, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2f5c33'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, WATER_Y - 8); ctx.quadraticCurveTo(x + 6, WATER_Y - 44, x + 16, WATER_Y - 58); ctx.stroke();
      ctx.lineWidth = 3;
      for (const a of [-0.9, -0.4, 0.1, 0.6]) {
        ctx.beginPath(); ctx.moveTo(x + 16, WATER_Y - 58);
        ctx.quadraticCurveTo(x + 16 + Math.cos(a) * 26, WATER_Y - 58 + Math.sin(a) * 14 - 6, x + 16 + Math.cos(a) * 40, WATER_Y - 52 + Math.sin(a) * 20);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawWater(ctx, state) {
  const loc = location(state);
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, loc.water[0]);
  g.addColorStop(0.35, loc.water[1]);
  g.addColorStop(1, loc.water[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // depth zone separators (depth is chosen by cast distance)
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.setLineDash([6, 8]);
  for (const x of [640, 920]) {
    ctx.beginPath(); ctx.moveTo(x, WATER_Y + 6); ctx.lineTo(x, H - 96); ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.textAlign = 'center';
  ctx.fillText('DANGKAL', 500, H - 104);
  ctx.fillText('TENGAH', 780, H - 104);
  ctx.fillText(gearEffects(state).deep ? 'DALAM' : 'DALAM (butuh perahu)', 1080, H - 104);
  ctx.restore();
  // surface waves + sparkle
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let x = 300; x <= W; x += 16) {
      const y = WATER_Y + 4 + row * 12 + Math.sin(x * 0.03 + state.time * (2 + row)) * 2.5;
      if (x === 300) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 26; i++) {
    const x = 320 + ((i * 137 + Math.floor(state.time * 20)) % 940);
    const y = WATER_Y + 16 + ((i * 53) % 90);
    ctx.fillRect(x, y, 10 + (i % 3) * 6, 2);
  }
  // underwater plants & rocks
  ctx.strokeStyle = 'rgba(30,90,60,0.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const x = 340 + i * 82;
    const sway = Math.sin(state.time * 1.3 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(x, H - 96);
    ctx.quadraticCurveTo(x + sway, H - 150, x + sway * 1.6, H - 185 - (i % 3) * 16);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(20,40,55,0.5)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(400 + i * 150, H - 98, 34 + (i % 3) * 10, 12, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDockAndAngler(ctx, state) {
  const f = state.fish;
  ctx.save();
  // dock
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(0, 306, 310, 14);
  ctx.fillStyle = '#5e4429';
  for (let x = 8; x < 310; x += 34) ctx.fillRect(x, 306, 3, 14);
  ctx.fillRect(30, 320, 12, 60);
  ctx.fillRect(250, 320, 12, 60);
  // boat if a deep-capable accessory is owned
  if (state.gearOwned.has(24) || state.gearOwned.has(27)) {
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.moveTo(316, 344); ctx.lineTo(420, 344); ctx.lineTo(402, 366); ctx.lineTo(332, 366); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(360, 334, 26, 10);
  }
  // bucket
  ctx.fillStyle = '#9c6b3f';
  ctx.fillRect(150, 284, 26, 22);
  ctx.strokeStyle = '#6b4a2f'; ctx.strokeRect(150, 284, 26, 22);
  // angler
  const ax = 238, ay = 306;
  ctx.fillStyle = '#2e4a6b';
  ctx.fillRect(ax - 9, ay - 34, 8, 34); // legs
  ctx.fillRect(ax + 3, ay - 34, 8, 34);
  ctx.fillStyle = '#d8542e';
  ctx.beginPath(); ctx.roundRect(ax - 13, ay - 72, 28, 42, 6); ctx.fill(); // shirt
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(ax + 1, ay - 84, 11, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = '#e8c93c';
  ctx.beginPath(); ctx.ellipse(ax + 1, ay - 92, 20, 5, 0, 0, Math.PI * 2); ctx.fill(); // caping hat
  ctx.beginPath(); ctx.arc(ax + 1, ay - 92, 10, Math.PI, Math.PI * 2); ctx.fill();
  // arm + rod (rod bends with tension)
  const bend = f.phase === 'reel' ? f.tension * 0.55 : (f.phase === 'charging' ? -f.power * 0.25 : 6);
  const handX = ax + 22, handY = ay - 58;
  const tipX = handX + 92, tipY = handY - 58 + bend;
  ctx.strokeStyle = '#e8b08a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(ax + 12, ay - 62); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(handX - 14, handY + 10);
  ctx.quadraticCurveTo(handX + 44, handY - 34 + bend * 0.4, tipX, tipY);
  ctx.stroke();
  ctx.restore();
  return { tipX, tipY };
}

function drawLineAndBobber(ctx, state, tip) {
  const f = state.fish;
  ctx.save();
  ctx.strokeStyle = 'rgba(240,248,255,0.9)';
  ctx.lineWidth = 1.6;
  if (f.phase === 'fly') {
    const t = Math.min(1, f.flyT);
    const bx = tip.tipX + (f.bobberX - tip.tipX) * t;
    const by = tip.tipY + (WATER_Y - tip.tipY) * t - Math.sin(t * Math.PI) * 90;
    ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY); ctx.quadraticCurveTo((tip.tipX + bx) / 2, by - 30, bx, by); ctx.stroke();
    drawBobber(ctx, bx, by);
  } else if (f.phase === 'wait' || f.phase === 'bite') {
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + f.bobberX) / 2, WATER_Y - 60, f.bobberX, f.bobberY);
    ctx.stroke();
    drawBobber(ctx, f.bobberX, f.bobberY);
    if (f.phase === 'bite') {
      ctx.strokeStyle = UI.gold;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(f.bobberX, f.bobberY, f.ringR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = UI.accent;
      ctx.beginPath(); ctx.arc(f.bobberX, f.bobberY, 20, 0, Math.PI * 2); ctx.stroke();
      text(ctx, 'TEKAN SPACE / KLIK!', f.bobberX, f.bobberY - 66, { align: 'center', color: UI.gold, font: 'bold 22px "Segoe UI", system-ui, sans-serif', shadow: true });
    }
  } else if (f.phase === 'reel' && f.hooked) {
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + f.fishX) / 2, Math.min(tip.tipY, f.fishY) + 40, f.fishX, f.fishY);
    ctx.stroke();
    drawFish(ctx, f.fishX, f.fishY, 30 + Math.min(40, f.hooked.weight * 2), f.hooked.species, f.fishX > 640 ? -1 : 1, { t: state.time });
    // splash where line meets water
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.ellipse(f.fishX, WATER_Y + 4, 22, 5, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (f.phase === 'caught' && f.hooked) {
    const jt = Math.min(1, f.jumpT / 1.1);
    const jx = 340 + jt * 90;
    const jy = WATER_Y - Math.sin(jt * Math.PI) * 130;
    ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY); ctx.quadraticCurveTo((tip.tipX + jx) / 2, jy - 40, jx, jy); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(jx, WATER_Y + 4, 40, 8, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(jx, WATER_Y + 4, 22, 5, 0, 0, Math.PI * 2); ctx.stroke();
    drawFish(ctx, jx, jy, 48 + Math.min(46, f.hooked.weight * 2.4), f.hooked.species, 1, { t: state.time, rot: -0.5 + jt * 0.9 });
  } else if (f.phase === 'idle' || f.phase === 'charging') {
    ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY); ctx.lineTo(tip.tipX + 8, tip.tipY + 26); ctx.stroke();
    drawBobber(ctx, tip.tipX + 8, tip.tipY + 30);
    // aim marker
    ctx.strokeStyle = 'rgba(255,217,90,0.85)';
    ctx.setLineDash([5, 6]);
    ctx.beginPath(); ctx.moveTo(f.aimX, WATER_Y - 120); ctx.lineTo(f.aimX, WATER_Y + 8); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.ellipse(f.aimX, WATER_Y + 4, 26, 6, 0, 0, Math.PI * 2); ctx.stroke();
    const depth = f.aimX < 640 ? 'dangkal' : (f.aimX < 920 ? 'tengah' : (gearEffects(state).deep ? 'dalam' : 'tengah'));
    text(ctx, `Zona ${DEPTH_LABEL[depth]}`, f.aimX, WATER_Y - 128, { align: 'center', color: UI.gold, font: 'bold 14px "Segoe UI", system-ui, sans-serif', shadow: true });
  }
  ctx.restore();
}

function drawBobber(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#e8452e';
  ctx.beginPath(); ctx.arc(x, y, 7, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5f5f5';
  ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#ffd93c';
  ctx.fillRect(x - 1.5, y - 14, 3, 8);
  ctx.restore();
}

function drawParticles(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(220,245,255,0.9)';
  for (const p of state.particles) {
    ctx.globalAlpha = 1 - p.t / p.life;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  if (state.weather === 'hujan') {
    ctx.save();
    ctx.strokeStyle = 'rgba(190,225,250,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const x = (i * 149 + state.time * 260) % W;
      const y = (i * 97 + state.time * 520) % (H - 60);
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 16);
    }
    ctx.stroke();
    ctx.restore();
  }
}

export function drawTopBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,20,32,0.96)';
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = UI.gold;
  ctx.font = 'bold 17px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ARWANA EMAS TERAKHIR', 14, 24);
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = UI.dim;
  ctx.fillText('72 spesies · 8 perairan · 36 quest · 28 gear · 24 medali', 14, 43);
  const t = timeName(state);
  const daysLeft = Math.max(0, FESTIVAL_DAY - state.day + 1);
  text(ctx, `🪙 ${state.coins}`, 400, 26, { color: UI.gold, font: 'bold 19px "Segoe UI", system-ui, sans-serif' });
  text(ctx, `Hari ${state.day}/${FESTIVAL_DAY} · Festival ${state.festivalSaved ? 'SELAMAT!' : `${daysLeft} hari lagi`}`, 400, 46, { color: state.festivalSaved ? UI.accent : UI.ink, font: 'bold 13px "Segoe UI", system-ui, sans-serif' });
  text(ctx, `${TIME_ICON[t]} ${TIME_LABEL[t]}   ${WEATHER_ICON[state.weather]} ${WEATHER_LABEL[state.weather]}`, 640, 26, { font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
  text(ctx, `📍 ${location(state).name}`, 640, 46, { color: UI.dim, font: 'bold 13px "Segoe UI", system-ui, sans-serif' });
  ctx.restore();
  const tabs = [['fishing', '1 MEMANCING'], ['map', '2 PETA'], ['album', '3 ALBUM'], ['desa', '4 DESA']];
  tabs.forEach(([screen, label], i) => {
    button(ctx, 872 + i * 102, 10, 96, 34, label, { type: 'screen', screen }, { active: state.screen === screen });
  });
}

export function drawFishingHUD(ctx, state) {
  const f = state.fish;
  // left progress panel
  panel(ctx, 10, 64, 216, 184);
  text(ctx, 'PROGRES', 22, 88, { color: UI.accent, font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
  text(ctx, `Album: ${albumCount(state)}/72 (${albumPct(state)}%)`, 22, 112, { font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
  bar(ctx, 22, 120, 192, 10, albumCount(state) / 72, UI.accent);
  text(ctx, `Tangkapan: ${state.totalCatches}`, 22, 152);
  text(ctx, `Quest selesai: ${state.questsDone.size}/36`, 22, 174);
  text(ctx, `Medali: ${state.medalsEarned.size}/24`, 22, 196);
  if (state.bestFish) {
    const sp = SPECIES[state.bestFish.speciesId];
    text(ctx, 'Terbesar:', 22, 218, { color: UI.dim, font: 'bold 12px "Segoe UI", system-ui, sans-serif' });
    text(ctx, `${sp.name} ${state.bestFish.weight} kg`, 22, 234, { color: UI.gold, font: 'bold 12px "Segoe UI", system-ui, sans-serif' });
  } else {
    text(ctx, 'Terbesar: —', 22, 218, { color: UI.dim });
  }
  // festival banner
  if (state.festivalSaved) {
    panel(ctx, 300, 64, 680, 40, 'rgba(90,64,8,0.92)');
    text(ctx, '🎉 ARWANA EMAS TERTANGKAP! Festival Danau Sentani selamat!', 640, 90, { align: 'center', color: UI.gold, font: 'bold 17px "Segoe UI", system-ui, sans-serif' });
  } else if (state.festivalOver) {
    panel(ctx, 300, 64, 680, 40, 'rgba(70,20,16,0.92)');
    text(ctx, 'Musim kemarau berakhir... Arwana Emas belum tertangkap. Terus memancing!', 640, 90, { align: 'center', color: '#ffb3a8', font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
  }
  // bottom panel: gear + meters
  panel(ctx, 10, 700, 1260, 92);
  const rod = gearById(state.equipped.rod);
  const bait = gearById(state.equipped.bait);
  text(ctx, `🎣 ${rod.name}`, 22, 726, { font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
  text(ctx, `🪱 ${bait.name}`, 22, 748, { font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
  text(ctx, `Lemparan hari ini: ${state.castsToday}/12`, 22, 770, { color: UI.dim, font: '13px "Segoe UI", system-ui, sans-serif' });

  if (f.phase === 'charging') {
    text(ctx, 'KEKUATAN LEMPARAN — lepas untuk melempar!', 330, 724, { color: UI.gold, font: 'bold 16px "Segoe UI", system-ui, sans-serif' });
    bar(ctx, 330, 734, 620, 22, f.power / 100, f.power > 85 ? UI.danger : UI.accent);
    text(ctx, `${Math.round(f.power)}%`, 640, 750, { align: 'center', font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
  } else if ((f.phase === 'reel' || f.phase === 'caught') && f.hooked) {
    const fx = gearEffects(state);
    const zoneHalf = 22 + fx.zone * 0.55;
    const zoneLo = 50 - zoneHalf, zoneHi = 50 + zoneHalf;
    text(ctx, f.phase === 'caught' ? `TERTANGKAP! ${f.hooked.species.name} ${f.hooked.weight} kg — tercatat di album & quest` : `TEGANGAN SENAR — tahan SPACE untuk menggulung, lepas untuk mengendurkan`, 330, 720, { color: f.phase === 'caught' ? UI.accent : UI.gold, font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
    // tension track with green zone
    ctx.save();
    ctx.fillStyle = 'rgba(10,30,45,0.95)';
    ctx.beginPath(); ctx.roundRect(330, 728, 620, 20, 10); ctx.fill();
    ctx.fillStyle = 'rgba(47,212,167,0.55)';
    ctx.fillRect(330 + (zoneLo / 100) * 620, 728, ((zoneHi - zoneLo) / 100) * 620, 20);
    ctx.fillStyle = 'rgba(255,107,94,0.6)';
    ctx.fillRect(330 + 0.9 * 620, 728, 0.1 * 620, 20);
    const nx = 330 + (f.tension / 100) * 620;
    ctx.fillStyle = f.tension > 90 ? UI.danger : '#fff';
    ctx.beginPath(); ctx.moveTo(nx, 724); ctx.lineTo(nx - 7, 712); ctx.lineTo(nx + 7, 712); ctx.closePath(); ctx.fill();
    ctx.fillRect(nx - 2, 726, 4, 24);
    ctx.restore();
    text(ctx, 'Stamina ikan', 330, 770, { font: 'bold 13px "Segoe UI", system-ui, sans-serif' });
    bar(ctx, 430, 758, 240, 12, f.stamina / 160, '#f2994a');
    text(ctx, 'Jarak', 690, 770, { font: 'bold 13px "Segoe UI", system-ui, sans-serif' });
    bar(ctx, 745, 758, 205, 12, f.distance / 115, '#56ccf2');
    if (f.phase === 'reel' && f.burst > 0) text(ctx, 'IKAN MENARIK!', 1100, 740, { color: UI.danger, font: 'bold 17px "Segoe UI", system-ui, sans-serif' });
    if (f.phase === 'reel' && f.snapT > 0.1) text(ctx, 'SENAR MAU PUTUS!', 1100, 764, { color: UI.danger, font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
    if (f.phase === 'caught') text(ctx, `Tangkapan #${state.totalCatches} tercatat!`, 1096, 740, { align: 'right', color: UI.accent, font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
  } else if (f.phase === 'wait') {
    text(ctx, 'Menunggu sambaran... perhatikan bayangan ikan mendekat.', 330, 744, { color: UI.dim, font: 'bold 16px "Segoe UI", system-ui, sans-serif' });
  } else if (f.phase === 'bite') {
    text(ctx, 'SAMBARAAN! Tekan saat lingkaran emas menyentuh lingkaran hijau!', 330, 744, { color: UI.gold, font: 'bold 17px "Segoe UI", system-ui, sans-serif' });
  } else if (f.phase === 'caught') {
    text(ctx, 'Tangkapan tercatat di album, quest, dan catatan hari ini!', 330, 744, { color: UI.accent, font: 'bold 16px "Segoe UI", system-ui, sans-serif' });
  } else {
    text(ctx, 'Gerakkan mouse untuk membidik zona · TAHAN mouse/SPACE untuk mengisi kekuatan · LEPAS untuk melempar', 330, 738, { font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
    text(ctx, 'Tombol 1-4 ganti layar · P jeda · M suara · Tangkap Arwana Emas sebelum Hari 14!', 330, 762, { color: UI.dim, font: '13px "Segoe UI", system-ui, sans-serif' });
  }
  button(ctx, 1110, 716, 140, 34, '🌙 TIDUR', { type: 'sleep' });
  button(ctx, 1110, 754, 140, 30, state.paused ? '▶ LANJUT' : '⏸ JEDA (P)', { type: 'pause' });

  if (state.messageT > 0 && state.message) {
    panel(ctx, 340, 120, 600, 44, 'rgba(8,24,38,0.94)');
    text(ctx, state.message, 640, 148, { align: 'center', font: 'bold 16px "Segoe UI", system-ui, sans-serif' });
  }
}

export function drawCatchBanner(ctx, state) {
  const b = state.catchBanner;
  if (!b) return;
  const { caught, result } = b;
  const sp = caught.species;
  panel(ctx, 540, 104, 520, 228, 'rgba(8,28,44,0.96)');
  ctx.save();
  ctx.strokeStyle = UI.gold; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(540, 104, 520, 228, 10); ctx.stroke();
  ctx.restore();
  drawFish(ctx, 622, 176, 56, sp, 1, { t: state.time });
  text(ctx, 'TANGKAPAN!', 700, 140, { color: UI.accent, font: 'bold 15px "Segoe UI", system-ui, sans-serif' });
  text(ctx, sp.name, 700, 172, { font: 'bold 28px "Segoe UI", system-ui, sans-serif' });
  stars(ctx, 700, 194, sp.rarity, 17);
  text(ctx, `${caught.weight} kg · 🪙 +${caught.coins} koin`, 700, 222, { color: UI.gold, font: 'bold 18px "Segoe UI", system-ui, sans-serif' });
  if (result.isNew) {
    ctx.save();
    ctx.fillStyle = '#c9403a';
    ctx.beginPath(); ctx.roundRect(700, 232, 170, 24, 6); ctx.fill();
    ctx.restore();
    text(ctx, 'SPESIES BARU!', 785, 249, { align: 'center', font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
  }
  let y = 278;
  if (result.doneQuests.length) {
    text(ctx, `✔ Quest selesai: ${result.doneQuests.map((q) => q.title).join(', ')} (+${result.doneQuests.reduce((s, q) => s + q.reward, 0)} koin)`, 800, y, { align: 'center', color: UI.accent, font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
    y += 20;
  }
  if (result.newMedals.length) {
    text(ctx, `🏅 Medali baru: ${result.newMedals.map((m) => m.name).join(', ')}`, 800, y, { align: 'center', color: UI.gold, font: 'bold 14px "Segoe UI", system-ui, sans-serif' });
    y += 20;
  }
  text(ctx, sp.blurb, 800, Math.min(y + 6, 324), { align: 'center', color: UI.dim, font: 'italic 13px "Segoe UI", system-ui, sans-serif' });
}

export function drawFishingScene(ctx, state) {
  drawSky(ctx, state);
  drawLandmark(ctx, state);
  drawWater(ctx, state);
  // ambient fish shadows
  for (const a of state.ambient) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    drawFish(ctx, a.x, a.y, a.size, a.species, a.dir, { t: state.time, phase: a.phase });
    ctx.restore();
  }
  const tip = drawDockAndAngler(ctx, state);
  drawLineAndBobber(ctx, state, tip);
  drawParticles(ctx, state);
  drawTopBar(ctx, state);
  drawFishingHUD(ctx, state);
  drawCatchBanner(ctx, state);
  if (state.paused) drawPause(ctx);
}

export function drawPause(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,12,20,0.72)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 440, 300, 400, 180);
  text(ctx, 'JEDA', 640, 356, { align: 'center', font: 'bold 34px "Segoe UI", system-ui, sans-serif' });
  text(ctx, 'Tekan P atau tombol LANJUT untuk melanjutkan', 640, 392, { align: 'center', color: UI.dim });
  text(ctx, 'Arwana Emas menunggu fajar berhujan di Sentani...', 640, 422, { align: 'center', color: UI.gold, font: 'italic 14px "Segoe UI", system-ui, sans-serif' });
  button(ctx, 545, 436, 190, 36, '▶ LANJUT', { type: 'pause' });
  ctx.restore();
}
