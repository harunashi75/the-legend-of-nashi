// @ts-check
// Économie : monnaie (or, argent, cuivre), récompenses par source, butin des monstres (trésors à vendre, gemmes de
// raffinement, pièces), sacs, potions et marchandise du marchand. L'équipement ne tombe plus des monstres : il vient
// des coffres de fin de donjon et de raid, des quêtes, des succès et des marchands spécialisés.
// Module partagé pur (shared/data) : aucune dépendance au navigateur, au réseau ni aux autres couches.
import { deepFreeze } from '../freeze.js';

// Équipement garanti hors instance, au niveau de la zone : seuls les coffres secrets (ouverts avec une clé des
// secrets) en donnent encore, une pièce Épique. rarity : qualité garantie ; chance et rarities : butin tiré (chance
// d'un objet, puis qualité selon les poids), pour une source qui en aurait besoin.
export const SOURCE_REWARDS = deepFreeze({
  secretChest: {
    source: 'hidden',
    rarity: 'Épique'
  }
});
// Anciens matériaux de forge (minerai, bois, essence, noyau) : supprimés. Les stocks des anciennes sauvegardes sont
// convertis en or au chargement, à ce prix par unité.
export const LEGACY_MATERIAL_GOLD = Object.freeze({ ore: 10, wood: 10, essence: 50, core: 200 });

// ---------------------------------------------------------------- Monnaie
// 100 cuivre font 1 argent, 100 argent font 1 or. Les prix restent en or ; le cuivre et l'argent (player.copper, de 0
// à 9 999) sont la petite monnaie : pièces des monstres, potions et repas du marchand.
export const COPPER_PER_SILVER = 100;
export const SILVER_PER_GOLD = 100;
export const COPPER_PER_GOLD = COPPER_PER_SILVER * SILVER_PER_GOLD;

// ---------------------------------------------------------------- Inventaire et sacs
// Inventaire : BAG_BASE places au départ ; chaque sac acheté au marchand en ajoute (BAGS), dans BAG_SLOTS emplacements
// de sac au plus.
export const BAG_BASE = 20;
export const BAG_SLOTS = 6;
/** @type {Readonly<Record<string, Readonly<{ name: string, slots: number, price: number }>>>} */
export const BAGS = deepFreeze({
  voyageur: { name: 'Sac de voyageur', slots: 30, price: 800 }
});
// Anciens agrandissements du sac (avant les sacs) : chacun valait BAG_LEGACY_STEP places ; une ancienne sauvegarde
// reçoit assez de Sacs de voyageur pour garder au moins sa place.
export const BAG_LEGACY_STEP = 10;
export const BAG_LEGACY_MAX = 9;

