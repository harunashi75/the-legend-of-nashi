// @ts-check
// Hauts-fonds autour de l'île : la mer s'assombrit en s'éloignant de la côte, d'un turquoise clair au pied de la plage
// jusqu'au bleu nuit du large. Les héros (et les monstres qui les poursuivent) entrent dans l'eau tant qu'elle reste
// peu profonde ; au-delà de WADE cases du rivage, elle est trop profonde.
// - Profondeur : distance (chanfrein 8 voisins, en cases) entre chaque case de mer et la terre ferme la plus proche.
//   Seule la mer reliée au bord de la carte compte (les lacs gardent leur rendu et restent infranchissables) ; les
//   pilotis du quai sont de l'eau.
// - Chenal : entre l'île et la terre du sud-ouest, le fond reste guéable d'un rivage à l'autre.
// - Palissade : là où la palissade entre la région de départ et la Forêt enchantée plonge dans la mer, une fosse
//   profonde la prolonge ; on ne la contourne pas à gué.
// - Rendu : une image d'un pixel par case (teinte et opacité selon la profondeur), agrandie avec lissage par-dessus
//   l'eau animée et sous le sol : un dégradé continu, sans aucune case visible.
// Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).

// Ce que le module lit de la partie, branché par world-generation.js (connect) : taille de la carte et d'une case,
// case de sous-bois, horloge (en images), monde affiché (game.world), ponts et chenal du sud-ouest.
const hooks = {
  mapW: 0,
  mapH: 0,
  tile: 48,
  woodTile: -1,
  clock: () => 0,
  /** @type {() => { instance: unknown, tiles: number[][], overworld: number[][] }} */
  world: () => ({ instance: null, tiles: [], overworld: [] }),
  /** @type {() => Set<number>} */
  bridges: () => new Set(),
  /** @type {(x: number, y: number) => number} */
  strait: () => 0
};
('use strict');
// Profondeur (en cases) jusqu'à laquelle on avance dans l'eau.
const WADE = 3.2;
// Fosse au pied de la palissade : profondeur ajoutée près d'un tronc, décroissante sur PIT cases.
const PIT = 7;
// Fond du chenal qui sépare l'île de la terre du sud-ouest : toujours guéable.
const STRAIT = 2.6;
const SQ2 = Math.SQRT2;
/** @type {number[][] | null} */
let depthFor = null,
  depthBridges = -1;
/** @type {Float32Array | null} */
let depth = null;
/** @type {Uint8Array | null} */
let coast = null;
/** @type {HTMLCanvasElement | false | null} */
let overlay = null;

// Distance de chanfrein (deux passes) depuis les cases où src est vrai ; Infinity ailleurs au départ.
/** @param {Uint8Array} src */
function chamfer(src) {
  const d = new Float32Array(hooks.mapW * hooks.mapH);
  for (let i = 0; i < d.length; i++) d[i] = src[i] ? 0 : Infinity;
  /** @type {(i: number, j: number, w: number) => void} */
  const relax = (i, j, w) => {
    if (d[j] + w < d[i]) d[i] = d[j] + w;
  };
  for (let y = 0; y < hooks.mapH; y++)
    for (let x = 0; x < hooks.mapW; x++) {
      const i = y * hooks.mapW + x;
      if (x > 0) relax(i, i - 1, 1);
      if (y > 0) {
        relax(i, i - hooks.mapW, 1);
        if (x > 0) relax(i, i - hooks.mapW - 1, SQ2);
        if (x < hooks.mapW - 1) relax(i, i - hooks.mapW + 1, SQ2);
      }
    }
  for (let y = hooks.mapH - 1; y >= 0; y--)
    for (let x = hooks.mapW - 1; x >= 0; x--) {
      const i = y * hooks.mapW + x;
      if (x < hooks.mapW - 1) relax(i, i + 1, 1);
      if (y < hooks.mapH - 1) {
        relax(i, i + hooks.mapW, 1);
        if (x < hooks.mapW - 1) relax(i, i + hooks.mapW + 1, SQ2);
        if (x > 0) relax(i, i + hooks.mapW - 1, SQ2);
      }
    }
  return d;
}

// Une des 8 voisines de la case i est dans le masque.
/**
 * @param {Uint8Array} mask
 * @param {number} i
 */
