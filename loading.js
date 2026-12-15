// Raibos's RNG: Shooting Star & Aura Resonance Loading Screen
(function () {
    'use strict';

    const screen = document.getElementById('game-loading-screen');
    if (!screen) return;

    const canvas = document.getElementById('loading-canvas');
    const barFill = document.getElementById('gls-bar-fill');
    const cometHead = document.getElementById('gls-comet-head');
    const auraSlot = document.getElementById('gls-aura-slot');
    const auraIcon = document.getElementById('gls-aura-icon');
    const pctEl = document.getElementById('gls-pct');
    const statusEl = document.getElementById('gls-status');
    const titleBox = document.getElementById('gls-title-box');
    const titleEl = document.getElementById('gls-title');

    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const FILL_MS = 1680;
    const TITLE_MS = 900;
    const TOTAL_MS = FILL_MS + TITLE_MS; // ~2.58s + 0.35s fade = ~2.93s

    if (titleEl) {
        const text = titleEl.textContent || "Raibos's RNG";
        titleEl.innerHTML = [...text].map(ch =>
            ch === ' ' ? '<span class="gls-ch">&nbsp;</span>' : `<span class="gls-ch">${ch}</span>`
        ).join('');
    }

    const loadImg = (src) => {
        const i = new Image();
        i.src = src;
        return i;
    };
    const ok = (i) => i.complete && i.naturalWidth > 0;
    const heroImg = loadImg('pixel/hero.png');
    const islandImg = loadImg('pixel/island.png');

    const TIER_COLORS = ['#cfc8ea', '#7fdcaa', '#74bdf2', '#c892ff', '#ffc070', '#ff88b0', '#9ff4f4'];
    const stars = [];
    const parts = [];
    let W = 0, H = 0, S = 2;
    let g = canvas ? canvas.getContext('2d') : null;

    function resize() {
        if (!canvas || !g) return;
        const dpr = window.devicePixelRatio || 1;
        const want = window.innerWidth <= 820 ? 1.5 : 2;
        S = Math.max(1, Math.round(want * dpr)) / dpr;
        W = canvas.width = Math.ceil(window.innerWidth / S);
        H = canvas.height = Math.ceil(window.innerHeight / S);
        stars.length = 0;
        const count = Math.max(40, Math.floor((W * H) / 2800));
        for (let i = 0; i < count; i++) {
            stars.push({
                x: (Math.random() * W) | 0,
                y: (Math.random() * H * 0.85) | 0,
                p: Math.random() * 6.28,
                s: 1.5 + Math.random() * 3.0,
                n: i % 6 === 0 ? 2 : 1
            });
        }
    }

    function cross(x, y, n, c) {
        if (!g) return;
        x |= 0; y |= 0;
        g.fillStyle = c;
        if (n < 1) { g.fillRect(x, y, 1, 1); return; }
        g.fillRect(x - n, y, n * 2 + 1, 1);
        g.fillRect(x, y - n, 1, n * 2 + 1);
        g.fillStyle = '#fffaf0';
        g.fillRect(x, y, 1, 1);
    }

    function spawnBurst(cx, cy) {
        if (calm) return;
        const cols = ['#fff4e2', '#ffce7a', '#7fe9dc', '#c892ff', '#f79ad6'];
        for (let i = 0; i < 68; i++) {
            const a = (i / 68) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
            const v = 30 + Math.random() * 145;
            parts.push({
                x: cx,
                y: cy,
                vx: Math.cos(a) * v,
                vy: Math.sin(a) * v,
                t: 0,
                l: 0.45 + Math.random() * 0.65,
                c: cols[i % cols.length],
                k: i % 3 === 0 ? 2 : 1
            });
        }
    }

    let done = false;
    let titleTriggered = false;
    let lastShuffle = 0;
    let flash = 0;
    let startTime = performance.now();
    let lastTime = startTime;

    function finish() {
        if (done) return;
        done = true;
        window.__rngLoadingDone = true;
        screen.classList.add('is-leaving');
        setTimeout(() => {
            if (screen.parentNode) screen.parentNode.removeChild(screen);
            window.dispatchEvent(new CustomEvent('game-loading-done'));
        }, 380);
    }

    screen.addEventListener('click', finish);
    window.addEventListener('keydown', function onKey(e) {
        if (done) {
            window.removeEventListener('keydown', onKey);
            return;
        }
        if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
            finish();
        }
    });

    resize();
    window.addEventListener('resize', () => { if (!done) resize(); });

    function frame(now) {
        if (done) return;
        requestAnimationFrame(frame);

        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        const elapsed = now - startTime;
        const tSec = elapsed / 1000;
        flash = Math.max(0, flash - dt * 2.3);

        const rawT = Math.min(1, elapsed / FILL_MS);
        const eased = 1 - Math.pow(1 - rawT, 1.85);
        const pct = Math.round(eased * 100);

        if (barFill) barFill.style.width = `${eased * 100}%`;
        if (cometHead) {
            cometHead.style.left = `${eased * 100}%`;
            cometHead.style.opacity = rawT < 1 ? '1' : '0';
        }
        if (pctEl) pctEl.textContent = `${pct}%`;

        if (statusEl) {
            if (pct < 35) statusEl.textContent = '별자리 신호 수신 중...';
            else if (pct < 75) statusEl.textContent = '희귀 오라 공명 중...';
            else if (pct < 100) statusEl.textContent = '별빛 소환 준비 완료!';
            else statusEl.textContent = '별지기의 부름 응답!';
        }

        // Shuffle aura icons in resonance slot while comet moves
        if (rawT < 1 && now - lastShuffle > 65) {
            lastShuffle = now;
            const idx = Math.floor(Math.random() * 149);
            const sx = (idx % 16) * 64;
            const sy = Math.floor(idx / 16) * 64;
            if (auraIcon) auraIcon.style.backgroundPosition = `-${sx}px -${sy}px`;
            if (auraSlot) {
                const tierIdx = Math.min(TIER_COLORS.length - 1, Math.floor(eased * TIER_COLORS.length));
                auraSlot.style.borderColor = TIER_COLORS[tierIdx];
            }
        }

        // Comet stardust trail
        if (rawT < 1 && !calm && cometHead && canvas) {
            const rect = cometHead.getBoundingClientRect();
            const cx = (rect.left + rect.width / 2) / S;
            const cy = (rect.top + rect.height / 2) / S;
            for (let i = 0; i < 2; i++) {
                parts.push({
                    x: cx,
                    y: cy + (Math.random() - 0.5) * 4,
                    vx: -30 - Math.random() * 50,
                    vy: (Math.random() - 0.5) * 28,
                    t: 0,
                    l: 0.3 + Math.random() * 0.25,
                    c: Math.random() < 0.5 ? '#ffce7a' : '#7fe9dc',
                    k: 1
                });
            }
        }

        // Trigger dynamic title reveal at 100%
        if (rawT >= 1 && !titleTriggered) {
            titleTriggered = true;
            flash = calm ? 0.2 : 0.78;
            if (auraIcon) auraIcon.style.backgroundPosition = `-${(149 % 16) * 64}px -${Math.floor(149 / 16) * 64}px`;
            if (auraSlot) auraSlot.classList.add('locked');

            if (auraSlot && canvas) {
                const rect = auraSlot.getBoundingClientRect();
                spawnBurst((rect.left + rect.width / 2) / S, (rect.top + rect.height / 2) / S);
            }
            if (titleBox) {
                titleBox.classList.add('reveal');
                const chars = titleBox.querySelectorAll('.gls-ch');
                chars.forEach((ch, idx) => {
                    setTimeout(() => ch.classList.add('on'), idx * 24);
                });
            }
        }

        // Draw sky, island & casting hero
        if (g && W > 0 && H > 0) {
            g.imageSmoothingEnabled = false;
            g.fillStyle = '#0b0a2a';
            g.fillRect(0, 0, W, H);

            // Night sky gradient bands
            g.fillStyle = '#17124a';
            g.fillRect(0, Math.floor(H * 0.45), W, Math.floor(H * 0.55));
            g.fillStyle = '#271a6b';
            g.fillRect(0, Math.floor(H * 0.7), W, Math.floor(H * 0.3));

            // Twinkling stars
            for (const s of stars) {
                const v = Math.sin(tSec * s.s + s.p);
                if (v < -0.25) continue;
                g.globalAlpha = v < 0.25 ? 0.45 : 1;
                cross(s.x, s.y, v > 0.65 ? s.n : 0, '#e9dcff');
            }
            g.globalAlpha = 1;

            // Floating island + Stargazer hero centered above the HUD box
            const cx = Math.floor(W / 2);
            const fy = Math.floor(H * 0.42) + Math.round(Math.sin(tSec * 1.4) * 2);

            if (ok(islandImg)) {
                g.drawImage(islandImg, cx - 105, fy - 33);
            }

            // Aura resonance ring under hero
            g.globalAlpha = 0.55 + Math.sin(tSec * 6) * 0.2;
            const ringCol = TIER_COLORS[Math.min(TIER_COLORS.length - 1, Math.floor(eased * (TIER_COLORS.length - 1)))];
            g.fillStyle = ringCol;
            g.fillRect(cx - 28, fy - 4, 56, 2);
            g.globalAlpha = 1;

            if (ok(heroImg)) {
                const heroFrame = 4 + ((tSec * 8) & 1); // Casting animation frames 4 & 5
                g.drawImage(heroImg, heroFrame * 96, 0, 96, 96, cx - 49, fy - 90, 96, 96);
            }

            // Stardust & starburst particles
            for (let i = parts.length - 1; i >= 0; i--) {
                const p = parts[i];
                p.t += dt;
                if (p.t >= p.l) { parts.splice(i, 1); continue; }
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                g.globalAlpha = 1 - p.t / p.l;
                if (p.k > 1) cross(p.x, p.y, 2, p.c);
                else {
                    g.fillStyle = p.c;
                    g.fillRect(p.x | 0, p.y | 0, 2, 2);
                }
            }
            g.globalAlpha = 1;

            if (flash > 0) {
                g.globalAlpha = flash * 0.45;
                g.fillStyle = '#fff4e2';
                g.fillRect(0, 0, W, H);
                g.globalAlpha = 1;
            }
        }

        if (elapsed >= TOTAL_MS) {
            finish();
        }
    }

    requestAnimationFrame(frame);
})();
