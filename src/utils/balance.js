import { calculateActualDamage } from './math.js';

export const estimateFight = (playerStats, enemy) => {
  if (!playerStats || !enemy) return null;

  const playerAvgRaw = (playerStats.minDamage + playerStats.maxDamage) / 2;
  const playerAvgDamage = calculateActualDamage(playerAvgRaw, enemy.armor);
  const enemyAvgRaw = (enemy.minDamage + enemy.maxDamage) / 2;
  const enemyAvgDamage = calculateActualDamage(enemyAvgRaw, playerStats.armor);

  const turnsToKill = Math.max(1, Math.ceil(enemy.maxHp / playerAvgDamage));
  const turnsToDie = Math.max(1, Math.ceil(playerStats.maxHp / enemyAvgDamage));
  const danger =
    turnsToDie <= turnsToKill
      ? 'lethal'
      : turnsToDie - turnsToKill <= 2
        ? 'risky'
        : 'stable';

  return {
    playerAvgDamage: +playerAvgDamage.toFixed(1),
    enemyAvgDamage: +enemyAvgDamage.toFixed(1),
    turnsToKill,
    turnsToDie,
    danger,
  };
};

export const estimateLocation = (playerStats, location, enemiesDB) => {
  if (!location) return [];

  return location.possibleEnemies
    .map((enemyId) => enemiesDB[enemyId])
    .filter(Boolean)
    .map((enemy) => ({
      enemyId: enemy.id,
      enemyName: enemy.name,
      rarity: enemy.rarity,
      ...estimateFight(playerStats, enemy),
    }));
};
