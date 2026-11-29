// Boutique d'un marchand (touche E) : deux fenêtres côte à côte, comme dans un MMORPG.
// À gauche, la marchandise. À droite, l'inventaire : un clic vend l'objet ou la pile (trésors, poissons, viandes…).
// - Marchand du Camp de l'Aurore (et des villages) : plus d'équipement ; des potions de vie et de mana, quelques repas
//   de départ, des sacs (chacun ajoute ses places à l'inventaire) et la pelle (GOODS). Clic : acheter un ;
//   Maj + clic : cinq ; clic droit : choisir la quantité.
// - Thalion, l'armurier de Sylvaëlle : équipement elfique de niveau 60, Rare ou Épique, pour chaque emplacement (survol
//   : statistiques et comparaison ; un objet acheté est aussitôt remplacé par un autre du même genre).
// L'hôte garde la marchandise de chaque héros et vérifie tout (marchand à portée, bourse, place) ; un invité reçoit
// celle de l'armurier dans son message privé et envoie ses achats et ventes (actions shop-buy, shop-good, sell-stack).
(() => {
  'use strict';
  const SLOTS = ['helm', 'shoulders', 'armor', 'gloves', 'boots', 'neck', 'ring'];
  const stocks = new WeakMap();
  const esc = text => safeGearText(text);
  const say = (hero, text) => (hero === game.hero ? toast(text) : canaanLootNotice(hero, text));
  const guest = () => game.mode === 'guest';
  // Un objet de la marchandise : emplacement (et famille d'arme) imposés.
  function make(offer, level, slot, weaponType = null) {
    /** @type {CanaanItem} */
    let item;
    if (offer.source) {
      const raw = createRawGear(level, offer.source, offer.rarity, slot);
      item = { ...raw, id: 'shop' + raw.id, rarity: offer.rarity, level: clampLevel(level) };
      if (offer.origin) item.origin = offer.origin;
    } else
      item = {
        id: 'shop' + Date.now() + Math.floor(Math.random() * 1e9),
        name: '',
        slot,
        rarity: offer.rarity,
        level: clampLevel(level)
      };
    if (weaponType) item.weaponType = weaponType;
    window.CANAAN_GEAR.normalize(item);
    return item;
  }
  // Les marchands : niveau de la marchandise, offres (qualité et prix) et emplacements proposés.
  const SHOPS = {
    camp: {
      level: hero => heroLevel(hero),
      offers: () => [],
      slots: SLOTS,
      near: hero => nearMerchant(hero),
      intro:
        'Potions, repas de départ, sacs et pelle. Clic : acheter un · Maj + clic : cinq · clic droit : quantité.'
    },
    elfe: {
      level: () => 60,
      offers: () => [
        { rarity: 'Rare', price: 2500, source: 'elfe', origin: 'elfique' },
        { rarity: 'Épique', price: 7500, source: 'elfe', origin: 'elfique' }
      ],
      slots: SLOTS,
      near: hero => CANAAN_CITY.nearArmorer(hero),
      name: 'Thalion, l’armurier',
      place: 'Armurerie de Sylvaëlle',
      intro:
        '« Un équipement taillé par les elfes, de niveau 60. Choisis ta pièce, je m’occupe du reste. » Survole un objet pour le comparer, clique pour l’acheter.'
    }
  };
  // Marchand à portée du héros (l'armurier elfe d'abord : il compte aussi comme marchand pour vendre).
  const which = hero => (SHOPS.elfe.near(hero) ? 'elfe' : SHOPS.camp.near(hero) ? 'camp' : null);
  // Marchandise d'un héros chez un marchand : refaite quand il change de niveau ou que les prix changent.
  function shelf(hero, kind = which(hero) || 'camp') {
    const shop = SHOPS[kind],
      level = shop.level(hero),
      offers = shop.offers(hero),
      key = level + ':' + offers.map(o => o.price).join(',');
    let all = stocks.get(hero);
    if (!all) stocks.set(hero, (all = {}));
    let s = all[kind];
    if (!s || s.key !== key) {
      s = { key, items: [], offers: [] };
      for (const offer of offers) {
        for (const slot of shop.slots) (s.items.push(make(offer, level, slot)), s.offers.push(offer));
      }
      all[kind] = s;
    }
    return s;
  }
  const stock = (hero, kind) => shelf(hero, kind).items;

  // ---------------------------------------------------------------- Marchandise du marchand du camp
  // Chaque article : repère (« potion:vie », « meal:soupe », « bag:voyageur », « tool:pelle »), genre, prix en cuivre.
  const GOODS = [
    ...Object.entries(POTIONS).map(([id, po]) => ({
      key: 'potion:' + id,
      kind: 'potion',
      id,
      group: 'potion',
      price: po.price,
      level: po.level,
      max: 20
    })),
    ...VENDOR_MEALS.map(m => ({
      key: 'meal:' + m.recipe,
      kind: 'meal',
      id: m.recipe,
      group: 'meal',
      price: m.price,
      level: 1,
      max: 20
    })),
    ...Object.entries(BAGS).map(([id, b]) => ({
      key: 'bag:' + id,
      kind: 'bag',
      id,
      group: 'bag',
      price: b.price * COPPER_PER_GOLD,
      level: 1,
      max: 1
    })),
    {
      key: 'tool:pelle',
      kind: 'tool',
      id: 'pelle',
      group: 'tool',
      price: PROF_SHOVEL_PRICE * COPPER_PER_GOLD,
      level: 1,
      max: 1
    }
  ];
  const goodOf = key => GOODS.find(g => g.key === key) || null;
  // Nom, icône et couleur d'un article.
  function goodInfo(g) {
    if (g.kind === 'bag') {
      const b = BAGS[g.id];
      return {
        name: b.name,
        icon: '⟦bag_' + g.id + '⟧',
        color: '#d8a868',
        desc: tt('+{n} places dans l’inventaire. {m} emplacements de sac au plus.', {
          n: b.slots,
          m: BAG_SLOTS
        })
      };
    }
    const it = CANAAN_BAG.info({ kind: g.kind, id: g.id, q: 0, n: 1 });
    return { name: it.name, icon: it.icon, color: it.color, desc: it.desc };
  }
  // Acheter count exemplaires d'un article (l'hôte décide).
  function buyGood(hero, key, count = 1) {
    const g = goodOf(key);
    if (!g) return false;
    if (!SHOPS.camp.near(hero) || SHOPS.elfe.near(hero))
      return (say(hero, '🛍️ Va voir un marchand pour acheter.'), false);
    const n = Math.max(1, Math.min(g.max, Math.floor(count) || 1)),
      cost = g.price * n,
      name = goodInfo(g).name;
    if (g.kind === 'tool') return CANAAN_DIG.buy(hero);
    if (g.kind === 'bag') {
      const bags = cleanBags(hero.bags);
      if (bags.length >= BAG_SLOTS)
        return (say(hero, '🎒 ' + tt('Tes {n} emplacements de sac sont pleins.', { n: BAG_SLOTS })), false);
      if (!canaanPay(hero, cost))
        return (say(hero, '🪙 ' + tt('Il te faut {prix}.', { prix: canaanCoinsText(cost) })), false);
      hero.bags = [...bags, g.id];
      if (hero === game.hero) updateCapacity();
      hero.netBag = null;
      say(
        hero,
        '🎒 ' + tt('{nom} acheté : {n} places dans ton inventaire.', { nom: name, n: canaanBagLimit(hero) })
      );
      window.CANAAN_PERSISTENCE.requestSave();
      return true;
    }
    if (!CANAAN_BAG.room(hero, g.kind, g.id, 0, n))
      return (say(hero, '🎒 Inventaire plein : vends d’abord un objet.'), false);
    if (!canaanPay(hero, cost))
      return (say(hero, '🪙 ' + tt('Il te faut {prix}.', { prix: canaanCoinsText(cost) })), false);
    CANAAN_BAG.add(hero, g.kind, g.id, 0, n);
    say(hero, '🛍️ ' + name + ' ×' + n + ' · ' + canaanCoinsText(cost));
    window.CANAAN_PERSISTENCE.requestSave();
    return true;
  }

  // ---------------------------------------------------------------- Hôte : règles
  function buy(hero, index) {
    const kind = which(hero);
    if (!kind) return (say(hero, '🛍️ Va voir un marchand pour acheter.'), false);
    const s = shelf(hero, kind),
      item = s.items[index],
      offer = s.offers[index];
    if (!item) return false;
    if (canaanBagUsed(hero) >= canaanBagLimit(hero))
      return (say(hero, '🎒 Sac plein : vends d’abord un objet.'), false);
    const cost = offer.price;
    if (hero.player.gold < cost) return (say(hero, 'Or insuffisant (' + cost + ' or).'), false);
    hero.player.gold -= cost;
    hero.inventory.push(item);
    // Remplacé par un autre objet du même genre.
    s.items[index] = make(offer, SHOPS[kind].level(hero), item.slot, item.weaponType || null);
    hero.netBag = null;
    hero.netShop = null;
    say(hero, '🛍️ ' + gearDisplayName(item) + ' acheté (' + cost + ' or).');
    window.CANAAN_PERSISTENCE.requestSave();
    return true;
  }
  function sellStack(hero, text) {
    const p = CANAAN_BAG.parse(text);
    if (!p) return false;
    if (!CANAAN_BAG.sellable(p))
      return (say(hero, '🗝️ ' + CANAAN_BAG.info(p).name + ' : ne se vend pas.'), false);
    if (!nearMerchant(hero)) return (say(hero, '💰 Va voir un marchand pour vendre !'), false);
    if (!CANAAN_BAG.remove(hero, p.kind, p.id, p.q, p.n)) return false;
    const gold = CANAAN_BAG.price(p);
    hero.player.gold += gold;
    canaanAchieve(hero, 'sell', gold);
    say(hero, '💰 ' + CANAAN_BAG.info(p).name + ' ×' + p.n + ' vendu : +' + gold + ' or');
    if (hero === game.hero) recomputeStats();
    else recomputeHeroStats(hero);
    window.CANAAN_PERSISTENCE.requestSave();
    return true;
  }
  function handle(hero, action) {
    if (action.op === 'shop-buy') return buy(hero, action.index);
    if (action.op === 'shop-good') return buyGood(hero, action.good, action.count);
    if (action.op === 'sell-stack') return sellStack(hero, action.token);
    return false;
  }
  // Marchandise envoyée à un invité (quand elle change), seulement près d'un marchand.
  function view(hero) {
    const kind = which(hero);
    if (!kind) return null;
    const s = shelf(hero, kind);
    return { kind, items: s.items, prices: s.offers.map(o => o.price) };
  }

  // ---------------------------------------------------------------- Fenêtre (hôte ou invité)
  let remote = null;
  let merchant = null;
  const isOpen = () => modalOpen() && !!document.querySelector('#window .shop-panel');
  const myStock = () => (guest() ? remote : view(game.hero));
  function stockCell(item, i, price) {
    return (
      '<div class="shop-item">' +
      canaanGearTile(
        item,
        'data-tooltip-shop="' +
          i +
          '" data-action="shopBuy" data-index="' +
          i +
          '" title="Acheter ' +
          esc(gearDisplayName(item)) +
          '"',
        true
      ) +
      '<span class="shop-price' +
      (P.gold < price ? ' poor' : '') +
      '">🪙 ' +
      price +
      '</span></div>'
    );
  }
  // Case d'un article du marchand du camp : icône, nom, prix ; grisée au-dessus du niveau du héros ou hors de la
  // bourse ; un sac montre les emplacements déjà pris.
  function goodCell(g) {
    const it = goodInfo(g),
      wallet = canaanWallet(game.hero),
      owned =
        g.kind === 'bag'
          ? cleanBags(game.hero.bags).length >= BAG_SLOTS
          : g.kind === 'tool' && CANAAN_DIG.has(game.hero),
      low = clampLevel(game.hero.level) < g.level;
    return (
      '<div class="shop-item shop-good' +
      (owned || low ? ' off' : '') +
      '"><button type="button" class="bag-cell stack-cell" style="border-color:' +
      it.color +
      ';--rarity:' +
      it.color +
      '" data-action="shopGood" data-good="' +
      esc(g.key) +
      '" data-menu="good" data-tooltip-good="' +
      esc(g.key) +
      '"' +
      (owned ? ' disabled' : '') +
      '><span class="bag-icon">' +
      it.icon +
      '</span><span class="bag-name">' +
      esc(it.name) +
      '</span>' +
      (low ? '<span class="bag-ilvl too-high">' + g.level + '</span>' : '') +
      '</button><span class="shop-price' +
      (wallet < g.price ? ' poor' : '') +
      '">' +
      (owned ? '✓' : canaanCoinsHtml(g.price)) +
      '</span></div>'
    );
  }
  const GROUPS = [
    ['potion', '🧪', 'Potions'],
    ['meal', '⟦prof_cooking⟧', 'Repas de départ'],
    ['bag', '🎒', 'Sacs'],
    ['tool', '⟦tool_shovel⟧', 'Outils']
  ];
  function goodsHTML() {
    const bags = cleanBags(game.hero.bags).length;
    return GROUPS.map(([group, icon, title]) => {
      const cells = GOODS.filter(g => g.group === group).map(goodCell);
      return (
        '<h3 class="bag-subhead">' +
        icon +
        ' ' +
        esc(title) +
        (group === 'bag'
          ? ' <small>' + esc(tt('emplacements {n} / {m}', { n: bags, m: BAG_SLOTS })) + '</small>'
          : '') +
        '</h3><div class="modern-bag shop-stock">' +
        cells.join('') +
        '</div>'
      );
    }).join('');
  }
  // Survol d'un article : sa description et son prix.
  function showGoodTooltip(key, event) {
    const g = goodOf(key);
    if (!g) return hideGearTooltip();
    const it = goodInfo(g);
    gearTooltip.innerHTML =
      '<div class="tooltip-name skill-tip-head" style="color:' +
      it.color +
      '"><span class="skill-tip-icon">' +
      CANAAN_ICONS.html(it.icon) +
      '</span>' +
      esc(it.name) +
      '</div><div class="skill-tip-desc">' +
      esc(it.desc) +
      '</div><div class="skill-tip-meta">' +
      esc(tt('Prix')) +
      ' : ' +
      canaanCoinsHtml(g.price) +
      (g.level > 1 ? ' · ' + esc(tt('niveau {n}', { n: g.level })) : '') +
      '</div>';
    gearTooltip.style.display = 'block';
    moveGearTooltip(event);
  }
  // Inventaire du joueur dans la boutique : un clic vend (équipement ou pile) ; une pile qui ne se vend pas (clés,
  // gemmes, potions, pelle) reste visible, sans action de vente.
  function bagSide() {
    return canaanBagColumn(game.hero, {
      gearAttrs: (item, i) =>
        'data-tooltip-index="' +
        i +
        '" data-action="sellInventoryCell" data-index="' +
        i +
        '" data-item-id="' +
        esc(item.id) +
        '" data-menu="gear" title="Vendre ' +
        esc(gearDisplayName(item)) +
        ' pour ' +
        gearSellValue(item) +
        ' or"',
      stackAttrs: p =>
        CANAAN_BAG.sellable(p)
          ? 'data-action="shopSellStack" data-token="' +
            esc(CANAAN_BAG.token(p)) +
            '" data-menu="stack" title="Vendre pour ' +
            CANAAN_BAG.price(p) +
            ' or"'
          : 'title="Ne se vend pas"',
      hint: 'Clic : vendre · Clic droit : options',
      foot:
        canaanRefineTag() +
        '<button type="button" data-action="sellAllCommon">💰 Vendre les objets communs</button>' +
        canaanGoldTag()
    });
  }
  let shown = '';
  const signature = () =>
    JSON.stringify([
      myStock()?.kind,
      myStock()?.items?.map(i => i.id),
      game.hero.inventory.map(i => i.id),
      CANAAN_BAG.tiles(game.hero).map(p => CANAAN_BAG.token(p)),
      canaanWallet(game.hero),
      canaanBagLimit(game.hero),
      CANAAN_DIG.has(game.hero),
      game.hero.level,
      game.hero.refine
    ]);
  // Rayons de la marchandise : un par qualité et par prix (chez l'armurier elfe, Rare puis Épique).
  function shelvesHTML(s) {
    const groups = [];
    s.items.forEach((it, i) => {
      const last = groups.at(-1);
      if (last && last.rarity === it.rarity && last.price === s.prices[i])
        last.cells.push(stockCell(it, i, s.prices[i]));
      else groups.push({ rarity: it.rarity, price: s.prices[i], cells: [stockCell(it, i, s.prices[i])] });
    });
    return groups
      .map(
        g =>
          '<h3 class="bag-subhead" style="color:' +
          rarityInfo({ rarity: g.rarity }).color +
          '">' +
          esc(g.rarity) +
          ' <small>🪙 ' +
          g.price +
          ' · ' +
          g.cells.length +
          '</small></h3><div class="modern-bag shop-stock">' +
          g.cells.join('') +
          '</div>'
      )
      .join('');
  }
  // Fenêtre au modèle du sac (taille md) : la marchandise et les services à gauche, le sac à droite.
  function render() {
    if (!isOpen()) return;
    const s = myStock(),
      shop = SHOPS[s?.kind] || SHOPS.camp,
      elfe = s?.kind === 'elfe';
    shown = signature();
    const name = shop.name || merchant?.name || 'Marchand',
      place = shop.place || merchant?.village || CANAAN_CAMP.name;
    const stock = s
      ? elfe
        ? shelvesHTML(s)
        : goodsHTML()
      : '<p class="muted">Approche-toi du marchand pour voir sa marchandise.</p>';
    modernPanel(
      rpgHeader((elfe ? '🏹 ' : '🛍️ ') + esc(name) + ' <small>' + esc(place) + '</small>') +
        '<div class="shop-panel shop-columns npc-panel" data-panel-size="md">' +
        canaanNpcColumn(
          '',
          '⚔️ Marchandise <small>' + (s ? (elfe ? s.items.length : GOODS.length) : 0) + '</small>',
          s ? esc(shop.intro) : '',
          stock,
          'npc-stock',
          elfe
            ? '<span class="muted">Clic : acheter · Survol : comparer</span>'
            : '<span class="muted" title="L’équipement vient des coffres de fin de donjon et de raid ; les monstres lâchent des trésors à vendre et des gemmes de raffinement.">Clic : acheter · Maj + clic : ×5</span>'
        ) +
        bagSide() +
        '</div>'
    );
  }
  function open(n) {
    merchant = n || merchant;
    hideGearTooltip();
    showPanel('<div class="shop-panel"></div>');
    render();
  }
  // Survol d'un objet de la marchandise : ses statistiques et la comparaison avec l'objet porté.
  function showTooltip(index, event) {
    const item = myStock()?.items?.[index];
    if (!item) return hideGearTooltip();
    gearTooltip.innerHTML =
      window.CANAAN_STATS_VIEW.tooltip(item) +
      (wornAgainst(item) ? gearComparison(item, wornAgainst(item)) : '');
    gearTooltip.style.display = 'block';
    moveGearTooltip(event);
  }
  const act = action => {
    hideGearTooltip();
    if (guest()) return CANAAN_NET.requestAction(action);
    const done = handle(game.hero, action);
    render();
    return done;
  };
  // Mise à jour quand le sac, l'or ou la marchandise changent (réponse de l'hôte pour un invité).
  setInterval(() => {
    if (started && isOpen() && signature() !== shown) render();
  }, 250);
  // Nouveau rendu après une vente d'équipement (sellBagIndex).
  window.CANAAN_SHOP = Object.freeze({
    stock,
    buy,
    sellStack,
    handle,
    view,
    open,
    render,
    isOpen,
    showTooltip,
    applyRemote(v) {
      remote =
        v && Array.isArray(v.items) && Array.isArray(v.prices) && SHOPS[v.kind] && v.items.every(isGearItem)
          ? { kind: v.kind, items: v.items, prices: v.prices }
          : null;
      render();
    },
    buyAt: index => act({ op: 'shop-buy', index }),
    GOODS,
    goodOf,
    goodInfo,
    buyGood,
    showGoodTooltip,
    buyGoodMine: (key, count = 1) => act({ op: 'shop-good', good: String(key), count }),
    sellToken: text => act({ op: 'sell-stack', token: text })
  });
})();
