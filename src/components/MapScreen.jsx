import { useMemo, useState } from 'react';
import { AlertTriangle, Compass, Lock, MapPin, Route, Zap } from 'lucide-react';

import { ItemArt, LocationArt, LocationGlyph } from './GameArt.jsx';
import { telegramHaptic } from '../utils/haptics.js';

export const MapScreen = ({
  currentLocation,
  setCurrentLocation,
  setActiveTab,
  staminaData,
  setStaminaData,
  setEnemy,
  setCombatLog,
  locationsDB,
  progression,
  bestiary,
  itemsDB,
  getLocationLock,
}) => {
  const [selectedLocId, setSelectedLocId] = useState(currentLocation);
  const [errorMessage, setErrorMessage] = useState(null);

  const selectedLoc = locationsDB[selectedLocId] || Object.values(locationsDB)[0];
  const selectedLock = getLocationLock?.(selectedLoc.id, progression, bestiary) || { unlocked: true, missing: [] };

  const getTravelCost = (from, to) => {
    if (from === to) return 0;
    const fromLoc = locationsDB[from];
    const toLoc = locationsDB[to];
    if (!fromLoc || !toLoc) return 2;

    const distance = Math.hypot((fromLoc.posX || 0) - (toLoc.posX || 0), (fromLoc.posY || 0) - (toLoc.posY || 0));
    return Math.max(1, Math.ceil(distance / 38));
  };

  const travelCost = getTravelCost(currentLocation, selectedLocId);

  const discoveredCount = useMemo(
    () => Object.values(bestiary || {}).filter((entry) => entry.discovered).length,
    [bestiary],
  );

  const handleTravel = () => {
    if (!selectedLock.unlocked) {
      setErrorMessage(selectedLock.hint || selectedLock.missing.join(', '));
      setTimeout(() => setErrorMessage(null), 3000);
      return;
    }

    if (staminaData.current < travelCost) {
      setErrorMessage(`Недостатньо витривалості. Потрібно ще ${travelCost - staminaData.current}.`);
      setTimeout(() => setErrorMessage(null), 3000);
      return;
    }

    telegramHaptic('medium');
    setStaminaData((prev) => ({
      ...prev,
      current: prev.current - travelCost,
      lastTick: prev.current >= prev.max ? Date.now() : prev.lastTick,
    }));
    setCurrentLocation(selectedLocId);
    setActiveTab('combat');
    setEnemy(null);
    setCombatLog([{ type: 'info', text: `Ви прибули в локацію: ${locationsDB[selectedLocId].name}.` }]);
  };

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#cbbba6] bg-[#efe4d1] px-4 py-2">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold">
            <Compass size={17} className="text-[#8b1f1f]" /> Карта світу
          </div>
          <div className="text-[10px] text-[#7a6e62]">Відомі вороги: {discoveredCount}</div>
        </div>
        <div className="flex items-center gap-1 rounded border border-[#cbbba6] bg-[#f5efe3] px-2 py-1 text-xs font-bold text-[#8b1f1f]">
          <Zap size={12} className="text-[#d9a21b]" /> {staminaData.current}
        </div>
      </div>

      <div className="relative h-[clamp(160px,24dvh,210px)] flex-shrink-0 overflow-hidden border-b border-[#cbbba6] bg-[#d8c8b2] shadow-inner">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.35),transparent_28%),linear-gradient(140deg,#c8b18d,#8e9382_48%,#6d6458)]" />
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full opacity-35">
          <path d="M16 28 C32 35 39 34 52 58 C63 78 75 62 88 24" fill="none" stroke="#3f3832" strokeWidth="1.3" strokeDasharray="3 3" />
          <path d="M35 35 C34 52 41 55 24 62" fill="none" stroke="#3f3832" strokeWidth="1.1" strokeDasharray="3 3" />
          <path d="M52 58 C63 51 72 52 82 67" fill="none" stroke="#3f3832" strokeWidth="1.1" strokeDasharray="3 3" />
        </svg>

        {Object.values(locationsDB).map((loc) => {
          const isSelected = selectedLocId === loc.id;
          const isHere = currentLocation === loc.id;
          const lock = getLocationLock?.(loc.id, progression, bestiary) || { unlocked: true };

          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => setSelectedLocId(loc.id)}
              className={`absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 transition hover:scale-105 ${
                isSelected ? 'z-20' : ''
              }`}
              style={{ left: `${loc.posX}%`, top: `${loc.posY}%` }}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-lg transition ${
                  lock.unlocked ? 'bg-[#efe4d1]' : 'bg-[#b9ad9d] grayscale'
                } ${isSelected ? 'border-[#8b1f1f] scale-105' : 'border-[#5f554b]'} ${isHere ? 'ring-2 ring-[#005a9c] ring-offset-1' : ''}`}
              >
                <LocationGlyph location={loc} locked={!lock.unlocked} size={30} />
              </div>
              <div className="max-w-[88px] break-words rounded border border-[#cbbba6] bg-[#f5efe3] px-1.5 py-0.5 text-center text-[9px] font-bold leading-tight text-[#332d27] shadow-sm sm:max-w-[104px] sm:text-[10px]">
                {loc.name}
                {isHere && <span className="block text-[#005a9c]">ви тут</span>}
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-2 pb-5">
        <div className="rounded border border-[#cbbba6] bg-[#efe4d1] p-2.5 shadow-sm">
          <div>
            <LocationArt location={selectedLoc} className="mb-2 h-14 sm:h-16" />
            <h2 className="mb-1 flex items-start gap-2 text-base font-bold leading-tight text-[#332d27]">
              <MapPin size={16} className="mt-0.5 shrink-0 text-[#8b1f1f]" /> {selectedLoc.name}
            </h2>
            <div className="mb-2 border-b border-[#cbbba6] pb-2 text-xs italic text-[#7a6e62]">
              Рекомендований рівень: <span className="font-bold text-[#8b1f1f]">{selectedLoc.minLevel}-{selectedLoc.maxLevel}</span>
              <span className="ml-2 font-bold text-[#5f554b]">{selectedLoc.zoneType}</span>
            </div>
            <p className="mb-2 text-[11px] leading-snug text-[#5f554b] sm:text-xs">{selectedLoc.description}</p>

            {selectedLoc.resourceBase?.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-1">
                {selectedLoc.resourceBase.map((resource) => {
                  const item = Object.values(itemsDB || {}).find((entry) => entry.name === resource);
                  return (
                    <span key={resource} className="flex items-center gap-1 rounded border border-[#d8c8b2] bg-[#f5efe3] px-1.5 py-0.5 text-[10px] font-bold text-[#6e6257]">
                      {item && <ItemArt item={item} className="h-5 w-5" iconSize={11} />}
                      {resource}
                    </span>
                  );
                })}
              </div>
            )}

            {!selectedLock.unlocked && (
              <div className="rounded border border-amber-400 bg-amber-50 p-1.5 text-xs text-amber-900">
                <div className="flex items-center gap-2 font-bold">
                  <Lock size={14} /> Локацію закрито
                </div>
                <div className="mt-1">{selectedLock.hint || selectedLock.missing.join(', ')}</div>
              </div>
            )}
          </div>

          <div className="mt-3 space-y-3">
            {errorMessage && (
              <div className="flex items-center gap-2 rounded border border-red-300 bg-red-50 p-2 text-xs font-bold text-red-800 shadow-inner">
                <AlertTriangle size={14} className="shrink-0 text-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleTravel}
              disabled={currentLocation === selectedLocId || !selectedLock.unlocked}
              className={`flex w-full items-center justify-center gap-2 rounded py-2 text-sm font-bold shadow-sm transition ${
                currentLocation === selectedLocId || !selectedLock.unlocked
                  ? 'cursor-not-allowed border border-[#cbbba6] bg-[#d8c8b2] text-[#7a6e62]'
                  : 'bg-[#005a9c] text-white hover:bg-[#00477d] active:scale-95'
              }`}
            >
              {currentLocation === selectedLocId ? (
                'Ви вже тут'
              ) : (
                <>
                  <Route size={16} /> Вирушити
                  <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold text-[#005a9c]">
                    {travelCost} витр.
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
