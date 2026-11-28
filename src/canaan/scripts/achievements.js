// Succès (touche Y) : quatre-vingt-seize succès en cinq catégories, avec leur récompense (or, expérience, équipement,
// repas, titres), et le bestiaire (onglet des Collections, touche V) : monstres du monde, créatures des donjons,
// boss mondiaux, boss de donjon et de raid, boss de l'Arène, chacun découvert (vu de près) puis vaincu.
// Chaque héros a son carnet (hero.succes : { done, s, sets, best, title }), sauvegardé avec lui. L'hôte décide :
// il compte les exploits de tout le groupe (événements du jeu et relevé chaque seconde), donne les récompenses et
// envoie à chaque invité son carnet dans son message privé ; l'invité choisit son titre (action ach-title).
(() => {
  'use strict';
  const esc = text => safeGearText(text);
  const guest = () => game.mode === 'guest';
  const SET_KEYS = ['biomes', 'visited', 'cleared', 'recipes', 'classes'];
  const fresh = () => ({ done: {}, s: {}, sets: {}, best: {}, title: '' });
  const stateOf = hero => (hero.succes ||= fresh());
  const num = v => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0);
  const S = key => h => num(stateOf(h).s[key]);
  const SET = key => h => (stateOf(h).sets[key] || []).length;
  const add = (st, key, n = 1) => (st.s[key] = num(st.s[key]) + n);
  const addSet = (st, key, v) => {
    const list = (st.sets[key] ||= []);
    if (!list.includes(v)) list.push(v);
  };
  const lvl = h => clampLevel(h.level);
  const profOf = h => CANAAN_PROF.profOf(h);
  const codex = h => profOf(h).codex || {};
  const ARMOR = ['helm', 'shoulders', 'armor', 'gloves', 'boots', 'neck', 'ring', 'ring2', 'weapon'];
  const worn = h => ARMOR.map(slot => h.equipment?.[slot]).filter(Boolean);
  const allItems = h =>
    [...(h.inventory || []), ...Object.values(h.equipment || {}), ...((h.bank && h.bank.items) || [])].filter(
      Boolean
    );
  const rank = it => GEAR_RARITIES.findIndex(r => r.name === rarityInfo(it).name);
  const killed = (h, key) => (stateOf(h).best[key]?.[1] || 0) > 0;
  // Artéfacts de l'Arène : nombre possédés, nombre au rang maximum.
  const artefactRanks = h => Object.values(h.artefacts?.ranks || {}).map(artefactRank);
  const artefactCount = h => artefactRanks(h).filter(r => r > 0).length;
  const artefactsAtMax = h => artefactRanks(h).filter(r => r >= ARTEFACT_MAX_RANK).length;
  const talentsFull = cls => h =>
    h.classe?.id === cls && (h.classe.talents || []).length >= TALENT_SLOT_LEVELS.length ? 1 : 0;
  // Armes de classe (pas les formes, comme le félin du Druide) avec au moins 50 victoires.
  const weaponKills = h =>
    Object.keys(WEAPON_DEFINITIONS).filter(
      t => !WEAPON_DEFINITIONS[t].form && num(stateOf(h).s['w_' + t]) >= 50
    ).length;

  // ---------------------------------------------------------------- Bestiaire
  let beasts = null;
  function catalog() {
    if (beasts) return beasts;
    const out = [],
      seen = new Set(),
      push = b => {
        if (seen.has(b.key)) return;
        seen.add(b.key);
        out.push(b);
      };
    // Seules les espèces qui apparaissent vraiment : celles d'une région de l'île, et toutes celles des Tréfonds.
    const roaming = new Set(ZONES.flatMap(z => z.mobs || []));
    for (const t of canaanMobTypes().filter(t => t.under !== undefined || roaming.has(t.name)))
      push({
        key: 'm:' + t.name,
        group: t.under === undefined ? 'mob' : 'under',
        name: t.name,
        where:
          (t.under === undefined ? 'Monde ouvert' : 'Tréfonds · ' + CANAAN_UNDER.BIOMES[t.under].name) +
          ' · élite : ' +
          t.elite,
        look: { t: t.name, mobColor: t.color }
      });
    instances.forEach((d, i) =>
      CANAAN_DUNGEON_MOBS(i).forEach(m =>
        push({
          key: 'd:' + m.name,
          group: 'dungeon',
          name: m.name,
          where: d.name,
          look: { t: m.name, look: m.look, pal: m.pal, lookOpts: m }
        })
      )
    );
    // Boss mondiaux de l'île, extensions présentes comprises.
    for (const b of WORLD_BOSSES)
      push({
        key: 'w:' + b.id,
        group: 'world',
        name: b.name,
        where: 'Boss mondial · niveau ' + b.level,
        look: { t: b.name, worldBoss: true, worldBossId: b.id, mobColor: b.color }
      });
    for (const b of CANAAN_UNDER.BOSSES)
      push({
        key: 'w:' + b.id,
        group: 'world',
        name: b.name,
        where: 'Boss des Tréfonds · à ton niveau',
        look: { t: b.name, look: b.look, pal: b.pal, lookOpts: b.opts }
      });
    instances.forEach((d, i) =>
      (d.bosses || [d.boss]).forEach((name, k) => {
        const looks = CANAAN_DUNGEON_BOSS_LOOKS(i),
          look = looks[k] || looks[0] || {};
        push({
          key: 'b:' + name,
          group: 'boss',
          name,
          where: (d.raid ? 'Raid · ' : 'Donjon · ') + d.name,
          look: { t: name, look: look.look, pal: look.pal, lookOpts: look, boss: true, mobColor: d.color }
        });
      })
    );
    // Boss cachés, derrière les passages secrets des donjons et des raids.
    instances.forEach((d, i) =>
      (d.secrets || []).forEach((name, k) => {
        const look = CANAAN_DUNGEON_SECRET_LOOKS(i)[k] || {};
        push({
          key: 'b:' + name,
          group: 'boss',
          name,
          where: 'Boss caché · ' + d.name,
          look: { t: name, look: look.look, pal: look.pal, lookOpts: look, boss: true, mobColor: d.color }
        });
      })
    );
    ARENA_BOSSES.forEach((b, k) =>
      push({
        key: 'a:' + b.name,
        group: 'arena',
        name: b.name,
        where: 'Arène des Épreuves · vague ' + (k + 1),
        look: { t: b.name, look: b.look, pal: b.pal, lookOpts: b.opts || {} }
      })
    );
    beasts = out;
    return out;
  }
  const beastKeys = () => new Set(catalog().map(b => b.key));
  // Repère d'un monstre dans le bestiaire (les clones de l'Arène et les inconnus ne comptent pas).
  function beastKey(m) {
    if (!m || m.arenaClone) return null;
    const key = m.arenaBoss
      ? 'a:' + m.t
      : m.worldBoss
        ? 'w:' + m.worldBossId
        : m.boss
          ? 'b:' + m.t
          : 'm:' + m.t;
    if (beastKeys().has(key)) return key;
    return beastKeys().has('d:' + m.t) ? 'd:' + m.t : null;
  }
  const bestiary = h =>
    catalog().filter(b => b.group === 'mob' || b.group === 'dungeon' || b.group === 'under');

  // ---------------------------------------------------------------- Catalogue des succès
  // Catalogue (textes, objectifs, récompenses, points) : shared/data/achievements.js. Ici, ce que le jeu compte
  // pour chacun : sa progression (val), et les objectifs qui dépendent de la partie.
  const CATS = ACHIEVEMENT_CATEGORIES;
  const GOALS = {
    e7: () => hiddenChestSpots.length,
    d18: () => bestiary().length
  };
  const VALUES = {
    // Combat & armes
    c1: h => Math.max(S('kills')(h), h.kills || 0),
    c2: h => Math.max(S('kills')(h), h.kills || 0),
    c3: h => Math.max(S('kills')(h), h.kills || 0),
    c4: h => Math.max(S('kills')(h), h.kills || 0),
    c5: S('elites'),
    c6: S('elites'),
    c7: S('crits'),
    c8: S('maxHit'),
    c9: S('maxHit'),
    c10: S('dodges'),
    c11: S('skills'),
    c12: S('specials'),
    c13: weaponKills,
    c19: S('phoenix'),
    c20: S('fastWb'),
    // Exploration & aventure
    e1: S('leftCamp'),
    e2: S('dist'),
    e3: S('dist'),
    e4: SET('biomes'),
    e5: h => Math.max(S('chests')(h), h === game.hero ? game.world.openedChests.length : 0),
    e6: h => Math.max(S('chests')(h), h === game.hero ? game.world.openedChests.length : 0),
    e7: h => Math.max(S('chests')(h), h === game.hero ? game.world.openedChests.length : 0),
    e8: SET('visited'),
    e9: SET('visited'),
    e10: h => ((stateOf(h).sets.visited || []).includes(4) ? 1 : 0),
    e11: h => ((stateOf(h).sets.visited || []).includes(7) ? 1 : 0),
    e12: S('highZone'),
    e13: S('reckless'),
    e14: S('deaths'),
    e15: S('deaths'),
    e16: h => WORLD_BOSS_DEFS.filter(b => stateOf(h).best['w:' + b.id]?.[0]).length,
    e17: h => Object.keys(h.quetes?.done || {}).length,
    e18: h => Object.keys(h.quetes?.done || {}).length,
    e19: h => Object.keys(h.quetes?.done || {}).length,
    e20: h => (h.quetes?.flags?.title ? 1 : 0),
    // Économie & métiers
    p1: S('goldEarned'),
    p2: S('goldEarned'),
    p3: h => canaanBagLimit(h),
    p4: h =>
      Math.max(
        ...['fishing', 'cooking', 'hunting', 'herbalism', 'leatherworking'].map(k => profOf(h)[k]?.level || 1)
      ),
    p5: S('sold'),
    p6: h => CANAAN_BANK.used(h),
    p9: S('herbs'),
    p10: S('herbRare'),
    p11: SET('recipes'),
    p12: SET('recipes'),
    p13: S('mealMythic'),
    p14: h =>
      Math.max(
        S('fish')(h),
        Object.keys(CANAAN_PROF.FISH).reduce((n, k) => n + (codex(h)[k]?.n || 0), 0)
      ),
    p15: h => (codex(h).espadon || codex(h).lune ? 1 : 0),
    p16: h => Object.keys(CANAAN_PROF.FISH).filter(k => codex(h)[k]).length,
    p19: h =>
      Math.max(
        S('hunts')(h),
        Object.keys(CANAAN_PROF.GAME).reduce((n, k) => n + (codex(h)[k]?.n || 0), 0)
      ),
    p20: S('trades'),
    // Magie, artéfacts & progression
    m1: lvl,
    m2: lvl,
    m3: lvl,
    m4: h => (h.artefacts?.equipped || []).filter(Boolean).length,
    m5: artefactCount,
    m6: artefactCount,
    m7: h => artefactsAtMax(h),
    m8: h => (h.artefacts?.equipped || []).filter(Boolean).length,
    m9: h => artefactsAtMax(h),
    m10: S('phoenixBoss'),
    m11: h => (h.classe?.id ? 1 : 0),
    m12: talentsFull('druide'),
    m13: talentsFull('paladin'),
    m14: talentsFull('assassin'),
    m15: talentsFull('elementaliste'),
    m16: SET('classes'),
    m17: h => (allItems(h).some(it => rank(it) >= 4) ? 1 : 0),
    m18: h => (allItems(h).some(it => rank(it) >= 5) ? 1 : 0),
    m19: h => worn(h).filter(it => rank(it) >= 3).length,
    m20: h => worn(h).filter(it => rank(it) >= 5).length,
    // Défis & Arène
    d1: h => h.arena?.attempts || 0,
    d2: h => h.arena?.best || 0,
    d3: h => (h.arena?.completed ? 1 : 0),
    d4: S('raid4h'),
    d5: h => (killed(h, 'b:L’Avatar du Jugement') ? 1 : 0),
    d6: h => WORLD_BOSS_DEFS.filter(b => killed(h, 'w:' + b.id)).length,
    d7: h => WORLD_BOSS_DEFS.filter(b => killed(h, 'w:' + b.id)).length,
    d8: h => (killed(h, 'b:Pyrrhax, Wyrm d’Écaille-Ardente') ? 1 : 0),
    d9: h => (killed(h, 'b:Le Roi Sanglant') ? 1 : 0),
    d10: h => (killed(h, 'b:Le Dévoreur Stellaire') ? 1 : 0),
    d11: S('fastAvatar'),
    d12: S('solo'),
    d13: S('lowBoss'),
    d14: S('fastClear'),
    d15: h =>
      (stateOf(h).sets.cleared || []).filter(i => instances[i] && !instances[i].raid && !instances[i].under)
        .length,
    d16: h => (stateOf(h).sets.cleared || []).filter(i => instances[i]?.raid).length,
    d17: S('hurt'),
    d18: h => bestiary().filter(b => killed(h, b.key)).length,
    d19: h => Object.keys(stateOf(h).done).filter(id => BY_ID[id] && id !== 'd19' && id !== 'd20').length,
    d20: h => Object.keys(stateOf(h).done).filter(id => BY_ID[id] && id !== 'd20').length
  };
  const LIST = ACHIEVEMENTS.map(a => ({
    ...a,
    goal: GOALS[a.id] || a.goal,
    val: a.weapon ? S('w_' + a.weapon) : VALUES[a.id]
  }));
  const BY_ID = Object.fromEntries(LIST.map(a => [a.id, a]));
  const goalOf = a => (typeof a.goal === 'function' ? a.goal() : a.goal);
  const progress = (h, a) => {
    try {
      return Math.min(goalOf(a), Math.floor(num(a.val(h))));
    } catch {
      return 0;
    }
  };
  const points = h => Object.keys(stateOf(h).done).reduce((n, id) => n + (BY_ID[id]?.pts || 0), 0);
  const TITLES = LIST.filter(a => a.reward.title);
  function titleOf(hero) {
    if (!hero) return '';
    if (guest() && hero !== game.hero) return hero.achTitle || '';
    const st = stateOf(hero),
      a = BY_ID[st.title];
    return a && a.reward.title && st.done[a.id] ? a.reward.title : '';
  }
  const auraOf = hero => (guest() && hero !== game.hero ? !!hero.achAura : !!stateOf(hero).done.d20);

  // ---------------------------------------------------------------- Récompenses
  function rewardText(r) {
    const out = [];
    if (r.title) out.push('Titre « ' + r.title + ' »');
    if (r.aura) out.push('aura dorée');
    if (r.gear) out.push('un objet ' + r.gear + ' de ton niveau');
    if (r.stack)
      out.push(
        r.stack[3] +
          ' × ' +
          CANAAN_BAG.info({ kind: r.stack[0], id: r.stack[1], q: r.stack[2], n: r.stack[3] }).name
      );
    if (r.exp) out.push(Math.round(r.exp * 100) + ' % d’un niveau d’XP');
    if (r.gold) out.push(r.gold + ' or');
    return out.join(' · ');
  }
  function grant(hero, a) {
    const r = a.reward,
      p = hero.player;
    if (r.gold) p.gold += r.gold;
    if (r.exp) canaanGrantXp(hero, Math.round(levelXpShare(lvl(hero)) * r.exp));
    // Objet de récompense : de ton niveau (pas celui de l'instance), annoncé comme récompense de succès.
    if (r.gear) {
      const item = giveGear(lvl(hero), 'normal', r.gear, hero);
      if (item) {
        item.origin = 'succès';
        canaanLootNotice(
          hero,
          '🏆 Récompense du succès « ' +
            a.name +
            ' » : objet ' +
            r.gear +
            ' de ton niveau (' +
            lvl(hero) +
            ').'
        );
      }
    }
    if (r.stack) {
      const [kind, id, q, n] = r.stack;
      if (CANAAN_BAG.room(hero, kind, id, q, n)) CANAAN_BAG.add(hero, kind, id, q, n);
      else p.gold += CANAAN_BAG.price({ kind, id, q, n });
    }
    hero.netBag = null;
  }

  // ---------------------------------------------------------------- Hôte : événements du jeu
  const BOSSY = m => m.boss || m.worldBoss || m.arenaBoss;
  // Héros qui partagent une victoire sur un boss : tous ceux de l'instance, ou ceux qui sont tout près dehors.
  const sharers = (m, killer) =>
    game.world.instance
      ? game.heroes.filter(h => !h.away)
      : game.heroes.filter(
          h => h === killer || (!h.away && Math.hypot(h.player.x - m.x, h.player.y - m.y) < 18 * TS)
        );
  function onKill(hero, m) {
    if (!m || m.arenaClone) return;
    const key = beastKey(m),
      list = BOSSY(m) ? sharers(m, hero) : [hero];
    for (const h of list) {
      const st = stateOf(h);
      if (key) {
        const b = (st.best[key] ||= [1, 0, 0]);
        b[0] = 1;
        b[1]++;
        if (m.elite) b[2]++;
      }
      if (h !== hero && !BOSSY(m)) continue;
      add(st, 'kills');
      if (m.elite) add(st, 'elites');
      const p = h.player;
      if (BOSSY(m) && !p.dead && p.hp / Math.max(1, p.mhp) < 0.05) st.s.lowBoss = 1;
      const secs = Number.isFinite(m._achHit) ? (time - m._achHit) / 60 : Infinity;
      if (m.worldBoss && secs < 30) st.s.fastWb = 1;
      if (m.boss && m.t === 'L’Avatar du Jugement' && secs < 180) st.s.fastAvatar = 1;
    }
    const type = hero.equipment?.weapon?.weaponType;
    if (type && Object.hasOwn(WEAPON_DEFINITIONS, type)) add(stateOf(hero), 'w_' + type);
  }
  function onClear(hero, index) {
    const st = stateOf(hero),
      inst = game.world.instance;
    addSet(st, 'cleared', index);
    if (!inst) return;
    if (index === 9 && inst.difficulty === 'heroic') st.s.raid4h = 1;
    if ((inst.group || 1) === 1 && !hero._achRunDied) st.s.solo = 1;
    if (Number.isFinite(inst._achStart) && (time - inst._achStart) / 60 < 300) st.s.fastClear = 1;
  }
  // Point d'entrée des événements (hôte ou partie solo ; un invité ne compte rien lui-même).
  function event(hero, type, a, b, c) {
    if (guest() || !hero || !hero.player) return;
    CANAAN_QUESTS.event(hero, type, a);
    const st = stateOf(hero);
    switch (type) {
      case 'kill':
        return onKill(hero, a);
      case 'hit':
        if (a && !Number.isFinite(a._achHit)) a._achHit = time;
        st.s.maxHit = Math.max(num(st.s.maxHit), Math.round(num(b)));
        if (c) add(st, 'crits');
        return;
      case 'hurt':
        return add(st, 'hurt', num(a));
      case 'dodge':
        return add(st, 'dodges');
      case 'skill':
        return add(st, 'skills');
      case 'special':
        return add(st, 'specials');
      case 'fish':
        return add(st, 'fish');
      case 'hunt':
        return add(st, 'hunts');
      case 'gather':
        add(st, 'herbs', num(c) || 1);
        if (b === 'aloes' || b === 'lys') st.s.herbRare = 1;
        return;
      case 'cook':
        addSet(st, 'recipes', a);
        if (b >= 5) st.s.mealMythic = 1;
        return;
      case 'chest':
        return add(st, 'chests');
      case 'clear':
        return onClear(hero, a);
      case 'phoenix':
        add(st, 'phoenix');
        if (
          game.world.monsters.some(
            m => BOSSY(m) && m.hp > 0 && Math.hypot(m.x - hero.player.x, m.y - hero.player.y) < 700
          )
        )
          st.s.phoenixBoss = 1;
        return;
      case 'trade':
        return add(st, 'trades');
      case 'sell':
        return add(st, 'sold', num(a));
    }
  }

  // ---------------------------------------------------------------- Hôte : relevé chaque seconde et déblocage
  function sample(hero) {
    const st = stateOf(hero),
      p = hero.player,
      inst = game.world.instance;
    // Or gagné : toutes les hausses de la bourse.
    if (Number.isFinite(hero._achGold) && p.gold > hero._achGold)
      add(st, 'goldEarned', p.gold - hero._achGold);
    hero._achGold = p.gold;
    // Distance à pied dans le monde ouvert (une case = 1 m ; les téléportations ne comptent pas).
    if (!inst && !hero.away && hero._achPos) {
      const d = Math.hypot(p.x - hero._achPos.x, p.y - hero._achPos.y);
      if (d < 20 * TS) add(st, 'dist', d / TS);
    }
    hero._achPos = { x: p.x, y: p.y };
    if (hero.classe?.id) addSet(st, 'classes', hero.classe.id);
    // Tombé : compté une fois par chute.
    if (p.dead && !hero._achDead) {
      add(st, 'deaths');
      hero._achRunDied = true;
      hero._achHigh = 0;
      if (
        !inst &&
        game.world.layer !== 'under' &&
        canaanZoneIndexAt(p.x / TS, p.y / TS) === 5 &&
        lvl(hero) <= 10
      )
        st.s.reckless = 1;
    }
    hero._achDead = !!p.dead;
    if (inst) {
      if (hero._achInst !== inst) {
        hero._achInst = inst;
        hero._achRunDied = !!p.dead;
      }
      if (!Number.isFinite(inst._achStart)) inst._achStart = time;
      if (!inst.arena && Number.isInteger(inst.index)) addSet(st, 'visited', inst.index);
    } else if (!hero.away && game.world.layer !== 'under') {
      const zone = canaanZoneIndexAt(p.x / TS, p.y / TS);
      if (zone >= 0 && zone < 6) addSet(st, 'biomes', zone);
      if (Math.hypot(p.x / TS - CANAAN_CAMP.x, p.y / TS - CANAAN_CAMP.y) > CANAAN_CAMP.r + 14)
        st.s.leftCamp = 1;
      // Région plus forte que le héros : temps passé d'affilée, sans tomber.
      if (!p.dead && ZONE_LEVELS[zone] && ZONE_LEVELS[zone][0] > lvl(hero)) {
        hero._achHigh = (hero._achHigh || 0) + 1;
        st.s.highZone = Math.max(num(st.s.highZone), hero._achHigh);
      } else hero._achHigh = 0;
    }
    // Découvertes : les créatures vues de près.
    if (!hero.away)
      for (const m of game.world.monsters) {
        if (m.hp <= 0 || Math.hypot(m.x - p.x, m.y - p.y) > 340) continue;
        const key = beastKey(m);
        if (key) (st.best[key] ||= [1, 0, 0])[0] = 1;
      }
  }
  function evaluate(hero) {
    const st = stateOf(hero),
      unlocked = [];
    for (let pass = 0; pass < 2; pass++)
      for (const a of LIST) {
        if (st.done[a.id] || progress(hero, a) < goalOf(a)) continue;
        st.done[a.id] = Date.now();
        grant(hero, a);
        unlocked.push(a);
      }
    if (!unlocked.length) return unlocked;
    hero.netAch = null;
    window.CANAAN_PERSISTENCE.requestSave();
    announce(hero, unlocked);
    if (hero === game.hero) steamSync();
    return unlocked;
  }
  function announce(hero, list) {
    if (hero === game.hero) popup(list);
    else for (const a of list.slice(0, 3)) canaanLootNotice(hero, '🏆 Succès : ' + a.name);
    if (game.heroes.length > 1)
      for (const a of list.slice(0, 3))
        chat('Succès', (hero.name || 'Le héros') + ' débloque « ' + a.name + ' »');
  }
  // Succès Steam (application de bureau lancée par Steam) : les succès du héros joué sur cet appareil (l'hôte, ou
  // l'invité avec le carnet reçu de l'hôte) sont reportés sur le compte Steam du joueur ; anciens succès compris.
  let steamSent = -1;
  function steamSync() {
    const steam = window.canaanDesktop?.steam;
    if (!steam || !started) return;
    const done = Object.keys(stateOf(game.hero).done).filter(id => BY_ID[id]);
    if (done.length === steamSent) return;
    steamSent = done.length;
    steam.unlock(done);
  }
  setInterval(steamSync, 5000);
  let clock = 0;
  function tick() {
    if (!started || guest() || paused) return;
    if (++clock % 60) return;
    for (const hero of game.heroes) {
      sample(hero);
      evaluate(hero);
    }
  }

  // ---------------------------------------------------------------- Bandeau de déblocage
  const banner = document.createElement('div');
  banner.id = 'achPopup';
  banner.setAttribute('role', 'status');
  document.body.appendChild(banner);
  const queue = [];
  let showing = false;
  function popup(list) {
    if (!list.length) return;
    // Beaucoup d'un coup (ancienne aventure) : un seul bandeau récapitulatif.
    if (list.length > 3)
      queue.push({
        icon: '🏆',
        name: list.length + ' succès débloqués !',
        sub: 'Ouvre le panneau des succès (Y) pour les voir.'
      });
    else for (const a of list) queue.push({ icon: a.icon, name: a.name, sub: rewardText(a.reward) });
    if (!showing) next();
  }
  function next() {
    const item = queue.shift();
    if (!item) {
      showing = false;
      banner.classList.remove('show');
      return;
    }
    showing = true;
    banner.innerHTML =
      '<span class="ach-pop-icon">' +
      item.icon +
      '</span><span><small>Succès débloqué</small><b>' +
      esc(item.name) +
      '</b><em>' +
      esc(item.sub) +
      '</em></span>';
    banner.classList.add('show');
    CANAAN_SOUND.cue('levelup');
    setTimeout(() => {
      banner.classList.remove('show');
      setTimeout(next, 400);
    }, 4200);
  }

  // ---------------------------------------------------------------- Sauvegarde et réseau
  function sanitize(raw) {
    const out = fresh();
    if (!raw || typeof raw !== 'object') return out;
    if (raw.done && typeof raw.done === 'object')
      for (const [id, t] of Object.entries(raw.done))
        if (BY_ID[id]) out.done[id] = Number.isFinite(Number(t)) ? Number(t) : 1;
    if (raw.s && typeof raw.s === 'object')
      for (const [k, v] of Object.entries(raw.s))
        if (/^[a-zA-Z_]{1,24}$/.test(k) && Number.isFinite(Number(v)) && Number(v) > 0)
          out.s[k] = Math.min(1e12, Math.round(Number(v) * 10) / 10);
    if (raw.sets && typeof raw.sets === 'object')
      for (const k of SET_KEYS)
        if (Array.isArray(raw.sets[k]))
          out.sets[k] = [
            ...new Set(
              raw.sets[k].filter(v => (typeof v === 'string' && v.length <= 40) || Number.isInteger(v))
            )
          ].slice(0, 100);
    if (raw.best && typeof raw.best === 'object') {
      const keys = beastKeys();
      for (const [k, v] of Object.entries(raw.best))
        if (keys.has(k) && Array.isArray(v))
          out.best[k] = [v[0] ? 1 : 0, Math.floor(num(v[1])), Math.floor(num(v[2]))];
    }
    if (typeof raw.title === 'string' && BY_ID[raw.title]?.reward.title && out.done[raw.title])
      out.title = raw.title;
    return out;
  }
  const exportOf = hero => sanitize(stateOf(hero));
  // Carnet envoyé à un invité : à chaque déblocage, sinon toutes les trois secondes s'il a changé.
  function netView(hero) {
    const text = JSON.stringify(stateOf(hero));
    if (text === hero.netAch || (hero.netAch && time - (hero.netAchAt || 0) < 180)) return undefined;
    hero.netAch = text;
    hero.netAchAt = time;
    return JSON.parse(text);
  }
  function applyRemote(v) {
    const before = game.hero.succes,
      next = sanitize(v);
    game.hero.succes = next;
    if (before && before._remote) popup(LIST.filter(a => next.done[a.id] && !before.done[a.id]));
    steamSync();
    next._remote = true;
    render();
    refreshTitles();
  }
  function setTitle(hero, id) {
    const st = stateOf(hero);
    if (id !== '' && !(BY_ID[id]?.reward.title && st.done[id])) return false;
    st.title = id;
    hero.netAch = null;
    window.CANAAN_PERSISTENCE.requestSave();
    return true;
  }
  function handle(hero, action) {
    if (action.op === 'ach-title') return setTitle(hero, action.id === 'none' ? '' : action.id);
    return false;
  }

  // ---------------------------------------------------------------- Titres et aura en jeu
  function draw(c) {
    for (const hero of game.heroes) {
      const p = hero.player;
      if (hero.away || Math.abs(p.x - P.x) > W || Math.abs(p.y - P.y) > H) continue;
      const title = titleOf(hero),
        self = hero === game.hero;
      if (auraOf(hero)) {
        c.save();
        c.globalAlpha = 0.35 + Math.sin(time * 0.07) * 0.15;
        c.strokeStyle = '#ffd86a';
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(p.x, p.y + 17, 22, 8, 0, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#fff2b0';
        for (let k = 0; k < 4; k++) {
          const a = time * 0.04 + (k * Math.PI) / 2;
          c.fillRect(
            p.x + Math.cos(a) * 22 - 1.5,
            p.y + 17 + Math.sin(a) * 8 - 1.5 - ((time + k * 20) % 40) * 0.6,
            3,
            3
          );
        }
        c.restore();
      }
      if (!title) continue;
      const y = p.y - (self ? 52 : 66);
      canaanText(c, '« ' + title + ' »', p.x, y, 11, auraOf(hero) ? '#ffe27a' : '#e8c878', {
        style: 'italic bold'
      });
    }
  }

  // ---------------------------------------------------------------- Panneau (touche Y)
  const ui = { cat: 'all' };
  const portraits = new Map();
  function portrait(b) {
    if (portraits.has(b.key)) return portraits.get(b.key);
    let url = '';
    try {
      const cv = canaanActorPortrait({ ...b.look, x: 0, y: 0 });
      url = cv && cv.toDataURL ? cv.toDataURL() : '';
    } catch {
      url = '';
    }
    portraits.set(b.key, url);
    return url;
  }
  const date = t => (t > 1e9 ? new Date(t).toLocaleDateString('fr-FR') : '');
  function card(h, a) {
    const st = stateOf(h),
      done = !!st.done[a.id],
      goal = goalOf(a),
      have = done ? goal : progress(h, a),
      pct = Math.round((100 * have) / Math.max(1, goal)),
      big = n => Math.floor(n).toLocaleString('fr-FR');
    return (
      '<article class="ach-card' +
      (done ? ' done' : '') +
      '"><span class="ach-icon">' +
      a.icon +
      '</span><div class="ach-body">' +
      '<h4>' +
      esc(a.name) +
      ' <small>' +
      a.pts +
      ' pts</small></h4><p>' +
      esc(a.desc) +
      '</p>' +
      (goal > 1
        ? '<div class="ach-bar"><i style="width:' +
          pct +
          '%"></i><span>' +
          big(have) +
          ' / ' +
          big(goal) +
          '</span></div>'
        : '') +
      '<p class="ach-reward">⟦menu_achievements⟧ ' +
      esc(rewardText(a.reward)) +
      '</p></div>' +
      (done ? '<span class="ach-date">✓ ' + date(st.done[a.id]) + '</span>' : '') +
      '</article>'
    );
  }
  function tabSucces(h) {
    const st = stateOf(h),
      count = cat => LIST.filter(a => (cat === 'all' || a.cat === cat) && st.done[a.id]).length,
      chips = [
        { id: 'all', icon: '🏆', name: 'Tous' },
        ...CATS,
        { id: 'recent', icon: '⭐', name: 'Récents' }
      ];
    let list =
      ui.cat === 'all'
        ? LIST
        : ui.cat === 'recent'
          ? LIST.filter(a => st.done[a.id])
              .sort((x, y) => st.done[y.id] - st.done[x.id])
              .slice(0, 12)
          : LIST.filter(a => a.cat === ui.cat);
    // Les succès presque finis d'abord, puis les autres ; les débloqués à la fin (sauf dans « Récents »).
    if (ui.cat !== 'recent')
      list = [...list].sort(
        (x, y) =>
          Number(!!st.done[x.id]) - Number(!!st.done[y.id]) ||
          progress(h, y) / goalOf(y) - progress(h, x) / goalOf(x)
      );
    return (
      '<div class="ach-chips">' +
      chips
        .map(c => {
          const total =
            c.id === 'all' ? LIST.length : c.id === 'recent' ? 0 : LIST.filter(a => a.cat === c.id).length;
          return (
            '<button type="button" class="' +
            (ui.cat === c.id ? 'on' : '') +
            '" data-action="achCat" data-cat="' +
            c.id +
            '">' +
            c.icon +
            ' ' +
            esc(c.name) +
            (total ? ' <small>' + count(c.id) + '/' + total + '</small>' : '') +
            '</button>'
          );
        })
        .join('') +
      '</div><div class="ach-list">' +
      (list.length
        ? list.map(a => card(h, a)).join('')
        : '<p class="muted">Aucun succès débloqué pour l’instant.</p>') +
      '</div>'
    );
  }
  const GROUPS = [
    ['mob', '⚔️ Monstres du monde'],
    ['under', '🏮 Créatures des Tréfonds'],
    ['dungeon', '🏛️ Créatures des donjons et raids'],
    ['world', '🐉 Boss mondiaux'],
    ['boss', '🏰 Boss de donjon et de raid'],
    ['arena', '🏆 Boss de l’Arène']
  ];
  function tabBestiaire(h) {
    const st = stateOf(h),
      all = catalog(),
      seen = all.filter(b => st.best[b.key]?.[0]).length,
      won = all.filter(b => killed(h, b.key)).length;
    return (
      '<p class="ach-summary">Découverts <b>' +
      seen +
      ' / ' +
      all.length +
      '</b> · Vaincus <b>' +
      won +
      ' / ' +
      all.length +
      '</b> <span class="muted">— une créature est découverte quand tu la croises de près.</span></p>' +
      GROUPS.map(([g, label]) => {
        const list = all.filter(b => b.group === g),
          n = list.filter(b => st.best[b.key]?.[0]).length;
        return (
          '<h3 class="ach-group">' +
          label +
          ' <small>' +
          n +
          ' / ' +
          list.length +
          '</small></h3><div class="beast-grid">' +
          list
            .map(b => {
              const rec = st.best[b.key],
                known = !!rec?.[0],
                img = portrait(b),
                won = rec?.[1] || 0;
              return (
                '<div class="beast-card' +
                (won ? ' killed' : known ? ' seen' : ' unknown') +
                '" title="' +
                (known ? esc(b.name + ' — ' + b.where) : 'Créature inconnue') +
                '">' +
                (img
                  ? '<img class="beast-img" alt="" src="' + img + '">'
                  : '<span class="beast-img">❓</span>') +
                '<b>' +
                (known ? esc(b.name) : '???') +
                '</b><small>' +
                (known ? esc(b.where) : 'Pas encore croisée') +
                '</small>' +
                '<span class="beast-kills">' +
                (won
                  ? '⚔️ ' +
                    won.toLocaleString('fr-FR') +
                    (rec[2] ? ' · ⭐ ' + rec[2] + ' élite' + (rec[2] > 1 ? 's' : '') : '')
                  : known
                    ? 'Découverte'
                    : '') +
                '</span></div>'
              );
            })
            .join('') +
          '</div>'
        );
      }).join('')
    );
  }
  // Onglet Titres de la fiche (C) : choisir le titre affiché au-dessus du héros, parmi ceux des succès débloqués.
  const titlesCount = h => TITLES.filter(a => stateOf(h).done[a.id]).length + ' / ' + TITLES.length;
  // La fiche ouverte sur cet onglet est redessinée (titre choisi, ou carnet reçu de l'hôte).
  function refreshTitles() {
    if (window.canaanCharacterTab() === 'titles') refreshGearPanel();
  }
  function tabTitres(h) {
    const st = stateOf(h),
      mine = TITLES.filter(a => st.done[a.id]);
    return (
      '<p class="muted">Ton titre s’affiche au-dessus de ton personnage, pour tous les joueurs du groupe.</p><div class="ach-titles">' +
      '<button type="button" class="' +
      (!st.title ? 'on' : '') +
      '" data-action="achTitle" data-title="none">Aucun titre</button>' +
      mine
        .map(
          a =>
            '<button type="button" class="' +
            (st.title === a.id ? 'on' : '') +
            '" data-action="achTitle" data-title="' +
            a.id +
            '">« ' +
            esc(a.reward.title) +
            ' »<small>' +
            esc(a.name) +
            '</small></button>'
        )
        .join('') +
      '</div>' +
      (TITLES.length > mine.length
        ? '<h3 class="ach-group">À débloquer</h3><div class="ach-titles locked">' +
          TITLES.filter(a => !st.done[a.id])
            .map(a => '<span>🔒 « ' + esc(a.reward.title) + ' »<small>' + esc(a.name) + '</small></span>')
            .join('') +
          '</div>'
        : '')
    );
  }
  const isOpen = () => modalOpen() && !!document.querySelector('#window .ach-panel');
  let shown = '';
  const signature = () =>
    JSON.stringify([stateOf(game.hero).done, stateOf(game.hero).title, ui, stateOf(game.hero).s]);
  function render() {
    if (!isOpen()) return;
    shown = signature();
    const h = game.hero,
      st = stateOf(h),
      done = Object.keys(st.done).length;
    const scroll = document.querySelector('#window .ach-scroll')?.scrollTop || 0;
    showPanel(
      canaanHead('⟦menu_achievements⟧ Succès') +
        '<div class="rpg-paper ach-panel panel-fill" data-panel-size="md">' +
        '<div class="ach-top"><div class="ach-total"><b>' +
        done +
        ' / ' +
        LIST.length +
        '</b> succès · <b>' +
        points(h) +
        '</b> points</div><div class="ach-bar big"><i style="width:' +
        Math.round((100 * done) / LIST.length) +
        '%"></i></div></div>' +
        '<div class="ach-scroll panel-scroll">' +
        tabSucces(h) +
        '</div></div>'
    );
    const box = document.querySelector('#window .ach-scroll');
    if (box) box.scrollTop = scroll;
  }
  function toggle() {
    if (!started || paused) return;
    if (modalOpen()) {
      const mine = isOpen();
      closePanels();
      if (mine) return;
    }
    hideGearTooltip();
    showPanel('<div class="rpg-paper ach-panel"></div>');
    render();
  }
  setInterval(() => {
    if (started && isOpen() && signature() !== shown) render();
  }, 500);
  const actions = {
    cat(id) {
      if (id !== 'all' && id !== 'recent' && !CATS.some(c => c.id === id)) return false;
      ui.cat = id;
      const box = document.querySelector('#window .ach-scroll');
      render();
      const scroll = box && document.querySelector('#window .ach-scroll');
      if (scroll) scroll.scrollTop = 0;
      return true;
    },
    title(id) {
      if (guest()) return CANAAN_NET.requestAction({ op: 'ach-title', id });
      const ok = setTitle(game.hero, id === 'none' ? '' : id);
      refreshTitles();
      return ok;
    }
  };

  window.CanaanStages.achievements = { after: tick };
  window.CANAAN_ACHIEVEMENTS = Object.freeze({
    LIST,
    CATS,
    catalog,
    beastKey,
    event,
    sample,
    evaluate,
    progress,
    points,
    rewardText,
    titleOf,
    sanitize,
    export: exportOf,
    netView,
    applyRemote,
    handle,
    setTitle,
    draw,
    render,
    toggle,
    isOpen,
    actions,
    // Onglet Bestiaire des Collections (V) : son contenu et son compteur.
    bestiary: tabBestiaire,
    titles: tabTitres,
    titlesCount,
    bestiaryCount: h => catalog().filter(b => stateOf(h).best[b.key]?.[0]).length + ' / ' + catalog().length,
    steamSync
  });
  Object.assign(window, { canaanAchieve: event, toggleAchievements: toggle });
})();
