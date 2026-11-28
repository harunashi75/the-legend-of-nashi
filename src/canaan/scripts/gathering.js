// @ts-nocheck
// Cueillette : des herbes sauvages dans chaque biome (cuisinées en infusions, voir professions.js), à côté de la
// pêche, de la chasse, de la cuisine et du travail du cuir (panneau P). Touche E près d'une herbe.
// Les herbes sont des objets du sac (piles de 100), rangés dans hero.prof.herb.
// Une herbe cueillie repousse au bout de 90 s pour ce héros (chacun cueille les siennes). L'hôte décide ; un invité
// demande (action gather) et reçoit ses herbes cueillies avec sa pêche en cours.
// Ici aussi, les travaux minutés communs (cueillir, cuisiner, creuser, tanner).
(() => {
  'use strict';
  const HERBS = PROF_HERBS;
  const RESPAWN = 90 * 60;
  const REACH = TS * 1.7;
  const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const tell = (hero, text) => canaanLootNotice(hero, text);
  const guest = () => game.mode === 'guest';

  // ---------------------------------------------------------------- Herbes sauvages (mêmes positions chez chacun)
  let nodes = null;
  const tile = (tx, ty) => game.world.overworld?.[ty]?.[tx];
  function findNodes() {
    nodes = [];
    const hash = (x, y, k) => {
      const n = Math.sin(x * 127.1 + y * 311.7 + k * 57.3) * 43758.5453;
      return n - Math.floor(n);
    };
    const herbs = Object.entries(HERBS);
    for (let ty = 5; ty < MAPH - 5; ty += 3)
      for (let tx = 5; tx < MAPW - 5; tx += 3) {
        const t = tile(tx, ty),
          x = (tx + 0.5) * TS,
          y = (ty + 0.5) * TS;
        // Sur la terre ferme, hors des routes, du camp, des bâtiments et des lieux de quête.
        if (
          t === undefined ||
          t === 2 ||
          SOLID.includes(t) ||
          [15, 18].includes(t) ||
          !canWalk(x, y) ||
          isSafe(tx, ty) ||
          canaanRoomAt(tx, ty)
        )
          continue;
        if (canaanQuestWalk(tx, ty) !== null || BRIDGE_TILES.has(ty * MAPW + tx)) continue;
        if (game.world.npcs.some(n => Math.hypot(n.x - x, n.y - y) < 4 * TS)) continue;
        const zone = canaanSurfaceZoneAt(tx, ty);
        // Des herbes un peu partout.
        if (hash(tx, ty, 1) <= 0.968 || nodes.some(n => Math.hypot(n.tx - tx, n.ty - ty) < 5)) continue;
        const [id] = herbs.find(([, d]) => d.zone === zone);
        nodes.push({ tx, ty, x, y, kind: 'herb', id, zone });
      }
    // Puis ceux des Tréfonds (même liste, mêmes numéros chez chacun), marqués layer: 'under'.
    nodes.push(...CANAAN_UNDER.nodes());
    return nodes;
  }
  const allNodes = () => nodes || findNodes();
  // Herbes déjà cueillies par un héros (hôte) ou reçues de l'hôte (invité).
  const cdOf = hero => (hero.gatherCd ||= {});
  function depleted(hero) {
    const cd = cdOf(hero),
      out = [];
    for (const [i, until] of Object.entries(cd)) {
      if (until > time) out.push(Number(i));
      else delete cd[i];
    }
    return out;
  }
  const myDepleted = () => new Set(guest() ? CANAAN_PROF.myLive().gather || [] : depleted(game.hero));
  function nodeNear(x, y) {
    if (game.world.instance) return -1;
    let best = -1,
      bd = REACH;
    allNodes().forEach((n, i) => {
      if (!canaanHere(n)) return;
      const d = Math.hypot(n.x - x, n.y - y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  }

  // ---------------------------------------------------------------- Hôte : cueillette
  function gather(hero, index) {
    const n = allNodes()[index],
      p = hero?.player;
    if (!n || !p || p.dead || hero.away || game.world.instance || !canaanHere(n)) return false;
    if (Math.hypot(n.x - p.x, n.y - p.y) > REACH + TS * 0.5) return false;
    if ((cdOf(hero)[index] || 0) > time)
      return (tell(hero, '🌿 Déjà cueillie : elle repousse bientôt.'), false);
    const prof = CANAAN_PROF.profOf(hero),
      q = Math.max(
        0,
        CANAAN_PROF.capOf(prof.herbalism.level) - Math.floor(-Math.log(1 - Math.random()) * 1.3)
      ),
      // Une herbe donne 1 à 2 brins.
      count = 1 + Math.floor(Math.random() * 2);
    if (!CANAAN_BAG.room(hero, n.kind, n.id, q, count))
      return (tell(hero, '🎒 Sac plein : fais de la place pour récolter.'), false);
    CANAAN_BAG.add(hero, n.kind, n.id, q, count);
    cdOf(hero)[index] = time + RESPAWN;
    const d = HERBS[n.id],
      quality = GEAR_RARITIES[q] || GEAR_RARITIES[0];
    float(n.x, n.y - 40, d.icon + ' ' + d.name + ' ×' + count + ' (' + quality.name + ')', quality.color);
    burst(n.x, n.y - 10, d.color, 10);
    CANAAN_PROF.gainXp(hero, 'herbalism', 8 + 5 * q);
    canaanAchieve(hero, 'gather', n.kind, n.id, count);
    hero.netBag = null;
    return true;
  }

  // ---------------------------------------------------------------- Travaux minutés (cueillir, cuisiner, creuser, tanner)
  // Le héros reste sur place le temps du travail, avec son animation ; bouger l'interrompt. À la fin, l'action a lieu
  // (et ses règles sont revérifiées). Un seul travail à la fois.
  const WORK = { herb: 5, cook: 6, dig: 1.3, leather: 6 };
  const workTime = (kind, count = 1) =>
    (kind === 'cook' || kind === 'leather' ? Math.min(15, WORK[kind] + 0.5 * (count - 1)) : WORK[kind]) * 60;
  function startWork(hero, kind, target, finish, count = 1) {
    const p = hero.player;
    if (!p || p.dead || hero.away) return false;
    if (hero.work) return (tell(hero, '⏳ Termine d’abord ce que tu fais.'), false);
    hero.work = {
      kind,
      start: time,
      until: time + workTime(kind, count),
      x: p.x,
      y: p.y,
      tx: target.x,
      ty: target.y,
      node: target.node ?? -1,
      finish
    };
    return true;
  }
  function startGather(hero, index) {
    const n = allNodes()[index],
      p = hero?.player;
    if (!n || !p || p.dead || hero.away || game.world.instance || !canaanHere(n)) return false;
    if (Math.hypot(n.x - p.x, n.y - p.y) > REACH + TS * 0.5) return false;
    if ((cdOf(hero)[index] || 0) > time)
      return (tell(hero, '🌿 Déjà cueillie : elle repousse bientôt.'), false);
    if (
      !CANAAN_BAG.room(hero, n.kind, n.id, 0, 1) &&
      !CANAAN_BAG.piles(hero).some(q => q.kind === n.kind && q.id === n.id && q.n % 100)
    )
      return (tell(hero, '🎒 Sac plein : fais de la place pour récolter.'), false);
    return startWork(hero, 'herb', { x: n.x, y: n.y, node: index }, () => gather(hero, index));
  }
  // Cuisine (professions.js) : près d'une cuisinière, le temps de préparer le repas.
  function startCook(hero, at, finish, count) {
    return startWork(hero, 'cook', at, finish, count);
  }
  function cancelWork(hero, why) {
    if (!hero.work) return;
    hero.work = null;
    if (why) tell(hero, why);
  }
  // Un pas de simulation : avancement, interruption si le héros bouge, fin du travail.
  function stepWork() {
    for (const hero of game.heroes) {
      const w = hero.work,
        p = hero.player;
      if (!w) continue;
      if (p.dead || hero.away) {
        hero.work = null;
        continue;
      }
      if (Math.hypot(p.x - w.x, p.y - w.y) > 14) {
        cancelWork(hero, '✋ Interrompu : reste immobile pendant le travail.');
        continue;
      }
      if (time >= w.until) {
        hero.work = null;
        w.finish();
      }
    }
  }
  // Travail en cours d'un héros, pour l'animation : genre, avancement (0 à 1), cible, gisement.
  function workView(hero) {
    const w = hero.work;
    return w
      ? {
          kind: w.kind,
          p: Math.round(Math.min(1, (time - w.start) / (w.until - w.start)) * 100) / 100,
          tx: Math.round(w.tx),
          ty: Math.round(w.ty),
          node: w.node
        }
      : null;
  }
  function workOf(hero) {
    if (!hero) return null;
    if (game.mode !== 'guest') return workView(hero);
    if (hero === game.hero) return CANAAN_PROF.myLive().work || null;
    return hero.netAct || null;
  }
  function handle(hero, action) {
    if (action.op === 'gather') return startGather(hero, action.node);
    return false;
  }
  // ---------------------------------------------------------------- Touche E et dessin des herbes
  function interact() {
    const i = nodeNear(P.x, P.y);
    if (i < 0) return false;
    if (myDepleted().has(i)) {
      toast('🌿 Déjà cueillie : elle repousse bientôt.');
      return true;
    }
    if (guest()) CANAAN_NET.requestAction({ op: 'gather', node: i });
    else startGather(game.hero, i);
    return true;
  }
  // Herbes en pixel art (kit commun : pixels d'art de 2, modelé, contour) : plante feuillue aux fleurs de la couleur
  // de l'herbe ; tiges coupées après la cueillette. Taille en pixels d'art.
  const sprites = new Map();
  function sprite(id, empty) {
    const key = id + (empty ? '-' : '');
    if (sprites.has(key)) return sprites.get(key);
    const K = CANAAN_PIXEL_KIT,
      k = K.brush(24, 20);
    if (!k.g?.getImageData) return (sprites.set(key, null), null);
    const shadow = (cx, cy, rx) => {
      k.g.fillStyle = 'rgba(16,22,14,.35)';
      for (let x = -rx; x <= rx; x++) k.g.fillRect(cx + x, cy, 1, 1 + (Math.abs(x) < rx - 2 ? 1 : 0));
    };
    const col = HERBS[id].color,
      F = [K.mix(col, '#ffffff', 0.55), col, K.mix(col, '#000000', 0.35)],
      G = ['#8ac868', '#5a9a4a', '#3a7a3a', '#245226'];
    shadow(12, 18, 7);
    if (empty) {
      for (const x of [9, 12, 15]) {
        k.rect(x, 14, 1, 4, G[2]);
        k.px(x, 14, '#c8b878');
      }
    } else {
      // Feuilles en rosette, tiges et fleurs.
      for (const [x, y, dx] of [
        [5, 15, 1],
        [16, 15, -1],
        [7, 12, 1],
        [14, 12, -1],
        [10, 16, 0]
      ]) {
        k.rect(x, y, 4, 2, G[1]);
        k.rect(x + (dx > 0 ? 0 : 2), y, 2, 1, G[0]);
        k.px(x + (dx > 0 ? 3 : 0), y + 1, G[3]);
      }
      for (const [x, top] of [
        [9, 5],
        [12, 3],
        [15, 6],
        [7, 8]
      ]) {
        k.rect(x, top + 2, 1, 16 - top, G[2]);
        k.rect(x - 1, top, 3, 2, F[1]);
        k.px(x, top - 1, F[1]);
        k.px(x - 1, top, F[0]);
        k.px(x + 1, top + 1, F[2]);
      }
    }
    K.polish(k.cv, 1, id.length + (empty ? 7 : 0));
    K.outline(k);
    sprites.set(key, k.cv);
    return k.cv;
  }
  // Cueillettes en cours visibles ici, par herbe (hôte : tous les héros ; invité : le sien et ceux des autres).
  let works = new Map();
  function draw(c) {
    if (game.world.instance) return;
    works = new Map();
    for (const hero of game.heroes) {
      const w = workOf(hero);
      if (w && w.node >= 0) works.set(w.node, w);
    }
    const gone = myDepleted(),
      near = nodeNear(P.x, P.y);
    c.save();
    c.imageSmoothingEnabled = false;
    allNodes().forEach((n, i) => {
      if (!canaanHere(n)) return;
      if (Math.abs(n.x - camX - W / 2) > W / 2 + 60 || Math.abs(n.y - camY - H / 2) > H / 2 + 60) return;
      const empty = gone.has(i),
        img = sprite(n.id, empty),
        bob = empty ? 0 : Math.sin(time * 0.05 + i) * 0.6;
      if (!img) return;
      const k = 2;
      // Herbe en cours de cueillette : elle tremble à chaque geste.
      const job = works.get(i),
        hitShake = job ? Math.max(0, Math.sin(job.p * Math.PI * 2 * (WORK.herb / 0.6))) : 0,
        sx = job ? Math.round(Math.sin(time * 1.7) * 1.4 * hitShake) : 0;
      c.drawImage(
        img,
        Math.round(n.x - (img.width * k) / 2) + sx,
        Math.round(n.y - img.height * k + 14 + bob),
        Math.round(img.width * k),
        Math.round(img.height * k)
      );
      if (i === near && !empty && !job) drawCanaanPrompt(c, '[E] Cueillir', n.x, n.y - img.height * k + 6);
    });
    c.restore();
  }

  // ---------------------------------------------------------------- Onglets du panneau P
  const qualityName = q => GEAR_RARITIES[q]?.name || 'Commun';
  const qualityColor = q => GEAR_RARITIES[q]?.color || '#aeb4c0';
  function stockOf(kind) {
    return CANAAN_BAG.piles(game.hero).filter(p => p.kind === kind);
  }
  // Herbes du sac : une case par sorte et qualité.
  function stockGrid(list, cat, empty) {
    return list.length
      ? '<div class="prof-grid">' +
          list
            .map(
              p =>
                '<div class="prof-item"><span style="color:' +
                qualityColor(p.q) +
                '">' +
                cat[p.id].icon +
                ' ' +
                esc(cat[p.id].name) +
                '</span><small>' +
                esc(qualityName(p.q)) +
                '</small><b>× ' +
                p.n +
                '</b></div>'
            )
            .join('') +
          '</div>'
      : '<p class="prof-empty">' + empty + '</p>';
  }
  function tabHerbalism(h) {
    return (
      h.bar('herbalism') +
      h.tips(
        ['🌿 Herbe + <b>E</b>', '⏳ Repousse en 90 s', '🍳 Infusions (Cuisine)'],
        'Les herbes sauvages sont de petites plantes fleuries. Une herbe par biome : ' +
          Object.values(HERBS)
            .map(o => o.icon + ' ' + esc(o.name) + ' (' + esc(o.where) + ')')
            .join(' · ') +
          '.'
      ) +
      '<h3>Herbes dans ton sac</h3>' +
      stockGrid(stockOf('herb'), HERBS, 'Aucune herbe pour l’instant.')
    );
  }
  window.CANAAN_GATHER = Object.freeze({
    HERBS,
    nodes: allNodes,
    nodeNear,
    depleted,
    gather,
    handle,
    startGather,
    startCook,
    // Coup de pelle (digging.js) et travail du cuir (leatherworking.js) : même travail minuté.
    startWork,
    stepWork,
    cancelWork,
    workOf,
    workView,
    // Herbes de l'île calculées à la surface (avant de descendre dans les Tréfonds).
    prepare: () => allNodes().length,
    interact,
    draw,
    tabs: { herbalism: tabHerbalism }
  });
})();
