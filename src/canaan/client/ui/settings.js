// @ts-check
// Paramètres (écran d'accueil, menu pause, barre du haut), rangés en onglets : Audio (bouton et volumes, gérés par
// audio.js), Affichage (plein écran, résolution de la fenêtre, échelle, synchronisation verticale), Graphismes (lueurs,
// particules et vent, limite et compteur d'images par seconde), Interface (langue, taille des textes, chiffres de
// dégâts, secousses de l'écran, conseils du guide), Clavier (touches réglables, keybinds.js), Manette (commandes, vibrations), et Quitter le jeu.
// Dans l'application de bureau, la fenêtre est réglée par Electron (canaanDesktop.display) ; dans un navigateur, seul
// le plein écran est possible. Les réglages du jeu sont gardés dans les préférences de l'appareil.
// Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).
import { CANAAN_I18N } from '../i18n/i18n.js';
import { canaanSetTextScale } from '../icons/icons.js';
import { CANAAN_PREFERENCES } from '../preferences.js';
import { CANAAN_KEYS } from './keybinds.js';

// Ce que le module reçoit de la partie au démarrage (start, appelé par game-core.js) : message à l'écran, réglages
// d'affichage du jeu (hooks.display, modifiés ici), partie lancée, sauvegarde, pont de l'application de bureau
// (canaanDesktop, null dans un navigateur) et fermeture de la fenêtre.
/** @type {{ toast: (text: string) => void, display: Record<string, any>, started: () => boolean, save: () => void, desktopApp: any, closeWindow: () => void }} */
const hooks = {
  toast: () => {},
  display: {},
  started: () => false,
  save: () => {},
  desktopApp: null,
  closeWindow: () => {}
};
/** @type {HTMLElement | null} */
let screen = null;
/** @type {any} */
let desktop = null;
const FPS_CAPS = [0, 30, 60, 90, 120, 144, 165, 240];
const TOGGLES = ['shake', 'glow', 'particles', 'damage', 'fps', 'rumble', 'tips'];
// Taille des textes (polices des menus, barres, info-bulles et textes du jeu ; l'interface garde sa taille).
const TEXT_SCALES = [1, 1.1, 1.25, 1.4, 1.6];
let textScale = 1.25;
const prefs = () => CANAAN_PREFERENCES.read('settings', {});
const TABS = ['audio', 'display', 'graphics', 'interface', 'keyboard', 'gamepad'];
/**
 * État de la fenêtre dans l'application de bureau (canaanDesktop.display) ; null dans un navigateur.
 * @typedef {{ fullscreen: boolean, width: number, height: number, zoom: number, zooms: number[], sizes: [number, number][], vsync: boolean, vsyncActive: boolean }} DesktopDisplay
 */
let shown = false,
  tab = 'audio';
