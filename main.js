// Sol's RNG Clone - Aura Mastery Expansion (150 Unique English Words & 1B Rarity)

// 150 Unique English Words for Auras (Low to High Rarity Order)
const auraNames = [
  "Pebble", "Dust", "Leaf", "Breeze", "Spark", "Rain", "Mist", "Stone", "Bloom", "Flare",
  "Steam", "Shadow", "Glint", "Moss", "Frost", "Drip", "Haze", "Grain", "Seed", "Root",
  "Shale", "Clay", "Dew", "Pollen", "Brook", "Gust", "Drift", "Embers", "Tide", "Vapor",
  "Amber", "Cobalt", "Onyx", "Quartz", "Ruby", "Topaz", "Garnet", "Jade", "Silver", "Gold",
  "Basalt", "Slate", "Marble", "Geode", "Cinder", "Sulphur", "Plasma", "Aura", "Prism", "Lens",
  "Comet", "Meteor", "Nebula", "Quasar", "Pulsar", "Nova", "Stellar", "Lunar", "Solar", "Cosmic",
  "Orbit", "Crater", "Eclipse", "Halo", "Aurora", "Void", "Abyss", "Pinnacle", "Nadir", "Apex",
  "Inferno", "Tsunami", "Cyclone", "Blizzard", "Avalanche", "Thunder", "Lightning", "Storm", "Hurricane", "Volcano",
  "Canyon", "Glacier", "Desert", "Jungle", "Forest", "Ocean", "Summit", "Cavern", "Rift", "Fault",
  "Valkyrie", "Paladin", "Titan", "Dragon", "Phoenix", "Hydra", "Behemoth", "Leviathan", "Kraken", "Centaur",
  "Sphinx", "Griffin", "Chimera", "Basilisk", "Wyvern", "Golem", "Spirit", "Specter", "Wraith", "Ghost",
  "Chronos", "Aether", "Aion", "Chaos", "Order", "Gaia", "Ouranos", "Erebus", "Nyx", "Hemera",
  "Valor", "Serenity", "Malice", "Grace", "Fury", "Solitude", "Wisdom", "Justice", "Mercy", "Liberty",
  "Oblivion", "Eternity", "Infinity", "Singularity", "Anomaly", "Entropy", "Paradox", "Dimension", "Universe", "Multiverse",
  "Oracle", "Sovereign", "Catalyst", "Absolute", "Prime", "Origins", "Omega", "Alpha", "Radiance", "ARCHANGEL"
];

// Ensure unique names
const uniqueAuraNames = [...new Set(auraNames)];
while (uniqueAuraNames.length < 150) {
  uniqueAuraNames.push(`Legacy-${uniqueAuraNames.length}`); // Backup
}

// Canonical Rarity Milestones (Sol's RNG Style)
const canonicalRarities = [
    1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 777, 1000, 1500, 2500, 5000, 
    7500, 10000, 25000, 50000, 75000, 100000, 150000, 250000, 350000, 
    500000, 750000, 1000000, 1500000, 2500000, 5000000, 6666666, 
    10000000, 25000000, 50000000, 100000000, 250000000, 500000000, 1000000000
];

// Generate 150 Aura objects with weighted milestone scaling
let generatedRarities = new Set();

let auras = uniqueAuraNames.map((name, index) => {
  let rarityNum;
  if (index === 149) {
      rarityNum = 1000000000;
  } else if (index === 148) {
      rarityNum = 850000000; // Cap right before 10억
  } else if (index === 0) {
      rarityNum = 2; // Temp placeholder
  } else {
      // Map indices to canonical milestones using a smoother curve
      const ratio = index / 148;
      const milestoneIndex = Math.min(canonicalRarities.length - 1, Math.floor(ratio * (canonicalRarities.length - 1)));
      rarityNum = canonicalRarities[milestoneIndex];
      
      // Add variation between milestones
      const nextMilestone = canonicalRarities[milestoneIndex + 1] || rarityNum * 2;
      const step = (nextMilestone - rarityNum) / (150 / canonicalRarities.length);
      rarityNum = Math.floor(rarityNum + (step * (index % (150 / canonicalRarities.length))));
  }

  // Ensure actual display probabilities are all unique (표시 확률 모두 다르게)
  while (generatedRarities.has(rarityNum) || rarityNum <= 1) {
      rarityNum++;
  }
  if (index !== 0) {
      generatedRarities.add(rarityNum);
  }

  let finalName = name;
  let color;
  let effect = 'glow';
  let tier = 1;

  if (index === 149) {
      finalName = "ARCHANGEL";
      color = "#ffffff"; 
      effect = 'masterpiece';
      tier = 5;
  } else {
      const hue = (index * 137.5) % 360;
      color = `hsl(${hue}, 80%, 65%)`;
      if (rarityNum >= 1000000) { tier = 4; effect = 'masterpiece'; }
      else if (rarityNum >= 100000) tier = 3;
      else if (rarityNum >= 10000) tier = 2; // 10k부터 시네마틱 시작
  }
  
  return {
    id: `aura-${index}`,
    index, // 원본 인덱스 저장 (데이터 매핑용)
    name: finalName,
    rarityNum,
    color,
    tier,
    effect,
    secondaryColor: index === 149 ? 'gold' : null
  };
});

// 확률 합 100% 보정을 위한 베이스 아우라(첫 번째 아우라) 확률 밸런싱
let probSum = 0;
for (let i = 1; i < auras.length; i++) {
    probSum += 1 / auras[i].rarityNum;
}
let baseProb = 1 - probSum;
if (baseProb <= 0) baseProb = 0.05; // 오버플로우 방지 (Fallback)
let baseRarity = Math.round(1 / baseProb);
while (generatedRarities.has(baseRarity) || baseRarity <= 1) {
    baseRarity++; // 모든 확률이 다르게 유지되도록
}
generatedRarities.add(baseRarity);
auras[0].rarityNum = baseRarity;

// --- EXCLUSIVE AURAS (Deduplication) ---
const baseExclusiveAuras = [
    { id: 'ex-forest', name: 'Yggdrasil', rarityNum: 100000000, color: '#228b22', tier: 4, effect: 'masterpiece', unskippable: true, biomeId: 'biome-forest' },
    { id: 'ex-ocean', name: 'Poseidon', rarityNum: 150000000, color: '#1e90ff', tier: 4, effect: 'masterpiece', unskippable: true, biomeId: 'biome-ocean' },
    { id: 'ex-life', name: 'Genesis', rarityNum: 250000000, color: '#32cd32', tier: 5, effect: 'masterpiece', unskippable: true, biomeId: 'biome-fountain' },
    { id: 'ex-raibos', name: 'Raibos', rarityNum: 411771, color: '#ffb6c1', tier: 3, effect: 'masterpiece', unskippable: true, biomeId: 'biome-raibos' },
    { id: 'ex-antiraibos', name: 'Anti Raibos', rarityNum: 2009, color: '#4b0082', tier: 3, effect: 'masterpiece', unskippable: true, biomeId: 'biome-antiraibos' },
    { id: 'ex-clover', name: 'Clover God', rarityNum: 777777777, color: '#00fa9a', tier: 5, effect: 'masterpiece', unskippable: true, biomeId: 'biome-clover' },
    { id: 'ex-glitch', name: 'Glitch', rarityNum: 40440440, color: '#ff00ff', tier: 5, effect: 'masterpiece', unskippable: true, biomeId: 'biome-glitch' }
];

// 독점 아우라 이름과 동일한 기존 일반 아우라 데이터 삭제
const exNames = baseExclusiveAuras.map(e => e.name);
auras = auras.filter(a => !exNames.includes(a.name));
// auras에는 붙여넣지 않습니다. (바이옴 전용 캐시 사용)

// --- BIOME SYSTEM ---
const biomes = [
    { id: 'biome-default', name: 'Normal', chance: 1, duration: -1 }, // Default
    { id: 'biome-forest', name: 'Forest', chance: 200, duration: 60 },
    { id: 'biome-ocean', name: 'Ocean', chance: 500, duration: 90 },
    { id: 'biome-fountain', name: 'Fountain of Life', chance: 10000, duration: 30 },
    { id: 'biome-raibos', name: 'Raibos', chance: 1771, duration: 41 },
    { id: 'biome-antiraibos', name: 'Anti Raibos', chance: 2009, duration: 20 },
    { id: 'biome-clover', name: 'Lucky Clover', chance: 7777, duration: 77 },
    { id: 'biome-glitch', name: 'Glitch', chance: 0, duration: 404 }
];

