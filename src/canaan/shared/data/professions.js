// @ts-check
// Métiers : pêche, cuisine, chasse, cueillette et travail du cuir. Niveaux (1 à 40), qualités débloquées,
// catalogues (poissons, gibier, viandes, recettes, herbes) et tables de pêche.
// Les règles sont dans shared/rules/professions.js ; les bancs, herbes, dessins et fenêtres dans scripts/.
// Module partagé pur (shared/data) : aucune dépendance au navigateur, au réseau ni aux autres couches.
import { deepFreeze } from '../freeze.js';

// Les cinq métiers d'un héros.
export const PROF_SKILLS = Object.freeze(['fishing', 'cooking', 'hunting', 'herbalism', 'leatherworking']);
// ---------------------------------------------------------------- Données
export const PROF_MAX_LEVEL = 40;
// Niveau requis pour chaque qualité (Commun, Peu commun, Rare, Épique, Légendaire, Mythique).
export const PROF_QUALITY_LEVEL = deepFreeze([1, 6, 12, 20, 28, 35]);
export const PROF_QUALITY_MULT = deepFreeze([1, 1.3, 1.75, 2.3, 3.2, 4.5]);
export const PROF_BUFF_PCT = deepFreeze([5, 7, 9, 12, 15, 19]);
// Anciennes qualités (huit, avec Héroïque et Céleste) converties une seule fois vers les six actuelles.
export const PROF_OLD_QUALITY = deepFreeze([0, 1, 2, 3, 3, 4, 5, 5]);
// Poissons : nom, icône, recette, couleurs du dessin de la collection, où le trouver et petite bio.
export const PROF_FISH = deepFreeze({
  // Poisson doré : seulement par la quête « Le poisson du vieux pêcheur » (aucun banc).
  dore: {
    name: 'Poisson doré',
    icon: '⟦fish_dore⟧',
    recipe: 'dore',
    colors: ['#f0c030', '#b88410', '#fff0a0'],
    where: 'L’étang d’Éloi (quête « Le poisson du vieux pêcheur »)',
    bio: 'Le poisson que le vieil Éloi a poursuivi pendant quarante ans. Il ne se montre qu’à ceux qui savent lire les remous.'
  },
  gardon: {
    name: 'Gardon',
    icon: '⟦fish_gardon⟧',
    recipe: 'soupe',
    colors: ['#c8ccd0', '#8a9098', '#eef2f4'],
    where: 'Lacs des Plaines et de la Forêt ancienne',
    bio: 'Petit poisson argenté des lacs tranquilles. Il se promène en bande et adore les miettes de pain que les enfants du camp lui lancent.'
  },
  truite: {
    name: 'Truite',
    icon: '⟦fish_truite⟧',
    recipe: 'grillade',
    colors: ['#8a9a6a', '#5a6a42', '#d8c8a0'],
    where: 'Lacs des forêts et lacs scintillants',
    bio: 'Rapide et tachetée, elle file dans les eaux fraîches. Les anciens disent qu’une truite qui saute annonce la pluie.'
  },
  carpe: {
    name: 'Carpe',
    icon: '⟦fish_carpe⟧',
    recipe: 'mijote',
    colors: ['#c8a040', '#8a6a20', '#f0d080'],
    where: 'Lacs des Plaines, du Marais et de la Forêt automnale',
    bio: 'Placide et gourmande, elle peut vivre plus vieille que le plus vieux des gardes. On raconte qu’une carpe dorée exauce un vœu… mais personne ne l’a jamais vue.'
  },
  silure: {
    name: 'Silure des oasis',
    icon: '⟦fish_silure⟧',
    recipe: 'epices',
    colors: ['#6a5a4a', '#3e3228', '#a8987a'],
    where: 'Oasis du Désert oublié',
    bio: 'Moustachu et un brin grognon, il dort au fond des oasis pendant la chaleur du jour. Les caravaniers le saluent avec respect.'
  },
  saumon: {
    name: 'Saumon',
    icon: '⟦fish_saumon⟧',
    recipe: 'fume',
    colors: ['#e8908a', '#a85a5a', '#f8d0c8'],
    where: 'En mer, tout autour de l’île',
    bio: 'Voyageur infatigable, il traverse la mer entière pour revenir là où il est né. Sa chair rose fait la fierté des fumoirs.'
  },
  thon: {
    name: 'Thon',
    icon: '⟦fish_thon⟧',
    recipe: 'ragout',
    colors: ['#3a5a8a', '#22385a', '#c8d8e8'],
    where: 'En mer, tout autour de l’île',
    bio: 'Puissant nageur de la haute mer, il file plus vite qu’un cheval au galop. Il faut des bras solides pour le remonter !'
  },
  espadon: {
    name: 'Espadon',
    icon: '⟦fish_espadon⟧',
    recipe: 'brochette',
    colors: ['#4a6a9a', '#2a4268', '#d8e4f0'],
    where: 'En mer (rare)',
    bio: 'Le seigneur des vagues, armé d’une épée naturelle. Les pêcheurs le surnomment « le chevalier des mers ».'
  },
  perche: {
    name: 'Perche',
    icon: '⟦fish_perche⟧',
    recipe: 'meuniere',
    colors: ['#9ab05a', '#5a6a2a', '#e8d890'],
    where: 'Lacs des Plaines verdoyantes',
    bio: 'Rayée de vert et de noir, la nageoire hérissée : elle chasse en bande au bord des roseaux.'
  },
  brochet: {
    name: 'Brochet',
    icon: '⟦fish_brochet⟧',
    recipe: 'quenelles',
    colors: ['#6a8a5a', '#3a5a32', '#d0d8a0'],
    where: 'Lacs de la Forêt ancienne et de la Forêt automnale',
    bio: 'Le loup des lacs : il guette, immobile, puis jaillit comme une flèche. Gare à ses dents !'
  },
  anguille: {
    name: 'Anguille',
    icon: '⟦fish_anguille⟧',
    recipe: 'fumee',
    colors: ['#5a5a3a', '#32321e', '#a8a070'],
    where: 'Lacs du Marais brumeux',
    bio: 'Glissante comme la brume, elle se faufile dans la vase. On dit qu’elle traverse les prés les nuits de pluie.'
  },
  merou: {
    name: 'Mérou',
    icon: '⟦fish_merou⟧',
    recipe: 'merou',
    colors: ['#a86a4a', '#6a3e28', '#e8c0a0'],
    where: 'En mer, tout autour de l’île',
    bio: 'Gros, placide et curieux, il vient regarder les pêcheurs de ses yeux ronds avant de mordre.'
  },
  raie: {
    name: 'Raie',
    icon: '⟦fish_raie⟧',
    recipe: 'raie',
    colors: ['#7a8aa0', '#4a5a70', '#d8e0ea'],
    where: 'En mer (rare)',
    bio: 'Elle vole sous les vagues comme un grand oiseau plat. Les marins disent qu’elle porte chance.'
  },
  lune: {
    name: 'Poisson-lune astral',
    icon: '⟦fish_lune⟧',
    recipe: 'astral',
    colors: ['#c8b0ff', '#8a6ad8', '#fff0ff'],
    where: 'Lacs scintillants de la Forêt enchantée',
    bio: 'Il brille doucement sous la surface. Certains pensent qu’il est tombé du ciel le jour où l’Aube s’est brisée.'
  },
  // Poissons des lacs souterrains (les Tréfonds).
  aveugle: {
    name: 'Poisson aveugle',
    icon: '⟦fish_aveugle⟧',
    recipe: 'papillote',
    colors: ['#e8d8d0', '#b0a098', '#fff8f4'],
    where: 'Lacs noirs des Galeries d’Argile et de la Nécropole (Tréfonds)',
    bio: 'Pâle comme la craie et sans yeux, il se repère aux remous. Les nains disent qu’il entend battre le cœur des pêcheurs.'
  },
  lanterne: {
    name: 'Poisson-lanterne',
    icon: '⟦fish_lanterne⟧',
    recipe: 'lanterne',
    colors: ['#3a4a6a', '#1e2a40', '#ffe070'],
    where: 'Lacs de Khaz-Ombral et de Fangeval (Tréfonds)',
    bio: 'Une petite lumière pend au bout de sa nageoire. Dans le noir des Tréfonds, c’est lui qui trouve les pêcheurs.'
  },
  murene: {
    name: 'Murène des grottes',
    icon: '⟦fish_murene⟧',
    recipe: 'murene',
    colors: ['#5a6a3a', '#34401e', '#c8d080'],
    where: 'Lacs souterrains (Tréfonds)',
    bio: 'Elle se cache entre les roches immergées et mord tout ce qui passe. Même les nains la pêchent avec des gants.'
  },
  fangeux: {
    name: 'Silure fangeux',
    icon: '⟦fish_fangeux⟧',
    recipe: 'fangeux',
    colors: ['#5a5034', '#3a3420', '#a89a6a'],
    where: 'Lacs troubles de Fangeval (Tréfonds)',
    bio: 'Il vit dans la boue tiède et mange les spores qui tombent des champignons. Son goût est… surprenant.'
  }
});
// Gibier : animaux du monde qu'on peut chasser (zones : biomes où ils vivent), viande obtenue et petite bio.
export const PROF_GAME = deepFreeze({
  lapin: {
    name: 'Lièvre',
    meat: 'lievre',
    zones: [0, 1, 5],
    where: 'Plaines et Forêt ancienne',
    bio: 'Vif et méfiant, il détale au moindre bruit. Approche-toi doucement… ou vise de loin avec un arc !'
  },
  cerf: {
    name: 'Cerf',
    meat: 'venaison',
    zones: [0, 1, 3, 5],
    where: 'Plaines et forêts',
    bio: 'Majestueux roi des forêts, il sent le chasseur de loin. Ses bois tombent chaque hiver et repoussent au printemps.'
  },
  mouton: {
    name: 'Mouton sauvage',
    meat: 'gigot',
    zones: [0],
    where: 'Troupeaux des Plaines',
    bio: 'Il broute paisiblement en troupeau et ne se méfie de rien. Un peu trop, peut-être.'
  },
  grenouille: {
    name: 'Grenouille',
    meat: 'cuisses',
    zones: [2],
    where: 'Bord de l’eau du Marais',
    bio: 'Elle chante tout le soir dans le marais. Ses cuisses sautées sont un mets de choix au Camp de l’Aurore.'
  },
  faisan: {
    name: 'Faisan',
    meat: 'faisan',
    zones: [1, 3],
    where: 'Forêt ancienne et Forêt automnale',
    bio: 'Superbe et bruyant, il s’envole dans un grand fracas d’ailes quand on le surprend dans les fougères.'
  },
  canard: {
    name: 'Canard colvert',
    meat: 'canard',
    zones: [2],
    where: 'Bord de l’eau du Marais',
    bio: 'Il barbote toute la journée entre les roseaux et cancane au moindre bruit.'
  },
  chevre: {
    name: 'Chèvre des sables',
    meat: 'chevre',
    zones: [4],
    where: 'Désert oublié',
    bio: 'Elle grimpe sur les dunes et les rochers brûlants, et broute ce que personne d’autre ne veut.'
  },
  lezard: {
    name: 'Lézard des dunes',
    meat: 'lezard',
    zones: [4],
    where: 'Désert oublié',
    bio: 'Il file entre les pierres chaudes plus vite qu’on ne cligne des yeux. Grillé, il paraît que c’est délicieux.'
  },
  astral: {
    name: 'Bête astrale',
    meat: 'astrale',
    zones: [5],
    where: 'Forêt enchantée (cerfs et lièvres lumineux)',
    bio: 'Cerfs et lièvres baignés de lumière d’étoiles. On dit que leur chair garde un peu de la magie du ciel.'
  },
  crabe: {
    name: 'Crabe des sables',
    meat: 'crabe',
    zones: [0, 1, 2, 3, 4, 5],
    where: 'Plages de toute l’île',
    bio: 'Il fait le tour de l’île en marchant de côté, toujours au bord des vagues, et file à la moindre ombre. Sa chair est douce et sucrée.'
  },
  // Gibier des Tréfonds (zones 6 à 9 : Galeries, Cité Engloutie, Nécropole, Fangeval).
  taupe: {
    name: 'Taupe des cavernes',
    meat: 'taupe',
    zones: [6, 7, 9],
    where: 'Galeries d’Argile et Fangeval (Tréfonds)',
    bio: 'Grosse comme un chien, aveugle et têtue, elle creuse sans cesse. Les nains en font un ragoût réputé.'
  },
  salamandre: {
    name: 'Salamandre des ruines',
    meat: 'salamandre',
    zones: [7, 8],
    where: 'Cité Engloutie et Nécropole (Tréfonds)',
    bio: 'Elle file entre les pierres froides, sa peau brille d’un orange de braise. On dit qu’elle ne craint pas le feu.'
  },
  crapaud: {
    name: 'Crapaud des fanges',
    meat: 'cuisses',
    zones: [9],
    where: 'Boue de Fangeval (Tréfonds)',
    bio: 'Gros, verruqueux et bruyant, il coasse toute la nuit éternelle des Tréfonds. Ses cuisses valent celles des grenouilles.'
  }
});
export const PROF_MEAT = deepFreeze({
  lievre: { name: 'Viande de lièvre', icon: '⟦meat_lievre⟧' },
  venaison: { name: 'Venaison', icon: '⟦meat_venaison⟧' },
  gigot: { name: 'Gigot', icon: '⟦meat_gigot⟧' },
  cuisses: { name: 'Cuisses de grenouille', icon: '⟦meat_cuisses⟧' },
  astrale: { name: 'Chair astrale', icon: '⟦meat_astrale⟧' },
  faisan: { name: 'Viande de faisan', icon: '⟦meat_faisan⟧' },
  canard: { name: 'Magret de canard', icon: '⟦meat_canard⟧' },
  chevre: { name: 'Viande de chèvre', icon: '⟦meat_chevre⟧' },
  lezard: { name: 'Queue de lézard', icon: '⟦meat_lezard⟧' },
  taupe: { name: 'Viande de taupe', icon: '⟦meat_taupe⟧' },
  salamandre: { name: 'Queue de salamandre', icon: '⟦meat_salamandre⟧' },
  crabe: { name: 'Chair de crabe', icon: '⟦meat_crabe⟧' }
});
// Recettes : effet du repas. kind : heal / mana (tout de suite), hot / regen (sur la durée), buff (bonus).
// count : ingrédients par repas (1 par défaut ; 2 pour les festins, les repas aux effets les plus forts).
export const PROF_RECIPES = deepFreeze({
  soupe: { name: 'Soupe de gardon', icon: '⟦meal_soupe⟧', fish: 'gardon', kind: 'heal' },
  grillade: { name: 'Truite grillée', icon: '⟦meal_grillade⟧', fish: 'truite', kind: 'mana' },
  mijote: { name: 'Carpe mijotée', icon: '⟦meal_mijote⟧', fish: 'carpe', kind: 'hot', seconds: 5 },
  epices: {
    name: 'Silure aux épices',
    icon: '⟦meal_epices⟧',
    fish: 'silure',
    kind: 'buff',
    stat: 'speed',
    seconds: 120
  },
  fume: {
    name: 'Saumon fumé',
    icon: '⟦meal_fume⟧',
    fish: 'saumon',
    kind: 'buff',
    stat: 'damage',
    seconds: 60
  },
  ragout: {
    name: 'Ragoût de thon',
    icon: '⟦meal_ragout⟧',
    fish: 'thon',
    kind: 'buff',
    stat: 'armor',
    seconds: 60
  },
  brochette: {
    name: 'Brochette d’espadon',
    icon: '⟦meal_brochette⟧',
    fish: 'espadon',
    kind: 'buff',
    stat: 'feast',
    seconds: 120,
    count: 2
  },
  astral: {
    name: 'Festin astral',
    icon: '⟦meal_astral⟧',
    fish: 'lune',
    kind: 'regen',
    seconds: 10,
    count: 2
  },
  civet: { name: 'Civet de lièvre', icon: '⟦meal_civet⟧', fish: 'lievre', kind: 'both' },
  roti: {
    name: 'Rôti de venaison',
    icon: '⟦meal_roti⟧',
    fish: 'venaison',
    kind: 'buff',
    stat: 'warrior',
    seconds: 120
  },
  gigot: { name: 'Gigot aux herbes', icon: '⟦meal_gigot⟧', fish: 'gigot', kind: 'hot', seconds: 8 },
  cuisses: {
    name: 'Cuisses de grenouille sautées',
    icon: '⟦meal_cuisses⟧',
    fish: 'cuisses',
    kind: 'buff',
    stat: 'speed',
    seconds: 180
  },
  banquet: {
    name: 'Banquet céleste',
    icon: '⟦meal_banquet⟧',
    fish: 'astrale',
    kind: 'regen',
    seconds: 15,
    count: 2
  },
  meuniere: { name: 'Perche meunière', icon: '⟦meal_meuniere⟧', fish: 'perche', kind: 'heal' },
  quenelles: {
    name: 'Quenelles de brochet',
    icon: '⟦meal_quenelles⟧',
    fish: 'brochet',
    kind: 'buff',
    stat: 'damage',
    seconds: 90
  },
  fumee: { name: 'Anguille fumée', icon: '⟦meal_fumee⟧', fish: 'anguille', kind: 'hot', seconds: 6 },
  merou: {
    name: 'Mérou grillé',
    icon: '⟦meal_merou⟧',
    fish: 'merou',
    kind: 'buff',
    stat: 'armor',
    seconds: 90
  },
  raie: { name: 'Raie aux câpres', icon: '⟦meal_raie⟧', fish: 'raie', kind: 'both' },
  faisan: {
    name: 'Faisan rôti',
    icon: '⟦meal_faisan⟧',
    fish: 'faisan',
    kind: 'buff',
    stat: 'speed',
    seconds: 120
  },
  magret: { name: 'Magret de canard', icon: '⟦meal_magret⟧', fish: 'canard', kind: 'both' },
  chevre: { name: 'Ragoût de chèvre', icon: '⟦meal_chevre⟧', fish: 'chevre', kind: 'hot', seconds: 8 },
  lezard: {
    name: 'Brochette de lézard',
    icon: '⟦meal_lezard⟧',
    fish: 'lezard',
    kind: 'buff',
    stat: 'damage',
    seconds: 60
  },
  crabe: {
    name: 'Crabe farci',
    icon: '⟦meal_crabe⟧',
    fish: 'crabe',
    kind: 'buff',
    stat: 'armor',
    seconds: 120
  },
  // Infusions des herbes de la cueillette.
  infmenthe: { name: 'Infusion de menthe', icon: '⟦meal_infmenthe⟧', fish: 'menthe', kind: 'mana' },
  tisane: { name: 'Tisane de sauge', icon: '⟦meal_tisane⟧', fish: 'sauge', kind: 'heal' },
  bouillon: { name: 'Bouillon des brumes', icon: '⟦meal_bouillon⟧', fish: 'mousse', kind: 'hot', seconds: 6 },
  soupeortie: {
    name: 'Soupe d’ortie',
    icon: '⟦meal_soupeortie⟧',
    fish: 'ortie',
    kind: 'buff',
    stat: 'armor',
    seconds: 120
  },
  aloes: { name: 'Jus d’aloès', icon: '⟦meal_aloes⟧', fish: 'aloes', kind: 'regen', seconds: 8 },
  nectar: { name: 'Nectar de lys étoilé', icon: '⟦meal_nectar⟧', fish: 'lys', kind: 'regen', seconds: 12 },
  // Recette de la grand-mère d'Éloi : apprise en terminant sa quête.
  dore: {
    name: 'Poisson doré en croûte de sel',
    icon: '⟦meal_dore⟧',
    fish: 'dore',
    kind: 'buff',
    stat: 'feast',
    seconds: 240,
    quest: 5
  },
  // Recette d'Amira : apprise en rendant son eau à l'oasis.
  tajine: { name: 'Tajine de l’oasis', icon: '⟦meal_tajine⟧', fish: 'silure', kind: 'both', quest: 25 },
  // Recettes des Tréfonds (taverne de Dorn, Forteresse de Durgrim, ou n'importe quelle cuisinière).
  papillote: {
    name: 'Papillote de poisson aveugle',
    icon: '⟦meal_papillote⟧',
    fish: 'aveugle',
    kind: 'heal'
  },
  lanterne: {
    name: 'Poisson-lanterne flambé',
    icon: '⟦meal_lanterne⟧',
    fish: 'lanterne',
    kind: 'buff',
    stat: 'damage',
    seconds: 90
  },
  murene: { name: 'Murène en ragoût', icon: '⟦meal_murene⟧', fish: 'murene', kind: 'both' },
  fangeux: { name: 'Silure fangeux fumé', icon: '⟦meal_fangeux⟧', fish: 'fangeux', kind: 'hot', seconds: 7 },
  taupe: {
    name: 'Ragoût de taupe des nains',
    icon: '⟦meal_taupe⟧',
    fish: 'taupe',
    kind: 'buff',
    stat: 'armor',
    seconds: 120
  },
  salamandre: {
    name: 'Salamandre grillée',
    icon: '⟦meal_salamandre⟧',
    fish: 'salamandre',
    kind: 'buff',
    stat: 'speed',
    seconds: 120
  },
  racine: { name: 'Décoction de racine de pierre', icon: '⟦meal_racine⟧', fish: 'racine', kind: 'both' },
  lichen: { name: 'Thé de lichen', icon: '⟦meal_lichen⟧', fish: 'lichen', kind: 'mana' },
  pavot: { name: 'Infusion de pavot funèbre', icon: '⟦meal_pavot⟧', fish: 'pavot', kind: 'hot', seconds: 8 },
  champignon: {
    name: 'Velouté de champignons luisants',
    icon: '⟦meal_champignon⟧',
    fish: 'champignon',
    kind: 'buff',
    stat: 'feast',
    seconds: 120
  }
});
// Espèces selon l'eau : mer, lac scintillant, ou lac d'un biome (ordre des ZONES).
export const PROF_FISH_TABLES = deepFreeze({
  sea: [
    ['saumon', 35],
    ['thon', 30],
    ['merou', 20],
    ['espadon', 8],
    ['raie', 7]
  ],
  glow: [
    ['lune', 60],
    ['truite', 40]
  ],
  lake: [
    [
      ['gardon', 45],
      ['carpe', 30],
      ['perche', 25]
    ],
    [
      ['truite', 45],
      ['gardon', 30],
      ['brochet', 25]
    ],
    [
      ['carpe', 40],
      ['anguille', 35],
      ['gardon', 25]
    ],
    [
      ['carpe', 40],
      ['truite', 40],
      ['brochet', 20]
    ],
    [
      ['silure', 80],
      ['carpe', 20]
    ],
    [
      ['truite', 50],
      ['gardon', 30],
      ['lune', 20]
    ]
  ]
});
export const PROF_HERBS = deepFreeze({
  menthe: {
    name: 'Menthe sauvage',
    zone: 0,
    color: '#7ad87a',
    icon: '⟦herb_menthe⟧',
    where: 'Plaines verdoyantes'
  },
  sauge: {
    name: 'Sauge des bois',
    zone: 1,
    color: '#9ab8a0',
    icon: '⟦herb_sauge⟧',
    where: 'Forêt ancienne'
  },
  mousse: {
    name: 'Mousse des brumes',
    zone: 2,
    color: '#6ab0a0',
    icon: '⟦herb_mousse⟧',
    where: 'Marais brumeux'
  },
  ortie: {
    name: 'Ortie rousse',
    zone: 3,
    color: '#d8803a',
    icon: '⟦herb_ortie⟧',
    where: 'Forêt automnale'
  },
  aloes: {
    name: 'Aloès des sables',
    zone: 4,
    color: '#a8c860',
    icon: '⟦herb_aloes⟧',
    where: 'Désert oublié'
  },
  lys: { name: 'Lys étoilé', zone: 5, color: '#c8a8ff', icon: '⟦herb_lys⟧', where: 'Forêt enchantée' },
  // Herbes des Tréfonds.
  racine: {
    name: 'Racine de pierre',
    zone: 6,
    color: '#a87a4a',
    icon: '⟦herb_racine⟧',
    where: 'Galeries d’Argile (Tréfonds)'
  },
  lichen: {
    name: 'Lichen des ruines',
    zone: 7,
    color: '#8ac8b0',
    icon: '⟦herb_lichen⟧',
    where: 'Cité Engloutie (Tréfonds)'
  },
  pavot: {
    name: 'Pavot funèbre',
    zone: 8,
    color: '#a8f0c0',
    icon: '⟦herb_pavot⟧',
    where: 'Nécropole des Oubliés (Tréfonds)'
  },
  champignon: {
    name: 'Champignon luisant',
    zone: 9,
    color: '#e870c0',
    icon: '⟦herb_champignon⟧',
    where: 'Fangeval (Tréfonds)'
  }
});
// Prix de vente d'un repas : ce multiple du prix de ses ingrédients (cuisiner rapporte).
export const PROF_MEAL_PRICE_FACTOR = 3;

