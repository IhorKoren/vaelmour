import React, { useCallback, useEffect } from 'react';
import { Activity, ChevronDown, Droplet, Flame, Footprints, Heart, Map, Shield, Swords } from 'lucide-react';

import { EnemyPortrait, HeroPortrait } from './GameArt.jsx';
import { combatArt } from '../assets/art';
import { addXpToProgression, calculateActualDamage, clamp, rollRange } from '../utils/math.js';
import { createQuestState } from '../db/quests.js';
import { telegramHaptic } from '../utils/haptics.js';

const pickWeightedEnemy = (enemyIds, enemiesDB) => {
  const pool = enemyIds.map((id) => enemiesDB[id]).filter(Boolean);
  const totalWeight = pool.reduce((sum, enemy) => sum + (enemy.spawnWeight || 1), 0);
  let roll = Math.random() * totalWeight;

  for (const enemy of pool) {
    roll -= enemy.spawnWeight || 1;
    if (roll <= 0) return enemy;
  }

  return pool[0];
};

const createCombatEnemy = (enemyData) => ({
  ...enemyData,
  hp: enemyData.maxHp,
  rage: 0,
  status: { bleedDuration: 0, bleedDmg: 0 },
});

const DEFEAT_RECOVERY_HP = 1;
const HEALTH_POTION_HEAL_RATIO = 0.3;

const addStackedItem = (inventory, itemId, count, itemsDB) => {
  const itemData = itemsDB[itemId];
  if (!itemData) return inventory;

  const existingIndex = inventory.findIndex((item) => item.id === itemId);
  if (!itemData.stackable || existingIndex === -1) {
    return [...inventory, { id: itemId, count }];
  }

  const next = [...inventory];
  next[existingIndex] = { ...next[existingIndex], count: next[existingIndex].count + count };
  return next;
};

const questMatches = (quest, eventType, targetId) =>
  (quest.type === eventType && quest.targetId === targetId) ||
  (quest.type === 'kill_any' && eventType === 'kill');

const resolveQuestEvents = (quests, questsDB, events) => {
  let nextQuests = quests.map((entry) => ({ claimed: false, ...entry }));
  const rewardQuests = [];
  const unlockedQuestIds = [];
  const knownQuestIds = new Set(nextQuests.map((entry) => entry.id));

  events.forEach((event) => {
    nextQuests = nextQuests.map((entry) => {
      if (entry.completed) return entry;

      const quest = questsDB[entry.id];
      if (!quest || !questMatches(quest, event.type, event.targetId)) return entry;

      const progress = Math.min(quest.targetCount, entry.progress + event.amount);
      const completed = progress >= quest.targetCount;

      if (completed) {
        rewardQuests.push(quest);
        quest.unlocks.forEach((questId) => {
          if (!knownQuestIds.has(questId) && questsDB[questId]) {
            knownQuestIds.add(questId);
            unlockedQuestIds.push(questId);
          }
        });
      }

      return { ...entry, progress, completed, claimed: completed ? true : entry.claimed };
    });
  });

  if (unlockedQuestIds.length > 0) {
    nextQuests = [...nextQuests, ...unlockedQuestIds.map(createQuestState)];
  }

  return { nextQuests, rewardQuests, unlockedQuestIds };
};