/** @type {DesktopDisplay | null} */
let state = null;
const isOpen = () => shown;
/** @param {string} id */
const $ = id => document.getElementById(id);
/** @type {(id: string, text: string, on?: unknown) => void} */
const setText = (id, text, on) => {
  const el = $(id);
  if (!el) return;
  el.textContent = text;
  if (on !== undefined) el.classList.toggle('on', !!on);
};
/** @type {(v: unknown, yes?: string, no?: string) => string} */
const onOff = (v, yes = '✓ Activé', no = 'Désactivé') => (v ? yes : no);
// Réglages du jeu : lus au démarrage, écrits à chaque changement.
function load() {
  const p = prefs();
  for (const k of TOGGLES) if (typeof p[k] === 'boolean') hooks.display[k] = p[k];
  if (FPS_CAPS.includes(p.fpsCap)) hooks.display.fpsCap = p.fpsCap;
  if (TEXT_SCALES.includes(p.textScale)) textScale = p.textScale;
  canaanSetTextScale(textScale);
}
function save() {
  /** @type {Record<string, unknown>} */
  const out = {};
  for (const k of TOGGLES) out[k] = hooks.display[k];
  out.fpsCap = hooks.display.fpsCap;
  out.textScale = textScale;
  CANAAN_PREFERENCES.write('settings', out);
}
function refresh() {
  const full = state ? state.fullscreen : !!document.fullscreenElement;
  setText('setFullscreen', onOff(full), full);
  setText('setResolution', state ? state.width + ' × ' + state.height + (full ? ' (plein écran)' : '') : '—');
  setText('setZoom', state ? Math.round(state.zoom * 100) + ' %' : '—');
  setText('setTextScale', Math.round(textScale * 100) + ' %');
  setText('setLanguage', CANAAN_I18N.languages[CANAAN_I18N.lang()]);
  setText('setVsync', state ? onOff(state.vsync, '✓ Activée', 'Désactivée') : '—', state?.vsync);
  const restart = $('setRestartRow');
  if (restart) restart.hidden = !state || state.vsync === state.vsyncActive;
  setText(
    'setFpsCap',
    hooks.display.fpsCap
      ? hooks.display.fpsCap + ' images/s'
      : state && !state.vsyncActive
        ? 'Illimitée'
        : 'Selon l’écran'
  );
  setText('setFps', onOff(hooks.display.fps), hooks.display.fps);
  setText('setGlow', onOff(hooks.display.glow, '✓ Activées', 'Désactivées'), hooks.display.glow);
  setText('setParticles', onOff(hooks.display.particles), hooks.display.particles);
  setText('setShake', onOff(hooks.display.shake, '✓ Activées', 'Désactivées'), hooks.display.shake);
  setText('setDamage', onOff(hooks.display.damage, '✓ Affichés', 'Masqués'), hooks.display.damage);
  setText('setTips', onOff(hooks.display.tips, '✓ Affichés', 'Masqués'), hooks.display.tips);
  setText('setRumble', onOff(hooks.display.rumble, '✓ Activées', 'Désactivées'), hooks.display.rumble);
  // Hors application de bureau : résolution, échelle et VSync indisponibles.
  for (const id of ['setResolutionRow', 'setZoomRow', 'setVsyncRow'])
    $(id)?.classList.toggle('disabled', !desktop);
  const note = $('setDesktopNote');
  if (note) note.hidden = !!desktop;
  const el = $('fpsCounter');
  if (el) el.hidden = !hooks.display.fps;
}
async function pull() {
  if (!desktop) return refresh();
  try {
    state = await desktop.get();
  } catch {
    state = null;
  }
  refresh();
}
/** @param {Partial<DesktopDisplay> & { size?: [number, number] }} options */
async function push(options) {
  if (!desktop) return;
  try {
    state = (await desktop.set(options)) || state;
  } catch {
    hooks.toast('Réglage d’affichage indisponible.');
  }
  refresh();
}
// Onglets : un seul panneau visible ; le dernier onglet ouvert est gardé jusqu'à la fermeture du jeu.
/** @param {string} name */
function settingsTab(name) {
  if (!TABS.includes(name)) return;
  tab = name;
  CANAAN_KEYS.stopCapture();
  for (const button of /** @type {NodeListOf<HTMLElement>} */ (
    document.querySelectorAll('#settingsCard .settings-tab')
  )) {
    const on = button.dataset.tab === name;
    button.classList.toggle('active', on);
    button.setAttribute('aria-selected', on ? 'true' : 'false');
  }
  for (const pane of /** @type {NodeListOf<HTMLElement>} */ (
    document.querySelectorAll('#settingsCard .settings-pane')
  ))
    pane.hidden = pane.dataset.pane !== name;
  if (name === 'keyboard') CANAAN_KEYS.render();
}
/** @param {number} dir */
function settingsTabStep(dir) {
  const i = TABS.indexOf(tab);
  settingsTab(TABS[(i + (dir > 0 ? 1 : -1) + TABS.length) % TABS.length]);
}
function openSettings() {
  if (!screen) return;
  shown = true;
  screen.classList.add('visible');
  settingsTab(tab);
  refresh();
  pull();
}
function closeSettings() {
  shown = false;
  CANAAN_KEYS.stopCapture();
  screen?.classList.remove('visible');
}
/** @param {string} key */
function settingsToggle(key) {
  if (key === 'fullscreen') {
    if (desktop) return push({ fullscreen: !(state && state.fullscreen) });
    const done = () => setTimeout(refresh, 120);
    if (document.fullscreenElement) document.exitFullscreen?.().then(done, done);
    else
      document.documentElement
        .requestFullscreen?.()
        .then(done, () => hooks.toast('Plein écran indisponible ici : essaie F11.'));
    return;
  }
  if (key === 'vsync') return desktop && push({ vsync: !(state && state.vsync) });
  if (!TOGGLES.includes(key)) return;
  hooks.display[key] = !hooks.display[key];
  save();
  refresh();
}
/**
 * @param {string} key
 * @param {number} step
 */
