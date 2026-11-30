// @ts-check
// Règles de progression et de statistiques : objets (3 principales + 2 secondaires), statistiques du héros, monstres
// par niveau et courbe d'XP. Remplace l'ancien système Ratings52 et l'iLvl.
// Module partagé pur (shared/rules) : aucune dépendance au navigateur, au réseau ni aux autres couches.
import {
  HERO_BASE,
  INSTANCE,
  LEVEL_GAP,
  LEVEL_UNITS,
  MAX_ITEM_LEVEL,
  MAX_LEVEL,
  MOB_BASE,
  MOB_RANKS,
  PRIMARY_KEYS,
  QUALITY_FACTOR,
  RELIC_QUALITY,
  SECONDARY_KEYS,
  SECONDARY_ROLL,
  SECONDARY_SLOT,
  SLOT_PROFILE,
  STAT_CAPS,
  XP_GAP,
  XP_REWARDS,
  XP_UNIT,
  ZONE_LEVELS
} from '../data/stats.js';
/** @typedef {import('../types.js').Item} Item */
/** @typedef {import('../types.js').ItemStats} ItemStats */
/** @typedef {import('../types.js').Rng} Rng */
/** @typedef {import('../types.js').StatMap} StatMap */
/** @typedef {import('../types.js').XpState} XpState */

/** @type {(level: unknown) => number} Niveau borné à [1, 60], entier. */
const clampLevel = level => Math.max(1, Math.min(MAX_LEVEL, Math.round(Number(level) || 1)));
/** @type {(level: unknown) => number} Niveau d'objet borné à [1, 63], entier. */
const clampItemLevel = level => Math.max(1, Math.min(MAX_ITEM_LEVEL, Math.round(Number(level) || 1)));
export { clampLevel, clampItemLevel };
// Force d'une qualité ; celle d'une Relique dépend de son niveau.
/**
 * @param {string | undefined} rarity
 * @param {number} level
 * @returns {number}
 */
export function qualityFactor(rarity, level) {
  if (rarity === RELIC_QUALITY.name)
    return (
      RELIC_QUALITY.from +
      ((RELIC_QUALITY.to - RELIC_QUALITY.from) * (clampLevel(level) - 1)) / (MAX_LEVEL - 1)
    );
  return QUALITY_FACTOR[rarity ?? ''] || 1;
}
// Base des points d'un objet : grandit avec le niveau, multipliée par la qualité.
/**
 * @param {number} level
 * @param {string | undefined} rarity
 * @returns {number}
 */
export function statBase(level, rarity) {
  return (6 + 2.2 * clampItemLevel(level)) * qualityFactor(rarity, level);
}
// Statistiques principales d'un équipement : fixées par son niveau, sa qualité et son emplacement.
/**
 * @param {Item | null | undefined} item
 * @returns {StatMap}
 */
export function itemPrimary(item) {
  const profile = SLOT_PROFILE[item?.slot ?? ''];
  if (!profile) return {};
  const base = statBase(/** @type {Item} */ (item).level ?? 1, /** @type {Item} */ (item).rarity);
  return Object.fromEntries(PRIMARY_KEYS.map((key, i) => [key, Math.max(1, Math.round(base * profile[i]))]));
}
// Valeurs possibles d'une statistique secondaire : de 20 % à 35 % de la base (SECONDARY_ROLL), ×1,4 sur un bijou
// (SECONDARY_SLOT). Elles grandissent avec le niveau et la qualité ; les plafonds sont sur le héros (STAT_CAPS).
/**
 * @param {number} level
 * @param {string | undefined} rarity
 * @param {string} [slot] emplacement de l'objet
 * @returns {[number, number]}
 */
export function secondaryRange(level, rarity, slot) {
  const base = statBase(level, rarity) * (SECONDARY_SLOT[slot ?? ''] || 1);
  return [
    Math.max(1, Math.round(base * SECONDARY_ROLL.min)),
    Math.max(1, Math.round(base * SECONDARY_ROLL.max))
  ];
}
// Tire deux statistiques secondaires différentes, de même valeur (crit 14, puissance 14). rng renvoie un nombre dans
// [0, 1[ ; tirages dans l'ordre : première statistique, valeur, seconde statistique.
/**
 * @param {number} level
 * @param {string | undefined} rarity
 * @param {Rng} rng
 * @param {string} [slot] emplacement de l'objet
 * @returns {StatMap}
 */
