// @ts-check
// Icônes des repas cuisinés (32 × 32), une par recette de PROF_RECIPES (repère ⟦meal_<recette>⟧) : le plat se
// reconnaît à son contenant (bol, marmite, assiette, planche, brochette, tasse, verre, tajine, papillote, cloche) et
// à ce qu'il contient (poisson, viande, herbe, sauce aux couleurs de l'ingrédient). Même facture que les autres
// icônes illustrées (icon-art.js) : formes pleines cernées d'encre, ombres en aplat, reflets clairs.
// Module ES (src/canaan/client/), fusionné dans CANAAN_ICON_ART par icon-art.js.
import { svgPen } from './svg-pen.js';

const {
  ink: INK,
  p,
  s,
  c,
  e,
  r,
  l,
  L,
  hi,
  g,
  star
} = svgPen({
  width: 1.8,
  radius: 1.5,
  line: 1.6,
  light: 1.4,
  lightOpacity: '.7',
  center: 16
});
// Palette.
const PLATE = '#eeeae2',
  PLATED = '#d2cbbf',
  CERAMIC = '#e4ddd0',
  CERAMICD = '#b4aa9a',
  WOOD = '#a8743f',
  WOODD = '#6a4424',
  IRON = '#4a4a56',
  IRONL = '#6e6e7c',
  STEAM = '#e8eef4',
  LEMON = '#ffe05a',
  HERB = '#5fcf5a',
  HERBD = '#2f8a3a',
  GOLD = '#f2c95e',
  GOLDD = '#9a6a22',
  FIRE = '#ff9a3a',
  FIREL = '#ffe08a',
  RED = '#e5484d';

// ---------------------------------------------------------------- Pièces
// Tracé d'une ellipse (pour les aplats sans contour).
/** @param {number} cx @param {number} cy @param {number} rx @param {number} ry */
const ell = (cx, cy, rx, ry) =>
  'M' +
  (cx - rx) +
  ' ' +
  cy +
  ' A' +
  rx +
  ' ' +
  ry +
  ' 0 1 0 ' +
  (cx + rx) +
  ' ' +
  cy +
  ' A' +
  rx +
  ' ' +
  ry +
  ' 0 1 0 ' +
  (cx - rx) +
  ' ' +
  cy +
  ' Z';
// Point plein sans contour.
/** @param {number} x @param {number} y @param {number} rad @param {string} f */
const dot = (x, y, rad, f) => '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + f + '"/>';
// Vapeur : volutes au-dessus du plat (y : bas des volutes).
/** @param {number} y @param {number[]} xs */
const steam = (y, xs = [11, 16, 21]) =>
  xs
    .map(x =>
      l(
        'M' +
          x +
          ' ' +
          y +
          ' C' +
          (x - 1.5) +
          ' ' +
          (y - 2.5) +
          ' ' +
          (x + 1.5) +
          ' ' +
          (y - 3.5) +
          ' ' +
          x +
          ' ' +
          (y - 6),
        STEAM,
        1.4
      )
    )
    .join('');
// Fumée grise (plats fumés).
/** @param {number} x @param {number} y */
const smoke = (x, y) =>
  l(
    'M' +
      x +
      ' ' +
      y +
      ' C' +
      (x - 3) +
      ' ' +
      (y - 3) +
      ' ' +
      (x + 3) +
      ' ' +
      (y - 5) +
      ' ' +
      x +
      ' ' +
      (y - 9),
    '#8a8a92',
    2.2
  ) +
  l(
    'M' +
      (x + 5) +
      ' ' +
      (y - 1) +
      ' C' +
      (x + 3) +
      ' ' +
      (y - 4) +
      ' ' +
      (x + 7) +
      ' ' +
      (y - 6) +
      ' ' +
      (x + 5) +
      ' ' +
      (y - 9),
    '#a8a8b0',
    1.6
  );
// Assiette vue de biais.
const plate = (y = 23) => e(16, y, 14, 5.6, PLATE) + s(ell(16, y - 0.4, 10, 3.6), PLATED);
// Planche de bois à poignée.
const board = () =>
  r(2.5, 19, 24, 9, WOOD, 2) +
  s('M2.5 25 L26.5 25 L26.5 26 C26.5 27 25.5 28 24.5 28 L4.5 28 C3.5 28 2.5 27 2.5 26 Z', WOODD) +
  r(26, 22, 4, 3, WOODD, 1);
// Bol de soupe : surface de la couleur du potage, garniture par-dessus.
/** @param {string} soup @param {string} garnish */
const bowl = (soup, garnish = '', col = CERAMIC, dark = CERAMICD) =>
  r(11.5, 25.5, 9, 3.5, dark, 1.2) +
  p('M3 15 C3 23 9 28 16 28 C23 28 29 23 29 15 Z', col) +
  s('M16 15 L29 15 C29 23 23 28 16 28 Z', dark) +
  e(16, 15, 13, 3.8, soup) +
  hi('M6 18.5 C7 21.5 9 23.5 11.5 24.5') +
  garnish;
