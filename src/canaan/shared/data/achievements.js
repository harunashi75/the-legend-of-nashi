// @ts-check
// Catalogue des succès (touche Y) : catégories, et pour chaque succès son icône, son nom, sa description, son
// objectif, sa récompense et ses points. La progression de chacun (ce que le jeu compte) et leur attribution sont
// dans scripts/achievements.js.
// Récompenses : gold (or), exp (part d'un niveau d'XP), gear (qualité, au niveau du héros), stack ([genre, id,
// qualité, nombre] dans le sac), title (titre affichable), aura (aura dorée).
// Objectif : un nombre, ou null quand le jeu le compte lui-même (coffres cachés de l'île, espèces du bestiaire).
// Un succès d'arme (weapon) compte les ennemis vaincus avec cette famille d'arme.
// Module partagé pur (shared/data) : aucune dépendance au navigateur, au réseau ni aux autres couches.
import { deepFreeze } from '../freeze.js';
import { WEAPON_TYPES } from './equipment.js';
import { INSTANCE_DEFS } from './world.js';
import { QUESTS } from './quests.js';
import { PROF_RECIPES, PROF_FISH } from './professions.js';
import { ARTEFACTS, ARTEFACT_SLOTS } from './arena-artefacts.js';

/**
 * @typedef {object} AchievementReward
 * @property {number} [gold]
 * @property {number} [exp]
 * @property {string} [gear]
 * @property {[string, string, number, number]} [stack]
 * @property {string} [title]
 * @property {boolean} [aura]
 */
/**
 * @typedef {object} Achievement
 * @property {string} cat
 * @property {string} id
 * @property {string} icon
 * @property {string} name
 * @property {string} desc
 * @property {number | null} goal
 * @property {AchievementReward} reward
 * @property {number} pts
 * @property {string} [weapon]
 */

export const ACHIEVEMENT_CATEGORIES = deepFreeze([
  { id: 'combat', icon: '⚔️', name: 'Combat & armes' },
  { id: 'explore', icon: '🗺️', name: 'Exploration & aventure' },
  { id: 'eco', icon: '💰', name: 'Économie & métiers' },
  { id: 'magic', icon: '🔮', name: 'Magie, artéfacts & progression' },
  { id: 'defi', icon: '🏆', name: 'Défis & Arène' }
]);

/**
 * Succès « 200 ennemis avec telle arme ».
 * @param {string} id
 * @param {string} type
 * @param {string} name
 * @param {AchievementReward} reward
 * @returns {Achievement}
 */
const weaponFeat = (id, type, name, reward) => ({
  cat: 'combat',
  id,
  icon: WEAPON_TYPES[type].icon,
  name,
  desc: 'Vaincre 200 ennemis avec l’arme ' + WEAPON_TYPES[type].name + '.',
  goal: 200,
  reward,
  pts: 15,
  weapon: type
});

