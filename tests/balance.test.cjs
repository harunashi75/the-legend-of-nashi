const { test } = require('node:test');
const { assert, fs, path, source } = require('./helpers/context.cjs');

// Équilibrage des combats (shared/data/stats.js : HERO_BASE, MOB_BASE, MOB_RANKS, LEVEL_GAP, CLASS_POWER).
// Héros de référence : chaque emplacement à son niveau (Commun avant 10, Peu commun avant 20, Rare avant 40, Épique
// ensuite ; l'arme de classe en Relique), deux secondaires moyennes (Critique et Puissance) par pièce. Il frappe à
// DPS × sa Puissance par seconde (moyenne mesurée des classes, attaques et compétences).
const shared = f => import(require('node:url').pathToFileURL(path.join(__dirname, '..', 'src', 'canaan', 'shared', f)).href);
const DPS = 5;
const quality = L => (L < 10 ? 'Commun' : L < 20 ? 'Peu commun' : L < 40 ? 'Rare' : 'Épique');
async function bench() {
  const S = await shared('rules/stats.js'),
    C = await shared('rules/combat.js'),
    D = await shared('data/stats.js');
  const slots = ['weapon', 'armor', 'helm', 'shoulders', 'gloves', 'boots', 'neck', 'ring', 'ring'];
  const hero = (L, naked = false) =>
    S.heroStats(
      L,
      naked
        ? []
        : slots.map(slot => {
            const v = Math.round(S.statBase(L, quality(L)) * 0.27);
            return { slot, level: L, rarity: slot === 'weapon' ? 'Relique' : quality(L), sec: { crit: v, power: v } };
          }),
      100
    );
  const calm = () => 0.99;
  const look = rank => ({ elite: rank === 'elite' || rank === 'guardian', guardian: rank === 'guardian' ? 0 : undefined, boss: rank === 'dungeon' || rank === 'raid', worldBoss: rank === 'world' });
  // Secondes pour abattre un ennemi de ce rang et coups qu'il lui faut pour abattre le héros, au même niveau.
  const duel = (L, rank) => {
    const h = hero(L),
      inst = rank === 'dungeon' || rank === 'raid' ? D.INSTANCE.damage : 1,
      blow = C.resolveOutgoing(C.heroPower(h.attack), h, { level: L, ...look(rank) }, calm).damage,
      taken = C.mitigateIncoming(S.mobDamage(L, rank) * inst, h, L, calm, 0).damage;
    return { seconds: S.mobHealth(L, rank) / (blow * DPS), hits: h.maxHp / taken };
  };
  return { S, C, D, hero, duel };
}

test('Équilibrage : à chaque niveau, un monstre tombe en ≈ 2 s (rythme du bot) et abat un héros équipé en 12 à 17 coups ; rangs ordonnés', async () => {
  const { duel } = await bench();
  for (const L of [1, 5, 10, 20, 30, 40, 50, 60]) {
    const normal = duel(L, 'normal');
    assert.ok(normal.seconds > 1.8 && normal.seconds < 2.8, 'niveau ' + L + ' : monstre abattu en ' + normal.seconds.toFixed(1) + ' s');
    assert.ok(normal.hits >= 12 && normal.hits <= 17, 'niveau ' + L + ' : héros abattu en ' + normal.hits.toFixed(1) + ' coups');
    // Plus le rang est haut, plus l'ennemi dure : élite, boss de donjon ; l'élite frappe aussi plus fort.
    const ranks = ['normal', 'elite', 'dungeon'].map(rank => duel(L, rank));
    for (let k = 1; k < ranks.length; k++) assert.ok(ranks[k].seconds > ranks[k - 1].seconds * 1.5, 'niveau ' + L + ' : durée du rang ' + k);
    assert.ok(ranks[1].hits < normal.hits, 'niveau ' + L + ' : l’élite frappe plus fort');
    // Gardiens de sceau (deux ou trois ensemble) : presque une élite à abattre, les coups d'un monstre.
    const guardian = duel(L, 'guardian');
    assert.ok(guardian.seconds > normal.seconds * 2 && guardian.seconds < ranks[1].seconds, 'niveau ' + L + ' : gardien');
    assert.ok(Math.abs(guardian.hits - normal.hits) < 0.6, 'niveau ' + L + ' : un gardien frappe comme un monstre');
    // Un boss de donjon dure 18 à 28 s seul (rythme du bot), et laisse 9 à 13 coups (un toutes les 1,6 s) avant d'abattre le héros.
    assert.ok(ranks[2].seconds > 18 && ranks[2].seconds < 28, 'niveau ' + L + ' : boss en ' + ranks[2].seconds.toFixed(0) + ' s');
    assert.ok(ranks[2].hits > 9 && ranks[2].hits < 13, 'niveau ' + L + ' : boss, ' + ranks[2].hits.toFixed(1) + ' coups');
    const raid = duel(L, 'raid'), world = duel(L, 'world');
    assert.ok(raid.seconds > ranks[2].seconds && raid.hits < ranks[2].hits, 'niveau ' + L + ' : un boss de raid dépasse un boss de donjon');
    assert.ok(world.seconds < ranks[2].seconds, 'niveau ' + L + ' : un boss de monde reste soloable');
  }
});

