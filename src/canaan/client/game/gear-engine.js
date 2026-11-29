// @ts-check
// THE LEGEND OF NASHI — GEAR/LOOT ENGINE UNIQUE (normalize + grant, sauvegarde différée).
// Tables de noms d'armes : source unique WEAPON_NAMES.
// Moteur des objets : normalisation, création, dépôt et conversion en points de raffinement si le sac est plein.
// game-core.js lui branche ce qu'il lit de la partie (CANAAN_GEAR_ENGINE.connect).
// Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).
import { CRAFT_WEAPONS, WEAPON_DEFINITIONS } from '../../shared/data/equipment.js';
import { applyItemName, isBoundItem, itemLevel, rarityInfo } from '../../shared/rules/items.js';
import { clampItemLevel, levelFromIlvl } from '../../shared/rules/stats.js';

/** @typedef {any} CanaanGearItem */

// Partie en cours, tirage au hasard, objet brut (world-entities.js), préparation des statistiques (stats.js),
// dépôt dans le sac (salvage.js), annonce du butin et sauvegarde différée.
const hooks = {
  /** @type {() => any} */
  game: () => ({ hero: null }),
  random: () => Math.random(),
  /** @type {(level: number, source: string, guaranteed: string | null, slot: string | null) => CanaanGearItem} */
  createRaw: () => null,
  /** @type {(item: CanaanGearItem) => CanaanGearItem} */
  prepare: item => item,
  /** @type {(hero: any, item: CanaanGearItem) => string} */
  deliver: () => 'bag',
  /** @type {(hero: any, text: string) => void} */
  notice: () => {},
  requestSave: () => {}
};

// Familles du butin et des marchands ; une arme liée (le Grimoire) garde aussi sa famille.
const WEAPONS = new Set(CRAFT_WEAPONS);
/**
 * @param {CanaanGearItem} item
 * @param {string} type
 */
const knownWeapon = (item, type) =>
  WEAPONS.has(type) || (isBoundItem(item) && Object.hasOwn(WEAPON_DEFINITIONS, type));
/** @param {CanaanGearItem} item */
function normalizeWeapon(item) {
  if (item.slot !== 'weapon') return;
  if (!knownWeapon(item, item.weaponType)) item.weaponType = 'sword';
}
// Normalisation unique : identité, qualité, niveau (1 à 63) et deux secondaires tirées une seule fois.
// Anciennes sauvegardes : l'iLvl devient un niveau (levelFromIlvl) et les points Ratings52 disparaissent.
/** @param {CanaanGearItem} item */
function normalizeItem(item) {
  if (!item || !item.slot) return item;
  // Ancien suffixe des récompenses de boss retiré du nom ; la provenance reste dans item.origin.
  if (typeof item.name === 'string') {
    const old = / — (Héritage du raid|Relique du donjon)$/.exec(item.name);
    if (old) {
      item.name = item.name.slice(0, old.index);
      if (!item.origin) item.origin = old[1] === 'Héritage du raid' ? 'raid' : 'donjon';
    }
  }
  if (!Number.isFinite(Number(item.level)) && Number.isFinite(Number(item.ilvl)))
    item.level = levelFromIlvl(item.ilvl);
  // Champs d'anciennes sauvegardes, dont l'enchantement (ench) de l'enchanteur, qui n'existe plus.
  for (const key of ['ilvl', 'ratings52', '_stats52', '_stats52Ilvl', 'upgrade', 'craftPassive', 'ench'])
    delete item[key];
  const originalType = item.weaponType,
    originalName = item.name;
  normalizeWeapon(item);
  // Une rareté absente ou inconnue devient Commun ; Héroïque devient Épique, Céleste devient Mythique.
  item.rarity = rarityInfo(item).name;
  item.level = itemLevel(item);
  const weapon = item.slot === 'weapon';
  // Les noms choisis sont des propriétés persistantes.
  if (weapon && knownWeapon(item, originalType)) item.weaponType = originalType;
  applyItemName(item);
  // Une arme de classe prend le nom de son palier (il change en grandissant).
  // Ancienne arme du butin (rendue en or au prochain accord de l'arme de classe) : elle garde son nom.
  if (weapon && !isBoundItem(item) && originalName && !/^Lame\s/.test(originalName)) item.name = originalName;
  hooks.prepare(item);
  return item;
}
// Crée un objet du niveau donné et le dépose dans l'inventaire du héros (l'hôte par défaut). Inventaire plein :
// rangé dans la sacoche de butin (Rare ou mieux) ou converti en points de raffinement (salvage.js) ; renvoie null
// s'il a été converti.
// guaranteed : qualité imposée ; sinon selon la source (monstre : Commun ou Peu commun).
/**
 * @param {number} level
 * @param {string} [source]
 * @param {string | null} [guaranteed]
 * @param {any} [hero]
 * @param {string | null} [slot]
 */
function giveGear(level, source = 'normal', guaranteed = null, hero = hooks.game().hero, slot = null) {
  // createRawGear fournit l'objet brut ; ce moteur le normalise puis le dépose (slot : pièce choisie).
  const item = hooks.createRaw(level, source, guaranteed, slot);
  if (!item) return item;
  item.level = clampItemLevel(level);
  // Sans qualité imposée : monstres et coffres donnent du Commun.
  if (!guaranteed)
    item.rarity = ['normal', 'chest', 'hidden_common'].includes(source) ? 'Commun' : rarityInfo(item).name;
  if (item.slot === 'weapon') {
    const types = [...WEAPONS];
    item.weaponType = types[Math.floor(hooks.random() * types.length)];
  }
  normalizeItem(item);
  const where = hooks.deliver(hero, item);
  if (where === 'points') return null;
  if (where === 'bag') hooks.notice(hero, '🎁 ' + item.rarity + ' niv. ' + item.level + ' : ' + item.name);
  // Sauvegarde différée : une seule écriture pour tout un butin, après les ajustements des appelants.
  hooks.requestSave();
  return item;
}
export const CANAAN_GEAR_ENGINE = Object.freeze({
  /** @param {Partial<typeof hooks>} links */
  connect(links) {
    Object.assign(hooks, links);
  },
  normalize: normalizeItem,
  grant: giveGear,
  weaponTypes: [...WEAPONS]
});
export { giveGear };