const BIOME_KO = { 'biome-default': '고요한 밤', 'biome-forest': '숲', 'biome-ocean': '바다', 'biome-fountain': '생명의 샘', 'biome-raibos': '라이보스', 'biome-antiraibos': '안티 라이보스', 'biome-clover': '행운의 클로버', 'biome-glitch': '글리치' };
let currentBiome = biomes[0];
let biomeEndTime = 0;

function updateBiome() {
    const now = Date.now() / 1000;
    if (currentBiome.id !== 'biome-default' && now >= biomeEndTime) {
        setBiome('biome-default');
    }
    
    // Calculate biomeLuck from activeBuffs (Additive)
    let biomeLuck = 1.0;
    gameState.activeBuffs.forEach(buff => {
        if (buff.type === 'biome_luck') {
            biomeLuck += buff.mult;
        }
    });

    // 매초 확률 체크
    if (currentBiome.id === 'biome-default') {
        let rolledBiomes = [];
        for(let i=1; i<biomes.length - 1; i++) { // glitch(마지막) 제외
            if(Math.random() * (biomes[i].chance / biomeLuck) < 1) {
                rolledBiomes.push(biomes[i]);
            }
        }
        
        if (rolledBiomes.length >= 2) {
            setBiome('biome-glitch'); // 2개 이상 동시 성공 시 글리치 바이옴
        } else if (rolledBiomes.length === 1) {
            setBiome(rolledBiomes[0].id);
        }
    }
    
    // UI 업데이트 로직 (Global HUD)
    const left = currentBiome.id === 'biome-default' ? 0 : Math.max(0, Math.ceil(biomeEndTime - now));
    setText(document.getElementById('biome-name'), BIOME_KO[currentBiome.id] || currentBiome.name);
    setText(document.getElementById('biome-time'), left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : '');
}

function setBiome(biomeId) {
    const nextBiome = biomes.find(b => b.id === biomeId) || biomes[0];
    currentBiome = nextBiome;
    if (nextBiome.duration > 0) {
        biomeEndTime = (Date.now() / 1000) + nextBiome.duration;
    }
    
    Array.from(document.body.classList).forEach(cls => {
        if (cls.startsWith('biome-')) document.body.classList.remove(cls);
    });
    if (nextBiome.id !== 'biome-default') {
        document.body.classList.add(nextBiome.id);
        showToast(`${BIOME_KO[nextBiome.id]} 바이옴 출현`, '전용 오라를 뽑을 기회입니다');
        questEvent('biome', 1);
    }
    
    // Performance Aura Pool Optimizer 로직 구축
    let tempAuras = auras.map(a => ({...a})); 
    
    if (nextBiome.id === 'biome-forest') {
        let count = 0;
        tempAuras.forEach(a => {
            if (count < 5 && a.name.match(/Nature|Emerald|Breeze|Pebble|Grass|Tree|Leaf/i)) {
                a.rarityNum /= 2; count++;
            }
        });
    } else if (nextBiome.id === 'biome-ocean') {
        let count = 0;
        tempAuras.forEach(a => {
            if (count < 5 && a.name.match(/Ocean|Tide|Dew|Water|Rain|Sea|Blue/i)) {
                a.rarityNum /= 2; count++;
            }
        });
    } else if (nextBiome.id === 'biome-fountain') {
        let count = 0;
        tempAuras.forEach(a => {
            if (count < 3 && a.name.match(/Spirit|Holy|Pollen|Light|Life|Blood/i)) {
                a.rarityNum /= 3; count++;
            }
        });
    }
    
    const activeExclusives = baseExclusiveAuras.filter(ea => ea.biomeId === nextBiome.id);
    sortedAuras = [...tempAuras, ...activeExclusives].sort((a, b) => b.rarityNum - a.rarityNum);
}

setInterval(updateBiome, 1000);



// 7-Tier Item System (30 Items Total - Sol's RNG Theme)
const dropItems = [
  // Common
  { id: 'i1', name: 'Small Coin Bag', type: 'coin_instant', amount: 100, rarity: 'Common', color: 'var(--color-common)', dropRate: 50 },
  { id: 'i2', name: 'Broken Gear', type: 'luck', mult: 1.1, dur: 30, rarity: 'Common', color: 'var(--color-common)', dropRate: 50 },
  { id: 'i3', name: 'Small Potion', type: 'luck', mult: 1.2, dur: 30, rarity: 'Common', color: 'var(--color-common)', dropRate: 80 },
  { id: 'i4', name: 'Lucky Leaf', type: 'luck', mult: 1.3, dur: 20, rarity: 'Common', color: 'var(--color-common)', dropRate: 80 },
  { id: 'i5', name: 'Stone Relic', type: 'luck', mult: 1.5, dur: 45, rarity: 'Common', color: 'var(--color-common)', dropRate: 100 },

  // Uncommon
  { id: 'i6', name: 'Silver Potion', type: 'luck', mult: 1.8, dur: 60, rarity: 'Uncommon', color: 'var(--color-uncommon)', dropRate: 200 },
  { id: 'i7', name: 'Fortune Potion I', type: 'luck', mult: 2.2, dur: 60, rarity: 'Uncommon', color: 'var(--color-uncommon)', dropRate: 250 },
  { id: 'i8', name: 'Iron Magnet', type: 'luck', mult: 2.5, dur: 120, rarity: 'Uncommon', color: 'var(--color-uncommon)', dropRate: 350 },
  { id: 'i9', name: 'Haste Potion', type: 'luck', mult: 1.3, dur: 120, rarity: 'Uncommon', color: 'var(--color-uncommon)', dropRate: 400 },

  // Rare
  { id: 'i10', name: 'Fortune Potion II', type: 'luck', mult: 3.5, dur: 60, rarity: 'Rare', color: 'var(--color-rare)', dropRate: 1200 },
  { id: 'i11', name: 'Magnetic Potion', type: 'luck', mult: 4.5, dur: 300, rarity: 'Rare', color: 'var(--color-rare)', dropRate: 1500 },
  { id: 'i12', name: 'Strange Essence', type: 'luck', mult: 6.0, dur: 60, rarity: 'Rare', color: 'var(--color-rare)', dropRate: 1800 },
  { id: 'i13', name: 'Gilded Coin', type: 'coin_instant', amount: 50000, rarity: 'Rare', color: 'var(--color-rare)', dropRate: 2000 },

  // Epic
  { id: 'i14', name: 'Fortune Potion III', type: 'luck', mult: 10.0, dur: 90, rarity: 'Epic', color: 'var(--color-epic)', dropRate: 5000 },
  { id: 'i15', name: 'Stella\'s Candle', type: 'luck', mult: 15.0, dur: 300, rarity: 'Epic', color: 'var(--color-epic)', dropRate: 7000 },
  { id: 'i16', name: 'Void Potion', type: 'luck', mult: 25.0, dur: 60, rarity: 'Epic', color: 'var(--color-epic)', dropRate: 8000 },
  { id: 'i17', name: 'Diamond Relic', type: 'coin_instant', amount: 500000, rarity: 'Epic', color: 'var(--color-epic)', dropRate: 10000 },

  // Legendary (NEW POTION ADDED)
  { id: 'i18', name: 'Hero\'s Spark', type: 'flat_luck_once', flatBonus: 10000, rarity: 'Legendary', color: 'var(--color-legendary)', dropRate: 50000, desc: 'Next 1 Roll: +10,000 Luck' },
  { id: 'i19', name: 'Heavenly Potion I', type: 'luck', mult: 50.0, dur: 60, rarity: 'Legendary', color: 'var(--color-legendary)', dropRate: 30000 },
  { id: 'i20', name: 'Oblivion Potion', type: 'luck', mult: 75.0, dur: 30, rarity: 'Legendary', color: 'var(--color-legendary)', dropRate: 40000 },

  // Mythic (NEW POTION ADDED)
  { id: 'i21', name: 'Sovereign\'s Grace', type: 'flat_luck_once', flatBonus: 100000, rarity: 'Mythic', color: 'var(--color-mythic)', dropRate: 250000, desc: 'Next 1 Roll: +100,000 Luck' },
  { id: 'i22', name: 'Heavenly Potion II', type: 'luck', mult: 150.0, dur: 60, rarity: 'Mythic', color: 'var(--color-mythic)', dropRate: 100000 },
  { id: 'i23', name: 'Galactic Core', type: 'luck', mult: 200.0, dur: 120, rarity: 'Mythic', color: 'var(--color-mythic)', dropRate: 150000 },

  // Celestial (NEW POTION ADDED)
  { id: 'i24', name: 'Creator\'s Blessing', type: 'flat_luck_once', flatBonus: 1000000, rarity: 'Celestial', color: 'var(--color-celestial)', dropRate: 1000000, desc: 'Next 1 Roll: +1,000,000 Luck' },
  { id: 'i25', name: 'Oblivion\'s Tear', type: 'luck', mult: 250.0, dur: 60, rarity: 'Celestial', color: 'var(--color-celestial)', dropRate: 500000 },
  { id: 'i26', name: 'Creator\'s Touch', type: 'luck', mult: 500.0, dur: 30, rarity: 'Celestial', color: 'var(--color-celestial)', dropRate: 2000000 },

  // Biome Boosters (Special) - Nerfed and Additive Base Values
  { id: 'i27', name: 'Biome Radar I', type: 'biome_luck', mult: 0.5, dur: 120, rarity: 'Rare', color: 'var(--color-rare)', dropRate: 4000 },
  { id: 'i28', name: 'Biome Radar II', type: 'biome_luck', mult: 1.0, dur: 120, rarity: 'Epic', color: 'var(--color-epic)', dropRate: 12000 },
  { id: 'i29', name: 'Dimensional Compass', type: 'biome_luck', mult: 3.0, dur: 180, rarity: 'Legendary', color: 'var(--color-legendary)', dropRate: 50000 },
  { id: 'i30', name: 'Multiverse Key', type: 'biome_luck', mult: 9.0, dur: 300, rarity: 'Mythic', color: 'var(--color-mythic)', dropRate: 200000 }
];




