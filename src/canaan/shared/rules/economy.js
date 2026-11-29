// @ts-check
// Règles économiques : monnaie, qualité du butin par source, butin des monstres, raffinement, sacs et prix.
// Module partagé pur (shared/rules) : aucune dépendance au navigateur, au réseau ni aux autres couches.
import { GEAR_RARITIES, PRESTIGE_DROPS } from '../data/equipment.js';
import {
  BAG_BASE,
  BAG_LEGACY_MAX,
  BAG_LEGACY_STEP,
  BAG_SLOTS,
  BAGS,
  COPPER_PER_GOLD,
  COPPER_PER_SILVER,
  INSTANCE_CHEST_GOLD,
  LOOT_BAND_SIZE,
  LOOT_BANDS,
  MOB_COINS,
  REFINE_GEMS,
  WORLD_BOSS_GOLD
} from '../data/economy.js';
import { REFINE_GEAR_POINTS } from '../data/equipment.js';
import { PROF_TREASURES } from '../data/professions.js';
import { clampLevel } from './stats.js';
import { rarityInfo } from './items.js';

// Qualité d'un butin hors instance selon sa source.
/**
 * @param {string} source
 */
export function lootRarity(source) {
  if (source === 'dungeon' || source === 'tier') return GEAR_RARITIES[2];
  return GEAR_RARITIES[1];
}
// Or rendu pour les anciens matériaux de forge d'une sauvegarde (minerai, bois, essence, noyau), qui n'existent plus.
/**
 * @param {any} materials anciens matériaux lus d'une sauvegarde (non fiable)
 * @param {Readonly<Record<string, number>>} prices
 * @returns {number}
 */
export function legacyMaterialGold(materials, prices) {
  if (!materials || typeof materials !== 'object') return 0;
  let gold = 0;
  for (const [key, price] of Object.entries(prices)) {
    // Valeurs invalides (texte, infini, négatif) ignorées ; quantité plafonnée à un million.
    const n = Math.floor(Number(materials[key]));
    if (Number.isFinite(n) && n > 0) gold += Math.min(n, 1e6) * price;
  }
  return gold;
}
// Prix de vente au marchand : selon le niveau de l'objet et le multiplicateur de qualité (5 or au minimum).
/**
 * @param {import('../types.js').Item | null | undefined} item
 * @param {unknown} level
 * @returns {number}
 */
export function sellValue(item, level) {
  return Math.max(5, Math.round((6 + 7 * Math.max(1, Number(level) || 1)) * rarityInfo(item).mult));
}
// Prix de l'équipement vert du marchand, selon le niveau du héros : 150 + 20 × niveau (bien plus que la revente d'un
// objet, pour que l'achat reste un choix).
/**
 * @param {unknown} level
 * @returns {number}
 */
export function shopPriceAt(level) {
  return 150 + Math.round(Math.max(1, Number(level) || 1) * 20);
}
// Qualité de prestige tirée pour un butin (null : la qualité normale de la source). Un seul tirage : chaque qualité
// occupe sa part, de la plus rare à la plus courante, si bien que les chances affichées sont les chances réelles.
/**
 * @param {string | undefined} kind clé de PRESTIGE_DROPS (raidHeroic, arenaFinal, underground…)
 * @param {() => number} rng
 * @returns {string | null}
 */
export function rollPrestige(kind, rng) {
  const list = PRESTIGE_DROPS[kind ?? ''] || [];
  if (!list.length) return null;
  const roll = rng();
  let edge = 0;
  for (const [rarity, chance] of list) if (roll < (edge += chance)) return rarity;
  return null;
}
// Butin garanti d'un coffre de boss d'instance : récompense de l'instance (ou de la difficulté jouée), niveau tiré
// entre le niveau requis et le niveau de butin (niveau du héros dans un donjon des Tréfonds), puis qualité, avec sa
// chance de prestige. Les tirages se font dans cet ordre : niveau, puis prestige.
/**
 * @param {any} def instance (INSTANCE_DEFS)
 * @param {any} difficulty récompense de la difficulté jouée, pour une instance à difficultés (null sinon)
 * @param {number} heroLevel
 * @param {() => number} rng
 * @returns {{ level: number, rarity: string, origin: 'raid' | 'donjon' }}
 */
export function instanceLoot(def, difficulty, heroLevel, rng) {
  const reward = def.difficulties ? difficulty || def.difficulties.normal : def;
  const level = def.scaled
      ? clampLevel(heroLevel)
      : reward.level + Math.floor(rng() * (reward.dropLevel - reward.level + 1)),
    rarity = rollPrestige(reward.prestige, rng) || reward.rarity;
  return { level, rarity, origin: def.raid ? 'raid' : 'donjon' };
}
// Qualité de l'objet lâché par une source (SOURCE_REWARDS), ou null si elle ne lâche rien cette fois. Qualité
// garantie (rarity) : aucun tirage. Butin tiré : d'abord la chance d'un objet, puis la qualité selon les poids.
/**
 * @param {{ rarity?: string | null, chance?: number, rarities?: ReadonlyArray<readonly [string, number]> }} reward
 * @param {() => number} rng
 * @returns {string | null}
 */
