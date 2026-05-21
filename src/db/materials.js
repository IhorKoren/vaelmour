import React from 'react';
import { Activity, Heart, Scroll, Zap } from 'lucide-react';

const makeIcon = (Icon, props = {}) => React.createElement(Icon, { size: 24, ...props });

export const createItem = (id, name, type, rarity, basePrice, limit, iconId, customDesc = null, tier = 1) => {
  const icons = {
    potion: makeIcon(Heart, { className: 'text-red-500' }),
    leather: makeIcon(Scroll, { className: 'text-[#A67C00]' }),
    cloth: makeIcon(Scroll, { className: 'text-sky-700' }),
    wood: React.createElement('div', { className: 'font-bold text-[#7A4A20] text-lg' }, '▥'),
    metal: React.createElement('div', { className: 'font-bold text-[#7A7065] text-lg' }, '⛓'),
    bone: makeIcon(Activity, { className: 'text-gray-400' }),
    magic: makeIcon(Zap, { className: 'text-purple-500' }),
  };

  return {
    id,
    name,
    type,
    rarity,
    tier,
    stackable: true,
    stackLimit: limit,
    art: { type, iconId, tier },
    sellPrice: basePrice,
    description: customDesc,
    icon: icons[iconId] || icons.leather,
  };
};

export const materialsDB = {
  health_potion: createItem('health_potion', "Зілля здоров'я", 'consumable', 'common', 15, 20, 'potion', "Відновлює 30% здоров'я."),

  rough_leather: createItem('rough_leather', 'Груба Шкіра', 'material', 'common', 2, 999, 'leather', 'Tier 1 шкіра для базового спорядження.', 1),
  rough_cloth: createItem('rough_cloth', 'Груба Тканина', 'material', 'common', 2, 999, 'cloth', 'Tier 1 тканина з таборів та бандитів.', 1),
  rusty_metal: createItem('rusty_metal', 'Іржавий Метал', 'material', 'common', 3, 999, 'metal', 'Tier 1 метал для простого кування.', 1),
  brittle_wood: createItem('brittle_wood', 'Тріске Дерево', 'material', 'common', 2, 999, 'wood', 'Tier 1 деревина для руківʼїв і щитів.', 1),
  boar_tusk: createItem('boar_tusk', 'Кабаняче Ікло', 'material', 'rare', 12, 999, 'bone', 'Rare Tier 1 трофей кабанів.', 1),
  wolf_claw: createItem('wolf_claw', 'Вовчий Кіготь', 'material', 'rare', 16, 999, 'bone', 'Rare Tier 1 інгредієнт з вовків.', 1),

  reinforced_leather: createItem('reinforced_leather', 'Посилена Шкіра', 'material', 'common', 6, 999, 'leather', 'Tier 2 шкіра для спорядження 6-10 рівнів.', 2),
  dense_cloth: createItem('dense_cloth', 'Щільна Тканина', 'material', 'common', 6, 999, 'cloth', 'Tier 2 тканина військових локацій.', 2),
  worked_steel: createItem('worked_steel', 'Оброблена Сталь', 'material', 'common', 8, 999, 'metal', 'Tier 2 метал для зброї руїн.', 2),
  ash_wood: createItem('ash_wood', 'Ясеневе Дерево', 'material', 'common', 6, 999, 'wood', 'Tier 2 деревина з пізніх зон.', 2),
  ruin_shard: createItem('ruin_shard', 'Осколок Руїн', 'material', 'rare', 30, 999, 'magic', 'Rare Tier 2 уламок старої сили.', 2),
  predator_fang: createItem('predator_fang', 'Ікло Хижака', 'material', 'rare', 28, 999, 'bone', 'Rare Tier 2 трофей попелястих хижаків.', 2),
  ash_cloth: createItem('ash_cloth', 'Попеляста Тканина', 'material', 'common', 7, 999, 'cloth', 'Тканина, просякнута пилом руїн.', 2),
};
