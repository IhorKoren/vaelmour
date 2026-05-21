import { useState } from 'react';
import { Coins, Hammer, ShoppingBag, Wrench } from 'lucide-react';

import { ItemArt } from './GameArt.jsx';

const ARMOR_TYPES = ['head', 'chest', 'legs', 'gloves', 'boots', 'shield', 'ring'];
const CRAFT_FILTERS = [
  { id: 'all', label: 'Усе' },
  { id: 'weapon', label: 'Зброя' },
  { id: 'armor', label: 'Броня' },
  { id: 'consumable', label: 'Зілля' },
];
const WORKSHOP_TABS = [
  { id: 'craft', label: 'Крафт', icon: Hammer },
  { id: 'upgrade', label: 'Покращення', icon: Wrench },
  { id: 'vendor', label: 'Торговець', icon: ShoppingBag },
];

const addStackedItem = (inventory, itemId, count, itemsDB) => {
  const itemData = itemsDB[itemId];
  const existingIndex = inventory.findIndex((item) => item.id === itemId);

  if (!itemData?.stackable || existingIndex === -1) return [...inventory, { id: itemId, count }];

  const next = [...inventory];
  next[existingIndex] = { ...next[existingIndex], count: next[existingIndex].count + count };
  return next;
};

const countItem = (inventory, itemId) => inventory.find((item) => item.id === itemId)?.count || 0;

const hasMaterials = (inventory, materials) =>
  materials.every((req) => countItem(inventory, req.id) >= req.count);

const spendMaterials = (inventory, materials) => {
  let next = inventory.map((item) => ({ ...item }));

  materials.forEach((req) => {
    const index = next.findIndex((item) => item.id === req.id);
    if (index !== -1) next[index].count -= req.count;
  });

  return next.filter((item) => item.count > 0);
};

const removeOneItem = (inventory, itemId) =>
  inventory
    .map((item) => (item.id === itemId ? { ...item, count: item.count - 1 } : item))
    .filter((item) => item.count > 0);

