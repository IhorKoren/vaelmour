import { ATTACK_POWER_PER_STRENGTH, BASE_HP, DAMAGE_PER_ATTACK_POWER, HP_PER_VITALITY } from '../utils/math.js';

const RARITY_WEIGHT = {
  common: 70,
  strong: 22,
  elite: 7,
  boss: 1,
};

export const ENEMY_TEMPLATES = {
  beast: { family: 'Beast', defaultLoot: [{ id: 'rough_leather', chance: 75, min: 1, max: 2 }] },
  humanoid: { family: 'Humanoid', defaultLoot: [{ id: 'rusty_metal', chance: 70, min: 1, max: 2 }] },
  mutant: { family: 'Mutated Beast', defaultLoot: [{ id: 'rough_leather', chance: 80, min: 2, max: 3 }] },
  predator: { family: 'Predator Beast', defaultLoot: [{ id: 'reinforced_leather', chance: 80, min: 2, max: 4 }] },
  military: { family: 'Military Humanoid', defaultLoot: [{ id: 'worked_steel', chance: 75, min: 2, max: 4 }] },
  undead: { family: 'Undead', defaultLoot: [{ id: 'ash_cloth', chance: 70, min: 2, max: 4 }] },
  heavy: { family: 'Heavy Humanoid', defaultLoot: [{ id: 'worked_steel', chance: 80, min: 3, max: 5 }] },
};

export const createEnemy = (
  id,
  name,
  templateId,
  rarity,
  level,
  attributes,
  weapon,
  options = {},
) => {
  const template = ENEMY_TEMPLATES[templateId] || ENEMY_TEMPLATES.beast;
  const physAtk = attributes.strength * ATTACK_POWER_PER_STRENGTH;
  const attackPowerDamage = physAtk * DAMAGE_PER_ATTACK_POWER;
  const minDamage = Math.max(1, Math.round(weapon.min + attackPowerDamage));
  const maxDamage = Math.max(1, Math.round(weapon.max + attackPowerDamage));

  return {
    id,
    name,
    templateId,
    family: template.family,
    rarity,
    spawnWeight: options.spawnWeight || RARITY_WEIGHT[rarity] || 20,
    level,
    attributes,
    weaponName: weapon.name,
    physAtk,
    minDamage,
    maxDamage,
    maxHp: BASE_HP + attributes.vitality * HP_PER_VITALITY + (options.bonusHp || 0),
    armor: attributes.vitality + (options.bonusArmor || 0),
    accuracy: attributes.dexterity,
    dodgeChance: +(attributes.dexterity * 0.3).toFixed(1),
    critChance: +(attributes.dexterity * 0.2).toFixed(1),
    debuffRes: attributes.resolve,
    blockChance: options.blockChance || 0,
    expReward: options.expReward,
    skills: options.skills || [],
    art: { type: 'enemy', templateId, rarity },
    loot: [...(template.defaultLoot || []), ...(options.loot || [])],
  };
};

const bleedSkill = (name, dmgMultiplier = 1.05, chance = 30, rageCost = 20) => ({
  id: `enemy_${name}`,
  name,
  rageCost,
  effects: { dmgMultiplier, bleed: { chance, duration: 2, damageRatio: 0.2 } },
});

const cleaveSkill = {
  id: 'enemy_cleave',
  name: 'Розсічення',
  rageCost: 20,
  effects: { dmgMultiplier: 1.25 },
};

