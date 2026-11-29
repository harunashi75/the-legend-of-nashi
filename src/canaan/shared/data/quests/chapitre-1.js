// @ts-check
// Histoire « Les Échos de l'Aurore », chapitre I — La Première Étincelle (Plaines verdoyantes, niveaux 1 à 10) :
// ses quêtes principales dans l'ordre de l'histoire, les demandes d'habitants devenues contrats de la guilde (3 à 5),
// puis les quêtes secondaires (501…) et d'exploration (701…) de la région.
// Rassemblées et gelées dans shared/data/quests.js (QUESTS), avec les autres chapitres, l'Interlude et les contrats ;
// export par défaut, comme les fiches de shared/data/dungeons/ : rien d'autre n'est exposé au jeu.
// Module partagé pur (shared/data) : aucune dépendance au navigateur, au réseau ni aux autres couches.

export default [
  // ---------------------------------------------------------------- Histoire
  {
    id: 1,
    chapter: 0,
    main: true,
    title: 'La lumière tombée du ciel',
    npc: 'liora',
    site: 'q1',
    level: 2,
    summary:
      'Cette nuit, une lumière est tombée juste à l’est du Camp de l’Aurore. Liora, la jeune éclaireuse du camp, l’a vue tomber, et elle n’ose pas aller voir seule.',
    steps: [
      { k: 'trail', text: 'Suivre les traces lumineuses depuis le camp' },
      {
        k: 'pick',
        n: 4,
        spread: [2, 5],
        icon: '✨',
        item: 'Éclat d’étoile',
        label: 'Ramasser l’éclat',
        text: 'Ramasser les éclats tombés autour du cristal'
      },
      {
        k: 'wave',
        waves: [2, 3],
        mobs: ['Slime'],
        what: 'le cristal',
        art: 'crystal',
        at: [0, 1],
        label: 'Rendre ses éclats au cristal',
        text: 'Protéger le cristal des slimes attirés par sa lumière'
      }
    ],
    reward: { gold: 60, text: 'L’étincelle tombée du ciel t’a choisi' },
    talk: {
      offer: [
        'Tu l’as vue, toi aussi ? Une lumière est tombée cette nuit, juste à l’est du camp ! Ma mère disait que les étoiles qui tombent cherchent quelqu’un.',
        'Elle a laissé des traces qui brillent dans l’herbe. Viens avec moi, s’il te plaît. Je suis éclaireuse… mais je n’ai jamais rien éclairé de plus grand qu’un terrier.'
      ],
      active:
        'Les traces partent vers l’est du camp. Suis-les jusqu’au bout, je reste derrière toi. Un peu derrière.',
      ready:
        'Le cristal s’est posé dans ta main… et il ne veut plus la quitter. Regarde, il bat, comme un cœur. Le capitaine Kaël voudra savoir ce qui est tombé si près de son camp. Il est à l’entrée, il fait les cent pas depuis l’aube.',
      after:
        'Il brille encore plus fort quand tu marches. Va voir le capitaine Kaël, à l’entrée du camp. Il n’aime pas les mystères.'
    },
    memory:
      'En touchant le cristal, une vision : six silhouettes chantent autour d’une lumière immense, au bord de la mer. Une septième voix, plus loin, chante seule.'
  },
  {
    id: 201,
    chapter: 0,
    main: true,
    title: 'Ce que la garde a vu',
    npc: 'kael',
    site: 'q1',
    requires: 1,
    level: 3,
    summary:
      'Kaël, capitaine de la garde du camp, n’aime pas qu’une étoile tombe chez lui. Cette nuit, ses sentinelles ont vu des silhouettes grises rôder là où elle est tombée, et les loups sont nerveux.',
    steps: [
      {
        k: 'kill',
        n: 6,
        mobs: ['Loup'],
        what: 'Loup éloigné',
        text: 'Éloigner les loups qui rôdent autour du camp depuis la chute'
      },
      {
        k: 'inspect',
        n: 3,
        site: 's0b',
        spread: [2, 5],
        icon: '🔍',
        item: 'Indice',
        panels: [
          'Des empreintes de bottes, légères, qui ne s’enfoncent presque pas. Plusieurs personnes ont attendu ici toute la nuit, sans faire de feu.',
          'Un morceau de voile gris accroché aux ronces. Le tissu est fin, cousu à la main, et il sent l’iode, comme s’il avait traversé la mer.',
          'Un jeton de pierre noire, poli par les doigts. Un œil fermé y est gravé, et au dos, un seul mot : « Bientôt ».'
        ],
        text: 'Examiner l’endroit où les silhouettes grises ont attendu'
      }
    ],
    reward: { item: 'Peu commun', text: 'Équipement Peu commun de ton niveau' },
    talk: {
      offer: [
        'C’est toi qui portes la chose qui brille ? Hm. Je ne t’en veux pas. Mais cette nuit, mes sentinelles ont vu des gens en gris rôder là où elle est tombée. Des gens qui ne sont pas d’ici.',
        'Les loups sont nerveux depuis. Éloigne-les du camp, puis va voir à l’est où les silhouettes ont attendu. Je veux savoir qui guette mon camp.'
      ],
      active:
        'Les loups d’abord, l’endroit ensuite : à l’est du camp, près des vieux champs. Ne touche à rien sans regarder.',
      ready:
        'Un voile gris… et un œil fermé gravé dans la pierre. Ça ne me plaît pas. Ces gens savaient qu’une étoile allait tomber. Liora dit que le vieil Orven, aux Ruines de la Couronne, sait lire ce genre de signes. Elle t’y emmènera.',
      after: 'Liora t’attend pour aller aux Ruines de la Couronne. Garde les yeux ouverts en chemin.'
    }
  },
  {
    id: 202,
    chapter: 0,
    main: true,
    title: 'Le vieil homme des Ruines',
    npc: 'liora',
    to: 'orven',
    site: 'q1',
    requires: 201,
    level: 4,
    summary:
      'Orven, le vieux savant des Ruines de la Couronne, connaît toutes les histoires de l’île. Liora veut te mener à lui, mais les ruines sont pleines de loups depuis la chute de l’étoile.',
    steps: [
      {
        k: 'escort',
        site: 'q2',
        npc: 'liora',
        who: 'Liora',
        from: [-7, 5],
        to: [-3, 1],
        ambush: [['Loup', 2]],
        label: 'Partir avec Liora',
        text: 'Accompagner Liora à travers les ruines jusqu’à Orven'
      }
    ],
    reward: { text: 'Orven sait ce que tu portes' },
    talk: {
      offer: [
        'Le vieil Orven a lu tous les livres de l’île, et il en a écrit la moitié. S’il y a une histoire sur les étoiles qui tombent, il la connaît.',
        'Les Ruines de la Couronne sont au sud du camp. Je connais le chemin, mais pas les loups. Tu marches devant ?'
      ],
      active: 'Reste près de moi dans les ruines. Si un loup sort des pierres… eh bien, tu sais quoi faire.',
      ready:
        'Par ma barbe… Montre-moi ça. Une étincelle du Cœur de l’Aurore. Elle ne s’est pas posée dans ta main par hasard : elle t’a choisi. Tu es un Porte-Étincelle, le premier depuis mille ans. Assieds-toi. Je vais te raconter.',
      after:
        'Le Cœur de l’Aurore protégeait l’île, autrefois. Six étoiles, six sanctuaires, et une étincelle pour les retrouver : la tienne.'
    }
  },
  {
    id: 203,
    chapter: 0,
    main: true,
    title: 'La carte déchirée',
    npc: 'orven',
    site: 'q2',
    requires: 202,
    level: 5,
    summary:
      'Il y a mille ans, les anciens ont endormi le Cœur de l’Aurore et caché ses six étoiles dans six sanctuaires. La carte d’Orven les montre, mais des bêtes l’ont mise en pièces cette nuit, comme si quelqu’un les avait lâchées dessus.',
    steps: [
      {
        k: 'loot',
        n: 5,
        mobs: ['Loup', 'Sanglier'],
        icon: '🗺️',
        item: 'Fragment de carte',
        text: 'Reprendre les fragments de carte aux loups et aux sangliers'
      },
      {
        k: 'sequence',
        n: 4,
        spread: [2, 4],
        glyphs: ['🌸', '☀️', '🍂', '❄️'],
        order: [0, 1, 2, 3],
        label: 'Poser le fragment',
        wrong: '🗺️ Les fragments ne s’emboîtent pas. Orven : « Dans l’ordre de l’année, voyons ! »',
        text: 'Reposer les fragments sur les pierres, dans l’ordre de l’année'
      }
    ],
    reward: { flags: ['starmap'], text: 'Carte des sanctuaires dans le journal' },
    talk: {
      offer: [
        'Le Cœur de l’Aurore était une étoile tombée dans la mer, au temps où l’île n’existait pas encore. L’île a poussé autour de lui. Il la protégeait, et six chantres lui chantaient pour le garder éveillé : le Chœur.',
        'Une ombre est venue de la mer. Pour la fuir, les anciens ont endormi le Cœur et caché ses six étoiles. Ma carte les montrait… jusqu’à ce que les bêtes la déchirent cette nuit. Reprends-leur les morceaux, puis repose-les sur les pierres de la table, dans l’ordre de l’année.'
      ],
      active:
        'Les loups et les sangliers ont emporté les morceaux dans toute la plaine. Ensuite : printemps, été, automne, hiver. Même un sanglier le saurait.',
      ready:
        'La voilà entière : six étoiles, six sanctuaires. Regarde le bord : les noms des six chantres du Chœur… et un septième, gratté au couteau. (Orven pâlit.) De vieilles histoires. Rien d’important. La première étoile dort dans la Forêt ancienne, mais d’abord, Kaël veut te voir : ses éclaireurs ont trouvé quelque chose.',
      after: 'Kaël t’attend au camp. Ses éclaireurs ont trouvé le campement des gens en gris.'
    }
  },
  {
    id: 204,
    chapter: 0,
    main: true,
    title: 'Les Voilés',
    npc: 'kael',
    site: 'q1',
    requires: 203,
    level: 6,
    summary:
      'Les éclaireurs de Kaël ont trouvé le campement des silhouettes grises, dans les vieux champs à l’est. Kaël veut savoir qui ils sont avant de frapper : il faut s’approcher sans se faire voir.',
    steps: [
      {
        k: 'sneak',
        site: 's0b',
        from: [-7, 3],
        to: [5, -2],
        guards: 3,
        mob: 'Voilé',
        icon: '🏕️',
        text: 'S’approcher du campement sans être vu des sentinelles voilées'
      },
      {
        k: 'inspect',
        n: 3,
        site: 's0b',
        at: [
          [4, -3],
          [6, -1],
          [3, 0]
        ],
        icon: '📜',
        item: 'Document',
        label: 'Fouiller',
        ambush: ['Voilé', 1],
        panels: [
          'Une lettre : « Que la Nuit Douce vienne sur l’île, et qu’on n’y ait plus jamais peur. Trouvez l’étincelle avant qu’elle ne grandisse. — Le Héraut, au nom de Vesper. »',
          'Une liste de noms, des gens du camp et des fermes, partis en mer ou disparus ces dernières années. Certains sont barrés. En bas, d’une autre encre : « Aldric ».',
          'Un croquis au fusain : une petite lumière dans une main. Dessous : « Le Porte-Étincelle. Ne pas lui faire de mal. Le ramener. »'
        ],
        text: 'Fouiller le campement pendant que les sentinelles regardent ailleurs'
      }
    ],
    reward: { item: 'Peu commun', text: 'Équipement Peu commun de ton niveau' },
    talk: {
      offer: [
        'Mes éclaireurs ont trouvé leur campement : des tentes grises dans les vieux champs, à l’est. Ils montent la garde comme des soldats.',
        'Je veux savoir qui ils sont avant de leur tomber dessus. Approche-toi sans te faire voir, fouille leurs affaires, et reviens. Si tu es repéré, cours.'
      ],
      active:
        'Leurs sentinelles font des rondes. Observe-les, passe derrière elles. Un garde ne regarde jamais longtemps du même côté.',
      ready:
        '« Vesper »… « le Héraut »… et une liste de nos disparus. (Il s’arrête sur le dernier nom.) Aldric. Mon frère. Il est parti en mer il y a deux hivers, on l’a dit noyé. On me l’a dit noyé. Et ils veulent te « ramener ». À qui ?',
      after:
        'Aldric est vivant, peut-être. Et ces Voilés en ont après toi. Reste près du camp, je n’aime pas ce silence.'
    },
    memory:
      'Sur la liste des Voilés, entre deux noms barrés : « Aldric ». Kaël a plié la feuille et l’a rangée contre son cœur.'
  },
  {
    id: 205,
    chapter: 0,
    main: true,
    title: 'L’attaque du camp',
    npc: 'kael',
    site: 'q1',
    requires: 204,
    level: 7,
    summary:
      'Les Voilés ont compris qu’on les avait vus. À la tombée de la nuit, ils marchent sur le camp par l’ouest, menés par une silhouette en voile noir : le Héraut.',
    steps: [
      {
        k: 'wave',
        site: 's0c',
        waves: [3, 4, 4],
        mobs: ['Voilé'],
        what: 'la palissade du camp',
        icon: '🛡️',
        art: 'horn',
        at: [0, 1],
        label: 'Sonner l’alerte',
        allies: ['kael', 'liora'],
        cries: [
          'Personne ne passe ! Tenez la palissade !',
          'Je… je suis là ! Je tire sur tout ce qui est gris !'
        ],
        text: 'Repousser les Voilés avec Kaël et Liora'
      },
      {
        k: 'hunt',
        site: 's0c',
        mob: 'Garde voilé',
        title: 'Le Héraut voilé',
        at: [0, -3],
        icon: '🌑',
        label: 'Défier le Héraut',
        adds: ['Voilé', 2],
        allies: ['kael'],
        cries: ['Rends-moi mon frère !'],
        text: 'Affronter le Héraut voilé'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Ils arrivent. Une trentaine, par l’ouest, et une femme en voile noir devant eux. Mes gardes tiennent les autres côtés.',
        'Sonne l’alerte à la palissade ouest et tiens avec moi. Liora vient aussi, elle a insisté. Et si la femme en noir se montre, on la prend.'
      ],
      active: 'À la palissade ouest ! Sonne le cor, et que personne ne passe.',
      ready:
        'Elle s’est enfuie dans la brume. Tu as entendu sa voix ? Douce. Presque triste. Elle t’a appelé « petite étincelle », comme si elle te connaissait. Les gens qu’elle mène ne se battaient pas comme des brigands : ils se battaient comme des gens qui ont peur.',
      after:
        'Le camp tient. Mais ils reviendront, et ils ont emmené des gens dans leur fuite. Liora est déjà sur leurs traces.'
    }
  },
  {
    id: 206,
    chapter: 0,
    main: true,
    title: 'Les disparus du camp',
    npc: 'liora',
    site: 'q1',
    requires: 205,
    level: 8,
    summary:
      'Dans leur fuite, les Voilés ont emmené trois habitants du camp, dont le petit Tobin. Liora a suivi leurs traces jusqu’à une ferme abandonnée, au sud-est.',
    steps: [
      {
        k: 'rescue',
        n: 3,
        site: 's0a',
        spread: [3, 6],
        icon: '⛓️',
        item: 'Habitant libéré',
        ambush: ['Voilé', 2],
        text: 'Libérer les habitants attachés dans la ferme'
      },
      {
        k: 'escort',
        site: 's0a',
        who: 'Tobin',
        look: { sex: 'm', race: 'humain', hair: '#c88a3a', outfit: 'cuir', child: true },
        from: [1, 2],
        to: [-7, 6],
        ambush: [['Voilé', 2]],
        allies: ['liora'],
        cries: ['Tobin, reste entre nous deux. On rentre.'],
        label: 'Ramener Tobin',
        text: 'Ramener Tobin jusqu’au chemin du camp'
      }
    ],
    reward: { item: 'Peu commun', text: 'Équipement Peu commun de ton niveau' },
    talk: {
      offer: [
        'Ils ont pris Tobin, la vieille Gwen et Fennick le tisserand. Leurs traces mènent à la ferme abandonnée, au sud-est.',
        'Libère-les, et ramène Tobin : il a huit ans, il ne marchera pas seul dans le noir. Je viens avec toi. Cette fois, je n’ai pas peur. Enfin… moins.'
      ],
      active: 'La ferme au sud-est. Les cordes d’abord, Tobin ensuite. Je surveille les fenêtres.',
      ready:
        'Tobin dit que la dame en noir leur parlait doucement. Elle leur promettait « une nuit douce, où plus personne n’aurait peur ». (Liora se tait un long moment.) Ma mère disait ces mots-là pour m’endormir. Exactement ces mots-là.',
      after: 'Tobin dort. Moi, je n’y arrive pas. « Une nuit douce »… Je dois parler à Orven.'
    },
    memory:
      'Le Héraut promettait une « nuit douce » aux prisonniers. Liora connaît cette berceuse : c’est celle que lui chantait sa mère, Maëlis, disparue en mer il y a dix ans.'
  },
  {
    id: 207,
    chapter: 0,
    main: true,
    title: 'Ce que l’étincelle se rappelle',
    npc: 'orven',
    site: 'q2',
    requires: 206,
    level: 8,
    summary:
      'Depuis l’attaque, l’étincelle te montre des images la nuit. Orven pense qu’elle se souvient du temps du Chœur, et qu’elle brille plus fort là où les anciens chantaient.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            site: 'q3',
            name: 'La colline du berger',
            text: 'L’étincelle s’allume. Tu vois six chantres en cercle sur cette colline, face à la mer. L’un d’eux, une jeune femme aux cheveux sombres, rit plus fort que les autres.'
          },
          {
            site: 'q5',
            name: 'L’étang du vieux pêcheur',
            text: 'Une voix dans l’eau : « Vesper, ta voix porte jusqu’au large. C’est toi qui iras au Phare du Soir. » La jeune femme hoche la tête, fière et un peu effrayée.'
          },
          {
            instance: 'La Cave des Terriers Abandonnés',
            name: 'Les Terriers abandonnés',
            r: 6,
            text: 'Sous la terre, le souvenir d’une promesse : « Garde l’Ombre endormie, Vesper. Nous reviendrons te chercher quand le Cœur dormira. Nous reviendrons. »'
          }
        ],
        text: 'Porter l’étincelle là où les anciens chantaient'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Des images, la nuit ? C’est l’étincelle. Elle est un éclat du Cœur, et le Cœur se souvient de tout. Elle te montre ce qu’elle a vu.',
        'Porte-la là où les anciens chantaient : sur la colline du berger, à l’étang du vieux pêcheur, et près des vieux terriers. Raconte-moi ce que tu vois.'
      ],
      active: 'La colline, l’étang, les terriers. L’étincelle brillera quand tu y seras. Écoute-la.',
      ready:
        'Six chantres, et une septième voix envoyée au Phare du Soir… Vesper. (Il ferme les yeux.) Les livres disent que le Chœur comptait six voix. Les livres mentent parfois, mon petit. Ou alors, quelqu’un les a fait mentir. Le Héraut a planté des sceaux noirs dans mes ruines cette nuit. Il faut les arracher avant qu’ils ne réveillent ce qui dort dessous.',
      after:
        'Vesper a été envoyée au Phare du Soir pour garder l’Ombre. Et elle attend toujours qu’on revienne la chercher.'
    },
    memory:
      'Les souvenirs de l’étincelle : le Chœur comptait sept voix. On a envoyé la plus jeune, Vesper, garder l’Ombre au Phare du Soir, en lui promettant de revenir la chercher.'
  },
  {
    id: 2,
    chapter: 0,
    main: true,
    title: 'Les sceaux de la Couronne',
    npc: 'orven',
    site: 'q2',
    requires: 207,
    level: 9,
    summary:
      'Le Héraut a planté trois sceaux d’ombre dans les Ruines de la Couronne. Ils réveillent ce qui dort sous les pierres, et ensorcellent les bêtes de la plaine qui en portent des éclats.',
    steps: [
      {
        k: 'loot',
        n: 5,
        mobs: ['Loup', 'Sanglier'],
        icon: '🌑',
        item: 'Éclat de sceau',
        text: 'Reprendre les éclats de sceau aux bêtes ensorcelées'
      },
      {
        k: 'pick',
        n: 3,
        at: [
          [-4, -3],
          [4, -2],
          [1, 4]
        ],
        icon: '✦',
        item: 'Sceau d’ombre',
        label: 'Arracher le sceau',
        ambush: ['Voilé', 2],
        text: 'Arracher les trois sceaux d’ombre plantés dans les ruines'
      },
      { k: 'guardian', text: 'Vaincre Ronce-Moussue, l’écho des ruines (E sur le sceau)' }
    ],
    reward: { gold: 90, text: 'Les ruines sont libres, et la route de la forêt est ouverte' },
    talk: {
      offer: [
        'Trois sceaux noirs dans mes ruines. Ils chantent tout bas, et ce qui dort sous les pierres commence à les écouter. Les bêtes de la plaine aussi : regarde leurs yeux.',
        'Reprends les éclats aux bêtes, arrache les sceaux, et si la mousse se lève… frappe fort. Je reste ici. Je suis vieux, mais je sais encore tenir une lanterne.'
      ],
      active: 'Les éclats d’abord, sur les bêtes aux yeux violets. Les sceaux ensuite, ici même.',
      ready:
        'Les ruines respirent. Sur le dernier sceau, il y avait un nom gravé à l’envers : Vesper. Elle ne cherche pas à te tuer, je crois. Elle cherche à t’arrêter. La première étoile dort dans la Forêt ancienne. Sylva, la gardienne des chants, t’y attend. Je lui ai écrit.',
      after:
        'La première étoile est dans la Forêt ancienne. Sylva t’y attend. Liora a quelque chose à te dire avant que tu partes.'
    },
    verse: 'Une étincelle tombe où nul ne l’attend, et la plaine se souvient du premier chant.',
    memory:
      'Sur le dernier sceau, un nom gravé à l’envers : Vesper. Orven a pâli en le lisant, et n’a rien voulu en dire.'
  },
  {
    id: 208,
    chapter: 0,
    main: true,
    title: 'Vers la Forêt ancienne',
    npc: 'liora',
    to: 'kael2',
    site: 'q1',
    requires: 2,
    level: 10,
    summary:
      'Kaël est parti devant, au Refuge du Vieux Chêne, à l’entrée de la Forêt ancienne. Liora a décidé de venir aussi : sa mère cartographiait la forêt, et le Héraut connaît sa berceuse.',
    steps: [
      {
        k: 'talk',
        npc: 'orven',
        lines: [
          'Tu pars ? Alors prends ceci : une lettre pour Sylva, et un conseil. Ne juge pas les Voilés trop vite. Les gens qui ont peur suivent n’importe quelle lumière… même une lumière éteinte.',
          'Et si un jour tu entends parler du Phare du Soir… reviens me voir. Il y a des choses que je dois te dire. Pas aujourd’hui.'
        ],
        text: 'Dire au revoir à Orven, aux Ruines de la Couronne'
      },
      {
        k: 'explore',
        places: [{ place: 'Refuge du Vieux Chêne', name: 'Refuge du Vieux Chêne', r: 6 }],
        text: 'Rejoindre Kaël au Refuge du Vieux Chêne'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau, et deux compagnons de route' },
    talk: {
      offer: [
        'Kaël est parti à l’aube pour le Refuge du Vieux Chêne. Il dit que c’est pour protéger la route. Moi, je crois qu’il cherche son frère.',
        'Je viens aussi. Ma mère cartographiait la Forêt ancienne avant de disparaître, et si le Héraut chante sa berceuse… je dois savoir. Dis au revoir à Orven, puis on rejoint Kaël.'
      ],
      active: 'Orven d’abord, aux Ruines. Ensuite, la route du nord jusqu’au Refuge du Vieux Chêne.',
      ready:
        'Te voilà. Liora aussi ? (Il soupire, mais il sourit.) Bon. Trois, c’est mieux que deux. La forêt est malade : les arbres saignent, et les gobelins sont payés en argent gris. Repose-toi. Demain, on cherche la première étoile.',
      after: 'On repart demain. La forêt n’aime pas les gens pressés.'
    }
  },

  // ---------------------------------------------------------------- Demandes d'habitants (contrats de la guilde)
  {
    id: 3,
    chapter: 0,
    main: false,
    title: 'Le mouton aux grandes ambitions',
    npc: 'milo',
    site: 'q3',
    level: 4,
    summary:
      'Milo, berger des Plaines verdoyantes : Pompon, son mouton, s’est encore sauvé pour monter au sommet de la colline, et les loups rôdent. Il faut le rattraper, chasser les loups et l’accompagner là-haut, sinon il recommencera cette nuit.',
    steps: [
      {
        k: 'chase',
        n: 1,
        art: 'sheep',
        who: 'Pompon',
        label: 'Attraper Pompon',
        text: 'Rattraper Pompon, qui court dans tous les sens'
      },
      { k: 'kill', n: 6, mobs: ['Loup'], what: 'Loup vaincu', text: 'Éloigner les loups de la colline' },
      {
        k: 'escort',
        art: 'sheep',
        who: 'Pompon',
        from: [-4, 3],
        to: [3, -4],
        ambush: [['Loup', 2]],
        label: 'Emmener Pompon',
        text: 'Accompagner Pompon jusqu’au drapeau du sommet',
        world: ['sommet']
      }
    ],
    reward: { gold: 70, item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Pompon veut monter au sommet de la colline. Il en rêve, je te jure ! Alors il saute la barrière toutes les nuits.',
        'Rattrape-le, chasse les loups, puis monte là-haut avec lui. Juste une fois. Pour qu’il voie.'
      ],
      active:
        'Rattrape Pompon, chasse les loups de la colline, puis monte avec lui jusqu’au drapeau. Têtu comme un mouton, je te dis !',
      ready:
        'Il est en haut ! Regarde-le, il est si fier. Merci de ta patience : la guilde aura ton paiement, et moi ma nuit de sommeil.',
      after:
        'Pompon regarde le coucher de soleil du haut de la colline. Il recommencera, j’en suis sûr : je repasserai par la guilde.'
    }
  },
  {
    id: 4,
    chapter: 0,
    main: false,
    title: 'Le trésor qui n’existe pas',
    npc: 'bastian',
    site: 'q4',
    level: 6,
    summary:
      'Bastian, chasseur de trésors des Plaines verdoyantes : les sangliers ont encore mâchonné les pages de sa vieille chanson de marin. Elle dit qu’un coffre dort là où se croisent les ombres de trois chênes. Il faut reprendre les pages, creuser au bon endroit et chasser le vieux sanglier qui dort dessus.',
    steps: [
      {
        k: 'loot',
        n: 4,
        mobs: ['Sanglier'],
        icon: '📜',
        item: 'Page de chanson mâchonnée',
        text: 'Reprendre aux sangliers les pages de la chanson'
      },
      { k: 'spot', at: [2, 1], text: 'Trouver où se croisent les ombres des trois arbres et creuser (E)' },
      {
        k: 'hunt',
        mob: 'Sanglier',
        title: 'Dent-de-Cale, le gardien du coffre',
        at: [2, 2],
        icon: '🐗',
        label: 'Ouvrir le coffre',
        text: 'Vaincre le vieux sanglier qui dormait sur le coffre'
      }
    ],
    reward: { gold: 40, item: 'Rare', text: 'Le coffre secret (équipement Rare de ton niveau)' },
    talk: {
      offer: [
        'Ils disent que mon trésor n’existe pas. Pfff. La vieille chanson dit : « Là où trois ombres se tiennent la main, dort le coffre du marin. »',
        'La preuve ? Un sanglier l’a mangée. Enfin, presque toute. Retrouve les pages, suis l’ombre des trois chênes, et creuse !'
      ],
      active:
        'Reprends les pages aux sangliers, puis regarde les ombres des trois chênes : elles se croisent juste au-dessus du coffre.',
      ready:
        'Un coffre ! Encore un ! La chanson a plus de couplets que je ne croyais. Garde ce qu’il contient, moi je veux juste voir leur tête au camp.',
      after:
        'Chaque couplet de la chanson cache un coffre. Je dépose une demande à la guilde dès que je trouve le suivant.'
    }
  },
  {
    id: 5,
    chapter: 0,
    main: false,
    title: 'Le poisson du vieux pêcheur',
    npc: 'eloi',
    site: 'q5',
    level: 7,
    summary:
      'Éloi, vieux pêcheur des Plaines verdoyantes : le poisson doré de son étang ne mord qu’au poisson frais, et seulement quand une onde brille d’or. Il lui faut trois poissons pour l’appât, puis quelqu’un qui sache ferrer au bon moment.',
    steps: [
      {
        k: 'work',
        job: 'fish',
        n: 3,
        text: 'Pêcher trois poissons pour l’appât, dans n’importe quelle eau'
      },
      {
        k: 'timing',
        text: 'Observer les ondulations de l’étang et pêcher le poisson doré (E au bon remous)'
      }
    ],
    reward: {
      gold: 50,
      fishXp: 120,
      recipe: 'dore',
      goldenFish: 2,
      text: 'Expérience de pêche, recette « Poisson doré en croûte de sel »'
    },
    talk: {
      offer: [
        'Le poisson doré ne mord pas au ver. Il lui faut du poisson frais. Trois prises, pêchées de ta main.',
        'Ensuite, regarde mon étang : quand une onde brille d’or, il est dessous. Approche-toi de ce remous et ferre (E) pendant qu’il brille !'
      ],
      active:
        'Trois poissons pour l’appât, pêchés n’importe où. Ensuite, regarde mon étang : quand un remous brille d’or, approche-toi et ferre (E).',
      ready:
        'Tu l’as eu ! Il y en a toujours un autre dans cet étang, tu sais. C’est pour ça que je reviens chaque matin.',
      after: 'Le poisson doré revient toujours. Quand il se montre, je fais passer le mot à la guilde.'
    }
  },

  // ---------------------------------------------------------------- Quêtes secondaires
  {
    id: 501,
    chapter: 0,
    main: false,
    title: 'Le pain de Dame Brione',
    npc: 'brione',
    site: 'q1',
    level: 2,
    summary:
      'Dame Brione, la boulangère du camp, a vu sa réserve éventrée par les sangliers. Sans farine, pas de pain ce soir, et le camp entier gronde déjà.',
    steps: [
      {
        k: 'loot',
        n: 4,
        mobs: ['Sanglier'],
        icon: '🌾',
        item: 'Sac de farine',
        text: 'Reprendre les sacs de farine aux sangliers'
      },
      {
        k: 'pick',
        n: 3,
        site: 's0a',
        spread: [2, 5],
        icon: '🥚',
        item: 'Œuf de poule égarée',
        label: 'Ramasser l’œuf',
        text: 'Retrouver les œufs des poules égarées près de la vieille ferme'
      }
    ],
    reward: { text: 'Une miche encore chaude, et la reconnaissance du camp' },
    talk: {
      offer: [
        'Mes sacs de farine ! Éventrés, traînés dans l’herbe par ces sales groins ! Et mes poules se sont enfuies vers la vieille ferme, de peur.',
        'Rapporte-moi la farine et quelques œufs, et je te garde la première miche. La plus dorée. Promis.'
      ],
      active:
        'La farine dans le ventre des sangliers… enfin, sur leur dos. Les œufs près de la vieille ferme, au sud-est.',
      ready:
        'Ça, c’est de la farine ! Tiens, la miche est encore chaude. Ne la partage pas avec Kaël, il en a déjà mangé trois.',
      after: 'Le four chante, le camp mange. Passe quand tu veux, il y a toujours un croûton pour toi.'
    }
  },
  {
    id: 502,
    chapter: 0,
    main: false,
    title: 'La bergerie de Maître Hob',
    npc: 'hob',
    site: 's0b',
    level: 3,
    summary:
      'Maître Hob élève des moutons à l’est du camp. Chaque nuit, les loups attaquent sa bergerie, et son plus jeune agneau s’est enfui dans les hautes herbes.',
    steps: [
      {
        k: 'wave',
        waves: [2, 3],
        mobs: ['Loup'],
        what: 'la bergerie',
        icon: '🐑',
        art: 'barrel',
        at: [-4, 3],
        label: 'Garder la bergerie',
        text: 'Défendre la bergerie contre les loups'
      },
      {
        k: 'chase',
        n: 1,
        art: 'sheep',
        who: 'Noisette',
        at: [3, 3],
        label: 'Attraper Noisette',
        text: 'Rattraper Noisette, l’agneau en fuite'
      }
    ],
    reward: { item: 'Peu commun', text: 'Équipement Peu commun de ton niveau' },
    talk: {
      offer: [
        'Encore les loups ! Ils viennent à la nuit tombée, ils tournent autour de la bergerie, et mes bêtes ne dorment plus.',
        'Tiens-les à distance une nuit, une seule, et rattrape Noisette : la petite s’est sauvée dans les herbes. Elle est rapide, la coquine.'
      ],
      active: 'La bergerie d’abord, Noisette ensuite. Elle s’arrête quand elle est essoufflée, comme moi.',
      ready: 'Noisette ! Petite peste. Merci, voyageur. Mes moutons dormiront, et moi aussi, pour une fois.',
      after:
        'Les loups gardent leurs distances, maintenant. Ils ont compris qu’il y avait quelqu’un de plus têtu qu’eux.'
    }
  },
  {
    id: 503,
    chapter: 0,
    main: false,
    title: 'La lettre sans nom',
    npc: 'pell',
    site: 'q1',
    level: 4,
    summary:
      'Pell, le messager du camp, a trouvé une lettre d’amour sans nom ni adresse. Il refuse de l’ouvrir, mais il veut la rendre à son auteur. Trois indices traînent à l’ouest du camp, là où on l’a perdue.',
    steps: [
      {
        k: 'inspect',
        n: 3,
        site: 's0c',
        spread: [2, 5],
        icon: '🔍',
        item: 'Indice',
        panels: [
          'Une plume d’oie taillée fin, tachée d’encre bleue. Au camp, seul un habitant écrit à l’encre bleue : celui qui tient les registres.',
          'Des brins de laine teinte en rouge, accrochés à un buisson. La couleur de la teinture du tisserand Fennick… mais aussi des écharpes qu’il vend au camp.',
          'Un bouquet de fleurs des champs, fané, noué d’un ruban. Le ruban porte une tache de farine.'
        ],
        text: 'Examiner les indices là où la lettre a été perdue'
      },
      {
        k: 'choice',
        npc: 'pell',
        ask: 'Alors, qui a écrit cette lettre ? Encre bleue, écharpe rouge, ruban fariné… réfléchis bien.',
        options: ['Fennick, le tisserand', 'Le gardien des registres', 'Dame Brione, la boulangère'],
        answer: 1,
        wrong: '💬 Pell secoue la tête : « Hm, ça ne colle pas avec tous les indices. Regarde encore. »',
        text: 'Dire à Pell qui a écrit la lettre'
      }
    ],
    reward: { text: 'Une lettre rendue, et peut-être un mariage au printemps' },
    talk: {
      offer: [
        'Une lettre d’amour ! Sans nom, sans adresse. Je ne l’ouvrirai pas, j’ai une éthique. Mais elle mérite d’arriver.',
        'On l’a perdue à l’ouest du camp : il y a des choses par terre là-bas. Trouve qui l’a écrite, et dis-le-moi. Discrètement.'
      ],
      active:
        'Regarde bien chaque indice. Encre, laine, fleurs… quelqu’un écrit, quelqu’un porte une écharpe, quelqu’un reçoit des fleurs.',
      ready:
        'Le gardien des registres ! L’écharpe rouge, il l’a achetée à Fennick, et le bouquet… était pour Dame Brione. Ha ! Je vais lui rendre sa lettre. Ou la porter directement. Je ne sais pas encore.',
      after:
        'Dame Brione a rougi jusqu’aux oreilles. Le gardien des registres aussi. Mon métier est merveilleux.'
    }
  },
  {
    id: 504,
    chapter: 0,
    main: false,
    title: 'Le remède de la vieille Mirabelle',
    npc: 'mirabelle',
    site: 's0c',
    level: 5,
    summary:
      'La vieille Mirabelle prépare un remède pour la fièvre des moissons. Il lui faut des herbes fraîches, puis quelqu’un d’assez rapide pour le porter aux malades avant qu’il ne refroidisse.',
    steps: [
      { k: 'work', job: 'herb', n: 5, text: 'Cueillir cinq herbes sur l’île' },
      {
        k: 'race',
        n: 5,
        spread: [4, 8],
        text: 'Porter le remède chaud aux malades, de maison en maison'
      }
    ],
    reward: { item: 'Peu commun', text: 'Équipement Peu commun de ton niveau' },
    talk: {
      offer: [
        'La fièvre des moissons revient chaque année, et chaque année je fais le même remède. Mais mes genoux, eux, ne reviennent pas.',
        'Cueille-moi des herbes, puis cours porter le remède aux malades. Il ne marche que chaud. Cours, vraiment.'
      ],
      active: 'Des herbes d’abord. Ensuite, tu cours. Je te donne le départ.',
      ready:
        'Tous servis, et le remède encore fumant ! Tu as des jambes de lièvre. Ou de sanglier, je ne sais pas.',
      after: 'Plus de fièvre au camp cette année. Je vais peut-être enfin me reposer. Non, je plaisante.'
    }
  },
  {
    id: 505,
    chapter: 0,
    main: false,
    title: 'Le chien de Tobin',
    npc: 'tobin',
    site: 'q1',
    requires: 206,
    level: 6,
    summary:
      'Depuis qu’il est rentré, Tobin ne dort plus sans son chien Biscuit. Mais Biscuit a filé vers les plaines en poursuivant une odeur, et des loups l’ont pris en chasse.',
    steps: [
      {
        k: 'chase',
        n: 1,
        site: 's0b',
        art: 'mob',
        mob: 'Loup',
        scale: 0.7,
        pal: ['#c8a070', '#8a6a40', '#e8d0a0', '#ffffff', '#3a2a1a'],
        who: 'Biscuit',
        at: [2, -3],
        label: 'Attraper Biscuit',
        text: 'Rattraper Biscuit dans les vieux champs'
      },
      {
        k: 'kill',
        n: 5,
        mobs: ['Loup'],
        what: 'Loup chassé',
        text: 'Chasser les loups qui poursuivaient Biscuit'
      }
    ],
    reward: { text: 'Un dessin de Tobin, et sa reconnaissance éternelle' },
    talk: {
      offer: [
        'Biscuit est parti ! Il a senti quelque chose et il a couru vers les vieux champs. Et après, j’ai entendu les loups…',
        'Tu peux le ramener ? Il a peur des loups, mais il fait semblant que non. Comme moi.'
      ],
      active: 'Il court partout quand il a peur. Il s’arrête quand il est fatigué. Appelle-le doucement !',
      ready:
        'BISCUIT ! (Le chien lui lèche toute la figure.) Merci ! Je t’ai fait un dessin. C’est toi. Avec une épée. Et Biscuit.',
      after: 'Biscuit dort sur mes pieds, maintenant. Je n’ai plus peur la nuit. Enfin, un peu moins.'
    }
  },
  {
    id: 506,
    chapter: 0,
    main: false,
    title: 'Les pierres qui chantent faux',
    npc: 'corentin',
    site: 'q2',
    level: 7,
    summary:
      'Corentin, ménestrel de passage, s’est installé aux Ruines de la Couronne pour composer. Les vieilles pierres chantent quand on les touche, mais dans le désordre : quelqu’un les a déplacées.',
    steps: [
      {
        k: 'sequence',
        n: 5,
        spread: [3, 5],
        glyphs: ['🎵', '🎶', '🔊', '🔔', '🪶'],
        order: [4, 0, 1, 2, 3],
        wrong:
          '🎵 Un accord grinçant. Corentin grimace : « La plume d’abord, puis du plus grave au plus aigu, et la cloche à la fin ! »',
        text: 'Faire chanter les pierres dans l’ordre de la vieille chanson'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau, et une chanson à ton nom' },
    talk: {
      offer: [
        'Ces pierres sont des instruments ! Les anciens chantaient ici, et chaque pierre garde une note. Mais quelqu’un les a déplacées, et la mélodie est perdue.',
        'La vieille chanson commence par la plume, celle qui chante le plus doux, puis monte du plus grave au plus aigu, et finit sur la cloche. Touche-les dans cet ordre.'
      ],
      active: 'La plume, puis les notes de la plus grave à la plus aiguë, puis la cloche. Écoute bien.',
      ready:
        'La voilà ! La chanson des ruines ! Je vais en faire un couplet, et ton nom sera dedans. Il rimera avec « courage ». Ou « fromage ». On verra.',
      after: 'J’ai fini mon couplet. Ton nom rime avec « fromage ». Le public adore.'
    }
  },
  {
    id: 507,
    chapter: 0,
    main: false,
    title: 'La charrette d’Oda',
    npc: 'oda',
    site: 's0a',
    level: 8,
    summary:
      'Oda, marchande ambulante, doit livrer le camp, mais un vieux loup gris rôde sur sa route et a déjà mis son âne en fuite. Il faut s’en débarrasser, puis l’accompagner jusqu’au chemin.',
    steps: [
      {
        k: 'hunt',
        mob: 'Loup',
        title: 'Croc-Gris, le loup des routes',
        at: [3, -2],
        icon: '🐾',
        label: 'Suivre les traces du loup',
        adds: ['Loup', 2],
        text: 'Vaincre Croc-Gris, le loup des routes'
      },
      {
        k: 'escort',
        who: 'Oda',
        look: { sex: 'f', race: 'orc', hair: '#5a3a2a', outfit: 'rose' },
        from: [-2, 3],
        to: [-8, 6],
        ambush: [['Sanglier', 2]],
        label: 'Reprendre la route',
        text: 'Accompagner Oda jusqu’au chemin du camp'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Un loup gris, grand comme un poney, avec une oreille coupée. Il suit ma charrette depuis trois jours. Mon âne est parti sans moi.',
        'Débarrasse-moi de lui, et accompagne-moi jusqu’au chemin. Je te ferai un prix sur tout. Enfin, un petit prix.'
      ],
      active:
        'Croc-Gris rôde près de la vieille ferme. Ensuite, on part ensemble. À pied, vu que mon âne est un lâche.',
      ready:
        'On y est ! Et mon âne m’attendait au camp, le traître. Tiens, prends ça. Ne dis à personne que je fais des cadeaux.',
      after: 'Ma charrette roule, mon âne est revenu. Je repasse au printemps, avec des nouveautés.'
    }
  },
  {
    id: 508,
    chapter: 0,
    main: false,
    title: 'Sa Majesté Gluante',
    npc: 'bram',
    site: 'q1',
    level: 9,
    summary:
      'Bram, sentinelle du camp, jure qu’un slime grand comme une tente commande tous les autres. Depuis la chute de l’étoile, ils sont deux fois plus nombreux autour du camp.',
    steps: [
      {
        k: 'kill',
        n: 8,
        mobs: ['Slime'],
        what: 'Slime éclaté',
        text: 'Éclater les slimes qui envahissent les prés'
      },
      {
        k: 'hunt',
        site: 's0c',
        mob: 'Slime',
        title: 'Sa Majesté Gluante',
        at: [2, 2],
        icon: '👑',
        label: 'Provoquer Sa Majesté',
        adds: ['Slime', 3],
        text: 'Détrôner Sa Majesté Gluante'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Personne ne me croit. Il y a un slime grand comme une tente, avec une couronne, et les autres lui obéissent. Je l’ai vu !',
        'Éclate ses sujets, puis va le provoquer à l’ouest du camp. S’il n’existe pas, tu auras fait une belle promenade.'
      ],
      active: 'Les petits d’abord, le roi ensuite. Il se cache à l’ouest, dans les herbes. Il brille un peu.',
      ready:
        'Une couronne ! Il avait une couronne ! Ils vont tous me croire, maintenant. Garde la couronne, elle colle.',
      after:
        'Les prés sont tranquilles. Je monte la garde, et parfois je regarde l’ouest. Au cas où il aurait un fils.'
    }
  },

  // ---------------------------------------------------------------- Exploration
  {
    id: 701,
    chapter: 0,
    main: false,
    explore: true,
    title: 'Les quatre coins des Plaines',
    npc: 'fenn',
    site: 'q1',
    level: 4,
    summary:
      'Fenn, cartographe du camp, refait la carte des Plaines verdoyantes depuis que la chute de l’étoile a fait trembler la terre. Il lui faut des yeux pour aller voir.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            place: 'Ruines de la Couronne',
            name: 'Ruines de la Couronne',
            r: 6,
            text: 'Une couronne de pierres levées, plus vieille que le camp. On dit qu’un roi y a été couronné… mais aucun livre ne dit lequel.'
          },
          {
            instance: 'La Cave des Terriers Abandonnés',
            name: 'Les Terriers abandonnés',
            r: 6,
            text: 'Des galeries creusées par des lapins géants, puis par des hommes, puis par quelque chose qui ronge les os. Personne ne descend plus.'
          },
          {
            site: 'q5',
            name: 'L’étang d’Éloi',
            text: 'Un étang si calme qu’il reflète les étoiles en plein jour, dit-on. Éloi y pêche depuis quarante ans.'
          },
          {
            site: 'q3',
            name: 'La colline de Pompon',
            text: 'Le point le plus haut des Plaines. Par temps clair, on voit la Forêt ancienne au nord, et la mer partout ailleurs.'
          }
        ],
        text: 'Aller voir les quatre lieux remarquables des Plaines'
      }
    ],
    reward: { text: 'La carte des Plaines, mise à jour' },
    talk: {
      offer: [
        'La terre a tremblé quand l’étoile est tombée. Mes cartes sont fausses de trois pas partout ! Trois pas, c’est un pont qui tombe à l’eau.',
        'Va voir les Ruines de la Couronne, les vieux terriers, l’étang d’Éloi et la colline des moutons. Dis-moi s’ils sont toujours là.'
      ],
      active:
        'Quatre lieux. Regarde bien, et souviens-toi de tout. Les cartographes n’ont pas de mémoire, ils ont des carnets.',
      ready:
        'Tout est là, à trois pas près. Je corrige. Tu as l’œil, tu sais. Si tu voyages plus loin, j’aurai d’autres cartes à refaire.',
      after: 'Ma carte des Plaines est la plus juste de l’île. Pour l’instant. Jusqu’à la prochaine étoile.'
    }
  },
  {
    id: 702,
    chapter: 0,
    main: false,
    explore: true,
    title: 'Sur la piste du Croc Ancien',
    npc: 'saule',
    site: 's0b',
    requires: 701,
    level: 9,
    summary:
      'La vieille Saule chassait le loup avant la naissance du camp. Elle dit qu’un loup immense, Fenrir, règne sur les meutes des Plaines, et elle veut savoir où il se terre aujourd’hui.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            lair: 'Loup',
            name: 'La tanière des loups',
            r: 5,
            text: 'Des os rongés, des poils gris sur les ronces. Les loups d’ici ont tous la même cicatrice à l’oreille : la marque de leur chef.'
          },
          {
            lair: 'Sanglier',
            name: 'La bauge des sangliers',
            r: 5,
            text: 'Une boue retournée sur des dizaines de pas. Même les sangliers ont fui quelque chose : les traces partent toutes vers l’ouest.'
          },
          {
            boss: 'Fenrir, Croc Ancien',
            name: 'Le repaire de Fenrir',
            r: 9,
            text: 'Des empreintes plus larges que ta main ouverte. L’air sent le fauve et l’orage. Fenrir est là, quelque part, et il te regarde.'
          }
        ],
        text: 'Remonter la piste des meutes jusqu’au repaire du Croc Ancien'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Fenrir. Le Croc Ancien. Je l’ai vu une fois, il y a quarante ans : il était déjà vieux. Il commande toutes les meutes des Plaines.',
        'Suis la piste : la tanière des loups, la bauge des sangliers qu’il chasse, et son repaire. Ne l’attaque pas. Regarde, et reviens me dire.'
      ],
      active: 'Les loups mènent aux sangliers, les sangliers mènent à lui. Va doucement.',
      ready:
        'Toujours vivant, toujours là… Le vieux brigand. Si un jour tu te sens de taille, il t’attendra. Il attend tout le monde.',
      after:
        'Fenrir veille sur les Plaines. Tant qu’il est là, les meutes ne s’approchent pas trop du camp. Drôle de gardien.'
    }
  }
];
