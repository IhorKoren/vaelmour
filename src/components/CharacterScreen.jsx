import { cloneElement, useState } from 'react';
import { Check, CirclePlus, Lock, Sparkles, Swords, X } from 'lucide-react';

import { HeroPortrait, ItemArt, SlotGlyph } from './GameArt.jsx';

const ATTRIBUTE_LABELS = {
  strength: 'Сила',
  dexterity: 'Спритність',
  vitality: 'Витривалість',
  resolve: 'Рішучість',
};

const ATTRIBUTE_HELP = {
  strength: 'Кожна Сила дає +2 Attack Power.',
  dexterity: 'Кожна Спритність дає +1 Accuracy, +0.3% ухилення і +0.2% критичного шансу.',
  vitality: 'Кожна Витривалість дає +5 HP, +1 броні та +0.1 HP/5с поза боєм.',
  resolve: 'Кожна Рішучість дає +1% опору кровотечі та іншим негативним ефектам.',
};

const EQUIP_SLOTS = [
  ['head', 'Голова'],
  ['chest', 'Тіло'],
  ['legs', 'Ноги'],
  ['boots', 'Взуття'],
  ['weapon', 'Зброя'],
  ['shield', 'Щит'],
  ['gloves', 'Руки'],
  ['ring', 'Перстень'],
];

