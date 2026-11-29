// @ts-check
// Raccourcis clavier réglables (Paramètres → Clavier) : chaque action du jeu a deux touches au plus.
// Le jeu demande l'action d'une touche (actionOf) au lieu de comparer des lettres ; la manette envoie l'action
// elle-même, si bien qu'un changement de touche ne la dérègle jamais. Les flèches déplacent toujours le héros.
// Les touches choisies sont gardées dans les préférences de l'appareil ; les actions absentes reprennent leur défaut.
// Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).
import { tt } from '../i18n/i18n.js';
import { CANAAN_PREFERENCES } from '../preferences.js';

// Ce que le module reçoit de la partie au démarrage (start, appelé par game-core.js) : message à l'écran (toast)
// et actions des extensions présentes (déclarées avec leurs données : extensions.js).
/** @type {{ toast: (text: string) => void, extensionKeys: () => any[] }} */
const hooks = { toast: () => {}, extensionKeys: () => [] };
// [id, nom affiché, touches par défaut, groupe]. « house » : la touche ne sert qu'en décorant la maison.
/** @type {any[]} */
const BASE_ACTIONS = [
  ['moveUp', 'Avancer', ['w', 'z'], 'Déplacement'],
  ['moveDown', 'Reculer', ['s'], 'Déplacement'],
  ['moveLeft', 'Aller à gauche', ['a'], 'Déplacement'],
  ['moveRight', 'Aller à droite', ['d'], 'Déplacement'],
  ['dodge', 'Roulade', [' ', 'shift'], 'Déplacement'],
  ['mount', 'Monture', ['h'], 'Déplacement'],
  ['skill1', 'Compétence 1', ['1'], 'Combat'],
  ['skill2', 'Compétence 2', ['2'], 'Combat'],
  ['skill3', 'Compétence 3', ['3'], 'Combat'],
  ['skill4', 'Compétence 4', ['4'], 'Combat'],
  ['special', 'Sort de classe', ['f'], 'Combat'],
  ['quickSlot', 'Emplacement rapide (repas, potion)', ['5'], 'Combat'],
  ['interact', 'Interagir', ['e'], 'Combat'],
  ['talents', 'Classe et talents', ['t'], 'Menus'],
  ['inventory', 'Inventaire', ['i'], 'Menus'],
  ['character', 'Personnage', ['c'], 'Menus'],
  ['map', 'Carte du monde', ['m'], 'Menus'],
  ['group', 'Groupe', ['g'], 'Menus'],
  ['trade', 'Échange', ['j'], 'Menus'],
  ['professions', 'Métiers', ['p'], 'Menus'],
  ['journal', 'Journal de quêtes', ['l'], 'Menus'],
  ['achievements', 'Succès', ['y'], 'Menus'],
  // Identifiant « wardrobe » gardé : les touches déjà choisies dans les sauvegardes restent valables.
  ['wardrobe', 'Collections', ['v'], 'Menus'],
  ['chat', 'Écrire dans la discussion', ['enter'], 'Menus']
];
/** @type {{ id: string, name: string, defaults: string[], group: string, context: string, order: number }[]} */
let ACTIONS = [];
/** @type {Record<string, (typeof ACTIONS)[number]>} */
let BY_ID = {};
/** @type {readonly any[]} */
let PUBLIC_ACTIONS = Object.freeze([]);
// Actions du jeu, puis celles des extensions.
/** @param {any[]} extra */
function setActions(extra) {
  ACTIONS = [...BASE_ACTIONS, ...extra]
    .map(([id, name, defaults, group, context = 'game']) => ({ id, name, defaults, group, context }))
    // Une même situation regroupée à l'écran des Paramètres : l'ordre des groupes est celui de leur première action.
    .map((a, i, all) => ({ ...a, order: all.findIndex(b => b.group === a.group) * 100 + i }))
    .sort((a, b) => a.order - b.order);
  BY_ID = Object.fromEntries(ACTIONS.map(a => [a.id, a]));
  PUBLIC_ACTIONS = Object.freeze(
    ACTIONS.map(a => Object.freeze({ ...a, defaults: Object.freeze(a.defaults.slice()) }))
  );
}
const SLOTS = 2;
// Touches qu'on ne peut pas attribuer : Échap (pause, retour) et les flèches (toujours le déplacement).
const RESERVED = new Set(['escape', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'f11', 'f12', 'tab']);
/** @type {Record<string, string>} */
const NAMES = {
  ' ': 'Espace',
  shift: 'Maj',
  control: 'Ctrl',
  alt: 'Alt',
  altgraph: 'Alt Gr',
  meta: 'Méta',
  enter: 'Entrée',
  backspace: 'Retour',
  delete: 'Suppr',
  insert: 'Inser',
  home: 'Début',
  end: 'Fin',
  pageup: 'Pg préc.',
  pagedown: 'Pg suiv.',
  capslock: 'Verr. maj',
  contextmenu: 'Menu'
};
/** @type {Record<string, string[]>} */
let binds = {};
/** @type {Map<string, string>} */
let byKey = new Map();
/** @type {(() => void)[]} */
const listeners = [];

