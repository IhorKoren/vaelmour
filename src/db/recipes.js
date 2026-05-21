export const createRecipe = (resultId, materials, goldCost = 0, minLevel = 1) => ({
  resultId,
  materials,
  goldCost,
  minLevel,
});

export const recipesDB = {
  rusty_sword: createRecipe(
    'rusty_sword',
    [
      { id: 'rusty_metal', count: 6 },
      { id: 'brittle_wood', count: 3 },
    ],
    5,
    1,
  ),
  soldier_sword: createRecipe(
    'soldier_sword',
    [
      { id: 'rusty_metal', count: 12 },
      { id: 'brittle_wood', count: 5 },
    ],
    15,
    3,
  ),
  old_axe: createRecipe(
    'old_axe',
    [
      { id: 'rusty_metal', count: 7 },
      { id: 'rough_cloth', count: 3 },
    ],
    6,
    1,
  ),
  marauder_axe: createRecipe(
    'marauder_axe',
    [
      { id: 'rusty_metal', count: 13 },
      { id: 'rough_cloth', count: 5 },
      { id: 'boar_tusk', count: 1 },
    ],
    18,
    3,
  ),
  ashen_blade: createRecipe(
    'ashen_blade',
    [
      { id: 'rusty_metal', count: 18 },
      { id: 'brittle_wood', count: 8 },
      { id: 'wolf_claw', count: 1 },
    ],
    35,
    5,
  ),
  ashen_cleave: createRecipe(
    'ashen_cleave',
    [
      { id: 'rusty_metal', count: 20 },
      { id: 'brittle_wood', count: 8 },
      { id: 'boar_tusk', count: 2 },
    ],
    38,
    5,
  ),
  wooden_shield: createRecipe(
    'wooden_shield',
    [
      { id: 'brittle_wood', count: 8 },
      { id: 'rough_leather', count: 4 },
    ],
    8,
    1,
  ),
  leather_vest: createRecipe(
    'leather_vest',
    [
      { id: 'rough_leather', count: 12 },
      { id: 'rough_cloth', count: 6 },
    ],
    12,
    3,
  ),
  guard_shield: createRecipe(
    'guard_shield',
    [
      { id: 'brittle_wood', count: 10 },
      { id: 'rusty_metal', count: 8 },
    ],
    18,
    3,
  ),
  health_potion: createRecipe(
    'health_potion',
    [
      { id: 'rough_cloth', count: 2 },
      { id: 'boar_tusk', count: 1 },
    ],
    4,
    1,
  ),
  ruin_sword: createRecipe(
    'ruin_sword',
    [
      { id: 'worked_steel', count: 28 },
      { id: 'ash_wood', count: 10 },
      { id: 'ruin_shard', count: 2 },
    ],
    90,
    8,
  ),
  ruin_axe: createRecipe(
    'ruin_axe',
    [
      { id: 'worked_steel', count: 30 },
      { id: 'ash_wood', count: 8 },
      { id: 'ruin_shard', count: 2 },
    ],
    95,
    8,
  ),
  ruin_knight_sword: createRecipe(
    'ruin_knight_sword',
    [
      { id: 'worked_steel', count: 40 },
      { id: 'ash_wood', count: 15 },
      { id: 'ruin_shard', count: 4 },
    ],
    160,
    10,
  ),
};
