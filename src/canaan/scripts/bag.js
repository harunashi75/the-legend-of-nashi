// Inventaire unifié : chaque chose possédée est un objet de l'inventaire (touche I). En plus de l'équipement
// (hero.inventory), les poissons, les viandes, les repas, les potions et les trésors y sont des piles de 100 au plus
// par case, et prennent de la place ; les clés des secrets (boss cachés des donjons), des piles de 20 ; la pelle, une
// case à elle seule. Les gemmes de raffinement sont des matériaux. Leurs quantités restent rangées où le jeu les utilise
// (hero.player.keys, hero.prof.fish / meat / meals) : le sac en est la vue, sans changer les sauvegardes ni l'état
// envoyé aux invités.
// Une pile se désigne par un repère texte « genre:id:qualité*nombre » (fish:gardon:2*30, key:secret:0*1), utilisé
// par la vente au marchand et par l'échange entre joueurs.
(() => {
  'use strict';
  const STACK = 100;
  // Taille d'une pile selon le genre (100 par défaut ; clés des secrets : 20).
  const STACK_OF = { key: 20, tool: 1 };
  const stackOf = kind => STACK_OF[kind] || STACK;
  // Deux sections : le sac (équipement, repas, clés, trésors déterrés) et les matériaux qu'on récolte (poissons,
  // herbes, viandes, peaux, poudres d'enchantement), avec leur propre place : MAT_LIMIT cases, sans prendre celles
  // du sac.
  const MAT_KINDS = new Set(['fish', 'meat', 'herb', 'dust', 'hide', 'gem']);
  const MAT_LIMIT = 100;
  const isMat = kind => MAT_KINDS.has(kind);
  const sectionOf = kind => (isMat(kind) ? 'mat' : 'main');
  const KINDS = ['fish', 'meat', 'meal', 'herb', 'key', 'treasure', 'dust', 'hide', 'gem', 'potion', 'tool'];
  // Rubriques du sac (touche I) : l'équipement (hero.inventory), les utilitaires (clés, repas) et le reste (trésors
  // déterrés), dans la place du sac ; puis les matériaux, dans la leur.
  const CATEGORY = { key: 'util', meal: 'util', potion: 'util', tool: 'util', treasure: 'other' };
  const categoryOf = kind => (isMat(kind) ? 'mat' : CATEGORY[kind] || 'other');
  // Ordre d'affichage des piles : par genre (dans cet ordre), la meilleure qualité d'abord, puis par nom.
  const KIND_ORDER = [
    'tool',
    'key',
    'potion',
    'meal',
    'treasure',
    'gem',
    'dust',
    'herb',
    'hide',
    'fish',
    'meat'
  ];
  // Gemmes : de la moins précieuse (rubis) à la plus précieuse (jadéite).
  const gemRank = p => (p.kind === 'gem' ? REFINE_GEMS[p.id]?.points || 0 : 0);
  const byKind = (a, b) =>
    KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) ||
    gemRank(a) - gemRank(b) ||
    b.q - a.q ||
    info(a).name.localeCompare(info(b).name, 'fr') ||
    b.n - a.n;
  // Trier l'équipement du sac (bouton Trier) : par emplacement (armes d'abord), la meilleure qualité, puis le plus
  // haut niveau, puis par nom. L'ordre est celui de hero.inventory : il est gardé dans la sauvegarde.
  const SLOT_ORDER = ['weapon', 'helm', 'shoulders', 'armor', 'gloves', 'boots', 'neck', 'ring'];
  const slotRank = item =>
    SLOT_ORDER.includes(item.slot) ? SLOT_ORDER.indexOf(item.slot) : SLOT_ORDER.length;
  // Une arme liée (Relique) passe devant les qualités du tirage.
  const rarityRank = item => {
    const r = rarityInfo(item),
      i = GEAR_RARITIES.indexOf(r);
    return i < 0 ? GEAR_RARITIES.length : i;
  };
  function sortGear(hero) {
    const inv = hero.inventory;
    if (!Array.isArray(inv) || inv.length < 2) return false;
    const before = inv.map(it => it.id).join();
    inv.sort(
      (a, b) =>
        slotRank(a) - slotRank(b) ||
        rarityRank(b) - rarityRank(a) ||
        itemLevel(b) - itemLevel(a) ||
        String(gearDisplayName(a)).localeCompare(String(gearDisplayName(b)), 'fr')
    );
    hero.netBag = null;
    return inv.map(it => it.id).join() !== before;
  }
  const PROF_BAG = {
    fish: 'fish',
    meat: 'meat',
    meal: 'meals',
    herb: 'herb',
    treasure: 'treasure',
    dust: 'dust',
    hide: 'hide',
    gem: 'gems',
    potion: 'potions'
  };
  // Prix de vente d'une unité au marchand, selon le genre et la qualité (0 à 7).
  const UNIT_PRICE = {
    fish: q => 4 + 4 * q,
    meat: q => 5 + 5 * q,
    // Repas : PROF_MEAL_PRICE_FACTOR fois le prix de ses ingrédients (mealPrice) ; recette inconnue : ce prix.
    meal: q => 10 + 8 * q,
    herb: q => 4 + 4 * q,
    key: () => 0,
    // Trésor déterré et poudre : leur prix est dans leur catalogue (unitPrice).
    treasure: () => 1,
    dust: () => 1,
    // Peau et cuir : leur prix de base (catalogue) pour chaque qualité.
    hide: q => 1 + q,
    gem: () => 0,
    potion: () => 0,
    tool: () => 0
  };
  // Ne se vendent pas : les clés des secrets, les gemmes (elles se convertissent en points de raffinement), les potions
  // et la pelle.
  const UNSOLD = new Set(['key', 'gem', 'potion', 'tool']);
  const sellable = p => !UNSOLD.has(p.kind);
  const profOf = hero => hero.prof || (hero.prof = profFresh());
  // Qualités : les mêmes noms et couleurs que l'équipement (Commun à Mythique).
  const qualityName = q => GEAR_RARITIES[q]?.name || 'Commun';
  const qualityColor = q => GEAR_RARITIES[q]?.color || '#aeb4c0';

  // ---------------------------------------------------------------- Lecture
  // Quantité d'une pile.
  function count(hero, kind, id, q = 0) {
    if (kind === 'key')
      return id === 'secret' && !q ? Math.max(0, Math.floor(Number(hero.player?.keys) || 0)) : 0;
    if (kind === 'tool') return id === 'pelle' && !q && profOf(hero).shovel ? 1 : 0;
    const store = profOf(hero)[PROF_BAG[kind]];
    return store ? store[id + ':' + q] || 0 : 0;
  }
  // Toutes les piles du héros (une entrée par genre, id et qualité), avant découpage en cases de 100.
  function piles(hero) {
    const out = [];
    const keys = count(hero, 'key', 'secret');
    if (keys > 0) out.push({ kind: 'key', id: 'secret', q: 0, n: keys });
    if (count(hero, 'tool', 'pelle')) out.push({ kind: 'tool', id: 'pelle', q: 0, n: 1 });
    const prof = profOf(hero);
    for (const kind of ['fish', 'meat', 'meal', 'herb', 'treasure', 'dust', 'hide', 'gem', 'potion'])
      for (const [key, n] of Object.entries(prof[PROF_BAG[kind]] || {}).sort()) {
        const [id, q] = key.split(':');
        if (n > 0) out.push({ kind, id, q: Number(q) || 0, n });
      }
    return out;
  }
  // Cases occupées par les piles (une pile de 230 prend 3 cases : 100, 100, 30). section : 'main' (le sac),
  // 'mat' (les matériaux), ou rien (toutes).
  // category : une rubrique du sac ('util', 'other', 'mat'), à la place d'une section ; les piles sont alors rangées
  // dans l'ordre d'affichage (byKind).
  function tiles(hero, section, category) {
    const out = [];
    const list = category ? piles(hero).sort(byKind) : piles(hero);
    for (const p of list) {
      if (section && section !== sectionOf(p.kind)) continue;
      if (category && category !== categoryOf(p.kind)) continue;
      for (let left = p.n, size = stackOf(p.kind); left > 0; left -= size)
        out.push({ ...p, n: Math.min(size, left) });
    }
    return out;
  }
  const tilesFor = (n, kind) => Math.ceil(Math.max(0, n) / stackOf(kind));
  // Cases du sac : l'équipement et les piles qui ne sont pas des matériaux.
  function used(hero) {
    return (hero.inventory || []).length + tiles(hero, 'main').length;
  }
  const matUsed = hero => tiles(hero, 'mat').length;
  function free(hero, kind) {
    const section = sectionOf(kind);
    return section === 'mat' ? MAT_LIMIT - matUsed(hero) : canaanBagLimit(hero) - used(hero);
  }
  // Peut-on ajouter n unités à cette pile ? Seules les cases supplémentaires demandent de la place, dans sa section.
  function room(hero, kind, id, q = 0, n = 1) {
    const now = count(hero, kind, id, q);
    // Une seule pelle.
    if (kind === 'tool' && now + n > 1) return false;
    return tilesFor(now + n, kind) - tilesFor(now, kind) <= free(hero, kind);
  }

  // ---------------------------------------------------------------- Écriture
  function add(hero, kind, id, q, n) {
    if (!(n > 0)) return;
    if (kind === 'key') hero.player.keys = count(hero, 'key', 'secret') + n;
    else if (kind === 'tool') profOf(hero).shovel = 1;
    else {
      const store = (profOf(hero)[PROF_BAG[kind]] ||= {}),
        key = id + ':' + q;
      store[key] = (store[key] || 0) + n;
    }
    hero.netBag = null;
  }
  function remove(hero, kind, id, q, n) {
    if (!(n > 0) || count(hero, kind, id, q) < n) return false;
    if (kind === 'key') hero.player.keys = count(hero, 'key', 'secret') - n;
    else if (kind === 'tool') profOf(hero).shovel = 0;
    else {
      const store = profOf(hero)[PROF_BAG[kind]],
        key = id + ':' + q;
      store[key] -= n;
      if (store[key] <= 0) delete store[key];
    }
    hero.netBag = null;
    return true;
  }

  // ---------------------------------------------------------------- Repères (vente, échange)
  const TOKEN =
    /^(fish|meat|meal|herb|key|treasure|dust|hide|gem|potion|tool):([a-z_]{2,32}):([0-7])\*(\d{1,3})$/;
  const token = (p, n = p.n) => p.kind + ':' + p.id + ':' + p.q + '*' + n;
  function parse(text) {
    const m = TOKEN.exec(String(text || ''));
    if (!m) return null;
    const n = Number(m[4]);
    if (n < 1 || n > stackOf(m[1])) return null;
    const p = { kind: m[1], id: m[2], q: Number(m[3]), n };
    return known(p) ? p : null;
  }
  // Une pile existe dans les catalogues du jeu.
  function known(p) {
    if (!KINDS.includes(p.kind)) return false;
    if (p.kind === 'key') return p.id === 'secret' && p.q === 0;
    if (p.kind === 'tool') return p.id === 'pelle' && p.q === 0;
    const cat = {
      fish: CANAAN_PROF.FISH,
      meat: CANAAN_PROF.MEAT,
      meal: CANAAN_PROF.RECIPES,
      herb: CANAAN_GATHER.HERBS,
      treasure: PROF_TREASURES,
      dust: PROF_DUSTS,
      hide: PROF_HIDES,
      gem: REFINE_GEMS,
      potion: POTIONS
    }[p.kind];
    // Un trésor, une poudre, une gemme ou une potion n'a pas de qualité.
    return Object.hasOwn(cat, p.id) && (!NO_QUALITY.has(p.kind) || p.q === 0);
  }
  const NO_QUALITY = new Set(['treasure', 'dust', 'gem', 'potion']);
  const isToken = text => TOKEN.test(String(text || ''));

  // ---------------------------------------------------------------- Présentation
  function info(p) {
    if (p.kind === 'key')
      return {
        name: 'Clé des secrets',
        icon: '🗝️',
        color: '#f0c040',
        sub: 'Clé · piles de 20',
        desc: 'Ouvre un coffre secret de l’île ou des Tréfonds (E devant le coffre). Les boss cachés des donjons et des raids en donnent une à chaque héros.',
        quality: null
      };
    if (p.kind === 'tool')
      return {
        name: 'Pelle de fouilleur',
        icon: '⟦tool_shovel⟧',
        color: '#d8b070',
        sub: tt('Outil · une case'),
        desc: 'Avec la pelle dans ton inventaire, appuie sur E sur la terre, l’herbe ou le sable de l’île pour creuser.',
        quality: null
      };
    if (p.kind === 'treasure') {
      const t = /** @type {any} */ (PROF_TREASURES[p.id]);
      return {
        name: t.name,
        icon: t.icon,
        color: '#e8c070',
        sub: t.band === undefined ? 'Trésor déterré' : 'Trésor',
        desc:
          t.band === undefined
            ? tt('Trouvé en creusant avec la pelle. Le marchand le rachète {n} or.', { n: t.value })
            : tt('Lâché par les monstres. Le marchand le rachète {n} or.', { n: t.value }),
        quality: null
      };
    }
    if (p.kind === 'gem') {
      const g = REFINE_GEMS[p.id];
      return {
        name: g.name,
        icon: g.icon,
        color: g.color,
        sub: 'Gemme de raffinement',
        desc: tt(
          'Clic droit : convertir en points de raffinement ({n} points chacune). Les points raffinent ton arme (fiche C, clic droit sur l’arme).',
          { n: g.points }
        ),
        quality: null
      };
    }
    if (p.kind === 'potion') {
      const po = POTIONS[p.id];
      return {
        name: po.name,
        icon: po.icon,
        color: po.stat === 'hp' ? '#ff6a6a' : '#6aa8ff',
        sub: tt('Potion · niveau {n}', { n: po.level }),
        desc: tt(
          po.stat === 'hp'
            ? 'Rend {n} % de tes PV tout de suite ({s} s entre deux potions). Clic : boire.'
            : 'Rend {n} % de ton mana tout de suite ({s} s entre deux potions). Clic : boire.',
          { n: Math.round(po.pct * 100), s: POTION_COOLDOWN }
        ),
        quality: null
      };
    }
    if (p.kind === 'dust') {
      const d = PROF_DUSTS[p.id];
      return {
        name: d.name,
        icon: d.icon,
        color: d.color,
        sub: 'Poudre d’enchantement',
        desc:
          'Obtenue en démantelant un équipement (clic droit sur une pièce du sac). Le marchand la rachète ' +
          d.value +
          ' or.',
        quality: null
      };
    }
    const qual = { name: qualityName(p.q), color: qualityColor(p.q) };
    if (p.kind === 'hide') {
      const h = PROF_HIDES[p.id];
      return {
        name: h.name,
        icon: h.icon,
        color: qual.color,
        sub: (p.id === 'peau' ? 'Peau' : 'Cuir') + ' · ' + qual.name,
        desc:
          p.id === 'peau'
            ? 'Donnée par le gibier chassé. Le travail du cuir la tanne en cuir (panneau P).'
            : 'Pour coudre les selles de monture, au travail du cuir (panneau P).',
        quality: qual
      };
    }
    if (p.kind === 'fish') {
      const f = CANAAN_PROF.FISH[p.id];
      return {
        name: f.name,
        icon: f.icon,
        color: qual.color,
        sub: 'Poisson · ' + qual.name,
        desc: 'À cuisiner près d’une cuisinière (panneau P).',
        quality: qual
      };
    }
    if (p.kind === 'meat') {
      const m = CANAAN_PROF.MEAT[p.id];
      return {
        name: m.name,
        icon: m.icon,
        color: qual.color,
        sub: 'Viande · ' + qual.name,
        desc: 'À cuisiner près d’une cuisinière (panneau P).',
        quality: qual
      };
    }
    if (p.kind === 'herb') {
      const h = CANAAN_GATHER.HERBS[p.id];
      return {
        name: h.name,
        icon: h.icon,
        color: qual.color,
        sub: 'Herbe · ' + qual.name,
        desc: 'À cuisiner en infusion près d’une cuisinière (panneau P).',
        quality: qual
      };
    }
    const r = CANAAN_PROF.RECIPES[p.id];
    return {
      name: r.name,
      icon: r.icon || '⟦prof_cooking⟧',
      color: qual.color,
      sub: 'Repas · ' + qual.name,
      desc: CANAAN_PROF.effect(p.id, p.q, game.hero).text + '. Clic : manger.',
      quality: qual
    };
  }
  // Repas : plusieurs fois le prix de ses ingrédients, pour que cuisiner rapporte.
  const mealPrice = p => {
    const ing = PROF_RECIPES[p.id]?.fish;
    if (!ing) return UNIT_PRICE.meal(p.q);
    return PROF_MEAL_PRICE_FACTOR * UNIT_PRICE[profIngredientKind(ing)](p.q) * profRecipeCost(p.id);
  };
  // Trésors, poudres, peaux et cuirs : leur prix est multiplié par celui de leur catalogue (value).
  const unitPrice = p =>
    p.kind === 'meal'
      ? mealPrice(p)
      : Math.round(
          UNIT_PRICE[p.kind](p.q) *
            (p.kind === 'treasure'
              ? PROF_TREASURES[p.id]?.value || 1
              : p.kind === 'dust'
                ? PROF_DUSTS[p.id]?.value || 1
                : p.kind === 'hide'
                  ? PROF_HIDES[p.id]?.value || 1
                  : 1)
        );
  const price = p => unitPrice(p) * p.n;
  const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // Case d'une pile : icône, bordure de sa qualité (ou famille), quantité en bas à droite.
  function cell(p, attrs = '') {
    const it = info(p);
    return (
      '<button type="button" class="bag-cell stack-cell" style="border-color:' +
      it.color +
      ';--rarity:' +
      it.color +
      '" data-tooltip-stack="' +
      esc(token(p)) +
      '" ' +
      attrs +
      '>' +
      '<span class="bag-icon">' +
      it.icon +
      '</span><span class="bag-name">' +
      esc(it.name) +
      '</span>' +
      (p.n > 1 ? '<span class="bag-ilvl stack-count">' + p.n + '</span>' : '') +
      '</button>'
    );
  }
  function tooltip(text) {
    const p = parse(text);
    if (!p) return '';
    const it = info(p),
      merchant = typeof nearMerchant === 'function' && nearMerchant();
    return (
      '<div class="tooltip-name skill-tip-head" style="color:' +
      it.color +
      '"><span class="skill-tip-icon">' +
      CANAAN_ICONS.html(it.icon) +
      '</span>' +
      esc(it.name) +
      '</div>' +
      '<div class="tooltip-sub">' +
      esc(it.sub) +
      ' · ×' +
      p.n +
      '</div>' +
      '<div class="skill-tip-desc">' +
      esc(it.desc) +
      '</div>' +
      '<div class="skill-tip-meta">' +
      (sellable(p)
        ? 'Vente : ' + unitPrice(p) + ' or l’unité' + (merchant ? ' · clic droit : vendre' : '')
        : 'Ne se vend pas.') +
      '</div>'
    );
  }
  function showTooltip(text, event) {
    const html = tooltip(text);
    if (!html) return;
    gearTooltip.innerHTML = html;
    gearTooltip.style.display = 'block';
    moveGearTooltip(event);
  }
  // Utiliser une pile depuis le sac : manger un repas…
  function use(text) {
    const p = parse(text);
    if (!p) return false;
    hideGearTooltip();
    if (p.kind === 'meal') return CANAAN_PROF.actions.eat(p.id, p.q);
    if (p.kind === 'key')
      return (toast('🗝️ Approche-toi d’un coffre secret et appuie sur E pour l’ouvrir avec une clé.'), false);
    if (p.kind === 'treasure') return (toast(info(p).name + ' : à vendre chez un marchand.'), false);
    if (p.kind === 'potion') return CANAAN_CONSUMABLES.drink(p.id);
    if (p.kind === 'gem')
      return (
        toast(tt('{nom} : clic droit pour la convertir en points de raffinement.', { nom: info(p).name })),
        false
      );
    if (p.kind === 'tool')
      return (toast('🪏 Appuie sur E sur la terre, l’herbe ou le sable de l’île pour creuser.'), false);
    if (p.kind === 'dust') return (toast(info(p).name + ' : à vendre chez un marchand.'), false);
    toast(info(p).name + ' : à cuisiner près d’une cuisinière (panneau P).');
    return false;
  }

  window.CANAAN_BAG = Object.freeze({
    STACK,
    stackOf,
    sellable,
    MAT_LIMIT,
    isMat,
    categoryOf,
    sortGear,
    matUsed,
    count,
    piles,
    tiles,
    used,
    free,
    room,
    add,
    remove,
    token,
    parse,
    isToken,
    info,
    unitPrice,
    price,
    cell,
    tooltip,
    showTooltip,
    use
  });
  Object.assign(window, { canaanBagUsed: used });
})();

