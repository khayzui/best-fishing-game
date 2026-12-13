// 72 real Indonesian fish species. Each row drives the bite tables, the album,
// the drawing (shape + palette) and the coin value. Nothing here is decorative.
// Row: [name, locations, depthIdx, times, weather, rarity, wMinKg, wMaxKg, coins, shape, palette, blurb]
// locations: 0 Danau Toba, 1 Raja Ampat, 2 Sungai Mahakam, 3 Laut Banda,
//            4 Teluk Tomini, 5 Danau Sentani, 6 Selat Sunda, 7 Kepulauan Seribu
// depthIdx: 0 dangkal, 1 tengah, 2 dalam. times: f fajar, s siang, e senja, m malam.
// weather: c cerah, b berawan, h hujan, a berangin. shapes: 0 oval, 1 panjang, 2 pipih,
// 3 tuna, 4 pari, 5 lele, 6 arwana, 7 ramping.

export const PALETTES = [
  ['#7a8b99', '#d7e3ea', '#54626e', '#3c4a55'], // 0 abu perak
  ['#5b4a3a', '#a68a6d', '#3d2f24', '#2c2118'], // 1 coklat lumpur
  ['#d8542e', '#f6b17a', '#a53a1d', '#7e2a14'], // 2 merah oranye
  ['#2e7fd8', '#bfe3f7', '#1c5ca3', '#123f70'], // 3 biru laut
  ['#3fa66a', '#cfe8c9', '#2b7a4b', '#1c5533'], // 4 hijau lumut
  ['#e8b93c', '#f9e7a8', '#c9962a', '#9a721e'], // 5 kuning keemasan
  ['#8e5bb5', '#dcc6f0', '#6a3f8c', '#4c2c66'], // 6 ungu
  ['#c94f7c', '#f6c6d8', '#9c3660', '#702645'], // 7 merah muda
  ['#46586a', '#9fb4c4', '#2e3d4c', '#1d2833'], // 8 biru baja
  ['#b5853c', '#e8cf9e', '#8a6428', '#63471b'], // 9 tembaga
  ['#4db8c4', '#c9f0f2', '#328a94', '#1f5e66'], // 10 tosca
  ['#a63d2a', '#e0a184', '#7c2b1d', '#571e13'], // 11 bata
  ['#6b7f4e', '#cfd8ae', '#4c5c35', '#354226'], // 12 zaitun
  ['#ffd700', '#fff3b0', '#e0a800', '#b8860b'], // 13 emas legenda
];