// ---------------------------------------------------------------- Travail du cuir
// La chasse donne une peau (de la qualité de la prise) avec la viande. Le maroquinier tanne les peaux en cuir, puis
// coud les selles de monture (une par qualité, de Peu commun à Mythique), qui s'équipent dans l'onglet Montures (V).
// Peaux et cuirs sont des matériaux du sac (piles de 100), rangés dans hero.prof.hide ; value : prix d'une unité de
// qualité Commune chez le marchand (+ autant par qualité).
export const PROF_HIDES = deepFreeze({
  peau: { name: 'Peau brute', icon: '⟦hide_peau⟧', value: 3 },
  cuir: { name: 'Cuir tanné', icon: '⟦hide_cuir⟧', value: 9 }
});
// Tanner : PROF_TAN_HIDES peaux d'une qualité donnent un cuir de la même qualité (niveau de métier selon la qualité :
// PROF_QUALITY_LEVEL).
export const PROF_TAN_HIDES = 2;
// Selles, par qualité (indice dans GEAR_RARITIES ; 0 : aucune selle) : cuirs demandés, de cette qualité ou meilleurs
// (les moins bons d'abord), et or. Le niveau de travail du cuir requis est celui de la qualité (PROF_QUALITY_LEVEL).
export const PROF_SADDLE_LEATHER = deepFreeze([0, 6, 10, 14, 18, 24]);
export const PROF_SADDLE_GOLD = deepFreeze([0, 500, 2000, 6000, 15000, 40000]);