test('Équilibrage : écart de niveau, immunité à +10 niveaux, et un monstre de niveau 60 tue un niveau 1 en un ou deux coups', async () => {
  const { S, C, hero } = await bench();
  const calm = () => 0.99;
  // Coups reçus d'un monstre ordinaire de niveau M par un héros de niveau H (sans critique ni déviation).
  const hitsToDie = (H, M, naked = false) => {
    const h = hero(H, naked);
    return h.maxHp / C.mitigateIncoming(S.mobDamage(M), h, M, calm, 0).damage;
  };
  for (const naked of [true, false]) assert.ok(hitsToDie(1, 60, naked) <= 1, 'niveau 60 contre niveau 1' + (naked ? ' nu' : ' équipé'));
  // Même une élite de niveau 50 contre un niveau 20 équipé : deux coups au plus.
  const h20 = hero(20);
  assert.ok(h20.maxHp / C.mitigateIncoming(S.mobDamage(50, 'elite'), h20, 50, calm, 0).damage <= 2);
  // Plus l'ennemi est haut, plus il frappe fort et moins il subit ; à 10 niveaux d'écart, il est immunisé.
  const h30 = hero(30), power = C.heroPower(h30.attack);
  const dealt = M => C.resolveOutgoing(power, h30, { level: M }, calm);
  let last = Infinity;
  for (let M = 20; M <= 39; M++) {
    const d = dealt(M).damage;
    assert.ok(d > 0 && d <= last, 'niveau ' + M + ' : ' + d);
    last = d;
  }
  for (const M of [40, 45, 60]) assert.deepEqual(dealt(M), { damage: 0, crit: false, immune: true }, 'niveau ' + M + ' immunisé');
  assert.ok(hitsToDie(30, 39) < hitsToDie(30, 35) && hitsToDie(30, 35) < hitsToDie(30, 30) && hitsToDie(30, 30) < hitsToDie(30, 25));
  // Le gain contre plus faible que soi est plafonné : ×3 à 10 niveaux d'écart et au-delà.
  assert.equal(dealt(1).damage, dealt(20).damage);
  // Table de l'écart de niveau (LEVEL_GAP) : paliers exacts, dégâts infligés et reçus.
  const table = [[-10, 3, 0.05], [-5, 1.75, 0.4], [-3, 1.3, 0.7], [0, 1, 1], [2, 0.8, 1.25], [3, 0.6, 1.5], [5, 0.25, 2.5], [7, 0.05, 4], [10, 0, 6]];
  for (const [gap, out, inc] of table) {
    assert.ok(Math.abs(S.levelGapFactor(30, 30 + gap) - out) < 1e-9, 'infligés à ' + gap);
    assert.ok(Math.abs(S.incomingGapFactor(30 + gap, 30) - inc) < 1e-9, 'reçus à ' + gap);
  }
  assert.equal(S.levelGapFactor(30, 50), 0);assert.equal(S.incomingGapFactor(50, 30), 6);
  // Un héros de niveau 60 écrase la première zone : un monstre de niveau 10 tombe en deux coups au plus et lui fait
  // à peine une égratignure (plus de 100 coups pour l'abattre).
  const h60 = hero(60), blow = C.resolveOutgoing(C.heroPower(h60.attack), h60, { level: 10 }, calm).damage;
  assert.ok(S.mobHealth(10) / blow <= 2, 'niveau 10 contre niveau 60 : ' + (S.mobHealth(10) / blow).toFixed(1) + ' coups');
  assert.ok(hitsToDie(60, 10) > 100, 'niveau 60 contre niveau 10 : ' + hitsToDie(60, 10).toFixed(0) + ' coups');
});

