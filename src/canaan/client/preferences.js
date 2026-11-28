// @ts-check
// Préférences propres à l'appareil : son et disposition des panneaux.
// Elles restent distinctes de la sauvegarde de partie, gérée par canaan-persistence.
// Un stockage indisponible ou une valeur illisible ne bloque jamais le jeu : la valeur par défaut est utilisée.
// Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).

// network : identifiant d'invité (créé une fois), pseudo et adresse du relais du coopératif.
// settings : réglages d'affichage du menu Paramètres (secousses de l'écran).
// keybinds : touches du clavier choisies pour chaque action (Paramètres → Clavier).
// language : langue du jeu choisie dans Paramètres → Interface ({ lang: 'fr' | 'en' }).
// guide : conseils de Lumi déjà montrés ({ seen: { id: 1 } }, guide.js).
const keys = Object.freeze({
  audio: 'canaan_audio_v1729',
  layout: 'canaan_layout_v1729',
  keybinds: 'canaan_keybinds_v1',
  language: 'canaan_language_v1',
  network: 'canaan_network_v1',
  settings: 'canaan_settings_v1',
  guide: 'canaan_guide_v1'
});
/** @param {string} name nom d'une préférence (clé de keys) */
function keyOf(name) {
  if (!Object.hasOwn(keys, name)) throw new Error('Préférence inconnue : ' + name);
  return keys[/** @type {keyof typeof keys} */ (name)];
}
export const CANAAN_PREFERENCES = Object.freeze({
  keys,
  /**
   * Renvoie l'objet enregistré (JSON libre), ou fallback si l'entrée est absente, illisible ou n'est pas un objet.
   * @param {string} name
   * @param {Record<string, any>} fallback
   * @returns {Record<string, any>}
   */
  read(name, fallback) {
    const key = keyOf(name);
    try {
      const value = JSON.parse(localStorage.getItem(key) ?? 'null');
      return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : fallback;
    } catch (_) {
      return fallback;
    }
  },
  /**
   * Renvoie false si le stockage refuse l'écriture.
   * @param {string} name
   * @param {unknown} value objet enregistré en JSON
   */
  write(name, value) {
    const key = keyOf(name);
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }
});
