// @ts-check
// Personnages et lieux de la refonte de l'histoire : haltes des refuges (hubs, où se tiennent les personnages
// récurrents de chaque chapitre), lieux d'objectifs ajoutés à chaque région, et les personnages des quêtes
// principales et d'exploration (les demandes des anciennes quêtes secondaires passent par la guilde). Rassemblés dans shared/data/quests.js (QUEST_SITES, QUEST_NPCS).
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
  eira: {
    name: 'Eira la chasseresse',
    site: 's1a',
    at: [-5, 3],
    look: { sex: 'f', race: 'elfe', hair: '#c86a3a', outfit: 'foret' },
    tool: 'spear'
  },
  sylvain: {
    name: 'Sylvain le conteur',
    site: 'h1',
    at: [-3, -2],
    look: { sex: 'm', race: 'elfe', hair: '#e8e0c0', outfit: 'or' },
    tool: 'staff'
  },

  // ---------------------------------------------------------------- Marais brumeux
  lissandre: {
    name: 'Lissandre la naturaliste',
    site: 's2a',
    at: [-5, 3],
    look: { sex: 'f', race: 'elfe', hair: '#6ac0a0', outfit: 'glace' }
  },
  barnabe: {
    name: 'Barnabé le batelier',
    site: 'h2',
    at: [1, -3],
    look: { sex: 'm', race: 'minotaure', outfit: 'cuir' }
  },

  // ---------------------------------------------------------------- Forêt automnale
  oswin: {
    name: 'Oswin le garde forestier',
    site: 's3c',
    at: [-5, 3],
    look: { sex: 'm', race: 'humain', hair: '#6a4a2a', outfit: 'foret' },
    tool: 'spear'
  },
  aubin: {
    name: 'Aubin le peintre',
    site: 'h3',
    at: [-1, -3],
    look: { sex: 'm', race: 'humain', hair: '#3a2a4a', outfit: 'rose' }
  },

  // ---------------------------------------------------------------- Désert oublié
  samira: {
    name: 'Samira, gardienne des routes',
    site: 's4c',
    at: [-5, 3],
    look: { sex: 'f', race: 'humain', skin: '#a8724a', hair: '#1a1418', outfit: 'cuir' },
    tool: 'spear'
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
  gauvain: {
    name: 'Gauvain le chevalier',
    site: 's5a',
    at: [-5, 3],
    look: { sex: 'm', race: 'humain', hair: '#c8a040', outfit: 'or' },
    tool: 'spear'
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
