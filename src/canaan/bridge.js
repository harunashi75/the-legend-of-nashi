// Point d'entrée des modules ES, regroupés par esbuild en un seul bloc du HTML autonome.
// Pont transitoire : tant que tous les fichiers ne sont pas convertis, les exports des modules
// partagés (shared/) et des modules client convertis (client/) sont aussi exposés en variables globales pour les
// anciens scripts (scripts/*.js).
// Chaque conversion ajoute ici son module ; le pont disparaîtra quand plus aucun ancien script n'en dépendra.
import * as equipment from './shared/data/equipment.js';
import * as itemNames from './shared/data/item-names.js';
import * as arenaArtefacts from './shared/data/arena-artefacts.js';
import * as arena from './shared/data/arena.js';
import * as world from './shared/data/world.js';
import * as economy from './shared/data/economy.js';
import * as classes from './shared/data/classes.js';
import * as statsData from './shared/data/stats.js';
import * as statRules from './shared/rules/stats.js';
import * as itemRules from './shared/rules/items.js';
import * as economyRules from './shared/rules/economy.js';
import * as classRules from './shared/rules/classes.js';
import * as resourceRules from './shared/rules/resources.js';
import * as quests from './shared/data/quests.js';
import * as interlude from './shared/data/quests-interlude.js';
import * as questRules from './shared/rules/quests.js';
import * as guildData from './shared/data/guild.js';
import * as saveSchema from './shared/save/schema.js';
import * as combatRules from './shared/rules/combat.js';
import * as netMessages from './shared/net/messages.js';
import * as looks from './shared/data/looks.js';
import * as skins from './shared/data/skins.js';
import * as mounts from './shared/data/mounts.js';
import * as houseData from './shared/data/house.js';
import * as houseRules from './shared/rules/house.js';
import * as campData from './shared/data/camp.js';
import * as undergroundData from './shared/data/underground.js';
import * as dungeonData from './shared/data/dungeons.js';
import * as professionData from './shared/data/professions.js';
import * as professionRules from './shared/rules/professions.js';
import * as puzzleData from './shared/data/puzzles.js';
import * as puzzleRules from './shared/rules/puzzles.js';
import * as lairData from './shared/data/lairs.js';
import * as lifeData from './shared/data/life.js';
import * as achievementData from './shared/data/achievements.js';
// Modules client convertis (src/canaan/client/) : navigateur, sans variable globale implicite.
// Kit de pixel art : un seul nom global (ses outils, rect, tint, noise…, ne deviennent pas des variables globales).
import { CANAAN_PIXEL_KIT } from './client/art/pixel-kit.js';
import * as iconArt from './client/icons/icon-art.js';
import * as icons from './client/icons/icons.js';
import * as skillIcons from './client/icons/skill-icons.js';
import * as buildingArt from './client/art/building-art.js';
import * as dwarfArt from './client/art/dwarf-art.js';
// Art des créatures : un seul nom global, comme le kit.
import { CANAAN_CREATURE_ART } from './client/art/creature-art.js';
// Arts convertis depuis les scripts classiques : un seul nom global chacun (leur API create() ou leurs dessins).
import { CANAAN_MOUNT_ART } from './client/art/mount-art.js';
import { CANAAN_CAMP_SPRITES } from './client/art/camp-sprites.js';
import { CANAAN_VFX_EFFECTS } from './client/art/vfx-effects.js';
import { CANAAN_HOUSE_FURNITURE } from './client/art/house-furniture.js';
import { CANAAN_DUNGEON_TILES } from './client/art/dungeon-tiles.js';
import { CANAAN_DUNGEON_DECOR } from './client/art/dungeon-decor.js';
import { CANAAN_TITLE_SCENE } from './client/art/title-scenes.js';
import { CANAAN_UNDER_ART } from './client/art/under-art.js';
import { CANAAN_VFX_BOSS } from './client/art/vfx-boss.js';
import { CANAAN_VFX } from './client/art/vfx-art.js';
import { CANAAN_ELVEN_ART } from './client/art/elven-art.js';
import { CANAAN_HOUSE_FACADES } from './client/art/house-facades.js';
import { CANAAN_NATURE_ART } from './client/art/nature-art.js';
import { CANAAN_LAIR_DECOR } from './client/art/lair-art.js';
import { CANAAN_UNDER_LOOK } from './client/art/under-look.js';
import { CANAAN_PORTAL_ART } from './client/art/portal-art.js';
import { CANAAN_LAYOUT } from './client/ui/layout.js';
import { canaanConfirm, CANAAN_UI_OVERLAY } from './client/ui/overlay.js';
import { CANAAN_MERCHANT_ART } from './client/art/merchants.js';
import { CANAAN_SHALLOWS } from './client/world/shallows.js';
import { CANAAN_BLEND } from './client/art/world-blend.js';
import { CANAAN_KEYS, keybindCapture, keybindReset } from './client/ui/keybinds.js';
import {
  openSettings,
  closeSettings,
  settingsToggle,
  settingsStep,
  settingsRestart,
  settingsTab,
  settingsTabStep,
  quitGame,
  CANAAN_SETTINGS
} from './client/ui/settings.js';
import { CANAAN_COASTS } from './client/art/world-coasts.js';
import { CANAAN_SETTLEMENTS } from './client/art/world-settlements.js';
import { CANAAN_PORTALS } from './client/ui/portals.js';
import { CANAAN_DUNGEON_BUILD } from './client/world/dungeon-build.js';
import { canaanDrawProjectile, CANAAN_WEAPON_LOOK } from './client/art/weapon-look.js';
import { CANAAN_SEA } from './client/art/sea-life.js';
import { CANAAN_CAMP_GROUND } from './client/art/camp-ground.js';
import { CANAAN_CAMP_RENDER } from './client/art/camp-render.js';
import { CANAAN_HOUSE_RENDER } from './client/art/house-render.js';
import { CANAAN_UNDER_RENDER } from './client/art/under-render.js';
import { CANAAN_DUNGEON_RENDER } from './client/art/dungeon-render.js';
import { CANAAN_QUEST_RENDER } from './client/art/quest-render.js';
import { CANAAN_HERO_ART } from './client/art/hero-art.js';
import { CANAAN_FAUNA_ART } from './client/art/fauna-art.js';
// Moteur du jeu (client/game/) : branché par game-core.js (connect).
import * as pipeline from './client/game/pipeline.js';
import * as mobScaling from './client/game/monster-scaling.js';
import * as progression from './client/game/progression.js';
import * as gearEngine from './client/game/gear-engine.js';
import * as mapPanel from './client/ui/map-panel.js';
import * as collections from './client/ui/collections.js';
import { CANAAN_LEATHER } from './client/game/leatherworking.js';
import * as equipping from './client/game/equipment.js';
import * as preferences from './client/preferences.js';
import * as music from './client/audio/music.js';
import * as gamepad from './client/input/gamepad.js';
import * as i18n from './client/i18n/i18n.js';

