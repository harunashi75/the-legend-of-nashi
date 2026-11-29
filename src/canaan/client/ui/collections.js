// @ts-check
// Collections (touche V), comme dans les grands MMO : tout ce que le héros collectionne, réuni dans une seule fenêtre
// à onglets. D’abord les Montures (mounts.js) et les onglets des extensions, puis la Garde-robe (wardrobe.js), le
// Bestiaire (achievements.js) et les Fouilles (digging.js). L'onglet choisi est gardé d'une ouverture à l'autre.
// Une extension ajoute ses onglets par collectionTabs() : [{ id, label, count, section() }] (voir extensions.js).
// game-core.js le démarre (CANAAN_COLLECTIONS.start) avec ce qu'il lit de la partie.
// Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).
import { SKINS } from '../../shared/data/skins.js';

/** @typedef {{ id: string, label: string, count?: string | number, section: () => string }} CollectionTab */

// Héros affiché, partie lancée, pause ; onglets des extensions, garde-robe, bestiaire et fouilles ; fenêtre ouverte,
// fermeture des fenêtres, info-bulle, affichage d'une fenêtre, en-tête et onglets communs.
const hooks = {
  /** @type {() => any} */
  hero: () => null,
  started: () => false,
  paused: () => false,
  /** @type {() => CollectionTab[]} */
  extensionTabs: () => [],
  wardrobeCount: () => 0,
  wardrobeSection: () => '',
  /** @type {(hero: any) => string | number} */
  bestiaryCount: () => 0,
  /** @type {(hero: any) => string} */
  bestiary: () => '',
  /** @type {(hero: any) => string} */
  digging: () => '',
  /** @type {(hero: any) => string} */
  diggingSignature: () => '',
  modalOpen: () => false,
  closePanels: () => {},
  hideTooltip: () => {},
  /** @type {(html: string) => void} */
  showPanel: () => {},
  /** @type {(title: string) => string} */
  head: title => title,
  /** @type {(action: string, current: string | null, tabs: any[][]) => string} */
  tabs: () => ''
};

/** @returns {CollectionTab[]} */
const own = () => [
  {
    id: 'wardrobe',
    label: '👗 Garde-robe',
    count: hooks.wardrobeCount() + ' / ' + SKINS.length,
    section: () => hooks.wardrobeSection()
  },
  {
    id: 'bestiary',
    label: '📖 Bestiaire',
    count: hooks.bestiaryCount(hooks.hero()),
    section: () =>
      '<div class="ach-scroll panel-scroll" data-keep-scroll="bestiary">' +
      hooks.bestiary(hooks.hero()) +
      '</div>'
  },
  {
    id: 'digging',
    label: '⟦tool_shovel⟧ Fouilles',
    section: () =>
      '<div class="ach-scroll panel-scroll" data-keep-scroll="digging">' +
      hooks.digging(hooks.hero()) +
      '</div>'
  }
];
const tabs = () => [...hooks.extensionTabs(), ...own()];
/** @type {string | null} onglet affiché (null : le premier) */
let tab = null;
const win = () => document.getElementById('window');
const isOpen = () => hooks.modalOpen() && win()?.dataset.canaanPanel === 'collections';
const current = () => (isOpen() ? tab : null);
// Ce qui change l'affichage sans clic (une apparence obtenue, une créature croisée, un trésor déterré…) : la
// fenêtre ouverte est redessinée quand cette empreinte change.
let shown = '';
const signature = () =>
  JSON.stringify([
    tab,
    tabs().map(t => t.count),
    tab === 'digging' ? hooks.diggingSignature(hooks.hero()) : ''
  ]);
function render() {
  const list = tabs();
  if (!list.some(t => t.id === tab)) tab = list[0].id;
  const at = /** @type {CollectionTab} */ (list.find(t => t.id === tab));
  hooks.hideTooltip();
  shown = signature();
  hooks.showPanel(
    '<div class="collections-panel panel-fill" data-panel-size="lg">' +
      hooks.head('⟦menu_collections⟧ Collections') +
      hooks.tabs(
        'collectionsTab',
        tab,
        list.map(t => [t.id, t.label, t.count])
      ) +
      '<div class="collections-body panel-fill" data-tab="' +
      tab +
      '">' +
      at.section() +
      '</div></div>'
  );
  const w = win();
  if (w) w.dataset.canaanPanel = 'collections';
}
// Ouvre (ou redessine) la fenêtre sur un onglet ; un onglet inconnu garde le précédent.
/** @param {string} [id] */
function open(id) {
  if (id && tabs().some(t => t.id === id)) tab = id;
  render();
}
// V : ouvre les collections, ou les referme si elles sont affichées.
function toggle() {
  if (!hooks.started() || hooks.paused()) return;
  if (hooks.modalOpen()) {
    const mine = isOpen();
    hooks.closePanels();
    if (mine) return;
  }
  render();
}
// Démarrage (une fois) : liens vers la partie, puis la fenêtre ouverte suit ce qui change sans clic.
let running = false;
/** @param {Partial<typeof hooks>} links */
function start(links) {
  Object.assign(hooks, links);
  if (running) return;
  running = true;
  setInterval(() => {
    if (hooks.started() && isOpen() && signature() !== shown) render();
  }, 500);
}
export const CANAAN_COLLECTIONS = Object.freeze({
  start,
  open,
  render,
  toggle,
  isOpen,
  current,
  tabs: () => tabs().map(t => t.id)
});
export { toggle as toggleCollections, open as canaanCollections };