/** @type {readonly Achievement[]} */
export const ACHIEVEMENTS = deepFreeze([
  // ---------------------------------------------------------------- Combat & armes
  {
    cat: 'combat',
    id: 'c1',
    icon: '🩸',
    name: 'Premiers pas ensanglantés',
    desc: 'Vaincre ton tout premier monstre.',
    goal: 1,
    reward: { gold: 50 },
    pts: 5
  },
  {
    cat: 'combat',
    id: 'c2',
    icon: '⚔️',
    name: 'Le massacre des Plaines',
    desc: 'Vaincre 100 monstres.',
    goal: 100,
    reward: { gold: 300, stack: ['meal', 'soupe', 1, 5] },
    pts: 10
  },
  {
    cat: 'combat',
    id: 'c3',
    icon: '🗡️',
    name: 'Fléau des ténèbres',
    desc: 'Vaincre 1 000 monstres.',
    goal: 1000,
    reward: { title: 'Le Pourfendeur', gold: 1000 },
    pts: 25
  },
  {
    cat: 'combat',
    id: 'c4',
    icon: '💀',
    name: 'Génocide légendaire',
    desc: 'Vaincre 10 000 monstres.',
    goal: 10000,
    reward: { title: 'Dieu de la guerre', gold: 10000 },
    pts: 50
  },
  {
    cat: 'combat',
    id: 'c5',
    icon: '⭐',
    name: 'Chasseur d’élites',
    desc: 'Vaincre 25 monstres élites.',
    goal: 25,
    reward: {
      gear: 'Rare'
    },
    pts: 10
  },
  {
    cat: 'combat',
    id: 'c6',
    icon: '🌟',
    name: 'Fléau des élites',
    desc: 'Vaincre 250 monstres élites.',
    goal: 250,
    reward: { gear: 'Épique', title: 'Briseur d’élites' },
    pts: 25
  },
  {
    cat: 'combat',
    id: 'c7',
    icon: '🎯',
    name: 'Œil du tigre',
    desc: 'Réussir 500 coups critiques.',
    goal: 500,
    reward: { gold: 800 },
    pts: 10
  },
  {
    cat: 'combat',
    id: 'c8',
    icon: '💥',
    name: 'Frappe dévastatrice',
    desc: 'Infliger 1 000 dégâts en un seul coup.',
    goal: 1000,
    reward: { gold: 500 },
    pts: 10
  },
  {
    cat: 'combat',
    id: 'c9',
    icon: '💥',
    name: 'Le Dévastateur',
    desc: 'Infliger 5 000 dégâts en un seul coup.',
    goal: 5000,
    reward: { title: 'Le Dévastateur' },
    pts: 25
  },
  {
    cat: 'combat',
    id: 'c10',
    icon: '🏃',
    name: 'Artiste de l’esquive',
    desc: 'Faire 500 roulades d’esquive.',
    goal: 500,
    reward: {
      title: 'L’Insaisissable',
      gear: 'Rare'
    },
    pts: 10
  },
  {
    cat: 'combat',
    id: 'c11',
    icon: '🌀',
    name: 'Tempête d’acier',
    desc: 'Lancer 1 000 compétences d’arme.',
    goal: 1000,
    reward: {
      exp: 0.5
    },
    pts: 10
  },
  {
    cat: 'combat',
    id: 'c12',
    icon: '✨',
    name: 'Pouvoir de classe',
    desc: 'Lancer 100 fois le sort de ta classe (touche F).',
    goal: 100,
    reward: { exp: 0.5 },
    pts: 10
  },
  {
    cat: 'combat',
    id: 'c13',
    icon: '⚔️',
    name: 'Maître d’armes',
    desc: 'Vaincre 50 ennemis avec l’arme de chacune des neuf classes.',
    goal: 9,
    reward: { title: 'Maître d’armes', gear: 'Épique' },
    pts: 50
  },
  weaponFeat('c14', 'bow', 'Tireur d’élite', { gear: 'Rare' }),
  weaponFeat('c15', 'dualdagger', 'Exécuteur silencieux', { gear: 'Rare' }),
  weaponFeat('c16', 'dualsword', 'Danse des lames', { gear: 'Rare' }),
  weaponFeat('c17', 'aegis', 'Rempart inébranlable', { gear: 'Rare' }),
  weaponFeat('c18', 'staff', 'Surcharge arcanique', { gear: 'Rare' }),
  {
    cat: 'combat',
    id: 'c19',
    icon: '⟦artefact_couronne_souverain⟧',
    name: 'Résilience du Souverain',
    desc: 'Survivre à un coup fatal grâce à la Couronne du Souverain.',
    goal: 1,
    reward: { gold: 500 },
    pts: 10
  },
  {
    cat: 'combat',
    id: 'c20',
    icon: '🩸',
    name: 'Bourreau des cœurs',
    desc: 'Vaincre un boss mondial moins de 30 secondes après le premier coup.',
    goal: 1,
    reward: { gear: 'Épique' },
    pts: 25
  },
  // ---------------------------------------------------------------- Exploration & aventure
  {
    cat: 'explore',
    id: 'e1',
    icon: '🌅',
    name: 'Le grand départ',
    desc: 'Quitter le Camp de l’Aurore pour la première fois.',
    goal: 1,
    reward: { gold: 50 },
    pts: 5
  },
  {
    cat: 'explore',
    id: 'e2',
    icon: '🥾',
    name: 'Promeneur solitaire',
    desc: 'Marcher 10 km dans le monde ouvert (une case = 1 m).',
    goal: 10000,
    reward: { gold: 500 },
    pts: 10
  },
  {
    cat: 'explore',
    id: 'e3',
    icon: '🥾',
    name: 'Globe-trotteur',
    desc: 'Marcher 50 km dans le monde ouvert.',
    goal: 50000,
    reward: { title: 'Le Vagabond' },
    pts: 25
  },
  {
    cat: 'explore',
    id: 'e4',
    icon: '🌍',
    name: 'Touriste des biomes',
    desc: 'Visiter les six régions de l’île.',
    goal: 6,
    reward: {
      title: 'Voyageur intrépide',
      gold: 600
    },
    pts: 10
  },
  {
    cat: 'explore',
    id: 'e5',
    icon: '🎁',
    name: 'Chasseur de trésors',
    desc: 'Ouvrir ton premier coffre secret.',
    goal: 1,
    reward: { gold: 200 },
    pts: 5
  },
  {
    cat: 'explore',
    id: 'e6',
    icon: '🎁',
    name: 'Pilleur de tombes',
    desc: 'Ouvrir 25 coffres secrets.',
    goal: 25,
    reward: { gear: 'Rare' },
    pts: 10
  },
  {
    cat: 'explore',
    id: 'e7',
    icon: '🧭',
    name: 'Cartographe royal',
    desc: 'Ouvrir tous les coffres secrets de l’île.',
    goal: null,
    reward: { title: 'Cartographe royal', gear: 'Épique' },
    pts: 50
  },
  {
    cat: 'explore',
    id: 'e8',
    icon: '🏛️',
    name: 'Premier portail',
    desc: 'Entrer dans un donjon ou un raid.',
    goal: 1,
    reward: { gold: 100 },
    pts: 5
  },
  {
    cat: 'explore',
    id: 'e9',
    icon: '🌌',
    name: 'Collectionneur de portails',
    desc: 'Entrer dans tous les donjons et raids, sur l’île et dans les Tréfonds.',
    goal: INSTANCE_DEFS.length,
    reward: { gold: 2000 },
    pts: 25
  },
  {
    cat: 'explore',
    id: 'e10',
    icon: '🌋',
    name: 'Promenade en enfer',
    desc: 'Entrer dans la Forge d’Écaille-Ardente.',
    goal: 1,
    reward: { gold: 400 },
    pts: 10
  },
  {
    cat: 'explore',
    id: 'e11',
    icon: '🌌',
    name: 'Pèlerinage céleste',
    desc: 'Atteindre l’Aiguille du Continuum.',
    goal: 1,
    reward: { gold: 800 },
    pts: 10
  },
  {
    cat: 'explore',
    id: 'e12',
    icon: '💀',
    name: 'Au cœur des ténèbres',
    desc: 'Rester 5 minutes d’affilée dans une région plus forte que toi, sans tomber.',
    goal: 300,
    reward: { gear: 'Rare' },
    pts: 10
  },
  {
    cat: 'explore',
    id: 'e13',
    icon: '❓',
    name: 'Touriste égaré',
    desc: 'Tomber dans la Forêt enchantée (niveau 50+) en étant niveau 10 ou moins.',
    goal: 1,
    reward: { title: 'Téméraire inconscient' },
    pts: 15
  },
  {
    cat: 'explore',
    id: 'e14',
    icon: '💫',
    name: 'Première chute',
    desc: 'Tomber au combat pour la première fois.',
    goal: 1,
    reward: { gold: 50 },
    pts: 5
  },
  {
    cat: 'explore',
    id: 'e15',
    icon: '☠️',
    name: 'Increvable',
    desc: 'Tomber 100 fois et te relever à chaque fois.',
    goal: 100,
    reward: { title: 'L’Increvable' },
    pts: 15
  },
  {
    cat: 'explore',
    id: 'e16',
    icon: '🐉',
    name: 'Chasseur de légendes',
    desc: 'Découvrir les huit boss mondiaux.',
    goal: 8,
    reward: { gold: 1500 },
    pts: 15
  },
  {
    cat: 'explore',
    id: 'e17',
    icon: '📜',
    name: 'Premier chapitre',
    desc: 'Terminer une quête.',
    goal: 1,
    reward: { gold: 100 },
    pts: 5
  },
  {
    cat: 'explore',
    id: 'e18',
    icon: '📖',
    name: 'Aventurier aguerri',
    desc: 'Terminer 15 quêtes.',
    goal: 15,
    reward: { gear: 'Rare' },
    pts: 10
  },
  {
    cat: 'explore',
    id: 'e19',
    icon: '📚',
    name: 'Chroniqueur de l’Aurore',
    desc: 'Terminer toutes les quêtes.',
    goal: QUESTS.length,
    reward: { title: 'Chroniqueur', gear: 'Épique' },
    pts: 25
  },
  {
    cat: 'explore',
    id: 'e20',
    icon: '👑',
    name: 'Légende vivante',
    desc: 'Terminer l’histoire « Les Échos de l’Aurore ».',
    goal: 1,
    reward: { title: 'Sauveur de Canaan', gold: 3000 },
    pts: 50
  },
  // ---------------------------------------------------------------- Économie & métiers
  {
    cat: 'eco',
    id: 'p1',
    icon: '🪙',
    name: 'Premier pécule',
    desc: 'Gagner tes 100 premières pièces d’or.',
    goal: 100,
    reward: { gold: 50 },
    pts: 5
  },
  {
    cat: 'eco',
    id: 'p2',
    icon: '💰',
    name: 'Magnat de l’or',
    desc: 'Gagner 100 000 pièces d’or au total.',
    goal: 100000,
    reward: { title: 'Le Magnat' },
    pts: 25
  },
  {
    cat: 'eco',
    id: 'p3',
    icon: '🎒',
    name: 'Gros portefeuille',
    desc: 'Agrandir ton sac jusqu’à 100 places.',
    goal: 100,
    reward: { gold: 2000 },
    pts: 10
  },
  {
    cat: 'eco',
    id: 'p4',
    icon: '⭐',
    name: 'Maître artisan',
    desc: 'Atteindre le niveau 40 dans un métier.',
    goal: 40,
    reward: { title: 'Maître artisan' },
    pts: 25
  },
  {
    cat: 'eco',
    id: 'p5',
    icon: '⚖️',
    name: 'Commerçant malin',
    desc: 'Gagner 10 000 pièces d’or en vendant aux marchands.',
    goal: 10000,
    reward: { title: 'Le Marchand' },
    pts: 15
  },
  {
    cat: 'eco',
    id: 'p6',
    icon: '🏦',
    name: 'Coffre-fort',
    desc: 'Ranger 50 cases à la banque.',
    goal: 50,
    reward: {
      gold: 500
    },
    pts: 10
  },
  {
    cat: 'eco',
    id: 'p9',
    icon: '⟦prof_herbalism⟧',
    name: 'Herboriste des bois',
    desc: 'Cueillir 100 herbes.',
    goal: 100,
    reward: {
      stack: ['herb', 'sauge', 2, 10]
    },
    pts: 10
  },
  {
    cat: 'eco',
    id: 'p10',
    icon: '⟦herb_lys⟧',
    name: 'La main verte',
    desc: 'Cueillir un aloès ou un lys étoilé.',
    goal: 1,
    reward: {
      gold: 400
    },
    pts: 10
  },
  {
    cat: 'eco',
    id: 'p11',
    icon: '⟦prof_cooking⟧',
    name: 'Apprenti cuisinier',
    desc: 'Cuisiner 10 recettes différentes.',
    goal: 10,
    reward: { gold: 400 },
    pts: 10
  },
  {
    cat: 'eco',
    id: 'p12',
    icon: '⟦prof_cooking⟧',
    name: 'Maître cuisinier',
    desc: 'Cuisiner toutes les recettes du jeu.',
    goal: Object.keys(PROF_RECIPES).length,
    reward: { title: 'Chef étoilé' },
    pts: 25
  },
  {
    cat: 'eco',
    id: 'p13',
    icon: '🍳',
    name: 'Festin royal',
    desc: 'Cuisiner un repas de qualité Mythique.',
    goal: 1,
    reward: { gear: 'Épique' },
    pts: 25
  },
  {
    cat: 'eco',
    id: 'p14',
    icon: '🎣',
    name: 'Pêcheur du dimanche',
    desc: 'Pêcher ton tout premier poisson.',
    goal: 1,
    reward: { gold: 50 },
    pts: 5
  },
  {
    cat: 'eco',
    id: 'p15',
    icon: '⟦fish_espadon⟧',
    name: 'Gros poisson',
    desc: 'Pêcher un espadon ou un poisson-lune astral.',
    goal: 1,
    reward: { gold: 600 },
    pts: 10
  },
  {
    cat: 'eco',
    id: 'p16',
    icon: '⟦fish_lune⟧',
    name: 'Maître des profondeurs',
    desc: 'Compléter la collection des poissons.',
    goal: Object.keys(PROF_FISH).length,
    reward: { title: 'Vieux Loup de Mer', gear: 'Épique' },
    pts: 25
  },
  {
    cat: 'eco',
    id: 'p19',
    icon: '⟦prof_hunting⟧',
    name: 'Chasseur de viande',
    desc: 'Chasser 50 animaux.',
    goal: 50,
    reward: { stack: ['meal', 'roti', 2, 5] },
    pts: 10
  },
  {
    cat: 'eco',
    id: 'p20',
    icon: '🤝',
    name: 'Le Philanthrope',
    desc: 'Faire un échange avec un autre joueur.',
    goal: 1,
    reward: {
      title: 'Le Philanthrope'
    },
    pts: 10
  },
  // ---------------------------------------------------------------- Magie, artéfacts & progression
  {
    cat: 'magic',
    id: 'm1',
    icon: '⭐',
    name: 'Éveil des pouvoirs',
    desc: 'Atteindre le niveau 10.',
    goal: 10,
    reward: { gold: 300 },
    pts: 5
  },
  {
    cat: 'magic',
    id: 'm2',
    icon: '⭐',
    name: 'Force de l’âge',
    desc: 'Atteindre le niveau 30.',
    goal: 30,
    reward: {
      gear: 'Rare',
      gold: 1000
    },
    pts: 10
  },
  {
    cat: 'magic',
    id: 'm3',
    icon: '🌟',
    name: 'Transcendance totale',
    desc: 'Atteindre le niveau maximum (60).',
    goal: 60,
    reward: { title: 'L’Immortel', gear: 'Épique' },
    pts: 50
  },
  {
    cat: 'magic',
    id: 'm4',
    icon: '🔮',
    name: 'Premier artéfact',
    desc: 'Équiper ton premier artéfact de l’Arène.',
    goal: 1,
    reward: { gold: 100 },
    pts: 5
  },
  {
    cat: 'magic',
    id: 'm5',
    icon: '🔮',
    name: 'Collectionneur d’artéfacts',
    desc: 'Posséder 6 artéfacts différents.',
    goal: 6,
    reward: { gold: 1500 },
    pts: 15
  },
  {
    cat: 'magic',
    id: 'm6',
    icon: '🔮',
    name: 'Maître des artéfacts',
    desc: 'Posséder les 12 artéfacts de l’Arène.',
    goal: ARTEFACTS.length,
    reward: { title: 'Le Maître des artéfacts' },
    pts: 50
  },
  {
    cat: 'magic',
    id: 'm7',
    icon: '◆',
    name: 'Artéfact parfait',
    desc: 'Raffiner un artéfact jusqu’au rang 6.',
    goal: 1,
    reward: { gold: 800 },
    pts: 10
  },
  {
    cat: 'magic',
    id: 'm8',
    icon: '🔮',
    name: 'Quatre reliques',
    desc: 'Remplir tes quatre emplacements d’artéfacts.',
    goal: ARTEFACT_SLOTS,
    reward: { gold: 800 },
    pts: 10
  },
  {
    cat: 'magic',
    id: 'm9',
    icon: '◆',
    name: 'Arsenal du Souverain',
    desc: 'Raffiner quatre artéfacts jusqu’au rang 6.',
    goal: 4,
    reward: { gold: 800 },
    pts: 10
  },
  {
    cat: 'magic',
    id: 'm10',
    icon: '⟦artefact_couronne_souverain⟧',
    name: 'Immortalité du Souverain',
    desc: 'Être sauvé par la Couronne du Souverain en plein combat de boss.',
    goal: 1,
    reward: { gold: 1500 },
    pts: 25
  },
  {
    cat: 'magic',
    id: 'm11',
    icon: '⟦menu_talents⟧',
    name: 'Spécialisation de classe',
    desc: 'Choisir ta classe.',
    goal: 1,
    reward: { gold: 100 },
    pts: 5
  },
  {
    cat: 'magic',
    id: 'm12',
    icon: '⟦cls_druide⟧',
    name: 'Maître Druide',
    desc: 'Remplir les cinq emplacements de talents en Druide.',
    goal: 1,
    reward: { gear: 'Épique' },
    pts: 15
  },
  {
    cat: 'magic',
    id: 'm13',
    icon: '⟦cls_paladin⟧',
    name: 'Paladin éternel',
    desc: 'Remplir les cinq emplacements de talents en Paladin.',
    goal: 1,
    reward: { gear: 'Épique' },
    pts: 15
  },
  {
    cat: 'magic',
    id: 'm14',
    icon: '⟦cls_assassin⟧',
    name: 'Ombre mortelle',
    desc: 'Remplir les cinq emplacements de talents en Assassin.',
    goal: 1,
    reward: { gear: 'Épique' },
    pts: 15
  },
  {
    cat: 'magic',
    id: 'm15',
    icon: '⟦cls_elementaliste⟧',
    name: 'Seigneur des Éléments',
    desc: 'Remplir les cinq emplacements de talents en Élémentaliste.',
    goal: 1,
    reward: { gear: 'Épique' },
    pts: 15
  },
  {
    cat: 'magic',
    id: 'm16',
    icon: '⟦menu_talents⟧',
    name: 'Toutes les voies',
    desc: 'Jouer les quatre classes.',
    goal: 4,
    reward: { title: 'L’Éclectique' },
    pts: 15
  },
  {
    cat: 'magic',
    id: 'm17',
    icon: '🌟',
    name: 'Éclat légendaire',
    desc: 'Obtenir un objet Légendaire.',
    goal: 1,
    reward: { gold: 2000 },
    pts: 25
  },
  {
    cat: 'magic',
    id: 'm18',
    icon: '🌟',
    name: 'Mythe vivant',
    desc: 'Obtenir un objet Mythique.',
    goal: 1,
    reward: { title: 'Porteur de mythe' },
    pts: 50
  },
  {
    cat: 'magic',
    id: 'm19',
    icon: '🛡️',
    name: 'Panoplie épique',
    desc: 'Porter huit pièces Épiques ou mieux.',
    goal: 8,
    reward: { gold: 3000 },
    pts: 25
  },
  {
    cat: 'magic',
    id: 'm20',
    icon: '👑',
    name: 'Collectionneur mythique',
    desc: 'Porter huit pièces Mythiques.',
    goal: 8,
    reward: { title: 'Élu des Dieux' },
    pts: 50
  },
  // ---------------------------------------------------------------- Défis & Arène
  {
    cat: 'defi',
    id: 'd1',
    icon: '⚔️',
    name: 'Entrée dans l’Arène',
    desc: 'Tenter l’Arène des Épreuves.',
    goal: 1,
    reward: { gold: 100 },
    pts: 5
  },
  {
    cat: 'defi',
    id: 'd2',
    icon: '🛡️',
    name: 'Gladiateur',
    desc: 'Atteindre la vague 6 de l’Arène.',
    goal: 6,
    reward: {
      gear: 'Rare'
    },
    pts: 10
  },
  {
    cat: 'defi',
    id: 'd3',
    icon: '🏆',
    name: 'Champion des champions',
    desc: 'Vaincre les 12 vagues de l’Arène.',
    goal: 1,
    reward: { title: 'Champion de l’Arène' },
    pts: 50
  },
  {
    cat: 'defi',
    id: 'd4',
    icon: '⟦mode_heroic⟧',
    name: 'Le triomphe de l’Héroïque',
    desc: 'Terminer le Jugement de Célestia en mode Héroïque.',
    goal: 1,
    reward: { title: 'Dominateur des Mondes' },
    pts: 50
  },
  {
    cat: 'defi',
    id: 'd5',
    icon: '⚖️',
    name: 'Chasseur de divinités',
    desc: 'Vaincre L’Avatar du Jugement.',
    goal: 1,
    reward: { gear: 'Épique' },
    pts: 25
  },
  {
    cat: 'defi',
    id: 'd6',
    icon: '🐉',
    name: 'Premier boss mondial',
    desc: 'Vaincre un boss mondial.',
    goal: 1,
    reward: { gold: 500 },
    pts: 10
  },
  {
    cat: 'defi',
    id: 'd7',
    icon: '🐉',
    name: 'Tueur de dieux anciens',
    desc: 'Vaincre les huit boss mondiaux.',
    goal: 8,
    reward: { title: 'Titanomache', gear: 'Épique' },
    pts: 50
  },
  {
    cat: 'defi',
    id: 'd8',
    icon: '🔥',
    name: 'Le réveil du dragon',
    desc: 'Vaincre Pyrrhax, Wyrm d’Écaille-Ardente.',
    goal: 1,
    reward: { gold: 1000 },
    pts: 10
  },
  {
    cat: 'defi',
    id: 'd9',
    icon: '👑',
    name: 'Cauchemar d’argent',
    desc: 'Vaincre le Roi Sanglant dans le Bastion.',
    goal: 1,
    reward: { gold: 1500 },
    pts: 10
  },
  {
    cat: 'defi',
    id: 'd10',
    icon: '🌌',
    name: 'Voyageur temporel',
    desc: 'Vaincre le Dévoreur Stellaire dans l’Aiguille du Continuum.',
    goal: 1,
    reward: { gold: 2000 },
    pts: 10
  },
  {
    cat: 'defi',
    id: 'd11',
    icon: '⚖️',
    name: 'Jugement dernier',
    desc: 'Vaincre L’Avatar du Jugement moins de 3 minutes après le premier coup.',
    goal: 1,
    reward: { gear: 'Épique' },
    pts: 50
  },
  {
    cat: 'defi',
    id: 'd12',
    icon: '🗡️',
    name: 'Défi en solitaire',
    desc: 'Terminer un donjon ou un raid seul, sans tomber.',
    goal: 1,
    reward: { title: 'Loup solitaire' },
    pts: 25
  },
  {
    cat: 'defi',
    id: 'd13',
    icon: '🩸',
    name: 'Le prix du sang',
    desc: 'Vaincre un boss en ayant moins de 5 % de tes PV.',
    goal: 1,
    reward: { gold: 1500 },
    pts: 25
  },
  {
    cat: 'defi',
    id: 'd14',
    icon: '⚡',
    name: 'Vitesse éclair',
    desc: 'Terminer un donjon ou un raid en moins de 5 minutes.',
    goal: 1,
    reward: { gear: 'Rare' },
    pts: 10
  },
  {
    cat: 'defi',
    id: 'd15',
    icon: '🏰',
    name: 'Conquérant des donjons',
    desc: 'Terminer les six donjons de l’île.',
    goal: 6,
    reward: { gear: 'Épique' },
    pts: 25
  },
  {
    cat: 'defi',
    id: 'd16',
    icon: '🏰',
    name: 'Fléau des raids',
    desc: 'Terminer les quatre raids.',
    goal: 4,
    reward: { title: 'Fléau des raids' },
    pts: 50
  },
  {
    cat: 'defi',
    id: 'd17',
    icon: '🛡️',
    name: 'Résistant suprême',
    desc: 'Subir 1 000 000 de dégâts au total.',
    goal: 1000000,
    reward: { title: 'Le Roc' },
    pts: 25
  },
  {
    cat: 'defi',
    id: 'd18',
    icon: '📖',
    name: 'Bestiaire complet',
    desc: 'Vaincre chaque espèce du monde, des donjons et des raids.',
    goal: null,
    reward: { title: 'Le Naturaliste' },
    pts: 50
  },
  {
    cat: 'defi',
    id: 'd19',
    icon: '🌟',
    name: 'Perfectionniste absolu',
    desc: 'Débloquer 95 succès.',
    goal: 94,
    reward: { gold: 10000 },
    pts: 50
  },
  {
    cat: 'defi',
    id: 'd20',
    icon: '👑',
    name: 'La Légende de Nashi',
    desc: 'Débloquer tous les autres succès.',
    goal: 95,
    reward: { title: 'La Légende Vivante', aura: true },
    pts: 100
  }
]);
