import type { Appearance } from '../entities/humanoid';

// Costumes: a whole outfit worn over your own clothes and armour, the way GW2's outfits and ESO's
// costumes are. Picked under Costume with Change look (character screen), and seen by everyone,
// since it travels with your look. Your own clothes come back the moment you take it off. Looks
// only, never power: the armour underneath still does its work.
//
// The Lantern Wake's are guising clothes: what the fen and dale children wear round the doors on the
// Wake nights (docs/LORE.md, The festival year). Bought from the Wake stall for wake candles; the
// Lantern Man's coat now and then from the Lantern Man himself.

export interface CostumeDef {
  id: string;
  name: string;
  /** Sold in the Everrealm store (data/content/storeItems.ts, server/store.mjs) rather than found in the world. */
  store?: boolean;
  /** What it puts on: cloth colours and cuts, and its own headwear. */
  look: Partial<Appearance>;
  /** Cut for one frame only (a woman's dress): the other frame can't put it on. */
  frame?: 'f' | 'm';
}

export const COSTUMES: Record<string, CostumeDef> = {
  // Viking City's, from Ylva Gren's souvenir stall on the Strand (data/content/vikingCity.ts)
  strandwhites: {
    id: 'strandwhites', name: 'Strand whites',
    look: { top: 1, tunic: '#f4f2ee', trim: '#e8e4dc', shirt: '#ff8fc0', openNeck: true, trousers: '#f4f2ee', hose: '#f4f2ee', legs: 0, boots: '#e8e0d4', shoes: 2, cape: null, capeDesign: null, hat: 'none', gloves: null, belt: '#e8e0d4', apron: false },
  },
  longshipshirt: {
    id: 'longshipshirt', name: 'Longship shirt',
    look: { top: 3, tunic: '#3fe0d0', trim: '#ff5fa8', shirt: '#f6e08a', shortSleeves: true, trousers: '#e8d8b0', hose: '#e8d8b0', legs: 3, boots: '#c8a878', shoes: 2, cape: null, capeDesign: null, hat: 'wide', hatColor: '#e8d8a0', gloves: null, belt: '#8a6a4a', apron: false },
  },
  jarl: {
    id: 'jarl', name: 'Jarl of the Strand',
    look: { top: 7, tunic: '#ff4fb0', trim: '#ffc040', shirt: '#f8f4ee', openNeck: true, trousers: '#f8f4ee', hose: '#f8f4ee', legs: 0, boots: '#f8f4ee', shoes: 2, cape: '#f8f4ee', capeDesign: null, hat: 'none', gloves: null, belt: '#ffc040', earring: '#ffc040', apron: false },
  },
  // The Frostfair's (data/frostGround.ts)
  fatherxmas: {
    id: 'fatherxmas', name: 'Father Christmas',
    look: { top: 7, tunic: '#b0202a', trim: '#f4f8fc', shirt: '#f4f0e8', trousers: '#8a1a22', hose: '#8a1a22', legs: 0, boots: '#1c1a1c', shoes: 0, cape: null, capeDesign: null, hat: 'santa', hatColor: '#b0202a', gloves: '#1c1a1c', belt: '#1c1a1c', apron: false },
  },
  toysoldier: {
    id: 'toysoldier', name: 'Toy soldier',
    look: { top: 1, tunic: '#b0202a', sleeves: '#b0202a', trim: '#e0b040', shirt: '#f4f0e8', trousers: '#f0ece2', hose: '#f0ece2', legs: 0, boots: '#1c1a1c', shoes: 0, cape: null, capeDesign: null, hat: 'bearskin', hatColor: '#1c1a1c', gloves: '#f4f0e8', belt: '#1c1a1c', apron: false },
  },
  snowfolk: {
    id: 'snowfolk', name: 'Snowman',
    look: { top: 2, tunic: '#f4f8fc', trim: '#dde8f4', shirt: '#f4f8fc', trousers: '#f4f8fc', hose: '#f4f8fc', legs: 0, boots: '#e8f0f8', shoes: 2, cape: null, capeDesign: null, hat: 'snowhead', gloves: '#3a281a', belt: '#b0202a', apron: false },
  },
  jumper: {
    id: 'jumper', name: 'The jumper',
    look: { top: 3, tunic: '#2f5a3a', trim: '#f4f0e8', shirt: '#b0202a', trousers: '#4a3a2e', hose: '#b0202a', legs: 0, boots: '#3a2a1e', shoes: 0, cape: null, capeDesign: null, hat: 'antlers', gloves: '#b0202a', belt: '#b0202a', apron: false },
  },
  lanternman: {
    id: 'lanternman', name: 'The Lantern Man',
    look: { top: 7, tunic: '#1e1a22', trim: '#e8701a', shirt: '#2a2430', trousers: '#22201c', hose: '#1a1816', legs: 0, boots: '#141210', shoes: 1, cape: '#141018', capeDesign: null, hat: 'wide', hatColor: '#1a1418', gloves: '#2a2018', belt: '#3a2a1e', apron: false },
  },
  scarecrow: {
    id: 'scarecrow', name: 'Scarecrow',
    look: { top: 0, tunic: '#8a7a4a', trim: '#5a7a3a', shirt: '#a0522d', trousers: '#5a5a6a', hose: '#4a4a56', legs: 0, boots: '#3a2a1e', shoes: 0, cape: null, capeDesign: null, hat: 'sack', gloves: null, belt: '#c8a050', apron: false },
  },
  skeleton: {
    id: 'skeleton', name: 'Skeleton',
    look: { top: 0, tunic: '#16141a', trim: '#e8e2d0', shirt: '#e8e2d0', trousers: '#16141a', hose: '#e8e2d0', legs: 1, boots: '#16141a', shoes: 2, cape: null, capeDesign: null, hat: 'skull', gloves: '#e8e2d0', belt: '#2a2420', apron: false },
  },
  witch: {
    id: 'witch', name: 'Hedge-witch',
    look: { top: 2, tunic: '#3a2a4a', trim: '#7a9a3a', shirt: '#2a2030', trousers: '#2a2030', hose: '#2a2030', legs: 0, boots: '#1a1418', shoes: 1, cape: '#2a1e30', capeDesign: null, hat: 'witch', hatColor: '#2a2030', gloves: null, belt: '#5a3a22', apron: false },
  },
  ghost: {
    id: 'ghost', name: 'Bedsheet ghost',
    look: { top: 2, tunic: '#f4f2ec', trim: '#e8e4da', shirt: '#f4f2ec', trousers: '#f4f2ec', hose: '#f4f2ec', legs: 0, boots: '#e8e4da', shoes: 2, cape: '#f4f2ec', capeDesign: null, hat: 'sheet', gloves: '#f4f2ec', belt: '#f4f2ec', apron: false },
  },
  crow: {
    id: 'crow', name: 'Crow',
    look: { top: 7, tunic: '#16141a', trim: '#3a3a4a', shirt: '#22202a', trousers: '#16141a', hose: '#16141a', legs: 0, boots: '#16141a', shoes: 1, cape: '#0e0c12', capeDesign: null, hat: 'crow', hatColor: '#16141a', gloves: '#16141a', belt: '#2a2420', apron: false },
  },
};

