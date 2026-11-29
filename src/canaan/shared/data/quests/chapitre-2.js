// @ts-check
// Histoire « Les Échos de l'Aurore », chapitre II — La Forêt qui chante (Forêt ancienne, niveaux 10 à 20) :
// ses quêtes principales dans l'ordre de l'histoire, les demandes d'habitants devenues contrats de la guilde, puis les
// quêtes secondaires et d'exploration de la région.
// Rassemblées et gelées dans shared/data/quests.js (QUESTS), avec les autres chapitres, l'Interlude et les contrats ;
// export par défaut, comme les fiches de shared/data/dungeons/ : rien d'autre n'est exposé au jeu.
// Module partagé pur (shared/data) : aucune dépendance au navigateur, au réseau ni aux autres couches.

export default [
  // ---------------------------------------------------------------- Histoire
  {
    id: 221,
    chapter: 1,
    main: true,
    title: 'La forêt qui saigne',
    npc: 'kael2',
    site: 'h1',
    requires: 208,
    level: 11,
    summary:
      'La Forêt ancienne est malade : ses arbres pleurent une sève grise, et les gobelins paient leurs dettes avec des pièces qu’aucun marchand de l’île n’a jamais frappées.',
    steps: [
      {
        k: 'kill',
        n: 6,
        mobs: ['Gobelin'],
        what: 'Gobelin chassé',
        text: 'Chasser les gobelins qui entaillent les arbres'
      },
      {
        k: 'loot',
        n: 4,
        mobs: ['Gobelin'],
        icon: '🪙',
        item: 'Pièce d’argent gris',
        text: 'Prendre aux gobelins les pièces qui les paient'
      }
    ],
    reward: { item: 'Peu commun', text: 'Équipement Peu commun de ton niveau' },
    talk: {
      offer: [
        'Regarde ce tronc. Ça coule gris, comme une plaie qui ne guérit pas. Les gobelins entaillent les arbres toutes les nuits, et ils ne l’ont jamais fait avant.',
        'Quelqu’un les paie. Chasse-les, et rapporte-moi leurs pièces : je veux savoir qui.'
      ],
      active:
        'Les gobelins rôdent partout entre les grands arbres. Ils gardent leurs pièces dans de petites bourses, à la ceinture.',
      ready:
        'De l’argent gris… Regarde la face : un œil fermé. Les Voilés achètent la sève de la forêt aux gobelins. Liora dit que Sylva, la gardienne des chants, a perdu ses éclaireurs cette semaine. Ça ne peut pas être un hasard.',
      after: 'Les Voilés paient les gobelins pour saigner la forêt. Liora est partie voir Sylva : rejoins-la.'
    }
  },
  {
    id: 222,
    chapter: 1,
    main: true,
    title: 'Les éclaireurs de Sylva',
    npc: 'liora2',
    to: 'sylva',
    site: 'h1',
    requires: 221,
    level: 12,
    summary:
      'Sylva, la gardienne des chants de la Forêt ancienne, a envoyé trois éclaireurs elfes surveiller les gobelins. Aucun n’est revenu. Liora a retrouvé leur trace dans les toiles des grandes araignées.',
    steps: [
      {
        k: 'rescue',
        n: 3,
        site: 's1a',
        spread: [3, 6],
        art: 'cocoon',
        icon: '🕸️',
        item: 'Éclaireur libéré',
        label: 'Déchirer la toile',
        ambush: ['Araignée', 2],
        text: 'Libérer les éclaireurs elfes pris dans les toiles'
      }
    ],
    reward: { item: 'Peu commun', text: 'Équipement Peu commun de ton niveau, et la confiance de Sylva' },
    talk: {
      offer: [
        'J’ai trouvé les éclaireurs de Sylva. Enfin… j’ai trouvé leurs toiles. Des cocons, au nord-est, gros comme des hommes. Ils bougent encore.',
        'Ouvre-les, vite. Ensuite, on ira voir Sylva ensemble : elle me fait un peu peur, mais Orven dit qu’elle sait tout de la première étoile.'
      ],
      active: 'Les toiles sont au nord-est. Coupe vite, les araignées reviennent dès qu’un cocon s’ouvre.',
      ready:
        'Mes éclaireurs, vivants… Merci, Porte-Étincelle. Oui, Orven m’a écrit. Et je sens ton étincelle d’ici : elle chante faux, comme un oiseau qui a peur. La première étoile dormait dans le Sanctuaire des Murmures. Je vais te l’ouvrir.',
      after:
        'Le Sanctuaire des Murmures ne s’ouvre qu’à la mélodie des anciens. Sylva t’attend pour te l’apprendre.'
    }
  },
  {
    id: 6,
    chapter: 1,
    main: true,
    title: 'La mélodie des anciens',
    npc: 'sylva',
    site: 'q6',
    requires: 222,
    level: 13,
    summary:
      'Le Sanctuaire des Murmures, où dormait la première étoile, ne s’ouvre qu’à la mélodie des anciens. Mais les araignées étouffent la forêt sous leurs toiles, comme si quelqu’un le leur avait demandé.',
    steps: [
      {
        k: 'kill',
        n: 8,
        mobs: ['Araignée'],
        what: 'Araignée vaincue',
        text: 'Chasser les araignées de la forêt'
      },
      {
        k: 'pick',
        n: 4,
        spread: [4, 9],
        art: 'cocoon',
        icon: '🕸️',
        item: 'Cocon déchiré',
        label: 'Déchirer le cocon',
        ambush: ['Araignée', 1],
        text: 'Libérer les oiseaux chanteurs pris dans les cocons'
      },
      { k: 'collect', n: 4, text: 'Retrouver les quatre pierres musicales dans la forêt' },
      { k: 'puzzle', text: 'Jouer la mélodie des anciens sur le cercle de pierres' }
    ],
    reward: { gold: 120, flags: ['sanct_murmures'], text: 'Accès au Sanctuaire des Murmures' },
    talk: {
      offer: [
        'Le Sanctuaire des Murmures ne s’ouvre qu’à la mélodie des anciens. C’est le Chœur qui l’a composée : six voix, une pour chaque étoile. Il en manque une dans tous mes livres, et je ne sais pas laquelle.',
        'Chasse les araignées, libère les oiseaux chanteurs pris dans leurs cocons, retrouve les quatre pierres musicales, puis joue au cercle : la plus grave, la plus aiguë, puis les deux du milieu, de la plus grave à la plus aiguë.'
      ],
      active:
        'Grave, aiguë, puis les deux du milieu de la plus grave à la plus aiguë. Écoute bien chaque pierre.',
      ready:
        'Le sanctuaire s’ouvre ! Mais l’autel est vide… L’étoile s’est enfuie dans l’arbre gardien aux racines d’or quand les gobelins sont arrivés. Et autour de l’arbre, maintenant, il y a un camp. Des tentes grises. Ton capitaine voudra voir ça.',
      after:
        'L’étoile s’est réfugiée dans l’arbre gardien. Les Voilés campent autour. Kaël prépare quelque chose.'
    }
  },
  {
    id: 223,
    chapter: 1,
    main: true,
    title: 'Le camp dans les racines',
    npc: 'kael2',
    site: 'h1',
    requires: 6,
    level: 14,
    summary:
      'Les Voilés campent près du Sanctuaire de l’Éclipse, à l’est de la forêt. Kaël veut savoir combien ils sont et ce qu’ils attendent avant de les approcher de l’arbre gardien.',
    steps: [
      {
        k: 'sneak',
        site: 's1c',
        from: [-7, 3],
        to: [5, -2],
        guards: 3,
        mob: 'Voilé',
        icon: '🏕️',
        text: 'Se glisser dans le camp voilé sans être vu'
      },
      {
        k: 'inspect',
        n: 3,
        site: 's1c',
        at: [
          [4, -3],
          [6, 0],
          [3, 1]
        ],
        icon: '📜',
        item: 'Document',
        label: 'Fouiller',
        panels: [
          'Des ordres : « Saignez l’arbre jusqu’à la nouvelle lune. Une étoile qui a soif s’éteint d’elle-même. Personne n’aura à lui faire de mal. »',
          'Un tour de garde. Le troisième nom est souligné, avec une note : « Aldric — veille de nuit, côté sud. Ne parle pas de son frère. »',
          'Une page de prière : « Nuit douce, nuit sans peur, nuit où plus personne ne part en mer. Vesper nous garde, et nous gardons Vesper. »'
        ],
        text: 'Lire les papiers du camp pendant que les sentinelles tournent'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Un camp entier, près du Sanctuaire de l’Éclipse. Je veux savoir combien ils sont, et ce qu’ils attendent. Tu es plus discret que moi : moi, je fais du bruit même quand je respire.',
        'Entre sans te faire voir, lis ce que tu trouves, et reviens. Ne te bats pas. Pas cette fois.'
      ],
      active: 'Les sentinelles tournent. Passe dans leur dos, et ne t’arrête pas au milieu.',
      ready:
        '« Aldric, veille de nuit, côté sud ». (Kaël serre le papier si fort qu’il se déchire.) Il est là. Mon frère est là, à une heure de marche, et il monte la garde pour eux. Je dois lui parler. Ce soir.',
      after: 'Aldric monte la garde au sud du camp voilé. Kaël veut lui parler avant qu’on attaque.'
    }
  },
  {
    id: 224,
    chapter: 1,
    main: true,
    title: 'Aldric',
    npc: 'kael2',
    site: 'h1',
    requires: 223,
    level: 15,
    summary:
      'Kaël veut ramener son frère. Il faut tenir les Voilés à distance le temps qu’il parle à Aldric, au sud de leur camp, sans que personne ne sorte une arme.',
    steps: [
      {
        k: 'wave',
        site: 's1c',
        waves: [3, 3],
        mobs: ['Voilé'],
        what: 'Kaël',
        icon: '🗡️',
        at: [-4, 4],
        label: 'Couvrir Kaël',
        allies: ['liora'],
        cries: ['Je les retiens. Va, Kaël. Parle-lui.'],
        text: 'Tenir les sentinelles voilées à distance pendant que Kaël avance'
      },
      {
        k: 'talk',
        npc: 'aldric',
        lines: [
          'Kaël. Tu n’as pas changé. Toujours la lance à la main, toujours prêt à protéger quelqu’un. Tu m’as protégé, moi, jusqu’au jour où la mer m’a pris.',
          'Je n’ai pas été noyé, Kaël. J’ai été repêché. Par elle. Vesper m’a tenu la main toute une nuit, et pour la première fois de ma vie, je n’ai pas eu peur.',
          'Je ne rentrerai pas. Là-bas, au camp, on a toujours peur : de la mer, des loups, de demain. Ici, on attend la nuit douce. Pars, petit frère. Et emmène ton Porte-Étincelle loin de l’arbre.'
        ],
        text: 'Écouter Aldric'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Je vais lui parler. Seul, sans arme. Mais les autres sentinelles ne me laisseront pas approcher : il faudra les tenir à distance.',
        'Liora vient avec toi. Si ça tourne mal… non. Ça ne tournera pas mal. C’est mon frère.'
      ],
      active: 'Couvre-moi au sud du camp. Je n’ai besoin que de quelques minutes.',
      ready:
        'Il ne rentrera pas. Il m’a appelé « petit frère ». Il ne m’appelait plus comme ça depuis nos dix ans. (Silence.) Liora dit qu’il n’est pas méchant, qu’il a peur. Moi je dis qu’on lui a volé sa peur et qu’on l’a remplacée par une prière.',
      after: 'Aldric a choisi les Voilés. Kaël ne dit plus rien. Liora, elle, a une idée.'
    },
    memory:
      'Aldric n’a pas été noyé : Vesper l’a repêché. Il dit que, pour la première fois de sa vie, il n’a pas eu peur. Il est resté avec elle.'
  },
  {
    id: 225,
    chapter: 1,
    main: true,
    title: 'Ceux qui ont peur',
    npc: 'liora2',
    site: 'h1',
    requires: 224,
    level: 16,
    summary:
      'Trois Voilés ont quitté le camp gris après la visite de Kaël. Ils se cachent au sud de la forêt et veulent rentrer chez eux, mais les gobelins les traquent. Liora veut les sauver ; Kaël n’en est pas sûr.',
    steps: [
      {
        k: 'escort',
        site: 's1b',
        who: 'Maren',
        look: { sex: 'f', race: 'humain', hair: '#6a4a3a', outfit: 'nuit' },
        from: [-1, 3],
        to: [6, -5],
        ambush: [
          ['Gobelin', 2],
          ['Gobelin', 3]
        ],
        allies: ['liora'],
        cries: ['Reste derrière moi, Maren. Personne ne te touchera.'],
        label: 'Emmener Maren',
        text: 'Escorter Maren, la Voilée qui veut rentrer, hors de portée des gobelins'
      },
      {
        k: 'choice',
        npc: 'kael2',
        ask: 'Ils ont marché avec ceux qui ont attaqué le camp. Ils avaient des armes. Que fait-on d’eux ? C’est toi qui décides, Porte-Étincelle.',
        options: ['Les ramener au camp, libres', 'Les confier à la garde jusqu’à la fin de tout ça'],
        text: 'Décider avec Kaël du sort des trois Voilés'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Ils s’appellent Maren, Joss et le vieux Tybalt. Ils ont quitté les Voilés après avoir vu Kaël parler à son frère. Ils veulent rentrer, mais les gobelins les chassent comme des lièvres.',
        'Aide-moi à les sortir de là. Ensuite… Kaël voudra décider de ce qu’on fait d’eux. Je préfère que ce soit toi.'
      ],
      active: 'Maren est la plus faible. Ramène-la d’abord, les autres suivront.',
      ready:
        'C’est fait. Maren m’a dit une chose, en marchant : Vesper ne les a jamais forcés. Elle leur a juste promis qu’ils n’auraient plus peur. (Liora baisse les yeux.) Je comprends pourquoi ils l’ont suivie. C’est ça qui me fait le plus peur.',
      after: 'Maren, Joss et Tybalt sont en sécurité. L’arbre gardien attend : Aelor veille sur lui.',
      afterChoice: [
        'Maren est rentrée au camp. Dame Brione lui a donné du pain sans rien demander. Kaël grogne, mais il a porté ses sacs.',
        'Les trois Voilés sont sous la garde de Kaël. Il leur apporte lui-même leur repas. Il dit que c’est pour les surveiller.'
      ]
    }
  },
  {
    id: 7,
    chapter: 1,
    main: true,
    title: 'Le gardien aux racines d’or',
    npc: 'aelor',
    site: 'q7',
    requires: 225,
    level: 17,
    summary:
      'L’arbre gardien a recueilli la première étoile. Il dépérit : les gobelins le saignent la nuit et vendent sa sève d’or aux Voilés. Ce soir, c’est la nouvelle lune.',
    steps: [
      {
        k: 'loot',
        n: 6,
        mobs: ['Gobelin'],
        icon: '🏺',
        item: 'Fiole de sève d’or',
        text: 'Reprendre la sève d’or aux gobelins'
      },
      {
        k: 'wave',
        waves: [3, 4, 5],
        mobs: ['Gobelin', 'Ours'],
        what: 'l’arbre gardien',
        icon: '🌳',
        art: 'roots',
        at: [2, 0],
        label: 'Verser la sève aux racines',
        allies: ['kael', 'liora'],
        cries: ['Pas un gobelin ne touche à cet arbre !', 'Je vise les fioles ! Enfin, j’essaie !'],
        text: 'Défendre l’arbre gardien pendant qu’il boit sa sève',
        world: ['goldtree']
      },
      { k: 'guardian', text: 'Vaincre Sylvenoir, l’écho de la forêt (E sur le sceau)' },
      { k: 'reach', at: [2, -1], text: 'Écouter l’arbre gardien' }
    ],
    reward: {
      gold: 160,
      flags: ['blessing', 'star1'],
      text: 'Bénédiction des racines d’or (cosmétique) et première étoile'
    },
    talk: {
      offer: [
        'La première étoile s’est cachée dans l’arbre gardien, quand le sanctuaire s’est tu. Mais l’arbre dépérit : les gobelins percent son écorce et vendent sa sève aux Voilés. Une étoile qui a soif s’éteint d’elle-même.',
        'Reprends la sève aux gobelins et verse-la à ses racines. Ils reviendront la chercher cette nuit, c’est la nouvelle lune : tiens bon le temps qu’il la boive. Tes amis sont les bienvenus.'
      ],
      active:
        'Les gobelins rôdent partout dans la Forêt ancienne. La sève brille dans leurs fioles, tu ne peux pas la manquer.',
      ready:
        'Il t’a parlé, et il t’a confié l’étoile. Une sur six ! L’arbre se souvient de Vesper : elle venait chanter sous ses branches, avant. Il dit qu’elle chantait juste. La deuxième étoile dort dans le marais, au Sanctuaire des Reflets.',
      after:
        'Une étoile sur six. Les gobelins ont fui. Kaël veut savoir d’où vient leur argent gris avant de quitter la forêt.'
    },
    verse: 'La racine écoute, la feuille répond, l’or coule en silence sous les troncs profonds.',
    memory:
      'L’arbre gardien : « Petite étincelle, te voilà revenue. Une autre est venue avant toi, la voilée. Elle chantait, jadis, plus juste que toutes. Maintenant elle veut éteindre les étoiles, pour que plus personne n’ait à les porter. »'
  },
  {
    id: 226,
    chapter: 1,
    main: true,
    title: 'L’argent gris',
    npc: 'kael2',
    site: 'h1',
    requires: 7,
    level: 18,
    summary:
      'Les gobelins ont fui l’arbre gardien, mais leur chef, Grisch-les-Poches, garde encore les comptes des Voilés. Kaël veut savoir d’où vient l’argent gris, et où il va.',
    steps: [
      {
        k: 'hunt',
        site: 's1a',
        mob: 'Gobelin',
        title: 'Grisch-les-Poches, chef des pillards',
        at: [2, -3],
        icon: '💰',
        label: 'Renverser le coffre de Grisch',
        adds: ['Gobelin', 3],
        allies: ['kael'],
        cries: ['Ses poches d’abord, sa tête ensuite !'],
        text: 'Vaincre Grisch-les-Poches'
      },
      {
        k: 'inspect',
        n: 2,
        site: 's1a',
        at: [
          [3, -4],
          [1, -2]
        ],
        icon: '📖',
        item: 'Registre',
        label: 'Lire',
        panels: [
          'Le registre de Grisch : « Sève d’or, quarante fioles. Livrées aux barques grises, au marais, pour le Phare du Soir. Payé en argent gris. »',
          'Une carte du marais, annotée d’une écriture soignée : les lanternes de Maëline sont barrées une à une. En bas, une signature : « H. »'
        ],
        text: 'Fouiller le butin de Grisch'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Le chef des gobelins s’appelle Grisch-les-Poches. Il a des poches partout, et dans l’une d’elles, il y a les comptes des Voilés.',
        'Il se cache au nord-est, près des toiles. Je viens avec toi : j’ai deux mots à lui dire. Peut-être trois.'
      ],
      active: 'Grisch se terre au nord-est. Fais-le sortir, je m’occupe de ses gardes.',
      ready:
        'Les barques grises du marais, le Phare du Soir… et les lanternes de Maëline barrées une à une. Ils vont éteindre le chemin de la deuxième étoile. Grisch a aussi parlé d’une cache dans la vieille Mine du Mithril : tout ce qu’ils ont volé dans la forêt y dort.',
      after:
        'Les Voilés veulent éteindre les lanternes du marais. Avant de partir, Liora veut fouiller la Mine Oubliée.'
    }
  },
  {
    id: 227,
    chapter: 1,
    main: true,
    title: 'La cache de la Mine Oubliée',
    npc: 'liora2',
    site: 'h1',
    requires: 226,
    level: 19,
    summary:
      'Les gobelins entreposaient leur butin dans la Mine Oubliée du Mithril : sève, outils, et des papiers volés aux cartographes de la forêt. Liora espère y trouver une trace de sa mère.',
    steps: [{ k: 'clear', instance: 1, text: 'Terminer la Mine Oubliée du Mithril' }],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Ma mère cartographiait la Forêt ancienne. Si les gobelins ont pillé les cabanes des cartographes, ses carnets sont peut-être dans cette mine.',
        'C’est loin d’être sûr. C’est loin d’être sans danger. Mais je dois savoir. Tu viens ?'
      ],
      active: 'La mine est à l’ouest de la forêt. Tout au fond, le contremaître garde le butin.',
      ready:
        'Un carnet. Son carnet, avec son écriture, ses petits dessins dans les marges… La dernière page date d’il y a dix ans : « Le Phare du Soir n’est pas une légende. J’y vais. Pardonne-moi, ma lumière. » (Liora serre le carnet.) Elle m’appelait comme ça. Sa lumière.',
      after: 'Le carnet de Maëlis parle du Phare du Soir. La route du marais nous attend.'
    },
    memory:
      'Le carnet de Maëlis, la mère de Liora, s’arrête il y a dix ans : « Le Phare du Soir n’est pas une légende. J’y vais. Pardonne-moi, ma lumière. »'
  },
  {
    id: 228,
    chapter: 1,
    main: true,
    title: 'Vers le Marais brumeux',
    npc: 'kael2',
    to: 'maeline',
    site: 'h1',
    requires: 227,
    level: 20,
    summary:
      'Le chemin de la deuxième étoile passe par les lanternes de Maëline, au Marais brumeux, et les Voilés veulent les éteindre. Kaël et Liora partent devant, au Refuge des Pilotis.',
    steps: [
      {
        k: 'talk',
        npc: 'sylva',
        lines: [
          'Tu pars pour le marais ? Prends cette graine de rossignol. Plante-la près d’une lanterne : tant qu’elle chantera, la lumière tiendra.',
          'Et quand tu verras Vesper, car tu la verras… dis-lui que la forêt se souvient de sa voix. Personne ne lui a jamais dit, je crois.'
        ],
        text: 'Saluer Sylva avant de partir'
      },
      {
        k: 'explore',
        places: [{ place: 'Refuge des Pilotis', name: 'Refuge des Pilotis', r: 6 }],
        text: 'Gagner le Refuge des Pilotis, au Marais brumeux'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Les lanternes de Maëline montrent le chemin du Sanctuaire des Reflets. Si les Voilés les éteignent toutes, on ne trouvera jamais la deuxième étoile.',
        'Liora et moi partons devant, au Refuge des Pilotis. Salue Sylva, et rejoins-nous. Maëline, la gardienne des lanternes, t’attendra près du refuge.'
      ],
      active: 'Sylva d’abord. Ensuite, plein nord-est jusqu’au marais.',
      ready:
        'C’est toi, le Porte-Étincelle ? Ton capitaine est arrivé hier, il a déjà réparé deux pontons et grondé trois pêcheurs. Mes lanternes… il en reste si peu d’allumées. Viens, je vais te montrer.',
      after: 'Les lanternes de Maëline s’éteignent une à une. Le marais t’attend.'
    }
  },

  // ---------------------------------------------------------------- Demandes d'habitants (contrats de la guilde)
  {
    id: 8,
    chapter: 1,
    main: false,
    title: 'Le chemin des lucioles',
    npc: 'nima',
    site: 'q8',
    level: 13,
    summary:
      'Nima, de la Forêt ancienne : les fées ont encore retourné les panneaux du bosquet, et les voyageurs s’y perdent. Seules les lucioles connaissent le vrai chemin : il faut en attraper trois et les suivre jusqu’à la pierre de passage.',
    steps: [
      {
        k: 'chase',
        n: 3,
        art: 'firefly',
        who: 'Luciole farceuse',
        label: 'Attraper la luciole',
        at: [0, 10],
        text: 'Attraper trois lucioles farceuses devant le bosquet'
      },
      {
        k: 'reach',
        at: [0, -8],
        text: 'Traverser le labyrinthe en suivant les lucioles (pas les panneaux)'
      }
    ],
    reward: {
      gold: 90,
      flags: ['shortcut'],
      text: 'Raccourci forestier : une pierre de passage vers le Camp de l’Aurore'
    },
    talk: {
      offer: [
        'Ce bosquet est un labyrinthe. Les panneaux ? Une farce des fées : ils mentent tous.',
        'Attrape trois lucioles et elles t’aideront. Suis-les jusqu’à la vieille pierre de passage, de l’autre côté.'
      ],
      active:
        'Attrape trois lucioles devant le bosquet, puis suis-les. Surtout, ne lis pas les panneaux : les fées les ont retournés.',
      ready:
        'Te voilà de l’autre côté ! La pierre de passage te ramène au camp quand tu veux (E). Les fées vont encore bouder.',
      after:
        'Les fées retournent les panneaux tous les quelques jours. Si le bosquet se remet à mentir, je préviendrai la guilde.'
    }
  },
  {
    id: 9,
    chapter: 1,
    main: false,
    title: 'Le voleur invisible',
    npc: 'brin',
    site: 'q9',
    level: 15,
    summary:
      'Brin, voyageur de la Forêt ancienne : ses provisions disparaissent chaque nuit, et il ne voit que de toutes petites empreintes. Il faut suivre la piste, attraper le voleur et décider de son sort.',
    steps: [
      { k: 'trail', text: 'Suivre les petites empreintes (elles n’apparaissent que de près)' },
      {
        k: 'chase',
        n: 1,
        art: 'thief',
        who: 'Le voleur',
        label: 'Attraper le voleur',
        at: [5, -4],
        text: 'Rattraper le voleur avant qu’il ne disparaisse'
      },
      { k: 'choice', text: 'Décider du sort du petit voleur' }
    ],
    reward: { gold: 110, item: 'Rare', text: 'Or et équipement Rare de ton niveau' },
    talk: {
      offer: [
        'On me vole mes provisions ! Des pommes, du fromage, même mes biscuits au miel.',
        'Je ne vois jamais personne. Mais il y a de toutes petites empreintes… Tu veux bien enquêter ?'
      ],
      active:
        'Les empreintes partent de mon sac. Regarde par terre, de près : elles n’apparaissent qu’à quelques pas.',
      ask: 'Un… caméléon-renard ? Avec les joues pleines de mon miel ? Dis-moi, toi qui l’as attrapé : j’en fais quoi ?',
      ready: 'Bon, c’est décidé. Merci d’avoir tiré ça au clair : la guilde te paiera pour moi.',
      after: 'Le petit voleur vient manger dans ma main maintenant. On est amis.',
      afterChoice: [
        'Le petit voleur vient manger dans ma main maintenant. On est amis.',
        'Il travaille pour payer ses dettes : il garde mon sac. Je n’ai jamais eu de meilleur gardien.'
      ]
    },
    choices: ['Lui laisser un biscuit chaque soir', 'L’engager comme gardien du sac']
  },
  {
    id: 10,
    chapter: 1,
    main: false,
    title: 'Le peintre des ombres',
    npc: 'theon',
    site: 'q10',
    level: 17,
    summary:
      'Théon, peintre de la Forêt ancienne : d’un endroit précis, l’ombre de son vieil arbre prend la forme d’un oiseau. Pour la peindre, il lui faut des herbes pour ses couleurs, des poils de chauve-souris pour ses pinceaux, et quelqu’un pour retrouver le bon endroit.',
    steps: [
      { k: 'work', job: 'herb', n: 3, text: 'Cueillir trois herbes pour les pigments' },
      {
        k: 'loot',
        n: 5,
        mobs: ['Chauve-souris'],
        icon: '🖌️',
        item: 'Touffe de poils fins',
        text: 'Prendre des poils de chauve-souris pour les pinceaux'
      },
      {
        k: 'spot',
        at: [-1, -3],
        text: 'Trouver le point d’observation où l’ombre de l’arbre devient un oiseau (E)'
      }
    ],
    reward: { gold: 90, item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Un jour, d’un endroit précis, l’ombre de ce vieil arbre est devenue un oiseau. Un oiseau parfait !',
        'Il me faut des herbes pour les couleurs, des poils de chauve-souris pour les pinceaux. Et l’endroit : « au nord de l’arbre, un pas à l’ouest ». Appelle-moi (E) quand tu y es.'
      ],
      active:
        'Des herbes pour les couleurs, des poils de chauve-souris pour les pinceaux. Puis l’endroit : au nord de l’arbre, un pas à l’ouest. Appelle-moi (E) quand tu y es.',
      ready:
        'Le voilà, mon oiseau d’ombre ! Il change avec les saisons, alors je le repeins souvent. Merci, l’ami.',
      after:
        'L’ombre de l’arbre change avec la lumière. Quand mes couleurs s’épuisent, je repasse par la guilde.'
    }
  },

  // ---------------------------------------------------------------- Quêtes secondaires
  {
    id: 521,
    chapter: 1,
    main: false,
    title: 'Les champignons qui brillent',
    npc: 'grisette',
    site: 'h1',
    level: 11,
    summary:
      'Grisette, herboriste du Refuge du Vieux Chêne, soigne les bûcherons blessés. Ses onguents demandent des herbes fraîches et des champignons lumineux qui ne poussent qu’au sud de la forêt.',
    steps: [
      { k: 'work', job: 'herb', n: 5, text: 'Cueillir cinq herbes sur l’île' },
      {
        k: 'pick',
        n: 4,
        site: 's1b',
        spread: [2, 6],
        art: 'shroom',
        icon: '🍄',
        item: 'Champignon lumineux',
        label: 'Cueillir le champignon',
        text: 'Cueillir les champignons lumineux au sud de la forêt'
      }
    ],
    reward: { item: 'Peu commun', text: 'Équipement Peu commun de ton niveau' },
    talk: {
      offer: [
        'Les bûcherons se coupent, les ours griffent, et moi je soigne. Mais mes réserves sont vides.',
        'Des herbes, n’importe lesquelles, et quatre champignons lumineux du sud de la forêt. Ils brillent rose la nuit, tu ne peux pas les rater.'
      ],
      active:
        'Les champignons poussent au sud, près des racines. Cueille-les avec douceur, ils sont timides.',
      ready: 'Parfait. Mes onguents vont briller dans le noir, les bûcherons vont adorer. Merci.',
      after: 'Plus un bûcheron ne boite au refuge. Enfin, sauf Garm, mais lui, c’est par fierté.'
    }
  },
  {
    id: 522,
    chapter: 1,
    main: false,
    title: 'Les ours de la coupe',
    npc: 'garm',
    site: 'h1',
    level: 13,
    summary:
      'Garm, chef des bûcherons, ne peut plus travailler : des ours furieux gardent la coupe du sud, menés par une vieille ourse que rien n’arrête.',
    steps: [
      {
        k: 'wave',
        site: 's1b',
        waves: [2, 3],
        mobs: ['Ours'],
        what: 'la réserve de bois',
        icon: '🪵',
        at: [-3, -2],
        label: 'Garder la coupe',
        text: 'Défendre la réserve de bois contre les ours'
      },
      {
        k: 'hunt',
        site: 's1b',
        mob: 'Ours',
        title: 'Vieille Griffe',
        at: [3, -3],
        icon: '🐾',
        label: 'Appeler Vieille Griffe',
        text: 'Affronter Vieille Griffe, l’ourse de la coupe'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Les ours sont devenus fous depuis que les arbres saignent. Ils gardent ma coupe comme si c’était leur tanière.',
        'Défends ma réserve de bois, et règle son compte à Vieille Griffe. C’est elle qui les mène. Elle m’a déjà pris une hache. Et un bout de manche.'
      ],
      active: 'La coupe est au sud. Les ours d’abord. Vieille Griffe viendra quand elle sera vexée.',
      ready:
        'Vieille Griffe… je la croise depuis vingt ans. Elle aurait mérité une fin plus tranquille. Merci quand même. On reprend le travail.',
      after:
        'Les haches chantent à nouveau. Les ours restent loin. Je leur laisse du miel au bord de la coupe, par respect.'
    }
  },
  {
    id: 523,
    chapter: 1,
    main: false,
    title: 'Lumette',
    npc: 'nyla',
    site: 'h1',
    level: 14,
    summary:
      'La petite Nyla a apprivoisé une luciole, Lumette. Elle s’est envolée vers les toiles du nord-est, et Nyla veut la retrouver avant que les araignées ne la trouvent.',
    steps: [
      {
        k: 'chase',
        n: 1,
        site: 's1a',
        art: 'firefly',
        who: 'Lumette',
        at: [-3, 2],
        label: 'Attraper Lumette',
        text: 'Rattraper Lumette avant les araignées'
      },
      {
        k: 'kill',
        n: 5,
        mobs: ['Araignée'],
        what: 'Araignée chassée',
        text: 'Chasser les araignées qui guettaient Lumette'
      }
    ],
    reward: { text: 'Une luciole qui te suit un instant, et le sourire de Nyla' },
    talk: {
      offer: [
        'Lumette est partie ! Elle est toute petite et elle brille tout le temps, alors les araignées vont la voir…',
        'Tu peux la ramener ? Elle aime qu’on la poursuive, c’est un jeu pour elle. Mais pas pour les araignées.'
      ],
      active: 'Elle vole vers les toiles, au nord-est. Elle s’arrête quand elle est fatiguée de briller.',
      ready:
        'Lumette ! (La luciole se pose sur son nez.) Elle te dit merci. Enfin, elle clignote. C’est pareil.',
      after: 'Lumette dort dans un bocal ouvert. Elle sort la nuit, et elle revient toujours.'
    }
  },
  {
    id: 524,
    chapter: 1,
    main: false,
    title: 'Le trésor de l’ermite',
    npc: 'bartholome',
    site: 's1c',
    level: 15,
    summary:
      'Bartholomé, ermite de la Forêt ancienne, a caché son trésor il y a si longtemps qu’il a oublié où. Il a laissé des indices partout autour de sa cabane… pour lui-même.',
    steps: [
      {
        k: 'inspect',
        n: 3,
        spread: [3, 6],
        icon: '🔍',
        item: 'Indice de l’ermite',
        panels: [
          'Gravé sur une souche : « Pas sous l’eau, j’ai horreur d’être mouillé. »',
          'Une ardoise accrochée à une branche : « Là où le soleil se couche, mais pas trop loin. »',
          'Un caillou peint : « Sous quelque chose de vieux. Plus vieux que moi. »'
        ],
        text: 'Examiner les indices laissés autour de la cabane'
      },
      {
        k: 'choice',
        npc: 'bartholome',
        ask: 'Alors ? Où est-ce que j’ai caché mon trésor, d’après mes propres indices ? Je compte sur toi, moi je n’en ai aucune idée.',
        options: [
          'Sous le ponton du ruisseau',
          'Sous la vieille souche, à l’ouest',
          'Au sommet du grand chêne, à l’est'
        ],
        answer: 1,
        wrong: '💬 Bartholomé fouille, ne trouve rien, et soupire : « Hm. Relis mes indices, je crois. »',
        text: 'Dire à Bartholomé où chercher'
      }
    ],
    reward: { item: 'Rare', text: 'Le trésor de l’ermite (équipement Rare de ton niveau)' },
    talk: {
      offer: [
        'J’ai caché mon trésor quand j’étais jeune. Très bien caché. Trop bien. Je ne sais plus où.',
        'Mais j’avais laissé des indices pour moi-même, autour de la cabane. Lis-les, et dis-moi où creuser. Mes yeux ne lisent plus, mes genoux ne creusent plus.'
      ],
      active: 'Trois indices. Je les ai écrits, mais je ne m’en souviens pas. C’est tout le problème.',
      ready:
        'La vieille souche ! Bien sûr ! Elle était déjà vieille quand j’étais jeune. Tiens, prends ta part. Prends tout, en fait. À mon âge, on a besoin de peu.',
      after: 'J’ai recaché ce qui reste. Avec de meilleurs indices. Je crois.'
    }
  },
  {
    id: 525,
    chapter: 1,
    main: false,
    title: 'Les ailes de la nuit',
    npc: 'eira',
    site: 's1a',
    level: 16,
    summary:
      'Eira, chasseresse elfe, protège les nids des oiseaux chanteurs. Les chauves-souris de la forêt, de plus en plus nombreuses, dévorent les œufs et chassent les petits.',
    steps: [
      {
        k: 'kill',
        n: 8,
        mobs: ['Chauve-souris'],
        what: 'Chauve-souris abattue',
        text: 'Abattre les chauves-souris qui pillent les nids'
      },
      {
        k: 'pick',
        n: 3,
        spread: [3, 6],
        art: 'nest',
        icon: '🐦',
        item: 'Nid remis en place',
        label: 'Remettre le nid',
        text: 'Remettre les nids tombés dans les branches basses'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Il y a trois fois plus de chauves-souris qu’au printemps. Elles sortent de la vieille mine, attirées par la sève grise.',
        'Abats-en assez pour qu’elles comprennent, et aide-moi à remettre les nids tombés. Doucement : les oiseaux te regardent.'
      ],
      active:
        'Elles chassent au crépuscule, partout dans la forêt. Les nids sont ici, sous les branches basses.',
      ready:
        'Écoute… les petits chantent de nouveau. Tu as la main légère pour quelqu’un qui porte une arme.',
      after: 'Les oiseaux chanteurs reviennent. Sylva dit que la forêt chante plus juste, cette semaine.'
    }
  },
  {
    id: 526,
    chapter: 1,
    main: false,
    title: 'Les runes de l’apprenti',
    npc: 'fizzle',
    site: 's1c',
    level: 17,
    summary:
      'Fizzle, apprenti mage, étudie les ruines du Sanctuaire de l’Éclipse. Il a activé des runes dans le mauvais ordre, et quelque chose répond depuis le sol.',
    steps: [
      {
        k: 'sequence',
        n: 4,
        spread: [3, 5],
        glyphs: ['🌑', '🌙', '🌅', '☀️'],
        order: [0, 1, 2, 3],
        ambush: ['Chauve-souris', 2],
        wrong:
          '🔮 Les runes crépitent et s’éteignent. Fizzle : « De la nuit noire au plein soleil ! La nuit, la lune, l’aube, le soleil ! »',
        text: 'Activer les runes de l’Éclipse, de la nuit noire au plein soleil'
      },
      {
        k: 'kill',
        n: 5,
        mobs: ['Gobelin'],
        what: 'Gobelin chassé',
        text: 'Chasser les gobelins attirés par la magie'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'J’ai… peut-être… activé les runes dans le désordre. Maintenant le sol bourdonne, et les chauves-souris me tournent autour.',
        'Il faut les rallumer dans l’ordre de l’Éclipse, de la nuit noire au plein soleil : la nuit, la lune, l’aube, le soleil. Et chasser les gobelins qui sont venus voir le spectacle.'
      ],
      active:
        'La nuit, la lune, l’aube, le soleil ! Si tu te trompes, elles s’éteignent toutes et il faut recommencer. Je le sais, j’ai essayé neuf fois.',
      ready: 'Le bourdonnement s’arrête… Ouf. Ne dis rien à mon maître. Prends ça. Et ne dis rien.',
      after: 'J’étudie les runes avec un livre, maintenant. Ouvert. À la bonne page.'
    }
  },
  {
    id: 527,
    chapter: 1,
    main: false,
    title: 'La soie de la reine',
    npc: 'arachne',
    site: 's1b',
    level: 18,
    summary:
      'Arachné, tisserande du sud de la forêt, file la soie des araignées pour des capes d’une finesse rare. Il lui faut de la soie ordinaire, et un fil d’or de la tanière de leur reine.',
    steps: [
      {
        k: 'loot',
        n: 5,
        mobs: ['Araignée'],
        icon: '🧵',
        item: 'Bobine de soie',
        text: 'Récolter de la soie sur les araignées'
      },
      {
        k: 'sneak',
        site: 's1a',
        from: [-6, -3],
        to: [5, 3],
        guards: 2,
        mob: 'Araignée',
        icon: '✨',
        spotted: '🕸️ Une araignée t’a senti ! Elles accourent. Recule jusqu’au départ.',
        text: 'Se glisser jusqu’au fil d’or sans réveiller les araignées'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'La soie des araignées de la forêt est la plus fine de l’île. Il m’en faut beaucoup. Et un fil d’or, un seul, de la toile de leur reine.',
        'La reine dort au nord-est. Ses gardes, elles, ne dorment jamais vraiment. Glisse-toi entre elles.'
      ],
      active: 'La soie d’abord, sur les araignées ordinaires. Le fil d’or ensuite, sans bruit.',
      ready:
        'Un fil d’or ! Il chante quand on le tend. Je t’en tisserai quelque chose, un jour. En attendant, prends ça.',
      after:
        'Ma cape d’or avance d’un pouce par semaine. Elle sera finie dans dix ans. Ce sera la plus belle de l’île.'
    }
  },
  {
    id: 528,
    chapter: 1,
    main: false,
    title: 'Le colporteur des sous-bois',
    npc: 'tibald',
    site: 'h1',
    requires: 226,
    level: 19,
    summary:
      'Les gobelins de Grisch ont fui en emportant deux colporteurs. Tibald, leur ami, a payé sa rançon : il veut qu’on les libère et qu’on ramène le plus âgé jusqu’à la route.',
    steps: [
      {
        k: 'rescue',
        n: 2,
        site: 's1c',
        spread: [3, 5],
        icon: '⛓️',
        item: 'Colporteur libéré',
        ambush: ['Gobelin', 2],
        text: 'Libérer les colporteurs prisonniers des gobelins'
      },
      {
        k: 'escort',
        site: 's1c',
        who: 'Vieux Gédéon',
        look: { sex: 'm', race: 'humain', hair: '#c8c8c0', outfit: 'cuir' },
        from: [0, 2],
        to: [-7, 5],
        ambush: [['Gobelin', 2]],
        label: 'Ramener Gédéon',
        text: 'Escorter le vieux Gédéon jusqu’à la route'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Les gobelins de Grisch ont filé avec Gédéon et Pia, deux colporteurs. Ils les gardent près des ruines de l’Éclipse, en attendant une rançon qui ne viendra pas.',
        'Libère-les. Gédéon a soixante-dix ans et un genou en bois : accompagne-le jusqu’à la route, s’il te plaît.'
      ],
      active: 'Près de l’Éclipse, à l’est. Pia courra seule. Gédéon, non.',
      ready: 'Ils sont là ! Gédéon jure qu’il aurait pu s’échapper seul. Il ment. Merci, vraiment.',
      after: 'Gédéon vend des cannes, maintenant. Il dit qu’il en a testé une contre un gobelin.'
    }
  },

  // ---------------------------------------------------------------- Exploration
  {
    id: 711,
    chapter: 1,
    main: false,
    explore: true,
    title: 'Les secrets de la Forêt ancienne',
    npc: 'sylvain',
    site: 'h1',
    level: 13,
    summary:
      'Sylvain, conteur du Refuge du Vieux Chêne, connaît une histoire pour chaque recoin de la forêt. Il veut savoir si ses histoires sont encore vraies.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            place: 'Refuge des Clairières',
            name: 'Refuge des Clairières',
            r: 6,
            text: 'Un vieux refuge de bûcherons, au nord. On dit qu’un ours y dort chaque hiver, et que les bûcherons lui laissent le lit.'
          },
          {
            instance: 'La Mine Oubliée du Mithril',
            name: 'La Mine Oubliée',
            r: 6,
            text: 'Les nains l’ont creusée, les kobolds l’ont prise, les gobelins s’y cachent. Le mithril, lui, n’a jamais été trouvé.'
          },
          {
            instance: 'Le Sanctuaire de l’Éclipse',
            name: 'Le Sanctuaire de l’Éclipse',
            r: 6,
            text: 'Un temple aux deux soleils, l’un clair, l’autre noir. Ses prêtres priaient pour que la nuit ne tombe jamais tout à fait.'
          },
          {
            site: 'q8',
            name: 'Le chemin des lucioles',
            text: 'Un sentier qui ne se voit que la nuit, quand les lucioles s’y posent. Il mène toujours là où on doit aller, dit-on.'
          }
        ],
        text: 'Aller voir les quatre lieux des histoires de Sylvain'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'J’ai une histoire pour chaque arbre de cette forêt. Mais une histoire, ça vieillit, et je ne marche plus aussi loin.',
        'Va voir le Refuge des Clairières, la Mine Oubliée, le Sanctuaire de l’Éclipse et le chemin des lucioles. Dis-moi si mes histoires mentent.'
      ],
      active: 'Quatre lieux, quatre histoires. Regarde bien : les détails font les bonnes histoires.',
      ready:
        'Tout est encore vrai… ou presque. Je vais devoir changer la fin de l’histoire de la mine. Les gobelins sont partis : quelqu’un les a chassés.',
      after:
        'J’ai ajouté une histoire : celle du Porte-Étincelle qui a chassé les gobelins. Elle plaît beaucoup aux enfants.'
    }
  },
  {
    id: 712,
    chapter: 1,
    main: false,
    explore: true,
    title: 'Le Gardien du Crépuscule',
    npc: 'eira',
    site: 's1a',
    requires: 525,
    level: 19,
    summary:
      'Eira a vu une ombre immense passer au-dessus des arbres, au crépuscule : Nocturne, le gardien de la forêt, qu’on n’avait plus vu depuis des années. Elle veut savoir où il chasse.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            lair: 'Ours',
            name: 'La tanière des ours',
            r: 5,
            text: 'Les ours ont quitté leur tanière en pleine saison. Des plumes noires, longues comme un bras, jonchent le sol.'
          },
          {
            lair: 'Araignée',
            name: 'Le nid des araignées',
            r: 5,
            text: 'Les toiles sont déchirées de l’intérieur, comme si quelque chose de très grand les avait traversées en volant.'
          },
          {
            boss: 'Nocturne, Gardien du Crépuscule',
            name: 'Le perchoir de Nocturne',
            r: 9,
            text: 'Un silence absolu. Même le vent se tait. Au-dessus de toi, deux yeux d’ambre s’ouvrent dans les branches.'
          }
        ],
        text: 'Suivre les traces de Nocturne jusqu’à son perchoir'
      }
    ],
    reward: { item: 'Rare', text: 'Équipement Rare de ton niveau' },
    talk: {
      offer: [
        'Une ombre plus large que trois arbres, au crépuscule. Nocturne est revenu. Il ne chasse que quand la forêt est malade.',
        'Suis ses traces : les ours qu’il a fait fuir, les toiles qu’il a déchirées, puis son perchoir. Regarde, et reviens. Il ne pardonne pas qu’on le dérange.'
      ],
      active: 'Les ours d’abord, les araignées ensuite. Lui, tu le sentiras avant de le voir.',
      ready: 'Il veille… C’est bon signe, au fond. Quand Nocturne veille, c’est que la forêt se défend.',
      after: 'Nocturne chasse au crépuscule. Les gobelins, eux, ne sortent plus après le coucher du soleil.'
    }
  }
];