export function sourceDrop(reward, rng) {
  if (!reward.rarities) return reward.rarity || null;
  if (rng() >= (reward.chance ?? 1)) return null;
  const total = reward.rarities.reduce((n, [, w]) => n + w, 0);
  let roll = rng() * total;
  for (const [rarity, weight] of reward.rarities) if ((roll -= weight) < 0) return rarity;
  return reward.rarities[reward.rarities.length - 1][0];
}
// Tirage entier entre lo et hi (bornes comprises).
/**
 * @param {number} lo
 * @param {number} hi
 * @param {() => number} rng
 */
const between = (lo, hi, rng) => lo + Math.floor(rng() * (hi - lo + 1));
// Bourse d'or d'un boss mondial, selon son niveau.
/**
 * @param {unknown} level
 * @param {() => number} rng
 * @returns {number}
 */
export function worldBossGold(level, rng) {
  const lv = Math.max(1, Number(level) || 1),
    lo = Math.round(WORLD_BOSS_GOLD.base + WORLD_BOSS_GOLD.perLevel * lv);
  return between(lo, Math.round(lo * WORLD_BOSS_GOLD.spread), rng);
}
// Bourse d'or du coffre de fin d'instance (donjon ou raid ; plus en héroïque).
/**
 * @param {boolean} raid
 * @param {boolean} heroic
 * @param {() => number} rng
 * @returns {number}
 */
export function instanceChestGold(raid, heroic, rng) {
  const [lo, hi] = raid ? INSTANCE_CHEST_GOLD.raid : INSTANCE_CHEST_GOLD.dungeon,
    k = heroic ? INSTANCE_CHEST_GOLD.heroic : 1;
  return between(Math.round(lo * k), Math.round(hi * k), rng);
}
// ---------------------------------------------------------------- Monnaie
// Une somme en cuivre découpée en or, argent et cuivre (les valeurs invalides ou négatives valent 0).
/**
 * @param {unknown} copper
 * @returns {{ gold: number, silver: number, copper: number }}
 */
export function splitCoins(copper) {
  const n = Math.max(0, Math.floor(Number(copper) || 0));
  return {
    gold: Math.floor(n / COPPER_PER_GOLD),
    silver: Math.floor((n % COPPER_PER_GOLD) / COPPER_PER_SILVER),
    copper: n % COPPER_PER_SILVER
  };
}
// Bourse d'un héros en cuivre : son or (entier) et sa petite monnaie (0 à 9 999 cuivre).
/**
 * @param {unknown} gold
 * @param {unknown} copper
 * @returns {number}
 */
export function walletCopper(gold, copper) {
  const g = Math.max(0, Math.floor(Number(gold) || 0)),
    c = Math.max(0, Math.floor(Number(copper) || 0));
  return g * COPPER_PER_GOLD + c;
}
// Une bourse en cuivre rangée comme le héros la garde : l'or entier, et le reste en petite monnaie.
/**
 * @param {number} total
 * @returns {{ gold: number, copper: number }}
 */
export function walletFrom(total) {
  const n = Math.max(0, Math.floor(Number(total) || 0));
  return { gold: Math.floor(n / COPPER_PER_GOLD), copper: n % COPPER_PER_GOLD };
}
// Pièces (en cuivre) lâchées par un monstre de son niveau ; kind : 'normal', 'elite', 'boss' ou 'worldBoss'.
/**
 * @param {unknown} level
 * @param {string} [kind]
 * @returns {number}
 */
export function mobCoins(level, kind = 'normal') {
  const lv = Math.max(1, Number(level) || 1),
    mult =
      kind === 'elite'
        ? MOB_COINS.elite
        : kind === 'boss'
          ? MOB_COINS.boss
          : kind === 'worldBoss'
            ? MOB_COINS.worldBoss
            : 1;
  return Math.round((MOB_COINS.base + MOB_COINS.perLevel * lv + MOB_COINS.perLevel2 * lv * lv) * mult);
}

// ---------------------------------------------------------------- Butin des monstres
// Tranche de butin (0 à LOOT_BANDS − 1) d'un monstre de ce niveau.
/**
 * @param {unknown} level
 * @returns {number}
 */
export function lootBand(level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  return Math.max(0, Math.min(LOOT_BANDS - 1, Math.floor((lv - 1) / LOOT_BAND_SIZE)));
}
// Tirage pondéré dans une liste [id, poids] (poids nuls ignorés) ; null si tout pèse 0.
/**
 * @param {ReadonlyArray<readonly [string, number]>} list
 * @param {() => number} rng
 * @returns {string | null}
 */
