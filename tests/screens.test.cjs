const { test } = require('node:test');
const { spawnSync } = require('node:child_process');
const crypto = require('node:crypto');
const os = require('node:os');
const { fs, assert, path } = require('./helpers/context.cjs');

// En CI le binaire d'Electron n'est pas téléchargé : require('electron') échoue, le test est ignoré.
const HAS_ELECTRON = (() => {
  try {
    return fs.existsSync(require('electron'));
  } catch {
    return false;
  }
})();

// Le vrai rendu de Chromium, pas le DOM simulé des autres tests : Electron sans affichage ouvre le jeu assemblé,
// le parcourt (accueil, création, monde, fenêtres, paramètres, donjon) et capture chaque écran clé.
// Captures gardées dans CANAAN_CAPTURES s'il est défini (pour les regarder), sinon dans un dossier temporaire.
test(
  'Captures dans Electron sans affichage : dix écrans clés affichés, dessinés et différents, sans erreur',
  { skip: !HAS_ELECTRON && 'binaire Electron absent' },
  () => {
    const keep = process.env.CANAAN_CAPTURES,
      out = keep ? path.resolve(keep) : fs.mkdtempSync(path.join(os.tmpdir(), 'nashi-screens-'));
    try {
      const result = spawnSync(
        process.execPath,
        [path.join(__dirname, '..', 'tools', 'capture_screens.cjs'), out],
        {
          encoding: 'utf8',
          timeout: 110000
        }
      );
      const reportFile = path.join(out, 'captures.json');
      assert.ok(fs.existsSync(reportFile), 'bilan écrit\n' + result.stdout + result.stderr);
      const report = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
      assert.deepEqual(report.errors, [], 'aucune erreur JavaScript ni de pilote');
      assert.equal(result.status, 0, result.stderr);
      assert.deepEqual(
        report.screens.map(s => s.name),
        [
          '01-accueil',
          '02-creation-heros',
          '03-monde-camp',
          '04-classe-talents',
          '05-sac',
          '06-fiche-personnage',
          '07-journal-quetes',
          '08-carte',
          '09-parametres',
          '10-donjon'
        ]
      );
      const hashes = new Set();
      for (const s of report.screens) {
        assert.ok(s.shown, s.name + ' : élément attendu affiché');
        assert.ok(s.text, s.name + ' : « ' + s.expected + ' » à l’écran');
        assert.deepEqual([s.width, s.height], [1280, 720], s.name + ' : taille de la fenêtre');
        const png = fs.readFileSync(s.file);
        assert.equal(png.subarray(1, 4).toString(), 'PNG', s.name + ' : image PNG');
        // Une image vraiment dessinée : des centaines de couleurs, aucune n'occupe la moitié de l'écran (écran noir,
        // blanc, ou resté sur le chargement).
        assert.ok(s.colors >= 150, s.name + ' : ' + s.colors + ' couleurs seulement');
        assert.ok(
          s.dominant < 0.5,
          s.name + ' : couleur dominante sur ' + Math.round(s.dominant * 100) + ' %'
        );
        hashes.add(crypto.createHash('sha1').update(png).digest('hex'));
      }
      assert.equal(hashes.size, report.screens.length, 'chaque écran a sa propre image (pas d’image figée)');
      // Le parcours a bien eu lieu : aventure ouverte en solo, dans le premier donjon, en français.
      assert.deepEqual(report.context, {
        started: true,
        paused: false,
        mode: 'solo',
        instance: 0,
        lang: 'fr'
      });
    } finally {
      if (!keep) fs.rmSync(out, { recursive: true, force: true });
    }
  }
);
