// @ts-check
// Règles des quêtes : récompenses d'XP, disponibilité, et état d'un héros vérifié (sauvegardes, réseau).
// Module partagé pur (shared/rules) : aucune dépendance au navigateur, au réseau ni aux autres couches.
import {
  QUESTS,
  SANCTUARIES,
  HEART_FLAGS,
  HEART_BONUS,
  SHELLS,
  SHELL_REWARDS,
  TRADE_CHAIN
} from '../data/quests.js';
import { GUILD_BOARD_SIZE, GUILD_RANKS, GUILD_REFRESH_MS } from '../data/guild.js';
import { QUEST_LEVELS, XP_FRONTIER, XP_REWARDS, ZONE_LEVELS, MAX_LEVEL } from '../data/stats.js';
import { clampLevel, penaltyGap, xpToNext, xpUnit } from './stats.js';

/**
 * Une étape : sa mécanique (k), son texte et les réglages propres à cette mécanique (voir shared/data/quests.js).
 * @typedef {{ k: string, text: string, n?: number, world?: readonly string[], [key: string]: any }} QuestStep
 * @typedef {{ gold?: number, item?: string, flags?: readonly string[], text: string, [key: string]: any }} QuestReward
 * @typedef {{ id: number, chapter: number, main: boolean, scaled?: boolean, title: string, npc: string, site: string,
 *   level: number, requires?: number | readonly number[], steps: readonly QuestStep[], reward: QuestReward,
 *   [key: string]: any }} Quest
 */
/**
 * État des quêtes d'un héros (sauvegardé dans heros.*.quetes).
 * @typedef {object} QuestState
 * @property {Record<number, { step: number, got: string[], n: number }>} active quêtes en cours : étape, objets trouvés
 *   et compte de l'étape (créatures vaincues, objets lâchés…)
 * @property {Record<number, number>} done quêtes terminées
 * @property {Record<string, boolean>} flags drapeaux d'histoire
 * @property {Record<number, number>} choices choix narratifs
 * @property {number | null} track quête suivie
 * @property {number} troc échanges du grand troc déjà faits (0 à TRADE_CHAIN.length)
 * @property {string[]} shells coquillages chantants trouvés
 * @property {number} paid paliers de coquillages déjà récompensés
 * @property {number} v version des étapes (QUEST_VERSION)
 * @property {GuildState} guild guilde : renommée et tableau des contrats
 */
/**
 * Guilde d'un héros (dans heros.*.quetes.guild).
 * @typedef {object} GuildState
 * @property {number} fame renommée réunie (le rang en découle)
 * @property {number} seed graine du héros pour tirer ses tableaux (0 : pas encore tirée)
 * @property {number} slot tableau affiché (quart d'heure depuis 1970)
 * @property {number} rank rang pour lequel ce tableau a été tiré
 * @property {number[]} board contrats affichés
 * @property {number[]} taken contrats du tableau déjà pris (on ne les reprend pas avant le prochain tableau)
 * @property {number} count contrats rendus en tout
 */

// Version des étapes : une quête en cours d'une version plus ancienne reprend à sa première étape (les quêtes finies et
// leurs récompenses ne changent pas).
export const QUEST_VERSION = 2;
/** @type {readonly Quest[]} */
const ALL = /** @type {any} */ (QUESTS);
/** @type {(id: number) => Quest | null} */
export const questById = id => ALL.find(q => q.id === id) || null;
// Niveau d'une quête pour un héros : le sien pour une quête à tout niveau (Interlude), sinon le niveau conseillé.
/** @type {(quest: Quest | null | undefined, heroLevel?: number) => number} */
export const questLevel = (quest, heroLevel = 1) => clampLevel(quest?.scaled ? heroLevel : quest?.level);
// Type d'une quête : 'main' (histoire), 'side' (secondaire de région), 'explore' (exploration), 'contract' (guilde)
// ou 'interlude' (Tréfonds, à tout niveau).
/** @type {(quest: Quest | null | undefined) => 'main' | 'side' | 'explore' | 'contract' | 'interlude'} */
export const questType = quest =>
  quest?.contract
    ? 'contract'
    : quest?.scaled
      ? 'interlude'
      : quest?.main
        ? 'main'
        : quest?.explore
          ? 'explore'
          : 'side';
