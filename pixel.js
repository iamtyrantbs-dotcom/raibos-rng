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
const power = a => a.rarityNum >= 1e8 ? 6 : a.rarityNum >= 1e6 ? 5 : a.rarityNum >= 1e5 ? 4 : a.rarityNum >= 1e4 ? 3 : a.rarityNum >= 500 ? 2 : 1;

let aura = null, auraT = 0, motes = [], rolling = false, cast = 0, flash = 0, shake = 0, parts = [], waves = [], live = [];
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

// 오라 입자: 종류마다 움직임이 다르다
function spawn(kind, p) {
  const m = { t: 0, l: rnd(1.1, 2.3), a: rnd(0, 6.283), r: rnd(18, 40 + p * 3), s: Math.random() < .5 ? 'A' : 'B', k: Math.random(), x: 0, y: 0 };
  if (kind === 'fall' || kind === 'rain' || kind === 'feather') { m.x = rnd(-52, 52); m.y = -104; m.v = kind === 'rain' ? rnd(120, 170) : rnd(24, 42); m.l = 104 / m.v; }
  else if (kind === 'rise' || kind === 'mist') { m.x = rnd(-34, 34); m.y = rnd(-10, 3); m.v = kind === 'rise' ? rnd(34, 74) : rnd(6, 14); m.l = kind === 'rise' ? rnd(.8, 1.7) : 2.6; }
  else if (kind === 'meteor') { m.x = rnd(10, 90); m.y = -110; m.l = .9; }
  else if (kind === 'bolt') m.l = .22;
  return m;
}
function auraMotes(kind, C, p, dt, front) {
  const rate = { bolt: 3, meteor: 2.4, mist: 9, rings: 5 }[kind] || 9;
  if (front && motes.length < 24 + p * 9 && Math.random() < dt * rate * (1 + p * .75)) motes.push(spawn(kind, p));
  for (const m of motes) {
    if (front) m.t += dt; const u = m.t / m.l, col = C[m.s]; let x, y, size = 1, z = 1, i = u > .75 ? 3 : u > .4 ? 4 : 5;
    switch (kind) {
      case 'fall': case 'feather': x = CX + m.x + Math.sin(m.t * 2.2 + m.a) * 9; y = FY + m.y + m.v * m.t; size = m.k > .5 ? 3 : 2; z = m.k > .5 ? 1 : -1; break;
      case 'rain': x = CX + m.x - m.t * 14; y = FY + m.y + m.v * m.t; z = m.k > .5 ? 1 : -1; if ((z > 0) === front) { g.fillStyle = col[i]; g.fillRect(x | 0, y | 0, 1, 6); } continue;
      case 'rise': x = CX + m.x * (1 - u * .45) + Math.sin(m.t * 5 + m.a) * 3; y = FY + m.y - m.v * m.t; size = u < .35 ? 4 : u < .7 ? 3 : 1; i = u < .25 ? 6 : u < .55 ? 4 : 2; z = m.k > .6 ? 1 : -1; break;
      case 'mist': x = CX + m.x + Math.sin(m.t + m.a) * 10; y = FY - 8 + m.y - m.v * m.t; if (!front && m.k < .6) { g.globalAlpha = .7 * Math.sin(u * 3.14); disc(x | 0, y | 0, 13, 6, col[4], 1); g.globalAlpha = 1; continue; } size = 2; break;
      case 'swirl': { const h = u * 92, a = m.a + m.t * 4.2, r = 14 + h * .42; x = CX + Math.cos(a) * r; y = FY - h + Math.sin(a) * r * .26; z = Math.sin(a); size = m.k > .6 ? 2 : 1; for (let j = 1; j < 6; j++) { const b = a - j * .12; if ((Math.sin(b) > 0) === front) { g.fillStyle = col[4 - (j >> 1)]; g.fillRect(CX + Math.cos(b) * r | 0, FY - h + Math.sin(b) * r * .26 | 0, 1, 1); } } break; }
      case 'suck': { const a = m.a + u * 5, r = (1 - u) * 66; x = CX + Math.cos(a) * r; y = FY - 46 + Math.sin(a) * r * .8; z = m.k > .4 ? -1 : 1; size = u < .5 ? 3 : 1; i = u > .7 ? 6 : 4; break; }
      case 'bolt': if (!front) continue; { let bx = CX + Math.cos(m.a) * 40, by = FY - 108; g.fillStyle = m.t < .08 ? '#fffaf0' : col[4]; for (let j = 0; j < 12; j++) { const nx = bx + Math.sin(m.a * 9 + j * 2.7) * 7, ny = by + 9.5; line(bx, by, nx, ny); bx = nx; by = ny; } cross(bx, by, 4, col[5]); } continue;
      case 'meteor': if (front !== m.k > .5) continue; for (let j = 0; j < 16; j++) { g.fillStyle = col[j < 2 ? 6 : j < 7 ? 4 : 2]; g.fillRect(CX + m.x - 88 * u + j * 1.2 | 0, FY + m.y + 112 * u - j * 1.6 | 0, j < 4 ? 2 : 1, j < 4 ? 2 : 1); } continue;
      case 'glitch': if (!front) continue; g.fillStyle = m.k < .33 ? '#ff50c0' : m.k < .66 ? '#50f0ff' : '#fffaf0'; g.fillRect(CX + Math.cos(m.a) * m.r | 0, FY - 50 + Math.sin(m.a) * 46 | 0, 4 + m.k * 22 | 0, 1 + (m.k * 3 | 0)); if (m.t > .15) m.t = 9; continue;
      default: { const a = m.a + m.t * 1.6, r = 34 + m.k * 16; x = CX + Math.cos(a) * r; y = FY - 34 - m.k * 34 + Math.sin(a) * r * .3; z = Math.sin(a); size = m.k > .5 ? 3 : 2; i = kind === 'spark' ? 5 : 4; }
    }
    if ((z > 0) !== front) continue;
    if (kind === 'spark' || kind === 'rays' || kind === 'rings') cross(x, y, 1 + (Math.sin(m.t * 8 + m.a) > 0 ? 1 : 0), col[i]);
    else { g.fillStyle = col[Math.max(1, i - 1)]; g.fillRect(x | 0, y | 0, size, size); g.fillStyle = col[Math.min(6, i + 1)]; g.fillRect(x | 0, y | 0, Math.max(1, size - 1), 1); }
  }
  if (front) motes = motes.filter(m => m.t < m.l);
}
function line(x0, y0, x1, y1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (let i = 0; i <= n; i++) g.fillRect(x0 + (x1 - x0) * i / n | 0, y0 + (y1 - y0) * i / n | 0, 2, 1); }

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
  const C = aura && auraRamp(aura.color), p = aura ? power(aura) : 0, kind = aura ? (AURA_KIND[aura.name] || 'spark') : '', up = Math.min(1, auraT * 3);
  if (rolling) { const c = ['#fff4e2', '#ffce7a', '#b48cff'][tick % 3]; ellipse(CX, FY - 2, 43, 9, 0, c, 0, 6); ellipse(CX, FY - 2, 34, 7, 0, '#fff4e2', 0, 9); for (let i = 0; i < 7; i++) { const a = T * 7 + i * .9, r = 40 - i * 2; if (Math.sin(a) < 0) cross(CX + Math.cos(a) * r, FY - 10 - i * 11, 2, c); } }
  if (aura && !rolling) {
    disc(CX, FY - 2, 48, 11, C.A[4], 1.1); g.globalAlpha = .8; for (let i = 0; i < 1 + (p >> 1); i++) { const q = (T * .5 + i / (1 + (p >> 1))) % 1; g.globalAlpha = 1 - q; ellipse(CX, FY - 2 - q * 54, 44 - q * 12, 9 - q * 2, 0, C.B[5], -1); } g.globalAlpha = 1;
    const gl = 40 + p * 4; g.globalAlpha = .55 * up; disc(CX, FY - 46, gl, gl, C.A[3], .85); disc(CX, FY - 46, gl * .7, gl * .8, C.A[5], .5); g.globalAlpha = 1;
    if (kind === 'rays' || p >= 4) for (let i = 0; i < 8 + p * 2; i++) { const a = T * .22 + i * 6.283 / (8 + p * 2), L = (i % 2 ? 58 : 76) + p * 4; for (let r = 38; r < L * up; r += 1.5) { if ((r + i) % 7 > 4.6) continue; g.fillStyle = C[i % 2 ? 'B' : 'A'][r < 52 ? 5 : 4]; g.fillRect(CX + Math.cos(a) * r | 0, FY - 46 + Math.sin(a) * r | 0, r < 50 ? 2 : 1, 1); } }
    if (p >= 3) ellipse(CX, FY - 40, 52, 13, -.28, C.A[5], -1, p > 4 ? 12 : 0, p > 3 ? 2 : 1); if (p >= 5) ellipse(CX, FY - 50, 60, 15, .34, C.B[5], -1, 9, 2);
    auraMotes(kind, C, p, dt, false);
  }
  if (ok(hero)) { const f = rolling || cast > 0 ? 4 + (T * 8 & 1) : (T % 4.2 > 4.05 ? 3 : [0, 1, 2, 1][T * 2.2 & 3]); g.drawImage(hero, f * 96, 0, 96, 96, CX - 49, FY - 90, 96, 96); }
  if (rolling) { const c = ['#fff4e2', '#ffce7a', '#b48cff'][tick % 3]; for (let i = 0; i < 7; i++) { const a = T * 7 + i * .9, r = 40 - i * 2; if (Math.sin(a) >= 0) cross(CX + Math.cos(a) * r, FY - 10 - i * 11, 2, c); } }
  if (aura && !rolling) {
    auraMotes(kind, C, p, dt, true);
    if (p >= 3) ellipse(CX, FY - 40, 52, 13, -.28, C.A[6], 1, p > 4 ? 12 : 0, p > 3 ? 2 : 1); if (p >= 5) ellipse(CX, FY - 50, 60, 15, .34, C.B[6], 1, 9, 2);
    if (ok(sheet)) { const [sx, sy] = sheetPos(aura.id), y = FY - 154 + Math.round(Math.sin(T * 1.8) * 2) + Math.round((1 - up) * 18); g.drawImage(sheet, sx, sy, 64, 64, CX - 32, y, 64, 64); }
  }
  FY -= bob;
  waves = waves.filter(w => { w.t += dt; if (w.t < 0) return true; const l = w.big ? 1.1 : .55; g.globalAlpha = Math.max(0, 1 - w.t / l); circle(CX, FY - 46, 8 + w.t * (w.big ? 260 : 150), w.c); return w.t < l; }); g.globalAlpha = 1;
  drawFx(dt); drawParts(dt); cloud(2);
  if (flash > 0) { g.globalAlpha = calm ? flash * .2 : flash * .7; g.fillStyle = '#fff4e2'; g.fillRect(-4, -4, W + 8, H + 8); g.globalAlpha = 1; }
}

