// Sol's RNG 도트 장면: 바이옴마다 바뀌는 하늘, 떠 있는 섬, 별지기와 몸을 휘감는 오라, 그리고 도트 컷신.
// 그림만 담당하고 게임 상태는 읽기만 한다.
(() => {
'use strict';
const BAY = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v => v / 16 - 0.47);
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const css = c => `rgb(${c[0]},${c[1]},${c[2]})`;
const NIGHT = hx('#1a1140'), CREAM = hx('#fff4e2');
const ramp = h => { const b = hx(h); return [mix(NIGHT, b, .1), mix(NIGHT, b, .34), mix(NIGHT, b, .66), b, mix(b, CREAM, .34), mix(b, CREAM, .66), CREAM]; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;


// 하늘 8단계 (밤 -> 구름)
const SKIES = {
  'biome-default': ['#0b0a2a', '#17124a', '#271a6b', '#402487', '#6535a0', '#9650b4', '#cc7ac0', '#f5b3cc'],
  'biome-forest': ['#06171f', '#0b2a33', '#124446', '#1d6355', '#338560', '#62a86c', '#a3cc82', '#e2eeac'],
  'biome-ocean': ['#050f30', '#0a1f55', '#12387c', '#1c589c', '#2f80b6', '#56aacb', '#93d3de', '#d8f4ee'],
  'biome-fountain': ['#1a1030', '#33204c', '#59386a', '#8a5583', '#bd7a91', '#e3a597', '#f7cfa4', '#fff2cf'],
  'biome-raibos': ['#1c0a2e', '#381349', '#5f2066', '#8f3380', '#c24f96', '#e87daa', '#fbb0c0', '#ffe0dc'],
  'biome-antiraibos': ['#050308', '#0f0718', '#1d0c2c', '#331242', '#501a55', '#75265f', '#a03a62', '#cf6468'],
  'biome-clover': ['#04161a', '#08302e', '#0f5040', '#1a7650', '#3a9c5a', '#7cc065', '#c2e07c', '#fbf5a8'],
  'biome-glitch': ['#08001a', '#1c0040', '#3a0070', '#1030a0', '#b000b0', '#00a0c0', '#ff50c0', '#a0fff0'],
};
for (const k in SKIES) SKIES[k] = SKIES[k].map(hx);
// 가로로 이어지는 값 노이즈
function noise(seed, px) {
  const g = new Float32Array(px * 64); let s = seed * 7919 + 13;
  for (let i = 0; i < g.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; g[i] = (s >> 8 & 0xffff) / 65535; }
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = ((xi % px) + px) % px, b = (a + 1) % px, r = (yi & 63) * px, q = ((yi + 1) & 63) * px;
    const t = g[r + a] + (g[r + b] - g[r + a]) * fx, u = g[q + a] + (g[q + b] - g[q + a]) * fx;
    return t + (u - t) * fy;
  };
}
function fbm(seed, px, oct) {
  const n = []; for (let i = 0; i < oct; i++) n.push(noise(seed + i, px << i));
  return (x, y) => { let v = 0, a = .5, f = 1; for (const k of n) { v += k(x * f, y * f) * a; a *= .5; f *= 2; } return v / (1 - Math.pow(.5, oct)); };
}
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };


const cv = document.createElement('canvas'); cv.id = 'px-scene'; document.body.prepend(cv);
let g = cv.getContext('2d');
let W, H, S, CX = 0, FY = 0, biome = '', theme = { sky: SKIES['biome-default'] }, sky, clouds = [], stars = [];
const img = n => { const i = new Image(); i.src = 'pixel/' + n + '.png'; return i; }, ok = i => i.complete && i.naturalWidth;
const sheet = img('auras'), hero = img('hero'), isle = img('island');
const spot = document.getElementById('scene-spot');

function buildSky() {
  sky = mk(W, H); const c = sky.getContext('2d'), im = c.createImageData(W, H), d = im.data, P = theme.sky;
  const n1 = fbm(11, 8, 5), n2 = fbm(31, 8, 5), k = 1 / 120;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const warp = n2(x * k * 1.1, y * k * 1.1) - .5, n = n1(x * k + warp * 1.7, y * k * 1.5 + warp);
    const base = Math.pow(y / H, 1.8) * 4.9;                                  // 아래로 갈수록 밝아지는 새벽빛
    const band = Math.exp(-Math.pow((y - H * .40 + (x - W * .4) * .34) / (H * .24), 2)); // 비스듬한 은하수
    let v = .3 + base + band * Math.max(0, n - .34) * 8.2 + Math.max(0, n - .55) * 4 - Math.max(0, .42 - n) * 2.2;
    const i = clamp(Math.floor(v + BAY[(y & 3) * 4 + (x & 3)] * .8 + .5), 0, 7), p = P[i], o = (y * W + x) * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  c.putImageData(im, 0, 0);
  // 별: 작은 별은 배경에 굽고, 큰 별만 반짝인다
  let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < W * H / 520; i++) { c.fillStyle = css(mix(P[5], CREAM, r())); c.globalAlpha = .35 + r() * .6; c.fillRect(r() * W | 0, r() * H * .8 | 0, 1, 1); }
  c.globalAlpha = 1; stars = [];
  for (let i = 0; i < W * H / 5200; i++) stars.push({ x: r() * W | 0, y: r() * H * .72 | 0, p: r() * 6.28, s: .5 + r() * 1.4, n: r() < .25 ? 3 : r() < .5 ? 2 : 1 });
}

