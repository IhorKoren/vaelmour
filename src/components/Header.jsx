import { useEffect, useState } from 'react';
import { Coins, Zap } from 'lucide-react';

import { HeroPortrait } from './GameArt.jsx';

export const Header = ({ resources, tgUser, progression, staminaData, staminaRegenMs = 60000, onStaminaClick }) => {
  const [now, setNow] = useState(0);
  const xpPercent = progression
    ? Math.min(100, (progression.xp / progression.nextXp) * 100).toFixed(1)
    : 0;
  const secondsToStamina =
    staminaData.current >= staminaData.max
      ? null
      : Math.max(1, Math.ceil((staminaRegenMs - ((now - (staminaData.lastTick || now)) % staminaRegenMs)) / 1000));

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative z-10 flex items-center justify-between border-b border-[#cbbba6] bg-[#efe4d1]/95 p-3 shadow-sm backdrop-blur">
      <div className="flex items-center gap-2">
        <HeroPortrait className="h-11 w-11 shrink-0 rounded-full" />
        <div>
          <div className="text-sm font-bold leading-tight">{tgUser?.first_name || 'Герой'}</div>
          <div className="mt-0.5 flex items-center gap-2">
            <div className="whitespace-nowrap text-[10px] text-[#7a6e62]">
              Рівень {progression?.level || 1}
            </div>
            <div className="h-1.5 w-20 overflow-hidden rounded bg-[#d8c8b2]">
              <div className="h-full bg-[#005a9c]" style={{ width: `${xpPercent}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2 text-xs font-semibold">
        <div className="flex items-center gap-1 rounded border border-[#cbbba6] bg-[#f5efe3] px-2 py-1 text-[#a67c00]">
          <Coins size={13} /> {resources?.gold || 0}
        </div>
        <button
          type="button"
          onClick={onStaminaClick}
          className="flex items-center gap-1 rounded border border-[#cbbba6] bg-[#f5efe3] px-2 py-1 text-[#8b1f1f] transition hover:scale-105 active:scale-95"
        >
          <Zap size={12} className="text-[#d9a21b]" />
          {staminaData.current}
          {secondsToStamina && <span className="text-[9px] text-[#7a6e62]">{secondsToStamina}с</span>}
        </button>
      </div>
    </div>
  );
};
