// @ts-check
// Art des héros en pixels (grille 24 × 30, dessinée à l'échelle 2) : corps selon l'apparence (shared/data/looks.js),
// tenues de la garde-robe (shared/data/skins.js) et leurs effets vivants, forme féline du Druide ; sprites contournés
// et mis en cache. Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).
import { CANAAN_PIXEL_KIT } from './pixel-kit.js';
import { sanitizeLook, encodeLook, lookOutfit } from '../../shared/data/looks.js';
import { skinById } from '../../shared/data/skins.js';

const { makeCanvas, tint, outlineSprite: canaanOutline, context2d } = CANAAN_PIXEL_KIT;
// Ce que le module lit de la partie, branché par pixel-art.js (connect) : horloge (en images) et lumière du canevas.
const hooks = {
  now: () => 0,
  /** @type {(x: number, y: number, r: number, col: string) => void} */
  light: () => {}
};
const CANAAN_HERO_SPRITES = new Map();
// ---------------------------------------------------------------- Apparences (transmogrification)
// Pièces d'une tenue complète (shared/data/skins.js), dessinées sur la grille 24 × 30 du héros : dos (ailes, capes,
// carquois), corps (robe, salopette, kimono…), épaulières et coiffe. stage : 'behind' (avant le corps, de face et de
// profil), 'body' (après le torse et les bras), 'head' (après la coiffure), 'front' (dos tourné : ailes par-dessus).
function drawSkinParts(R, sk, stage, v) {
  const [mD, mM, mL] = sk.main,
    [cD, cM, cL] = sk.cape,
    trim = sk.trim,
    acc = sk.accent,
    { back, side, right, walk, tx, tw, ax, bx, pw } = v;
  // Polygone plein sur la grille (balayage par lignes) et trait en escalier.
  const poly = (pts, col) => {
    let y0 = Infinity,
      y1 = -Infinity;
    for (const [, y] of pts) {
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax2, ay] = pts[i],
          [bx2, by] = pts[(i + 1) % pts.length];
        if ((ay <= y + 0.5 && by > y + 0.5) || (by <= y + 0.5 && ay > y + 0.5))
          xs.push(ax2 + ((y + 0.5 - ay) / (by - ay)) * (bx2 - ax2));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        R(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1, col);
    }
  };
  const line = (x0, y0, x1, y1, col) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++)
      R(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1, col);
  };
  const mirror = pts => pts.map(([x, y]) => [25 - x, y]);
  const both = (pts, col) => {
    poly(pts, col);
    poly(mirror(pts), col);
  };
  const bothLine = (x0, y0, x1, y1, col) => {
    line(x0, y0, x1, y1, col);
    line(25 - x0, y0, 25 - x1, y1, col);
  };
  // ---------------------------------------------------------------- Dos
  function wings() {
    const big = sk.big ? 2 : 0;
    if (sk.back === 'dragonwings' || sk.back === 'batwings') {
      const bat = sk.back === 'batwings',
        memb = bat ? cD : cM,
        edge = bat ? '#0c080a' : cD;
      const W = [
        [8, 12],
        [2, 3 - big],
        [-4 - big, 0 - big],
        [-3 - big, 5],
        [-6 - big, 8],
        [-3 - big, 11],
        [-5 - big, 15 + big],
        [1, 16],
        [7, 17]
      ];
      both(W, edge);
      both(
        [
          [8, 13],
          [2, 4 - big],
          [-3 - big, 2 - big],
          [-2 - big, 6],
          [-5 - big, 9],
          [-2 - big, 12],
          [-4 - big, 14 + big],
          [1, 15],
          [7, 16]
        ],
        memb
      );
      // Cellules plus claires entre les os.
      both(
        [
          [6, 13],
          [1, 6],
          [-2 - big, 4],
          [-1, 9]
        ],
        bat ? cM : cL
      );
      both(
        [
          [5, 15],
          [-1, 11],
          [-3 - big, 13],
          [1, 14]
        ],
        bat ? cM : cL
      );
      bothLine(8, 12, -4 - big, 0 - big, mD);
      bothLine(7, 13, -6 - big, 8, mD);
      bothLine(7, 15, -5 - big, 15 + big, mD);
      if (!bat) bothLine(8, 12, 2, 3 - big, trim);
    } else if (sk.back === 'angelwings') {
      const rows = sk.wings6 ? 4 : 3;
      for (let r = rows - 1; r >= 0; r--) {
        const y = 3 + r * 4 - big,
          len = 11 - r * 2 + big,
          col = [cL, '#ffffff', cM, cD][r % 4];
        both(
          [
            [8, y + 8],
            [8 - len, y],
            [8 - len - 1, y + 3],
            [8 - len + 2, y + 6],
            [7, y + 11]
          ],
          col
        );
        for (let k = 0; k < len; k += 2)
          (R(8 - len + k, y + 4 + (k % 4 === 0 ? 1 : 0), 1, 2, r % 2 ? cM : cL),
            R(17 + len - k, y + 4 + (k % 4 === 0 ? 1 : 0), 1, 2, r % 2 ? cM : cL));
      }
      bothLine(8, 11, 8 - (11 + big), 3 - big, trim);
    } else if (sk.back === 'fairywings') {
      both(
        [
          [8, 12],
          [3, 2 - big],
          [-2 - big, 3 - big],
          [-1 - big, 8],
          [5, 12]
        ],
        cL
      );
      both(
        [
          [8, 12],
          [3, 3 - big],
          [-1 - big, 4 - big],
          [0, 8],
          [5, 11]
        ],
        cM
      );
      both(
        [
          [8, 14],
          [1, 14],
          [-1 - big, 19 + big],
          [4, 19],
          [7, 16]
        ],
        cL
      );
      both(
        [
          [8, 14],
          [2, 15],
          [0, 18 + big],
          [4, 18],
          [7, 16]
        ],
        cD
      );
      R(2, 6, 1, 1, '#ffffff');
      R(22, 6, 1, 1, '#ffffff');
    } else if (sk.back === 'flamecape') {
      // Langues de feu qui jaillissent des épaules, de part et d'autre du corps.
      both(
        [
          [8, 12],
          [4, 5 - big],
          [5, 9],
          [1, 7 - big],
          [3, 13],
          [0, 14],
          [4, 18],
          [7, 17]
        ],
        cD
      );
      both(
        [
          [8, 13],
          [5, 7 - big],
          [5, 10],
          [2, 9],
          [4, 14],
          [2, 15],
          [5, 17],
          [7, 16]
        ],
        cM
      );
      both(
        [
          [7, 14],
          [5, 11],
          [4, 14],
          [6, 16]
        ],
        cL
      );
      R(4, 5 - big, 1, 1, '#fff0a0');
      R(20, 5 - big, 1, 1, '#fff0a0');
    } else if (sk.back === 'quiver') {
      R(16, 7, 3, 12, '#5a3a22');
      R(16, 7, 3, 1, '#8a6a48');
      for (const ox of [16, 17, 18]) R(ox, 5 + (ox % 2), 1, 2, '#e8e0d0');
      R(16, 4, 1, 1, '#c83a3a');
      R(18, 5, 1, 1, '#c83a3a');
    } else if (sk.back === 'backpack') {
      R(7, 12, 11, 9, '#6a4a30');
      R(7, 12, 11, 1, '#8e6a48');
      R(9, 15, 7, 3, '#5a3a22');
      R(6, 9, 13, 3, '#3a6a3a');
    }
  }
  if (stage === 'behind' || stage === 'front') {
    if (
      ['dragonwings', 'batwings', 'angelwings', 'fairywings', 'flamecape', 'quiver', 'backpack'].includes(
        sk.back
      )
    )
      wings();
    return;
  }
  // ---------------------------------------------------------------- Corps
  if (stage === 'body') {
    const skirt = (top, bottom, w0, w1, cols, hem) => {
      for (let y = top; y <= bottom; y++) {
        const t = (y - top) / Math.max(1, bottom - top),
          w = w0 + (w1 - w0) * t,
          x = Math.round(12.5 - w),
          ww = Math.round(w * 2);
        R(x, y, ww, 1, cols[1]);
        R(x, y, 1, 1, cols[2]);
        R(x + ww - 2, y, 2, 1, cols[0]);
      }
      const w = w1,
        x = Math.round(12.5 - w);
      R(x, bottom, Math.round(w * 2), 1, hem);
      // Plis.
      R(11, top + 2, 1, bottom - top - 2, cols[0]);
      R(15, top + 2, 1, bottom - top - 3, cols[0]);
    };
    if (sk.body === 'robe' || sk.body === 'gown') {
      R(tx, 12, tw, 8, mM);
      R(tx + 1, 12, tw - 2, 1, mL);
      if (!back) {
        line(tx + 2, 12, 12, 16, trim);
        line(tx + tw - 3, 12, 13, 16, trim);
        R(12, 16, 2, 3, mD);
      }
      R(tx, 18, tw, 2, sk.body === 'gown' ? acc : trim);
      skirt(19, 27, sk.body === 'gown' ? 5 : 4.5, sk.body === 'gown' ? 8 : 6.5, sk.main, trim);
      if (sk.body === 'gown') for (let x = 5; x < 21; x += 2) R(x, 27, 1, 1, '#ffffff');
      R(9, 27, 3, 1, '#24202d');
      R(14, 27, 3, 1, '#24202d');
    } else if (sk.body === 'overalls') {
      R(tx, 12, tw, 8, cM);
      for (let y = 13; y < 20; y += 2) R(tx, y, tw, 1, cD);
      R(10, 15, 7, 5, mM);
      R(10, 15, 7, 1, mL);
      R(10, 12, 1, 4, mM);
      R(16, 12, 1, 4, mM);
      R(10, 15, 1, 1, trim);
      R(16, 15, 1, 1, trim);
      R(tx, 19, tw, 2, mM);
      R(ax, 12 + walk / 2, 4, 6, cM);
      R(bx, 12 - walk / 2, 4, 6, cM);
    } else if (sk.body === 'tunic') {
      R(tx, 12, tw, 8, mM);
      R(tx + 1, 12, tw - 2, 1, mL);
      if (sk.stripes) for (let y = 14; y < 19; y += 2) R(tx, y, tw, 1, cM);
      if (!back) R(11, 12, 4, 2, sk.body === 'tunic' && sk.id === 'cuisinier' ? '#ffffff' : mD);
      R(tx, 18, tw, 1, trim);
      R(tx, 19, tw, 2, mD);
      R(ax, 12 + walk / 2, 4, 7, mM);
      R(bx, 12 - walk / 2, 4, 7, mM);
      if (sk.id === 'cuisinier' && !back) {
        R(10, 14, 7, 6, '#ffffff');
        R(10, 14, 7, 1, '#d8d8d0');
      }
    } else if (sk.body === 'leather') {
      R(tx, 12, tw, 8, mM);
      R(tx + 1, 13, tw - 2, 6, mL);
      R(tx + 2, 14, tw - 4, 4, mM);
      if (!back) line(tx, 12, tx + tw - 1, 19, trim);
      R(tx, 18, tw, 1, trim);
      R(12, 18, 2, 1, acc);
      R(ax, 12 + walk / 2, 4, 7, mD);
      R(bx, 12 - walk / 2, 4, 7, mD);
    } else if (sk.body === 'coat') {
      R(tx, 12, tw, 8, mM);
      R(tx + 1, 12, tw - 2, 1, mL);
      if (!back) {
        R(12, 12, 2, 8, mD);
        R(11, 12, 1, 4, trim);
        R(14, 12, 1, 4, trim);
        R(12, 14, 1, 1, trim);
        R(12, 17, 1, 1, trim);
      }
      // Pans du manteau sur les jambes.
      R(7, 19, 5, 6, mM);
      R(14, 19, 5, 6, mM);
      R(7, 24, 5, 1, mD);
      R(14, 24, 5, 1, mD);
      R(ax, 12 + walk / 2, 4, 7, mM);
      R(bx, 12 - walk / 2, 4, 7, mM);
      R(ax, 18 + walk / 2, 4, 1, trim);
      R(bx, 18 - walk / 2, 4, 1, trim);
    } else if (sk.body === 'kimono') {
      R(tx, 12, tw, 8, mM);
      R(tx + 1, 13, tw - 2, 5, mL);
      R(tx + 2, 14, tw - 4, 3, mM);
      for (let y = 13; y < 18; y += 2) R(tx, y, tw, 1, mD);
      R(tx, 17, tw, 2, acc);
      R(12, 17, 2, 2, trim);
      R(7, 19, 12, 7, cM);
      R(7, 19, 12, 1, cL);
      R(12, 20, 1, 6, cD);
    } else {
      // Armure de plates : segments, emblème au torse.
      R(tx + 2, 14, tw - 4, 1, mD);
      R(tx + 2, 16, tw - 4, 1, mD);
      if (!back) {
        R(12, 13, 2, 4, acc);
        R(11, 14, 4, 2, acc);
        R(12, 14, 2, 1, trim);
      }
    }
    // Épaulières.
    const pad = (x, y, flip) => {
      if (sk.shoulders === 'gold') {
        R(x - 1, y - 1, pw + 2, 3, '#d8a838');
        R(x - 1, y - 1, pw + 2, 1, '#fff0a0');
        R(x, y + 2, pw, 1, '#a87a22');
      } else if (sk.shoulders === 'plate' || sk.shoulders === 'spiked') {
        R(x - 1, y - 1, pw + 2, 3, mM);
        R(x - 1, y - 1, pw + 2, 1, mL);
        R(x, y + 2, pw, 1, mD);
        if (sk.shoulders === 'spiked') {
          R(x + (flip ? pw - 1 : 0), y - 3, 1, 2, trim);
          R(x + Math.floor(pw / 2), y - 4, 1, 3, trim);
        }
      } else if (sk.shoulders === 'skull') {
        R(x - 1, y - 1, pw + 2, 3, '#e8e0c8');
        R(x, y, 1, 1, '#1a1210');
        R(x + pw - 1, y, 1, 1, '#1a1210');
        R(x - 1, y + 2, pw + 2, 1, '#b8ae98');
      }
    };
    if (sk.shoulders) {
      pad(ax - (pw > 4 ? 1 : 0), 12 + walk / 2, false);
      pad(bx, 12 - walk / 2, true);
    }
    return;
  }
  // ---------------------------------------------------------------- Coiffe
  const helm = col => {
    R(8, 3, 11, 6, col[1]);
    R(8, 3, 11, 1, col[2]);
    R(9, 4, 3, 1, col[2]);
    R(8, 8, 11, 1, col[0]);
    if (!back && !side) {
      R(10, 8, 7, 1, '#1a1a20');
      R(12, 9, 3, 3, col[0]);
    } else if (side) R(right ? 15 : 9, 8, 3, 1, '#1a1a20');
  };
  const hood = (col, tall = 0) => {
    if (back) {
      R(7, 3 - tall, 13, 11 + tall, col[1]);
      R(9, 4 - tall, 9, 8, col[0]);
      return;
    }
    R(8, 3 - tall, 11, 3 + tall, col[1]);
    R(9, 3 - tall, 9, 1, col[2]);
    if (!side || !right) R(7, 5, 2, 8, col[0]);
    if (!side || right) R(18, 5, 2, 8, col[0]);
    if (side) R(right ? 7 : 16, 5, 4, 8, col[1]);
  };
  switch (sk.head) {
    case 'strawhat':
    case 'rainhat': {
      const a = sk.head === 'strawhat' ? ['#c8a040', '#e8c860', '#fff0a0'] : [mD, mM, mL];
      R(5, 5, 17, 2, a[1]);
      R(5, 6, 17, 1, a[0]);
      R(8, 1, 11, 4, a[1]);
      R(9, 2, 4, 1, a[2]);
      R(8, 4, 11, 1, sk.head === 'strawhat' ? acc : a[0]);
      break;
    }
    case 'chefhat':
      R(8, 1, 11, 5, '#ffffff');
      R(7, -1, 5, 3, '#ffffff');
      R(11, -2, 5, 3, '#ffffff');
      R(15, -1, 5, 3, '#ffffff');
      R(8, 5, 11, 1, '#d8d8d0');
      break;
    case 'bandana':
      R(8, 4, 11, 2, acc);
      R(9, 4, 9, 1, tint(acc, 1.3));
      if (!back) R(right ? 6 : 19, 5, 2, 3, acc);
      break;
    case 'hood':
      hood(sk.cape, 1);
      break;
    case 'leafhood':
      hood([cD, cM, cL], 1);
      for (const [x, y] of [
        [8, 3],
        [12, 1],
        [17, 3],
        [10, 2],
        [15, 2]
      ])
        R(x, y, 2, 2, trim);
      R(13, 2, 1, 1, acc);
      R(9, 4, 1, 1, acc);
      break;
    case 'skullhood':
      hood(sk.cape, 1);
      if (!back) {
        R(10, 2, 7, 4, '#e8e0c8');
        R(11, 4, 2, 1, '#1a1210');
        R(14, 4, 2, 1, '#1a1210');
        R(12, 5, 1, 1, '#1a1210');
      }
      break;
    case 'mask':
      hood(sk.main, 0);
      if (!back) {
        R(10, 10, 7, 3, mD);
        R(10, 10, 7, 1, mL);
        R(right ? 6 : 19, 6, 2, 5, acc);
      }
      break;
    case 'wizard':
      R(5, 5, 17, 2, mD);
      R(9, 2, 9, 3, mM);
      R(10, 0, 7, 2, mM);
      R(11, -2, 5, 2, mM);
      R(13, -4, 3, 2, mM);
      R(15, -5, 3, 1, mM);
      R(9, 4, 9, 1, trim);
      R(10, 1, 2, 1, mL);
      R(13, 1, 1, 1, acc);
      break;
    case 'helm':
      helm(sk.main);
      if (sk.plume) {
        R(12, -2, 3, 5, acc);
        R(13, -3, 3, 1, acc);
        R(12, -2, 1, 4, tint(acc, 1.3));
      }
      break;
    case 'hornhelm':
    case 'dragoncrown':
      helm(sk.main);
      for (const s of [0, 1]) {
        const X = x => (s ? 25 - x - 1 : x);
        R(X(6), 3, 2, 2, '#e8dcc0');
        R(X(5), 1, 2, 2, '#e8dcc0');
        R(X(4), -1, 2, 2, '#d8ccb0');
        R(X(4), -2, 1, 1, '#8a7a60');
      }
      if (sk.head === 'dragoncrown') {
        R(9, 2, 9, 1, '#fff0a0');
        for (const x of [9, 12, 15, 17]) R(x, 0, 1, 2, '#f0c040');
        R(13, 1, 1, 1, acc);
      }
      break;
    case 'winghelm':
      helm(sk.main);
      for (const s of [0, 1]) {
        const X = x => (s ? 25 - x - 1 : x);
        R(X(6), 4, 2, 2, '#ffffff');
        R(X(4), 2, 3, 2, '#ffffff');
        R(X(3), 1, 2, 1, '#e8e0d0');
      }
      R(12, 2, 3, 1, trim);
      break;
    case 'kabuto':
      helm(sk.cape);
      R(7, 7, 13, 2, sk.cape[1]);
      R(7, 8, 13, 1, sk.cape[0]);
      R(10, -1, 1, 4, trim);
      R(16, -1, 1, 4, trim);
      R(11, 2, 5, 1, trim);
      break;
    case 'crown':
    case 'icecrown': {
      const g = sk.head === 'crown' ? ['#a87a22', '#f0c040', '#fff0a0'] : ['#6aa8c8', '#bfefff', '#ffffff'],
        tall = sk.head === 'icecrown' ? 2 : 0;
      R(9, 2, 9, 2, g[1]);
      R(9, 2, 9, 1, g[2]);
      for (const [x, h] of [
        [9, 2],
        [11, 3],
        [13, 4],
        [15, 3],
        [17, 2]
      ])
        R(x, 2 - h - tall + 1, 1, h + tall, g[1]);
      R(13, 3, 1, 1, sk.head === 'crown' ? '#ff4050' : acc);
      R(10, 3, 1, 1, acc);
      R(16, 3, 1, 1, acc);
      break;
    }
    case 'circlet':
      R(9, 5, 9, 1, trim);
      R(13, 4, 1, 2, acc);
      break;
    case 'tricorne':
      R(6, 3, 15, 2, '#1e1e24');
      R(9, 1, 9, 2, '#1e1e24');
      R(6, 4, 15, 1, trim);
      R(12, 2, 3, 1, '#e8e0d0');
      break;
    case 'horns':
      for (const s of [0, 1]) {
        const X = x => (s ? 25 - x - 1 : x);
        R(X(7), 3, 2, 2, '#2a1a1a');
        R(X(6), 1, 2, 2, '#2a1a1a');
        R(X(5), -1, 2, 2, '#3a2020');
        R(X(5), -2, 1, 1, '#c8303a');
      }
      break;
    case 'flowercrown':
      R(8, 4, 11, 1, '#4e8a3a');
      for (const [x, col] of [
        [8, acc],
        [10, trim],
        [12, '#ffffff'],
        [14, acc],
        [16, trim],
        [18, '#ffffff']
      ]) {
        R(x, 3, 2, 2, col);
        R(x, 3, 1, 1, tint(col, 1.3));
      }
      break;
    case 'halo':
      R(9, -2, 9, 1, '#fff0a0');
      R(8, -1, 1, 1, '#fff0a0');
      R(18, -1, 1, 1, '#fff0a0');
      R(9, 0, 9, 1, '#e8c060');
      break;
  }
  // Yeux luisants de certaines tenues.
  if (sk.eyes && !back) {
    if (!side) {
      R(11, 10, 1, 1, sk.eyes);
      R(16, 10, 1, 1, sk.eyes);
    } else R(right ? 16 : 11, 10, 1, 1, sk.eyes);
  }
}
// Effets vivants d'une tenue autour du héros (dessinés à chaque image, hors du sprite mis en cache).
function drawSkinFx(c, sk, x, y, layer) {
  if (!sk || !sk.fx) return;
  const glow = sk.glow || '#ffffff',
    t = hooks.now(),
    sq = (px, py, s, col, a = 1) => {
      c.globalAlpha = a;
      c.fillStyle = col;
      c.fillRect(Math.round(px), Math.round(py), s, s);
    };
  c.save();
  for (const fx of sk.fx) {
    if (layer === 'under' && fx === 'aura') {
      // Aura : halo au sol qui respire, couleur de la tenue (l'aurore change de teinte).
      const col =
        sk.id === 'aurore' ? ['#9affe8', '#ff9ad8', '#c8a8ff', '#9ae8ff'][Math.floor(t / 40) % 4] : glow;
      c.globalAlpha = 0.22 + 0.1 * Math.sin(t * 0.06);
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y + 16, 26, 9, 0, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 0.5;
      c.strokeStyle = col;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(x, y + 16, 30 + 3 * Math.sin(t * 0.08), 11, 0, 0, Math.PI * 2);
      c.stroke();
      hooks.light(x, y - 10, 120, col);
    }
    if (layer !== 'over') continue;
    if (fx === 'sparkle')
      for (let k = 0; k < 4; k++) {
        const ph = (t * 0.02 + k * 1.7) % 4,
          a = Math.max(0, 1 - Math.abs(ph - 1));
        if (!a) continue;
        const px = x + Math.sin(k * 2.3 + Math.floor(t / 160 + k)) * 22,
          py = y - 20 + Math.cos(k * 1.9 + Math.floor(t / 160 + k)) * 22;
        sq(px - 1, py - 3, 2, glow, a);
        sq(px - 3, py - 1, 6, glow, a * 0.6);
        sq(px - 1, py - 1, 2, '#ffffff', a);
      }
    else if (fx === 'embers')
      for (let k = 0; k < 5; k++) {
        const ph = (t * 0.012 + k / 5) % 1;
        sq(
          x + Math.sin(k * 3.1 + t * 0.03) * 16,
          y + 10 - ph * 60,
          3,
          ph < 0.5 ? '#fff0a0' : sk.ember || glow,
          1 - ph
        );
      }
    else if (fx === 'stars')
      for (let k = 0; k < 3; k++) {
        const a = t * 0.03 + (k * Math.PI * 2) / 3,
          px = x + Math.cos(a) * 26,
          py = y - 18 + Math.sin(a) * 10;
        sq(px - 1, py - 3, 2, glow, 0.9);
        sq(px - 3, py - 1, 6, glow, 0.9);
        sq(px - 1, py - 1, 2, '#ffffff', 1);
      }
    else if (fx === 'frost')
      for (let k = 0; k < 4; k++) {
        const ph = (t * 0.006 + k / 4) % 1;
        sq(
          x - 20 + ((k * 13 + Math.floor(t / 300)) % 40) + Math.sin(t * 0.05 + k) * 3,
          y - 50 + ph * 60,
          2,
          '#e8f8ff',
          1 - ph * 0.7
        );
      }
    else if (fx === 'petals')
      for (let k = 0; k < 4; k++) {
        const ph = (t * 0.005 + k / 4) % 1;
        sq(
          x - 24 + ((k * 17) % 48) + Math.sin(t * 0.04 + k * 2) * 8,
          y - 46 + ph * 62,
          3,
          k % 2 ? sk.accent : '#ffc8e8',
          1 - ph * 0.6
        );
      }
    else if (fx === 'shadow')
      for (let k = 0; k < 4; k++) {
        const ph = (t * 0.01 + k / 4) % 1;
        sq(
          x - 14 + k * 9 + Math.sin(t * 0.04 + k) * 3,
          y + 12 - ph * 40,
          4,
          k % 2 ? '#1a1024' : glow,
          (1 - ph) * 0.55
        );
      }
    else if (fx === 'halo') hooks.light(x, y - 46, 70, glow);
  }
  c.restore();
}
// Héros en pixels 24x30 (dessiné à l'échelle 2) selon son apparence (voir shared/data/looks.js),
// sa direction (0 face, 1 droite, 2 dos, 3 gauche) et son pas de marche.
// opts.tool : objet tenu à la place de l'épée (PNJ) : 'spear', 'staff', 'rod', 'basket' ou 'none'.
function drawHeroArt(c, face, step, rawLook, opts = {}) {
  const look = sanitizeLook(rawLook);
  const outfit = lookOutfit(look.outfit);
  // Apparence portée (transmogrification) : ses couleurs remplacent celles de la tenue de création.
  const sk = look.wear ? skinById(look.wear) : null;
  const [armorD, armorM, armorL] = sk ? sk.main : outfit ? outfit.armor : ['#3e526e', '#4b617e', '#7a93aa'],
    [capeD, capeM, capeL] = sk ? sk.cape : outfit ? outfit.cape : ['#292d53', '#4b447e', '#6a62a0'],
    trim = sk ? sk.trim : outfit ? outfit.trim : '#b9a66d';
  const skin = look.skin || '#f0c7a0',
    skinD = tint(skin, 0.82),
    skinL = tint(skin, 1.12),
    hair = look.hair || '#7d5140',
    hairD = tint(hair, 0.7),
    hairL = tint(hair, 1.25),
    eyes = look.eyes || '#202938';
  const female = look.sex === 'f',
    race = look.race || 'humain',
    orc = race === 'orc',
    elf = race === 'elfe',
    bull = race === 'minotaure',
    wolf = race === 'vargar',
    broad = orc || bull || wolf,
    claw = '#ece4d4',
    fang = '#f4f0dc',
    nose = '#1a1414';
  const R = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  c.save();
  c.scale(2, 2);
  const walk = step === 1 ? 2 : step === 3 ? -2 : 0,
    back = face === 2,
    side = face === 1 || face === 3,
    right = face === 1;
  // Ailes, carquois et sac d'une apparence : derrière le corps, sauf de dos.
  const skinView = () => ({ back, side, right, female, broad, walk, tx, tw, ax, bx, pw });
  let tx = 0,
    tw = 0,
    ax = 0,
    bx = 0,
    pw = 0;
  if (sk && !back) drawSkinParts(R, sk, 'behind', skinView());
  // Ombre, jambes et bottes.
  R(5, 27, 15, 2, '#0a182055');
  R(8, 21 + walk, 4, 6, tint(armorD, 0.7));
  R(14, 21 - walk, 4, 6, tint(armorD, 0.7));
  R(7, 25 + walk, 6, 3, bull ? '#2a2420' : wolf ? skinD : '#24202d');
  R(13, 25 - walk, 6, 3, bull ? '#2a2420' : wolf ? skinD : '#24202d');
  R(7, 24 + walk, 5, 1, armorL);
  R(14, 24 - walk, 4, 1, armorL);
  // Pattes du Vargar : griffes au bout des pieds nus.
  if (wolf && !back) {
    R(side && !right ? 7 : 10, 27 + walk, 1, 1, claw);
    R(side && !right ? 9 : 12, 27 + walk, 1, 1, claw);
    R(side && !right ? 13 : 16, 27 - walk, 1, 1, claw);
    R(side && !right ? 15 : 18, 27 - walk, 1, 1, claw);
  }
  // Cape longue, plis et bord (une apparence a sa propre cape, ou n'en a pas).
  const capeKind = sk ? sk.back : 'cape';
  if (capeKind === 'scarf') {
    R(8, 11, 10, 2, capeM);
    R(right ? 6 : 16, 12, 3, 6, capeM);
    R(right ? 6 : 16, 17, 2, 2, capeD);
  } else if (['cape', 'longcape', 'flamecape', 'starcape', 'leafcape'].includes(capeKind ?? '')) {
    const long = capeKind !== 'cape' ? 3 : 0;
    R(6, 12, 13, 12 + long, capeD);
    R(7, 14, 11, 11 + long, capeM);
    R(8, 16, 2, 8 + long, capeL);
    R(15, 16, 2, 8 + long, tint(capeD, 0.85));
    if (capeKind === 'flamecape')
      for (let x = 6; x < 19; x++) {
        const h = 1 + ((x * 7) % 4);
        R(x, 27 - h, 1, h + 1, x % 2 ? '#ffd36d' : capeL);
        R(x, 28, 1, 1, '#fff0a0');
      }
    if (capeKind === 'starcape')
      for (const [sx2, sy2] of [
        [8, 17],
        [12, 20],
        [15, 16],
        [10, 24],
        [16, 23],
        [13, 26]
      ])
        R(sx2, sy2, 1, 1, sx2 % 3 ? '#ffffff' : sk?.trim);
    if (capeKind === 'leafcape')
      for (let x = 6; x < 19; x += 2) R(x, 26 + (x % 4 ? 1 : 0), 2, 2, x % 4 ? capeL : sk?.trim);
  }
  // Queue touffue du Vargar : de dos, sur la cape ; de profil, à l'opposé du regard (le torse la recouvre en partie).
  if (wolf && back) {
    R(11, 20, 4, 6, skin);
    R(12, 21, 2, 5, skinL);
    R(12, 26, 2, 1, skinD);
  } else if (wolf && side) {
    R(right ? 3 : 19, 21, 4, 3, skin);
    R(right ? 1 : 22, 22, 3, 2, skinD);
    R(right ? 3 : 19, 21, 4, 1, skinL);
  }
  // Torse : plus fin pour une héroïne, plus large pour un orc, un minotaure ou un Vargar.
  tx = female ? 8 : broad ? 6 : 7;
  tw = female ? 9 : broad ? 13 : 11;
  R(tx, 12, tw, 9, armorM);
  R(tx + 1, 13, tw - 2, 7, armorL);
  R(tx + 2, 14, tw - 4, 5, armorD);
  R(tx, 12, female ? 2 : 3, 8, trim);
  R(tx + tw - (female ? 2 : 3), 12, female ? 2 : 3, 8, trim);
  R(9, 19, 8, 2, '#312a34');
  R(12, 19, 2, 2, tint(trim, 1.2));
  if (female && !back) R(11, 15, 4, 1, tint(armorL, 1.15));
  // Bras, épaulières et mains (couleur de peau).
  ax = broad ? 3 : female ? 5 : 4;
  bx = broad ? 19 : female ? 17 : 18;
  pw = broad ? 6 : female ? 4 : 5;
  R(ax, 12 + walk / 2, 4, 8, armorD);
  R(bx, 12 - walk / 2, 4, 8, armorD);
  R(ax - (broad ? 1 : 0) - (pw === 5 ? 1 : 0), 12 + walk / 2, pw, 4, armorL);
  R(bx, 12 - walk / 2, pw, 4, armorL);
  R(ax, 19 + walk / 2, 4, 3, skinD);
  R(bx, 19 - walk / 2, 4, 3, skinD);
  R(ax + 1, 19 + walk / 2, 2, 2, skin);
  R(bx + 1, 19 - walk / 2, 2, 2, skin);
  if (wolf) {
    R(ax, 22 + walk / 2, 1, 1, claw);
    R(ax + 2, 22 + walk / 2, 1, 1, claw);
    R(bx + 1, 22 - walk / 2, 1, 1, claw);
    R(bx + 3, 22 - walk / 2, 1, 1, claw);
  }
  R(ax, 13 + walk / 2, 2, 2, tint(armorL, 1.3));
  R(bx + 2, 13 - walk / 2, 2, 2, tint(armorL, 1.3));
  // Corps et épaulières d'une apparence (robe, salopette, kimono, armure…).
  if (sk) drawSkinParts(R, sk, 'body', skinView());
  // Oreilles d'elfe (longues et pointues) et d'orc (courtes) ; oreilles et cornes du minotaure.
  if (elf && !back) {
    if (!side || !right) {
      R(7, 8, 2, 2, skin);
      R(5, 6, 2, 2, skin);
      R(6, 7, 1, 1, skinD);
    }
    if (!side || right) {
      R(18, 8, 2, 2, skin);
      R(20, 6, 2, 2, skin);
      R(20, 7, 1, 1, skinD);
    }
  }
  if (orc) {
    R(7, 8, 2, 2, skinD);
    R(18, 8, 2, 2, skinD);
  }
  if (bull) {
    R(5, 8, 3, 2, skinD);
    R(19, 8, 3, 2, skinD);
    // Cornes ivoire recourbées vers le haut, pointes sombres.
    R(5, 5, 4, 2, '#e8dcc0');
    R(4, 3, 2, 3, '#e8dcc0');
    R(3, 2, 2, 2, '#d8ccb0');
    R(3, 1, 1, 1, '#8a7a60');
    R(18, 5, 4, 2, '#e8dcc0');
    R(21, 3, 2, 3, '#e8dcc0');
    R(22, 2, 2, 2, '#d8ccb0');
    R(23, 1, 1, 1, '#8a7a60');
  }
  // Tête : crâne et visage.
  const hx = bull || wolf ? 8 : 9,
    hw = bull || wolf ? 11 : 9;
  R(hx, 5, hw, 8, skinD);
  if (back) {
    R(hx, 6, hw, 7, skinD);
  } else {
    R(bull ? 9 : 10, 7, bull ? 9 : 7, 6, skin);
    R(bull ? 10 : 11, 8, bull ? 7 : 5, 4, skinL);
    if (wolf) {
      // Touffes de joues ; de face, museau clair, truffe et crocs ; de profil, le museau dépasse du visage.
      R(7, 10, 1, 3, skinD);
      R(19, 10, 1, 3, skinD);
      if (side) {
        const sx0 = right ? 18 : 5;
        R(sx0, 9, 4, 3, skin);
        R(sx0, 11, 4, 1, tint(skin, 1.3));
        R(right ? sx0 + 3 : sx0, 9, 1, 1, nose);
        R(right ? sx0 : sx0 + 3, 12, 1, 1, fang);
      } else {
        R(12, 10, 4, 3, tint(skin, 1.3));
        R(13, 10, 2, 1, nose);
        R(13, 12, 2, 1, tint(skin, 0.55));
        R(12, 12, 1, 1, fang);
        R(15, 12, 1, 1, fang);
      }
    }
    if (bull) {
      // Mufle clair, naseaux et anneau.
      const mx = side ? (right ? 14 : 9) : 11;
      R(mx, 10, side ? 5 : 5, 3, tint(skin, 1.3));
      R(mx + 1, 11, 1, 1, '#2a1a14');
      R(mx + 3, 11, 1, 1, '#2a1a14');
      R(mx + 2, 13, 1, 1, '#e0c060');
    }
    if (!side) {
      R(11, 10, 1, 1, eyes);
      R(16, 10, 1, 1, eyes);
      if (female) {
        R(10, 9, 2, 1, hairD);
        R(16, 9, 2, 1, hairD);
      } else if (broad) {
        R(10, 9, 3, 1, skinD);
        R(15, 9, 3, 1, skinD);
      }
      if (!bull && !wolf) R(13, 12, 2, 1, female ? '#c0505a' : tint(skin, 0.7));
      if (orc) {
        R(11, 12, 1, 2, '#f4f0dc');
        R(16, 12, 1, 2, '#f4f0dc');
      }
    } else {
      R(right ? 16 : 11, 10, 1, 1, eyes);
      if (orc) R(right ? 16 : 11, 12, 1, 2, '#f4f0dc');
      if (female) R(right ? 15 : 11, 9, 2, 1, hairD);
    }
  }
  // Coiffure.
  const style = look.hairStyle || 'court';
  const cap = () => {
    R(9, 4, 9, 3, hair);
    R(8, 5, 11, 2, hair);
    R(10, 4, 5, 1, hairL);
  };
  if (style === 'rase') {
    R(9, 5, 9, 2, tint(skin, 0.75));
  } else if (style === 'crete') {
    R(9, 5, 9, 2, tint(skin, 0.75));
    R(12, 1, 3, 6, hair);
    R(13, 1, 1, 5, hairL);
    if (back) R(12, 7, 3, 4, hair);
  } else {
    cap();
    if (back) {
      R(8, 5, 11, 8, hair);
      R(9, 6, 9, 6, hairD);
      R(10, 6, 2, 5, hair);
    } else if (side) {
      // La chevelure couvre l'arrière de la tête.
      R(right ? 8 : 15, 5, 4, 7, hair);
      R(right ? 8 : 17, 7, 2, 5, hairD);
    } else {
      R(9, 7, 1, female ? 3 : 2, hair);
      R(17, 7, 1, female ? 3 : 2, hair);
    }
    if (style === 'long') {
      if (back) R(8, 11, 11, 5, hair);
      else if (side) R(right ? 8 : 16, 11, 3, 6, hair);
      else {
        R(8, 7, 2, 9, hair);
        R(17, 7, 2, 9, hair);
        R(8, 12, 1, 4, hairD);
        R(18, 12, 1, 4, hairD);
      }
    } else if (style === 'queue') {
      if (back) {
        R(12, 11, 3, 7, hair);
        R(12, 11, 3, 1, tint(trim, 1));
        R(13, 13, 1, 4, hairL);
      } else if (side) {
        R(right ? 6 : 19, 7, 2, 7, hair);
        R(right ? 7 : 18, 7, 2, 1, trim);
      }
    } else if (style === 'tresses') {
      const braid = (x, top) => {
        for (let k = 0; k < 8; k++) R(x, top + k, 2, 1, k % 2 ? hairD : hair);
        R(x, top + 8, 2, 1, trim);
      };
      if (back) {
        braid(10, 11);
        braid(15, 11);
      } else if (side) braid(right ? 9 : 16, 8);
      else {
        braid(8, 8);
        braid(17, 8);
      }
    }
  }
  // Oreilles pointues du Vargar, par-dessus la crinière (visibles sous tous les angles).
  if (wolf) {
    const ear = (x, inner) => {
      R(x, 2, 2, 4, skinD);
      R(x + (inner ? 1 : 0), 1, 1, 1, skinD);
      if (!back) R(x + (inner ? 1 : 0), 3, 1, 2, tint(skin, 0.6));
    };
    if (side) {
      // De profil : l'oreille du fond, sombre, puis celle de devant.
      R(right ? 13 : 12, 2, 2, 3, tint(skin, 0.65));
      ear(right ? 10 : 15, right);
    } else {
      ear(9, false);
      ear(16, true);
    }
  }
  // Coiffe d'une apparence, puis ailes par-dessus quand le héros tourne le dos.
  if (sk) {
    drawSkinParts(R, sk, 'head', skinView());
    if (back) drawSkinParts(R, sk, 'front', skinView());
  }
  const sx = face === 3 ? 2 : 21,
    tool = opts.tool || 'sword';
  if (tool === 'sword') {
    // Épée : silhouette, garde, poignée et reflet.
    R(sx, 8, 2, 13, '#899dab');
    R(sx, 7, 2, 7, '#dcebf0');
    R(sx - 2, 19, 6, 2, '#d3b56b');
    R(sx, 21, 2, 4, '#543b35');
    R(sx, 7, 1, 9, '#ffffff88');
  } else if (tool === 'spear') {
    R(sx, 2, 1, 24, '#6a4a30');
    R(sx - 1, 0, 3, 3, '#c8d0d8');
    R(sx, -1, 1, 1, '#eef4f8');
  } else if (tool === 'staff') {
    R(sx, 5, 2, 21, '#6a4a30');
    R(sx - 1, 3, 4, 3, '#8a6a48');
    R(sx, 2, 2, 2, '#9ff4e4');
  } else if (tool === 'rod') {
    R(sx, 6, 1, 18, '#8a6a48');
    R(face === 3 ? sx - 4 : sx + 1, 4, 4, 1, '#8a6a48');
    R(face === 3 ? sx - 4 : sx + 4, 5, 1, 8, '#e8e8e0aa');
  } else if (tool === 'basket') {
    R(sx - 1, 18, 5, 4, '#a8803e');
    R(sx - 1, 18, 5, 1, '#c8a050');
    R(sx, 16, 3, 2, '#a8803e');
    R(sx, 17, 1, 1, '#e05a3a');
    R(sx + 2, 17, 1, 1, '#f0c040');
  }
  c.restore();
}
// Sprite détouré d'un héros, mis en cache par apparence, direction et pas.
function canaanHeroSprite(look, face, frame, opts = {}) {
  const code = encodeLook(look),
    key = code + ':' + face + ':' + frame + ':' + (opts.tool || 'sword');
  let spr = CANAAN_HERO_SPRITES.get(key);
  if (!spr) {
    // Une apparence a de la place autour (ailes, chapeaux) : 12 px de chaque côté et au-dessus.
    const pad = look?.wear ? 12 : 0;
    spr = makeCanvas(48 + pad * 2, 60 + pad);
    const g = context2d(spr);
    g.translate(pad, pad);
    drawHeroArt(g, face, frame, look, opts);
    spr = canaanOutline(spr, 2);
    spr.padX = pad;
    spr.padY = pad;
    // Cache borné : quelques apparences à la fois (groupe de quatre, aperçu de création).
    if (CANAAN_HERO_SPRITES.size > 400) CANAAN_HERO_SPRITES.clear();
    CANAAN_HERO_SPRITES.set(key, spr);
  }
  return spr;
}
// Forme féline du Druide : panthère de la forêt en pixels 24x30 (échelle 2), pelage sombre aux marques de sève.
// face : 0 face, 1 droite, 2 dos, 3 gauche (miroir de la droite) ; step : pas de course.
function drawFeralArt(c, face, step) {
  const R = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  const D = '#1f2a24',
    M = '#2f4036',
    L = '#4a6352',
    G = '#7ee36a',
    E = '#e6ff8a',
    run = step === 1 ? 1 : step === 3 ? -1 : 0;
  c.save();
  if (face === 3) {
    c.translate(48, 0);
    c.scale(-1, 1);
  }
  c.scale(2, 2);
  R(2, 27, 20, 2, '#0a182055');
  if (face === 1 || face === 3) {
    // Profil : longue queue recourbée, corps bas et allongé, pattes fines en course, tête aux oreilles pointues.
    R(0, 9 - run, 1, 4, M);
    R(1, 12 - run, 1, 3, M);
    R(2, 14, 1, 2, M);
    R(3, 15, 1, 2, D);
    R(4, 15, 13, 5, M);
    R(5, 15, 11, 1, L);
    R(4, 19, 13, 1, D);
    R(6, 17, 1, 1, G);
    R(9, 16, 1, 1, G);
    R(11, 18, 1, 1, G);
    R(14, 16, 1, 1, G);
    R(5, 20, 2, 5 + run, D);
    R(8, 20, 1, 5 - run, M);
    R(13, 20, 1, 5 - run, D);
    R(15, 20, 2, 5 + run, M);
    R(4, 25 + run, 3, 1, D);
    R(15, 25 + run, 3, 1, L);
    R(16, 13, 2, 3, M);
    R(17, 11, 5, 5, M);
    R(18, 11, 3, 1, L);
    R(17, 9, 1, 2, D);
    R(18, 10, 1, 1, D);
    R(20, 9, 1, 2, D);
    R(21, 10, 1, 1, D);
    R(17, 10, 1, 1, G);
    R(21, 13, 2, 2, L);
    R(23, 13, 1, 1, '#2a1a1a');
    R(19, 12, 2, 1, E);
    R(20, 12, 1, 1, '#ffffff');
    R(21, 15, 2, 1, '#f4f4e8');
  } else if (face === 0) {
    // De face : tête fine aux oreilles pointues, yeux en amande, poitrail et queue enroulée sur le côté.
    R(17, 15, 1, 5, M);
    R(18, 19, 2, 1, M);
    R(8, 14, 8, 7, M);
    R(10, 15, 4, 5, L);
    R(11, 16, 2, 3, G);
    R(8, 20, 2, 6 + run, D);
    R(14, 20, 2, 6 - run, D);
    R(8, 25 + run, 2, 1, L);
    R(14, 25 - run, 2, 1, L);
    R(10, 21, 1, 4, M);
    R(13, 21, 1, 4, M);
    R(8, 6, 8, 8, M);
    R(9, 6, 6, 2, L);
    R(7, 4, 1, 3, D);
    R(8, 5, 1, 1, D);
    R(16, 4, 1, 3, D);
    R(15, 5, 1, 1, D);
    R(7, 5, 1, 1, G);
    R(16, 5, 1, 1, G);
    R(9, 9, 2, 1, E);
    R(13, 9, 2, 1, E);
    R(10, 9, 1, 1, '#ffffff');
    R(13, 9, 1, 1, '#ffffff');
    R(10, 11, 4, 3, L);
    R(11, 11, 2, 1, '#2a1a1a');
    R(10, 13, 1, 1, '#f4f4e8');
    R(13, 13, 1, 1, '#f4f4e8');
    R(6, 12, 2, 1, '#9aa69e');
    R(16, 12, 2, 1, '#9aa69e');
  } else {
    // De dos : échine marquée de sève, oreilles pointues et queue dressée.
    R(8, 13, 8, 8, M);
    R(9, 13, 6, 2, L);
    R(11, 14, 2, 6, G);
    R(8, 20, 2, 6 + run, D);
    R(14, 20, 2, 6 - run, D);
    R(11, 20, 2, 2, M);
    R(12, 22, 1, 3, M);
    R(13, 24, 2, 1, M);
    R(8, 6, 8, 7, M);
    R(9, 6, 6, 2, D);
    R(7, 4, 1, 3, D);
    R(8, 5, 1, 1, D);
    R(16, 4, 1, 3, D);
    R(15, 5, 1, 1, D);
    R(7, 5, 1, 1, G);
    R(16, 5, 1, 1, G);
  }
  c.restore();
}
function canaanFeralSprite(face, frame) {
  const key = 'feral:' + face + ':' + frame;
  let spr = CANAAN_HERO_SPRITES.get(key);
  if (!spr) {
    spr = makeCanvas(48, 60);
    drawFeralArt(context2d(spr), face, frame);
    spr = canaanOutline(spr, 2);
    CANAAN_HERO_SPRITES.set(key, spr);
  }
  return spr;
}

export const CANAAN_HERO_ART = Object.freeze({
  /** @param {Partial<typeof hooks>} links */
  connect(links) {
    Object.assign(hooks, links);
  },
  sprites: CANAAN_HERO_SPRITES,
  drawSkinParts,
  drawSkinFx,
  drawHeroArt,
  drawFeralArt,
  heroSprite: canaanHeroSprite,
  feralSprite: canaanFeralSprite
});
