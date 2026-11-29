// @ts-check
// Histoire « Les Échos de l'Aurore », chapitre V — La Cité des Étoiles (Désert oublié, niveaux 40 à 50) :
// ses quêtes principales dans l'ordre de l'histoire, les demandes d'habitants devenues contrats de la guilde, puis les
// quêtes secondaires et d'exploration de la région.
// Rassemblées et gelées dans shared/data/quests.js (QUESTS), avec les autres chapitres, l'Interlude et les contrats ;
// export par défaut, comme les fiches de shared/data/dungeons/ : rien d'autre n'est exposé au jeu.
// Module partagé pur (shared/data) : aucune dépendance au navigateur, au réseau ni aux autres couches.

export default [
  // ---------------------------------------------------------------- Histoire
  {
    id: 21,
    chapter: 4,
    main: true,
    title: 'La cité sous les sables',
    npc: 'sahir',
    site: 'q21',
    requires: 268,
    level: 41,
    summary:
      'Trois obélisques gardent l’entrée de la Cité des Étoiles, où dorment la quatrième étoile et la machine des anciens. Les morts de la cité en barrent la route, et les Voilés rôdent.',
    steps: [
      {
        k: 'kill',
        n: 10,
        mobs: ['Squelette'],
        what: 'Veilleur renvoyé au sable',
        text: 'Renvoyer au sable les veilleurs de la cité'
      },
      {
        k: 'pick',
        n: 3,
        at: [
          [-5, 0],
          [5, 0],
          [0, 5]
        ],
        art: 'obelisk',
        keep: true,
        icon: '🗿',
        item: 'Obélisque dégagé',
        label: 'Dégager l’obélisque',
        ambush: ['Squelette', 2],
        text: 'Dégager les trois obélisques ensevelis'
      },
      {
        k: 'hunt',
        mob: 'Chevalier déchu',
        title: 'Rakhem, le gardien sans visage',
        at: [0, 1],
        icon: '✦',
        label: 'Poser la main sur l’étoile gravée',
        text: 'Vaincre le gardien qui barre l’escalier',
        world: ['cite', 'sanct_etoiles']
      }
    ],
    reward: {
      gold: 380,
      flags: ['star4', 'sanct_etoiles'],
      text: 'Quatrième étoile et accès à la Cité des Étoiles'
    },
    talk: {
      offer: [
        'La Cité des Étoiles ? Trois obélisques en gardent l’entrée, sous le sable. La quatrième étoile y dort, et la machine des anciens aussi.',
        'Mais les morts se sont relevés depuis que les Voilés tournent autour. Renvoie-les au sable, dégage les trois obélisques et vaincs le gardien de l’escalier, avant que les Voilés ne le fassent à ta place.'
      ],
      active:
        'Les squelettes ne sont pas cruels. Ils obéissent à un ordre vieux de mille ans : « Ne laissez entrer personne. »',
      ready:
        'Le sable s’effondre… un escalier ! La Cité des Étoiles, et sa lumière : la quatrième étoile ! Quatre sur six. Astéria étudie la machine en bas, mais elle ne la fera pas parler seule. Et tes amis ont des ennuis : une caravane n’est pas arrivée à l’oasis.',
      after: 'Quatre étoiles sur six. Une caravane manque à l’oasis : ton capitaine s’inquiète.'
    }
  },
  {
    id: 281,
    chapter: 4,
    main: true,
    title: 'La caravane disparue',
    npc: 'kael5',
    site: 'h4',
    requires: 21,
    level: 42,
    summary:
      'La caravane de Zahra, qui ravitaille l’oasis, est bloquée dans les dunes : les scorpions géants l’encerclent depuis deux jours, et l’eau manque.',
    steps: [
      {
        k: 'kill',
        n: 6,
        mobs: ['Scorpion'],
        what: 'Scorpion repoussé',
        text: 'Repousser les scorpions qui encerclent la caravane'
      },
      {
        k: 'escort',
        site: 's4c',
        who: 'Zahra la caravanière',
        look: { sex: 'f', race: 'humain', skin: '#a8724a', hair: '#1a1418', outfit: 'or' },
        from: [-1, 3],
        to: [7, -4],
        ambush: [
          ['Scorpion', 2],
          ['Voilé', 3]
        ],
        allies: ['kael'],
        cries: ['Je marche devant la caravane. Toi, derrière.'],
        label: 'Repartir avec la caravane',
        text: 'Escorter la caravane de Zahra hors des dunes'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'La caravane de Zahra aurait dû arriver avant-hier. Un éclaireur l’a vue au milieu des dunes, encerclée de scorpions. Ils n’ont plus d’eau.',
        'Chasse les scorpions, et ramène la caravane. Je viens avec toi : le sable, ce n’est pas mon terrain, mais les scorpions, c’est comme les loups. En plus pointu.'
      ],
      active: 'Les scorpions encerclent la caravane au sud-ouest. Ensuite, on la ramène.',
      ready:
        'La caravane est à l’oasis. Zahra dit que des Voilés les ont attaqués au retour, et qu’ils parlaient de « préparer l’arrivée de Vesper ». Elle vient en personne. Liora veut savoir où ils se rassemblent.',
      after: 'Vesper vient au désert en personne. Les Voilés préparent son arrivée.'
    }
  },
  {
    id: 282,
    chapter: 4,
    main: true,
    title: 'Le camp des sables',
    npc: 'liora5',
    site: 'h4',
    requires: 281,
    level: 43,
    summary:
      'Les Voilés se rassemblent près des Ruines des Sables pour accueillir Vesper. Liora veut savoir ce qu’elle vient chercher au désert.',
    steps: [
      {
        k: 'sneak',
        site: 's4a',
        from: [-7, 3],
        to: [5, -2],
        guards: 3,
        mob: 'Voilé',
        icon: '🏕️',
        text: 'Se glisser dans le camp des Voilés près des Ruines des Sables'
      },
      {
        k: 'inspect',
        n: 3,
        site: 's4a',
        at: [
          [4, -3],
          [6, 0],
          [3, 1]
        ],
        icon: '📜',
        item: 'Document',
        label: 'Fouiller',
        ambush: ['Voilé', 2],
        panels: [
          'Une lettre de Vesper, d’une écriture ancienne et soignée : « Que personne ne touche au Porte-Étincelle. Il n’a rien choisi. Moi non plus, autrefois. »',
          'Un plan de la Cité des Étoiles. La machine est entourée : « Ce qui réveille peut aussi éteindre. Il suffit de chanter à l’envers. »',
          'Un mot glissé sous une pierre, d’une main tremblante et familière : « Je viens. Attends-moi. Je n’arrive pas trop tard, cette fois. — O. »'
        ],
        text: 'Fouiller le camp pendant que les sentinelles tournent'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Les Voilés se rassemblent près des Ruines des Sables. Des dizaines, venus de toute l’île. Ils attendent Vesper.',
        'Je veux savoir ce qu’elle vient chercher. On fait comme d’habitude : sans bruit, sans se battre, et on repart.'
      ],
      active: 'Le camp est au sud, près des ruines. Les sentinelles regardent le désert, pas leur dos.',
      ready:
        '« Ce qui réveille peut aussi éteindre ». Elle veut utiliser la machine pour éteindre le Cœur. Et ce mot… « O. » (Liora se fige.) C’est l’écriture d’Orven. Il est ici. Dans le désert. Il vient à notre rencontre.',
      after: 'Vesper veut se servir de la machine pour éteindre le Cœur. Orven est dans le désert.'
    }
  },
  {
    id: 283,
    chapter: 4,
    main: true,
    title: 'Le registre des Scribes',
    npc: 'orven5',
    site: 'h4',
    requires: 282,
    level: 44,
    summary:
      'Orven a traversé l’île pour te rejoindre. Avant de parler de la machine, il veut te montrer le dernier registre des Scribes, caché dans les Ruines Oubliées : la preuve de ce que ses pères ont fait.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            place: 'Ruines Oubliées',
            name: 'Les Ruines Oubliées',
            r: 6,
            text: 'Une salle d’étude ensablée, aux murs couverts de noms. Six colonnes de noms de chantres, et une septième, grattée jusqu’à la pierre.'
          }
        ],
        text: 'Aller aux Ruines Oubliées avec Orven'
      },
      {
        k: 'inspect',
        n: 3,
        site: 's4b',
        spread: [3, 6],
        icon: '📖',
        item: 'Page du registre',
        panels: [
          '« An premier du sommeil. Le Chœur a décidé : Vesper ne sera pas rappelée. Si elle revient, l’Ombre la suivra. Qu’on la laisse au Phare. »',
          '« An dixième. On efface son nom de la Ballade. Les enfants ne doivent pas chanter le nom de celle qu’on a laissée. La honte se transmet moins bien que le silence. »',
          '« An centième. Je suis le dernier scribe qui se souvient d’elle. Je l’écris ici pour qu’un jour, quelqu’un la cherche. Pardonne-nous, Vesper. »'
        ],
        text: 'Lire les pages du registre des Scribes, éparpillées par le vent'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Tu m’en veux. Tu as raison. Je n’ai pas traversé l’île pour me faire pardonner, mais pour être là quand il le faudra.',
        'Avant la machine, viens voir ce que mes pères ont écrit, aux Ruines Oubliées. Je veux que tu saches tout. Que tu choisisses en sachant tout.'
      ],
      active: 'Les Ruines Oubliées sont au nord-ouest. Les pages du registre sont dans les dunes, à l’est.',
      ready:
        '« Qu’on la laisse au Phare. » Ils ont décidé de ne jamais revenir. Pas oublié : décidé. (Orven ferme le registre.) Vesper a raison d’être en colère. Mais elle a tort de vouloir éteindre le Cœur : sans lui, l’Ombre dévorera l’île. Il faut faire parler la machine. Peut-être qu’elle connaît un autre chemin.',
      after: 'Le Chœur a décidé d’abandonner Vesper. Orven veut faire parler la machine des anciens.'
    },
    memory:
      'Le registre des Scribes : « Vesper ne sera pas rappelée. Si elle revient, l’Ombre la suivra. Qu’on la laisse au Phare. » Elle n’a pas été oubliée. Elle a été abandonnée.'
  },
  {
    id: 22,
    chapter: 4,
    main: true,
    title: 'La machine de l’Aurore',
    npc: 'asteria',
    site: 'q22',
    requires: 283,
    level: 45,
    summary:
      'Sous la Cité des Étoiles, une machine des anciens sait comment réveiller le Cœur, et comment l’éteindre. Il lui faut du verre solaire, et quelqu’un pour la défendre quand elle s’éveille.',
    steps: [
      {
        k: 'loot',
        n: 4,
        mobs: ['Drake des dunes'],
        icon: '🔶',
        item: 'Écaille de verre solaire',
        text: 'Prendre des écailles de verre aux drakes des dunes'
      },
      {
        k: 'pick',
        n: 3,
        at: [
          [-2, 3],
          [0, 3],
          [2, 3]
        ],
        art: 'lever',
        keep: true,
        icon: '⚙️',
        item: 'Anneau lancé',
        label: 'Lancer l’anneau',
        ambush: ['Scorpion', 2],
        text: 'Lancer les trois anneaux de la machine'
      },
      {
        k: 'wave',
        waves: [3, 4, 5],
        mobs: ['Scorpion', 'Squelette', 'Minotaure'],
        what: 'la machine',
        icon: '⚙️',
        art: 'barrel',
        at: [0, 4],
        label: 'Allumer la machine',
        allies: ['orven', 'kael'],
        cries: ['Je tiens la lanterne ! Je suis vieux, pas inutile !', 'Reste derrière moi, vieil homme.'],
        text: 'Défendre la machine pendant qu’elle chauffe',
        world: ['machine']
      },
      { k: 'guardian', text: 'Vaincre Sablamort, l’écho des dunes (E sur le sceau)' }
    ],
    reward: {
      gold: 460,
      flags: ['star5'],
      item: 'Épique',
      text: 'Cinquième étoile et la salle du trésor (équipement Épique)'
    },
    talk: {
      offer: [
        'Cette machine a été faite pour une seule chose : parler au Cœur. Trois anneaux, six symboles chacun. Quand ils tournent ensemble, elle parle.',
        'Il lui faut du verre solaire, et les drakes des dunes le portent sur le dos. Une fois lancée, elle fera du bruit. Tout le désert viendra : il faudra la défendre.'
      ],
      active: 'Les drakes des dunes muent souvent. Ceux qui muent sont de mauvaise humeur.',
      ready:
        'Elle parle : « Réunissez les six étoiles dans la Chambre de l’Aurore, et qu’une étincelle du Cœur chante avec elles. » Puis, plus bas : « Une voix seule restera pour toujours. Un chœur entier repartira. » La cinquième étoile était dans la machine : cinq sur six. Et derrière un pilier, une femme voilée écoutait. Elle a demandé à te parler.',
      after:
        'Cinq étoiles sur six. « Une voix seule restera pour toujours. Un chœur entier repartira. » Vesper veut te parler.'
    },
    verse: 'Le sable a tout bu, sauf l’étoile et le soir ; marche, voyageur, la nuit n’est pas le noir.',
    memory:
      'La machine de l’Aurore : « Une voix seule restera pour toujours. Un chœur entier repartira. » Les anciens chantaient à sept. Personne n’avait compris pourquoi.'
  },
  {
    id: 284,
    chapter: 4,
    main: true,
    title: 'Un chœur entier',
    npc: 'orven5',
    site: 'h4',
    requires: 22,
    level: 46,
    summary:
      '« Un chœur entier repartira. » Orven pense avoir compris : le Cœur n’a jamais eu besoin d’un prisonnier, mais de voix nombreuses. Avant de parler à Vesper, il veut en être sûr, et Liora a des choses à lui dire.',
    steps: [
      {
        k: 'talk',
        npc: 'liora5',
        lines: [
          'Orven. Tu m’as menti. Tu as menti à mon ami. Tu l’as envoyé vers une prison en souriant.',
          '… Et tu as traversé l’île à pied, à ton âge, pour te tenir à côté de nous quand ça compterait. Ma mère aussi a menti par amour. Je commence à croire que c’est la chose la plus bête et la plus courante du monde.',
          'Je ne te pardonne pas encore. Mais je marche avec toi. C’est déjà ça.'
        ],
        text: 'Laisser Liora parler à Orven'
      },
      {
        k: 'sequence',
        site: 'q22',
        n: 7,
        spread: [3, 6],
        glyphs: ['🌅', '🌿', '💧', '🔥', '❄️', '🌙', '✦'],
        order: [0, 1, 2, 3, 4, 5, 6],
        wrong:
          '⚙️ Les anneaux grincent. Orven : « Les sept voix du Chœur, dans l’ordre de la Ballade ! L’aube, la sève, la mer, la flamme, le givre, le soir… et l’étincelle. »',
        text: 'Faire chanter à la machine les sept voix du Chœur, dans l’ordre de la Ballade'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        '« Un chœur entier repartira ». Tu comprends ? Les anciens chantaient à sept, et personne n’était prisonnier. C’est quand le Chœur s’est brisé qu’il a fallu une voix seule pour toujours. Auralis. Et maintenant toi.',
        'La machine connaît les sept voix. Si elle les chante toutes, je saurai si j’ai raison. Mais d’abord… Liora veut me parler. Reste près de moi. J’ai peur d’elle.'
      ],
      active:
        'L’aube, la sève, la mer, la flamme, le givre, le soir, et l’étincelle. Sept voix, dans l’ordre.',
      ready:
        'Sept voix, et la machine ne demande plus de prisonnier : elle demande un chœur. Personne n’aura à rester, si assez de voix chantent ensemble. Personne ! (Il rit, il pleure.) Il y avait un autre chemin. Il y en avait un depuis toujours. Il faut le dire à Vesper.',
      after:
        'Si assez de voix chantent ensemble, personne n’aura à rester dans la Chambre. Il faut le dire à Vesper.'
    }
  },
  {
    id: 285,
    chapter: 4,
    main: true,
    title: 'Vesper',
    npc: 'kael5',
    site: 'h4',
    requires: 284,
    level: 47,
    summary:
      'Vesper a demandé à parler au Porte-Étincelle, seul, sous un drapeau blanc, au cœur des dunes. Kaël pense que c’est un piège. Orven pense que c’est une chance.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            site: 's4c',
            name: 'Le drapeau blanc',
            r: 4,
            text: 'Un drapeau blanc planté dans le sable. Une femme est assise à côté, sans voile, les cheveux sombres pleins de sel. Elle regarde la mer, très loin.'
          }
        ],
        text: 'Rejoindre le drapeau blanc, au cœur des dunes'
      },
      {
        k: 'talk',
        npc: 'vesper5',
        lines: [
          'Bonjour, petite étincelle. Tu as les yeux de quelqu’un qui a lu le registre. Alors tu sais. Ils ont décidé de me laisser. Pas oublié : décidé.',
          'Mille ans au Phare du Soir, à bercer l’Ombre. Elle n’est pas méchante, tu sais. Elle a faim, c’est tout, comme le Cœur a faim de voix. On vit entre deux faims, sur cette île.',
          'Ton vieil ami croit à son chœur. Moi aussi, j’y ai cru. J’ai chanté dans un chœur, et le chœur m’a laissée au bord de l’eau. Quand ils auront peur, tes voix s’enfuiront toutes, et tu resteras seul dans la Chambre, comme mon frère.',
          'Je ne veux pas te faire de mal. Je veux juste que plus personne ne soit laissé. Rends-moi l’étincelle, et je te laisse partir. Réfléchis. Je reviendrai chercher ta réponse.'
        ],
        text: 'Écouter Vesper'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Elle veut te voir seul, sous un drapeau blanc, au milieu des dunes. Si c’est un piège, je ne serai pas loin. Si ce n’en est pas un… je ne serai pas loin non plus.',
        'Va. Écoute-la. Et reviens. C’est un ordre. Enfin, une prière.'
      ],
      active: 'Le drapeau blanc est au cœur des dunes. Je surveille l’horizon.',
      ready:
        'Elle t’a laissé partir. Elle veut l’étincelle. (Kaël frotte sa barbe.) Et Orven ? Il a disparu une heure après ton départ, avec sa lanterne et son bâton. Il a laissé un mot : « C’est à moi de lui parler. » Le vieux fou est parti la voir.',
      after: 'Vesper veut l’étincelle. Orven est parti seul lui parler.'
    },
    memory:
      'Vesper, au drapeau blanc : « J’ai chanté dans un chœur, et le chœur m’a laissée au bord de l’eau. » Elle veut l’étincelle, pour que plus personne ne soit laissé.'
  },
  {
    id: 286,
    chapter: 4,
    main: true,
    title: 'La nuit sur l’oasis',
    npc: 'kael5',
    site: 'h4',
    requires: 285,
    level: 48,
    summary:
      'Orven est parti parler à Vesper. Cette nuit, les Voilés marchent sur l’oasis : ils viennent chercher l’étincelle de force. Mais quelque chose les mène qui n’est pas Vesper.',
    steps: [
      {
        k: 'wave',
        site: 's4b',
        waves: [4, 4, 5],
        mobs: ['Voilé', 'Ombre rampante'],
        what: 'le Refuge de l’Oasis',
        icon: '🛡️',
        at: [0, 1],
        label: 'Allumer les feux de l’oasis',
        allies: ['kael', 'liora'],
        cries: [
          'Pas un pas de plus ! Pas cette nuit !',
          'Les ombres sont avec eux ! Elles ne leur obéissent pas, elles les poussent !'
        ],
        text: 'Défendre l’oasis contre les Voilés et les ombres'
      },
      {
        k: 'talk',
        npc: 'liora5',
        lines: [
          'Ils se sont arrêtés d’un coup, au milieu du combat. Ils ont tous regardé vers le sud. Et ils sont repartis, comme si on les avait rappelés.',
          'Un Voilé blessé m’a parlé avant de mourir. Orven est allé voir Vesper. Il lui a parlé du chœur. Et pendant qu’ils parlaient, l’Ombre est sortie de la mer et a pris la place de Vesper à la tête des Voilés.',
          'Vesper a emmené Orven avec elle, vers la Forêt enchantée. Il ne s’est pas défendu. Il l’a suivie. Il a dit : « Cette fois, quelqu’un vient la chercher. »'
        ],
        text: 'Écouter Liora'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Ils arrivent par le nord. Pas seulement des Voilés : des ombres rampent avec eux, et ils ont peur d’elles, je le vois d’ici.',
        'On tient l’oasis. Liora est avec nous. Orven… on verra après. On tient d’abord.'
      ],
      active: 'Les feux de l’oasis ! Allume-les, et que personne ne passe.',
      ready:
        'L’Ombre mène les Voilés, maintenant. Pas Vesper. Elle s’est servie d’elle pendant mille ans, et le jour où Vesper a hésité, elle a pris sa place. (Kaël serre sa lance.) Et Orven est parti avec Vesper. Pour la chercher, comme personne ne l’a fait. Le vieux fou. Le vieux, merveilleux fou.',
      after: 'L’Ombre mène les Voilés. Orven est parti avec Vesper vers la Forêt enchantée.'
    },
    memory:
      'L’Ombre a pris la tête des Voilés le jour où Vesper a hésité. Orven a suivi Vesper vers la Forêt enchantée : « Cette fois, quelqu’un vient la chercher. »'
  },
  {
    id: 287,
    chapter: 4,
    main: true,
    title: 'Les marques d’Orven',
    npc: 'liora5',
    site: 'h4',
    requires: 286,
    level: 49,
    summary:
      'Orven a laissé des marques sur son chemin, gravées du bout de son bâton : une lanterne, une flèche, une date. Liora veut les suivre jusqu’au bout.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            site: 'q24',
            name: 'Le temple des miroirs',
            text: 'Sur une colonne, une lanterne gravée au bâton, et une flèche vers le sud-ouest. Dessous : « Elle marche vite. Je suis vieux. Je suis là. »'
          },
          {
            place: 'Camp des Dunes',
            name: 'Le Camp des Dunes',
            r: 6,
            text: 'Un feu éteint, deux tasses. Ils se sont assis ensemble. Sur le sable, au bâton : « Elle a ri. Une fois. »'
          },
          {
            place: 'Sanctuaire Oublié',
            name: 'Le Sanctuaire Oublié',
            r: 6,
            text: 'La dernière marque, à l’orée de la Forêt enchantée : « L’Ombre nous suit. Vesper a peur, pour la première fois depuis mille ans. Venez vite. »'
          }
        ],
        text: 'Suivre les marques d’Orven jusqu’à la Forêt enchantée'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Orven grave des marques sur son chemin. Une lanterne, une flèche. Il veut qu’on le suive.',
        'Il a été lâche une fois, il y a quarante ans. Là, il ne l’est pas. On le suit. Jusqu’au bout.'
      ],
      active:
        'Le temple des miroirs, le Camp des Dunes, puis le Sanctuaire Oublié. Cherche les lanternes gravées.',
      ready:
        '« Vesper a peur, pour la première fois depuis mille ans. » L’Ombre les suit tous les deux. (Liora range le carnet de sa mère, où elle a recopié chaque marque.) On part pour la Forêt enchantée. Ce soir.',
      after: 'L’Ombre suit Orven et Vesper dans la Forêt enchantée. Il faut partir.'
    }
  },
  {
    id: 288,
    chapter: 4,
    main: true,
    title: 'Vers la Forêt enchantée',
    npc: 'kael5',
    to: 'lumen',
    site: 'h4',
    requires: 287,
    level: 50,
    summary:
      'Tout se jouera dans la Forêt enchantée : la sixième étoile, la Chambre de l’Aurore, Orven, Vesper et l’Ombre. Kaël et Liora partent devant, au Refuge des Cristaux.',
    steps: [
      {
        k: 'talk',
        npc: 'sahir',
        lines: [
          'Vous partez pour la Forêt enchantée ? Le désert n’oublie pas ceux qui l’ont servi. Prenez ce sable des obélisques : il brille quand l’Ombre approche.',
          'Et si vous cherchez des voix pour votre chœur… revenez me voir. J’ai une voix de crieur de marché. Elle porte loin.'
        ],
        text: 'Saluer Sahir avant de partir'
      },
      {
        k: 'explore',
        places: [{ place: 'Refuge des Cristaux', name: 'Refuge des Cristaux', r: 6 }],
        text: 'Gagner le Refuge des Cristaux, dans la Forêt enchantée'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'C’est la dernière route. Après la Forêt enchantée, il n’y a plus que la mer. On part devant avec Liora, au Refuge des Cristaux.',
        'Salue Sahir avant de partir : il a quelque chose pour toi. Et… merci. D’être là depuis le début. Je ne le dirai pas deux fois.'
      ],
      active: 'Sahir d’abord, à la Cité des Étoiles. Ensuite, la Forêt enchantée.',
      ready:
        'Le Porte-Étincelle… Les cristaux chantent ton nom depuis trois jours. Je suis Lumen, je garde ce refuge. Tes amis sont là, et ils ne dorment pas. La forêt brille trop fort, ces temps-ci : quelqu’un lui vole sa lumière.',
      after: 'La Forêt enchantée brille trop fort. Quelqu’un lui vole sa lumière.'
    }
  },

  // ---------------------------------------------------------------- Demandes d'habitants (contrats de la guilde)
  {
    id: 23,
    chapter: 4,
    main: false,
    title: 'Le marchand qui vendait du vent',
    npc: 'zafir',
    site: 'q23',
    level: 43,
    summary:
      'Zafir, marchand du Désert oublié, vend du vent en bouteille. Ses tourbillons se sont échappés, les drakes des dunes les avalent, et il veut offrir une bouteille de brise à Amira, à l’oasis, pour se faire pardonner une vieille dette.',
    steps: [
      {
        k: 'chase',
        n: 4,
        art: 'whirl',
        who: 'Tourbillon',
        label: 'Mettre en bouteille',
        text: 'Remettre quatre tourbillons en bouteille'
      },
      {
        k: 'kill',
        n: 6,
        mobs: ['Drake des dunes'],
        what: 'Drake mis en fuite',
        text: 'Éloigner les drakes qui respirent la marchandise'
      },
      {
        k: 'talk',
        npc: 'amira',
        lines: [
          'Une bouteille de brise, de la part de Zafir ? Il me doit de l’argent depuis trois ans, et il m’envoie du vent.',
          'Oh… mais c’est du vrai. Il sent la mer. Dis-lui que nous sommes quittes. Et que… non, rien. Dis-lui juste merci.'
        ],
        text: 'Livrer une bouteille de brise à Amira, à l’oasis'
      }
    ],
    reward: { gold: 330, item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Du vent du nord, du sud, de l’est, de l’ouest ! Tu ne me crois pas ? Regarde-le courir, il s’est échappé !',
        'Rattrape mes tourbillons, éloigne les drakes qui les respirent, et porte une bouteille à Amira. Discrètement. C’est un cadeau.'
      ],
      active:
        'Remets mes tourbillons en bouteille, chasse les drakes qui les avalent, puis porte une bouteille de brise à Amira, à l’oasis. Discrètement : c’est un cadeau.',
      ready:
        'Elle a souri ? Elle a SOURI ? Je lui en enverrai une autre à la prochaine lune. Merci, l’ami du vent.',
      after: 'Chaque lune, j’envoie une bouteille à Amira. Et chaque lune, mes tourbillons s’échappent.'
    }
  },
  {
    id: 24,
    chapter: 4,
    main: false,
    title: 'Le temple des miroirs',
    npc: 'noura',
    site: 'q24',
    level: 46,
    summary:
      'Noura, prêtresse du Désert oublié : le sable a encore dérangé les miroirs du petit temple, et sa porte ne s’ouvre qu’au rayon du soleil. Il faut orienter les miroirs, puis calmer Néfer, la gardienne, que la lumière réveille.',
    steps: [
      { k: 'puzzle', text: 'Orienter les miroirs pour diriger le rayon solaire sur la porte' },
      {
        k: 'hunt',
        mob: 'Squelette',
        title: 'Néfer, la gardienne du rayon',
        at: [2, -2],
        icon: '☀️',
        label: 'Franchir la porte',
        text: 'Vaincre la gardienne du temple'
      }
    ],
    reward: { gold: 360, item: 'Épique', text: 'Le coffre du temple (équipement Épique)' },
    talk: {
      offer: [
        'Ce temple garde un coffre depuis mille ans. Sa porte attend un rayon de soleil.',
        'Quatre miroirs, un rayon. Tourne-les (E), et suis la lumière jusqu’au soleil gravé sur la porte. Puis salue Néfer. Elle déteste être réveillée.'
      ],
      active:
        'Tourne les miroirs (E) et suis le rayon depuis la pierre solaire jusqu’au soleil de la porte. Puis calme Néfer : elle déteste être réveillée.',
      ready:
        'La porte est ouverte et Néfer dort de nouveau. Les tempêtes déplacent les miroirs à chaque saison : reviens quand la guilde t’enverra.',
      after: 'Je prie ici chaque matin. Quand une tempête dérange les miroirs, j’écris à la guilde.'
    }
  },
  {
    id: 25,
    chapter: 4,
    main: false,
    title: 'Le secret de l’oasis',
    npc: 'amira',
    site: 'q25',
    level: 48,
    summary:
      'Amira, de l’oasis du Désert oublié : les scorpions ont encore fait leurs nids dans l’aqueduc, l’eau n’arrive plus et les porteurs n’osent plus sortir. Il faut chasser les scorpions, détruire les nids et escorter un porteur jusqu’au bassin.',
    steps: [
      {
        k: 'kill',
        n: 10,
        mobs: ['Scorpion'],
        what: 'Scorpion vaincu',
        text: 'Chasser les scorpions de l’oasis'
      },
      {
        k: 'pick',
        n: 4,
        spread: [4, 8],
        art: 'nest',
        icon: '🦂',
        item: 'Nid détruit',
        label: 'Détruire le nid',
        ambush: ['Scorpion', 2],
        text: 'Détruire les nids qui bouchent l’aqueduc'
      },
      {
        k: 'escort',
        art: 'person',
        look: { sex: 'm', race: 'humain', skin: '#a8724a', hair: '#1a1418', outfit: 'or' },
        who: 'Porteur d’eau',
        from: [-5, -3],
        to: [2, 1],
        ambush: [
          ['Scorpion', 2],
          ['Drake des dunes', 1]
        ],
        label: 'Accompagner le porteur',
        text: 'Escorter le porteur d’eau jusqu’au bassin',
        world: ['oasis']
      }
    ],
    reward: { gold: 380, recipe: 'tajine', text: 'Recette « Tajine de l’oasis » et oasis restaurée' },
    talk: {
      offer: [
        'L’eau n’arrive plus. Les scorpions ont fait leurs nids dans les conduits, et mes porteurs refusent de sortir.',
        'Nettoie l’aqueduc, puis accompagne le dernier porteur courageux jusqu’au bassin. Une seule jarre suffira : l’eau appelle l’eau.'
      ],
      active: 'Un nid détruit, c’est une colère réveillée. Garde ton arme en main.',
      ready:
        'L’eau chante dans le bassin ! Les scorpions reviendront avec la saison sèche, mais aujourd’hui l’oasis respire. Merci, l’ami de l’eau.',
      after:
        'Les palmiers reverdissent. À la saison sèche, les scorpions reviennent toujours : la guilde le saura.'
    }
  },

  // ---------------------------------------------------------------- Quêtes secondaires
  {
    id: 581,
    chapter: 4,
    main: false,
    title: 'Les sources ensablées',
    npc: 'kalim',
    site: 'h4',
    level: 41,
    summary:
      'Kalim, marchand d’eau de l’oasis, voit ses sources s’ensabler l’une après l’autre. Les drakes des dunes ont volé ses outres, et le niveau du puits baisse.',
    steps: [
      {
        k: 'loot',
        n: 4,
        mobs: ['Drake des dunes'],
        icon: '💧',
        item: 'Outre volée',
        text: 'Reprendre les outres aux drakes des dunes'
      },
      {
        k: 'pick',
        n: 3,
        site: 's4b',
        spread: [3, 6],
        icon: '💧',
        item: 'Source dégagée',
        label: 'Dégager la source',
        ambush: ['Scorpion', 2],
        text: 'Dégager les sources ensablées à l’est de l’oasis'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'L’eau, c’est la vie, et la vie, ça se vend. Enfin, ça se vendait. Mes sources s’ensablent, et les drakes ont volé mes outres.',
        'Reprends-les, et dégage mes sources à l’est. Je te ferai un prix sur l’eau. Gratuit, même. Pendant une semaine.'
      ],
      active: 'Les drakes gardent mes outres. Les sources sont à l’est, sous le sable.',
      ready: 'L’eau coule ! Je suis riche ! Enfin, je suis de nouveau pauvre normalement. Merci.',
      after: 'Mes sources chantent sous le sable. Tu as de l’eau gratuite à vie. Ne le dis à personne.'
    }
  },
  {
    id: 582,
    chapter: 4,
    main: false,
    title: 'Les tablettes des anciens',
    npc: 'nadja',
    site: 's4a',
    level: 42,
    summary:
      'Nadja, archéologue, fouille les Ruines des Sables. Elle a trouvé quatre tablettes qui parlent de la Cité des Étoiles, mais l’une d’elles est un faux, glissé par un pilleur.',
    steps: [
      {
        k: 'inspect',
        n: 4,
        spread: [3, 6],
        icon: '🏺',
        item: 'Tablette',
        panels: [
          'Tablette de grès : « La Cité fut bâtie pour lire le ciel. Ses astronomes comptaient sept étoiles autour du Cœur. » Gravure fine, usée par le vent.',
          'Tablette de grès : « La machine fut faite pour parler au Cœur, et le Cœur pour écouter les voix. » Même gravure, même usure.',
          'Tablette d’argile : « Le trésor de la Cité est caché sous le troisième palmier. Signé : le roi. » Gravure profonde, toute neuve, aucune trace de sable.',
          'Tablette de grès : « Quand le Chœur se brisa, la Cité ferma ses portes, et ses gardiens jurèrent de ne laisser entrer personne. » Gravure fine, usée.'
        ],
        text: 'Examiner les quatre tablettes de Nadja'
      },
      {
        k: 'choice',
        npc: 'nadja',
        ask: 'Laquelle de ces tablettes est un faux ? Regarde la matière, la gravure, l’usure.',
        options: [
          'Celle des sept étoiles',
          'Celle de la machine',
          'Celle du trésor du roi',
          'Celle des gardiens'
        ],
        answer: 2,
        wrong:
          '🏺 Nadja plisse les yeux : « Celle-là est trop usée pour être neuve. Cherche la plus récente. »',
        text: 'Désigner la fausse tablette'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Quatre tablettes ! Mais un pilleur m’a vendu l’une d’elles en jurant qu’elle était ancienne. Il mentait, j’en suis sûre.',
        'Examine-les et dis-moi laquelle est fausse. La matière, la gravure, l’usure : le sable ne ment jamais.'
      ],
      active: 'Regarde la matière, la gravure, l’usure. Le sable use tout. Sauf ce qui vient d’arriver.',
      ready:
        'L’argile neuve, la gravure profonde ! Le « trésor du roi », franchement. Les pilleurs n’ont aucune imagination. Merci.',
      after: 'Mes trois vraies tablettes sont au musée de l’oasis. La fausse sert de cale-porte.'
    }
  },
  {
    id: 583,
    chapter: 4,
    main: false,
    title: 'Le fennec d’Idris',
    npc: 'idris',
    site: 'h4',
    level: 43,
    summary:
      'Idris, chamelier, a un fennec apprivoisé qui s’enfuit dès qu’il voit un scarabée. Il s’est sauvé dans les dunes, et Idris doit partir avec sa caravane avant la nuit.',
    steps: [
      {
        k: 'chase',
        n: 1,
        site: 's4c',
        art: 'fox',
        who: 'Sable, le fennec',
        at: [-3, -2],
        label: 'Attraper Sable',
        text: 'Rattraper Sable, le fennec fugueur'
      },
      { k: 'race', n: 6, site: 's4c', spread: [4, 8], text: 'Ramener Sable à la caravane avant le départ' }
    ],
    reward: { text: 'Une tasse de thé à la menthe, et la reconnaissance d’Idris' },
    talk: {
      offer: [
        'Sable, mon fennec, a vu un scarabée. Il est parti. Il part toujours. Et ma caravane part ce soir.',
        'Attrape-le, et cours le ramener avant le départ. Il est rapide, mais il n’a aucune endurance. Comme moi.'
      ],
      active: 'Il court dans les dunes, au sud. Il s’arrête quand il est fatigué de faire le malin.',
      ready:
        'Sable ! Petit voyou. (Le fennec bâille.) Merci. Tiens, du thé. On boit toujours le thé avant de partir.',
      after:
        'Sable voyage dans ma sacoche, maintenant. Il dort. Il ronfle. Les scarabées passent en toute sécurité.'
    }
  },
  {
    id: 584,
    chapter: 4,
    main: false,
    title: 'La reine des sables',
    npc: 'samira',
    site: 's4c',
    level: 44,
    summary:
      'Samira, gardienne des routes du désert, traque une reine scorpion qui pond dans les dunes. Si ses petits éclosent, plus aucune caravane ne passera.',
    steps: [
      {
        k: 'kill',
        n: 8,
        mobs: ['Scorpion'],
        what: 'Scorpion écrasé',
        text: 'Écraser les scorpions qui gardent le nid'
      },
      {
        k: 'hunt',
        mob: 'Scorpion',
        title: 'La Reine des Sables',
        at: [3, -3],
        icon: '🦂',
        label: 'Creuser jusqu’au nid',
        adds: ['Scorpion', 3],
        text: 'Vaincre la Reine des Sables'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Une reine scorpion pond dans les dunes. Si ses œufs éclosent, on aura des milliers de scorpions sur les routes.',
        'Écrase ses gardes, puis creuse jusqu’à elle. Elle est grosse, elle est lente, et elle est très, très en colère.'
      ],
      active: 'Ses gardes d’abord. Elle sortira quand elle sentira que son nid est menacé.',
      ready: 'La Reine des Sables… Les caravanes passeront. Je te dois une fière chandelle, et un bon repas.',
      after: 'Les routes sont sûres. Les scorpions restent petits et pas trop nombreux. Comme je les aime.'
    }
  },
  {
    id: 585,
    chapter: 4,
    main: false,
    title: 'Les morts sans repos',
    npc: 'hakim',
    site: 'h4',
    level: 45,
    summary:
      'Hakim, prêtre de l’oasis, voit les morts de la Cité des Étoiles errer jusqu’aux puits. Pour les rendormir, il faut les renvoyer au sable, puis rallumer les signes funéraires dans le bon ordre.',
    steps: [
      {
        k: 'kill',
        n: 8,
        mobs: ['Squelette'],
        what: 'Mort rendormi',
        text: 'Renvoyer au sable les morts qui errent'
      },
      {
        k: 'sequence',
        n: 4,
        site: 's4b',
        spread: [3, 5],
        glyphs: ['☀️', '🌙', '⭐', '🏺'],
        order: [1, 2, 0, 3],
        ambush: ['Squelette', 2],
        wrong:
          '🏺 Les signes s’éteignent. Hakim : « La lune d’abord, puis les étoiles, puis le soleil qui se lève, et l’urne pour finir ! »',
        text: 'Rallumer les signes funéraires dans l’ordre du dernier voyage'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Les morts de la Cité errent jusqu’à nos puits. Ils ne sont pas méchants : ils ont oublié comment dormir.',
        'Renvoie-les au sable, puis rallume les signes funéraires à l’est : la lune, les étoiles, le soleil, puis l’urne. C’est l’ordre du dernier voyage.'
      ],
      active: 'La lune, les étoiles, le soleil, l’urne. La nuit, puis l’aube, puis le repos.',
      ready: 'Ils dorment. Je les entends ronfler sous le sable. C’est très reposant, en fait.',
      after: 'Les morts dorment, les vivants aussi. L’oasis est calme. Trop calme. J’adore.'
    }
  },
  {
    id: 586,
    chapter: 4,
    main: false,
    title: 'La course des dunes',
    npc: 'leila',
    site: 's4b',
    level: 46,
    summary:
      'Leïla, « la fille du vent », court les dunes plus vite que les chameaux. Elle défie les voyageurs sur son parcours, et personne ne l’a jamais battue.',
    steps: [{ k: 'race', n: 7, spread: [5, 10], text: 'Battre le temps de Leïla sur le parcours des dunes' }],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Tu as l’air rapide. Pas autant que moi, mais rapide. Mon parcours passe par sept drapeaux, dans les dunes.',
        'Fais-le avant que le sablier ne se vide, et je te donne mon trophée. Personne ne l’a jamais eu. Personne.'
      ],
      active: 'Sept drapeaux. Le sable glisse, le vent pousse. Cours avec lui, pas contre.',
      ready:
        'Tu… tu as réussi ? Personne n’avait réussi ! (Elle te tend son trophée, un peu à contrecœur.) Revanche dans un an. Je m’entraîne dès demain.',
      after: 'Leïla court deux fois plus, maintenant. Elle dit qu’elle te battra. Elle a peut-être raison.'
    }
  },
  {
    id: 587,
    chapter: 4,
    main: false,
    title: 'Corne-de-Fer',
    npc: 'tarek',
    site: 'h4',
    level: 47,
    summary:
      'Tarek, forgeron de l’oasis, veut forger une lame dans une corne de minotaure. Il lui en faut trois, et celle de Corne-de-Fer, le minotaure qui a tué son apprenti.',
    steps: [
      {
        k: 'loot',
        n: 3,
        mobs: ['Minotaure'],
        icon: '📯',
        item: 'Corne de minotaure',
        text: 'Prendre des cornes aux minotaures'
      },
      {
        k: 'hunt',
        site: 's4a',
        mob: 'Minotaure',
        title: 'Corne-de-Fer',
        at: [-3, 3],
        icon: '⚒️',
        label: 'Défier Corne-de-Fer',
        adds: ['Minotaure', 1],
        text: 'Vaincre Corne-de-Fer'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Corne-de-Fer a tué mon apprenti l’hiver dernier. Il avait dix-sept ans et rêvait de forger une lame en corne de minotaure.',
        'Rapporte-moi trois cornes, et la sienne. Je forgerai la lame dont il rêvait. Pour lui.'
      ],
      active: 'Les minotaures errent dans les ruines. Corne-de-Fer se tient près des Ruines des Sables.',
      ready:
        'La sienne… Je la forgerai cette nuit. Mon apprenti aurait voulu que tu l’aies. Prends ça en attendant.',
      after: 'La lame est accrochée au-dessus de ma forge. Je ne la vendrai jamais. Elle porte son nom.'
    }
  },
  {
    id: 588,
    chapter: 4,
    main: false,
    title: 'Les captifs des ruines',
    npc: 'zahra',
    site: 'h4',
    requires: 281,
    level: 48,
    summary:
      'Zahra, la caravanière, a perdu trois chameliers pendant l’attaque des Voilés. Ils sont retenus dans les Ruines des Sables, gardés par des morts que les Voilés ont réveillés.',
    steps: [
      {
        k: 'rescue',
        n: 3,
        site: 's4a',
        spread: [3, 6],
        icon: '⛓️',
        item: 'Chamelier libéré',
        ambush: ['Squelette', 2],
        text: 'Libérer les chameliers retenus dans les ruines'
      },
      {
        k: 'escort',
        site: 's4a',
        who: 'Vieux Rahim',
        look: { sex: 'm', race: 'humain', skin: '#a8724a', hair: '#e0e0d8', outfit: 'cuir' },
        from: [0, 2],
        to: [7, -5],
        ambush: [['Squelette', 2]],
        label: 'Ramener Rahim',
        text: 'Ramener le vieux Rahim jusqu’à la piste'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Trois de mes chameliers sont dans les Ruines des Sables. Les Voilés les ont laissés là, gardés par des morts.',
        'Libère-les. Le vieux Rahim ne marchera pas seul : il a quatre-vingts ans et il refuse d’admettre qu’il en a plus de soixante.'
      ],
      active: 'Les ruines au sud. Les cordes, puis Rahim.',
      ready: 'Ils sont là ! Rahim dit qu’il aurait pu s’en sortir seul. Il dit toujours ça. Merci.',
      after: 'Ma caravane repart demain, au complet. Rahim mène les chameaux. Il dit qu’il a soixante ans.'
    }
  },

  // ---------------------------------------------------------------- Exploration
  {
    id: 741,
    chapter: 4,
    main: false,
    explore: true,
    title: 'Les sables qui parlent',
    npc: 'bahir',
    site: 'h4',
    level: 43,
    summary:
      'Bahir, conteur du désert, dit que chaque ruine murmure son histoire au vent. Il veut qu’on aille l’écouter à sa place.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            place: 'Camp des Dunes',
            name: 'Le Camp des Dunes',
            r: 6,
            text: 'Un camp de nomades qui ne bouge jamais, ce qui fait rire les autres nomades. Ils disent qu’ils attendent quelqu’un.'
          },
          {
            place: 'Ruines des Sables',
            name: 'Les Ruines des Sables',
            r: 6,
            text: 'Une ville entière, mangée par le sable jusqu’aux toits. Le vent y siffle une chanson à sept notes.'
          },
          {
            instance: 'Le Bastion du Roi Sanglant',
            name: 'Le Bastion du Roi Sanglant',
            r: 6,
            text: 'La forteresse d’un roi qui voulait conquérir l’île. Il a régné trois jours. Ses soldats, eux, gardent encore les murs.'
          },
          {
            instance: 'L’Aiguille du Continuum',
            name: 'L’Aiguille du Continuum',
            r: 6,
            text: 'Une tour qui perce le ciel. Le temps y coule de travers : on en sort avant d’y être entré, dit-on.'
          }
        ],
        text: 'Écouter les quatre ruines qui parlent'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Chaque ruine du désert murmure son histoire au vent. Moi, je n’entends plus très bien. L’âge, le sable, les deux.',
        'Va écouter le Camp des Dunes, les Ruines des Sables, le Bastion et l’Aiguille. Rapporte-moi ce qu’ils disent.'
      ],
      active: 'Quatre lieux. Tends l’oreille. Le sable parle doucement.',
      ready:
        'Une chanson à sept notes dans les ruines… Les anciens chantaient à sept, tu sais. Le désert s’en souvient mieux que nous.',
      after:
        'J’ai quatre nouvelles histoires. Je les raconte à la veillée. Les enfants préfèrent celle du roi qui a régné trois jours.'
    }
  },
  {
    id: 742,
    chapter: 4,
    main: false,
    explore: true,
    title: 'Le Cœur de Braise',
    npc: 'samira',
    site: 's4c',
    requires: 584,
    level: 49,
    summary:
      'Samira a vu deux lumières dans le désert la nuit : une rouge comme une forge, une blanche comme un ange tombé. Elle veut savoir ce qui brûle dans les dunes.',
    steps: [
      {
        k: 'explore',
        places: [
          {
            lair: 'Drake des dunes',
            name: 'Le nid des drakes',
            r: 5,
            text: 'Les drakes ont fui leur nid, laissant des écailles fondues. Le sable autour est devenu du verre.'
          },
          {
            boss: 'Ifrit, Cœur de Braise',
            name: 'Le brasier d’Ifrit',
            r: 9,
            text: 'Une colonne de feu qui respire. Ifrit danse au milieu des flammes et chante dans une langue de braises.'
          },
          {
            boss: 'Séraphin Déchu',
            name: 'La chute du Séraphin',
            r: 9,
            text: 'Un cratère, et au fond, des ailes brisées qui brillent encore. Le Séraphin Déchu prie, à genoux, sans fin.'
          }
        ],
        text: 'Trouver ce qui brûle dans les dunes'
      }
    ],
    reward: { item: 'Épique', text: 'Équipement Épique de ton niveau' },
    talk: {
      offer: [
        'Deux lumières dans le désert, la nuit. L’une rouge, l’autre blanche. Les caravanes refusent de passer.',
        'Suis les drakes qui fuient, et trouve d’où viennent ces lumières. De loin. Le feu et les anges ne pardonnent pas.'
      ],
      active: 'Les drakes fuient la chaleur. Suis-les à l’envers.',
      ready:
        'Ifrit et le Séraphin Déchu… Les caravanes feront le grand tour. Merci de m’avoir évité de le découvrir moi-même.',
      after:
        'Les caravanes contournent les deux lumières. Le désert est grand. Il y a de la place pour tout le monde.'
    }
  }
];