export const CraftingScreen = ({
  inventory,
  setInventory,
  itemsDB,
  recipesDB,
  resources,
  setResources,
  progression,
  equipment,
  setEquipment,
  upgradePaths,
  vendorStock,
  enemiesDB,
}) => {
  const [craftedLog, setCraftedLog] = useState('');
  const [filter, setFilter] = useState('all');
  const [workshopTab, setWorkshopTab] = useState('craft');

  const flashLog = (message) => {
    setCraftedLog(message);
    setTimeout(() => setCraftedLog(''), 2600);
  };

  const handleCraft = (resultId) => {
    const recipe = recipesDB[resultId];
    const resultData = itemsDB[resultId];
    if (!recipe || !resultData) return;

    if (progression.level < (recipe.minLevel || 1) || resources.gold < (recipe.goldCost || 0)) return;
    if (!hasMaterials(inventory, recipe.materials)) return;

    setResources((prev) => ({ ...prev, gold: prev.gold - (recipe.goldCost || 0) }));
    setInventory((prev) => addStackedItem(spendMaterials(prev, recipe.materials), resultId, 1, itemsDB));
    flashLog(`Створено: ${resultData.name}`);
  };

  const handleBuy = (stock) => {
    const item = itemsDB[stock.id];
    if (!item || progression.level < (stock.minLevel || 1) || resources.gold < stock.price) return;

    setResources((prev) => ({ ...prev, gold: prev.gold - stock.price }));
    setInventory((prev) => addStackedItem(prev, stock.id, stock.count || 1, itemsDB));
    flashLog(`Куплено: ${item.name}`);
  };

  const handleUpgrade = (sourceId) => {
    const upgrade = upgradePaths[sourceId];
    const source = itemsDB[sourceId];
    const result = itemsDB[upgrade?.resultId];
    if (!upgrade || !source || !result) return;

    const sourceEquipped = Object.values(equipment).includes(sourceId);
    const sourceOwned = countItem(inventory, sourceId) > 0;
    const canUpgrade =
      (sourceEquipped || sourceOwned) &&
      progression.level >= (upgrade.minLevel || 1) &&
      resources.gold >= (upgrade.goldCost || 0) &&
      hasMaterials(inventory, upgrade.materials);

    if (!canUpgrade) return;

    setResources((prev) => ({ ...prev, gold: prev.gold - (upgrade.goldCost || 0) }));
    setInventory((prev) => {
      let next = spendMaterials(prev, upgrade.materials);
      if (!sourceEquipped) next = removeOneItem(next, sourceId);
      return sourceEquipped ? next : addStackedItem(next, upgrade.resultId, 1, itemsDB);
    });

    if (sourceEquipped) {
      setEquipment((prev) => ({ ...prev, [source.type]: upgrade.resultId }));
    }

    flashLog(`Покращено: ${source.name} → ${result.name}`);
  };

  return (
    <div className="p-4 space-y-4">
      <div className="relative overflow-hidden rounded border border-[#cbbba6] bg-[#efe4d1] p-4 text-center shadow-inner">
        <div className="absolute -right-4 -bottom-4 text-[#5f554b] opacity-10">
          <Hammer size={120} />
        </div>
        <h2 className="relative z-10 flex items-center justify-center gap-2 text-xl font-bold text-[#332d27]">
          <Hammer size={24} className="text-[#8b1f1f]" /> Кузня
        </h2>
        <div className="relative z-10 mt-2 flex justify-center gap-2 text-xs font-bold text-[#7a6e62]">
          <span className="flex items-center gap-1">
            <Coins size={13} className="text-[#a67c00]" /> {resources.gold}
          </span>
          <span>Рівень {progression.level}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {WORKSHOP_TABS.map((entry) => {
          const Icon = entry.icon;
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => setWorkshopTab(entry.id)}
              className={`flex h-12 items-center justify-center gap-1 rounded border text-xs font-bold transition ${
                workshopTab === entry.id
                  ? 'border-[#8b1f1f] bg-[#8b1f1f] text-white'
                  : 'border-[#cbbba6] bg-[#efe4d1] text-[#66594c] hover:bg-[#f5efe3]'
              }`}
            >
              <Icon size={15} /> {entry.label}
            </button>
          );
        })}
      </div>

      {craftedLog && (
        <div className="rounded border border-green-500 bg-green-50 px-4 py-2 text-center text-sm font-bold text-green-800 shadow-sm">
          {craftedLog}
        </div>
      )}

      {workshopTab === 'craft' && (
        <>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {CRAFT_FILTERS.map((entry) => (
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

          <div className="space-y-3">
            {Object.entries(recipesDB).map(([resultId, recipe]) => {
              const resultItem = itemsDB[resultId];
              if (!resultItem) return null;
              if (filter === 'weapon' && resultItem.type !== 'weapon') return null;
              if (filter === 'armor' && !ARMOR_TYPES.includes(resultItem.type)) return null;
              if (filter === 'consumable' && resultItem.type !== 'consumable') return null;

              const canCraft =
                progression.level >= (recipe.minLevel || 1) &&
                resources.gold >= (recipe.goldCost || 0) &&
                hasMaterials(inventory, recipe.materials);

              return (
                <WorkshopCard
                  key={resultId}
                  item={resultItem}
                  itemsDB={itemsDB}
                  inventory={inventory}
                  materials={recipe.materials}
                  goldCost={recipe.goldCost || 0}
                  minLevel={recipe.minLevel || 1}
                  progression={progression}
                  resources={resources}
                  enemiesDB={enemiesDB}
                  actionLabel="Скрафтити"
                  canAct={canCraft}
                  onAction={() => handleCraft(resultId)}
                />
              );
            })}
          </div>
        </>
      )}

      {workshopTab === 'upgrade' && (
        <div className="space-y-3">
          {Object.entries(upgradePaths).map(([sourceId, upgrade]) => {
            const source = itemsDB[sourceId];
            const result = itemsDB[upgrade.resultId];
            if (!source || !result) return null;

            const sourceEquipped = Object.values(equipment).includes(sourceId);
            const sourceOwned = countItem(inventory, sourceId) > 0;
            const canUpgrade =
              (sourceEquipped || sourceOwned) &&
              progression.level >= (upgrade.minLevel || 1) &&
              resources.gold >= (upgrade.goldCost || 0) &&
              hasMaterials(inventory, upgrade.materials);

            return (
              <UpgradeCard
                key={sourceId}
                source={source}
                result={result}
                upgrade={upgrade}
                inventory={inventory}
                itemsDB={itemsDB}
                progression={progression}
                resources={resources}
                enemiesDB={enemiesDB}
                sourceOwned={sourceOwned}
                sourceEquipped={sourceEquipped}
                canUpgrade={canUpgrade}
                onUpgrade={() => handleUpgrade(sourceId)}
              />
            );
          })}
        </div>
      )}

      {workshopTab === 'vendor' && (
        <div className="space-y-3">
          {vendorStock.map((stock) => {
            const item = itemsDB[stock.id];
            if (!item) return null;
            const canBuy = progression.level >= (stock.minLevel || 1) && resources.gold >= stock.price;

            return (
              <div key={stock.id} className="flex gap-3 rounded border border-[#cbbba6] bg-[#efe4d1] p-3 shadow-sm">
                <ItemArt item={item} className="h-14 w-14 shrink-0" iconSize={28} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold">{item.name}</div>
                  <div className="text-[10px] uppercase text-[#7a6e62]">
                    x{stock.count || 1} · Lv {stock.minLevel || 1}
                  </div>
                  <ItemStats item={item} />
                  {item.description && (
                    <div className="mt-1 text-[10px] italic text-[#7a6e62]">{item.description}</div>
                  )}
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-xs font-bold text-[#a67c00]">
                      <Coins size={13} /> {stock.price}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBuy(stock)}
                      disabled={!canBuy}
                      className={`rounded px-3 py-1.5 text-xs font-bold transition ${
                        canBuy
                          ? 'ink-cta text-white hover:bg-[#6f1717] active:scale-95'
                          : 'cursor-not-allowed border border-[#cbbba6] bg-[#d8c8b2] text-[#9b8f82]'
                      }`}
                    >
                      Купити
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const WorkshopCard = ({
  item,
  itemsDB,
  inventory,
  materials,
  goldCost,
  minLevel,
  progression,
  resources,
  enemiesDB,
  actionLabel,
  canAct,
  onAction,
}) => (
  <div className="relative overflow-hidden rounded border border-[#cbbba6] bg-[#efe4d1] p-3 shadow-sm">
    <div className="mb-3 flex gap-3">
      <ItemArt item={item} className="h-14 w-14 shrink-0" iconSize={28} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-bold text-[#332d27]">{item.name}</div>
        <div className="text-[10px] uppercase text-[#7a6e62]">
          {item.type} {item.level && `· Lv ${item.level}`}
        </div>
        <ItemStats item={item} />
      </div>
    </div>

    <RequirementRows
      inventory={inventory}
      itemsDB={itemsDB}
      materials={materials}
      goldCost={goldCost}
      minLevel={minLevel}
      progression={progression}
      resources={resources}
      enemiesDB={enemiesDB}
    />

    <button
      type="button"
      onClick={onAction}
      disabled={!canAct}
      className={`mt-3 flex w-full items-center justify-center gap-2 rounded py-2 text-sm font-bold shadow-sm transition ${
        canAct
          ? 'ink-cta text-white hover:bg-[#3f3832] active:scale-95'
          : 'cursor-not-allowed border border-[#cbbba6] bg-[#d8c8b2] text-[#9b8f82]'
      }`}
    >
      <Hammer size={16} /> {actionLabel}
    </button>
  </div>
);

const UpgradeCard = ({
  source,
  result,
  upgrade,
  inventory,
  itemsDB,
  progression,
  resources,
  enemiesDB,
  sourceOwned,
  sourceEquipped,
  canUpgrade,
  onUpgrade,
}) => (
  <div className="rounded border border-[#cbbba6] bg-[#efe4d1] p-3 shadow-sm">
    <div className="mb-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <div className="min-w-0 text-center">
        <ItemArt item={source} className="mx-auto h-14 w-14" iconSize={28} />
        <div className="mt-1 truncate text-[10px] font-bold">{source.name}</div>
      </div>
      <div className="text-lg font-bold text-[#8b1f1f]">→</div>
      <div className="min-w-0 text-center">
        <ItemArt item={result} className="mx-auto h-14 w-14" iconSize={28} />
        <div className="mt-1 truncate text-[10px] font-bold">{result.name}</div>
      </div>
    </div>

    <div className="mb-2 rounded border border-[#d8c8b2] bg-[#f5efe3] p-2 text-[10px] text-[#6e6257]">
      Джерело: {sourceEquipped ? 'екіпіровано' : sourceOwned ? 'в інвентарі' : 'немає предмета'}
    </div>

    <RequirementRows
      inventory={inventory}
      itemsDB={itemsDB}
      materials={upgrade.materials}
      goldCost={upgrade.goldCost || 0}
      minLevel={upgrade.minLevel || 1}
      progression={progression}
      resources={resources}
      enemiesDB={enemiesDB}
    />

    <button
      type="button"
      onClick={onUpgrade}
      disabled={!canUpgrade}
      className={`mt-3 flex w-full items-center justify-center gap-2 rounded py-2 text-sm font-bold shadow-sm transition ${
        canUpgrade
          ? 'ink-cta text-white hover:bg-[#6f1717] active:scale-95'
          : 'cursor-not-allowed border border-[#cbbba6] bg-[#d8c8b2] text-[#9b8f82]'
      }`}
    >
      <Wrench size={16} /> Покращити
    </button>
  </div>
);

const RequirementRows = ({ inventory, itemsDB, materials, goldCost, minLevel, progression, resources, enemiesDB }) => (
  <div className="border-t border-[#cbbba6] pt-2">
    <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase text-[#6e6257]">
      <span>Ресурси</span>
      <span className={resources.gold >= goldCost ? 'text-[#a67c00]' : 'text-red-700'}>{goldCost} монет</span>
    </div>
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-[#5f554b]">Рівень</span>
        <span className={progression.level >= minLevel ? 'font-bold text-green-700' : 'font-bold text-red-700'}>
          {progression.level} / {minLevel}
        </span>
      </div>
      {materials.map((req) => {
        const matItem = itemsDB[req.id];
        const owned = countItem(inventory, req.id);
        const enough = owned >= req.count;
        const source = getBestDropSource(req.id, enemiesDB);
        return (
          <div key={req.id} className="rounded border border-[#d8c8b2] bg-[#f5efe3]/55 px-1.5 py-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-center gap-1.5 text-[#332d27]">
                <ItemArt item={matItem} className="h-5 w-5 shrink-0" iconSize={12} />
                <span className="truncate">{matItem?.name || req.id}</span>
              </div>
              <div className={`font-bold ${enough ? 'text-green-700' : 'text-[#8b1f1f]'}`}>
                {owned} / {req.count}
              </div>
            </div>
            {!enough && source && <div className="mt-0.5 text-[9px] text-[#7a6e62]">Шукати: {source.name} ({source.chance}%)</div>}
          </div>
        );
      })}
    </div>
  </div>
);

const getBestDropSource = (itemId, enemiesDB = {}) =>
  Object.values(enemiesDB)
    .map((enemy) => ({ enemy, drop: enemy.loot?.find((loot) => loot.id === itemId) }))
    .filter((entry) => entry.drop)
    .sort((a, b) => (b.drop.chance || 0) - (a.drop.chance || 0))
    .map((entry) => ({ name: entry.enemy.name, chance: entry.drop.chance || 0 }))[0];

const ItemStats = ({ item }) => (
  <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-[#5f554b]">
    {item.stats?.minPhysAtk && <Stat label="Шкода" value={`${item.stats.minPhysAtk}-${item.stats.maxPhysAtk}`} />}
    {item.stats?.armor && <Stat label="Броня" value={`+${item.stats.armor}`} />}
    {item.stats?.blockChance && <Stat label="Блок" value={`+${item.stats.blockChance}%`} />}
    {item.stats?.maxHp && <Stat label="HP" value={`+${item.stats.maxHp}`} />}
    {item.attributes?.strength && <Stat label="Сила" value={`+${item.attributes.strength}`} />}
    {item.attributes?.dexterity && <Stat label="Сприт." value={`+${item.attributes.dexterity}`} />}
    {item.attributes?.vitality && <Stat label="Витр." value={`+${item.attributes.vitality}`} />}
    {item.attributes?.resolve && <Stat label="Ріш." value={`+${item.attributes.resolve}`} />}
  </div>
);

const Stat = ({ label, value }) => (
  <div className="flex justify-between gap-2">
    <span>{label}</span>
    <span className="font-bold text-[#332d27]">{value}</span>
  </div>
);
