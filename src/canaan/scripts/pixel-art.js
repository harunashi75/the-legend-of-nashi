// CANAAN PIXEL ART — sprites mis en cache (aucun rendu procédural coûteux par case/frame).
(() => {
  const PIXEL_TERRAIN = [],
    PIXEL_DECOR = /** @type {Record<string, any[]>} */ ({});
  // Outils de dessin communs (client/art/pixel-kit.js).
  const { makeCanvas, sinNoise } = CANAAN_PIXEL_KIT;
  // Bruit propre aux ponts (famille distincte du bruit commun : mêmes motifs qu'avant le kit).
  const bridgeNoise = sinNoise(74.7);
  // Art des héros (client/art/hero-art.js) : il lit l'horloge et la lumière du canevas (réassignée par world-look.js).
  CANAAN_HERO_ART.connect({ now: () => time, light: (...args) => canaanLight(...args) });
  const {
    sprites: CANAAN_HERO_SPRITES,
    drawHeroArt,
    drawSkinFx,
    drawFeralArt,
    heroSprite: canaanHeroSprite,
    feralSprite: canaanFeralSprite
  } = CANAAN_HERO_ART;
  // body : le héros dessiné (l'hôte par défaut), pour son orientation et sa marche ; look : son apparence.
  // body.form === 'feral' : panthère du Druide ; body.veiled : Voile d'ombre (presque invisible).
  // hero : le héros dessiné (arme équipée et visée) ; l'hôte par défaut. L'arme est dessinée à part, dans sa main,
  // par canaan-weapon-look (derrière le corps quand il vise vers le haut).
  function drawPixelHero(
    c,
    x,
    y,
    color,
    phase,
    player,
    body = P,
    look = body === P ? game.hero?.look : null,
    hero = body === P ? game.hero : null
  ) {
    const dx = body.vx || 0,
      dy = body.vy || 0;
    const moving = Math.abs(dx) + Math.abs(dy) > 0.1;
    // Le héros regarde sa mire à l'arrêt et pendant une attaque ; sinon, la direction de sa marche.
    const aiming = hero && ((body.atk || 0) > 0 || !moving);
    const face = aiming
      ? CANAAN_WEAPON_LOOK.faceFromAim(CANAAN_WEAPON_LOOK.aimOf(hero, body))
      : Math.abs(dx) > Math.abs(dy)
        ? dx >= 0
          ? 1
          : 3
        : dy < 0
          ? 2
          : 0;
    // Pas plus doux : environ neuf images par seconde (anim avance de 0,25 par pas de simulation).
    const frame = moving ? Math.floor(Math.abs(phase) * 0.6) % 4 : 0;
    const feral = body.form === 'feral';
    // Félin : il bondit vers sa mire pendant une attaque.
    if (feral && hero) {
      const l = CANAAN_WEAPON_LOOK.lunge(hero, body);
      x += l.dx;
      y += l.dy;
    }
    const spr = feral
      ? canaanFeralSprite(face, frame)
      : canaanHeroSprite(look, face, frame, hero ? { tool: 'none' } : {});
    // Extensions : un héros peut être porté (heroBody) : il est soulevé, ce qui le porte passe dessous et ce qui doit
    // le recouvrir est dessiné devant ; il ne marche plus.
    const mount = !feral && hero ? CANAAN_EXT.heroBody(hero, body, face, moving, phase) : null;
    const lift = mount ? mount.lift : 0;
    const bob = mount ? mount.bob : moving ? Math.round(Math.sin(phase * 0.6 * Math.PI) * 1.5) : 0;
    const shown = mount ? canaanHeroSprite(look, face, 0, hero ? { tool: 'none' } : {}) : spr;
    // Le minotaure et le Vargar sont un peu plus grands.
    const scale = feral ? 1.0 : lookRace(look?.race).scale;
    c.save();
    if (body.veiled) c.globalAlpha *= 0.3;
    if (mount) mount.under(c, x, y);
    if (hero) CANAAN_WEAPON_LOOK.draw(c, hero, body, x, y + bob - lift, 'back');
    // Apparence portée : aura au sol sous le héros, particules par-dessus.
    const sk = !feral && look?.wear && typeof skinById === 'function' ? skinById(look.wear) : null;
    if (sk) drawSkinFx(c, sk, x, y + bob, 'under');
    const px = shown.padX || 0,
      py = shown.padY || 0,
      drawSprite = () =>
        c.drawImage(
          shown,
          Math.round(x - (26 + px) * scale),
          Math.round(y + 18 - (60 + py) * scale + bob - lift),
          Math.round(shown.width * scale),
          Math.round(shown.height * scale)
        );
    // Dans la mer peu profonde : le bas du corps sous l'eau (world-shallows.js).
    const sink = mount ? 0 : CANAAN_SHALLOWS.sink(x, y);
    if (sink) CANAAN_SHALLOWS.drawWading(c, x, y, sink, drawSprite);
    else drawSprite();
    if (mount) mount.over(c, x, y);
    if (hero) CANAAN_WEAPON_LOOK.draw(c, hero, body, x, y + bob - lift, 'front');
    if (sk) drawSkinFx(c, sk, x, y + bob - lift, 'over');
    c.restore();
  }
  // Ponts en planches hors des instances (les routes sont des tuiles texturées de canaan-world-look), dans le style
  // des donjons : planches en trois tons posées en travers de la route, joints et clous, garde-corps sur les bords
  // avec leurs poteaux, pilotis et ombre dans l'eau qu'on voit dessous, seuil plus sombre aux deux bouts.
  // Le sens de chaque case (le long de la route) est déduit une fois de la forme du pont, ou de ses appuis sur la terre
  // ferme pour les petits ponts carrés.
  const BRIDGE_WATER = {
    0: ['#1f5a80', '#2f7aa8', '#9fd4ea'],
    15: ['#2e6a60', '#3f8a7e', '#a8dcc8'],
    18: ['#24507a', '#3a6aa8', '#c8f0ff']
  };
  let bridgeAxis = new Map(),
    bridgeSeen = /** @type {{ size: number, map: number[][] | null }} */ ({ size: -1, map: null });
  function bridgeAxes() {
    if (bridgeSeen.size === BRIDGE_TILES.size && bridgeSeen.map === game.world.overworld) return bridgeAxis;
    bridgeSeen = { size: BRIDGE_TILES.size, map: game.world.overworld };
    bridgeAxis = new Map();
    const tile = (x, y) => game.world.overworld[y]?.[x];
    const wet = (x, y) => [0, 15, 18].includes(tile(x, y)) && !BRIDGE_TILES.has(y * MAPW + x);
    for (const start of BRIDGE_TILES) {
      if (bridgeAxis.has(start)) continue;
      // Un pont d'un seul tenant : ses appuis à gauche et à droite contre ceux du haut et du bas.
      const part = [start],
        seen = new Set(part);
      let side = 0,
        ends = 0,
        x0 = Infinity,
        x1 = -Infinity,
        y0 = Infinity,
        y1 = -Infinity;
      for (let i = 0; i < part.length; i++) {
        const k = part[i],
          x = k % MAPW,
          y = (k - x) / MAPW;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ]) {
          const nk = (y + dy) * MAPW + x + dx;
          if (BRIDGE_TILES.has(nk)) {
            if (!seen.has(nk)) {
              seen.add(nk);
              part.push(nk);
            }
          } else if (tile(x + dx, y + dy) !== undefined && !wet(x + dx, y + dy)) {
            if (dx) side++;
            else ends++;
          }
        }
      }
      const fallback = side > ends ? 'h' : side < ends ? 'v' : x1 - x0 > y1 - y0 ? 'h' : 'v';
      // Sens de chaque case : le pont s'étire le long de la route (longueur de la rangée contre celle de la colonne).
      for (const k of part) {
        const x = k % MAPW,
          y = (k - x) / MAPW;
        let row = 0,
          col = 0;
        for (let d = -3; d <= 3; d++) {
          if (BRIDGE_TILES.has(y * MAPW + x + d)) row++;
          if (BRIDGE_TILES.has((y + d) * MAPW + x)) col++;
        }
        if (row > col + 1 || col > row + 1) bridgeAxis.set(k, row > col ? 'h' : 'v');
      }
      // Cases des virages : le sens le plus courant autour d'elles.
      for (const k of part) {
        if (bridgeAxis.has(k)) continue;
        const x = k % MAPW,
          y = (k - x) / MAPW;
        let h = 0,
          v = 0;
        for (let dy = -2; dy <= 2; dy++)
          for (let dx = -2; dx <= 2; dx++) {
            const a = bridgeAxis.get((y + dy) * MAPW + x + dx);
            if (a === 'h') h++;
            else if (a === 'v') v++;
          }
        bridgeAxis.set(k, h > v ? 'h' : v > h ? 'v' : fallback);
      }
    }
    return bridgeAxis;
  }
  // Ponts : chaque case est peinte une fois dans une image gardée (des dizaines de rectangles par case), puis chaque
  // image ne pose que cette image et le reflet qui passe sur l'eau. only : peindre cette seule case à l'origine.
  let bridgeImgs = new Map(),
    bridgeImgsFor = null,
    bridgeImgsSize = -1,
    baked = /** @type {object | null} */ (null);
  function bakeBridge(x, y) {
    const cv = makeCanvas(TS, TS),
      g = cv.getContext?.('2d');
    if (!g?.fillRect) return null;
    baked = null;
    drawPixelRoads(g, { x, y });
    return baked ? { cv, ...baked } : null;
  }
  function drawPixelRoads(c, only) {
    let x0 = only ? only.x : Math.max(0, Math.floor(camX / TS) - 2),
      x1 = only ? only.x + 1 : Math.min(MAPW, Math.ceil((camX + W) / TS) + 2),
      y0 = only ? only.y : Math.max(0, Math.floor(camY / TS) - 2),
      y1 = only ? only.y + 1 : Math.min(MAPH, Math.ceil((camY + H) / TS) + 2);
    if (game.world.instance) return;
    if (!only && (bridgeImgsFor !== game.world.overworld || bridgeImgsSize !== BRIDGE_TILES.size)) {
      bridgeImgs = new Map();
      bridgeImgsFor = game.world.overworld;
      bridgeImgsSize = BRIDGE_TILES.size;
    }
    const axes = bridgeAxes(),
      tile = (x, y) => game.world.overworld[y]?.[x],
      isBridge = (x, y) => BRIDGE_TILES.has(y * MAPW + x),
      wet = (x, y) => [0, 15, 18].includes(tile(x, y)) && !isBridge(x, y),
      h = bridgeNoise;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        if (!isBridge(x, y)) continue;
        if (!only) {
          const key = y * MAPW + x;
          let img = bridgeImgs.get(key);
          if (img === undefined) bridgeImgs.set(key, (img = bakeBridge(x, y)));
          if (img) {
            const X = x * TS,
              Y = y * TS,
              ripple = (time * 0.4 + x * 13 + y * 7) % TS;
            c.drawImage(img.cv, X, Y);
            c.globalAlpha = 0.6;
            c.fillStyle = img.water[2];
            // Le reflet passe sous les pilotis (u 18 à 24 d'un côté, 26 à 32 de l'autre).
            const r2 = (ripple + 20) % TS;
            if (img.edgeA && (ripple + 8 <= 18 || ripple >= 24))
              img.vert ? c.fillRect(X + 1, Y + ripple, 2, 8) : c.fillRect(X + ripple, Y + 1, 8, 2);
            if (img.edgeB && (r2 + 8 <= 26 || r2 >= 32))
              img.vert ? c.fillRect(X + TS - 3, Y + r2, 2, 8) : c.fillRect(X + r2, Y + TS - 3, 8, 2);
            c.globalAlpha = 1;
            continue;
          }
        }
        const px = only ? 0 : x * TS,
          py = only ? 0 : y * TS,
          along = axes.get(y * MAPW + x) || 'v',
          vert = along === 'v';
        // Repère local : u le long de la route, w en travers ; R(u, w, longueur, largeur).
        const R = (u, w, lu, lw, col) => {
          c.fillStyle = col;
          if (vert) c.fillRect(px + w, py + u, lw, lu);
          else c.fillRect(px + u, py + w, lu, lw);
        };
        const side = s => (vert ? isBridge(x + s, y) : isBridge(x, y + s)),
          end = s => (vert ? isBridge(x, y + s) || wet(x, y + s) : isBridge(x + s, y) || wet(x + s, y)),
          edgeA = !side(-1),
          edgeB = !side(1);
        // Eau sous le pont, de la couleur de l'eau voisine, avec un reflet qui passe.
        const near = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1]
          ]
            .map(([dx, dy]) => tile(x + dx, y + dy))
            .find(t => BRIDGE_WATER[t]),
          water = BRIDGE_WATER[near] || BRIDGE_WATER[0];
        // Sous le pont, l'eau continue de l'île (world-look.js) se voit ; sinon, une eau unie.
        if (!only || !CANAAN_BLEND.active() || CANAAN_BLEND.waterUnder(x, y) < 0) {
          c.fillStyle = water[1];
          c.fillRect(px, py, TS, TS);
        }
        const wa = edgeA ? 7 : 0,
          wb = edgeB ? TS - 7 : TS;
        if (only) baked = { edgeA, edgeB, water, vert };
        else {
          c.globalAlpha = 0.6;
          const ripple = (time * 0.4 + x * 13 + y * 7) % TS;
          if (edgeA) R(ripple, 1, 8, 2, water[2]);
          if (edgeB) R((ripple + 20) % TS, TS - 3, 8, 2, water[2]);
          c.globalAlpha = 1;
        }
        // Ombre du tablier et pilotis qui plongent dans l'eau.
        if (edgeA) {
          R(0, wa - 3, TS, 3, water[0]);
          R(18, 1, 6, wa - 1, '#2e2018');
          R(18, 1, 2, wa - 1, '#4a3424');
        }
        if (edgeB) {
          R(0, wb, TS, 3, water[0]);
          R(26, wb + 1, 6, TS - wb - 1, '#2e2018');
          R(26, wb + 1, 2, TS - wb - 1, '#4a3424');
        }
        // Tablier : quatre planches en travers, joints sombres, reflet du côté de la lumière, clous aux bouts.
        R(0, wa, TS, wb - wa, '#3a2618');
        for (let k = 0; k < 4; k++) {
          const u = k * 12,
            tone = h(x, y, k),
            base = tone < 0.33 ? '#9a6c40' : tone < 0.66 ? '#a87a4c' : '#b98a58',
            short = h(x, y, k + 9) < 0.15 ? 2 : 0;
          R(u + 1, wa + short, 10, wb - wa - short * 2, base);
          R(u + 1, wa + short, 2, wb - wa - short * 2, '#d1a66c');
          R(u + 9, wa + short, 2, wb - wa - short * 2, '#6e4a2c');
          if (h(x, y, k + 20) < 0.2) R(u + 4, wa + 10 + h(x, y, k + 30) * 20, 3, 2, '#6e4a2c');
          if (edgeA) R(u + 5, wa + 2, 2, 2, '#3a3036');
          if (edgeB) R(u + 5, wb - 4, 2, 2, '#3a3036');
        }
        // Seuil aux deux bouts du pont, là où il pose sur la terre ferme.
        if (!end(-1)) {
          R(0, wa, 5, wb - wa, '#5e4030');
          R(0, wa, 5, 2, '#8a6440');
        }
        if (!end(1)) {
          R(TS - 5, wa, 5, wb - wa, '#4e3424');
          R(TS - 5, wb - 2, 5, 2, '#3a2618');
        }
        // Garde-corps : longue main courante et poteaux, en trois tons avec contour.
        for (const [on, w0] of /** @type {[boolean, number][]} */ ([
          [edgeA, 0],
          [edgeB, TS - 8]
        ])) {
          if (!on) continue;
          R(0, w0, TS, 8, '#22160e');
          R(0, w0 + 1, TS, 6, '#7a5236');
          R(0, w0 + 1, TS, 2, '#a07048');
          R(0, w0 + 5, TS, 2, '#4e3422');
          for (const u of end(-1) ? [TS - 10] : [2, TS - 10]) {
            R(u - 1, w0 - 2, 10, 12, '#22160e');
            R(u, w0 - 1, 8, 10, '#6e4a30');
            R(u, w0 - 1, 8, 3, '#b08050');
            R(u + 6, w0 + 1, 2, 8, '#3e2a1c');
          }
        }
      }
  }
  // Lieux d'exploration (PIXEL_PLACES) : ruines et tours placées par la génération de l'île (les refuges : house.js).
  function drawPixelLandmarks(c) {
    if (game.world.instance) return;
    const R = (x, y, w, h, col) => {
      c.fillStyle = col;
      c.fillRect(Math.round(x), Math.round(y), w, h);
    };
    for (let p of PIXEL_PLACES) {
      let x = p.x * TS,
        y = p.y * TS;
      if (Math.abs(x - camX - W / 2) > W / 2 + 180 || Math.abs(y - camY - H / 2) > H / 2 + 180) continue;
      // Les refuges sont des bâtiments où l'on entre, dessinés par house.js.
      if (p.type === 'camp') continue;
      c.save();
      c.translate(x, y);
      c.fillStyle = 'rgba(10,14,18,.35)';
      c.beginPath();
      c.ellipse(0, 40, 66, 14, 0, 0, Math.PI * 2);
      c.fill();
      if (p.type === 'ruins') {
        // Arche effondrée : pierres taillées, mousse, lierre et blocs tombés.
        for (const dx of [-48, 26]) {
          R(dx, -48, 24, 88, '#6b7178');
          R(dx, -48, 6, 88, '#8c9399');
          R(dx + 18, -48, 6, 88, '#4e545a');
          for (let k = 0; k < 6; k++) R(dx, -40 + k * 14, 24, 2, '#4a4f55');
          R(dx - 3, -56, 30, 10, '#9aa1a6');
          R(dx + 2, -30, 6, 22, '#4f7a42');
          R(dx + 4, -10, 4, 14, '#6a9a52');
        }
        R(-24, -58, 26, 10, '#9aa1a6');
        R(-24, -48, 26, 3, '#5e646a');
        R(-58, 26, 22, 14, '#7a8086');
        R(36, 30, 18, 10, '#6b7178');
        R(-12, 30, 30, 10, '#8c9399');
        R(-60, 22, 8, 4, '#5a8a4a');
      } else {
        // Tour de guet : assises de pierre, créneaux, fenêtres éclairées et bannière.
        R(-30, -96, 60, 136, '#5e666e');
        R(-30, -96, 10, 136, '#7a838a');
        R(20, -96, 10, 136, '#454c52');
        for (let k = 0; k < 9; k++) {
          R(-30, -86 + k * 14, 60, 2, '#3e444a');
          R(-20 + (k % 2) * 16, -84 + k * 14, 2, 12, '#3e444a');
        }
        R(-36, -108, 72, 14, '#7a838a');
        for (let k = 0; k < 4; k++) R(-36 + k * 20, -120, 12, 12, '#7a838a');
        R(-7, -70, 14, 20, '#ffd36b');
        R(-7, -30, 14, 20, '#ffd36b');
        R(-1, -70, 2, 20, '#3e444a');
        R(-12, 14, 24, 26, '#2a2420');
        R(-2, -150, 3, 32, '#4a3324');
        R(1, -150, 22, 14, '#a83a3a');
        R(1, -146, 22, 3, '#e0c060');
        canaanLight(x, y - 60, 130, '#ffd36b');
      }
      drawCanaanName(c, p.name, 0, p.type === 'tower' ? -158 : -90);
      c.restore();
    }
  }
  // Monstres, élites et boss : sprites détaillés du kit graphique commun.
  function drawPixelMob(m) {
    drawCanaanActor(ctx, m);
  }
  // Noms publics du module ; tout le reste est privé.
  Object.assign(window, {
    PIXEL_TERRAIN,
    PIXEL_DECOR,
    CANAAN_HERO_SPRITES,
    drawHeroArt,
    drawSkinFx,
    drawFeralArt,
    canaanHeroSprite,
    drawPixelHero,
    drawPixelRoads,
    drawPixelLandmarks,
    drawPixelMob
  });
  // Décors de la nature et des habitats des créatures (client/art/nature-art.js et lair-art.js) : les arbres envahis
  // comptent parmi les grands arbres, et les sprites de chaque espèce sont peints dans PIXEL_DECOR (rien sans canevas).
  for (const name of CANAAN_LAIR_DECOR.bigTrees) CANAAN_BIG_TREES.add(name);
  const variants = CANAAN_NATURE_ART.paint(PIXEL_DECOR);
  if (variants) {
    window.PIXEL_DECOR_VARIANTS = variants;
    CANAAN_LAIR_DECOR.paint(PIXEL_DECOR, variants);
  }
})();
