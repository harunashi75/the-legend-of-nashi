// @ts-check
// Travail du cuir (panneau P, Artisanat) : septième métier, appris auprès d'Oriane à la Ménagerie du Camp de l'Aurore.
// - La chasse donne une peau brute en plus de la viande (professions.js) ; sa qualité suit le niveau de travail du cuir
//   (profHideQuality : Commune jusqu'au niveau 5, puis de plus en plus souvent la meilleure qualité débloquée).
// - Tanner : PROF_TAN_HIDES peaux d'une qualité donnent un cuir tanné de la même qualité.
// - Coudre une selle de monture : une par qualité (Peu commun à Mythique), avec des cuirs de cette qualité ou
//   meilleurs (les moins bons d'abord) et de l'or. La selle rejoint la sellerie du héros (hero.ext.mounts.saddles) et
//   s'équipe dans l'onglet Montures des Collections (V) : elle donne leur vitesse à toutes les montures
//   (MOUNT_SADDLE_SPEED : 40 % sans selle … 100 % avec la selle Mythique).
// - Chaque qualité demande son niveau de métier (PROF_QUALITY_LEVEL) ; tanner et coudre se font à l'établi d'Oriane,
//   en travail minuté (gathering.js : rester immobile). L'hôte décide (actions leather-tan, leather-saddle).
// professions.js lui branche ce qu'il lit de la partie (CANAAN_LEATHER.connect).
// Module ES (src/canaan/client/) : exposé aux scripts classiques par le pont (bridge.js).
import { GEAR_RARITIES } from '../../shared/data/equipment.js';
import { MOUNT_SADDLE_SPEED } from '../../shared/data/mounts.js';
import {
  PROF_HIDES,
  PROF_QUALITY_LEVEL,
  PROF_SADDLE_GOLD,
  PROF_SADDLE_LEATHER,
  PROF_TAN_HIDES
} from '../../shared/data/professions.js';
import { tt } from '../i18n/i18n.js';

// Taille d'une case, partie en cours ; métiers, sac, montures, vie du camp (établi d'Oriane), travaux minutés et
// réseau (lus à chaque appel) ; annonce au héros, échappement HTML, fermeture des fenêtres et sauvegarde différée.
const hooks = {
  tile: 48,
  /** @type {() => any} */
  game: () => ({ mode: 'solo', hero: null }),
  /** @type {() => any} */
  prof: () => null,
  /** @type {() => any} */
  bag: () => null,
  /** @type {() => any} */
  mounts: () => null,
  /** @type {() => any} */
  campLife: () => null,
  /** @type {() => any} */
  gather: () => null,
  /** @type {() => any} */
  net: () => null,
  /** @type {(hero: any, text: string) => void} */
  notice: () => {},
  /** @type {(text: unknown) => string} */
  escape: text => String(text),
  closePanels: () => {},
  requestSave: () => {}
};
/** @param {Partial<typeof hooks>} links */
function connect(links) {
  Object.assign(hooks, links);
}
const QL = PROF_QUALITY_LEVEL;
const tell = (/** @type {any} */ hero, /** @type {string} */ text) => hooks.notice(hero, text);
const esc = (/** @type {string} */ text) => hooks.escape(text);
const qualityName = (/** @type {number} */ q) => GEAR_RARITIES[q]?.name || 'Commun';
const qualityColor = (/** @type {number} */ q) => GEAR_RARITIES[q]?.color || '#aeb4c0';
const levelOf = (/** @type {any} */ hero) => hooks.prof().profOf(hero).leatherworking.level;
const count = (/** @type {any} */ hero, /** @type {string} */ id, /** @type {number} */ q) =>
  hooks.bag().count(hero, 'hide', id, q);
// Cuirs utilisables pour une selle de qualité q : ceux de qualité q ou meilleure.
const leatherFrom = (/** @type {any} */ hero, /** @type {number} */ q) => {
  let n = 0;
  for (let k = q; k < GEAR_RARITIES.length; k++) n += count(hero, 'cuir', k);
  return n;
};
const near = (/** @type {any} */ hero) => hooks.mounts().nearMenagerie(hero.player);
const bench = () => hooks.campLife().menagerie();
const farText = '🧵 Le travail du cuir se fait à l’établi d’Oriane, à la Ménagerie du Camp de l’Aurore.';
const levelText = (/** @type {number} */ q) => '🧵 ' + tt('Travail du cuir niveau {n} requis.', { n: QL[q] });

