// @ts-check
// Personnages et lieux de la refonte de l'histoire : haltes des refuges (hubs, où se tiennent les personnages
// récurrents de chaque chapitre), lieux d'objectifs ajoutés à chaque région, et les personnages des quêtes
// principales, secondaires et d'exploration. Rassemblés dans shared/data/quests.js (QUEST_SITES, QUEST_NPCS).
// Personnage récurrent : une fiche par lieu où il se tient au fil de l'histoire (liora, liora2…), visible de `from`
// (quête finie) jusqu'à `until` (quête finie : il est reparti) ; `home` : sa fiche d'origine (troc) ; `choice` :
// présent seulement après ce choix moral ([quête, réponse]).
// Module partagé pur (shared/data) : aucune dépendance au navigateur, au réseau ni aux autres couches.

// Lieux : hub (halte d'un refuge, rien n'est dégagé) ou lieu d'objectifs (position autour du centre de l'île).
const STORY_SITES = {
  // Plaines verdoyantes : la ferme abandonnée (sud-est), les vieux champs (est), la palissade ouest du camp.
  s0a: { zone: 0, polar: [145, 120], r: 5 },
  s0b: { zone: 0, polar: [170, 100], r: 5 },
  s0c: { zone: 0, polar: [180, 150], r: 5 },
  // Forêt ancienne
  h1: { zone: 1, place: 'Refuge du Vieux Chêne', offset: [0, 4], r: 3, hub: true },
  s1a: { zone: 1, polar: [240, 125], r: 5 },
  s1b: { zone: 1, polar: [205, 135], r: 5 },
  s1c: { zone: 1, polar: [250, 100], r: 5 },
  // Marais brumeux
  h2: { zone: 2, place: 'Refuge des Pilotis', offset: [0, 4], r: 3, hub: true },
  s2a: { zone: 2, polar: [262, 115], r: 5 },
  s2b: { zone: 2, polar: [292, 135], r: 5 },
  s2c: { zone: 2, polar: [298, 100], r: 5 },
  // Forêt automnale
  h3: { zone: 3, place: 'Refuge des Feuilles Rousses', offset: [0, 4], r: 3, hub: true },
  s3a: { zone: 3, polar: [335, 135], r: 5 },
  s3b: { zone: 3, polar: [350, 105], r: 5 },
  s3c: { zone: 3, polar: [325, 115], r: 5 },
  // Désert oublié
  h4: { zone: 4, place: 'Refuge de l’Oasis', offset: [0, 4], r: 3, hub: true },
  s4a: { zone: 4, polar: [60, 125], r: 5 },
  s4b: { zone: 4, polar: [20, 140], r: 5 },
  s4c: { zone: 4, polar: [45, 95], r: 5 },
  // Forêt enchantée ; s5d : le rivage des Brumes, face à la terre du sud-ouest.
  h5: { zone: 5, place: 'Refuge des Cristaux', offset: [-4, 2], r: 3, hub: true },
  s5a: { zone: 5, polar: [80, 105], r: 5 },
  s5b: { zone: 5, polar: [130, 105], r: 5 },
  s5c: { zone: 5, polar: [110, 145], r: 5 },
  s5d: { zone: 5, polar: [123, 168], r: 4 }
};

// Apparences des personnages récurrents (reprises par chacune de leurs fiches).
const LOOK = {
  liora: { sex: 'f', race: 'elfe', hair: '#f0e0a0', outfit: 'or' },
  kael: { sex: 'm', race: 'humain', hair: '#3a2a1e', outfit: 'cuir' },
  orven: { sex: 'm', race: 'humain', hair: '#e8e8e0', outfit: 'nuit' },
  maelis: { sex: 'f', race: 'elfe', hair: '#e8d090', outfit: 'nuit' }
};