// Quêtes de l'histoire, dans l'ordre des chapitres et de leurs fichiers (sans l'Interlude, à tout niveau).
const STORY = ALL.filter(q => q.main && !q.scaled).sort((a, b) => a.chapter - b.chapter);
/** @type {readonly Quest[]} */
export const STORY_QUESTS = Object.freeze(STORY);
// Rang d'une quête dans l'histoire (0 pour la première), ou -1.
/** @type {(quest: Quest | null | undefined) => number} */
export const storyIndex = quest => (quest ? STORY.indexOf(quest) : -1);
// Niveau requis pour accepter une quête de région : son niveau − QUEST_LEVELS.minGap (ou `min`) ; 1 pour les quêtes
// à tout niveau (Interlude, contrats).
/** @type {(quest: Quest | null | undefined) => number} */
export const questMinLevel = quest =>
  !quest || quest.scaled || quest.contract
    ? 1
    : clampLevel(quest.min ?? Math.max(1, (quest.level || 1) - QUEST_LEVELS.minGap));
// Frontière d'histoire : niveau maximum de la zone du chapitre en cours (prochaine quête de l'histoire pas encore
// faite) ; histoire finie (ou état inconnu) : niveau maximum.
/**
 * @param {{ done?: Record<number, number> } | null | undefined} st
 * @returns {number}
 */
export function storyFrontier(st) {
  const done = st?.done;
  if (!done) return MAX_LEVEL;
  const next = STORY.find(q => !done[q.id]);
  return next ? (ZONE_LEVELS[next.chapter] || ZONE_LEVELS[ZONE_LEVELS.length - 1])[1] : MAX_LEVEL;
}
// Frein d'histoire (XP_FRONTIER) : −15 % par niveau au-delà de la frontière, jusqu'à 25 %.
/** @type {(heroLevel: number, frontier: number) => number} */
export const frontierFactor = (heroLevel, frontier) => {
  const over = clampLevel(heroLevel) - frontier;
  return over <= 0 ? 1 : Math.max(XP_FRONTIER.floor, 1 - XP_FRONTIER.step * over);
};
// Unités d'XP d'une quête de région, selon son type (XP_REWARDS.zone).
const ZONE_XP = /** @type {Record<string, number>} */ (XP_REWARDS.zone);
// XP d'une quête, en unités (XP_REWARDS) — les quêtes sont la principale source d'XP :
//  - quête de région (histoire, secondaire, exploration) : à son niveau, moins si le héros l'a dépassé (rien à 10
//    niveaux de plus) ;
//  - contrat de guilde et Interlude : au niveau du héros, freinés s'il a dépassé la zone de son chapitre (st : état
//    des quêtes du héros) ;
//  - jamais plus d'un niveau entier d'un coup (questCap).
/**
 * @param {Quest | null | undefined} quest
 * @param {number} [heroLevel] niveau du héros
 * @param {{ done?: Record<number, number> } | null} [st] état des quêtes du héros (frein d'histoire)
 * @returns {number}
 */
export function questXp(quest, heroLevel = 1, st = null) {
  if (!quest) return 0;
  const hero = clampLevel(heroLevel),
    level = questLevel(quest, hero),
    rank = contractRank(quest);
  let amount;
  if (rank || quest.scaled)
    amount =
      xpUnit(level) *
      (rank ? XP_REWARDS.contract * (rank.xpRate || 1) : XP_REWARDS.interlude) *
      frontierFactor(hero, storyFrontier(st));
  else amount = xpUnit(level) * (ZONE_XP[questType(quest)] || 0) * penaltyGap(level, hero);
  return Math.round(Math.min(amount, xpToNext(hero) * XP_REWARDS.questCap || amount));
}
// Or d'une quête : à tout niveau, il suit le héros ; une quête de région donne celui de sa récompense, sinon celui de
// son type et de son niveau (QUEST_LEVELS.gold).
/** @type {(quest: Quest | null | undefined, heroLevel?: number) => number} */
export const questGold = (quest, heroLevel = 1) => {
  if (!quest) return 0;
  if (quest.scaled)
    return Math.round(
      ((quest.main ? 50 : 35) + (quest.main ? 9 : 7) * questLevel(quest, heroLevel)) *
        (contractRank(quest)?.gold || 1)
    );
  if (quest.reward.gold !== undefined) return quest.reward.gold;
  const g = /** @type {Record<string, { base: number, perLevel: number }>} */ (QUEST_LEVELS.gold)[
    questType(quest)
  ];
  return g ? Math.round(g.base + g.perLevel * (quest.level || 1)) : 0;
};

