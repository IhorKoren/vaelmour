export const locationUnlocks = {
  abandoned_path: { minLevel: 1 },
  abandoned_camp: { minLevel: 1 },
  wet_fields: {
    minLevel: 2,
    kills: { old_tuskcutter: 1 },
    hint: 'Переможіть Старого Іклоріза на Занедбаній Стежці.',
  },
  outpost_ruins: {
    minLevel: 3,
    kills: { camp_cutthroat: 1 },
    hint: 'Зачистіть Покинутий Табір від Табірного Головоріза.',
  },
  ashen_border: {
    minLevel: 5,
    kills: { deserter_leader: 1 },
    hint: 'Зламайте ватажка дезертирів у Руїнах Форпосту.',
  },
  burned_outpost: {
    minLevel: 5,
    kills: { deserter_leader: 1 },
    hint: 'Доведіть, що можете вижити проти організованих людей.',
  },
  fallen_ruins: {
    minLevel: 7,
    kills: { ash_knight: 1 },
    hint: 'Переможіть Лицаря Попелу на Спаленій Заставі.',
  },
  iron_quarry: {
    minLevel: 7,
    kills: { ash_alpha: 1 },
    hint: 'Здолайте Альфу Попелу на Попелястому Кордоні.',
  },
};

export const upgradePaths = {
  rusty_sword: {
    resultId: 'soldier_sword',
    minLevel: 2,
    goldCost: 18,
    materials: [
      { id: 'rusty_metal', count: 8 },
      { id: 'brittle_wood', count: 3 },
    ],
  },
  old_axe: {
    resultId: 'marauder_axe',
    minLevel: 2,
    goldCost: 18,
    materials: [
      { id: 'rusty_metal', count: 8 },
      { id: 'rough_cloth', count: 3 },
    ],
  },
  soldier_sword: {
    resultId: 'ashen_blade',
    minLevel: 5,
    goldCost: 42,
    materials: [
      { id: 'rusty_metal', count: 14 },
      { id: 'wolf_claw', count: 1 },
    ],
  },
  marauder_axe: {
    resultId: 'ashen_cleave',
    minLevel: 5,
    goldCost: 42,
    materials: [
      { id: 'rusty_metal', count: 14 },
      { id: 'boar_tusk', count: 1 },
    ],
  },
  ashen_blade: {
    resultId: 'ashguard_blade',
    minLevel: 6,
    goldCost: 75,
    materials: [
      { id: 'worked_steel', count: 8 },
      { id: 'predator_fang', count: 1 },
    ],
  },
  ashen_cleave: {
    resultId: 'bloody_cleave',
    minLevel: 6,
    goldCost: 75,
    materials: [
      { id: 'worked_steel', count: 8 },
      { id: 'predator_fang', count: 1 },
    ],
  },
  ruin_sword: {
    resultId: 'ruin_knight_sword',
    minLevel: 9,
    goldCost: 155,
    materials: [
      { id: 'worked_steel', count: 18 },
      { id: 'ruin_shard', count: 2 },
    ],
  },
  ruin_axe: {
    resultId: 'ash_executioner_axe',
    minLevel: 9,
    goldCost: 155,
    materials: [
      { id: 'worked_steel', count: 18 },
      { id: 'ruin_shard', count: 2 },
    ],
  },
  wooden_shield: {
    resultId: 'guard_shield',
    minLevel: 3,
    goldCost: 20,
    materials: [
      { id: 'brittle_wood', count: 6 },
      { id: 'rusty_metal', count: 4 },
    ],
  },
  guard_shield: {
    resultId: 'ashen_shield',
    minLevel: 5,
    goldCost: 46,
    materials: [
      { id: 'worked_steel', count: 5 },
      { id: 'dense_cloth', count: 4 },
    ],
  },
};

export const vendorStock = [
  { id: 'health_potion', count: 1, price: 18, stock: 20, minLevel: 1 },
  { id: 'wooden_shield', count: 1, price: 30, stock: 1, minLevel: 1 },
  { id: 'old_axe', count: 1, price: 38, stock: 1, minLevel: 1 },
  { id: 'brittle_wood', count: 5, price: 18, stock: 6, minLevel: 1 },
  { id: 'rough_cloth', count: 5, price: 18, stock: 6, minLevel: 1 },
  { id: 'rusty_metal', count: 5, price: 24, stock: 6, minLevel: 1 },
  { id: 'worked_steel', count: 3, price: 42, stock: 4, minLevel: 5 },
  { id: 'dense_cloth', count: 3, price: 34, stock: 4, minLevel: 5 },
];

export const getKillCount = (bestiary = {}, enemyId) => bestiary[enemyId]?.kills || 0;

export const getLocationLock = (locationId, progression = {}, bestiary = {}) => {
  const unlock = locationUnlocks[locationId] || { minLevel: 1 };
  const missing = [];

  if ((progression.level || 1) < unlock.minLevel) {
    missing.push(`Потрібен ${unlock.minLevel} рівень`);
  }

  Object.entries(unlock.kills || {}).forEach(([enemyId, count]) => {
    const current = getKillCount(bestiary, enemyId);
    if (current < count) {
      missing.push(`Елітна перемога ${current}/${count}`);
    }
  });

  return {
    unlocked: missing.length === 0,
    missing,
    hint: unlock.hint,
  };
};
