import { Axe, Castle, Footprints, Heart, Shield, Skull, Sparkles, Swords, Trees } from 'lucide-react';
import { enemyArt, heroArt, itemArt, locationArt } from '../assets/art';

const paletteByKind = {
  hero: ['#f1dfbd', '#8a4f2b', '#2f3537', '#7b1f1f'],
  beast: ['#8f6b42', '#4b3a28', '#1e1a16', '#a93628'],
  humanoid: ['#7c4a2d', '#3f3430', '#222222', '#b08b54'],
  mutant: ['#5b7f5c', '#273f31', '#172319', '#9f2f2f'],
  predator: ['#615d56', '#272724', '#101010', '#d1532f'],
  military: ['#7c7f78', '#3a3f42', '#16191b', '#9b2f24'],
  undead: ['#706f86', '#2d2a3f', '#14111c', '#7c4bb1'],
  heavy: ['#8f7d65', '#4c4338', '#1b1815', '#b56a30'],
};

const biomePalette = {
  path: ['#d8c49a', '#6f7f64', '#394634'],
  camp: ['#c39a68', '#7b4a2b', '#3a2922'],
  swamp: ['#9aa77a', '#4f6d54', '#263a31'],
  ruins: ['#a8a6a0', '#62605c', '#2f3032'],
  ash: ['#a49a8c', '#5a5952', '#2c2b28'],
  undead: ['#8a8198', '#4b3f5f', '#201b2c'],
  quarry: ['#b0a08b', '#6b604f', '#35312c'],
};

const itemIconByKind = {
  weapon: Swords,
  axe: Axe,
  shield: Shield,
  magic: Sparkles,
  consumable: Heart,
};

export const RarityFrame = ({ rarity = 'common', children, className = '' }) => {
  const frame = {
    common: 'border-[#b8aa98] bg-[#e4dac9] text-[#5b5046]',
    uncommon: 'border-[#4c9a63] bg-[#26392d] text-[#e8e2d7]',
    rare: 'border-[#3e83c7] bg-[#243344] text-[#e8e2d7]',
    epic: 'border-[#8b5cc8] bg-[#33263f] text-[#e8e2d7]',
    legendary: 'border-[#c28a2c] bg-[#46351f] text-[#f3e3c1]',
  }[rarity] || 'border-[#b8aa98] bg-[#e4dac9] text-[#5b5046]';

  return (
    <div className={`${frame} sketch-card ${className} relative overflow-hidden border shadow-sm`}>
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.24),transparent_42%,rgba(0,0,0,0.16))]" />
      <SketchBorder />
      <div className="relative h-full w-full">{children}</div>
    </div>
  );
};

const SketchBorder = () => (
  <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-35" viewBox="0 0 100 100" preserveAspectRatio="none">
    <path d="M2 4 C26 1 55 4 98 2 L97 96 C72 99 36 96 3 98 Z" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    <path d="M4 7 C31 5 61 7 96 5 M5 95 C29 91 64 96 95 93" fill="none" stroke="currentColor" strokeWidth="0.55" strokeLinecap="round" opacity="0.45" />
  </svg>
);

