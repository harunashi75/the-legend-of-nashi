// @ts-check
// Équipement : équiper et retirer. L'arme vient de la classe (summons.js) : elle ne se retire ni ne se change.
// game-core.js lui branche ce qu'il lit de la partie (CANAAN_EQUIPMENT.connect).
// Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).
import {
  gearDisplayName,
  isBoundItem,
  itemLevel,
  rarityInfo,
  requiredLevel,
  weaponIcon
} from '../../shared/rules/items.js';
import { clampLevel, statBase } from '../../shared/rules/stats.js';
import { tt } from '../i18n/i18n.js';

// Partie en cours, héros de l'hôte ; statistiques, recalcul, capacité du sac, barre d'arme, fiche, sauvegarde ;
// annonce au héros, message, réseau, normalisation d'un objet, place dans le sac, marchand proche, info-bulle,
// vente, valeur de vente et fenêtre de confirmation (relus à chaque appel : un test peut les remplacer).
const hooks = {
  /** @type {() => any} */
  game: () => ({ mode: 'solo', hero: null, world: {} }),
  /** @type {() => any} */
  player: () => ({ mp: 0, mmp: 0 }),
  /** @type {(hero: any) => any} */
  stats: () => ({}),
  recompute: () => {},
  updateCapacity: () => {},
  refreshWeaponBar: () => {},
  refreshGearPanel: () => {},
  save: () => {},
  /** @type {(hero: any, text: string) => void} */
  notice: () => {},
  /** @type {(text: string) => void} */
  toast: () => {},
  /** @type {() => any} */
  net: () => ({ requestAction: () => false }),
  /** @type {(item: any) => any} */
  normalize: item => item,
  /** @type {(hero: any) => number} */
  bagUsed: () => 0,
  /** @type {(hero: any) => number} */
  bagLimit: () => 0,
  nearMerchant: () => false,
  hideTooltip: () => {},
  /** @type {(index: number) => void} */
  sellBagIndex: () => {},
  /** @type {(item: any) => number} */
  sellValue: () => 0,
  /** @type {(text: string, yes: () => boolean, options: Record<string, string>) => void} */
  confirm: () => {}
};
/** @param {Partial<typeof hooks>} links */
function connect(links) {
  Object.assign(hooks, links);
}
// Fin d'un changement : statistiques, mana conservé, barre d'arme et sauvegarde. Pour un invité en ligne,
// seuls ses PV et son mana maximum sont recalculés ; son application reçoit son nouveau sac de l'hôte.
function finishChange(
  /** @type {any} */ hero,
  /** @type {number} */ mana,
  /** @type {boolean} */ weaponChanged,
  refreshPanel = true
) {
  if (hero !== hooks.game().hero) {
    const p = hero.player,
      st = hooks.stats(hero),
      ratio = p.hp / (p.mhp || 1);
    p.mhp = st.maxHp;
    p.hp = Math.max(1, Math.min(p.mhp, Math.round(p.mhp * ratio)));
    if (st.maxMp) p.mmp = st.maxMp;
    p.mp = Math.min(p.mmp, mana);
    return;
  }
  hooks.recompute();
  hooks.player().mp = Math.min(hooks.player().mmp, mana);
  hooks.updateCapacity();
  if (weaponChanged) hooks.refreshWeaponBar();
  if (refreshPanel) hooks.refreshGearPanel();
  hooks.save();
}
// Arène : l'équipement se prépare avant la tentative.
function locked(/** @type {any} */ hero) {
  if (!hooks.game().world.instance?.arena) return false;
  hooks.notice(hero, '🔒 L’équipement se prépare avant d’entrer dans l’Arène.');
  return true;
}
// Un invité en ligne ne change rien chez lui : il demande à l'hôte, qui vérifie et renvoie son sac.
const remote = (/** @type {any} */ action) =>
  hooks.game().mode === 'guest' && hooks.net().requestAction(action);
// Un objet ne s'équipe qu'à partir de son niveau.
function tooHigh(/** @type {any} */ item, /** @type {any} */ hero) {
  const need = requiredLevel(item);
  if (need <= clampLevel(hero.level)) return false;
  hooks.notice(hero, '🔒 Niveau ' + need + ' requis pour ' + gearDisplayName(item) + '.');
  return true;
}
// Arme de classe : elle ne quitte jamais la main, et aucune autre arme ne s'équipe.
function boundLock(/** @type {any} */ hero, /** @type {string} */ slot) {
  if (slot !== 'weapon') return false;
  const pact = hero.equipment.weapon;
  hooks.notice(
    hero,
    pact
      ? weaponIcon(pact) +
          ' ' +
          tt('{nom} est l’arme de ta classe : aucune autre arme.', { nom: tt(gearDisplayName(pact)) })
      : tt('Ton arme vient de ta classe (T).')
  );
  return true;
}
// Emplacement où va un objet : le sien ; une bague va dans la bague demandée (ring ou ring2), sinon dans la
// première libre, sinon à la place de la première.
/**
 * @param {any} item
 * @param {any} [hero]
 * @param {string | null} [wanted]
 */
function equipSlotFor(item, hero = hooks.game().hero, wanted = null) {
  if (item?.slot !== 'ring') return item?.slot;
  if (wanted === 'ring' || wanted === 'ring2') return wanted;
  return hero.equipment.ring && !hero.equipment.ring2 ? 'ring2' : 'ring';
}
/**
 * @param {any} id
 * @param {any} [hero]
 * @param {string | null} [wanted]
 */