export function rollSecondaries(level, rarity, rng, slot) {
  const pool = [...SECONDARY_KEYS],
    [lo, hi] = secondaryRange(level, rarity, slot),
    pick = () => pool.splice(Math.floor(rng() * pool.length) % pool.length, 1)[0],
    first = pick(),
    value = lo + Math.floor(rng() * (hi - lo + 1));
  return { [first]: value, [pick()]: value };
}
// Secondaires d'un objet d'avant l'égalisation (crit 14, puissance 23) : les deux prennent leur moyenne arrondie.
// Renvoie le même objet s'il est déjà égal.
/**
 * @param {StatMap} sec secondaires valides (validSecondaries)
 * @returns {StatMap}
 */
export function evenSecondaries(sec) {
  const keys = Object.keys(sec),
    value = Math.round((sec[keys[0]] + sec[keys[1]]) / 2);
  return sec[keys[0]] === sec[keys[1]] ? sec : { [keys[0]]: value, [keys[1]]: value };
}
// Secondaires ramenées dans la plage de l'objet (objets tirés avant l'équilibrage des équipements) ; renvoie le même
// objet s'il y est déjà.
/**
 * @param {StatMap} sec secondaires valides (validSecondaries)
 * @param {number} level
 * @param {string | undefined} rarity
 * @param {string} [slot]
 * @returns {StatMap}
 */
export function fitSecondaries(sec, level, rarity, slot) {
  const [lo, hi] = secondaryRange(level, rarity, slot),
    fit = Object.fromEntries(Object.entries(sec).map(([k, v]) => [k, Math.max(lo, Math.min(hi, v))]));
  return Object.keys(sec).every(k => sec[k] === fit[k]) ? sec : fit;
}
// Statistiques d'un héros plafonnées (STAT_CAPS) : à appliquer une fois talents et artéfacts ajoutés.
/**
 * @template {{ crit: number, damageBonus: number, mastery: number, healingBonus: number }} T
 * @param {T} st modifié sur place
 * @returns {T}
 */
export function capHeroStats(st) {
  st.crit = Math.min(STAT_CAPS.crit, st.crit);
  st.damageBonus = Math.min(STAT_CAPS.damageBonus, st.damageBonus);
  st.mastery = Math.min(STAT_CAPS.mastery, st.mastery);
  st.healingBonus = Math.min(STAT_CAPS.healingBonus, st.healingBonus);
  return st;
}
// Part des dégâts reçus qui passe la Défense (contre un attaquant de ce niveau), la Résistance et la garde des
// talents, jamais sous 1 − STAT_CAPS.reduction (au plus 75 % de réduction en tout).
/**
 * @param {{ defense: number, resist?: number, guard?: number }} st
 * @param {number} attackerLevel
 * @returns {number}
 */
export function damageTakenFactor(st, attackerLevel) {
  return Math.max(
    1 - STAT_CAPS.reduction / 100,
    (1 - defenseReduction(st.defense, attackerLevel)) *
      (1 - Math.min(90, Math.max(0, st.resist || 0)) / 100) *
      (1 - Math.min(90, Math.max(0, st.guard || 0)) / 100)
  );
}
// Secondaires enregistrées valides : deux clés connues, différentes, valeurs entières positives.
/**
 * @param {unknown} sec
 * @returns {sec is StatMap}
 */
export function validSecondaries(sec) {
  if (!sec || typeof sec !== 'object' || Array.isArray(sec)) return false;
  const map = /** @type {StatMap} */ (sec),
    keys = Object.keys(map);
  return (
    keys.length === 2 && keys.every(k => SECONDARY_KEYS.includes(k) && Number.isInteger(map[k]) && map[k] > 0)
  );
}
// Toutes les statistiques d'un objet : principales calculées, secondaires enregistrées.
/**
 * @param {Item | null | undefined} item
 * @returns {ItemStats}
 */
export function itemStats(item) {
  if (!item || !SLOT_PROFILE[item.slot ?? '']) return { primary: {}, secondary: {} };
  const secondary = validSecondaries(item.sec) ? { ...item.sec } : {};
  return { primary: itemPrimary(item), secondary };
}
// Points nécessaires pour 1 % d'effet, selon le niveau du héros : un même équipement compte moins en montant.
/**
 * @param {number} level
 * @returns {number}
 */
export function pointsPerPercent(level) {
  return 3 + 0.45 * clampLevel(level);
}
// Réduction des dégâts par la Défense contre un attaquant d'un niveau donné (rendement dégressif, jamais 100 %).
/**
 * @param {number} defense
 * @param {number} attackerLevel
 * @returns {number} part des dégâts retirée, dans [0, 1[
 */