export const HeroPortrait = ({ className = '' }) => {
  const heroImage = heroArt.base;

  return (
    <div className={`relative overflow-visible ${className}`}>
      {heroImage ? (
        <img src={heroImage} alt="Герой" className="relative h-full w-full animate-breathe object-contain object-bottom drop-shadow-[0_16px_18px_rgba(0,0,0,0.58)]" />
      ) : (
        <svg viewBox="0 0 120 160" className="relative h-full w-full animate-breathe" role="img" aria-label="Герой">
          <path d="M16 143 C28 119 35 94 33 66 C32 43 45 29 62 29 C81 29 92 46 88 68 C84 95 93 120 105 143 Z" fill="#302d2a" opacity="0.28" />
          <path d="M38 58 C44 47 55 41 68 43 C78 45 86 56 88 70" fill="none" stroke="#2f2923" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
          <circle cx="61" cy="35" r="17" fill="#d6a873" />
          <path d="M41 36 C45 17 76 13 84 36 C74 29 56 27 41 36Z" fill="#4b3326" />
          <path d="M37 72 C40 51 52 43 62 43 C75 43 84 53 86 73 L78 129 L45 129 Z" fill="#6e4b37" />
          <path d="M51 47 L70 47 L75 74 L45 74 Z" fill="#c9b18b" />
          <path d="M39 75 L83 75 L78 128 L45 128 Z" fill="#374143" />
          <path d="M47 79 L75 79 L72 126 L50 126 Z" fill="#70614e" />
          <path d="M46 84 C55 78 67 81 76 75 M47 95 C57 91 65 94 76 89 M49 107 C58 103 67 106 75 100" stroke="#1f1b17" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
          <path d="M34 71 C22 82 22 104 16 126" stroke="#4a3b31" strokeWidth="9" strokeLinecap="round" />
          <path d="M88 71 C99 82 100 104 108 126" stroke="#4a3b31" strokeWidth="9" strokeLinecap="round" />
          <path d="M75 125 L84 151" stroke="#2b2b2b" strokeWidth="9" strokeLinecap="round" />
          <path d="M50 125 L42 151" stroke="#2b2b2b" strokeWidth="9" strokeLinecap="round" />
          <path d="M90 92 L106 145" stroke="#bfc4c5" strokeWidth="5" strokeLinecap="round" />
          <path d="M104 145 L112 153" stroke="#7b1f1f" strokeWidth="3" strokeLinecap="round" />
          <path d="M19 136 C34 130 47 136 61 131 C78 126 88 134 102 129" fill="none" stroke="#111" strokeWidth="1" opacity="0.25" />
        </svg>
      )}
    </div>
  );
};

export const EnemyPortrait = ({ enemy, className = '' }) => {
  const kind = enemy?.templateId || 'beast';
  const enemyImage = enemyArt[enemy?.id];
  const [main, dark, ink, accent] = paletteByKind[kind] || paletteByKind.beast;

  if (enemyImage) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <img 
          src={enemyImage} 
          alt={enemy?.name || 'Ворог'} 
          className="h-full w-full animate-breathe object-contain drop-shadow-[0_12px_12px_rgba(0,0,0,0.6)]" 
        />
      </div>
    );
  }

  return (
    <RarityFrame rarity={enemy?.rarity || 'common'} className={`rounded ${className}`}>
      <svg viewBox="0 0 140 110" className="h-full w-full animate-breathe" role="img" aria-label={enemy?.name || 'Ворог'}>
        <defs>
          <radialGradient id={`glow-${enemy?.id || 'unknown'}`} cx="50%" cy="22%" r="70%">
            <stop offset="0%" stopColor={main} stopOpacity="0.9" />
            <stop offset="100%" stopColor={dark} stopOpacity="1" />
          </radialGradient>
        </defs>
        <rect width="140" height="110" fill={`url(#glow-${enemy?.id || 'unknown'})`} />
        <path d="M10 18 C30 10 41 17 62 10 M22 32 C45 26 71 29 104 18 M16 92 C43 82 80 92 124 73" fill="none" stroke="#0d0b09" strokeWidth="1.1" strokeLinecap="round" opacity="0.24" />
        <path d="M0 90 C22 76 36 84 55 75 C83 62 103 79 140 62 L140 110 L0 110Z" fill={ink} opacity="0.35" />
        {['beast', 'mutant', 'predator'].includes(kind) ? (
          <>
            <path d="M30 76 C35 47 60 36 84 45 C102 52 111 66 105 83 C85 91 54 91 30 76Z" fill={ink} opacity="0.86" />
            <path d="M78 44 L98 27 L96 53Z" fill={ink} />
            <path d="M51 45 L38 28 L42 58Z" fill={ink} />
            <path d="M42 58 C56 53 74 56 93 48 M40 70 C59 63 80 70 100 63" stroke={main} strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
            <circle cx="88" cy="64" r="4" fill={accent} />
            <path d="M101 75 L122 82" stroke={accent} strokeWidth="4" strokeLinecap="round" />
            <path d="M40 77 L26 92 M62 82 L52 99 M88 80 L97 99" stroke={ink} strokeWidth="6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M53 35 C55 22 67 17 79 23 C89 28 92 42 84 52 C73 58 58 52 53 35Z" fill={ink} opacity="0.92" />
            <path d="M46 55 C51 43 85 43 92 56 L100 94 L38 94Z" fill={ink} opacity="0.88" />
            <path d="M51 61 C65 57 80 63 91 58 M48 72 C64 68 83 75 96 68" stroke={main} strokeWidth="1.3" strokeLinecap="round" opacity="0.5" />
            <path d="M37 68 L20 89 M95 68 L122 45" stroke={ink} strokeWidth="9" strokeLinecap="round" />
            <path d="M107 37 L126 18" stroke="#d0d2cf" strokeWidth="4" strokeLinecap="round" />
            <circle cx="68" cy="39" r="4" fill={accent} />
            {kind === 'undead' && <Skull x="55" y="30" size={30} color="#d7d2df" opacity="0.55" />}
            {kind === 'heavy' && <Shield x="81" y="58" size={31} color={accent} opacity="0.78" />}
          </>
        )}
        {enemy?.rarity === 'elite' && <path d="M112 12 L124 30 L103 27Z" fill={accent} opacity="0.9" />}
      </svg>
    </RarityFrame>
  );
};

