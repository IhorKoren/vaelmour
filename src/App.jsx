import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';

import { BottomNav } from './components/BottomNav.jsx';
import { CharacterScreen } from './components/CharacterScreen.jsx';
import { CombatScreen } from './components/CombatScreen.jsx';
import { CraftingScreen } from './components/CraftingScreen.jsx';
import { Header } from './components/Header.jsx';
import { InventoryScreen } from './components/InventoryScreen.jsx';
import { MapScreen } from './components/MapScreen.jsx';
import { QuestScreen } from './components/QuestScreen.jsx';
import keyArt from './assets/art/aethelgard-key-art-bg.jpg';
import {
  enemiesDB,
  getLocationLock,
  itemsDB,
  locationsDB,
  questsDB,
  recipesDB,
  skillsDB,
  upgradePaths,
  vendorStock,
} from './db/index.js';
import { calculateCharacterStats } from './utils/math.js';
import { useGameState } from '../hooks/useGameState.js';

const firstLocationId = Object.keys(locationsDB)[0];
const STAMINA_REGEN_MS = 60_000;

const App = () => {
  const [activeTab, setActiveTab] = useState('combat');
  const [tgUser] = useState(() => window.Telegram?.WebApp?.initDataUnsafe?.user || null);
  const [showStaminaModal, setShowStaminaModal] = useState(false);

  const {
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
  } = useGameState();

  const activeLocation = locationsDB[currentLocation] ? currentLocation : firstLocationId;
  const stats = useMemo(
    () => calculateCharacterStats(attributes, equipment, itemsDB),
    [attributes, equipment],
  );

  useEffect(() => {
    if (currentLocation !== activeLocation) {
      setCurrentLocation(activeLocation);
    }
  }, [activeLocation, currentLocation, setCurrentLocation]);

  useEffect(() => {
    setPlayerHp((prev) => Math.min(prev, stats.maxHp));
    setPlayerRage((prev) => Math.min(prev, stats.maxRage));
  }, [setPlayerHp, setPlayerRage, stats.maxHp, stats.maxRage]);

  useEffect(() => {
    const regenInterval = setInterval(() => {
      if (enemy) return;

      setPlayerHp((prev) => Math.min(stats.maxHp, prev + parseFloat(stats.hpRegen)));
    }, 5000);

    return () => clearInterval(regenInterval);
  }, [enemy, setPlayerHp, stats.hpRegen, stats.maxHp]);

  useEffect(() => {
    const staminaInterval = setInterval(() => {
      setStaminaData((prev) => {
        if (prev.current >= prev.max) return { ...prev, lastTick: Date.now() };

        const elapsed = Date.now() - (prev.lastTick || Date.now());
        const restored = Math.floor(elapsed / STAMINA_REGEN_MS);
        if (restored <= 0) return prev;

        return {
          ...prev,
          current: Math.min(prev.max, prev.current + restored),
          lastTick: (prev.lastTick || Date.now()) + restored * STAMINA_REGEN_MS,
        };
      });
    }, 1000);

    return () => clearInterval(staminaInterval);
  }, [setStaminaData]);

  const isCombatTab = activeTab === 'combat';

  return (
    <div className={`flex h-dvh max-h-dvh flex-col text-[#332d27] font-serif max-w-md mx-auto shadow-2xl relative overflow-hidden ${isCombatTab ? 'bg-[#10100f]' : 'bg-[#f1eadc] border-x border-[#cbbba6]'}`}>
      <img
        src={keyArt}
        alt=""
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover saturate-[0.8] ${isCombatTab ? 'opacity-0' : 'opacity-[0.08]'}`}
      />
      <div className={`pointer-events-none absolute inset-0 ${isCombatTab ? 'bg-transparent' : 'bg-[#f4efe5]/92'}`} />
      {!isCombatTab && (
        <Header
          resources={resources}
          tgUser={tgUser}
          progression={progression}
          staminaData={staminaData}
          staminaRegenMs={STAMINA_REGEN_MS}
          onStaminaClick={() => setShowStaminaModal(true)}
        />
      )}

      <div className={`relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-hide ${isCombatTab ? 'bg-[#10100f] pb-[calc(env(safe-area-inset-bottom)+4.9rem)]' : 'pb-[calc(env(safe-area-inset-bottom)+7rem)]'}`}>
        {activeTab === 'combat' && (
          <CombatScreen
            stats={stats}
            currentLocation={activeLocation}
            equipment={equipment}
            inventory={inventory}
            setInventory={setInventory}
            setResources={setResources}
            progression={progression}
            setProgression={setProgression}
            playerHp={playerHp}
            setPlayerHp={setPlayerHp}
            playerRage={playerRage}
            setPlayerRage={setPlayerRage}
            staminaData={staminaData}
            setStaminaData={setStaminaData}
            enemy={enemy}
            setEnemy={setEnemy}
            turn={turn}
            setTurn={setTurn}
            playerStatus={playerStatus}
            setPlayerStatus={setPlayerStatus}
            combatLog={combatLog}
            setCombatLog={setCombatLog}
            quests={quests}
            setQuests={setQuests}
            bestiary={bestiary}
            setBestiary={setBestiary}
            learnedSkills={learnedSkills}
            skillLoadout={skillLoadout}
            locationsDB={locationsDB}
            enemiesDB={enemiesDB}
            itemsDB={itemsDB}
            skillsDB={skillsDB}
            questsDB={questsDB}
          />
        )}

        {activeTab === 'character' && (
          <CharacterScreen
            stats={stats}
            baseAttributes={attributes}
            setAttributes={setAttributes}
            equipment={equipment}
            progression={progression}
            setProgression={setProgression}
            playerHp={playerHp}
            playerRage={playerRage}
            itemsDB={itemsDB}
            skillsDB={skillsDB}
            learnedSkills={learnedSkills}
            setLearnedSkills={setLearnedSkills}
            skillLoadout={skillLoadout}
            setSkillLoadout={setSkillLoadout}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryScreen
            inventory={inventory}
            setInventory={setInventory}
            equipment={equipment}
            setEquipment={setEquipment}
            setResources={setResources}
            playerHp={playerHp}
            setPlayerHp={setPlayerHp}
            stats={stats}
            itemsDB={itemsDB}
            enemiesDB={enemiesDB}
          />
        )}

        {activeTab === 'crafting' && (
          <CraftingScreen
            inventory={inventory}
            setInventory={setInventory}
            itemsDB={itemsDB}
            recipesDB={recipesDB}
            resources={resources}
            setResources={setResources}
            progression={progression}
            equipment={equipment}
            setEquipment={setEquipment}
            upgradePaths={upgradePaths}
            vendorStock={vendorStock}
            enemiesDB={enemiesDB}
          />
        )}

        {activeTab === 'map' && (
          <MapScreen
            currentLocation={activeLocation}
            setCurrentLocation={setCurrentLocation}
            setActiveTab={setActiveTab}
            staminaData={staminaData}
            setStaminaData={setStaminaData}
            setEnemy={setEnemy}
            setCombatLog={setCombatLog}
            locationsDB={locationsDB}
            progression={progression}
            bestiary={bestiary}
            itemsDB={itemsDB}
            getLocationLock={getLocationLock}
          />
        )}

        {activeTab === 'quests' && (
          <QuestScreen
            quests={quests}
            questsDB={questsDB}
            progression={progression}
            resources={resources}
            bestiary={bestiary}
            enemiesDB={enemiesDB}
            itemsDB={itemsDB}
          />
        )}
      </div>

      {showStaminaModal && (
        <div className="absolute inset-0 bg-black/30 z-20 flex items-center justify-center p-4">
          <div className="bg-[#EFEADB] border border-[#D8D0C5] rounded p-4 shadow-xl w-full max-w-xs">
            <div className="flex items-center justify-between border-b border-[#D8D0C5] pb-2 mb-3">
              <div className="font-bold">Витривалість</div>
              <button
                type="button"
                onClick={() => setShowStaminaModal(false)}
                className="w-7 h-7 rounded border border-[#C5BCB0] bg-[#F4F1EA] flex items-center justify-center"
                aria-label="Закрити"
              >
                <X size={14} />
              </button>
            </div>
            <p className="text-sm text-[#5A5045]">
              Поточна витривалість: <span className="font-bold">{staminaData.current}</span> / {staminaData.max}.
            </p>
            <p className="text-xs text-[#7A7065] mt-2">
              Витривалість витрачається на пошук ворогів і подорожі. Відновлення: +1 кожні 60 секунд.
            </p>
          </div>
        </div>
      )}

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;