// ---------------------------------------------------------------- Équipements (phase 2)
test('Équipements : chaque qualité vaut une marche régulière, le niveau compte plus que la qualité', async () => {
  const { S, C, D } = await bench();
  const Q = Object.keys(D.QUALITY_FACTOR);
  assert.deepEqual(Q, ['Commun', 'Peu commun', 'Rare', 'Épique', 'Légendaire', 'Mythique']);
  // Marches de 7 à 14 % ; un Mythique vaut au plus 1,7 Commun.
  for (let k = 1; k < Q.length; k++) {
    const step = D.QUALITY_FACTOR[Q[k]] / D.QUALITY_FACTOR[Q[k - 1]];
    assert.ok(step >= 1.07 && step <= 1.14, Q[k] + ' : ×' + step.toFixed(3));
  }
  assert.ok(D.QUALITY_FACTOR.Mythique <= 1.7);
  // Une qualité de plus ne rattrape pas huit niveaux d'objet, à partir du niveau 20.
  for (const L of [20, 30, 45]) for (let k = 1; k < Q.length; k++) assert.ok(S.statBase(L, Q[k]) < S.statBase(L + 8, Q[k - 1]), L + ' ' + Q[k]);
  // Relique : de Rare au niveau 1 à Légendaire au niveau 60.
  assert.equal(S.qualityFactor('Relique', 1), D.QUALITY_FACTOR.Rare);assert.equal(S.qualityFactor('Relique', 60), D.QUALITY_FACTOR.Légendaire);
  // Panoplie complète de chaque qualité au niveau 60 : la survie face à un monstre de son niveau grandit
  // régulièrement, et un Mythique tient moins de 1,75 fois plus longtemps qu'un Commun.
  const slots = ['weapon', 'armor', 'helm', 'shoulders', 'gloves', 'boots', 'neck', 'ring', 'ring'];
  const hits = q => {
    const pieces = slots.map(slot => {
        const [lo, hi] = S.secondaryRange(60, q, slot), v = Math.round((lo + hi) / 2);
        return { slot, level: 60, rarity: q, sec: { crit: v, power: v } };
      }),
      h = S.capHeroStats(S.heroStats(60, pieces, 100));
    return h.maxHp / C.mitigateIncoming(S.mobDamage(60), h, 60, () => 0.99, 0).damage;
  };
  const curve = Q.map(hits);
  for (let k = 1; k < curve.length; k++) assert.ok(curve[k] > curve[k - 1] && curve[k] < curve[k - 1] * 1.16, Q[k] + ' : ' + curve.map(v => v.toFixed(1)));
  assert.ok(curve[5] / curve[0] < 1.75, curve.map(v => v.toFixed(1)).join(' → '));
});