export const ItemArt = ({ item, className = '', iconSize = 22 }) => {
  const type = item?.type === 'weapon' && item?.archetype === 'axe' ? 'axe' : item?.type;
  const Icon = itemIconByKind[type] || itemIconByKind.weapon;
  const image = itemArt[item?.id];

  return (
    <RarityFrame rarity={item?.rarity || 'common'} className={`flex items-center justify-center rounded ${className}`}>
      {image ? (
        <img src={image} alt={item?.name || 'Предмет'} className="h-full w-full object-contain p-1" />
      ) : item?.type === 'material' || item?.type === 'consumable' ? (
        <MaterialGlyph item={item} size={iconSize + 14} />
      ) : item ? (
        <EquipmentGlyph item={item} size={iconSize + 13} />
      ) : (
        <Icon size={iconSize} />
      )}
    </RarityFrame>
  );
};

export const SlotGlyph = ({ slot, size = 24, className = '' }) => (
  <svg viewBox="0 0 48 48" width={size} height={size} className={className} aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      {slot === 'head' && <><path d="M13 24 C14 10 34 10 35 24" /><path d="M12 25 C18 29 30 29 36 25" /><path d="M17 24 L17 34 M31 24 L31 34" /></>}
      {slot === 'chest' && <><path d="M15 12 L22 17 L29 12 L37 17 L33 39 L15 39 L11 17 Z" /><path d="M22 17 L20 38 M29 12 L28 38" /></>}
      {slot === 'legs' && <><path d="M18 11 L30 11 L32 39 L26 39 L24 22 L21 39 L15 39 Z" /><path d="M24 13 L24 22" /></>}
      {slot === 'boots' && <><path d="M12 30 C18 31 21 28 24 25 L25 37 L12 37 Z" /><path d="M27 25 C32 28 36 31 42 31 L42 37 L28 37 Z" /></>}
      {slot === 'gloves' && <><path d="M14 17 C18 15 23 18 22 24 L21 36 L13 36 L11 25" /><path d="M34 17 C30 15 25 18 26 24 L27 36 L35 36 L37 25" /></>}
      {slot === 'weapon' && <><path d="M34 7 L40 13 L18 35 L12 37 L14 31 Z" /><path d="M24 29 L31 36" /></>}
      {slot === 'shield' && <><path d="M24 7 L38 13 L35 29 C33 37 27 41 24 42 C21 41 15 37 13 29 L10 13 Z" /><path d="M24 11 L24 37" /></>}
      {slot === 'ring' && <><circle cx="24" cy="27" r="11" /><path d="M18 15 L23 8 L30 15" /><path d="M20 15 L28 15" /></>}
    </g>
  </svg>
);

