// @ts-check
// Histoire « Les Échos de l'Aurore », chapitre III — Les Lanternes du Marais (Marais brumeux, niveaux 20 à 30) :
// ses quêtes principales dans l'ordre de l'histoire, les demandes d'habitants devenues contrats de la guilde, puis les
// quêtes secondaires et d'exploration de la région.
// Rassemblées et gelées dans shared/data/quests.js (QUESTS), avec les autres chapitres, l'Interlude et les contrats ;
// export par défaut, comme les fiches de shared/data/dungeons/ : rien d'autre n'est exposé au jeu.
// Module partagé pur (shared/data) : aucune dépendance au navigateur, au réseau ni aux autres couches.

export default [
  // ---------------------------------------------------------------- Histoire
  {
    id: 241,
    chapter: 2,
    main: true,
    title: 'La brume qui avale',
    npc: 'kael3',
    site: 'h2',
    requires: 228,
    level: 21,
    summary:
      'Au Refuge des Pilotis, des pêcheurs disparaissent dans la brume. Les feux follets les attirent loin des pontons, vers les roseaux, et ne les rendent pas.',
    steps: [
      {
        k: 'kill',
        n: 6,
        mobs: ['Wisp'],
        what: 'Feu follet dissipé',
        text: 'Dissiper les feux follets qui attirent les pêcheurs'
      },
      {
        k: 'rescue',
        n: 2,
        site: 's2a',
        spread: [3, 6],
        icon: '⛓️',
        item: 'Pêcheur ramené',
        label: 'Réveiller le pêcheur',
        ambush: ['Mante des roseaux', 2],
        text: 'Retrouver les pêcheurs égarés dans les roseaux'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Deux pêcheurs ont suivi des lumières dans la brume hier soir. On a retrouvé leurs barques, vides, au milieu des roseaux. Les gens d’ici disent que les feux follets ont faim.',
        'Moi, je dis que les feux follets n’ont jamais été aussi nombreux. Dissipe-les, et va chercher ces deux-là dans les roseaux, au nord-ouest. Ils sont peut-être encore vivants.'
      ],
      active:
        'Les feux follets dansent au-dessus de l’eau. Les roseaux sont au nord-ouest. Ne suis pas les lumières.',
      ready:
        'Ils étaient endormis debout, dans l’eau jusqu’aux genoux, un sourire aux lèvres. L’un d’eux répétait : « la nuit douce, la nuit douce ». Ce marais sent les Voilés. Maëline a besoin de nous pour ses lanternes.',
      after: 'Les pêcheurs sont rentrés. Maëline t’attend : il ne reste presque plus de lanternes allumées.'
    }
  },
  {
    id: 11,
    chapter: 2,
    main: true,
    title: 'Les lanternes perdues',
    npc: 'maeline',
    site: 'q11',
    requires: 241,
    level: 22,
    summary:
      'Les lanternes de Maëline guidaient les voyageurs jusqu’au Sanctuaire des Reflets, où dort la deuxième étoile. Elles se sont toutes éteintes en une nuit, et le registre de Grisch disait pourquoi.',
    steps: [
      {
        k: 'loot',
        n: 6,
        mobs: ['Wisp'],
        icon: '🔥',
        item: 'Flamme volée',
        text: 'Reprendre les flammes volées par les feux follets'
      },
      {
        k: 'pick',
        n: 4,
        at: [
          [-3, -2],
          [-1, -3],
          [1, -3],
          [3, -2]
        ],
        art: 'lantern',
        keep: true,
        icon: '🏮',
        item: 'Lanterne rallumée',
        label: 'Rallumer la lanterne',
        ambush: ['Wisp', 1],
        text: 'Rallumer les quatre lanternes'
      },
      {
        k: 'wave',
        waves: [3, 4, 5],
        mobs: ['Wisp', 'Mante des roseaux', 'Araignée venimeuse'],
        what: 'les lanternes',
        icon: '🏮',
        art: 'lantern',
        at: [0, 1],
        label: 'Lever la grande lanterne',
        allies: ['kael'],
        cries: ['Je tiens le ponton. Garde la lumière !'],
        text: 'Défendre les lanternes jusqu’à l’aube',
        world: ['lanterns', 'sanct_reflets']
      }
    ],
    reward: { gold: 200, flags: ['sanct_reflets'], text: 'Passage vers le Sanctuaire des Reflets' },
    talk: {
      offer: [
        'Mes lanternes montraient le chemin du Sanctuaire des Reflets depuis mille ans. Elles se sont toutes éteintes la même nuit. Les feux follets ont avalé leurs flammes, comme s’ils obéissaient à quelqu’un.',
        'Reprends-leur les flammes, rallume les quatre lanternes, et défends-les jusqu’à l’aube : le marais n’aime pas la lumière, et ceux qui le commandent encore moins.'
      ],
      active: 'Une flamme avalée par un feu follet ne s’éteint pas. Il faut seulement la lui reprendre.',
      ready:
        'Elles brillent toutes ! Et regarde : elles tracent le chemin du Sanctuaire des Reflets. Pendant la nuit, j’ai vu des barques grises glisser vers le nord, sans rame, sans bruit. Ton amie Liora les a vues aussi. Elle les a suivies du regard très longtemps.',
      after: 'Le chemin du Sanctuaire des Reflets est éclairé. Liora veut savoir où vont les barques grises.'
    },
    memory:
      'Dans la boue, au pied d’une lanterne, une broche en forme de voile. Les Voilés étaient là cette nuit, à regarder les flammes revenir.'
  },
  {
    id: 242,
    chapter: 2,
    main: true,
    title: 'Les barques grises',
    npc: 'liora3',
    site: 'h2',
    requires: 11,
    level: 23,
    summary:
      'Les barques grises des Voilés accostent au nord du marais, près de la Citadelle des Pénitents. Liora veut savoir ce qu’elles transportent, et pour qui.',
    steps: [
      {
        k: 'sneak',
        site: 's2b',
        from: [-7, 3],
        to: [5, -2],
        guards: 3,
        mob: 'Voilé',
        icon: '⛵',
        text: 'Approcher du débarcadère sans être vu'
      },
      {
        k: 'inspect',
        n: 3,
        site: 's2b',
        at: [
          [4, -3],
          [6, 0],
          [3, 1]
        ],
        icon: '📦',
        item: 'Caisse fouillée',
        label: 'Fouiller',
        ambush: ['Voilé', 2],
        panels: [
          'Des caisses de fioles de sève d’or, venues de la forêt. Une étiquette : « Pour le Phare. Elle a besoin de lumière pour bercer l’Ombre. »',
          'Une cage vide, couverte de suie. Des feux follets y étaient enfermés : on les dresse à avaler les flammes des lanternes.',
          'Une feuille de chant, « La Nuit Douce », recopiée à la main. L’écriture est fine, penchée, avec de petits dessins dans les marges. Liora devient très pâle.'
        ],
        text: 'Fouiller les caisses déchargées des barques'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Les barques grises accostent au nord, près de la Citadelle des Pénitents. Elles déchargent quelque chose chaque nuit.',
        'Je veux voir ce que c’est. On s’approche sans bruit, on fouille, on repart. Comme pour leur camp des Plaines. Tu passes devant.'
      ],
      active: 'Le débarcadère est au nord. Les sentinelles tournent autour des caisses.',
      ready:
        'De la sève pour le Phare, des feux follets en cage… et cette feuille. (Liora serre la feuille de chant.) Cette écriture, c’est celle des carnets de ma mère. Les mêmes petits dessins. Beaucoup de gens écrivent comme ça. Beaucoup. N’est-ce pas ?',
      after:
        'Liora garde la feuille de chant dans sa poche. Elle ne veut pas en parler. Kaël a trouvé où mènent les barques.'
    },
    memory:
      'Une feuille de « La Nuit Douce » recopiée à la main, trouvée dans les caisses des Voilés. Liora a reconnu l’écriture de sa mère. Elle a dit que beaucoup de gens écrivent comme ça.'
  },
  {
    id: 243,
    chapter: 2,
    main: true,
    title: 'La Citadelle des Pénitents',
    npc: 'kael3',
    site: 'h2',
    requires: 242,
    level: 24,
    summary:
      'Les Voilés traversent la Citadelle des Pénitents pour gagner le large : ses inquisiteurs leur ouvrent les portes de la mer. Kaël veut couper ce passage.',
    steps: [{ k: 'clear', instance: 3, text: 'Terminer la Citadelle des Pénitents' }],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Les barques remontent jusqu’à la Citadelle des Pénitents. Ses inquisiteurs ont passé un marché avec les Voilés : ils leur ouvrent la porte de la mer contre de la sève d’or.',
        'Si on ferme cette porte, les barques ne pourront plus passer. La citadelle est au nord du marais. On y va ?'
      ],
      active:
        'La citadelle est au nord. Le Grand Inquisiteur tient la porte de la mer. Il ne la lâchera pas facilement.',
      ready:
        'La porte de la mer est fermée. Dans les appartements du Grand Inquisiteur, il y avait une carte marine : le Phare du Soir, très loin au large, sur un rocher que personne n’a jamais cartographié. Personne… sauf la mère de Liora. Liora veut voir les miroirs du Sanctuaire des Reflets. Elle dit qu’ils montrent les gens qu’on a perdus.',
      after: 'Les barques ne passent plus. Liora veut aller aux miroirs du Sanctuaire des Reflets.'
    }
  },
  {
    id: 244,
    chapter: 2,
    main: true,
    title: 'Le reflet de Liora',
    npc: 'liora3',
    to: 'neris',
    site: 'h2',
    requires: 243,
    level: 25,
    summary:
      'Liora veut voir les miroirs du Sanctuaire des Reflets : on dit qu’ils montrent ceux qu’on a perdus. Le chemin éclairé par les lanternes traverse un marais plein de basilics.',
    steps: [
      {
        k: 'escort',
        site: 'q12',
        npc: 'liora',
        who: 'Liora',
        from: [-7, 4],
        to: [-2, 2],
        ambush: [
          ['Basilic', 2],
          ['Araignée venimeuse', 2]
        ],
        allies: ['kael'],
        cries: ['Je ferme la marche. Avance, Liora.'],
        label: 'Partir avec Liora',
        text: 'Accompagner Liora jusqu’au Sanctuaire des Reflets'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Les miroirs du Sanctuaire des Reflets montrent le passé, dit Maëline. Et parfois, les gens qu’on a perdus.',
        'Je veux voir ma mère. Juste la voir. Accompagne-moi, s’il te plaît. Kaël vient aussi : il dit que c’est pour les basilics.'
      ],
      active: 'Suis les lanternes. Je reste près de toi. Les basilics adorent ce qui brille.',
      ready:
        'Bienvenue au Sanctuaire des Reflets. Je suis Néris. Je garde ces miroirs depuis toujours… ce qu’il en reste. Des hommes voilés les ont brisés, un par un. Ils ne voulaient pas qu’on voie ce qu’ils montrent. Ta petite amie veut voir sa mère ? Il faudra d’abord les réparer.',
      after: 'Les miroirs sont brisés. Néris dit qu’on peut les réparer, et qu’ils montreront tout.'
    }
  },
  {
    id: 12,
    chapter: 2,
    main: true,
    title: 'Le miroir des souvenirs',
    npc: 'neris',
    site: 'q12',
    requires: 244,
    level: 26,
    summary:
      'Les miroirs du Sanctuaire des Reflets montraient le passé. Les Voilés les ont brisés pour cacher la vérité sur Vesper. La deuxième étoile est derrière eux.',
    steps: [
      {
        k: 'pick',
        n: 4,
        spread: [4, 9],
        icon: '🪞',
        item: 'Éclat de miroir',
        label: 'Ramasser l’éclat',
        ambush: ['Basilic', 1],
        text: 'Retrouver les éclats des miroirs brisés'
      },
      {
        k: 'pick',
        n: 4,
        at: [
          [-3, -1],
          [-1, -1],
          [1, -1],
          [3, -1]
        ],
        art: 'frame',
        keep: true,
        icon: '🪞',
        item: 'Miroir réparé',
        label: 'Réparer le miroir',
        panels: [
          'Le premier miroir : les anciens chantent autour du Cœur de l’Aurore. Deux voix mènent le chœur, un frère et une sœur. Auralis et Vesper.',
          'Le deuxième miroir : une ombre immense monte de la mer. Elle se nourrit de lumière. Vesper est la seule à ne pas reculer : elle chante, et l’Ombre l’écoute.',
          'Le troisième miroir : on envoie Vesper au Phare du Soir pour bercer l’Ombre. « Nous reviendrons te chercher. » Le Cœur se brise en six étoiles derrière elle.',
          'Le dernier miroir : des années passent au Phare. Personne ne vient. Vesper chante toujours, seule, et l’Ombre se couche à ses pieds comme un chien.'
        ],
        text: 'Remettre les éclats dans leurs cadres et regarder'
      },
      {
        k: 'hunt',
        mob: 'Spectre',
        title: 'Le Reflet menteur',
        at: [0, 2],
        icon: '🪞',
        label: 'Regarder ton reflet',
        text: 'Affronter le reflet qui ne te ressemble pas'
      },
      { k: 'guardian', text: 'Vaincre Miroitombe, l’écho des reflets (E sur le sceau)' }
    ],
    reward: { gold: 240, flags: ['star2'], text: 'Deuxième étoile et un souvenir dans le journal' },
    talk: {
      offer: [
        'Ces miroirs se souvenaient de tout. Les Voilés les ont brisés, mais ils n’ont pas tout emporté : les éclats traînent dans le marais.',
        'Retrouve-les et remets-les dans leurs cadres. Quand les miroirs seront entiers, le sanctuaire te rendra la deuxième étoile. Méfie-toi : un miroir brisé a parfois un reflet qui ne te ressemble pas.'
      ],
      active: 'Les basilics adorent ce qui brille. Méfie-toi quand tu ramasses un éclat.',
      ready:
        'Alors c’était ça… On l’a envoyée garder l’Ombre, on lui a promis de revenir, et personne n’est venu. Mille ans. Vesper n’est pas un monstre. C’est quelqu’un qu’on a oublié. Voici la deuxième étoile : deux sur six. (Plus bas :) Ton amie a vu sa mère dans le dernier éclat. Elle portait un voile noir.',
      after:
        'Deux étoiles sur six. Liora a vu sa mère dans le dernier miroir, en voile noir. Elle ne parle plus.'
    },
    verse: 'L’eau garde un visage que l’eau n’a pas pris ; qui regarde longtemps s’y trouve, et sourit.',
    memory:
      'Le miroir des souvenirs : les anciens vivaient en paix autour du Cœur de l’Aurore, guidés par deux chanteurs, Auralis et sa sœur Vesper. Quand l’Ombre est venue, on a envoyé Vesper la bercer au Phare du Soir en lui promettant de revenir. Le Cœur a été endormi, et personne n’est jamais revenu la chercher.'
  },
  {
    id: 245,
    chapter: 2,
    main: true,
    title: 'Les lanternes noires',
    npc: 'maeline',
    site: 'q11',
    requires: 12,
    level: 27,
    summary:
      'Pour se venger des lanternes rallumées, les Voilés plantent des lanternes noires dans le marais : elles boivent la lumière, et des ombres rampantes en sortent.',
    steps: [
      {
        k: 'pick',
        n: 4,
        site: 's2c',
        spread: [3, 6],
        icon: '🌑',
        item: 'Lanterne noire brisée',
        label: 'Briser la lanterne noire',
        ambush: ['Ombre rampante', 2],
        text: 'Briser les lanternes noires plantées dans le marais'
      },
      {
        k: 'wave',
        site: 's2c',
        waves: [3, 4, 4],
        mobs: ['Ombre rampante', 'Wisp'],
        what: 'la lanterne de Maëline',
        icon: '🏮',
        at: [0, 1],
        label: 'Allumer la lanterne de Maëline',
        allies: ['kael', 'liora'],
        cries: [
          'Plus une lumière ne s’éteint ici !',
          'Je… je suis là. Je me bats. Ne me demande rien d’autre.'
        ],
        text: 'Tenir la lumière de Maëline face aux ombres'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Des lanternes noires, au sud-est. Elles boivent la lumière au lieu de la donner. Et ce qui en sort n’est pas un feu follet.',
        'Brise-les, puis allume cette lanterne-ci à leur place, et tiens-la : une seule lumière qui tient suffit à repousser beaucoup d’ombre.'
      ],
      active: 'Les lanternes noires sont au sud-est. Brise-les sans les regarder trop longtemps.',
      ready:
        'Ma lanterne brille où brillaient les leurs. Ton amie s’est battue comme une furie, sans dire un mot. Le Héraut était là, de l’autre côté de l’eau. Il regardait Liora. Il n’a rien fait. Il regardait.',
      after: 'Le Héraut rôde autour du marais. Kaël veut le traquer avant qu’il ne frappe de nouveau.'
    }
  },
  {
    id: 246,
    chapter: 2,
    main: true,
    title: 'La traque du Héraut',
    npc: 'kael3',
    site: 'h2',
    requires: 245,
    level: 28,
    summary:
      'Le Héraut rôde autour du marais et regarde Liora de loin. Kaël veut le traquer et en finir, avant qu’il ne s’en prenne à elle.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            place: 'Tour des Brumes',
            name: 'La Tour des Brumes',
            r: 6,
            text: 'Des empreintes légères au pied de la tour, et un ruban noir accroché à une pierre. Le Héraut s’est reposé ici, face au refuge.'
          },
          {
            site: 'q13',
            name: 'Le pont de Goran',
            text: 'Goran l’a vu passer cette nuit : « Une femme, seule, qui fredonnait. Elle s’est arrêtée au milieu du pont pour regarder vers les Pilotis. »'
          }
        ],
        text: 'Suivre les traces du Héraut autour du marais'
      },
      {
        k: 'hunt',
        site: 's2a',
        mob: 'Garde voilé',
        title: 'Le Héraut voilé',
        at: [2, -2],
        icon: '🌑',
        label: 'Défier le Héraut',
        adds: ['Voilé', 3],
        allies: ['kael', 'liora'],
        cries: ['Cette fois, tu ne t’enfuis pas !', 'Enlève ce voile. Enlève-le !'],
        text: 'Affronter le Héraut dans les roseaux'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Le Héraut regarde Liora. Je n’aime pas ça. Il l’a regardée dans les Plaines, il l’a regardée ici. Il prépare quelque chose.',
        'Il laisse des traces, autour du marais. Suis-les, et quand tu le trouveras, on y sera tous les trois.'
      ],
      active: 'La Tour des Brumes, puis le pont de Goran. Ensuite, les roseaux du nord-ouest.',
      ready:
        'Il est tombé dans l’eau. Blessé. Il s’est relevé et il a couru vers le sud-est, en laissant tomber quelque chose : une broche en argent, en forme de lanterne. (Liora la ramasse. Ses mains tremblent.) C’est moi qui l’ai fabriquée. J’avais sept ans. Pour ma mère.',
      after:
        'Liora tient la broche qu’elle avait fabriquée pour sa mère. Elle est partie seule vers le sud-est.'
    }
  },
  {
    id: 247,
    chapter: 2,
    main: true,
    title: 'Sous le voile',
    npc: 'kael3',
    to: 'liora3',
    site: 'h2',
    requires: 246,
    level: 29,
    summary:
      'Liora est partie seule sur les traces du Héraut blessé, vers le sud-est du marais. Kaël a peur de ce qu’elle va trouver. Il a raison.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            site: 's2c',
            name: 'Les traces du Héraut',
            r: 5,
            text: 'Des gouttes de sang sur les nénuphars, puis des voix. Liora et une femme, assise contre un saule, son voile noir à la main.'
          }
        ],
        text: 'Rejoindre Liora sur les traces du Héraut'
      },
      {
        k: 'talk',
        npc: 'maelis3',
        lines: [
          'Ma lumière… Tu as grandi. Tu as mes yeux, et la voix de ton père. Non, ne t’approche pas. Pas encore.',
          'Je suis partie chercher le Phare du Soir. La mer m’a prise, comme elle a pris ton père. Vesper m’a repêchée. Elle m’a montré pourquoi l’Ombre vient, et ce que coûte la lumière du Cœur.',
          'Écoute-moi, Porte-Étincelle. Ceux qui veulent réveiller le Cœur ne t’ont pas tout dit. Va lire les archives des saisons, dans la Forêt automnale. Après, tu choisiras ton camp.',
          'Pardonne-moi, ma lumière. Je reviendrai te chercher. Moi, je reviens toujours.'
        ],
        text: 'Écouter le Héraut'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Liora est partie seule, vers le sud-est. Sur les traces du Héraut. Elle n’a pas voulu que je vienne.',
        'Va avec elle. Toi, elle te laissera rester. Et quoi qu’il y ait au bout de ces traces… ne la laisse pas seule avec.'
      ],
      active: 'Le sud-est du marais. Suis le sang sur les nénuphars.',
      ready:
        'Elle est partie. Encore. Elle a dit qu’elle reviendrait, qu’elle revient toujours. (Liora rit, un rire horrible.) Dix ans que je l’attends, et c’est elle qui guide les gens qui ont attaqué notre camp. Ma mère est le Héraut de Vesper.',
      after:
        'Maëlis, la mère de Liora, est le Héraut. Elle a dit de lire les archives des saisons, dans la Forêt automnale.'
    },
    memory:
      'Sous le voile du Héraut : Maëlis, la mère de Liora. La mer l’a prise il y a dix ans, Vesper l’a repêchée. Elle dit que ceux qui veulent réveiller le Cœur n’ont pas tout dit.'
  },
  {
    id: 248,
    chapter: 2,
    main: true,
    title: 'Vers la Forêt automnale',
    npc: 'liora3',
    to: 'erable',
    site: 'h2',
    requires: 247,
    level: 30,
    summary:
      'Maëlis a parlé des archives des saisons, dans la Forêt automnale : elles diraient ce que coûte le réveil du Cœur. Liora veut savoir. Kaël aussi, même s’il ne le dit pas.',
    steps: [
      {
        k: 'talk',
        npc: 'neris',
        lines: [
          'Les archives des saisons ? Elles sont dans la Forêt automnale, au-delà du village aux feuilles dorées. Les anciens y ont tout écrit, avant de partir.',
          'Le dernier éclat de miroir montrait autre chose, que je n’ai pas dit à ton amie : un vieil homme, un livre ouvert, et un couteau qui gratte une page. Je ne sais pas qui c’était. Je sais seulement qu’il pleurait.'
        ],
        text: 'Demander à Néris ce qu’elle sait des archives'
      },
      {
        k: 'explore',
        places: [{ place: 'Refuge des Feuilles Rousses', name: 'Refuge des Feuilles Rousses', r: 6 }],
        text: 'Gagner le Refuge des Feuilles Rousses, dans la Forêt automnale'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Elle a dit d’aller lire les archives des saisons. Alors on va lire les archives. Je veux savoir ce qu’on ne nous a pas dit. Je veux savoir si elle a raison.',
        'Parle à Néris avant de partir : elle a vu des choses dans les miroirs. Kaël et moi partons devant, au Refuge des Feuilles Rousses.'
      ],
      active: 'Néris d’abord, au Sanctuaire des Reflets. Ensuite, la Forêt automnale.',
      ready:
        'Des voyageurs ? Ici, on en voit peu. Je suis Érable, je garde ce qui reste du village aux feuilles dorées. Tes amis sont au refuge : le grand a déjà coupé tout notre bois, la petite ne dit pas un mot. Les archives des saisons ? D’abord, il faudra réveiller le village. La troisième étoile dort sous ses feuilles.',
      after: 'La Forêt automnale garde la troisième étoile et les archives des saisons.'
    }
  },

  // ---------------------------------------------------------------- Demandes d'habitants (contrats de la guilde)
  {
    id: 13,
    chapter: 2,
    main: false,
    title: 'Le pont qui ne tient jamais',
    npc: 'goran',
    site: 'q13',
    level: 23,
    summary:
      'Goran, bâtisseur du Marais brumeux : les bêtes du marais rongent encore son pont. Il lui faut des planches échouées, des tendons de mante pour les cordes, et quelqu’un pour tenir les bêtes à distance pendant qu’il cloue.',
    steps: [
      {
        k: 'pick',
        n: 6,
        spread: [6, 11],
        art: 'plank',
        icon: '🪵',
        item: 'Planche solide',
        label: 'Ramasser la planche',
        text: 'Ramasser des planches échouées autour de l’étang'
      },
      {
        k: 'loot',
        n: 5,
        mobs: ['Mante des roseaux'],
        icon: '🧵',
        item: 'Tendon de mante',
        text: 'Prendre des tendons de mante pour les cordes'
      },
      {
        k: 'wave',
        waves: [3, 4],
        mobs: ['Mante des roseaux', 'Basilic'],
        what: 'le pont',
        icon: '🔨',
        art: 'barrel',
        at: [-4, 1],
        label: 'Commencer les travaux',
        text: 'Défendre le pont pendant que Goran cloue',
        world: ['bridge']
      }
    ],
    reward: { gold: 160, flags: ['bridge'], text: 'Le pont restauré pour toujours' },
    talk: {
      offer: [
        'Mon pont ? Une catastrophe. Onze fois que je le reconstruis. Onze fois !',
        'Cette fois, on fait ça bien : de vraies planches, de vraies cordes. Et toi, avec ton arme, entre les bêtes et moi pendant que je cloue.'
      ],
      active:
        'Des planches bien droites autour de l’étang, des tendons de mante pour les cordes. Ensuite, reste entre les bêtes et moi pendant que je cloue.',
      ready: 'Il tient ! Encore une fois ! Les mantes finiront par se lasser avant moi. Merci, l’ami.',
      after: 'Le Pont qui Tient tient… jusqu’à la prochaine mante affamée. Je laisserai un mot à la guilde.'
    }
  },
  {
    id: 14,
    chapter: 2,
    main: false,
    title: 'Le fantôme qui avait oublié son nom',
    npc: 'esprit',
    site: 'q14',
    level: 25,
    summary:
      'Un esprit amical erre dans le Marais brumeux. Il oublie son nom à chaque nouvelle lune, et sans nom il ne peut pas faire sa tournée. Il faut interroger les habitants et les objets du marais, lui rendre son nom et l’accompagner.',
    steps: [
      { k: 'clues', n: 4, text: 'Interroger les habitants et examiner les objets du marais (4 indices)' },
      { k: 'choice', text: 'Rendre son nom à l’esprit' },
      {
        k: 'escort',
        art: 'ghost',
        who: 'Ilian',
        from: [0, -2],
        to: [0, 12],
        ambush: [
          ['Wisp', 2],
          ['Wisp', 3]
        ],
        label: 'Accompagner Ilian',
        text: 'Accompagner Ilian pour sa dernière tournée'
      }
    ],
    reward: { gold: 150, item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Bouuh… pardon. Je ne voulais pas te faire peur. J’ai oublié mon nom, tu sais. Ça arrive, quand on est mort depuis longtemps.',
        'Les gens d’ici et les objets du marais se souviennent peut-être de moi. Tu veux bien chercher ?'
      ],
      active:
        'Une lanterne, une barque, un vieux chapeau… et les habitants. Quelqu’un se souvient forcément.',
      ask: 'Alors… tu sais qui j’étais ?',
      ready:
        'Ilian le lanternier. Oui, c’était moi. Merci d’avoir fait la tournée avec moi. À la prochaine lune, je l’aurai sans doute encore oublié…',
      after:
        'Je m’appelle… Ilian, je crois. À chaque nouvelle lune, ça m’échappe encore. Si je l’oublie, la guilde saura où me trouver.'
    },
    choices: ['Orrin le passeur', 'Ilian le lanternier', 'Barnabé le pêcheur', 'Silas le chapelier'],
    answer: 1
  },
  {
    id: 15,
    chapter: 2,
    main: false,
    title: 'La traversée des nénuphars',
    npc: 'pipo',
    site: 'q15',
    level: 27,
    summary:
      'Pipo, enfant du Marais brumeux : Gobe-Tout, le vieux basilic de l’étang, a encore avalé la clé du coffre de l’îlot. Il faut attirer le basilic en chassant les siens, le vaincre pour reprendre la clé, puis traverser sur les nénuphars qui coulent.',
    steps: [
      {
        k: 'kill',
        n: 6,
        mobs: ['Basilic'],
        what: 'Basilic vaincu',
        text: 'Attirer le vieux basilic en chassant les siens'
      },
      {
        k: 'hunt',
        mob: 'Basilic',
        title: 'Gobe-Tout, le basilic glouton',
        at: [-5, -2],
        icon: '🗝️',
        label: 'Appeler Gobe-Tout',
        text: 'Vaincre Gobe-Tout et récupérer la clé'
      },
      {
        k: 'reach',
        at: [4, 0],
        text: 'Traverser l’étang sur les nénuphars sans t’arrêter et ouvrir le coffre de l’îlot'
      }
    ],
    reward: { gold: 120, item: 'Épique', text: 'Le coffre caché (équipement Épique de ton niveau)' },
    talk: {
      offer: [
        'Il y a un coffre sur l’îlot ! J’avais la clé, mais Gobe-Tout l’a gobée. Il gobe tout. C’est pour ça qu’il s’appelle comme ça.',
        'Après, saute de nénuphar en nénuphar sans t’arrêter. Si tu tombes, l’eau te ramène sur la rive. Promis, je ne rirai pas !'
      ],
      active:
        'Chasse les basilics pour faire sortir Gobe-Tout, reprends-lui la clé, puis saute de nénuphar en nénuphar sans t’arrêter !',
      ready:
        'Tu l’as fait ! Hi hi, tu sens le basilic. Gobe-Tout avale tout ce qui brille, alors il y aura sûrement une prochaine fois.',
      after: 'Je m’entraîne à sauter. Et Gobe-Tout a déjà avalé ma nouvelle clé…'
    }
  },

  // ---------------------------------------------------------------- Quêtes secondaires
  {
    id: 541,
    chapter: 2,
    main: false,
    title: 'Les nasses du vieux Thadeus',
    npc: 'thadeus',
    site: 'h2',
    level: 21,
    summary:
      'Thadeus pêche l’anguille au Refuge des Pilotis depuis cinquante ans. Les basilics ont arraché ses nasses, et sa famille compte sur sa pêche pour l’hiver.',
    steps: [
      {
        k: 'loot',
        n: 3,
        mobs: ['Basilic'],
        icon: '🧺',
        item: 'Nasse arrachée',
        text: 'Reprendre les nasses aux basilics'
      },
      { k: 'work', job: 'fish', n: 5, text: 'Pêcher cinq poissons pour remplir le garde-manger' }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Cinquante ans que je pose mes nasses, et jamais un basilic n’y avait touché. Cette année, ils les arrachent et les traînent dans leurs trous.',
        'Reprends-les, et pêche-moi de quoi tenir l’hiver. Mes mains tremblent trop, maintenant.'
      ],
      active: 'Les basilics gardent tout ce qu’ils volent. Ensuite, du poisson, n’importe lequel.',
      ready: 'Mes nasses, et un garde-manger plein. Ma femme va croire que j’ai rajeuni. Ne lui dis rien.',
      after: 'Les anguilles mordent bien, cette année. Les basilics, eux, me regardent de loin.'
    }
  },
  {
    id: 542,
    chapter: 2,
    main: false,
    title: 'La fièvre des roseaux',
    npc: 'osane',
    site: 'h2',
    level: 22,
    summary:
      'Mère Osane soigne la fièvre des roseaux, qui frappe les enfants des Pilotis. Son remède demande du venin de mante, mélangé à des herbes fraîches.',
    steps: [
      {
        k: 'loot',
        n: 4,
        mobs: ['Mante des roseaux'],
        icon: '🧪',
        item: 'Venin de mante',
        text: 'Prélever du venin sur les mantes des roseaux'
      },
      { k: 'work', job: 'herb', n: 3, text: 'Cueillir trois herbes pour adoucir le remède' }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'La fièvre des roseaux. Elle prend les petits en premier. Le venin de mante la fait tomber en une nuit, si on sait le doser.',
        'Rapporte-moi du venin, et des herbes pour l’adoucir. Les mantes frappent vite : reste en mouvement.'
      ],
      active: 'Les mantes se cachent dans les roseaux. Le venin, au bout de leurs pattes avant.',
      ready: 'Assez pour tout le refuge, et même pour l’hiver prochain. Les petits te doivent leur sommeil.',
      after:
        'Plus un enfant ne tousse aux Pilotis. Ils jouent aux mantes, maintenant. C’est moins drôle pour les vraies.'
    }
  },
  {
    id: 543,
    chapter: 2,
    main: false,
    title: 'Le crapaud doré',
    npc: 'lissandre',
    site: 's2a',
    level: 23,
    summary:
      'Lissandre, naturaliste excentrique, a vu un crapaud doré, une espèce qu’on croyait disparue. Elle veut l’observer de près, et protéger ses œufs.',
    steps: [
      {
        k: 'chase',
        n: 1,
        art: 'mob',
        mob: 'Slime',
        scale: 0.6,
        pal: ['#e8c040', '#a8801a', '#fff0a0', '#ffffff', '#3a2a10'],
        who: 'le crapaud doré',
        at: [2, 2],
        label: 'Attraper le crapaud',
        text: 'Attraper le crapaud doré, très délicatement'
      },
      {
        k: 'pick',
        n: 3,
        spread: [2, 5],
        icon: '🥚',
        item: 'Grappe d’œufs dorés',
        label: 'Mettre les œufs à l’abri',
        text: 'Mettre ses œufs à l’abri des basilics'
      }
    ],
    reward: { text: 'Une page du carnet de Lissandre, avec ton nom dans la marge' },
    talk: {
      offer: [
        'Un crapaud doré ! On les croyait disparus depuis un siècle. Il est là, dans les roseaux, et il saute plus vite que moi.',
        'Attrape-le délicatement, je veux juste le dessiner. Et mets ses œufs à l’abri : les basilics adorent ça.'
      ],
      active: 'Doucement ! Il s’essouffle vite. Ensuite, les œufs, dans les roseaux.',
      ready:
        'Regarde ses yeux… comme de l’ambre. Je l’ai dessiné sous tous les angles. Tu entreras dans l’histoire des naturalistes. En note de bas de page.',
      after: 'Les petits crapauds dorés sont nés. Douze ! L’espèce n’est plus disparue. Elle est juste rare.'
    }
  },
  {
    id: 544,
    chapter: 2,
    main: false,
    title: 'La Faucheuse des roseaux',
    npc: 'vask',
    site: 'h2',
    level: 24,
    summary:
      'Le sergent Vask garde les pontons des Pilotis. Une mante géante, la Faucheuse, chasse les gardes au sud-est, entourée d’araignées venimeuses.',
    steps: [
      {
        k: 'kill',
        n: 6,
        mobs: ['Araignée venimeuse'],
        what: 'Araignée écrasée',
        text: 'Écraser les araignées venimeuses du sud-est'
      },
      {
        k: 'hunt',
        site: 's2c',
        mob: 'Mante des roseaux',
        title: 'La Faucheuse des roseaux',
        at: [-3, -3],
        icon: '🗡️',
        label: 'Attirer la Faucheuse',
        adds: ['Mante des roseaux', 2],
        text: 'Vaincre la Faucheuse des roseaux'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Une mante grande comme une barque. Elle a déjà blessé trois de mes gardes. Elle chasse au sud-est, protégée par des araignées.',
        'Débarrasse-moi des araignées, puis de la Faucheuse. Je te paierai en argent. Du vrai, pas du gris.'
      ],
      active: 'Les araignées d’abord. La Faucheuse sortira quand elle aura faim.',
      ready:
        'La Faucheuse ! Mes gardes vont pouvoir dormir. Tiens, ta paie. Et ma gratitude, qui vaut plus, crois-moi.',
      after:
        'Les pontons sont sûrs. Mes gardes racontent ton combat à tous les voyageurs. Ils exagèrent, mais à peine.'
    }
  },
  {
    id: 545,
    chapter: 2,
    main: false,
    title: 'Le pont de brume',
    npc: 'iselde',
    site: 's2b',
    level: 25,
    summary:
      'Iselde, tisseuse de brume, connaît un vieux sortilège : cinq pierres levées, touchées dans l’ordre du jour, font apparaître un pont au-dessus de l’eau.',
    steps: [
      {
        k: 'sequence',
        n: 5,
        spread: [3, 5],
        glyphs: ['🌅', '☀️', '🍂', '🌙', '⭐'],
        order: [0, 1, 2, 3, 4],
        ambush: ['Wisp', 2],
        wrong: '🌀 La brume retombe. Iselde : « Du lever au coucher, puis la nuit, puis les étoiles ! »',
        text: 'Toucher les pierres dans l’ordre du jour, de l’aube aux étoiles'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Mon arrière-grand-mère traversait le marais sur un pont de brume. Cinq pierres, cinq moments du jour : l’aube, le midi, le couchant, la lune, les étoiles.',
        'Touche-les dans cet ordre. Les feux follets n’aiment pas ce sortilège : ils viendront si tu te trompes.'
      ],
      active: 'L’aube, le midi, le couchant, la lune, les étoiles. Comme une journée.',
      ready:
        'Le pont ! Regarde-le, comme un fil de soie au-dessus de l’eau. Mon arrière-grand-mère serait fière. Moi, je le suis.',
      after: 'Le pont de brume apparaît chaque matin, maintenant. Les pêcheurs l’empruntent en chantant.'
    }
  },
  {
    id: 546,
    chapter: 2,
    main: false,
    title: 'Le bateau de Nils',
    npc: 'nils',
    site: 'h2',
    level: 26,
    summary:
      'Nils, dix ans, a construit un bateau pour la grande course des Pilotis. Une tempête l’a mis en pièces la veille de la course, et les morceaux se sont éparpillés dans les roseaux.',
    steps: [
      {
        k: 'pick',
        n: 4,
        site: 's2a',
        spread: [3, 6],
        art: 'plank',
        icon: '🪵',
        item: 'Morceau du bateau',
        label: 'Repêcher le morceau',
        text: 'Repêcher les morceaux du bateau de Nils'
      },
      {
        k: 'race',
        n: 5,
        site: 's2a',
        spread: [4, 8],
        text: 'Courir le long de la berge pour encourager le bateau de Nils'
      }
    ],
    reward: { text: 'Un petit bateau sculpté, offert par Nils' },
    talk: {
      offer: [
        'Mon bateau ! La tempête l’a cassé. La course est demain, et tout le monde va se moquer de moi.',
        'Tu peux retrouver les morceaux ? Ils sont dans les roseaux. Et demain, tu cours sur la berge pour m’encourager, d’accord ?'
      ],
      active:
        'Quatre morceaux, dans les roseaux au nord-ouest. Ensuite, la course ! Cours vite, sinon mon bateau croira que personne ne l’encourage.',
      ready:
        'DEUXIÈME ! Je suis deuxième ! Le premier, c’était le fils de Vask, il triche, son père lui a fait une voile. Tiens, je t’ai sculpté un petit bateau.',
      after: 'L’année prochaine, je serai premier. J’ai déjà dessiné une voile. Deux voiles, même.'
    }
  },
  {
    id: 547,
    chapter: 2,
    main: false,
    title: 'Le passeur Ombrin',
    npc: 'ombrin',
    site: 's2c',
    level: 27,
    summary:
      'Ombrin fait traverser le marais aux voyageurs depuis trente ans. Les feux follets ont envahi son chemin, et il a besoin d’une escorte pour sa dernière traversée de la saison.',
    steps: [
      { k: 'kill', n: 6, mobs: ['Wisp'], what: 'Feu follet dissipé', text: 'Dégager le chemin du passeur' },
      {
        k: 'escort',
        who: 'Ombrin',
        look: { sex: 'm', race: 'humain', hair: '#4a4a40', outfit: 'nuit' },
        from: [-2, 3],
        to: [6, -5],
        ambush: [
          ['Wisp', 2],
          ['Basilic', 2]
        ],
        label: 'Partir avec Ombrin',
        text: 'Escorter Ombrin et ses voyageurs à travers le marais'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Trente ans que je fais traverser les gens. Les feux follets ne m’avaient jamais barré la route. Maintenant, ils dansent au milieu du chemin, comme s’ils attendaient quelqu’un.',
        'Dégage le chemin, et accompagne-moi pour ma dernière traversée de la saison. Après, je raccroche jusqu’au printemps.'
      ],
      active: 'Les feux follets d’abord. Ensuite, on part. Je marche lentement, mais je ne m’arrête jamais.',
      ready:
        'Tout le monde est de l’autre côté. Trente ans, et c’est la première fois que je fais la traversée avec un garde du corps. Je pourrais m’y habituer.',
      after: 'Je reprends au printemps. Si tu veux traverser, c’est gratuit. Pour toi seulement.'
    }
  },
  {
    id: 548,
    chapter: 2,
    main: false,
    title: 'Les reflets égarés',
    npc: 'moira',
    site: 'h2',
    requires: 12,
    level: 28,
    summary:
      'Moïra, archiviste venue étudier le Sanctuaire des Reflets, a trouvé des éclats de miroir qui montrent encore des souvenirs du Chœur. Elle veut les comprendre.',
    steps: [
      {
        k: 'inspect',
        n: 4,
        site: 'q12',
        spread: [5, 9],
        icon: '🪞',
        item: 'Reflet égaré',
        panels: [
          'Un reflet : six chantres et une septième, plus jeune, assise à l’écart. On lui apprend une berceuse pour l’Ombre.',
          'Un reflet : Auralis serre sa sœur dans ses bras sur le quai. « Je viendrai te chercher moi-même. »',
          'Un reflet : un scribe écrit la Ballade de l’Aurore. Il compte les chantres sur ses doigts, s’arrête à six, et pose sa plume.',
          'Un reflet : le Cœur s’endort, et Auralis entre dans la chambre avec lui. La porte se referme. Il ne ressort pas.'
        ],
        text: 'Examiner les reflets égarés autour du sanctuaire'
      },
      {
        k: 'choice',
        npc: 'moira',
        ask: 'D’après ces reflets, pourquoi Auralis n’est-il jamais allé chercher sa sœur, comme il l’avait promis ?',
        options: ['Il l’avait oubliée', 'Il est resté enfermé avec le Cœur', 'Les scribes l’en ont empêché'],
        answer: 1,
        wrong: '📚 Moïra relit ses notes : « Hm… Regarde encore le dernier reflet. »',
        text: 'Répondre à la question de Moïra'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Ces éclats montrent encore des souvenirs. Pas ceux des grands miroirs : des petits moments, oubliés de tous.',
        'Regarde-les, et aide-moi à comprendre une chose qui me hante : pourquoi Auralis n’a-t-il jamais tenu sa promesse ?'
      ],
      active: 'Quatre reflets, autour du sanctuaire. Regarde-les tous avant de répondre.',
      ready:
        'Enfermé avec le Cœur… Il n’a pas pu venir. Il voulait, mais il n’a pas pu. Et elle ne l’a jamais su. Mille ans de colère pour un malentendu. C’est la chose la plus triste que j’aie jamais écrite.',
      after:
        'J’ai écrit l’histoire d’Auralis et de Vesper. Je ne sais pas encore comment elle finit. Toi, peut-être.'
    }
  },

  // ---------------------------------------------------------------- Exploration
  {
    id: 721,
    chapter: 2,
    main: false,
    explore: true,
    title: 'Les eaux du Marais',
    npc: 'barnabe',
    site: 'h2',
    level: 23,
    summary:
      'Barnabé, batelier des Pilotis, veut tracer une route sûre à travers le marais pour les voyageurs. Il lui faut quelqu’un pour reconnaître les lieux.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            place: 'Tour des Brumes',
            name: 'La Tour des Brumes',
            r: 6,
            text: 'Une tour de guet engloutie jusqu’au premier étage. Du sommet, on voit tout le marais… quand la brume le permet, c’est-à-dire jamais.'
          },
          {
            instance: 'La Citadelle des Pénitents',
            name: 'La Citadelle des Pénitents',
            r: 6,
            text: 'Une forteresse de pierre noire où des moines se punissaient pour des fautes qu’ils n’avaient pas commises. Ils ont fini par en commettre.'
          },
          {
            site: 'q13',
            name: 'Le pont de Goran',
            text: 'Le pont le plus réparé de l’île. Goran dit qu’il tient. Les planches, elles, ne disent rien.'
          },
          {
            site: 'q15',
            name: 'L’étang des nénuphars',
            text: 'Des nénuphars si larges qu’on peut marcher dessus. Deux secondes. Après, plouf.'
          }
        ],
        text: 'Reconnaître les quatre lieux du marais'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Le marais change chaque saison : l’eau monte, les roseaux bougent, les ponts tombent. Je veux une route sûre pour les voyageurs.',
        'Va voir la Tour des Brumes, la Citadelle, le pont de Goran et l’étang des nénuphars. Dis-moi par où on passe.'
      ],
      active: 'Quatre lieux. Si tu tombes à l’eau, ce n’est pas une route sûre. Note-le.',
      ready:
        'Parfait. Je trace la route par le pont de Goran, en évitant les nénuphars. Les voyageurs te remercieront sans savoir qui tu es.',
      after:
        'Ma route est la plus sûre du marais. Trois voyageurs seulement sont tombés à l’eau ce mois-ci. Un record.'
    }
  },
  {
    id: 722,
    chapter: 2,
    main: false,
    explore: true,
    title: 'Le Léviathan des Brumes',
    npc: 'lissandre',
    site: 's2a',
    requires: 543,
    level: 29,
    summary:
      'Lissandre a entendu parler d’un serpent des marais si grand qu’on le prend pour une île : le Léviathan des Brumes. Elle veut savoir s’il existe.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            lair: 'Wisp',
            name: 'Le berceau des feux follets',
            r: 5,
            text: 'Des centaines de feux follets dansent en cercle. Au centre, l’eau bouillonne, comme si quelque chose respirait dessous.'
          },
          {
            lair: 'Basilic',
            name: 'Le nid des basilics',
            r: 5,
            text: 'Les basilics ont abandonné leurs œufs. Quelque chose de plus gros qu’eux les a chassés. Des écailles grandes comme des boucliers flottent sur l’eau.'
          },
          {
            boss: 'Léviathan des Brumes',
            name: 'L’antre du Léviathan',
            r: 9,
            text: 'Une île bouge. Elle ouvre un œil. Ce n’était pas une île.'
          }
        ],
        text: 'Suivre les signes du Léviathan jusqu’à son antre'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Un serpent si grand qu’on le prend pour une île. Les pêcheurs en parlent depuis des siècles. Moi, je veux le voir.',
        'Suis les signes : les feux follets qui dansent au-dessus de lui, les basilics qu’il chasse, puis son antre. De loin. De très loin.'
      ],
      active: 'Les feux follets, les basilics, puis lui. Si une île te regarde, cours.',
      ready:
        'Il existe ! Le Léviathan existe ! Je vais devoir réécrire trois chapitres de mon livre. Et changer de métier, peut-être.',
      after: 'Le Léviathan dort sous la brume. J’ai dessiné son œil. Je n’ai pas réussi à dessiner le reste.'
    }
  }
];