test('Équipements : arme offensive, armures défensives, bijoux portés sur les secondaires', async () => {
  const { S, D } = await bench();
  const P = D.SLOT_PROFILE, slots = Object.keys(P), worn = [...slots, 'ring'];
  const best = i => slots.reduce((a, b) => (P[b][i] > P[a][i] ? b : a));
  assert.equal(best(0), 'weapon', 'l’arme porte l’Attaque');assert.equal(best(1), 'armor', 'l’armure porte la Défense');
  for (const jewel of ['neck', 'ring']) {
    const sum = P[jewel].reduce((a, b) => a + b, 0);
    for (const piece of ['armor', 'helm', 'shoulders', 'boots', 'weapon']) assert.ok(sum < P[piece].reduce((a, b) => a + b, 0), jewel + ' / ' + piece);
    assert.ok(S.secondaryRange(40, 'Rare', jewel)[1] > S.secondaryRange(40, 'Rare', 'armor')[1] * 1.3, jewel + ' : secondaires plus fortes');
  }
  // Chaque statistique principale totalise entre 6 et 7 sur une panoplie complète (deux bagues).
  for (let i = 0; i < 3; i++) {
    const total = worn.reduce((n, slot) => n + P[slot][i], 0);
    assert.ok(total >= 6 && total <= 7, D.PRIMARY_KEYS[i] + ' : ' + total.toFixed(2));
  }
  // Secondaires : une plage resserrée (le meilleur tirage vaut moins de deux fois le pire).
  const [lo, hi] = S.secondaryRange(60, 'Épique');
  assert.ok(hi / lo < 2, lo + '–' + hi);
});

test('Équipements : plafonds des cumuls (critique, Puissance, Maîtrise, Soin, réduction des dégâts)', async () => {
  const { S, C, D } = await bench();
  const capped = S.capHeroStats({ crit: 90, damageBonus: 80, mastery: 70, healingBonus: 200 });
  assert.deepEqual(capped, { crit: D.STAT_CAPS.crit, damageBonus: D.STAT_CAPS.damageBonus, mastery: D.STAT_CAPS.mastery, healingBonus: D.STAT_CAPS.healingBonus });
  assert.deepEqual(S.capHeroStats({ crit: 10, damageBonus: 5, mastery: 0, healingBonus: 3 }), { crit: 10, damageBonus: 5, mastery: 0, healingBonus: 3 });
  // Réduction des dégâts : jamais plus de 75 %, même avec une Défense infinie, 90 % de Résistance et de garde.
  assert.equal(S.damageTakenFactor({ defense: 1e9, resist: 90, guard: 90 }, 60), 1 - D.STAT_CAPS.reduction / 100);
  assert.equal(C.mitigateIncoming(1000, { defense: 1e9, resist: 90, guard: 90, dodge: 0 }, 60, () => 0.99, 0).damage, 250);
  // Panoplie Mythique tout en Résistance, plus 30 % de garde : au plus 75 % des dégâts retirés.
  const slots = ['weapon', 'armor', 'helm', 'shoulders', 'gloves', 'boots', 'neck', 'ring', 'ring'];
  const pieces = slots.map(slot => {
      const v = S.secondaryRange(60, 'Mythique', slot)[1];
      return { slot, level: 60, rarity: 'Mythique', sec: { resist: v, healing: v } };
    }),
    h = S.heroStats(60, pieces, 100);
  h.guard = 30;
  assert.ok(S.damageTakenFactor(h, 60) >= 0.25 - 1e-9);
  // Tout en Puissance et Maîtrise : sous les plafonds, qui ne bornent que les cumuls de talents et d'artéfacts.
  const dps = S.heroStats(60, slots.map(slot => { const v = S.secondaryRange(60, 'Mythique', slot)[1]; return { slot, level: 60, rarity: 'Mythique', sec: { power: v, mastery: v } }; }), 100);
  assert.ok(dps.damageBonus < D.STAT_CAPS.damageBonus && dps.mastery < D.STAT_CAPS.mastery, dps.damageBonus.toFixed(1));
});

test('Équipements : niveau requis et butin d’instance portable dès l’entrée', async () => {
  const items = await shared('rules/items.js'), W = await shared('data/world.js'), E = await shared('rules/economy.js');
  for (const level of [1, 7, 30, 59, 60, 63]) assert.equal(items.requiredLevel({ slot: 'helm', level }), Math.min(60, level));
  // Chaque instance donne un objet du niveau qu'il faut pour y entrer (ou celui du héros dans les Tréfonds).
  for (const d of W.INSTANCE_DEFS)
    for (const diff of d.difficulties ? Object.values(d.difficulties) : [null]) {
      const need = diff ? diff.level : d.level, loot = E.instanceLoot(d, diff, need, () => 0.5);
      assert.ok(items.requiredLevel({ slot: 'helm', level: loot.level }) <= need, d.name + ' : objet niv. ' + loot.level + ' pour une entrée niv. ' + need);
    }
});

