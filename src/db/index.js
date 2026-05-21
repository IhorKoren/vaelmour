import { armorDB } from './armor.js';
import { enemiesDB } from './enemies.js';
import { locationsDB } from './locations.js';
import { materialsDB } from './materials.js';
import { recipesDB } from './recipes.js';
import { getLocationLock, locationUnlocks, upgradePaths, vendorStock } from './progression.js';
import { createInitialQuests, questsDB } from './quests.js';
import { skillsDB } from './skills.js';
import { weaponsDB } from './weapons.js';

export {
  armorDB,
  createInitialQuests,
  enemiesDB,
  locationsDB,
  materialsDB,
  getLocationLock,
  locationUnlocks,
  questsDB,
  recipesDB,
  skillsDB,
  upgradePaths,
  vendorStock,
  weaponsDB,
};

export const itemsDB = {
  ...weaponsDB,
  ...armorDB,
  ...materialsDB,
};