const ROWS = [
  ['Lele Lokal', [0, 2, 5], 2, 'em', 'bh', 1, 0.2, 2.5, 12, 5, 1, 'Kumis panjang, aktif berburu saat gelap.'],
  ['Lele Dumbo', [0, 5, 6], 1, 'sem', 'cbh', 1, 0.3, 4.0, 14, 5, 1, 'Besar dan rakus, umpan apa pun disambar.'],
  ['Gabus Haruan', [2, 5, 0], 1, 'fse', 'bh', 2, 0.3, 3.0, 30, 1, 12, 'Predator rawa yang menyergap dari semak air.'],
  ['Toman', [2, 5], 1, 'se', 'c', 3, 1.0, 8.0, 90, 1, 12, 'Gabus raksasa penjaga anaknya, galak sekali.'],
  ['Bujuk', [2, 0], 1, 'fse', 'bh', 2, 0.2, 1.5, 26, 1, 12, 'Sepupu gabus yang lincah di air keruh.'],
  ['Kerandang', [2], 1, 'se', 'b', 3, 0.3, 2.0, 70, 1, 9, 'Gabus langka Mahakam, coraknya seperti ular.'],
  ['Patin Jambal', [2, 0], 2, 'sem', 'bh', 3, 1.0, 12.0, 110, 5, 0, 'Patin asli Mahakam, tarikannya berat dan sabar.'],
  ['Baung', [2, 0, 6], 2, 'em', 'bh', 2, 0.3, 5.0, 44, 5, 1, 'Lele sungai berpatil, hati-hati saat melepas kail.'],
  ['Lais', [2], 1, 'em', 'h', 2, 0.1, 1.0, 30, 1, 10, 'Badan pipih berkilau, muncul sesudah hujan.'],
  ['Juaro', [2], 2, 'm', 'h', 3, 0.5, 6.0, 80, 5, 8, 'Pemburu malam di lubuk dalam Mahakam.'],
  ['Belida Borneo', [2], 1, 'fe', 'b', 4, 0.5, 4.0, 180, 1, 0, 'Ikan pisau perak, lambang sungai Kalimantan.'],
  ['Arwana Super Red', [2, 5], 0, 'fe', 'c', 5, 0.8, 3.0, 600, 6, 2, 'Sisik merah menyala, raja permukaan danau.'],
  ['Arwana Emas', [5, 2], 0, 'f', 'h', 5, 1.0, 4.5, 5000, 6, 13, 'LEGENDA: hanya muncul fajar berhujan. Selamatkan festival!'],
  ['Arwana Hijau', [2, 5], 0, 'fse', 'cb', 4, 0.7, 3.0, 320, 6, 4, 'Kilau hijau zamrud di bawah cahaya pagi.'],
  ['Arwana Banjar', [2], 0, 'fe', 'b', 4, 0.6, 2.5, 260, 6, 9, 'Kuning tembaga khas perairan Banjar.'],
  ['Arwana Irian', [5], 0, 'fe', 'c', 4, 0.6, 2.8, 300, 6, 5, 'Arwana Danau Sentani, sisiknya berpendar emas pucat.'],
  ['Nila Merah', [0, 5, 6], 1, 's', 'c', 1, 0.2, 2.0, 16, 2, 7, 'Cepat tumbuh, favorit pemancing pemula.'],
  ['Mujair', [0, 5, 6], 1, 'fs', 'c', 1, 0.15, 1.5, 12, 2, 0, 'Ikan sejuta umat di danau dan tambak.'],
  ['Gurame', [0, 5, 2], 1, 'se', 'cb', 2, 0.5, 5.0, 55, 2, 12, 'Tenang tapi kuat, suka daun talas.'],
  ['Mas Lokal', [0, 5], 1, 's', 'c', 1, 0.3, 4.0, 20, 0, 5, 'Kuning cerah, mudah terpancing pelet.'],
  ['Tawes', [0, 2, 6], 1, 'fs', 'cb', 1, 0.2, 2.0, 18, 0, 0, 'Gerombolan tawes meramaikan tepian sungai.'],
  ['Nilem', [6, 0], 1, 'f', 'c', 2, 0.1, 1.0, 28, 7, 4, 'Kecil lincah, menyambar umpan di arus jernih.'],
  ['Hampala', [2, 0, 6], 0, 'fe', 'c', 3, 0.3, 3.0, 85, 3, 8, 'Pemburu permukaan, sambarannya meledak.'],
  ['Semah Ikan Dewa', [0, 2], 2, 'fe', 'b', 4, 1.0, 10.0, 240, 0, 9, 'Dihormati warga sungai, sisiknya besar berkilau.'],
  ['Tor Soro', [6, 0], 2, 'f', 'cb', 4, 1.0, 8.0, 220, 0, 9, 'Mahseer Sunda, lawan sepadan di arus deras.'],
  ['Jurung', [0, 2], 2, 'fe', 'b', 3, 0.5, 6.0, 130, 0, 12, 'Kerabat semah yang kuat melawan arus.'],
  ['Jelawat', [2], 1, 's', 'c', 3, 0.5, 7.0, 120, 0, 10, 'Bibir bawahnya khas, rakus buah hutan.'],
  ['Tengadak', [2], 1, 's', 'cb', 2, 0.3, 3.0, 40, 0, 4, 'Sisik hijau berkilau seperti zamrud sungai.'],
  ['Betok Puyu', [5, 2, 0], 0, 'fse', 'bh', 1, 0.05, 0.5, 10, 2, 12, 'Bisa berjalan di darat, napas udara langsung.'],
  ['Sepat Mutiara', [5, 2], 0, 'f', 'c', 2, 0.02, 0.2, 22, 7, 10, 'Bintik mutiara berkilau di tubuh mungilnya.'],
  ['Tambakan', [5, 2], 0, 'fe', 'b', 2, 0.1, 1.0, 26, 2, 4, 'Sepat raksasa danau rawa yang tenang.'],
  ['Pelangi Merah', [5], 0, 'fs', 'c', 3, 0.02, 0.15, 60, 7, 2, 'Rainbowfish merah menyala khas Papua.'],
  ['Rainbowfish Sentani', [5], 0, 'fs', 'c', 4, 0.02, 0.12, 150, 7, 3, 'Endemik Danau Sentani, hanya hidup di sini.'],
  ['Pelangi Biru', [5, 2], 0, 'f', 'c', 3, 0.02, 0.15, 55, 7, 3, 'Biru elektrik menari di permukaan fajar.'],
  ['Botia Macan', [2], 2, 'em', 'b', 3, 0.05, 0.4, 75, 7, 5, 'Loreng macan, klik-klik saat terkejut.'],
  ['Cupang Alam', [5, 2, 0], 0, 'fse', 'cb', 2, 0.01, 0.08, 20, 2, 6, 'Sirip kipas ungu, pejantan penjaga sarang busa.'],
  ['Rasbora Sumatera', [2, 6], 0, 'fs', 'c', 1, 0.01, 0.06, 8, 7, 2, 'Segitiga hitam di badan oranye mungil.'],
  ['Ikan Kaca', [2, 5], 0, 's', 'c', 2, 0.01, 0.05, 24, 7, 10, 'Tubuhnya tembus pandang, tulangnya terlihat.'],
  ['Sidat Kembang', [6, 2, 5], 2, 'm', 'h', 3, 0.3, 3.0, 95, 1, 1, 'Bermigrasi jauh dari laut ke hulu sungai.'],
  ['Belut Sawah', [0, 5, 6], 2, 'em', 'bh', 2, 0.1, 1.5, 34, 1, 1, 'Licin dan kuat, penghuni lumpur sawah.'],
  ['Bandeng', [7, 4, 6], 1, 'fs', 'c', 1, 0.3, 3.0, 18, 7, 0, 'Ikan tambak legendaris, lompatannya tinggi.'],
  ['Kakap Merah', [1, 3, 4, 7], 2, 'se', 'cb', 3, 0.5, 8.0, 140, 0, 11, 'Merah bata di karang dalam, dagingnya primadona.'],
  ['Kakap Putih', [4, 7, 6, 2], 1, 'fe', 'b', 3, 0.5, 10.0, 150, 0, 0, 'Barramundi muara, sambarannya menghentak.'],
  ['Kerapu Macan', [1, 3, 7], 2, 'se', 'c', 4, 1.0, 12.0, 280, 0, 1, 'Loreng macan di tubuh kekar karang.'],
  ['Kerapu Tikus', [1, 3], 2, 's', 'c', 5, 0.5, 5.0, 700, 0, 10, 'Putih berbintik hitam, termahal di pasar ikan.'],
  ['Kerapu Napoleon', [1, 3], 2, 's', 'c', 5, 2.0, 30.0, 900, 2, 4, 'Raksasa karang berpunuk, dilindungi dan langka.'],
  ['Jenaha', [3, 4, 1], 2, 'se', 'cb', 3, 0.4, 5.0, 120, 0, 7, 'Kakap kuning lembut penghuni tebing karang.'],
  ['Kurisi', [7, 6, 4], 1, 's', 'c', 2, 0.1, 1.0, 26, 0, 7, 'Merah muda mungil, gerombolannya rapat.'],
  ['Gulamah', [6, 7, 4], 2, 'em', 'b', 2, 0.2, 3.0, 38, 0, 9, 'Berbunyi dengung di dasar berlumpur.'],
  ['Tigawaja', [6, 7], 2, 'm', 'b', 3, 0.3, 4.0, 70, 0, 9, 'Gelembung renangnya berharga, buruan malam.'],
  ['Manyung', [6, 2, 7], 2, 'em', 'bh', 2, 0.5, 8.0, 46, 5, 8, 'Lele laut besar, patilnya berbisa ringan.'],
  ['Sembilang', [2, 6], 2, 'm', 'h', 2, 0.3, 4.0, 42, 5, 8, 'Berkumis delapan, aktif di muara keruh.'],
  ['Tuna Sirip Kuning', [3, 1, 4], 1, 'fs', 'ca', 4, 3.0, 40.0, 380, 3, 3, 'Pelari samudra bersirip kuning menyala.'],
  ['Cakalang', [3, 1], 1, 's', 'ca', 3, 1.0, 15.0, 160, 3, 3, 'Skipjack Banda, gerombolannya memburu bilis.'],
  ['Tongkol', [6, 7, 3], 1, 'fs', 'c', 2, 0.3, 4.0, 36, 3, 8, 'Tuna kecil yang tak pernah berhenti berenang.'],
  ['Kembung', [7, 6, 4], 0, 'fs', 'c', 1, 0.05, 0.5, 9, 7, 4, 'Makarel mungil penggerak ekonomi pesisir.'],
  ['Lemuru', [6, 3], 0, 'f', 'c', 1, 0.03, 0.3, 8, 7, 0, 'Sarden Selat Bali, berkilau seperti perak cair.'],
  ['Layang', [3, 7], 0, 'fs', 'ca', 1, 0.05, 0.6, 10, 7, 3, 'Terbang meluncur di atas gelombang Banda.'],
  ['Ekor Kuning', [1, 7, 3], 1, 's', 'c', 2, 0.1, 1.5, 30, 7, 5, 'Ekor kuning cerah di karang dangkal.'],
  ['Kuwe', [1, 3, 4], 1, 'fe', 'ca', 3, 0.5, 12.0, 170, 2, 8, 'Badan pipih perkasa, tarikannya memutar.'],
  ['Baronang', [1, 7, 4], 0, 'fs', 'c', 2, 0.1, 1.0, 28, 2, 12, 'Pemakan alga karang, patilnya jangan disentuh.'],
  ['Tenggiri', [6, 3, 7], 1, 'fe', 'ca', 3, 1.0, 15.0, 180, 3, 8, 'Torpedo bergaris, sambarannya secepat kilat.'],
  ['Barakuda', [1, 3, 6], 1, 'se', 'ca', 3, 1.0, 10.0, 165, 1, 8, 'Rahang bergigi tajam, pemburu tepi karang.'],
  ['Layur', [6, 3], 2, 'm', 'b', 2, 0.2, 3.0, 34, 1, 0, 'Pita perak panjang dari laut dalam.'],
  ['Alu-alu', [4, 6], 1, 'fe', 'ca', 3, 0.5, 8.0, 130, 1, 10, 'Barakuda besar Tomini, giginya mengerikan.'],
  ['Belanak', [7, 4, 6], 0, 'fs', 'cb', 1, 0.1, 1.5, 14, 7, 0, 'Melompat bergerombol di muara tenang.'],
  ['Kapasan', [7, 4], 1, 's', 'c', 2, 0.1, 1.0, 24, 2, 0, 'Badan pipih perak penghuni padang lamun.'],
  ['Pari Karang', [1, 3, 7], 2, 'se', 'cb', 3, 1.0, 15.0, 190, 4, 1, 'Sayap lebar meluncur di atas pasir karang.'],
  ['Hiu Karang Kecil', [1, 3], 2, 'em', 'ca', 4, 2.0, 20.0, 420, 3, 8, 'Ujung sirip putih, patroli karang Raja Ampat.'],
  ['Bawal Laut', [7, 6, 4], 1, 's', 'c', 2, 0.2, 3.0, 40, 2, 0, 'Pipih lebar, dagingnya lembut dan mahal.'],
  ['Bilis', [4, 7, 3], 0, 'f', 'c', 1, 0.01, 0.1, 6, 7, 10, 'Teri kecil Tomini, umpan alami tuna.'],
  ['Sarden', [6, 3, 7], 0, 'fs', 'c', 1, 0.03, 0.4, 7, 7, 0, 'Gerombolan perak yang menghidupkan laut.'],
];

const TIME_MAP = { f: 'fajar', s: 'siang', e: 'senja', m: 'malam' };
const WEATHER_MAP = { c: 'cerah', b: 'berawan', h: 'hujan', a: 'berangin' };
const DEPTH_MAP = ['dangkal', 'tengah', 'dalam'];

export const SPECIES = ROWS.map((r, i) => ({
  id: i,
  name: r[0],
  locations: r[1],
  depth: DEPTH_MAP[r[2]],
  times: [...r[3]].map((c) => TIME_MAP[c]),
  weather: [...r[4]].map((c) => WEATHER_MAP[c]),
  rarity: r[5],
  wMin: r[6],
  wMax: r[7],
  coins: r[8],
  shape: r[9],
  palette: PALETTES[r[10]],
  blurb: r[11],
  legendary: r[0] === 'Arwana Emas',
}));

export const GOLDEN_ID = SPECIES.findIndex((s) => s.legendary);

export function speciesAtLocation(locId) {
  return SPECIES.filter((s) => s.locations.includes(locId));
}