// ---- 컷신: 화면 전체를 오라 색의 디더 소용돌이로 채운다
const cut = { on: false }; const cc = document.createElement('canvas'); cc.id = 'px-cut'; document.getElementById('cs-bg-layer').append(cc);
function cutStart(a) {
  const dpr = devicePixelRatio || 1, s = Math.max(1, Math.round((innerWidth <= 820 ? 2 : 3) * dpr)) / dpr, w = cc.width = Math.ceil(innerWidth / s), h = cc.height = Math.ceil(innerHeight / s); cc.style.width = w * s + 'px'; cc.style.height = h * s + 'px';
  const pol = new Float32Array(w * h * 2), x0 = w / 2, y0 = h * .44; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { pol[(y * w + x) * 2] = Math.hypot(x - x0, y - y0); pol[(y * w + x) * 2 + 1] = Math.atan2(y - y0, x - x0); }
  const q = cc.getContext('2d'); Object.assign(cut, { on: true, a, w, h, x0, y0, pol, q, im: q.createImageData(w, h), t: 0, stage: 0, st: 0, C: auraRamp(a.color), kind: AURA_KIND[a.name] || 'spark', p: power(a), parts: [], flash: 0 });
}
const cutStage = n => { cut.stage = n; cut.st = 0; if (n === 2) { cut.flash = 1; for (let i = 0; i < 150; i++) { const a = rnd(0, 6.283), v = rnd(30, 260); cut.parts.push({ x: cut.x0, y: cut.y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: rnd(.7, 2.2), c: cut.C[i % 2 ? 'A' : 'B'][4 + i % 3], k: i % 3 ? 1 : 2 }); } } };
function cutDraw(dt) {
  const c = cut, { w, h, pol, im, q, x0, y0 } = c, d = im.data, P = c.C.raw, t = c.t += dt; c.st += dt; c.flash = Math.max(0, c.flash - dt * 1.3);
  const grow = c.stage === 0 ? Math.min(1, t / 1.2) : 1, boom = c.stage === 2 ? Math.max(0, 1 - c.st) : 0, R = Math.hypot(w, h) / 2, k = c.kind, arms = 3 + c.p % 4;
  for (let i = 0, n = w * h; i < n; i++) {
    const r = pol[i * 2], a = pol[i * 2 + 1], x = i % w, y = i / w | 0; let v;
    if (k === 'rays' || k === 'feather' || k === 'spark') v = Math.sin(a * (arms * 2) + t * .5) * 1.1 + Math.sin(a * arms * 5 - t * .9) * .6 - r * .022 + 4.2;
    else if (k === 'rain' || k === 'mist' || k === 'fall') v = Math.sin(x * .05 + t + Math.sin(y * .045 - t * .8) * 2) * .9 + Math.sin(y * .07 - t * 1.6 + Math.sin(x * .03) * 2) * 1.1 + y / h * 2.4 + 1.2 - r * .006;
    else if (k === 'rings' || k === 'orbit' || k === 'bolt') v = Math.sin(r * .16 - t * 3.2) * 1.15 + Math.sin(a * 6 + r * .02) * .5 - r * .016 + 3.5;
    else if (k === 'glitch') v = ((x >> 4) * 7 + (y >> 3) * 13 + (t * 9 | 0) * 5) % 9 * .55 + Math.sin(r * .1 - t * 5);
    else v = Math.sin(a * arms + Math.log(r + 4) * 5.5 - t * 2.6) * 1.25 + Math.sin(a * 2 - r * .05 + t) * .6 - r * .015 + 3.6;
    v = v * grow - (1 - grow) * 2 + Math.max(0, 1.6 - r * .05) * grow + boom * 4; if (r > R * .8) v -= (r - R * .8) * .03;
    let m = v + BAY[(y & 3) * 4 + (x & 3)] * .9 + .5 | 0; m = m < 0 ? 0 : m > 6 ? 6 : m; const z = P[m], o = i * 4; d[o] = z[0]; d[o + 1] = z[1]; d[o + 2] = z[2]; d[o + 3] = 255;
  }
  q.putImageData(im, 0, 0); const keep = g; g = q;
  if (c.stage < 2) { const n = 6 + Math.min(34, t * 13) + Math.sin(t * 9) * 3 | 0; for (let i = -n; i <= n; i++) { const e = Math.max(1, 5 * (1 - Math.abs(i) / n) | 0); g.fillStyle = Math.abs(i) < n * .5 ? '#fffaf0' : c.C.A[6]; g.fillRect(x0 + i | 0, y0 - (e >> 1) | 0, 1, e); g.fillRect(x0 - (e >> 1) | 0, y0 + i | 0, e, 1); } for (let i = 0; i < 24; i++) { const u = (t * .7 + i * .137) % 1, a = i * 2.4 + u * 2, r = (1 - u) * 110; cross(x0 + Math.cos(a) * r, y0 + Math.sin(a) * r, u > .5 ? 1 : 2, c.C.B[5]); } }
  else {
    const [sx, sy] = sheetPos(c.a.id), z = c.st < .12 ? 3 : 2; disc(x0 | 0, y0 | 0, 78, 78, 'rgba(20,10,50,.85)', 1.5); ellipse(x0, y0, 84, 84, 0, c.C.A[6], 0, 24); ellipse(x0, y0, 74, 74, 0, c.C.B[5], 0, 0); g.drawImage(sheet, sx, sy, 64, 64, x0 - 32 * z | 0, y0 - 32 * z | 0, 64 * z, 64 * z);
    c.parts = c.parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; p.vy *= .97; if (p.t > p.l) return false; if (p.k > 1) cross(p.x, p.y, p.t < p.l / 2 ? 2 : 1, p.c); else { g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, 1, 1); } return true; });
  }
  if (c.flash > 0) { g.globalAlpha = calm ? .25 * c.flash : c.flash; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; } g = keep;
}