// ---------------------------------------------------------------- Démantèlement et poudres d'enchantement
// Démanteler une pièce d'équipement (bouton ⚒ du sac, partout, même en donjon) la réduit en poudre. Les poudres sont
// des matériaux (piles de 100) qui se vendent chez le marchand ; value : prix d'une unité.
export const PROF_DUSTS = deepFreeze({
  poussiere: { name: 'Poussière d’enchantement', icon: '⟦dust_poussiere⟧', color: '#c8b8f0', value: 6 },
  essence: { name: 'Essence d’enchantement', icon: '⟦dust_essence⟧', color: '#7aa8ff', value: 40 },
  eclat: { name: 'Éclat d’enchantement', icon: '⟦dust_eclat⟧', color: '#ffb84a', value: 180 }
});
// Ce que donne une pièce selon sa qualité (rang dans GEAR_RARITIES : Commun 0 … Mythique 5) : [poudre, min, max].
export const PROF_SALVAGE = deepFreeze([
  [['poussiere', 1, 2]],
  [['poussiere', 2, 3]],
  [
    ['essence', 1, 1],
    ['poussiere', 1, 2]
  ],
  [['essence', 2, 2]],
  [
    ['eclat', 1, 1],
    ['essence', 1, 1]
  ],
  [['eclat', 2, 2]]
]);
// Sacoche de butin : quand le sac est plein, un objet Rare ou mieux y est rangé (10 places) ; un objet moins bon,
// ou un objet qui ne trouve plus de place dans la sacoche, est démantelé. Rien n'est jamais perdu.
export const SATCHEL_SIZE = 10;
export const SATCHEL_MIN_RARITY = 2;

