// @ts-check
// Habitats des créatures (scripts/mob-lairs.js) : réglages des territoires et habillage du territoire de chaque
// espèce. Le placement, l'apparition et le retour au point sont dans scripts/mob-lairs.js, les décors dans
// scripts/lair-art.js.
// Module partagé pur (shared/data) : aucune dépendance au navigateur, au réseau ni aux autres couches.
import { deepFreeze } from '../freeze.js';

export const LAIR_RULES = deepFreeze({
  // Territoires par espèce ; bêtes (et points d'apparition) par territoire ; rayon moyen (cases) d'un territoire.
  PER_SPECIES: 3,
  POP: 6,
  RADIUS: 7.5,
  // Distance (cases) d'un héros qui réveille un territoire, et au-delà de laquelle il se rendort ; délai (images)
  // avant qu'une bête vaincue revienne à son point.
  WAKE: 30,
  SLEEP: 44,
  RESPAWN: 10 * 60,
  // Flânerie (cases) autour de son point ; laisse au-delà de laquelle une bête rentre.
  ROAM: 2.6,
  LEASH: 13,
  ELITE_CHANCE: 0.07
});

/**
 * @typedef {object} LairTheme
 * @property {string} name
 * @property {string} [center]
 * @property {string[]} [features]
 * @property {{ kind: string, n: number, r: number }} [ring]
 * @property {string} [trees]
 * @property {[string, number][]} scatter
 * @property {number} density
 */

