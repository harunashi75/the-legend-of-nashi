#!/usr/bin/env node
// Banc de performance, dans Electron sans affichage (même socle que les captures : headless_game.cjs).
//
// Images : trois scènes chargées (camp de l'Aurore, monde au cœur des habitats de monstres, premier donjon), le héros
// qui marche en carré (la caméra défile, les monstres le prennent en chasse ; ses PV sont remis au maximum à chaque
// image). Pour chaque scène :
//   - coût d'une image, mesuré dans la page : un tick de simulation (le même enchaînement que la boucle du jeu) puis
//     le dessin du monde, suivi d'une lecture d'un pixel pour forcer le rendu du canevas ; moyenne, médiane, 95e
//     centile et pire image, et les images/s que ce coût permettrait (1000 / moyenne) ;
//   - images/s réelles : la boucle du jeu elle-même pendant quelques secondes, sans limite d'images (plafond du rendu
//     hors écran : 240).
// Sauvegarde : écriture (instantané + JSON + stockage) et lecture (lecture + JSON + validation + application au
// monde), sur la sauvegarde de la partie et sur une sauvegarde gonflée (sac plein, banque de 500 objets) ; et le
// démarrage complet du jeu sur cette sauvegarde (rechargement de la page jusqu'au monde affiché).
//
// Les chiffres dépendent de la machine (et ici d'un rendu sans GPU) : ils servent à comparer deux versions sur le
// même poste. --compare <bench.json> affiche l'écart avec un banc précédent.
//
//   node tools/bench.cjs [--out bench.json] [--compare ancien.json] [--frames 300] [--seconds 3]
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { ROOT, launch, prepare, openGame, sleep } = require('./headless_game.cjs');

function options(argv) {
  const o = { out: path.join(ROOT, 'build', 'bench.json'), compare: null, frames: 300, seconds: 3 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i],
      v = argv[i + 1];
    if (a === '--out') o.out = path.resolve(v);
    else if (a === '--compare') o.compare = path.resolve(v);
    else if (a === '--frames') o.frames = Math.max(30, Number(v) || o.frames);
    else if (a === '--seconds') o.seconds = Math.max(1, Number(v) || o.seconds);
    else continue;
    i++;
  }
  return o;
}