export const MaterialGlyph = ({ item, size = 34 }) => {
  const iconId = item?.art?.iconId || item?.id || 'material';
  const ink = item?.rarity === 'common' ? '#4d443c' : '#f0e8db';
  const accent = {
    potion: '#a83232',
    leather: '#8a5b35',
    cloth: '#597c91',
    wood: '#7a4a20',
    metal: '#6a6560',
    bone: '#d8d0bf',
    magic: '#7a4cc2',
  }[iconId] || '#6e6257';

  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        {iconId === 'potion' && <><path d="M26 10 L38 10 M29 11 L29 22 C20 28 17 38 22 48 C27 58 43 56 46 45 C49 36 43 27 35 22 L35 11" strokeWidth="3" /><path d="M23 40 C29 37 35 45 45 39" stroke={accent} strokeWidth="5" /><path d="M28 26 C34 24 39 29 41 34" strokeWidth="1.4" opacity="0.55" /></>}
        {iconId === 'leather' && <><path d="M14 18 C23 9 36 15 47 12 C43 23 51 32 43 48 C31 43 22 54 13 43 C20 34 8 27 14 18Z" fill={accent} opacity="0.45" strokeWidth="2.5" /><path d="M23 22 C30 24 35 20 42 22 M20 35 C28 31 34 39 43 35" strokeWidth="1.6" opacity="0.6" /></>}
        {iconId === 'cloth' && <><path d="M14 15 C24 20 33 9 49 16 L44 50 C33 43 24 55 14 47 Z" fill={accent} opacity="0.35" strokeWidth="2.5" /><path d="M20 23 L44 21 M18 32 L42 31 M18 41 L40 40 M28 18 L25 50 M38 16 L34 48" strokeWidth="1.4" opacity="0.6" /></>}
        {iconId === 'wood' && <><path d="M17 45 L44 14 M24 50 L52 20 M12 34 L38 8" stroke={accent} strokeWidth="6" /><path d="M16 43 L41 13 M25 49 L50 21 M13 33 L36 9" strokeWidth="1.4" opacity="0.65" /></>}
        {iconId === 'metal' && <><path d="M15 39 L26 16 L49 22 L42 47 L21 51 Z" fill={accent} opacity="0.34" strokeWidth="2.6" /><path d="M25 22 L42 26 M22 34 L45 39 M29 18 L22 48" strokeWidth="1.4" opacity="0.6" /><path d="M39 25 C41 28 44 29 47 29" stroke="#9a4f2f" strokeWidth="2" /></>}
        {iconId === 'bone' && <><path d="M14 40 C17 31 26 18 41 9 C46 6 51 11 48 16 C38 31 25 41 17 48 C13 51 10 45 14 40Z" fill={accent} opacity="0.48" strokeWidth="2.6" /><path d="M24 36 C31 30 36 22 42 14" strokeWidth="1.4" opacity="0.55" /></>}
        {iconId === 'magic' && <><path d="M32 8 L38 25 L55 30 L39 37 L32 55 L25 38 L9 31 L25 25 Z" fill={accent} opacity="0.36" strokeWidth="2.4" /><path d="M31 18 L33 31 L45 31 M21 31 L31 34 L32 45" strokeWidth="1.6" opacity="0.65" /></>}
      </g>
    </svg>
  );
};

export const EquipmentGlyph = ({ item, size = 34 }) => {
  const slot = item?.type === 'weapon' ? 'weapon' : item?.type;
  return <SlotGlyph slot={slot} size={size} className={item?.rarity === 'common' ? 'text-[#66594c]' : 'text-[#e8e2d7]'} />;
};