function touches(mask, i) {
  const x = i % hooks.mapW,
    y = (i - x) / hooks.mapW;
  for (let j = -1; j <= 1; j++)
    for (let k = -1; k <= 1; k++) {
      const nx = x + k,
        ny = y + j;
      if (nx >= 0 && ny >= 0 && nx < hooks.mapW && ny < hooks.mapH && mask[ny * hooks.mapW + nx]) return true;
    }
  return false;
}
function compute() {
  const world = hooks.world().overworld;
  if (!world) return null;
  if (depth && depthFor === world && depthBridges === hooks.bridges().size) return depth;
  depthFor = world;
  depthBridges = hooks.bridges().size;
  overlay = null;
  const N = hooks.mapW * hooks.mapH,
    wet = new Uint8Array(N),
    sea = new Uint8Array(N),
    wood = new Uint8Array(N),
    /** @type {number[]} */
    queue = [];
  for (let y = 0; y < hooks.mapH; y++)
    for (let x = 0; x < hooks.mapW; x++) {
      const i = y * hooks.mapW + x,
        t = world[y][x];
      wet[i] = t === 0 || hooks.bridges().has(i) ? 1 : 0;
      wood[i] = t === hooks.woodTile ? 1 : 0;
    }
  // Mer : l'eau reliée au bord de la carte.
  /** @param {number} i */
  const seed = i => {
    if (wet[i] && !sea[i]) {
      sea[i] = 1;
      queue.push(i);
    }
  };
  for (let x = 0; x < hooks.mapW; x++) {
    seed(x);
    seed((hooks.mapH - 1) * hooks.mapW + x);
  }
  for (let y = 0; y < hooks.mapH; y++) {
    seed(y * hooks.mapW);
    seed(y * hooks.mapW + hooks.mapW - 1);
  }
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k],
      x = i % hooks.mapW;
    if (x > 0) seed(i - 1);
    if (x < hooks.mapW - 1) seed(i + 1);
    if (i >= hooks.mapW) seed(i - hooks.mapW);
    if (i < N - hooks.mapW) seed(i + hooks.mapW);
  }
  const land = new Uint8Array(N);
  for (let i = 0; i < N; i++) land[i] = sea[i] ? 0 : 1;
  const toLand = chamfer(land),
    toWood = chamfer(wood);
  depth = new Float32Array(N);
  // Terre au bord de la mer : sa teinte sert au lissage du dégradé jusque sous la plage.
  coast = new Uint8Array(N);
  for (let i = 0; i < N; i++) coast[i] = !sea[i] && touches(sea, i) ? 1 : 0;
  for (let i = 0; i < N; i++) depth[i] = sea[i] ? toLand[i] + Math.max(0, PIT - toWood[i]) * 1.2 : 0;
  // Chenal de la terre du sud-ouest : guéable d'un rivage à l'autre (au plus STRAIT cases de fond), le fond
  // redescend peu à peu vers le large pour garder un dégradé continu.
  for (let i = 0; i < N; i++) {
    if (!sea[i] || depth[i] <= STRAIT) continue;
    const x = i % hooks.mapW,
      s = hooks.strait(x, (i - x) / hooks.mapW);
    depth[i] = Math.min(depth[i], STRAIT + Math.max(0, s - 10) * 0.45);
  }
  return depth;
}

// Sur l'île (ni donjon, ni Tréfonds, ni maison).
function onIsland() {
  const w = hooks.world();
  return !w.instance && w.tiles === w.overworld && w.overworld;
}
// Profondeur de la case (0 : terre, lac ou hors de l'île).
/**
 * @param {number} tx
 * @param {number} ty
 */
function depthAt(tx, ty) {
  if (!onIsland() || tx < 0 || ty < 0 || tx >= hooks.mapW || ty >= hooks.mapH) return 0;
  const d = compute();
  return d ? d[ty * hooks.mapW + tx] : 0;
}
// Case de mer (sans pilotis) assez peu profonde pour y marcher.
/**
 * @param {number} tx
 * @param {number} ty
 */
function wadeable(tx, ty) {
  const d = depthAt(tx, ty);
  return d > 0 && d <= WADE && hooks.world().tiles[ty][tx] === 0;
}
// Profondeur lissée à une position du monde (pixels), interpolée entre les centres des cases.
/**
 * @param {number} x
 * @param {number} y
 */
function depthAtPoint(x, y) {
  if (!onIsland()) return 0;
  const fx = x / hooks.tile - 0.5,
    fy = y / hooks.tile - 0.5,
    x0 = Math.floor(fx),
    y0 = Math.floor(fy),
    u = fx - x0,
    v = fy - y0;
  const a = depthAt(x0, y0),
    b = depthAt(x0 + 1, y0),
    c = depthAt(x0, y0 + 1),
    e = depthAt(x0 + 1, y0 + 1);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + e * u) * v;
}
// Pixels du héros sous l'eau (0 sur la terre ferme) : de 6 au bord jusqu'à 18 à la limite.
/**
 * @param {number} x
 * @param {number} y
 */
function sink(x, y) {
  if (!wadeable(Math.floor(x / hooks.tile), Math.floor(y / hooks.tile))) return 0;
  const d = Math.max(0, depthAtPoint(x, y));
  return Math.round(6 + Math.min(1, d / WADE) * 12);
}
// Vitesse dans l'eau : on avance moins vite à mesure qu'elle monte.
/**
 * @param {number} x
 * @param {number} y
 */