// Potions et emplacement rapide.
// - Potions (POTIONS, shared/data/economy.js) : piles de l'inventaire achetées au marchand. Boire rend tout de suite
//   une part des PV ou du mana maximum ; toutes les potions partagent un délai (POTION_COOLDOWN). L'hôte décide
//   (action drink) ; un invité reçoit le délai restant dans son message privé (potionCd).
// - Emplacement rapide : une case au bout de la barre de compétences, où l'on place un repas ou une potion de
//   l'inventaire (clic droit sur la pile → « Placer dans l'emplacement rapide »). Sa touche (5 par défaut,
//   Paramètres → Clavier) ou un clic mange ou boit sans ouvrir l'inventaire. La case garde le repère de la pile
//   (« potion:vie:0 », « meal:soupe:2 ») : celui de l'hôte est sauvegardé avec son héros (hero.quick), celui d'un
//   invité dans les préférences de son appareil.
(() => {
  'use strict';
  const guest = () => game.mode === 'guest';
  const tell = (hero, text) => canaanLootNotice(hero, text);
  const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const COOLDOWN = POTION_COOLDOWN * 60;
  // Délai des potions d'un invité (secondes), reçu de l'hôte.
  let guestCd = 0;

  // ---------------------------------------------------------------- Hôte : boire
  function drinkFor(hero, id) {
    const po = POTIONS[id],
      p = hero.player;
    if (!po || p.dead || hero.away) return false;
    if (CANAAN_BAG.count(hero, 'potion', id, 0) < 1) return false;
    if (clampLevel(hero.level) < po.level) {
      tell(hero, '🧪 ' + tt('{nom} : niveau {n} requis.', { nom: po.name, n: po.level }));
      return false;
    }
    if ((hero.potionCd || 0) > time) {
      tell(
        hero,
        '🧪 ' + tt('Encore {n} s avant une autre potion.', { n: Math.ceil((hero.potionCd - time) / 60) })
      );
      return false;
    }
    hero.potionCd = time + COOLDOWN;
    CANAAN_BAG.remove(hero, 'potion', id, 0, 1);
    if (po.stat === 'hp') {
      const before = p.hp;
      p.hp = Math.min(p.mhp, p.hp + Math.round(p.mhp * po.pct));
      float(p.x, p.y - 40, '+' + Math.round(p.hp - before), '#73ffa8');
    } else {
      const before = p.mp;
      p.mp = Math.min(p.mmp, p.mp + Math.round(p.mmp * po.pct));
      float(p.x, p.y - 40, '+' + Math.round(p.mp - before) + ' mana', '#7ab8ff');
    }
    burst(p.x, p.y - 16, po.stat === 'hp' ? '#ff7a7a' : '#7ab8ff', 10);
    hero.netBag = null;
    return true;
  }
  function handle(hero, action) {
    if (action.op === 'drink') return drinkFor(hero, action.potion);
    return false;
  }
  // Délai restant des potions (secondes) d'un héros : celui de l'hôte, ou celui reçu pour un invité.
  function cooldownOf(hero = game.hero) {
    if (guest() && hero === game.hero) return guestCd;
    return Math.max(0, Math.ceil(((hero.potionCd || 0) - time) / 60));
  }
  const view = hero => cooldownOf(hero);
  function applyRemote(n) {
    guestCd = Number.isFinite(n) ? Math.max(0, Math.min(999, n)) : 0;
  }

  // ---------------------------------------------------------------- Boire depuis l'interface
  function drink(id) {
    hideGearTooltip();
    if (guest()) return CANAAN_NET.requestAction({ op: 'drink', potion: id });
    const done = drinkFor(game.hero, id);
    if (done && modalOpen() && currentGearPanel === 'inventory') renderInventory();
    return done;
  }

  // ---------------------------------------------------------------- Emplacement rapide
  const PREF = 'quickSlot';
  // Une pile qui peut aller dans l'emplacement rapide : un repas ou une potion.
  const fits = p => !!p && (p.kind === 'meal' || p.kind === 'potion');
  // Repère « genre:id:qualité » de la pile placée (sans quantité), ou ''.
  function quickRef() {
    const raw = guest() ? CANAAN_PREFERENCES.read(PREF, {}).ref : game.hero.quick;
    return typeof raw === 'string' && fits(CANAAN_BAG.parse(raw + '*1')) ? raw : '';
  }
  function setQuick(token) {
    const p = CANAAN_BAG.parse(token);
    if (!fits(p)) return false;
    const ref = p.kind + ':' + p.id + ':' + p.q;
    if (guest()) CANAAN_PREFERENCES.write(PREF, { ref });
    else {
      game.hero.quick = ref;
      window.CANAAN_PERSISTENCE.requestSave();
    }
    toast(
      '⚡ ' +
        tt('{nom} placé dans l’emplacement rapide ({touche}).', {
          nom: CANAAN_BAG.info(p).name,
          touche: CANAAN_KEYS.labelOf('quickSlot')
        })
    );
    paint(true);
    return true;
  }
  function clearQuick() {
    if (guest()) CANAAN_PREFERENCES.write(PREF, {});
    else {
      game.hero.quick = '';
      window.CANAAN_PERSISTENCE.requestSave();
    }
    paint(true);
  }
  const isQuick = token => {
    const p = CANAAN_BAG.parse(token);
    return !!p && quickRef() === p.kind + ':' + p.id + ':' + p.q;
  };
  // Utiliser la pile placée : manger le repas ou boire la potion.
  function useQuick() {
    const ref = quickRef();
    if (!ref)
      return (
        toast('⚡ ' + tt('Emplacement rapide vide : clic droit sur un repas ou une potion de l’inventaire.')),
        false
      );
    const p = CANAAN_BAG.parse(ref + '*1');
    if (!p || CANAAN_BAG.count(game.hero, p.kind, p.id, p.q) < 1)
      return (toast('⚡ ' + tt('Il ne te reste plus de {nom}.', { nom: CANAAN_BAG.info(p).name })), false);
    if (p.kind === 'potion') return drink(p.id);
    return CANAAN_PROF.actions.eat(p.id, p.q);
  }
  // Délai à afficher sur la case : celui des potions, ou celui des repas rapides (PV, mana).
  function slotCooldown(p) {
    if (!p) return 0;
    if (p.kind === 'potion') return cooldownOf();
    const kind = PROF_RECIPES[p.id]?.kind;
    if (kind !== 'heal' && kind !== 'mana' && kind !== 'both') return 0;
    // Invité : son délai de repas vit chez l'hôte (rien d'affiché sur la case).
    return guest() ? 0 : Math.max(0, Math.ceil(((game.hero.foodCd || 0) - time) / 60));
  }
  let slotEl = null,
    painted = '';
  // Ajoute la case au bout de la barre de compétences.
  function decorate(bar) {
    slotEl = document.createElement('div');
    slotEl.className = 'skill quick-slot';
    slotEl.id = 'quickSlot';
    slotEl.dataset.menu = 'quick';
    bar.appendChild(slotEl);
    painted = '';
    paint(true);
  }
  function paint(force = false) {
    // La barre est redessinée à chaque changement d'arme ou de classe (refreshWeaponBar) : la case s'y raccroche.
    if (!slotEl || !slotEl.isConnected) {
      if (!skEl) return;
      return decorate(skEl);
    }
    const ref = quickRef(),
      p = ref ? CANAAN_BAG.parse(ref + '*1') : null,
      n = p ? CANAAN_BAG.count(game.hero, p.kind, p.id, p.q) : 0,
      cd = slotCooldown(p),
      sig = [ref, n, cd, CANAAN_KEYS.labelOf('quickSlot')].join('|');
    if (!force && sig === painted) return;
    painted = sig;
    const it = p ? CANAAN_BAG.info(p) : null;
    slotEl.classList.toggle('empty', !p);
    slotEl.classList.toggle('none-left', !!p && n < 1);
    slotEl.style.setProperty('--skill-element', it ? it.color : '#6a7480');
    slotEl.innerHTML =
      '<span class="quick-icon">' +
      CANAAN_ICONS.html(it ? it.icon : '⚡') +
      '</span><span class="skill-label">' +
      esc(it ? it.name : tt('Emplacement rapide')) +
      '</span>' +
      (p ? '<span class="quick-count">' + n + '</span>' : '') +
      '<div class="key" data-pad="↓">' +
      esc(CANAAN_KEYS.labelOf('quickSlot')) +
      '</div>' +
      (cd > 0 ? '<div class="cd">' + cd + '</div>' : '');
    slotEl.title = it
      ? it.name + ' · ' + tt('clic ou touche : utiliser · clic droit : retirer')
      : tt('Emplacement rapide : clic droit sur un repas ou une potion de l’inventaire pour l’y placer.');
  }
  setInterval(() => {
    if (started) paint();
  }, 200);
  addEventListener('keydown', e => {
    if (e.repeat || document.activeElement === chatInput || !CANAAN_KEYS.is(e, 'quickSlot')) return;
    if (/** @type {HTMLElement} */ (e.target)?.closest?.('input, textarea, select, [contenteditable="true"]'))
      return;
    if (!started || paused) return;
    useQuick();
  });
  addEventListener('click', e => {
    const target = /** @type {HTMLElement} */ (e.target);
    if (target && target.closest && target.closest('#quickSlot')) useQuick();
  });

  window.CANAAN_CONSUMABLES = Object.freeze({
    drinkFor,
    handle,
    drink,
    cooldownOf,
    view,
    applyRemote,
    fits,
    quickRef,
    setQuick,
    clearQuick,
    isQuick,
    useQuick,
    decorate,
    paint
  });
})();