// Code injecté dans la page : outils du banc (window.__bench).
const PAGE_TOOLS = String.raw`
window.__bench = (() => {
  const DIRS = ['arrowright', 'arrowdown', 'arrowleft', 'arrowup'];
  let step = 0;
  // Le héros marche en carré (90 ticks par côté) et ne meurt pas.
  function steer() {
    const dir = DIRS[Math.floor(step++ / 90) % 4];
    for (const k of DIRS) keys[k] = k === dir;
    P.hp = P.mhp;
    P.dead = false;
  }
  function release() {
    for (const k of DIRS) keys[k] = false;
  }
  function summary(list) {
    const s = [...list].sort((a, b) => a - b),
      at = q => s[Math.min(s.length - 1, Math.floor(q * s.length))],
      mean = s.reduce((n, v) => n + v, 0) / s.length;
    return { mean: +mean.toFixed(3), p50: +at(0.5).toFixed(3), p95: +at(0.95).toFixed(3), max: +s[s.length - 1].toFixed(3) };
  }
  // Une image : un tick (comme loop() dans game-core.js), puis le dessin et le rendu forcé du canevas.
  function frames(n, warm) {
    const update = [], draw = [], total = [];
    for (let i = 0; i < warm + n; i++) {
      steer();
      const t0 = performance.now();
      canaanRememberPositions();
      time++;
      runUpdatePipeline();
      updateWorld();
      CANAAN_NET.tick();
      updateView();
      const t1 = performance.now();
      runDrawPipeline();
      ctx.getImageData(0, 0, 1, 1);
      const t2 = performance.now();
      if (i < warm) continue;
      update.push(t1 - t0);
      draw.push(t2 - t1);
      total.push(t2 - t0);
    }
    release();
    const all = summary(total);
    return { update: summary(update), draw: summary(draw), total: all, fps: Math.round(1000 / all.mean) };
  }
  // Images réellement affichées par la boucle du jeu pendant ms millisecondes.
  function live(ms) {
    return new Promise(resolve => {
      const cap = canaanDisplay.fpsCap;
      canaanDisplay.fpsCap = 0;
      let n = 0, start = null;
      const f = now => {
        steer();
        if (start === null) start = now;
        else n++;
        if (now - start < ms) return requestAnimationFrame(f);
        release();
        canaanDisplay.fpsCap = cap;
        resolve(Math.round((n * 1000) / (now - start)));
      };
      requestAnimationFrame(f);
    });
  }
  function scene() {
    return {
      monsters: game.world.monsters.length,
      near: game.world.monsters.filter(m => Math.hypot(m.x - P.x, m.y - P.y) < TS * 20).length,
      instance: game.world.instance?.index ?? null
    };
  }
  // Monde : le héros posé dans l'habitat qui a le plus d'habitats voisins (à 24 cases), peuplés tout de suite.
  function crowd() {
    const lairs = CANAAN_LAIRS.all();
    let best = lairs[0], bestN = -1;
    for (const l of lairs) {
      const n = lairs.filter(o => Math.hypot(o.x - l.x, o.y - l.y) < 24).length;
      if (n > bestN) [best, bestN] = [l, n];
    }
    const [sx, sy] = best.spots[0];
    P.x = sx * TS + TS / 2;
    P.y = sy * TS + TS / 2;
    CANAAN_LAIRS.update(true);
    updateView();
    canaanRememberPositions();
    return best.mob;
  }
  // Sauvegarde gonflée : sac rempli d'équipements tirés comme un butin, banque pleine (500 objets).
  function inflate() {
    const hero = game.hero;
    for (let i = 0; i < 400; i++) CANAAN_GEAR.grant(1 + (i % 60), 'tier', null, hero);
    const pool = JSON.parse(JSON.stringify(hero.inventory || []));
    const items = [];
    for (let i = 0; pool.length && items.length < 500; i++) items.push({ ...pool[i % pool.length] });
    hero.bank = { items, stacks: { ...(hero.bank?.stacks || {}) } };
    return items.length;
  }
  function saveBench(n) {
    const write = [], read = [];
    let size = 0;
    for (let i = 0; i < n; i++) {
      const t0 = performance.now();
      if (!CANAAN_PERSISTENCE.save()) throw new Error('sauvegarde refusée');
      const t1 = performance.now();
      if (!CANAAN_PERSISTENCE.load()) throw new Error('sauvegarde illisible');
      const t2 = performance.now();
      write.push(t1 - t0);
      read.push(t2 - t1);
    }
    size = (CANAAN_SAVE_STORE.read(CANAAN_PERSISTENCE.slot) || '').length;
    return { bytes: size, write: summary(write), read: summary(read), bank: game.hero.bank?.items?.length || 0 };
  }
  return { frames, live, scene, crowd, inflate, saveBench };
})();
true`;

function bench() {
  const { app } = require('electron');
  const o = options(process.argv.slice(process.argv.indexOf('--bench') + 1));
  const setup = prepare('nashi-bench-');
  const errors = [];
  const result = { version: require('../package.json').version, date: new Date().toISOString(), errors };

  async function main() {
    const t0 = Date.now();
    const page = await openGame(setup, { errors });
    result.boot = { titleMs: Date.now() - t0 };
    const { win, run, until, ready, newGame } = page;
    await newGame('Banc');
    // Héros au niveau du premier donjon : les mêmes scènes d'une version à l'autre.
    await run('game.hero.level=Math.max(game.hero.level,instances[0].level||1);recomputeStats();true');
    win.webContents.setFrameRate(240);
    const scenes = [
      { name: 'camp', label: 'Camp de l’Aurore', go: 'true' },
      { name: 'monde', label: 'Monde, habitats de monstres', go: '__bench.crowd()' },
      {
        name: 'donjon',
        label: 'Premier donjon',
        go: 'enterInstance(0);true',
        check: 'game.world.instance?.index===0&&!modalOpen()'
      }
    ];
    result.scenes = [];
    for (const s of scenes) {
      await run(PAGE_TOOLS);
      await run(s.go);
      if (s.check) await until(s.check, s.name);
      await sleep(500);
      const frames = await run('__bench.frames(' + o.frames + ',60)');
      const live = await run('__bench.live(' + o.seconds * 1000 + ')');
      const scene = await run('__bench.scene()');
      result.scenes.push({ name: s.name, label: s.label, ...scene, ...frames, liveFps: live });
    }
    await run('leaveInstance();true');
    win.webContents.setFrameRate(30);
    // Sauvegarde de la partie, puis gonflée.
    await run(PAGE_TOOLS);
    result.save = { partie: await run('__bench.saveBench(20)') };
    await run('__bench.inflate()');
    result.save.gonflee = await run('__bench.saveBench(20)');
    // Démarrage complet sur la sauvegarde gonflée : rechargement jusqu'au monde affiché.
    await run('CANAAN_PERSISTENCE.setPending(CANAAN_PERSISTENCE.slot);true');
    const t1 = Date.now();
    win.webContents.reload();
    await sleep(100);
    await ready('&&started===true', 'reprise de l’aventure');
    result.boot.savedGameMs = Date.now() - t1;
    result.boot.bank = await run('game.hero.bank?.items?.length||0');
  }

  app.whenReady().then(() =>
    main()
      .catch(error => {
        errors.push(String(error?.stack || error));
        result.failed = true;
        process.exitCode = 1;
      })
      .finally(() => {
        fs.mkdirSync(path.dirname(o.out), { recursive: true });
        fs.writeFileSync(o.out, JSON.stringify(result, null, 2));
        print(
          result,
          o.compare && fs.existsSync(o.compare) ? JSON.parse(fs.readFileSync(o.compare, 'utf8')) : null
        );
        console.log('\nbilan : ' + o.out);
        if (errors.length) console.error('erreurs :\n' + errors.join('\n'));
        setup.cleanup();
        app.exit(process.exitCode || 0);
      })
  );
}

