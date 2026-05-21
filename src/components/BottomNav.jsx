import { Backpack, Hammer, Map, ScrollText, Swords, User } from 'lucide-react';

import { telegramHaptic } from '../utils/haptics.js';

const tabs = [
  { id: 'combat', icon: <Swords size={20} />, label: 'Бій' },
  { id: 'character', icon: <User size={20} />, label: 'Герой' },
  { id: 'inventory', icon: <Backpack size={20} />, label: 'Інвентар' },
  { id: 'crafting', icon: <Hammer size={20} />, label: 'Крафт' },
  { id: 'map', icon: <Map size={20} />, label: 'Світ' },
  { id: 'quests', icon: <ScrollText size={20} />, label: 'Квести' },
];

export const BottomNav = ({ activeTab, setActiveTab }) => (
  <div className="absolute bottom-0 z-10 flex w-full justify-around border-t border-[#5b4f44] bg-[linear-gradient(180deg,rgba(42,37,32,0.96),rgba(16,15,14,0.98))] px-1 pb-[calc(env(safe-area-inset-bottom)+0.45rem)] pt-1.5 shadow-[0_-14px_28px_rgba(0,0,0,0.38)] backdrop-blur">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        type="button"
        onClick={() => {
          telegramHaptic('light');
          setActiveTab(tab.id);
        }}
        className={`flex min-w-0 flex-1 flex-col items-center rounded border px-1 py-1.5 transition-colors ${
          activeTab === tab.id
            ? 'border-[#9d2c28] bg-[#2b1714] text-[#f1d1a2] shadow-[0_0_12px_rgba(139,31,31,0.24)]'
            : 'border-transparent text-[#a8967d]'
        }`}
      >
        {tab.icon}
        <span className="mt-0.5 text-[9px] font-bold">{tab.label}</span>
      </button>
    ))}
  </div>
);