// ---------------------------------------------------------------- Guilde
// Rang d'un contrat (GUILD_RANKS), ou null pour une quête de l'histoire.
/** @type {(quest: Quest | null | undefined) => typeof GUILD_RANKS[number] | null} */
export const contractRank = quest =>
  (quest?.contract && GUILD_RANKS.find(r => r.id === quest.contract)) || null;
/** @type {(quest: Quest | null | undefined) => boolean} */
export const isContract = quest => !!quest?.contract;
// Rang (indice dans GUILD_RANKS) atteint avec cette renommée.
/** @type {(fame: number) => number} */
export const guildRankIndex = fame => {
  let i = 0;
  while (i + 1 < GUILD_RANKS.length && fame >= GUILD_RANKS[i + 1].fame) i++;
  return i;
};
// Renommée d'un contrat rendu.
/** @type {(quest: Quest | null | undefined) => number} */
export const contractFame = quest => contractRank(quest)?.gain || 0;
// Quart d'heure en cours : tous les tableaux changent ensemble.
/** @type {(now: number) => number} */
export const guildSlot = now => Math.floor(now / GUILD_REFRESH_MS);
// Millisecondes avant le prochain tableau.
/** @type {(now: number) => number} */
export const guildRefreshIn = now => GUILD_REFRESH_MS - (now % GUILD_REFRESH_MS);
// Un contrat peut être affiché pour ce niveau : une demande d'habitant à portée de sa région (au plus trois niveaux
// au-dessus du héros) ; un avis à partir de son niveau minimum (raids, boss mondiaux).
/** @type {(quest: Quest, heroLevel: number) => boolean} */
export const contractFits = (quest, heroLevel) =>
  (quest.level || 1) <= heroLevel + 3 && (quest.min || 0) <= heroLevel;