/** @param {unknown} key */
const norm = key => (typeof key === 'string' ? key.toLowerCase() : '');
function defaults() {
  return Object.fromEntries(ACTIONS.map(a => [a.id, padded(a.defaults)]));
}
/** @param {string[]} list */
function padded(list) {
  const out = list.slice(0, SLOTS);
  while (out.length < SLOTS) out.push('');
  return out;
}
function index() {
  const base = defaults();
  customized = ACTIONS.some(a => binds[a.id].join('|') !== base[a.id].join('|'));
  byKey = new Map();
  for (const a of ACTIONS) for (const k of binds[a.id]) if (k) byKey.set(a.context + ':' + k, a.id);
}
function load() {
  const saved = CANAAN_PREFERENCES.read('keybinds', {});
  binds = defaults();
  for (const a of ACTIONS) {
    const list = saved[a.id];
    if (Array.isArray(list) && list.every(k => typeof k === 'string' && !RESERVED.has(k)))
      binds[a.id] = padded(list.map(norm));
  }
  index();
}
function save() {
  CANAAN_PREFERENCES.write('keybinds', binds);
  index();
  for (const fn of listeners) fn();
}

// Action d'un événement clavier (ou d'une touche) : celle envoyée par la manette, sinon celle de la touche.
/**
 * @param {{ key?: string, canaanAction?: string } | string | null | undefined} eventOrKey Événement clavier (ou envoyé par la manette, avec canaanAction) ou touche.
 * @param {string} [context]
 * @returns {string | null}
 */
function actionOf(eventOrKey, context = 'game') {
  if (eventOrKey && typeof eventOrKey === 'object') {
    if (eventOrKey.canaanAction) return eventOrKey.canaanAction;
    eventOrKey = eventOrKey.key;
  }
  return byKey.get(context + ':' + norm(eventOrKey)) || null;
}
/** @type {(event: any, id: string) => boolean} */
const is = (event, id) => actionOf(event, BY_ID[id]?.context) === id;
/** @param {string} id */
const keysOf = id => (binds[id] || []).filter(Boolean);
/** @param {string} id */
const primary = id => keysOf(id)[0] || '';
// Une action est-elle tenue ? (lu dans la table des touches enfoncées du jeu)
/** @type {(pressed: Record<string, unknown>, id: string) => boolean} */
const held = (pressed, id) => keysOf(id).some(k => pressed[k]);
/** @param {unknown} key */
function label(key) {
  const k = norm(key);
  if (!k) return '—';
  // Noms des touches dans la langue du jeu (« touche|Retour » : Retour arrière, pas le bouton Retour).
  if (NAMES[k]) return tt(NAMES[k], null, 'touche');
  return k.length === 1 ? k.toUpperCase() : k.charAt(0).toUpperCase() + k.slice(1);
}
/** @param {string} id */
const labelOf = id => label(primary(id));
// Textes du jeu écrits avec la touche par défaut (« [E] Entrer », « touche T ») : l'étiquette de la touche choisie.
// null si la lettre n'est la touche par défaut d'aucune action ; customized() : au moins une touche a changé.
/** @param {unknown} key */
function fromDefault(key) {
  const k = norm(key);
  const action = ACTIONS.find(a => a.defaults[0] === k);
  return action ? labelOf(action.id) : null;
}
let customized = false;

// Attribuer une touche : si une autre action de la même situation l'utilise, les deux échangent leurs touches.
/**
 * @param {string} id
 * @param {number} slot
 * @param {string} key
 */
function bind(id, slot, key) {
  const action = BY_ID[id];
  const k = norm(key);
  if (!action || !(slot >= 0 && slot < SLOTS) || RESERVED.has(k)) return false;
  const old = binds[id][slot];
  for (const other of ACTIONS) {
    if (other.context !== action.context) continue;
    const list = binds[other.id];
    for (let s = 0; s < SLOTS; s++)
      if (list[s] === k && !(other.id === id && s === slot)) list[s] = other.id === id ? '' : old;
  }
  binds[id][slot] = k;
  save();
  return true;
}
/**
 * @param {string} id
 * @param {number} slot
 */
function clear(id, slot) {
  if (!BY_ID[id] || !(slot >= 0 && slot < SLOTS)) return false;
  binds[id][slot] = '';
  save();
  return true;
}
function reset() {
  binds = defaults();
  save();
}
/** @param {() => void} fn */
const onChange = fn => listeners.push(fn);