// 몽글몽글한 구름: 공 여러 개를 겹쳐 가장 앞의 공을 기준으로 명암을 준다
function buildClouds() {
  clouds = []; const P = theme.sky;
  [[.20, 15, 3, 1.6, P[5], P[6]], [.135, 20, 7, 3.4, P[6], P[7]], [.07, 26, 12, 6.5, P[7], mix(P[7], CREAM, .55)]].forEach(([hgt, rad, seed, sp, lo, hi], li) => {
    const w = Math.max(320, Math.ceil(W * 1.3)), top = Math.round(H * hgt), h = top + rad * 2, c = mk(w, h), q = c.getContext('2d'), im = q.createImageData(w, h), d = im.data;
    const col = [mix(lo, P[3], .5), mix(lo, P[4], .2), lo, mix(lo, hi, .5), hi, mix(hi, CREAM, .5)];
    let s = seed * 991; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, balls = [], wave = noise(seed, 8);
    for (let x = 0; x < w; x += rad * .5) {
      const top0 = rad + (1 - wave(x / w * 8, 1.5)) * rad * 1.5;
      for (let k = 0; k < 3; k++) balls.push([x + (r() - .5) * rad, top0 + k * rad * .62 + (r() - .5) * rad * .5, rad * (.55 + r() * .6), k + r() * .5]);
    }
    const z = new Float32Array(w * h).fill(-1);
    for (const [bx, by, br, bz] of balls) for (let y = Math.max(0, by - br | 0); y < Math.min(h, by + br); y++) for (let xx = Math.floor(bx - br); xx < bx + br; xx++) {
      const dx = (xx - bx) / br, dy = (y - by) / br, m = dx * dx + dy * dy; if (m > 1) continue;
      const x = ((xx % w) + w) % w, o = y * w + x, zz = bz + Math.sqrt(1 - m) * .9; if (zz < z[o]) continue; z[o] = zz;
      const v = 2.5 - dx * 1.5 - dy * 2.1 - (y / h) * 1.6, i = clamp(Math.floor(v + BAY[(y & 3) * 4 + (x & 3)] * .85 + .5), 0, 5), p = col[i];
      d[o * 4] = p[0]; d[o * 4 + 1] = p[1]; d[o * 4 + 2] = p[2]; d[o * 4 + 3] = 255;
    }
    for (let x = 0; x < w; x++) { let on = false; for (let y = 0; y < h; y++) { const o = y * w + x; if (z[o] >= 0) on = true; else if (on || y > rad * 2.6) { const p = col[y / h > .7 ? 0 : 1]; d[o * 4] = p[0]; d[o * 4 + 1] = p[1]; d[o * 4 + 2] = p[2]; d[o * 4 + 3] = 255; } } }
    q.putImageData(im, 0, 0); clouds.push({ c, w, h, sp, y: H - top, li });
  });
}


function layout() {
  const dpr = devicePixelRatio || 1, phone = innerWidth <= 820, want = phone ? 1.34 : innerWidth > 2200 ? 3 : 2, s = Math.max(1, Math.round(want * dpr)) / dpr;
  const w = Math.ceil(innerWidth / s), h = Math.ceil(innerHeight / s), b = typeof currentBiome !== 'undefined' ? currentBiome.id : 'biome-default';
  if (w !== W || h !== H || s !== S || b !== biome) { W = cv.width = w; H = cv.height = h; S = s; cv.style.width = w * s + 'px'; cv.style.height = h * s + 'px'; biome = b; theme = { sky: SKIES[b] || SKIES['biome-default'] }; buildSky(); buildClouds(); }
  const r = spot.getBoundingClientRect(); CX = Math.round((r.left + r.width / 2) / S); FY = Math.round((r.bottom) / S) - (phone ? 44 : 62);
}

// ---- 오라
const colorCache = {};
function auraRamp(color) {
  if (colorCache[color]) return colorCache[color];
  const e = document.createElement('i'); e.style.color = color; document.body.append(e); const m = getComputedStyle(e).color.match(/[\d.]+/g).map(Number); e.remove();
  const b = [m[0], m[1], m[2]], a = [b[2], b[0], b[1]].map((v, i) => Math.round(v * .6 + b[i] * .4 + 20)).map(v => Math.min(255, v));
  const mkRamp = c => [mix(NIGHT, c, .15), mix(NIGHT, c, .42), mix(NIGHT, c, .72), c, mix(c, CREAM, .34), mix(c, CREAM, .66), CREAM].map(css);
  return colorCache[color] = { A: mkRamp(b), B: mkRamp(a), raw: [mix(NIGHT, b, .12), mix(NIGHT, b, .3), mix(NIGHT, b, .52), mix(NIGHT, b, .8), b, mix(b, CREAM, .35), mix(b, CREAM, .7), CREAM], raw2: a };
}
const sheetPos = id => { const m = /^aura-(\d+)$/.exec(id); const i = m ? +m[1] : 150 + Math.max(0, baseExclusiveAuras.findIndex(a => a.id === id)); return [i % 16 * 64, (i / 16 | 0) * 64]; };
const isExclusive = a => Boolean(a && (a.biomeId || (typeof a.id === 'string' && a.id.startsWith('ex-'))));
const auraTier = a => {
  if (!a) return 0;
  if (isExclusive(a)) return 5;
  const r = Number(a.rarityNum) || 0;
  if (r < 5e4) return 0;
  return window.getCutsceneTier ? window.getCutsceneTier(a) : (r >= 1e9 ? 6 : r >= 1e8 ? 5 : r >= 1e7 ? 4 : r >= 1e6 ? 3 : r >= 1e5 ? 2 : 1);
};
const power = auraTier;
const KIND_FX = { spark: 'stars', feather: 'stars', fall: 'stars', meteor: 'stars', rays: 'stars', rings: 'mana', orbit: 'mana', swirl: 'mana', suck: 'mana', mist: 'mana', rise: 'nova', bolt: 'nova', rain: 'nova', glitch: 'nova' };

let aura = null, auraT = 0, nextAmbientFx = 0, motes = [], rolling = false, cast = 0, flash = 0, shake = 0, parts = [], waves = [], live = [];
const rnd = (a, b) => a + Math.random() * (b - a);
function cross(x, y, n, c) { x |= 0; y |= 0; g.fillStyle = c; if (n < 1) return g.fillRect(x, y, 1, 1); g.globalAlpha *= .75; g.fillRect(x - n, y, n * 2 + 1, 1); g.fillRect(x, y - n, 1, n * 2 + 1); g.globalAlpha = 1; g.fillStyle = '#fffaf0'; g.fillRect(x, y, 1, 1); }
function circle(x, y, r, c) { g.fillStyle = c; let a = Math.round(r), b = 0, e = 1 - a; x |= 0; y |= 0; while (a >= b) { for (const [p, q] of [[a, b], [b, a]]) { g.fillRect(x + p, y + q, 1, 1); g.fillRect(x - p, y + q, 1, 1); g.fillRect(x + p, y - q, 1, 1); g.fillRect(x - p, y - q, 1, 1); } b++; if (e < 0) e += 2 * b + 1; else { a--; e += 2 * (b - a) + 1; } } }