// Random Box (Shop Unique)
const RANDOM_BOX_PRICE = 50000;

const shopGears = [
  { id: 'g1', name: 'Luck Glove', type: 'luck', boost: 0.2, price: 5000, color: '#fca311', desc: '+0.2x Luck' },
  { id: 'g2', name: 'Exo Gauntlet', type: 'luck', boost: 0.5, price: 50000, color: '#ffb703', desc: '+0.5x Luck' },
  { id: 'g3', name: 'Lunar Device', type: 'luck', boost: 1.0, price: 200000, color: '#fb8500', desc: '+1.0x Luck' },
  { id: 'g4', name: 'Solar Device', type: 'luck', boost: 2.0, price: 1000000, color: '#ff5400', desc: '+2.0x Luck' },
  { id: 'g5', name: 'Eclipse Device', type: 'luck', boost: 3.5, price: 5000000, color: '#39ff14', desc: '+3.5x Luck' },
  { id: 'g6', name: 'Galactic Device', type: 'luck', boost: 6.0, price: 25000000, color: 'var(--color-epic)', desc: '+6.0x Luck' },
  { id: 'g7', name: 'Gravitational Device', type: 'luck', boost: 10.0, price: 100000000, color: 'var(--color-legendary)', desc: '+10.0x Luck' },
  { id: 'g8', name: 'Volcanic Device', type: 'luck', boost: 18.0, price: 500000000, color: '#ff0000', desc: '+18.0x Luck' },
  { id: 'g9', name: 'Windstorm Device', type: 'luck', boost: 30.0, price: 2500000000, color: 'var(--color-mythic)', desc: '+30.0x Luck' },
  { id: 'g10', name: 'Subzero Device', type: 'luck', boost: 55.0, price: 10000000000, color: '#00ffff', desc: '+55.0x Luck' },
  { id: 'g11', name: 'Heavenly Core', type: 'luck', boost: 100.0, price: 50000000000, color: 'var(--color-celestial)', desc: '+100.0x Luck' }
];

// 게임 상태
let gameState = {
  totalRolls: 0,
  bestRarityNum: 1,
  coins: 0,
  inventory: {},
  items: {},
  gears: [],
  equippedGears: [], // 기어 장착 시스템 추가 (최대 2개)
  equippedAuraId: null, // 장착 중인 오라 ID
  activeBuffs: [],
  luckMultiplier: 1,
  speedMultiplier: 1,
  pityMode: null,
  flatLuckBonus: 0, // 고정 행운 보너스 (1회용)
  rebirths: 0,
  passiveLevel: 0,
  passiveProgress: 0,
  username: null, // 랭킹용 닉네임
  codex: {},      // 도감: 환생해도 남는 누적 발견 기록
  quests: [],
  questLevel: 0
};

const PASSIVE_THRESHOLD = 1000; // 1000회마다 패시브 레벨업
const REBIRTH_BASE_COST = 1000000;
const REBIRTH_LUCK = 0.15; // 환생마다 최종 행운 +15%

// ---- 도감: 처음 발견한 오라마다 행운이 영구히 오른다
const CODEX_TIERS = [
  { min: 1e8, luck: 1 }, { min: 1e6, luck: 0.4 }, { min: 1e5, luck: 0.2 },
  { min: 1e4, luck: 0.1 }, { min: 500, luck: 0.05 }, { min: 0, luck: 0.02 }
];
// 같은 오라를 10, 100, 1,000번 모으면 별이 붙고, 별 하나마다 그 오라의 도감 행운이 원래 값만큼 더해진다
const STAR_STEPS = [10, 100, 1000];
const starsOf = n => STAR_STEPS.filter(step => n >= step).length;
const allMasterAuras = [...auras, ...baseExclusiveAuras];
const auraById = new Map(allMasterAuras.map(a => [a.id, a]));
const codexLuckOf = aura => CODEX_TIERS.find(t => aura.rarityNum >= t.min).luck * (aura.id.startsWith('ex-') ? 2 : 1);
let codexLuck = null; // 새 오라나 별이 생길 때만 다시 계산
function getCodexLuck() {
  if (codexLuck === null) codexLuck = Object.entries(gameState.codex).reduce((sum, [id, n]) => sum + (auraById.has(id) ? codexLuckOf(auraById.get(id)) * (1 + starsOf(n)) : 0), 0);
  return codexLuck;
}
function collectAura(aura) {
  gameState.inventory[aura.id] = (gameState.inventory[aura.id] || 0) + 1;
  const count = gameState.codex[aura.id] = (gameState.codex[aura.id] || 0) + 1;
  if (count === 1 || STAR_STEPS.includes(count)) {
    codexLuck = null;
    showToast(count === 1 ? `새로운 오라: ${aura.name}` : `${aura.name} 별 ${starsOf(count)}개`, `도감 행운 +${codexLuckOf(aura)}`, aura);
  }
  questEvent('rarity', aura.rarityNum);
}

// 10번째 롤은 행운 2배, 100번째 롤은 5배
const rollBonus = n => n % 100 === 0 ? 5 : n % 10 === 0 ? 2 : 1;

