// @ts-check
// Histoire « Les Échos de l'Aurore », chapitre VI — Le Réveil de l’Aurore (Forêt enchantée, niveaux 50 à 60) :
// ses quêtes principales dans l'ordre de l'histoire, les demandes d'habitants devenues contrats de la guilde, puis les
// quêtes secondaires et d'exploration de la région.
// Rassemblées et gelées dans shared/data/quests.js (QUESTS), avec les autres chapitres, l'Interlude et les contrats ;
// export par défaut, comme les fiches de shared/data/dungeons/ : rien d'autre n'est exposé au jeu.
// Module partagé pur (shared/data) : aucune dépendance au navigateur, au réseau ni aux autres couches.

export default [
  // ---------------------------------------------------------------- Histoire
  {
    id: 301,
    chapter: 5,
    main: true,
    title: 'La forêt qui brille trop',
    npc: 'lumen',
    site: 'h5',
    requires: 288,
    level: 51,
    summary:
      'La Forêt enchantée brille trop fort : ses cristaux pulsent comme un cœur affolé. Les fées sauvages arrachent la lumière des arbres, et les gardiens astraux la portent quelque part vers le sud.',
    steps: [
      {
        k: 'kill',
        n: 8,
        mobs: ['Fée sauvage'],
        what: 'Fée calmée',
        text: 'Calmer les fées sauvages qui arrachent la lumière'
      },
      {
        k: 'loot',
        n: 4,
        mobs: ['Gardien astral'],
        icon: '💎',
        item: 'Cristal de lumière volée',
        text: 'Reprendre la lumière volée aux gardiens astraux'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Écoute les cristaux. Ils battent trop vite. Quelqu’un arrache la lumière de la forêt, et les fées sauvages l’aident, comme si elles avaient peur de quelque chose.',
        'Calme les fées, et reprends la lumière que les gardiens astraux emportent. Je veux savoir où elle va.'
      ],
      active: 'Les fées dansent partout. Les gardiens astraux marchent vers le sud, chargés de cristaux.',
      ready:
        'Ces cristaux… ils sont froids. Quelque chose a bu leur chaleur. L’Ombre se nourrit de lumière, et elle se prépare. Ton capitaine a vu où les gardiens portaient le reste : une forteresse de cristal noir, au sud.',
      after: 'L’Ombre boit la lumière de la forêt. Kaël a trouvé une forteresse de cristal noir au sud.'
    }
  },
  {
    id: 302,
    chapter: 5,
    main: true,
    title: 'La forteresse de cristal noir',
    npc: 'kael6',
    site: 'h5',
    requires: 301,
    level: 52,
    summary:
      'Au sud de la forêt, les Voilés de l’Ombre ont bâti une forteresse de cristal noir. Orven et Vesper y seraient retenus. Kaël veut en connaître chaque couloir avant d’attaquer.',
    steps: [
      {
        k: 'sneak',
        site: 's5c',
        from: [-7, 3],
        to: [5, -2],
        guards: 4,
        mob: 'Garde voilé',
        icon: '🏰',
        text: 'S’introduire dans la forteresse de cristal noir'
      },
      {
        k: 'inspect',
        n: 3,
        site: 's5c',
        at: [
          [4, -3],
          [6, 0],
          [3, 1]
        ],
        icon: '📜',
        item: 'Document',
        label: 'Fouiller',
        ambush: ['Ombre rampante', 2],
        panels: [
          'Un ordre, écrit d’une main qui n’est pas humaine, les lettres trop régulières : « Le Porte-Étincelle ira à la Chambre. Il y chantera seul. Quand il sera lié, je boirai le Cœur entier. »',
          'Un registre des prisonniers. « Le vieux scribe : cellule du sud. Il chante toute la nuit. Faites-le taire. » Et dessous : « Vesper : enchaînée en noir-fer. Elle ne chante plus. »',
          'Une carte de la Chambre de l’Aurore. Six alcôves autour de l’autel. Une septième, dessinée à l’encre fraîche, marquée d’un œil fermé.'
        ],
        text: 'Lire les ordres de l’Ombre pendant que ses gardes tournent'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Une forteresse entière, en cristal noir. Des gardes partout, et ils ne ressemblent plus aux Voilés des Plaines : ils ne parlent plus, ils ne dorment plus.',
        'Entre, lis ce que tu trouves, et reviens. Je veux savoir où sont Orven et Vesper avant de défoncer la porte.'
      ],
      active: 'Quatre gardes cette fois. Prends ton temps. Le temps, on l’a. Orven, peut-être pas.',
      ready:
        '« Il y chantera seul. Quand il sera lié, je boirai le Cœur entier. » L’Ombre ne veut pas éteindre le Cœur. Elle veut que tu le réveilles, seul, pour le dévorer. Et elle a enchaîné Vesper avec les chaînes qui t’étaient destinées. Orven est dans la cellule du sud. On va le chercher.',
      after: 'L’Ombre veut que tu réveilles le Cœur seul, pour le dévorer. Orven est dans la cellule du sud.'
    },
    memory:
      'Les ordres de l’Ombre : « Le Porte-Étincelle ira à la Chambre. Il y chantera seul. Quand il sera lié, je boirai le Cœur entier. »'
  },
  {
    id: 303,
    chapter: 5,
    main: true,
    title: 'La cellule du sud',
    npc: 'liora6',
    site: 'h5',
    requires: 302,
    level: 53,
    summary:
      'Orven est enfermé dans la cellule du sud de la forteresse de cristal noir. Il chante toute la nuit, et les gardes ont ordre de le faire taire.',
    steps: [
      {
        k: 'rescue',
        n: 1,
        site: 's5c',
        spread: [4, 6],
        look: { sex: 'm', race: 'humain', hair: '#e8e8e0', outfit: 'nuit' },
        icon: '🗝️',
        item: 'Orven libéré',
        label: 'Ouvrir la cellule',
        ambush: ['Garde voilé', 3],
        text: 'Ouvrir la cellule d’Orven'
      },
      {
        k: 'escort',
        site: 's5c',
        npc: 'orven',
        who: 'Orven',
        from: [2, 2],
        to: [-7, 5],
        ambush: [
          ['Ombre rampante', 3],
          ['Garde voilé', 2]
        ],
        allies: ['kael', 'liora'],
        cries: ['Je défonce tout ce qui bouge !', 'Tiens bon, vieil homme. On rentre.'],
        label: 'Sortir avec Orven',
        text: 'Ramener Orven hors de la forteresse'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Il chante toute la nuit. Les gardes ont ordre de le faire taire. (Liora serre les poings.) Alors on y va maintenant.',
        'Ouvre la cellule, et on le sort de là, tous ensemble. Kaël ouvre la marche. Moi, je reste à côté d’Orven.'
      ],
      active: 'La cellule du sud. Ensuite, la sortie. Ne t’arrête pour rien.',
      ready:
        'Il est là. Il est maigre, il tousse, et il a souri en me voyant. Il m’a dit : « Je savais que tu viendrais. Quelqu’un vient toujours, si on chante assez longtemps. » (Liora s’essuie les yeux.) Vesper est restée là-bas. Enchaînée. Il a pleuré pour elle.',
      after:
        'Orven est libre. Vesper est toujours enchaînée dans la forteresse. Il faut ouvrir la Chambre de l’Aurore avant l’Ombre.'
    },
    memory:
      'Orven, dans sa cellule : « Je savais que tu viendrais. Quelqu’un vient toujours, si on chante assez longtemps. »'
  },
  {
    id: 26,
    chapter: 5,
    main: true,
    title: 'Le sanctuaire des six lumières',
    npc: 'aelys',
    site: 'q26',
    requires: 303,
    level: 54,
    summary:
      'Aëlys, l’esprit du Sanctuaire des Six Lumières, sent l’étincelle que tu portes. Trois épreuves attendent avant qu’on puisse poser les étoiles sur l’autel et ouvrir la Chambre de l’Aurore.',
    steps: [
      {
        k: 'race',
        n: 6,
        spread: [5, 10],
        text: 'Épreuve du souffle : courir avec la lumière avant qu’elle s’éteigne'
      },
      {
        k: 'wave',
        waves: [4, 5, 5],
        mobs: ['Gardien astral', 'Fée sauvage'],
        what: 'la flamme du sanctuaire',
        icon: '🔥',
        art: 'crystal',
        at: [0, 1],
        label: 'Allumer la flamme',
        allies: ['kael', 'liora'],
        cries: ['La flamme tient tant que je tiens !', 'Je suis là ! Je suis toujours là !'],
        text: 'Épreuve du courage : garder la flamme du sanctuaire'
      },
      {
        k: 'pick',
        n: 6,
        spread: [4, 9],
        art: 'crystal',
        icon: '✨',
        item: 'Lumière retrouvée',
        label: 'Recueillir la lumière',
        text: 'Épreuve de la lumière : recueillir les six lumières égarées'
      },
      { k: 'spot', at: [0, -1], text: 'Placer les étoiles sur l’autel (E)' }
    ],
    reward: { gold: 520, flags: ['sanct_lumieres'], text: 'Accès à la Chambre de l’Aurore' },
    talk: {
      offer: [
        '✨ Tu portes une étincelle du Cœur… je la sens d’ici. Bienvenue au Sanctuaire des Six Lumières. Si tu poses les étoiles sur l’autel, la Chambre de l’Aurore s’ouvrira, et le Cœur sera derrière, avec celui qui le garde.',
        '✨ Les anciens ont laissé trois épreuves : courir avec la lumière, garder la flamme, recueillir les lumières égarées. Tes amis peuvent t’aider pour la flamme. Les autres, tu les fais seul.'
      ],
      active:
        '✨ Trois épreuves, puis l’autel. Ton étincelle brille plus fort à chaque épreuve. Tu l’avais remarqué ?',
      ready:
        '✨ Les étoiles brillent ensemble ! La Chambre de l’Aurore est ouverte. Auralis, le dernier chantre, attend derrière depuis mille ans. Mais l’Ombre l’a sentie s’ouvrir, elle aussi.',
      after: '✨ La Chambre de l’Aurore est ouverte. L’Ombre l’a sentie. Ne tardez pas.'
    }
  },
  {
    id: 304,
    chapter: 5,
    main: true,
    title: 'La dernière nuit des Voilés',
    npc: 'kael6',
    site: 'h5',
    requires: 26,
    level: 55,
    summary:
      'L’Ombre a lâché ses ombres sur la forêt, et elles n’épargnent personne, pas même les Voilés qui la servaient. Des dizaines d’entre eux fuient vers le refuge, Aldric parmi eux.',
    steps: [
      {
        k: 'wave',
        site: 's5a',
        waves: [4, 5, 5],
        mobs: ['Ombre rampante', 'Fée sauvage'],
        what: 'les Voilés en fuite',
        icon: '🛡️',
        at: [0, 1],
        label: 'Ouvrir le passage',
        allies: ['kael', 'aldric'],
        cries: ['Aldric ! À côté de moi, comme avant !', 'Comme avant, petit frère. Comme avant.'],
        text: 'Protéger les Voilés qui fuient les ombres'
      },
      {
        k: 'talk',
        npc: 'aldric6',
        lines: [
          'Elle nous avait promis une nuit douce. On a eu une nuit sans fin. L’Ombre ne voulait pas qu’on cesse d’avoir peur : elle voulait qu’on ait peur ensemble, pour elle.',
          'Mon frère a traversé l’île pour me ramener, et j’ai refusé. Il est revenu quand même, avec sa lance et sa mauvaise humeur. Je ne sais pas comment on remercie quelqu’un pour ça.',
          'Si tu as besoin de voix pour ton chœur… j’ai chanté des berceuses à l’Ombre pendant deux ans. Je peux chanter autre chose, maintenant. Pour le Cœur.'
        ],
        text: 'Écouter Aldric'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Des Voilés arrivent par l’est, poursuivis par les ombres. Ils supplient qu’on les laisse entrer. Et Aldric est avec eux. Je l’ai vu.',
        'On ouvre le passage. Tous. Même ceux qui ont attaqué notre camp. (Il hésite.) Je n’aurais jamais dit ça il y a trois mois.'
      ],
      active: 'Le passage est à l’est. Je me bats à côté de mon frère. Ne nous laisse pas seuls.',
      ready:
        'Il est là. Il dort dans la cabane, et je n’arrive pas à le quitter des yeux. (Kaël se racle la gorge.) Bon. Il est temps de parler de la Chambre. Orven a une idée. Une idée stupide, d’après sa tête. Il veut te parler.',
      after: 'Aldric est revenu. Orven veut te parler de la Chambre de l’Aurore.'
    },
    memory:
      'Aldric est revenu. L’Ombre ne voulait pas que les Voilés cessent d’avoir peur : elle voulait qu’ils aient peur ensemble, pour elle.'
  },
  {
    id: 305,
    chapter: 5,
    main: true,
    title: 'La voix d’Orven',
    npc: 'orven6',
    site: 'h5',
    requires: 304,
    level: 56,
    summary:
      'Orven a une idée : chanter à ta place, rester dans la Chambre pour toi. Il a retrouvé les notes de la Ballade, cachées dans les cristaux, et il veut s’y préparer. Liora refuse.',
    steps: [
      {
        k: 'pick',
        n: 6,
        site: 's5b',
        spread: [3, 7],
        art: 'crystal',
        icon: '🎵',
        item: 'Note de la Ballade',
        label: 'Écouter le cristal',
        ambush: ['Gardien astral', 1],
        text: 'Recueillir les notes de la Ballade cachées dans les cristaux'
      },
      {
        k: 'talk',
        npc: 'liora6',
        lines: [
          'Non. Non, Orven. Tu ne restes pas dans cette Chambre. Personne ne reste. Tu nous as dit toi-même : un chœur entier repartira.',
          'Tu veux payer pour tes pères, pour la page arrachée, pour tes mensonges. Je comprends. Mais si tu restes là-dedans, tu fais exactement ce qu’ils ont fait : tu décides seul que quelqu’un doit être sacrifié. Même si c’est toi.',
          'On va chercher des voix. Des vraies. Toutes celles qu’on a croisées depuis les Plaines. Et on chantera tous ensemble, et on repartira tous ensemble. Toi compris.'
        ],
        text: 'Écouter Liora répondre à Orven'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Mes pères ont abandonné Vesper. J’ai caché la vérité. Il est juste que ce soit moi qui reste. Je suis vieux, j’ai vécu. Toi, tu commences.',
        'J’ai retrouvé les notes de la Ballade, cachées dans les cristaux, à l’ouest. Aide-moi à les recueillir : je veux les savoir par cœur. Liora ne veut pas. Elle veut te parler.'
      ],
      active: 'Les cristaux chantent à l’ouest. Chacun garde une note. Écoute-les tous.',
      ready:
        'Elle a raison. Elle a toujours raison, cette petite, c’est épuisant. (Orven sourit.) Un chœur. Toutes les voix que tu as croisées. Sylva, Maëline, Érable, Astéria… Elles viendront, si c’est toi qui demandes. Liora a fait la liste.',
      after: 'Pas de sacrifice : un chœur. Liora a fait la liste de toutes les voix à rassembler.'
    }
  },
  {
    id: 306,
    chapter: 5,
    main: true,
    title: 'Le Chœur de l’île',
    npc: 'liora6',
    site: 'h5',
    requires: 305,
    level: 57,
    summary:
      'Une voix seule restera pour toujours. Un chœur entier repartira. Il faut rassembler les voix de l’île : tous ceux qui t’ont aidé depuis les Plaines. Liora a fait la liste.',
    steps: [
      {
        k: 'talk',
        npc: 'sylva',
        lines: [
          'Chanter pour le Cœur ? La forêt n’attendait que ça. Ma voix est revenue grâce à toi, Porte-Étincelle. Elle t’appartient un peu.',
          'Je viendrai. Et j’amènerai les rossignols. Ils chantent faux, mais fort.'
        ],
        text: 'Demander sa voix à Sylva, dans la Forêt ancienne'
      },
      {
        k: 'talk',
        npc: 'maeline',
        lines: [
          'Mille ans que mes lanternes éclairent le chemin du Cœur. Il était temps que quelqu’un l’emprunte.',
          'J’apporterai la grande lanterne. Une lumière qui tient suffit à repousser beaucoup d’ombre. Tu te souviens ?'
        ],
        text: 'Demander sa voix à Maëline, au Marais brumeux'
      },
      {
        k: 'talk',
        npc: 'erable',
        lines: [
          'Le village chantait, autrefois. Les feuilles s’en souviennent : elles chanteront avec moi.',
          'Et les réfugiés que tu as sauvés veulent venir aussi. Tous. Même Margot et sa citrouille.'
        ],
        text: 'Demander sa voix à Érable, dans la Forêt automnale'
      },
      {
        k: 'talk',
        npc: 'asteria',
        lines: [
          'La machine savait. « Un chœur entier repartira. » Je l’ai entendue le dire, et je n’ai pas compris. Je comprends maintenant.',
          'J’amènerai Sahir. Il a une voix de crieur de marché. Elle porte loin. Il me l’a assez répété.'
        ],
        text: 'Demander sa voix à Astéria, sous la Cité des Étoiles'
      }
    ],
    reward: { item: 'Légendaire', text: 'Équipement Légendaire de ton niveau, et les voix de l’île' },
    talk: {
      offer: [
        'Sylva, Maëline, Érable, Astéria. Les gardiens des étoiles. Ils sont la mémoire de l’île, et ils te doivent tous quelque chose. Mais ce n’est pas pour ça qu’ils viendront.',
        'Ils viendront parce que c’est toi qui demandes. Fais le tour de l’île une dernière fois. Moi, je prépare la Chambre avec Orven et Kaël.'
      ],
      active:
        'Sylva dans la forêt, Maëline au marais, Érable dans l’automne, Astéria au désert. Demande-leur de venir chanter.',
      ready:
        'Ils viennent ? Tous ? (Liora rit, et pleure en même temps.) Les voilà qui arrivent, regarde, sur la route du nord… Kaël a même convaincu Brione et Tobin. Et ma mère… ma mère est là aussi, si tu l’as laissée partir. On est prêts. La Chambre nous attend.',
      after: 'Les voix de l’île sont rassemblées. La Chambre de l’Aurore attend. L’Ombre aussi.'
    }
  },
  {
    id: 27,
    chapter: 5,
    main: true,
    title: 'Le Cœur de l’Aurore',
    npc: 'auralis',
    site: 'q27',
    requires: 306,
    level: 58,
    summary:
      'Dans la Chambre de l’Aurore, Auralis, le dernier chantre, garde le Cœur depuis mille ans. Le chœur de l’île est rassemblé. L’Ombre arrive, traînant Vesper enchaînée derrière elle.',
    steps: [
      { k: 'spot', at: [-4, 0], text: 'Lire la fresque du gardien (E)' },
      {
        k: 'defense',
        text: 'Protéger les six cristaux pendant que le chœur chante (E sur l’autel pour commencer)'
      },
      { k: 'guardian', text: 'Vaincre l’Ombre, le cœur des échos (E sur le sceau)' },
      { k: 'choice', npc: 'vesper', text: 'Décider du sort de Vesper' },
      { k: 'collect', n: 6, text: 'Réunir la lumière des six cristaux' }
    ],
    reward: {
      gold: 900,
      flags: ['star6', 'sanct_aurore', 'title', 'aurora'],
      text: 'Titre « Gardien de l’Aurore », aura lumineuse, sixième étoile et la Chambre de l’Aurore pour toujours'
    },
    talk: {
      offer: [
        'Je suis Auralis. J’ai promis à ma sœur de venir la chercher, et puis la porte s’est refermée sur moi. Mille ans. Je ne lui ai jamais dit pourquoi je n’étais pas venu.',
        'Ton chœur est là. Je l’entends. Lis ma fresque, puis défends les six cristaux pendant qu’ils chantent : si l’Ombre les brise tous, le Cœur ne prendra qu’une voix, la tienne. Tant qu’ils chantent, il les prendra toutes, et n’en gardera aucune.'
      ],
      active: 'Tiens bon. Tant qu’il reste des cristaux, le chœur chante, et personne ne restera.',
      ask: 'Les chaînes sont tombées. Mon frère… Il ne m’a pas oubliée ? Il n’a pas pu venir ? (Vesper tremble.) Mille ans de colère pour une porte fermée. Je suis fatiguée, Porte-Étincelle. Que fais-tu de moi ?',
      ready:
        'Le Cœur s’éveille… et il n’a gardé personne. Tu entends ? Ils chantent tous, et la porte est ouverte. Je peux sortir. Après mille ans, je peux sortir. (Auralis te regarde.) Ton étincelle était tombée pour trouver quelqu’un capable de réveiller le Cœur. Elle a trouvé quelqu’un capable de ne laisser personne derrière. Gardien de l’Aurore.',
      after:
        'L’île respire à nouveau. Les six sanctuaires brillent. Ma sœur est sortie de l’ombre. Merci, Gardien.',
      afterChoice: [
        'Ma sœur a repris sa place dans le chœur. Elle chante faux, à force de bercer l’Ombre. C’est le plus beau son que j’aie entendu depuis mille ans.',
        'Ma sœur a repris la mer, vers le Phare du Soir, pour l’éteindre elle-même. Elle écrira, dit-elle. Je lui ai laissé une étoile allumée, au cas où.'
      ]
    },
    choices: ['Reviens chanter avec nous', 'Pars en paix, et ne reviens pas'],
    verse: 'Cœur, réveille-toi : nous chantons à nouveau, l’aube a gardé ta place au bord de l’eau.',
    memory:
      'Le Cœur de l’Aurore se réveille, porté par toutes les voix de l’île, et il ne garde personne. Auralis sort de la Chambre après mille ans. Vesper entend son nom chanté dans la Ballade pour la première fois depuis qu’on l’en a effacé.'
  },
  {
    id: 307,
    chapter: 5,
    main: true,
    title: 'L’aube d’après',
    npc: 'auralis',
    to: 'liora7',
    site: 'q27',
    requires: 27,
    level: 59,
    summary:
      'Le Cœur bat de nouveau, et l’île fête son réveil. Tout le monde rentre chez soi. Au Camp de l’Aurore, Liora a préparé quelque chose, et Orven est retourné à ses ruines.',
    steps: [
      {
        k: 'talk',
        npc: 'orven7',
        lines: [
          'Te voilà. Assieds-toi, cette fois. J’ai réparé la Ballade : j’ai réécrit le septième couplet, celui qu’on avait gratté. Avec son nom. Vesper.',
          'Les enfants du camp l’ont déjà appris. Ils chantent son nom en jouant. Mille ans de silence, et il a suffi d’un après-midi pour qu’ils le chantent. La honte se transmet moins bien que le silence, disait mon ancêtre. Il avait tort : la joie se transmet encore mieux.',
          'File au camp. Liora t’attend, et si tu arrives en retard, elle me le reprochera à moi.'
        ],
        text: 'Retrouver Orven aux Ruines de la Couronne'
      }
    ],
    reward: { item: 'Légendaire', text: 'Équipement Légendaire de ton niveau' },
    talk: {
      offer: [
        'Va. Rentre chez toi, Gardien. Ils t’attendent au Camp de l’Aurore. Moi, je reste encore un peu ici, à regarder la lumière. J’en avais perdu l’habitude.',
        'Et passe voir le vieux scribe, en chemin. Il a quelque chose à te montrer.'
      ],
      active: 'Les Ruines de la Couronne, puis le Camp de l’Aurore. Rentre.',
      ready:
        'Te voilà ! Tout le camp est là, regarde : Brione a fait du pain pour une armée, Tobin a dessiné le Cœur sur tous les murs, Kaël a mis une chemise propre. (Liora te prend la main.) Ma mère est revenue au camp, ce matin. Elle a frappé à la porte comme une inconnue. Je lui ai ouvert. On a tout le temps, maintenant.',
      after:
        'Le camp fête le réveil du Cœur. Liora sourit tout le temps. Orven, lui, regarde vers le sud-ouest, et il a l’air inquiet.'
    },
    memory:
      'Au Camp de l’Aurore, tout le monde fête le réveil du Cœur. Orven a réécrit le septième couplet de la Ballade, avec le nom de Vesper. Les enfants le chantent déjà.'
  },
  {
    id: 308,
    chapter: 5,
    main: true,
    title: 'Les Brumes du sud-ouest',
    npc: 'orven7',
    site: 'q2',
    requires: 307,
    level: 60,
    summary:
      'L’Ombre a été vaincue dans la Chambre, mais pas détruite : elle a fui vers le sud-ouest, là où une brume épaisse recouvre une terre que personne n’a jamais foulée. Orven connaît une vieille légende sur cette brume.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            site: 's5d',
            name: 'Le rivage des Brumes',
            r: 5,
            text: 'Au bout de la Forêt enchantée, la mer, puis un mur de brume. Ton étincelle se met à battre, très fort. De l’autre côté, quelque chose de très ancien répond. Une voix d’homme, fière et fatiguée : « Enfin. Un autre Porte-Étincelle. »'
          }
        ],
        text: 'Aller au rivage des Brumes, au sud-ouest de la Forêt enchantée'
      }
    ],
    reward: { item: 'Légendaire', text: 'Équipement Légendaire de ton niveau' },
    talk: {
      offer: [
        'L’Ombre a fui vers le sud-ouest, dans les Brumes. Il y a une légende, dans les plus vieux livres des Scribes : bien avant le Chœur, un guerrier portait déjà une étincelle. Valérion. Le premier Porte-Étincelle.',
        'Il a combattu l’Ombre dans une vallée de blé et d’or, au-delà de la brume, et il n’est jamais revenu. Va voir le rivage des Brumes. Juste voir. Ton étincelle te dira le reste.'
      ],
      active:
        'Le rivage des Brumes est au bout de la Forêt enchantée, face au sud-ouest. Écoute ton étincelle.',
      ready:
        'Une voix, de l’autre côté ? « Un autre Porte-Étincelle »… (Orven pâlit, puis sourit.) Alors Valérion attend encore. La brume ne se lève pas pour l’instant. Mais elle se lèvera, un jour, et ce jour-là, tu seras le seul à pouvoir traverser.',
      after: 'Au-delà des Brumes, Valérion, le premier Porte-Étincelle, attend encore. L’Ombre s’y cache.'
    },
    memory:
      'Au rivage des Brumes, une voix a répondu à ton étincelle : « Enfin. Un autre Porte-Étincelle. » Valérion, le premier d’entre eux, attend encore de l’autre côté.'
  },

  // ---------------------------------------------------------------- Demandes d'habitants (contrats de la guilde)
  {
    id: 28,
    chapter: 5,
    main: false,
    title: 'Le monde à l’envers',
    npc: 'lyss',
    site: 'q28',
    level: 53,
    summary:
      'Lyss, de la Forêt enchantée : deux clairières se reflètent l’une l’autre, et les fées sauvages brouillent encore le reflet. Il faut les calmer, puis actionner les leviers pour ouvrir un passage jusqu’au coffre de l’autre clairière.',
    steps: [
      {
        k: 'kill',
        n: 6,
        mobs: ['Fée sauvage'],
        what: 'Fée calmée',
        text: 'Calmer les fées qui brouillent le reflet'
      },
      {
        k: 'puzzle',
        text: 'Actionner les leviers pour ouvrir un passage dans l’autre clairière'
      }
    ],
    reward: { gold: 500, item: 'Légendaire', text: 'Le coffre enchanté (équipement Légendaire)' },
    talk: {
      offer: [
        'Regarde : deux clairières jumelles. Mais le miroir est capricieux : la gauche devient la droite. Et les fées s’amusent à le rider.',
        'Calme-les, puis abaisse les leviers (E) ici, et les rochers de l’autre clairière bougeront. Ouvre-toi un chemin jusqu’au coffre.'
      ],
      active: 'Deux leviers abaissés, un seul levé. Regarde quels rochers bougent de l’autre côté du miroir.',
      ready:
        'Tu as traversé le miroir ! Le reflet remplit le coffre à chaque pleine lune. Reviens quand les fées recommenceront.',
      after: 'Parfois, je me demande quelle clairière est la vraie. Les fées, elles, s’en moquent.'
    }
  },
  {
    id: 29,
    chapter: 5,
    main: false,
    title: 'Le dragon qui avait peur de voler',
    npc: 'pyria',
    site: 'q29',
    level: 55,
    summary:
      'Pyria, de la Forêt enchantée, élève un jeune dragon, Braise, qui a peur du vide. Les grands drakes viennent se moquer de lui. Il faut lui donner du courage avec des pêches étoilées, chasser les moqueurs et courir devant lui pour lui montrer comment prendre son élan.',
    steps: [
      {
        k: 'pick',
        n: 5,
        spread: [5, 10],
        icon: '🍑',
        item: 'Pêche étoilée',
        label: 'Cueillir la pêche',
        text: 'Cueillir des pêches étoilées pour Braise'
      },
      {
        k: 'wave',
        waves: [2, 3],
        mobs: ['Drake astral'],
        what: 'Braise',
        icon: '🐉',
        art: 'horn',
        at: [-3, 1],
        label: 'Sonner le cor',
        text: 'Protéger Braise des drakes qui se moquent de lui'
      },
      {
        k: 'race',
        n: 6,
        spread: [5, 10],
        text: 'Courir devant Braise pour lui montrer comment prendre son élan',
        world: ['pyria']
      }
    ],
    reward: {
      gold: 540,
      item: 'Épique',
      flags: ['pyria'],
      text: 'Équipement Épique de ton niveau et Pyria s’installe dans la forêt'
    },
    talk: {
      offer: [
        'Braise a peur du vide. Les grands drakes le savent, et ils viennent rire de lui tous les soirs.',
        'Donne-lui des pêches, fais taire les moqueurs, puis cours devant lui. Aussi vite que tu peux. Il te suivra, j’en suis sûre.'
      ],
      active: 'Il aime les pêches bien mûres. Et il aime bien tes bottes, mais ne le laisse pas les manger.',
      ready:
        'IL VOLE ! Braise vole ! Il oublie parfois comment faire, alors on recommencera. Merci, il t’adore.',
      after: 'Braise fait des loopings, quand il n’a pas peur. Les jours de vent, il faut tout recommencer.'
    }
  },
  {
    id: 30,
    chapter: 5,
    main: false,
    title: 'Le lac aux mille étoiles',
    npc: 'elya',
    site: 'q30',
    level: 57,
    summary:
      'Élya, de la Forêt enchantée : les ents corrompus cachent encore le ciel au lac aux mille étoiles. Il faut les apaiser, puis marcher sur les pierres du lac dans l’ordre où s’allument les étoiles du reflet.',
    steps: [
      {
        k: 'kill',
        n: 6,
        mobs: ['Ent corrompu'],
        what: 'Ent apaisé',
        text: 'Apaiser les ents corrompus autour du lac'
      },
      { k: 'puzzle', text: 'Marcher sur les pierres du lac dans l’ordre de la constellation reflétée' }
    ],
    reward: {
      gold: 600,
      jewel: true,
      text: 'Un bijou Légendaire avec des statistiques secondaires aléatoires'
    },
    talk: {
      offer: [
        'Regarde le reflet : une constellation, le Cerf des neiges. Ses étoiles s’allument l’une après l’autre. Enfin, quand les ents ne lui cachent pas le ciel.',
        'Apaise-les, puis marche sur les pierres du lac dans le même ordre. Une erreur, et le reflet s’efface : il faudra recommencer.'
      ],
      active: 'Regarde le reflet : l’étoile qui s’allume en premier, puis la suivante…',
      ready:
        'Le lac t’a reconnu. Chaque nuit claire, il recommence sa constellation. Reviens quand les ents la cacheront de nouveau.',
      after: 'Les nuits claires, le lac brille pour toi. Les ents, eux, n’aiment pas la lumière.'
    }
  },

  // ---------------------------------------------------------------- Quêtes secondaires
  {
    id: 601,
    chapter: 5,
    main: false,
    title: 'La poussière d’étoile',
    npc: 'nimbe',
    site: 'h5',
    level: 51,
    summary:
      'Nimbe, une fée du Refuge des Cristaux, a perdu sa réserve de poussière d’étoile : les fées sauvages l’ont dispersée dans la forêt en se battant.',
    steps: [
      {
        k: 'kill',
        n: 8,
        mobs: ['Fée sauvage'],
        what: 'Fée sauvage calmée',
        text: 'Calmer les fées sauvages'
      },
      {
        k: 'pick',
        n: 4,
        site: 's5a',
        spread: [3, 6],
        icon: '✨',
        item: 'Poussière d’étoile',
        label: 'Recueillir la poussière',
        text: 'Recueillir la poussière d’étoile dispersée'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Mes cousines sauvages se sont battues dans ma réserve. Toute ma poussière d’étoile est partie au vent !',
        'Calme-les, s’il te plaît, et ramasse ce que tu peux. Sans poussière, je ne vole plus droit. Je vole en zigzag. C’est humiliant.'
      ],
      active: 'Mes cousines dansent partout. La poussière brille à l’est.',
      ready:
        'Ma poussière ! (Elle décolle, tout droit, enfin.) Merci ! Je vole droit ! Regarde ! Je vole… presque droit.',
      after:
        'Je vole droit. La plupart du temps. Mes cousines sauvages me boudent, mais elles me boudent poliment.'
    }
  },
  {
    id: 602,
    chapter: 5,
    main: false,
    title: 'La sève noire des ents',
    npc: 'olwen',
    site: 's5b',
    level: 52,
    summary:
      'Olwen, druidesse, soigne les ents corrompus de la Forêt enchantée. Il lui faut leur sève noire pour comprendre leur mal, et des herbes pour le remède.',
    steps: [
      {
        k: 'loot',
        n: 4,
        mobs: ['Ent corrompu'],
        icon: '🌑',
        item: 'Sève noire',
        text: 'Prélever de la sève noire sur les ents corrompus'
      },
      { k: 'work', job: 'herb', n: 5, text: 'Cueillir cinq herbes pour le remède' }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Les ents étaient les plus vieux habitants de cette forêt. L’Ombre a bu leur lumière, et ils sont devenus noirs à l’intérieur.',
        'Rapporte-moi leur sève, et des herbes. Je trouverai le remède. Il le faut : ce sont mes amis.'
      ],
      active: 'La sève coule de leurs blessures. Les herbes, n’importe lesquelles : je ferai le reste.',
      ready:
        'La sève noire… c’est de la lumière gelée. Avec la chaleur des herbes, elle fondra. Mes ents vont guérir, lentement, comme tout ce qui est vieux.',
      after: 'Un ent m’a parlé ce matin. Il a dit « merci ». Il lui a fallu trois heures. C’était magnifique.'
    }
  },
  {
    id: 603,
    chapter: 5,
    main: false,
    title: 'Les constellations perdues',
    npc: 'celian',
    site: 'h5',
    level: 53,
    summary:
      'Célian, astronome, veut redessiner la carte du ciel depuis que le Cœur s’agite. Six pierres-étoiles, alignées dans la forêt, montrent le chemin de la constellation du Cerf.',
    steps: [
      {
        k: 'sequence',
        n: 6,
        site: 's5c',
        spread: [3, 6],
        glyphs: ['⭐', '🌟', '✨', '💫', '☄️', '🌌'],
        order: [4, 1, 3, 0, 5, 2],
        wrong:
          '⭐ Les pierres s’éteignent. Célian : « La comète d’abord ! Puis l’étoile brillante, l’étoile filante… Regarde ma carte ! »',
        text: 'Allumer les pierres-étoiles dans l’ordre de la constellation du Cerf'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'La constellation du Cerf a bougé. Les six pierres-étoiles de la forêt la reproduisent, mais elles sont éteintes.',
        'Allume-les dans l’ordre : la comète, l’étoile brillante, l’étoile filante, l’étoile simple, la voie lactée, puis l’étincelle. Comme sur ma carte.'
      ],
      active:
        'La comète, la brillante, la filante, la simple, la voie lactée, l’étincelle. Six étoiles, un cerf.',
      ready:
        'Le Cerf ! Il brille de nouveau ! Et regarde… il a une étoile de plus qu’avant. Une septième. Le ciel se souvient de quelque chose.',
      after:
        'Ma carte du ciel est la plus juste depuis mille ans. Elle a sept étoiles au Cerf. Personne ne me croit. Toi, si.'
    }
  },
  {
    id: 604,
    chapter: 5,
    main: false,
    title: 'Aile-d’Étoile',
    npc: 'gauvain',
    site: 's5a',
    level: 54,
    summary:
      'Gauvain, chevalier errant, a juré de vaincre Aile-d’Étoile, un drake astral qui terrorise les voyageurs. Mais les gardiens astraux le protègent, et Gauvain a perdu son écuyer.',
    steps: [
      {
        k: 'kill',
        n: 6,
        mobs: ['Gardien astral'],
        what: 'Gardien astral abattu',
        text: 'Abattre les gardiens astraux qui protègent le drake'
      },
      {
        k: 'hunt',
        mob: 'Drake astral',
        title: 'Aile-d’Étoile',
        at: [3, -3],
        icon: '🐉',
        label: 'Défier Aile-d’Étoile',
        adds: ['Drake astral', 1],
        allies: ['gauvain'],
        cries: ['Pour l’honneur, et pour mon écuyer !'],
        text: 'Vaincre Aile-d’Étoile avec Gauvain'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'J’ai juré de vaincre Aile-d’Étoile. Mon écuyer est parti en courant au premier rugissement. Je ne lui en veux pas.',
        'Abats ses gardiens, puis viens défier le drake avec moi. Un serment se tient mieux à deux.'
      ],
      active: 'Les gardiens astraux d’abord. Ensuite, nous deux contre lui.',
      ready:
        'Aile-d’Étoile est vaincu ! Mon serment est tenu. Je vais chercher mon écuyer. Il est sûrement caché au refuge, sous une table.',
      after:
        'Mon écuyer est revenu. Il dit qu’il était parti chercher de l’aide. Je fais semblant de le croire.'
    }
  },
  {
    id: 605,
    chapter: 5,
    main: false,
    title: 'Les cristaux chantants',
    npc: 'melisse',
    site: 'h5',
    level: 55,
    summary:
      'Mélisse, apprentie de Lumen, veut accorder les cristaux chantants du sud de la forêt. Quand ils chantent, les fées sauvages accourent, et pas pour applaudir.',
    steps: [
      {
        k: 'pick',
        n: 5,
        site: 's5c',
        spread: [3, 6],
        art: 'crystal',
        icon: '💎',
        item: 'Cristal accordé',
        label: 'Accorder le cristal',
        text: 'Accorder les cristaux chantants'
      },
      {
        k: 'wave',
        site: 's5c',
        waves: [3, 4],
        mobs: ['Fée sauvage'],
        what: 'les cristaux',
        icon: '💎',
        at: [0, 1],
        label: 'Faire chanter les cristaux',
        text: 'Protéger les cristaux pendant qu’ils chantent'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Les cristaux du sud chantaient, avant. Maintenant ils sont désaccordés, et Lumen dit que c’est mon examen de les accorder.',
        'Accorde-les avec moi, puis protège-les quand ils chanteront. Les fées sauvages détestent la musique bien jouée.'
      ],
      active: 'Cinq cristaux. Touche-les, ils trouveront leur note. Ensuite, les fées viendront.',
      ready: 'Ils chantent ! J’ai réussi mon examen ! Enfin, on a réussi. Lumen n’a pas besoin de le savoir.',
      after:
        'Les cristaux chantent chaque nuit. Lumen m’a félicitée. J’ai rougi. J’ai tout raconté, finalement.'
    }
  },
  {
    id: 606,
    chapter: 5,
    main: false,
    title: 'Lueur',
    npc: 'lou',
    site: 'h5',
    level: 56,
    summary:
      'Le petit Lou a une amie, Lueur, une étincelle de cristal vivante. Elle s’est enfuie quand l’Ombre a traversé la forêt, et elle a peur de revenir.',
    steps: [
      {
        k: 'chase',
        n: 1,
        site: 's5b',
        art: 'firefly',
        who: 'Lueur',
        at: [2, -2],
        label: 'Attraper Lueur',
        text: 'Rattraper Lueur, l’étincelle de cristal'
      },
      {
        k: 'race',
        n: 6,
        site: 's5b',
        spread: [4, 8],
        text: 'Courir avec Lueur jusqu’au refuge pour la rassurer'
      }
    ],
    reward: { text: 'Le sourire de Lou, et Lueur qui clignote quand tu passes' },
    talk: {
      offer: [
        'Lueur est partie quand l’ombre est passée. Elle a peur du noir, alors que c’est elle la lumière. C’est bête, hein ?',
        'Tu peux la ramener ? Cours avec elle, elle adore ça. Ça lui fait oublier qu’elle a peur.'
      ],
      active: 'Elle se cache à l’ouest. Quand tu l’attrapes, cours ! Elle aime courir.',
      ready:
        'Lueur ! (L’étincelle tourne autour de Lou en riant.) Elle n’a plus peur. Elle dit que tu brilles aussi. C’est vrai, tu brilles.',
      after:
        'Lueur dort dans ma poche. Elle brille un peu à travers. Maman dit que ça fait de la lumière gratuite.'
    }
  },
  {
    id: 607,
    chapter: 5,
    main: false,
    title: 'Les Voilés égarés',
    npc: 'elandra',
    site: 's5b',
    requires: 304,
    level: 57,
    summary:
      'Elandra, garde du refuge, a trouvé trois Voilés perdus dans la forêt, encore attachés par les ombres qu’ils servaient. Ils veulent rentrer, mais ils ne savent plus où est chez eux.',
    steps: [
      {
        k: 'rescue',
        n: 3,
        spread: [3, 6],
        look: { sex: 'f', race: 'humain', hair: '#4a3a4a', outfit: 'nuit' },
        icon: '⛓️',
        item: 'Voilé libéré',
        ambush: ['Ombre rampante', 2],
        text: 'Libérer les Voilés attachés par les ombres'
      },
      {
        k: 'escort',
        who: 'Les Voilés égarés',
        look: { sex: 'm', race: 'humain', hair: '#4a3a4a', outfit: 'nuit' },
        from: [0, 2],
        to: [-7, 5],
        ambush: [['Ombre rampante', 3]],
        label: 'Les ramener',
        text: 'Ramener les Voilés égarés jusqu’au chemin du refuge'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Trois Voilés, attachés par les ombres qu’ils servaient. Ils pleurent. Ils disent qu’ils ne savent plus où est chez eux.',
        'Libère-les, et ramène-les au refuge. On trouvera bien où est chez eux. Ou on leur en fera un.'
      ],
      active: 'Ils sont à l’ouest. Les ombres les gardent encore.',
      ready:
        'Ils sont là. Ils ont mangé, ils ont dormi, et l’un d’eux m’a demandé s’il pouvait aider à monter la garde. Je crois qu’ils ont trouvé où est chez eux.',
      after:
        'Les anciens Voilés montent la garde avec moi. Ils sont doués. Ils savent exactement ce que l’ennemi ferait.'
    }
  },
  {
    id: 608,
    chapter: 5,
    main: false,
    title: 'La Ballade complète',
    npc: 'ilona',
    site: 'h5',
    requires: 27,
    level: 58,
    summary:
      'Ilona, poétesse, veut écrire la Ballade de l’Aurore en entier, avec ses sept couplets. Les couplets oubliés sont restés gravés dans les cristaux de la Chambre.',
    steps: [
      {
        k: 'inspect',
        n: 4,
        site: 'q27',
        spread: [5, 9],
        icon: '🎵',
        item: 'Couplet retrouvé',
        panels: [
          '« Sept voix au bord de l’eau, sept étoiles au front du jour ; l’une part au large, et toutes lui promettent retour. »',
          '« Le soir garde le soir, la mer garde la mer ; celle qui berce l’Ombre a oublié la lumière. »',
          '« Une porte se ferme, un frère reste derrière ; mille ans il chante seul, pour une sœur qui l’espère. »',
          '« Puis vint une étincelle, et des voix par milliers ; personne ne resta, et la porte resta ouverte à jamais. »'
        ],
        text: 'Retrouver les couplets gravés dans les cristaux de la Chambre'
      },
      {
        k: 'talk',
        npc: 'corentin',
        lines: [
          'La Ballade complète ? Avec les couplets perdus ? Montre !… Oh. Oh, c’est magnifique. Et le dernier parle de toi.',
          'Je la chanterai partout. Dans chaque taverne, chaque refuge, chaque ruine. Ton nom ne rimera plus avec « fromage ». Promis.'
        ],
        text: 'Porter la Ballade à Corentin, aux Ruines de la Couronne'
      }
    ],
    reward: { item: 'Légendaire', text: 'Équipement Légendaire de ton niveau, et la Ballade complète' },
    talk: {
      offer: [
        'La Ballade de l’Aurore n’a jamais eu que six couplets. Il en manque un, et il en manque un autre, qui n’existait pas encore : le tien.',
        'Les cristaux de la Chambre ont tout gardé. Recopie les couplets, puis porte-les à Corentin, le ménestrel des Ruines de la Couronne. Il saura les chanter.'
      ],
      active: 'Les cristaux de la Chambre de l’Aurore. Ensuite, Corentin, aux Ruines de la Couronne.',
      ready:
        'Corentin la chante déjà ? Avec sa voix ? (Ilona soupire.) Bon. Au moins, elle est chantée. C’était tout ce qu’elle demandait.',
      after: 'La Ballade a sept couplets, et un huitième. Toute l’île la chante. Même faux, surtout faux.'
    }
  },

  // ---------------------------------------------------------------- Exploration
  {
    id: 751,
    chapter: 5,
    main: false,
    explore: true,
    title: 'Les merveilles de la Forêt enchantée',
    npc: 'yvaine',
    site: 'h5',
    level: 53,
    summary:
      'Yvaine, exploratrice, a juré de voir toutes les merveilles de l’île. Il lui reste celles de la Forêt enchantée, et elle s’est cassé la cheville.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            place: 'Sanctuaire Oublié',
            name: 'Le Sanctuaire Oublié',
            r: 6,
            text: 'Une tour couverte de lierre lumineux. À l’intérieur, des fresques de sept chanteurs, dont un visage effacé à la main.'
          },
          {
            instance: 'Le Thronos du Séraphin Divin',
            name: 'Le Thronos du Séraphin Divin',
            r: 6,
            text: 'Un palais céleste posé sur la forêt. Ses gardiens ailés jugent chaque visiteur, et presque tous repartent coupables.'
          },
          {
            instance: 'Le Jugement de Célestia',
            name: 'Le Jugement de Célestia',
            r: 6,
            text: 'Un tribunal d’étoiles où l’on juge les dieux eux-mêmes. Le dernier procès n’est jamais terminé.'
          },
          {
            site: 'q30',
            name: 'Le lac aux mille étoiles',
            text: 'Un lac qui reflète un ciel plus étoilé que le vrai. Certaines nuits, on y voit une étoile de plus.'
          }
        ],
        text: 'Voir les quatre merveilles de la Forêt enchantée'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'J’ai vu toutes les merveilles de l’île. Toutes ! Sauf celles d’ici. Et ma cheville a choisi ce moment pour se casser.',
        'Va voir le Sanctuaire Oublié, le Thronos, Célestia et le lac aux mille étoiles. Raconte-moi tout. Dans le détail. Je veux pouvoir mentir que j’y étais.'
      ],
      active: 'Quatre merveilles. Prends ton temps. Moi, je ne bouge pas d’ici.',
      ready:
        'Un visage effacé, un tribunal des dieux, une étoile de plus… Je vais écrire que j’y étais. Tu me pardonneras ?',
      after:
        'Mon livre des merveilles est fini. Le chapitre sur la Forêt enchantée est le meilleur. Je me demande pourquoi.'
    }
  },
  {
    id: 752,
    chapter: 5,
    main: false,
    explore: true,
    title: 'Le Dévoreur du Continuum',
    npc: 'gauvain',
    site: 's5a',
    requires: 604,
    level: 59,
    summary:
      'Gauvain a entendu parler d’une créature qui mange le temps, au cœur de la Forêt enchantée. Son serment suivant, dit-il. Mais d’abord, il faut savoir où elle se cache.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            lair: 'Drake astral',
            name: 'Le nid des drakes astraux',
            r: 5,
            text: 'Les drakes ont vieilli de cent ans en une nuit. Leurs écailles sont grises, leurs yeux fatigués.'
          },
          {
            lair: 'Gardien astral',
            name: 'Le cercle des gardiens',
            r: 5,
            text: 'Les gardiens astraux marchent à reculons, comme si le temps s’était retourné autour d’eux.'
          },
          {
            boss: 'Chronos, Dévoreur du Continuum',
            name: 'L’antre de Chronos',
            r: 9,
            text: 'Une horloge immense, vivante, qui respire. Chaque battement fait tomber une feuille, puis la remet sur sa branche.'
          }
        ],
        text: 'Trouver l’antre du Dévoreur du Continuum'
      }
    ],
    reward: { item: 'Légendaire', text: 'Équipement Légendaire de ton niveau' },
    talk: {
      offer: [
        'Une créature qui mange le temps. Mon prochain serment ! Mais même un chevalier doit savoir où il va.',
        'Suis les drakes qui vieillissent et les gardiens qui marchent à reculons. Ils te mèneront à elle.'
      ],
      active: 'Les drakes, les gardiens, puis la bête. Si le temps se retourne, avance quand même.',
      ready: 'Chronos… Je prête serment de le vaincre. Dans un an. Ou hier. Avec lui, on ne sait jamais.',
      after:
        'Mon serment contre Chronos tient toujours. J’ai commencé à m’entraîner. Il y a dix ans, apparemment.'
    }
  }
];
