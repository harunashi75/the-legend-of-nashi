// @ts-check
// Vie du monde (scripts/life.js) : espèces des animaux et peuplement de chaque biome, rôles, répliques, prénoms et
// titres des habitants. Les sprites, les déplacements et les bulles restent dans scripts/life.js.
// Module partagé pur (shared/data) : aucune dépendance au navigateur, au réseau ni aux autres couches.
import { deepFreeze } from '../freeze.js';

// ---------------------------------------------------------------- Animaux
// Espèces : vitesse (pixels par pas), rayon de promenade (cases), distance de fuite, déplacement par bonds.
const SPECIES = {
  lapin: { speed: 1.1, roam: 4, shy: 150, hop: true },
  mouton: { speed: 0.35, roam: 3, shy: 0, herd: 3 },
  poule: { speed: 0.5, roam: 3, shy: 60 },
  cerf: { speed: 0.6, roam: 6, shy: 210 },
  renard: { speed: 0.9, roam: 6, shy: 170 },
  ecureuil: { speed: 1.2, roam: 3, shy: 120, hop: true },
  grenouille: { speed: 0.9, roam: 2, shy: 90, hop: true, water: true },
  heron: { speed: 0.3, roam: 3, shy: 200, water: true, still: 0.7 },
  tortue: { speed: 0.15, roam: 2, shy: 0, water: true },
  herisson: { speed: 0.3, roam: 3, shy: 0 },
  lezard: { speed: 1.4, roam: 3, shy: 120, dart: true },
  taupe: { speed: 0.5, roam: 3, shy: 110 },
  salamandre: { speed: 1.2, roam: 3, shy: 120, dart: true },
  crapaud: { speed: 0.8, roam: 2, shy: 90, hop: true },
  faisan: { speed: 0.7, roam: 5, shy: 160 },
  canard: { speed: 0.5, roam: 3, shy: 130, water: true },
  chevre: { speed: 0.45, roam: 5, shy: 110, herd: 2 },
  fennec: { speed: 0.9, roam: 5, shy: 160 },
  chameau: { speed: 0.3, roam: 5, shy: 0, herd: 3 },
  vache: { speed: 0.25, roam: 2, shy: 0 },
  cochon: { speed: 0.4, roam: 2, shy: 0 },
  chat: { speed: 0.5, roam: 3, shy: 0, still: 0.5 },
  chien: { speed: 0.7, roam: 4, shy: 0 },
  crabe: { speed: 0.45, roam: 0, shy: 120, coast: true },
  tortue_mer: { speed: 0.3, roam: 0, shy: 0, coast: true, rest: true }
};

// Biomes (ordre des ZONES) : [espèce, nombre, variante, options] ; puis insectes volants.
/** @type {{ ground: any[][], fliers: any[][] }[]} */
const FAUNA = [
  {
    ground: [
      ['lapin', 32, 0],
      ['mouton', 10, 0],
      ['cerf', 12, 0],
      ['renard', 6, 0]
    ],
    fliers: [['papillon', 36]]
  },
  {
    ground: [
      ['cerf', 24, 0],
      ['renard', 16, 0],
      ['ecureuil', 28, 0],
      ['lapin', 12, 0],
      ['faisan', 14, 0]
    ],
    fliers: [
      ['papillon', 12],
      ['luciole', 28]
    ]
  },
  {
    ground: [
      ['grenouille', 44, 0],
      ['heron', 18, 0],
      ['tortue', 18, 0],
      ['canard', 22, 0]
    ],
    fliers: [['libellule', 40]]
  },
  {
    ground: [
      ['renard', 18, 0],
      ['herisson', 20, 0],
      ['cerf', 16, 0],
      ['ecureuil', 20, 0],
      ['faisan', 14, 0]
    ],
    fliers: [['papillon', 16]]
  },
  {
    ground: [
      ['lezard', 36, 0],
      ['fennec', 18, 0],
      ['chameau', 6, 0],
      ['chevre', 10, 0]
    ],
    fliers: []
  },
  {
    ground: [
      ['cerf', 18, 1, { glow: true }],
      ['lapin', 20, 1, { glow: true }],
      ['ecureuil', 8, 0]
    ],
    fliers: [
      ['luciole', 52],
      ['papillon', 24, true]
    ]
  },
  // Terre du sud-ouest (Extension 1) : lapins et faisans dans les blés, cerfs et moutons dans l'herbe dorée.
  {
    ground: [
      ['lapin', 18, 0],
      ['faisan', 12, 0],
      ['cerf', 10, 0],
      ['mouton', 8, 0]
    ],
    fliers: [['papillon', 30]]
  }
];

