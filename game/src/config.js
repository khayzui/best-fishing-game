// Arwana Emas Terakhir — shared constants: canvas, day phases, weather, depth zones.
export const W = 1280;
export const H = 800;
export const WATER_Y = 330;          // surface line of the fishing scene
export const FESTIVAL_DAY = 14;      // dry season ends: catch the Golden Arowana by then
export const CASTS_PER_DAY = 12;     // casts before the day rolls over

export const TIMES = ['fajar', 'siang', 'senja', 'malam'];
export const TIME_LABEL = { fajar: 'Fajar', siang: 'Siang', senja: 'Senja', malam: 'Malam' };
export const TIME_ICON = { fajar: '◐', siang: '☀', senja: '◑', malam: '☾' };

export const WEATHERS = ['cerah', 'berawan', 'hujan', 'berangin'];
export const WEATHER_LABEL = { cerah: 'Cerah', berawan: 'Berawan', hujan: 'Hujan', berangin: 'Berangin' };
export const WEATHER_ICON = { cerah: '☀', berawan: '☁', hujan: '☂', berangin: '≋' };

export const DEPTHS = ['dangkal', 'tengah', 'dalam'];
export const DEPTH_LABEL = { dangkal: 'Dangkal', tengah: 'Tengah', dalam: 'Dalam' };

// Sky palettes per time of day: [top, horizon, sun/moon colour]
export const SKY = {
  fajar: ['#2e4a7a', '#f2a65a', '#ffd98a'],
  siang: ['#3a9bd8', '#bfe8f5', '#fff3b0'],
  senja: ['#3b2d63', '#e8734a', '#ffb37a'],
  malam: ['#0b1230', '#24365e', '#e8ecf5'],
};

export const UI = {
  panel: 'rgba(8,24,38,0.88)',
  panelLight: 'rgba(16,44,66,0.92)',
  ink: '#eef6fb',
  dim: '#a8c4d8',
  gold: '#ffc93c',
  accent: '#2fd4a7',
  danger: '#ff6b5e',
  border: 'rgba(140,200,230,0.35)',
};

export const FONT = 'bold 15px "Segoe UI", system-ui, sans-serif';
export const FONT_SM = '13px "Segoe UI", system-ui, sans-serif';
export const FONT_BIG = 'bold 26px "Segoe UI", system-ui, sans-serif';
export const FONT_TITLE = 'bold 34px "Segoe UI", system-ui, sans-serif';
