// État d'une partie : l'objet game regroupe ce qui appartient au monde et aux héros.
// Phase 2 de la conception du coopératif : l'état est un objet passé aux fonctions, plus des variables éparses.
// game.hero est le héros de l'hôte. Les invités rejoindront game plus tard, chacun avec le même format de héros.
// Métiers d'un héros neuf : profFresh (shared/rules/professions.js).
// Types : CanaanGame, CanaanHero, CanaanWorld… (scripts/types.d.ts).
// Valeur d'attente d'un champ posé avant toute lecture (P à sa création, cartes à la génération) : ses lecteurs le
// trouvent toujours rempli, d'où son type non nul dans types.d.ts.
/** @type {any} */
const NOT_YET_SET = null;
/** @type {CanaanGame} */
const game = {
  // solo, host (salon ouvert à des invités) ou guest (connecté au monde d'un hôte, sans simulation locale).
  mode: 'solo',
  hero: {
    // Position, PV, mana, or : l'objet P de canaan-game-core y est rattaché à sa création.
    player: NOT_YET_SET,
    // Niveau du personnage (1 à 60) et expérience vers le niveau suivant (progression.js).
    level: 1,
    exp: 0,
    // Inventaire et équipement de départ.
    inventory: [{ id: 'armor1', name: 'Tunique du voyageur', slot: 'armor', level: 1, rarity: 'Commun' }],
    equipment: {
      weapon: null,
      armor: null,
      helm: null,
      boots: null,
      shoulders: null,
      gloves: null,
      neck: null,
      ring: null,
      ring2: null
    },
    // Compteur de victimes.
    kills: 0,
    // Intention du joueur pour le prochain pas : direction voulue (-1 à 1), attaque de base maintenue
    // ('quick', 'heavy' ou null) et point visé. L'interface la remplit (clavier, tactile, souris) ;
    // un invité l'enverra par le réseau.
    intent: { dx: 0, dy: 0, attack: null, skill: null, aimX: 0, aimY: 0 },
    // Classe (Druide, Paladin, Assassin, Élémentaliste) et talents équipés (5 au plus, selon le niveau).
    classe: { id: null, talents: [] },
    // Quêtes et histoire (shared/rules/quests.js : sanitizeQuests).
    quetes: { active: {}, done: {}, flags: {}, choices: {}, track: null, troc: 0, shells: [], paid: 0 },
    // Artéfacts de l'Arène : rang de chaque artéfact possédé et quatre emplacements.
    artefacts: { ranks: {}, equipped: [null, null, null, null] },
    // Records de l'Arène des Épreuves.
    arena: { best: 0, attempts: 0, completed: false, lastBoss: '' },
    // Métiers : pêche et cuisine (niveaux, poissons, repas).
    prof: profFresh()
  },
  // Monde de l'aventure : carte, entités simulées, coffres, boss de monde et instance en cours.
  // Les particules et les textes flottants n'en font pas partie : ce sont des effets d'affichage.
  world: {
    // Grille de tuiles et décor affichés ; canaan-game-core crée l'océan initial, canaan-world-generation l'île.
    tiles: [],
    decor: [],
    // Carte extérieure, gardée pendant une instance pour y revenir.
    overworld: NOT_YET_SET,
    overdecor: NOT_YET_SET,
    // Les Tréfonds, sous l'île (underground.js) : même taille et mêmes coordonnées que l'île.
    underworld: NOT_YET_SET,
    underdecor: NOT_YET_SET,
    // Couche affichée : 'surface' (l'île) ou 'under' (les Tréfonds) ; couche de retour d'une instance.
    layer: 'surface',
    returnLayer: 'surface',
    monsters: [],
    projectiles: [],
    drops: [],
    npcs: [],
    // Coffres présents dans la zone courante, et coffres secrets déjà ouverts (sauvegardés).
    chests: [],
    openedChests: [],
    // Fin de réapparition de chaque boss de monde (sauvegardé).
    worldBossTimers: {},
    // Donjon, raid ou Arène en cours (null dans le monde extérieur) et position de retour.
    instance: null,
    returnPos: null,
    clock: 0
  },
  // Héros présents dans l'aventure : l'hôte d'abord (ci-dessous), puis les invités présents (3 au plus).
  heroes: [],
  // Invités enregistrés dans l'aventure (présents ou non), par identifiant : 6 au plus (canaan-group).
  guests: {},
  // Relais d'affichage : ce que la simulation veut montrer (messages, chat). Sans interface, rien n'est affiché
  // et la simulation n'accède jamais à l'écran ; canaan-game-core y branche ses fonctions d'affichage.
  view: { notify() {}, chat() {}, remote() {}, fx() {} }
};
game.heroes.push(game.hero);
// Crée un héros au format de game.hero : équipement vide, sac vide, aucun talent ni artéfact.
// Ses PV maximum viennent de son équipement ; il n'est ajouté à game.heroes que par l'appelant.
/**
 * @param {{ name?: string, x: number, y: number, equipment?: Record<string, CanaanItem | null> }} options
 * @returns {CanaanHero}
 */
