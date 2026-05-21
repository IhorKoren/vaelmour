import { useEffect, useState } from 'react';

import { createInitialQuests } from '../src/db/quests.js';
import { BASE_ATTRIBUTES, BASE_HP, HP_PER_VITALITY, getNextXp } from '../src/utils/math.js';

const SAVE_KEY = 'aethelgard_save_v3';

const STARTING_EQUIPMENT = {
  head: null,
  chest: 'worn_doublet',
  legs: 'worn_pants',
  gloves: 'worn_gloves',
  boots: 'worn_boots',
  weapon: 'rusty_sword',
  shield: null,
  ring: null,
};

const STARTING_INVENTORY = [{ id: 'health_potion', count: 5 }];
const STARTING_STATUS = { bleedDuration: 0, bleedDmg: 0 };
const STARTING_BESTIARY = {};
const STARTING_LEARNED_SKILLS = ['basic_attack'];
const STARTING_SKILL_LOADOUT = [null, null];
const STARTING_PROGRESSION = { level: 1, xp: 0, nextXp: getNextXp(1), statPoints: 5, skillPoints: 1 };
const STARTING_PLAYER_HP = BASE_HP + BASE_ATTRIBUTES.vitality * HP_PER_VITALITY;

const loadState = (key, defaultState) => {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (!saved) return defaultState;

    const parsed = JSON.parse(saved);
    return parsed[key] !== undefined ? parsed[key] : defaultState;
  } catch (error) {
    console.error('Save load error', error);
    return defaultState;
  }
};

const normalizeInventory = (inventory) => {
  if (!Array.isArray(inventory)) return STARTING_INVENTORY;

  return inventory;
};

const normalizeCombatLog = (log) => {
  if (!Array.isArray(log)) return [{ type: 'info', text: 'Гру завантажено. Занедбана Стежка чекає.' }];

  return log.map((entry) => ({
    ...entry,
    text: entry.text?.replace(/Герой відступив і відновив \d+ HP\./, 'Герой відступив.'),
  }));
};

const normalizeProgression = (progression) => ({
  ...STARTING_PROGRESSION,
  ...(progression || {}),
  skillPoints: progression?.skillPoints ?? 1,
});

export const useGameState = () => {
  const [attributes, setAttributes] = useState(() => loadState('attributes', BASE_ATTRIBUTES));
  const [inventory, setInventory] = useState(() => normalizeInventory(loadState('inventory', STARTING_INVENTORY)));
  const [equipment, setEquipment] = useState(() => loadState('equipment', STARTING_EQUIPMENT));
  const [progression, setProgression] = useState(() =>
    normalizeProgression(loadState('progression', STARTING_PROGRESSION)),
  );
  const [resources, setResources] = useState(() => loadState('resources', { gold: 0, gems: 0 }));
  const [staminaData, setStaminaData] = useState(() =>
    loadState('staminaData', {
      current: 100,
      max: 100,
      lastTick: Date.now(),
      adsWatchedToday: 0,
      lastAdDate: new Date().toDateString(),
    }),
  );
  const [currentLocation, setCurrentLocation] = useState(() => loadState('currentLocation', 'abandoned_path'));
  const [turn, setTurn] = useState(() => loadState('turn', 1));
  const [playerStatus, setPlayerStatus] = useState(() => loadState('playerStatus', STARTING_STATUS));
  const [combatLog, setCombatLog] = useState(() =>
    normalizeCombatLog(loadState('combatLog', [{ type: 'info', text: 'Гру завантажено. Занедбана Стежка чекає.' }])),
  );
  const [playerHp, setPlayerHp] = useState(() => loadState('playerHp', STARTING_PLAYER_HP));
  const [playerRage, setPlayerRage] = useState(() => loadState('playerRage', 0));
  const [enemy, setEnemy] = useState(() => loadState('enemy', null));
  const [quests, setQuests] = useState(() => loadState('quests', createInitialQuests()));
  const [bestiary, setBestiary] = useState(() => loadState('bestiary', STARTING_BESTIARY));
  const [learnedSkills, setLearnedSkills] = useState(() => loadState('learnedSkills', STARTING_LEARNED_SKILLS));
  const [skillLoadout, setSkillLoadout] = useState(() => loadState('skillLoadout', STARTING_SKILL_LOADOUT));

  useEffect(() => {
    const saveData = {
      attributes,
      inventory,
      equipment,
      progression,
      resources,
      staminaData,
      currentLocation,
      turn,
      playerStatus,
      combatLog,
      playerHp,
      playerRage,
      enemy,
      quests,
      bestiary,
      learnedSkills,
      skillLoadout,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  }, [
    attributes,
    inventory,
    equipment,
    progression,
    resources,
    staminaData,
    currentLocation,
    turn,
    playerStatus,
    combatLog,
    playerHp,
    playerRage,
    enemy,
    quests,
    bestiary,
    learnedSkills,
    skillLoadout,
  ]);

  const resetGame = (maxHp = STARTING_PLAYER_HP) => {
    localStorage.removeItem(SAVE_KEY);
    setAttributes(BASE_ATTRIBUTES);
    setInventory(STARTING_INVENTORY);
    setEquipment(STARTING_EQUIPMENT);
    setProgression(STARTING_PROGRESSION);
    setResources({ gold: 0, gems: 0 });
    setStaminaData({
      current: 100,
      max: 100,
      lastTick: Date.now(),
      adsWatchedToday: 0,
      lastAdDate: new Date().toDateString(),
    });
    setCurrentLocation('abandoned_path');
    setTurn(1);
    setPlayerStatus(STARTING_STATUS);
    setEnemy(null);
    setPlayerHp(maxHp);
    setPlayerRage(0);
    setQuests(createInitialQuests());
    setBestiary(STARTING_BESTIARY);
    setLearnedSkills(STARTING_LEARNED_SKILLS);
    setSkillLoadout(STARTING_SKILL_LOADOUT);
    setCombatLog([{ type: 'info', text: 'Прогрес було скинуто. Гра почалася з нуля.' }]);
  };

  return {
    attributes,
    setAttributes,
    inventory,
    setInventory,
    equipment,
    setEquipment,
    progression,
    setProgression,
    resources,
    setResources,
    staminaData,
    setStaminaData,
    currentLocation,
    setCurrentLocation,
    turn,
    setTurn,
    playerStatus,
    setPlayerStatus,
    combatLog,
    setCombatLog,
    playerHp,
    setPlayerHp,
    playerRage,
    setPlayerRage,
    enemy,
    setEnemy,
    quests,
    setQuests,
    bestiary,
    setBestiary,
    learnedSkills,
    setLearnedSkills,
    skillLoadout,
    setSkillLoadout,
    resetGame,
  };
};