// ---------------------------------------------------------------- Butin des monstres
// Pièces lâchées au sol par un monstre (en cuivre) : base + parNiveau × niveau + parNiveau2 × niveau², multipliées
// pour une élite ou un boss (boss mondial, et boss de donjon ou de raid : le même butin).
export const MOB_COINS = Object.freeze({
  base: 20,
  perLevel: 12,
  perLevel2: 2.5,
  elite: 3.5,
  worldBoss: 40
});
// Ce que lâche chaque sorte d'ennemi, en plus de ses pièces : chance d'un trésor à vendre (treasure, puis trésors en
// plus : treasures), chance d'une gemme de raffinement (gem, puis gems en plus). Ennemis des donjons et des raids :
// comme ceux du monde (monstre, élite ; un boss de donjon ou de raid lâche comme un boss mondial : plusieurs à coup
// sûr). L'équipement d'une instance ne vient que de son coffre de fin.
export const MOB_LOOT = deepFreeze({
  normal: { treasure: 0.35, treasures: 1, gem: 0.25, gems: 1 },
  elite: { treasure: 1, treasures: 2, gem: 1, gems: 2 },
  worldBoss: { treasure: 1, treasures: 5, gem: 1, gems: 6 }
});
// Tranches de niveau du butin (1–10, 11–20 … 51–60) : la tranche d'un monstre choisit ses trésors et ses gemmes.
export const LOOT_BAND_SIZE = 10;
export const LOOT_BANDS = 6;
// Gemmes de raffinement : matériaux (piles de 100) qui se convertissent en points de raffinement (clic droit dans
// l'inventaire). points : points d'une gemme ; weights : chance relative par tranche de niveau.
export const REFINE_GEMS = deepFreeze({
  rubis: {
    name: 'Rubis',
    icon: '⟦gem_rubis⟧',
    color: '#ff5a6a',
    points: 8,
    weights: [80, 60, 45, 35, 28, 22]
  },
  perle: {
    name: 'Perle',
    icon: '⟦gem_perle⟧',
    color: '#f2ece0',
    points: 20,
    weights: [18, 30, 35, 33, 30, 28]
  },
  adamante: {
    name: 'Adamante',
    icon: '⟦gem_adamante⟧',
    color: '#9ad0ff',
    points: 50,
    weights: [2, 9, 16, 22, 24, 25]
  },
  opale: {
    name: 'Opale',
    icon: '⟦gem_opale⟧',
    color: '#c6a4ff',
    points: 120,
    weights: [0, 1, 4, 8, 13, 17]
  },
  jadeite: {
    name: 'Jadéite',
    icon: '⟦gem_jadeite⟧',
    color: '#4fd89a',
    points: 300,
    weights: [0, 0, 0, 2, 5, 8]
  }
});

// ---------------------------------------------------------------- Potions et marchandise
// Potions du marchand (piles de l'inventaire) : rendent tout de suite une part des PV (hp) ou du mana (mp) maximum.
// level : niveau requis ; price : prix en cuivre. Toutes les potions partagent un délai (POTION_COOLDOWN, secondes).
export const POTION_COOLDOWN = 15;
/** @type {Readonly<Record<string, Readonly<{ name: string, icon: string, stat: 'hp' | 'mp', pct: number, level: number, price: number }>>>} */
export const POTIONS = deepFreeze({
  vie_mineure: {
    name: 'Potion de vie mineure',
    icon: '⟦potion_vie_mineure⟧',
    stat: 'hp',
    pct: 0.25,
    level: 1,
    price: 2500
  },
  vie: { name: 'Potion de vie', icon: '⟦potion_vie⟧', stat: 'hp', pct: 0.4, level: 20, price: 15000 },
  vie_majeure: {
    name: 'Potion de vie majeure',
    icon: '⟦potion_vie_majeure⟧',
    stat: 'hp',
    pct: 0.6,
    level: 40,
    price: 60000
  },
  mana_mineure: {
    name: 'Potion de mana mineure',
    icon: '⟦potion_mana_mineure⟧',
    stat: 'mp',
    pct: 0.25,
    level: 1,
    price: 2500
  },
  mana: { name: 'Potion de mana', icon: '⟦potion_mana⟧', stat: 'mp', pct: 0.4, level: 20, price: 15000 },
  mana_majeure: {
    name: 'Potion de mana majeure',
    icon: '⟦potion_mana_majeure⟧',
    stat: 'mp',
    pct: 0.6,
    level: 40,
    price: 60000
  }
});
// Repas de départ vendus par le marchand (recette de PROF_RECIPES, qualité Commune) : prix en cuivre.
export const VENDOR_MEALS = deepFreeze([
  { recipe: 'soupe', price: 4000 },
  { recipe: 'grillade', price: 4000 },
  { recipe: 'mijote', price: 6000 }
]);

// ---------------------------------------------------------------- Boss et coffres
// Bourse d'or d'un boss mondial, selon son niveau : de base + parNiveau × niveau à 1,5 fois plus (bornes comprises).
export const WORLD_BOSS_GOLD = Object.freeze({ base: 150, perLevel: 20, spread: 1.5 });
// Bourse d'or du coffre de fin d'instance, pour chaque héros (bornes comprises). Difficulté héroïque : ×heroic.
export const INSTANCE_CHEST_GOLD = deepFreeze({ dungeon: [400, 600], raid: [1000, 1500], heroic: 1.5 });
