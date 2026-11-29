#!/usr/bin/env node
// Captures des écrans clés, dans Electron sans affichage (ozone « headless », rendu hors écran) : le jeu assemblé est
// ouvert dans une fenêtre invisible et parcouru comme par un joueur (accueil, création du héros, monde, fenêtres du
// jeu, paramètres, donjon). Chaque écran est enregistré en PNG, avec son bilan dans captures.json : l'élément attendu
// est-il affiché, avec le bon texte ? l'image est-elle vraiment dessinée (couleurs distinctes, part de la dominante) ?
// Vérifié par tests/screens.test.cjs ; les PNG servent aussi à relire l'interface d'un coup d'œil.
//
//   node tools/capture_screens.cjs [dossier de sortie]      (par défaut : captures/)
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const WIDTH = 1280,
  HEIGHT = 720;

// Écrans clés : comment y aller, l'élément qui doit être affiché et un texte qu'il doit contenir.
//   go : code exécuté dans la page, « BUTTON:<action> » (vrai bouton de la barre du jeu) ou « NEW_GAME ».
const SCREENS = [
  { name: '01-accueil', visible: '#title', text: 'Créer un héros', go: '' },
  {
    name: '02-creation-heros',
    visible: '#slotMenu',
    text: 'Créer l’aventure',
    go: 'CANAAN_SLOT_MENU.newSlot(1)'
  },
  { name: '03-monde-camp', visible: '#game', text: '', go: 'NEW_GAME', check: 'started&&!paused' },
  { name: '04-classe-talents', visible: '#overlay', text: 'Talents équipés', go: 'BUTTON:toggleTalents' },
  { name: '05-sac', visible: '#overlay', text: 'Inventaire', go: 'BUTTON:toggleInventory' },
  { name: '06-fiche-personnage', visible: '#overlay', text: 'Niveau', go: 'BUTTON:toggleCharacter' },
  { name: '07-journal-quetes', visible: '#overlay', text: 'Journal de quêtes', go: 'BUTTON:toggleJournal' },
  { name: '08-carte', visible: '#overlay', text: 'Légende', go: 'BUTTON:toggleMap' },
  {
    name: '09-parametres',
    visible: '#settingsScreen',
    text: 'Paramètres',
    go: 'closePanels();openSettings()'
  },
  {
    name: '10-donjon',
    visible: '#game',
    text: '',
    // Niveau du premier donjon donné au héros, pour y entrer.
    go: 'closeSettings();game.hero.level=Math.max(game.hero.level,instances[0].level||1);enterInstance(0)',
    check: 'game.world.instance?.index===0&&!modalOpen()'
  }
];

