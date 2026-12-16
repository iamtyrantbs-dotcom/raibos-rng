// 컷신 티어 설정: 희귀도 6구간 및 특수 바이옴 전용(5티어 고정)
// 대사 없이 도트 연출의 지속 시간과 밀도/퀄리티를 단계별로 차등 적용한다.

const CUTSCENE_TIERS = {
  1: { chargeMs: 950,  climaxMs: 0,    revealMs: 1350, crossMax: 18, motes: 10, rings: 0, bursts: 55,  waves: 1, flash: 0.45, rays: 0,  shake: 0,   spriteScale: 2.0,  sparkles: 0  }, // 50,000 ~ 99,999
  2: { chargeMs: 1450, climaxMs: 0,    revealMs: 1750, crossMax: 28, motes: 18, rings: 1, bursts: 100, waves: 1, flash: 0.65, rays: 0,  shake: 0,   spriteScale: 2.0,  sparkles: 8  }, // 100,000 ~ 999,999
  3: { chargeMs: 1350, climaxMs: 850,  revealMs: 2200, crossMax: 40, motes: 28, rings: 2, bursts: 170, waves: 2, flash: 0.85, rays: 6,  shake: 0.6, spriteScale: 2.25, sparkles: 14 }, // 1,000,000 ~ 9,999,999
  4: { chargeMs: 1750, climaxMs: 1250, revealMs: 2800, crossMax: 52, motes: 40, rings: 3, bursts: 250, waves: 3, flash: 1.0,  rays: 10, shake: 1.2, spriteScale: 2.5,  sparkles: 22 }, // 10,000,000 ~ 99,999,999
  5: { chargeMs: 2200, climaxMs: 1800, revealMs: 3400, crossMax: 64, motes: 56, rings: 4, bursts: 340, waves: 4, flash: 1.15, rays: 14, shake: 1.8, spriteScale: 2.75, sparkles: 32 }, // 100,000,000 ~ 999,999,999 & 특수 바이옴 전용
  6: { chargeMs: 2800, climaxMs: 2500, revealMs: 4200, crossMax: 80, motes: 76, rings: 5, bursts: 460, waves: 5, flash: 1.35, rays: 18, shake: 2.5, spriteScale: 3.0,  sparkles: 44 }, // 1,000,000,000+
};

function isBiomeExclusiveAura(aura) {
  return Boolean(aura && (aura.biomeId || (typeof aura.id === 'string' && aura.id.startsWith('ex-'))));
}

function getCutsceneTier(aura) {
  if (isBiomeExclusiveAura(aura)) return 5;
  const r = aura && Number(aura.rarityNum) || 0;
  if (r >= 1e9) return 6;
  if (r >= 1e8) return 5;
  if (r >= 1e7) return 4;
  if (r >= 1e6) return 3;
  if (r >= 1e5) return 2;
  return 1;
}

window.CUTSCENE_TIERS = CUTSCENE_TIERS;
window.getCutsceneTier = getCutsceneTier;

// ---- 도트 컷신. 화면을 누르면 다음 단계로 넘어간다
let csWake = null;
const csOverlay = document.getElementById('cutscene-overlay');
const csWait = ms => new Promise(done => {
  const timer = setTimeout(() => finish(false), ms);
  const finish = skipped => { clearTimeout(timer); csWake = null; done(skipped); };
  csWake = () => finish(true);
});
csOverlay.addEventListener('pointerdown', () => { if (csWake) csWake(); });

window.triggerAdvancedCutscene = async function (aura) {
  if (csOverlay.classList.contains('active') || !window.PixelScene) return;
  const title = document.getElementById('cs-aura-name');
  const rarity = document.getElementById('cs-rarity');
  const line = document.getElementById('cs-dialogue');
  const rollBtn = document.getElementById('roll-btn');
  const tier = getCutsceneTier(aura);
  const spec = CUTSCENE_TIERS[tier] || CUTSCENE_TIERS[1];

  rollBtn.disabled = true;
  title.textContent = rarity.textContent = '';
  if (line) {
    line.textContent = '';
    line.hidden = true;
  }
  title.style.color = aura.color;
  PixelScene.cutStart(aura, tier);
  csOverlay.classList.add('active');
  try {
    await csWait(spec.chargeMs);
    if (spec.climaxMs > 0) {
      PixelScene.cutStage(1);
      await csWait(spec.climaxMs);
    }
    PixelScene.cutStage(2);
    title.textContent = aura.name;
    rarity.textContent = `1 / ${aura.rarityNum.toLocaleString()}`;
    await csWait(spec.revealMs);
  } finally {
    csOverlay.classList.remove('active');
    await new Promise(done => setTimeout(done, 350));
    PixelScene.cutEnd();
    rollBtn.disabled = false;
  }
};