function burst(x, y, n, sp, cols, life = .9) { for (let i = 0; i < n && parts.length < 400; i++) { const a = rnd(0, 6.283), v = rnd(.2, 1) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: life * rnd(.5, 1.1), c: cols[Math.random() * cols.length | 0], k: Math.random() < .3 ? 2 : 1 }); } }
let fxlib = null; const fxmod = {};
import('./pixelfx/core/index.js').then(async m => { for (const [k, p] of [['mana', 'arcane/mana-burst'], ['stars', 'arcane/star-fall'], ['nova', 'explosions/firework-burst']]) fxmod[k] = await import(`./pixelfx/fx/${p}.js`); fxlib = m; }).catch(() => {});
function play(name, x, y, w, h, oy, pal) {
  if (!fxlib || live.length > 3) return; const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  const frame = fxlib.createFrame(w, h, -w / 2, oy), c = mk(w, h), q = c.getContext('2d');
  live.push({ fx: fxlib.createFx(fxmod[name], { x: 0, y: 0, seed: Math.random() * 1e6 | 0, palette: pal.map(hex) }), frame, c, q, im: q.createImageData(w, h), x: x - w / 2, y: y + oy });
}
const drawFx = dt => { live = live.filter(f => { f.fx.update(dt); fxlib.clearFrame(f.frame); f.fx.draw(f.frame); fxlib.composite(f.frame, f.im.data, null); f.q.putImageData(f.im, 0, 0); g.drawImage(f.c, Math.round(f.x), Math.round(f.y)); return !f.fx.done(); }); };
const drawParts = dt => { parts = parts.filter(p => { p.t += dt; if (p.t > p.l) return false; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .95; p.vy = p.vy * .95 + 14 * dt; const f = 1 - p.t / p.l; if (p.k > 1 && f > .4) cross(p.x, p.y, f > .7 ? 2 : 1, p.c); else { g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, 1, 1); } return true; }); };
function disc(x, y, rx, ry, c, dens) { g.fillStyle = c; for (let j = -ry | 0; j <= ry; j++) for (let i = -rx | 0; i <= rx; i++) { const d = i * i / rx / rx + j * j / ry / ry; if (d < 1 && BAY[((y + j) & 3) * 4 + ((x + i) & 3)] < (1 - d) * dens - .47) g.fillRect(x + i, y + j, 1, 1); } }
function ellipse(x, y, rx, ry, rot, col, part, dash, w = 1) { const n = rx * 5 | 0, cs = Math.cos(rot), sn = Math.sin(rot); g.fillStyle = col; for (let i = 0; i < n; i++) { const a = i / n * 6.283, v = Math.sin(a) * ry; if (part && v * part < 0) continue; if (dash && (i / n * dash + T * .8) % 1 > .62) continue; const u = Math.cos(a) * rx; g.fillRect(x + u * cs - v * sn | 0, y + u * sn + v * cs | 0, w, w); } }