// The store's outfits, the way ESO's crown costumes and GW2's outfits are sold: each a whole look from
// somewhere in the realm, with its own armour, headgear and cloak, worn over whatever you have on.
// Looks only, like everything the store sells.
Object.assign(COSTUMES, {
  kilnplate: {
    id: 'kilnplate', name: 'Kilnfolk forge plate', store: true,
    look: { top: 4, tunic: '#3a2418', trim: '#ffb040', shirt: '#2a1a12', trousers: '#2a1a12', hose: '#2a1a12', legs: 0, boots: '#1e140c', shoes: 1, gloves: '#2a1a10', belt: '#5a3a1a', apron: false, hat: 'none',
      cape: '#3a1a10', capeDesign: 'cog',
      chestArmour: { style: 'plate', color: '#b07a36', trim: '#ffb040' }, shoulders: { style: 'spiked', color: '#8a5a2a', trim: '#ffb040' },
      bracers: { style: 'plate', color: '#b07a36', trim: '#ffb040' }, legArmour: { style: 'plate', color: '#8a5a2a', trim: '#ffb040' }, sabatons: { color: '#6a4420' },
      helm: { style: 'horned', color: '#8a5a2a', trim: '#ffb040', plume: '#ff7a20' },
      // the Wheel's marks hammered into the plate while it was hot, and the forge's heat still in them
      gear: { glow: '#ff8a2a', collar: '#8a5a2a', bandolier: '#3a2410' } },
  },
  towerknight: {
    id: 'towerknight', name: 'Callis tower knight', store: true,
    look: { top: 4, tunic: '#f4f0e6', trim: '#d8b050', shirt: '#e8e2d4', trousers: '#d8d2c4', hose: '#d8d2c4', legs: 0, boots: '#8a7a5a', shoes: 1, gloves: '#e8e2d4', belt: '#d8b050', apron: false, hat: 'none',
      cape: '#2a3a6a', capeDesign: 'pair',
      chestArmour: { style: 'plate', color: '#e8e6e0', trim: '#d8b050' }, shoulders: { style: 'layered', color: '#e8e6e0', trim: '#d8b050' },
      tabard: { color: '#f4f0e6', trim: '#d8b050', emblem: '#2a3a6a' },
      bracers: { style: 'plate', color: '#e8e6e0', trim: '#d8b050' }, legArmour: { style: 'plate', color: '#d8d6d0', trim: '#d8b050' }, sabatons: { color: '#c8c6c0' },
      helm: { style: 'great', color: '#e8e6e0', trim: '#d8b050', plume: '#2a3a6a' },
      // a gorget standing up behind the great helm, and the towers' white light in its sight
      gear: { collar: '#e8e6e0', glow: '#e8f4ff' } },
  },
  barrowguard: {
    id: 'barrowguard', name: 'Kingsbarrow honour guard', store: true,
    look: { top: 4, tunic: '#1a1a22', trim: '#9fe8ff', shirt: '#14141c', trousers: '#14141c', hose: '#14141c', legs: 0, boots: '#0e0e14', shoes: 1, gloves: '#22222a', belt: '#2a2a34', apron: false, hat: 'none',
      cape: '#14141c', capeDesign: 'stones',
      chestArmour: { style: 'scale', color: '#2a2a34', trim: '#9fe8ff' }, shoulders: { style: 'round', color: '#22222a', trim: '#9fe8ff' },
      bracers: { style: 'plate', color: '#2a2a34', trim: '#9fe8ff' }, legArmour: { style: 'tassets', color: '#22222a', trim: '#9fe8ff' }, sabatons: { color: '#1a1a22' },
      helm: { style: 'barbute', color: '#22222a', trim: '#9fe8ff', plume: '#9fe8ff' },
      // barrow-light in the eyes and the runes, and the cloak gone to rags in the ground
      gear: { glow: '#9fe8ff', tatters: '#14141c', collar: '#22222a' } },
  },
  heldfur: {
    id: 'heldfur', name: 'Held herder\'s furs', store: true,
    look: { top: 7, tunic: '#e8ecf0', trim: '#8a9aa8', shirt: '#c8ccd4', trousers: '#8a9aa8', hose: '#6a7a88', legs: 0, boots: '#5a4a3a', shoes: 1, gloves: '#5a4a3a', belt: '#5a4a3a', apron: false,
      hat: 'sabrehood', hatColor: '#e8e4dc', cape: '#c8ccd4', capeDesign: 'peak',
      chestArmour: { style: 'cuirass', color: '#6a5a4a', trim: '#3a3028' },
      shoulders: { style: 'fur', color: '#d8d4cc' }, bracers: { style: 'leather', color: '#6a5a4a' }, legArmour: { style: 'leather', color: '#6a5a4a' },
      gear: { bandolier: '#4a3a2a', tatters: '#b8bcc4' } },
  },
  corsair: {
    id: 'corsair', name: 'Saltpenny corsair', store: true,
    look: { top: 7, tunic: '#5a1418', trim: '#d8b050', shirt: '#f4ece0', trousers: '#1a1418', hose: '#1a1418', legs: 0, boots: '#1a1410', shoes: 1, gloves: '#2a1a12', belt: '#d8b050', apron: false,
      hat: 'tricorn', hatColor: '#1a1418', cape: null, capeDesign: null, earring: '#d8b050',
      chestArmour: { style: 'brigandine', color: '#3a1012', trim: '#d8b050' },
      bracers: { style: 'leather', color: '#3a2418', trim: '#d8b050' }, shoulders: { style: 'leather', color: '#3a1012', trim: '#d8b050' },
      gear: { bandolier: '#2a1a12', collar: '#5a1418' } },
  },
  forester: {
    id: 'forester', name: 'Hagworm forester', store: true,
    look: { top: 6, tunic: '#3a4a2a', trim: '#8a6a3a', shirt: '#2e3a22', trousers: '#3a3020', hose: '#3a3020', legs: 0, boots: '#2a2014', shoes: 1, gloves: '#4a3420', belt: '#5a4028', apron: false,
      hat: 'hood', hatColor: '#2e3a22', cape: '#2e3a22', capeDesign: 'oak',
      chestArmour: { style: 'cuirass', color: '#5a4028', trim: '#2a3a1e' }, shoulders: { style: 'leather', color: '#5a4028', trim: '#2a3a1e' },
      bracers: { style: 'leather', color: '#5a4028' }, legArmour: { style: 'leather', color: '#4a3420' },
      gear: { back: 'quiver', bandolier: '#4a3420', tatters: '#2e3a22' } },
  },
  // The star-reader, the archer and the gravecaller (2026-10-30)
  starmagus: {
    id: 'starmagus', name: 'Starwatch magus', store: true,
    look: { top: 2, tunic: '#1a2042', trim: '#c8d8f0', shirt: '#141a34', trousers: '#141a34', hose: '#141a34', legs: 0, boots: '#14141e', shoes: 1, gloves: '#20263e', belt: '#2a3054', apron: false,
      hat: 'magus', hatColor: '#151b38', cape: '#10162e', capeDesign: 'star',
      shoulders: { style: 'mantle', color: '#242e58', trim: '#c8d8f0' }, bracers: { style: 'leather', color: '#242e58', trim: '#c8d8f0' },
      gear: { glow: '#9fd8ff', collar: '#242e58', back: 'tome' } },
  },
  wallarcher: {
    id: 'wallarcher', name: 'Northgate wall archer', store: true,
    look: { top: 6, tunic: '#2a2826', trim: '#7a1e1a', shirt: '#363230', trousers: '#22201e', hose: '#22201e', legs: 0, boots: '#161210', shoes: 1, gloves: '#3a2a1e', belt: '#3a2a1e', apron: false,
      hat: 'cowl', hatColor: '#2c2a28', cape: '#22201e', capeDesign: null,
      chestArmour: { style: 'brigandine', color: '#34302c', trim: '#a89a7a' }, shoulders: { style: 'leather', color: '#3a2e24', trim: '#7a1e1a' },
      bracers: { style: 'leather', color: '#3a2e24', trim: '#7a1e1a' }, legArmour: { style: 'leather', color: '#2e2620', trim: '#7a1e1a' },
      gear: { back: 'quiver', bandolier: '#3a2a1e', pauldron: 'feathers', tatters: '#22201e' } },
  },
  gravecaller: {
    id: 'gravecaller', name: 'Scarrow Tor gravecaller', store: true,
    look: { top: 2, tunic: '#141216', trim: '#c8c0a8', shirt: '#1a161c', trousers: '#0e0c10', hose: '#0e0c10', legs: 0, boots: '#0e0c10', shoes: 1, gloves: '#1a161c', belt: '#2a2420', apron: false,
      hat: 'gravecrown', hatColor: '#0e0c10', cape: '#0e0c10', capeDesign: null,
      shoulders: { style: 'mantle', color: '#1e1a20', trim: '#c8c0a8' }, bracers: { style: 'leather', color: '#1e1a20', trim: '#c8c0a8' },
      gear: { glow: '#7dffb0', tatters: '#141216', collar: '#1e1a20', back: 'lantern', pauldron: 'skulls' } },
  },
} satisfies Record<string, CostumeDef>);