// Banc des classes dans le jeu : chaque classe équipée de son niveau frappe un mannequin de son niveau pendant 25 s,
// attaques de base et compétences dès qu'elles sont prêtes (pilote de test). Dégâts soutenus en multiples de la
// Puissance de base (sans le coefficient de classe).
function classBench(level, seconds = 25) {
  const out = {};
  const rarity = quality(level);
  for (const cls of ['druide', 'paladin', 'barde', 'assassin', 'elementaliste', 'invocateur', 'berserker', 'chasseur', 'guerrier']) {
    const { run, errors } = require('./helpers/canaan-runtime.cjs')(source);
    run(fs.readFileSync(path.join(__dirname, 'helpers', 'group-bot.js'), 'utf8'));
    const gear = '{' + ['helm', 'shoulders', 'armor', 'gloves', 'boots', 'neck', 'ring'].map(k => k + ':{id:"g' + k + '",slot:"' + k + '",level:' + level + ',rarity:"' + rarity + '"}').join(',') + '}';
    run('Math.random=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})()');
    run('started=true;paused=false;P.dead=false;game.view={notify:()=>{},chat:()=>{}}');
    run('game.hero.level=' + level + ';game.hero.equipment={...game.hero.equipment,...' + gear + '};game.hero.weaponTiers={' + cls + ':Math.max(0,GEAR_RARITIES.findIndex(r=>r.name==="' + rarity + '"))};game.hero.classe={id:"' + cls + '",talents:[]};CANAAN_CLASS.autoTalents(game.hero);CANAAN_SUMMONS.syncPact(game.hero);recomputeStats();refreshWeaponBar();P.hp=P.mhp;P.mp=P.mmp');
    const ranged = run('["bow","staff","wildstaff","lute","grimoire"].includes(CANAAN_CLASS.weaponType(game.hero))');
    run('game.world.monsters.length=0;game.world.monsters.push({x:P.x+' + (ranged ? 250 : 60) + ',y:P.y,hp:1e9,mhp:1e9,r:14,g:0,t:"Slime",level:' + level + ',still:true,_levelHp:true,cd:99})');
    for (let t = 0; t < 60 * seconds; t++) run('P.hp=P.mhp;canaanGroupBot.step();time++;simulateStep();updateWorld()');
    assert.equal(errors.length, 0, cls + ' : ' + errors.join('\n'));
    out[cls] = (1e9 - run('game.world.monsters[0].hp')) / seconds / run('heroPower(characterStats().attack)');
  }
  return out;
}
function checkSpread(level) {
  const r = classBench(level),
    dps = ['assassin', 'elementaliste', 'invocateur', 'berserker', 'chasseur', 'guerrier'].map(c => r[c]),
    mean = dps.reduce((a, b) => a + b, 0) / dps.length,
    shown = JSON.stringify(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, +v.toFixed(2)])));
  // Classes de dégâts : à 30 % les unes des autres ; hybrides de soutien (soins, protection) : 55 à 85 % de leur moyenne.
  assert.ok(Math.max(...dps) / Math.min(...dps) <= 1.3, 'niveau ' + level + ' : ' + shown);
  for (const c of ['druide', 'paladin', 'barde']) assert.ok(r[c] / mean >= 0.55 && r[c] / mean <= 0.85, 'niveau ' + level + ', ' + c + ' : ' + shown);
}
test('Équilibrage des classes au niveau 30 : dégâts soutenus dans une même fourchette', () => checkSpread(30));
test('Équilibrage des classes au niveau 60 : dégâts soutenus dans une même fourchette', () => checkSpread(60));