// ---- 퀘스트: 항상 세 개가 열려 있고, 완료할수록 목표와 보상이 커진다
const QUEST_KINDS = {
  roll: { text: g => `오라를 ${g.toLocaleString()}번 뽑기`, goal: lv => Math.min(50000, 50 + 100 * lv * lv) },
  rarity: { text: g => `1/${g.toLocaleString()} 이상 오라 뽑기`, goal: lv => [64, 256, 1000, 5000, 10000, 50000, 100000, 250000, 500000, 1e6, 2.5e6, 5e6, 1e7, 2.5e7, 5e7, 1e8][Math.min(15, lv)], max: true },
  coin: { text: g => `코인 ${formatNumber(g)} 벌기`, goal: lv => Math.round(5000 * Math.pow(2.6, Math.min(lv, 22))) },
  item: { text: g => `아이템 ${g}개 사용`, goal: lv => Math.min(500, 3 + lv * 10) },
  biome: { text: g => `특별한 바이옴 ${g}번 만나기`, goal: lv => Math.min(8, 1 + Math.floor(lv / 3)) }
};
const QUEST_REWARDS = ['i3', 'i5', 'i6', 'i7', 'i8', 'i10', 'i27', 'i11', 'i14', 'i28', 'i15', 'i16', 'i19', 'i29', 'i18', 'i20', 'i22', 'i30', 'i21', 'i23', 'i25'];
function fillQuests() {
  while (gameState.quests.length < 3) {
    const step = Math.floor(gameState.questLevel / 3), used = gameState.quests.map(q => q.kind);
    const kinds = Object.keys(QUEST_KINDS).filter(k => !used.includes(k));
    const kind = kinds[gameState.questLevel * 2 % kinds.length];
    gameState.questLevel++;
    gameState.quests.push({ kind, goal: QUEST_KINDS[kind].goal(step), now: 0, coins: Math.round(2000 * Math.pow(2.2, Math.min(step, 18))), item: QUEST_REWARDS[Math.min(QUEST_REWARDS.length - 1, step)], count: 1 + step % 3 });
  }
}
function questEvent(kind, amount) {
  for (const q of gameState.quests) {
    if (q.kind !== kind || q.now >= q.goal) continue;
    q.now = Math.min(q.goal, QUEST_KINDS[kind].max ? Math.max(q.now, amount) : q.now + amount);
    if (q.now >= q.goal) showToast('퀘스트 완료', QUEST_KINDS[q.kind].text(q.goal));
  }
}
function claimQuest(index) {
  const q = gameState.quests[index];
  if (!q || q.now < q.goal) return;
  gameState.coins += q.coins;
  gameState.items[q.item] = (gameState.items[q.item] || 0) + q.count;
  gameState.quests.splice(index, 1);
  fillQuests();
  updateUI();
  saveGame();
}


// DOM 요소
const auraNameEl = document.getElementById('aura-name');
const auraRarityEl = document.getElementById('aura-rarity');
const totalRollsEl = document.getElementById('total-rolls');
const currentCoinsEl = document.getElementById('current-coins');
const bestRarityEl = document.getElementById('best-rarity');
const inventoryListEl = document.getElementById('auras-list');
const itemListEl = document.getElementById('items-list');
const shopItemsContainerEl = document.getElementById('shop-items-container');
const buffContainerEl = document.getElementById('buff-container');
const rollBtn = document.getElementById('roll-btn');
const autoRollToggle = document.getElementById('auto-roll-toggle');

// 가중치 계산 (가변 캐시)
let sortedAuras = [...auras].sort((a, b) => b.rarityNum - a.rarityNum);

function getActiveMultipliers() {
  let baseLuck = 1 + (gameState.passiveLevel * 0.1) + getCodexLuck();
  let speed = 1 + (gameState.rebirths * 1.0);

  gameState.equippedGears.forEach(gid => {
    const gear = shopGears.find(g => g.id === gid);
    if (!gear) return;
    if (gear.type === 'luck' || gear.type === 'all') baseLuck += gear.boost;
  });

  gameState.activeBuffs.forEach(buff => {
    if (buff.type === 'luck' || buff.type === 'all') baseLuck += (buff.mult - 1);
  });

  // 환생 배수는 마지막에 곱한다
  let luck = baseLuck * (1 + gameState.rebirths * REBIRTH_LUCK);

  if (typeof currentBiome !== 'undefined') {
      if (currentBiome.id === 'biome-fountain') luck *= 2;
      else if (currentBiome.id === 'biome-raibos') luck *= 1.5;
      else if (currentBiome.id === 'biome-antiraibos') luck /= 2009;
      else if (currentBiome.id === 'biome-clover') luck *= (1 + Math.random() * 6.7); // 1 to 7.7
      else if (currentBiome.id === 'biome-glitch') luck *= 10;
  }

  return { luck, speed };
}

async function roll() {
  if (rollBtn.disabled) return;
  
  gameState.totalRolls++;
  
  // 패시브 진행도 업데이트
  gameState.passiveProgress++;
  if (gameState.passiveProgress >= PASSIVE_THRESHOLD) {
      gameState.passiveLevel++;
      gameState.passiveProgress = 0;
  }

  rollBtn.disabled = true;
  document.body.classList.add('is-rolling');
  
  const mults = getActiveMultipliers();
  const currentLuck = mults.luck * rollBonus(gameState.totalRolls) + gameState.flatLuckBonus; // 고정 보너스 합산
  questEvent('roll', 1);
  
  // 1회용 보너스 사용 후 즉시 초기화
  const usedFlatBonus = gameState.flatLuckBonus;
  gameState.flatLuckBonus = 0;
  
  let rollVal = Math.random();
  let cumulative = 0;
  let rolledAura = auras[0]; // 기본 아우라는 다른 모든 확률을 제외한 나머지 구간(100% 보정)을 차지함

  for (const aura of sortedAuras) {
    if (aura.id === auras[0].id) continue; // 베이스 아우라는 루프 확률 합산에서 제외

    if (gameState.pityMode && aura.rarityNum >= gameState.pityMode) {
        rolledAura = aura;
        gameState.pityMode = null;
        break;
    }

    let p = (1 / aura.rarityNum) * currentLuck;
    cumulative += p;

    if (rollVal < cumulative) {
      rolledAura = aura;
      break;
    }
  }

  for (const item of dropItems) {
    if (Math.random() < (1 / item.dropRate)) {
      addItemToInventory(item.id);
      // showItemToast(item); // 알림 표시 (유저 요청으로 삭제)
    }
  }

  // 1:1 코인 보상 (배율 삭제)
  gameState.coins += Math.ceil(rolledAura.rarityNum);
  questEvent('coin', Math.ceil(rolledAura.rarityNum));

  const isFastRoll = document.getElementById('fast-roll-toggle').checked;
  const skipInputEl = document.getElementById('skip-threshold-input');
  let skipLimit = 1000000;
  if (skipInputEl && skipInputEl.value !== "") {
      skipLimit = parseInt(skipInputEl.value) || 1000000;
  }
  
  const eq = getEquippedAura();
  if (isFastRoll && rolledAura.rarityNum < skipLimit && !rolledAura.id.startsWith('ex-')) {
      // 빠른 뽑기: 셔플 및 컷신 생략
      if (eq) {
          auraNameEl.innerText = eq.name;
          auraNameEl.style.color = eq.color;
          auraRarityEl.innerText = `1 / ${eq.rarityNum.toLocaleString()} · 장착 중 (방금: ${rolledAura.name})`;
      } else {
          auraNameEl.innerText = rolledAura.name;
          auraRarityEl.innerText = `1 / ${rolledAura.rarityNum.toLocaleString()}`;
          auraNameEl.style.color = rolledAura.color;
          const sinceShown = Date.now() - (window.lastAuraShown || 0);
          if (window.PixelScene && (sinceShown > 450 || rolledAura.rarityNum >= 10000)) { PixelScene.show(rolledAura, true); window.lastAuraShown = Date.now(); }
      }
      
      if (rolledAura.rarityNum > gameState.bestRarityNum) {
          gameState.bestRarityNum = rolledAura.rarityNum;
          bestRarityEl.innerText = rolledAura.name;
          bestRarityEl.style.color = rolledAura.color;
      }
      
      collectAura(rolledAura);
      
      const now = Date.now();
      if (!window.lastFastRoll || now - window.lastFastRoll > 250) {
          updateUI();
          saveGame();
          window.lastFastRoll = now;
      }
      
      rollBtn.disabled = false;
      document.body.classList.remove('is-rolling');
      return; 
  }

  if (!eq && window.PixelScene) PixelScene.rollStart();
  const shuffleInterval = setInterval(() => {
    if (eq) return;
    const randomAura = auras[Math.floor(Math.random() * auras.length)];
    auraNameEl.innerText = randomAura.name;
    auraNameEl.style.color = randomAura.color;
  }, 50);

  const baseDelay = rolledAura.rarityNum >= 1000000 ? 2000 : 800;
  const actualDelay = Math.max(50, baseDelay / mults.speed);
  await new Promise(r => setTimeout(r, actualDelay));

  clearInterval(shuffleInterval);
  document.body.classList.remove('is-rolling');
  await displayResult(rolledAura);
  saveGame();
  updateUI();

  // 버튼 상태 복구
  setTimeout(() => {
     rollBtn.disabled = false;
  }, 50);
}