// Tableau lisible, avec l'écart à un banc précédent (temps : + plus lent ; images/s : − moins fluide).
function print(r, old) {
  const pct = (now, before) => {
    if (!old || !Number.isFinite(before) || !before) return '';
    const d = Math.round(((now - before) / before) * 100);
    return ' (' + (d > 0 ? '+' : '') + d + ' %)';
  };
  const ms = v => v.toFixed(2).padStart(7) + ' ms';
  console.log('Banc de performance — V' + r.version + (old ? ' (comparé à V' + old.version + ')' : ''));
  for (const s of r.scenes || []) {
    const b = old?.scenes?.find(x => x.name === s.name);
    console.log('\n' + s.label + ' — ' + s.monsters + ' monstres (' + s.near + ' à moins de 20 cases)');
    console.log(
      '  simulation  moy.' +
        ms(s.update.mean) +
        '   p95' +
        ms(s.update.p95) +
        pct(s.update.mean, b?.update.mean)
    );
    console.log(
      '  dessin      moy.' + ms(s.draw.mean) + '   p95' + ms(s.draw.p95) + pct(s.draw.mean, b?.draw.mean)
    );
    console.log(
      '  image       moy.' +
        ms(s.total.mean) +
        '   p95' +
        ms(s.total.p95) +
        '   pire' +
        ms(s.total.max) +
        pct(s.total.mean, b?.total.mean)
    );
    console.log(
      '  images/s    possibles ' +
        s.fps +
        pct(s.fps, b?.fps) +
        ' · réelles ' +
        s.liveFps +
        pct(s.liveFps, b?.liveFps)
    );
  }
  if (r.save) {
    console.log('\nSauvegarde');
    for (const [key, label] of [
      ['partie', 'de la partie'],
      ['gonflee', 'gonflée     ']
    ]) {
      const s = r.save[key],
        b = old?.save?.[key];
      if (!s) continue;
      console.log(
        '  ' +
          label +
          ' ' +
          (s.bytes / 1024).toFixed(0).padStart(5) +
          ' Ko · écriture' +
          ms(s.write.mean) +
          pct(s.write.mean, b?.write.mean) +
          ' · lecture' +
          ms(s.read.mean) +
          pct(s.read.mean, b?.read.mean)
      );
    }
  }
  if (r.boot) {
    console.log('\nDémarrage');
    console.log(
      '  jusqu’à l’écran titre        ' + r.boot.titleMs + ' ms' + pct(r.boot.titleMs, old?.boot?.titleMs)
    );
    if (r.boot.savedGameMs)
      console.log(
        '  reprise de la partie gonflée ' +
          r.boot.savedGameMs +
          ' ms' +
          pct(r.boot.savedGameMs, old?.boot?.savedGameMs)
      );
  }
}

if (process.versions.electron) bench();
else launch(__filename, ['--bench', ...process.argv.slice(2)]);