Object.assign(
  globalThis,
  equipment,
  itemNames,
  arenaArtefacts,
  arena,
  world,
  economy,
  classes,
  statsData,
  statRules,
  itemRules,
  economyRules,
  classRules,
  resourceRules,
  quests,
  interlude,
  questRules,
  guildData,
  saveSchema,
  combatRules,
  netMessages,
  looks,
  skins,
  mounts,
  houseData,
  houseRules,
  campData,
  undergroundData,
  dungeonData,
  professionData,
  professionRules,
  puzzleData,
  puzzleRules,
  lairData,
  lifeData,
  achievementData,
  { CANAAN_PIXEL_KIT },
  iconArt,
  icons,
  skillIcons,
  buildingArt,
  dwarfArt,
  { CANAAN_CREATURE_ART },
  { CANAAN_MOUNT_ART },
  { CANAAN_CAMP_SPRITES },
  { CANAAN_VFX_EFFECTS },
  { CANAAN_HOUSE_FURNITURE },
  { CANAAN_DUNGEON_TILES },
  { CANAAN_DUNGEON_DECOR },
  { CANAAN_TITLE_SCENE },
  { CANAAN_UNDER_ART },
  { CANAAN_VFX_BOSS },
  { CANAAN_VFX },
  { CANAAN_ELVEN_ART },
  { CANAAN_HOUSE_FACADES },
  { CANAAN_NATURE_ART },
  { CANAAN_LAIR_DECOR },
  { CANAAN_UNDER_LOOK },
  { CANAAN_PORTAL_ART },
  { CANAAN_LAYOUT },
  { canaanConfirm },
  { CANAAN_UI_OVERLAY },
  { CANAAN_MERCHANT_ART },
  { CANAAN_SHALLOWS },
  { CANAAN_BLEND },
  { CANAAN_KEYS },
  { keybindCapture },
  { keybindReset },
  { openSettings },
  { closeSettings },
  { settingsToggle },
  { settingsStep },
  { settingsRestart },
  { settingsTab },
  { settingsTabStep },
  { quitGame },
  { CANAAN_SETTINGS },
  { CANAAN_COASTS },
  { CANAAN_SETTLEMENTS },
  { CANAAN_PORTALS },
  { CANAAN_DUNGEON_BUILD },
  { canaanDrawProjectile },
  { CANAAN_WEAPON_LOOK },
  { CANAAN_SEA },
  { CANAAN_CAMP_GROUND },
  { CANAAN_CAMP_RENDER },
  { CANAAN_HOUSE_RENDER },
  { CANAAN_UNDER_RENDER },
  { CANAAN_DUNGEON_RENDER },
  { CANAAN_QUEST_RENDER },
  { CANAAN_HERO_ART },
  { CANAAN_FAUNA_ART },
  pipeline,
  mobScaling,
  progression,
  gearEngine,
  mapPanel,
  collections,
  { CANAAN_LEATHER },
  equipping,
  preferences,
  music,
  gamepad,
  i18n
);
