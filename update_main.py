import json
import random

def generate_data():
    themes = ["Flame", "Ice", "Lightning", "Void", "Holy", "Cyber", "Nature", "Time", "Gravity", "Ocean", "Sand", "Spirit", "Metal", "Solar", "Lunar", "Emerald", "Obsidian", "Cosmic", "Chaos", "Order", "Prism", "Fragment", "Eternity", "Zenith", "Catalyst"]
    adjectives = ["Ancient", "Mystic", "Fallen", "Rising", "Cursed", "Blessed", "Eternal", "Shattered", "Twisted", "Radiant", "Boundless", "Sinister", "Vibrant", "Chaotic", "Serene", "Divine", "Abyssal", "Infinite", "Primal", "Zenith", "Spectral", "Ghostly", "Neon"]

    existing_auras = [
        { "id": '1', "name": 'Pebble', "rarityNum": 2, "color": 'var(--color-tier-1)', "effect": 'none' },
        { "id": '2', "name": 'Breeze', "rarityNum": 6, "color": 'var(--color-tier-1)', "effect": 'none' },
        { "id": '3', "name": 'Crystal', "rarityNum": 25, "color": 'var(--color-tier-2)', "effect": 'glow' },
        { "id": '4', "name": 'Stardust', "rarityNum": 100, "color": 'var(--color-tier-2)', "effect": 'glow' },
        { "id": 'ex-1', "name": 'Dew', "rarityNum": 180, "color": '#add8e6', "effect": 'glow' },
        { "id": 'ex-2', "name": 'Pollen', "rarityNum": 350, "color": '#f0e68c', "effect": 'glow' },
        { "id": 'n1', "name": 'Inferno', "rarityNum": 600, "color": 'var(--color-tier-3)', "effect": 'glow' },
        { "id": 'ex-3', "name": 'Spark', "rarityNum": 1200, "color": '#ffa500', "effect": 'glow' },
        { "id": '5', "name": 'Luminance', "rarityNum": 2500, "color": '#ffff00', "effect": 'glow' },
        { "id": 'ex-4', "name": 'Tide', "rarityNum": 5000, "color": '#0000ff', "effect": 'glow' },
        { "id": '6', "name": 'Void Walker', "rarityNum": 10000, "color": 'var(--color-tier-4)', "effect": 'glow' },
        { "id": 'n3', "name": 'Bloodlust', "rarityNum": 25000, "color": '#8b0000', "effect": 'glow' },
        { "id": 'n4', "name": 'Nebula', "rarityNum": 50000, "color": '#9370db', "effect": 'glow' },
        { "id": 'ex-5', "name": 'Quasar', "rarityNum": 150000, "color": '#ff00ff', "effect": 'glow' },
        { "id": '7', "name": 'Archangel', "rarityNum": 250000, "color": 'var(--color-tier-5)', "effect": 'glow' },
        { "id": 'ex-6', "name": 'Chronos', "rarityNum": 500000, "color": '#ffd700', "effect": 'glow' },
        { "id": 'ex-7', "name": 'Abyss', "rarityNum": 750000, "color": '#1a1a1a', "effect": 'glow' },
        { "id": '8', "name": 'Supernova', "rarityNum": 1000000, "color": 'var(--color-tier-6)', "effect": 'masterpiece', "dialogue": '거대한 별이 터지고 있어. 새로운 세계가 열리는 걸 똑똑히 봐.' },
        { "id": 'ex-8', "name": 'Event Horizon', "rarityNum": 2500000, "color": '#000000', "effect": 'masterpiece', "dialogue": '빛조차 빠져나갈 수 없는 나의 중력 속으로 들어온 걸 환영해. 이제 넌 나의 일부야.' },
        { "id": 'ex-9', "name": 'Phoenix Rebirth', "rarityNum": 5000000, "color": '#ff4500', "effect": 'masterpiece', "dialogue": '재 속에서 다시 피어나는 불꽃... 내 뜨거운 생명력을 네 영혼에 새겨줄게.' },
        { "id": '9', "name": 'O M N I P O T E N T', "rarityNum": 10000000, "color": 'var(--color-tier-7)', "effect": 'masterpiece', "dialogue": '전지전능함이란 이런 것이지. 네가 보는 모든 우주가 곧 나이자, 이제 곧 너의 것이 될 거야.' },
        { "id": 'n11', "name": 'G L I T C H E D', "rarityNum": 25000000, "color": '#ff00ff', "effect": 'masterpiece', "dialogue": '운명의 오류가 너를 여기까지 데려왔어. 시스템조차 감당 못 할 나의 힘을 느껴봐!' },
        { "id": 'ex-10', "name": 'Quantum Overlord', "rarityNum": 50000000, "color": '#00ffff', "effect": 'masterpiece', "dialogue": '관측되는 순간 모든 가능성은 하나로 결정돼. 그리고 넌 나라는 최선의 결과를 선택했지.' },
        { "id": 'n-a19', "name": 'The End', "rarityNum": 100000000, "color": '#ffffff', "effect": 'blink-masterpiece', "dialogue": '모든 것의 끝에 도달했구나. 하지만 잊지 마. 끝은 곧 새로운 시작의 다른 이름일 뿐이야.' },
        { "id": 'ex-11', "name": 'Void Eye', "rarityNum": 250000000, "color": '#1a1a1a', "effect": 'blink-masterpiece', "dialogue": '네 깊은 심연 속을 들여다보고 있어. 두려워하지 마, 내가 널 지켜줄 테니까.' },
        { "id": 'ex-12', "name": 'Infinity Sovereign', "rarityNum": 500000000, "color": '#ffd700', "effect": 'blink-masterpiece', "dialogue": '무한한 권능이 이제 네 손끝에 머문다. 영겁의 시간 속에서도 변치 않을 나의 힘을 휘둘러봐.' },
        { "id": 'ex-99', "name": 'The First Light', "rarityNum": 1000000000, "color": '#ffffff', "effect": 'first-light', "dialogue": '태초에 빛이 있었다... 그리고 지금, 네가 그 시원의 빛을 직접 마주하게 되었구나. 넌 진정한 우주의 주인이야.' }
    ]

    auras = list(existing_auras)
    aura_names = {a['name'] for a in auras}
    
    while len(auras) < 150:
        t = random.choice(themes)
        a = random.choice(adjectives)
        name = f"{a} {t}"
        if name in aura_names: continue
        aura_names.add(name)
        
        roll = random.random()
        if roll < 0.4: rarity = random.randint(2, 500)
        elif roll < 0.7: rarity = random.randint(500, 50000)
        elif roll < 0.9: rarity = random.randint(50000, 1000000)
        elif roll < 0.98: rarity = random.randint(1000000, 100000000)
        else: rarity = random.randint(100000000, 1000000000)
        
        color = f"hsl({random.randint(0, 360)}, 70%, 60%)"
        effect = 'glow'
        dialogue = None
        
        if rarity >= 1000000000:
            effect = 'first-light'
            dialogue = f"태초의 부름이 들리니? 너는 이 {t}의 정점에 도달했어. 부디 무너지지 마."
        elif rarity >= 100000000:
            effect = 'blink-masterpiece'
            msgs = ["차원이 비명을 지르고 있어. 네 존재가 너무나 거대해졌거든.", "부정할 수 없는 운명이 너를 선택했어. 축하해.", "모든 평행우주가 이 순간을 위해 수렴했어."]
            dialogue = random.choice(msgs)
        elif rarity >= 1000000:
            effect = 'masterpiece'
            msgs = [f"운명이 속삭여. 이 {t}의 주인이 너라고.", "나의 부름에 화답한 최초의 인간이구나.", "시스템조차 이 에너지를 감당하지 못해.", "빛바랜 전설이 네 앞에서 다시 타올라."]
            dialogue = random.choice(msgs)
            
        auras.append({ "id": f"gen-{len(auras)}", "name": name, "rarityNum": rarity, "color": color, "effect": effect, "dialogue": dialogue })

    auras.sort(key=lambda x: x['rarityNum'])
    for idx, a in enumerate(auras): a['weight'] = idx + 1

    # Items (50 total, 7 Tiers)
    item_tiers = [
        { "name": "Flimsy", "color": "var(--color-tier-1)" },
        { "name": "Sturdy", "color": "var(--color-tier-2)" },
        { "name": "Polished", "color": "var(--color-tier-3)" },
        { "name": "Radiant", "color": "var(--color-tier-4)" },
        { "name": "Mystic", "color": "var(--color-tier-5)" },
        { "name": "Ascended", "color": "var(--color-tier-6)" },
        { "name": "Omni", "color": "var(--color-tier-7)" }
    ]

    drop_items = []
    types = ["luck", "speed", "coin", "randomLuck"]
    for i in range(50):
        tier_idx = min(6, i // 7)
        tier = item_tiers[tier_idx]
        itype = random.choice(types)
        
        if itype == 'luck':
            mult = 1.2 + (i * 5)
            dur = 30 + (i * 2)
            desc = f"{dur}s: +{(mult-1):.1f}x 행운"
            category = 'luck'
        elif itype == 'speed':
            mult = 1.1 + (i * 0.3)
            dur = 15 + (i * 1)
            desc = f"{dur}s: +{(mult-1):.1f}x 속도"
            category = 'speed'
        elif itype == 'coin':
            mult = 1.5 + (i * 0.1)
            dur = 60 + (i * 5)
            desc = f"{dur}s: 코인 {mult:.1f}배"
            category = 'coin'
        else:
            mult = 0
            dur = 3 + (i // 5)
            desc = f"{dur}회: 랜덤 행운 (최대 {(i*200000):,}배)"
            category = 'special'
            
        drop_items.append({
            "id": f"i-gen-{i}",
            "name": f"{tier['name']} {itype.capitalize()}",
            "type": itype,
            "mult": mult,
            "dur": dur,
            "durType": 'roll' if itype == 'randomLuck' else 'sec',
            "rarity": tier['name'],
            "category": category,
            "color": tier['color'],
            "desc": desc,
            "dropRate": max(10, 10000 - (i * 180))
        })

    gears = [
        { "id": 'g1', "name": 'Beginner Boot', "type": 'speed', "boost": 0.1, "price": 10000, "color": '#fca311', "category": 'gear' },
        { "id": 'g2', "name": 'Toy Clover', "type": 'luck', "boost": 0.2, "price": 25000, "color": '#ffb703', "category": 'gear' },
        { "id": 'g3', "name": 'Silver Magnet', "type": 'luck', "boost": 0.5, "price": 500000, "color": '#fb8500', "category": 'gear' },
        { "id": 'g4', "name": 'Stellar Engine', "type": 'speed', "boost": 1.0, "price": 5000000, "color": '#ff5400', "category": 'gear' },
        { "id": 'g5', "name": 'Godly Core', "type": 'all', "boost": 10.0, "price": 100000000, "color": 'var(--color-tier-6)', "category": 'gear' },
        { "id": 'g6', "name": 'The Universe', "type": 'all', "boost": 50.0, "price": 1000000000, "color": 'var(--color-tier-7)', "category": 'gear' },
        { "id": 'g7', "name": 'The Void Heart', "type": 'all', "boost": 500.0, "price": 5000000000, "color": '#000000', "category": 'gear' },
        { "id": 'g8', "name": 'OMNI-VERSE', "type": 'all', "boost": 2500.0, "price": 10000000000, "color": '#ffffff', "category": 'gear' },
        { "id": 'g9', "name": 'The Singularity', "type": 'all', "boost": 10000.0, "price": 50000000000, "color": '#ff00ff', "category": 'gear' },
        { "id": 'g10', "name": 'Eternity\'s End', "type": 'all', "boost": 50000.0, "price": 250000000000, "color": '#ff4500', "category": 'gear' }
    ]

    return auras, drop_items, gears

auras, items, gears = generate_data()

with open('main.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

output = []
output.append(f"const auras = {json.dumps(auras, ensure_ascii=False, indent=2)};\n")
output.append(f"const dropItems = {json.dumps(items, ensure_ascii=False, indent=2)};\n")
output.append(f"const shopGears = {json.dumps(gears, ensure_ascii=False, indent=2)};\n")

# Find the rest of the logic
start_copy = False
for line in lines:
    if "const sortedAuras" in line:
        start_copy = True
    if start_copy:
        output.append(line)

with open('main_new.js', 'w', encoding='utf-8') as f:
    f.writelines(output)