export const enemiesDB = {
  young_boar: createEnemy(
    'young_boar',
    'Молодий Кабан',
    'beast',
    'common',
    1,
    { strength: 4, dexterity: 2, vitality: 4, resolve: 1 },
    { name: 'Ікла', min: 1, max: 3 },
    { expReward: 12, loot: [{ id: 'boar_tusk', chance: 5, min: 1, max: 1 }] },
  ),
  feral_dog: createEnemy(
    'feral_dog',
    'Здичавілий Пес',
    'beast',
    'common',
    2,
    { strength: 5, dexterity: 5, vitality: 4, resolve: 1 },
    { name: 'Ікла', min: 1, max: 4 },
    { expReward: 18, loot: [{ id: 'wolf_claw', chance: 12, min: 1, max: 1 }] },
  ),
  old_tuskcutter: createEnemy(
    'old_tuskcutter',
    'Старий Іклоріз',
    'beast',
    'elite',
    3,
    { strength: 9, dexterity: 5, vitality: 10, resolve: 4 },
    { name: 'Гігантські Ікла', min: 2, max: 5 },
    {
      expReward: 45,
      skills: [bleedSkill('Рвана Рана', 1.05, 30)],
      loot: [
        { id: 'boar_tusk', chance: 100, min: 1, max: 1 },
        { id: 'wooden_shield', chance: 18, min: 1, max: 1 },
      ],
    },
  ),

  fugitive: createEnemy(
    'fugitive',
    'Втікач',
    'humanoid',
    'common',
    1,
    { strength: 4, dexterity: 3, vitality: 3, resolve: 2 },
    { name: 'Іржавий Ніж', min: 1, max: 2 },
    { expReward: 14, loot: [{ id: 'rough_cloth', chance: 55, min: 1, max: 2 }] },
  ),
  young_bandit: createEnemy(
    'young_bandit',
    'Молодий Розбійник',
    'humanoid',
    'common',
    2,
    { strength: 6, dexterity: 4, vitality: 5, resolve: 2 },
    { name: 'Іржавий Меч', min: 2, max: 4 },
    { expReward: 20, skills: [cleaveSkill], loot: [{ id: 'rough_cloth', chance: 60, min: 1, max: 2 }] },
  ),
  camp_cutthroat: createEnemy(
    'camp_cutthroat',
    'Табірний Головоріз',
    'humanoid',
    'elite',
    3,
    { strength: 10, dexterity: 5, vitality: 10, resolve: 4 },
    { name: 'Сокира Головоріза', min: 3, max: 6 },
    {
      expReward: 48,
      skills: [bleedSkill('Рвана Рана', 1.05, 30)],
      loot: [
        { id: 'rusty_metal', chance: 100, min: 3, max: 5 },
        { id: 'old_axe', chance: 20, min: 1, max: 1 },
      ],
    },
  ),

  swamp_rat: createEnemy('swamp_rat', 'Болотний Щур', 'mutant', 'common', 3, { strength: 7, dexterity: 7, vitality: 6, resolve: 2 }, { name: 'Гнилі Ікла', min: 2, max: 4 }, { expReward: 26 }),
  rotten_wolf: createEnemy('rotten_wolf', 'Гнилий Вовк', 'beast', 'common', 4, { strength: 9, dexterity: 8, vitality: 7, resolve: 2 }, { name: 'Ікла Хижака', min: 2, max: 5 }, { expReward: 34, loot: [{ id: 'wolf_claw', chance: 15, min: 1, max: 1 }] }),
  swamp_ripper: createEnemy('swamp_ripper', 'Болотний Потрошитель', 'mutant', 'elite', 5, { strength: 13, dexterity: 9, vitality: 14, resolve: 5 }, { name: 'Кігті Потрошителя', min: 4, max: 8 }, { expReward: 70, skills: [bleedSkill('Кривава Рана', 1.05, 35)], loot: [{ id: 'wolf_claw', chance: 100, min: 1, max: 1 }] }),

  exhausted_bandit: createEnemy('exhausted_bandit', 'Виснажений Розбійник', 'humanoid', 'common', 3, { strength: 8, dexterity: 6, vitality: 7, resolve: 3 }, { name: 'Іржавий Меч', min: 2, max: 5 }, { expReward: 30, bonusArmor: 4, skills: [cleaveSkill], loot: [{ id: 'rough_cloth', chance: 65, min: 1, max: 3 }] }),
  deserter: createEnemy('deserter', 'Дезертир', 'humanoid', 'common', 4, { strength: 10, dexterity: 7, vitality: 9, resolve: 4 }, { name: 'Солдатський Меч', min: 3, max: 6 }, { expReward: 38, bonusArmor: 6, skills: [cleaveSkill], loot: [{ id: 'rough_cloth', chance: 70, min: 2, max: 3 }] }),
  deserter_leader: createEnemy('deserter_leader', 'Ватажок Дезертирів', 'humanoid', 'elite', 5, { strength: 15, dexterity: 8, vitality: 16, resolve: 5 }, { name: 'Сокира Ватажка', min: 4, max: 8 }, { expReward: 78, bonusArmor: 12, skills: [bleedSkill('Рвана Рана', 1.05, 35)], loot: [{ id: 'rusty_metal', chance: 100, min: 5, max: 8 }, { id: 'guard_shield', chance: 18, min: 1, max: 1 }, { id: 'soldier_sword', chance: 10, min: 1, max: 1 }] }),

  ashen_wolf: createEnemy('ashen_wolf', 'Попелястий Вовк', 'predator', 'common', 5, { strength: 11, dexterity: 10, vitality: 9, resolve: 3 }, { name: 'Ікла Хижака', min: 3, max: 6 }, { expReward: 42, loot: [{ id: 'predator_fang', chance: 10, min: 1, max: 1 }] }),
  alpha_predator: createEnemy('alpha_predator', 'Альфа Хижак', 'predator', 'strong', 6, { strength: 14, dexterity: 12, vitality: 12, resolve: 4 }, { name: 'Альфа Ікла', min: 4, max: 8 }, { expReward: 60, skills: [bleedSkill('Кривавий Укус', 1.1, 40, 25)], loot: [{ id: 'predator_fang', chance: 40, min: 1, max: 1 }] }),
  ash_alpha: createEnemy('ash_alpha', 'Альфа Попелу', 'predator', 'elite', 7, { strength: 18, dexterity: 13, vitality: 18, resolve: 6 }, { name: 'Попелясті Кігті', min: 5, max: 10 }, { expReward: 120, skills: [bleedSkill('Розрив Плоті', 1.15, 40, 25)], loot: [{ id: 'predator_fang', chance: 100, min: 1, max: 1 }, { id: 'ashen_cleave', chance: 12, min: 1, max: 1 }] }),

  border_deserter: createEnemy('border_deserter', 'Прикордонний Дезертир', 'military', 'common', 5, { strength: 13, dexterity: 9, vitality: 12, resolve: 5 }, { name: 'Солдатський Меч', min: 4, max: 8 }, { expReward: 52, bonusArmor: 12, skills: [cleaveSkill], loot: [{ id: 'dense_cloth', chance: 55, min: 1, max: 3 }] }),
  ash_mercenary: createEnemy('ash_mercenary', 'Найманець Попелу', 'military', 'strong', 6, { strength: 16, dexterity: 10, vitality: 14, resolve: 5 }, { name: 'Військова Сокира', min: 5, max: 9 }, { expReward: 68, bonusArmor: 10, skills: [bleedSkill('Рвана Рана', 1.05, 30)], loot: [{ id: 'dense_cloth', chance: 60, min: 2, max: 4 }] }),
  ash_knight: createEnemy('ash_knight', 'Лицар Попелу', 'military', 'elite', 7, { strength: 20, dexterity: 11, vitality: 22, resolve: 8 }, { name: 'Попеляста Січ', min: 5, max: 10 }, { expReward: 130, bonusArmor: 28, blockChance: 20, skills: [cleaveSkill], loot: [{ id: 'worked_steel', chance: 100, min: 4, max: 6 }, { id: 'ashguard_shield', chance: 18, min: 1, max: 1 }, { id: 'ashguard_blade', chance: 10, min: 1, max: 1 }] }),

  ruin_warrior: createEnemy('ruin_warrior', 'Воїн Руїн', 'undead', 'common', 7, { strength: 17, dexterity: 7, vitality: 18, resolve: 8 }, { name: 'Іржавий клинок руїн', min: 6, max: 10 }, { expReward: 84, bonusArmor: 12, skills: [cleaveSkill], loot: [{ id: 'ruin_shard', chance: 8, min: 1, max: 1 }] }),
  ashen_executioner: createEnemy('ashen_executioner', 'Попелястий Кат', 'undead', 'strong', 8, { strength: 21, dexterity: 8, vitality: 20, resolve: 9 }, { name: 'Сокира ката', min: 7, max: 13 }, { expReward: 110, bonusArmor: 16, skills: [bleedSkill('Кривава Кара', 1.1, 35)], loot: [{ id: 'ruin_shard', chance: 25, min: 1, max: 1 }] }),
  fallen_executioner: createEnemy('fallen_executioner', 'Падший Кат', 'undead', 'elite', 9, { strength: 25, dexterity: 9, vitality: 26, resolve: 12 }, { name: 'Сокира падшого ордену', min: 9, max: 16 }, { expReward: 180, bonusArmor: 24, skills: [bleedSkill('Вирок Руїн', 1.15, 45)], loot: [{ id: 'ruin_shard', chance: 100, min: 1, max: 2 }, { id: 'ruin_axe', chance: 14, min: 1, max: 1 }, { id: 'ruin_sword', chance: 10, min: 1, max: 1 }] }),

  quarry_slave: createEnemy('quarry_slave', "Раб Кар'єру", 'heavy', 'common', 7, { strength: 18, dexterity: 5, vitality: 20, resolve: 6 }, { name: 'Кайло', min: 6, max: 11 }, { expReward: 78, bonusArmor: 10, loot: [{ id: 'ash_wood', chance: 45, min: 1, max: 3 }] }),
  iron_overseer: createEnemy('iron_overseer', 'Залізний Наглядач', 'heavy', 'strong', 8, { strength: 22, dexterity: 6, vitality: 24, resolve: 8 }, { name: 'Наглядацький молот', min: 8, max: 14 }, { expReward: 118, bonusArmor: 20, blockChance: 12, loot: [{ id: 'ash_wood', chance: 60, min: 2, max: 4 }] }),
  quarry_overseer: createEnemy('quarry_overseer', "Наглядач Кар'єру", 'heavy', 'elite', 9, { strength: 27, dexterity: 7, vitality: 30, resolve: 10 }, { name: 'Залізний молот', min: 10, max: 18 }, { expReward: 190, bonusArmor: 28, blockChance: 20, skills: [cleaveSkill], loot: [{ id: 'worked_steel', chance: 100, min: 6, max: 9 }, { id: 'ash_wood', chance: 100, min: 3, max: 5 }, { id: 'ruin_shield', chance: 16, min: 1, max: 1 }] }),
};
