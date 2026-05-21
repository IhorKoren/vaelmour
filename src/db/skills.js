import React from 'react';
import { Axe, Crosshair, Droplet, HeartPulse, Shield, Swords, Target } from 'lucide-react';

const makeIcon = (Icon, props = {}) => React.createElement(Icon, { size: 20, ...props });

export const SKILL_TYPES = {
  ATTACK: 'attack',
  UTILITY: 'utility',
};

export const createSkill = (
  id,
  name,
  type,
  rageCost,
  desc,
  effects,
  icon,
  meta = {},
) => ({
  id,
  name,
  type,
  rageCost,
  description: desc,
  effects: {
    dmgMultiplier: effects.dmgMultiplier || 0,
    rageGain: effects.rageGain || 0,
    bleed: effects.bleed || null,
    healRatio: effects.healRatio || 0,
    accuracyBonus: effects.accuracyBonus || 0,
    critChanceBonus: effects.critChanceBonus || 0,
    armorPierce: effects.armorPierce || 0,
  },
  purchaseCost: meta.purchaseCost || 0,
  skillPointCost: meta.skillPointCost ?? (meta.purchaseCost ? Math.max(1, Math.ceil(meta.purchaseCost / 40)) : 0),
  minLevel: meta.minLevel || 1,
  requiresArchetype: meta.requiresArchetype || null,
  slotType: meta.slotType || 'combat',
  icon: icon || makeIcon(Crosshair),
});

export const skillsDB = {
  basic_attack: createSkill(
    'basic_attack',
    'Базова атака',
    SKILL_TYPES.ATTACK,
    0,
    'Звичайний удар зброєю. Генерує +10 Rage.',
    { dmgMultiplier: 1, rageGain: 10 },
    makeIcon(Crosshair),
    { purchaseCost: 0 },
  ),
  cleave: createSkill(
    'cleave',
    'Розсічення',
    SKILL_TYPES.ATTACK,
    20,
    'Сильний удар мечем. Завдає 125% шкоди від атаки.',
    { dmgMultiplier: 1.25 },
    makeIcon(Swords, { className: 'text-[#8B0000]' }),
    { purchaseCost: 24, minLevel: 1, requiresArchetype: 'sword' },
  ),
  blood_edge: createSkill(
    'blood_edge',
    'Кривавий Рубіж',
    SKILL_TYPES.ATTACK,
    20,
    'Удар сокирою. Завдає 105% шкоди та накладає Bleed на 2 ходи.',
    { dmgMultiplier: 1.05, bleed: { chance: 100, duration: 2, damageRatio: 0.2 } },
    makeIcon(Axe, { className: 'text-red-700' }),
    { purchaseCost: 28, minLevel: 1, requiresArchetype: 'axe' },
  ),
  precise_thrust: createSkill(
    'precise_thrust',
    'Точний випад',
    SKILL_TYPES.ATTACK,
    15,
    'Акуратний удар з +20 Accuracy і +8% Crit Chance.',
    { dmgMultiplier: 0.95, accuracyBonus: 20, critChanceBonus: 8 },
    makeIcon(Target, { className: 'text-[#005A9C]' }),
    { purchaseCost: 42, minLevel: 3 },
  ),
  sunder_guard: createSkill(
    'sunder_guard',
    'Злам захисту',
    SKILL_TYPES.ATTACK,
    30,
    'Важкий удар, який ігнорує 35% броні цілі.',
    { dmgMultiplier: 1.15, armorPierce: 0.35 },
    makeIcon(Shield, { className: 'text-[#7A4A20]' }),
    { purchaseCost: 72, minLevel: 5 },
  ),
  bloodletting: createSkill(
    'bloodletting',
    'Кровопускання',
    SKILL_TYPES.ATTACK,
    35,
    'Ризиковий удар. Завдає 120% шкоди та сильнішу кровотечу.',
    { dmgMultiplier: 1.2, bleed: { chance: 100, duration: 3, damageRatio: 0.18 } },
    makeIcon(Droplet, { className: 'text-red-800' }),
    { purchaseCost: 96, minLevel: 6 },
  ),
  second_wind: createSkill(
    'second_wind',
    'Друге дихання',
    SKILL_TYPES.UTILITY,
    35,
    'Відновлює 25% максимального HP. Не завдає шкоди.',
    { healRatio: 0.25 },
    makeIcon(HeartPulse, { className: 'text-green-700' }),
    { purchaseCost: 90, minLevel: 4 },
  ),
};
