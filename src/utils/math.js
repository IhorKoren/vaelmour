export const BASE_ATTRIBUTES = {
  strength: 5,
  dexterity: 5,
  vitality: 5,
  resolve: 5,
};

export const MAX_RAGE = 100;
export const BASE_CRIT_DAMAGE = 150;
export const BASE_HP = 100;
export const ATTACK_POWER_PER_STRENGTH = 2;
export const DAMAGE_PER_ATTACK_POWER = 0.1;
export const HP_PER_VITALITY = 5;

export const getNextXp = (level) => Math.floor(60 * Math.pow(level, 1.6));

export const normalizeAttributes = (attributes = {}) => ({
  strength: attributes.strength ?? 5,
  dexterity: attributes.dexterity ?? 5,
  vitality: attributes.vitality ?? 5,
  resolve: attributes.resolve ?? attributes.willpower ?? 5,
});

export const calculateDamageReduction = (armor) => Math.max(0, armor / (armor + 100));

export const calculateActualDamage = (incomingDamage, targetArmor) => {
  const dr = calculateDamageReduction(targetArmor);
  return Math.max(1, Math.floor(incomingDamage * (1 - dr)));
};

export const rollRange = (min, max) => {
  const low = Math.ceil(min);
  const high = Math.floor(max);
  return Math.floor(Math.random() * (high - low + 1)) + low;
};

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const addXpToProgression = (progression, xpGain) => {
  let xp = progression.xp + xpGain;
  let level = progression.level;
  let nextXp = progression.nextXp || getNextXp(level);
  let statPoints = progression.statPoints;
  let skillPoints = progression.skillPoints ?? 1;
  let levelsGained = 0;

  while (xp >= nextXp) {
    xp -= nextXp;
    level += 1;
    levelsGained += 1;
    statPoints += 3;
    skillPoints += 1;
    nextXp = getNextXp(level);
  }

  return {
    nextProgression: { level, xp, nextXp, statPoints, skillPoints },
    levelsGained,
  };
};

export const calculateCharacterStats = (baseAttr, equipment = {}, itemsDB = {}) => {
  const totalAttr = normalizeAttributes(baseAttr);

  Object.values(equipment).forEach((itemId) => {
    if (!itemId) return;
    const item = itemsDB[itemId];
    if (!item?.attributes) return;

    totalAttr.strength += item.attributes.strength || 0;
    totalAttr.dexterity += item.attributes.dexterity || 0;
    totalAttr.vitality += item.attributes.vitality || 0;
    totalAttr.resolve += item.attributes.resolve || item.attributes.willpower || 0;
  });

  let weaponMin = 0;
  let weaponMax = 0;
  let armor = totalAttr.vitality;
  let maxHp = BASE_HP + totalAttr.vitality * HP_PER_VITALITY;
  let blockChance = 0;
  let critDamage = BASE_CRIT_DAMAGE;
  let bonusCritChance = 0;
  let bonusAccuracy = 0;
  let bonusDodgeChance = 0;
  let bonusHpRegen = 0;
  let bonusDebuffRes = 0;

  Object.values(equipment).forEach((itemId) => {
    if (!itemId) return;
    const item = itemsDB[itemId];
    if (!item?.stats) return;

    weaponMin += item.stats.minPhysAtk || 0;
    weaponMax += item.stats.maxPhysAtk || item.stats.physAtk || 0;
    armor += item.stats.armor || 0;
    maxHp += item.stats.maxHp || 0;
    blockChance += item.stats.blockChance || 0;
    critDamage += item.stats.critDamage || 0;
    bonusCritChance += item.stats.critChance || 0;
    bonusAccuracy += item.stats.accuracy || 0;
    bonusDodgeChance += item.stats.dodgeChance || 0;
    bonusHpRegen += item.stats.hpRegen || 0;
    bonusDebuffRes += item.stats.debuffRes || 0;
  });

  const physAtk = totalAttr.strength * ATTACK_POWER_PER_STRENGTH;
  const attackPowerDamage = physAtk * DAMAGE_PER_ATTACK_POWER;
  const accuracy = totalAttr.dexterity + bonusAccuracy;
  const dodgeChance = totalAttr.dexterity * 0.3 + bonusDodgeChance;
  const critChance = totalAttr.dexterity * 0.2 + bonusCritChance;
  const hpRegen = totalAttr.vitality * 0.1 + bonusHpRegen;
  const debuffRes = totalAttr.resolve + bonusDebuffRes;
  const damageReduction = calculateDamageReduction(armor);

  return {
    totalAttr,
    physAtk: Math.floor(physAtk),
    minDamage: Math.max(1, Math.round(weaponMin + attackPowerDamage)),
    maxDamage: Math.max(1, Math.round(Math.max(weaponMin, weaponMax) + attackPowerDamage)),
    accuracy: accuracy.toFixed(1),
    critChance: critChance.toFixed(1),
    critDamage,
    dodgeChance: dodgeChance.toFixed(1),
    maxHp: Math.floor(maxHp),
    armor: Math.floor(armor),
    hpRegen: hpRegen.toFixed(1),
    debuffRes: debuffRes.toFixed(1),
    damageReduction: (damageReduction * 100).toFixed(1),
    blockChance: blockChance.toFixed(1),
    maxRage: MAX_RAGE,
  };
};
