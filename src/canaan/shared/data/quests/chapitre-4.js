// @ts-check
// Histoire « Les Échos de l'Aurore », chapitre IV — Les Couleurs du Passé (Forêt automnale, niveaux 30 à 40) :
// ses quêtes principales dans l'ordre de l'histoire, les demandes d'habitants devenues contrats de la guilde, puis les
// quêtes secondaires et d'exploration de la région.
// Rassemblées et gelées dans shared/data/quests.js (QUESTS), avec les autres chapitres, l'Interlude et les contrats ;
// export par défaut, comme les fiches de shared/data/dungeons/ : rien d'autre n'est exposé au jeu.
// Module partagé pur (shared/data) : aucune dépendance au navigateur, au réseau ni aux autres couches.

export default [
  // ---------------------------------------------------------------- Histoire
  {
    id: 16,
    chapter: 3,
    main: true,
    title: 'Le village des feuilles dorées',
    npc: 'erable',
    site: 'q16',
    requires: 248,
    level: 31,
    summary:
      'La troisième étoile dort sous les feuilles d’un village oublié de la Forêt automnale. Des pilleurs fouillent ses ruines pour la trouver avant toi, payés en argent gris.',
    steps: [
      { k: 'collect', n: 4, text: 'Toucher les quatre feuilles dorées pour voir les souvenirs du village' },
      {
        k: 'kill',
        n: 8,
        mobs: ['Pilleur', 'Bandit'],
        what: 'Pilleur mis en fuite',
        text: 'Chasser les pilleurs et les bandits payés par les Voilés'
      },
      {
        k: 'loot',
        n: 4,
        mobs: ['Pilleur', 'Bandit'],
        icon: '🎒',
        item: 'Objet du village',
        text: 'Reprendre ce qu’ils ont volé au village'
      },
      {
        k: 'pick',
        n: 4,
        at: [
          [-4, -2],
          [4, -2],
          [-4, 2],
          [4, 2]
        ],
        art: 'house',
        keep: true,
        icon: '🏚️',
        item: 'Maison rendue à elle-même',
        label: 'Rendre l’objet à la maison',
        text: 'Rendre à chaque maison ce qui lui appartient',
        world: ['sanct_saisons']
      }
    ],
    reward: {
      gold: 280,
      flags: ['star3', 'sanct_saisons'],
      text: 'Troisième étoile et accès à la Bibliothèque des Saisons'
    },
    talk: {
      offer: [
        'Ici vivait un village, avant l’Ombre. Ses maisons sont tombées, mais les feuilles dorées se souviennent de tout, et la troisième étoile dort sous elles.',
        'Des pilleurs fouillent les ruines et emportent les souvenirs des maisons. Touche les feuilles pour voir le village, chasse les pilleurs, reprends ce qu’ils ont volé et rends-le à chaque maison. Quand le village se souviendra de lui-même, l’étoile se lèvera.'
      ],
      active:
        'Les pilleurs rôdent dans toute la Forêt automnale. Ils cherchent l’étoile sans savoir qu’elle est sous leurs pieds.',
      ready:
        'Le village se souvient… et l’étoile se lève des feuilles ! Trois sur six. La Bibliothèque des Saisons s’ouvre aussi, mais Solenne, qui garde les archives, ne laisse entrer personne tant que la forêt n’est pas sûre. Tes amis ont des nouvelles : des réfugiés arrivent au refuge.',
      after:
        'Trois étoiles sur six. Des réfugiés arrivent au Refuge des Feuilles Rousses, chassés par les pilleurs.'
    },
    memory:
      'Les feuilles dorées : un village heureux, une forge, un four, une cloche et une harpe. Quand l’ombre vint, les villageois partirent vers les sanctuaires… en laissant tout derrière eux.'
  },
  {
    id: 261,
    chapter: 3,
    main: true,
    title: 'Les réfugiés de l’automne',
    npc: 'kael4',
    site: 'h3',
    requires: 16,
    level: 32,
    summary:
      'Des familles de bûcherons fuient vers le refuge : les pilleurs brûlent leurs cabanes, et certains de leurs proches ont été emmenés. Kaël a pris la tête de la défense.',
    steps: [
      {
        k: 'wave',
        site: 's3a',
        waves: [3, 4, 5],
        mobs: ['Pilleur', 'Bandit', 'Voilé'],
        what: 'le camp des réfugiés',
        icon: '🏕️',
        at: [0, 1],
        label: 'Allumer les feux de garde',
        allies: ['kael', 'liora'],
        cries: ['Derrière moi, les enfants ! Derrière moi !', 'Je les vois venir. Je tire. Je tire !'],
        text: 'Défendre le camp des réfugiés avec Kaël et Liora'
      },
      {
        k: 'rescue',
        n: 3,
        site: 's3a',
        spread: [4, 7],
        icon: '⛓️',
        item: 'Bûcheron libéré',
        ambush: ['Pilleur', 2],
        text: 'Libérer les bûcherons attachés par les pilleurs'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Des familles entières arrivent par le sentier de l’est. Les pilleurs brûlent tout derrière eux, et ils ont emmené des hommes pour porter leur butin.',
        'On installe un camp de réfugiés à l’est du refuge. Ils vont attaquer cette nuit, j’en suis sûr. Tiens avec nous, puis va chercher ceux qu’ils ont emmenés.'
      ],
      active: 'Le camp est à l’est. Les feux de garde, d’abord. Ensuite, les prisonniers.',
      ready:
        'Le camp tient, les bûcherons sont libres. L’un d’eux dit que les pilleurs portaient des chaînes neuves, forgées dans la montagne, à la Forge d’Écaille-Ardente. Les Voilés achètent des chaînes. Pour qui, à ton avis ?',
      after: 'Les réfugiés sont en sécurité. Les Voilés achètent des chaînes à la Forge d’Écaille-Ardente.'
    }
  },
  {
    id: 262,
    chapter: 3,
    main: true,
    title: 'Les chaînes d’Écaille-Ardente',
    npc: 'kael4',
    site: 'h3',
    requires: 261,
    level: 33,
    summary:
      'La Forge d’Écaille-Ardente fabrique des chaînes pour les Voilés, en noir-fer, un métal qui retient même la lumière. Kaël veut arrêter les forges avant qu’elles ne servent.',
    steps: [{ k: 'clear', instance: 4, text: 'Terminer la Forge d’Écaille-Ardente' }],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Des chaînes en noir-fer. Le seul métal qui retient la lumière, dit le forgeron du refuge. Ce n’est pas pour attacher des bûcherons.',
        'C’est pour attacher une étoile. Ou quelqu’un qui en porte une. La forge est au nord, dans la montagne. On l’éteint.'
      ],
      active: 'La Forge d’Écaille-Ardente est au nord. Le maître-forgeron sait pour qui il travaille.',
      ready:
        'Les forges sont froides. Le maître-forgeron a parlé avant de tomber : les chaînes étaient pour le Porte-Étincelle. « Pour qu’il ne soit pas lié au Cœur malgré lui. » (Kaël te regarde.) Lié au Cœur ? Qu’est-ce que ça veut dire ? Il est temps de lire ces archives.',
      after:
        'Les chaînes étaient pour toi, « pour que tu ne sois pas lié au Cœur malgré toi ». Les archives des saisons doivent dire pourquoi.'
    }
  },
  {
    id: 263,
    chapter: 3,
    main: true,
    title: 'La page arrachée',
    npc: 'liora4',
    to: 'solenne',
    site: 'h3',
    requires: 262,
    level: 34,
    summary:
      'Avant d’ouvrir les archives, Liora veut voir ce que Solenne laisse traîner autour de la Bibliothèque des Saisons : des pages tombées des vieux livres, que personne ne range plus.',
    steps: [
      {
        k: 'inspect',
        n: 3,
        site: 'q17',
        spread: [4, 8],
        icon: '📜',
        item: 'Page tombée',
        panels: [
          'Une page du registre des visiteurs. Il y a quarante ans : « Orven, scribe des Ruines de la Couronne. Venu consulter le Livre du Chœur. »',
          'Le Livre du Chœur, ouvert sur un pupitre. Une page manque, arrachée net. Sur la suivante : « … et c’est pourquoi le nom de la septième ne doit plus jamais être chanté. »',
          'Un mot glissé entre deux pages, d’une écriture tremblante : « Pardonne-moi, Vesper. Mes pères t’ont effacée, et moi je t’ai cachée une seconde fois. — O. »'
        ],
        text: 'Examiner les pages tombées autour des archives'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Néris a vu un vieil homme gratter une page en pleurant. Maëlis dit qu’on ne nous a pas tout dit. Les chaînes étaient « pour que tu ne sois pas lié au Cœur ».',
        'Avant d’entrer dans les archives, je veux voir ce qui traîne autour. Les vieux livres perdent des pages. Les pages, elles, ne perdent rien.'
      ],
      active: 'Les pages sont autour de la bibliothèque. Cherche partout.',
      ready:
        'Orven ? Oui. Il est venu ici il y a quarante ans, jeune et pressé. Il a lu le Livre du Chœur toute une nuit, et le matin, il manquait une page. Je ne l’ai jamais dénoncé : il pleurait en partant. Si vous voulez la vérité, rassemblez la fresque des saisons. Elle dit tout, elle.',
      after:
        'Orven a arraché une page du Livre du Chœur il y a quarante ans. La fresque des saisons dit ce qu’elle contenait.'
    },
    memory:
      'Dans le registre de la Bibliothèque des Saisons : « Orven, scribe des Ruines de la Couronne. » Il y a quarante ans, une page du Livre du Chœur a disparu avec lui.'
  },
  {
    id: 17,
    chapter: 3,
    main: true,
    title: 'Le secret des quatre saisons',
    npc: 'solenne',
    site: 'q17',
    requires: 263,
    level: 35,
    summary:
      'La fresque des saisons raconte pourquoi les anciens ont endormi le Cœur, et ce qu’il faut pour le réveiller. Elle est en morceaux, et les esprits des saisons la gardent.',
    steps: [
      { k: 'collect', n: 4, text: 'Retrouver les quatre fragments de la fresque' },
      {
        k: 'wave',
        waves: [3, 3, 4, 4],
        seasons: ['Fée sauvage', 'Élémentaire', 'Corbeau spectral', 'Serpent des glaces'],
        mobs: ['Corbeau spectral'],
        what: 'la fresque',
        icon: '🍂',
        art: 'pillar',
        at: [0, 0],
        label: 'Assembler la fresque',
        text: 'Tenir tête aux quatre saisons, l’une après l’autre',
        world: ['archives']
      },
      { k: 'guardian', text: 'Vaincre Fanegrise, l’écho de l’automne (E sur le sceau)' }
    ],
    reward: {
      gold: 320,
      flags: ['archives'],
      text: 'Accès aux archives anciennes (un souvenir dans le journal)'
    },
    talk: {
      offer: [
        'La fresque des saisons dit ce que le Livre du Chœur ne dit plus. Elle est en quatre morceaux : rassemble-les et repose-les au centre du cercle.',
        'Les esprits du printemps, de l’été, de l’automne et de l’hiver viendront voir qui ose. Ils ne sont pas méchants : ils ont peur. Tiens bon.'
      ],
      active: 'Les fragments sont au nord, à l’est, au sud et à l’ouest. Comme les saisons.',
      ready:
        'La fresque parle : « Pour que le Cœur s’éveille, une voix devra lui être liée, pour toujours, dans la Chambre de l’Aurore. Auralis s’y est enfermé pour le garder. » Et dessous, ce que la page arrachée cachait : « Quand l’étincelle choisira son porteur, c’est lui qui deviendra cette voix. » (Liora se tourne vers toi.) Toi. C’est toi qu’il prendra.',
      after:
        'Pour réveiller le Cœur, une voix doit lui être liée pour toujours. L’étincelle t’a choisi pour être cette voix. Orven le savait.'
    },
    verse: 'Quatre saisons tournent autour d’un seul nom ; la feuille qui tombe est encore une chanson.',
    memory:
      'Les archives des saisons : pour réveiller le Cœur, une voix doit lui être liée pour toujours. Auralis s’est enfermé avec lui. Et la page arrachée disait : « Quand l’étincelle choisira son porteur, c’est lui qui deviendra cette voix. »'
  },
  {
    id: 264,
    chapter: 3,
    main: true,
    title: 'Le secret d’Orven',
    npc: 'liora4',
    site: 'h3',
    requires: 17,
    level: 36,
    summary:
      'Orven savait. Il a arraché la page il y a quarante ans, et il t’a envoyé chercher les étoiles sans rien dire. Liora veut qu’il s’explique. Toi aussi.',
    steps: [
      {
        k: 'talk',
        npc: 'orven',
        lines: [
          'Tu sais. Je le vois à ta façon de te tenir. Assieds-toi. Non ? Alors debout. Je mérite ça.',
          'Mes pères étaient les scribes du Chœur. Ce sont eux qui ont effacé Vesper de la Ballade, pour qu’on oublie qu’on avait abandonné quelqu’un. Et il y a quarante ans, j’ai arraché la page qui disait le prix du réveil. Pour que personne ne le paie jamais.',
          'Et puis l’étincelle est tombée, et elle t’a choisi. J’ai eu peur. J’ai eu lâchement, misérablement peur. Je me suis dit : il trouvera les étoiles, et d’ici là, j’aurai trouvé un autre chemin. Je n’en ai pas trouvé.',
          'Je ne te demande pas pardon. Je te demande de me laisser t’aider à chercher. Il doit y avoir un autre chemin. Il doit y en avoir un.'
        ],
        text: 'Retourner aux Ruines de la Couronne et confronter Orven'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Il savait. Depuis le premier jour, depuis la carte, il savait que l’étincelle te lierait au Cœur pour toujours. Et il a souri, et il t’a envoyé chercher les étoiles.',
        'Je veux qu’il te le dise en face. Retourne aux Ruines de la Couronne. Moi, je ne peux pas. Si je le vois, je ne sais pas ce que je ferai.'
      ],
      active: 'Les Ruines de la Couronne, dans les Plaines. Fais-lui dire la vérité.',
      ready:
        'Il a pleuré ? Tant mieux. (Liora se tait.) Non. Pas tant mieux. Il a eu peur pour toi, comme ma mère a eu peur pour moi, et ils ont fait les mêmes choix idiots. Tout le monde a peur, dans cette histoire. Kaël a des nouvelles : il a repéré le Héraut.',
      after: 'Orven veut trouver un autre chemin. Kaël a repéré le Héraut dans la forêt.'
    },
    memory:
      'Orven a tout avoué : ses ancêtres ont effacé Vesper de la Ballade, et lui a arraché la page qui disait le prix du réveil. Il cherche un autre chemin. Il n’en a pas encore trouvé.'
  },
  {
    id: 265,
    chapter: 3,
    main: true,
    title: 'Le Héraut tombe',
    npc: 'kael4',
    site: 'h3',
    requires: 264,
    level: 37,
    summary:
      'Le Héraut est revenu dans la Forêt automnale, protégé par une garde d’élite. Kaël a un plan : la surprendre dans son camp et la prendre vivante, pour Liora.',
    steps: [
      {
        k: 'sneak',
        site: 's3b',
        from: [-7, 3],
        to: [5, -2],
        guards: 3,
        mob: 'Garde voilé',
        icon: '🏕️',
        text: 'Se glisser jusqu’à la tente du Héraut sans alerter sa garde'
      },
      {
        k: 'hunt',
        site: 's3b',
        mob: 'Garde voilé',
        title: 'Le Héraut voilé',
        at: [4, -3],
        icon: '🌑',
        label: 'Entrer dans la tente',
        adds: ['Garde voilé', 2],
        allies: ['kael', 'liora'],
        cries: ['Vivante ! On la prend vivante !', 'Maman. Pose ton arme. S’il te plaît.'],
        text: 'Vaincre le Héraut sans la tuer'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Le Héraut campe à l’est, avec sa garde d’élite. Cette fois, on la prend. Vivante. Pour Liora.',
        'Glisse-toi jusqu’à sa tente. Liora et moi, on attend ton signal. Quand tu entres, on entre.'
      ],
      active: 'Ses gardes sont les meilleurs qu’elle ait. Ne les sous-estime pas.',
      ready:
        'On l’a. Elle est blessée, mais vivante. On l’a ramenée au refuge, les mains liées. Liora est assise à côté d’elle depuis une heure, sans un mot. (Kaël soupire.) Maintenant, il faut décider ce qu’on fait d’elle. Et elle veut te parler.',
      after: 'Maëlis est prisonnière au refuge. Elle veut te parler avant qu’on décide de son sort.'
    }
  },
  {
    id: 266,
    chapter: 3,
    main: true,
    title: 'Ce qu’on fait de Maëlis',
    npc: 'kael4',
    site: 'h3',
    requires: 265,
    level: 38,
    summary:
      'Maëlis, le Héraut de Vesper, est prisonnière au refuge. Avant qu’on décide de son sort, elle veut parler au Porte-Étincelle.',
    steps: [
      {
        k: 'talk',
        npc: 'maelis4',
        lines: [
          'Tu as lu la fresque. Alors tu sais ce que Vesper sait depuis mille ans : réveiller le Cœur, c’est enchaîner quelqu’un à lui pour toujours. Auralis d’abord. Toi, maintenant.',
          'Vesper ne veut pas tuer le Cœur par haine. Elle veut l’éteindre pour que plus personne n’ait à lui être sacrifié. Plus de chantre enfermé, plus de Porte-Étincelle, plus personne d’abandonné au bord de la mer.',
          'Les chaînes de noir-fer, c’était pour toi. Pour t’empêcher d’entrer dans la Chambre, même si tu le voulais. Pour te sauver malgré toi. Nous ne sommes pas tes ennemis, petite étincelle. Nous sommes ceux qui ne veulent plus perdre personne.',
          'Fais de moi ce que tu veux. Mais réfléchis à ce que tu portes.'
        ],
        text: 'Écouter Maëlis'
      },
      {
        k: 'choice',
        npc: 'kael4',
        ask: 'Tu l’as entendue. Elle a guidé ceux qui ont attaqué notre camp, et c’est la mère de Liora. Je ne déciderai pas à ta place. Que fait-on d’elle ?',
        options: ['La laisser partir, pour Liora', 'La garder prisonnière au refuge'],
        text: 'Décider du sort de Maëlis'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Elle veut te parler. Seule, si possible. Je reste à la porte.',
        'Écoute-la. Ensuite, il faudra décider. Liora ne peut pas, et moi… moi, je l’aurais déjà pendue il y a un mois. Je ne suis plus sûr de rien.'
      ],
      active: 'Maëlis est dans la grande cabane. Écoute-la jusqu’au bout.',
      ready:
        'C’est décidé. Je ne sais pas si c’est juste. Je sais que c’est toi qui portes l’étincelle, et que c’est toi qui paieras si quelqu’un doit payer. Alors c’est à toi de choisir. Les Voilés que Maëlis commandait sont perdus sans elle : certains sont descendus dans la Fosse d’Expiation.',
      after: 'Le sort de Maëlis est réglé. Des Voilés perdus sont descendus dans la Fosse d’Expiation.',
      afterChoice: [
        'Maëlis est partie à l’aube. Liora l’a accompagnée jusqu’à la lisière, et elles ont parlé longtemps. Liora est revenue les yeux rouges, mais elle a souri au déjeuner.',
        'Maëlis reste sous bonne garde. Liora lui porte son repas chaque soir. Elles ne parlent pas, mais Liora reste un peu plus longtemps chaque fois.'
      ]
    },
    memory:
      'Maëlis a tout dit : Vesper veut éteindre le Cœur pour que plus personne ne lui soit sacrifié. Les chaînes de noir-fer étaient pour empêcher le Porte-Étincelle d’entrer dans la Chambre de l’Aurore.'
  },
  {
    id: 267,
    chapter: 3,
    main: true,
    title: 'La Fosse d’Expiation',
    npc: 'liora4',
    site: 'h3',
    requires: 266,
    level: 39,
    summary:
      'Sans le Héraut, des Voilés perdus sont descendus dans la Fosse d’Expiation pour « expier » d’avoir échoué. Ils ne savent pas que la Fosse ne laisse remonter personne.',
    steps: [{ k: 'clear', instance: 5, text: 'Terminer la Fosse d’Expiation' }],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Une dizaine de Voilés sont descendus dans la Fosse d’Expiation. Ils croient qu’ils ont mérité d’être punis, parce que ma mère a été prise.',
        'La Fosse ne rend personne. Mais son Bourreau, si. Ils ont suivi ma mère, ils ont eu peur, ils ont fait des choses horribles. Ce n’est pas une raison pour les laisser là-dessous.'
      ],
      active: 'La Fosse d’Expiation est au sud. Le Bourreau garde la sortie.',
      ready:
        'Ils sont remontés. Tous. L’un d’eux m’a dit où va Vesper : au Désert oublié, à la Cité des Étoiles. La machine des anciens sait comment réveiller le Cœur… et comment l’éteindre. Elle veut l’atteindre avant nous.',
      after: 'Vesper se dirige vers la Cité des Étoiles, dans le Désert oublié.'
    }
  },
  {
    id: 268,
    chapter: 3,
    main: true,
    title: 'Vers le Désert oublié',
    npc: 'kael4',
    to: 'sahir',
    site: 'h3',
    requires: 267,
    level: 40,
    summary:
      'Vesper marche vers la Cité des Étoiles, sous le Désert oublié. La machine des anciens y dort, et la quatrième étoile avec elle. Il faut y arriver avant elle.',
    steps: [
      {
        k: 'talk',
        npc: 'solenne',
        lines: [
          'Le désert ? Les anciens y avaient bâti la Cité des Étoiles, sous le sable. Leur machine savait lire le ciel, et le Cœur.',
          'Un dernier mot, Porte-Étincelle : la fresque dit qu’une voix doit être liée au Cœur. Elle ne dit pas qu’elle doit être seule. Les anciens chantaient à sept. Réfléchis à ça.'
        ],
        text: 'Saluer Solenne avant de partir'
      },
      {
        k: 'explore',
        places: [{ place: 'Refuge de l’Oasis', name: 'Refuge de l’Oasis', r: 6 }],
        text: 'Gagner le Refuge de l’Oasis, dans le Désert oublié'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Vesper va au désert. On y va aussi. Je ne sais pas encore ce qu’on fera une fois là-bas, mais je sais qu’on ne la laissera pas éteindre le Cœur sans avoir parlé.',
        'Liora et moi, on part devant, au Refuge de l’Oasis. Salue Solenne : elle a quelque chose à te dire. Elle a toujours quelque chose à dire.'
      ],
      active: 'Solenne d’abord. Ensuite, plein est, puis le sable.',
      ready:
        'Vous êtes le Porte-Étincelle ? Le désert vous attendait. Je suis Sahir, gardien des obélisques. Vos amis sont arrivés hier, assoiffés et de mauvaise humeur. La Cité des Étoiles est sous nos pieds… et des inconnus voilés tournent autour depuis trois jours.',
      after: 'La Cité des Étoiles dort sous le sable. Les Voilés tournent autour.'
    }
  },

  // ---------------------------------------------------------------- Demandes d'habitants (contrats de la guilde)
  {
    id: 18,
    chapter: 3,
    main: false,
    title: 'Le concours des feuilles',
    npc: 'flavio',
    site: 'q18',
    level: 33,
    summary:
      'Flavio, de la Forêt automnale, organise un concours à chaque saison et cherche des concurrents : une course à travers les érables, puis la feuille dorée à attraper au vol.',
    steps: [
      { k: 'race', n: 6, spread: [6, 11], text: 'Courir la boucle du concours avant la fin du temps' },
      { k: 'catch', text: 'Attraper la feuille dorée dans le vent (E quand elle est sur toi)' }
    ],
    reward: { gold: 220, item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Le grand concours d’automne ! Première épreuve : la boucle des érables. Six fanions, et le temps file.',
        'Deuxième épreuve : une feuille dorée danse dans le vent. Ne la poursuis pas, devine où elle va. E quand elle passe sur toi !'
      ],
      active:
        'Touche les six fanions avant la fin du temps. Pour la feuille, ne la poursuis pas : devine où le vent l’emmène, et E quand elle passe sur toi.',
      ready:
        'Champion ! Garde la feuille, elle ne fanera jamais. Reviens au prochain concours : je compte bien te battre.',
      after: 'Le prochain concours approche. Je l’annoncerai au tableau de la guilde.'
    }
  },
  {
    id: 19,
    chapter: 3,
    main: false,
    title: 'Le moulin qui tournait à l’envers',
    npc: 'odel',
    site: 'q19',
    level: 35,
    summary:
      'Odel, meunier de la Forêt automnale : les trolls lui ont encore volé ses engrenages pour s’en faire des colliers. Depuis, son moulin tourne à l’envers, le grain s’entasse au grenier, et une grosse bête y a fait son nid.',
    steps: [
      {
        k: 'loot',
        n: 3,
        chance: 0.5,
        mobs: ['Troll'],
        icon: '⚙️',
        item: 'Engrenage',
        text: 'Reprendre les engrenages aux trolls'
      },
      {
        k: 'pick',
        n: 3,
        at: [
          [-2, 0],
          [0, 0],
          [2, 0]
        ],
        art: 'gear',
        keep: true,
        icon: '⚙️',
        item: 'Engrenage remonté',
        label: 'Remonter l’engrenage',
        text: 'Remonter les engrenages du moulin',
        world: ['grenier']
      },
      {
        k: 'hunt',
        mob: 'Corbeau spectral',
        title: 'Scrr-Scrr, la terreur du grenier',
        at: [4, 2],
        icon: '🪶',
        label: 'Ouvrir le grenier',
        text: 'Déloger ce qui fait « scrr-scrr » dans le grenier'
      }
    ],
    reward: {
      gold: 300,
      flags: ['grenier'],
      item: 'Épique',
      text: 'Or et le coffre du grenier (équipement Épique)'
    },
    talk: {
      offer: [
        'Les trolls m’ont pris trois engrenages. Des colliers ! Ils en font des colliers ! Et mon moulin tourne à l’envers.',
        'Reprends-les, remonte-les. Et tant que tu y es… quelque chose fait « scrr-scrr » dans mon grenier. Je préfère ne pas savoir.'
      ],
      active:
        'Reprends mes engrenages aux trolls, remonte-les dans le moulin, puis chasse la bête qui mange mon grain au grenier.',
      ready:
        'Il tourne dans le bon sens, et le grenier est calme. Les trolls finiront par revenir, ils adorent ce qui brille. Merci !',
      after:
        'Ma farine est fine comme de la poussière d’étoile. Si les trolls reviennent, la guilde le saura.'
    }
  },
  {
    id: 20,
    chapter: 3,
    main: false,
    title: 'Le renard et les trois voyageurs',
    npc: 'voyageurs',
    site: 'q20',
    level: 37,
    summary:
      'Trois voyageurs campent dans la Forêt automnale : un renard magique leur vole leurs provisions, et ils ne sont jamais d’accord sur l’endroit où il se cache. Il faut écouter leurs témoignages, trouver la cachette et rattraper le renard.',
    steps: [
      { k: 'clues', n: 3, text: 'Écouter les trois témoignages' },
      { k: 'search', text: 'Fouiller la bonne cachette (E)' },
      {
        k: 'chase',
        n: 1,
        art: 'fox',
        who: 'Malice',
        label: 'Attraper le renard',
        at: [-4, -2],
        text: 'Rattraper le renard magique'
      }
    ],
    reward: { gold: 260, item: 'Épique', text: 'La cachette secrète du renard (équipement Épique)' },
    talk: {
      offer: [
        'Un renard qui brille ! Il a filé avec nos provisions. Chacun de nous l’a vu, mais pas au même endroit…',
        'Écoute-nous tous les trois, compare, et trouve sa cachette. Attention, l’un de nous se trompe souvent.'
      ],
      active: 'Deux de nos témoignages sont vrais. Le troisième… c’est Gaspard, il voit mal.',
      ready:
        'La cachette ! Et nos provisions… Ce renard est malin : il trouvera une autre cachette, c’est sûr.',
      after: 'Malice, le renard, change de cachette à chaque lune. On laisse toujours un mot à la guilde.'
    },
    witnesses: true
  },

  // ---------------------------------------------------------------- Quêtes secondaires
  {
    id: 561,
    chapter: 3,
    main: false,
    title: 'Les corbeaux du verger',
    npc: 'rosalie',
    site: 'h3',
    level: 31,
    summary:
      'Rosalie, meunière du Refuge des Feuilles Rousses, voit ses pêchers dévastés par des corbeaux spectraux. Les dernières pêches dorées pourrissent au sol.',
    steps: [
      {
        k: 'kill',
        n: 8,
        mobs: ['Corbeau spectral'],
        what: 'Corbeau chassé',
        text: 'Chasser les corbeaux spectraux du verger'
      },
      {
        k: 'pick',
        n: 4,
        site: 's3a',
        spread: [2, 6],
        icon: '🍑',
        item: 'Pêche dorée',
        label: 'Ramasser la pêche',
        text: 'Ramasser les dernières pêches dorées'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Mes pêches dorées ! Les corbeaux spectraux les picorent toutes, et ils ne mangent même pas : ils les regardent pourrir.',
        'Chasse-les, et ramasse ce qui peut encore être sauvé. Je ferai de la compote. Beaucoup de compote.'
      ],
      active: 'Les corbeaux tournent au-dessus des arbres. Les pêches sont à l’est, dans l’herbe.',
      ready: 'Quatre pêches dorées ! Assez pour une tarte. Une petite tarte. Tu en auras une part.',
      after:
        'Les pêchers refleurissent. Les corbeaux spectraux restent dans les vieux arbres morts, où est leur place.'
    }
  },
  {
    id: 562,
    chapter: 3,
    main: false,
    title: 'Le troll du pont',
    npc: 'oswin',
    site: 's3c',
    level: 32,
    summary:
      'Oswin, garde forestier, ne peut plus passer le vieux pont de l’ouest : un troll s’y est installé et réclame un péage. Il a déjà dépouillé trois marchands.',
    steps: [
      {
        k: 'hunt',
        mob: 'Troll',
        title: 'Grommel, le troll du pont',
        at: [3, 2],
        icon: '🌉',
        label: 'Refuser de payer',
        text: 'Refuser de payer le péage de Grommel'
      },
      {
        k: 'loot',
        n: 3,
        mobs: ['Troll'],
        icon: '💰',
        item: 'Bourse de péage',
        text: 'Reprendre les péages volés aux trolls'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Un troll sur mon pont. Il demande un péage : une bourse, ou un bras. Trois marchands ont payé en bourses. Le quatrième, je ne sais pas.',
        'Va lui dire non. Puis reprends ce que ses cousins ont volé : les trolls partagent tout, surtout ce qui n’est pas à eux.'
      ],
      active: 'Grommel sous le pont, à l’ouest. Ses cousins dans la forêt.',
      ready:
        'Le pont est libre ! Je rends les bourses aux marchands. Enfin, la plupart. Le troll en avait mangé une.',
      after:
        'Les marchands passent le pont en sifflant. Certains laissent une pièce sur la rambarde, par habitude.'
    }
  },
  {
    id: 563,
    chapter: 3,
    main: false,
    title: 'Les tombes sans fleurs',
    npc: 'amarante',
    site: 'h3',
    level: 33,
    summary:
      'Sœur Amarante veille sur le vieux cimetière du village aux feuilles dorées. Depuis que les pilleurs y sont passés, plus personne n’ose fleurir les tombes.',
    steps: [
      { k: 'work', job: 'herb', n: 4, text: 'Cueillir quatre herbes en fleur' },
      {
        k: 'pick',
        n: 5,
        site: 's3b',
        spread: [3, 6],
        icon: '🌷',
        item: 'Tombe fleurie',
        label: 'Fleurir la tombe',
        ambush: ['Corbeau spectral', 1],
        text: 'Fleurir les tombes oubliées du cimetière'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Les gens du village dorment là-bas, depuis mille ans. Personne ne vient plus les voir, à part les pilleurs, qui creusent.',
        'Cueille des fleurs, et pose-en sur leurs tombes. Les corbeaux n’aimeront pas : ils pensent que les morts leur appartiennent.'
      ],
      active: 'Des fleurs, n’importe lesquelles. Les morts ne sont pas difficiles.',
      ready: 'Merci. Je les ai entendus soupirer, je crois. Ou c’était le vent. Les deux, peut-être.',
      after:
        'Je fleuris les tombes chaque semaine, maintenant. Les corbeaux me regardent faire sans rien dire.'
    }
  },
  {
    id: 564,
    chapter: 3,
    main: false,
    title: 'La harpe des feuilles',
    npc: 'elric',
    site: 'h3',
    level: 34,
    summary:
      'Elric, barde du refuge, a retrouvé la harpe du village oublié. Ses cordes ne sonnent que si l’on touche les pierres du kiosque dans l’ordre des saisons, en commençant par l’automne.',
    steps: [
      {
        k: 'sequence',
        n: 4,
        site: 's3a',
        spread: [3, 5],
        glyphs: ['🌸', '☀️', '🍂', '❄️'],
        order: [2, 3, 0, 1],
        wrong:
          '🎵 Une corde casse en sifflant. Elric : « L’automne d’abord ! Puis l’hiver, et le reste suit ! »',
        text: 'Toucher les pierres du kiosque dans l’ordre des saisons, en partant de l’automne'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'La harpe du village ! Elle a mille ans, et ses cordes sont muettes. Le kiosque où elle jouait a quatre pierres, une par saison.',
        'Ici, l’année commence à l’automne : touche les pierres dans cet ordre, puis l’hiver, et ainsi de suite. La harpe se réveillera.'
      ],
      active: 'L’automne, l’hiver, le printemps, l’été. L’année de la Forêt automnale.',
      ready:
        'Écoute… Elle joue toute seule ! La chanson du village. Je vais l’apprendre note par note. Il me faudra mille ans aussi.',
      after:
        'La harpe joue chaque soir au refuge. Les réfugiés dansent. Même Kaël tape du pied, quand il croit que personne ne regarde.'
    }
  },
  {
    id: 565,
    chapter: 3,
    main: false,
    title: 'La citrouille de Margot',
    npc: 'margot',
    site: 'h3',
    level: 35,
    summary:
      'La petite Margot a fait pousser la plus grosse citrouille de la forêt pour la fête des récoltes. Il faut des graines pour l’an prochain, et rouler la citrouille jusqu’au refuge.',
    steps: [
      {
        k: 'pick',
        n: 3,
        site: 's3c',
        spread: [2, 5],
        icon: '🌱',
        item: 'Graine de citrouille',
        label: 'Ramasser la graine',
        text: 'Ramasser les graines tombées de la citrouille'
      },
      {
        k: 'race',
        n: 6,
        site: 's3c',
        spread: [4, 8],
        text: 'Rouler la citrouille jusqu’à la fête avant la remise des prix'
      }
    ],
    reward: { text: 'Une part de tarte à la citrouille, et le ruban du premier prix (partagé)' },
    talk: {
      offer: [
        'Ma citrouille est la plus grosse ! Elle est plus grosse que moi ! Mais je n’arrive pas à la bouger.',
        'Ramasse les graines pour l’an prochain, et aide-moi à la rouler jusqu’à la fête. Vite, la remise des prix est bientôt !'
      ],
      active: 'Les graines d’abord. Ensuite, on roule ! Fort ! Et vite !',
      ready:
        'PREMIER PRIX ! On a gagné ! Le ruban est à moi, mais tu peux le toucher. Et tu auras de la tarte.',
      after: 'J’ai planté les graines. L’année prochaine, elle sera plus grosse que la cabane.'
    }
  },
  {
    id: 566,
    chapter: 3,
    main: false,
    title: 'Les pilleurs du col',
    npc: 'brisaille',
    site: 's3c',
    level: 36,
    summary:
      'Le capitaine Brisaille poursuit une bande de pilleurs qui cache son butin dans un camp du col. Il veut savoir où sont les caches avant d’attaquer.',
    steps: [
      {
        k: 'sneak',
        from: [-6, 3],
        to: [5, -3],
        guards: 3,
        mob: 'Pilleur',
        icon: '🗝️',
        spotted: '👁️ Un pilleur t’a vu ! Ils sonnent l’alarme. Retourne au départ.',
        text: 'Infiltrer le camp des pilleurs'
      },
      {
        k: 'inspect',
        n: 2,
        at: [
          [5, -4],
          [3, -2]
        ],
        icon: '🗺️',
        item: 'Plan des caches',
        label: 'Recopier',
        panels: [
          'Une carte griffonnée : trois croix autour du vieux moulin d’Odel. « Le gros du butin, sous la roue. »',
          'Une liste de noms de marchands, avec leurs routes et leurs jours de passage. Les pilleurs savaient tout d’avance.'
        ],
        text: 'Recopier les plans des pilleurs'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Les pilleurs du col savent toujours où passent les marchands. Quelqu’un les renseigne, et ils cachent tout dans leur camp.',
        'Entre sans te faire voir et recopie leurs plans. Ne vole rien : je veux qu’ils croient que personne n’est venu.'
      ],
      active: 'Leur camp est au col, à l’ouest. Les gardes changent souvent de direction.',
      ready:
        'Sous la roue du moulin ! Et la liste des marchands… je sais qui les renseigne, maintenant. Merci. Le reste, c’est mon travail.',
      after:
        'Les pilleurs du col sont sous les verrous. Leur informateur aussi : c’était le cousin du meunier. La famille, ça complique tout.'
    }
  },
  {
    id: 567,
    chapter: 3,
    main: false,
    title: 'Le poison des fioles noires',
    npc: 'talia',
    site: 's3b',
    level: 37,
    summary:
      'Talia, herboriste, soigne des bûcherons empoisonnés. Les bandits enduisent leurs lames d’un poison noir, et elle doit savoir lequel pour trouver l’antidote.',
    steps: [
      {
        k: 'loot',
        n: 4,
        mobs: ['Bandit'],
        icon: '🧪',
        item: 'Fiole noire',
        text: 'Prendre des fioles noires aux bandits'
      },
      {
        k: 'choice',
        npc: 'talia',
        ask: 'Le poison sent l’amande, fait bleuir les lèvres, et ne brûle pas la peau. D’après mes livres, c’est lequel ?',
        options: ['Le venin de basilic', 'L’essence d’amandier noir', 'La sève grise des Voilés'],
        answer: 1,
        wrong:
          '🌿 Talia secoue la tête : « La sève grise brûle, le venin de basilic n’a pas d’odeur. Réfléchis encore. »',
        text: 'Aider Talia à identifier le poison'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Les bandits empoisonnent leurs lames. Mes bûcherons ont les lèvres bleues et la fièvre. Je dois savoir quel poison c’est pour trouver l’antidote.',
        'Rapporte-moi leurs fioles. Ensuite, aide-moi à réfléchir : je n’ai pas dormi depuis trois jours.'
      ],
      active: 'Les bandits gardent leurs fioles à la ceinture. Ne te coupe pas.',
      ready:
        'L’amandier noir ! L’antidote est simple : du lait et de la patience. Mes bûcherons vivront. Toi, tu es un bon herboriste raté.',
      after: 'Les bûcherons sont guéris. Ils boivent du lait en ronchonnant. C’est bon signe.'
    }
  },
  {
    id: 568,
    chapter: 3,
    main: false,
    title: 'Le fils d’Arno',
    npc: 'arno',
    site: 'h3',
    requires: 266,
    level: 38,
    summary:
      'Le vieil Arno a appris que son fils, parti avec les Voilés, est retenu par des pilleurs qui veulent le vendre à Vesper. Il veut le revoir, même s’il ne sait pas quoi lui dire.',
    steps: [
      {
        k: 'rescue',
        n: 1,
        site: 's3b',
        spread: [4, 6],
        look: { sex: 'm', race: 'humain', hair: '#5a4030', outfit: 'nuit' },
        icon: '⛓️',
        item: 'Fils d’Arno libéré',
        ambush: ['Pilleur', 3],
        text: 'Libérer le fils d’Arno'
      },
      {
        k: 'escort',
        site: 's3b',
        who: 'Pérrick',
        look: { sex: 'm', race: 'humain', hair: '#5a4030', outfit: 'nuit' },
        from: [2, 2],
        to: [-7, 5],
        ambush: [['Bandit', 2]],
        label: 'Ramener Pérrick',
        text: 'Ramener Pérrick jusqu’au sentier du refuge'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Mon fils Pérrick est parti avec les Voilés il y a un an. Je lui ai dit des choses dures. Maintenant des pilleurs le gardent pour le vendre à cette Vesper.',
        'Ramène-le. Je ne sais pas ce que je lui dirai. Peut-être rien. Peut-être que c’est assez, de ne rien dire.'
      ],
      active: 'Les pilleurs le gardent au sud. Ramène-le-moi.',
      ready:
        '(Arno et Pérrick se regardent longtemps. Puis le vieil homme ouvre les bras.) Merci. Je n’ai rien dit, finalement. Il n’a rien dit non plus. C’était parfait.',
      after: 'Pérrick coupe du bois avec son père. Ils parlent peu. Ils sourient beaucoup.'
    }
  },

  // ---------------------------------------------------------------- Exploration
  {
    id: 731,
    chapter: 3,
    main: false,
    explore: true,
    title: 'Les couleurs de l’automne',
    npc: 'aubin',
    site: 'h3',
    level: 33,
    summary:
      'Aubin, peintre voyageur, veut peindre les plus beaux lieux de la Forêt automnale. Il lui faut quelqu’un pour les trouver avant que les feuilles ne tombent.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            place: 'Pierres des Anciens',
            name: 'Les Pierres des Anciens',
            r: 6,
            text: 'Un cercle de pierres couvertes de feuilles rousses. Au centre, une pierre plus petite porte sept encoches. Les autres n’en ont que six.'
          },
          {
            instance: 'La Forge d’Écaille-Ardente',
            name: 'La Forge d’Écaille-Ardente',
            r: 6,
            text: 'Une forge creusée dans la montagne, où un dragon prêtait son souffle aux forgerons. Ils ont fini par lui forger une cage.'
          },
          {
            instance: 'La Fosse d’Expiation',
            name: 'La Fosse d’Expiation',
            r: 6,
            text: 'Un puits sans fond où l’on jetait ses fautes. Elles ont fini par former quelque chose, tout au fond.'
          },
          {
            site: 'q19',
            name: 'Le moulin d’Odel',
            text: 'Un moulin dont la roue tourne à l’envers les nuits de pleine lune. Odel dit que c’est le vent. Le vent dit que c’est Odel.'
          }
        ],
        text: 'Trouver les quatre plus beaux lieux de l’automne'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'L’automne ne dure pas, même ici. Je veux peindre les plus beaux lieux de la forêt avant que les feuilles ne tombent.',
        'Les Pierres des Anciens, la Forge dans la montagne, la Fosse d’Expiation et le moulin d’Odel. Va les voir, et dis-moi la couleur de la lumière.'
      ],
      active: 'Quatre lieux. Regarde la lumière, pas les choses. Les choses, je les invente.',
      ready:
        'Rousse, dorée, cuivrée, sanglante… Tu as un œil de peintre. Ma série s’appellera « Les couleurs de l’automne ». Je t’en offrirai une toile. Un jour.',
      after:
        'Mes quatre toiles sont finies. La cinquième te représente. De dos, au loin. C’est ma façon de peindre les héros.'
    }
  },
  {
    id: 732,
    chapter: 3,
    main: false,
    explore: true,
    title: 'Les géants de l’automne',
    npc: 'oswin',
    site: 's3c',
    requires: 562,
    level: 39,
    summary:
      'Oswin a entendu le sol trembler dans la montagne. Deux géants de pierre et d’étoiles marchent dans la Forêt automnale, et il veut savoir où ils vont.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            lair: 'Troll',
            name: 'Le repaire des trolls',
            r: 5,
            text: 'Les trolls ont fui leur repaire en laissant leurs trésors. Des empreintes rondes, larges comme des tonneaux, traversent la clairière.'
          },
          {
            boss: 'Golem des Étoiles',
            name: 'La clairière du Golem des Étoiles',
            r: 9,
            text: 'Un géant de pierre constellé de cristaux, immobile. Les étoiles gravées sur son torse bougent lentement, comme un vrai ciel.'
          },
          {
            boss: 'Colosse des Cimes Éternelles',
            name: 'Le col du Colosse',
            r: 9,
            text: 'Une montagne qui respire. Le Colosse des Cimes dort debout, et la neige ne fond jamais sur ses épaules.'
          }
        ],
        text: 'Suivre les géants de l’automne jusqu’à leurs repaires'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Le sol tremble la nuit. Deux géants marchent dans la forêt : le Golem des Étoiles et le Colosse des Cimes. On ne les avait plus vus bouger depuis des siècles.',
        'Suis leurs traces, et dis-moi où ils se sont arrêtés. Je dois prévenir les bûcherons.'
      ],
      active: 'Les trolls ont fui devant eux. Commence par leur repaire.',
      ready:
        'Endormis tous les deux, à leurs anciennes places… Ils se sont seulement retournés dans leur sommeil. Le Cœur s’agite, et le monde avec lui.',
      after: 'Les géants dorment. Les bûcherons évitent leurs clairières, par politesse.'
    }
  }
];
