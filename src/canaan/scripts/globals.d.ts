// Fichier généré par tools/script_types.cjs : ne pas modifier à la main (node tools/script_types.cjs).
// Noms globaux que les scripts classiques (src/canaan/scripts/, extensions/) reçoivent d’ailleurs, pour
// TypeScript (scripts/jsconfig.json). Leurs déclarations de premier niveau ne sont pas répétées ici.
export {};

declare global {
  // Modules ES exposés par le pont (bridge.js), avec leur type ; posés sur globalThis (var : aussi lus par window.X).
  var ACHIEVEMENT_CATEGORIES: typeof import('../shared/data/achievements.js').ACHIEVEMENT_CATEGORIES;
  var ACHIEVEMENTS: typeof import('../shared/data/achievements.js').ACHIEVEMENTS;
  var ACTIVE_GEAR_SLOTS: typeof import('../shared/data/equipment.js').ACTIVE_GEAR_SLOTS;
  var activeContract: typeof import('../shared/rules/quests.js').activeContract;
  var addXp: typeof import('../shared/rules/stats.js').addXp;
  var applyItemName: typeof import('../shared/rules/items.js').applyItemName;
  var ARENA_BASE: typeof import('../shared/data/arena.js').ARENA_BASE;
  var ARENA_BOSSES: typeof import('../shared/data/arena.js').ARENA_BOSSES;
  var ARENA_COLORS: typeof import('../shared/data/arena.js').ARENA_COLORS;
  var ARENA_DMG_PCT: typeof import('../shared/data/arena.js').ARENA_DMG_PCT;
  var ARENA_GROUP: typeof import('../shared/data/arena.js').ARENA_GROUP;
  var ARENA_HIT_CAP: typeof import('../shared/data/arena.js').ARENA_HIT_CAP;
  var ARENA_HP_MULT: typeof import('../shared/data/arena.js').ARENA_HP_MULT;
  var ARENA_TIERS: typeof import('../shared/data/arena.js').ARENA_TIERS;
  var ARENA_TIMING: typeof import('../shared/data/arena.js').ARENA_TIMING;
  var ARENA_WAVES: typeof import('../shared/data/arena.js').ARENA_WAVES;
  var arenaTempo: typeof import('../shared/data/arena.js').arenaTempo;
  var ARTEFACT_MAX_RANK: typeof import('../shared/data/arena-artefacts.js').ARTEFACT_MAX_RANK;
  var ARTEFACT_SLOTS: typeof import('../shared/data/arena-artefacts.js').ARTEFACT_SLOTS;
  var ARTEFACT_UPGRADES: typeof import('../shared/data/arena-artefacts.js').ARTEFACT_UPGRADES;
  var artefactDuplicateGold: typeof import('../shared/data/arena-artefacts.js').artefactDuplicateGold;
  var artefactRank: typeof import('../shared/data/arena-artefacts.js').artefactRank;
  var ARTEFACTS: typeof import('../shared/data/arena-artefacts.js').ARTEFACTS;
  var artefactText: typeof import('../shared/data/arena-artefacts.js').artefactText;
  var BAG_BASE: typeof import('../shared/data/economy.js').BAG_BASE;
  var BAG_LEGACY_MAX: typeof import('../shared/data/economy.js').BAG_LEGACY_MAX;
  var BAG_LEGACY_STEP: typeof import('../shared/data/economy.js').BAG_LEGACY_STEP;
  var BAG_SLOTS: typeof import('../shared/data/economy.js').BAG_SLOTS;
  var BAGS: typeof import('../shared/data/economy.js').BAGS;
  var bandTreasures: typeof import('../shared/rules/economy.js').bandTreasures;
  var BASE_MOUNTS: typeof import('../shared/data/mounts.js').BASE_MOUNTS;
  var BLOOD_RULES: typeof import('../shared/data/classes.js').BLOOD_RULES;
  var bloodPerMana: typeof import('../shared/rules/resources.js').bloodPerMana;
  var BOSS_RESPAWN_MS: typeof import('../shared/data/world.js').BOSS_RESPAWN_MS;
  var bossDamage: typeof import('../shared/rules/stats.js').bossDamage;
  var bossHealth: typeof import('../shared/rules/stats.js').bossHealth;
  var bossTier: typeof import('../client/game/monster-scaling.js').bossTier;
  var bossXp: typeof import('../shared/rules/stats.js').bossXp;
  var BOUND_RARITY: typeof import('../shared/data/equipment.js').BOUND_RARITY;
  var boundWeaponOf: typeof import('../shared/rules/classes.js').boundWeaponOf;
  var CAMP_PLAN: typeof import('../shared/data/camp.js').CAMP_PLAN;
  var CANAAN_BLEND: typeof import('../client/art/world-blend.js').CANAAN_BLEND;
  var CANAAN_BUILDING_ART: typeof import('../client/art/building-art.js').CANAAN_BUILDING_ART;
  var CANAAN_CAMP_GROUND: typeof import('../client/art/camp-ground.js').CANAAN_CAMP_GROUND;
  var CANAAN_CAMP_RENDER: typeof import('../client/art/camp-render.js').CANAAN_CAMP_RENDER;
  var CANAAN_CAMP_SPRITES: typeof import('../client/art/camp-sprites.js').CANAAN_CAMP_SPRITES;
  var CANAAN_COASTS: typeof import('../client/art/world-coasts.js').CANAAN_COASTS;
  var CANAAN_COLLECTIONS: typeof import('../client/ui/collections.js').CANAAN_COLLECTIONS;
  var CANAAN_CREATURE_ART: typeof import('../client/art/creature-art.js').CANAAN_CREATURE_ART;
  var CANAAN_DUNGEON_BUILD: typeof import('../client/world/dungeon-build.js').CANAAN_DUNGEON_BUILD;
  var CANAAN_DUNGEON_DECOR: typeof import('../client/art/dungeon-decor.js').CANAAN_DUNGEON_DECOR;
  var CANAAN_DUNGEON_RENDER: typeof import('../client/art/dungeon-render.js').CANAAN_DUNGEON_RENDER;
  var CANAAN_DUNGEON_TILES: typeof import('../client/art/dungeon-tiles.js').CANAAN_DUNGEON_TILES;
  var CANAAN_DWARF_ART: typeof import('../client/art/dwarf-art.js').CANAAN_DWARF_ART;
  var CANAAN_ELVEN_ART: typeof import('../client/art/elven-art.js').CANAAN_ELVEN_ART;
  var CANAAN_EQUIPMENT: typeof import('../client/game/equipment.js').CANAAN_EQUIPMENT;
  var CANAAN_FAUNA_ART: typeof import('../client/art/fauna-art.js').CANAAN_FAUNA_ART;
  var CANAAN_GAME_LOOP: typeof import('../client/game/pipeline.js').CANAAN_GAME_LOOP;
  var CANAAN_GEAR_ENGINE: typeof import('../client/game/gear-engine.js').CANAAN_GEAR_ENGINE;
  var CANAAN_HERO_ART: typeof import('../client/art/hero-art.js').CANAAN_HERO_ART;
  var CANAAN_HOUSE_FACADES: typeof import('../client/art/house-facades.js').CANAAN_HOUSE_FACADES;
  var CANAAN_HOUSE_FURNITURE: typeof import('../client/art/house-furniture.js').CANAAN_HOUSE_FURNITURE;
  var CANAAN_HOUSE_RENDER: typeof import('../client/art/house-render.js').CANAAN_HOUSE_RENDER;
  var CANAAN_I18N: typeof import('../client/i18n/i18n.js').CANAAN_I18N;
  var CANAAN_ICON_ART: typeof import('../client/icons/icon-art.js').CANAAN_ICON_ART;
  var CANAAN_ICONS: typeof import('../client/icons/icons.js').CANAAN_ICONS;
  var CANAAN_KEYS: typeof import('../client/ui/keybinds.js').CANAAN_KEYS;
  var CANAAN_LAIR_DECOR: typeof import('../client/art/lair-art.js').CANAAN_LAIR_DECOR;
  var CANAAN_LAYOUT: typeof import('../client/ui/layout.js').CANAAN_LAYOUT;
  var CANAAN_LEATHER: typeof import('../client/game/leatherworking.js').CANAAN_LEATHER;
  var CANAAN_MAP_PANEL: typeof import('../client/ui/map-panel.js').CANAAN_MAP_PANEL;
  var CANAAN_MERCHANT_ART: typeof import('../client/art/merchants.js').CANAAN_MERCHANT_ART;
  var CANAAN_MOB_SCALING: typeof import('../client/game/monster-scaling.js').CANAAN_MOB_SCALING;
  var CANAAN_MOUNT_ART: typeof import('../client/art/mount-art.js').CANAAN_MOUNT_ART;
  var CANAAN_NATURE_ART: typeof import('../client/art/nature-art.js').CANAAN_NATURE_ART;
  var CANAAN_PIPELINE: typeof import('../client/game/pipeline.js').CANAAN_PIPELINE;
  var CANAAN_PIXEL_KIT: typeof import('../client/art/pixel-kit.js').CANAAN_PIXEL_KIT;
  var CANAAN_PORTAL_ART: typeof import('../client/art/portal-art.js').CANAAN_PORTAL_ART;
  var CANAAN_PORTALS: typeof import('../client/ui/portals.js').CANAAN_PORTALS;
  var CANAAN_PREFERENCES: typeof import('../client/preferences.js').CANAAN_PREFERENCES;
  var CANAAN_PROGRESSION: typeof import('../client/game/progression.js').CANAAN_PROGRESSION;
  var CANAAN_QUEST_RENDER: typeof import('../client/art/quest-render.js').CANAAN_QUEST_RENDER;
  var CANAAN_SEA: typeof import('../client/art/sea-life.js').CANAAN_SEA;
  var CANAAN_SETTINGS: typeof import('../client/ui/settings.js').CANAAN_SETTINGS;
  var CANAAN_SETTLEMENTS: typeof import('../client/art/world-settlements.js').CANAAN_SETTLEMENTS;
  var CANAAN_SHALLOWS: typeof import('../client/world/shallows.js').CANAAN_SHALLOWS;
  var CANAAN_SKILL_ICONS: typeof import('../client/icons/skill-icons.js').CANAAN_SKILL_ICONS;
  var CANAAN_TITLE_SCENE: typeof import('../client/art/title-scenes.js').CANAAN_TITLE_SCENE;
  var CANAAN_UI_OVERLAY: typeof import('../client/ui/overlay.js').CANAAN_UI_OVERLAY;
  var CANAAN_UNDER_ART: typeof import('../client/art/under-art.js').CANAAN_UNDER_ART;
  var CANAAN_UNDER_LOOK: typeof import('../client/art/under-look.js').CANAAN_UNDER_LOOK;
  var CANAAN_UNDER_RENDER: typeof import('../client/art/under-render.js').CANAAN_UNDER_RENDER;
  var CANAAN_VFX: typeof import('../client/art/vfx-art.js').CANAAN_VFX;
  var CANAAN_VFX_BOSS: typeof import('../client/art/vfx-boss.js').CANAAN_VFX_BOSS;
  var CANAAN_VFX_EFFECTS: typeof import('../client/art/vfx-effects.js').CANAAN_VFX_EFFECTS;
  var CANAAN_WEAPON_LOOK: typeof import('../client/art/weapon-look.js').CANAAN_WEAPON_LOOK;
  var canaanAnyoneStanding: typeof import('../client/game/pipeline.js').canaanAnyoneStanding;
  var canaanBody: typeof import('../shared/rules/combat.js').canaanBody;
  var canaanBodyGap: typeof import('../shared/rules/combat.js').canaanBodyGap;
  var canaanBodyPoints: typeof import('../shared/rules/combat.js').canaanBodyPoints;
  var canaanCollections: typeof import('../client/ui/collections.js').canaanCollections;
  var canaanConfirm: typeof import('../client/ui/overlay.js').canaanConfirm;
  var canaanDrawProjectile: typeof import('../client/art/weapon-look.js').canaanDrawProjectile;
  var canaanGrantXp: typeof import('../client/game/progression.js').canaanGrantXp;
  var canaanGroupWiped: typeof import('../client/game/pipeline.js').canaanGroupWiped;
  var canaanKillXp: typeof import('../client/game/progression.js').canaanKillXp;
  var canaanMobLevel: typeof import('../client/game/monster-scaling.js').canaanMobLevel;
  var canaanMobScale: typeof import('../shared/rules/combat.js').canaanMobScale;
  var canaanSetTextScale: typeof import('../client/icons/icons.js').canaanSetTextScale;
  var canaanSetupMob: typeof import('../client/game/monster-scaling.js').canaanSetupMob;
  var canaanTextScale: typeof import('../client/icons/icons.js').canaanTextScale;
  var canaanZoneIndexAt: typeof import('../client/game/monster-scaling.js').canaanZoneIndexAt;
  var canaanZoneMobLevel: typeof import('../client/game/monster-scaling.js').canaanZoneMobLevel;
  var canStart: typeof import('../shared/rules/quests.js').canStart;
  var canTakeContract: typeof import('../shared/rules/quests.js').canTakeContract;
  var capHeroStats: typeof import('../shared/rules/stats.js').capHeroStats;
  var CHAPTERS: typeof import('../shared/data/quests.js').CHAPTERS;
  var clampItemLevel: typeof import('../shared/rules/stats.js').clampItemLevel;
  var clampLevel: typeof import('../shared/rules/stats.js').clampLevel;
  var CLASS_IDS: typeof import('../shared/data/classes.js').CLASS_IDS;
  var CLASS_POWER: typeof import('../shared/data/stats.js').CLASS_POWER;
  var CLASS_WEAPON_UPGRADES: typeof import('../shared/data/equipment.js').CLASS_WEAPON_UPGRADES;
  var classById: typeof import('../shared/rules/classes.js').classById;
  var CLASSES: typeof import('../shared/data/classes.js').CLASSES;
  var classResource: typeof import('../shared/rules/resources.js').classResource;
  var classWeaponTier: typeof import('../shared/rules/items.js').classWeaponTier;
  var cleanAdventureName: typeof import('../shared/save/schema.js').cleanAdventureName;
  var cleanBags: typeof import('../shared/rules/economy.js').cleanBags;
  var cleanChat: typeof import('../shared/net/messages.js').cleanChat;
  var cleanHeroName: typeof import('../shared/save/schema.js').cleanHeroName;
  var cleanPseudo: typeof import('../shared/net/messages.js').cleanPseudo;
  var clearXp: typeof import('../shared/rules/stats.js').clearXp;
  var closeSettings: typeof import('../client/ui/settings.js').closeSettings;
  var COMPANION_TALENTS: typeof import('../shared/data/classes.js').COMPANION_TALENTS;
  var composeMusic: typeof import('../client/audio/music.js').composeMusic;
  var CONTRACT_RANKS: typeof import('../shared/data/guild.js').CONTRACT_RANKS;
  var contractFame: typeof import('../shared/rules/quests.js').contractFame;
  var contractFits: typeof import('../shared/rules/quests.js').contractFits;
  var contractRank: typeof import('../shared/rules/quests.js').contractRank;
  var convertLegacySave: typeof import('../shared/save/schema.js').convertLegacySave;
  var COPPER_PER_GOLD: typeof import('../shared/data/economy.js').COPPER_PER_GOLD;
  var COPPER_PER_SILVER: typeof import('../shared/data/economy.js').COPPER_PER_SILVER;
  var CRAFT_WEAPONS: typeof import('../shared/data/equipment.js').CRAFT_WEAPONS;
  var createInstances: typeof import('../shared/data/world.js').createInstances;
  var damageTakenFactor: typeof import('../shared/rules/stats.js').damageTakenFactor;
  var decodeLook: typeof import('../shared/data/looks.js').decodeLook;
  var DEFAULT_RELAY: typeof import('../shared/net/messages.js').DEFAULT_RELAY;
  var defaultLook: typeof import('../shared/data/looks.js').defaultLook;
  var defenseReduction: typeof import('../shared/rules/stats.js').defenseReduction;
  var drawBoard: typeof import('../shared/rules/quests.js').drawBoard;
  var DUNGEON_ACTORS: typeof import('../shared/data/dungeons.js').DUNGEON_ACTORS;
  var DUNGEON_ARENA: typeof import('../shared/data/dungeons.js').DUNGEON_ARENA;
  var DUNGEON_ARENA_LAYOUT: typeof import('../shared/data/dungeons.js').DUNGEON_ARENA_LAYOUT;
  var DUNGEON_ARENA_PALETTE: typeof import('../shared/data/dungeons.js').DUNGEON_ARENA_PALETTE;
  var DUNGEON_ARENA_SHEET: typeof import('../shared/data/dungeons.js').DUNGEON_ARENA_SHEET;
  var DUNGEON_ENTRY: typeof import('../shared/data/dungeons.js').DUNGEON_ENTRY;
  var DUNGEON_LAYOUTS: typeof import('../shared/data/dungeons.js').DUNGEON_LAYOUTS;
  var DUNGEON_PALETTES: typeof import('../shared/data/dungeons.js').DUNGEON_PALETTES;
  var DUNGEON_SOLID_PROPS: typeof import('../shared/data/dungeons.js').DUNGEON_SOLID_PROPS;
  var DUNGEONS: typeof import('../shared/data/dungeons.js').DUNGEONS;
  var ELEMENTS: typeof import('../shared/data/classes.js').ELEMENTS;
  var encodeLook: typeof import('../shared/data/looks.js').encodeLook;
  var enemyCritChance: typeof import('../shared/rules/combat.js').enemyCritChance;
  var ensureWeaponType: typeof import('../shared/rules/items.js').ensureWeaponType;
  var equipItem: typeof import('../client/game/equipment.js').equipItem;
  var evenSecondaries: typeof import('../shared/rules/stats.js').evenSecondaries;
  var fitSecondaries: typeof import('../shared/rules/stats.js').fitSecondaries;
  var FRESCO: typeof import('../shared/data/quests.js').FRESCO;
  var freshHero: typeof import('../shared/save/schema.js').freshHero;
  var freshSave: typeof import('../shared/save/schema.js').freshSave;
  var frontierFactor: typeof import('../shared/rules/quests.js').frontierFactor;
  var GEAR_NAMES: typeof import('../shared/data/item-names.js').GEAR_NAMES;
  var GEAR_RARITIES: typeof import('../shared/data/equipment.js').GEAR_RARITIES;
  var gearDisplayName: typeof import('../shared/rules/items.js').gearDisplayName;
  var gearUpgrade: typeof import('../client/game/equipment.js').gearUpgrade;
  var gemPoints: typeof import('../shared/rules/economy.js').gemPoints;
  var GHOST_CLUES: typeof import('../shared/data/quests.js').GHOST_CLUES;
  var giveGear: typeof import('../client/game/gear-engine.js').giveGear;
  var GUARDIANS: typeof import('../shared/data/quests.js').GUARDIANS;
  var GUEST_ID: typeof import('../shared/net/messages.js').GUEST_ID;
  var GUEST_KEY: typeof import('../shared/net/messages.js').GUEST_KEY;
  var GUEST_TYPES: typeof import('../shared/net/messages.js').GUEST_TYPES;
  var GUILD_BOARD_SIZE: typeof import('../shared/data/guild.js').GUILD_BOARD_SIZE;
  var GUILD_CONTRACTS: typeof import('../shared/data/guild.js').GUILD_CONTRACTS;
  var GUILD_MASTER: typeof import('../shared/data/guild.js').GUILD_MASTER;
  var GUILD_NAME: typeof import('../shared/data/guild.js').GUILD_NAME;
  var GUILD_RANKS: typeof import('../shared/data/guild.js').GUILD_RANKS;
  var GUILD_REFRESH_MS: typeof import('../shared/data/guild.js').GUILD_REFRESH_MS;
  var guildRankIndex: typeof import('../shared/rules/quests.js').guildRankIndex;
  var guildRefreshIn: typeof import('../shared/rules/quests.js').guildRefreshIn;
  var guildSlot: typeof import('../shared/rules/quests.js').guildSlot;
  var HEART_BONUS: typeof import('../shared/data/quests.js').HEART_BONUS;
  var HEART_FLAGS: typeof import('../shared/data/quests.js').HEART_FLAGS;
  var heartBonus: typeof import('../shared/rules/quests.js').heartBonus;
  var heartCount: typeof import('../shared/rules/quests.js').heartCount;
  var HERO_BASE: typeof import('../shared/data/stats.js').HERO_BASE;
  var HERO_FIELDS: typeof import('../shared/save/schema.js').HERO_FIELDS;
  var heroMagicPower: typeof import('../shared/rules/combat.js').heroMagicPower;
  var heroPower: typeof import('../shared/rules/combat.js').heroPower;
  var heroSnapshot: typeof import('../shared/net/messages.js').heroSnapshot;
  var heroStats: typeof import('../shared/rules/stats.js').heroStats;
  var HOUSE_FURNITURE: typeof import('../shared/data/house.js').HOUSE_FURNITURE;
  var HOUSE_ROOM_FURNITURE: typeof import('../shared/data/house.js').HOUSE_ROOM_FURNITURE;
  var HOUSE_ROOM_RESIDENTS: typeof import('../shared/data/house.js').HOUSE_ROOM_RESIDENTS;
  var houseCanPlace: typeof import('../shared/rules/house.js').houseCanPlace;
  var houseCovers: typeof import('../shared/rules/house.js').houseCovers;
  var houseDims: typeof import('../shared/rules/house.js').houseDims;
  var houseFurnishRooms: typeof import('../shared/rules/house.js').houseFurnishRooms;
  var houseOnWall: typeof import('../shared/rules/house.js').houseOnWall;
  var houseRoomGeometry: typeof import('../shared/rules/house.js').houseRoomGeometry;
  var houseSanitizeItems: typeof import('../shared/rules/house.js').houseSanitizeItems;
  var houseTurns: typeof import('../shared/rules/house.js').houseTurns;
  var incomingGapFactor: typeof import('../shared/rules/stats.js').incomingGapFactor;
  var INSTANCE: typeof import('../shared/data/stats.js').INSTANCE;
  var INSTANCE_CHEST_GOLD: typeof import('../shared/data/economy.js').INSTANCE_CHEST_GOLD;
  var INSTANCE_DEFS: typeof import('../shared/data/world.js').INSTANCE_DEFS;
  var instanceChestGold: typeof import('../shared/rules/economy.js').instanceChestGold;
  var instanceDamage: typeof import('../shared/rules/stats.js').instanceDamage;
  var instanceLoot: typeof import('../shared/rules/economy.js').instanceLoot;
  var instanceToughness: typeof import('../shared/rules/stats.js').instanceToughness;
  var INTERLUDE: typeof import('../shared/data/quests-interlude.js').INTERLUDE;
  var INTERLUDE_NPCS: typeof import('../shared/data/quests-interlude.js').INTERLUDE_NPCS;
  var INTERLUDE_QUESTS: typeof import('../shared/data/quests-interlude.js').INTERLUDE_QUESTS;
  var INTERLUDE_SITES: typeof import('../shared/data/quests-interlude.js').INTERLUDE_SITES;
  var interpolate: typeof import('../client/i18n/i18n.js').interpolate;
  var inventorySlots: typeof import('../shared/rules/economy.js').inventorySlots;
  var isBoundItem: typeof import('../shared/rules/items.js').isBoundItem;
  var isContract: typeof import('../shared/rules/quests.js').isContract;
  var isGearItem: typeof import('../shared/rules/items.js').isGearItem;
  var isGuestId: typeof import('../shared/net/messages.js').isGuestId;
  var isGuestKey: typeof import('../shared/net/messages.js').isGuestKey;
  var isOffensiveSkill: typeof import('../shared/rules/classes.js').isOffensiveSkill;
  var isValidSave: typeof import('../shared/save/schema.js').isValidSave;
  var isValidSlot: typeof import('../shared/save/schema.js').isValidSlot;
  var itemLevel: typeof import('../shared/rules/items.js').itemLevel;
  var itemPrimary: typeof import('../shared/rules/stats.js').itemPrimary;
  var itemSlotOf: typeof import('../shared/data/equipment.js').itemSlotOf;
  var itemStats: typeof import('../shared/rules/stats.js').itemStats;
  var JEWEL_ICON: typeof import('../shared/data/equipment.js').JEWEL_ICON;
  var JEWEL_SLOTS: typeof import('../shared/data/equipment.js').JEWEL_SLOTS;
  var keybindCapture: typeof import('../client/ui/keybinds.js').keybindCapture;
  var keybindReset: typeof import('../client/ui/keybinds.js').keybindReset;
  var LAIR_DEFAULT_THEME: typeof import('../shared/data/lairs.js').LAIR_DEFAULT_THEME;
  var LAIR_RULES: typeof import('../shared/data/lairs.js').LAIR_RULES;
  var LAIR_THEMES: typeof import('../shared/data/lairs.js').LAIR_THEMES;
  var LANGUAGES: typeof import('../client/i18n/i18n.js').LANGUAGES;
  var LEGACY_ESSENCE_POINTS: typeof import('../shared/data/equipment.js').LEGACY_ESSENCE_POINTS;
  var LEGACY_MATERIAL_GOLD: typeof import('../shared/data/economy.js').LEGACY_MATERIAL_GOLD;
  var LEGACY_RARITY: typeof import('../shared/data/equipment.js').LEGACY_RARITY;
  var LEGACY_RUNE_GOLD: typeof import('../shared/data/arena-artefacts.js').LEGACY_RUNE_GOLD;
  var LEGACY_SOLVED: typeof import('../shared/data/quests.js').LEGACY_SOLVED;
  var legacyBags: typeof import('../shared/rules/economy.js').legacyBags;
  var legacyMaterialGold: typeof import('../shared/rules/economy.js').legacyMaterialGold;
  var LEVEL_GAP: typeof import('../shared/data/stats.js').LEVEL_GAP;
  var LEVEL_UNITS: typeof import('../shared/data/stats.js').LEVEL_UNITS;
  var levelFromIlvl: typeof import('../shared/rules/stats.js').levelFromIlvl;
  var levelGapFactor: typeof import('../shared/rules/stats.js').levelGapFactor;
  var levelShareXp: typeof import('../shared/rules/stats.js').levelShareXp;
  var LIFE_BIOME_LINES: typeof import('../shared/data/life.js').LIFE_BIOME_LINES;
  var LIFE_FAUNA: typeof import('../shared/data/life.js').LIFE_FAUNA;
  var LIFE_NAMES: typeof import('../shared/data/life.js').LIFE_NAMES;
  var LIFE_ROLES: typeof import('../shared/data/life.js').LIFE_ROLES;
  var LIFE_SPECIES: typeof import('../shared/data/life.js').LIFE_SPECIES;
  var LIFE_TITLES: typeof import('../shared/data/life.js').LIFE_TITLES;
  var LOOK_EYE_COLORS: typeof import('../shared/data/looks.js').LOOK_EYE_COLORS;
  var LOOK_HAIR_COLORS: typeof import('../shared/data/looks.js').LOOK_HAIR_COLORS;
  var LOOK_HAIR_STYLES: typeof import('../shared/data/looks.js').LOOK_HAIR_STYLES;
  var LOOK_OUTFITS: typeof import('../shared/data/looks.js').LOOK_OUTFITS;
  var LOOK_RACES: typeof import('../shared/data/looks.js').LOOK_RACES;
  var LOOK_SEXES: typeof import('../shared/data/looks.js').LOOK_SEXES;
  var lookOutfit: typeof import('../shared/data/looks.js').lookOutfit;
  var lookRace: typeof import('../shared/data/looks.js').lookRace;
  var LOOT_BAND_SIZE: typeof import('../shared/data/economy.js').LOOT_BAND_SIZE;
  var LOOT_BANDS: typeof import('../shared/data/economy.js').LOOT_BANDS;
  var lootBand: typeof import('../shared/rules/economy.js').lootBand;
  var lootRarity: typeof import('../shared/rules/economy.js').lootRarity;
  var MAGIC_WEAPONS: typeof import('../shared/data/equipment.js').MAGIC_WEAPONS;
  var makeBoundWeapon: typeof import('../shared/rules/items.js').makeBoundWeapon;
  var makeGuestId: typeof import('../shared/net/messages.js').makeGuestId;
  var makeGuestKey: typeof import('../shared/net/messages.js').makeGuestKey;
  var makeInvitation: typeof import('../shared/net/messages.js').makeInvitation;
  var makeRoomCode: typeof import('../shared/net/messages.js').makeRoomCode;
  var MAX_ITEM_LEVEL: typeof import('../shared/data/stats.js').MAX_ITEM_LEVEL;
  var MAX_LEVEL: typeof import('../shared/data/stats.js').MAX_LEVEL;
  var MESSAGE_LIMIT: typeof import('../shared/net/messages.js').MESSAGE_LIMIT;
  var midiFrequency: typeof import('../client/audio/music.js').midiFrequency;
  var missingQuest: typeof import('../shared/rules/quests.js').missingQuest;
  var mitigateIncoming: typeof import('../shared/rules/combat.js').mitigateIncoming;
  var MOB_BASE: typeof import('../shared/data/stats.js').MOB_BASE;
  var MOB_COINS: typeof import('../shared/data/economy.js').MOB_COINS;
  var MOB_LOOT: typeof import('../shared/data/economy.js').MOB_LOOT;
  var MOB_RANKS: typeof import('../shared/data/stats.js').MOB_RANKS;
  var MOB_TYPES: typeof import('../shared/data/world.js').MOB_TYPES;
  var mobArmor: typeof import('../shared/rules/stats.js').mobArmor;
  var mobCoins: typeof import('../shared/rules/economy.js').mobCoins;
  var mobDamage: typeof import('../shared/rules/stats.js').mobDamage;
  var mobHealth: typeof import('../shared/rules/stats.js').mobHealth;
  var mobLoot: typeof import('../shared/rules/economy.js').mobLoot;
  var mobRank: typeof import('../shared/rules/stats.js').mobRank;
  var mobTitle: typeof import('../shared/data/world.js').mobTitle;
  var mobXp: typeof import('../shared/rules/stats.js').mobXp;
  var monsterSnapshot: typeof import('../shared/net/messages.js').monsterSnapshot;
  var MOUNT_SADDLE_SPEED: typeof import('../shared/data/mounts.js').MOUNT_SADDLE_SPEED;
  var MOUNT_SHOPS: typeof import('../shared/data/mounts.js').MOUNT_SHOPS;
  var MUSIC_BIOME_THEMES: typeof import('../client/audio/music.js').MUSIC_BIOME_THEMES;
  var MUSIC_FORM: typeof import('../client/audio/music.js').MUSIC_FORM;
  var MUSIC_MODES: typeof import('../client/audio/music.js').MUSIC_MODES;
  var MUSIC_RHYTHMS: typeof import('../client/audio/music.js').MUSIC_RHYTHMS;
  var MUSIC_THEMES: typeof import('../client/audio/music.js').MUSIC_THEMES;
  var musicSeed: typeof import('../client/audio/music.js').musicSeed;
  var nextArtefactUpgrade: typeof import('../shared/data/arena-artefacts.js').nextArtefactUpgrade;
  var nextWeaponUpgrade: typeof import('../shared/rules/items.js').nextWeaponUpgrade;
  var normalizeRelayUrl: typeof import('../shared/net/messages.js').normalizeRelayUrl;
  var normalizeRoomCode: typeof import('../shared/net/messages.js').normalizeRoomCode;
  var openSettings: typeof import('../client/ui/settings.js').openSettings;
  var PAD_BUTTONS: typeof import('../client/input/gamepad.js').PAD_BUTTONS;
  var PAD_DEADZONE: typeof import('../client/input/gamepad.js').PAD_DEADZONE;
  var PAD_TRIGGER: typeof import('../client/input/gamepad.js').PAD_TRIGGER;
  var padDirection8: typeof import('../client/input/gamepad.js').padDirection8;
  var padEdges: typeof import('../client/input/gamepad.js').padEdges;
  var padLabel: typeof import('../client/input/gamepad.js').padLabel;
  var padNeighbor: typeof import('../client/input/gamepad.js').padNeighbor;
  var padRead: typeof import('../client/input/gamepad.js').padRead;
  var padRepeat: typeof import('../client/input/gamepad.js').padRepeat;
  var padStick: typeof import('../client/input/gamepad.js').padStick;
  var parseInvitation: typeof import('../shared/net/messages.js').parseInvitation;
  var parseMessage: typeof import('../shared/net/messages.js').parseMessage;
  var penaltyGap: typeof import('../shared/rules/stats.js').penaltyGap;
  var PLAGUE_RULES: typeof import('../shared/data/classes.js').PLAGUE_RULES;
  var pointsPerPercent: typeof import('../shared/rules/stats.js').pointsPerPercent;
  var POTION_COOLDOWN: typeof import('../shared/data/economy.js').POTION_COOLDOWN;
  var POTIONS: typeof import('../shared/data/economy.js').POTIONS;
  var PRESTIGE_DROPS: typeof import('../shared/data/equipment.js').PRESTIGE_DROPS;
  var PRIMARY_KEYS: typeof import('../shared/data/stats.js').PRIMARY_KEYS;
  var PRIMARY_STATS: typeof import('../shared/data/stats.js').PRIMARY_STATS;
  var PROF_BUFF_PCT: typeof import('../shared/data/professions.js').PROF_BUFF_PCT;
  var PROF_DUSTS: typeof import('../shared/data/professions.js').PROF_DUSTS;
  var PROF_FISH: typeof import('../shared/data/professions.js').PROF_FISH;
  var PROF_FISH_TABLES: typeof import('../shared/data/professions.js').PROF_FISH_TABLES;
  var PROF_GAME: typeof import('../shared/data/professions.js').PROF_GAME;
  var PROF_HERBS: typeof import('../shared/data/professions.js').PROF_HERBS;
  var PROF_HIDES: typeof import('../shared/data/professions.js').PROF_HIDES;
  var PROF_MAX_LEVEL: typeof import('../shared/data/professions.js').PROF_MAX_LEVEL;
  var PROF_MEAL_PRICE_FACTOR: typeof import('../shared/data/professions.js').PROF_MEAL_PRICE_FACTOR;
  var PROF_MEAT: typeof import('../shared/data/professions.js').PROF_MEAT;
  var PROF_OLD_QUALITY: typeof import('../shared/data/professions.js').PROF_OLD_QUALITY;
  var PROF_QUALITY_LEVEL: typeof import('../shared/data/professions.js').PROF_QUALITY_LEVEL;
  var PROF_QUALITY_MULT: typeof import('../shared/data/professions.js').PROF_QUALITY_MULT;
  var PROF_RECIPES: typeof import('../shared/data/professions.js').PROF_RECIPES;
  var PROF_RELICS: typeof import('../shared/data/professions.js').PROF_RELICS;
  var PROF_SADDLE_GOLD: typeof import('../shared/data/professions.js').PROF_SADDLE_GOLD;
  var PROF_SADDLE_LEATHER: typeof import('../shared/data/professions.js').PROF_SADDLE_LEATHER;
  var PROF_SALVAGE: typeof import('../shared/data/professions.js').PROF_SALVAGE;
  var PROF_SHOVEL_PRICE: typeof import('../shared/data/professions.js').PROF_SHOVEL_PRICE;
  var PROF_SKILLS: typeof import('../shared/data/professions.js').PROF_SKILLS;
  var PROF_TAN_HIDES: typeof import('../shared/data/professions.js').PROF_TAN_HIDES;
  var PROF_TREASURES: typeof import('../shared/data/professions.js').PROF_TREASURES;
  var profAddXp: typeof import('../shared/rules/professions.js').profAddXp;
  var profFresh: typeof import('../shared/rules/professions.js').profFresh;
  var profHideQuality: typeof import('../shared/rules/professions.js').profHideQuality;
  var profIngredientKind: typeof import('../shared/rules/professions.js').profIngredientKind;
  var profMealEffect: typeof import('../shared/rules/professions.js').profMealEffect;
  var profQualityCap: typeof import('../shared/rules/professions.js').profQualityCap;
  var profRecipeCost: typeof import('../shared/rules/professions.js').profRecipeCost;
  var profRecordCatch: typeof import('../shared/rules/professions.js').profRecordCatch;
  var profRollQuality: typeof import('../shared/rules/professions.js').profRollQuality;
  var profRollWeighted: typeof import('../shared/rules/professions.js').profRollWeighted;
  var profSanitize: typeof import('../shared/rules/professions.js').profSanitize;
  var profXpNeeded: typeof import('../shared/rules/professions.js').profXpNeeded;
  var PUZZLE_BEAMS: typeof import('../shared/data/puzzles.js').PUZZLE_BEAMS;
  var PUZZLE_CONSTELLATION: typeof import('../shared/data/puzzles.js').PUZZLE_CONSTELLATION;
  var PUZZLE_MIRROR_LEVERS: typeof import('../shared/data/puzzles.js').PUZZLE_MIRROR_LEVERS;
  var PUZZLE_MIRROR_ROCKS: typeof import('../shared/rules/puzzles.js').PUZZLE_MIRROR_ROCKS;
  var puzzleBeam: typeof import('../shared/rules/puzzles.js').puzzleBeam;
  var puzzleFreshStates: typeof import('../shared/rules/puzzles.js').puzzleFreshStates;
  var puzzleMirrorRocks: typeof import('../shared/rules/puzzles.js').puzzleMirrorRocks;
  var puzzleSolvedState: typeof import('../shared/rules/puzzles.js').puzzleSolvedState;
  var QUALITY_FACTOR: typeof import('../shared/data/stats.js').QUALITY_FACTOR;
  var qualityFactor: typeof import('../shared/rules/stats.js').qualityFactor;
  var QUEST_FOES: typeof import('../shared/data/quests.js').QUEST_FOES;
  var QUEST_IDS: typeof import('../shared/data/quests.js').QUEST_IDS;
  var QUEST_KINDS: typeof import('../shared/data/quests.js').QUEST_KINDS;
  var QUEST_LEVELS: typeof import('../shared/data/stats.js').QUEST_LEVELS;
  var QUEST_NPCS: typeof import('../shared/data/quests.js').QUEST_NPCS;
  var QUEST_SITES: typeof import('../shared/data/quests.js').QUEST_SITES;
  var QUEST_VERSION: typeof import('../shared/rules/quests.js').QUEST_VERSION;
  var questById: typeof import('../shared/rules/quests.js').questById;
  var questGold: typeof import('../shared/rules/quests.js').questGold;
  var questKind: typeof import('../shared/data/quests.js').questKind;
  var questLevel: typeof import('../shared/rules/quests.js').questLevel;
  var questMinLevel: typeof import('../shared/rules/quests.js').questMinLevel;
  var questReady: typeof import('../shared/rules/quests.js').questReady;
  var QUESTS: typeof import('../shared/data/quests.js').QUESTS;
  var questType: typeof import('../shared/rules/quests.js').questType;
  var questXp: typeof import('../shared/rules/quests.js').questXp;
  var quitGame: typeof import('../client/ui/settings.js').quitGame;
  var randomLook: typeof import('../shared/data/looks.js').randomLook;
  var RARITY_WEIGHTS: typeof import('../shared/data/equipment.js').RARITY_WEIGHTS;
  var rarityInfo: typeof import('../shared/rules/items.js').rarityInfo;
  var RATE_LIMIT: typeof import('../shared/net/messages.js').RATE_LIMIT;
  var REFINE_GEAR_POINTS: typeof import('../shared/data/equipment.js').REFINE_GEAR_POINTS;
  var REFINE_GEMS: typeof import('../shared/data/economy.js').REFINE_GEMS;
  var REFINE_POINTS_MAX: typeof import('../shared/data/equipment.js').REFINE_POINTS_MAX;
  var refinePointsOf: typeof import('../shared/rules/economy.js').refinePointsOf;
  var refreshBoard: typeof import('../shared/rules/quests.js').refreshBoard;
  var refreshDot: typeof import('../shared/rules/classes.js').refreshDot;
  var RELIC_NAMES: typeof import('../shared/data/item-names.js').RELIC_NAMES;
  var RELIC_QUALITY: typeof import('../shared/data/stats.js').RELIC_QUALITY;
  var relicName: typeof import('../shared/rules/items.js').relicName;
  var requiredLevel: typeof import('../shared/rules/items.js').requiredLevel;
  var resolveOutgoing: typeof import('../shared/rules/combat.js').resolveOutgoing;
  var RESOURCE_BASIC_GAP: typeof import('../shared/rules/resources.js').RESOURCE_BASIC_GAP;
  var RESOURCE_RULES: typeof import('../shared/rules/resources.js').RESOURCE_RULES;
  var resourceBloodCost: typeof import('../shared/rules/resources.js').resourceBloodCost;
  var resourceBuildsUp: typeof import('../shared/rules/resources.js').resourceBuildsUp;
  var resourceCost: typeof import('../shared/rules/resources.js').resourceCost;
  var resourceGain: typeof import('../shared/rules/resources.js').resourceGain;
  var resourceMax: typeof import('../shared/rules/resources.js').resourceMax;
  var resourceRegen: typeof import('../shared/rules/resources.js').resourceRegen;
  var RESOURCES: typeof import('../shared/data/classes.js').RESOURCES;
  var rollGem: typeof import('../shared/rules/economy.js').rollGem;
  var rollPrestige: typeof import('../shared/rules/economy.js').rollPrestige;
  var rollRarity: typeof import('../shared/rules/items.js').rollRarity;
  var rollSecondaries: typeof import('../shared/rules/stats.js').rollSecondaries;
  var rollTreasure: typeof import('../shared/rules/economy.js').rollTreasure;
  var ROOM_ALPHABET: typeof import('../shared/net/messages.js').ROOM_ALPHABET;
  var ROOM_CODE: typeof import('../shared/net/messages.js').ROOM_CODE;
  var ROOM_GUESTS: typeof import('../shared/net/messages.js').ROOM_GUESTS;
  var runDrawPipeline: typeof import('../client/game/pipeline.js').runDrawPipeline;
  var runUpdatePipeline: typeof import('../client/game/pipeline.js').runUpdatePipeline;
  var salvageYield: typeof import('../shared/rules/professions.js').salvageYield;
  var SANCTUARIES: typeof import('../shared/data/quests.js').SANCTUARIES;
  var sanitizeAction: typeof import('../shared/net/messages.js').sanitizeAction;
  var sanitizeClasse: typeof import('../shared/rules/classes.js').sanitizeClasse;
  var sanitizeGuild: typeof import('../shared/rules/quests.js').sanitizeGuild;
  var sanitizeIntent: typeof import('../shared/net/messages.js').sanitizeIntent;
  var sanitizeLook: typeof import('../shared/data/looks.js').sanitizeLook;
  var sanitizeQuests: typeof import('../shared/rules/quests.js').sanitizeQuests;
  var SATCHEL_MIN_RARITY: typeof import('../shared/data/professions.js').SATCHEL_MIN_RARITY;
  var SATCHEL_SIZE: typeof import('../shared/data/professions.js').SATCHEL_SIZE;
  var SAVE_SCHEMA: typeof import('../shared/save/schema.js').SAVE_SCHEMA;
  var SAVED_GEAR_SLOTS: typeof import('../shared/save/schema.js').SAVED_GEAR_SLOTS;
  var scaleBossHp: typeof import('../client/game/monster-scaling.js').scaleBossHp;
  var SECOND_SLOT_OF: typeof import('../shared/data/equipment.js').SECOND_SLOT_OF;
  var SECONDARY_KEYS: typeof import('../shared/data/stats.js').SECONDARY_KEYS;
  var SECONDARY_ROLL: typeof import('../shared/data/stats.js').SECONDARY_ROLL;
  var SECONDARY_SLOT: typeof import('../shared/data/stats.js').SECONDARY_SLOT;
  var SECONDARY_STATS: typeof import('../shared/data/stats.js').SECONDARY_STATS;
  var secondaryRange: typeof import('../shared/rules/stats.js').secondaryRange;
  var seededRandom: typeof import('../shared/rules/puzzles.js').seededRandom;
  var sellInventoryCell: typeof import('../client/game/equipment.js').sellInventoryCell;
  var sellValue: typeof import('../shared/rules/economy.js').sellValue;
  var settingsRestart: typeof import('../client/ui/settings.js').settingsRestart;
  var settingsStep: typeof import('../client/ui/settings.js').settingsStep;
  var settingsTab: typeof import('../client/ui/settings.js').settingsTab;
  var settingsTabStep: typeof import('../client/ui/settings.js').settingsTabStep;
  var settingsToggle: typeof import('../client/ui/settings.js').settingsToggle;
  var SHELL_LORE: typeof import('../shared/data/quests.js').SHELL_LORE;
  var SHELL_REWARDS: typeof import('../shared/data/quests.js').SHELL_REWARDS;
  var shellRewardsDue: typeof import('../shared/rules/quests.js').shellRewardsDue;
  var SHELLS: typeof import('../shared/data/quests.js').SHELLS;
  var shopPriceAt: typeof import('../shared/rules/economy.js').shopPriceAt;
  var SILVER_PER_GOLD: typeof import('../shared/data/economy.js').SILVER_PER_GOLD;
  var simulateStep: typeof import('../client/game/pipeline.js').simulateStep;
  var skillElement: typeof import('../shared/rules/classes.js').skillElement;
  var SKIN_DROPS: typeof import('../shared/data/skins.js').SKIN_DROPS;
  var SKIN_DUPLICATE_GOLD: typeof import('../shared/data/skins.js').SKIN_DUPLICATE_GOLD;
  var SKIN_IDS: typeof import('../shared/data/skins.js').SKIN_IDS;
  var skinById: typeof import('../shared/data/skins.js').skinById;
  var SKINS: typeof import('../shared/data/skins.js').SKINS;
  var SLOT_COUNT: typeof import('../shared/save/schema.js').SLOT_COUNT;
  var SLOT_PROFILE: typeof import('../shared/data/stats.js').SLOT_PROFILE;
  var SOURCE_REWARDS: typeof import('../shared/data/economy.js').SOURCE_REWARDS;
  var sourceDrop: typeof import('../shared/rules/economy.js').sourceDrop;
  var SPELL_TALENTS: typeof import('../shared/data/classes.js').SPELL_TALENTS;
  var splitCoins: typeof import('../shared/rules/economy.js').splitCoins;
  var STACK_TOKEN: typeof import('../shared/net/messages.js').STACK_TOKEN;
  var starCount: typeof import('../shared/rules/quests.js').starCount;
  var STAT_CAPS: typeof import('../shared/data/stats.js').STAT_CAPS;
  var statBase: typeof import('../shared/rules/stats.js').statBase;
  var STORY_INTRO: typeof import('../shared/data/quests.js').STORY_INTRO;
  var STORY_QUESTS: typeof import('../shared/rules/quests.js').STORY_QUESTS;
  var STORY_TITLE: typeof import('../shared/data/quests.js').STORY_TITLE;
  var storyFrontier: typeof import('../shared/rules/quests.js').storyFrontier;
  var storyIndex: typeof import('../shared/rules/quests.js').storyIndex;
  var summarizeSave: typeof import('../shared/save/schema.js').summarizeSave;
  var TALENT_KEYS: typeof import('../shared/data/classes.js').TALENT_KEYS;
  var TALENT_SLOT_LEVELS: typeof import('../shared/data/classes.js').TALENT_SLOT_LEVELS;
  var TALENTS_PER_CLASS: typeof import('../shared/data/classes.js').TALENTS_PER_CLASS;
  var talentSlotsAt: typeof import('../shared/rules/classes.js').talentSlotsAt;
  var toggleCollections: typeof import('../client/ui/collections.js').toggleCollections;
  var toggleMap: typeof import('../client/ui/map-panel.js').toggleMap;
  var TRADE_CHAIN: typeof import('../shared/data/quests.js').TRADE_CHAIN;
  var TRADE_FINAL: typeof import('../shared/data/quests.js').TRADE_FINAL;
  var TRADE_ITEMS: typeof import('../shared/net/messages.js').TRADE_ITEMS;
  var tradeItem: typeof import('../shared/rules/quests.js').tradeItem;
  var translateText: typeof import('../client/i18n/i18n.js').translateText;
  var TRAVELERS: typeof import('../shared/data/quests.js').TRAVELERS;
  var tt: typeof import('../client/i18n/i18n.js').tt;
  var UNDER_DATA: typeof import('../shared/data/underground.js').UNDER_DATA;
  var unequip: typeof import('../client/game/equipment.js').unequip;
  var UTILITY_SKILLS: typeof import('../shared/data/classes.js').UTILITY_SKILLS;
  var validSecondaries: typeof import('../shared/rules/stats.js').validSecondaries;
  var VENDOR_MEALS: typeof import('../shared/data/economy.js').VENDOR_MEALS;
  var VILLAGE_MEMORIES: typeof import('../shared/data/quests.js').VILLAGE_MEMORIES;
  var VOICES: typeof import('../shared/data/quests.js').VOICES;
  var walletCopper: typeof import('../shared/rules/economy.js').walletCopper;
  var walletFrom: typeof import('../shared/rules/economy.js').walletFrom;
  var WEAPON_DEFINITIONS: typeof import('../shared/data/equipment.js').WEAPON_DEFINITIONS;
  var WEAPON_NAMES: typeof import('../shared/data/item-names.js').WEAPON_NAMES;
  var WEAPON_SPELLS: typeof import('../shared/data/equipment.js').WEAPON_SPELLS;
  var WEAPON_TYPES: typeof import('../shared/data/equipment.js').WEAPON_TYPES;
  var weaponIcon: typeof import('../shared/rules/items.js').weaponIcon;
  var WORLD_BOSS_DEFS: typeof import('../shared/data/world.js').WORLD_BOSS_DEFS;
  var WORLD_BOSS_GOLD: typeof import('../shared/data/economy.js').WORLD_BOSS_GOLD;
  var WORLD_FLAGS: typeof import('../shared/data/quests.js').WORLD_FLAGS;
  var worldBossGold: typeof import('../shared/rules/economy.js').worldBossGold;
  var wornAgainst: typeof import('../client/game/equipment.js').wornAgainst;
  var XP_FRONTIER: typeof import('../shared/data/stats.js').XP_FRONTIER;
  var XP_GAP: typeof import('../shared/data/stats.js').XP_GAP;
  var XP_REWARDS: typeof import('../shared/data/stats.js').XP_REWARDS;
  var XP_UNIT: typeof import('../shared/data/stats.js').XP_UNIT;
  var xpGapFactor: typeof import('../shared/rules/stats.js').xpGapFactor;
  var xpToNext: typeof import('../shared/rules/stats.js').xpToNext;
  var xpUnit: typeof import('../shared/rules/stats.js').xpUnit;
  var ZONE_LEVELS: typeof import('../shared/data/stats.js').ZONE_LEVELS;
  var zoneLevel: typeof import('../shared/rules/stats.js').zoneLevel;
  // Posés sur window par un script classique (sans type pour l’instant).
  var BRIDGE_TILES: any;
  var CANAAN_ACHIEVEMENTS: any;
  var CANAAN_ARENA: any;
  var CANAAN_ARENA_STATE: any;
  var CANAAN_ARTEFACTS: any;
  var CANAAN_ARTEFACTS_STATE: any;
  var CANAAN_BAG: any;
  var CANAAN_BANK: any;
  var CANAAN_BARBER: any;
  var CANAAN_BASIC_ATTACK: any;
  var CANAAN_BOOTSTRAP: any;
  var CANAAN_BOOT_ERROR: any;
  var CANAAN_BOSS_MECHANICS: any;
  var CANAAN_BUFF_BAR: any;
  var CANAAN_CAMP_LIFE: any;
  var CANAAN_CITY: any;
  var CANAAN_CITY_PLAN: any;
  var CANAAN_CLASS: any;
  var CANAAN_CLASS_AFTER_CAST: any;
  var CANAAN_CLASS_ATTACK: any;
  var CANAAN_CLASS_BASIC_LOCK: any;
  var CANAAN_CLASS_CAN_PAY: any;
  var CANAAN_CLASS_CAST: any;
  var CANAAN_CLASS_DEFENSE: any;
  var CANAAN_CLASS_DODGE_FACTOR: any;
  var CANAAN_CLASS_FATAL: any;
  var CANAAN_CLASS_MANA_COST: any;
  var CANAAN_CLASS_ON_DODGE: any;
  var CANAAN_CLASS_PAY: any;
  var CANAAN_CLASS_STATE: any;
  var CANAAN_CLASS_STATS: any;
  var CANAAN_CLASS_WEAPON: any;
  var CANAAN_CLOCK: any;
  var CANAAN_COMBAT: any;
  var CANAAN_CONSUMABLES: any;
  var CANAAN_DEV: any;
  var CANAAN_DIG: any;
  var CANAAN_DOCK: any;
  var CANAAN_DUNGEON_AUDIT: any;
  var CANAAN_DUNGEON_BOSS_LOOKS: any;
  var CANAAN_DUNGEON_EXPLORE: any;
  var CANAAN_DUNGEON_MOBS: any;
  var CANAAN_DUNGEON_SECRET_LOOKS: any;
  var CANAAN_ENEMY_RAW_DAMAGE: any;
  var CANAAN_GAMEPAD: any;
  var CANAAN_GATHER: any;
  var CANAAN_GEAR: any;
  var CANAAN_GROUND_KIT: any;
  var CANAAN_GROUP: any;
  var CANAAN_GUEST_BLOCKED: any;
  var CANAAN_GUIDE: any;
  var CANAAN_GUILD: any;
  var CANAAN_HERO_SPRITES: any;
  var CANAAN_HOUSE: any;
  var CANAAN_ITEM_MENU: any;
  var CANAAN_LAIRS: any;
  var CANAAN_LIFE: any;
  var CANAAN_LOOT: any;
  var CANAAN_MAP: any;
  var CANAAN_MOUNTS: any;
  var CANAAN_NET: any;
  var CANAAN_PERSISTENCE: any;
  var CANAAN_PROF: any;
  var CANAAN_QUESTS: any;
  var CANAAN_QUEST_DIALOGS: any;
  var CANAAN_QUEST_SITES: any;
  var CANAAN_READY: any;
  var CANAAN_REFINE: any;
  var CANAAN_ROADS: any;
  var CANAAN_SALVAGE: any;
  var CANAAN_SAVE_SCHEMA: any;
  var CANAAN_SAVE_STORE: any;
  var CANAAN_SHOP: any;
  var CANAAN_SKILLS: any;
  var CANAAN_SLOT_MENU: any;
  var CANAAN_SOUND: any;
  var CANAAN_STATS_ATTACK: any;
  var CANAAN_STATS_INCOMING: any;
  var CANAAN_STATS_PREPARE: any;
  var CANAAN_STATS_VIEW: any;
  var CANAAN_SUMMONS: any;
  var CANAAN_TILE_KIT: any;
  var CANAAN_TRADE: any;
  var CANAAN_UI: any;
  var CANAAN_UNDER: any;
  var CANAAN_VALLEY: any;
  var CANAAN_VALLEY_ART: any;
  var CANAAN_VALLEY_BOSS: any;
  var CANAAN_VERSION: any;
  var CANAAN_WARDROBE: any;
  var CANAAN_WEAPON_DEFENSE: any;
  var CANAAN_WORLD_AUDIT: any;
  var CANAAN_WORLD_TOOLS: any;
  var CanaanStages: any;
  var PIXEL_DECOR: any;
  var PIXEL_DECOR_VARIANTS: any;
  var PIXEL_PLACES: any;
  var PIXEL_TERRAIN: any;
  var ZONES: any;
  var arenaLayout: any;
  var canaanActorPortrait: any;
  var canaanActorSprite: any;
  var canaanAfterWorld: any;
  var canaanAimedMob: any;
  var canaanApplyHeal: any;
  var canaanBagUsed: any;
  var canaanBasicAttack: any;
  var canaanBootLoader: any;
  var canaanCharacterSection: any;
  var canaanCharacterTab: any;
  var canaanDamageMonster: any;
  var canaanDamageTaken: any;
  var canaanDodge: any;
  var canaanFont: any;
  var canaanGlyphFont: any;
  var canaanGroupScale: any;
  var canaanHeroBasicAttack: any;
  var canaanHeroSprite: any;
  var canaanHeroStrike: any;
  var canaanHeroUseSkill: any;
  var canaanHoldBasicAttack: any;
  var canaanHurtPlayer: any;
  var canaanInCity: any;
  var canaanLight: any;
  var canaanOpenGroup: any;
  var canaanOpenTrade: any;
  var canaanOutline: any;
  var canaanPolish: any;
  var canaanQuestField: any;
  var canaanSortBag: any;
  var canaanSurfaceZoneAt: any;
  var canaanText: any;
  var canaanUseSpecial: any;
  var canaanValleyStrait: any;
  var canaanZoneKin: any;
  var charSlot: any;
  var characterStats: any;
  var chooseClass: any;
  var classPage: any;
  var classPageTo: any;
  var clearTouchControls: any;
  var currentZoneName: any;
  var dispatchCanaanAction: any;
  var drawArtefact: any;
  var drawBigMap: any;
  var drawCanaanActor: any;
  var drawCanaanBossFrame: any;
  var drawCanaanChest: any;
  var drawCanaanDecorFront: any;
  var drawCanaanLighting: any;
  var drawCanaanMobPlate: any;
  var drawCanaanName: any;
  var drawCanaanOcclusion: any;
  var drawCanaanPrompt: any;
  var drawDungeonDecor: any;
  var drawDungeonGround: any;
  var drawDungeonTile: any;
  var drawFeralArt: any;
  var drawHeroArt: any;
  var drawMinimap: any;
  var drawPixelHero: any;
  var drawPixelLandmarks: any;
  var drawPixelMob: any;
  var drawPixelRoads: any;
  var drawSkinFx: any;
  var drawWade: any;
  var drawWaterRipples: any;
  var drawWindLayer: any;
  var drawWorldGround: any;
  var drawWorldTile: any;
  var dungeonAmbience: any;
  var dungeonChestSpot: any;
  var dungeonMinimapColor: any;
  var enterArena: any;
  var equipArtefact: any;
  var equipTalent: any;
  var forgetWorldGround: any;
  var gearComparison: any;
  var gearScore: any;
  var gearStat: any;
  var guildAbandon: any;
  var guildTake: any;
  var guildTurnIn: any;
  var hit: any;
  var itemStatsOf: any;
  var makeDungeon: any;
  var monsterDamage: any;
  var newRegionWorld: any;
  var onInstanceBossDown: any;
  var openArenaPortal: any;
  var openDungeonGates: any;
  var pickClass: any;
  var prewarmInstance: any;
  var questAccept: any;
  var questChoice: any;
  var questHear: any;
  var questShells: any;
  var questTab: any;
  var questTrack: any;
  var questTrade: any;
  var questTurnIn: any;
  var regionAt: any;
  var regionBanner: any;
  var renderCharacter: any;
  var renderInventory: any;
  var renderTalents: any;
  var resetCanaanLights: any;
  var showArtefactTooltip: any;
  var showEquippedTooltip: any;
  var showGearTooltip: any;
  var spawnInstanceBoss: any;
  var spawnMonsters: any;
  var toggleAchievements: any;
  var toggleArtefact: any;
  var toggleGroup: any;
  var toggleJournal: any;
  var toggleProfessions: any;
  var toggleTrade: any;
  var toggleWardrobe: any;
  var unequipArtefact: any;
  var unequipTalent: any;
  var updateCapacity: any;
  var updateWorld: any;
  var updateZoneDisplay: any;
  var upgradeArtefact: any;
  var upgradeClassWeapon: any;
  var useSkill: any;
  var windAt: any;
  var worldAmbience: any;
  // Application de bureau (app/preload.js, contextBridge).
  var canaanDesktop: any;
  // Éléments de template.html : toujours présents, getElementById les rend non nuls (les autres restent | null).
  type CanaanTemplateId =
    | 'bootLoader'
    | 'bootStep'
    | 'chat'
    | 'chatinput'
    | 'chatlog'
    | 'combatState'
    | 'dbtns'
    | 'dialog'
    | 'dname'
    | 'dtext'
    | 'fpsCounter'
    | 'game'
    | 'hpb'
    | 'hpt'
    | 'hud'
    | 'layoutDone'
    | 'layoutEdit'
    | 'layoutReset'
    | 'layoutTools'
    | 'masterVolume'
    | 'menuButtons'
    | 'minimap'
    | 'mmc'
    | 'mpb'
    | 'mpt'
    | 'musicVolume'
    | 'natureVolume'
    | 'overlay'
    | 'pauseCard'
    | 'pauseScreen'
    | 'pguild'
    | 'plevel'
    | 'pname'
    | 'saveRecovery'
    | 'saveRecoveryStatus'
    | 'saveRecoveryTitle'
    | 'setDamage'
    | 'setDesktopNote'
    | 'setFps'
    | 'setFpsCap'
    | 'setFullscreen'
    | 'setGlow'
    | 'setKeybinds'
    | 'setLanguage'
    | 'setLanguageRow'
    | 'setLayoutRow'
    | 'setParticles'
    | 'setResolution'
    | 'setResolutionRow'
    | 'setRestartRow'
    | 'setRumble'
    | 'setShake'
    | 'setTextScale'
    | 'setTextScaleRow'
    | 'setTips'
    | 'setVsync'
    | 'setVsyncRow'
    | 'setZoom'
    | 'setZoomRow'
    | 'settingsCard'
    | 'settingsPane-audio'
    | 'settingsPane-display'
    | 'settingsPane-gamepad'
    | 'settingsPane-graphics'
    | 'settingsPane-interface'
    | 'settingsPane-keyboard'
    | 'settingsScreen'
    | 'sfxVolume'
    | 'skills'
    | 'slotMenu'
    | 'soundToggle'
    | 'stepsVolume'
    | 'title'
    | 'titleTools'
    | 'toast'
    | 'touchControls'
    | 'ui'
    | 'uiVolume'
    | 'voiceVolume'
    | 'waterVolume'
    | 'windVolume'
    | 'window'
    | 'xpb'
    | 'xpt';
  interface Document {
    getElementById(elementId: CanaanTemplateId): HTMLElement;
  }
}
