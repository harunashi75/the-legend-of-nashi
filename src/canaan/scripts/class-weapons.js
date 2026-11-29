// Armes de classe : chaque classe a la sienne (shared/data/classes.js, weapon), au niveau du héros (summons.js,
// syncPact). Le Grimoire et la Grande hache sont des Reliques ; les armes des autres classes montent de qualité par
// raffinement, comme dans les grands MMO : Commun au départ, puis chaque marche (CLASS_WEAPON_UPGRADES) demande un
// niveau, des points de raffinement et de l'or, et ne réussit qu'avec une chance. Un échec consomme le coût ; l'arme
// garde sa qualité.
// Le raffinement s'ouvre depuis la fiche (C) : clic droit sur l'arme → Raffiner, un petit panneau donne la chance de
// réussite et le coût. Les points de raffinement viennent de la conversion de l'équipement et des gemmes (salvage.js).
// Sauvegardé avec chaque héros : hero.weaponTiers (rang gagné par classe). Les anciennes essences des boss d'une
// sauvegarde sont converties une fois en points de raffinement.
// L'hôte décide (tirage compris) : un invité demande le raffinement (action weapon-upgrade) et reçoit son état avec
// son inventaire.
(() => {
  'use strict';
  const esc = s =>
    String(s).replace(
      /[&<>"']/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const say = (hero, text) =>
    hero === game.hero || typeof canaanLootNotice !== 'function' ? toast(text) : canaanLootNotice(hero, text);
  const pct = chance => Math.round(chance * 100) + ' %';
  // État de l'arme de la classe du héros : qualité, prochaine marche et ce qui manque.
  function status(hero = game.hero) {
    const c = classById(hero.classe?.id);
    if (!c) return null;
    if (c.relic) return { classId: c.id, relic: true, tier: -1, next: null, missing: [] };
    const tier = CANAAN_SUMMONS.tierOf(hero, c.id),
      next = nextWeaponUpgrade(tier),
      missing = [];
    if (next) {
      const points = CANAAN_REFINE.points(hero);
      if (clampLevel(hero.level) < next.level) missing.push(tt('niveau {n}', { n: next.level }));
      if (points < next.points)
        missing.push(tt('{n} points de raffinement', { n: (next.points - points).toLocaleString('fr-FR') }));
      if ((hero.player.gold || 0) < next.gold)
        missing.push(tt('{n} or', { n: (next.gold - (hero.player.gold || 0)).toLocaleString('fr-FR') }));
    }
    return { classId: c.id, relic: false, tier, next, missing };
  }
  // Raffine l'arme de la classe (l'hôte décide et tire la réussite). Renvoie true si la tentative a eu lieu (réussie
  // ou non), false si elle était impossible. rng : tirage de la réussite (tests).
  function upgrade(hero = game.hero, rng = Math.random) {
    const st = status(hero);
    if (!st || st.relic || !st.next) return false;
    if (game.world.instance?.arena) {
      say(hero, '🔒 ' + tt('L’équipement se prépare avant d’entrer dans l’Arène.'));
      return false;
    }
    if (CANAAN_ARTEFACTS.inCombat(hero)) {
      say(hero, tt('Impossible de raffiner ton arme en combat.'));
      return false;
    }
    if (st.missing.length) {
      say(hero, '🔒 ' + tt('Il te manque : {liste}.', { liste: st.missing.join(', ') }));
      return false;
    }
    // Le coût est payé, que la tentative réussisse ou non.
    CANAAN_REFINE.spend(hero, st.next.points);
    hero.player.gold -= st.next.gold;
    const p = hero.player,
      quality = GEAR_RARITIES[st.next.tier];
    hero.lastRefine = { ok: false, tier: st.next.tier, at: Date.now() };
    if (rng() >= st.next.chance) {
      burst(p.x, p.y - 20, '#8a7a9a', 18);
      if (hero === game.hero) CANAAN_SOUND.cue('wrong');
      say(
        hero,
        '💔 ' +
          tt('Le raffinement a échoué : ton arme reste {q}. Le coût est perdu.', {
            q: tt(GEAR_RARITIES[st.tier].name)
          })
      );
      window.CANAAN_PERSISTENCE.requestSave();
      hero.netBag = null;
      return true;
    }
    hero.lastRefine.ok = true;
    CANAAN_SUMMONS.tiersOf(hero)[st.classId] = st.next.tier;
    CANAAN_SUMMONS.syncPact(hero);
    if (hero === game.hero) recomputeStats();
    else recomputeHeroStats(hero);
    burst(p.x, p.y - 20, quality.color, 40);
    CANAAN_SKILLS.fx('ring', p.x, p.y, 0, 90, 0, quality.color, 0.7);
    if (hero === game.hero) CANAAN_SOUND.cue('levelup');
    say(hero, '✨ ' + tt('Raffinement réussi : ton arme devient {q} !', { q: tt(quality.name) }));
    canaanAchieve(hero, 'weapon-tier', st.next.tier);
    hero.netBag = null;
    window.CANAAN_PERSISTENCE.requestSave();
    return true;
  }

  // ---------------------------------------------------------------- Panneau de raffinement (fiche C)
  let open = false;
  const isOpen = () => open && modalOpen() && !!document.querySelector('#window .refine-panel');
  function panelHtml(hero = game.hero) {
    const item = hero.equipment?.weapon,
      st = status(hero);
    if (!st || !isBoundItem(item))
      return '<p class="muted">' + esc(tt('Aucune arme de classe à raffiner.')) + '</p>';
    const r = rarityInfo(item),
      points = CANAAN_REFINE.points(hero);
    let html =
      '<div class="class-weapon refine-weapon" style="--weapon-color:' +
      r.color +
      '"><div class="class-weapon-head">' +
      weaponIcon(item) +
      '<div><strong style="color:' +
      r.color +
      '">' +
      esc(tt(gearDisplayName(item))) +
      '</strong><small>' +
      esc(tt(r.name)) +
      ' · ' +
      esc(tt('niveau {n}', { n: itemLevel(item) })) +
      '</small></div></div>';
    if (st.relic)
      return (
        html +
        '<p class="class-weapon-note">' +
        esc(tt('Arme Relique : elle grandit avec toi, de Rare au niveau 1 à Légendaire au niveau 60.')) +
        '</p></div>'
      );
    // Échelle des qualités : celles atteintes en couleur, la suivante en pointillé.
    html += '<div class="class-weapon-ladder">';
    GEAR_RARITIES.forEach((q, i) => {
      html +=
        '<span class="rung' +
        (i <= st.tier ? ' done' : i === st.tier + 1 ? ' next' : '') +
        '" style="--rung:' +
        q.color +
        '" title="' +
        esc(tt(q.name)) +
        '">' +
        esc(tt(q.name)) +
        '</span>';
    });
    html += '</div>';
    if (!st.next)
      return html + '<p class="class-weapon-note">✨ ' + esc(tt('Qualité maximale atteinte.')) + '</p></div>';
    const n = st.next,
      ready = !st.missing.length,
      nextQ = GEAR_RARITIES[n.tier],
      last = hero.lastRefine && Date.now() - hero.lastRefine.at < 8000 ? hero.lastRefine : null;
    html +=
      '<div class="refine-odds"><span>' +
      esc(tt('Vers')) +
      ' <b style="color:' +
      nextQ.color +
      '">' +
      esc(tt(nextQ.name)) +
      '</b></span><span class="refine-chance" title="' +
      esc(tt('Chance de réussite')) +
      '">' +
      pct(n.chance) +
      '</span></div>' +
      '<ul class="refine-cost">' +
      '<li class="' +
      (points >= n.points ? 'ok' : 'short') +
      '">⟦refine_points⟧ ' +
      esc(tt('{n} points de raffinement', { n: n.points.toLocaleString('fr-FR') })) +
      ' <small>(' +
      esc(tt('tu en as {n}', { n: points.toLocaleString('fr-FR') })) +
      ')</small></li>' +
      '<li class="' +
      ((hero.player.gold || 0) >= n.gold ? 'ok' : 'short') +
      '">' +
      canaanCoinsHtml(n.gold * COPPER_PER_GOLD) +
      ' <small>(' +
      esc(tt('tu en as {n} or', { n: Math.floor(hero.player.gold || 0).toLocaleString('fr-FR') })) +
      ')</small></li>' +
      '<li class="' +
      (clampLevel(hero.level) >= n.level ? 'ok' : 'short') +
      '">' +
      esc(tt('Niveau {n} requis', { n: n.level })) +
      '</li></ul>' +
      (last
        ? '<p class="refine-result ' +
          (last.ok ? 'ok' : 'fail') +
          '">' +
          esc(
            last.ok
              ? tt('Raffinement réussi : ton arme devient {q} !', { q: tt(GEAR_RARITIES[last.tier].name) })
              : tt('Échec : le coût est perdu, l’arme garde sa qualité.')
          ) +
          '</p>'
        : '') +
      '<p class="class-weapon-hint">' +
      esc(tt('En cas d’échec, les points et l’or sont perdus ; l’arme garde sa qualité.')) +
      '</p>' +
      '<button type="button" class="class-weapon-up" ' +
      (ready ? 'data-action="upgradeClassWeapon"' : 'disabled') +
      '>' +
      (ready
        ? '⚒️ ' + esc(tt('Raffiner ({n})', { n: pct(n.chance) }))
        : '🔒 ' + esc(tt('Il te manque : {liste}.', { liste: st.missing.join(', ') }))) +
      '</button>';
    return html + '</div>';
  }
  let shown = '';
  const signature = () =>
    JSON.stringify([
      game.hero.equipment?.weapon?.rarity,
      game.hero.equipment?.weapon?.level,
      CANAAN_REFINE.points(game.hero),
      Math.floor(game.hero.player.gold || 0),
      game.hero.level,
      game.hero.lastRefine?.at
    ]);
  function render() {
    if (!isOpen()) return;
    shown = signature();
    modernPanel(
      rpgHeader('⚒️ ' + esc(tt('Raffiner l’arme'))) +
        '<div class="refine-panel panel-scroll">' +
        panelHtml(game.hero) +
        '<div class="refine-foot"><button type="button" data-action="renderCharacter">' +
        esc(tt('Retour à la fiche')) +
        '</button></div></div>'
    );
  }
  function openPanel() {
    hideGearTooltip();
    open = true;
    showPanel('<div class="refine-panel"></div>');
    render();
  }
  // Réponse de l'hôte (invité, à la réception de son inventaire) ou tirage local : le panneau se met à jour.
  const refresh = () => {
    if (isOpen() && signature() !== shown) render();
  };
  // Bouton du panneau : un invité demande à l'hôte.
  window.upgradeClassWeapon = function () {
    if (game.mode === 'guest') {
      game.hero.lastRefine = null;
      return CANAAN_NET.requestAction({ op: 'weapon-upgrade' });
    }
    upgrade(game.hero);
    render();
  };
  // Raffinement possible pour le héros affiché (arme de classe non Relique, pas encore Mythique).
  const canRefine = (hero = game.hero) => {
    const st = status(hero);
    return !!st && !st.relic && isBoundItem(hero.equipment?.weapon);
  };

  // ---------------------------------------------------------------- Sauvegarde
  // Rangs gagnés. Ancienne sauvegarde : ses essences sont converties en points de raffinement, et une arme d'un héros
  // de niveau 10 ou plus garde au moins Peu commun (qu'elle recevait d'office).
  const exportState = hero => ({ tiers: { ...CANAAN_SUMMONS.tiersOf(hero) } });
  function importState(hero, raw) {
    const d = raw && typeof raw === 'object' ? raw : {};
    hero.weaponTiers = d.tiers && typeof d.tiers === 'object' ? { ...d.tiers } : {};
    const tiers = CANAAN_SUMMONS.tiersOf(hero);
    if (d.essences && typeof d.essences === 'object') {
      let points = 0;
      for (const [k, value] of Object.entries(LEGACY_ESSENCE_POINTS)) {
        const n = Math.floor(Number(d.essences[k]) || 0);
        if (n > 0) points += Math.min(9999, n) * value;
      }
      if (points) hero.legacyRefine = (hero.legacyRefine || 0) + points;
      if (clampLevel(hero.level) >= 10)
        for (const c of CLASSES) if (!c.relic && !(tiers[c.id] >= 1)) tiers[c.id] = 1;
    }
  }
  window.CANAAN_CLASS_WEAPON = Object.freeze({
    status,
    upgrade,
    canRefine,
    panelHtml,
    open: openPanel,
    render,
    refresh,
    isOpen,
    export: exportState,
    import: importState
  });
})();