/** The Lantern Wake's six, which the Guiser feat counts (the store's don't). */
// The jumping puzzles' (data/content/jumpPuzzles.ts): each climb ends at a chest left by somebody who
// carried a story over the sea, and the outfit in it is from that story. Found, never sold.
Object.assign(COSTUMES, {
  foxspirit: {
    id: 'foxspirit', name: 'Fox spirit\'s guise',
    look: { top: 7, tunic: '#f4f0e6', trim: '#c8281e', shirt: '#c8281e', trousers: '#2a1e22', hose: '#2a1e22', legs: 0, boots: '#1a1416', shoes: 2, gloves: null, belt: '#d8a838', apron: false,
      hat: 'foxmask', hatColor: '#f4f0e6', cape: '#e8782a', capeDesign: null,
      shoulders: { style: 'fur', color: '#f0e8dc' }, gear: { collar: '#c8281e', tatters: '#e8782a' } },
  },
  wanderer: {
    id: 'wanderer', name: 'Grey wanderer\'s cloak',
    look: { top: 7, tunic: '#4a4c50', trim: '#8a7a5a', shirt: '#2e3034', trousers: '#2a2a2e', hose: '#2a2a2e', legs: 0, boots: '#2a2018', shoes: 1, gloves: '#3a3028', belt: '#5a4a32', apron: false,
      hat: 'wide', hatColor: '#3a3c40', cape: '#2e3034', capeDesign: null,
      shoulders: { style: 'fur', color: '#1a1a1e' }, gear: { collar: '#1a1a1e', bandolier: '#5a4a32' } },
  },
  selkie: {
    id: 'selkie', name: 'Selkie\'s sealskin',
    look: { top: 2, tunic: '#5a6a72', trim: '#c8ccd0', shirt: '#e8ecee', trousers: '#4a5258', hose: '#4a5258', legs: 0, boots: '#3a4248', shoes: 2, gloves: null, belt: '#c8ccd0', apron: false,
      hat: 'sealhood', hatColor: '#8a9098', cape: '#8a9098', capeDesign: null, gear: { tatters: '#6a7078' } },
  },
  henhut: {
    id: 'henhut', name: 'Bone-house grandmother\'s shawl',
    look: { top: 2, tunic: '#7a1e1a', trim: '#e8c040', shirt: '#f0e8d8', trousers: '#2a2220', hose: '#2a2220', legs: 0, boots: '#2a1e14', shoes: 1, gloves: null, belt: '#2a6a3a', apron: true,
      hat: 'kerchief', hatColor: '#c8281e', cape: '#2a3a6a', capeDesign: null, gear: { collar: '#e8c040', bandolier: '#d8d0c0' } },
  },
});