const STORY_NPCS = {
  // ---------------------------------------------------------------- Personnages récurrents
  kael: { name: 'Capitaine Kaël', site: 'q1', camp: [5, 1], look: LOOK.kael, tool: 'spear', until: 2 },
  kael2: {
    name: 'Capitaine Kaël',
    site: 'h1',
    at: [2, 0],
    look: LOOK.kael,
    tool: 'spear',
    from: 2,
    until: 228
  },
  kael3: {
    name: 'Capitaine Kaël',
    site: 'h2',
    at: [2, 0],
    look: LOOK.kael,
    tool: 'spear',
    from: 228,
    until: 248
  },
  kael4: {
    name: 'Capitaine Kaël',
    site: 'h3',
    at: [2, 0],
    look: LOOK.kael,
    tool: 'spear',
    from: 248,
    until: 268
  },
  kael5: {
    name: 'Capitaine Kaël',
    site: 'h4',
    at: [2, 0],
    look: LOOK.kael,
    tool: 'spear',
    from: 268,
    until: 288
  },
  kael6: {
    name: 'Capitaine Kaël',
    site: 'h5',
    at: [2, 0],
    look: LOOK.kael,
    tool: 'spear',
    from: 288,
    until: 27
  },
  kael7: { name: 'Capitaine Kaël', site: 'q1', camp: [5, 1], look: LOOK.kael, tool: 'spear', from: 27 },
  liora2: { name: 'Liora', site: 'h1', at: [-2, 1], look: LOOK.liora, from: 208, until: 228 },
  liora3: { name: 'Liora', site: 'h2', at: [-2, 1], look: LOOK.liora, from: 228, until: 248 },
  liora4: { name: 'Liora', site: 'h3', at: [-2, 1], look: LOOK.liora, from: 248, until: 268 },
  liora5: { name: 'Liora', site: 'h4', at: [-2, 1], look: LOOK.liora, from: 268, until: 288 },
  liora6: { name: 'Liora', site: 'h5', at: [-2, 1], look: LOOK.liora, from: 288, until: 27 },
  liora7: { name: 'Liora', site: 'q1', camp: [2, 3], look: LOOK.liora, from: 27 },
  orven5: {
    name: 'Orven',
    site: 'h4',
    at: [0, 2],
    look: LOOK.orven,
    tool: 'staff',
    home: 'orven',
    from: 282,
    until: 286
  },
  orven6: {
    name: 'Orven',
    site: 'h5',
    at: [0, 2],
    look: LOOK.orven,
    tool: 'staff',
    home: 'orven',
    from: 303,
    until: 27
  },
  orven7: {
    name: 'Orven',
    site: 'q2',
    at: [-3, 0],
    look: LOOK.orven,
    tool: 'staff',
    home: 'orven',
    from: 27
  },
  // Maëlis : démasquée au marais (le temps de la scène), prisonnière au refuge de l'automne, puis alliée si on l'a
  // laissée partir.
  maelis3: { name: 'Maëlis', site: 's2c', at: [1, 1], look: LOOK.maelis, when: { quest: 247, step: 1 } },
  maelis4: { name: 'Maëlis', site: 'h3', at: [4, 2], look: LOOK.maelis, from: 265, until: 266 },
  maelis6: {
    name: 'Maëlis',
    site: 'h5',
    at: [-3, -1],
    look: LOOK.maelis,
    from: 304,
    until: 27,
    choice: [266, 0]
  },
  // Aldric, le frère de Kaël : au camp voilé de la forêt le temps de la scène, puis revenu au refuge des cristaux.
  aldric: {
    name: 'Aldric',
    site: 's1c',
    at: [-3, 3],
    look: { sex: 'm', race: 'humain', hair: '#3a2a1e', outfit: 'nuit' },
    tool: 'spear',
    when: { quest: 224, step: 1 }
  },
  aldric6: {
    name: 'Aldric',
    site: 'h5',
    at: [4, -1],
    look: { sex: 'm', race: 'humain', hair: '#3a2a1e', outfit: 'cuir' },
    tool: 'spear',
    when: { quest: 304, step: 1 }
  },
  // Vesper, au drapeau blanc du désert (le temps de la scène).
  vesper5: {
    name: 'Vesper',
    site: 's4c',
    at: [1, 1],
    look: { sex: 'f', race: 'elfe', hair: '#2a1a3e', outfit: 'nuit' },
    tool: 'staff',
    when: { quest: 285, step: 1 }
  },

  // ---------------------------------------------------------------- Plaines verdoyantes
  brione: {
    name: 'Dame Brione',
    site: 'q1',
    camp: [-4, 3],
    look: { sex: 'f', race: 'humain', hair: '#a86a3a', outfit: 'rose' },
    tool: 'basket'
  },
  hob: {
    name: 'Maître Hob',
    site: 's0b',
    at: [-6, 4],
    look: { sex: 'm', race: 'humain', hair: '#8a7a6a', outfit: 'foret' }
  },
  pell: {
    name: 'Pell le messager',
    site: 'q1',
    camp: [-1, -4],
    look: { sex: 'm', race: 'humain', hair: '#d8b070', outfit: 'or' }
  },
  mirabelle: {
    name: 'Vieille Mirabelle',
    site: 's0c',
    at: [-4, -3],
    look: { sex: 'f', race: 'humain', hair: '#e0e0e8', outfit: 'foret' },
    tool: 'staff'
  },
  tobin: {
    name: 'Tobin',
    site: 'q1',
    camp: [-3, 6],
    from: 206,
    look: { sex: 'm', race: 'humain', hair: '#c88a3a', outfit: 'cuir' },
    child: true
  },
  corentin: {
    name: 'Corentin le ménestrel',
    site: 'q2',
    at: [4, 3],
    look: { sex: 'm', race: 'elfe', hair: '#8a4ac8', outfit: 'rose' }
  },
  oda: {
    name: 'Oda la marchande',
    site: 's0a',
    at: [-4, 4],
    look: { sex: 'f', race: 'orc', hair: '#5a3a2a', outfit: 'rose' }
  },
  bram: {
    name: 'Bram la sentinelle',
    site: 'q1',
    camp: [7, -3],
    look: { sex: 'm', race: 'orc', hair: '#2a2a20', outfit: 'cuir' },
    tool: 'spear'
  },
  fenn: {
    name: 'Fenn le cartographe',
    site: 'q1',
    camp: [-6, -1],
    look: { sex: 'm', race: 'humain', hair: '#5a4a3a', outfit: 'glace' }
  },
  saule: {
    name: 'Vieille Saule',
    site: 's0b',
    at: [5, 4],
    look: { sex: 'f', race: 'humain', hair: '#b8b8b0', outfit: 'cuir' },
    tool: 'spear'
  },
  // ---------------------------------------------------------------- Forêt ancienne
  grisette: {
    name: 'Grisette l’herboriste',
    site: 'h1',
    at: [-4, 2],
    look: { sex: 'f', race: 'elfe', hair: '#9ac06a', outfit: 'foret' },
    tool: 'basket'
  },
  garm: {
    name: 'Garm le bûcheron',
    site: 'h1',
    at: [4, 2],
    look: { sex: 'm', race: 'orc', hair: '#5a3a20', outfit: 'cuir' }
  },
  nyla: {
    name: 'Nyla',
    site: 'h1',
    at: [0, 3],
    look: { sex: 'f', race: 'elfe', hair: '#f0c860', outfit: 'foret' },
    child: true
  },
  bartholome: {
    name: 'Bartholomé l’ermite',
    site: 's1c',
    at: [-5, 4],
    look: { sex: 'm', race: 'humain', hair: '#d8d8d0', outfit: 'foret' },
    tool: 'staff'
  },
  eira: {
    name: 'Eira la chasseresse',
    site: 's1a',
    at: [-5, 3],
    look: { sex: 'f', race: 'elfe', hair: '#c86a3a', outfit: 'foret' },
    tool: 'spear'
  },
  fizzle: {
    name: 'Fizzle l’apprenti',
    site: 's1c',
    at: [5, 4],
    look: { sex: 'm', race: 'humain', hair: '#e86a2a', outfit: 'nuit' },
    tool: 'staff'
  },
  arachne: {
    name: 'Arachné la tisserande',
    site: 's1b',
    at: [-4, 3],
    look: { sex: 'f', race: 'humain', hair: '#2a2a3a', outfit: 'nuit' }
  },
  tibald: {
    name: 'Tibald le colporteur',
    site: 'h1',
    at: [3, -2],
    look: { sex: 'm', race: 'humain', hair: '#8a5a3a', outfit: 'rose' },
    tool: 'basket'
  },
  sylvain: {
    name: 'Sylvain le conteur',
    site: 'h1',
    at: [-3, -2],
    look: { sex: 'm', race: 'elfe', hair: '#e8e0c0', outfit: 'or' },
    tool: 'staff'
  },

  // ---------------------------------------------------------------- Marais brumeux
  thadeus: {
    name: 'Vieux Thadeus',
    site: 'h2',
    at: [-4, 2],
    look: { sex: 'm', race: 'humain', hair: '#c8c8c0', outfit: 'cuir' },
    tool: 'rod'
  },
  osane: {
    name: 'Mère Osane',
    site: 'h2',
    at: [4, 2],
    look: { sex: 'f', race: 'humain', hair: '#9a8a7a', outfit: 'foret' },
    tool: 'basket'
  },
  lissandre: {
    name: 'Lissandre la naturaliste',
    site: 's2a',
    at: [-5, 3],
    look: { sex: 'f', race: 'elfe', hair: '#6ac0a0', outfit: 'glace' }
  },
  vask: {
    name: 'Sergent Vask',
    site: 'h2',
    at: [3, -2],
    look: { sex: 'm', race: 'orc', hair: '#3a3020', outfit: 'cuir' },
    tool: 'spear'
  },
  iselde: {
    name: 'Iselde la tisseuse de brume',
    site: 's2b',
    at: [-5, 3],
    look: { sex: 'f', race: 'elfe', hair: '#d8e8f0', outfit: 'glace' },
    tool: 'staff'
  },
  nils: {
    name: 'Nils',
    site: 'h2',
    at: [0, 3],
    look: { sex: 'm', race: 'humain', hair: '#e8c870', outfit: 'cuir' },
    child: true
  },
  ombrin: {
    name: 'Ombrin le passeur',
    site: 's2c',
    at: [-5, 3],
    look: { sex: 'm', race: 'humain', hair: '#4a4a40', outfit: 'nuit' },
    tool: 'staff'
  },
  moira: {
    name: 'Moïra l’archiviste',
    site: 'h2',
    at: [-3, -2],
    look: { sex: 'f', race: 'humain', hair: '#7a3a5a', outfit: 'nuit' }
  },
  barnabe: {
    name: 'Barnabé le batelier',
    site: 'h2',
    at: [1, -3],
    look: { sex: 'm', race: 'minotaure', outfit: 'cuir' }
  },

  // ---------------------------------------------------------------- Forêt automnale
  rosalie: {
    name: 'Rosalie la meunière',
    site: 'h3',
    at: [-4, 2],
    look: { sex: 'f', race: 'humain', hair: '#c86a2a', outfit: 'rose' },
    tool: 'basket'
  },
  oswin: {
    name: 'Oswin le garde forestier',
    site: 's3c',
    at: [-5, 3],
    look: { sex: 'm', race: 'humain', hair: '#6a4a2a', outfit: 'foret' },
    tool: 'spear'
  },
  amarante: {
    name: 'Sœur Amarante',
    site: 'h3',
    at: [3, -2],
    look: { sex: 'f', race: 'humain', hair: '#e0d8e0', outfit: 'nuit' }
  },
  elric: {
    name: 'Elric le barde',
    site: 'h3',
    at: [-3, -2],
    look: { sex: 'm', race: 'elfe', hair: '#c8a040', outfit: 'or' }
  },
  margot: {
    name: 'Margot',
    site: 'h3',
    at: [0, 3],
    look: { sex: 'f', race: 'humain', hair: '#e88a3a', outfit: 'rose' },
    child: true
  },
  brisaille: {
    name: 'Capitaine Brisaille',
    site: 's3c',
    at: [5, 3],
    look: { sex: 'm', race: 'orc', hair: '#2a2018', outfit: 'cuir' },
    tool: 'spear'
  },
  talia: {
    name: 'Talia l’herboriste',
    site: 's3b',
    at: [-5, 3],
    look: { sex: 'f', race: 'elfe', hair: '#8ac04a', outfit: 'foret' },
    tool: 'basket'
  },
  arno: {
    name: 'Vieil Arno',
    site: 'h3',
    at: [1, -3],
    look: { sex: 'm', race: 'humain', hair: '#b8b0a8', outfit: 'cuir' }
  },
  aubin: {
    name: 'Aubin le peintre',
    site: 'h3',
    at: [-1, -3],
    look: { sex: 'm', race: 'humain', hair: '#3a2a4a', outfit: 'rose' }
  },

  // ---------------------------------------------------------------- Désert oublié
  kalim: {
    name: 'Kalim le marchand d’eau',
    site: 'h4',
    at: [-4, 2],
    look: { sex: 'm', race: 'humain', skin: '#a8724a', hair: '#1a1418', outfit: 'or' }
  },
  nadja: {
    name: 'Nadja l’archéologue',
    site: 's4a',
    at: [-5, 3],
    look: { sex: 'f', race: 'humain', skin: '#c08a5a', hair: '#3a2420', outfit: 'cuir' }
  },
  idris: {
    name: 'Idris le chamelier',
    site: 'h4',
    at: [4, 2],
    look: { sex: 'm', race: 'humain', skin: '#8a5a3a', hair: '#1a1418', outfit: 'rose' }
  },
  samira: {
    name: 'Samira, gardienne des routes',
    site: 's4c',
    at: [-5, 3],
    look: { sex: 'f', race: 'humain', skin: '#a8724a', hair: '#1a1418', outfit: 'cuir' },
    tool: 'spear'
  },
  hakim: {
    name: 'Hakim le prêtre',
    site: 'h4',
    at: [3, -2],
    look: { sex: 'm', race: 'humain', skin: '#c08a5a', hair: '#e0e0d8', outfit: 'or' },
    tool: 'staff'
  },
  leila: {
    name: 'Leïla, la fille du vent',
    site: 's4b',
    at: [-5, 3],
    look: { sex: 'f', race: 'humain', skin: '#c08a5a', hair: '#2a1a14', outfit: 'foret' }
  },
  tarek: {
    name: 'Tarek le forgeron',
    site: 'h4',
    at: [-3, -2],
    look: { sex: 'm', race: 'orc', hair: '#2a1a14', outfit: 'cuir' }
  },
  zahra: {
    name: 'Zahra la caravanière',
    site: 'h4',
    at: [1, -3],
    look: { sex: 'f', race: 'humain', skin: '#a8724a', hair: '#1a1418', outfit: 'or' }
  },
  bahir: {
    name: 'Bahir le conteur',
    site: 'h4',
    at: [-1, -3],
    look: { sex: 'm', race: 'humain', skin: '#8a5a3a', hair: '#d8d8d0', outfit: 'rose' },
    tool: 'staff'
  },

  // ---------------------------------------------------------------- Forêt enchantée
  lumen: {
    name: 'Lumen, gardienne des Cristaux',
    site: 'h5',
    at: [0, -2],
    look: { sex: 'f', race: 'elfe', hair: '#e8d8ff', outfit: 'glace' },
    tool: 'staff'
  },
  nimbe: {
    name: 'Nimbe la fée',
    site: 'h5',
    at: [-4, 2],
    look: { sex: 'f', race: 'elfe', hair: '#ff9ae8', outfit: 'rose' },
    child: true
  },
  olwen: {
    name: 'Olwen la druidesse',
    site: 's5b',
    at: [-5, 3],
    look: { sex: 'f', race: 'elfe', hair: '#6a8a3a', outfit: 'foret' },
    tool: 'staff'
  },
  celian: {
    name: 'Célian l’astronome',
    site: 'h5',
    at: [3, -2],
    look: { sex: 'm', race: 'elfe', hair: '#c8d8ff', outfit: 'nuit' }
  },
  gauvain: {
    name: 'Gauvain le chevalier',
    site: 's5a',
    at: [-5, 3],
    look: { sex: 'm', race: 'humain', hair: '#c8a040', outfit: 'or' },
    tool: 'spear'
  },
  melisse: {
    name: 'Mélisse l’apprentie',
    site: 'h5',
    at: [4, 2],
    look: { sex: 'f', race: 'elfe', hair: '#a8e0ff', outfit: 'glace' }
  },
  lou: {
    name: 'Lou',
    site: 'h5',
    at: [1, 4],
    look: { sex: 'm', race: 'elfe', hair: '#f0e0a0', outfit: 'foret' },
    child: true
  },
  elandra: {
    name: 'Elandra la garde',
    site: 's5b',
    at: [5, 3],
    look: { sex: 'f', race: 'elfe', hair: '#3a2a5a', outfit: 'cuir' },
    tool: 'spear'
  },
  ilona: {
    name: 'Ilona la poétesse',
    site: 'h5',
    at: [-2, -3],
    look: { sex: 'f', race: 'humain', hair: '#a84a6a', outfit: 'rose' }
  },
  yvaine: {
    name: 'Yvaine l’exploratrice',
    site: 'h5',
    at: [2, -3],
    look: { sex: 'f', race: 'humain', hair: '#c88a4a', outfit: 'cuir' },
    tool: 'staff'
  }
};

// Export par défaut, comme les fiches des chapitres : rien d'autre n'est exposé au jeu.
export default { sites: STORY_SITES, npcs: STORY_NPCS };
