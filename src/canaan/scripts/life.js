// Vie du monde : animaux propres à chaque biome qui se promènent (et fuient le héros), et habitants qui flânent
// au camp, dans les bâtiments (house.js), aux refuges, aux ruines et aux tours, avec une bulle de dialogue quand on
// passe près d'eux ; on ne voit que ceux de l'endroit où l'on est (dehors, ou la pièce où l'on est entré).
// Tout est décoratif et calculé chez chaque joueur : rien n'est sauvegardé ni envoyé sur le réseau.
(() => {
  'use strict';
  // ---------------------------------------------------------------- Hasard reproductible
  function seeded(n) {
    let h = n >>> 0;
    return () => {
      h += 0x6d2b79f5;
      let r = Math.imul(h ^ (h >>> 15), 1 | h);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  const walkable = (x, y) => canWalk(x, y);
  const tileOf = (x, y) => game.world.overworld?.[Math.floor(y / TS)]?.[Math.floor(x / TS)];
  const WATERY = new Set([15, 18]);
  // Espèces, peuplement des biomes, rôles, répliques, prénoms et titres des habitants : shared/data/life.js.
  const SPECIES = LIFE_SPECIES,
    FAUNA = LIFE_FAUNA,
    ROLES = LIFE_ROLES,
    BIOME_LINES = LIFE_BIOME_LINES,
    NAMES = LIFE_NAMES,
    TITLES = LIFE_TITLES;

  // ---------------------------------------------------------------- Sprites des animaux (client/art/fauna-art.js)
  const { sprite } = CANAAN_FAUNA_ART;

  // ---------------------------------------------------------------- Peuplement par biome
  // Crabes : ils longent les plages de toute l'île, de côté, en suivant le rivage (chemin des cases de terre qui
  // bordent la mer, dans l'ordre du tour de l'île). Un trou dans la plage (roche, rivière, camp) les fait demi-tourner.
  let coastPath = null;
  function coastOf() {
    if (coastPath) return coastPath;
    coastPath = [];
    const tiles = game.world.overworld,
      cx = MAPW / 2,
      cy = MAPH / 2,
      sea = (x, y) => tiles[y]?.[x] === 0 && !BRIDGE_TILES.has(y * MAPW + x);
    for (let a = 0; a < 1440; a++) {
      const ang = (a / 1440) * Math.PI * 2,
        dx = Math.cos(ang),
        dy = Math.sin(ang);
      let best = null;
      for (let r = 120; r < 190; r += 0.5) {
        const tx = Math.round(cx + dx * r),
          ty = Math.round(cy + dy * r);
        if (tx < 2 || ty < 2 || tx >= MAPW - 2 || ty >= MAPH - 2) break;
        const x = (tx + 0.5) * TS,
          y = (ty + 0.5) * TS;
        if (
          !sea(tx, ty) &&
          walkable(x, y) &&
          !isSafe(tx, ty) &&
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1]
          ].some(([u, v]) => sea(tx + u, ty + v))
        )
          best = { x, y };
      }
      const last = coastPath.at(-1);
      if (best && !(last && Math.hypot(last.x - best.x, last.y - best.y) < 6)) coastPath.push(best);
    }
    return coastPath;
  }
  function stepCrab(a) {
    const path = coastOf();
    if (path.length < 2) return;
    const r = a.rng;
    for (const hero of game.heroes) {
      const p = hero.player;
      if (!p.dead && Math.hypot(p.x - a.x, p.y - a.y) < a.sp.shy && a.flee <= 0) {
        // Il détale le long de la plage, à l'opposé du héros.
        const ahead = path[(Math.floor(a.i) + a.dir + path.length) % path.length];
        if (Math.hypot(ahead.x - p.x, ahead.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y)) a.dir = -a.dir;
        a.flee = 90;
        a.wait = 0;
      }
    }
    if (a.wait > 0) {
      a.wait--;
      a.moving = false;
      return;
    }
    if (a.flee <= 0 && r() < (a.sp.rest ? 0.0025 : 0.004)) {
      // Les tortues font des siestes au soleil, puis repartent.
      a.wait = Math.floor((a.sp.rest ? 120 : 60) + r() * (a.sp.rest ? 300 : 240));
      if (r() < 0.3) a.dir = -a.dir;
      return;
    }
    const k = Math.floor(a.i),
      from = path[(k + path.length) % path.length],
      to = path[(k + a.dir + path.length) % path.length];
    // Trou dans la plage : demi-tour.
    if (Math.hypot(to.x - from.x, to.y - from.y) > TS * 2.6) {
      a.dir = -a.dir;
      return;
    }
    const seg = Math.max(1, Math.hypot(to.x - from.x, to.y - from.y) / TS);
    a.i += ((a.dir * a.sp.speed * (a.flee > 0 ? 3 : 1)) / (TS * seg)) * 2.2;
    if (a.flee > 0) a.flee--;
    a.i = (a.i + path.length) % path.length;
    const j = Math.floor(a.i),
      t = a.i - j,
      p0 = path[j],
      p1 = path[(j + 1) % path.length];
    if (Math.hypot(p1.x - p0.x, p1.y - p0.y) > TS * 2.6) return;
    a.x = p0.x + (p1.x - p0.x) * t + Math.sin(a.seed + a.i * 0.7) * 6;
    a.y = p0.y + (p1.y - p0.y) * t + Math.cos(a.seed + a.i * 0.5) * 4;
    a.moving = true;
    a.step += 2;
  }
  // Animaux de compagnie du camp (chats, chien) : ils se promènent dans le camp, hors de l'enclos.
  const PETS = new Set(['chat', 'chien']);
  const animals = [],
    fliers = [];
  let peopled = false;
  function populate() {
    peopled = true;
    const rng = seeded(4242);
    for (let zone = 0; zone < ZONES.length; zone++) {
      const z = ZONES[zone],
        fauna = FAUNA[zone];
      // Points de la région : tirés au hasard autour du centre du biome, sur un sol qui convient.
      const spot = water => {
        for (let tries = 0; tries < 400; tries++) {
          const a = rng() * Math.PI * 2,
            r = 6 + rng() * 70,
            tx = Math.round(z.x + Math.cos(a) * r),
            ty = Math.round(z.y + Math.sin(a) * r);
          if (
            tx < 3 ||
            ty < 3 ||
            tx >= MAPW - 3 ||
            ty >= MAPH - 3 ||
            regionAt(tx, ty) !== z ||
            isSafe(tx, ty)
          )
            continue;
          const x = (tx + 0.5) * TS,
            y = (ty + 0.5) * TS;
          if (!walkable(x, y)) continue;
          const wet =
            WATERY.has(tileOf(x, y)) ||
            [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1]
            ].some(([dx, dy]) => WATERY.has(tileOf(x + dx * TS, y + dy * TS)));
          if (water && !wet && tries < 300) continue;
          return { x, y };
        }
        return null;
      };
      for (const [kind, count, variant, opts = {}] of fauna.ground) {
        const sp = SPECIES[kind];
        for (let k = 0; k < count; k++) {
          const at = spot(!!sp.water);
          if (!at) continue;
          // Troupeaux : quelques bêtes ensemble.
          for (let h = 0; h < (sp.herd || 1); h++) {
            const x = at.x + (h ? (rng() - 0.5) * TS * 2 : 0),
              y = at.y + (h ? (rng() - 0.5) * TS * 2 : 0);
            if (!walkable(x, y)) continue;
            animals.push({
              kind,
              sp,
              variant,
              opts,
              x,
              y,
              hx: x,
              hy: y,
              tx: x,
              ty: y,
              wait: Math.floor(rng() * 200),
              dir: rng() < 0.5 ? 1 : -1,
              step: 0,
              flee: 0,
              rng: seeded(animals.length * 977 + 13)
            });
          }
        }
      }
      for (const [kind, count, glow] of fauna.fliers)
        for (let k = 0; k < count; k++) {
          const at = spot(kind === 'libellule');
          if (at)
            fliers.push({ kind, x: at.x, y: at.y, seed: rng() * 1000, glow: !!glow || kind === 'luciole' });
        }
    }
    // Crabes des plages, répartis tout autour de l'île.
    {
      const path = coastOf();
      // Tortues de mer, plus rares, qui se traînent lentement le long des plages.
      for (let k = 0; path.length > 40 && k < 32; k++) {
        const i = Math.floor(((k + 0.5) / 32) * path.length + rng() * 8) % path.length,
          p = path[i];
        animals.push({
          kind: 'tortue_mer',
          sp: SPECIES.tortue_mer,
          variant: k % 4 === 0 ? 1 : 0,
          opts: {},
          x: p.x,
          y: p.y,
          hx: p.x,
          hy: p.y,
          tx: p.x,
          ty: p.y,
          i,
          seed: rng() * 10,
          wait: Math.floor(rng() * 120),
          dir: rng() < 0.5 ? 1 : -1,
          step: 0,
          flee: 0,
          rng: seeded(k * 197 + 31)
        });
      }
      for (let k = 0; path.length > 40 && k < 36; k++) {
        const i = Math.floor((k / 36) * path.length + rng() * 8) % path.length,
          p = path[i];
        animals.push({
          kind: 'crabe',
          sp: SPECIES.crabe,
          variant: k % 3 === 0 ? 1 : 0,
          opts: {},
          x: p.x,
          y: p.y,
          hx: p.x,
          hy: p.y,
          tx: p.x,
          ty: p.y,
          i,
          seed: rng() * 10,
          wait: Math.floor(rng() * 200),
          dir: rng() < 0.5 ? 1 : -1,
          step: 0,
          flee: 0,
          rng: seeded(k * 131 + 17)
        });
      }
    }
    // Poules du Camp de l'Aurore.
    for (let k = 0; k < 4; k++) {
      const x = (CANAAN_CAMP.x - 3 + k * 1.6) * TS,
        y = (CANAAN_CAMP.y + 4.5) * TS;
      if (walkable(x, y))
        animals.push({
          kind: 'poule',
          sp: SPECIES.poule,
          variant: k % 2,
          opts: {},
          x,
          y,
          hx: x,
          hy: y,
          tx: x,
          ty: y,
          wait: k * 40,
          dir: 1,
          step: 0,
          flee: 0,
          rng: seeded(k + 99)
        });
    }
    // Ferme du camp (camp-life.js) : bêtes de l'enclos et poules du poulailler, qui restent chez elles ;
    // papillons du jardin et des champs, libellules au-dessus du ruisseau et de la mare.
    canaanCampLife.animals().forEach((f, k) => {
      if (walkable(f.x, f.y))
        animals.push({
          kind: f.kind,
          sp: { ...SPECIES[f.kind], roam: f.roam },
          variant: f.variant || 0,
          opts: {},
          x: f.x,
          y: f.y,
          hx: f.x,
          hy: f.y,
          tx: f.x,
          ty: f.y,
          wait: k * 37,
          dir: k % 2 ? -1 : 1,
          step: 0,
          flee: 0,
          farm: !PETS.has(f.kind),
          pet: PETS.has(f.kind),
          rng: seeded(k * 53 + 7)
        });
    });
    for (const f of canaanCampLife.fliers())
      fliers.push({ kind: f.kind, x: f.x, y: f.y, seed: f.seed, glow: false });
    // Faune des Tréfonds (underground.js) : sur leur propre carte, marquée layer: 'under'.
    const under = CANAAN_UNDER.fauna();
    under.ground.forEach((f, k) =>
      animals.push({
        kind: f.kind,
        sp: SPECIES[f.kind],
        variant: 0,
        opts: {},
        x: f.x,
        y: f.y,
        hx: f.x,
        hy: f.y,
        tx: f.x,
        ty: f.y,
        wait: k * 23,
        dir: 1,
        step: 0,
        flee: 0,
        layer: 'under',
        rng: seeded(k * 71 + 5)
      })
    );
    for (const f of under.fliers) fliers.push({ ...f });
  }
  const near = (x, y, margin) =>
    Math.abs(x - camX - W / 2) < W / 2 + margin && Math.abs(y - camY - H / 2) < H / 2 + margin;
  function stepAnimal(a) {
    if (a.dead) return;
    if (a.sp.coast) return stepCrab(a);
    const sp = a.sp,
      r = a.rng;
    // Fuite : un héros trop proche fait détaler les bêtes craintives.
    if (sp.shy) {
      for (const hero of game.heroes) {
        const p = hero.player,
          d = Math.hypot(p.x - a.x, p.y - a.y);
        if (d < sp.shy && !p.dead) {
          const k = (TS * (sp.roam + 2)) / Math.max(1, d);
          a.tx = a.x + (a.x - p.x) * k * 0.5;
          a.ty = a.y + (a.y - p.y) * k * 0.5;
          a.flee = 70;
          a.wait = 0;
          break;
        }
      }
    }
    const dx = a.tx - a.x,
      dy = a.ty - a.y,
      dist = Math.hypot(dx, dy);
    if (a.wait > 0) {
      a.wait--;
      a.moving = false;
      return;
    }
    if (dist < 3) {
      // Arrivé : une pause (brouter, renifler), puis un nouveau but autour de chez soi.
      a.moving = false;
      a.wait = Math.floor((sp.still ? 240 : 40) + r() * (sp.still ? 420 : 170));
      if (sp.dart && r() < 0.5) a.wait = Math.floor(20 + r() * 60);
      const ang = r() * Math.PI * 2,
        rad = r() * sp.roam * TS;
      a.tx = a.hx + Math.cos(ang) * rad;
      a.ty = a.hy + Math.sin(ang) * rad;
      return;
    }
    const speed = sp.speed * (a.flee > 0 ? 2.6 : 1) * (sp.dart ? 1.6 : 1),
      nx = a.x + (dx / dist) * Math.min(speed, dist),
      ny = a.y + (dy / dist) * Math.min(speed, dist);
    if (a.flee > 0) a.flee--;
    // Chacun reste sur un sol qui lui convient (les bêtes d'eau ne s'éloignent pas du bord).
    const ok = walkable(nx, ny) && (a.kind === 'poule' || a.farm || a.pet || !isSafe(nx / TS, ny / TS));
    if (!ok || Math.hypot(nx - a.hx, ny - a.hy) > (sp.roam + 4) * TS) {
      a.tx = a.x;
      a.ty = a.y;
      a.flee = 0;
      return;
    }
    if (Math.abs(dx) > 0.3) a.dir = dx > 0 ? 1 : -1;
    a.x = nx;
    a.y = ny;
    a.moving = true;
    a.step += speed;
  }
  function drawAnimals(c) {
    // Pas d'animaux dans les bâtiments.
    if (game.world.instance || canaanInHouse(P.x / TS, P.y / TS)) return;
    if (!peopled) populate();
    c.save();
    c.imageSmoothingEnabled = false;
    for (const a of animals) {
      if (a.dead || !canaanHere(a) || !near(a.x, a.y, 260)) continue;
      const frame = a.moving ? Math.floor(a.step / 6) % 2 : 0,
        spr = sprite(a.kind, a.variant, frame, a.opts),
        hop = a.sp.hop && a.moving ? -Math.abs(Math.sin(a.step * 0.35)) * 6 : 0;
      if (!near(a.x, a.y, 60)) continue;
      // Ombre au sol, puis l'animal tourné dans son sens de marche.
      c.globalAlpha = 0.28;
      c.fillStyle = '#0a1418';
      c.beginPath();
      c.ellipse(a.x, a.y + 2, spr.width * 0.32, 4, 0, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
      c.save();
      c.translate(Math.round(a.x), Math.round(a.y + hop));
      if (a.dir < 0) c.scale(-1, 1);
      c.drawImage(spr, -Math.round(spr.width / 2), -spr.height + 3);
      c.restore();
      if (a.opts.glow) canaanLight(a.x, a.y - 14, 60, '#9ad8ff');
    }
    // Insectes : papillons, libellules et lucioles qui virevoltent autour de leur coin.
    for (const f of fliers) {
      if (!canaanHere(f) || !near(f.x, f.y, 120)) continue;
      const t = time * 0.02 + f.seed,
        x = f.x + Math.sin(t * 0.7) * 40 + Math.sin(t * 2.3) * 10,
        y = f.y - 20 + Math.cos(t * 0.9) * 26 + Math.sin(t * 3.1) * 6;
      if (f.kind === 'chauve') {
        // Chauve-souris : silhouette aux ailes qui battent, vol en huit.
        const flap = Math.sin(time * 0.6 + f.seed) > 0 ? 1 : 0;
        c.globalAlpha = 0.95;
        c.fillStyle = '#2a2230';
        c.fillRect(Math.round(x - 2), Math.round(y - 1), 4, 3);
        c.fillRect(Math.round(x - 8), Math.round(y - 3 + flap * 3), 6, 2);
        c.fillRect(Math.round(x + 2), Math.round(y - 3 + flap * 3), 6, 2);
        c.fillStyle = '#ff6a5a';
        c.fillRect(Math.round(x - 1), Math.round(y - 1), 1, 1);
        c.fillRect(Math.round(x + 1), Math.round(y - 1), 1, 1);
      } else if (f.kind === 'mouche') {
        c.globalAlpha = 0.8;
        c.fillStyle = '#1a1c18';
        for (let k = 0; k < 3; k++)
          c.fillRect(
            Math.round(x + Math.sin(t * 7 + k * 2) * 6),
            Math.round(y + Math.cos(t * 6 + k) * 5),
            2,
            2
          );
      } else if (f.kind === 'spore') {
        // Spore luisante qui monte lentement et retombe.
        const rise = ((time * 0.3 + f.seed * 37) % 120) / 120,
          sx = f.x + Math.sin(t * 0.5) * 30,
          sy = f.y - rise * 90;
        c.globalAlpha = 0.25 + (1 - rise) * 0.6;
        c.fillStyle = f.seed % 2 > 1 ? '#a8fff0' : '#ff9ae8';
        c.fillRect(Math.round(sx), Math.round(sy), 3, 3);
        if (rise < 0.4) canaanLight(sx, sy, 26, c.fillStyle);
      } else if (f.kind === 'luciole') {
        const on = 0.5 + 0.5 * Math.sin(t * 3 + f.seed);
        c.globalAlpha = 0.35 + on * 0.65;
        c.fillStyle = '#e8ff9a';
        c.fillRect(Math.round(x), Math.round(y), 3, 3);
        if (on > 0.6) canaanLight(x, y, 34, '#e8ff9a');
      } else if (f.kind === 'libellule') {
        c.globalAlpha = 0.9;
        c.fillStyle = '#3a8ad0';
        c.fillRect(Math.round(x), Math.round(y), 8, 2);
        c.fillStyle = '#d8f0ffaa';
        const flap = Math.sin(time * 1.3 + f.seed) > 0 ? 1 : 0;
        c.fillRect(Math.round(x + 2), Math.round(y - 2 - flap), 3, 2);
        c.fillRect(Math.round(x + 2), Math.round(y + 2 + flap), 3, 2);
      } else {
        const colors = f.glow
            ? ['#c99bff', '#9ff4e4', '#ffd8f8']
            : ['#f0c040', '#ffffff', '#e86a9a', '#7ab0f0'],
          col = colors[Math.floor(f.seed) % colors.length],
          flap = Math.abs(Math.sin(time * 0.5 + f.seed)) * 3;
        c.globalAlpha = 0.95;
        c.fillStyle = col;
        c.fillRect(Math.round(x - 1 - flap), Math.round(y), 2 + Math.round(flap), 3);
        c.fillRect(Math.round(x + 1), Math.round(y), 2 + Math.round(flap), 3);
        c.fillStyle = '#2a2020';
        c.fillRect(Math.round(x), Math.round(y), 1, 3);
        if (f.glow) canaanLight(x, y, 30, col);
      }
    }
    c.restore();
  }

  // ---------------------------------------------------------------- Habitants
  const villagers = [];
  let settled = false;
  function settle() {
    settled = true;
    const rng = seeded(777);
    const free = { f: [...NAMES.f], m: [...NAMES.m] };
    const add = (role, tx, ty, extra = [], exact = false) => {
      const r = ROLES[role],
        look = randomLook(rng);
      look.outfit = r.outfits[Math.floor(rng() * r.outfits.length)];
      if (role === 'eclaireuse') look.sex = 'f';
      const pool = free[look.sex],
        first = pool.length
          ? pool.splice(Math.floor(rng() * pool.length), 1)[0]
          : NAMES[look.sex][Math.floor(rng() * NAMES[look.sex].length)],
        title = TITLES[role]
          ? (role === 'enfant'
              ? look.sex === 'f'
                ? 'Petite'
                : 'Petit'
              : role === 'ancien'
                ? look.sex === 'f'
                  ? 'Vieille'
                  : 'Vieux'
                : role === 'cuisinier' && look.sex === 'f'
                  ? 'Cuisinière'
                  : TITLES[role]) + ' '
          : '';
      // Une case libre près du point demandé.
      for (let k = 0; k < 30; k++) {
        const spread = exact ? 1 : 4,
          x = (tx + 0.5 + (k ? (rng() - 0.5) * spread : 0)) * TS,
          y = (ty + 0.5 + (k ? (rng() - 0.5) * spread : 0)) * TS;
        if (!walkable(x, y)) continue;
        villagers.push({
          role: r,
          name: title + first,
          look: sanitizeLook(look),
          lines: [...r.lines, ...extra],
          x,
          y,
          hx: x,
          hy: y,
          tx: x,
          ty: y,
          vx: 0,
          vy: 0,
          wait: Math.floor(rng() * 200),
          face: 0,
          step: 0,
          line: Math.floor(rng() * r.lines.length),
          bubble: null,
          rng: seeded(villagers.length * 131 + 7)
        });
        return;
      }
    };
    // Camp de l'Aurore : quelques habitants dehors, autour du feu ; les autres sont chez eux (bâtiments).
    const cx = CANAAN_CAMP.x,
      cy = CANAAN_CAMP.y;
    add('garde', cx - 5, cy + 5);
    add('villageois', cx + 3, cy + 2);
    add('enfant', cx, cy + 3);
    add('voyageur', cx + 4, cy - 2);
    // Kaelor, capitaine du Souffle du Dragon : sur le quai, devant son navire (camp-life.js), en manteau de capitaine.
    const ship = CANAAN_CAMP_LIFE.ship();
    if (ship) {
      const n = villagers.length;
      add('capitaine', Math.floor(ship.x / TS) - 2, Math.floor(ship.y / TS) + 1, [], true);
      const v = villagers[n];
      if (v) {
        v.name = 'Capitaine Kaelor';
        v.line = v.lines.length - 1; // sa première réplique : il se présente.
        v.look = sanitizeLook({
          sex: 'm',
          race: 'humain',
          skin: '#c98e62',
          hairStyle: 'queue',
          hair: '#2a1f1a',
          eyes: '#202938',
          outfit: 'cramoisi',
          wear: 'pirate'
        });
      }
    }
    // Habitants des bâtiments (échoppe, cuisine, demeures, refuges) ; devant chaque refuge, un pêcheur ou un voyageur.
    const zoneOf = p => canaanSurfaceZoneAt(p.x, p.y);
    for (const r of CANAAN_HOUSE.residents()) {
      const extra = r.place ? [BIOME_LINES[zoneOf(r.place)]] : [];
      if (r.role) {
        add(r.role, r.tx, r.ty, extra, r.inside);
        continue;
      }
      const p = r.place,
        wet = [
          [3, 0],
          [-3, 0],
          [0, 3],
          [0, -3]
        ].some(
          ([dx, dy]) =>
            WATERY.has(tileOf((p.x + dx) * TS, (p.y + dy) * TS)) ||
            tileOf((p.x + dx) * TS, (p.y + dy) * TS) === 0
        );
      add(wet || zoneOf(p) === 2 ? 'pecheur' : 'voyageur', r.tx + 2, r.ty, extra);
    }
    // Ruines et tours de l'île.
    for (const p of PIXEL_PLACES) {
      const zone = zoneOf(p),
        extra = [BIOME_LINES[zone]];
      if (p.type === 'camp') continue;
      if (p.type === 'tower') {
        add('garde', p.x - 1, p.y + 2, extra);
        add('eclaireuse', p.x + 2, p.y + 1, extra);
      } else add('ermite', p.x, p.y + 2, extra);
    }
  }
  const TALK = 120;
  function stepVillager(v) {
    const r = v.role,
      rng = v.rng;
    // Le héros proche : l'habitant s'arrête, se tourne vers lui et parle.
    const hero = game.heroes
      .filter(h => !h.player.dead)
      .sort(
        (a, b) =>
          Math.hypot(a.player.x - v.x, a.player.y - v.y) - Math.hypot(b.player.x - v.x, b.player.y - v.y)
      )[0];
    const d = hero ? Math.hypot(hero.player.x - v.x, hero.player.y - v.y) : 1e9;
    v.vx = v.vy = 0;
    if (d < TALK) {
      const dx = hero.player.x - v.x,
        dy = hero.player.y - v.y;
      v.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy < 0 ? 2 : 0;
      if (!v.bubble || (!v.bubble.near && time - v.bubble.at > 60)) say(v, true);
      else if (time - v.bubble.at > 420) say(v, true);
      return;
    }
    if (v.bubble?.near) v.bubble = null;
    if (v.wait > 0) {
      v.wait--;
      return;
    }
    const dx = v.tx - v.x,
      dy = v.ty - v.y,
      dist = Math.hypot(dx, dy);
    if (dist < 2) {
      v.wait = Math.floor(120 + rng() * 360);
      const a = rng() * Math.PI * 2,
        rad = rng() * r.roam * TS;
      v.tx = v.hx + Math.cos(a) * rad;
      v.ty = v.hy + Math.sin(a) * rad;
      return;
    }
    const sp = Math.min(r.speed, dist),
      nx = v.x + (dx / dist) * sp,
      ny = v.y + (dy / dist) * sp;
    if (!walkable(nx, ny)) {
      v.tx = v.x;
      v.ty = v.y;
      return;
    }
    v.vx = (dx / dist) * sp;
    v.vy = (dy / dist) * sp;
    v.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy < 0 ? 2 : 0;
    v.x = nx;
    v.y = ny;
    v.step += sp;
  }
  function say(v, nearby) {
    v.line = (v.line + 1) % v.lines.length;
    v.bubble = { text: v.lines[v.line], at: time, near: nearby };
    CANAAN_SOUND.voice(v.name, v.bubble.text, v.x, v.y, v.look?.sex === 'f' ? 'f' : 'm');
  }
  // De temps en temps, un habitant visible parle tout seul (un peu de vie même de loin).
  let chatter = 0;
  function drawVillagers(c) {
    if (game.world.instance || canaanUnder()) return;
    if (!settled) settle();
    c.save();
    c.imageSmoothingEnabled = false;
    const here = canaanRoomAt(P.x / TS, P.y / TS);
    for (const v of villagers) {
      if (!near(v.x, v.y, 80) || canaanRoomAt(v.x / TS, v.y / TS) !== here) continue;
      const moving = Math.hypot(v.vx, v.vy) > 0.05,
        frame = moving ? Math.floor(v.step / 7) % 4 : 0,
        spr = canaanHeroSprite(v.look, v.face, frame, { tool: v.role.tool }),
        s = (v.role.scale || 1) * lookRace(v.look.race).scale;
      c.globalAlpha = 0.3;
      c.fillStyle = '#0a1418';
      c.beginPath();
      c.ellipse(v.x, v.y + 17 * s, 15 * s, 5 * s, 0, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
      // Une apparence portée (Kaelor et son manteau de capitaine) a de la place autour : même taille que le héros.
      const px = spr.padX || 0,
        py = spr.padY || 0;
      c.drawImage(
        spr,
        Math.round(v.x - (26 + px) * s),
        Math.round(v.y + 18 - (60 + py) * s),
        Math.round(spr.width * s),
        Math.round(spr.height * s)
      );
      // Nom au-dessus, quand le héros est proche.
      if (Math.hypot(P.x - v.x, P.y - v.y) < TALK * 1.6)
        drawCanaanName(c, translateText(v.name), v.x, v.y - 48 * s);
    }
    c.restore();
  }
  // Bulles de dialogue, au-dessus de tout (même dans l'obscurité).
  // La phrase est traduite entière avant d'être coupée en lignes (une ligne seule ne serait pas reconnue).
  function wrap(c, text, max) {
    const words = translateText(text).split(' '),
      lines = [];
    let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (c.measureText(t).width > max && line) {
        lines.push(line);
        line = w;
      } else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }
  function drawBubbles(c) {
    if (game.world.instance || canaanUnder() || !settled) return;
    c.save();
    c.font = canaanFont(12, '');
    c.textAlign = 'center';
    const here = canaanRoomAt(P.x / TS, P.y / TS);
    for (const v of villagers) {
      const b = v.bubble;
      if (!b || !near(v.x, v.y, 40) || canaanRoomAt(v.x / TS, v.y / TS) !== here) continue;
      const age = time - b.at,
        life = b.near ? 1e9 : 260;
      if (age > life) {
        v.bubble = null;
        continue;
      }
      const alpha = Math.min(1, age / 10, (life - age) / 20),
        lines = wrap(c, b.text, 190),
        w = Math.min(214, Math.max(...lines.map(l => c.measureText(l).width)) + 20),
        h = lines.length * 15 + 12,
        s = v.role.scale || 1,
        x = Math.round(v.x - w / 2),
        y = Math.round(v.y - 48 * s - 16 - h - 8);
      c.globalAlpha = alpha * 0.95;
      c.fillStyle = '#fbf3df';
      c.strokeStyle = '#3a2a1e';
      c.lineWidth = 2;
      c.beginPath();
      if (c.roundRect) c.roundRect(x, y, w, h, 7);
      else c.rect(x, y, w, h);
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(v.x - 6, y + h - 1);
      c.lineTo(v.x, y + h + 8);
      c.lineTo(v.x + 6, y + h - 1);
      c.fill();
      c.globalAlpha = alpha;
      c.fillStyle = '#2a1e14';
      lines.forEach((l, i) => c.fillText(l, v.x, y + 19 + i * 15));
    }
    c.restore();
  }
  // Pas de simulation : animaux et habitants proches de l'écran avancent à chaque pas du jeu.
  let last = null;
  function update() {
    if (!started || game.world.instance) return;
    if (!peopled) populate();
    if (!settled) settle();
    const ticks = last === null ? 1 : Math.max(0, Math.min(5, time - last));
    last = time;
    for (let k = 0; k < ticks; k++) {
      for (const a of animals) if (canaanHere(a) && near(a.x, a.y, 500)) stepAnimal(a);
      // Un animal chassé revient une minute plus tard, chez lui.
      for (const a of animals)
        if (a.dead && time - a.dead > 3600) {
          a.dead = 0;
          a.x = a.tx = a.hx;
          a.y = a.ty = a.hy;
          if (a.sp.coast) a.i = coastOf().findIndex(p => p.x === a.hx && p.y === a.hy);
          a.flee = 0;
        }
      if (!canaanUnder()) for (const v of villagers) if (near(v.x, v.y, 400)) stepVillager(v);
    }
    huntCheck();
    if (ticks && --chatter <= 0 && !canaanUnder()) {
      chatter = 600 + Math.floor(Math.random() * 600);
      const here = canaanRoomAt(P.x / TS, P.y / TS),
        idle = villagers.filter(
          v => near(v.x, v.y, -40) && !v.bubble && canaanRoomAt(v.x / TS, v.y / TS) === here
        );
      if (idle.length) say(idle[Math.floor(Math.random() * idle.length)], false);
    }
  }
  // Chasse : au début d'une attaque du héros de ce joueur, le premier gibier touché (arc ou bâton : en ligne droite
  // vers le viseur ; arme de mêlée : devant soi, à portée) tombe, et l'hôte donne la viande.
  let lastAtk = 0;
  function huntCheck() {
    const atk = P.atk || 0,
      start = atk > lastAtk + 0.1 && atk > 0.2;
    lastAtk = atk;
    if (!start || P.dead || game.world.instance) return null;
    const type = CANAAN_CLASS.weaponType(game.hero),
      ranged = ['bow', 'staff', 'wildstaff', 'lute', 'grimoire'].includes(type),
      a = Math.atan2(mouseWorldY - P.y, mouseWorldX - P.x),
      cos = Math.cos(a),
      sin = Math.sin(a);
    let best = null,
      bd = 1e9;
    for (const an of animals) {
      if (an.dead || !canaanHere(an) || !CANAAN_PROF.huntable(an.kind, !!an.opts.glow)) continue;
      const dx = an.x - P.x,
        dy = an.y - 10 - P.y,
        d = Math.hypot(dx, dy);
      if (ranged) {
        const along = dx * cos + dy * sin;
        if (d > 460 || along < 0 || Math.abs(-dx * sin + dy * cos) > 28) continue;
      } else {
        const range = 165,
          diff = Math.atan2(Math.sin(Math.atan2(dy, dx) - a), Math.cos(Math.atan2(dy, dx) - a));
        if (d > range || Math.abs(diff) > 1.1) continue;
      }
      if (d < bd) {
        bd = d;
        best = an;
      }
    }
    if (!best) return null;
    best.dead = time || 1;
    burst(best.x, best.y - 8, best.opts.glow ? '#9ad8ff' : '#e8dcc0', 10);
    CANAAN_PROF.hunted(best.kind, !!best.opts.glow);
    return best;
  }
  window.CANAAN_LIFE = Object.freeze({
    update,
    huntCheck,
    // Image d'un animal (collection du carnet de chasse).
    icon: (kind, variant = 0, glow = false) => sprite(kind, variant, 0, glow ? { glow: true } : {}),
    drawAnimals,
    drawVillagers,
    drawBubbles,
    animals: () => animals,
    // Animaux de l'île placés à la surface (avant de descendre dans les Tréfonds).
    prepare: () => {
      if (!peopled) populate();
      if (!settled) settle();
    },
    fliers: () => fliers,
    villagers: () => villagers
  });
})();
