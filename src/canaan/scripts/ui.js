// @ts-nocheck
// Interface du sac et du personnage : un rendu par panneau.
(function () {
  'use strict';
  function prepare(panel) {
    const win = document.getElementById('window');
    win.dataset.canaanPanel = panel;
    // Sac et fiche côte à côte : les rafraîchissements du sac (renderInventory) redessinent les deux.
    currentGearPanel = panel === 'duo' ? 'inventory' : panel;
    win.querySelectorAll('button').forEach(button => {
      if (!button.hasAttribute('type')) button.type = 'button';
    });
  }
  // Case d'une pièce de l'inventaire : clic pour l'équiper ; clic droit pour le menu (Bague 2, vendre près d'un
  // marchand, convertir en points de raffinement : item-menu.js).
  function bagCell(item, index) {
    if (!item)
      return '<div class="bag-sale-wrap"><div class="bag-cell empty" title="Emplacement vide"><span class="bag-icon">＋</span><span class="bag-name">Vide</span></div></div>';
    const rarity = rarityInfo(item),
      icon = weaponIcon(item) || itemIcon[item.slot] || '💎';
    return (
      '<div class="bag-sale-wrap">' +
      '<button type="button" class="bag-cell' +
      (item.slot === 'weapon' ? ' weapon-cell' : '') +
      '"' +
      canaanPrestige(item) +
      ' style="border-color:' +
      rarity.color +
      ';--rarity:' +
      rarity.color +
      '" data-tooltip-index="' +
      index +
      '" data-action="equipBagIndex" data-menu="gear" data-index="' +
      index +
      '" title="' +
      safeGearText(gearDisplayName(item)) +
      ' · clic : équiper · clic droit : options">' +
      '<span class="bag-icon">' +
      icon +
      '</span>' +
      (gearUpgrade(item) ? '<span class="bag-up" title="Mieux que ce que tu portes">▲</span>' : '') +
      '<span class="bag-name" style="color:' +
      rarity.color +
      '">' +
      safeGearText(gearDisplayName(item)) +
      '</span><span class="bag-ilvl' +
      (requiredLevel(item) > clampLevel(game.hero.level) ? ' too-high' : '') +
      '">' +
      itemLevel(item) +
      '</span></button>' +
      '</div>'
    );
  }
  // Inventaire (touche I) : une seule vue, rangée par rubriques. Dans ses places (BAG_LIMIT : 20, plus celles des
  // sacs) : l'équipement, les utilitaires (pelle, clés, potions, repas) et le reste (trésors), puis ses cases libres ;
  // ensuite les matériaux (herbes, poissons, viandes, peaux, gemmes), dans leurs propres MAT_LIMIT cases.
  function bagGroup(icon, title, count, cells, note = '') {
    return (
      '<h3 class="bag-subhead">' +
      icon +
      ' ' +
      title +
      ' <small>' +
      count +
      (note ? ' · ' + note : '') +
      '</small></h3>' +
      (cells.length
        ? '<div class="modern-bag">' + cells.join('') + '</div>'
        : '<p class="muted bag-none">Rien pour l’instant.</p>')
    );
  }
  // Bouton Trier : range l'équipement du sac (l'invité le demande à l'hôte, qui garde son sac).
  function sortBag() {
    if (game.mode === 'guest') return CANAAN_NET.requestAction({ op: 'bag-sort' });
    CANAAN_BAG.sortGear(game.hero);
    renderInventory();
    saveGame();
  }
  function renderInventory() {
    if (gearDuo) return renderGearDuo();
    currentGearPanel = 'inventory';
    hideGearTooltip();
    modernPanel(inventoryHTML());
    prepare('inventory');
  }
  // Emplacements de sac (en tête de l'inventaire) : les sacs portés, puis les emplacements libres.
  function bagSlotsHTML() {
    const bags = cleanBags(game.hero.bags);
    let html =
      '<div class="bag-slots" title="' +
      safeGearText(tt('Sacs : achète-les chez un marchand ; chacun ajoute ses places à l’inventaire.')) +
      '">';
    for (let i = 0; i < BAG_SLOTS; i++) {
      const id = bags[i];
      html += id
        ? '<span class="bag-slot full" title="' +
          safeGearText(BAGS[id].name + ' · +' + BAGS[id].slots) +
          '">⟦bag_' +
          id +
          '⟧<small>' +
          BAGS[id].slots +
          '</small></span>'
        : '<span class="bag-slot" title="' + safeGearText(tt('Emplacement de sac libre')) + '"></span>';
    }
    return html + '</div>';
  }
  // Contenu de l'inventaire (I), seul ou à côté de la fiche.
  function inventoryHTML() {
    updateCapacity();
    game.hero.inventory.forEach(item => window.CANAAN_GEAR.normalize(item));
    const merchant = nearMerchant(),
      stackCell = p =>
        '<div class="bag-sale-wrap">' +
        CANAAN_BAG.cell(
          p,
          'data-action="useBagStack" data-token="' + safeGearText(CANAAN_BAG.token(p)) + '" data-menu="stack"'
        ) +
        '</div>',
      gear = game.hero.inventory.map((item, i) => bagCell(item, i)),
      artefacts = CANAAN_ARTEFACTS.bagCells(),
      util = CANAAN_BAG.tiles(game.hero, null, 'util').map(stackCell),
      other = CANAAN_BAG.tiles(game.hero, null, 'other').map(stackCell),
      mats = CANAAN_BAG.tiles(game.hero, null, 'mat').map(stackCell),
      used = canaanBagUsed(game.hero),
      free = Math.max(0, BAG_LIMIT - used),
      matUsed = CANAAN_BAG.matUsed(game.hero);
    return (
      rpgHeader(
        '🎒 Inventaire <small>' + used + ' / ' + BAG_LIMIT + '</small>',
        '<button type="button" class="bag-sort" data-action="sortBag" title="Ranger l’équipement : par emplacement, qualité puis niveau"' +
          (game.hero.inventory.length < 2 ? ' disabled' : '') +
          '>⇅ Trier</button>'
      ) +
      // Une ligne d'aide ; le détail au survol.
      '<p class="bag-hint muted" title="Survole un objet pour afficher son comparatif. Clique pour l’équiper (un repas se mange, une potion se boit). Clic droit : Bague 2, vendre chez un marchand, convertir en points de raffinement, placer dans l’emplacement rapide.">' +
      'Clic : équiper · Clic droit : options · ' +
      (merchant ? '💰 Marchand proche : vente disponible.' : '💰 Vente chez un marchand (E).') +
      '</p>' +
      '<div class="modern-body bag-panel panel-scroll" data-panel-size="bag">' +
      bagSlotsHTML() +
      bagGroup('⚔️', 'Équipement', gear.length, gear) +
      // Artéfacts de l'Arène (non équipés) : liés au héros, sans place prise ; un clic les équipe.
      (artefacts.length ? bagGroup('🔮', 'Artéfacts', artefacts.length, artefacts, 'sans place prise') : '') +
      bagGroup('🗝️', 'Utilitaire', util.length, util, 'outils, clés, potions, repas') +
      bagGroup('💎', 'Autre', other.length, other, 'trésors à vendre') +
      (free
        ? '<h3 class="bag-subhead">＋ Libres <small>' +
          free +
          '</small></h3><div class="modern-bag">' +
          Array.from({ length: free }, () => bagCell(null)).join('') +
          '</div>'
        : '<p class="weapon-hint">🎒 Inventaire plein : convertis (clic droit), vends ou dépose des objets, ou achète un sac chez un marchand. Le butin Rare ou mieux attend dans la sacoche ; le reste est converti tout seul en points de raffinement.</p>') +
      CANAAN_SALVAGE.section() +
      '<div class="bag-section-mat">' +
      bagGroup(
        '⟦prof_herbalism⟧',
        'Matériaux',
        matUsed + ' / ' + CANAAN_BAG.MAT_LIMIT,
        mats,
        'herbes, poissons, viandes, peaux, gemmes'
      ) +
      '<p class="muted">Leurs ' +
      CANAAN_BAG.MAT_LIMIT +
      ' cases de 100 ne prennent pas la place de l’inventaire.</p></div>' +
      '</div>' +
      // Pied de l'inventaire, comme dans les MMO : les points de raffinement à gauche, la bourse (or, argent, cuivre)
      // à droite, et la vente rapide près d'un marchand.
      '<div class="bag-foot">' +
      canaanRefineTag() +
      (merchant
        ? '<button type="button" data-action="sellAllCommon">💰 Vendre les objets communs</button>'
        : '') +
      canaanGoldTag() +
      '</div>'
    );
  }
  function charSlot(slot) {
    const item = game.hero.equipment[slot],
      rarity = item ? rarityInfo(item) : null;
    const icon = item ? weaponIcon(item) || itemIcon[slot] || '💎' : itemIcon[slot] || '💎';
    return (
      '<div class="equip-square' +
      (slot === 'weapon' ? ' active-weapon' : '') +
      (item ? '' : ' empty') +
      '"' +
      canaanPrestige(item) +
      ' style="border-color:' +
      (rarity ? rarity.color : '#5e7180') +
      ';--rarity:' +
      (rarity ? rarity.color : 'transparent') +
      '" data-tooltip-slot="' +
      slot +
      '"' +
      (item ? ' data-menu="worn"' : '') +
      ' data-action="' +
      (item ? 'unequip' : 'hideGearTooltip') +
      '" data-slot="' +
      slot +
      '" title="' +
      safeGearText(
        CANAAN_ICONS.strip(gearSlots[slot]) +
          ' — ' +
          (item
            ? gearDisplayName(item) +
              (isBoundItem(item)
                ? ' · arme de classe, elle grandit avec toi · clic droit : raffiner'
                : ' · cliquer pour retirer')
            : 'emplacement libre')
      ) +
      '">' +
      '<span class="eq-icon">' +
      icon +
      '</span><span class="eq-label">' +
      safeGearText(gearSlots[slot]) +
      '</span><span class="eq-name" style="color:' +
      (rarity ? rarity.color : '#8498a5') +
      '">' +
      (item ? safeGearText(gearDisplayName(item)) : 'Vide') +
      '</span></div>'
    );
  }
  // Onglet de la fiche (C) : 'gear' (le personnage, son équipement et, sous lui, ses quatre artéfacts de l'Arène)
  // ou 'titles' (le titre affiché au-dessus du héros, achievements.js). Ce que le héros collectionne (garde-robe, bestiaire…) est dans les Collections (V).
  // L'onglet choisi est gardé d'une ouverture à l'autre.
  const CHAR_TABS = ['gear', 'titles'];
  let charTab = 'gear';
  function characterSection(tab) {
    if (CHAR_TABS.includes(tab)) charTab = tab;
    renderCharacter();
  }
  function renderCharacter() {
    if (gearDuo) return renderGearDuo();
    currentGearPanel = 'character';
    hideGearTooltip();
    modernPanel(characterHTML());
    drawCharacterPreview();
    prepare('character');
  }
  // Sac et fiche ouverts ensemble (I avec la fiche ouverte, ou C avec le sac ouvert) : côte à côte dans la fenêtre,
  // la fiche à gauche, le sac à droite. La croix ferme les deux ; I ou C referme seulement le sien.
  function renderGearDuo() {
    currentGearPanel = 'inventory';
    hideGearTooltip();
    modernPanel(
      '<div class="gear-duo" data-panel-size="duo"><section class="duo-pane duo-char">' +
        characterHTML() +
        '</section><section class="duo-pane duo-bag">' +
        inventoryHTML() +
        '</section></div>'
    );
    drawCharacterPreview();
    prepare('duo');
  }
  // Contenu de la fiche (C), seule ou à côté du sac.
  function characterHTML() {
    Object.values(game.hero.equipment).forEach(item => window.CANAAN_GEAR.normalize(item));
    const st = characterStats(),
      count = Object.values(game.hero.equipment).filter(Boolean).length,
      need = xpToNext(st.level);
    const tabs = canaanTabs(
      'characterSection',
      charTab,
      [
        ['gear', '⚔️ Équipement', count + ' / 10'],
        ['titles', '👑 Titres', CANAAN_ACHIEVEMENTS.titlesCount(game.hero)]
      ],
      'char-tabs'
    );
    const gear =
      '<div class="character-layout"><div class="character-left"><div class="rpg-paper"><div class="character-doll">' +
      '<div class="doll-column">' +
      ['helm', 'shoulders', 'armor', 'gloves', 'boots'].map(charSlot).join('') +
      '</div>' +
      '<div class="doll-center"><canvas id="heroPreview" width="170" height="250"></canvas><p class="muted">⚔️ ' +
      count +
      '/9 équipés</p></div>' +
      '<div class="doll-column">' +
      ['neck', 'ring', 'ring2', 'weapon'].map(charSlot).join('') +
      '</div></div></div>' +
      CANAAN_ARTEFACTS.section() +
      '</div>' +
      '<div class="rpg-paper"><div class="char-stats">' +
      '<div class="char-level"><b>Niveau ' +
      st.level +
      '</b><div class="bar exp"><i style="width:' +
      (need ? Math.min(100, (100 * (game.hero.exp || 0)) / need) : 100) +
      '%"></i><span>' +
      (need ? (game.hero.exp || 0) + ' / ' + need + ' XP' : 'Niveau maximum') +
      '</span></div></div>' +
      window.CANAAN_STATS_VIEW.panel(st) +
      '</div></div></div>';
    return (
      rpgHeader(
        '🧙 Personnage · Niveau ' +
          st.level +
          (game.hero.quetes?.flags?.title ? ' · ✨ Gardien de l’Aurore' : '')
      ) +
      tabs +
      '<div class="char-body panel-scroll" data-panel-size="char" data-keep-scroll="char-' +
      charTab +
      '">' +
      (charTab === 'titles'
        ? '<div class="rpg-paper titles-tab">' + CANAAN_ACHIEVEMENTS.titles(game.hero) + '</div>'
        : gear) +
      '</div>'
    );
  }
  function showGearTooltip(index, event) {
    const item = game.hero.inventory[index];
    if (!item) {
      hideGearTooltip();
      return;
    }
    gearTooltip.innerHTML =
      window.CANAAN_STATS_VIEW.tooltip(item) +
      (wornAgainst(item) ? gearComparison(item, wornAgainst(item)) : '');
    gearTooltip.style.display = 'block';
    moveGearTooltip(event);
  }
  function showEquippedTooltip(slot, event) {
    const item = game.hero.equipment[slot];
    if (!item) {
      hideGearTooltip();
      return;
    }
    gearTooltip.innerHTML = window.CANAAN_STATS_VIEW.tooltip(item);
    gearTooltip.style.display = 'block';
    moveGearTooltip(event);
  }
  window.CANAAN_UI = Object.freeze({
    version: window.CANAAN_VERSION,
    openInventory: renderInventory,
    openCharacter: renderCharacter,
    // Lu sur window : si les statistiques manquent, le bootstrap signale CANAAN_UI.gearStat au lieu d'un plantage.
    gearStat: window.gearStat,
    showGearTooltip,
    showEquippedTooltip,
    inspect: () => ({
      panel: document.getElementById('window')?.dataset.canaanPanel || null,
      inventory: true,
      character: true,
      gearStat: !!window.gearStat
    })
  });
  Object.assign(window, {
    renderInventory,
    canaanSortBag: sortBag,
    renderCharacter,
    canaanCharacterSection: characterSection,
    canaanCharacterTab: () => charTab,
    charSlot,
    showGearTooltip,
    showEquippedTooltip
  });
})();
// Aperçu direct, utilisé une fois par rendu de la fiche personnage.
function drawCharacterPreview() {
  const preview = document.getElementById('heroPreview');
  if (!preview) return;
  const c = preview.getContext('2d');
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, preview.width, preview.height);
  c.imageSmoothingEnabled = false;
  // Le sprite d'une apparence est plus grand (ailes, chapeaux) : il est ramené dans le cadre.
  const sprite = canaanHeroSprite(game.hero?.look, 0, 0, { tool: 'none' }),
    scale =
      Math.min(preview.width / sprite.width, preview.height / sprite.height) * (sprite.padX ? 0.95 : 0.82);
  c.translate(Math.round(preview.width / 2), Math.round(preview.height / 2));
  c.scale(scale, scale);
  c.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
  c.restore();
}