// Lancé avec Node : relance ce fichier dans Electron, sans affichage. Certains terminaux (VS Code) définissent
// ELECTRON_RUN_AS_NODE, qui ferait démarrer Electron comme un simple Node : retiré ici.
function launch() {
  const { spawn } = require('node:child_process');
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  const out = path.resolve(process.argv[2] || path.join(ROOT, 'captures'));
  const child = spawn(require('electron'), ['--ozone-platform=headless', __filename, out], {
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

// Bilan d'une image (BGRA) : couleurs distinctes (5 bits par canal) et part de la plus fréquente, un pixel sur 16.
function stats(image) {
  const { width, height } = image.getSize(),
    data = image.toBitmap(),
    counts = new Map();
  let n = 0;
  for (let y = 0; y < height; y += 4)
    for (let x = 0; x < width; x += 4) {
      const i = (y * width + x) * 4,
        key = ((data[i + 2] >> 3) << 10) | ((data[i + 1] >> 3) << 5) | (data[i] >> 3);
      counts.set(key, (counts.get(key) || 0) + 1);
      n++;
    }
  return { width, height, colors: counts.size, dominant: n ? Math.max(...counts.values()) / n : 1 };
}

function capture() {
  const { app, BrowserWindow } = require('electron');
  const out = path.resolve(process.argv[process.argv.length - 1]);
  // Dossier de données jetable : les vraies sauvegardes et préférences ne sont jamais touchées.
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nashi-captures-'));
  app.setPath('userData', dataDir);
  const version = require('../package.json').version;
  const gameFile = path.join(ROOT, 'CANAAN_ONLINE_V' + version.replace(/\./g, '_') + '.html');
  // Hasard à graine fixe, posé avant les scripts du jeu : le même monde d'une capture à l'autre.
  const preload = path.join(dataDir, 'seed.js');
  fs.writeFileSync(
    preload,
    '{let s=20261129;Math.random=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648}}'
  );
  const LOADER_GONE = 'document.getElementById("bootLoader")?.hidden===true';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const errors = [];

  async function main() {
    if (!fs.existsSync(gameFile))
      throw new Error('jeu assemblé introuvable : ' + gameFile + ' (npm run build)');
    fs.mkdirSync(out, { recursive: true });
    for (const name of fs.readdirSync(out)) if (/^\d\d-.*\.png$/.test(name)) fs.rmSync(path.join(out, name));
    const win = new BrowserWindow({
      show: false,
      width: WIDTH,
      height: HEIGHT,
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
    win.setContentSize(WIDTH, HEIGHT);
    win.webContents.setFrameRate(30);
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
    // Quelques images dessinées avant la capture (ouverture des fenêtres, polices, premier dessin du monde).
    const settle = () =>
      run('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,600))))');

    await win.loadFile(gameFile);
    await until('window.CANAAN_READY===true', 'chargement du jeu');
    await until(LOADER_GONE, 'fin de l’écran de chargement');
    await run('document.fonts.ready.then(()=>true)');
    const report = [];
    for (const screen of SCREENS) {
      if (screen.go === 'NEW_GAME') {
        // Créer l'aventure recharge la page, qui ouvre ensuite le slot choisi.
        await run('document.getElementById("slotName").value="Captures";CANAAN_SLOT_MENU.create(1)');
        await sleep(300);
        await until('window.CANAAN_READY===true&&started===true', 'aventure ouverte');
        await until(LOADER_GONE, 'fin de l’écran de chargement de l’aventure');
        // Bandeaux passagers (succès débloqués, conseils de Lumi) écartés : ils cacheraient le centre des écrans.
        await win.webContents.insertCSS('#achPopup{display:none!important}');
        await run('canaanDisplay.tips=false');
      } else if (screen.go.startsWith('BUTTON:')) {
        // Le vrai bouton de la barre du jeu, cliqué comme par le joueur ; la fenêtre précédente est fermée d'abord.
        const selector = '#menuButtons [data-action="' + screen.go.slice(7) + '"]';
        const clicked = await run(
          '(()=>{if(modalOpen())closePanels();const b=document.querySelector(' +
            JSON.stringify(selector) +
            ');if(!b)return false;b.click();return true})()'
        );
        if (!clicked) throw new Error('bouton introuvable : ' + selector);
      } else if (screen.go) await run(screen.go);
      if (screen.check) await until(screen.check, screen.name);
      await settle();
      const seen = await run(
        '(()=>{const e=document.querySelector(' +
          JSON.stringify(screen.visible) +
          ');if(!e)return {shown:false,text:""};const s=getComputedStyle(e),r=e.getBoundingClientRect();' +
          'return {shown:s.display!=="none"&&s.visibility!=="hidden"&&r.width>0&&r.height>0,text:e.innerText||""}})()'
      );
      const image = await win.webContents.capturePage();
      const file = path.join(out, screen.name + '.png');
      fs.writeFileSync(file, image.toPNG());
      report.push({
        name: screen.name,
        file,
        shown: seen.shown,
        text: !screen.text || seen.text.includes(screen.text),
        expected: screen.text,
        ...stats(image)
      });
    }
    const context = await run(
      '({started,paused,mode:game.mode,instance:game.world.instance?.index??null,lang:document.documentElement.lang})'
    );
    fs.writeFileSync(
      path.join(out, 'captures.json'),
      JSON.stringify({ screens: report, errors, context }, null, 2)
    );
    console.log('captures : ' + report.length + ' écrans dans ' + out);
  }

  app.whenReady().then(() =>
    main()
      .catch(error => {
        errors.push(String(error?.stack || error));
        fs.mkdirSync(out, { recursive: true });
        fs.writeFileSync(
          path.join(out, 'captures.json'),
          JSON.stringify({ screens: [], errors, failed: true }, null, 2)
        );
        console.error(error);
        process.exitCode = 1;
      })
      .finally(() => {
        fs.rmSync(dataDir, { recursive: true, force: true });
        app.exit(process.exitCode || 0);
      })
  );
}

if (process.versions.electron) capture();
else launch();
