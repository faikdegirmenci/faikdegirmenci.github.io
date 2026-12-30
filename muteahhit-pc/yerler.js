/* arsaların, dükkânların yeri: bütün modüller buradan okur */
export const XS = [-140, -104, -51, -17, 17, 51, 104, 140], EAST = [236, 272], LOTS = [...XS.map(x => ({x, z: 27, s: 1})), ...XS.map(x => ({x, z: -27, s: -1})), ...EAST.map(x => ({x, z: 27, s: 1, east: 1})), ...EAST.map(x => ({x, z: -27, s: -1, east: 1}))], HOME = 2, OFFICE = 4;
export const PARK = 0, PLOT_IDS = [3, 1, 11, 5, 13, 9, 7, 14, 16, 18, 17, 19], PIT = {x0: -13.5, x1: 3.5, z0: -4, z1: 11}; // çukurun açılabileceği alan, arsanın kendi ölçüsünde
/* arsanın üstü: 0 şantiye ya da bina, 1 boş, 2 eski evli */ export const USTU = {};
export const toW = (L, x, z) => [L.x + L.s * x, L.z + L.s * z], toL = (L, x, z) => [(x - L.x) * L.s, (z - L.z) * L.s];
export const SHOPS = [ // [arsa, ad, alt yazı, açtığı bölüm, renk, tabela]
  [10, 'YAPI MARKET', 'Malzeme ve makine', 'tedarik', 0xe7892f, '#d9531e'], [12, 'BANKA', 'Kredi ve hesap', 'banka', 0xe9e4d6, '#1d5a8a'], [6, 'OTO VE EMLAK', 'Ev, araba, eşya', 'hayat', 0xdfe6ea, '#7a2f6b'], [15, 'BELEDİYE', 'İhale salonu', 'ihale', 0xf0ead9, '#8c1f2b'], [8, 'KAHVEHANE', 'Usta ve iş bulunur', 'gorev', 0xe5cf9f, '#2c6e49'],
];
