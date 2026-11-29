// @ts-check
// Carte (touche M) : la grande carte à gauche, et à droite la légende puis la liste des lieux.
// Sur l'île : les six biomes, leur plage de niveaux, leurs donjons et raids ; en donjon : l'instance et ses ennemis.
// Un lieu cliqué dans la liste centre la carte dessus ; survolé, il est entouré sur la carte.
// game-core.js lui branche ce qu'il lit de la partie (CANAAN_MAP_PANEL.connect).
// Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).
import { ZONE_LEVELS } from '../../shared/data/stats.js';

// Taille d'une case, partie en cours, héros de l'hôte, zones de l'île et zone d'une case, instances, camp de départ,
// nom de la zone actuelle, Tréfonds ; carte (world-map.js) et panneau des Tréfonds ; fenêtres et échappement HTML.
const hooks = {
  tile: 48,
  /** @type {() => any} */
  game: () => ({ world: {} }),
  /** @type {() => { x: number, y: number }} */
  player: () => ({ x: 0, y: 0 }),
  /** @type {() => any[]} */
  zones: () => [],
  /** @type {(tx: number, ty: number) => any} */
  regionAt: () => null,
  /** @type {() => any[]} */
  instances: () => [],
  /** @type {() => { x: number, y: number, name: string }} */
  camp: () => ({ x: 0, y: 0, name: '' }),
  zoneName: () => '',
  inUnder: () => false,
  underPanel: () => '',
  /** @type {() => any} */
  map: () => ({ frame: () => '', legend: () => '', groundColor: () => '', open: () => {} }),
  modalOpen: () => false,
  closePanels: () => {},
  /** @type {(html: string) => void} */
  showPanel: () => {},
  /** @type {(text: unknown) => string} */
  escape: text => String(text)
};
// Plage de niveaux des monstres d'un biome (ZONE_LEVELS).
/** @param {number} biome */
function biomeLevelRange(biome) {
  const [lo, hi] = ZONE_LEVELS[biome];
  return lo === hi ? 'Niveau ' + lo : 'Niveaux ' + lo + '–' + hi;
}
/**
 * @param {number} x
 * @param {number} y
 */
const focusAttrs = (x, y) =>
  ' data-action="mapFocus" data-x="' + Math.round(x) + '" data-y="' + Math.round(y) + '"';
/**
 * @param {any} d
 * @param {number} j
 */
