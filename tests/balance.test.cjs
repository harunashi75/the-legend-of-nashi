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
  const look = rank => ({ elite: rank === 'elite', title: rank === 'miniboss' ? 'Champion' : undefined, boss: rank === 'dungeon' || rank === 'raid', worldBoss: rank === 'world' });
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

test('Équilibrage : à chaque niveau, un monstre tombe en ≈ 4 s et abat un héros équipé en 12 à 16 coups ; rangs ordonnés', async () => {
  const { duel } = await bench();
  for (const L of [1, 5, 10, 20, 30, 40, 50, 60]) {
    const normal = duel(L, 'normal');
    assert.ok(normal.seconds > 3 && normal.seconds < 5, 'niveau ' + L + ' : monstre abattu en ' + normal.seconds.toFixed(1) + ' s');
    assert.ok(normal.hits >= 12 && normal.hits <= 16, 'niveau ' + L + ' : héros abattu en ' + normal.hits.toFixed(1) + ' coups');
    // Plus le rang est haut, plus l'ennemi dure et frappe fort : élite, mini-boss, boss de donjon.
    const ranks = ['normal', 'elite', 'miniboss', 'dungeon'].map(rank => duel(L, rank));
    for (let k = 1; k < ranks.length; k++) assert.ok(ranks[k].seconds > ranks[k - 1].seconds * 1.5, 'niveau ' + L + ' : durée du rang ' + k);
    assert.ok(ranks[1].hits < normal.hits && ranks[2].hits < ranks[1].hits, 'niveau ' + L + ' : élite et mini-boss frappent plus fort');
    // Un boss de donjon dure 35 à 50 s seul, et laisse 9 à 12 coups (un toutes les 1,6 s) avant d'abattre le héros.
    assert.ok(ranks[3].seconds > 35 && ranks[3].seconds < 50, 'niveau ' + L + ' : boss en ' + ranks[3].seconds.toFixed(0) + ' s');
    assert.ok(ranks[3].hits > 9 && ranks[3].hits < 12, 'niveau ' + L + ' : boss, ' + ranks[3].hits.toFixed(1) + ' coups');
    const raid = duel(L, 'raid'), world = duel(L, 'world');
    assert.ok(raid.seconds > ranks[3].seconds && raid.hits < ranks[3].hits, 'niveau ' + L + ' : un boss de raid dépasse un boss de donjon');
    assert.ok(world.seconds < ranks[3].seconds, 'niveau ' + L + ' : un boss de monde reste soloable');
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
  // Le gain contre plus faible que soi est plafonné : +30 % au plus.
  assert.equal(dealt(1).damage, dealt(20).damage);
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