function settingsStep(key, step) {
  const dir = step > 0 ? 1 : -1;
  if (key === 'fpscap') {
    const i = FPS_CAPS.indexOf(hooks.display.fpsCap);
    hooks.display.fpsCap = FPS_CAPS[(i + dir + FPS_CAPS.length) % FPS_CAPS.length];
    save();
    return refresh();
  }
  // Langue : gardée, puis la partie est sauvegardée et le jeu redémarre pour traduire tous les textes.
  if (key === 'language') {
    const codes = Object.keys(CANAAN_I18N.languages);
    const i = codes.indexOf(CANAAN_I18N.lang());
    const next = codes[(i + dir + codes.length) % codes.length];
    if (!CANAAN_I18N.choose(next)) return hooks.toast('Impossible de garder la langue choisie.');
    if (hooks.started()) hooks.save();
    return location.reload();
  }
  if (key === 'textscale') {
    const i = TEXT_SCALES.indexOf(textScale);
    textScale = TEXT_SCALES[Math.max(0, Math.min(TEXT_SCALES.length - 1, (i < 0 ? 2 : i) + dir))];
    canaanSetTextScale(textScale);
    save();
    return refresh();
  }
  if (!desktop || !state) return;
  const st = state;
  if (key === 'zoom') {
    const i = st.zooms.indexOf(st.zoom);
    return push({ zoom: st.zooms[Math.max(0, Math.min(st.zooms.length - 1, i + dir))] });
  }
  if (key === 'resolution' && st.sizes.length) {
    // La taille la plus proche de l'actuelle, puis la suivante ou la précédente.
    let i = st.sizes.findIndex(([w, h]) => w === st.width && h === st.height);
    if (i < 0)
      i =
        st.sizes.reduce(
          (best, [w], k) => (Math.abs(w - st.width) < Math.abs(st.sizes[best][0] - st.width) ? k : best),
          0
        ) - (dir > 0 ? 1 : 0);
    const next = st.sizes[Math.max(0, Math.min(st.sizes.length - 1, i + dir))];
    return push({ size: next });
  }
}
// VSync changée : la partie est sauvegardée, puis le jeu redémarre pour l'appliquer.
function settingsRestart() {
  if (!desktop) return;
  if (hooks.started()) hooks.save();
  desktop.relaunch();
}
// Quitter : la partie en cours est sauvegardée, puis la fenêtre du jeu se ferme.
function quitGame() {
  if (hooks.started()) hooks.save();
  if (hooks.desktopApp) hooks.closeWindow();
  else hooks.toast('Pour quitter, ferme simplement cet onglet : ta partie est sauvegardée.');
}
// Mise en place (une seule fois) : réglages gardés appliqués, écoute du plein écran, de la fenêtre et du clavier.
let running = false;
/** @param {typeof hooks} links */
function start(links) {
  if (running) return;
  running = true;
  Object.assign(hooks, links);
  screen = document.getElementById('settingsScreen');
  desktop = hooks.desktopApp?.display || null;
  load();
  refresh();
  document.addEventListener('fullscreenchange', refresh);
  desktop?.onChange((/** @type {DesktopDisplay} */ next) => {
    state = next;
    refresh();
  });
  // Échap ferme les paramètres (sur l'écran d'accueil comme en jeu), avant tout autre usage de la touche ;
  // Q et E changent d'onglet.
  addEventListener(
    'keydown',
    e => {
      if (
        !isOpen() ||
        /** @type {HTMLElement} */ (e.target)?.closest?.('input:not([type="range"]), textarea')
      )
        return;
      const k = e.key.toLowerCase();
      if (k === 'escape') closeSettings();
      else if ((k === 'q' || k === 'e') && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey)
        settingsTabStep(k === 'e' ? 1 : -1);
      else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true
  );
}
export { openSettings };
export { closeSettings };
export { settingsToggle };
export { settingsStep };
export { settingsRestart };
export { settingsTab };
export { settingsTabStep };
export { quitGame };
export const CANAAN_SETTINGS = Object.freeze({ start, isOpen, refresh, state: () => state, tab: () => tab });