function instanceLine(d, j) {
  return (
    '<button class="entry map-place" data-map-instance="' +
    j +
    '"' +
    focusAttrs(d.x, d.y) +
    '><span class="' +
    (d.raid ? 'map-raid' : 'map-dungeon') +
    '">' +
    (d.raid ? 'Raid' : 'Donjon') +
    '</span> <span class="map-place-name">' +
    hooks.escape(d.name) +
    '</span> <b class="map-ilvl">Niv. ' +
    (d.difficulties
      ? Object.values(d.difficulties)
          .map(mode => mode.level)
          .join(' / ')
      : d.level) +
    '</b></button>'
  );
}
// En-tête : titre, et où se trouve le héros.
/** @param {string} title */
function head(title) {
  return (
    '<div class="map-head"><h2>🗺️ ' +
    title +
    '</h2><div class="map-here">📍 <span>Vous êtes ici</span> · <b>' +
    hooks.escape(hooks.zoneName()) +
    '</b></div></div>'
  );
}
/** @param {string} side */
function layout(side) {
  return (
    '<div class="map-instance-layout"><div class="map-main">' +
    hooks.map().frame() +
    '</div><div class="map-instance-list">' +
    side +
    '</div></div>'
  );
}
// En donjon ou en raid : le plan de l'instance, ses monstres et son boss.
function instancePanel() {
  const d = hooks.instances()[hooks.game().world.instance.index],
    foes = hooks.game().world.monsters.filter((/** @type {any} */ m) => m.hp > 0),
    boss = foes.find((/** @type {any} */ m) => m.boss);
  return (
    head(hooks.escape(d.name)) +
    layout(
      hooks.map().legend([
        ['me', 'Vous'],
        ['ally', 'Alliés'],
        ['mob', 'Monstres'],
        ['mob', 'Élites', { elite: true }],
        ['bossmob', 'Boss']
      ]) +
        '<section class="island-section"><h4>' +
        (d.raid ? 'Raid' : 'Donjon') +
        '</h4><div class="entry">Ennemis restants : <b>' +
        foes.length +
        '</b></div><div class="entry">' +
        (boss
          ? '👑 ' + hooks.escape(boss.t) + ' vous attend.'
          : hooks.game().world.instance.cleared
            ? '✅ Instance terminée : ouvre le coffre puis ressors.'
            : '👑 Le boss apparaîtra quand la salle sera vide.') +
        '</div></section>'
    )
  );
}
function islandPanel() {
  const here = hooks.regionAt(hooks.player().x / hooks.tile, hooks.player().y / hooks.tile);
  // Une terre d'extension fermée (absente de ce build) n'est pas listée : seul le nuage de la carte la montre.
  const regions = hooks
    .zones()
    .map((z, i) => {
      if (z.locked) return '';
      const lines = hooks
        .instances()
        .map((d, j) => ({ d, j }))
        .filter(v => v.d.biome === i && !v.d.under)
        .map(({ d, j }) => instanceLine(d, j))
        .join('');
      return (
        '<section class="island-section' +
        (z === here ? ' here' : '') +
        '" style="--biome:' +
        hooks.map().groundColor(z.t) +
        '"><button class="map-region"' +
        focusAttrs(z.x, z.y) +
        '><span class="map-swatch"></span><span class="map-region-name">' +
        hooks.escape(z.name) +
        '</span><span class="map-levels">' +
        biomeLevelRange(i) +
        '</span></button>' +
        (z === here ? '<div class="map-here-tag">📍 Vous êtes ici</div>' : '') +
        (i === 0
          ? '<button class="entry map-place"' +
            focusAttrs(hooks.camp().x, hooks.camp().y) +
            '><span class="map-camp">Camp</span> <span class="map-place-name">' +
            hooks.escape(hooks.camp().name) +
            '</span> <b class="map-safe">zone sûre</b></button>'
          : '') +
        lines +
        '</section>'
      );
    })
    .join('');
  return (
    head('Canaan — L’île et ses six biomes') +
    layout(
      hooks.map().legend([
        ['me', 'Vous'],
        ['camp', 'Camp'],
        ['refuge', 'Refuges'],
        ['portal', 'Donjons'],
        ['portal', 'Raids', { raid: true }],
        ['arena', 'Arène'],
        ['boss', 'Boss mondiaux'],
        ['quest', 'Quête à prendre', { mark: '!' }],
        ['quest', 'Quête à rendre', { mark: '?' }],
        ['target', 'Objectif suivi'],
        ['shop', 'Marchands'],
        ['stairs', 'Entrées des Tréfonds'],
        ['chest', 'Coffres révélés'],
        ['ally', 'Alliés']
      ]) +
        '<h3 class="map-list-title">🧭 Biomes, donjons et raids</h3><p class="muted">Clique un lieu pour le voir sur la carte.</p>' +
        regions
    )
  );
}
function toggleMap() {
  if (hooks.modalOpen()) {
    hooks.closePanels();
    return;
  }
  if (hooks.game().world.instance && !hooks.game().world.instance.arena) hooks.showPanel(instancePanel());
  // Les Tréfonds : leurs quatre biomes, donjons et boss.
  else if (hooks.inUnder()) hooks.showPanel(hooks.underPanel());
  else hooks.showPanel(islandPanel());
  hooks.map().open();
}
export const CANAAN_MAP_PANEL = Object.freeze({
  /** @param {Partial<typeof hooks>} links */
  connect(links) {
    Object.assign(hooks, links);
  }
});
export { toggleMap };