// Petit mélange déterministe (même tableau chez l'hôte et chez l'invité).
/** @type {(a: number, b: number, c: number) => number} */
const mix = (a, b, c) => {
  let h = (a ^ Math.imul(b, 0x9e3779b1) ^ Math.imul(c, 0x85ebca77)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return (h ^ (h >>> 15)) >>> 0;
};
// Tableau d'un héros : trois contrats de son rang qui lui conviennent, tirés avec sa graine et le quart d'heure ; s'il
// en manque, ceux des rangs en dessous (du plus proche au plus lointain). Un contrat qui suit un moment de l'histoire
// (requires) n'est affiché qu'une fois ce moment passé (done : quêtes finies du héros).
/**
 * @param {number} seed
 * @param {number} slot
 * @param {number} rank indice du rang
 * @param {number} heroLevel
 * @param {Record<number, number>} [done]
 * @returns {number[]}
 */
export function drawBoard(seed, slot, rank, heroLevel, done = {}) {
  const out = [];
  const ready = (/** @type {Quest} */ q) =>
    (q.requires === undefined ? [] : [q.requires].flat()).every(id => done[id]);
  for (let r = rank; r >= 0 && out.length < GUILD_BOARD_SIZE; r--) {
    const pool = ALL.filter(
      q => q.contract === GUILD_RANKS[r].id && contractFits(q, heroLevel) && ready(q)
    ).sort((a, b) => mix(seed, slot, a.id) - mix(seed, slot, b.id));
    for (const q of pool) if (out.length < GUILD_BOARD_SIZE) out.push(q.id);
  }
  return out;
}
// Tableau à jour pour ce héros (nouveau quart d'heure ou nouveau rang : nouveau tableau). Renvoie vrai s'il a changé.
/**
 * @param {QuestState} state
 * @param {number} heroLevel
 * @param {number} now
 * @returns {boolean}
 */
export function refreshBoard(state, heroLevel, now) {
  const g = state.guild,
    slot = guildSlot(now),
    rank = guildRankIndex(g.fame);
  if (g.slot === slot && g.rank === rank && g.board.length) return false;
  if (!g.seed) g.seed = 1 + Math.floor(Math.random() * 2147483646);
  g.board = drawBoard(g.seed, slot, rank, clampLevel(heroLevel), state.done);
  g.taken = g.slot === slot ? g.taken.filter(id => g.board.includes(id)) : [];
  g.slot = slot;
  g.rank = rank;
  return true;
}
// Contrat en cours (un seul à la fois), ou null.
/** @type {(state: QuestState) => Quest | null} */
export const activeContract = state => {
  const id = Object.keys(state.active)
    .map(Number)
    .find(id => isContract(questById(id)));
  return id === undefined ? null : questById(id);
};
// Le héros peut prendre ce contrat du tableau : il y est affiché, pas encore pris, et aucun autre n'est en cours.
/** @type {(state: QuestState, quest: Quest | null | undefined) => boolean} */
export const canTakeContract = (state, quest) =>
  !!quest &&
  isContract(quest) &&
  state.guild.board.includes(quest.id) &&
  !state.guild.taken.includes(quest.id) &&
  !activeContract(state);
// Guilde vérifiée (sauvegarde, réseau).
/** @type {(raw: any) => GuildState} */
export function sanitizeGuild(raw) {
  const r = raw && typeof raw === 'object' ? raw : {},
    ids = /** @param {unknown} a */ a =>
      Array.isArray(a)
        ? [
            ...new Set(
              a.filter(id => Number.isInteger(id) && isContract(questById(/** @type {number} */ (id))))
            )
          ]
            .slice(0, GUILD_BOARD_SIZE)
            .map(Number)
        : [],
    int = /** @param {unknown} v @param {number} max */ (v, max) =>
      Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(/** @type {number} */ (v)))) : 0;
  return {
    fame: int(r.fame, 1e7),
    // 0 : pas encore tirée (refreshBoard la tire au premier tableau).
    seed: Number.isInteger(r.seed) && r.seed > 0 ? r.seed % 2147483647 : 0,
    slot: int(r.slot, 1e9),
    rank: Number.isInteger(r.rank) ? Math.max(-1, Math.min(GUILD_RANKS.length - 1, r.rank)) : -1,
    board: ids(r.board),
    taken: ids(r.taken),
    count: int(r.count, 1e7)
  };
}
// Drapeaux d'histoire connus (récompenses et lieux débloqués).
const FLAGS = new Set([
  ...ALL.flatMap(q => q.reward.flags || []),
  ...SANCTUARIES.map(s => 'visit_' + s.id),
  ...HEART_FLAGS
]);
const SHELL_IDS = new Set(SHELLS.map(s => s.id));
// État de quêtes d'un héros, vérifié : quêtes actives (étape et données), terminées, drapeaux,
// choix narratifs, quête suivie.
/**
 * @param {any} raw état lu d'une sauvegarde ou du réseau (non fiable : chaque champ est vérifié)
 * @returns {QuestState}
 */
