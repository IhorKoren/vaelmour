import React from 'react';
import { Axe, Swords } from 'lucide-react';

const RARITY_PRICE_MULT = { common: 1, uncommon: 3, rare: 8, epic: 25, legendary: 100 };
const makeIcon = (Icon) => React.createElement(Icon, { size: 24 });

export const createWeapon = (
  id,
  name,
  archetype,
  rarity,
  level,
  damage,
  customAttributes = {},
  customDesc = null,
) => {
  const templates = {
    sword: { icon: makeIcon(Swords), weaponSkill: 'cleave' },
    axe: { icon: makeIcon(Axe), weaponSkill: 'blood_edge' },
  };

  const tpl = templates[archetype] || templates.sword;
  const [minPhysAtk, maxPhysAtk] = Array.isArray(damage)
    ? damage
    : [damage?.min || 1, damage?.max || 2];

  return {
    id,
    name,
    type: 'weapon',
    archetype,
    rarity,
    level,
    stackable: false,
    attributes: customAttributes,
    stats: { minPhysAtk, maxPhysAtk },
    weaponSkill: tpl.weaponSkill,
    art: { type: 'weapon', archetype },
    sellPrice: Math.floor(8 * level * RARITY_PRICE_MULT[rarity]),
    description: customDesc,
    icon: tpl.icon,
  };
};

export const weaponsDB = {
  rusty_sword: createWeapon('rusty_sword', 'Іржавий Меч', 'sword', 'common', 1, [1, 3]),
  soldier_sword: createWeapon('soldier_sword', 'Солдатський Меч', 'sword', 'common', 3, [3, 5]),
  ashen_blade: createWeapon('ashen_blade', 'Попелястий Клинок', 'sword', 'common', 5, [5, 8]),
  ashguard_blade: createWeapon(
    'ashguard_blade',
    'Клинок Варти Попелу',
    'sword',
    'uncommon',
    5,
    [6, 9],
    { strength: 1 },
  ),
  ruin_sword: createWeapon('ruin_sword', 'Меч Руїн', 'sword', 'common', 8, [8, 12]),
  ruin_knight_sword: createWeapon(
    'ruin_knight_sword',
    'Лицарський Меч Руїн',
    'sword',
    'uncommon',
    8,
    [9, 14],
    { strength: 2 },
  ),

  old_axe: createWeapon(
    'old_axe',
    'Стара Сокира',
    'axe',
    'common',
    1,
    [2, 4],
    {},
    'Проста сокира, створена для важкої праці, а не війни.',
  ),
  marauder_axe: createWeapon(
    'marauder_axe',
    'Сокира Мародера',
    'axe',
    'common',
    3,
    [4, 7],
    {},
    'Зношена зброя прикордонних грабіжників.',
  ),
  ashen_cleave: createWeapon(
    'ashen_cleave',
    'Попеляста Січ',
    'axe',
    'common',
    5,
    [6, 10],
    {},
    'Її лезо потемніло від попелу та засохлої крові.',
  ),
  bloody_cleave: createWeapon(
    'bloody_cleave',
    'Кривава Січ',
    'axe',
    'uncommon',
    5,
    [7, 11],
    { strength: 1 },
    'Добре збалансована сокира з глибокими зазубринами.',
  ),
  ruin_axe: createWeapon(
    'ruin_axe',
    'Сокира Руїн',
    'axe',
    'common',
    8,
    [9, 14],
    {},
    'Важка бойова сокира воїнів занепалого ордену.',
  ),
  ash_executioner_axe: createWeapon(
    'ash_executioner_axe',
    'Сокира Попелястого Ката',
    'axe',
    'uncommon',
    8,
    [10, 16],
    { strength: 2 },
    'Масивна сокира ката прикордонної варти.',
  ),
};