// ---------------------------------------------------------------- Hôte : règles
// Vérifie un tannage (q, n) : texte d'erreur, ou '' si tout va bien.
function tanCheck(/** @type {any} */ hero, /** @type {number} */ q, /** @type {number} */ n) {
  if (!near(hero)) return farText;
  if (levelOf(hero) < QL[q]) return levelText(q);
  if (count(hero, 'peau', q) < PROF_TAN_HIDES * n)
    return '🧵 ' + tt('Il faut {n} peaux brutes de cette qualité.', { n: PROF_TAN_HIDES * n });
  if (!hooks.bag().room(hero, 'hide', 'cuir', q, n)) return '🎒 Plus de place parmi les matériaux.';
  return '';
}
function tan(/** @type {any} */ hero, /** @type {number} */ q, /** @type {number} */ n) {
  const why = tanCheck(hero, q, n);
  if (why) return (tell(hero, why), false);
  hooks.bag().remove(hero, 'hide', 'peau', q, PROF_TAN_HIDES * n);
  hooks.bag().add(hero, 'hide', 'cuir', q, n);
  hooks.prof().gainXp(hero, 'leatherworking', (8 + 6 * q) * n);
  tell(hero, '🧵 ' + tt('{n} cuir(s) tanné(s)', { n }) + ' (' + tt(qualityName(q)) + ')');
  hooks.requestSave();
  return true;
}
function saddleCheck(/** @type {any} */ hero, /** @type {number} */ q) {
  if (!near(hero)) return farText;
  if (hooks.mounts().stateOf(hero).saddles.includes(q)) return '🧵 Tu as déjà cette selle.';
  if (levelOf(hero) < QL[q]) return levelText(q);
  if (leatherFrom(hero, q) < PROF_SADDLE_LEATHER[q])
    return (
      '🧵 ' + tt('Il faut {n} cuirs tannés de cette qualité ou meilleurs.', { n: PROF_SADDLE_LEATHER[q] })
    );
  if (hero.player.gold < PROF_SADDLE_GOLD[q])
    return '💰 ' + tt('Il faut {or} or.', { or: PROF_SADDLE_GOLD[q] });
  return '';
}
function saddle(/** @type {any} */ hero, /** @type {number} */ q) {
  const why = saddleCheck(hero, q);
  if (why) return (tell(hero, why), false);
  let left = PROF_SADDLE_LEATHER[q];
  for (let k = q; left > 0 && k < GEAR_RARITIES.length; k++) {
    const take = Math.min(left, count(hero, 'cuir', k));
    if (take) hooks.bag().remove(hero, 'hide', 'cuir', k, take);
    left -= take;
  }
  hero.player.gold -= PROF_SADDLE_GOLD[q];
  hooks.mounts().addSaddle(hero, q);
  hooks.prof().gainXp(hero, 'leatherworking', 60 + 50 * q);
  tell(
    hero,
    '🐾 ' +
      tt('Selle {qualite} cousue : +{n} % de vitesse en selle (touche V).', {
        qualite: tt(qualityName(q)),
        n: MOUNT_SADDLE_SPEED[q]
      })
  );
  hooks.requestSave();
  return true;
}
// Travaux minutés à l'établi : les règles sont vérifiées au début, puis revérifiées à la fin.
function where() {
  const b = bench();
  return { x: b ? b.x - hooks.tile : 0, y: b ? b.y : 0 };
}
function startTan(/** @type {any} */ hero, /** @type {number} */ q, /** @type {number} */ count) {
  const n = Math.max(
    1,
    Math.min(20, count | 0, Math.floor(hooks.bag().count(hero, 'hide', 'peau', q) / PROF_TAN_HIDES))
  );
  const why = tanCheck(hero, q, n);
  if (why) return (tell(hero, why), false);
  return hooks.gather().startWork(hero, 'leather', where(), () => tan(hero, q, n), n);
}
function startSaddle(/** @type {any} */ hero, /** @type {number} */ q) {
  const why = saddleCheck(hero, q);
  if (why) return (tell(hero, why), false);
  return hooks.gather().startWork(hero, 'leather', where(), () => saddle(hero, q), 12);
}
function handle(/** @type {any} */ hero, /** @type {any} */ action) {
  if (action.op === 'leather-tan') return startTan(hero, action.quality, action.count);
  if (action.op === 'leather-saddle') return startSaddle(hero, action.quality);
  return false;
}

