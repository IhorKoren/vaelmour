import { useState } from 'react';
import { BookOpen, CheckCircle2, ScrollText, Skull } from 'lucide-react';

import { EnemyPortrait, ItemArt } from './GameArt.jsx';

export const QuestScreen = ({ quests, questsDB, progression, resources, bestiary, enemiesDB, itemsDB }) => {
  const [tab, setTab] = useState('quests');
  const activeCount = quests.filter((entry) => !entry.completed).length;
  const completedCount = quests.filter((entry) => entry.completed).length;
  const knownEnemies = Object.values(bestiary || {}).filter((entry) => entry.discovered).length;

  return (
    <div className="p-4 space-y-4">
      <div className="rounded border border-[#cbbba6] bg-[#efe4d1] p-4 shadow-inner">
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#332d27]">
          <ScrollText size={22} className="text-[#8b1f1f]" /> Журнал
        </h2>
        <div className="mt-1 text-xs text-[#7a6e62]">
          Рівень {progression.level}, монет {resources.gold}, завершено {completedCount}.
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <TabButton icon={<ScrollText size={15} />} label={`Квести ${activeCount}`} active={tab === 'quests'} onClick={() => setTab('quests')} />
        <TabButton icon={<BookOpen size={15} />} label={`Бестіарій ${knownEnemies}`} active={tab === 'bestiary'} onClick={() => setTab('bestiary')} />
      </div>

      {tab === 'quests' && (
        <div className="space-y-3">
          {quests.map((entry) => {
            const quest = questsDB[entry.id];
            if (!quest) return null;

            const progress = Math.min(entry.progress, quest.targetCount);
            const percent = (progress / quest.targetCount) * 100;

            return (
              <div key={entry.id} className={`rounded border p-3 shadow-sm ${entry.completed ? 'border-green-500 bg-green-50' : 'border-[#cbbba6] bg-[#efe4d1]'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-[#332d27]">{quest.title}</div>
                    <div className="mt-1 text-xs text-[#7a6e62]">{quest.description}</div>
                  </div>
                  {entry.completed && <CheckCircle2 size={18} className="shrink-0 text-green-700" />}
                </div>

                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-[10px] font-bold text-[#5f554b]">
                    <span>{quest.targetName || quest.targetId}</span>
                    <span>{progress} / {quest.targetCount}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded border border-[#b8aa98] bg-[#d8c8b2]">
                    <div className="h-full bg-[#8b1f1f]" style={{ width: `${percent}%` }} />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[10px] font-bold text-[#7a6e62]">
                  <span>Нагорода: {quest.rewards.xp || 0} XP, {quest.rewards.gold || 0} монет</span>
                  {quest.repeatable && <span className="rounded bg-[#d8c8b2] px-2 py-0.5 text-[#005a9c]">щоденне</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'bestiary' && (
        <div className="space-y-3">
          {Object.values(enemiesDB).map((enemy) => {
            const entry = bestiary?.[enemy.id];
            const discovered = Boolean(entry?.discovered);

            return (
              <div key={enemy.id} className={`rounded border p-3 shadow-sm ${discovered ? 'border-[#cbbba6] bg-[#efe4d1]' : 'border-[#d8c8b2] bg-[#e7ddcf] opacity-75'}`}>
                <div className="flex gap-3">
                  {discovered ? (
                    <EnemyPortrait enemy={enemy} className="h-20 w-24 shrink-0" />
                  ) : (
                    <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded border border-[#cbbba6] bg-[#d8c8b2] text-[#7a6e62]">
                      <Skull size={28} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold">{discovered ? enemy.name : 'Невідомий ворог'}</div>
                    <div className="text-[10px] uppercase text-[#7a6e62]">
                      {discovered ? `${enemy.family} · Lv ${enemy.level} · ${enemy.rarity}` : 'Запис ще не відкрито'}
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1 text-[10px]">
                      <MiniStat label="Вбито" value={entry?.kills || 0} />
                      <MiniStat label="HP" value={discovered ? enemy.maxHp : '?'} />
                      <MiniStat label="Шкода" value={discovered ? `${enemy.minDamage}-${enemy.maxDamage}` : '?'} />
                    </div>
                  </div>
                </div>

                {discovered && (
                  <div className="mt-3 border-t border-[#cbbba6] pt-2">
                    <div className="mb-2 text-[10px] font-bold uppercase text-[#6e6257]">Лут</div>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {enemy.loot.slice(0, 6).map((loot) => {
                        const item = itemsDB[loot.id];
                        if (!item) return null;
                        const found = entry?.lootFound?.[loot.id] || 0;
                        return (
                          <div key={`${enemy.id}-${loot.id}`} className="flex min-w-[62px] flex-col items-center gap-1 text-center">
                            <ItemArt item={item} className="h-10 w-10" iconSize={17} />
                            <div className="w-full truncate text-[9px] font-bold text-[#4d443c]">{item.name}</div>
                            <div className="text-[9px] text-[#7a6e62]">{found > 0 ? `x${found}` : `${loot.chance}%`}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const TabButton = ({ icon, label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex h-11 items-center justify-center gap-2 rounded border text-xs font-bold transition ${
      active ? 'border-[#8b1f1f] bg-[#8b1f1f] text-white' : 'border-[#cbbba6] bg-[#efe4d1] text-[#66594c] hover:bg-[#f5efe3]'
    }`}
  >
    {icon} {label}
  </button>
);

const MiniStat = ({ label, value }) => (
  <div className="rounded border border-[#d8c8b2] bg-[#f5efe3] px-2 py-1">
    <div className="text-[#7a6e62]">{label}</div>
    <div className="font-bold text-[#332d27]">{value}</div>
  </div>
);
