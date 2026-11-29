const { test } = require('node:test');
const { spawnSync } = require('node:child_process');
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

// Le banc de performance fonctionne (pas de seuil : les chiffres dépendent de la machine). Un banc court dans
// Electron sans affichage : trois scènes peuplées mesurées, sauvegarde écrite, relue et reprise après rechargement.
test(
  'Banc de performance : scènes chargées mesurées, sauvegarde gonflée écrite, relue et reprise',
  { skip: !HAS_ELECTRON && 'binaire Electron absent' },
  () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nashi-bench-')),
      out = path.join(dir, 'bench.json');
    try {
      const result = spawnSync(
        process.execPath,
        [path.join(__dirname, '..', 'tools', 'bench.cjs'), '--frames', '60', '--seconds', '1', '--out', out],
        { encoding: 'utf8', timeout: 110000 }
      );
      assert.ok(fs.existsSync(out), 'bilan écrit\n' + result.stdout + result.stderr);
      const r = JSON.parse(fs.readFileSync(out, 'utf8'));
      assert.deepEqual(r.errors, [], 'aucune erreur JavaScript');
      assert.equal(result.status, 0, result.stderr);
      assert.deepEqual(
        r.scenes.map(s => [s.name, s.instance]),
        [
          ['camp', null],
          ['monde', null],
          ['donjon', 0]
        ]
      );
      for (const s of r.scenes) {
        assert.ok(s.monsters > 0, s.name + ' : peuplé');
        for (const part of ['update', 'draw', 'total'])
          assert.ok(s[part].mean > 0 && s[part].p95 >= s[part].p50, s.name + ' : temps ' + part);
        assert.ok(s.draw.mean <= s.total.mean, s.name + ' : le dessin fait partie de l’image');
        assert.ok(s.fps > 0 && s.liveFps > 0, s.name + ' : images/s');
      }
      // Le monde est la scène chargée : des monstres autour du héros.
      assert.ok(r.scenes[1].near >= 5, 'monde : ' + r.scenes[1].near + ' monstres proches');
      const { partie, gonflee } = r.save;
      assert.equal(gonflee.bank, 500, 'banque pleine relue');
      assert.ok(gonflee.bytes > partie.bytes * 5, 'sauvegarde gonflée plus lourde');
      for (const s of [partie, gonflee])
        assert.ok(s.write.mean > 0 && s.read.mean > 0, 'écriture et lecture');
      // La reprise après rechargement retrouve la sauvegarde gonflée.
      assert.equal(r.boot.bank, 500);
      assert.ok(r.boot.titleMs > 0 && r.boot.savedGameMs > 0);
      assert.match(result.stdout, /Banc de performance — V/);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
);