export const CombatScreen = ({
  stats,
  currentLocation,
  equipment,
  inventory,
  setInventory,
  setResources,
  progression,
  setProgression,
  playerHp,
  setPlayerHp,
  playerRage,
  setPlayerRage,
  staminaData,
  setStaminaData,
  enemy,
  setEnemy,
  turn,
  setTurn,
  playerStatus,
  setPlayerStatus,
  combatLog,
  setCombatLog,
  quests,
  setQuests,
  bestiary,
  setBestiary,
  learnedSkills,
  skillLoadout,
  locationsDB,
  enemiesDB,
  itemsDB,
  skillsDB,
  questsDB,
}) => {
  const spawnCost = 2;
  const location = locationsDB[currentLocation];
  const potionItem = inventory.find((item) => item.id === 'health_potion');
  const potionCount = potionItem ? potionItem.count : 0;

  const addLog = (type, text) => {
    setCombatLog((prev) => [
      { type, text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
      ...prev,
    ].slice(0, 8));
  };

  const getDefeatRecoveryHp = useCallback(() => DEFEAT_RECOVERY_HP, []);

  const resetAfterDefeat = useCallback((recoveredHp) => {
    setEnemy(null);
    setPlayerStatus({ bleedDuration: 0, bleedDmg: 0 });
    setPlayerRage(0);
    setTurn(1);
    setPlayerHp(recoveredHp);
  }, [setEnemy, setPlayerHp, setPlayerRage, setPlayerStatus, setTurn]);

  useEffect(() => {
    if (!enemy && playerHp <= 0) {
      resetAfterDefeat(getDefeatRecoveryHp());
    }
  }, [enemy, getDefeatRecoveryHp, playerHp, resetAfterDefeat]);

  const grantProgressRewards = (xpReward, goldReward = 0) => {
    const { nextProgression, levelsGained } = addXpToProgression(progression, xpReward);
    setProgression(nextProgression);
    if (goldReward > 0) setResources((prev) => ({ ...prev, gold: prev.gold + goldReward }));

    if (levelsGained > 0) {
      setPlayerHp(stats.maxHp);
      addLog('victory', `Новий рівень: ${nextProgression.level}. +${levelsGained * 3} очок атрибутів, +${levelsGained} очок навичок. HP відновлено.`);
    }
  };

  const markEnemyDiscovered = (enemyData) => {
    setBestiary((prev) => ({
      ...prev,
      [enemyData.id]: {
        discovered: true,
        kills: prev[enemyData.id]?.kills || 0,
        lootFound: prev[enemyData.id]?.lootFound || {},
      },
    }));
  };

  const handleDefeat = (enemySnapshot) => {
    const recoveredHp = getDefeatRecoveryHp();
    resetAfterDefeat(recoveredHp);
    telegramHaptic('error');
    addLog('defeat', `Ви програли бій проти ${enemySnapshot.name}. Герой відступив.`);
  };

  const recoverAfterDefeat = () => {
    const recoveredHp = getDefeatRecoveryHp();
    resetAfterDefeat(recoveredHp);
    addLog('info', `Герой оговтався після поразки. HP: ${recoveredHp}/${stats.maxHp}.`);
  };

  const recordBestiaryKill = (deadEnemy, drops) => {
    setBestiary((prev) => {
      const current = prev[deadEnemy.id] || { discovered: true, kills: 0, lootFound: {} };
      const lootFound = { ...current.lootFound };
      drops.forEach((drop) => {
        lootFound[drop.id] = (lootFound[drop.id] || 0) + drop.count;
      });

      return {
        ...prev,
        [deadEnemy.id]: {
          discovered: true,
          kills: current.kills + 1,
          lootFound,
        },
      };
    });
  };

  const rollLoot = (deadEnemy) => {
    const drops = [];

    deadEnemy.loot?.forEach((loot) => {
      if (Math.random() * 100 > loot.chance) return;
      const count = rollRange(loot.min || 1, loot.max || 1);
      drops.push({ id: loot.id, count });
    });

    return drops;
  };

  const spawnEnemy = () => {
    if (playerHp <= 0) {
      addLog('info', "Ви занадто поранені. Відновіть здоров'я перед боєм.");
      return;
    }

    if (staminaData.current < spawnCost) {
      addLog('info', `Недостатньо витривалості. Потрібно ${spawnCost}.`);
      return;
    }

    const enemyData = pickWeightedEnemy(location.possibleEnemies, enemiesDB);
    if (!enemyData) return;

    telegramHaptic('medium');
    setStaminaData((prev) => ({
      ...prev,
      current: prev.current - spawnCost,
      lastTick: prev.current >= prev.max ? Date.now() : prev.lastTick,
    }));
    setEnemy(createCombatEnemy(enemyData));
    setPlayerRage(0);
    setPlayerStatus({ bleedDuration: 0, bleedDmg: 0 });
    setTurn(1);
    markEnemyDiscovered(enemyData);
    addLog('alert', `На вас напав ${enemyData.name}.`);
  };

  const handleVictory = (deadEnemy) => {
    const goldReward = deadEnemy.level + (deadEnemy.rarity === 'elite' ? 4 : 1);
    const drops = rollLoot(deadEnemy);

    if (drops.length > 0) {
      setInventory((prev) => drops.reduce((next, drop) => addStackedItem(next, drop.id, drop.count, itemsDB), prev));
      drops.forEach((drop) => {
        const itemData = itemsDB[drop.id];
        addLog('info', `Знайдено: ${itemData?.name || drop.id} x${drop.count}.`);
      });
    }

    const questEvents = [
      { type: 'kill', targetId: deadEnemy.id, amount: 1 },
      ...drops.map((drop) => ({ type: 'gather', targetId: drop.id, amount: drop.count })),
    ];
    const { nextQuests, rewardQuests, unlockedQuestIds } = resolveQuestEvents(quests, questsDB, questEvents);
    const questXp = rewardQuests.reduce((sum, quest) => sum + (quest.rewards.xp || 0), 0);
    const questGold = rewardQuests.reduce((sum, quest) => sum + (quest.rewards.gold || 0), 0);

    setQuests(nextQuests);
    recordBestiaryKill(deadEnemy, drops);
    grantProgressRewards(deadEnemy.expReward + questXp, goldReward + questGold);

    rewardQuests.forEach((quest) => addLog('victory', `Квест завершено: ${quest.title}.`));
    unlockedQuestIds.forEach((questId) => addLog('info', `Новий запис у журналі: ${questsDB[questId].title}.`));
    addLog('victory', `Перемога: ${deadEnemy.name}. +${deadEnemy.expReward} XP, +${goldReward} монет.`);
    setEnemy(null);
    setPlayerRage(0);
    telegramHaptic('success');
  };

  const applyPlayerBleed = (status, hpSnapshot) => {
    if (!status.bleedDuration) return { nextStatus: status, nextHp: hpSnapshot };

    const nextHp = Math.max(0, hpSnapshot - status.bleedDmg);
    setPlayerHp(nextHp);
    addLog('damage', `Кровотеча завдає вам ${status.bleedDmg} шкоди.`);

    return {
      nextHp,
      nextStatus: {
      ...status,
      bleedDuration: Math.max(0, status.bleedDuration - 1),
      bleedDmg: status.bleedDuration > 1 ? status.bleedDmg : 0,
      },
    };
  };

  const enemyTurn = (enemySnapshot, statusSnapshot, hpSnapshot = playerHp, options = {}) => {
    let projectedHp = hpSnapshot;
    const bleedResult = applyPlayerBleed(statusSnapshot, projectedHp);
    projectedHp = bleedResult.nextHp;
    let nextStatus = bleedResult.nextStatus;
    setPlayerStatus(nextStatus);

    if (projectedHp <= 0) {
      handleDefeat(enemySnapshot);
      return;
    }

    const enemySkill = enemySnapshot.skills?.length && Math.random() < 0.25 ? enemySnapshot.skills[0] : null;
    const multiplier = enemySkill?.effects?.dmgMultiplier || 1;
    let incomingDamage = calculateActualDamage(
      rollRange(enemySnapshot.minDamage, enemySnapshot.maxDamage) * multiplier,
      stats.armor,
    );

    if (Math.random() * 100 < parseFloat(stats.dodgeChance)) {
      addLog('info', 'Ухилення: ви уникли атаки.');
    } else {
      if (Math.random() * 100 < parseFloat(stats.blockChance)) {
        incomingDamage = Math.max(1, Math.floor(incomingDamage * 0.5));
        addLog('block', 'Блок щитом: вхідну шкоду зменшено на 50%.');
      }
      if (options.defending) {
        incomingDamage = Math.max(1, Math.floor(incomingDamage * 0.5));
        addLog('block', 'Захист: ви приймаєте удар стійкою і зменшуєте шкоду ще на 50%.');
      }

      projectedHp = Math.max(0, projectedHp - incomingDamage);
      setPlayerHp(projectedHp);
      setPlayerRage((prev) => Math.min(stats.maxRage, prev + 5));
      addLog('enemy_damage', `${enemySnapshot.name} завдає ${incomingDamage} шкоди. +5 Rage.`);
      telegramHaptic('heavy');
    }

    const bleed = enemySkill?.effects?.bleed;
    const effectiveBleedChance = bleed ? bleed.chance * Math.max(0, 1 - parseFloat(stats.debuffRes) / 100) : 0;
    if (bleed && Math.random() * 100 < effectiveBleedChance) {
      nextStatus = {
        ...nextStatus,
        bleedDuration: bleed.duration,
        bleedDmg: Math.max(1, Math.floor(incomingDamage * bleed.damageRatio)),
      };
      setPlayerStatus(nextStatus);
      addLog('damage', `${enemySnapshot.name} накладає кровотечу.`);
    }

    setTurn((prev) => prev + 1);

    if (projectedHp <= 0) {
      handleDefeat(enemySnapshot);
    }
  };

  const handleAction = (skillId) => {
    if (!enemy || enemy.hp <= 0 || playerHp <= 0) return;

    if (skillId === 'use_potion') {
      if (potionCount <= 0) return;
      const heal = Math.floor(stats.maxHp * HEALTH_POTION_HEAL_RATIO);
      const healedHp = Math.min(stats.maxHp, playerHp + heal);
      setInventory((prev) =>
        prev
          .map((item) => (item.id === 'health_potion' ? { ...item, count: item.count - 1 } : item))
          .filter((item) => item.count > 0),
      );
      setPlayerHp(healedHp);
      telegramHaptic('light');
      addLog('player', `Випито зілля здоров'я. +${heal} HP.`);
      setTimeout(() => enemyTurn(enemy, playerStatus, healedHp), 500);
      return;
    }

    if (skillId === 'defend') {
      const rageGain = 12;
      setPlayerRage((prev) => Math.min(stats.maxRage, prev + rageGain));
      addLog('block', `Захисна стійка: наступний удар слабший. +${rageGain} Rage.`);
      telegramHaptic('light');
      setTimeout(() => enemyTurn(enemy, playerStatus, playerHp, { defending: true }), 500);
      return;
    }

    if (skillId === 'flee') {
      const fleeChance = clamp(55 + parseFloat(stats.dodgeChance) - enemy.level * 2, 25, 85);
      if (Math.random() * 100 <= fleeChance) {
        setEnemy(null);
        setPlayerStatus({ bleedDuration: 0, bleedDmg: 0 });
        setPlayerRage(0);
        setTurn(1);
        addLog('info', `Втеча вдалася (${Math.round(fleeChance)}%). Герой розірвав дистанцію.`);
        telegramHaptic('warning');
        return;
      }

      addLog('enemy_damage', `Втеча провалилась (${Math.round(fleeChance)}%). Ворог наздоганяє вас.`);
      telegramHaptic('warning');
      setTimeout(() => enemyTurn(enemy, playerStatus, playerHp), 500);
      return;
    }

    const skill = skillsDB[skillId];
    if (!skill) return;
    const playerWeapon = itemsDB[equipment.weapon] || null;
    if (skill.requiresArchetype && playerWeapon?.archetype !== skill.requiresArchetype) {
      addLog('info', `Навичка ${skill.name} потребує іншої зброї.`);
      return;
    }
    if (playerRage < skill.rageCost) {
      addLog('info', 'Недостатньо Rage.');
      return;
    }

    setPlayerRage((prev) => clamp(prev - skill.rageCost + skill.effects.rageGain, 0, stats.maxRage));

    if (skill.effects.healRatio > 0) {
      const heal = Math.max(1, Math.floor(stats.maxHp * skill.effects.healRatio));
      const healedHp = Math.min(stats.maxHp, playerHp + heal);
      setPlayerHp(healedHp);
      addLog('player', `${skill.name}: відновлено ${heal} HP.`);
      setTimeout(() => enemyTurn(enemy, playerStatus, healedHp), 500);
      return;
    }

    const hitChance = clamp(90 + parseFloat(stats.accuracy) + skill.effects.accuracyBonus - enemy.dodgeChance, 15, 98);
    let nextEnemy = { ...enemy, status: { ...(enemy.status || {}) } };

    if (Math.random() * 100 > hitChance) {
      addLog('info', 'Промах: ворог вислизнув з-під удару.');
    } else {
      const isCrit = Math.random() * 100 < parseFloat(stats.critChance) + skill.effects.critChanceBonus;
      const critMult = isCrit ? stats.critDamage / 100 : 1;
      const rawDamage = rollRange(stats.minDamage, stats.maxDamage) * skill.effects.dmgMultiplier * critMult;
      const piercedArmor = Math.max(0, enemy.armor * (1 - skill.effects.armorPierce));
      const finalDamage = calculateActualDamage(rawDamage, piercedArmor);

      nextEnemy.hp = Math.max(0, enemy.hp - finalDamage);
      addLog(
        isCrit ? 'crit' : 'player',
        `${skill.name}${isCrit ? ' - критичний удар' : ''}: ${finalDamage} шкоди.${skill.effects.rageGain ? ` +${skill.effects.rageGain} Rage.` : ''}`,
      );

      const bleed = skill.effects.bleed;
      if (bleed && nextEnemy.hp > 0 && Math.random() * 100 < bleed.chance) {
        nextEnemy.status = {
          bleedDuration: bleed.duration,
          bleedDmg: Math.max(1, Math.floor(finalDamage * bleed.damageRatio)),
        };
        addLog('damage', `${enemy.name} стікає кров'ю.`);
      }
    }

    if (nextEnemy.status?.bleedDuration > 0 && nextEnemy.hp > 0) {
      nextEnemy.hp = Math.max(0, nextEnemy.hp - nextEnemy.status.bleedDmg);
      nextEnemy.status = {
        ...nextEnemy.status,
        bleedDuration: nextEnemy.status.bleedDuration - 1,
      };
      addLog('damage', `Кровотеча завдає ${nextEnemy.status.bleedDmg} шкоди.`);
    }

    setEnemy(nextEnemy);
    if (nextEnemy.hp <= 0) {
      handleVictory(nextEnemy);
      return;
    }

    setTimeout(() => enemyTurn(nextEnemy, playerStatus), 500);
  };

  const playerWeapon = itemsDB[equipment.weapon] || null;
  const activeSkills = (skillLoadout || [])
    .map((skillId) => skillsDB[skillId])
    .filter((skill) => skill && learnedSkills?.includes(skill.id));
  const knownKills = enemy ? bestiary[enemy.id]?.kills || 0 : 0;
  const actionGridClass = 'grid-cols-3';

  return (
    <div className="relative min-h-full overflow-hidden bg-[#11100f] text-[#efe8dc]">
      <img src={combatArt.battlefieldBg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-100 saturate-[1.06] brightness-[1.26] contrast-[1.05]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.06),rgba(9,8,7,0.26)_52%,rgba(7,6,5,0.62)),radial-gradient(circle_at_50%_24%,transparent,rgba(0,0,0,0.22)_74%)]" />

      <div className="relative z-10 space-y-2 p-2.5 pb-3">
        <div className="battle-banner relative min-h-[54px] overflow-visible px-4 py-1.5 text-white shadow-xl">
          <div className="absolute left-2 top-1 z-10 flex h-14 w-14 items-center justify-center rounded-full border-4 border-[#9d8a53] bg-[radial-gradient(circle,#571717,#240909)] text-xl font-black text-[#f4d8a0] shadow-lg">
            {progression.level}
          </div>
          <div className="relative z-10 ml-14 pr-1">
            <div className="truncate text-base font-black uppercase tracking-wide drop-shadow">Герой</div>
            <ProgressBar color="bg-[#2f8b55]" current={Math.floor(playerHp)} max={Math.floor(stats.maxHp)} icon={<Heart size={12} />} compact />
            <ProgressBar color="bg-[#d46b24]" current={Math.floor(playerRage)} max={stats.maxRage} icon={<Flame size={12} />} compact />
          </div>
        </div>

        <div className="flex items-center justify-between rounded border border-white/10 bg-black/35 px-3 py-1.5 text-xs shadow-lg backdrop-blur-sm">
          <div className="min-w-0">
            <div className="truncate font-bold text-[#f5e3c5]">{location?.name}</div>
            <div className="text-[10px] uppercase text-[#c9b899]">Lv {location?.minLevel}-{location?.maxLevel}</div>
          </div>
          <div className="flex items-center gap-2 rounded bg-[#2a2119]/85 px-2 py-1 font-bold text-[#f8d78f]">
            <Map size={13} /> {staminaData.current}
          </div>
        </div>

        <div className="relative overflow-hidden rounded border border-white/10 bg-black/15 p-2 shadow-2xl">
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent" />
          <div className="absolute left-1/2 top-[46%] z-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d9c7a6]/60 bg-[#efe0c3] px-2 py-1 text-xs font-black text-[#3b2d24] shadow-lg">
            VS
          </div>

          <div className="relative z-10 grid grid-cols-[1fr_1fr] gap-2">
            <CombatantPanel
              title="Герой"
              subtitle={`Рівень ${progression.level}`}
              portrait={<HeroPortrait className="h-48 sm:h-56" />}
              hp={playerHp}
              maxHp={stats.maxHp}
              rage={playerRage}
              maxRage={stats.maxRage}
              status={playerStatus}
              variant="battle"
              showVitals={false}
            />

            {enemy ? (
              <CombatantPanel
                title={enemy.name}
                subtitle={`${enemy.rarity} · ${enemy.family} · перемог ${knownKills}`}
                portrait={<EnemyPortrait enemy={enemy} className="h-32 sm:h-40" />}
                hp={enemy.hp}
                maxHp={enemy.maxHp}
                reverse
                enemyStatus={enemy.status}
                variant="battle"
              />
            ) : (
              <div className="flex min-h-[224px] flex-col items-center justify-center rounded border border-dashed border-[#d8c7a7]/45 bg-black/18 p-3 text-center text-sm italic text-[#d7c7ad] backdrop-blur-[1px]">
                <Activity size={30} className="mb-2 opacity-60" />
                Немає ворога
              </div>
            )}
          </div>
        </div>

        <div className="relative h-20 overflow-hidden rounded border border-white/10 bg-[#100d0b]/90 p-2 text-sm shadow-xl backdrop-blur-sm">
          <div className="mb-1 flex items-center justify-between border-b border-white/10 pb-1 font-bold text-[#f5e3c5]">
            Останні події <ChevronDown size={16} />
          </div>
          <div className="space-y-1">
            {combatLog.map((log, index) => (
              <div key={`${log.text}-${index}`} className="flex items-start gap-2">
                <span className="mt-0.5 w-4 shrink-0 text-center text-[10px] font-bold text-[#8b1f1f]">
                  {log.type === 'info' && '•'}
                  {log.type === 'alert' && '!'}
                  {log.type === 'player' && '›'}
                  {log.type === 'crit' && '×'}
                  {log.type === 'block' && '□'}
                  {log.type === 'damage' && '◊'}
                  {log.type === 'enemy_damage' && '‹'}
                  {log.type === 'victory' && '★'}
                  {log.type === 'defeat' && '×'}
                </span>
                <span className={['damage', 'enemy_damage', 'crit', 'defeat'].includes(log.type) ? 'text-[#ffb1a6]' : 'text-[#e7dcc8]'}>
                  {log.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded border border-white/10 bg-[#14100d]/88 p-2 shadow-xl backdrop-blur-sm">
          {enemy && enemy.hp > 0 && playerHp > 0 && (
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-[#f5e3c5]">
              <Swords size={16} /> Ваш хід
            </div>
            <div className="rounded border border-white/10 bg-[#2a2119] px-2 py-1 text-xs font-bold text-[#f8d78f]">Хід {turn}</div>
          </div>
          )}

        {enemy && enemy.hp > 0 && playerHp > 0 ? (
          <div className={`grid ${actionGridClass} gap-2`}>
            <ActionCard
              title={skillsDB.basic_attack.name}
              desc="+10 Rage"
              cost="0"
              icon={skillsDB.basic_attack.icon}
              onClick={() => handleAction('basic_attack')}
              disabled={playerHp <= 0}
            />
            {activeSkills.map((skill) => {
              const wrongWeapon = skill.requiresArchetype && playerWeapon?.archetype !== skill.requiresArchetype;
              return (
              <ActionCard
                key={skill.id}
                title={skill.name}
                desc={wrongWeapon ? 'Потрібна інша зброя' : skill.description}
                cost={`${skill.rageCost} Rage`}
                icon={skill.icon}
                onClick={() => handleAction(skill.id)}
                disabled={wrongWeapon || playerRage < skill.rageCost || playerHp <= 0}
                ready={!wrongWeapon && playerRage >= skill.rageCost}
              />
              );
            })}
            <ActionCard
              title="Зілля"
              desc="+30% HP"
              cost={`${potionCount} шт`}
              icon={<Heart size={20} className="text-red-500" />}
              onClick={() => handleAction('use_potion')}
              disabled={potionCount <= 0 || playerHp >= stats.maxHp || playerHp <= 0}
            />
            <ActionCard
              title="Захист"
              desc="Менше шкоди"
              cost="+12 Rage"
              icon={<Shield size={20} className="text-[#005a9c]" />}
              onClick={() => handleAction('defend')}
              disabled={playerHp <= 0}
              ready
            />
            <ActionCard
              title="Втеча"
              desc="Шанс вирватися"
              cost="ризик"
              icon={<Footprints size={20} className="text-[#5f554b]" />}
              onClick={() => handleAction('flee')}
              disabled={playerHp <= 0}
            />
          </div>
        ) : (
          playerHp <= 0 ? (
            <button
              type="button"
              onClick={recoverAfterDefeat}
              className="flex w-full items-center justify-center gap-2 rounded bg-[#5f554b] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#3f3832]"
            >
              <Heart size={16} /> Оговтатися після поразки
            </button>
          ) : (
            <button
              type="button"
              onClick={spawnEnemy}
              disabled={staminaData.current < spawnCost}
              className={`flex w-full items-center justify-center gap-2 rounded py-3 text-sm font-bold shadow-sm transition ${
                staminaData.current >= spawnCost
                  ? 'ink-cta text-white hover:bg-[#6f1717]'
                  : 'cursor-not-allowed border border-[#7a6e62] bg-[#2b241f] text-[#9b8f82]'
              }`}
            >
              <Map size={16} /> Шукати противника ({spawnCost})
            </button>
          )
        )}
      </div>

      </div>
    </div>
  );
};

const CombatantPanel = ({ title, subtitle, portrait, hp, maxHp, rage, maxRage, status, enemyStatus, reverse = false, variant = 'default', showVitals = true }) => {
  const battle = variant === 'battle';

  return (
    <div className={`space-y-2 ${reverse ? 'text-right' : ''} ${battle ? 'rounded border border-white/10 bg-black/25 p-2 text-[#efe8dc] shadow-xl backdrop-blur-[1px]' : ''}`}>
      <div>
        <div className="truncate font-bold leading-tight">{title}</div>
        <div className={`truncate text-[10px] uppercase ${battle ? 'text-[#d0bea0]' : 'text-[#7a6e62]'}`}>{subtitle}</div>
      </div>
      {portrait}
      {showVitals && <ProgressBar color="bg-[#8b1f1f]" current={Math.floor(hp)} max={Math.floor(maxHp)} icon={<Heart size={12} />} reverse={reverse} />}
      {showVitals && maxRage && (
        <ProgressBar color="bg-[#d46b24]" current={Math.floor(rage)} max={maxRage} icon={<Flame size={12} />} reverse={reverse} />
      )}
      {status?.bleedDuration > 0 && <StatusPill icon={<Droplet size={10} />} text={`Bleed ${status.bleedDuration}`} />}
      {enemyStatus?.bleedDuration > 0 && <StatusPill icon={<Droplet size={10} />} text={`Bleed ${enemyStatus.bleedDuration}`} alignRight />}
    </div>
  );
};

const ProgressBar = ({ current, max, color, icon, reverse = false, compact = false }) => {
  const percent = Math.min(100, Math.max(0, (current / Math.max(1, max)) * 100));

  return (
    <div className={`flex items-center gap-2 ${compact ? 'text-[10px]' : 'text-xs'}`}>
      {!reverse && icon}
      <div className={`brush-bar relative flex-1 overflow-hidden border border-[#b8aa98] bg-[#d2c3ae] ${compact ? 'h-3' : 'h-4'}`}>
        <div className={`h-full ${color} transition-all duration-300 ease-out`} style={{ width: `${percent}%`, float: reverse ? 'right' : 'left' }} />
        <div className={`absolute inset-0 flex items-center justify-center font-bold text-white drop-shadow-md ${compact ? 'text-[9px]' : 'text-[10px]'}`}>
          {Math.floor(current)} / {Math.floor(max)}
        </div>
      </div>
      {reverse && icon}
    </div>
  );
};

const StatusPill = ({ icon, text, alignRight = false }) => (
  <div className={`flex items-center gap-1 text-[9px] font-bold text-red-700 ${alignRight ? 'justify-end' : ''}`}>
    {icon} {text}
  </div>
);

const ActionCard = ({ title, desc, cost, icon, onClick, disabled, ready = false }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`flex h-16 flex-col items-center justify-between rounded border p-1 text-center text-[#efe8dc] transition-all ${
      disabled
        ? 'cursor-not-allowed border-[#5d5249] bg-[#24201d] opacity-50 grayscale'
        : ready
          ? 'border-[#d46b24] bg-[#3a2015] shadow-[0_0_18px_rgba(212,107,36,0.22)] active:scale-95'
          : 'border-[#6e6257] bg-[#211b17] shadow-sm hover:bg-[#2c241f] active:scale-95'
    }`}
  >
    <div className="mt-0.5 flex h-6 w-6 items-center justify-center rounded bg-[#0f0d0b] text-white opacity-90">
      {icon ? React.cloneElement(icon, { size: 15 }) : <Shield size={15} />}
    </div>
    <div className="mt-1 text-[10px] font-bold leading-tight">{title}</div>
    <div className="hidden px-1 text-[9px] leading-tight text-[#b9aa93] min-[390px]:line-clamp-1 min-[390px]:block">{desc}</div>
    <div className="mt-auto mb-0.5 w-full border-t border-white/10 pt-1 text-[9px] font-semibold text-[#f8d78f]">{cost}</div>
  </button>
);