export function defenseReduction(defense, attackerLevel) {
  const d = Math.max(0, Number(defense) || 0);
  return d / (d + 60 + 22 * clampLevel(attackerLevel));
}
// Statistiques d'un héros d'après son niveau et ses pièces actives (sans l’arme de réserve).
// Les points sont convertis en effets réels ; les talents de classe et les artéfacts de l'Arène s'ajoutent ensuite.
/**
 * @param {number} level
 * @param {Iterable<Item>} pieces pièces actives
 * @param {number} baseMana
 */
export function heroStats(level, pieces, baseMana) {
  const lv = clampLevel(level),
    primary = Object.fromEntries(PRIMARY_KEYS.map(k => [k, 0])),
    secondary = Object.fromEntries(SECONDARY_KEYS.map(k => [k, 0]));
  for (const item of pieces) {
    const st = itemStats(item);
    for (const [k, v] of Object.entries(st.primary)) primary[k] += v;
    for (const [k, v] of Object.entries(st.secondary)) secondary[k] += v;
  }
  const R = pointsPerPercent(lv),
    haste = (60 * secondary.haste) / (secondary.haste + 12 * R),
    B = HERO_BASE;
  return {
    level: lv,
    attack: Math.round(B.attack + B.attackPerLevel * lv + primary.attack * B.gearAttack),
    defense: primary.defense,
    maxHp: Math.round(B.hp + B.hpPerLevel * lv + primary.vitality * B.vitality),
    maxMp: baseMana,
    crit: B.crit + secondary.crit / R,
    critPower: B.critPower,
    damageBonus: secondary.power / R,
    mastery: secondary.mastery / R,
    haste,
    cooldownReduction: haste,
    healingBonus: secondary.healing / R,
    resist: (100 * secondary.resist) / (secondary.resist + 40 * R),
    // Réduction supplémentaire des dégâts reçus (talents de classe), en %.
    guard: 0,
    // Chance de dévier un coup (dégâts ÷ 2) : petite base fixe, les talents y réagissent.
    dodge: B.dodge,
    stunReduction: 0,
    speed: 0,
    primary,
    secondary
  };
}
// ---------------------------------------------------------------- Monstres
// Niveau d'un monstre de la zone index (0 à 6) : celui du héros, borné à la plage de la zone (Plaines 1–10 : un
// héros niv. 4 y croise des niv. 4, un héros niv. 25 des niv. 10 ; dans la zone 10–20, un héros niv. 4 croise des niv. 10).
/**
 * @param {number} index zone 0 à 6
 * @param {number} heroLevel
 * @returns {number}
 */
export function zoneLevel(index, heroLevel) {
  const [lo, hi] = ZONE_LEVELS[Math.max(0, Math.min(ZONE_LEVELS.length - 1, index | 0))];
  return Math.max(lo, Math.min(hi, Math.floor(Number(heroLevel)) || 1));
}
// Rang d'un ennemi (MOB_RANKS) : boss de monde, boss de raid ou de donjon (raid : il se trouve dans un raid), gardien
// de sceau d'un donjon, élite (dont les champions titrés des quêtes) ou monstre ordinaire.
/**
 * @param {{ worldBoss?: boolean, boss?: boolean, elite?: boolean, guardian?: unknown } | null | undefined} m
 * @param {boolean} [raid]
 * @returns {string}
 */
export function mobRank(m, raid = false) {
  if (!m) return 'normal';
  if (m.worldBoss) return 'world';
  if (m.boss) return raid ? 'raid' : 'dungeon';
  if (m.guardian !== undefined && m.guardian !== null) return 'guardian';
  return m.elite ? 'elite' : 'normal';
}
// Rang donné par un booléen (ancien paramètre « élite ») ou par son nom ; inconnu : monstre ordinaire.
/** @param {boolean | string | undefined} rank */
const rankOf = rank =>
  MOB_RANKS[typeof rank === 'string' ? rank : rank ? 'elite' : 'normal'] || MOB_RANKS.normal;
// PV d'un ennemi selon son niveau et son rang (true : élite) ; typeHp (PV de base de l'espèce) le rend un peu plus
// ou moins robuste (100 : ×1).
/**
 * @param {number} level
 * @param {boolean | string} [rank] rang (MOB_RANKS) ou true pour une élite
 * @param {number} [typeHp] PV de base de l'espèce
 * @returns {number}
 */