export const LocationGlyph = ({ location, size = 30, locked = false }) => {
  const tone = locked ? '#5f554b' : '#332d27';
  const accent = locked ? '#7a6e62' : '#8b1f1f';
  const biome = location?.biome || 'path';

  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <g fill="none" stroke={tone} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {locked && <path d="M22 30 L22 23 C22 15 42 15 42 23 L42 30 M18 30 L46 30 L44 51 L20 51 Z" fill="#b9ad9d" opacity="0.55" />}
        {!locked && biome === 'path' && <><path d="M16 49 C29 39 25 24 44 14" /><path d="M18 18 C25 12 34 14 39 20" /><path d="M14 33 C20 29 24 30 30 34" stroke={accent} /></>}
        {!locked && biome === 'camp' && <><path d="M15 47 L32 17 L49 47 Z" /><path d="M32 17 L32 47 M23 47 L32 31 L41 47" /><path d="M18 53 C28 49 37 55 48 51" stroke={accent} /></>}
        {!locked && biome === 'swamp' && <><path d="M12 45 C22 40 31 50 42 44 C47 41 50 42 54 45" /><path d="M19 37 C21 28 19 22 15 15 M32 40 C35 28 34 22 30 14 M45 37 C47 29 47 23 44 18" /><path d="M13 52 C24 47 38 55 53 49" stroke={accent} /></>}
        {!locked && biome === 'ruins' && <><path d="M15 49 L15 26 L24 26 L24 20 L39 20 L39 27 L49 27 L49 49" /><path d="M23 49 L23 37 C23 30 41 30 41 37 L41 49 M18 29 L22 32 M38 24 L44 21" /><path d="M12 53 L52 53" stroke={accent} /></>}
        {!locked && biome === 'ash' && <><path d="M21 52 L29 17 M43 52 L35 16 M29 31 L20 24 M34 33 L47 25" /><path d="M13 48 C24 42 37 54 51 45" stroke={accent} /></>}
        {!locked && biome === 'undead' && <><path d="M20 45 L20 27 C20 17 44 17 44 27 L44 45" /><path d="M16 45 L50 45 M27 31 L37 31 M32 20 L32 40" /><path d="M21 53 C30 49 38 55 48 51" stroke={accent} /></>}
        {!locked && biome === 'quarry' && <><path d="M12 48 L27 16 L50 24 L43 49 Z" /><path d="M24 45 L46 29 M29 52 L52 36 M20 52 L42 39" /><path d="M18 37 L40 42" stroke={accent} /></>}
      </g>
    </svg>
  );
};

export const LocationArt = ({ location, className = '' }) => {
  const [light, mid, dark] = biomePalette[location?.biome || 'path'] || biomePalette.path;
  const image = locationArt[location?.id];

  if (image) {
    return (
      <div className={`sketch-card relative overflow-hidden rounded border border-[#b8aa98] bg-[#ddd0bc] ${className}`}>
        <img src={image} alt={location?.name || 'Локація'} className="h-full w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent p-2 text-white">
          <div className="text-xs font-bold leading-tight drop-shadow">{location?.name}</div>
          <div className="text-[10px] opacity-85">Lv {location?.minLevel}-{location?.maxLevel}</div>
        </div>
        <SketchBorder />
      </div>
    );
  }

  return (
    <div className={`sketch-card relative overflow-hidden rounded border border-[#b8aa98] bg-[#ddd0bc] ${className}`}>
      <svg viewBox="0 0 320 130" className="h-full w-full" role="img" aria-label={location?.name || 'Локація'}>
        <defs>
          <pattern id={`paper-grain-${location?.id || 'location'}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M2 8 C8 4 14 10 22 5 M4 20 C12 15 17 23 23 18" fill="none" stroke="#211b16" strokeWidth="0.8" opacity="0.22" />
          </pattern>
        </defs>
        <rect width="320" height="130" fill={light} />
        <rect width="320" height="130" fill={`url(#paper-grain-${location?.id || 'location'})`} opacity="0.2" />
        <path d="M0 76 C42 42 86 67 126 42 C172 13 218 48 320 20 L320 130 L0 130Z" fill={mid} opacity="0.78" />
        <path d="M0 104 C55 78 91 99 141 74 C205 42 248 91 320 62 L320 130 L0 130Z" fill={dark} opacity="0.82" />
        <path d="M0 118 C38 108 88 117 122 101 C169 79 216 111 320 86 L320 130 L0 130Z" fill="#1f241f" opacity="0.24" />
        {location?.biome === 'camp' && <Castle x="215" y="42" size={54} color="#2b211b" opacity="0.7" />}
        {location?.biome === 'ruins' && <Castle x="208" y="42" size={58} color="#2e3032" opacity="0.72" />}
        {location?.biome === 'undead' && <Skull x="226" y="45" size={48} color="#191522" opacity="0.6" />}
        {location?.biome === 'quarry' && <Footprints x="220" y="46" size={48} color="#221e1a" opacity="0.58" />}
        {['path', 'ash', 'swamp'].includes(location?.biome) && <Trees x="220" y="40" size={54} color="#20261f" opacity="0.56" />}
      </svg>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent p-2 text-white">
        <div className="text-xs font-bold leading-tight drop-shadow">{location?.name}</div>
        <div className="text-[10px] opacity-85">Lv {location?.minLevel}-{location?.maxLevel}</div>
      </div>
      <SketchBorder />
    </div>
  );
};