// Sabine Orrell's dearest bolt, cut and stitched (owner 2026-11-13: "a fishnet costume for females to match that goth
// style", Becky White's ghost's): black lace and a laced corset, a short skirt, fishnets and boots to the knee.
Object.assign(COSTUMES, {
  mourninglace: {
    id: 'mourninglace', name: 'Mourning lace', frame: 'f',
    look: { top: 0, tunic: '#141216', trim: '#7a0a12', shirt: '#0e0c10', sleeves: '#141216', puff: true, bodice: '#1e0a0e', trousers: '#121014', legs: 4, fishnet: '#0a0a0c',
      boots: '#0e0c0e', shoes: 1, gloves: '#0e0c10', belt: '#2a0a10', apron: false, choker: '#0e0c10', kohl: true, lips: '#5a0a16',
      cape: null, capeDesign: null, gear: { collar: '#141216' } },
  },
});

// The Outlaw Fortnight (data/outlaws.ts): Hob Calloway's highwayman's coat and Ruby Garret's scarlet, the way the
// broadsheets draw them, from the end of their story (data/content/outlawFortnight.ts)
Object.assign(COSTUMES, {
  highwayman: {
    id: 'highwayman', name: 'Highwayman',
    look: { top: 7, tunic: '#1a1a1e', trim: '#c8a040', shirt: '#e8e0d0', trousers: '#2a2622', hose: '#1a1816', legs: 0, boots: '#141210', shoes: 1,
      cape: '#141016', capeDesign: null, hat: 'tricorn', hatColor: '#141210', gloves: '#2a1e16', belt: '#3a2a1e' },
  },
  scarlet: {
    id: 'scarlet', name: 'The Scarlet Coat',
    look: { top: 7, tunic: '#9a1a1e', trim: '#e8c060', shirt: '#f0e8d8', trousers: '#1e1a1c', hose: '#1a1618', legs: 0, boots: '#1a1416', shoes: 1,
      cape: '#6a0e14', capeDesign: null, hat: 'feathered', hatColor: '#1a1416', gloves: '#1a1416', belt: '#c8a040' },
  },
});