// 오라 입자 및 특색별 디스플레이 연출: 티어(0~6)와 종류(AURA_KIND)에 따라 퀄리티가 달라진다
function spawn(kind, p) {
  const m = { t: 0, l: rnd(1.1, 2.3), a: rnd(0, 6.283), r: rnd(18, 36 + p * 5), s: Math.random() < .5 ? 'A' : 'B', k: Math.random(), x: 0, y: 0 };
  if (kind === 'fall' || kind === 'rain' || kind === 'feather') { m.x = rnd(-46 - p * 3, 46 + p * 3); m.y = -104; m.v = kind === 'rain' ? rnd(120, 170 + p * 12) : rnd(22, 38 + p * 3); m.l = 104 / m.v; }
  else if (kind === 'rise' || kind === 'mist') { m.x = rnd(-28 - p * 3, 28 + p * 3); m.y = rnd(-10, 3); m.v = kind === 'rise' ? rnd(32, 64 + p * 8) : rnd(6, 14 + p * 2); m.l = kind === 'rise' ? rnd(.8, 1.5 + p * .12) : 2.6; }
  else if (kind === 'meteor') { m.x = rnd(10, 92); m.y = -110; m.l = .85; }
  else if (kind === 'bolt') m.l = .22 + p * .02;
  return m;
}
function auraMotes(kind, C, p, dt, front) {
  const maxM = 12 + p * 11, rate = { bolt: 2 + p * .8, meteor: 1.6 + p * .65, mist: 6 + p * 2, rings: 4 + p * 1.5 }[kind] || (6 + p * 2.5);
  if (front && motes.length < maxM && Math.random() < dt * rate * (.8 + p * .45)) motes.push(spawn(kind, p));
  for (const m of motes) {
    if (front) m.t += dt; const u = m.t / m.l, col = C[m.s]; let x, y, size = 1, z = 1, i = u > .75 ? 3 : u > .4 ? 4 : 5;
    switch (kind) {
      case 'fall':
        x = CX + m.x + Math.sin(m.t * 2.2 + m.a) * (7 + p); y = FY + m.y + m.v * m.t; size = p >= 3 && m.k > .45 ? 3 : 2; z = m.k > .5 ? 1 : -1;
        if ((z > 0) === front && p >= 2) {
          g.fillStyle = col[i]; g.fillRect(x | 0, y | 0, size, 1); g.fillRect((x + 1) | 0, (y + 1) | 0, Math.max(1, size - 1), 1);
          if (p >= 4 && m.k > .7) cross(x, y, 1, '#fffaf0');
          continue;
        }
        break;
      case 'feather':
        x = CX + m.x + Math.sin(m.t * 2.1 + m.a) * (10 + p * 1.5); y = FY + m.y + m.v * m.t; z = m.k > .45 ? 1 : -1;
        if ((z > 0) === front) {
          const dir = Math.cos(m.t * 2.1 + m.a) >= 0 ? 1 : -1;
          g.fillStyle = p >= 4 && m.k > .65 ? '#fffaf0' : col[i];
          g.fillRect(x | 0, y | 0, 2, 1); g.fillRect((x + dir) | 0, (y + 1) | 0, p >= 3 ? 3 : 2, 1);
          if (p >= 3) { g.fillStyle = col[Math.min(6, i + 1)]; g.fillRect((x + dir * 2) | 0, (y + 2) | 0, 2, 1); }
        }
        continue;
      case 'rain':
        x = CX + m.x - m.t * (14 + p * 2); y = FY + m.y + m.v * m.t; z = m.k > .5 ? 1 : -1;
        if ((z > 0) === front) {
          g.fillStyle = col[i]; g.fillRect(x | 0, y | 0, p >= 5 && m.k > .7 ? 2 : 1, 5 + p);
          if (p >= 2 && u > .84) ellipse(x, FY - 2, 3 + (u - .84) * (20 + p * 4), 1.5, 0, col[5], 0, 0, 1);
        }
        continue;
      case 'rise':
        x = CX + m.x * (1 - u * .45) + Math.sin(m.t * 5 + m.a) * (2 + p * .5); y = FY + m.y - m.v * m.t;
        size = u < .35 ? (p >= 4 ? 4 : 3) : u < .7 ? 2 : 1; i = u < .25 ? 6 : u < .55 ? 4 : 2; z = m.k > .55 ? 1 : -1;
        if ((z > 0) === front && p >= 3 && u < .45 && m.k > .7) { cross(x, y, p >= 5 ? 2 : 1, '#fffaf0'); continue; }
        break;
      case 'mist':
        x = CX + m.x + Math.sin(m.t + m.a) * (8 + p); y = FY - 8 + m.y - m.v * m.t;
        if (!front && m.k < (.45 + p * .05)) { g.globalAlpha = (.45 + p * .06) * Math.sin(u * 3.14); disc(x | 0, y | 0, 10 + p * 2, 5 + (p >> 1), col[4], .9); g.globalAlpha = 1; continue; }
        size = p >= 3 ? 2 : 1; break;
      case 'swirl': {
        const h = u * (76 + p * 6), a = m.a + m.t * (3.6 + p * .35), r = 12 + h * (.36 + p * .02), tail = 3 + p * 2;
        x = CX + Math.cos(a) * r; y = FY - h + Math.sin(a) * r * .26; z = Math.sin(a); size = m.k > .55 ? 2 : 1;
        for (let j = 1; j < tail; j++) { const b = a - j * .11; if ((Math.sin(b) > 0) === front) { g.fillStyle = col[Math.max(1, 5 - (j >> 1))]; g.fillRect(CX + Math.cos(b) * r | 0, FY - h + Math.sin(b) * r * .26 | 0, p >= 5 && j < 3 ? 2 : 1, 1); } }
        break;
      }
      case 'suck': {
        const a = m.a + u * (4 + p * .5), r = (1 - u) * (54 + p * 5); x = CX + Math.cos(a) * r; y = FY - 46 + Math.sin(a) * r * .78; z = m.k > .4 ? -1 : 1; size = u < .5 ? (p >= 4 ? 3 : 2) : 1; i = u > .7 ? 6 : 4;
        if ((z > 0) === front && p >= 4 && m.k > .7) { g.fillStyle = col[6]; g.fillRect(x | 0, y | 0, 2, 1); }
        break;
      }
      case 'bolt':
        if (!front) continue;
        {
          let bx = CX + Math.cos(m.a) * (32 + p * 3), by = FY - 108; g.fillStyle = m.t < .09 ? '#fffaf0' : col[4];
          for (let j = 0; j < 11; j++) {
            const nx = bx + Math.sin(m.a * 9 + j * 2.7) * (6 + p), ny = by + 9.5; line(bx, by, nx, ny);
            if (p >= 3 && j === 5 && m.k > .45) line(nx, ny, nx + (m.k > .7 ? 12 : -12), ny + 14);
            bx = nx; by = ny;
          }
          cross(bx, by, 2 + (p >> 1), col[5]);
        }
        continue;
      case 'meteor':
        if (front !== m.k > .5) continue;
        for (let j = 0; j < 12 + p * 2; j++) { g.fillStyle = col[j < 2 ? 6 : j < 7 ? 4 : 2]; g.fillRect(CX + m.x - 88 * u + j * 1.2 | 0, FY + m.y + 112 * u - j * 1.6 | 0, j < 2 + (p >> 1) ? 2 : 1, j < 2 + (p >> 1) ? 2 : 1); }
        if (p >= 4 && u > .8) cross(CX + m.x - 88 * u, FY + m.y + 112 * u, 2, '#fffaf0');
        continue;
      case 'glitch':
        if (!front) continue;
        g.fillStyle = m.k < .33 ? '#ff50c0' : m.k < .66 ? '#50f0ff' : '#fffaf0';
        g.fillRect(CX + Math.cos(m.a) * m.r | 0, FY - 50 + Math.sin(m.a) * (40 + p * 3) | 0, 4 + m.k * (14 + p * 3) | 0, 1 + (m.k * (1 + (p >> 1)) | 0));
        if (p >= 4 && m.k > .78) cross(CX + Math.cos(m.a) * m.r, FY - 50 + Math.sin(m.a) * 40, 2, m.k > .9 ? '#50f0ff' : '#ff50c0');
        if (m.t > .15) m.t = 9; continue;
      default: { const a = m.a + m.t * (1.4 + p * .15), r = 30 + p * 2 + m.k * (14 + p * 2); x = CX + Math.cos(a) * r; y = FY - 30 - m.k * (30 + p * 3) + Math.sin(a) * r * .3; z = Math.sin(a); size = m.k > .5 ? 3 : 2; i = kind === 'spark' ? 5 : 4; }
    }
    if ((z > 0) !== front) continue;
    if (kind === 'spark' || kind === 'rays' || kind === 'rings') cross(x, y, (p >= 4 ? 2 : 1) + (Math.sin(m.t * 8 + m.a) > .2 ? 1 : 0), col[i]);
    else { g.fillStyle = col[Math.max(1, i - 1)]; g.fillRect(x | 0, y | 0, size, size); g.fillStyle = col[Math.min(6, i + 1)]; g.fillRect(x | 0, y | 0, Math.max(1, size - 1), 1); }
  }
  if (front) motes = motes.filter(m => m.t < m.l);
}
function line(x0, y0, x1, y1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (let i = 0; i <= n; i++) g.fillRect(x0 + (x1 - x0) * i / n | 0, y0 + (y1 - y0) * i / n | 0, 2, 1); }