// ---------------------------------------------------------------- Fouilles (pelle)
// La pelle s'achète chez le marchand ; c'est un objet de l'inventaire (une case). Chaque coup de pelle sur la terre,
// l'herbe ou le sable de l'île peut faire sortir un peu d'or, un trésor à vendre ou une relique à collectionner.
export const PROF_SHOVEL_PRICE = 12000;
// Trésors : objets de l'inventaire (piles de 100) qui ne servent qu'à être vendus. value : prix d'une unité chez le
// marchand (en or) ; weight : chance relative d'en trouver un. Sans tranche (band) : trésors enfouis (pelle).
export const PROF_TREASURES = deepFreeze({
  tesson: { name: 'Tesson de poterie', icon: '⟦treasure_tesson⟧', value: 8, weight: 26 },
  fer_cheval: { name: 'Fer à cheval rouillé', icon: '⟦treasure_fer_cheval⟧', value: 14, weight: 20 },
  piece: { name: 'Pièce ancienne', icon: '⟦treasure_piece⟧', value: 22, weight: 18 },
  bouton: { name: 'Bouton de nacre', icon: '⟦treasure_bouton⟧', value: 30, weight: 12 },
  cle: { name: 'Clé rouillée', icon: '⟦treasure_cle⟧', value: 40, weight: 9 },
  anneau: { name: 'Anneau terni', icon: '⟦treasure_anneau⟧', value: 65, weight: 6 },
  ambre: { name: 'Éclat d’ambre', icon: '⟦treasure_ambre⟧', value: 95, weight: 4 },
  pepite: { name: 'Grosse pépite d’or', icon: '⟦treasure_pepite⟧', value: 140, weight: 3 },
  ecu: { name: 'Écu des anciens rois', icon: '⟦treasure_ecu⟧', value: 200, weight: 1.5 },
  perle: { name: 'Perle noire', icon: '⟦treasure_perle⟧', value: 280, weight: 0.8 },
  // Trésors des monstres (band : tranche de niveau du butin, 0 pour les niveaux 1 à 10 … 5 pour 51 à 60) : ils ne
  // sortent pas de terre ; chaque ennemi de cette tranche peut en lâcher un (le premier 3 fois sur 4).
  breloque: { name: 'Breloque de cuivre', icon: '⟦treasure_breloque⟧', value: 6, weight: 3, band: 0 },
  de_argent: { name: 'Dé à coudre en argent', icon: '⟦treasure_de_argent⟧', value: 13, weight: 1, band: 0 },
  coupe: { name: 'Coupe d’étain', icon: '⟦treasure_coupe⟧', value: 16, weight: 3, band: 1 },
  medaillon: { name: 'Médaillon gravé', icon: '⟦treasure_medaillon⟧', value: 32, weight: 1, band: 1 },
  statuette: { name: 'Statuette d’ivoire', icon: '⟦treasure_statuette⟧', value: 32, weight: 3, band: 2 },
  calice: { name: 'Calice ciselé', icon: '⟦treasure_calice⟧', value: 64, weight: 1, band: 2 },
  broche: { name: 'Broche d’argent', icon: '⟦treasure_broche⟧', value: 56, weight: 3, band: 3 },
  miroir: { name: 'Miroir doré', icon: '⟦treasure_miroir⟧', value: 112, weight: 1, band: 3 },
  masque: { name: 'Masque cérémoniel', icon: '⟦treasure_masque⟧', value: 88, weight: 3, band: 4 },
  diademe: { name: 'Diadème ancien', icon: '⟦treasure_diademe⟧', value: 176, weight: 1, band: 4 },
  idole: { name: 'Idole d’or', icon: '⟦treasure_idole⟧', value: 128, weight: 3, band: 5 },
  couronne: { name: 'Couronne des rois oubliés', icon: '⟦treasure_couronne⟧', value: 256, weight: 1, band: 5 }
});
// Reliques : trois par biome de l'île (zone : rang dans ZONES), à collectionner (onglet Fouilles de la touche Y).
// Elles ne vont pas dans le sac et ne se vendent pas.
export const PROF_RELICS = deepFreeze({
  toupie: {
    name: 'Toupie de bois peint',
    icon: '⟦relic_toupie⟧',
    zone: 0,
    bio: 'Un jouet d’enfant aux couleurs presque effacées. Elle tourne encore, en chantonnant un peu.'
  },
  sifflet: {
    name: 'Sifflet de berger',
    icon: '⟦relic_sifflet⟧',
    zone: 0,
    bio: 'Taillé dans un os de mouton. Les moutons sauvages des Plaines dressent encore l’oreille quand il sonne.'
  },
  medaille: {
    name: 'Médaille des premiers colons',
    icon: '⟦relic_medaille⟧',
    zone: 0,
    bio: 'Frappée pour ceux qui ont allumé le premier feu du Camp de l’Aurore. Le nom gravé au dos est illisible.'
  },
  gland: {
    name: 'Gland de bronze',
    icon: '⟦relic_gland⟧',
    zone: 1,
    bio: 'Les druides en enterraient un au pied de chaque arbre planté. Celui-ci n’a jamais germé… pour l’instant.'
  },
  masque_ecorce: {
    name: 'Masque d’écorce',
    icon: '⟦relic_masque_ecorce⟧',
    zone: 1,
    bio: 'Porté lors des fêtes de la sève. On raconte qu’il laisse entendre le murmure des vieux chênes.'
  },
  flute: {
    name: 'Pipeau de sureau',
    icon: '⟦relic_flute⟧',
    zone: 1,
    bio: 'Trois trous seulement, mais un son si doux que les oiseaux de la Forêt ancienne lui répondent.'
  },
  grenouille: {
    name: 'Grenouille de jade',
    icon: '⟦relic_grenouille⟧',
    zone: 2,
    bio: 'Une statuette porte-bonheur des pêcheurs du marais. Elle est toujours un peu humide au toucher.'
  },
  fiole: {
    name: 'Fiole de brume',
    icon: '⟦relic_fiole⟧',
    zone: 2,
    bio: 'Bouchée à la cire depuis des siècles : la brume prisonnière tourbillonne encore à l’intérieur.'
  },
  cloche: {
    name: 'Cloche engloutie',
    icon: '⟦relic_cloche⟧',
    zone: 2,
    bio: 'Elle appelait les barques avant que le village ne disparaisse sous les eaux. Elle sent la vase et le vieux bronze.'
  },
  feuille: {
    name: 'Feuille d’or fin',
    icon: '⟦relic_feuille⟧',
    zone: 3,
    bio: 'Une feuille d’érable battue dans l’or le plus pur, offerte jadis au plus beau des automnes.'
  },
  sceau: {
    name: 'Sceau du bûcheron',
    icon: '⟦relic_sceau⟧',
    zone: 3,
    bio: 'La marque de la guilde des bûcherons : une hache et un gland. Chaque tronc vendu en portait l’empreinte.'
  },
  gobelet: {
    name: 'Gobelet d’érable',
    icon: '⟦relic_gobelet⟧',
    zone: 3,
    bio: 'On y buvait le cidre chaud de la fête des récoltes. Une odeur de pomme cuite s’en échappe encore.'
  },
  scarabee: {
    name: 'Scarabée d’émeraude',
    icon: '⟦relic_scarabee⟧',
    zone: 4,
    bio: 'Les caravaniers le cousaient à leur turban pour ne jamais perdre le chemin de l’oasis.'
  },
  sablier: {
    name: 'Sablier fêlé',
    icon: '⟦relic_sablier⟧',
    zone: 4,
    bio: 'Le sable y coule vers le haut. Personne n’a jamais su pourquoi, et personne n’ose le réparer.'
  },
  masque_soleil: {
    name: 'Masque solaire',
    icon: '⟦relic_masque_soleil⟧',
    zone: 4,
    bio: 'Le masque d’or des prêtres du Désert oublié. Il reste tiède, même au cœur de la nuit.'
  },
  plume: {
    name: 'Plume d’étoile',
    icon: '⟦relic_plume⟧',
    zone: 5,
    bio: 'Tombée d’un oiseau qu’aucun chasseur n’a jamais vu. Elle luit doucement dans le noir.'
  },
  boite: {
    name: 'Boîte à musique',
    icon: '⟦relic_boite⟧',
    zone: 5,
    bio: 'Quand on l’ouvre, elle joue une berceuse que tous les habitants de l’île ont l’impression de connaître.'
  },
  oeuf: {
    name: 'Œuf de cristal',
    icon: '⟦relic_oeuf⟧',
    zone: 5,
    bio: 'Quelque chose remue parfois à l’intérieur. Les elfes disent qu’il éclora le jour où l’île n’aura plus peur.'
  }
});