// Under the Black Flag (data/content/blackFlag.ts): a Brethren hand's slops, and a captain's coat for the last chapter
Object.assign(COSTUMES, {
  brethren_hand: {
    id: 'brethren_hand', name: 'Brethren Hand',
    look: { top: 2, tunic: '#e8e0d0', trim: '#2a3a5a', shirt: '#e8e0d0', trousers: '#3a4a6a', hose: '#2a2420', legs: 0, boots: '#2a1e14', shoes: 1, cape: null, capeDesign: null, hat: 'kerchief', hatColor: '#a8382c', belt: '#5a3a1e' },
  },
  brethren_captain: {
    id: 'brethren_captain', name: 'Captain of the Brethren',
    look: { top: 7, tunic: '#1e1c1c', trim: '#c8a040', shirt: '#f0e8d8', trousers: '#2a1e1e', hose: '#1a1612', legs: 0, boots: '#141210', shoes: 1, cape: '#5a1e1a', capeDesign: null, hat: 'tricorn', hatColor: '#141210', gloves: '#2a1e16', belt: '#a8382c' },
  },
});

// The Corvo Job (data/content/corvoJob.ts): the heist's looks, for clearing it the first time
Object.assign(COSTUMES, {
  vaultkeeper: {
    id: 'vaultkeeper', name: 'Corvo Vault-Keeper',
    look: { top: 7, tunic: '#1a1a1e', trim: '#c8a040', shirt: '#e8e0d0', trousers: '#1e1e22', hose: '#141418', legs: 0, boots: '#121214', shoes: 1, cape: null, capeDesign: null, hat: 'none', gloves: '#2a2a2e', belt: '#c8a040', apron: false },
  },
  lookout: {
    id: 'lookout', name: 'The Lookout',
    look: { top: 6, tunic: '#2e3238', trim: '#4a4e54', shirt: '#3a3a40', trousers: '#26282c', hose: '#1a1a1e', legs: 1, boots: '#1a1612', shoes: 1, cape: '#22262a', capeDesign: null, hat: 'hood', hatColor: '#2a2e34', gloves: '#2a2420', belt: '#3a2e22', apron: false },
  },
});