// Habillage du territoire de chaque espèce (décors de lair-art.js et de l'île) :
// center : grande pièce au cœur ; features : pièces proches du cœur ; ring : { kind, n, r } en cercle autour du cœur ;
// trees : arbres du biome envahis ('web', 'venom', 'bats', 'crows') ou remplacés ('blight') ; scatter : [genre,
// poids] semés dans tout le territoire ; density : part des cases libres habillées au cœur.
// Les créatures d'une extension apportent les leurs (zone.lairs).
/** @type {Record<string, LairTheme>} */
const THEMES = {
  Slime: {
    name: 'Mare gluante',
    features: ['lair_slime', 'lair_slime', 'lair_slime'],
    scatter: [
      ['lair_slime', 3],
      ['mushroom', 2],
      ['rock', 1]
    ],
    density: 0.16
  },
  Loup: {
    name: 'Tanière des loups',
    center: 'lair_den_wolf',
    features: ['lair_ribcage', 'lair_bones'],
    scatter: [
      ['rock', 3],
      ['lair_bones', 3],
      ['lair_ribcage', 1],
      ['bush', 1]
    ],
    density: 0.14
  },
  Sanglier: {
    name: 'Bauge des sangliers',
    features: ['lair_mud', 'lair_mud', 'lair_rooted'],
    scatter: [
      ['lair_rooted', 3],
      ['lair_mud', 2],
      ['bush', 2]
    ],
    density: 0.2
  },
  Araignée: {
    name: 'Nid d’araignées',
    trees: 'web',
    features: ['lair_cocoon', 'lair_eggsac', 'lair_groundweb'],
    scatter: [
      ['lair_groundweb', 3],
      ['lair_cocoon', 2],
      ['lair_eggsac', 2],
      ['lair_bones', 1]
    ],
    density: 0.2
  },
  Ours: {
    name: 'Grotte de l’ours',
    center: 'lair_den_bear',
    features: ['lair_hive', 'lair_bones'],
    scatter: [
      ['lair_bones', 2],
      ['lair_rooted', 1],
      ['lair_hive', 1],
      ['rock', 1]
    ],
    density: 0.12
  },
  Gobelin: {
    name: 'Campement gobelin',
    center: 'lair_tent_goblin',
    features: ['lair_fire', 'lair_tent_goblin', 'lair_totem', 'lair_crates'],
    scatter: [
      ['lair_stakes', 2],
      ['lair_bones', 2],
      ['lair_crates', 1]
    ],
    density: 0.12
  },
  'Chauve-souris': {
    name: 'Perchoir des chauves-souris',
    center: 'lair_den_bat',
    trees: 'bats',
    scatter: [
      ['rock', 2],
      ['lair_bones', 1]
    ],
    density: 0.1
  },
  'Mante des roseaux': {
    name: 'Roselière des mantes',
    features: ['lair_ootheca', 'lair_ootheca'],
    scatter: [
      ['lair_ootheca', 3],
      ['reed', 3],
      ['lair_bones', 1]
    ],
    density: 0.22
  },
  Basilic: {
    name: 'Jardin pétrifié',
    features: ['lair_statue', 'lair_statue', 'lair_statue'],
    scatter: [
      ['lair_statue', 3],
      ['rock', 2],
      ['lair_bones', 1]
    ],
    density: 0.24
  },
  'Araignée venimeuse': {
    name: 'Nid venimeux',
    trees: 'venom',
    features: ['lair_cocoon', 'lair_eggsac'],
    scatter: [
      ['lair_groundweb', 2],
      ['lair_cocoon', 2],
      ['lair_slime', 1],
      ['lair_eggsac', 1]
    ],
    density: 0.2
  },
  Wisp: {
    name: 'Cercle des feux follets',
    ring: { kind: 'lair_runestone_wisp', n: 5, r: 3 },
    scatter: [
      ['lair_glowshroom_wisp', 3],
      ['mushroom', 1]
    ],
    density: 0.16
  },
  Bandit: {
    name: 'Repaire des bandits',
    center: 'lair_tent_bandit',
    features: ['lair_fire', 'lair_crates', 'lair_crates', 'lair_stakes'],
    scatter: [
      ['lair_crates', 1],
      ['lair_bones', 1]
    ],
    density: 0.08
  },
  'Corbeau spectral': {
    name: 'Gibet des corbeaux',
    center: 'lair_gallows',
    trees: 'crows',
    scatter: [
      ['lair_grave', 2],
      ['lair_bones', 2],
      ['leafpile', 1]
    ],
    density: 0.12
  },
  Troll: {
    name: 'Antre du troll',
    center: 'lair_den_troll',
    features: ['lair_cauldron', 'lair_ribcage'],
    scatter: [
      ['lair_bones', 3],
      ['lair_ribcage', 1],
      ['rock', 1]
    ],
    density: 0.12
  },
  Pilleur: {
    name: 'Camp des pilleurs',
    center: 'lair_wagon',
    features: ['lair_tent_raider', 'lair_fire', 'lair_banner', 'lair_crates'],
    scatter: [
      ['lair_crates', 2],
      ['lair_banner', 1]
    ],
    density: 0.08
  },
  Scorpion: {
    name: 'Terriers des scorpions',
    features: ['lair_burrow', 'lair_ribcage', 'lair_burrow'],
    scatter: [
      ['lair_burrow', 4],
      ['lair_ribcage', 1],
      ['lair_bones', 1],
      ['rock', 1]
    ],
    density: 0.16
  },
  'Drake des dunes': {
    name: 'Nid des drakes',
    center: 'lair_nest_drake',
    scatter: [
      ['rock', 2],
      ['lair_bones', 2],
      ['lair_ribcage', 1]
    ],
    density: 0.2
  },
  Squelette: {
    name: 'Cimetière des sables',
    features: ['lair_grave', 'lair_grave', 'ruin'],
    scatter: [
      ['lair_grave', 4],
      ['ruin', 1],
      ['lair_bones', 2]
    ],
    density: 0.18
  },
  Minotaure: {
    name: 'Arène du minotaure',
    features: ['lair_hornskull'],
    ring: { kind: 'ruin', n: 6, r: 3.5 },
    scatter: [
      ['lair_bones', 2],
      ['ruin', 1]
    ],
    density: 0.16
  },
  'Fée sauvage': {
    name: 'Cercle des fées',
    ring: { kind: 'lair_glowshroom_fairy', n: 8, r: 2.5 },
    scatter: [
      ['lair_glowshroom_fairy', 2],
      ['flower', 2],
      ['magicplant', 1]
    ],
    density: 0.16
  },
  'Gardien astral': {
    name: 'Sanctuaire astral',
    center: 'lair_monolith',
    ring: { kind: 'lair_runestone_astral', n: 4, r: 3 },
    scatter: [
      ['crystal', 2],
      ['lair_runestone_astral', 1]
    ],
    density: 0.1
  },
  'Drake astral': {
    name: 'Nid étoilé',
    center: 'lair_nest_astral',
    scatter: [
      ['crystal', 3],
      ['lair_bones', 1]
    ],
    density: 0.22
  },
  'Ent corrompu': {
    name: 'Bosquet corrompu',
    trees: 'blight',
    features: ['lair_blightpool', 'lair_blighttree'],
    scatter: [
      ['lair_thorns', 3],
      ['lair_blightpool', 1],
      ['lair_blighttree', 1]
    ],
    density: 0.2
  }
};
/** @type {LairTheme} */
const DEFAULT_THEME = {
  name: 'Repaire',
  scatter: [
    ['rock', 2],
    ['lair_bones', 2]
  ],
  density: 0.12
};

export const LAIR_THEMES = deepFreeze(THEMES);
export const LAIR_DEFAULT_THEME = deepFreeze(DEFAULT_THEME);