export function sanitizeQuests(raw) {
  const r = raw && typeof raw === 'object' ? raw : {},
    /** @type {QuestState} */ out = {
      active: {},
      done: {},
      flags: {},
      choices: {},
      track: null,
      troc: 0,
      shells: [],
      paid: 0,
      v: QUEST_VERSION,
      guild: sanitizeGuild(r.guild)
    };
  if (r.done && typeof r.done === 'object')
    for (const [k, v] of Object.entries(r.done))
      if (questById(Number(k))) out.done[Number(k)] = Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 1;
  if (r.active && typeof r.active === 'object')
    for (const [k, v] of Object.entries(r.active)) {
      const q = questById(Number(k));
      if (!q || out.done[q.id] || !v || typeof v !== 'object') continue;
      const step =
          r.v === QUEST_VERSION ? Math.max(0, Math.min(q.steps.length, Math.floor(Number(v.step) || 0))) : 0,
        n = r.v === QUEST_VERSION ? Math.max(0, Math.min(99, Math.floor(Number(v.n) || 0))) : 0,
        got =
          r.v === QUEST_VERSION && Array.isArray(v.got)
            ? [
                ...new Set(
                  v.got.filter(/** @param {unknown} x */ x => typeof x === 'string' && x.length <= 24)
                )
              ].slice(0, 12)
            : [];
      out.active[q.id] = { step, got, n };
    }
  if (r.flags && typeof r.flags === 'object')
    for (const k of Object.keys(r.flags)) if (FLAGS.has(k) && r.flags[k]) out.flags[k] = true;
  // Une quête finie l'est avec tout ce qu'elle demandait (aventure d'avant la refonte de l'histoire : les nouvelles
  // quêtes placées avant une quête déjà faite comptent comme faites, avec leurs drapeaux).
  const stamp = Object.values(out.done)[0] || 1;
  /** @type {(q: Quest | null) => void} */
  const settle = q => {
    for (const id of q?.requires === undefined ? [] : [q.requires].flat()) {
      const before = questById(/** @type {number} */ (id));
      if (!before || out.done[before.id]) continue;
      out.done[before.id] = stamp;
      delete out.active[before.id];
      for (const f of before.reward.flags || []) out.flags[f] = true;
      settle(before);
    }
  };
  for (const id of Object.keys(out.done)) settle(questById(Number(id)));
  if (r.choices && typeof r.choices === 'object')
    for (const [k, v] of Object.entries(r.choices))
      if (questById(Number(k)) && Number.isInteger(v) && v >= 0 && v < 8) out.choices[Number(k)] = v;
  if (questById(Number(r.track)) && (out.active[Number(r.track)] || false)) out.track = Number(r.track);
  if (Number.isInteger(r.troc)) out.troc = Math.max(0, Math.min(TRADE_CHAIN.length, r.troc));
  if (Array.isArray(r.shells))
    out.shells = [
      ...new Set(r.shells.filter(/** @param {unknown} x */ x => typeof x === 'string' && SHELL_IDS.has(x)))
    ];
  if (Number.isInteger(r.paid)) out.paid = Math.max(0, Math.min(SHELL_REWARDS.length, r.paid));
  return out;
}
// Une quête peut commencer : pas déjà active ni terminée, et (principale) la précédente de l'histoire est faite.
/**
 * @param {QuestState} state
 * @param {Quest | null | undefined} quest
 * @param {number} [heroLevel]
 * @returns {boolean}
 */
// Un contrat ne se prend qu'au tableau de la guilde (canTakeContract). heroLevel : niveau du héros (niveau requis).
export function canStart(state, quest, heroLevel = MAX_LEVEL) {
  if (!quest || isContract(quest) || state.active[quest.id] || state.done[quest.id]) return false;
  return !missingQuest(state, quest) && clampLevel(heroLevel) >= questMinLevel(quest);
}
// Quête à finir avant celle-ci (la première qui manque), ou null.
/** @type {(state: QuestState, quest: Quest | null | undefined) => Quest | null} */
export function missingQuest(state, quest) {
  const need = quest?.requires === undefined ? [] : [quest.requires].flat();
  const id = need.find(id => !state.done[/** @type {number} */ (id)]);
  return id === undefined ? null : questById(/** @type {number} */ (id));
}
// Toutes les étapes faites : il reste à revenir voir le PNJ.
/** @type {(state: QuestState, quest: Quest) => boolean} */
export const questReady = (state, quest) =>
  !!state.active[quest.id] && state.active[quest.id].step >= quest.steps.length;
// Nombre d'étoiles du Cœur retrouvées (drapeaux star1…star6).
/** @type {(state: QuestState) => number} */
export const starCount = state => [1, 2, 3, 4, 5, 6].filter(n => state.flags['star' + n]).length;
// Cœurs d'Aurore réunis (gardiens vaincus, paliers de coquillages) et bonus de PV max qu'ils donnent (fraction).
/** @type {(state: QuestState) => number} */
export const heartCount = state => HEART_FLAGS.filter(f => state.flags[f]).length;
/** @type {(state: QuestState) => number} */
export const heartBonus = state => heartCount(state) * HEART_BONUS;
// Paliers de coquillages atteints mais pas encore récompensés.
/** @type {(state: QuestState) => typeof SHELL_REWARDS[number][]} */
export const shellRewardsDue = state =>
  SHELL_REWARDS.slice(state.paid).filter(r => state.shells.length >= r.n);
// Objet du grand troc tenu par le héros (le dernier reçu), ou null.
/** @type {(state: QuestState) => typeof TRADE_CHAIN[number]['gives'] | null} */
export const tradeItem = state => (state.troc > 0 ? TRADE_CHAIN[state.troc - 1].gives : null);