// Progression (shared/data/stats.js : XP_UNIT, LEVEL_UNITS, XP_GAP, XP_REWARDS, XP_FRONTIER). Modèle de temps de
// jeu : en jouant normalement, les quêtes de région de son niveau (principales, exploration), qui
// prennent du temps (REGION_MINUTES chacune), puis, pour le reste du niveau, 12 contrats de guilde par heure (trois
// par tableau de quinze minutes) et 80 monstres de son niveau croisés en chemin ; en farmant, 4 monstres par minute.
const REGION_MINUTES = { main: 7, side: 6, explore: 6 };
async function leveling() {
  const S = await shared('rules/stats.js'),
    Q = await shared('rules/quests.js'),
    { QUESTS } = await shared('data/quests.js');
  const region = QUESTS.filter(q => !q.contract && !q.scaled);
  const play = (L, rank = 'F') => {
    const need = S.xpToNext(L),
      mob = S.mobXp(L, L),
      contracts = 12 * Q.questXp(QUESTS.find(q => q.contract === rank), L),
      qs = region.filter(q => q.level === L),
      given = qs.reduce((a, q) => a + Q.questXp(q, L), 0),
      tale = Math.min(need, given),
      // Des quêtes qui dépassent le niveau : seulement la part du temps qui sert à ce niveau.
      taleMinutes = (qs.reduce((a, q) => a + REGION_MINUTES[Q.questType(q)], 0) * tale) / Math.max(1, given),
      rest = (60 * (need - tale)) / (contracts + 80 * mob),
      minutes = taleMinutes + rest;
    return { minutes, pace: (60 * need) / (contracts + 80 * mob), farm: need / (4 * mob), quests: (tale + (contracts * rest) / 60) / need };
  };
  return { S, Q, QUESTS, play };
}

test('Progression : ≈ 30 à 40 h jusqu’au niveau 60, plus lente à chaque niveau, les quêtes en tête et le farm deux fois plus lent', async () => {
  const { S, play } = await leveling();
  let total = 0,
    last = 0;
  for (let L = 1; L < 60; L++) {
    const p = play(L);
    total += p.minutes;
    assert.ok(S.xpToNext(L + 1) > S.xpToNext(L) || L === 59, 'courbe croissante au niveau ' + L);
    // Hors quêtes de région, chaque niveau est plus long que le précédent.
    assert.ok(L < 3 || p.pace > last, 'chaque niveau plus long que le précédent (' + L + ')');
    assert.ok(p.quests >= 0.8, 'quêtes ≥ 80 % de l’XP au niveau ' + L + ' : ' + p.quests.toFixed(2));
    // Les deux premiers niveaux passent en quelques minutes, quoi qu'on fasse.
    assert.ok(L < 3 || p.farm >= 2 * p.minutes, 'farmer au moins deux fois plus lent au niveau ' + L);
    last = p.pace;
  }
  assert.ok(total / 60 > 32 && total / 60 < 42, 'rang F : ' + (total / 60).toFixed(1) + ' h jusqu’au niveau 60');
  let fast = 0;
  for (let L = 1; L < 60; L++) fast += play(L, 'S').minutes;
  assert.ok(fast / 60 > 26, 'rang S : ' + (fast / 60).toFixed(1) + ' h, toujours long');
  assert.equal(S.xpToNext(60), 0);
});

test('Progression : monstres plus faibles de moins en moins rentables, rien à 10 niveaux de moins ; boss et instances aussi', async () => {
  const { S } = await leveling();
  for (const H of [12, 30, 59]) {
    let prev = S.mobXp(H, H);
    for (let g = 1; g < 10; g++) {
      const xp = S.mobXp(H - g, H);
      assert.ok(xp > 0 && xp < prev, H + ' contre ' + (H - g) + ' : ' + xp);
      prev = xp;
    }
    for (const g of [10, 11, 20]) {
      assert.equal(S.mobXp(H - g, H), 0, H + ' contre ' + (H - g));
      assert.equal(S.mobXp(H - g, H, 'elite'), 0);
      assert.equal(S.bossXp(H - g, 'world', H) + S.bossXp(H - g, 'dungeon', H) + S.clearXp(H - g, true, H), 0);
    }
  }
  assert.ok(S.mobXp(35, 30) > S.mobXp(30, 30) && S.mobXp(40, 30) <= S.xpUnit(40) * 1.2, 'petit bonus contre plus fort');
});