// 특색(kind)별 전용 심볼/이펙트: 티어가 높을수록 밀도와 스케일이 커진다
function drawAuraSignature(kind, C, p, up, front) {
  if (p < 1) return;
  if (kind === 'feather' && !front && p >= 4) {
    const span = (26 + p * 6) * up, flap = Math.sin(T * 2.2) * 3;
    for (const s of [-1, 1]) {
      for (let b = 0; b < 3 + (p - 3); b++) {
        const len = span - b * 5;
        for (let k = 6; k < len; k += 2) {
          const wx = CX + s * k, wy = FY - 54 - Math.sin(k / span * 2.4) * (12 + b * 4) + b * 6 + flap * (k / span);
          g.fillStyle = k > len * .72 ? '#fffaf0' : C[b % 2 ? 'B' : 'A'][4 + (b % 3)];
          g.fillRect(wx | 0, wy | 0, 2, 2);
        }
      }
    }
  } else if (kind === 'suck' && !front && p >= 2) {
    const cr = (8 + p * 2.4) * up;
    disc(CX, FY - 48, cr, cr, '#070412', 1.6);
    ellipse(CX, FY - 48, cr + 3, cr + 3, T * 1.4, C.A[6], 0, 8, p >= 5 ? 2 : 1);
    if (p >= 4) ellipse(CX, FY - 48, cr + 10, (cr + 10) * .36, -.35, C.B[5], 0, 10, 1);
  } else if (kind === 'orbit' && p >= 2) {
    const cnt = 1 + p;
    for (let i = 0; i < cnt; i++) {
      const a = T * (1.2 + (i % 2 ? .4 : -.25)) + i * 6.283 / cnt, rx = 38 + (i % 3) * 10, ry = 11 + (i % 2) * 5;
      const ox = CX + Math.cos(a) * rx, oy = FY - 44 - (i % 3) * 10 + Math.sin(a) * ry;
      if ((Math.sin(a) > 0) !== front) continue;
      if (p >= 4) { disc(ox | 0, oy | 0, 3, 3, C[i % 2 ? 'A' : 'B'][6], 1.4); cross(ox, oy, 2, '#fffaf0'); }
      else cross(ox, oy, p >= 3 ? 2 : 1, C[i % 2 ? 'A' : 'B'][5]);
    }
  } else if (kind === 'rings' && p >= 2) {
    const cnt = p >= 5 ? 3 : p >= 3 ? 2 : 1;
    for (let i = 0; i < cnt; i++) {
      const rx = (44 + i * 9) * up, ry = rx * .28;
      ellipse(CX, FY - 42 - i * 8, rx, ry, i % 2 ? .24 : -.24, C[i % 2 ? 'B' : 'A'][5 + (i === 0 ? 1 : 0)], front ? 1 : -1, 8 + i * 3, p >= 5 && i === 0 ? 2 : 1);
    }
  } else if (kind === 'mist' && !front && p >= 3) {
    for (let i = 0; i < p - 1; i++) {
      const mx = CX + Math.sin(T * .9 + i * 2.1) * 30, my = FY - 32 - i * 14 + Math.cos(T * 1.1 + i) * 4;
      g.globalAlpha = .32; disc(mx | 0, my | 0, 18 + p * 2, 7, C[i % 2 ? 'B' : 'A'][4], .9); g.globalAlpha = 1;
    }
  } else if (kind === 'glitch' && front && p >= 3 && !calm) {
    if ((tick % Math.max(4, 14 - p * 2)) < 2) {
      for (let i = 0; i < p - 1; i++) {
        g.fillStyle = i % 2 ? '#50f0ff' : '#ff50c0';
        g.fillRect((CX + rnd(-34, 18)) | 0, (FY - 82 + rnd(0, 68)) | 0, (10 + rnd(6, 20)) | 0, 1);
      }
    }
  }
}