async function displayResult(aura) {
  const eq = getEquippedAura();
  if (eq) {
    auraNameEl.innerText = eq.name;
    auraNameEl.style.color = eq.color;
    auraRarityEl.innerText = `1 / ${eq.rarityNum.toLocaleString()} · 장착 중 (방금: ${aura.name})`;
  } else {
    auraNameEl.innerText = aura.name;
    auraNameEl.style.color = aura.color;
    auraRarityEl.innerText = `1 / ${aura.rarityNum.toLocaleString()}`;
    if (window.PixelScene) PixelScene.show(aura);
  }
  collectAura(aura);
  
  if (aura.rarityNum > gameState.bestRarityNum) {
    gameState.bestRarityNum = aura.rarityNum;
    bestRarityEl.innerText = aura.name;
    bestRarityEl.style.color = aura.color;
    syncRankings(); // 즉시 동기화
  }

  const skipInputEl = document.getElementById('skip-threshold-input');
  let csThreshold = 50000;
  if (skipInputEl && skipInputEl.value !== "") {
      const parsed = parseInt(skipInputEl.value);
      if (!isNaN(parsed) && parsed > 50000) {
          csThreshold = parsed;
      }
  }

  // 1/50,000 이상인 경우 새 컷신 엔진 트리거 (혹은 유저가 설정한 더 높은 컷신 기준)
  // 단, 독점 아우라(ex-)는 유저 스킵 설정을 철저히 무시하고 무조건 재생합니다.
  if (aura.rarityNum >= csThreshold || aura.id.startsWith('ex-')) {
    if (window.triggerAdvancedCutscene) {
        await window.triggerAdvancedCutscene(aura);
        if (eq && window.PixelScene) PixelScene.show(eq, true);
    }
  }
}


function addItemToInventory(itemId) {
  gameState.items[itemId] = (gameState.items[itemId] || 0) + 1;
}

function useItem(itemId, isBatch = false) {
  const item = dropItems.find(i => i.id === itemId);
  if (!item && itemId !== 'random_box') return;
  if ((gameState.items[itemId] || 0) <= 0) return;

  gameState.items[itemId]--;
  questEvent('item', 1);
  
   if (itemId === 'random_box') {
       for (let i = 0; i < 5; i++) {
           const rand = Math.random();
           let selectedRarity = 'Common';
           // --- 보상 확률 대폭 상향 (유저 요청) ---
           if (rand < 1/5000) selectedRarity = 'Celestial';      // 1/50000 -> 1/5000 (10배 상향)
           else if (rand < 1/1000) selectedRarity = 'Mythic';    // 1/10000 -> 1/1000 (10배 상향)
           else if (rand < 1/400) selectedRarity = 'Legendary';  // 1/2000 -> 1/400 (5배 상향)
           else if (rand < 1/150) selectedRarity = 'Epic';       // 1/500 -> 1/150 (약 3.3배 상향)
           else if (rand < 1/50) selectedRarity = 'Rare';         // 1/100 -> 1/50 (2배 상향)
           else if (rand < 1/10) selectedRarity = 'Uncommon';     // 1/20 -> 1/10 (2배 상향)
           else selectedRarity = 'Common';

           const possibleItems = dropItems.filter(it => it.itRarity === selectedRarity || it.rarity === selectedRarity);
           if (possibleItems.length > 0) {
              const reward = possibleItems[Math.floor(Math.random() * possibleItems.length)];
              addItemToInventory(reward.id);
           } else {
              // 폴백: 아이템이 없는 등급일 경우 다시 Common 지급
              addItemToInventory('i1');
           }
       }
  } else if (item.type === 'random_clover') {
      gameState.luckyRollsLeft = 3;
      gameState.randomLuckAmount = Math.max(1, Math.floor(1 + 999999 * Math.pow(Math.random(), 8)));
      showToast('신비한 클로버', `행운이 ${gameState.randomLuckAmount.toLocaleString()}배 증가합니다`);
  } else if (item.type === 'coin_instant') {
      gameState.coins += item.amount;
  } else if (item.type === 'flat_luck_once') {
      // 1회용 고정 행운 보너스 누적 (다음 1번 뽑기에 적용)
      gameState.flatLuckBonus += item.flatBonus;
  } else {
    const existing = gameState.activeBuffs.find(b => b.id === item.id);
    if (existing) {
      existing.endTime += (item.dur * 1000); // 시간 누적 시킴
    } else {
      gameState.activeBuffs.push({
        id: item.id,
        name: item.name,
        type: item.type,
        mult: item.mult,
        endTime: Date.now() + (item.dur * 1000),
        color: item.color
      });
    }
  }
  
  if (!isBatch) {
    updateUI();
    saveGame();
  }
}

function useAllItems(itemId) {
    const count = gameState.items[itemId] || 0;
    if (count <= 0) return;
    
    for (let i = 0; i < count; i++) {
        useItem(itemId, true);
    }
    updateUI();
    saveGame();
}

function formatNumber(num) {
  if (num >= 1e33) return (num / 1e33).toFixed(2) + 'Dc';
  if (num >= 1e30) return (num / 1e30).toFixed(2) + 'No';
  if (num >= 1e27) return (num / 1e27).toFixed(2) + 'Oc';
  if (num >= 1e24) return (num / 1e24).toFixed(2) + 'Sp';
  if (num >= 1e21) return (num / 1e21).toFixed(2) + 'Sx';
  if (num >= 1e18) return (num / 1e18).toFixed(2) + 'Qi';
  if (num >= 1e15) return (num / 1e15).toFixed(2) + 'Qd';
  if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
  return Math.floor(num).toLocaleString();
}

function showToast(title, body, aura) {
    const box = document.getElementById('toast-container');
    if (!box) return;
    while (box.childElementCount >= 3) box.firstElementChild.remove();
    const el = document.createElement('div');
    el.className = 'item-toast';
    el.innerHTML = (aura ? auraIcon(aura.id) : '') + '<div><b></b><span></span></div>';
    el.querySelector('b').textContent = title;
    el.querySelector('span').textContent = body || '';
    box.appendChild(el);
    setTimeout(() => el.remove(), 3200);
}
function setText(el, text) { if (el && el.textContent !== String(text)) el.textContent = text; }
function auraSheetPos(id) {
  const m = /^aura-(\d+)$/.exec(id);
  const i = m ? +m[1] : 150 + Math.max(0, baseExclusiveAuras.findIndex(a => a.id === id));
  return `${-(i % 16) * 64}px ${-((i / 16) | 0) * 64}px`;
}
const auraIcon = id => `<i class="pxi" style="background-position:${window.PixelScene ? PixelScene.iconPos(id) : auraSheetPos(id)}"></i>`;
const itemIcon = i => `<i class="pxi it" style="background-position:-${i % 8 * 64}px -${Math.floor(i / 8) * 64}px"></i>`;

function updateBuffs() {
  const now = Date.now();
  gameState.activeBuffs = gameState.activeBuffs.filter(b => b.endTime > now);
  renderBuffs();
}

