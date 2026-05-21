import React from 'react';
import { Activity, Shield, User } from 'lucide-react';

const RARITY_PRICE_MULT = { common: 1, uncommon: 3, rare: 8, epic: 25, legendary: 100 };
const makeIcon = (Icon) => React.createElement(Icon, { size: 24 });

const SLOT_ICONS = {
  chest: makeIcon(Shield),
  legs: makeIcon(Shield),
  gloves: makeIcon(User),
  boots: makeIcon(Activity),
  shield: makeIcon(Shield),
};

export const createArmor = (
  id,
  name,
  slot,
  rarity,
  level,
  armor,
  customAttributes = {},
  customStats = {},
  customDesc = null,
) => ({
  id,
  name,
  type: slot,
  rarity,
  level,
  stackable: false,
  attributes: customAttributes,
  stats: { armor, ...customStats },
  art: { type: 'armor', slot },
  sellPrice: Math.floor(6 * level * RARITY_PRICE_MULT[rarity]),
  description: customDesc,
  icon: SLOT_ICONS[slot] || makeIcon(Shield),
});

export const armorDB = {
  wooden_shield: createArmor(
    'wooden_shield',
    "Дерев'яний Щит",
    'shield',
    'common',
    1,
    2,
    {},
    { blockChance: 5 },
    "Простенький щит зі старих дерев'яних дощок.",
  ),
  guard_shield: createArmor('guard_shield', 'Щит Вартового', 'shield', 'common', 3, 4, {}, { blockChance: 7 }, 'Стандартний щит прикордонної варти.'),
  ashen_shield: createArmor('ashen_shield', 'Попелястий Щит', 'shield', 'common', 5, 6, {}, { blockChance: 9 }, 'Потемнілий від часу та запеклих битв щит.'),
  ashguard_shield: createArmor('ashguard_shield', 'Щит Попелястої Варти', 'shield', 'uncommon', 5, 7, { vitality: 1 }, { blockChance: 10 }, 'Добре укріплений щит прикордонних ветеранів.'),
  ruin_shield: createArmor('ruin_shield', 'Щит Руїн', 'shield', 'common', 8, 9, {}, { blockChance: 12 }, 'Важкий щит воїнів занепалого ордену.'),
  ruin_knight_shield: createArmor('ruin_knight_shield', 'Лицарський Щит Руїн', 'shield', 'uncommon', 8, 11, { resolve: 1 }, { blockChance: 14 }, 'Масивний захист лицарів древнього ордену.'),

  worn_doublet: createArmor('worn_doublet', 'Потертий Дублет', 'chest', 'common', 1, 4, {}, {}, 'Тканинний дублет, що ледве захищає від ударів.'),
  leather_vest: createArmor('leather_vest', 'Шкіряний Жилет', 'chest', 'common', 3, 7, {}, {}, 'Легка шкіряна броня мандрівників та мисливців.'),
  ashen_chest: createArmor('ashen_chest', 'Попелястий Нагрудник', 'chest', 'common', 5, 11, {}, {}, 'Посилений нагрудник прикордонної варти.'),
  ashguard_chest: createArmor('ashguard_chest', 'Нагрудник Попелястої Варти', 'chest', 'uncommon', 5, 13, { vitality: 1 }, {}, 'Міцна броня ветеранів прикордоння.'),
  ruin_cuirass: createArmor('ruin_cuirass', 'Кіраса Руїн', 'chest', 'common', 8, 16, {}, {}, 'Важка броня лицарів занепалого ордену.'),
  fallen_knight_cuirass: createArmor('fallen_knight_cuirass', 'Кіраса Падшого Лицаря', 'chest', 'uncommon', 8, 19, { strength: 2 }, {}, 'Важка кіраса зі слідами старих битв.'),

  worn_pants: createArmor('worn_pants', 'Потерті Штани', 'legs', 'common', 1, 2, {}, {}, 'Старі полотняні штани мандрівника.'),
  leather_pants: createArmor('leather_pants', 'Шкіряні Штани', 'legs', 'common', 3, 4, {}, {}, 'Прості шкіряні штани для щоденного виживання.'),
  ashen_legs: createArmor('ashen_legs', 'Попелясті Поножі', 'legs', 'common', 5, 6, {}, {}, 'Посилені поножі прикордонних воїнів.'),
  ashguard_legs: createArmor('ashguard_legs', 'Поножі Попелястої Варти', 'legs', 'uncommon', 5, 7, { vitality: 1 }, {}, 'Добре укріплений захист ніг ветеранів.'),
  ruin_legs: createArmor('ruin_legs', 'Поножі Руїн', 'legs', 'common', 8, 9, {}, {}, 'Важкі поножі лицарів занепалого ордену.'),
  ruin_knight_legs: createArmor('ruin_knight_legs', 'Лицарські Поножі Руїн', 'legs', 'uncommon', 8, 10, { strength: 2 }, {}, 'Масивні металеві поножі древнього ордену.'),

  worn_gloves: createArmor('worn_gloves', 'Потерті Рукавиці', 'gloves', 'common', 1, 1, {}, {}, 'Старі тканинні рукавиці мандрівника.'),
  leather_gloves: createArmor('leather_gloves', 'Шкіряні Рукавиці', 'gloves', 'common', 3, 2, {}, {}, 'Прості рукавиці зі щільної шкіри.'),
  ashen_gloves: createArmor('ashen_gloves', 'Попелясті Рукавиці', 'gloves', 'common', 5, 3, {}, {}, 'Просочені запахом попелу та сталі.'),
  ashguard_gloves: createArmor('ashguard_gloves', 'Рукавиці Попелястої Варти', 'gloves', 'uncommon', 5, 4, { strength: 1 }, {}, 'Рукавиці ветеранів прикордонної варти.'),
  ruin_gloves: createArmor('ruin_gloves', 'Рукавиці Руїн', 'gloves', 'common', 8, 5, {}, {}, 'Посилені бойові рукавиці занепалого ордену.'),
  ruin_executioner_gloves: createArmor('ruin_executioner_gloves', 'Рукавиці Ката Руїн', 'gloves', 'uncommon', 8, 6, { strength: 2 }, {}, 'Важкі металеві рукавиці для нищівних ударів.'),

  worn_boots: createArmor('worn_boots', 'Потерті Черевики', 'boots', 'common', 1, 1, {}, {}, 'Старі дорожні черевики мандрівників.'),
  leather_boots: createArmor('leather_boots', 'Шкіряні Чоботи', 'boots', 'common', 3, 2, {}, {}, 'Легке взуття зі щільної шкіри.'),
  ashen_boots: createArmor('ashen_boots', 'Попелясті Чоботи', 'boots', 'common', 5, 3, {}, {}, 'Чоботи прикордонних мисливців.'),
  ashguard_boots: createArmor('ashguard_boots', 'Чоботи Попелястої Варти', 'boots', 'uncommon', 5, 4, { dexterity: 1 }, {}, 'Міцні чоботи розвідників прикордоння.'),
  ruin_boots: createArmor('ruin_boots', 'Чоботи Руїн', 'boots', 'common', 8, 5, {}, {}, 'Добре укріплене взуття воїнів занепалого ордену.'),
  shadow_tracker_boots: createArmor('shadow_tracker_boots', 'Чоботи Тіньового Слідопита', 'boots', 'uncommon', 8, 6, { dexterity: 2 }, {}, 'Легкі чоботи для тихого пересування.'),
};