export const CharacterScreen = ({
  stats,
  baseAttributes,
  setAttributes,
  equipment,
  progression,
  setProgression,
  itemsDB,
  skillsDB,
  learnedSkills,
  setLearnedSkills,
  skillLoadout,
  setSkillLoadout,
}) => {
  const [charTab, setCharTab] = useState('person');
  const [selectedEquipmentSlot, setSelectedEquipmentSlot] = useState('weapon');
  const [selectedAttribute, setSelectedAttribute] = useState('strength');
  const weapon = itemsDB[equipment.weapon];
  const selectedSlotMeta = EQUIP_SLOTS.find(([slot]) => slot === selectedEquipmentSlot) || EQUIP_SLOTS[0];
  const selectedEquipmentItem = itemsDB[equipment[selectedEquipmentSlot]];

  const handleAddStat = (statName) => {
    if (progression.statPoints <= 0) return;
    setAttributes((prev) => ({ ...prev, [statName]: prev[statName] + 1 }));
    setProgression((prev) => ({ ...prev, statPoints: prev.statPoints - 1 }));
  };

  const handleBuySkill = (skillId) => {
    const skill = skillsDB[skillId];
    if (!skill || learnedSkills.includes(skillId)) return;
    if (progression.level < skill.minLevel || (progression.skillPoints || 0) < skill.skillPointCost) return;

    setProgression((prev) => ({ ...prev, skillPoints: Math.max(0, (prev.skillPoints || 0) - skill.skillPointCost) }));
    setLearnedSkills((prev) => [...prev, skillId]);
  };

  const handleEquipSkill = (skillId, slotIndex = null) => {
    if (!learnedSkills.includes(skillId) || skillId === 'basic_attack') return;

    setSkillLoadout((prev) => {
      const next = [...prev];
      const existing = next.indexOf(skillId);
      if (existing !== -1) {
        next[existing] = null;
        return next;
      }

      const targetIndex = slotIndex ?? next.findIndex((id) => !id);
      next[targetIndex === -1 ? 0 : targetIndex] = skillId;
      return next;
    });
  };

  const clearSlot = (slotIndex) => {
    setSkillLoadout((prev) => prev.map((id, index) => (index === slotIndex ? null : id)));
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex justify-around border-b border-[#cbbba6] bg-[#efe4d1] text-xs font-bold">
        <TabButton label="Персонаж" active={charTab === 'person'} onClick={() => setCharTab('person')} />
        <TabButton label="Параметри" active={charTab === 'params'} onClick={() => setCharTab('params')} />
        <TabButton label="Навички" active={charTab === 'skills'} onClick={() => setCharTab('skills')} />
      </div>

      <div className="space-y-4 p-4 pb-40">
        {charTab === 'person' && (
          <>
            <div className="rounded border border-[#cbbba6] bg-[#efe4d1] p-4 text-center shadow-inner">
              <div className="grid grid-cols-[44px_1fr_44px] items-start gap-3">
                <div className="space-y-2">
                  {EQUIP_SLOTS.slice(0, 4).map(([slot, label]) => (
                    <EquipSlot
                      key={slot}
                      label={label}
                      item={itemsDB[equipment[slot]]}
                      active={selectedEquipmentSlot === slot}
                      onClick={() => setSelectedEquipmentSlot(slot)}
                    />
                  ))}
                </div>
                <HeroPortrait className="mx-auto h-56 w-40" />
                <div className="space-y-2">
                  {EQUIP_SLOTS.slice(4).map(([slot, label]) => (
                    <EquipSlot
                      key={slot}
                      label={label}
                      item={itemsDB[equipment[slot]]}
                      active={selectedEquipmentSlot === slot}
                      onClick={() => setSelectedEquipmentSlot(slot)}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-3 text-sm font-bold text-[#6e6257]">Бойова сила</div>
              <div className="flex items-center justify-center gap-2 text-2xl text-[#8b1f1f]">
                <Swords size={20} /> {stats.minDamage}-{stats.maxDamage}
              </div>
            </div>

            <EquipmentInspectPanel label={selectedSlotMeta[1]} item={selectedEquipmentItem} />

            <div className="rounded border border-[#cbbba6] bg-[#efe4d1] p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between border-b border-[#cbbba6] pb-2">
                <h3 className="font-bold">Атрибути</h3>
                <div className="text-xs font-bold text-[#005a9c]">Очок: {progression.statPoints}</div>
              </div>
              <div className="space-y-2 text-sm">
                {Object.entries(ATTRIBUTE_LABELS).map(([key, label]) => (
                  <AttributeRow
                    key={key}
                    label={label}
                    base={baseAttributes[key]}
                    total={stats.totalAttr[key]}
                    help={ATTRIBUTE_HELP[key]}
                    selected={selectedAttribute === key}
                    onSelect={() => setSelectedAttribute((prev) => (prev === key ? null : key))}
                    onAdd={() => handleAddStat(key)}
                    canAdd={progression.statPoints > 0}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {charTab === 'params' && (
          <div className="space-y-4">
            <StatPanel title="Наступ" tone="text-[#8b1f1f]">
              <StatRow label="Фінальна шкода" value={`${stats.minDamage}-${stats.maxDamage}`} />
              <StatRow label="Attack Power" value={stats.physAtk} />
              <StatRow label="Accuracy" value={stats.accuracy} />
              <StatRow label="Critical Chance" value={`${stats.critChance}%`} />
              <StatRow label="Critical Damage" value={`${stats.critDamage}%`} />
            </StatPanel>
            <StatPanel title="Захист" tone="text-[#005a9c]">
              <StatRow label="Max HP" value={stats.maxHp} />
              <StatRow label="Armor" value={stats.armor} />
              <StatRow label="Damage Reduction" value={`${stats.damageReduction}%`} />
              <StatRow label="Dodge Chance" value={`${stats.dodgeChance}%`} />
              <StatRow label="Block Chance" value={`${stats.blockChance}%`} />
            </StatPanel>
            <StatPanel title="Опір" tone="text-[#5f554b]">
              <StatRow label="HP Regen поза боєм" value={`${stats.hpRegen}/5с`} />
              <StatRow label="Debuff Resistance" value={`${stats.debuffRes}%`} />
            </StatPanel>
          </div>
        )}

        {charTab === 'skills' && (
          <div className="space-y-4">
            <div className="rounded border border-[#cbbba6] bg-[#efe4d1] p-3 shadow-sm">
              <div className="mb-2 flex items-center justify-between border-b border-[#cbbba6] pb-2">
                <div className="font-bold">Панель бою</div>
                <div className="flex items-center gap-1 text-xs font-bold text-[#7a4cc2]">
                  <Sparkles size={13} /> {progression.skillPoints || 0}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {skillLoadout.map((skillId, index) => {
                  const skill = skillsDB[skillId];
                  return (
                    <div key={`slot-${index}`} className="rounded border border-[#d8c8b2] bg-[#f5efe3] p-2">
                      <div className="mb-1 text-[10px] font-bold uppercase text-[#7a6e62]">Слот {index + 1}</div>
                      {skill ? (
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold">{skill.name}</div>
                            <div className="text-[10px] text-[#8b1f1f]">{skill.rageCost} Rage</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => clearSlot(index)}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#cbbba6] bg-[#efe4d1] text-[#8b1f1f]"
                            aria-label="Зняти навичку"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex h-12 items-center justify-center gap-2 rounded border border-dashed border-[#b8aa98] bg-[#efe4d1]/60 text-xs italic text-[#7a6e62]">
                          <CirclePlus size={15} /> Порожньо
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              {Object.values(skillsDB)
                .filter((skill) => skill.id !== 'basic_attack')
                .map((skill) => (
                  <SkillCard
                    key={skill.id}
                    skill={skill}
                    learned={learnedSkills.includes(skill.id)}
                    equippedIndex={skillLoadout.indexOf(skill.id)}
                    canBuy={progression.level >= skill.minLevel && (progression.skillPoints || 0) >= skill.skillPointCost}
                    currentWeapon={weapon}
                    onBuy={() => handleBuySkill(skill.id)}
                    onEquip={() => handleEquipSkill(skill.id)}
                  />
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const TabButton = ({ label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`border-b-2 p-3 ${active ? 'border-[#8b1f1f] text-[#8b1f1f]' : 'border-transparent text-[#7a6e62]'}`}
  >
    {label}
  </button>
);

const SkillCard = ({ skill, learned, equippedIndex, canBuy, currentWeapon, onBuy, onEquip }) => {
  const weaponOk = !skill.requiresArchetype || currentWeapon?.archetype === skill.requiresArchetype;

  return (
    <div className="rounded border border-[#cbbba6] bg-[#efe4d1] p-3 shadow-sm">
      <div className="flex gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded border border-[#cbbba6] bg-[#332d27] text-white">
          {cloneElement(skill.icon, { size: 23 })}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-bold leading-tight">{skill.name}</div>
              <div className="text-[10px] uppercase text-[#7a6e62]">
                Lv {skill.minLevel} · {skill.rageCost} Rage
                {skill.requiresArchetype && ` · ${skill.requiresArchetype}`}
              </div>
            </div>
            {learned && <Check size={16} className="shrink-0 text-green-700" />}
          </div>
          <div className="mt-1 text-xs text-[#5f554b]">{skill.description}</div>
        </div>
      </div>

      {!weaponOk && learned && (
        <div className="mt-2 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-900">
          Для повного використання потрібна інша зброя.
        </div>
      )}

      <div className="mt-3 flex gap-2">
        {learned ? (
          <button
            type="button"
            onClick={onEquip}
            className={`flex-1 rounded py-2 text-xs font-bold shadow-sm transition active:scale-95 ${
              equippedIndex >= 0
                ? 'border border-[#8b1f1f] bg-[#f5efe3] text-[#8b1f1f]'
                : 'bg-[#8b1f1f] text-white hover:bg-[#6f1717]'
            }`}
          >
            {equippedIndex >= 0 ? `Зняти зі слота ${equippedIndex + 1}` : 'Поставити на панель'}
          </button>
        ) : (
          <button
            type="button"
            onClick={onBuy}
            disabled={!canBuy}
            className={`flex flex-1 items-center justify-center gap-2 rounded py-2 text-xs font-bold shadow-sm transition ${
              canBuy
                ? 'bg-[#8b1f1f] text-white hover:bg-[#6f1717] active:scale-95'
                : 'cursor-not-allowed border border-[#cbbba6] bg-[#d8c8b2] text-[#8f8276]'
            }`}
          >
            {canBuy ? <Sparkles size={13} /> : <Lock size={13} />} Вивчити за {skill.skillPointCost}
          </button>
        )}
      </div>
    </div>
  );
};

const EquipmentInspectPanel = ({ label, item }) => (
  <div className="rounded border border-[#cbbba6] bg-[#efe4d1] p-3 shadow-sm">
    <div className="mb-2 flex items-center justify-between border-b border-[#cbbba6] pb-2">
      <div className="text-sm font-bold text-[#332d27]">Спорядження</div>
      <div className="text-[10px] font-bold uppercase text-[#7a6e62]">{label}</div>
    </div>
    {item ? (
      <div className="flex gap-3">
        <ItemArt item={item} className="h-14 w-14 shrink-0" iconSize={28} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold">{item.name}</div>
          <div className="mb-2 text-[10px] uppercase text-[#7a6e62]">
            {item.type} {item.level && `· Lv ${item.level}`}
          </div>
          <EquipmentStatList item={item} />
          {item.description && (
            <div className="mt-2 border-t border-[#cbbba6] pt-1 text-[10px] italic text-[#7a6e62]">
              {item.description}
            </div>
          )}
        </div>
      </div>
    ) : (
      <div className="rounded border border-dashed border-[#b8aa98] bg-[#f5efe3] px-3 py-4 text-center text-xs italic text-[#7a6e62]">
        Слот порожній
      </div>
    )}
  </div>
);

const EquipmentStatList = ({ item }) => {
  const rows = [
    item.stats?.minPhysAtk && ['Шкода', `${item.stats.minPhysAtk}-${item.stats.maxPhysAtk}`, 'text-[#8b1f1f]'],
    item.stats?.armor && ['Броня', `+${item.stats.armor}`, 'text-[#005a9c]'],
    item.stats?.blockChance && ['Блок', `+${item.stats.blockChance}%`, 'text-[#005a9c]'],
    item.stats?.maxHp && ["Здоров'я", `+${item.stats.maxHp}`, 'text-green-700'],
    item.attributes?.strength && ['Сила', `+${item.attributes.strength}`, 'text-purple-700'],
    item.attributes?.dexterity && ['Спритність', `+${item.attributes.dexterity}`, 'text-purple-700'],
    item.attributes?.vitality && ['Витривалість', `+${item.attributes.vitality}`, 'text-purple-700'],
    item.attributes?.resolve && ['Рішучість', `+${item.attributes.resolve}`, 'text-purple-700'],
  ].filter(Boolean);

  if (!rows.length) {
    return <div className="text-xs text-[#7a6e62]">Предмет не дає бойових бонусів.</div>;
  }

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
      {rows.map(([label, value, tone]) => (
        <div key={label} className="flex justify-between gap-2 text-[#5f554b]">
          <span>{label}</span>
          <span className={`font-bold ${tone}`}>{value}</span>
        </div>
      ))}
    </div>
  );
};

const EquipSlot = ({ item, label, active, onClick }) => (
  <button
    type="button"
    title={label}
    onClick={onClick}
    className={`relative block rounded transition hover:brightness-110 active:scale-95 ${
      active ? 'ring-2 ring-[#8b1f1f] ring-offset-1 ring-offset-[#efe4d1]' : ''
    }`}
  >
    {item ? (
      <ItemArt item={item} className="h-11 w-11" iconSize={20} />
    ) : (
      <div className="flex h-11 w-11 items-center justify-center rounded border border-[#cbbba6] bg-[#d8c8b2] text-[#9b8f82] opacity-80 shadow-sm">
        <SlotGlyph slot={labelToSlot(label)} size={23} />
      </div>
    )}
    {item?.level && (
      <div className="absolute -bottom-1 -right-1 rounded border border-[#b8aa98] bg-[#d8c8b2] px-1 text-[8px] font-bold text-[#332d27]">
        Lv{item.level}
      </div>
    )}
  </button>
);

const labelToSlot = (label) => EQUIP_SLOTS.find(([, slotLabel]) => slotLabel === label)?.[0] || 'chest';

const AttributeRow = ({ label, base, total, help, selected, onSelect, onAdd, canAdd }) => {
  const bonus = total - base;

  return (
    <div className="rounded border border-[#d8c8b2] bg-[#f5efe3]/60 px-2 py-1.5">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onSelect} className="text-left font-bold text-[#5f554b] underline-offset-2 hover:underline">
          {label}
        </button>
        <div className="flex items-center gap-2">
          <span className="font-bold">
            {base}
            {bonus > 0 && <span className="ml-1 text-xs text-green-700">(+{bonus})</span>}
          </span>
          <button
            type="button"
            onClick={onAdd}
            disabled={!canAdd}
            className={`flex h-6 w-6 items-center justify-center rounded border text-xs font-bold transition ${
              canAdd
                ? 'border-[#cbbba6] bg-[#d8c8b2] text-[#332d27] hover:bg-white active:scale-95'
                : 'cursor-not-allowed border-[#d8c8b2] bg-[#e7ddcf] text-[#9b8f82]'
            }`}
          >
            +
          </button>
        </div>
      </div>
      {selected && <div className="mt-1 text-[10px] leading-snug text-[#7a6e62]">{help}</div>}
    </div>
  );
};

const StatPanel = ({ title, tone, children }) => (
  <div className="rounded border border-[#cbbba6] bg-[#efe4d1] p-3 shadow-sm">
    <h3 className={`mb-2 border-b border-[#cbbba6] pb-1 text-sm font-bold ${tone}`}>{title}</h3>
    <div className="space-y-1 text-xs">{children}</div>
  </div>
);

const StatRow = ({ label, value }) => (
  <div className="flex items-center justify-between">
    <div className="text-[#5f554b]">{label}</div>
    <div className="font-bold">{value}</div>
  </div>
);
