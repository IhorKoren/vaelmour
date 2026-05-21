import { useMemo, useState } from 'react';
import { Backpack, Coins, HeartPulse, ShieldCheck } from 'lucide-react';

import { ItemArt } from './GameArt.jsx';
import { telegramHaptic } from '../utils/haptics.js';

const ARMOR_TYPES = ['head', 'chest', 'legs', 'gloves', 'boots', 'shield', 'ring'];

const FILTERS = [
  { id: 'all', label: 'Усі' },
  { id: 'weapon', label: 'Зброя' },
  { id: 'armor', label: 'Броня' },
  { id: 'material', label: 'Матеріали' },
];

const rarityText = {
  common: 'звичайний',
  uncommon: 'незвичний',
  rare: 'рідкісний',
  epic: 'епічний',
  legendary: 'легендарний',
};

const rarityTone = {
  common: 'text-[#66594c]',
  uncommon: 'text-green-700',
  rare: 'text-blue-700',
  epic: 'text-purple-700',
  legendary: 'text-amber-700',
};

const HEALTH_POTION_HEAL_RATIO = 0.3;

export const InventoryScreen = ({
  inventory,
  setInventory,
  equipment,
  setEquipment,
  setResources,
  playerHp,
  setPlayerHp,
  stats,
  itemsDB,
  enemiesDB,
}) => {
  const [filter, setFilter] = useState('all');
  const [selectedItemId, setSelectedItemId] = useState(inventory[0]?.id || null);
  const [inventoryMessage, setInventoryMessage] = useState('');

  const filteredInventory = useMemo(
    () =>
      inventory.filter((invItem) => {
        const dbItem = itemsDB[invItem.id];
        if (!dbItem) return false;
        if (filter === 'weapon') return dbItem.type === 'weapon';
        if (filter === 'armor') return ARMOR_TYPES.includes(dbItem.type);
        if (filter === 'material') return dbItem.type === 'material' || dbItem.type === 'consumable';
        return true;
      }),
    [filter, inventory, itemsDB],
  );

  const selectedItemObj =
    inventory.find((item) => item.id === selectedItemId) ||
    filteredInventory[0] ||
    inventory[0] ||
    null;
  const isEquipped = (itemId) => Object.values(equipment).includes(itemId);
  const selectedData = selectedItemObj ? itemsDB[selectedItemObj.id] : null;
  const dropSources = selectedData ? getDropSources(selectedData.id, enemiesDB) : [];
  const selectedEquipped = selectedItemObj ? isEquipped(selectedItemObj.id) : false;
  const equippedInSameSlot = selectedData ? itemsDB[equipment[selectedData.type]] : null;
  const canUseSelected =
    selectedData?.id === 'health_potion' &&
    selectedItemObj?.count > 0 &&
    playerHp < stats.maxHp;

  const flashInventoryMessage = (message) => {
    setInventoryMessage(message);
    setTimeout(() => setInventoryMessage(''), 2200);
  };

  const handleEquipToggle = () => {
    if (!selectedItemObj || !selectedData) return;
    if (selectedData.type === 'consumable' || selectedData.type === 'material') return;

    if (selectedEquipped) {
      telegramHaptic('light');
      setEquipment((prev) => ({ ...prev, [selectedData.type]: null }));
    } else {
      telegramHaptic('medium');
      setEquipment((prev) => ({ ...prev, [selectedData.type]: selectedItemObj.id }));
    }
  };

  const handleSell = () => {
    if (!selectedItemObj || !selectedData || selectedEquipped) return;

    setInventory((prev) =>
      prev
        .map((item) => (item.id === selectedItemObj.id ? { ...item, count: item.count - 1 } : item))
        .filter((item) => item.count > 0),
    );
    setResources((prev) => ({ ...prev, gold: prev.gold + (selectedData.sellPrice || 0) }));
  };

  const handleUseItem = () => {
    if (!selectedItemObj || !selectedData || !canUseSelected) return;

    const heal = Math.max(1, Math.floor(stats.maxHp * HEALTH_POTION_HEAL_RATIO));
    const actualHeal = Math.min(heal, stats.maxHp - playerHp);

    setInventory((prev) =>
      prev
        .map((item) => (item.id === selectedItemObj.id ? { ...item, count: item.count - 1 } : item))
        .filter((item) => item.count > 0),
    );
    setPlayerHp((prev) => Math.min(stats.maxHp, prev + heal));
    telegramHaptic('light');
    flashInventoryMessage(`Відновлено ${actualHeal} HP.`);
  };

  return (
    <div className="p-4 space-y-4">
      <div className="rounded border border-[#cbbba6] bg-[#efe4d1] p-3 shadow-sm">
        <div className="mb-3 flex items-center justify-between border-b border-[#cbbba6] pb-2">
          <div className="flex items-center gap-2 font-bold text-[#332d27]">
            <Backpack size={16} /> Інвентар
          </div>
          <div className="text-xs font-bold text-[#7a6e62]">{inventory.length} / 100</div>
        </div>

        <div className="mb-3 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {FILTERS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setFilter(entry.id)}
              className={`shrink-0 rounded px-3 py-1 text-xs font-bold transition ${
                filter === entry.id
                  ? 'bg-[#d8c8b2] text-[#332d27]'
                  : 'border border-[#cbbba6] text-[#7a6e62] hover:bg-[#d8c8b2]'
              }`}
            >
              {entry.label}
            </button>
          ))}
        </div>

        <div className="grid min-h-[166px] grid-cols-5 content-start gap-2">
          {filteredInventory.map((invItem, index) => {
            const dbItem = itemsDB[invItem.id];
            const isSelected = selectedItemObj?.id === invItem.id;
            const equipped = isEquipped(invItem.id);

            return (
              <button
                key={`${invItem.id}-${index}`}
                type="button"
                onClick={() => setSelectedItemId(invItem.id)}
                className={`relative aspect-square rounded transition hover:brightness-110 ${
                  isSelected ? 'z-10 scale-105 ring-2 ring-[#f7f0e5]' : ''
                }`}
              >
                <ItemArt item={dbItem} className="h-full w-full" />
                {equipped && (
                  <span className="absolute right-0 top-0 rounded-bl bg-[#8b1f1f] px-1 text-[8px] font-bold text-white shadow-sm">
                    E
                  </span>
                )}
                {invItem.count > 1 && (
                  <span className="absolute bottom-0 right-1 rounded bg-[#332d27]/85 px-1 text-[10px] font-bold text-white">
                    {invItem.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {selectedData ? (
        <div className="relative flex gap-3 overflow-hidden rounded border border-[#cbbba6] bg-[#efe4d1] p-3 shadow-sm">
          <div className="ml-1 shrink-0">
            <ItemArt item={selectedData} className="h-16 w-16" iconSize={32} />
          </div>

          <div className="min-w-0 flex-1">
            <div className={`truncate text-sm font-bold ${rarityTone[selectedData.rarity] || rarityTone.common}`}>
              {selectedData.name}
            </div>
            <div className="mb-2 text-[10px] uppercase tracking-wide text-[#7a6e62]">
              {rarityText[selectedData.rarity] || selectedData.rarity} · {selectedData.type}
              {selectedData.level && ` · Lv ${selectedData.level}`}
            </div>

            <StatList item={selectedData} compareItem={equippedInSameSlot} />

            {selectedData.description && (
              <div className="mt-2 border-t border-[#cbbba6] pt-1 text-[10px] italic text-[#7a6e62]">
                {selectedData.description}
              </div>
            )}

            {selectedData.type === 'material' && dropSources.length > 0 && (
              <div className="mt-2 rounded border border-[#d8c8b2] bg-[#f5efe3] px-2 py-1 text-[10px] text-[#5f554b]">
                <span className="font-bold">Джерело:</span> {dropSources.slice(0, 3).join(', ')}
              </div>
            )}

            {selectedData.id === 'health_potion' && (
              <div className="mt-2 rounded border border-green-700/30 bg-green-50 px-2 py-1 text-[10px] font-bold text-green-800">
                HP: {Math.floor(playerHp)} / {Math.floor(stats.maxHp)}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex h-24 items-center justify-center rounded border border-[#cbbba6] bg-[#efe4d1] p-3 text-sm italic text-[#7a6e62] shadow-sm">
          Оберіть предмет для перегляду
        </div>
      )}

      {inventoryMessage && (
        <div className="rounded border border-green-500 bg-green-50 px-3 py-2 text-center text-xs font-bold text-green-800 shadow-sm">
          {inventoryMessage}
        </div>
      )}

      {selectedData && (
        <div className="grid grid-cols-2 gap-2">
          {selectedData.type !== 'consumable' && selectedData.type !== 'material' ? (
            <button
              type="button"
              onClick={handleEquipToggle}
              className={`flex items-center justify-center gap-2 rounded py-2 text-sm font-bold text-white shadow-sm transition active:scale-95 ${
                selectedEquipped ? 'bg-[#5f554b] hover:bg-[#3f3832]' : 'bg-[#8b1f1f] hover:bg-[#6f1717]'
              }`}
            >
              <ShieldCheck size={15} /> {selectedEquipped ? 'Зняти' : 'Екіпірувати'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleUseItem}
              disabled={!canUseSelected}
              className={`flex items-center justify-center gap-2 rounded py-2 text-sm font-bold text-white shadow-sm transition ${
                canUseSelected
                  ? 'ink-cta hover:bg-green-800 active:scale-95'
                  : 'cursor-not-allowed bg-green-700 opacity-45'
              }`}
            >
              <HeartPulse size={15} /> Використати
            </button>
          )}
          <button
            type="button"
            onClick={handleSell}
            disabled={selectedEquipped}
            className={`flex items-center justify-center gap-2 rounded border py-2 text-sm font-bold shadow-sm transition ${
              selectedEquipped
                ? 'cursor-not-allowed border-[#cbbba6] bg-[#d8c8b2] text-[#9b8f82]'
                : 'border-[#8b1f1f] bg-[#f5efe3] text-[#8b1f1f] hover:bg-[#efe4d1] active:scale-95'
            }`}
          >
            <Coins size={15} /> Продати ({selectedData.sellPrice || 0})
          </button>
        </div>
      )}
    </div>
  );
};

const StatList = ({ item, compareItem }) => {
  const rows = [
    item.stats?.minPhysAtk && ['Шкода', `${item.stats.minPhysAtk}-${item.stats.maxPhysAtk}`, compareDamage(item, compareItem), 'text-[#8b1f1f]'],
    item.stats?.armor && ['Броня', `+${item.stats.armor}`, compareNumber(item.stats.armor, compareItem?.stats?.armor), 'text-[#005a9c]'],
    item.stats?.blockChance && ['Шанс блоку', `+${item.stats.blockChance}%`, compareNumber(item.stats.blockChance, compareItem?.stats?.blockChance), 'text-[#005a9c]'],
    item.stats?.maxHp && ["Здоров'я", `+${item.stats.maxHp}`, compareNumber(item.stats.maxHp, compareItem?.stats?.maxHp), 'text-green-700'],
    item.attributes?.strength && ['Сила', `+${item.attributes.strength}`, compareNumber(item.attributes.strength, compareItem?.attributes?.strength), 'text-purple-700'],
    item.attributes?.dexterity && ['Спритність', `+${item.attributes.dexterity}`, compareNumber(item.attributes.dexterity, compareItem?.attributes?.dexterity), 'text-purple-700'],
    item.attributes?.vitality && ['Витривалість', `+${item.attributes.vitality}`, compareNumber(item.attributes.vitality, compareItem?.attributes?.vitality), 'text-purple-700'],
    item.attributes?.resolve && ['Рішучість', `+${item.attributes.resolve}`, compareNumber(item.attributes.resolve, compareItem?.attributes?.resolve), 'text-purple-700'],
  ].filter(Boolean);

  if (rows.length === 0) {
    return <div className="text-xs text-[#7a6e62]">Це ресурс або витратний предмет.</div>;
  }

  return (
    <div className="space-y-1 text-xs">
      {rows.map(([label, value, delta, tone]) => (
        <div key={label} className="flex items-center justify-between gap-3 text-[#5f554b]">
          <span>{label}</span>
          <span className={`font-bold ${tone}`}>
            {value}
            {delta && <span className={delta.startsWith('+') ? 'ml-1 text-green-700' : 'ml-1 text-red-700'}>{delta}</span>}
          </span>
        </div>
      ))}
    </div>
  );
};

const compareNumber = (next = 0, current = 0) => {
  const delta = next - (current || 0);
  if (!delta) return '';
  return delta > 0 ? `+${delta}` : `${delta}`;
};

const compareDamage = (item, compareItem) => {
  const next = (item.stats?.minPhysAtk || 0) + (item.stats?.maxPhysAtk || 0);
  const current = (compareItem?.stats?.minPhysAtk || 0) + (compareItem?.stats?.maxPhysAtk || 0);
  return compareNumber(next, current);
};

const getDropSources = (itemId, enemiesDB = {}) =>
  Object.values(enemiesDB)
    .filter((enemy) => enemy.loot?.some((loot) => loot.id === itemId))
    .sort((a, b) => {
      const chanceA = a.loot.find((loot) => loot.id === itemId)?.chance || 0;
      const chanceB = b.loot.find((loot) => loot.id === itemId)?.chance || 0;
      return chanceB - chanceA;
    })
    .map((enemy) => enemy.name);