// Marmite : ragoût à ras bord, morceaux par-dessus.
/** @param {string} stew @param {string} chunks */
const pot = (stew, chunks = '', col = IRON, rim = IRONL) =>
  L('M4 17 L1.5 17 M28 17 L30.5 17', rim, 2) +
  p('M5 14 L27 14 L26 25 C26 27.5 24 29 21.5 29 L10.5 29 C8 29 6 27.5 6 25 Z', col) +
  s('M16 14 L27 14 L26 25 C26 27.5 24 29 21.5 29 L16 29 Z', '#00000033') +
  e(16, 13.5, 13, 3.8, rim) +
  e(16, 13.5, 10.5, 2.6, stew) +
  hi('M8 17 L8.5 25') +
  chunks;
// Tasse sur sa soucoupe : infusion de la couleur donnée, feuille ou fleur par-dessus.
/** @param {string} tea @param {string} top */
const cup = (tea, top = '', col = '#f0ece4') =>
  e(16, 26, 13, 3.2, col) +
  L('M24.5 15.5 C29 15.5 29 21.5 23.5 21.5', col, 2) +
  p('M6.5 13 L25.5 13 C25.5 20.5 22 25 16 25 C10 25 6.5 20.5 6.5 13 Z', col) +
  s('M16 13 L25.5 13 C25.5 20.5 22 25 16 25 Z', '#00000018') +
  e(16, 13, 9.5, 2.6, tea) +
  hi('M9 16 C9.5 19 11 21.5 13 22.5') +
  top;
// Brochette en diagonale : morceaux de couleurs alternées.
/** @param {string[]} chunks */
const skewer = chunks =>
  L('M4 28 L28 4', WOOD, 1.4) +
  chunks
    .map((col, k) =>
      g('rotate(-45 ' + (9 + k * 5) + ' ' + (23 - k * 5) + ')', r(6 + k * 5, 19.5 - k * 5, 6, 7, col, 1.5))
    )
    .join('');
// Poisson cuit couché sur l'assiette (corps, ventre, nageoire) ; extra : marques, garniture.
/** @param {string} body @param {string} belly @param {string} fin */
const plateFish = (body, belly, fin, extra = '', y = 19) =>
  g(
    'translate(16 ' + y + ') scale(.78) translate(-16 -16)',
    p('M3 16 C7 9 15 8 21 11.5 L28 7 L26.5 16 L28 25 L21 20.5 C15 24 7 23 3 16 Z', body) +
      s('M5 17.5 C9 21 15 21.5 20 19 C15 18 9 18 5 17.5 Z', belly) +
      p('M11 10.5 C12.5 7.5 15 6.5 17 7.5 L16 10.5 Z', fin) +
      c(8.5, 14.5, 1.5, '#f4f0e8') +
      extra
  );
// Marques du gril sur un poisson (dans son repère).
const grill = l('M11 11 L9 20 M15 10.5 L13 21 M19 11.5 L17.5 20.5', '#4a2a14', 1.6);
// Rondelle de citron.
/** @param {number} x @param {number} y */
const lemon = (x, y, rad = 3.2) =>
  c(x, y, rad, LEMON) +
  l(
    'M' +
      (x - rad + 1) +
      ' ' +
      y +
      ' L' +
      (x + rad - 1) +
      ' ' +
      y +
      ' M' +
      x +
      ' ' +
      (y - rad + 1) +
      ' L' +
      x +
      ' ' +
      (y + rad - 1),
    '#e0b020',
    0.9
  );
// Brin d'herbe aromatique.
/** @param {number} x @param {number} y */
const sprig = (x, y, col = HERB, dark = HERBD) =>
  p(
    'M' +
      x +
      ' ' +
      y +
      ' C' +
      (x - 4) +
      ' ' +
      (y - 1) +
      ' ' +
      (x - 5) +
      ' ' +
      (y - 4) +
      ' ' +
      (x - 4) +
      ' ' +
      (y - 6) +
      ' C' +
      (x - 1) +
      ' ' +
      (y - 5) +
      ' ' +
      (x + 0.5) +
      ' ' +
      (y - 3) +
      ' ' +
      x +
      ' ' +
      y +
      ' Z',
    col
  ) +
  p(
    'M' +
      x +
      ' ' +
      y +
      ' C' +
      (x + 4) +
      ' ' +
      (y - 1) +
      ' ' +
      (x + 5) +
      ' ' +
      (y - 4) +
      ' ' +
      (x + 4) +
      ' ' +
      (y - 6) +
      ' C' +
      (x + 1) +
      ' ' +
      (y - 5) +
      ' ' +
      (x - 0.5) +
      ' ' +
      (y - 3) +
      ' ' +
      x +
      ' ' +
      y +
      ' Z',
    col
  ) +
  l('M' + x + ' ' + (y + 0.5) + ' L' + x + ' ' + (y - 4), dark, 1);
