// Points de raffinement, conversion et sacoche de butin : plus aucun équipement n'est perdu quand l'inventaire est
// plein.
// - Points de raffinement (hero.refine) : un compteur, sans place prise, affiché au pied de l'inventaire. Ils raffinent
//   l'arme de classe (class-weapons.js).
// - Convertir (clic droit sur une pièce de l'inventaire ou sur une pile de gemmes, partout, même en donjon) : la pièce
//   ou les gemmes deviennent des points de raffinement (refinePointsOf, gemPoints : shared/rules/economy.js).
// - Sacoche de butin (hero.satchel, SATCHEL_SIZE places) : un butin Rare ou mieux qui ne rentre pas dans l'inventaire
//   y est rangé ; on le reprend depuis l'inventaire (I) dès qu'une case se libère. Un butin moins bon, ou qui ne trouve
//   plus de place dans la sacoche, est converti tout seul en points de raffinement.
// Tout butin d'équipement passe par deliver(hero, item). L'hôte décide ; un invité demande (actions salvage,
// convert-stack et satchel-take) et reçoit ses points et sa sacoche avec son inventaire.
(() => {
  'use strict';
  const esc = s => safeGearText(s);
  const guest = () => game.mode === 'guest';
  const tell = (hero, text) => canaanLootNotice(hero, text);
  const satchelOf = hero => (Array.isArray(hero.satchel) ? hero.satchel : (hero.satchel = []));
  // Rang de qualité d'une pièce (0 : Commun … 5 : Mythique) ; -1 pour une arme liée (Relique), qui ne se convertit pas.
  const rankOf = item => GEAR_RARITIES.indexOf(rarityInfo(item));
  const canSalvage = item => !!item && !isBoundItem(item) && rankOf(item) >= 0;
  const bagFull = hero => canaanBagUsed(hero) >= canaanBagLimit(hero);
  const pointsText = n => tt('+{n} points de raffinement', { n: n.toLocaleString('fr-FR') });

  // ---------------------------------------------------------------- Points de raffinement
  const clean = n => Math.max(0, Math.min(REFINE_POINTS_MAX, Math.floor(Number(n) || 0)));
  const points = hero => (hero.refine = clean(hero.refine));
  // Ajoute des points ; renvoie ceux réellement ajoutés (plafond).
  function addPoints(hero, n) {
    const before = points(hero);
    hero.refine = clean(before + Math.max(0, Math.floor(n) || 0));
    hero.netBag = null;
    return hero.refine - before;
  }
  // Retire des points (false si le héros n'en a pas assez).
  function spend(hero, n) {
    const cost = Math.max(0, Math.floor(n) || 0);
    if (points(hero) < cost) return false;
    hero.refine -= cost;
    hero.netBag = null;
    return true;
  }
  // Points que donnerait une pièce.
  const itemPoints = item => refinePointsOf(Math.max(0, rankOf(item)), itemLevel(item));

  // ---------------------------------------------------------------- Hôte : règles
  // Convertit une pièce pour ce héros (elle est déjà retirée de là où elle était) ; renvoie les points gagnés.
  function reduce(hero, item) {
    return addPoints(hero, itemPoints(item));
  }
  // Convertir une pièce de l'inventaire ou de la sacoche (son identifiant).
  function salvage(hero, id) {
    for (const list of [hero.inventory, satchelOf(hero)]) {
      const i = list.findIndex(it => it && String(it.id) === String(id));
      if (i < 0) continue;
      const item = list[i];
      if (!canSalvage(item))
        return (tell(hero, '⚒️ ' + tt('Une arme de classe ne se convertit pas.')), false);
      list.splice(i, 1);
      const gained = reduce(hero, item);
      hero.netBag = null;
      tell(hero, '⟦refine_points⟧ ' + gearDisplayName(item) + ' · ' + pointsText(gained));
      window.CANAAN_PERSISTENCE.requestSave();
      return true;
    }
    return false;
  }
  // Convertir une pile de gemmes (repère « gem:id:0*n ») en points de raffinement.
  function convertStack(hero, text) {
    const p = CANAAN_BAG.parse(text);
    if (!p || p.kind !== 'gem') return false;
    if (!CANAAN_BAG.remove(hero, 'gem', p.id, 0, p.n)) return false;
    const gained = addPoints(hero, gemPoints(p.id, p.n));
    tell(hero, '⟦refine_points⟧ ' + REFINE_GEMS[p.id].name + ' ×' + p.n + ' · ' + pointsText(gained));
    window.CANAAN_PERSISTENCE.requestSave();
    return true;
  }
  // Dépose un butin d'équipement (déjà normalisé) : dans l'inventaire s'il y a la place, sinon dans la sacoche (Rare
  // ou mieux), sinon converti en points. Renvoie 'bag', 'satchel' ou 'points'.
  function deliver(hero, item) {
    if (!bagFull(hero)) {
      hero.inventory.push(item);
      hero.netBag = null;
      return 'bag';
    }
    const rank = rankOf(item),
      satchel = satchelOf(hero);
    if ((rank < 0 || rank >= SATCHEL_MIN_RARITY) && satchel.length < SATCHEL_SIZE) {
      satchel.push(item);
      hero.netBag = null;
      tell(
        hero,
        '👜 ' + tt('Inventaire plein : {nom} rangé dans ta sacoche de butin.', { nom: gearDisplayName(item) })
      );
      window.CANAAN_PERSISTENCE.requestSave();
      return 'satchel';
    }
    const gained = reduce(hero, item);
    tell(
      hero,
      '⟦refine_points⟧ ' +
        tt('Inventaire plein : {nom} converti en {n} points de raffinement.', {
          nom: gearDisplayName(item),
          n: gained
        })
    );
    window.CANAAN_PERSISTENCE.requestSave();
    return 'points';
  }
  // Reprendre une pièce de la sacoche dans l'inventaire.
  function take(hero, id) {
    const satchel = satchelOf(hero),
      i = satchel.findIndex(it => it && String(it.id) === String(id));
    if (i < 0) return false;
    if (bagFull(hero))
      return (
        tell(hero, '🎒 Inventaire plein : convertis, vends ou dépose un objet pour reprendre ce butin.'),
        false
      );
    hero.inventory.push(satchel.splice(i, 1)[0]);
    hero.netBag = null;
    window.CANAAN_PERSISTENCE.requestSave();
    return true;
  }
  function handle(hero, action) {
    if (action.op === 'salvage') return salvage(hero, action.id);
    if (action.op === 'convert-stack') return convertStack(hero, action.token);
    if (action.op === 'satchel-take') return take(hero, action.id);
    return false;
  }

  // ---------------------------------------------------------------- Sauvegarde
  // Équipement bien formé (shared/rules/items.js).
  const validItem = isGearItem;
  // Sacoche valide : équipements reconnus, SATCHEL_SIZE au plus.
  function sanitize(raw) {
    return (Array.isArray(raw) ? raw : [])
      .filter(validItem)
      .slice(0, SATCHEL_SIZE)
      .map(it => window.CANAAN_GEAR.normalize(it));
  }
  const exportSatchel = hero => satchelOf(hero).slice();
  // Anciennes poudres d'enchantement (avant le raffinement) : converties une fois en points, à ce prix l'unité.
  const LEGACY_DUST_POINTS = { poussiere: 3, essence: 20, eclat: 90 };
  // Points d'un héros lus d'une sauvegarde, après ses métiers et son arme de classe : les anciennes poudres et les
  // anciennes essences des boss (hero.legacyRefine, posé par CANAAN_CLASS_WEAPON.import) deviennent des points.
  function importPoints(hero, raw) {
    let n = clean(raw);
    const dust = hero.prof?.dust;
    if (dust && typeof dust === 'object')
      for (const [key, count] of Object.entries(dust)) {
        n += (LEGACY_DUST_POINTS[key.split(':')[0]] || 0) * Math.max(0, Math.floor(Number(count) || 0));
        delete dust[key];
      }
    n += clean(hero.legacyRefine);
    delete hero.legacyRefine;
    hero.refine = clean(n);
    return hero.refine;
  }

  // ---------------------------------------------------------------- Interface (hôte ou invité)
  const refresh = () => {
    if (CANAAN_SHOP.isOpen()) CANAAN_SHOP.render();
    else if (modalOpen() && currentGearPanel === 'inventory') renderInventory();
  };
  const act = action => {
    hideGearTooltip();
    if (guest()) return CANAAN_NET.requestAction(action);
    const done = handle(game.hero, action);
    refresh();
    if (done) saveGame();
    return done;
  };
  // Convertir depuis l'inventaire : une pièce Épique ou mieux demande d'abord confirmation.
  function salvageMine(id) {
    const item = [...game.hero.inventory, ...satchelOf(game.hero)].find(
      it => it && String(it.id) === String(id)
    );
    if (!item) return false;
    if (!canSalvage(item)) return (toast('⚒️ ' + tt('Une arme de classe ne se convertit pas.')), false);
    if (rankOf(item) >= 3) {
      canaanConfirm(
        tt('Convertir {nom} ({qualite}, niveau {n}) en {m} points de raffinement ?', {
          nom: gearDisplayName(item),
          qualite: item.rarity,
          n: itemLevel(item),
          m: itemPoints(item)
        }),
        () => act({ op: 'salvage', id: String(item.id) }),
        {
          title: '⟦refine_points⟧ ' + tt('Convertir un objet précieux'),
          yes: tt('Convertir'),
          no: tt('Garder')
        }
      );
      return false;
    }
    return act({ op: 'salvage', id: String(item.id) });
  }
  const convertMine = text => act({ op: 'convert-stack', token: String(text) });
  const takeMine = id => act({ op: 'satchel-take', id: String(id) });
  // Case d'une pièce de la sacoche : clic pour la reprendre, clic droit pour la convertir (item-menu.js).
  function cell(item) {
    const rarity = rarityInfo(item),
      icon = weaponIcon(item) || itemIcon[item.slot] || '💎';
    return (
      '<div class="bag-sale-wrap"><button type="button" class="bag-cell"' +
      canaanPrestige(item) +
      ' style="border-color:' +
      rarity.color +
      ';--rarity:' +
      rarity.color +
      '" data-tooltip-satchel="' +
      esc(item.id) +
      '" data-action="satchelTake" data-menu="satchel" data-id="' +
      esc(item.id) +
      '" title="' +
      esc(gearDisplayName(item) + ' · cliquer pour le reprendre dans l’inventaire') +
      '"><span class="bag-icon">' +
      icon +
      '</span><span class="bag-name" style="color:' +
      rarity.color +
      '">' +
      esc(gearDisplayName(item)) +
      '</span><span class="bag-ilvl">' +
      itemLevel(item) +
      '</span></button>' +
      '</div>'
    );
  }
  // Rubrique de la sacoche dans l'inventaire (I) : seulement quand elle contient quelque chose.
  function section() {
    const list = satchelOf(game.hero);
    if (!list.length) return '';
    return (
      '<div class="bag-section-satchel"><h3 class="bag-subhead">👜 Sacoche de butin <small>' +
      list.length +
      ' / ' +
      SATCHEL_SIZE +
      ' · ' +
      tt('butin Rare ou mieux gardé quand l’inventaire était plein') +
      '</small></h3>' +
      '<div class="modern-bag">' +
      list.map(cell).join('') +
      '</div><p class="muted">Clique une pièce pour la reprendre dans l’inventaire (il faut une case libre) ; clic droit pour la convertir.</p></div>'
    );
  }
  function showTooltip(id, event) {
    const item = satchelOf(game.hero).find(it => String(it.id) === String(id));
    if (!item) return hideGearTooltip();
    gearTooltip.innerHTML =
      window.CANAAN_STATS_VIEW.tooltip(item) +
      (wornAgainst(item) ? gearComparison(item, wornAgainst(item)) : '');
    gearTooltip.style.display = 'block';
    moveGearTooltip(event);
  }

  window.CANAAN_SALVAGE = Object.freeze({
    canSalvage,
    itemPoints,
    reduce,
    salvage,
    convertStack,
    deliver,
    take,
    handle,
    of: satchelOf,
    sanitize,
    export: exportSatchel,
    salvageMine,
    convertMine,
    takeMine,
    section,
    showTooltip
  });
  window.CANAAN_REFINE = Object.freeze({
    points,
    addPoints,
    spend,
    import: importPoints
  });
})();
