const fs = require('fs');

// 1. Auras (150 total)
const existingAuras = [
  { id: '1', name: 'Pebble', weight: 1, rarityNum: 2, color: 'var(--color-common)', effect: 'none' },
  { id: '2', name: 'Breeze', weight: 2, rarityNum: 6, color: 'var(--color-good)', effect: 'none' },
  { id: '3', name: 'Crystal', weight: 4, rarityNum: 25, color: 'var(--color-rare)', effect: 'glow' },
  { id: '4', name: 'Stardust', weight: 5, rarityNum: 100, color: 'var(--color-epic)', effect: 'glow' },
  { id: 'ex-1', name: 'Dew', rarityNum: 180, color: '#add8e6', effect: 'glow' },
  { id: 'ex-2', name: 'Pollen', rarityNum: 350, color: '#f0e68c', effect: 'glow' },
  { id: 'n1', name: 'Inferno', weight: 6, rarityNum: 600, color: 'var(--color-legendary)', effect: 'glow' },
  { id: 'ex-3', name: 'Spark', rarityNum: 1200, color: '#ffa500', effect: 'glow' },
  { id: '5', name: 'Luminance', weight: 7, rarityNum: 2500, color: '#ffff00', effect: 'glow' },
  { id: 'ex-4', name: 'Tide', rarityNum: 5000, color: '#0000ff', effect: 'glow' },
  { id: '6', name: 'Void Walker', weight: 9, rarityNum: 10000, color: 'var(--color-mythical)', effect: 'glow' },
  { id: 'n3', name: 'Bloodlust', weight: 10, rarityNum: 25000, color: '#8b0000', effect: 'glow' },
  { id: 'n4', name: 'Nebula', weight: 11, rarityNum: 50000, color: '#9370db', effect: 'glow' },
  { id: 'ex-5', name: 'Quasar', rarityNum: 150000, color: '#ff00ff', effect: 'glow' },
  { id: '7', name: 'Archangel', weight: 12, rarityNum: 250000, color: 'var(--color-divine)', effect: 'glow' },
  { id: 'ex-6', name: 'Chronos', rarityNum: 500000, color: '#ffd700', effect: 'glow' },
  { id: 'ex-7', name: 'Abyss', rarityNum: 750000, color: '#1a1a1a', effect: 'glow' },
  { id: '8', name: 'Supernova', rarityNum: 1000000, color: 'var(--color-celestial)', effect: 'masterpiece', dialogue: '거대한 별이 터지고 있어. 새로운 세계가 열리는 걸 똑똑히 봐.' },
  { id: 'ex-8', name: 'Event Horizon', rarityNum: 2500000, color: '#000000', effect: 'masterpiece', dialogue: '빛조차 빠져나갈 수 없는 나의 중력 속으로 들어온 걸 환영해. 이제 넌 나의 일부야.' },
  { id: 'ex-9', name: 'Phoenix Rebirth', rarityNum: 5000000, color: '#ff4500', effect: 'masterpiece', dialogue: '재 속에서 다시 피어나는 불꽃... 내 뜨거운 생명력을 네 영혼에 새겨줄게.' },
  { id: '9', name: 'O M N I P O T E N T', rarityNum: 10000000, color: 'var(--color-universal)', effect: 'masterpiece', dialogue: '전지전능함이란 이런 것이지. 네가 보는 모든 우주가 곧 나이자, 이제 곧 너의 것이 될 거야.' },
  { id: 'n11', name: 'G L I T C H E D', rarityNum: 25000000, color: '#ff00ff', effect: 'masterpiece', dialogue: '운명의 오류가 너를 여기까지 데려왔어. 시스템조차 감당 못 할 나의 힘을 느껴봐!' },
  { id: 'ex-10', name: 'Quantum Overlord', rarityNum: 50000000, color: '#00ffff', effect: 'masterpiece', dialogue: '관측되는 순간 모든 가능성은 하나로 결정돼. 그리고 넌 나라는 최선의 결과를 선택했지.' },
  { id: 'n-a19', name: 'The End', rarityNum: 100000000, color: '#ffffff', effect: 'masterpiece', dialogue: '모든 것의 끝에 도달했구나. 하지만 잊지 마. 끝은 곧 새로운 시작의 다른 이름일 뿐이야.' },
  { id: 'ex-11', name: 'Void Eye', rarityNum: 250000000, color: '#1a1a1a', effect: 'masterpiece', dialogue: '네 깊은 심연 속을 들여다보고 있어. 두려워하지 마, 내가 널 지켜줄 테니까.' },
  { id: 'ex-12', name: 'Infinity Sovereign', rarityNum: 500000000, color: '#ffd700', effect: 'masterpiece', dialogue: '무한한 권능이 이제 네 손끝에 머문다. 영겁의 시간 속에서도 변치 않을 나의 힘을 휘둘러봐.' },
  { id: 'ex-99', name: 'The First Light', rarityNum: 1000000000, color: '#ffffff', effect: 'first-light', dialogue: '태초에 빛이 있었다... 그리고 지금, 네가 그 시원의 빛을 직접 마주하게 되었구나. 넌 진정한 우주의 주인이야.' }
];