function weighted(list, rng) {
  const live = list.filter(([, w]) => w > 0),
    total = live.reduce((n, [, w]) => n + w, 0);
  if (!total) return null;
  let roll = rng() * total;
  for (const [id, w] of live) if ((roll -= w) < 0) return id;
  return live[live.length - 1][0];
}
// Gemme de raffinement tirée pour un monstre de ce niveau.
/**
 * @param {unknown} level
 * @param {() => number} rng
 * @returns {string}
 */
export function rollGem(level, rng) {
  const band = lootBand(level);
  return (
    weighted(
      Object.entries(REFINE_GEMS).map(([id, g]) => [id, g.weights[band] || 0]),
      rng
    ) || 'rubis'
  );
}
// Trésors à vendre que lâchent les monstres de cette tranche (ceux de PROF_TREASURES qui ont une tranche).
/**
 * @param {number} band
 * @returns {string[]}
 */
export function bandTreasures(band) {
  return Object.entries(PROF_TREASURES)
    .filter(([, t]) => /** @type {any} */ (t).band === band)
    .map(([id]) => id);
}
// Trésor à vendre tiré pour un monstre de ce niveau.
/**
 * @param {unknown} level
 * @param {() => number} rng
 * @returns {string | null}
 */
export function rollTreasure(level, rng) {
  const band = lootBand(level);
  return weighted(
    bandTreasures(band).map(id => [id, /** @type {any} */ (PROF_TREASURES)[id].weight]),
    rng
  );
}
// Butin d'un ennemi (hors pièces) : trésors et gemmes, selon sa sorte (MOB_LOOT) et son niveau.
/**
 * @param {{ treasure: number, treasures: number, gem: number, gems: number }} table
 * @param {unknown} level
 * @param {() => number} rng
 * @returns {{ treasure: Record<string, number>, gem: Record<string, number> }}
 */
export function mobLoot(table, level, rng) {
  /** @type {{ treasure: Record<string, number>, gem: Record<string, number> }} */
  const out = { treasure: {}, gem: {} };
  if (rng() < table.treasure)
    for (let i = 0; i < table.treasures; i++) {
      const id = rollTreasure(level, rng);
      if (id) out.treasure[id] = (out.treasure[id] || 0) + 1;
    }
  if (rng() < table.gem)
    for (let i = 0; i < table.gems; i++) {
      const id = rollGem(level, rng);
      out.gem[id] = (out.gem[id] || 0) + 1;
    }
  return out;
}

// ---------------------------------------------------------------- Raffinement
// Points de raffinement d'une pièce d'équipement convertie : selon sa qualité (rang 0 à 5) et son niveau.
/**
 * @param {number} rank
 * @param {unknown} level
 * @returns {number}
 */
export function refinePointsOf(rank, level) {
  const r = Math.max(0, Math.min(REFINE_GEAR_POINTS.length - 1, Math.floor(rank) || 0)),
    lv = Math.max(1, Math.min(60, Number(level) || 1));
  return Math.max(1, Math.round(REFINE_GEAR_POINTS[r] * (0.6 + lv / 50)));
}
// Points de raffinement de n gemmes.
/**
 * @param {string} id
 * @param {number} n
 * @returns {number}
 */
export function gemPoints(id, n) {
  const g = /** @type {any} */ (REFINE_GEMS)[id];
  return g ? g.points * Math.max(0, Math.floor(n) || 0) : 0;
}

// ---------------------------------------------------------------- Sacs
// Sacs portés valides : sacs connus, BAG_SLOTS au plus (le reste est ignoré).
/**
 * @param {unknown} raw
 * @returns {string[]}
 */
export function cleanBags(raw) {
  return (Array.isArray(raw) ? raw : [])
    .filter(id => typeof id === 'string' && Object.hasOwn(BAGS, id))
    .slice(0, BAG_SLOTS);
}
// Places de l'inventaire avec ces sacs.
/**
 * @param {unknown} bags
 * @returns {number}
 */
export function inventorySlots(bags) {
  return cleanBags(bags).reduce((n, id) => n + BAGS[id].slots, BAG_BASE);
}
// Sacs donnés à une ancienne sauvegarde, selon ses anciens agrandissements (0 à 9, 10 places chacun) : assez de Sacs
// de voyageur pour garder au moins sa place.
/**
 * @param {unknown} level
 * @returns {string[]}
 */
export function legacyBags(level) {
  const n = Math.floor(Number(level));
  const lv = Number.isFinite(n) ? Math.max(0, Math.min(BAG_LEGACY_MAX, n)) : 0,
    extra = lv * BAG_LEGACY_STEP;
  return Array.from(
    { length: Math.min(BAG_SLOTS, Math.ceil(extra / BAGS.voyageur.slots)) },
    () => 'voyageur'
  );
}