function renderBuffs() {
  const multis = getActiveMultipliers();
  let biomeLuck = 1.0;
  let longest = 0;
  gameState.activeBuffs.forEach(buff => {
    if (buff.type === 'biome_luck') biomeLuck += buff.mult; else longest = Math.max(longest, buff.endTime);
  });
  const left = Math.ceil((longest - Date.now()) / 1000);
  setText(document.getElementById('hud-luck'), `x${multis.luck >= 1000 ? formatNumber(multis.luck) : multis.luck.toFixed(2)}${gameState.flatLuckBonus > 0 ? ` +${formatNumber(gameState.flatLuckBonus)}` : ''}`);
  setText(document.getElementById('hud-buff'), left > 0 ? `물약 ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : '');
  setText(document.getElementById('hud-biome-rate'), biomeLuck > 1 ? `바이옴 확률 x${biomeLuck.toFixed(1)}` : '');
  const next = gameState.totalRolls + 1, pips = document.getElementById('bonus-pips');
  if (pips.dataset.n !== String(next)) {
    pips.dataset.n = next;
    const done = gameState.totalRolls % 10;
    [...pips.children].forEach((el, i) => { el.className = i < done ? 'on' : ''; });
    setText(document.getElementById('bonus-text'), rollBonus(next) > 1 ? `이번 롤 행운 x${rollBonus(next)}` : `x5 보너스까지 ${100 - gameState.totalRolls % 100}`);
  }
}

const isTabOpen = name => document.getElementById(`${name}-list`).classList.contains('active-list');
const listSignatures = {};
function rebuildIfChanged(key, signature, build) {
  if (listSignatures[key] === signature) return;
  listSignatures[key] = signature;
  build();
}

function getEquippedAura() {
  if (!gameState.equippedAuraId || (gameState.inventory[gameState.equippedAuraId] || 0) <= 0) return null;
  return auraById.get(gameState.equippedAuraId) || null;
}

function renderEquippedBanner() {
  const eq = getEquippedAura();
  if (!eq) return;
  auraNameEl.innerText = eq.name;
  auraNameEl.style.color = eq.color;
  auraRarityEl.innerText = `1 / ${eq.rarityNum.toLocaleString()} · 장착 중`;
  if (window.PixelScene) PixelScene.show(eq, true);
}

function toggleEquipAura(id) {
  const aura = auraById.get(id);
  if (!aura || (gameState.inventory[id] || 0) <= 0) return;
  if (gameState.equippedAuraId === id) {
    gameState.equippedAuraId = null;
    auraNameEl.innerText = '별이 기다립니다';
    auraNameEl.style.color = '';
    auraRarityEl.innerText = '뽑기를 눌러 오라를 불러내세요';
    showToast('오라 장착 해제', aura.name, aura);
  } else {
    gameState.equippedAuraId = id;
    auraNameEl.innerText = aura.name;
    auraNameEl.style.color = aura.color;
    auraRarityEl.innerText = `1 / ${aura.rarityNum.toLocaleString()} · 장착 중`;
    if (window.PixelScene) PixelScene.show(aura);
    showToast('오라 장착', `${aura.name} (1 / ${aura.rarityNum.toLocaleString()})`, aura);
  }
  saveGame();
  updateUI();
}

function renderInventory() {
  const ids = Object.keys(gameState.inventory).filter(id => auraById.has(id)).sort((a, b) =>
    (b.startsWith('ex-') - a.startsWith('ex-')) || auraById.get(b).rarityNum - auraById.get(a).rarityNum);
  const eqId = getEquippedAura() ? gameState.equippedAuraId : '';
  rebuildIfChanged('auras', `${ids.join()}|${eqId}`, () => {
    inventoryListEl.innerHTML = ids.map(id => {
      const aura = auraById.get(id);
      const eq = eqId === id;
      const replay = aura.rarityNum >= 50000 || id.startsWith('ex-');
      return `<li class="inv-item">${auraIcon(id)}<div class="inv-item-info"><span class="inv-item-name" style="color:${aura.color}">${aura.name}${eq ? ' <em>장착 중</em>' : ''}</span><span class="inv-item-desc">1 / ${aura.rarityNum.toLocaleString()}</span></div>
        <div class="inv-side"><span class="inv-item-count" data-id="${id}"></span><button class="use-btn ${eq ? 'on' : ''}" onclick="toggleEquipAura('${id}')">${eq ? '해제' : '장착'}</button>${replay ? `<button class="use-btn" onclick="replayAuraCutscene('${id}')">다시 보기</button>` : ''}</div></li>`;
    }).join('') || '<li class="empty">아직 뽑은 오라가 없습니다. 뽑기를 눌러 보세요.</li>';
  });
  inventoryListEl.querySelectorAll('[data-id]').forEach(el => setText(el, `x${formatNumber(gameState.inventory[el.dataset.id])}`));
}

function itemDetail(item) {
  if (item.type === 'luck') return `행운 x${item.mult}, ${item.dur}초`;
  if (item.type === 'coin_instant') return `코인 +${item.amount.toLocaleString()}`;
  if (item.type === 'flat_luck_once') return `다음 1회 행운 +${item.flatBonus.toLocaleString()}`;
  if (item.type === 'biome_luck') return `바이옴 확률 +${item.mult * 100}%, ${item.dur}초`;
  return item.desc || '';
}

function renderItems() {
  const ids = Object.keys(gameState.items).filter(id => gameState.items[id] > 0 && (id === 'random_box' || dropItems.some(i => i.id === id)));
  ids.sort((a, b) => dropItems.findIndex(i => i.id === b) - dropItems.findIndex(i => i.id === a));
  rebuildIfChanged('items', ids.join(), () => {
    itemListEl.innerHTML = ids.map(id => {
      const index = dropItems.findIndex(i => i.id === id);
      const item = index >= 0 ? dropItems[index] : { name: '랜덤 상자', color: 'var(--color-epic)', desc: '무작위 아이템 5개' };
      return `<li class="inv-item">${itemIcon(index >= 0 ? index : 30)}<div class="inv-item-info"><span class="inv-item-name" style="color:${item.color}">${item.name} <em data-item="${id}"></em></span><span class="inv-item-desc">${itemDetail(item)}</span></div>
        <div class="inv-side"><button class="use-btn" onclick="useItem('${id}')">사용</button><button class="use-btn" onclick="useAllItems('${id}')">모두</button></div></li>`;
    }).join('') || '<li class="empty">아이템이 없습니다. 오라를 뽑다 보면 가끔 떨어집니다.</li>';
  });
  itemListEl.querySelectorAll('[data-item]').forEach(el => setText(el, `x${gameState.items[el.dataset.item]}`));
}

function renderShop() {
  const G = gameState, affordable = shopGears.filter(g => G.coins >= g.price).length;
  rebuildIfChanged('shop', [G.gears, G.equippedGears, affordable, G.coins >= RANDOM_BOX_PRICE].join('|'), () => {
    shopItemsContainerEl.innerHTML = `<div class="list-head">장착 중인 장비 ${G.equippedGears.length} / 2</div>
      <div class="inv-item">${itemIcon(30)}<div class="inv-item-info"><span class="inv-item-name" style="color:var(--color-epic)">랜덤 상자</span><span class="inv-item-desc">무작위 아이템 5개</span><span class="price">${RANDOM_BOX_PRICE.toLocaleString()}</span></div>
        <div class="inv-side"><button class="use-btn buy" ${G.coins >= RANDOM_BOX_PRICE ? '' : 'disabled'} onclick="buyBox(1)">1개</button><button class="use-btn" ${G.coins >= RANDOM_BOX_PRICE ? '' : 'disabled'} onclick="buyBox('max')">최대</button></div></div>`
      + shopGears.map((gear, i) => {
        const owned = G.gears.includes(gear.id), on = G.equippedGears.includes(gear.id);
        const button = owned ? `<button class="use-btn ${on ? 'on' : ''}" onclick="toggleGear('${gear.id}')">${on ? '해제' : '장착'}</button>`
          : `<button class="use-btn buy" ${G.coins >= gear.price ? '' : 'disabled'} onclick="buyGear('${gear.id}')">구입</button>`;
        return `<div class="inv-item ${owned ? 'owned' : ''}">${itemIcon(31 + i)}<div class="inv-item-info"><span class="inv-item-name" style="color:${gear.color}">${gear.name}</span><span class="inv-item-desc">행운 +${gear.boost}</span>${owned ? '' : `<span class="price">${formatNumber(gear.price)}</span>`}</div><div class="inv-side">${button}</div></div>`;
      }).join('');
  });
}

function renderCodex() {
  const list = document.getElementById('codex-list'), found = Object.keys(gameState.codex).filter(id => auraById.has(id));
  const stars = found.reduce((n, id) => n + starsOf(gameState.codex[id]), 0);
  rebuildIfChanged('codex', found.length + ',' + stars, () => {
    const all = [...auras].sort((a, b) => a.rarityNum - b.rarityNum).concat(baseExclusiveAuras);
    const scroll = list.scrollTop;
    list.innerHTML = `<div class="list-head">발견 ${found.length} / ${all.length}, 영구 행운 +${getCodexLuck().toFixed(2)}<small>별 ${stars} / ${all.length * 3}. 같은 오라를 10, 100, 1,000번 뽑으면 별을 얻습니다. 환생해도 남습니다.</small></div><div class="codex-grid">`
      + all.map(a => `<button class="codex-cell ${gameState.codex[a.id] ? 'found' : ''}" data-id="${a.id}" aria-label="${gameState.codex[a.id] ? a.name : '미발견'}">${auraIcon(a.id)}<span>${'★'.repeat(starsOf(gameState.codex[a.id] || 0))}</span></button>`).join('') + '</div><div id="codex-info">칸을 누르면 정보가 보입니다</div>';
    list.scrollTop = scroll;
    list.querySelector('.codex-grid').onclick = e => {
      const cell = e.target.closest('.codex-cell'); if (!cell) return;
      const a = auraById.get(cell.dataset.id), n = gameState.codex[a.id];
      const biome = a.biomeId ? `, ${BIOME_KO[a.biomeId]} 바이옴 전용` : '';
      setText(document.getElementById('codex-info'), n ? `${a.name}: 1/${a.rarityNum.toLocaleString()}, ${n.toLocaleString()}번 획득, 행운 +${(codexLuckOf(a) * (1 + starsOf(n))).toFixed(2)}` : `???: 1/${a.rarityNum.toLocaleString()}${biome}`);
    };
  });
}

function renderQuests() {
  const list = document.getElementById('quests-list');
  rebuildIfChanged('quests', JSON.stringify(gameState.quests), () => {
    list.innerHTML = '<div class="list-head">퀘스트<small>완료할수록 목표와 보상이 커집니다</small></div>' + gameState.quests.map((q, i) => {
      const index = dropItems.findIndex(d => d.id === q.item), done = q.now >= q.goal;
      return `<div class="inv-item quest ${done ? 'done' : ''}">${itemIcon(index)}<div class="inv-item-info"><span class="inv-item-name">${QUEST_KINDS[q.kind].text(q.goal)}</span><span class="inv-item-desc">${dropItems[index].name} x${q.count}, 코인 ${formatNumber(q.coins)}</span><span class="bar"><b style="width:${Math.min(100, q.now / q.goal * 100)}%"></b></span></div><div class="inv-side"><button class="use-btn buy" ${done ? '' : 'disabled'} onclick="claimQuest(${i})">받기</button></div></div>`;
    }).join('');
  });
  document.getElementById('tab-quests').classList.toggle('ready', gameState.quests.some(q => q.now >= q.goal));
}

function buyBox(amount) {
    let count = 1;
    if (amount === 'max') {
        count = Math.floor(gameState.coins / RANDOM_BOX_PRICE);
    } else if (typeof amount === 'number') {
        count = amount;
    }
    
    if (count <= 0) return;
    
    const totalCost = count * RANDOM_BOX_PRICE;
    if (gameState.coins >= totalCost) {
        gameState.coins -= totalCost;
        gameState.items['random_box'] = (gameState.items['random_box'] || 0) + count;
        updateUI();
        saveGame();
    } else {
        showToast('코인이 부족합니다', `${formatNumber(totalCost)} 코인이 필요합니다`);
    }
}

function toggleGear(gearId) {
    const idx = gameState.equippedGears.indexOf(gearId);
    if (idx > -1) {
        // 이미 장착됨 -> 해제
        gameState.equippedGears.splice(idx, 1);
    } else {
        // 장착 시도 -> 슬롯 확인 (2개 제한)
        if (gameState.equippedGears.length >= 2) {
            showToast('장비 칸이 가득 찼습니다', '먼저 하나를 해제하세요 (최대 2개)');
            return;
        }
        gameState.equippedGears.push(gearId);
    }
    updateUI();
    saveGame();
}

function buyGear(gearId) {
  const gear = shopGears.find(g => g.id === gearId);
  if (gear && gameState.coins >= gear.price && !gameState.gears.includes(gearId)) {
    gameState.coins -= gear.price;
    gameState.gears.push(gearId);
    updateUI();
    saveGame();
  }
}

function renderRebirth() {
    const n = gameState.rebirths, cost = REBIRTH_BASE_COST * Math.pow(5, n), can = gameState.coins >= cost;
    rebuildIfChanged('rebirth', [n, gameState.passiveLevel, can, Math.floor(Math.min(1, gameState.coins / cost) * 50), getCodexLuck().toFixed(2)].join(), () => {
        const row = (name, now, next) => `<div class="rebirth-stat-item"><span>${name}</span><span class="rebirth-stat-val">${now}${next ? ` <small>→ ${next}</small>` : ''}</span></div>`;
        document.getElementById('rebirth-list').innerHTML = `<div class="rebirth-panel-content"><div class="rebirth-title">환생 ${n}회</div><div class="rebirth-stat-box">
            ${row('최종 행운', `+${Math.round(n * REBIRTH_LUCK * 100)}%`, `+${Math.round((n + 1) * REBIRTH_LUCK * 100)}%`)}
            ${row('뽑기 속도', `x${1 + n}`, `x${2 + n}`)}
            ${row('누적 뽑기 행운', `+${(gameState.passiveLevel * 0.1).toFixed(1)}`)}
            ${row('도감 행운', `+${getCodexLuck().toFixed(2)}`)}</div>
            <p>코인, 장비, 아이템, 보유 오라가 초기화됩니다. 도감과 퀘스트, 누적 뽑기 행운은 그대로 남습니다.</p>
            <span class="bar"><b style="width:${Math.min(100, gameState.coins / cost * 100)}%"></b></span><div class="rebirth-cost">${formatNumber(cost)} 코인 필요</div>
            <button class="rebirth-btn" ${can ? '' : 'disabled'} onclick="performRebirth()">${can ? '환생하기' : '코인이 부족합니다'}</button></div>`;
    });
}

function performRebirth() {
    const cost = REBIRTH_BASE_COST * Math.pow(5, gameState.rebirths);
    if (gameState.coins >= cost) {
        if (!confirm("환생할까요? 코인, 장비, 아이템, 보유 오라가 초기화됩니다. 도감은 남습니다.")) return;
        
        gameState.coins = 0;
        gameState.rebirths++;
        gameState.gears = [];
        gameState.equippedGears = [];
        gameState.activeBuffs = [];
        gameState.inventory = {}; // 아우라도 초기화 (기존에 있었으나 위치 조정)
        gameState.equippedAuraId = null;
        gameState.items = {};
        auraNameEl.innerText = '별이 기다립니다';
        auraNameEl.style.color = '';
        auraRarityEl.innerText = '뽑기를 눌러 오라를 불러내세요';
        gameState.bestRarityNum = 1;
        gameState.pityMode = null;
        gameState.luckyRollsLeft = 0;
        gameState.randomLuckAmount = 1;
        
        saveGame();
        updateUI();
        if (window.PixelScene) PixelScene.celebrate();
        showToast('환생했습니다', `최종 행운 +${Math.round(gameState.rebirths * REBIRTH_LUCK * 100)}%`);
    }
}

function updateUI() {
  setText(totalRollsEl, gameState.totalRolls.toLocaleString());
  setText(currentCoinsEl, formatNumber(gameState.coins));
  setText(document.getElementById('passive-level'), `+${(gameState.passiveLevel * 0.1).toFixed(1)}`);
  setText(document.getElementById('next-boost-rolls'), (PASSIVE_THRESHOLD - gameState.passiveProgress).toLocaleString());
  setText(document.getElementById('codex-count'), `${Object.keys(gameState.codex).length} / ${allMasterAuras.length}`);
  if (isTabOpen('auras')) renderInventory();
  if (isTabOpen('items')) renderItems();
  if (isTabOpen('shop')) renderShop();
  if (isTabOpen('codex')) renderCodex();
  if (isTabOpen('rebirth')) renderRebirth();
  renderQuests();
}

const SAVE_KEY = 'sols-rng-save-v2';

function saveGame() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
}

function loadGame() {
  const saved = localStorage.getItem(SAVE_KEY);
  if (saved) {
    const parsed = JSON.parse(saved);
    gameState = { ...gameState, ...parsed };
    
    // 신규 필드 누락 방지 (기존 세이브 유저용)
    if (gameState.passiveLevel === undefined) gameState.passiveLevel = 0;
    if (gameState.passiveProgress === undefined) gameState.passiveProgress = 0;
    if (gameState.rebirths === undefined) gameState.rebirths = 0;
    if (gameState.equippedAuraId === undefined) gameState.equippedAuraId = null;
    if (gameState.equippedAuraId && (gameState.inventory[gameState.equippedAuraId] || 0) <= 0) gameState.equippedAuraId = null;
    // 도감이 생기기 전의 저장: 가진 오라를 발견한 것으로 친다
    if (!parsed.codex) gameState.codex = Object.fromEntries(Object.entries(gameState.inventory).filter(([id]) => auraById.has(id)));

    const bestAura = [...allMasterAuras].sort((a,b) => b.rarityNum - a.rarityNum).find(a => a.rarityNum === gameState.bestRarityNum);
    if (bestAura) {
      bestRarityEl.innerText = bestAura.name;
      bestRarityEl.style.color = bestAura.color;
    }
    renderEquippedBanner();
    updateUI();
  }
}

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.list-view').forEach(l => l.classList.remove('active-list'));
    btn.classList.add('active');
    const tabId = btn.id.replace('tab-', '');
    document.getElementById(`${tabId}-list`).classList.add('active-list');
    
    if (tabId === 'ranking') fetchLeaderboard();
    updateUI();
  });
});

const API_BASE = location.protocol === "file:" ? "http://localhost:3000/api" : "/api";

function setUsername() {
    const name = prompt("랭킹에 표시될 닉네임을 입력해주세요 (최대 12자):");
    if (name && name.trim().length > 0) {
        gameState.username = name.trim().substring(0, 12);
        saveGame();
        syncRankings();
        return true;
    }
    return false;
}

// --- Security Layers ---
const _k = [114,65,105,66,111,83,95,115,69,99,82,101,84,95,107,69,121,95,50,48,50,54,95,33,64,35];
const _gK = () => String.fromCharCode(..._k);

async function _h256(msg, key) {
    try {
        const enc = new TextEncoder();
        const keyData = enc.encode(key);
        const cryptoKey = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
        const signature = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(msg));
        return Array.from(new Uint8Array(signature)).map(b => b.toString(16).padStart(2, '0')).join('');
    } catch(e) { return ""; }
}

function _xE(str, key) {
    const utf8Bytes = new TextEncoder().encode(str);
    const keyBytes = new TextEncoder().encode(key);
    const res = new Uint8Array(utf8Bytes.length);
    for(let i=0; i<utf8Bytes.length; i++) {
        res[i] = utf8Bytes[i] ^ keyBytes[i % keyBytes.length];
    }
    let binary = '';
    for(let i=0; i<res.byteLength; i++) {
        binary += String.fromCharCode(res[i]);
    }
    return btoa(binary);
}

async function syncRankings() {
    if (!gameState.username) return;

    const bestAura = [...auras, ...baseExclusiveAuras].find(a => a.rarityNum === gameState.bestRarityNum);
    
    try {
        const statsObj = {
            rolls: { value: gameState.totalRolls || 0 },
            rarity: { value: gameState.bestRarityNum || 0, extra: bestAura ? bestAura.name : "None" },
            coins: { value: gameState.coins || 0 },
            rebirths: { value: gameState.rebirths || 0 },
            raibos_admin_tokens: { value: 0 } // Honeypot
        };

        const rawJson = JSON.stringify({
            username: gameState.username,
            stats: statsObj
        });

        const kStr = _gK();
        const payloadStr = _xE(rawJson, kStr);
        const ts = Date.now();
        const dataToSign = ts + payloadStr;
        
        const sig = await _h256(dataToSign, kStr);
        if (!sig) return;

        await fetch(`${API_BASE}/rank/update`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                payload: payloadStr,
                signature: sig,
                timestamp: ts
            })
        });
    } catch (e) {
        console.warn("Ranking server not reachable or crypto error.");
    }
}

async function fetchLeaderboard() {
    const container = document.getElementById('ranking-items-container');
    const category = document.getElementById('ranking-category').value;
    
    try {
        const res = await fetch(`${API_BASE}/rank/leaderboard`);
        const data = await res.json();
        renderLeaderboard(data[category], category);
    } catch (e) {
        container.innerHTML = '<div style="text-align:center; padding:20px; color:#ff6666;">Server offline</div>';
    }
}

function renderLeaderboard(list, category) {
    const container = document.getElementById('ranking-items-container');
    container.innerHTML = '';

    if (!list || list.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding:20px; color:#666;">No data yet</div>';
        return;
    }

    list.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'rank-item';
        
        let displayValue = item.value.toLocaleString();
        if (category === 'coins') displayValue = formatNumber(item.value);
        if (category === 'rarity') displayValue = `1/${item.value.toLocaleString()}`;

        div.innerHTML = `
            <div class="rank-num">${index + 1}</div>
            <div class="rank-info">
                <span class="rank-username">${item.username}</span>
                <span class="rank-value">${displayValue}</span>
                ${item.extra ? `<span class="rank-extra">${item.extra}</span>` : ''}
            </div>
        `;
        container.appendChild(div);
    });
}

// 자동 연동: 1분마다 혹은 중요한 시점에 동기화
setInterval(syncRankings, 60000);

document.getElementById('refresh-ranking').addEventListener('click', fetchLeaderboard);
document.getElementById('ranking-category').addEventListener('change', fetchLeaderboard);

// "RANKING" 탭 클릭 시 닉네임 없으면 설정 유도
document.getElementById('tab-ranking').addEventListener('click', () => {
    if (!gameState.username) {
        setUsername();
    }
});

rollBtn.addEventListener('click', roll);
const resetBtn = document.getElementById('reset-btn');
if (resetBtn) {
  resetBtn.onclick = () => {
    if (confirm('모든 데이터를 초기화하시겠습니까?')) {
      localStorage.clear();
      location.reload();
    }
  };
}
document.getElementById('save-btn').addEventListener('click', () => {
  saveGame();
  showToast('저장했습니다', '');
});

function autoRollLoop() {
  updateBuffs();
  if (!autoRollToggle.checked) return;
  const batch = Math.min(20, Math.max(1, Math.floor(getActiveMultipliers().speed / 10)));
  for (let i = 0; i < batch && !rollBtn.disabled; i++) roll();
}

// 진정한 백그라운드 구동을 위한 Web Worker (브라우저 스로틀링 완전 우회)
const workerCode = `
  let interval;
  self.onmessage = function(e) {
      if (e.data.cmd === 'start') {
          interval = setInterval(() => self.postMessage('tick'), e.data.delay);
      } else if (e.data.cmd === 'stop') {
          clearInterval(interval);
      }
  };
`;
const blob = new Blob([workerCode], {type: 'application/javascript'});
const bgWorker = new Worker(URL.createObjectURL(blob));

bgWorker.onmessage = function() {
    autoRollLoop();
};

let currentWorkerDelay = 100;
function updateWorkerSpeed() {
    const mults = getActiveMultipliers();
    const fastRollDelay = Math.max(10, 100 / mults.speed);
    if (Math.abs(currentWorkerDelay - fastRollDelay) > 5) {
        currentWorkerDelay = fastRollDelay;
        bgWorker.postMessage({ cmd: 'stop' });
        bgWorker.postMessage({ cmd: 'start', delay: currentWorkerDelay });
    }
}

// 1초 주기로 스피드 배수 갱신 확인
setInterval(updateWorkerSpeed, 1000);
bgWorker.postMessage({ cmd: 'start', delay: currentWorkerDelay });

function replayAuraCutscene(id) {
    const aura = allMasterAuras.find(a => a.id === id);
    if (aura && window.triggerAdvancedCutscene) {
        window.triggerAdvancedCutscene(aura);
    }
}


loadGame();
fillQuests();
updateUI();
window.addEventListener('DOMContentLoaded', renderEquippedBanner);