// Petites flammes (flambé, gril sur le feu).
/** @param {number} x @param {number} y */
const flames = (x, y, k = 1) =>
  g(
    'translate(' + x + ' ' + y + ') scale(' + k + ')',
    p(
      'M0 0 C-4 0 -5 -3 -3.5 -6 C-3 -4.5 -2 -4 -1.5 -4.5 C-2 -7 0 -9 1 -11 C2 -8 5 -6 4 -2.5 C3.5 -0.8 2 0 0 0 Z',
      FIRE
    ) +
      s(
        'M0 -1 C-1.6 -1 -2 -2.5 -1.2 -4 C-0.5 -3 0.2 -3.5 0.4 -5.5 C1.6 -4 2.2 -2.6 1.6 -1.6 C1.2 -1.1 0.8 -1 0 -1 Z',
        FIREL
      )
  );
// Étincelle à quatre branches (plats rares, festins).
/** @param {number} x @param {number} y */
const twinkle = (x, y, rad = 3, col = '#fff6c0') => p(star(4, rad, rad * 0.32, x, y), col);
// Morceau de poisson ou de viande dans un ragoût.
/** @param {number} x @param {number} y @param {string} col */
const chunk = (x, y, col) => e(x, y, 2.6, 1.7, col);

// ---------------------------------------------------------------- Les repas
/** @type {Record<string, string>} */
const M = {
  // ------------------------------------------------ Poissons
  // Soupe de gardon : bouillon clair, queue argentée qui dépasse.
  meal_soupe:
    bowl(
      '#e8d8a8',
      chunk(11, 15, '#c8d2dc') +
        chunk(20, 14.5, '#c8d2dc') +
        p('M17 15 L21 9.5 L22.5 13 L25 11.5 L23 16 Z', '#b8c6d4') +
        dot(13, 14, 0.9, HERB) +
        dot(16, 16, 0.9, HERB)
    ) + steam(9, [10, 15]),
  // Truite grillée : poisson tacheté marqué du gril, citron.
  meal_grillade:
    plate() +
    plateFish(
      '#9a8a52',
      '#f0d8c0',
      '#6a804a',
      grill +
        '<circle cx="15" cy="13" r=".9" fill="' +
        INK +
        '"/><circle cx="19" cy="14.5" r=".9" fill="' +
        INK +
        '"/>'
    ) +
    lemon(25, 23),
  // Carpe mijotée : cocotte au couvercle entrouvert, sauce orangée.
  meal_mijote:
    pot('#d0803a', chunk(11, 13.5, '#f0c890') + chunk(20, 13, '#f0c890'), '#a84a2a', '#c8603a') +
    p('M14 9 C18 6 25 6 29 9 L28.5 10.5 C24 8.5 19 8.5 15 10.5 Z', '#c8603a') +
    c(21.5, 6.5, 1.6, '#e8d0b0') +
    steam(9, [8, 12]),
  // Silure aux épices : poisson brun piqueté de rouge, piment.
  meal_epices:
    plate() +
    plateFish(
      '#8a7a60',
      '#c8bca8',
      '#4a4236',
      dot(12, 13, 1, RED) +
        dot(16, 15, 1, '#ff7a2a') +
        dot(19, 12.5, 1, RED) +
        dot(14, 18, 1, '#ff7a2a') +
        dot(18, 18.5, 1, RED)
    ) +
    p('M22 25 C25 26 28 25 29.5 22.5 C27.5 23.5 25 23.5 22.5 23 Z', RED) +
    L('M22.5 24 L21 25.5', HERBD, 1),
  // Saumon fumé : tranches roses sur la planche, fumée.
  meal_fume:
    board() +
    p('M5 23 C7 19 11 19 13 22 C11 25 7 26 5 23 Z', '#f08a6a') +
    p('M10 23.5 C12 19.5 16 19.5 18 22.5 C16 25.5 12 26.5 10 23.5 Z', '#ff9a7a') +
    p('M15 23 C17 19 21 19 23 22 C21 25 17 26 15 23 Z', '#f08a6a') +
    l(
      'M7 22 C8.5 21 10 21 11 22 M12 22.5 C13.5 21.5 15 21.5 16 22.5 M17 22 C18.5 21 20 21 21 22',
      '#ffe0d0',
      1
    ) +
    smoke(10, 16) +
    smoke(19, 15),
  // Ragoût de thon : marmite, sauce tomate, cubes rouge sombre.
  meal_ragout:
    pot(
      '#c04a2a',
      chunk(10.5, 13.5, '#7a2a2a') +
        chunk(16, 12.5, '#8a3030') +
        chunk(21, 13.8, '#7a2a2a') +
        dot(13, 12.5, 0.9, HERB)
    ) + steam(8),
  // Brochette d'espadon : cubes de poisson et poivrons.
  meal_brochette: plate(24) + skewer(['#d8dce4', '#e5484d', '#d8dce4', '#5fcf5a', '#d8dce4']),
  // Festin astral : poisson de lune luisant sur un plat d'argent, étoiles.
  meal_astral:
    e(16, 23, 14.5, 5.8, '#c8d2e0') +
    s(ell(16, 22.6, 10.5, 3.8), '#a8b4c8') +
    plateFish('#8ab8ff', '#e0f0ff', '#4a7ad0', hi('M10 11.5 C13 10 16 10 18 11', 1.2)) +
    twinkle(6, 8) +
    twinkle(26, 6, 3.6) +
    twinkle(22, 12, 2) +
    twinkle(9, 14, 1.8),
  // Perche meunière : poisson doré au beurre, citron et persil.
  meal_meuniere:
    plate() +
    plateFish('#e0a850', '#ffe7b0', '#b07a2a', hi('M10 11.5 C13 10 16 10 18 11', 1.2)) +
    s('M6 25 C9 26.5 13 26.5 15 25.5 C12 25 9 24.5 6 25 Z', '#ffe080') +
    lemon(24.5, 23.5) +
    sprig(9, 25),
  // Quenelles de brochet : trois quenelles crème dans une sauce orangée.
  meal_quenelles:
    plate() +
    s(ell(16, 22.4, 9, 3.2), '#f0a050') +
    e(10.5, 20.5, 4.2, 2.6, '#f4ead0') +
    e(16.5, 22, 4.2, 2.6, '#f4ead0') +
    e(21.5, 19.5, 4.2, 2.6, '#f4ead0') +
    hi('M8.5 19.8 L11 19.4 M14.5 21.3 L17 20.9 M19.5 18.8 L22 18.4') +
    sprig(16, 18.5),
  // Anguille fumée : tronçons sombres et luisants, fumée.
  meal_fumee:
    board() +
    r(4.5, 20.5, 6, 4.5, '#5a5a3a', 2) +
    r(11.5, 20.5, 6, 4.5, '#6a6a44', 2) +
    r(18.5, 20.5, 6, 4.5, '#5a5a3a', 2) +
    l('M6 21.6 L9 21.6 M13 21.6 L16 21.6 M20 21.6 L23 21.6', '#d8d0a0', 1) +
    smoke(9, 16) +
    smoke(18, 15),
  // Mérou grillé : gros poisson rouge marqué du gril.
  meal_merou:
    plate() +
    g('translate(16 19) scale(1.08) translate(-16 -19)', plateFish('#c86a4a', '#f4c8a8', '#8a3a2a', grill)) +
    sprig(26, 25),
  // Raie aux câpres : aile en losange, câpres vertes.
  meal_raie:
    plate() +
    p('M4 19 C9 14 15 13 22 15 C26 16 28 18 28 19 C28 20 26 22 22 23 C15 25 9 24 4 19 Z', '#e8c8a0') +
    l('M8 19 L26 19 M10 17 C14 16 18 16 22 17 M10 21 C14 22 18 22 22 21', '#c09a70', 1) +
    c(12, 18, 1.4, '#6a9a3a') +
    c(16, 21, 1.4, '#6a9a3a') +
    c(20, 17.5, 1.4, '#6a9a3a') +
    c(23, 20.5, 1.4, '#6a9a3a'),
  // Poisson doré en croûte de sel : croûte blanche fendue d'or, étincelles.
  meal_dore:
    e(16, 23, 14.5, 5.8, GOLD) +
    s(ell(16, 22.6, 10.5, 3.8), GOLDD) +
    plateFish(
      '#f4f0e6',
      '#ffffff',
      '#e0d8c8',
      l('M9 14 L12 16 L11 19 M15 12 L17 15 L16 18 M20 13 L21.5 16', '#ffbe3a', 1.3)
    ) +
    twinkle(6, 9) +
    twinkle(25, 7, 3.4) +
    twinkle(21, 13, 1.8),
  // Papillote de poisson aveugle : papillote d'argent fermée, vapeur et citron.
  meal_papillote:
    plate() +
    p('M4 21 C7 15 25 15 28 21 C25 26 7 26 4 21 Z', '#c8d0da') +
    s('M4 21 C7 26 25 26 28 21 C24 23.5 8 23.5 4 21 Z', '#98a2ae') +
    L('M7 17.5 L9 15 L11 17 L13 14.5 L15 16.5 L17 14 L19 16.5 L21 14.5 L23 17 L25 15', '#dfe6ee', 1.2) +
    hi('M8 20 C11 19 14 18.8 17 19') +
    lemon(25.5, 25, 2.6) +
    steam(11, [12, 18]),
  // Poisson-lanterne flambé : poisson sombre à la lanterne luisante, dans les flammes.
  meal_lanterne:
    plate() +
    flames(10, 20, 0.85) +
    flames(23, 20, 0.75) +
    plateFish(
      '#3a4a6a',
      '#7a8aa8',
      '#2a3048',
      L('M10 10 C9 5 13 3 15 4', '#8a9ab0', 0.9) + c(15.5, 4, 2, '#fff07a'),
      20
    ) +
    flames(16, 22, 0.6),
  // Silure fangeux fumé : poisson boueux pendu à son crochet, fumée.
  meal_fangeux:
    L('M16 2 L16 6', '#8a8a92', 1.2) +
    L('M16 6 C18 6 18 9 16 9', '#aab6c4', 1.2) +
    g(
      'translate(16 18) rotate(90) scale(.8) translate(-16 -16)',
      p('M3 16 C7 9 15 8 21 11.5 L28 7 L26.5 16 L28 25 L21 20.5 C15 24 7 23 3 16 Z', '#6a5a3a') +
        s('M5 17.5 C9 21 15 21.5 20 19 C15 18 9 18 5 17.5 Z', '#9a8a60') +
        l('M8 12 L10 20 M13 11 L15 21 M18 12 L19 20', '#3a2a14', 1.4) +
        l('M4 16 C2 18 1.5 21 2 24', INK, 1.1)
    ) +
    smoke(6, 26) +
    smoke(22, 28),
  // ------------------------------------------------ Gibier et viandes
  // Civet de lièvre : marmite de cuivre, sauce au vin sombre, carottes.
  meal_civet:
    pot(
      '#6a2238',
      chunk(11, 13.5, '#9a5a3a') +
        chunk(20.5, 13, '#9a5a3a') +
        e(15.5, 12.8, 1.8, 1.2, '#ff8a2a') +
        dot(18, 14.2, 0.9, HERB),
      '#b8652e',
      '#e0905a'
    ) + steam(8),
  // Rôti de venaison : rôti ficelé sur l'assiette.
  meal_roti:
    plate() +
    p('M5 19 C5 13 11 11 17 11 C24 11 27 14 27 18 C27 22.5 22 24 16 24 C9 24 5 22.5 5 19 Z', '#8a4a2a') +
    s(
      'M5 19 C6 22.5 10 24 16 24 C22 24 27 22.5 27 18 C24 20.5 20 21.5 16 21.5 C11 21.5 7 21 5 19 Z',
      '#6a3218'
    ) +
    L('M10 12.5 L9.5 23 M16 11 L16 24 M22 11.6 L22.5 23.4', '#f0e0c0', 1) +
    hi('M8 15 C10 13.5 13 12.8 15 12.6') +
    sprig(26, 25),
  // Gigot aux herbes : gigot doré à l'os, herbes vertes.
  meal_gigot:
    plate() +
    p(
      'M4 18 C4 13 9 11 14 12.5 C17 13.5 20 15.5 21 17.5 C21.5 20 19 23 13 23.5 C7 24 4 22 4 18 Z',
      '#b0602e'
    ) +
    s('M4 18 C4 22 7 24 13 23.5 C19 23 21.5 20 21 17.5 C18 20 12 21 4 18 Z', '#7a3a1a') +
    L('M20 17.5 L26 13', '#f4ecdc', 2.2) +
    c(27, 12.5, 1.6, '#f4ecdc') +
    c(26, 11, 1.4, '#f4ecdc') +
    dot(8, 16, 1, HERB) +
    dot(11, 18.5, 1, HERBD) +
    dot(14, 15.5, 1, HERB) +
    dot(16.5, 19, 1, HERBD) +
    dot(10, 14.5, 0.8, HERBD),
  // Cuisses de grenouille sautées : deux cuisses dorées, persil et citron.
  meal_cuisses:
    plate() +
    p('M6 22 C6 18 9 15 12 15 C14 15 15 16.5 14.5 18 C14 20 11 22 6 22 Z', '#e8c890') +
    L('M14 17 L18 13 L21 14', '#f4ecdc', 1.2) +
    p('M13 23 C13 19 16 16.5 19 16.5 C21 16.5 22 18 21.5 19.5 C21 21.5 18 23 13 23 Z', '#e8c890') +
    L('M21 18.5 L25 15 L28 16', '#f4ecdc', 1.2) +
    hi('M8 19.5 C9 18 10.5 17 12 17 M15 20.5 C16 19 17.5 18 19 18') +
    dot(10, 24, 1, HERB) +
    dot(19, 24.5, 1, HERB) +
    lemon(25, 24, 2.6),
  // Faisan rôti : volaille dorée, pilons à papillotes.
  meal_faisan:
    plate() +
    p(
      'M6 19 C6 13 11 10.5 16 10.5 C22 10.5 26 13.5 26 18.5 C26 22.5 21 24 16 24 C10 24 6 22.5 6 19 Z',
      '#c87a3a'
    ) +
    s('M6 19 C7 22.5 11 24 16 24 C21 24 26 22.5 26 18.5 C23 21 19 22 16 22 C12 22 8 21 6 19 Z', '#9a5220') +
    p('M8 15.5 C5 13 4 10.5 5 9 C7 9 9 11 10.5 13.5 Z', '#c87a3a') +
    p('M24 15.5 C27 13 28 10.5 27 9 C25 9 23 11 21.5 13.5 Z', '#c87a3a') +
    c(5, 8.5, 1.6, '#f4ecdc') +
    c(27, 8.5, 1.6, '#f4ecdc') +
    hi('M10 14 C12 12.5 14.5 12 17 12'),
  // Magret de canard : tranches en éventail, cœur rosé, sauce.
  meal_magret:
    plate() +
    s('M7 25 C11 26.5 19 26.5 24 25 C19 24 12 24 7 25 Z', '#7a2a3a') +
    [0, 1, 2, 3, 4]
      .map(k =>
        g(
          'rotate(' + (-30 + k * 15) + ' 16 27)',
          p('M13.5 12 L18.5 12 L18 22 L14 22 Z', '#c8604a') +
            s('M14.6 14 L17.4 14 L17.1 21 L14.9 21 Z', '#f4a0a0')
        )
      )
      .join('') +
    sprig(25, 21),
  // Ragoût de chèvre : marmite brune, os qui dépasse.
  meal_chevre:
    pot('#8a5a32', chunk(10.5, 13.6, '#c87a5a') + chunk(20, 13.2, '#c87a5a') + dot(15, 14, 0.9, HERB)) +
    L('M14 13 L18 7', '#f4ecdc', 1.8) +
    c(18.5, 6.2, 1.4, '#f4ecdc') +
    c(19.5, 7.5, 1.3, '#f4ecdc') +
    steam(8, [8, 24]),
  // Brochette de lézard : morceaux vert-brun et oignons.
  meal_lezard: plate(24) + skewer(['#a8b060', '#f4e0c0', '#8a9a48', '#f4e0c0', '#a8b060']),
  // Crabe farci : carapace rouge garnie de farce dorée, pinces.
  meal_crabe:
    plate(24) +
    p('M4 15 C2 12 3 9 5.5 8.5 L6 11 L7.5 9 C8.5 11 8 13.5 6.5 15 Z', '#e0503a') +
    p('M28 15 C30 12 29 9 26.5 8.5 L26 11 L24.5 9 C23.5 11 24 13.5 25.5 15 Z', '#e0503a') +
    p('M5 18 C5 13 10 11 16 11 C22 11 27 13 27 18 C27 22 22 24.5 16 24.5 C10 24.5 5 22 5 18 Z', '#e0503a') +
    s('M5 18 C5 22 10 24.5 16 24.5 C22 24.5 27 22 27 18 C24 21 20 22 16 22 C12 22 8 21 5 18 Z', '#a8302a') +
    e(16, 16.5, 7.5, 3.6, '#e8b860') +
    dot(13, 16, 0.9, '#a8702a') +
    dot(17, 15.4, 0.9, '#a8702a') +
    dot(19.5, 17.2, 0.9, '#a8702a') +
    dot(15, 17.8, 0.9, HERB) +
    dot(18, 16.5, 0.8, HERB),
  // Ragoût de taupe des nains : chaudron de fonte riveté, sauce brune épaisse.
  meal_taupe:
    pot(
      '#6a4a2a',
      chunk(11, 13.5, '#8a6a5a') + chunk(20.5, 13.2, '#8a6a5a') + dot(16, 14, 0.9, '#c8a050'),
      '#5a5a64',
      '#8a8a96'
    ) +
    dot(9, 20, 0.9, '#c8ccd4') +
    dot(16, 21, 0.9, '#c8ccd4') +
    dot(23, 20, 0.9, '#c8ccd4') +
    l('M6 23 L26 23', '#3a3a44', 1.2) +
    steam(8),
  // Salamandre grillée : salamandre orange sur une broche, au-dessus des flammes.
  meal_salamandre:
    flames(10, 29, 0.9) +
    flames(16, 29, 1.05) +
    flames(22, 29, 0.9) +
    L('M2 14 L30 14', '#aab6c4', 1.2) +
    p(
      'M5 14 C8 10.5 13 10 17 11.5 C20 12.5 22 12 24 11 C26 10 28 11 27.5 12.5 C27 14 24 15 22 15.5 C18 17 12 18 8 16.5 C6.5 16 5 15 5 14 Z',
      '#e8602a'
    ) +
    s('M6 15 C10 17 16 17 21 15.5 C17 16 11 16 6 15 Z', '#a83a1a') +
    dot(10, 13, 1.1, '#2a1a10') +
    dot(14, 12.4, 1.1, '#2a1a10') +
    dot(18, 13.4, 1.1, '#2a1a10') +
    c(25.5, 11.5, 0.8, '#fff') +
    L('M9 16.5 L7.5 19 M14 17 L13.5 19.5', '#c8481e', 0.9),
  // Tajine de l'oasis : tajine de terre cuite à motifs.
  meal_tajine:
    e(16, 25, 14.5, 4, '#a8502e') +
    p('M5.5 24 C8 16 12 9 16 5 C20 9 24 16 26.5 24 C22 25.5 10 25.5 5.5 24 Z', '#d8784a') +
    s('M16 5 C20 9 24 16 26.5 24 C23 25 19 25.3 16 25.3 Z', '#b85a32') +
    l('M8.5 18 C13 19 19 19 23.5 18 M11 12.5 C14 13.3 18 13.3 21 12.5', '#f4d090', 1.3) +
    dot(12, 21.5, 0.9, '#f4d090') +
    dot(16, 22, 0.9, '#f4d090') +
    dot(20, 21.5, 0.9, '#f4d090') +
    c(16, 4.5, 2, '#e8a060') +
    hi('M10 20 C11 16 13 12 15 9'),
  // ------------------------------------------------ Festins
  // Banquet céleste : sous sa cloche dorée constellée.
  meal_banquet:
    e(16, 25, 14.5, 4, '#c8d2e0') +
    p('M4 24 C4 14 10 9 16 9 C22 9 28 14 28 24 Z', GOLD) +
    s('M16 9 C22 9 28 14 28 24 L16 24 Z', '#d9a23a') +
    c(16, 7.5, 2.2, GOLD) +
    hi('M8 19 C8.5 15.5 10.5 12.5 13 11.5') +
    p(star(4, 2.6, 0.8, 12, 17), '#9b6ae0') +
    p(star(4, 2, 0.6, 20, 14.5), '#9b6ae0') +
    p(star(4, 1.6, 0.5, 21, 20), '#9b6ae0') +
    twinkle(4, 7, 2.6) +
    twinkle(28, 6, 2.2),
  // ------------------------------------------------ Infusions, bouillons et jus des herbes
  // Infusion de menthe : thé vert clair, feuilles de menthe.
  meal_infmenthe: cup('#9ad86a', sprig(16, 13.5, '#5fcf5a', '#2f8a3a')) + steam(8, [10, 22]),
  // Tisane de sauge : théière fumante, feuille de sauge.
  meal_tisane:
    L('M24 16 C29 13 30 9 28 7', '#9ab8a0', 2) +
    p('M6 14 C9 13 10 15 9.5 17 L6.5 19 Z', '#9ab8a0') +
    e(16, 20, 10, 8, '#9ab8a0') +
    s('M16 12 C22 12 26 15.5 26 20 C26 24.5 22 28 16 28 Z', '#7a9a82') +
    L('M25 16 C30 16 30 24 24.5 24', '#9ab8a0', 1.6) +
    e(16, 12.5, 5, 1.8, '#7a9a82') +
    c(16, 10.2, 1.5, '#c8d8c8') +
    p('M10 22 C10 18 13 16 16 16 C16 20 13 22 10 22 Z', '#c8d8c0') +
    l('M10.5 21.5 L15 16.8', '#7a9a82', 0.9) +
    hi('M9 17 C9.5 15.5 11 14.2 12.5 13.8') +
    steam(6, [29]),
  // Bouillon des brumes : bol de bois, bouillon vert d'eau, brume.
  meal_bouillon:
    bowl(
      '#8ac8b8',
      chunk(12, 15, '#6ab0a0') + dot(18, 14.5, 1, '#e8f4f0') + dot(21, 15.6, 0.8, '#e8f4f0'),
      WOOD,
      WOODD
    ) +
    l('M5 10 C9 8 12 11 16 9 C20 7 23 10 27 8', '#c8e4e0', 2) +
    l('M8 6 C11 4.5 14 6.5 17 5', '#c8e4e0', 1.4),
  // Soupe d'ortie : potage vert sombre, feuille d'ortie rousse.
  meal_soupeortie:
    bowl(
      '#5a8a3a',
      p('M12 15.5 C12 11 15 9 19 9 C19 13 16 15.5 12 15.5 Z', '#d8803a') +
        l('M12.5 15 L18 9.6', '#8a4a1a', 0.9) +
        dot(21, 15, 1, '#f4ecdc') +
        dot(9, 15.4, 0.9, '#f4ecdc')
    ) + steam(8, [23]),
  // Jus d'aloès : grand verre vert-jaune, pointe d'aloès.
  meal_aloes:
    p('M8.5 6 L23.5 6 L21.5 28 L10.5 28 Z', '#e8f6ff') +
    s('M9.6 12 L22.4 12 L21 27 L11 27 Z', '#b8d860') +
    l('M9.6 12 L22.4 12', '#d8f090', 1.2) +
    p('M18 12 C19 8 22 4 26 2 C24.5 6 22 9.5 20.5 12.5 Z', '#7ab84a') +
    l('M19.5 12 C21 8.5 23 5.5 25 3.5', '#4a8a2a', 0.9) +
    hi('M11 9 L12.3 25'),
  // Nectar de lys étoilé : flûte violette, étoile et pétales.
  meal_nectar:
    p('M9 4 L23 4 C23 12 20.5 16.5 16 16.5 C11.5 16.5 9 12 9 4 Z', '#eef0ff') +
    s('M9.4 8 L22.6 8 C22.2 13 19.8 16 16 16 C12.2 16 9.8 13 9.4 8 Z', '#b48aff') +
    r(15, 16.5, 2, 8, '#eef0ff', 1) +
    e(16, 26, 6.5, 2.2, '#eef0ff') +
    p(star(5, 3.2, 1.3, 16, 11.5), '#fff6c0') +
    hi('M11 6 C11 10 12 12.5 13.5 14') +
    twinkle(5, 8, 2) +
    twinkle(27, 12, 2.2),
  // ------------------------------------------------ Tréfonds
  // Murène en ragoût : marmite verdâtre, anneau de murène.
  meal_murene:
    pot(
      '#6a7a3a',
      L('M8 13.5 C9 11 12 11 13 13 C14 15 17 15 18 13 C19 11 22 11 23 13.5', '#8a7a3a', 1.6) +
        c(23.5, 13.6, 0.7, '#fff') +
        dot(11, 14.5, 0.8, '#c8d860') +
        dot(20, 14.8, 0.8, '#c8d860')
    ) + steam(8, [9, 23]),
  // Décoction de racine de pierre : fiole ronde brune, racine noueuse.
  meal_racine:
    L('M16 3 C14 5 17 7 15 9', '#a87a4a', 1.4) +
    r(13, 4, 6, 5, '#e8f0f8', 1) +
    r(12.5, 2.5, 7, 2.5, WOOD, 1) +
    c(16, 20, 9, '#e8f0f8') +
    s(
      'M7.3 21 C7.3 25.5 11 29 16 29 C21 29 24.7 25.5 24.7 21 C24.7 19.5 24.4 18.5 24 17.5 L8 17.5 C7.6 18.5 7.3 19.5 7.3 21 Z',
      '#8a5a2a'
    ) +
    L('M12 21 C13 23 15 22 16 24 C17 26 19 24.5 20 26', '#c89a60', 1) +
    hi('M10 16 C10.5 14.5 11.5 13.4 13 12.8'),
  // Thé de lichen : tasse de pierre, thé vert d'eau, touffe de lichen.
  meal_lichen:
    cup(
      '#7ab8a8',
      c(13.5, 12.5, 1.6, '#8ac8b0') + c(16, 11.5, 1.9, '#8ac8b0') + c(18.6, 12.6, 1.5, '#a8e0c8'),
      '#a8aeb8'
    ) + steam(8, [9, 23]),
  // Infusion de pavot funèbre : tasse noire, fleur de pavot pâle.
  meal_pavot:
    cup(
      '#c8e8d0',
      p('M16 12 C13 12 11.5 9.5 13 8 C14 9 15 9 16 8 C17 9 18 9 19 8 C20.5 9.5 19 12 16 12 Z', '#a8f0c0') +
        c(16, 10.2, 1.2, '#2a3a30'),
      '#3a3a48'
    ) + steam(7, [9, 23]),
  // Velouté de champignons luisants : crème rose, chapeau luisant.
  meal_champignon:
    bowl(
      '#e8b8d8',
      r(15, 10.5, 2.5, 5, '#f4ecdc', 1) +
        p('M10.5 11.5 C10.5 7.5 13 5.5 16.2 5.5 C19.5 5.5 22 7.5 22 11.5 Z', '#e870c0') +
        dot(13.5, 8.5, 1, '#ffd8f4') +
        dot(18, 7.5, 1.1, '#ffd8f4') +
        dot(19.5, 10, 0.8, '#ffd8f4')
    ) +
    twinkle(6, 9, 2, '#ffb8f0') +
    twinkle(26, 8, 2.2, '#ffb8f0')
};
export const CANAAN_MEAL_ART = Object.freeze(M);