const themes = ["Flame", "Ice", "Lightning", "Void", "Holy", "Cyber", "Nature", "Time", "Gravity", "Ocean", "Sand", "Spirit", "Metal", "Solar", "Lunar", "Emerald", "Obsidian", "Cosmic", "Chaos", "Order", "Prism", "Fragment", "Eternity", "Zenith", "Catalyst"];
const adjectives = ["Ancient", "Mystic", "Fallen", "Rising", "Cursed", "Blessed", "Eternal", "Shattered", "Twisted", "Radiant", "Boundless", "Sinister", "Vibrant", "Chaotic", "Serene", "Divine", "Abyssal", "Infinite", "Primal", "Zenith", "Spectral", "Ghostly", "Neon"];

const auras = [...existingAuras];
while (auras.length < 150) {
    const t = themes[Math.floor(Math.random() * themes.length)];
    const a = adjectives[Math.floor(Math.random() * adjectives.length)];
    const name = `${a} ${t}`;
    
    // Check duplication
    if (auras.find(au => au.name === name)) continue;
    
    // Random rarity log scale
    const roll = Math.random();
    let rarity;
    if (roll < 0.4) rarity = Math.floor(Math.random() * 500) + 2;
    else if (roll < 0.7) rarity = Math.floor(Math.random() * 50000) + 500;
    else if (roll < 0.9) rarity = Math.floor(Math.random() * 1000000) + 50000;
    else if (roll < 0.98) rarity = Math.floor(Math.random() * 100000000) + 1000000;
    else rarity = Math.floor(Math.random() * 1000000000) + 100000000;
    
    let color = `hsl(${Math.floor(Math.random() * 360)}, 70%, 60%)`;
    let effect = 'glow';
    let dialogue = null;
    
    if (rarity >= 1000000000) {
        effect = 'first-light';
        dialogue = `태초의 부름이 들리니? 너는 이 ${t}의 정점에 도달했어. 부디 무너지지 마.`;
    } else if (rarity >= 1000000) {
        effect = 'masterpiece';
        const msgs = [
            `운명이 속삭여. 이 ${t}의 주인이 너라고.`,
            `나의 부름에 화답한 최초의 인간이구나.`,
            `시스템조차 이 ${t} 에너지를 감당하지 못해.`,
            `빛바랜 전설이 네 앞에서 다시 타올라.`,
            `평범함을 뛰어넘은 힘을 허락할게.`,
            `이 순간, 세상은 너를 중심으로 돌아가.`
        ];
        dialogue = msgs[Math.floor(Math.random() * msgs.length)];
    }
    
    auras.push({ id: `gen-${auras.length}`, name, rarityNum: rarity, color, effect, dialogue });
}

auras.sort((a, b) => a.rarityNum - b.rarityNum);
auras.forEach((a, idx) => a.weight = idx + 1);