// ---------------------------------------------------------------- Habitants
// Rôles : outil tenu, tenues possibles, vitesse et répliques.
const ROLES = {
  garde: {
    tool: 'spear',
    outfits: ['acier', 'cramoisi'],
    speed: 0.35,
    roam: 1.5,
    lines: [
      'Halte ! Ah, c’est toi. Rien à signaler.',
      'Les loups rôdent à la lisière des plaines. Garde ton arme prête.',
      'On raconte qu’un boss mondial erre dans le désert…',
      'Je monte la garde depuis l’aube. Encore trois heures…',
      'Si tu croises des squelettes, vise la tête.'
    ]
  },
  villageois: {
    tool: 'basket',
    outfits: ['cuir', 'foret', 'rose'],
    speed: 0.45,
    roam: 4,
    lines: [
      'Le marchand a reçu de nouvelles marchandises, va voir son échoppe !',
      'Le feu de camp, ça réchauffe le cœur après une longue route.',
      'La Marmite dorée sent bon toute la journée. On y cuisine ses prises.',
      'Tu reviens des ruines ? Raconte-moi tout !',
      'Ma grand-mère disait que l’Aube s’est brisée en mille éclats.',
      'Le meilleur équipement, c’est celui qu’on arrache aux boss des donjons !',
      'J’ai cueilli des baies ce matin. Elles sont délicieuses !'
    ]
  },
  enfant: {
    tool: 'none',
    outfits: ['rose', 'foret', 'glace'],
    speed: 0.9,
    roam: 4,
    scale: 0.72,
    lines: [
      'Tu as vu ? J’ai attrapé un papillon !',
      'Quand je serai grand, je serai un héros comme toi !',
      'Chut… je joue à cache-cache avec les lapins.',
      'Est-ce que les dragons existent vraiment ?',
      'Tu me montres ton épée ? S’il te plaît !'
    ]
  },
  ancien: {
    tool: 'staff',
    outfits: ['nuit', 'cuir'],
    speed: 0.2,
    roam: 2,
    lines: [
      'De mon temps, les donjons étaient bien plus sombres…',
      'Ne va pas au Bastion du Roi Sanglant sans tes amis.',
      'Le vent tourne… il va se passer quelque chose.',
      'Repose-toi près du feu, tes jambes te remercieront.',
      'Chaque héros commence par une épée émoussée, tu sais.'
    ]
  },
  voyageur: {
    tool: 'staff',
    outfits: ['cuir', 'foret', 'or'],
    speed: 0.4,
    roam: 5,
    lines: [
      'J’arrive de la Forêt enchantée : les arbres y brillent la nuit !',
      'Le désert est traître, emporte de l’eau.',
      'Avec des amis, les raids paraissent moins longs (touche G).',
      'Les aventuriers s’échangent leur butin, tu savais ? (touche J)',
      'Je cherche une carte des oasis. Tu en aurais une ?'
    ]
  },
  pecheur: {
    tool: 'rod',
    outfits: ['cuir', 'glace'],
    speed: 0.25,
    roam: 2,
    lines: [
      'Ça ne mord pas beaucoup aujourd’hui…',
      'Le plus gros poisson que j’ai vu ? Grand comme ton épée !',
      'Les grenouilles chantent, la pluie n’est pas loin.',
      'Chut, tu vas faire fuir les poissons.'
    ]
  },
  cuisinier: {
    tool: 'none',
    outfits: ['cuir', 'rose', 'or'],
    speed: 0.3,
    roam: 1.2,
    lines: [
      'Approche-toi d’une cuisinière avec tes prises : je te prête mes fourneaux !',
      'Une soupe de gardons, et la journée commence bien.',
      'Le secret d’un bon ragoût ? Du gibier frais et de la patience.',
      'Plus tu cuisines, mieux tu cuisines. Ouvre ton carnet (touche P) !',
      'Un repas de qualité légendaire… je n’en ai vu qu’un dans ma vie.'
    ]
  },
  ermite: {
    tool: 'staff',
    outfits: ['nuit', 'rose'],
    speed: 0.2,
    roam: 2.5,
    lines: [
      'Ces pierres se souviennent de l’Aube d’avant…',
      'Les squelettes ne dorment jamais vraiment.',
      'Écoute… on entend encore les anciens murmurer.',
      'Les artéfacts de l’Arène renferment une vieille magie.'
    ]
  },
  // Kaelor, capitaine du Souffle du Dragon, sur le quai de l'Aurore (un seul, posé à part dans settle).
  capitaine: {
    tool: 'none',
    outfits: ['cramoisi'],
    speed: 0.25,
    roam: 1.2,
    lines: [
      'Je suis Kaelor, capitaine du Souffle du Dragon.',
      'Le Souffle du Dragon n’attend que le bon vent pour lever l’ancre.',
      'Cette figure de proue n’est pas qu’une sculpture. Certains soirs, ses yeux brûlent pour de vrai.',
      'Au-delà des brumes de l’ouest, le ciel s’assombrit. Les anciens parlent d’une éclipse…',
      'Quand le moment viendra, j’aurai besoin d’un équipage courageux. Tiens-toi prêt.'
    ]
  },
  eclaireuse: {
    tool: 'spear',
    outfits: ['foret', 'glace', 'nuit'],
    speed: 0.35,
    roam: 2,
    lines: [
      'D’ici, on voit loin. Les brumes cachent bien des choses.',
      'J’ai repéré des coffres cachés… mais c’est un secret.',
      'Un portail s’est ouvert au loin, je l’ai vu briller.',
      'Les monstres sont plus forts à mesure qu’on s’éloigne du camp.'
    ]
  }
};

