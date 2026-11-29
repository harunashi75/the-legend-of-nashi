// @ts-check
// Progression du personnage : niveau 1 à 60 et expérience (hero.level, hero.exp, sauvegardés).
// XP gagnée en combattant (monstres, élites, boss mondiaux, boss d'instance) et en terminant un donjon ou un raid ;
// les premiers niveaux vont très vite, puis la progression ralentit (shared/rules/stats.js : xpToNext).
// L'hôte décide : un invité reçoit son niveau et son XP dans son message privé.
// game-core.js lui branche ce qu'il lit de la partie (CANAAN_PROGRESSION.connect).
// Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).
import { MAX_LEVEL, XP_REWARDS } from '../../shared/data/stats.js';
import { addXp, bossXp, clampLevel, clearXp, mobXp, xpToNext } from '../../shared/rules/stats.js';
import { bossTier, canaanMobLevel } from './monster-scaling.js';

/** @typedef {any} CanaanHeroState */

// Taille d'une case, partie en cours, instances et difficulté de l'instance en cours ; texte flottant, annonce au
// héros, message du chat, bruitage, effet de sort ; arme de classe accordée au niveau, statistiques recalculées,
// emplacements de talents et sauvegarde différée.
const hooks = {
  tile: 48,
  /** @type {() => any} */
  game: () => ({ heroes: [], hero: null, world: {} }),
  /** @type {() => any[]} */
  instances: () => [],
  /** @type {() => any} */
  difficulty: () => null,
  /** @type {(x: number, y: number, text: string, color: string) => void} */
  float: () => {},
  /** @type {(hero: CanaanHeroState, text: string) => void} */
  notice: () => {},
  /** @type {(from: string, text: string) => void} */
  chat: () => {},
  /** @type {(name: string) => void} */
  cue: () => {},
  /** @type {(...args: any[]) => void} */
  fx: () => {},
  /** @type {(hero: CanaanHeroState) => void} */
  syncPact: () => {},
  /** @type {(hero: CanaanHeroState) => void} */
  recompute: () => {},
  /** @type {(hero: CanaanHeroState) => void} */
  onLevel: () => {},
  requestSave: () => {}
};

// Héros qui partagent une victoire : le vainqueur et ses alliés vivants à proximité (même instance ou même monde).
const SHARE = 18;
/**
 * @param {{ x: number, y: number }} at
 * @param {CanaanHeroState} killer
 * @returns {CanaanHeroState[]}
 */
function sharers(at, killer) {
  return hooks
    .game()
    .heroes.filter(
      (/** @type {CanaanHeroState} */ h) =>
        h === killer ||
        (!h.away && !h.player.dead && Math.hypot(h.player.x - at.x, h.player.y - at.y) < SHARE * hooks.tile)
    );
}
// Donne de l'XP à un héros ; une montée de niveau rend tous les PV et le mana et est annoncée.
/**
 * @param {CanaanHeroState} hero
 * @param {number} amount
 * @param {{ x: number, y: number } | null} [at] lieu du gain affiché
 */
function grantXp(hero, amount, at = null) {
  if (!hero || amount <= 0 || clampLevel(hero.level) >= MAX_LEVEL) return 0;
  const gained = addXp(hero, amount);
  if (at && hero === hooks.game().hero)
    hooks.float(at.x, at.y - 70, '+' + Math.round(amount) + ' XP', '#c9a6ff');
  if (gained) levelUp(hero);
  return gained;
}
/** @param {CanaanHeroState} hero */
function levelUp(hero) {
  // Arme de classe : elle prend le nouveau niveau (et Peu commun au niveau 10) avant le calcul des statistiques.
  hooks.syncPact(hero);
  hooks.recompute(hero);
  hero.player.hp = hero.player.mhp;
  hero.player.mp = hero.player.mmp;
  const text = '⭐ Niveau ' + hero.level + ' !' + (hero.level >= MAX_LEVEL ? ' Niveau maximum atteint.' : '');
  hooks.notice(hero, text);
  // Colonne de lumière dorée et spirale d'étoiles autour du héros (vue par tout le groupe).
  hooks.fx('levelUpGround', hero.player.x, hero.player.y + 6, 0, 44, 0, '#ffd76a', 2.6);
  hooks.fx('levelUp', hero.player.x, hero.player.y, 0, 44, 0, '#ffd76a', 2.6);
  if (hero === hooks.game().hero) {
    hooks.cue('levelup');
    hooks.chat('Système', text);
  }
  // Nouvel emplacement de talent aux niveaux 10, 20, 30 et 40.
  hooks.onLevel(hero);
  hooks.requestSave();
}
// XP d'une victoire, partagée par les héros présents : chacun selon son propre niveau (un héros bien plus fort que
// le monstre, le boss ou l'instance reçoit moins).
/**
 * @param {any} m
 * @param {CanaanHeroState} [killer]
 */
function killXp(m, killer = hooks.game().hero) {
  const game = hooks.game();
  if (!m || game.world.instance?.arena) return;
  const level = canaanMobLevel(m),
    heroes = sharers(m, killer);
  for (const hero of heroes) {
    const lv = clampLevel(hero.level),
      amount = m.worldBoss
        ? bossXp(level, 'world', lv)
        : m.boss
          ? bossXp(level, bossTier(m).raid ? 'raid' : 'dungeon', lv)
          : // Dans un donjon ou un raid, les monstres ordinaires rapportent moins (les boss et le coffre comptent).
            Math.round(mobXp(level, lv, !!m.elite) * (game.world.instance ? XP_REWARDS.trash : 1));
    grantXp(hero, amount, m);
  }
}
// Instance terminée (coffre du boss ouvert) : grosse récompense pour chaque héros du groupe.
/**
 * @param {number} index
 * @param {CanaanHeroState} hero
 */
function clearInstanceXp(index, hero) {
  const d = hooks.instances()[index];
  if (!d) return 0;
  const mode = hooks.difficulty(),
    level = hooks.game().world.instance?.scaledLevel || mode?.mobLevel || d.mobLevel || 1;
  return grantXp(hero, clearXp(level, !!d.raid, clampLevel(hero.level)), hero.player);
}
// Barre d'XP et niveau de l'affichage tête haute.
function hud() {
  const hero = hooks.game().hero,
    lv = clampLevel(hero.level),
    need = xpToNext(lv),
    bar = document.getElementById('xpb'),
    text = document.getElementById('xpt'),
    level = document.getElementById('plevel');
  if (level) level.textContent = 'Niv. ' + lv;
  if (bar) bar.style.width = (need ? Math.min(100, (100 * (hero.exp || 0)) / need) : 100) + '%';
  if (text) text.textContent = need ? (hero.exp || 0) + ' / ' + need + ' XP' : 'Niveau maximum';
}
export const CANAAN_PROGRESSION = Object.freeze({
  /** @param {Partial<typeof hooks>} links */
  connect(links) {
    Object.assign(hooks, links);
  },
  grantXp,
  killXp,
  clearInstanceXp,
  hud
});
export { killXp as canaanKillXp, grantXp as canaanGrantXp };
