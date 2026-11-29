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
const path = require('node:path');
const { ROOT, launch, prepare, openGame } = require('./headless_game.cjs');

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
  const { app } = require('electron');
  const out = path.resolve(process.argv[process.argv.length - 1]);
  const setup = prepare('nashi-captures-');
  const errors = [];

  async function main() {
    fs.mkdirSync(out, { recursive: true });
    for (const name of fs.readdirSync(out)) if (/^\d\d-.*\.png$/.test(name)) fs.rmSync(path.join(out, name));
    const { win, run, until, settle, newGame } = await openGame(setup, {
      width: WIDTH,
      height: HEIGHT,
      errors
    });
    const report = [];
    for (const screen of SCREENS) {
      if (screen.go === 'NEW_GAME') {
        // Créer l'aventure recharge la page, qui ouvre ensuite le slot choisi.
        await newGame('Captures');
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
        setup.cleanup();
        app.exit(process.exitCode || 0);
      })
  );
}

if (process.versions.electron) capture();
else launch(__filename, [path.resolve(process.argv[2] || path.join(ROOT, 'captures'))]);