function speedAt(x, y) {
  if (!wadeable(Math.floor(x / hooks.tile), Math.floor(y / hooks.tile))) return 1;
  return 0.82 - 0.14 * Math.min(1, depthAtPoint(x, y) / WADE);
}

// Teinte selon la profondeur : turquoise sableux près du bord, transparent au milieu, bleu nuit au large.
const SHALLOW = [70, 196, 196],
  DEEP = [6, 20, 52];
/**
 * @param {number} d
 * @param {number} shore
 * @returns {number[]}
 */
function tint(d, shore) {
  if (d <= 0) return shore ? [...SHALLOW, 0.62] : [...SHALLOW, 0];
  if (d <= WADE + 1.3) {
    const k = Math.min(1, d / (WADE + 1.3));
    // Le turquoise s'efface vers le bleu de l'eau animée.
    return [SHALLOW[0], SHALLOW[1], SHALLOW[2], 0.62 * (1 - k) * (1 - k * 0.3)];
  }
  const k = Math.min(1, (d - WADE - 1.3) / 7);
  return [...DEEP, 0.5 * k];
}
function overlayImage() {
  if (overlay !== null) return overlay;
  overlay = false;
  const d = compute();
  if (!d || typeof document === 'undefined') return overlay;
  const cv = document.createElement('canvas');
  cv.width = hooks.mapW;
  cv.height = hooks.mapH;
  const g = cv.getContext?.('2d'),
    img = g?.createImageData?.(hooks.mapW, hooks.mapH),
    px = img?.data;
  if (!g || !img || !px || px.length !== hooks.mapW * hooks.mapH * 4) return overlay;
  for (let i = 0; i < hooks.mapW * hooks.mapH; i++) {
    const [r, gr, b, a] = tint(d[i], /** @type {Uint8Array} */ (coast)[i]);
    px[i * 4] = r;
    px[i * 4 + 1] = gr;
    px[i * 4 + 2] = b;
    px[i * 4 + 3] = Math.round(a * 255);
  }
  g.putImageData(img, 0, 0);
  cv.addEventListener?.('contextlost', () => (overlay = null));
  overlay = cv;
  return overlay;
}
// Dégradé de profondeur sur les cases visibles (x0..x1, y0..y1), après l'eau animée et avant le sol.
/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} x0
 * @param {number} x1
 * @param {number} y0
 * @param {number} y1
 */
function draw(c, x0, x1, y0, y1) {
  if (!onIsland()) return;
  const img = overlayImage();
  if (!img) return;
  // Une case de marge : le lissage interpole avec les voisines hors de l'écran.
  const sx = Math.max(0, x0 - 1),
    sy = Math.max(0, y0 - 1),
    ex = Math.min(hooks.mapW, x1 + 1),
    ey = Math.min(hooks.mapH, y1 + 1);
  if (ex <= sx || ey <= sy) return;
  const smooth = c.imageSmoothingEnabled;
  c.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in c) c.imageSmoothingQuality = 'high';
  // Le centre de chaque pixel de l'image tombe au centre de sa case.
  c.drawImage(
    img,
    sx,
    sy,
    ex - sx,
    ey - sy,
    sx * hooks.tile,
    sy * hooks.tile,
    (ex - sx) * hooks.tile,
    (ey - sy) * hooks.tile
  );
  c.imageSmoothingEnabled = smooth;
}

// Héros dans l'eau : le bas du sprite est voilé par l'eau, une ride fait le tour de sa taille.
/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} sinkPx
 * @param {() => void} drawSprite
 */
function drawWading(c, x, y, sinkPx, drawSprite) {
  const wl = Math.round(y + 18 - sinkPx);
  c.save();
  c.beginPath();
  c.rect(x - 200, wl - 400, 400, 400);
  c.clip();
  drawSprite();
  c.restore();
  c.save();
  c.beginPath();
  c.rect(x - 200, wl, 400, 200);
  c.clip();
  c.globalAlpha *= 0.28;
  drawSprite();
  c.restore();
  const t = hooks.clock(),
    w = 15 + Math.sin(t * 0.08) * 1.5;
  c.save();
  c.globalAlpha *= 0.7;
  c.strokeStyle = '#d8f4f0';
  c.lineWidth = 2;
  c.beginPath();
  c.ellipse(x, wl, w, 4, 0, 0, Math.PI * 2);
  c.stroke();
  c.globalAlpha *= 0.5;
  c.beginPath();
  c.ellipse(x, wl + 1, w + 6 + ((t * 0.3) % 8), 6, 0, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}

export const CANAAN_SHALLOWS = Object.freeze({
  WADE,
  depthAt,
  wadeable,
  sink,
  speedAt,
  draw,
  drawWading,
  /** @param {Partial<typeof hooks>} links */
  connect: links => Object.assign(hooks, links)
});