let last = 0, acc = 0, T = 0, tick = 0, nextStar = 3, shoot = null;
function cloud(i) { const c = clouds[i]; if (!c) return; let x = -Math.floor(T * c.sp % c.w); const y = c.y - Math.round(c.li * 2 + Math.sin(T * .35 + i) * 1.5) - 8; for (; x < W; x += c.w) g.drawImage(c.c, x, y); }
function draw(dt) {
  T += dt; tick++; if (tick % 12 === 1) layout(); auraT += dt; cast = Math.max(0, cast - dt); flash = Math.max(0, flash - dt * 2.4); shake = Math.max(0, shake - dt * 2);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(sky, 0, 0);
  for (const s of stars) { const v = Math.sin(T * s.s + s.p); if (v < -.3) continue; g.globalAlpha = v < .2 ? .5 : 1; cross(s.x, s.y, v > .55 ? s.n : v > 0 ? s.n - 1 : 0, '#e9dcff'); } g.globalAlpha = 1;
  if ((nextStar -= dt) < 0) { nextStar = rnd(3, 9); shoot = { x: rnd(W * .1, W * .9), y: rnd(0, H * .25), t: 0, d: Math.random() < .5 ? 1 : -1 }; }
  if (shoot) { shoot.t += dt; const p = shoot.t * 230; for (let i = 0; i < 34; i++) { const k = p - i * 1.4; if (k < 0) break; g.globalAlpha = (1 - i / 34) * Math.max(0, 1 - shoot.t * 1.2); g.fillStyle = i < 12 ? '#fffaf0' : css(theme.sky[7]); g.fillRect(shoot.x + k * shoot.d | 0, shoot.y + k * .45 | 0, i < 2 ? 2 : 1, 1); } g.globalAlpha = 1; if (shoot.t > .9) shoot = null; }
  if (shake && !calm) g.translate(Math.round(rnd(-3, 3) * shake), Math.round(rnd(-3, 3) * shake));
  cloud(0); cloud(1);
  const bob = Math.round(Math.sin(T * .9) * 2); FY += bob;
  if (ok(isle)) g.drawImage(isle, CX - 105, FY - 33);
  const C = aura && auraRamp(aura.color), p = aura ? auraTier(aura) : 0, kind = aura ? (AURA_KIND[aura.name] || 'spark') : '', up = Math.min(1, auraT * 3);
  if (rolling) { const c = ['#fff4e2', '#ffce7a', '#b48cff'][tick % 3]; ellipse(CX, FY - 2, 43, 9, 0, c, 0, 6); ellipse(CX, FY - 2, 34, 7, 0, '#fff4e2', 0, 9); for (let i = 0; i < 7; i++) { const a = T * 7 + i * .9, r = 40 - i * 2; if (Math.sin(a) < 0) cross(CX + Math.cos(a) * r, FY - 10 - i * 11, 2, c); } }
  if (aura && !rolling) {
    if (p >= 5 && !calm && !cut.on && (nextAmbientFx -= dt) <= 0) {
      nextAmbientFx = p === 6 ? 2.2 : 3.2;
      if (live.length < 2) play(KIND_FX[kind] || 'stars', CX, FY - (KIND_FX[kind] === 'mana' ? 46 : 0), 220, 220, -140, C.raw.slice(1));
    }
    const baseRx = 26 + p * 6, baseRy = 6 + p * 1.4;
    disc(CX, FY - 2, baseRx, baseRy, C.A[4], .65 + p * .1);
    if (p >= 5) ellipse(CX, FY - 2, baseRx + 6, baseRy + 2, 0, C.B[5], -1, 10 + p * 2, p === 6 ? 2 : 1);
    const ringN = p === 0 ? 0 : 1 + (p >> 1);
    for (let i = 0; i < ringN; i++) { const q = (T * .5 + i / ringN) % 1; g.globalAlpha = 1 - q; ellipse(CX, FY - 2 - q * (42 + p * 4), (30 + p * 4) - q * 12, (6 + p * .8) - q * 2, 0, C.B[5], -1); } g.globalAlpha = 1;
    const gl = 22 + p * 7; g.globalAlpha = (.25 + p * .09) * up; disc(CX, FY - 46, gl, gl, C.A[3], .7 + p * .04); if (p >= 2) disc(CX, FY - 46, gl * .7, gl * .76, C.A[5], .4 + p * .03); g.globalAlpha = 1;
    if ((kind === 'rays' && p >= 1) || p >= 3) {
      const rayN = 4 + p * 3;
      for (let i = 0; i < rayN; i++) { const a = T * (.18 + p * .03) + i * 6.283 / rayN, L = (i % 2 ? 44 : 58) + p * 7; for (let r = 30; r < L * up; r += 1.5) { if ((r + i) % 7 > (4.2 + p * .15)) continue; g.fillStyle = C[i % 2 ? 'B' : 'A'][r < 48 ? 5 : 4]; g.fillRect(CX + Math.cos(a) * r | 0, FY - 46 + Math.sin(a) * r | 0, r < 46 && p >= 4 ? 2 : 1, 1); } }
    }
    if (p >= 3) ellipse(CX, FY - 40, 44 + p * 3, 11 + p, -.28, C.A[5], -1, p >= 4 ? 10 + p : 0, p >= 4 ? 2 : 1);
    if (p >= 4) ellipse(CX, FY - 50, 50 + p * 3, 13 + p, .34, C.B[5], -1, 9, p >= 5 ? 2 : 1);
    if (p === 6) ellipse(CX, FY - 46, 66, 17, .06, '#fffaf0', -1, 16, 1);
    drawAuraSignature(kind, C, p, up, false);
    auraMotes(kind, C, p, dt, false);
  }
  if (ok(hero)) { const f = rolling || cast > 0 ? 4 + (T * 8 & 1) : (T % 4.2 > 4.05 ? 3 : [0, 1, 2, 1][T * 2.2 & 3]); g.drawImage(hero, f * 96, 0, 96, 96, CX - 49, FY - 90, 96, 96); }
  if (rolling) { const c = ['#fff4e2', '#ffce7a', '#b48cff'][tick % 3]; for (let i = 0; i < 7; i++) { const a = T * 7 + i * .9, r = 40 - i * 2; if (Math.sin(a) >= 0) cross(CX + Math.cos(a) * r, FY - 10 - i * 11, 2, c); } }
  if (aura && !rolling) {
    auraMotes(kind, C, p, dt, true);
    drawAuraSignature(kind, C, p, up, true);
    if (p >= 3) ellipse(CX, FY - 40, 44 + p * 3, 11 + p, -.28, C.A[6], 1, p >= 4 ? 10 + p : 0, p >= 4 ? 2 : 1);
    if (p >= 4) ellipse(CX, FY - 50, 50 + p * 3, 13 + p, .34, C.B[6], 1, 9, p >= 5 ? 2 : 1);
    if (p === 6) ellipse(CX, FY - 46, 66, 17, .06, '#fffaf0', 1, 16, 1);
    if (ok(sheet)) {
      const [sx, sy] = sheetPos(aura.id), y = FY - 154 + Math.round(Math.sin(T * 1.8) * 2) + Math.round((1 - up) * 18);
      if (p >= 3) ellipse(CX, y + 32, 34 + p * 2, 34 + p * 2, T * .7, C.A[5], 0, 8 + p * 2, p >= 5 ? 2 : 1);
      if (p >= 5) ellipse(CX, y + 32, 42 + p * 2, 42 + p * 2, -T * .9, C.B[6], 0, 12, 1);
      g.drawImage(sheet, sx, sy, 64, 64, CX - 32, y, 64, 64);
      if (p >= 4) for (let i = 0; i < p; i++) { const a = T * 1.5 + i * 6.283 / p; cross(CX + Math.cos(a) * (36 + p * 2), y + 32 + Math.sin(a) * (36 + p * 2), p === 6 && i % 2 === 0 ? 2 : 1, i % 2 ? C.B[6] : '#fffaf0'); }
    }
  }
  FY -= bob;
  waves = waves.filter(w => { w.t += dt; if (w.t < 0) return true; const l = w.big ? 1.1 : .55; g.globalAlpha = Math.max(0, 1 - w.t / l); circle(CX, FY - 46, 8 + w.t * (w.big ? 260 : 150), w.c); return w.t < l; }); g.globalAlpha = 1;
  drawFx(dt); drawParts(dt); cloud(2);
  if (flash > 0) { g.globalAlpha = calm ? flash * .2 : flash * .7; g.fillStyle = '#fff4e2'; g.fillRect(-4, -4, W + 8, H + 8); g.globalAlpha = 1; }
}