// ---------------------------------------------------------------- Écran des Paramètres (onglet Clavier)
/** @type {{ id: string, slot: number } | null} */
let listening = null;
/** @type {Record<string, string>} */
const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
/** @param {unknown} s */
const escapeHtml = s => String(s).replace(/[&<>"]/g, c => HTML_ESCAPES[c]);
function render() {
  const box = document.getElementById('setKeybinds');
  if (!box) return;
  let html = '',
    group = null;
  for (const a of ACTIONS) {
    if (a.group !== group) {
      if (group !== null) html += '</div>';
      group = a.group;
      html += '<h4>' + escapeHtml(group) + '</h4><div class="keybind-list">';
    }
    html +=
      '<div class="settings-row keybind-row"><span>' +
      escapeHtml(a.name) +
      '</span><div class="keybind-keys">';
    for (let s = 0; s < SLOTS; s++) {
      const wait = listening && listening.id === a.id && listening.slot === s;
      const k = binds[a.id][s];
      html +=
        '<button type="button" class="keybind' +
        (wait ? ' listening' : '') +
        (k ? '' : ' empty') +
        '" data-action="keybindCapture" data-bind="' +
        a.id +
        '" data-slot="' +
        s +
        '">' +
        (wait ? 'Appuie sur une touche…' : escapeHtml(k ? label(k) : '—')) +
        '</button>';
    }
    html += '</div></div>';
  }
  box.innerHTML = html + '</div>';
}
/**
 * @param {string} id
 * @param {number} slot
 */
function capture(id, slot) {
  if (!BY_ID[id]) return;
  listening = listening && listening.id === id && listening.slot === slot ? null : { id, slot };
  render();
}
function stopCapture() {
  if (!listening) return;
  listening = null;
  render();
}
function resetAll() {
  listening = null;
  reset();
  render();
  hooks.toast('⌨️ Touches par défaut rétablies.');
}

// ---------------------------------------------------------------- Étiquettes des touches dans l'interface
// Boutons des menus (data-action → action) et barre des compétences.
const MENU_BUTTONS = {
  toggleTalents: 'talents',
  toggleInventory: 'inventory',
  toggleCharacter: 'character',
  toggleMap: 'map',
  toggleGroup: 'group',
  toggleProfessions: 'professions',
  toggleJournal: 'journal',
  toggleAchievements: 'achievements',
  toggleCollections: 'wardrobe'
};
function refreshLabels() {
  for (const [action, id] of Object.entries(MENU_BUTTONS)) {
    const button = document.querySelector('#menuButtons [data-action="' + action + '"]');
    if (!button) continue;
    const text = labelOf(id);
    const tag = button.querySelector('.menu-shortcut');
    if (tag) tag.textContent = text;
    for (const attr of ['title', 'aria-label']) {
      const v = button.getAttribute(attr);
      if (v) button.setAttribute(attr, v.replace(/\(([^,)]*)(,[^)]*)?\)\s*$/, '(' + text + '$2)'));
    }
  }
  for (let i = 0; i < 4; i++) {
    const key = document.querySelector('#skills [data-skill="' + i + '"] .key');
    if (key) key.textContent = labelOf('skill' + (i + 1));
  }
  const special = document.querySelector('#specialSkill .key');
  if (special) special.textContent = labelOf('special');
}

// Mise en place (une seule fois) : actions, touches gardées, étiquettes de l'interface et écoute du clavier.
let running = false;
/** @param {typeof hooks} links */
function start(links) {
  if (running) return;
  running = true;
  Object.assign(hooks, links);
  setActions(hooks.extensionKeys());
  load();
  onChange(refreshLabels);
  refreshLabels();
  // Pendant l'attente d'une touche, elle est prise ici avant le jeu et les Paramètres :
  // Échap annule, Retour arrière ou Suppr vident la case.
  addEventListener(
    'keydown',
    e => {
      if (!listening) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.repeat) return;
      const k = norm(e.key);
      const { id, slot } = listening;
      listening = null;
      if (k === 'escape') return render();
      if (k === 'backspace' || k === 'delete') clear(id, slot);
      else if (RESERVED.has(k)) hooks.toast('Cette touche est réservée (Échap, flèches, Tab, F11, F12).');
      else bind(id, slot, k);
      render();
    },
    true
  );
  // Un clic ailleurs que sur une case annule l'attente.
  addEventListener(
    'mousedown',
    e => {
      if (listening && !(/** @type {Element} */ (e.target)?.closest?.('[data-action="keybindCapture"]')))
        stopCapture();
    },
    true
  );
}
export const CANAAN_KEYS = Object.freeze({
  get ACTIONS() {
    return PUBLIC_ACTIONS;
  },
  start,
  actionOf,
  is,
  keysOf,
  primary,
  held,
  label,
  labelOf,
  fromDefault,
  customized: () => customized,
  bind,
  clear,
  reset,
  onChange,
  render,
  refreshLabels,
  stopCapture,
  listening: () => (listening ? { ...listening } : null)
});
export { capture as keybindCapture };
export { resetAll as keybindReset };
