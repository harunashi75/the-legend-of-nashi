// @ts-check
// Pipeline de simulation et de rendu, exécuté par la boucle de jeu.
// Une étape de mise à jour peut définir before() et after(state) ; before() renvoie l'état reçu par after().
// Les étapes sont listées de l'intérieur vers l'extérieur : les before() s'exécutent
// de la dernière à la première, puis update() du cœur, puis les after() de la première à la dernière.
// game-core.js lui branche ce qu'il lit de la partie (CANAAN_GAME_LOOP.connect).
// Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).

/**
 * @typedef {{ before?: () => unknown, after?: (state: unknown) => void }} CanaanUpdateStage
 */

// Étapes inscrites par les scripts (CanaanStages), partie en cours, partie lancée, pause, retour au camp déjà
// demandé, retour au camp de tout le groupe par l'hôte, cœur de la simulation, entrées du joueur, dessin du cœur et
// contexte du canevas.
const hooks = {
  /** @type {() => Record<string, any>} */
  stages: () => ({}),
  /** @type {() => any} */
  game: () => ({ mode: 'solo', heroes: [], world: {} }),
  started: () => false,
  paused: () => false,
  respawnPending: () => false,
  /** @type {(text: string) => void} */
  hostRespawn: () => {},
  update: () => {},
  readInput: () => {},
  draw: () => {},
  /** @type {() => CanvasRenderingContext2D | null} */
  ctx: () => null
};

export const CANAAN_PIPELINE = Object.freeze({
  update: Object.freeze([
    'companions',
    'weaponEffects',
    'mobScaling',
    'bossScaling',
    'weaponVfx',
    'facing',
    'classes',
    'summons',
    'dodge',
    'basicAttack',
    'artefacts',
    'arena',
    'professions',
    'quests',
    'dungeonPuzzles',
    'elvenCity',
    'bossMechanics',
    'extensions',
    'achievements'
  ]),
  draw: Object.freeze([
    'drawSummons',
    'drawWeaponEffects',
    'drawClassEffects',
    'drawQuests',
    'drawGuide',
    'drawBossMechanics',
    'drawDodge',
    'drawArenaHud'
  ])
});
// Un pas de simulation complet (cœur et étapes), sans lire les entrées ni toucher à l'écran.
// Le monde continue tant qu'un héros du groupe est debout (Arène : l'hôte à terre attend d'être relevé).
export const canaanAnyoneStanding = () =>
  hooks.game().heroes.some((/** @type {any} */ hero) => !hero.player.dead);
// Tout le groupe à terre : la simulation s'arrête, mais l'hôte ramène toujours le groupe au camp
// (sinon, l'hôte tombé en premier dans l'Arène attendait un allié qui ne pouvait plus le relever).
export function canaanGroupWiped() {
  const game = hooks.game();
  if (game.mode === 'guest' || hooks.respawnPending()) return;
  hooks.hostRespawn(
    game.world.instance?.arena
      ? '⚔️ Tout le groupe est à terre… Tentative terminée.'
      : 'Tout le groupe est tombé… Résurrection au camp.'
  );
}
export function simulateStep() {
  // Aucune simulation hors partie, en pause, ou quand tout le groupe est à terre.
  if (hooks.started() && !hooks.paused() && !canaanAnyoneStanding()) canaanGroupWiped();
  if (!hooks.started() || hooks.paused() || !canaanAnyoneStanding()) return;
  const all = hooks.stages(),
    stages = /** @type {CanaanUpdateStage[]} */ (CANAAN_PIPELINE.update.map(name => all[name])),
    states = /** @type {unknown[]} */ ([]);
  for (let i = stages.length - 1; i >= 0; i--) states[i] = stages[i].before?.();
  hooks.update();
  stages.forEach((stage, i) => stage.after?.(states[i]));
}
// Pas de jeu : les entrées du joueur deviennent l'intention du héros, puis la simulation avance.
export function runUpdatePipeline() {
  if (hooks.started() && !hooks.paused() && !canaanAnyoneStanding()) canaanGroupWiped();
  if (!hooks.started() || hooks.paused() || !canaanAnyoneStanding()) return;
  hooks.readInput();
  simulateStep();
}
// Une erreur pendant le dessin laisserait le canevas décalé (ctx.save() et la caméra sans ctx.restore()) : les
// décalages s'empileraient image après image et l'écran resterait noir, même une fois l'erreur passée.
export function runDrawPipeline() {
  try {
    hooks.draw();
    const all = hooks.stages();
    for (const name of CANAAN_PIPELINE.draw) all[name]();
  } catch (error) {
    const ctx = /** @type {any} */ (hooks.ctx());
    if (typeof ctx.reset === 'function') ctx.reset();
    else ctx.setTransform(1, 0, 0, 1, 0, 0);
    throw error;
  }
}
export const CANAAN_GAME_LOOP = Object.freeze({
  /** @param {Partial<typeof hooks>} links */
  connect(links) {
    Object.assign(hooks, links);
  }
});