// ---- 컷신: 희귀도 6티어(및 바이옴 전용 5티어)에 맞춰 디더 소용돌이·마법진·파티클 연출을 차등화한다
const cut = { on: false }; const cc = document.createElement('canvas'); cc.id = 'px-cut'; document.getElementById('cs-bg-layer').append(cc);
const cutSpecOf = t => (window.CUTSCENE_TIERS && window.CUTSCENE_TIERS[t]) || { chargeMs: 1200, climaxMs: 0, revealMs: 1600, crossMax: 24, motes: 16, rings: 1, bursts: 100, waves: 1, flash: .7, rays: 0, shake: 0, spriteScale: 2, sparkles: 8 };
function cutStart(a, tier) {
  const dpr = devicePixelRatio || 1, s = Math.max(1, Math.round((innerWidth <= 820 ? 2 : 3) * dpr)) / dpr, w = cc.width = Math.ceil(innerWidth / s), h = cc.height = Math.ceil(innerHeight / s); cc.style.width = w * s + 'px'; cc.style.height = h * s + 'px';
  const pol = new Float32Array(w * h * 2), x0 = w / 2, y0 = h * .44; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { pol[(y * w + x) * 2] = Math.hypot(x - x0, y - y0); pol[(y * w + x) * 2 + 1] = Math.atan2(y - y0, x - x0); }
  const tTier = tier || (window.getCutsceneTier ? window.getCutsceneTier(a) : power(a));
  const q = cc.getContext('2d'); Object.assign(cut, { on: true, a, tier: tTier, spec: cutSpecOf(tTier), w, h, x0, y0, pol, q, im: q.createImageData(w, h), t: 0, stage: 0, st: 0, C: auraRamp(a.color), kind: AURA_KIND[a.name] || 'spark', p: Math.max(tTier, power(a)), parts: [], waves: [], flash: 0 });
}
const cutStage = n => {
  cut.stage = n; cut.st = 0; const sp = cut.spec || cutSpecOf(cut.tier || 1);
  if (n === 1) { cut.flash = Math.max(cut.flash, .25 + (cut.tier || 1) * .06); }
  if (n === 2) {
    cut.flash = sp.flash; cut.waves = [];
    for (let i = 0; i < sp.waves; i++) cut.waves.push({ t: -i * .13, c: i % 2 ? cut.C.B[5] : i === 0 ? '#fffaf0' : cut.C.A[6], sp: 160 + (cut.tier || 1) * 34 });
    const maxV = 180 + (cut.tier || 1) * 45;
    for (let i = 0; i < sp.bursts; i++) {
      const a = rnd(0, 6.283), v = rnd(25, maxV), big = (i % 4 === 0) || (cut.tier >= 5 && i % 2 === 0);
      cut.parts.push({ x: cut.x0, y: cut.y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: rnd(.7, 1.5 + (cut.tier || 1) * .25), c: i % 5 === 0 && cut.tier >= 5 ? '#fffaf0' : cut.C[i % 2 ? 'A' : 'B'][4 + i % 3], k: big ? 2 : 1 });
    }
  }
};
function cutDraw(dt) {
  const c = cut, sp = c.spec, { w, h, pol, im, q } = c, d = im.data, P = c.C.raw, t = c.t += dt; c.st += dt; c.flash = Math.max(0, c.flash - dt * 1.25);
  const tier = c.tier || 1, climax = c.stage === 1 ? Math.min(1, c.st / 1.1) : 0, boost = c.stage >= 1 ? 1 + climax * .45 + (tier - 1) * .08 : 1;
  const growDur = Math.max(.65, sp.chargeMs / 1000 * .85), grow = c.stage === 0 ? Math.min(1, t / growDur) : 1;
  const boom = c.stage === 2 ? Math.max(0, 1 - c.st * (1.2 - tier * .06)) : 0, R = Math.hypot(w, h) / 2, k = c.kind, arms = 3 + (c.p + tier) % 5;
  const jx = !calm && c.stage === 1 && sp.shake > 0 ? Math.round(rnd(-sp.shake, sp.shake) * (.4 + climax * .8)) : 0;
  const jy = !calm && c.stage === 1 && sp.shake > 0 ? Math.round(rnd(-sp.shake, sp.shake) * (.4 + climax * .8)) : 0;
  const x0 = c.x0 + jx, y0 = c.y0 + jy;
  for (let i = 0, n = w * h; i < n; i++) {
    const r = pol[i * 2], a = pol[i * 2 + 1], x = i % w, y = i / w | 0; let v;
    if (k === 'rays' || k === 'feather' || k === 'spark') v = Math.sin(a * (arms * 2) + t * (.5 + tier * .08)) * 1.1 + Math.sin(a * arms * 5 - t * .9) * .6 - r * .022 + 4.0 + tier * .14;
    else if (k === 'rain' || k === 'mist' || k === 'fall') v = Math.sin(x * .05 + t + Math.sin(y * .045 - t * .8) * 2) * .9 + Math.sin(y * .07 - t * (1.5 + tier * .15) + Math.sin(x * .03) * 2) * 1.1 + y / h * 2.4 + 1.1 + tier * .12 - r * .006;
    else if (k === 'rings' || k === 'orbit' || k === 'bolt') v = Math.sin(r * .16 - t * (2.8 + tier * .35)) * 1.15 + Math.sin(a * (4 + tier) + r * .02) * .5 - r * .016 + 3.4 + tier * .12;
    else if (k === 'glitch') v = ((x >> 4) * 7 + (y >> 3) * 13 + (t * (8 + tier * 2) | 0) * 5) % 9 * .55 + Math.sin(r * .1 - t * 5) + tier * .1;
    else v = Math.sin(a * arms + Math.log(r + 4) * 5.5 - t * (2.2 + tier * .25)) * 1.25 + Math.sin(a * 2 - r * .05 + t) * .6 - r * .015 + 3.4 + tier * .14;
    v = v * grow * boost - (1 - grow) * 2 + Math.max(0, 1.3 + tier * .15 - r * .045) * grow + boom * (3 + tier * .4); if (r > R * (.76 + tier * .03)) v -= (r - R * (.76 + tier * .03)) * .03;
    let m = v + BAY[(y & 3) * 4 + (x & 3)] * .9 + .5 | 0; m = m < 0 ? 0 : m > 6 ? 6 : m; const z = P[m], o = i * 4; d[o] = z[0]; d[o + 1] = z[1]; d[o + 2] = z[2]; d[o + 3] = 255;
  }
  q.putImageData(im, 0, 0); const keep = g; g = q;
  const fit = Math.min(1, Math.min(w, h) / 260);
  if (c.stage < 2) {
    const pulse = c.stage === 1 ? 1 + climax * .35 + Math.sin(t * 14) * .08 : 1;
    const n = Math.max(6, Math.min(sp.crossMax, Math.round((6 + t * (10 + tier * 4) + Math.sin(t * 9) * 3) * pulse * fit)));
    for (let i = -n; i <= n; i++) {
      const e = Math.max(1, (3 + (tier >> 1)) * (1 - Math.abs(i) / n) | 0);
      g.fillStyle = Math.abs(i) < n * (.4 + tier * .04) ? '#fffaf0' : c.C.A[6];
      g.fillRect(x0 + i | 0, y0 - (e >> 1) | 0, 1, e); g.fillRect(x0 - (e >> 1) | 0, y0 + i | 0, e, 1);
    }
    if (tier >= 4 || (tier === 3 && c.stage === 1)) {
      const dn = Math.round(n * (.52 + tier * .05));
      for (let i = -dn; i <= dn; i++) {
        const px = x0 + Math.round(i * .707), py = y0 + Math.round(i * .707), py2 = y0 - Math.round(i * .707);
        g.fillStyle = Math.abs(i) < dn * .45 ? '#fffaf0' : c.C.B[5];
        g.fillRect(px, py, 1, 1); g.fillRect(px, py2, 1, 1);
      }
    }
    for (let rIdx = 0; rIdx < sp.rings; rIdx++) {
      const shrink = c.stage === 1 ? 1 - climax * .28 : 1;
      const rx = (34 + rIdx * 17) * fit * shrink, ry = rx * (rIdx % 2 ? .42 : .92);
      const rot = t * (rIdx % 2 ? -1.4 : 1.1) * (1 + climax * .8) + rIdx * .7;
      ellipse(x0, y0, rx, ry, rot, rIdx % 2 ? c.C.B[5] : c.C.A[6], 0, 0, tier >= 5 && rIdx === 0 ? 2 : 1);
    }
    for (let i = 0; i < sp.motes; i++) {
      const u = (t * (.65 + tier * .08) + i / sp.motes) % 1, a = i * 2.399 + u * (2 + tier * .4), r = (1 - u) * (76 + tier * 16) * fit;
      const col = tier >= 5 && i % 4 === 0 ? '#fffaf0' : c.C[i % 2 ? 'B' : 'A'][4 + (i % 3)];
      cross(x0 + Math.cos(a) * r, y0 + Math.sin(a) * r, u > .55 ? 1 : (tier >= 4 ? 2 : 1), col);
    }
  } else {
    const sc = sp.spriteScale * fit, pop = c.st < .14 ? .45 * (1 - c.st / .14) : 0, z = sc + pop;
    const baseR = Math.round(34 * sc * .5 + 40 * fit);
    if (sp.rays > 0) {
      for (let i = 0; i < sp.rays; i++) {
        const a = t * (.35 + tier * .06) + i * 6.283 / sp.rays, len = baseR + (i % 2 ? 26 : 44) * fit;
        for (let r = baseR * .55; r < len; r += 2) {
          if ((r + i) % 6 > 4) continue;
          g.fillStyle = c.C[i % 2 ? 'A' : 'B'][r < baseR ? 6 : 4];
          g.fillRect(x0 + Math.cos(a) * r | 0, y0 + Math.sin(a) * r | 0, r < baseR ? 2 : 1, 1);
        }
      }
    }
    disc(x0 | 0, y0 | 0, baseR - 6, baseR - 6, 'rgba(20,10,50,.85)', 1.5);
    ellipse(x0, y0, baseR, baseR, t * .4, c.C.A[6], 0, 0, tier >= 5 ? 2 : 1);
    if (tier >= 2) ellipse(x0, y0, baseR - 10 * fit, baseR - 10 * fit, -t * .6, c.C.B[5], 0, 0, 1);
    if (tier >= 3) ellipse(x0, y0, baseR + 14 * fit, (baseR + 14 * fit) * .38, t * .9, c.C.B[6], 0, 0, tier >= 5 ? 2 : 1);
    if (tier >= 5) ellipse(x0, y0, baseR + 18 * fit, (baseR + 18 * fit) * .38, -t * .85 + 1.04, c.C.A[6], 0, 0, 1);
    if (ok(sheet)) { const [sx, sy] = sheetPos(c.a.id), sz = Math.round(64 * z); g.drawImage(sheet, sx, sy, 64, 64, x0 - (sz >> 1) | 0, y0 - (sz >> 1) | 0, sz, sz); }
    for (let i = 0; i < sp.sparkles; i++) {
      const a = t * (.7 + (i % 3) * .25) + i * 6.283 / sp.sparkles, r = baseR + (12 + (i % 5) * 9) * fit + Math.sin(t * 3 + i) * 5;
      const sx = x0 + Math.cos(a) * r, sy = y0 + Math.sin(a) * r * (i % 2 ? .85 : 1);
      if (Math.sin(t * 5 + i * 1.7) > -.2) cross(sx, sy, i % 4 === 0 ? 2 : 1, i % 3 === 0 ? '#fffaf0' : c.C[i % 2 ? 'A' : 'B'][5]);
    }
    c.waves = c.waves.filter(wv => {
      wv.t += dt; if (wv.t < 0) return true; const l = .95 + tier * .12;
      g.globalAlpha = Math.max(0, 1 - wv.t / l); circle(x0, y0, 12 + wv.t * wv.sp * fit, wv.c); g.globalAlpha = 1;
      return wv.t < l;
    });
    c.parts = c.parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; p.vy *= .97; if (p.t > p.l) return false; if (p.k > 1) cross(p.x, p.y, p.t < p.l / 2 ? 2 : 1, p.c); else { g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, 1, 1); } return true; });
  }
  if (c.flash > 0) { g.globalAlpha = Math.min(1, calm ? .25 * c.flash : c.flash); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; } g = keep;
}

