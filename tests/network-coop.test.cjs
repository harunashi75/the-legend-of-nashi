const { test } = require('node:test');
const { assert, source } = require('./helpers/context.cjs');

// De bout en bout, par un vrai relais WebSocket : un hôte, deux invités qui jouent en même temps, l'un perd sa
// connexion pendant que l'autre continue, revient d'une nouvelle fenêtre, puis l'hôte ferme le salon.
test('Coopératif de bout en bout : relais, hôte, deux invités, coupure et reconnexion, fermeture du salon', async () => {
  const { createRelay } = require('../online/relay.cjs');
  const relay = createRelay({ port: 0, rate: 2000 });
  await relay.ready;
  const url = 'ws://localhost:' + relay.port;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (check, what) => {
    for (let i = 0; i < 1000 && !check(); i++) await wait(10);
    assert.ok(check(), what);
  };
  const boot = () => {
    const side = require('./helpers/canaan-runtime.cjs')(source, {
      beforeScript(part, run) {
        if (part[1].includes('canaan-runtime-config')) run('0');
      }
    });
    side.g.WebSocket = WebSocket;
    side.g.Event = Event;
    side.run('globalThis.__toasts=[];{const t0=toast;toast=m=>{__toasts.push(m);t0(m)}}');
    side.run('globalThis.__chat=[];{const s0=showChat;showChat=(w,m)=>{__chat.push(w+": "+m);s0(w,m)}}');
    return side;
  };
  const host = boot(),
    lina = boot(),
    oren = boot(),
    sides = [host, lina, oren];
  const join = async (side, code, pseudo) => {
    side.run('CANAAN_NET.joinRoom({relay:"' + url + '",code:"' + code + '",pseudo:"' + pseudo + '"})');
    await until(() => side.run('game.mode') === 'guest', pseudo + ' rejoint le salon');
    return side.run('CANAAN_NET.state().heroId');
  };
  // Une image du jeu : l'hôte simule, chaque invité connecté envoie son intention.
  const step = async (n, guests) => {
    for (let i = 0; i < n; i++) {
      host.run('time++;readInput();simulateStep();updateWorld();CANAAN_NET.tick()');
      for (const g of guests)
        if (g.run('game.mode') === 'guest') g.run('time++;readInput();CANAAN_NET.tick()');
      await wait(2);
    }
  };
  // Ce qu'un invité voit d'un autre héros (reçu de l'hôte).
  const seen = (side, id, expr) => side.run('(h=>h&&' + expr + ')(game.heroes.find(h=>h.id==="' + id + '"))');
  try {
    for (const side of sides) assert.equal(side.errors.length, 0, side.errors.join('\n'));
    // 1. L'hôte, sur la place d'apparition, ouvre un salon sur le relais.
    host.run(
      'started=true;paused=false;P.dead=false;P.mhp=P.hp=1e6;game.world.monsters=[];game.view.notify=()=>{};game.view.chat=()=>{}'
    );
    host.run('P.x=CANAAN_SPAWN.x;P.y=CANAAN_SPAWN.y');
    host.run('CANAAN_NET.openRoom("' + url + '")');
    await until(() => host.run('CANAAN_NET.state().code'), 'salon ouvert');
    const code = host.run('CANAAN_NET.state().code');
    assert.match(code, /^[A-Z2-9]{6}$/);
    assert.equal(relay.rooms.size, 1);

    // 2. Deux invités rejoignent : trois héros dans le groupe, chacun voit les deux autres.
    const linaId = await join(lina, code, 'Lina'),
      orenId = await join(oren, code, 'Oren');
    assert.notEqual(linaId, orenId);
    const L = 'game.guests["' + linaId + '"]',
      O = 'game.guests["' + orenId + '"]';
    assert.equal(host.run('game.heroes.length'), 3);
    assert.equal(host.run('CANAAN_NET.state().peers'), 2);
    await step(20, [lina, oren]);
    assert.equal(seen(lina, orenId, 'h.name'), 'Oren', 'Lina voit Oren');
    assert.equal(seen(oren, linaId, 'h.name'), 'Lina', 'Oren voit Lina');
    assert.equal(seen(lina, 'host', '!!h'), true, 'Lina voit l’hôte');
    assert.equal(seen(oren, 'host', '!!h'), true, 'Oren voit l’hôte');
    assert.equal(lina.run('game.heroes.length'), 3);
    assert.equal(oren.run('game.heroes.length'), 3);

    // 3. Les deux invités avancent en même temps : chacun se voit bouger, l'hôte et l'autre invité aussi.
    host.run(L + '.player.x=P.x;' + L + '.player.y=P.y;' + O + '.player.x=P.x;' + O + '.player.y=P.y');
    await step(10, [lina, oren]);
    const before = {
      linaAtHost: host.run(L + '.player.x'),
      orenAtHost: host.run(O + '.player.y'),
      linaAtOren: seen(oren, linaId, 'h.player.x'),
      orenAtLina: seen(lina, orenId, 'h.player.y')
    };
    lina.run('keys.d=true');
    oren.run('keys.s=true');
    await step(90, [lina, oren]);
    lina.run('keys.d=false');
    oren.run('keys.s=false');
    await step(30, [lina, oren]);
    assert.ok(host.run(L + '.player.x') > before.linaAtHost + 100, 'l’hôte voit Lina aller à droite');
    assert.ok(host.run(O + '.player.y') > before.orenAtHost + 100, 'l’hôte voit Oren descendre');
    assert.ok(seen(oren, linaId, 'h.player.x') > before.linaAtOren + 100, 'Oren voit Lina bouger');
    assert.ok(seen(lina, orenId, 'h.player.y') > before.orenAtLina + 100, 'Lina voit Oren bouger');
    assert.ok(Math.abs(lina.run('P.x') - host.run(L + '.player.x')) < 40, 'Lina synchronisée');
    assert.ok(Math.abs(oren.run('P.y') - host.run(O + '.player.y')) < 40, 'Oren synchronisé');

    // 4. Discussion : un invité écrit, l'autre lit (le relais ne relie pas les invités entre eux, l'hôte relaie).
    lina.run('CANAAN_NET.sendChat("On va au donjon ?")');
    await until(
      () => oren.run('__chat.some(m=>m==="Lina: On va au donjon ?")'),
      'Oren lit le message de Lina'
    );

    // 5. La connexion de Lina tombe : sa place est gardée ; Oren le voit et continue de jouer.
    const spot = host.run('JSON.stringify([' + L + '.player.x,' + L + '.player.y])');
    lina.run('CANAAN_NET.debug.socket.close()');
    await until(() => host.run('!!' + L + '.away'), 'place de Lina réservée');
    assert.ok(
      lina.run('__toasts.some(t=>t.includes("place est gardée"))'),
      'Lina sait que sa place est gardée'
    );
    assert.equal(host.run('CANAAN_NET.state().peers'), 1);
    assert.equal(host.run('game.heroes.length'), 3, 'Lina reste dans le groupe');
    await step(10, [oren]);
    assert.ok(seen(oren, linaId, 'h.away&&h.away.left') > 100, 'Oren voit le compte à rebours de Lina');
    const orenY = host.run(O + '.player.y');
    oren.run('keys.w=true');
    await step(40, [oren]);
    oren.run('keys.w=false');
    await step(10, [oren]);
    assert.ok(host.run(O + '.player.y') < orenY - 50, 'Oren joue toujours pendant l’absence de Lina');
    assert.equal(host.run('JSON.stringify([' + L + '.player.x,' + L + '.player.y])'), spot, 'Lina immobile');

    // 6. Lina revient d'une nouvelle fenêtre (mêmes préférences : identifiant, clé, dernier code).
    const back = boot();
    sides.push(back);
    back.run(
      'CANAAN_PREFERENCES.write("network",' +
        lina.run('JSON.stringify(CANAAN_PREFERENCES.read("network",{}))') +
        ')'
    );
    assert.equal(back.run('CANAAN_NET.settings().code'), code, 'le code est retenu pour revenir');
    assert.equal(await join(back, back.run('CANAAN_NET.settings().code'), 'Lina'), linaId, 'même héros');
    assert.ok(back.run('__toasts.some(t=>t.includes("Te revoilà"))'));
    await step(20, [back, oren]);
    assert.equal(host.run(L + '.away'), null, 'place reprise');
    assert.equal(host.run('CANAAN_NET.state().peers'), 2);
    assert.equal(host.run('game.heroes.length'), 3, 'toujours trois héros, pas de doublon');
    assert.ok(Math.abs(back.run('P.x') - JSON.parse(spot)[0]) < 40, 'Lina reprend là où elle était');
    assert.equal(seen(oren, linaId, 'h.away'), null, 'Oren voit Lina revenue');
    assert.equal(seen(back, orenId, 'h.name'), 'Oren', 'Lina revoit Oren');
    // Et elle rejoue : elle avance, l'hôte et Oren le voient.
    const linaX = host.run(L + '.player.x');
    back.run('keys.a=true');
    await step(40, [back, oren]);
    back.run('keys.a=false');
    await step(20, [back, oren]);
    assert.ok(host.run(L + '.player.x') < linaX - 50, 'l’hôte voit Lina rejouer');
    assert.ok(
      Math.abs(seen(oren, linaId, 'h.player.x') - host.run(L + '.player.x')) < 40,
      'Oren la voit au bon endroit'
    );

    // 7. L'hôte ferme le salon : les deux invités sont prévenus, le relais oublie le salon.
    host.run('CANAAN_NET.closeRoom()');
    await until(() => relay.rooms.size === 0, 'salon retiré du relais');
    for (const g of [back, oren])
      await until(() => g.run('__toasts.some(t=>/fermé/.test(t))'), 'invité prévenu de la fermeture');
    assert.equal(host.run('game.mode'), 'solo');
    assert.equal(host.run('game.heroes.length'), 1);
    for (const side of sides) assert.equal(side.errors.length, 0, side.errors.join('\n'));
  } finally {
    host.run('CANAAN_NET.closeRoom()');
    await relay.close();
  }
});