export function mobHealth(level, rank = false, typeHp = 100) {
  return Math.round(
    (MOB_BASE.hp + MOB_BASE.hpPerLevel * clampLevel(level)) * (0.8 + typeHp / 600) * rankOf(rank).hp
  );
}
// Dégâts bruts d'un coup d'ennemi selon son niveau et son rang, avant la Défense et la Résistance du héros touché.
/**
 * @param {number} level
 * @param {boolean | string} [rank]
 * @returns {number}
 */
export function mobDamage(level, rank = false) {
  const lv = clampLevel(level);
  return (
    (MOB_BASE.damage + MOB_BASE.damagePerLevel * lv + MOB_BASE.damageCurve * lv * lv) * rankOf(rank).damage
  );
}
// Armure d'un ennemi : part des dégâts du héros retirée, selon son rang.
/**
 * @param {boolean | string} [rank]
 * @returns {number}
 */
export function mobArmor(rank = false) {
  return rankOf(rank).armor;
}
// Boss : PV et dégâts de son rang (dungeon, raid ou world ; donjon par défaut).
/**
 * @param {number} level
 * @param {string} [kind] dungeon, raid ou world
 * @returns {number}
 */
export function bossHealth(level, kind) {
  return mobHealth(level, MOB_RANKS[kind ?? ''] ? kind : 'dungeon');
}
/**
 * @param {number} level
 * @param {string} [kind] dungeon, raid ou world
 * @returns {number}
 */
export function bossDamage(level, kind) {
  return mobDamage(level, MOB_RANKS[kind ?? ''] ? kind : 'dungeon');
}
// Multiplicateurs d'instance (donjon, raid) sur les PV des monstres ordinaires et les dégâts de tous les ennemis.
export const instanceToughness = () => INSTANCE.hp;
export const instanceDamage = () => INSTANCE.damage;
// Facteur d'un écart de niveau lu dans une table de paliers [écart, facteur] (LEVEL_GAP), interpolé entre deux
// paliers et borné aux extrêmes.
/**
 * @param {ReadonlyArray<readonly number[]>} steps
 * @param {number} gap
 * @returns {number}
 */
function gapStep(steps, gap) {
  if (gap <= steps[0][0]) return steps[0][1];
  for (let k = 1; k < steps.length; k++) {
    const [g1, f1] = steps[k];
    if (gap <= g1) {
      const [g0, f0] = steps[k - 1];
      return f0 + ((f1 - f0) * (gap - g0)) / (g1 - g0);
    }
  }
  return steps[steps.length - 1][1];
}
// Écart de niveau sur les coups du héros (LEVEL_GAP.out) : de ×3 contre un ennemi 10 niveaux plus bas à ×0,05 contre
// 7 niveaux plus haut ; immunisé (0) à 10 niveaux d'écart ou plus.
/**
 * @param {number} heroLevel
 * @param {number} mobLevel
 * @returns {number}
 */
export function levelGapFactor(heroLevel, mobLevel) {
  const gap = clampLevel(mobLevel) - clampLevel(heroLevel);
  if (gap >= LEVEL_GAP.immune) return 0;
  return gapStep(LEVEL_GAP.out, gap);
}
// Écart de niveau sur les coups reçus (LEVEL_GAP.in) : de ×0,05 d'un ennemi 10 niveaux plus bas à ×6 d'un ennemi
// 10 niveaux plus haut ou plus.
/**
 * @param {number} mobLevel
 * @param {number} heroLevel
 * @returns {number}
 */
export function incomingGapFactor(mobLevel, heroLevel) {
  return gapStep(LEVEL_GAP.in, clampLevel(mobLevel) - clampLevel(heroLevel));
}
// ---------------------------------------------------------------- Expérience
// Unité d'XP d'un niveau : un monstre ordinaire de ce niveau (XP_UNIT). Toutes les récompenses en sont des multiples.
/**
 * @param {number} level
 * @returns {number}
 */
export function xpUnit(level) {
  return XP_UNIT.base + XP_UNIT.perLevel * clampLevel(level);
}
// XP pour passer du niveau level au suivant (0 au niveau maximum) : LEVEL_UNITS unités de ce niveau.
/**
 * @param {number} level
 * @returns {number}
 */