// Under the Hill (the raid): the Corvo's deep shift, for clearing it the first time
Object.assign(COSTUMES, {
  deepshift: {
    id: 'deepshift', name: 'The Deep Shift',
    look: { top: 5, tunic: '#3a3a40', trim: '#b8902a', shirt: '#c8c0b0', trousers: '#2a2624', hose: '#1a1816', legs: 0, boots: '#1a1614', shoes: 1, cape: null, capeDesign: null, hat: 'kerchief', hatColor: '#7a6a50', gloves: '#4a3626', belt: '#b8902a', apron: true },
  },
});

/** The Frostfair's (data/frostGround.ts), for the feat. */
export const FROST_COSTUMES = ['fatherxmas', 'toysoldier', 'snowfolk', 'jumper'];
export const WAKE_COSTUMES =['lanternman', 'scarecrow', 'skeleton', 'witch', 'ghost', 'crow'];

/** The look as it's seen: the costume over it, if one is on, with the armour put away under it. */
export function wearing(look: Appearance): Appearance {
  const c = look.costume ? COSTUMES[look.costume] : undefined;
  if (!c || (c.frame && c.frame !== (look.frame ?? 'm'))) return look;
  return {
    ...look,
    chestArmour: undefined, shoulders: undefined, tabard: undefined, bracers: undefined, legArmour: undefined, sabatons: undefined, helm: undefined, shoulderPads: null,
    ...c.look,
  };
}