window.PixelScene = {
  rollStart() { rolling = true; motes = []; },
  show(a, quick) {
    rolling = false; cast = .35; if (!aura || aura.id !== a.id) { motes = []; nextAmbientFx = .4; } aura = a; auraT = quick ? .34 : 0;
    const C = auraRamp(a.color), p = auraTier(a), kind = AURA_KIND[a.name] || 'spark', fx = KIND_FX[kind] || 'stars';
    if (!quick || p >= 2) { burst(CX, FY - 46, quick ? 6 + p * 3 : 12 + p * 16, 55 + p * 28, [C.A[5], C.B[5], '#fff4e2']); waves.push({ t: 0, c: C.A[5], big: p >= 3 }); if (waves.length > 5) waves.shift(); }
    if (!quick && p >= 3) { shake = .3 + p * .12; flash = p >= 4 ? .85 : .4; play(fx, CX, FY - (fx === 'mana' ? 46 : 0), 220, 220, -140, C.raw.slice(1)); }
    if (!quick && p >= 4) play(fx === 'nova' ? 'mana' : 'nova', CX, FY, 280, 300, -240, C.raw.slice(1));
    if (!quick && p === 6) play('stars', CX, FY, 232, 172, -150, C.raw.slice(1));
  },
  celebrate() { flash = 1; shake = 1; const C = auraRamp('#ffce7a'); burst(CX, FY - 46, 160, 240, [C.A[5], '#fff4e2', '#f79ad6', '#7fe9dc'], 1.6); for (let i = 0; i < 4; i++) waves.push({ t: -i * .15, c: C.A[5], big: 1 }); play('nova', CX, FY, 280, 300, -240, C.raw.slice(1)); },
  cutStart, cutStage, cutEnd() { cut.on = false; }, iconPos: id => sheetPos(id).map(v => -v + 'px').join(' '), power,
};
function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000); last = now; if (document.hidden) return; acc += dt; if (acc < 1 / 31) return; const d = Math.min(.1, acc); acc = 0; cut.on ? cutDraw(d) : draw(d); }
addEventListener('resize', layout); layout(); requestAnimationFrame(loop);
})();
