// @ts-check
// Statistiques et progression : niveaux du personnage (1 à 60), statistiques des équipements et zones de niveau.
// Module partagé pur (shared/data) : aucune dépendance au navigateur, au réseau ni aux autres couches.
import { deepFreeze } from '../freeze.js';

export const MAX_LEVEL = 60;
// Niveau d'objet le plus haut : les pièces Mythiques de Valérion (extension 1) sont de niveau 63. Un objet au-delà du
// niveau maximal du personnage ne demande que le niveau 60 (requiredLevel).
export const MAX_ITEM_LEVEL = 63;
// Trois statistiques principales, données par chaque équipement.
export const PRIMARY_STATS = deepFreeze({
  attack: {
    icon: '⟦st_attack⟧',
    name: 'Attaque',
    desc: 'Augmente les dégâts des attaques et compétences offensives.'
  },
  defense: { icon: '⟦st_defense⟧', name: 'Défense', desc: 'Réduit les dégâts reçus.' },
  vitality: { icon: '⟦st_vitality⟧', name: 'Vitalité', desc: 'Augmente les PV maximum.' }
});
/** @type {readonly string[]} */
export const PRIMARY_KEYS = Object.freeze(Object.keys(PRIMARY_STATS));
// Six statistiques secondaires : deux différentes par équipement, tirées au hasard.
export const SECONDARY_STATS = deepFreeze({
  power: {
    icon: '⟦st_power⟧',
    name: 'Puissance',
    desc: 'Augmente tous les dégâts infligés, jusqu’à un plafond.'
  },
  crit: {
    icon: '⟦st_crit⟧',
    name: 'Critique',
    desc: 'Augmente les chances de coup critique, jusqu’à un plafond.'
  },
  haste: {
    icon: '⟦st_haste⟧',
    name: 'Célérité',
    desc: 'Augmente la vitesse d’attaque et réduit les temps de recharge.'
  },
  mastery: {
    icon: '⟦st_mastery⟧',
    name: 'Maîtrise',
    desc: 'Augmente les dégâts des compétences offensives, jusqu’à un plafond.'
  },
  healing: { icon: '⟦st_healing⟧', name: 'Soin', desc: 'Augmente les soins effectués, jusqu’à un plafond.' },
  resist: {
    icon: '⟦st_resist⟧',
    name: 'Résistance',
    desc: 'Réduit les dégâts reçus ; avec la Défense, jusqu’à un plafond.'
  }
});
/** @type {readonly string[]} */
export const SECONDARY_KEYS = Object.freeze(Object.keys(SECONDARY_STATS));
// Force d'une qualité à niveau égal : une meilleure qualité donne plus de points principaux et secondaires.
// Chaque marche vaut ≈ +10 % (+12 % pour les qualités de prestige), soit l'équivalent de 5 à 8 niveaux d'objet :
// le niveau d'un objet compte davantage que sa qualité, et un Mythique ne vaut pas deux Communs.
/** @type {Readonly<Record<string, number>>} */
export const QUALITY_FACTOR = Object.freeze({
  Commun: 1,
  'Peu commun': 1.1,
  Rare: 1.2,
  Épique: 1.32,
  Légendaire: 1.48,
  Mythique: 1.64
});
// Relique (arme liée à une classe) : sa force grandit avec son niveau, de Rare au niveau 1 à Légendaire au niveau 60.
export const RELIC_QUALITY = Object.freeze({ name: 'Relique', from: 1.2, to: 1.48 });
// Part de chaque statistique principale selon l'emplacement [Attaque, Défense, Vitalité]. L'arme porte l'Attaque,
// l'armure, le casque, les épaulières et les bottes la Défense et la Vitalité, les gants un peu d'Attaque ; les bijoux
// (collier, bagues) ont moins de principales mais des secondaires plus fortes (SECONDARY_SLOT). Chaque statistique
// totalise ≈ 6,5 sur une panoplie complète (deux bagues).
/** @type {Readonly<Record<string, readonly number[]>>} */
export const SLOT_PROFILE = deepFreeze({
  weapon: [1.6, 0.4, 0.6],
  armor: [0.45, 1.25, 1.1],
  helm: [0.45, 0.95, 0.95],
  shoulders: [0.55, 0.95, 0.8],
  gloves: [0.95, 0.6, 0.6],
  boots: [0.5, 0.8, 0.95],
  neck: [0.7, 0.4, 0.6],
  ring: [0.75, 0.4, 0.55]
});
// Statistiques secondaires d'un objet : de min à max de sa base (niveau × qualité), multipliées pour les bijoux.
export const SECONDARY_ROLL = Object.freeze({ min: 0.2, max: 0.35 });
/** @type {Readonly<Record<string, number>>} */
export const SECONDARY_SLOT = Object.freeze({ neck: 1.4, ring: 1.4 });
// Plafonds des cumuls, après équipement, talents et artéfacts (en %) : critique, Puissance (damageBonus), Maîtrise,
// Soin, et réduction totale des dégâts reçus (Défense, Résistance et talents de garde réunis). Un critique garanti
// passe outre le plafond du critique.
export const STAT_CAPS = Object.freeze({
  crit: 60,
  damageBonus: 40,
  mastery: 40,
  healingBonus: 60,
  reduction: 75
});
// Niveaux des monstres de chaque zone, dans l'ordre des biomes (Plaines verdoyantes → Forêt enchantée), puis la
// terre de l'Extension 1 au sud-ouest (zone de niveau 60).
/** @type {ReadonlyArray<readonly [number, number]>} */
export const ZONE_LEVELS = deepFreeze([
  [1, 10],
  [10, 20],
  [20, 30],
  [30, 40],
  [40, 50],
  [50, 60],
  [60, 60]
]);
// ---------------------------------------------------------------- Équilibrage des combats
// Statistiques de base du héros et leur progression par niveau (shared/rules/stats.js, heroStats).
// PV max = hp + hpPerLevel × niveau + vitality × points de Vitalité ; Attaque = attack + attackPerLevel × niveau +
// gearAttack × points d'Attaque. Le niveau compte davantage que l'équipement : un héros nu niveau 60 garde ≈ 40 %
// des PV d'un héros équipé. Critique : chance et bonus de base (plafond : STAT_CAPS). dodge : chance d'esquive
// totale, puis de déviation (dégâts ÷ 2).
export const HERO_BASE = deepFreeze({
  hp: 120,
  hpPerLevel: 18,
  vitality: 1.4,
  attack: 14,
  attackPerLevel: 2.5,
  gearAttack: 0.14,
  crit: 5,
  critPower: 50,
  dodge: 4
});
// Puissance de classe : multiplie la Puissance (et la Puissance magique) de chaque classe, pour que leurs dégâts
// soutenus restent dans une même fourchette (banc des classes : tests/balance.test.cjs). Les hybrides qui soignent ou
// protègent (Paladin, Barde, Druide) restent ≈ 30 % sous les classes de dégâts. Classe absente : ×1.
/** @type {Readonly<Record<string, number>>} */
export const CLASS_POWER = Object.freeze({
  paladin: 1.2,
  barde: 1.2,
  druide: 1.15,
  elementaliste: 1.15,
  berserker: 1.08,
  assassin: 1.05,
  chasseur: 0.9,
  invocateur: 0.92
});
// Monstre ordinaire de niveau L : PV = hp + hpPerLevel × L (≈ 11 coups d'un héros équipé de son niveau, ≈ 2 s au
// rythme du bot du banc, 4 à 6 s pour un joueur) ; dégâts bruts d'un coup = damage + damagePerLevel × L +
// damageCurve × L² (≈ 16 coups pour abattre un héros équipé de son niveau, à tous les niveaux : la courbe suit les meilleures qualités d'équipement en fin de
// parcours). Un monstre de niveau 60 tue un héros de niveau 1 en un coup.
export const MOB_BASE = deepFreeze({
  hp: 230,
  hpPerLevel: 64,
  damage: 19,
  damagePerLevel: 4.5,
  damageCurve: 0.0204
});
// Rangs des ennemis, par rapport à un monstre ordinaire du même niveau : PV, dégâts, armure (part des dégâts du
// héros retirée) et XP (reward, en monstres ordinaires ; 0 pour les boss, payés à part : bossXp).
// Gardiens de sceau des donjons (élites liées, deux ou trois à abattre ensemble) : PV d'élite un peu réduits et
// dégâts d'un monstre, le défi est de les abattre à la suite. Boss : donjon, raid, boss de monde (soloable). En
// instance, PV et dégâts sont encore multipliés (INSTANCE).
/** @typedef {{ hp: number, damage: number, armor: number, reward: number }} MobRank */
/** @type {Readonly<Record<string, Readonly<MobRank>>>} */
export const MOB_RANKS = deepFreeze({
  normal: { hp: 1, damage: 1, armor: 0.05, reward: 1 },
  elite: { hp: 3, damage: 1.5, armor: 0.07, reward: 3.5 },
  guardian: { hp: 2.5, damage: 1, armor: 0.07, reward: 3.5 },
  dungeon: { hp: 10, damage: 1.15, armor: 0.1, reward: 0 },
  raid: { hp: 14, damage: 1.35, armor: 0.1, reward: 0 },
  world: { hp: 9, damage: 1.25, armor: 0.15, reward: 0 }
});
// Donjons et raids : monstres ordinaires plus robustes et tous les ennemis plus forts que dehors (avant la
// difficulté choisie et la taille du groupe).
export const INSTANCE = deepFreeze({ hp: 1.1, damage: 1.1 });
// Écart de niveau entre le héros et l'ennemi (gap = niveau de l'ennemi − niveau du héros) : multiplicateurs des coups
// du héros (out) et des coups reçus (in), par paliers [écart, facteur] ; entre deux paliers, interpolation linéaire ;
// au-delà des extrêmes, le facteur du dernier palier. À partir de `immune` niveaux d'écart, l'ennemi est immunisé.
// Un héros de niveau 60 écrase la première zone (×3 infligés, ×0,05 reçus) ; l'inverse est impossible.
export const LEVEL_GAP = deepFreeze({
  immune: 10,
  out: [
    [-10, 3],
    [-5, 1.75],
    [-3, 1.3],
    [0, 1],
    [2, 0.8],
    [3, 0.6],
    [5, 0.25],
    [7, 0.05],
    [10, 0]
  ],
  in: [
    [-10, 0.05],
    [-5, 0.4],
    [-3, 0.7],
    [0, 1],
    [2, 1.25],
    [3, 1.5],
    [5, 2.5],
    [7, 4],
    [10, 6]
  ]
});
// ---------------------------------------------------------------- Expérience
// Unité d'XP : ce que rapporte un monstre ordinaire de son niveau L = base + perLevel × L. Toutes les récompenses
// (monstres, boss, instances, quêtes) s'expriment en unités, la courbe aussi : un niveau L demande
// LEVEL_UNITS.base + LEVEL_UNITS.perLevel × L unités. Le temps de jeu par niveau grandit donc avec le niveau,
// quelle que soit la source.
export const XP_UNIT = Object.freeze({ base: 15, perLevel: 7.5 });
// Courbe réglée sur un temps de jeu (tests/balance.test.cjs, banc de progression) : en jouant normalement (contrats,
// histoire, monstres croisés en chemin ≈ 520 unités par heure), ≈ 3 + 1,2 × L minutes par niveau, ≈ 38 h jusqu'au
// niveau 60 ; en ne faisant que farmer (≈ 4 monstres par minute), au moins deux fois plus long.
export const LEVEL_UNITS = Object.freeze({ base: 26, perLevel: 10.4 });
// Écart de niveau sur l'XP (gap = niveau de l'ennemi, de l'instance ou de la quête − niveau du héros) : +bonus par
// niveau au-dessus, jusqu'à bonusMax (monstres seulement) ; −step par niveau en dessous ; plus rien à partir de
// `none` niveaux de moins.
export const XP_GAP = Object.freeze({ bonus: 0.05, bonusMax: 1.2, step: 0.1, none: 10 });
// Récompenses, en unités. Quêtes : la source principale (≈ 85 % de l'XP en jouant normalement).
//  - contract : un contrat de guilde, à la mesure du héros (× le multiplicateur xp de son rang, GUILD_RANKS) ;
//  - zone : une quête de région à niveau fixe, en unités de son niveau : principale (main), secondaire (side) ou
//    d'exploration (explore). Une quête prend à peu près le même temps à tout niveau (≈ 6 à 7 minutes) : elle rapporte
//    ≈ 1,5 fois ce que rapporte le même temps de contrats ; interlude : une quête de l'Interlude (au niveau du héros) ;
//  - questCap : une quête rapporte au plus cette part du niveau en cours (pas de bond de plusieurs niveaux) ;
//  - boss : boss de donjon, de raid et boss mondial (soloable, de retour toutes les 12 minutes) ; clear : coffre de
//    fin d'instance ; trash : part de l'XP d'un monstre ordinaire en instance.
export const XP_REWARDS = deepFreeze({
  contract: 34,
  zone: { main: 90, side: 60, explore: 60 },
  interlude: 100,
  questCap: 1,
  boss: { dungeon: 30, raid: 30, world: 16 },
  clear: { dungeon: 70, raid: 110 },
  trash: 0.75
});
// Frein d'histoire : au-delà du niveau maximum de la zone du chapitre en cours (prochaine quête de l'histoire à
// faire), les contrats et l'Interlude rapportent −step par niveau d'avance, jusqu'à floor. Le héros ne dépasse pas
// sa zone trop vite sans jamais être bloqué.
export const XP_FRONTIER = Object.freeze({ step: 0.15, floor: 0.25 });
// Quêtes de région (niveau fixe) : niveau requis pour les accepter (niveau de la quête − minGap, au moins 1, sauf `min`
// propre à la quête) et or de la récompense (base + perLevel × niveau de la quête, sauf `reward.gold`) selon le type.
export const QUEST_LEVELS = deepFreeze({
  minGap: 3,
  gold: {
    main: { base: 20, perLevel: 8 },
    side: { base: 12, perLevel: 6 },
    explore: { base: 15, perLevel: 6 }
  }
});