// 2. Items (50 total, 7 Tiers)
const itemTiers = [
    { name: "Flimsy", color: "#b0c4de", level: 1 },
    { name: "Sturdy", color: "#8fbc8f", level: 2 },
    { name: "Polished", color: "#4169e1", level: 3 },
    { name: "Radiant", color: "#9370db", level: 4 },
    { name: "Mystic", color: "#ffd700", level: 5 },
    { name: "Ascended", color: "#ff00ff", level: 6 },
    { name: "Omni", color: "#ffffff", level: 7 }
];

const dropItems = [];
const itemTypes = ["luck", "speed", "coin", "randomLuck"];

for (let i = 0; i < 50; i++) {
    const tier = itemTiers[Math.floor(i / (50/7))];
    const type = itemTypes[Math.floor(Math.random() * itemTypes.length)];
    let mult, dur, durType, desc;
    
    if (type === 'luck') {
        mult = 1.1 + (i * 10);
        dur = 30 + (i * 2);
        durType = 'sec';
        desc = `${dur}s: +${(mult - 1).toFixed(1)}x 행운`;
    } else if (type === 'speed') {
        mult = 1.1 + (i * 0.5);
        dur = 15 + (i * 1);
        durType = 'sec';
        desc = `${dur}s: +${(mult - 1).toFixed(1)}x 속도`;
    } else if (type === 'coin') {
        mult = 2 + (i * 0.2);
        dur = 30 + (i * 5);
        durType = 'sec';
        desc = `${dur}s: 코인 ${mult.toFixed(1)}배`;
    } else {
        mult = 0; // Dynamic
        dur = 5 + Math.floor(i / 10);
        durType = 'roll';
        desc = `${dur}회: 랜덤 행운 (최대 ${(i * 200000).toLocaleString()}배)`;
    }
    
    dropItems.push({
        id: `i-gen-${i}`,
        name: `${tier.name} ${type.charAt(0).toUpperCase() + type.slice(1)}`,
        type,
        mult,
        dur,
        durType,
        rarity: tier.name,
        category: type === 'randomLuck' ? 'special' : type,
        color: tier.color,
        desc,
        dropRate: Math.max(10, 10000 - (i * 200)) // Lower i = more common
    });
}

// 3. Gears (10 total)
const shopGears = [
  { id: 'g1', name: 'Beginner Boot', type: 'speed', boost: 0.1, price: 10000, color: '#fca311', category: 'gear' },
  { id: 'g2', name: 'Toy Clover', type: 'luck', boost: 0.2, price: 25000, color: '#ffb703', category: 'gear' },
  { id: 'g3', name: 'Silver Magnet', type: 'luck', boost: 0.5, price: 500000, color: '#fb8500', category: 'gear' },
  { id: 'g4', name: 'Stellar Engine', type: 'speed', boost: 1.0, price: 5000000, color: '#ff5400', category: 'gear' },
  { id: 'g5', name: 'Godly Core', type: 'all', boost: 10.0, price: 100000000, color: 'var(--color-divine)', category: 'gear' },
  { id: 'g6', name: 'The Universe', type: 'all', boost: 50.0, price: 1000000000, color: 'var(--color-universal)', category: 'gear' },
  { id: 'g7', name: 'The Void Heart', type: 'all', boost: 500.0, price: 5000000000, color: '#000000', category: 'gear' },
  { id: 'g8', name: 'OMNI-VERSE', type: 'all', boost: 2500.0, price: 10000000000, color: '#ffffff', category: 'gear' },
  { id: 'g9', name: 'The Singularity', type: 'all', boost: 10000.0, price: 50000000000, color: '#ff00ff', category: 'gear' },
  { id: 'g10', name: 'Eternity\'s End', type: 'all', boost: 50000.0, price: 250000000000, color: '#ff4500', category: 'gear' }
];

const totalContent = { auras, dropItems, shopGears };
fs.writeFileSync('C:/Users/dogye/.gemini/antigravity/scratch/sols-rng-web/expanded_data.json', JSON.stringify(totalContent, null, 2));
console.log('Data generation complete!');