// Une réplique propre au biome, ajoutée à celles des habitants des refuges et des tours.
const BIOME_LINES = [
  'Les plaines sont douces, mais les sangliers ont mauvais caractère.',
  'Dans la Forêt ancienne, les araignées tissent des toiles géantes.',
  'Le marais avale les imprudents. Reste sur les pontons.',
  'Les feuilles d’automne cachent parfois des pièces d’or…',
  'La nuit, le sable chante sous le vent.',
  'Les fées sauvages ne sont pas aussi gentilles qu’elles en ont l’air.'
];

// Prénoms des habitants : chacun tiré une seule fois (aucun doublon), et aucun n'est déjà porté par un PNJ nommé
// (quêtes, guilde, Durgrim, Sylvaëlle, statues des légendes).
const NAMES = {
  f: [
    'Mira',
    'Sacha',
    'Lorna',
    'Isaure',
    'Yuna',
    'Brune',
    'Talia',
    'Nora',
    'Zélie',
    'Anouk',
    'Ondine',
    'Capucine',
    'Margaux',
    'Léonie',
    'Rosalie',
    'Agathe',
    'Clémence',
    'Ninon',
    'Apolline',
    'Héloïse',
    'Romane',
    'Suzon',
    'Violette',
    'Albane',
    'Bérénice',
    'Coline',
    'Faustine',
    'Gisèle',
    'Eugénie',
    'Philippine',
    'Clotilde',
    'Mahaut'
  ],
  m: [
    'Tobin',
    'Rurik',
    'Corentin',
    'Hugo',
    'Basile',
    'Fenwick',
    'Anselme',
    'Clovis',
    'Désiré',
    'Edmond',
    'Gauvain',
    'Lazare',
    'Octave',
    'Paulin',
    'Quentin',
    'Valentin',
    'Tancrède',
    'Ulysse',
    'Cyprien',
    'Firmin',
    'Léandre',
    'Joachim',
    'Aubin',
    'Bertrand',
    'Colin',
    'Damien',
    'Évrard',
    'Fulbert',
    'Gérald',
    'Hippolyte',
    'Jasper',
    'Lucien'
  ]
};

const TITLES = {
  cuisinier: 'Cuisinier',
  garde: 'Garde',
  ancien: 'Vieux',
  enfant: 'Petit',
  pecheur: 'Pêcheur',
  ermite: 'Ermite',
  eclaireuse: 'Éclaireuse'
};

export const LIFE_SPECIES = deepFreeze(SPECIES);
export const LIFE_FAUNA = deepFreeze(FAUNA);
export const LIFE_ROLES = deepFreeze(ROLES);
export const LIFE_BIOME_LINES = deepFreeze(BIOME_LINES);
export const LIFE_NAMES = deepFreeze(NAMES);
export const LIFE_TITLES = deepFreeze(TITLES);
