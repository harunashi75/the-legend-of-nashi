// Le jeu assemblé dans Electron sans affichage (ozone « headless », rendu hors écran), piloté comme par un joueur.
// Partagé par les captures des écrans clés (capture_screens.cjs) et le banc de performance (bench.cjs).
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const LOADER_GONE = 'document.getElementById("bootLoader")?.hidden===true';
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Lancé avec Node : relance le script dans Electron, sans affichage. Certains terminaux (VS Code) définissent
// ELECTRON_RUN_AS_NODE, qui ferait démarrer Electron comme un simple Node : retiré ici.
function launch(script, args) {
  const { spawn } = require('node:child_process');
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  const child = spawn(require('electron'), ['--ozone-platform=headless', script, ...args], {
    env,
    stdio: ['ignore', 'inherit', 'pipe']
  });
  // Chromium sans GPU ni affichage bavarde (ANGLE, Vulkan) : seules les lignes du jeu sont gardées.
  child.stderr.on('data', d => {
    for (const line of String(d).split('\n'))
      if (line && !/ANGLE|radv|Vulkan|^\[\d+:\d+\//.test(line)) process.stderr.write(line + '\n');
  });
  child.on('exit', code => process.exit(code ?? 1));
}

// Dans Electron : prépare un dossier de données jetable (les vraies sauvegardes et préférences ne sont jamais
// touchées) et un hasard à graine fixe. À appeler avant app.whenReady().
function prepare(prefix) {
  const { app } = require('electron');
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  app.setPath('userData', dataDir);
  const version = require('../package.json').version;
  const gameFile = path.join(ROOT, 'CANAAN_ONLINE_V' + version.replace(/\./g, '_') + '.html');
  // Hasard à graine fixe, posé avant les scripts du jeu : le même monde d'une fois à l'autre.
  const preload = path.join(dataDir, 'seed.js');
  fs.writeFileSync(
    preload,
    '{let s=20261129;Math.random=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648}}'
  );
  return { dataDir, gameFile, preload, cleanup: () => fs.rmSync(dataDir, { recursive: true, force: true }) };
}

// Ouvre le jeu dans une fenêtre invisible et attend la fin du chargement. Les erreurs JavaScript de la page
// s'ajoutent à errors, dès le chargement.
async function openGame(
  { gameFile, preload },
  { width = 1280, height = 720, frameRate = 30, errors = [] } = {}
) {
  const { BrowserWindow } = require('electron');
  if (!fs.existsSync(gameFile))
    throw new Error('jeu assemblé introuvable : ' + gameFile + ' (npm run build)');
  const win = new BrowserWindow({
    show: false,
    width,
    height,
    useContentSize: true,
    // Rendu hors écran : les images (et requestAnimationFrame, qui cadence le jeu) tournent sans fenêtre visible.
    webPreferences: {
      preload,
      contextIsolation: false,
      sandbox: false,
      offscreen: true,
      backgroundThrottling: false
    }
  });
  // Sans affichage, la fenêtre naît en 1 × 1 : sa taille est imposée une fois créée.
  win.setContentSize(width, height);
  win.webContents.setFrameRate(frameRate);
  win.webContents.on('console-message', (...args) => {
    const e = args[0],
      level = e?.level ?? args[1],
      message = e?.message ?? args[2];
    if (level === 'error' || level === 3) errors.push(String(message));
  });
  win.webContents.on('render-process-gone', (_e, d) => errors.push('rendu arrêté : ' + d.reason));
  const run = code => win.webContents.executeJavaScript(code, true);
  const until = async (code, what, ms = 20000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      if (await run(code).catch(() => false)) return;
      await sleep(100);
    }
    throw new Error('attente trop longue : ' + what);
  };
  // Quelques images dessinées (ouverture des fenêtres, polices, premier dessin du monde).
  const settle = () =>
    run('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,600))))');
  // Attend que la page (re)chargée soit prête, écran de chargement fermé.
  const ready = async (extra = '', what = 'chargement du jeu') => {
    await until('window.CANAAN_READY===true' + extra, what);
    await until(LOADER_GONE, 'fin de l’écran de chargement');
  };
  // Crée une aventure dans un slot : la page se recharge et ouvre l'aventure. Les bandeaux passagers (succès
  // débloqués, conseils du guide) sont écartés : ils cacheraient le centre de l'écran.
  const newGame = async (name, slot = 1) => {
    await run(
      'CANAAN_SLOT_MENU.newSlot(' +
        slot +
        ');document.getElementById("slotName").value=' +
        JSON.stringify(name) +
        ';CANAAN_SLOT_MENU.create(' +
        slot +
        ')'
    );
    await sleep(300);
    await ready('&&started===true', 'aventure ouverte');
    await win.webContents.insertCSS('#achPopup{display:none!important}');
    await run('canaanDisplay.tips=false');
  };

  await win.loadFile(gameFile);
  await ready();
  await run('document.fonts.ready.then(()=>true)');
  return { win, run, until, ready, settle, newGame, errors };
}

module.exports = { ROOT, LOADER_GONE, sleep, launch, prepare, openGame };
