// @ts-check
// Sprites des animaux de la vie du monde (de profil, vers la droite), sur une grille agrandie 2 fois avec leur
// contour sombre, mis en cache par espèce, variante de pelage et pas de marche. La vie du monde (scripts/life.js) les
// fait se promener. Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).
import { CANAAN_PIXEL_KIT } from './pixel-kit.js';

const { makeCanvas, context2d, outlineSprite: canaanOutline } = CANAAN_PIXEL_KIT;
// Chaque dessin reçoit R(x, y, l, h, couleur) sur une grille agrandie 2 fois, et le pas de marche (0 ou 1).
const ART = {
  // Crabe des sables, vu de dessus : carapace, pinces levées, pattes qui alternent à chaque pas.
  crabe: {
    w: 15,
    h: 10,
    pal: [
      ['#d8582e', '#9e3a1c', '#f08a52'],
      ['#c8743a', '#8a4a22', '#e8a060']
    ],
    draw(R, f, [m, d, l]) {
      for (const [x, y] of f
        ? [
            [1, 4],
            [2, 7],
            [11, 3],
            [12, 6]
          ]
        : [
            [1, 5],
            [2, 8],
            [11, 4],
            [12, 7]
          ])
        R(x, y, 2, 1, d);
      R(4, 3, 7, 6, m);
      R(3, 4, 9, 4, m);
      R(5, 3, 4, 2, l);
      R(4, 8, 7, 1, d);
      R(0, f ? 0 : 1, 3, 3, m);
      R(12, f ? 1 : 0, 3, 3, m);
      R(0, f ? 0 : 1, 1, 1, l);
      R(14, f ? 1 : 0, 1, 1, l);
      R(2, 2, 2, 2, d);
      R(11, 2, 2, 2, d);
      R(6, 1, 1, 2, d);
      R(8, 1, 1, 2, d);
      R(6, 0, 1, 1, '#1a1418');
      R(8, 0, 1, 1, '#1a1418');
    }
  },
  // Chat du camp, de profil : queue en l'air, oreilles pointues.
  chat: {
    w: 14,
    h: 10,
    pal: [
      ['#e89a4a', '#b86a2a', '#f8c890'],
      ['#4a4a52', '#2a2a30', '#7a7a84']
    ],
    draw(R, f, [m, d, l]) {
      R(2, 4, 8, 4, m);
      R(3, 4, 6, 1, l);
      R(9, 2, 4, 4, m);
      R(9, 1, 1, 1, m);
      R(12, 1, 1, 1, m);
      R(11, 3, 1, 1, '#1a1418');
      R(13, 4, 1, 1, '#f0a0a0');
      R(0, f ? 1 : 2, 1, 3, d);
      R(1, 3, 1, 2, m);
      R(3, 8, 1, 2, d);
      R(f ? 7 : 6, 8, 1, 2, d);
      R(9, 8, 1, 2, d);
      R(4, 5, 4, 1, d);
    }
  },
  // Chien du camp : oreilles tombantes, queue qui remue.
  chien: {
    w: 16,
    h: 12,
    pal: [['#c8945a', '#8e5a30', '#ecc890']],
    draw(R, f, [m, d, l]) {
      R(2, 4, 10, 5, m);
      R(3, 4, 8, 1, l);
      R(11, 1, 5, 5, m);
      R(11, 1, 2, 4, d);
      R(14, 3, 1, 1, '#1a1418');
      R(15, 5, 1, 1, '#1a1418');
      R(0, f ? 2 : 3, 2, 2, m);
      R(3, 9, 2, 3, d);
      R(f ? 8 : 7, 9, 2, 3, d);
      R(10, 9, 2, 3, d);
      R(5, 6, 4, 1, d);
      R(12, 6, 3, 1, '#d8483a');
    }
  },
  lapin: {
    w: 13,
    h: 11,
    pal: [
      ['#9a8068', '#6e5a48', '#c8b49a'],
      ['#d8d0c4', '#a8a098', '#ffffff']
    ],
    draw(R, f, [m, d, l]) {
      R(2, 5, 8, 5, m);
      R(3, 9, 6, 1, d);
      R(1, 6, 2, 2, '#ffffff');
      R(8, 3, 4, 4, m);
      R(9, 0, 1, 4, m);
      R(11, 0, 1, 4, d);
      R(10, 4, 1, 1, '#1a1418');
      R(12, 5, 1, 1, '#e88a8a');
      R(4, 6, 4, 2, l);
      R(3, 10, 2, 1, d);
      R(f ? 8 : 7, 10, 2, 1, d);
    }
  },
  mouton: {
    w: 17,
    h: 13,
    pal: [['#f0ece4', '#c8c0b4', '#ffffff']],
    draw(R, f, [m, d, l]) {
      R(2, 3, 12, 7, m);
      R(1, 4, 14, 5, m);
      for (const [x, y] of [
        [3, 2],
        [7, 2],
        [11, 2],
        [2, 8],
        [6, 9],
        [10, 9]
      ])
        R(x, y, 3, 2, l);
      R(2, 9, 12, 1, d);
      R(13, 3, 4, 5, '#3a3030');
      R(14, 4, 1, 1, '#f0f0f0');
      R(12, 3, 2, 2, m);
      R(3, 10, 2, f ? 3 : 2, '#3a3030');
      R(6, 10, 2, f ? 2 : 3, '#3a3030');
      R(10, 10, 2, f ? 3 : 2, '#3a3030');
      R(12, 10, 2, f ? 2 : 3, '#3a3030');
    }
  },
  poule: {
    w: 10,
    h: 11,
    pal: [
      ['#f4f0e8', '#c8c0b0', '#ffffff'],
      ['#a8643a', '#7a4628', '#c8844a']
    ],
    draw(R, f, [m, d, l]) {
      R(1, 4, 7, 5, m);
      R(0, 3, 3, 3, d);
      R(6, 1, 3, 4, m);
      R(7, 0, 2, 1, '#e03a2a');
      R(9, 3, 1, 1, '#f0b030');
      R(8, 2, 1, 1, '#1a1418');
      R(8, 4, 1, 1, '#e03a2a');
      R(2, 5, 4, 2, l);
      R(3, 9, 1, 2, '#f0b030');
      R(f ? 6 : 5, 9, 1, 2, '#f0b030');
    }
  },
  cerf: {
    w: 19,
    h: 19,
    pal: [
      ['#a07850', '#704e30', '#c8a07a'],
      ['#9ad8ff', '#5a9ad0', '#e0f8ff']
    ],
    draw(R, f, [m, d, l], opts) {
      R(2, 8, 12, 6, m);
      R(3, 7, 10, 2, d);
      R(4, 12, 8, 2, l);
      R(1, 8, 2, 2, '#ffffff');
      R(12, 4, 3, 6, m);
      R(13, 2, 5, 4, m);
      R(17, 3, 2, 2, d);
      R(18, 3, 1, 1, '#1a1418');
      R(15, 3, 1, 1, '#1a1418');
      R(13, 0, 1, 3, opts.glow ? '#ffffff' : '#d8c8a0');
      R(11, 0, 3, 1, opts.glow ? '#ffffff' : '#d8c8a0');
      R(15, 0, 1, 2, opts.glow ? '#ffffff' : '#d8c8a0');
      R(3, 14, 2, 5, d);
      R(f ? 6 : 5, 14, 2, 5, m);
      R(10, 14, 2, 5, d);
      R(f ? 12 : 13, 14, 2, 5, m);
      if (opts.glow)
        for (const [x, y] of [
          [5, 9],
          [9, 10],
          [7, 8]
        ])
          R(x, y, 1, 1, '#ffffff');
    }
  },
  renard: {
    w: 17,
    h: 10,
    pal: [['#d8742a', '#a04e1a', '#f0a050']],
    draw(R, f, [m, d, l]) {
      R(0, 3, 5, 3, m);
      R(0, 4, 2, 2, '#f8f0e0');
      R(4, 3, 9, 4, m);
      R(5, 6, 6, 1, '#f8f0e0');
      R(12, 1, 4, 4, m);
      R(12, 0, 1, 2, d);
      R(15, 0, 1, 2, d);
      R(15, 3, 2, 2, '#f8f0e0');
      R(16, 3, 1, 1, '#1a1418');
      R(14, 2, 1, 1, '#1a1418');
      R(5, 7, 1, 3, '#2a1a14');
      R(f ? 8 : 7, 7, 1, 3, '#2a1a14');
      R(10, 7, 1, 3, '#2a1a14');
      R(f ? 12 : 11, 7, 1, 3, '#2a1a14');
    }
  },
  // Faisan : longue queue rayée, tête verte à joue rouge, collier blanc.
  faisan: {
    w: 18,
    h: 11,
    pal: [['#b0602a', '#7a3e1a', '#d8904a']],
    draw(R, f, [m, d, l]) {
      R(0, 3, 6, 2, d);
      R(1, 4, 6, 1, l);
      R(5, 4, 7, 4, m);
      R(6, 5, 5, 1, l);
      R(7, 7, 4, 1, d);
      R(11, 2, 3, 4, '#2a6a3a');
      R(12, 1, 3, 2, '#2a6a3a');
      R(13, 2, 2, 2, '#d8302a');
      R(11, 5, 3, 1, '#f4f0e0');
      R(15, 2, 2, 1, '#e0b040');
      R(14, 2, 1, 1, '#1a1418');
      R(7, 8, 1, 3, '#8a6a3a');
      R(f ? 10 : 9, 8, 1, 3, '#8a6a3a');
    }
  },
  // Canard colvert : tête verte, collier blanc, poitrine brune, bec jaune.
  canard: {
    w: 14,
    h: 10,
    pal: [['#c8c0b0', '#8a8478', '#e8e0d0']],
    draw(R, f, [m, d, l]) {
      R(1, 4, 9, 4, m);
      R(0, 4, 2, 2, d);
      R(2, 7, 7, 1, d);
      R(3, 5, 5, 1, l);
      R(7, 4, 3, 3, '#8a5a3a');
      R(8, 1, 4, 4, '#2a7a4a');
      R(8, 4, 3, 1, '#f4f0e0');
      R(12, 2, 2, 2, '#e8b020');
      R(10, 2, 1, 1, '#1a1418');
      R(4, 8, 1, 2, '#e89020');
      R(f ? 7 : 6, 8, 1, 2, '#e89020');
    }
  },
  // Chèvre des sables : pelage clair, cornes recourbées, barbichette.
  chevre: {
    w: 16,
    h: 13,
    pal: [['#e0c8a0', '#b09870', '#f4e4c4']],
    draw(R, f, [m, d, l]) {
      R(2, 4, 10, 5, m);
      R(3, 5, 8, 1, l);
      R(1, 4, 2, 2, d);
      R(11, 2, 4, 4, m);
      R(11, 0, 2, 3, '#7a6a5a');
      R(10, 0, 1, 2, '#7a6a5a');
      R(14, 3, 1, 1, '#1a1418');
      R(13, 6, 2, 2, d);
      R(3, 9, 1, 4, d);
      R(f ? 6 : 5, 9, 1, 4, d);
      R(9, 9, 1, 4, d);
      R(f ? 11 : 10, 9, 1, 4, d);
    }
  },
  ecureuil: {
    w: 10,
    h: 10,
    pal: [['#b0582a', '#7a3a1a', '#d8804a']],
    draw(R, f, [m, d, l]) {
      R(0, 1, 3, 7, m);
      R(1, 0, 3, 2, l);
      R(3, 5, 4, 3, m);
      R(6, 3, 3, 3, m);
      R(8, 4, 1, 1, '#1a1418');
      R(7, 2, 1, 1, d);
      R(4, 6, 2, 1, '#f0d8b0');
      R(3, 8, 1, 2, d);
      R(f ? 6 : 5, 8, 1, 2, d);
    }
  },
  grenouille: {
    w: 9,
    h: 6,
    pal: [['#4a9a3a', '#2e6a2a', '#7ac85a']],
    draw(R, f, [m, d, l]) {
      R(1, 2, 6, 3, m);
      R(5, 1, 2, 1, m);
      R(6, 1, 1, 1, '#1a1418');
      R(2, 4, 4, 1, l);
      R(0, f ? 3 : 4, 2, 2, d);
      R(6, 4, 2, 2, d);
    }
  },
  heron: {
    w: 11,
    h: 19,
    pal: [['#9aaab8', '#6a7a8a', '#d8e0e8']],
    draw(R, f, [m, d, l]) {
      R(1, 6, 7, 5, m);
      R(0, 7, 2, 3, d);
      R(2, 7, 4, 2, l);
      R(6, 2, 2, 5, l);
      R(6, 0, 3, 3, l);
      R(8, 1, 3, 1, '#e0b030');
      R(7, 1, 1, 1, '#1a1418');
      R(5, 0, 2, 1, '#2a2a34');
      R(3, 11, 1, 8, '#c8a050');
      R(f ? 6 : 5, 11, 1, 8, '#c8a050');
    }
  },
  // Tortue de mer, de profil : carapace bombée à écailles, nageoires qui rament sur le sable, tête ronde.
  tortue_mer: {
    w: 21,
    h: 11,
    pal: [
      ['#4a7a52', '#2e5238', '#78a870'],
      ['#6a7a42', '#46542a', '#98a860']
    ],
    draw(R, f, [m, d, l]) {
      R(4, 2, 12, 5, m);
      R(6, 1, 8, 1, m);
      R(3, 4, 14, 3, m);
      R(6, 2, 3, 2, l);
      R(10, 2, 3, 2, l);
      R(13, 3, 2, 2, l);
      R(5, 4, 2, 2, d);
      R(8, 4, 3, 2, d);
      R(12, 5, 2, 1, d);
      R(3, 7, 14, 1, '#d8c890');
      R(16, 4, 4, 3, '#8ab07a');
      R(18, 4, 1, 1, '#1a1418');
      R(19, 6, 1, 1, '#5a7a4a');
      R(f ? 12 : 13, 7, 4, 2, '#7aa06a');
      R(f ? 4 : 3, 7, 3, 2, '#7aa06a');
      R(1, 6, 3, 1, '#7aa06a');
    }
  },
  tortue: {
    w: 13,
    h: 7,
    pal: [['#5a7a3a', '#3a5228', '#8aa858']],
    draw(R, f, [m, d, l]) {
      R(2, 1, 8, 4, m);
      R(3, 0, 6, 1, m);
      R(4, 1, 2, 2, d);
      R(7, 2, 2, 2, d);
      R(10, 2, 3, 2, '#8a9a5a');
      R(11, 2, 1, 1, '#1a1418');
      R(2, 5, 2, 2, '#8a9a5a');
      R(f ? 8 : 7, 5, 2, 2, '#8a9a5a');
    }
  },
  herisson: {
    w: 11,
    h: 7,
    pal: [['#6a4a30', '#3e2a1a', '#a08060']],
    draw(R, f, [m, d, l]) {
      R(1, 1, 7, 5, m);
      for (let k = 0; k < 4; k++) R(1 + k * 2, 0, 1, 2, d);
      R(1, 2, 1, 1, l);
      R(5, 2, 1, 1, l);
      R(7, 3, 3, 3, '#d8b890');
      R(10, 4, 1, 1, '#1a1418');
      R(8, 3, 1, 1, '#1a1418');
      R(2, 6, 1, 1, d);
      R(f ? 6 : 5, 6, 1, 1, d);
    }
  },
  lezard: {
    w: 13,
    h: 5,
    pal: [['#c8a060', '#8a6a3a', '#e8c888']],
    draw(R, f, [m, d, l]) {
      R(0, 2, 4, 1, m);
      R(3, 1, 6, 2, m);
      R(4, 1, 4, 1, l);
      R(9, 1, 3, 2, m);
      R(11, 1, 1, 1, '#1a1418');
      R(4, f ? 3 : 4, 1, 1, d);
      R(7, f ? 4 : 3, 1, 1, d);
    }
  },
  // Animaux des Tréfonds.
  taupe: {
    w: 14,
    h: 8,
    pal: [['#4a3a34', '#2e2420', '#6e5a50']],
    draw(R, f, [m, d, l]) {
      R(1, 2, 10, 5, m);
      R(0, 3, 12, 3, m);
      R(2, 2, 7, 1, l);
      R(11, 3, 2, 3, '#e8a0a0');
      R(13, 4, 1, 1, '#f0b0b0');
      R(10, 3, 1, 1, '#1a1418');
      R(1, 7, 3, 1, '#e8c8b0');
      R(f ? 8 : 7, 7, 3, 1, '#e8c8b0');
      R(0, 5, 1, 2, d);
    }
  },
  salamandre: {
    w: 15,
    h: 5,
    pal: [['#e8702a', '#a8401a', '#ffb060']],
    draw(R, f, [m, d, l]) {
      R(0, 3, 4, 1, m);
      R(3, 2, 7, 2, m);
      R(4, 2, 1, 1, '#1a1418');
      R(6, 2, 1, 1, '#1a1418');
      R(8, 2, 1, 1, '#1a1418');
      R(10, 1, 4, 3, m);
      R(11, 1, 2, 1, l);
      R(13, 2, 1, 1, '#1a1418');
      R(4, f ? 4 : 3, 1, 1, d);
      R(9, f ? 3 : 4, 1, 1, d);
    }
  },
  crapaud: {
    w: 11,
    h: 8,
    pal: [['#6a7a3a', '#46522a', '#9aaa5a']],
    draw(R, f, [m, d, l]) {
      R(1, 2, 9, 5, m);
      R(2, 1, 3, 2, m);
      R(7, 1, 3, 2, m);
      R(3, 1, 1, 1, '#f0d040');
      R(8, 1, 1, 1, '#f0d040');
      R(2, 5, 7, 1, '#c8c890');
      R(3, 3, 1, 1, d);
      R(6, 4, 1, 1, d);
      R(0, f ? 6 : 7, 3, 1, d);
      R(8, f ? 7 : 6, 3, 1, d);
    }
  },
  fennec: {
    w: 13,
    h: 11,
    pal: [['#e8c890', '#b8985a', '#fff0d0']],
    draw(R, f, [m, d, l]) {
      R(0, 4, 3, 3, m);
      R(0, 5, 1, 1, '#3a2a1a');
      R(3, 5, 6, 3, m);
      R(9, 3, 3, 3, m);
      R(8, 0, 2, 4, m);
      R(11, 0, 2, 4, m);
      R(9, 1, 1, 2, '#f0a8a0');
      R(12, 4, 1, 1, '#1a1418');
      R(10, 4, 1, 1, '#1a1418');
      R(4, 7, 4, 1, l);
      R(4, 8, 1, 3, d);
      R(f ? 8 : 7, 8, 1, 3, d);
    }
  },
  // Animaux de la ferme du Camp de l'Aurore (camp-life.js) : vache (noire et blanche ou rousse) et cochon.
  vache: {
    w: 20,
    h: 15,
    pal: [
      ['#f4f0e8', '#c8c0b4', '#ffffff', '#2a2224'],
      ['#b07a4e', '#7e5232', '#d0a070', '#f2ebe0']
    ],
    draw(R, f, [m, d, l, s]) {
      R(2, 4, 13, 7, m);
      R(3, 3, 11, 1, m);
      R(3, 4, 10, 2, l);
      R(3, 10, 11, 1, d);
      R(4, 5, 3, 3, s);
      R(9, 4, 3, 2, s);
      R(11, 7, 3, 3, s);
      R(6, 8, 2, 2, s);
      R(15, 3, 4, 5, m);
      R(15, 3, 2, 2, s);
      R(18, 6, 2, 3, '#e8a8a0');
      R(19, 7, 1, 1, '#9a5a5a');
      R(16, 4, 1, 1, '#1a1418');
      R(15, 1, 1, 2, '#e8e0c8');
      R(18, 1, 1, 2, '#e8e0c8');
      R(14, 3, 1, 2, d);
      R(1, 4, 1, 5, d);
      R(0, 8, 1, 2, '#2a2224');
      R(7, 11, 3, 1, '#f0b0b0');
      R(3, 11, 2, f ? 4 : 3, d);
      R(5, 11, 2, f ? 3 : 4, m);
      R(11, 11, 2, f ? 4 : 3, d);
      R(13, 11, 2, f ? 3 : 4, m);
      R(3, f ? 14 : 13, 2, 1, '#2a2224');
      R(13, f ? 13 : 14, 2, 1, '#2a2224');
    }
  },
  cochon: {
    w: 15,
    h: 11,
    pal: [['#f0a8a0', '#c87a74', '#ffc8c0']],
    draw(R, f, [m, d, l]) {
      R(2, 3, 10, 6, m);
      R(1, 4, 12, 4, m);
      R(3, 4, 6, 2, l);
      R(2, 8, 10, 1, d);
      R(11, 3, 3, 5, m);
      R(13, 5, 2, 2, '#d8807a');
      R(14, 5, 1, 1, '#7a3a3a');
      R(12, 4, 1, 1, '#1a1418');
      R(11, 2, 2, 2, d);
      R(0, 3, 1, 2, d);
      R(1, 2, 1, 1, d);
      R(3, 9, 2, f ? 2 : 1, d);
      R(5, 9, 2, f ? 1 : 2, m);
      R(9, 9, 2, f ? 2 : 1, d);
      R(11, 9, 2, f ? 1 : 2, m);
    }
  },
  chameau: {
    w: 22,
    h: 20,
    pal: [['#c89a5a', '#9a7038', '#e0b878']],
    draw(R, f, [m, d, l]) {
      R(3, 8, 13, 5, m);
      R(5, 5, 4, 4, m);
      R(10, 6, 4, 3, m);
      R(6, 5, 2, 1, l);
      R(15, 4, 3, 6, m);
      R(16, 2, 5, 3, m);
      R(20, 3, 2, 2, d);
      R(18, 2, 1, 1, '#1a1418');
      R(2, 9, 2, 3, d);
      R(4, 12, 10, 1, d);
      R(4, 13, 2, 7, d);
      R(f ? 8 : 7, 13, 2, 7, m);
      R(12, 13, 2, 7, d);
      R(f ? 14 : 15, 13, 2, 7, m);
    }
  }
};
const sprites = new Map();
function sprite(kind, variant, frame, opts) {
  const key = kind + variant + frame + (opts.glow ? 'g' : '');
  let spr = sprites.get(key);
  if (spr) return spr;
  const art = ART[kind],
    cv = makeCanvas(art.w * 2 + 4, art.h * 2 + 4);
  const g = context2d(cv);
  g.imageSmoothingEnabled = false;
  g.translate(2, 2);
  g.scale(2, 2);
  const R = (x, y, w, h, col) => {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  };
  art.draw(R, frame, art.pal[variant % art.pal.length], opts);
  spr = canaanOutline(cv, 2);
  sprites.set(key, spr);
  return spr;
}

export const CANAAN_FAUNA_ART = Object.freeze({ sprite });