export function xpToNext(level) {
  const lv = clampLevel(level);
  if (lv >= MAX_LEVEL) return 0;
  return Math.round(xpUnit(lv) * (LEVEL_UNITS.base + LEVEL_UNITS.perLevel * lv));
}
// Écart de niveau sur l'XP (XP_GAP) : bonus contre plus fort que soi, −10 % par niveau de moins, rien à 10 de moins.
/**
 * @param {number} foeLevel niveau du monstre, du boss, de l'instance ou de la quête
 * @param {number} heroLevel
 * @returns {number}
 */
export function xpGapFactor(foeLevel, heroLevel) {
  const gap = clampLevel(foeLevel) - clampLevel(heroLevel);
  if (gap >= 0) return Math.min(XP_GAP.bonusMax, 1 + XP_GAP.bonus * gap);
  if (-gap >= XP_GAP.none) return 0;
  return Math.max(0, 1 + XP_GAP.step * gap);
}
// Boss, instances et quêtes : seulement la pénalité (jamais de bonus), leur niveau étant déjà celui conseillé.
/**
 * @param {number} foeLevel
 * @param {number | undefined} heroLevel
 * @returns {number}
 */
export const penaltyGap = (foeLevel, heroLevel) =>
  heroLevel == null ? 1 : Math.min(1, xpGapFactor(foeLevel, heroLevel));
// XP d'un monstre vaincu : une unité de son niveau × son rang (élite ×3,5) × l'écart de niveau ; 0 pour un monstre
// d'au moins 10 niveaux de moins que le héros.
/**
 * @param {number} mobLevel
 * @param {number} heroLevel
 * @param {boolean | string} [elite] rang (MOB_RANKS) ou true pour une élite
 * @returns {number}
 */
export function mobXp(mobLevel, heroLevel, elite = false) {
  const gap = xpGapFactor(mobLevel, heroLevel);
  if (gap <= 0) return 0;
  return Math.max(1, Math.round(xpUnit(mobLevel) * (rankOf(elite).reward || 1) * gap));
}
// XP d'un boss (dungeon, raid ou world) et d'une instance terminée (coffre ouvert), en unités de leur niveau
// (XP_REWARDS) : un donjon (≈ 3 boss, le coffre et ses monstres) vaut à peu près le même temps passé en quêtes.
// heroLevel (facultatif) : un héros plus fort que le boss ou l'instance reçoit moins, comme pour les monstres.
/**
 * @param {number} level
 * @param {string} [kind] dungeon, raid ou world
 * @param {number} [heroLevel]
 * @returns {number}
 */
export function bossXp(level, kind, heroLevel) {
  const units = kind === 'world' || kind === 'raid' ? XP_REWARDS.boss[kind] : XP_REWARDS.boss.dungeon;
  return Math.round(xpUnit(level) * units * penaltyGap(level, heroLevel));
}
/**
 * @param {number} level
 * @param {boolean} raid
 * @param {number} [heroLevel]
 * @returns {number}
 */
export function clearXp(level, raid, heroLevel) {
  const units = raid ? XP_REWARDS.clear.raid : XP_REWARDS.clear.dungeon;
  return Math.round(xpUnit(level) * units * penaltyGap(level, heroLevel));
}
// Part d'un niveau en XP (hauts faits : « 50 % d'un niveau »).
/**
 * @param {number} level
 * @param {number} share
 * @returns {number}
 */
export function levelShareXp(level, share) {
  return Math.round(xpToNext(level) * share);
}
// Ajoute de l'XP à {level, exp} ; renvoie le nombre de niveaux gagnés. Au niveau 60, l'XP s'arrête.
/**
 * @param {XpState} state modifié sur place
 * @param {number} amount
 * @returns {number} niveaux gagnés
 */
export function addXp(state, amount) {
  let gained = 0;
  state.level = clampLevel(state.level);
  state.exp = Math.max(0, Math.floor(Number(state.exp) || 0)) + Math.max(0, Math.floor(amount));
  while (state.level < MAX_LEVEL && state.exp >= xpToNext(state.level)) {
    state.exp -= xpToNext(state.level);
    state.level++;
    gained++;
  }
  if (state.level >= MAX_LEVEL) state.exp = 0;
  return gained;
}
// Ancien iLvl (1 à 190) converti en niveau d'objet (1 à 60), pour les anciennes sauvegardes.
/**
 * @param {unknown} ilvl
 * @returns {number}
 */
export function levelFromIlvl(ilvl) {
  return clampLevel((Number(ilvl) || 1) * (MAX_LEVEL / 190));
}
