// The choices a look is made from: the character creator's (ui/Frontend.ts) and the looking glass's in the towns
// (ui/LookingGlass.ts), so both offer the same.

/** Everyday cloth, then the dark ones: jet, oxblood, deep plum, raven blue, slate, bone (owner 2026-11-04: gothic and dark outfits). */
export const DARK = ['#0c0a0e', '#4a0e14', '#2e1428', '#141a2e', '#2a2e34', '#d8d0c0'];
export const CLOTH = ['#3a5a8a', '#2e3a5a', '#1e2a4a', '#5a7aa8', '#7a2a24', '#a8382c', '#8a4a3a', '#c86a3a', '#3f6a3a', '#2a4a2a', '#4a5a3a', '#7a8a4a', '#5a2f6a', '#7a4a8a', '#8a6a2a', '#c8a050', '#5a5048', '#3a3a3a', '#1e1a18', '#e8dcc0', '#c8c0a8', '#6a3a4a', ...DARK];
export const DYEABLE = new Set(['tunic', 'shirt', 'trim', 'trousers', 'hose', 'boots', 'cape', 'hatColor', 'gloves', 'belt']);
export const OPT = {
  hairRoots: ['#7fe05a', '#3ad8c8', '#e84ab8', '#f2d75a', '#4a8aff', '#f4f4f4', '#c83030', '#a86ae8'],
  skin: ['#fff1e8', '#efe6e2', '#fbe3cf', '#f6d8bc', '#f0c8a0', '#e8b48a', '#e0b090', '#d09870', '#c88a62', '#a8704a', '#8a5636', '#6a4028', '#5a3420', '#4a2a18', '#3a2214', '#c8a478', '#b08a5c'],
  eyes: ['#3a5a7a', '#4a7a8a', '#7a8a9a', '#3a6a3a', '#5a3a1a', '#8a6a2a', '#6a6a7a', '#2a2a2a', '#7a5a2a', '#9ab8d0', '#6a8a3a', '#a89a40'],
  hair: ['#0e0c0c', '#1e1612', '#3a2418', '#5a3a22', '#7a5a3a', '#6a2a1a', '#a8642e', '#c87a3a', '#e2c070', '#f0e0b0', '#cfc8b8', '#e8e4dc', '#9a948c', '#3a2a5a', '#2a3a6a', '#5a1a2a', '#8a1a24', '#5a2a7a', '#2a6a6a', '#b8d0e0', '#d88aa8', '#7a7a80'],
  tunic: CLOTH,
  shirt: CLOTH,
  trim: ['#e0bd64', '#c8b890', '#a8382c', '#5fd0e6', '#e8dcc0', '#3a3a3a', '#8a6a2a', '#7a4a8a', '#3f6a3a', '#c8ccd2', '#0c0a0e', '#7a0e18', '#6a6a72'],
  trousers: ['#4a3a2c', '#3a3430', '#2a2a34', '#4a4034', '#5a4a3a', '#2e3a2a', '#1e1a18', '#5a2a24', '#2e3a5a', '#7a6a4a', '#0c0a0e', '#4a0e14', '#2e1428'],
  hose: ['#e8dcc0', '#c8c0a8', '#7a2a24', '#2e3a5a', '#3f6a3a', '#3a3a3a', '#8a6a2a'],
  boots: ['#3a2a1c', '#2a1e14', '#1e1a18', '#5a4030', '#7a5a3a', '#4a2a2a', '#2e2e34', '#c8b890', '#0c0a0e', '#4a0e14'],
  cape: ['none', '#7a2a24', '#a8382c', '#2f4a7a', '#1e2a4a', '#2f5a3a', '#4a2a3a', '#5a2f6a', '#e8dcc0', '#2a2420', '#8a6a2a', '#0c0a0e', '#4a0e14', '#2e1428'],
  hatColor: ['#4a5a3a', '#6a3a2a', '#a8382c', '#2e3a5a', '#d8d0b8', '#3a3a32', '#9aa0a8', '#5a2f6a', '#c8a050', '#1e1a18', '#0c0a0e', '#4a0e14'],
  lips: ['none', '#a83a3a', '#c86a6a', '#7a1a2a', '#4a0e1e', '#2e1428', '#1a1014', '#b8786a'],
  collar: ['none', '#0c0a0e', '#4a0e14', '#2e1428', '#141a2e', '#d8d0c0', '#3a5a8a', '#c8a050'],
  choker: ['none', '#0c0a0e', '#4a0e14', '#d8b04a', '#c8ccd2', '#2e1428'],
  paint: ['none', '#2a4a8a', '#8a2a24', '#1e1e1e', '#e8e4dc', '#3f6a3a'],
  earring: ['none', '#d8b04a', '#c8ccd2', '#b87333'],
  gloves: ['none', '#4a3020', '#2a1e14', '#7a5a3a', '#1e1a18', '#c8b890', '#7a2a24'],
  belt: ['#3b2618', '#1e1a18', '#5a4030', '#7a2a24', '#c8a050', '#2e3a5a'],
};
export const FACIAL = ['None', 'Full beard', 'Stubble', 'Moustache', 'Goatee', 'Chinstrap', 'Long beard', 'Mutton chops', 'Forked beard'];
export const BROWS = ['Straight', 'Heavy', 'Arched', 'Fine'];
export const EYE_SHAPES = ['Almond', 'Round', 'Narrow', 'Hooded'];
export const TOPS = ['Tunic', 'Doublet', 'Robe', 'Vest', 'Gambeson', 'Gown', 'Jerkin', 'Long coat'];
export const LEGS = ['Trousers', 'Breeches', 'Kilt', 'Wide trousers'];
export const SHOES = ['Boots', 'Tall boots', 'Shoes'];
export const AGES: [string, number][] = [['Young', 0.05], ['Grown', 0.35], ['Weathered', 0.62], ['Old', 0.9]];
