// @ts-check
// Disposition de l'interface : bouton « Déplacer l'interface » (glisser les panneaux), position gardée par taille
// d'écran dans les préférences de l'appareil, et réinitialisation. Le message de confirmation passe par toast
// (game-core.js), passé à start.
// Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).
import { CANAAN_PREFERENCES } from '../preferences.js';

/** @type {{ toast: (text: string) => void, canEdit: () => boolean, leaveMenus: () => void }} */
const hooks = { toast: () => {}, canEdit: () => true, leaveMenus: () => {} };
// Mise en place (une seule fois), appelée par game-core.js : rien ne se passe à l'import du module.
let running = false;
/** @param {typeof hooks} links */
function start(links) {
  if (running) return;
  running = true;
  Object.assign(hooks, links);
  const panels = ['hud', 'minimap', 'skills', 'chat', 'menuButtons', 'help'];
  // Boutons posés dans template.html (Paramètres → Interface, et « Terminer » flottant) : toujours présents.
  const edit = /** @type {HTMLButtonElement} */ (document.getElementById('layoutEdit')),
    reset = /** @type {HTMLButtonElement} */ (document.getElementById('layoutReset')),
    done = /** @type {HTMLButtonElement} */ (document.getElementById('layoutDone'));
  let editing = false;
  /** @type {{ el: HTMLElement, dx: number, dy: number } | null} */
  let drag = null;
  const load = () => CANAAN_PREFERENCES.read('layout', {});
  const persist = () => {
    let obj = load();
    obj[innerWidth + 'x' + innerHeight] = Object.fromEntries(
      panels
        .map(id => {
          const el = document.getElementById(id);
          return [id, el?.dataset.position ? JSON.parse(el.dataset.position) : null];
        })
        .filter(v => v[1])
    );
    CANAAN_PREFERENCES.write('layout', obj);
  };
  function apply() {
    const obj = load(),
      saved = obj[innerWidth + 'x' + innerHeight] || {};
    for (const id of panels) {
      const el = document.getElementById(id);
      if (!el) continue;
      const v = saved[id];
      if (v) {
        el.style.setProperty(
          'left',
          Math.max(0, Math.min(innerWidth - el.offsetWidth, v.x)) + 'px',
          'important'
        );
        el.style.setProperty(
          'top',
          Math.max(0, Math.min(innerHeight - el.offsetHeight, v.y)) + 'px',
          'important'
        );
        el.style.setProperty('right', 'auto', 'important');
        el.style.setProperty('bottom', 'auto', 'important');
        el.style.setProperty('transform', 'none', 'important');
        el.dataset.position = JSON.stringify(v);
      }
    }
  }
  function clearPositions() {
    for (const id of panels) {
      const el = document.getElementById(id);
      if (!el) continue;
      for (const prop of ['left', 'top', 'right', 'bottom', 'transform']) el.style.removeProperty(prop);
      delete el.dataset.position;
    }
  }
  for (const id of panels) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.dataset.movable = '1';
    el.addEventListener('pointerdown', e => {
      if (!editing || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const r = el.getBoundingClientRect();
      drag = { el, dx: e.clientX - r.left, dy: e.clientY - r.top };
      el.setPointerCapture(e.pointerId);
      el.style.setProperty('transform', 'none', 'important');
      el.style.setProperty('right', 'auto', 'important');
      el.style.setProperty('bottom', 'auto', 'important');
    });
    el.addEventListener('pointermove', e => {
      if (!drag || drag.el !== el) return;
      const x = Math.max(0, Math.min(innerWidth - el.offsetWidth, e.clientX - drag.dx)),
        y = Math.max(0, Math.min(innerHeight - el.offsetHeight, e.clientY - drag.dy));
      el.style.setProperty('left', x + 'px', 'important');
      el.style.setProperty('top', y + 'px', 'important');
      el.dataset.position = JSON.stringify({ x, y });
    });
    const done = () => {
      if (drag?.el === el) {
        drag = null;
        persist();
      }
    };
    el.addEventListener('pointerup', done);
    el.addEventListener('pointercancel', done);
  }
  /** @param {boolean} on */
  const setEditing = on => {
    editing = on;
    document.body.classList.toggle('layout-edit', editing);
  };
  // Depuis les Paramètres : on ferme les menus pour voir les panneaux, et « Terminer » flotte en haut de l'écran.
  edit.addEventListener('click', () => {
    if (!hooks.canEdit()) return hooks.toast('Lance une aventure pour déplacer les panneaux.');
    hooks.leaveMenus();
    setEditing(true);
  });
  done.addEventListener('click', () => setEditing(false));
  // Échap termine aussi le placement (avant la pause).
  addEventListener(
    'keydown',
    e => {
      if (!editing || e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setEditing(false);
    },
    true
  );
  reset.addEventListener('click', () => {
    clearPositions();
    const obj = load();
    delete obj[innerWidth + 'x' + innerHeight];
    CANAAN_PREFERENCES.write('layout', obj);
    if (editing) setEditing(false);
    hooks.toast('Interface réinitialisée');
  });
  addEventListener('resize', () => {
    clearPositions();
    apply();
  });
  requestAnimationFrame(apply);
}
export const CANAAN_LAYOUT = Object.freeze({ start });