// ---------------------------------------------------------------- Onglet du panneau P
function tab(/** @type {any} */ h) {
  const hero = hooks.game().hero,
    level = levelOf(hero),
    at = near(hero),
    owned = hooks.mounts().stateOf(hero).saddles,
    qualities = GEAR_RARITIES.map((_, q) => q).filter(q => q < 6);
  const peaux = qualities.filter(q => count(hero, 'peau', q) > 0 || count(hero, 'cuir', q) > 0);
  let html =
    h.bar('leatherworking') +
    h.status(at, at ? '🧵 À l’établi d’Oriane : tu peux travailler.' : farText) +
    h.tips(
      ['🏹 Gibier chassé → peau', PROF_TAN_HIDES + ' peaux = 1 cuir', '🐾 Selles : vitesse des montures'],
      'Chaque animal chassé donne une peau brute, de qualité selon ton niveau de travail du cuir. Tanne-les en cuir à l’établi d’Oriane, à la Ménagerie du Camp de l’Aurore, puis couds les selles de monture : une par qualité.' +
        ' Une selle s’équipe dans l’onglet Montures (touche V) et donne sa vitesse à toutes tes montures. Chaque qualité demande son niveau de métier. Tanner et coudre prennent quelques secondes : reste immobile.'
    ) +
    '<h3>' +
    esc(tt('Tanner les peaux')) +
    '</h3>';
  html += peaux.length
    ? '<div class="prof-grid">' +
      peaux
        .map(q => {
          const p = count(hero, 'peau', q),
            c = count(hero, 'cuir', q),
            can = p >= PROF_TAN_HIDES && level >= QL[q];
          return (
            '<div class="prof-item"><span style="color:' +
            qualityColor(q) +
            '">' +
            PROF_HIDES.peau.icon +
            ' ' +
            esc(tt(qualityName(q))) +
            '</span><small>' +
            esc(tt('Peaux : {p} · cuirs : {c}', { p, c })) +
            (level < QL[q] ? ' · ' + esc(tt('niv. {n}', { n: QL[q] })) : '') +
            '</small><div class="prof-actions"><button type="button" data-action="leatherTan" data-quality="' +
            q +
            '" data-count="1"' +
            (can ? '' : ' disabled') +
            '>' +
            esc(tt('Tanner')) +
            '</button><button type="button" data-action="leatherTan" data-quality="' +
            q +
            '" data-count="20"' +
            (can && p >= PROF_TAN_HIDES * 2 ? '' : ' disabled') +
            '>' +
            esc(tt('Tout tanner')) +
            '</button></div></div>'
          );
        })
        .join('') +
      '</div>'
    : '<p class="prof-empty">' + esc(tt('Aucune peau pour l’instant : chasse le gibier de l’île.')) + '</p>';
  html += '<h3>' + esc(tt('Selles de monture')) + '</h3><div class="prof-grid saddles">';
  for (let q = 1; q < 6; q++) {
    const mine = owned.includes(q),
      have = leatherFrom(hero, q),
      can =
        !mine && level >= QL[q] && have >= PROF_SADDLE_LEATHER[q] && hero.player.gold >= PROF_SADDLE_GOLD[q];
    html +=
      '<div class="prof-item"><span style="color:' +
      qualityColor(q) +
      '">⟦saddle⟧ ' +
      esc(tt('Selle {qualite}', { qualite: tt(qualityName(q)) })) +
      '</span><small>' +
      esc(tt('+{n} % de vitesse', { n: MOUNT_SADDLE_SPEED[q] })) +
      ' · ' +
      esc(tt('niv. {n}', { n: QL[q] })) +
      '<br>' +
      esc(
        tt('{c} / {n} cuirs ({qualite} ou mieux)', {
          c: have,
          n: PROF_SADDLE_LEATHER[q],
          qualite: tt(qualityName(q))
        })
      ) +
      ' · ' +
      esc(tt('{or} or', { or: PROF_SADDLE_GOLD[q].toLocaleString('fr-FR') })) +
      '</small>' +
      (mine
        ? '<b>' + esc(tt('✔ Dans ta sellerie')) + '</b>'
        : '<button type="button" data-action="leatherSaddle" data-quality="' +
          q +
          '"' +
          (can ? '' : ' disabled') +
          '>' +
          esc(tt('Coudre')) +
          '</button>') +
      '</div>';
  }
  return html + '</div>';
}
const act = (/** @type {any} */ action) => {
  const done =
    hooks.game().mode === 'guest' ? hooks.net().requestAction(action) : handle(hooks.game().hero, action);
  hooks.prof().render();
  return done;
};
export const CANAAN_LEATHER = Object.freeze({
  connect,
  tan,
  saddle,
  startTan,
  startSaddle,
  handle,
  tab,
  leatherFrom,
  actions: Object.freeze({
    // La fenêtre se ferme pour laisser voir le travail à l'établi.
    tan(/** @type {number} */ quality, /** @type {number} */ count) {
      hooks.closePanels();
      return act({ op: 'leather-tan', quality, count });
    },
    saddle(/** @type {number} */ quality) {
      hooks.closePanels();
      return act({ op: 'leather-saddle', quality });
    }
  })
});
