// Présence du binaire d'Electron, sans effet de bord : require('electron') télécharge le binaire manquant, il ne
// peut donc pas servir à le détecter. En CI (ELECTRON_SKIP_BINARY_DOWNLOAD) les tests Electron sont ignorés.
const fs = require('node:fs');
const path = require('node:path');

function hasElectron() {
  if (process.env.ELECTRON_SKIP_BINARY_DOWNLOAD) return false;
  try {
    const dir = path.dirname(require.resolve('electron/package.json')),
      pathFile = path.join(dir, 'path.txt');
    if (!fs.existsSync(pathFile)) return false;
    return fs.existsSync(path.join(dir, 'dist', fs.readFileSync(pathFile, 'utf8').trim()));
  } catch {
    return false;
  }
}

module.exports = { HAS_ELECTRON: hasElectron() };