function canaanCreateHero({ name = 'Allié', x, y, equipment = {} }) {
  const hero = {
    name,
    player: {
      x,
      y,
      vx: 0,
      vy: 0,
      hp: 1,
      mhp: 1,
      mp: CANAAN_BASE_MANA,
      mmp: CANAAN_BASE_MANA,
      gold: 0,
      // Petite monnaie : argent et cuivre (0 à 9 999 cuivre ; 100 cuivre = 1 argent, 100 argent = 1 or).
      copper: 0,
      face: 1,
      anim: 0,
      atk: 0,
      dead: false
    },
    level: 1,
    exp: 0,
    inventory: [],
    equipment: {
      weapon: null,
      armor: null,
      helm: null,
      boots: null,
      shoulders: null,
      gloves: null,
      neck: null,
      ring: null,
      ring2: null,
      ...equipment
    },
    // Sacs portés (BAGS, 4 au plus) : chacun ajoute ses places aux 20 de l'inventaire.
    bags: [],
    // Points de raffinement (conversion de l'équipement et des gemmes) : ils raffinent l'arme de classe.
    refine: 0,
    kills: 0,
    intent: { dx: 0, dy: 0, attack: null, skill: null, aimX: x, aimY: y },
    classe: { id: null, talents: [] },
    quetes: { active: {}, done: {}, flags: {}, choices: {}, track: null, troc: 0, shells: [], paid: 0 },
    artefacts: { ranks: {}, equipped: [null, null, null, null] },
    arena: { best: 0, attempts: 0, completed: false, lastBoss: '' },
    prof: profFresh()
  };
  hero.player.mhp = hero.player.hp = characterStats(hero).maxHp;
  return hero;
}
// Places de l'inventaire d'un héros : 20, plus celles de ses sacs (inventorySlots, shared/rules/economy.js). Celles
// du héros affiché sont tenues à jour dans BAG_LIMIT (updateCapacity, à chaque changement de sacs).
function canaanBagLimit(hero) {
  return hero === game.hero ? BAG_LIMIT : inventorySlots(hero.bags);
}
// ---------------------------------------------------------------- Bourse : or, argent et cuivre
// L'or reste un entier (player.gold, les prix sont en or) ; l'argent et le cuivre sont la petite monnaie
// (player.copper, 0 à 9 999 cuivre). Ces aides comptent la bourse en cuivre.
function canaanWallet(hero) {
  return walletCopper(hero.player.gold, hero.player.copper);
}
function canaanSetWallet(hero, total) {
  const w = walletFrom(total);
  hero.player.gold = w.gold;
  hero.player.copper = w.copper;
}
// Gagner des pièces (en cuivre).
function canaanEarn(hero, copper) {
  if (copper > 0) canaanSetWallet(hero, canaanWallet(hero) + Math.floor(copper));
}
// Payer une somme en cuivre : false (rien ne change) si la bourse ne suffit pas.
function canaanPay(hero, copper) {
  const cost = Math.max(0, Math.floor(copper)),
    have = canaanWallet(hero);
  if (have < cost) return false;
  canaanSetWallet(hero, have - cost);
  return true;
}
// Une somme en texte : « 1 or 20 argent 5 cuivre » (les parties nulles sont omises ; « 0 cuivre » pour rien).
function canaanCoinsText(copper) {
  const c = splitCoins(copper),
    parts = [];
  if (c.gold) parts.push(tt('{n} or', { n: c.gold.toLocaleString('fr-FR') }));
  if (c.silver) parts.push(tt('{n} argent', { n: c.silver }));
  if (c.copper || !parts.length) parts.push(tt('{n} cuivre', { n: c.copper }));
  return parts.join(' ');
}
// Une somme en pièces (or, argent, cuivre : chaque nombre suivi de l'icône de sa pièce), pour l'interface. Prix (par défaut) : seules les parties non
// nulles ; bourse (full) : l'argent et le cuivre toujours, l'or dès qu'il y en a.
function canaanCoinsHtml(copper, full = false) {
  const c = splitCoins(copper),
    coin = (n, kind, name) =>
      '<span class="coin coin-' +
      kind +
      '" title="' +
      tt(name) +
      '">' +
      n.toLocaleString('fr-FR') +
      CANAAN_ICONS.svg('coin_' + kind) +
      '</span>';
  let html = '';
  if (c.gold) html += coin(c.gold, 'gold', 'Or');
  if (c.silver || full) html += coin(c.silver, 'silver', 'Argent');
  if (c.copper || full || !html) html += coin(c.copper, 'copper', 'Cuivre');
  return '<span class="coins">' + html + '</span>';
}
// Message de butin : à l'écran pour l'hôte, dans le chat pour un allié.
// Un invité en ligne reçoit aussi le message sur son écran (game.view.remote, branché par canaan-net).
// Couche du monde : true dans les Tréfonds (hors instance). canaanHere : la chose (PNJ, gisement, coffre, animal)
// est sur la couche affichée (sans champ layer : à la surface).
function canaanUnder() {
  return game.world.layer === 'under' && !game.world.instance;
}
function canaanHere(o) {
  return (o?.layer === 'under') === (game.world.layer === 'under');
}
// Exploits pour les succès (achievements.js remplace ce relais vide une fois chargé).
/**
 * @param {CanaanHero} hero
 * @param {string} type
 * @param {...any} details
 */
function canaanAchieve(hero, type, ...details) {}
function canaanLootNotice(hero, message) {
  if (hero === game.hero) return game.view.notify(message);
  game.view.chat('Butin', hero.name + ' — ' + message);
  if (hero.peer) game.view.remote?.(hero, message);
}