test('Progression : quêtes de l’histoire, contrats et donjons — jamais plus d’un niveau, frein au-delà de la zone', async () => {
  const { S, Q, QUESTS } = await leveling();
  const contract = QUESTS.find(q => q.contract === 'C'),
    tale = QUESTS.find(q => q.id === 11);
  // Une quête ne fait jamais gagner plus d'un niveau d'un coup.
  for (const q of QUESTS) for (const L of [1, 5, 20, 59]) assert.ok(Q.questXp(q, L) <= S.xpToNext(L), q.id + ' au niveau ' + L);
  // Quêtes de région (histoire et exploration ; les anciennes secondaires sont des contrats) : l'essentiel des
  // premières zones, puis une part qui décroît (contrats, donjons et raids prennent le relais) sans jamais passer
  // sous 15 % de l'XP de la zone.
  for (let ch = 0; ch < 6; ch++) {
    const qs = QUESTS.filter(q => !q.contract && !q.scaled && q.chapter === ch),
      xp = qs.reduce((a, q) => a + Q.questXp(q, q.level), 0);
    let need = 0;
    for (let L = ch * 10 + 1; L <= Math.min(59, ch * 10 + 10); L++) need += S.xpToNext(L);
    assert.ok(xp / need > 0.15 && xp / need < 1.8, 'chapitre ' + (ch + 1) + ' : quêtes de région ' + (xp / need).toFixed(2));
  }
  // Histoire : à son niveau conseillé, moins si on l'a dépassée, rien à 10 niveaux de plus.
  assert.ok(Q.questXp(tale, 25) < Q.questXp(tale, 22) && Q.questXp(tale, 32) === 0);
  // Frontière : niveau maximum de la zone du chapitre en cours.
  const chapterI = Object.fromEntries(QUESTS.filter(q => q.main && !q.scaled && q.chapter === 0).map(q => [q.id, 1]));
  assert.equal(Q.storyFrontier({ done: {} }), 10);
  assert.equal(Q.storyFrontier({ done: { 1: 1, 2: 1 } }), 10, 'le chapitre I a dix quêtes principales');
  assert.equal(Q.storyFrontier({ done: chapterI }), 20);
  assert.equal(Q.storyFrontier({ done: Object.fromEntries(QUESTS.filter(q => q.main && !q.scaled).map(q => [q.id, 1])) }), 60);
  assert.equal(Q.storyFrontier(null), 60);
  // Au-delà : −15 % par niveau, jusqu'à 25 % ; jamais bloqué.
  const at = (L, st) => Q.questXp(contract, L, st) / S.xpUnit(L);
  const ch2 = { done: chapterI };
  assert.equal(at(20, ch2), at(20, null));
  assert.ok(Math.abs(at(22, ch2) / at(22, null) - 0.7) < 0.01);
  assert.ok(Math.abs(at(30, ch2) / at(30, null) - 0.25) < 0.01);
  assert.ok(Q.questXp(QUESTS.find(q => q.id === 31), 30, ch2) < Q.questXp(QUESTS.find(q => q.id === 31), 30, null), 'Interlude freiné aussi');
  // Un donjon (3 boss, le coffre, 40 monstres) vaut à peu près le même temps de quêtes (pour 20 minutes de jeu).
  for (const L of [15, 30, 55]) {
    const dungeon = 3 * S.bossXp(L, 'dungeon', L) + S.clearXp(L, false, L) + 40 * S.mobXp(L, L) * 0.75,
      perMinute = (12 * Q.questXp(QUESTS.find(q => q.contract === 'F'), L) + 80 * S.mobXp(L, L)) / 60;
    const ratio = dungeon / (20 * perMinute);
    assert.ok(ratio > 0.8 && ratio < 1.5, 'donjon niveau ' + L + ' : ×' + ratio.toFixed(2));
  }
});