window.PixelScene = {
  rollStart() { rolling = true; motes = []; },
  show(a, quick) {
    rolling = false; cast = .35; if (!aura || aura.id !== a.id) motes = []; aura = a; auraT = quick ? .34 : 0; const C = auraRamp(a.color), p = power(a);
    if (!quick || p > 1) { burst(CX, FY - 46, quick ? 8 : 18 + p * 14, 60 + p * 25, [C.A[5], C.B[5], '#fff4e2']); waves.push({ t: 0, c: C.A[5], big: p > 3 }); if (waves.length > 5) waves.shift(); }
    if (p >= 3) { shake = .5; flash = p >= 4 ? .9 : .4; play('mana', CX, FY - 46, 208, 208, -104, C.raw.slice(1)); } if (p >= 4) play('nova', CX, FY, 280, 300, -240, C.raw.slice(1));
  },
  celebrate() { flash = 1; shake = 1; const C = auraRamp('#ffce7a'); burst(CX, FY - 46, 160, 240, [C.A[5], '#fff4e2', '#f79ad6', '#7fe9dc'], 1.6); for (let i = 0; i < 4; i++) waves.push({ t: -i * .15, c: C.A[5], big: 1 }); play('nova', CX, FY, 280, 300, -240, C.raw.slice(1)); },
  cutStart, cutStage, cutEnd() { cut.on = false; }, iconPos: id => sheetPos(id).map(v => -v + 'px').join(' '), power,
};
function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000); last = now; if (document.hidden) return; acc += dt; if (acc < 1 / 31) return; const d = Math.min(.1, acc); acc = 0; cut.on ? cutDraw(d) : draw(d); }
addEventListener('resize', layout); layout(); requestAnimationFrame(loop);
})();