function equipItem(id, hero = hooks.game().hero, wanted = null) {
  if (
    hero === hooks.game().hero &&
    remote({ op: 'equip', id: String(id), ...(wanted ? { slot: wanted } : {}) })
  )
    return true;
  if (locked(hero)) return false;
  const index = hero.inventory.findIndex(/** @type {any} */ (/** @type {any} */ item) => item.id === id);
  if (index < 0) return false;
  const item = hero.inventory[index],
    slot = equipSlotFor(item, hero, wanted),
    mana = hero.player.mp,
    previous = hero.equipment[slot];
  hooks.normalize(item);
  if (boundLock(hero, item.slot) || tooHigh(item, hero)) return false;
  hero.inventory.splice(index, 1);
  if (previous) hero.inventory.splice(index, 0, previous);
  hero.equipment[slot] = item;
  finishChange(hero, mana, item.slot === 'weapon');
  return true;
}
function unequip(/** @type {string} */ slot, hero = hooks.game().hero) {
  if (hero === hooks.game().hero && remote({ op: 'unequip', slot })) return true;
  if (locked(hero)) return false;
  const item = hero.equipment[slot];
  if (!item || (slot === 'weapon' && boundLock(hero, slot))) return false;
  if (hero === hooks.game().hero) hooks.updateCapacity();
  if (hooks.bagUsed(hero) >= hooks.bagLimit(hero)) {
    hooks.notice(hero, '🎒 Sac plein ! Vends un objet au marchand.');
    return false;
  }
  const mana = hero.player.mp;
  hero.inventory.push(item);
  hero.equipment[slot] = null;
  finishChange(hero, mana, slot === 'weapon');
  return true;
}
// Action d'équipement d'un invité en ligne, déjà mise en forme par sanitizeAction : exécutée sur son héros.
function heroAction(/** @type {any} */ hero, /** @type {any} */ action) {
  if (!hero || !action) return false;
  if (action.op === 'equip') {
    const item = hero.inventory.find(
      /** @type {any} */ (/** @type {any} */ it) => String(it.id) === action.id
    );
    return !!item && equipItem(item.id, hero, action.slot || null);
  }
  if (action.op === 'unequip')
    return Object.hasOwn(hero.equipment, action.slot) && unequip(action.slot, hero);
  return false;
}
/**
 * @param {number} index
 * @param {any} id
 * @param {Event} [event]
 * @returns {boolean}
 */
function sellInventoryCell(index, id, event) {
  event?.stopPropagation();
  event?.preventDefault();
  const item = hooks.game().hero.inventory[index];
  if (!item || String(item.id) !== id) {
    hooks.toast('Sac modifié : rouvre-le avant de vendre.');
    return false;
  }
  if (!hooks.nearMerchant()) {
    hooks.toast('💰 Va voir un marchand pour vendre !');
    return false;
  }
  // Vente : l'objet doit toujours être à sa place (le sac a pu changer pendant la confirmation).
  const sell = () => {
    const now = hooks.game().hero.inventory[index];
    if (!now || String(now.id) !== id || !hooks.nearMerchant()) return false;
    hooks.hideTooltip();
    hooks.sellBagIndex(index);
    return true;
  };
  // Légendaire ou mieux : la fenêtre de confirmation du jeu demande d'abord.
  if (rarityInfo(item).mult >= rarityInfo({ rarity: 'Légendaire' }).mult) {
    hooks.confirm(
      'Vendre ' +
        gearDisplayName(item) +
        ' (' +
        item.rarity +
        ', niveau ' +
        itemLevel(item) +
        ') pour ' +
        hooks.sellValue(item) +
        ' or ?',
      sell,
      { title: '💰 Vendre un objet précieux', yes: 'Vendre', no: 'Garder' }
    );
    return false;
  }
  return sell();
}
export const CANAAN_EQUIPMENT = Object.freeze({
  connect,
  equip: equipItem,
  slotFor: equipSlotFor,
  unequip,
  heroAction
});
// Pièce portée à laquelle comparer un objet (info-bulles) : celle qu'il remplacerait.
const wornAgainst = (/** @type {any} */ item, hero = hooks.game().hero) =>
  item ? hero.equipment[equipSlotFor(item, hero)] || null : null;
// Pièce du sac meilleure que celle portée à sa place (repère ▲ du sac, pastille du bouton, conseil du guide) :
// portable dès maintenant et plus forte par son niveau et sa qualité, ou pour un emplacement vide. Une arme ne
// compte que du même type que celle en main (changer de type change les compétences), jamais à côté d'une arme liée.
function gearUpgrade(/** @type {any} */ item, hero = hooks.game().hero) {
  if (!item?.slot || requiredLevel(item) > clampLevel(hero.level)) return false;
  const worn = wornAgainst(item, hero);
  if (!worn) return true;
  if (item.slot === 'weapon' && (isBoundItem(worn) || worn.weaponType !== item.weaponType)) return false;
  return statBase(item.level ?? 1, item.rarity) > statBase(worn.level ?? 1, worn.rarity) + 1e-6;
}
export { equipItem, unequip, wornAgainst, gearUpgrade, sellInventoryCell };
