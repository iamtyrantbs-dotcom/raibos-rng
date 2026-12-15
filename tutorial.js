// Raibos's RNG: Spotlight & Interactive Tutorial System
(function () {
    'use strict';

    const TUT_STORAGE_KEY = 'RaibosRNG_TutorialCompleted_v1';

    const tutorialManager = {
        step: 0,
        active: false,
        rollHits: 0,
        steps: [
            {
                avatar: '🎲',
                title: "1. Raibos's RNG 시작하기 — 오라 뽑기",
                desc: '뽑기 버튼을 눌러 별빛 오라를 불러내세요! 10회마다 행운 x2, 100회마다 행운 x5 보너스가 적용되며 코인도 함께 모입니다.',
                hint: '뽑기 버튼을 3번 이상 눌러 오라를 불러내 보세요! (0/3)',
                doneHint: '첫 뽑기 완료! 아래 자동/빠르게 스위치와 컷신 생략 기준도 설정할 수 있습니다.',
                targetId: 'roll-btn',
                arrowPos: 'top',
                cardPos: 'right-bottom',
                tabBtnId: null
            },
            {
                avatar: '✨',
                title: '2. 보유 오라 & 오라 장착',
                desc: '획득한 오라는 오라 탭에 저장됩니다. 원하는 오라의 [장착] 버튼을 누르면 캐릭터가 해당 오라를 두르며, 1/50,000 이상 오라는 컷신 다시 보기도 가능합니다.',
                hint: '오라 탭에서 원하는 오라를 직접 장착해 보세요!',
                targetId: 'auras-list',
                arrowPos: 'left',
                cardPos: 'left-center',
                tabBtnId: 'tab-auras'
            },
            {
                avatar: '📖',
                title: '3. 도감과 영구 행운 & ★ 보너스',
                desc: '새로운 오라를 처음 발견할 때마다 영구 행운이 오릅니다. 같은 오라를 10·100·1,000번 모으면 ★이 붙어 도감 행운이 최대 4배까지 커지며, 환생해도 남습니다.',
                hint: '도감 칸을 눌러 희귀도와 바이옴 전용 정보를 확인해 보세요!',
                targetId: 'codex-list',
                arrowPos: 'left',
                cardPos: 'left-center',
                tabBtnId: 'tab-codex'
            },
            {
                avatar: '📜',
                title: '4. 퀘스트로 물약·코인 수급',
                desc: '퀘스트 탭에서 뽑기 횟수, 희귀도, 코인 등의 목표를 달성하면 대량의 코인과 강력한 행운 물약을 보상으로 받을 수 있습니다.',
                hint: '달성한 퀘스트의 [받기] 버튼을 눌러 보상을 받아 보세요!',
                targetId: 'quests-list',
                arrowPos: 'left',
                cardPos: 'left-center',
                tabBtnId: 'tab-quests'
            },
            {
                avatar: '🧪',
                title: '5. 상점 장비 & 아이템 활용',
                desc: '상점에서 코인으로 장비를 구입해 최대 2개까지 장착하면 행운이 크게 증가합니다. 랜덤 상자와 물약은 아이템 탭에서 바로 사용할 수 있습니다.',
                hint: '상점 탭에서 첫 장비를 구입하거나 랜덤 상자를 열어보세요!',
                targetId: 'shop-list',
                arrowPos: 'left',
                cardPos: 'left-center',
                tabBtnId: 'tab-shop'
            },
            {
                avatar: '🌌',
                title: '6. 바이옴 & 천장(Pity) 시스템',
                desc: '상단의 바이옴은 주기적으로 바뀌며 특정 바이옴에서만 뜨는 전용 오라도 있습니다. 같은 등급에서 오래 못 뽑으면 천장 보너스가 발동합니다.',
                hint: '상단 바이옴 이름과 남은 시간, 적용 중인 버프 표시를 확인해 보세요!',
                targetId: 'biome-tag',
                arrowPos: 'bottom',
                cardPos: 'center-below',
                tabBtnId: null
            },
            {
                avatar: '🔄',
                title: '7. 환생 & 글로벌 랭킹',
                desc: '코인이 충분히 모이면 환생 탭에서 차원 환생을 진행하세요! 최종 행운과 뽑기 속도가 영구 상승하며, 랭킹 탭에서 다른 플레이어와 기록을 겨룰 수 있습니다.',
                hint: '환생 목표 코인을 확인하고 Raibos의 별자리를 정복해 보세요!',
                targetId: 'rebirth-list',
                arrowPos: 'left',
                cardPos: 'left-center',
                tabBtnId: 'tab-rebirth'
            }
        ],

        init() {
            const replayBtn = document.getElementById('tutorial-replay-btn');
            if (replayBtn) {
                replayBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.start(true);
                });
            }

            const skipBtn = document.getElementById('tut-skip-btn');
            if (skipBtn) {
                skipBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.finish(true);
                });
            }

            const nextBtn = document.getElementById('tut-next-btn');
            if (nextBtn) {
                nextBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.next();
                });
            }

            const prevBtn = document.getElementById('tut-prev-btn');
            if (prevBtn) {
                prevBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.prev();
                });
            }

            const rollBtn = document.getElementById('roll-btn');
            if (rollBtn) {
                rollBtn.addEventListener('click', () => {
                    if (!this.active || this.step !== 0) return;
                    this.rollHits++;
                    this.updateStep1Feedback();
                });
            }

            window.addEventListener('resize', () => {
                if (this.active) this.updatePositioning();
            });

            window.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.active && !this.isCutsceneOpen()) {
                    this.finish(true);
                }
            });

            const cutsceneEl = document.getElementById('cutscene-overlay');
            if (cutsceneEl && typeof MutationObserver !== 'undefined') {
                new MutationObserver(() => {
                    if (!this.active) return;
                    const hidden = this.isCutsceneOpen();
                    this.setOverlayVisible(!hidden);
                    if (!hidden) this.updatePositioning();
                }).observe(cutsceneEl, { attributes: true, attributeFilter: ['class'] });
            }

            const completed = localStorage.getItem(TUT_STORAGE_KEY);
            if (!completed) {
                const launchTutorial = () => {
                    setTimeout(() => {
                        if (!this.isCutsceneOpen()) this.start(false);
                    }, 300);
                };
                if (document.getElementById('game-loading-screen') && !window.__rngLoadingDone) {
                    window.addEventListener('game-loading-done', launchTutorial, { once: true });
                } else {
                    launchTutorial();
                }
            } else {
                this.setOverlayVisible(false);
            }
        },

        isCutsceneOpen() {
            const cutsceneEl = document.getElementById('cutscene-overlay');
            return !!(cutsceneEl && cutsceneEl.classList.contains('active'));
        },

        setOverlayVisible(visible) {
            const overlay = document.getElementById('tutorial-overlay');
            const spotlightSvg = document.getElementById('tutorial-spotlight-svg');
            const spotlightFrame = document.getElementById('tut-spotlight-frame');
            const arrowEl = document.getElementById('tut-floating-arrow');
            const replayBtn = document.getElementById('tutorial-replay-btn');

            if (overlay) overlay.style.display = visible ? 'block' : 'none';
            if (spotlightSvg) spotlightSvg.style.display = visible ? 'block' : 'none';
            if (spotlightFrame) spotlightFrame.style.display = visible ? 'block' : 'none';
            if (arrowEl) arrowEl.style.display = visible ? 'flex' : 'none';
            if (replayBtn) replayBtn.style.display = this.active ? 'none' : '';
        },

        updateStep1Feedback() {
            const hintEl = document.getElementById('tut-hint-text');
            const calloutEl = document.getElementById('tut-target-hint');
            if (!hintEl || !calloutEl) return;
            const s = this.steps[0];
            if (this.rollHits >= 3) {
                hintEl.textContent = s.doneHint;
                calloutEl.classList.add('done');
            } else {
                hintEl.textContent = `뽑기 버튼을 3번 이상 눌러 오라를 불러내 보세요! (${this.rollHits}/3)`;
                calloutEl.classList.remove('done');
            }
        },

        start(force) {
            this.step = 0;
            this.rollHits = force ? 0 : this.rollHits;
            this.active = true;
            this.setOverlayVisible(!this.isCutsceneOpen());
            this.render();
        },

        next() {
            if (this.step < this.steps.length - 1) {
                this.step++;
                this.render();
            } else {
                this.finish(false);
            }
        },

        prev() {
            if (this.step > 0) {
                this.step--;
                this.render();
            }
        },

        finish(skipped) {
            this.active = false;
            localStorage.setItem(TUT_STORAGE_KEY, 'true');
            this.setOverlayVisible(false);
            this.clearInteractiveTarget();
            this.showDoneToast(
                skipped ? '튜토리얼 스킵' : '튜토리얼 완료!',
                skipped
                    ? '오른쪽 위 튜토리얼 버튼으로 언제든 다시 볼 수 있습니다.'
                    : "Raibos's RNG의 모든 기능을 배웠습니다. 희귀한 오라를 노려보세요!"
            );
        },

        showDoneToast(title, body) {
            const box = document.getElementById('toast-container');
            if (!box) return;
            while (box.childElementCount >= 3) box.firstElementChild.remove();
            const el = document.createElement('div');
            el.className = 'item-toast';
            el.innerHTML = '<div><b></b><span></span></div>';
            el.querySelector('b').textContent = title;
            el.querySelector('span').textContent = body;
            box.appendChild(el);
            setTimeout(() => el.remove(), 3200);
        },

        clearInteractiveTarget() {
            document.querySelectorAll('.tutorial-interactive-target').forEach(el => {
                el.classList.remove('tutorial-interactive-target');
            });
        },

        render() {
            if (!this.active) return;
            const s = this.steps[this.step];
            if (!s) return;

            const titleEl = document.getElementById('tut-title');
            const descEl = document.getElementById('tut-desc');
            const hintEl = document.getElementById('tut-hint-text');
            const calloutEl = document.getElementById('tut-target-hint');
            const avatarEl = document.getElementById('tut-step-icon');
            const badgeEl = document.getElementById('tut-step-badge');
            const fillEl = document.getElementById('tut-progress-fill');
            const nextBtn = document.getElementById('tut-next-btn');
            const prevBtn = document.getElementById('tut-prev-btn');

            if (titleEl) titleEl.textContent = s.title;
            if (descEl) descEl.textContent = s.desc;
            if (calloutEl) calloutEl.classList.remove('done');
            if (this.step === 0) {
                this.updateStep1Feedback();
            } else if (hintEl) {
                hintEl.textContent = s.hint;
            }
            if (avatarEl) avatarEl.textContent = s.avatar;
            if (badgeEl) badgeEl.textContent = `${this.step + 1} / ${this.steps.length}`;
            if (fillEl) fillEl.style.width = `${((this.step + 1) / this.steps.length) * 100}%`;

            if (prevBtn) {
                prevBtn.style.display = this.step > 0 ? 'inline-flex' : 'none';
            }
            if (nextBtn) {
                const isLast = this.step === this.steps.length - 1;
                nextBtn.innerHTML = isLast
                    ? '<span>완료 🎉</span>'
                    : '<span>다음</span> <span class="tut-btn-arrow">▶</span>';
            }

            if (s.tabBtnId) {
                const tabBtn = document.getElementById(s.tabBtnId);
                if (tabBtn) tabBtn.click();
            }

            this.clearInteractiveTarget();
            setTimeout(() => this.updatePositioning(), 50);
        },

        updatePositioning() {
            if (!this.active || this.isCutsceneOpen()) return;
            const s = this.steps[this.step];
            if (!s) return;

            const targetEl = s.targetId ? document.getElementById(s.targetId) : null;
            const rect = targetEl ? targetEl.getBoundingClientRect() : null;
            const holeRect = document.getElementById('tut-mask-hole');
            const frameEl = document.getElementById('tut-spotlight-frame');
            const arrowEl = document.getElementById('tut-floating-arrow');
            const cardEl = document.getElementById('tutorial-card');

            if (targetEl && rect && rect.width > 0 && rect.height > 0) {
                targetEl.classList.add('tutorial-interactive-target');

                const padding = 8;
                const x = Math.max(0, rect.left - padding);
                const y = Math.max(0, rect.top - padding);
                const width = Math.min(window.innerWidth - x, rect.width + padding * 2);
                const height = Math.min(window.innerHeight - y, rect.height + padding * 2);

                if (holeRect) {
                    holeRect.setAttribute('x', x);
                    holeRect.setAttribute('y', y);
                    holeRect.setAttribute('width', width);
                    holeRect.setAttribute('height', height);
                }

                if (frameEl) {
                    frameEl.style.display = 'block';
                    frameEl.style.left = `${x}px`;
                    frameEl.style.top = `${y}px`;
                    frameEl.style.width = `${width}px`;
                    frameEl.style.height = `${height}px`;
                }

                if (arrowEl) {
                    arrowEl.style.display = 'flex';
                    const icon = arrowEl.querySelector('.tut-arrow-icon');
                    if (s.arrowPos === 'top') {
                        arrowEl.style.left = `${Math.max(10, Math.min(window.innerWidth - 46, rect.left + rect.width / 2 - 14))}px`;
                        arrowEl.style.top = `${Math.max(8, rect.top - 48)}px`;
                        if (icon) icon.textContent = '👇';
                    } else if (s.arrowPos === 'left' && window.innerWidth > 820) {
                        arrowEl.style.left = `${Math.max(8, rect.left - 44)}px`;
                        arrowEl.style.top = `${Math.max(12, Math.min(window.innerHeight - 50, rect.top + rect.height / 2 - 18))}px`;
                        if (icon) icon.textContent = '👉';
                    } else if (s.arrowPos === 'bottom') {
                        arrowEl.style.left = `${Math.max(10, Math.min(window.innerWidth - 46, rect.left + rect.width / 2 - 14))}px`;
                        arrowEl.style.top = `${Math.min(window.innerHeight - 48, rect.bottom + 10)}px`;
                        if (icon) icon.textContent = '👆';
                    } else {
                        arrowEl.style.left = `${Math.max(10, Math.min(window.innerWidth - 46, rect.left + rect.width / 2 - 14))}px`;
                        arrowEl.style.top = `${Math.max(8, rect.top - 42)}px`;
                        if (icon) icon.textContent = '👇';
                    }
                }

                if (cardEl) {
                    const cardW = cardEl.offsetWidth || 410;
                    const cardH = cardEl.offsetHeight || 230;
                    const winW = window.innerWidth;
                    const winH = window.innerHeight;
                    cardEl.style.transform = 'none';

                    if (winW <= 820) {
                        const targetInTopHalf = (rect.top + rect.height / 2) < (winH / 2);
                        cardEl.style.left = '8px';
                        cardEl.style.top = targetInTopHalf
                            ? `${Math.max(8, winH - cardH - 10)}px`
                            : '8px';
                    } else if (s.cardPos === 'left-center') {
                        const leftPos = Math.max(16, rect.left - cardW - 56);
                        const topPos = Math.min(winH - cardH - 16, Math.max(64, rect.top + 12));
                        cardEl.style.left = `${leftPos}px`;
                        cardEl.style.top = `${topPos}px`;
                    } else if (s.cardPos === 'right-bottom') {
                        const rightPos = Math.min(winW - cardW - 16, Math.max(16, rect.right + 28));
                        const topPos = Math.min(winH - cardH - 16, Math.max(40, rect.top - 120));
                        cardEl.style.left = `${rightPos}px`;
                        cardEl.style.top = `${topPos}px`;
                    } else if (s.cardPos === 'center-below') {
                        const leftPos = Math.max(16, Math.min(winW - cardW - 16, rect.left + rect.width / 2 - cardW / 2));
                        const topPos = Math.min(winH - cardH - 16, rect.bottom + 56);
                        cardEl.style.left = `${leftPos}px`;
                        cardEl.style.top = `${topPos}px`;
                    } else {
                        cardEl.style.left = `${Math.round((winW - cardW) / 2)}px`;
                        cardEl.style.top = `${Math.max(16, winH - cardH - 20)}px`;
                    }
                }
            } else {
                if (holeRect) {
                    holeRect.setAttribute('width', 0);
                    holeRect.setAttribute('height', 0);
                }
                if (frameEl) frameEl.style.display = 'none';
                if (arrowEl) arrowEl.style.display = 'none';
                if (cardEl) {
                    cardEl.style.left = '50%';
                    cardEl.style.top = '50%';
                    cardEl.style.transform = 'translate(-50%, -50%)';
                }
            }
        }
    };

    window.tutorialManager = tutorialManager;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => tutorialManager.init());
    } else {
        tutorialManager.init();
    }
})();
