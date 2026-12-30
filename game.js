{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---- 調整用の値 ----
const WALLS = 10, REVIEW = 2, COURSE = 20, LIVES = 3, PASSES = 2, WRONG_COST = 1;
const LEVELS = {e: ['小学校', '小1〜3の漢字'], m: ['中学', '漢検4〜3級くらい'], h: ['高校', '漢検準2〜2級くらい'], x: ['難読', '常用外の漢字'], p: ['地名', '全国の読みにくい地名']};
const SPEEDS = {slow: ['ゆっくり', 20], normal: ['ふつう', 12], fast: ['はやい', 7], free: ['無制限', 0]};
const STAGES = [
  {id: 'hokkaido', name: '北海道', at: [578, 140], tag: [40, -14], text: '雪の連峰と、赤い屋根の牧場。', sky: ['#6fb0d6', '#eef6f8'], far: '#a9c4d8', near: '#d5e3ec', ground: '#f3f7f9', ground2: '#e6eef3', tree: 'fir', snow: true, peak: 'farm', leaf: '#2f5d57'},
  {id: 'tohoku', name: '東北', at: [530, 355], tag: [40, -14], text: '稲刈りの田んぼと、かやぶきの家。', sky: ['#4d9cc9', '#fbe9c4'], far: '#7f94b8', near: '#5f8a6a', ground: '#e0b23f', ground2: '#d3a332', tree: 'round', extra: 'sheaf', peak: 'thatch', leaf: '#3f7a48'},
  {id: 'kanto', name: '関東', at: [493, 516], tag: [36, 4], text: '高い塔とビルの街を抜ける、いちょう並木。', sky: ['#3f8fd0', '#e6f1f6'], far: '#9db4c6', near: '#7e97a8', ground: '#c9c3ae', ground2: '#bfb9a3', tree: 'ginkgo', leaf: '#e3b51f', peak: 'city'},
  {id: 'chubu', name: '中部', at: [420, 492], tag: [-24, -66], text: '富士山に向かって走る。', sky: ['#2c6fae', '#f9cdb0'], far: '#46669a', near: '#3f7355', ground: '#6da655', ground2: '#619a4b', tree: 'fir', leaf: '#24573f', peak: 'fuji'},
  {id: 'kinki', name: '近畿', at: [330, 565], tag: [34, 44], text: '夕焼けの紅葉と五重塔。', sky: ['#c94a3a', '#fbd08f'], far: '#8d4a5a', near: '#6d3f4b', ground: '#a07a45', ground2: '#94703e', tree: 'maple', leaf: '#d8431f', peak: 'pagoda'},
  {id: 'chugoku', name: '中国', at: [202, 580], tag: [-40, -62], text: '島の浮かぶ内海に、赤い鳥居が立つ。', sky: ['#5aa6cf', '#fdf0dc'], far: '#8aa9b8', near: '#5d8a80', ground: '#a9b86a', ground2: '#9eae5f', tree: 'pine', leaf: '#3c6b45', peak: 'torii', sea: '#3f93b5'},
  {id: 'shikoku', name: '四国', at: [243, 617], tag: [34, 78], text: '大きなつり橋と、みかん畑の道。', sky: ['#2f9bd6', '#e4f5f5'], far: '#7fa3bd', near: '#4d8f6b', ground: '#7fb257', ground2: '#74a64d', tree: 'round', leaf: '#2f7a3a', fruit: '#ff9a1f', peak: 'bridge', sea: '#2a86b8'},
  {id: 'kyushu', name: '九州', at: [125, 720], tag: [22, 50], text: '桜島の煙を見ながら南へ走る。', sky: ['#118bc4', '#c9eeee'], far: '#4b6d7d', near: '#2e8f86', ground: '#58a865', ground2: '#4d9c5b', tree: 'palm', leaf: '#2c7a3e', peak: 'volcano', sea: '#2b8fbd'},
  {id: 'okinawa', name: '沖縄', at: [650, 722], tag: [-78, 74], text: '赤瓦の家とエメラルド色の海。旅の終点。', sky: ['#0a86d1', '#bfeaf5'], far: '#6fb7c4', near: '#3d9a83', ground: '#f0e3bd', ground2: '#e8d9ae', tree: 'palm', leaf: '#23874a', peak: 'cloud', sea: '#1fc0bd'},
];

// ---- 保存 ----
const KEY = 'kanji-soha-1';
let save = {level: 'm', speed: 'normal', mute: false, clear: {}, best: {}, miss: {}, read: {}, ng: {}}; // miss=いま読めない言葉、read=読めた回数、ng=読めなかった回数
try { save = {...save, ...JSON.parse(localStorage.getItem(KEY) || '{}')}; } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
if (!LEVELS[save.level]) save.level = 'm';
if (!SPEEDS[save.speed]) save.speed = 'normal';
for (const w in save.miss) save.ng[w] ??= 1; // 以前の版の記録を引き継ぐ
// 走破の記録は地方のidで持つ。5ステージだったころの記録(clear=走破した数、best=難易度+番号)は最初の起動で移す
const ids = STAGES.map(s => s.id);
if (!save.done) {
  const old = ['hokkaido', 'tohoku', 'chubu', 'kinki', 'kyushu']; save.done = {};
  for (const l in LEVELS) { save.done[l] = old.slice(0, save.clear[l] || 0); old.forEach((id, i) => { if (save.best[l + i]) { save.best[l + id] = save.best[l + i]; delete save.best[l + i]; } }); }
  store();
}
const done = i => !!save.done[save.level]?.includes(ids[i]);
const open = i => i === 0 || done(i) || done(i - 1); // 走破した地方と、その次の地方を走れる
const count = l => (save.done[l] || []).length;
const upto = () => { const i = ids.findIndex((_, i) => !done(i)); return i < 0 ? ids.length - 1 : i; }; // まだ走破していない最初の地方
// 送りがなは省いてもよい(跪く → ひざまずく、ひざまず)
function withStems(word, yomi) {
  const okuri = word.match(/[ぁ-ゖ]+$/)?.[0];
  const stems = okuri ? yomi.filter(y => y.endsWith(okuri) && y.length > okuri.length).map(y => y.slice(0, -okuri.length)) : [];
  return [...new Set([...yomi, ...stems])];
}
const words = [...WORDS, ...PLACES].map(([level, stage, word, yomi, other, mean]) => ({level, stage, word, yomi, all: withStems(word, [yomi, ...other]), mean}));

// ---- 音 ----
let ac;
const wake = () => { try { ac ??= new AudioContext(); if (ac.state === 'suspended') ac.resume(); } catch {} };
function tone(freq, len, type = 'triangle', vol = .16, when = 0, to = freq) {
  if (!ac || save.mute) return;
  const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
}
function noise(len, freq, vol) {
  if (!ac || save.mute) return;
  const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .6; g.gain.value = vol;
  s.connect(f).connect(g).connect(ac.destination); s.start();
}
const sfx = {
  key: () => tone(900, .03, 'square', .025),
  hit: n => { noise(.45, 2600, .7); const b = 392 * 2 ** (Math.min(n, 9) / 12); tone(b, .18); tone(b * 1.26, .2, 'triangle', .16, .06); tone(b * 1.5, .3, 'triangle', .16, .12); },
  near: () => { tone(520, .1); tone(520, .1, 'triangle', .16, .12); },
  wrong: () => tone(180, .2, 'sawtooth', .1, 0, 120),
  crash: () => { noise(.7, 300, 1.2); tone(110, .5, 'sawtooth', .2, 0, 40); },
  goal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .35, 'triangle', .18, i * .12)),
};

// ---- 描画 ----
const cv = $('view'), g = cv.getContext('2d');
let W, H, F, HZ, Z1, Z0;
const CAM = 1.55, SW = 7.6, SH = 3.9;
function size() {
  const r = Math.min(devicePixelRatio || 1, 2);
  W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
  F = Math.min(H * .9, W); HZ = H * .43;
  Z1 = Math.max(F * SW / W, F * SH / (H * .72)); Z0 = Z1 * 4.6;
}
new ResizeObserver(size).observe(cv); size();

let dist = 0, speed = 14, shake = 0, flash = 0, scene = STAGES[3], shards = [];
const bend = () => Math.sin(dist * .006) * .9;
const px = (x, z) => W / 2 + (x + bend() * z * z * .0022) * F / z;
const py = (y, z) => HZ + (CAM - y) * F / z;
const poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };

// 部品(art.js)を必要な大きさで一度だけ描き、あとは画像として貼る
const cache = new Map();
function sprite(key, art, px) { // px=高さ1あたりの画素数
  const id = key + '|' + px; let c = cache.get(id);
  if (!c) { if (cache.size > 90) cache.clear(); c = document.createElement('canvas'); c.width = Math.ceil(art.w * px); c.height = Math.ceil((art.h + .04) * px); const x = c.getContext('2d'); x.setTransform(px, 0, 0, -px, c.width / 2, art.h * px); art.draw(x); cache.set(id, c); }
  return c;
}
function stamp(name, x, y, h) { // 名所を、足もとの中央が(x, y)、高さがhになるように置く
  const art = ART[name], px = Math.min(1400, Math.ceil(h * (cv.width / W))), c = sprite(name, art, px), k = h / px;
  g.drawImage(c, x - c.width * k / 2, y - art.h * h, c.width * k, c.height * k);
}
const treeArt = (kind, v) => ({w: 1, h: 1, draw: c => ART.trees[kind](c, scene, v)});
function ridge(color, base, amp, shift, f1, f2) {
  g.fillStyle = color; g.beginPath(); g.moveTo(0, HZ + 1);
  for (let x = 0; x <= W + 12; x += 12) { const u = (x + shift) / 100; g.lineTo(x, HZ - base - amp * (Math.sin(u * f1) * .6 + Math.sin(u * f2 + 1.7) * .4)); }
  g.lineTo(W + 12, HZ + 1); g.fill();
}
function backdrop(t) {
  const s = scene, sky = g.createLinearGradient(0, 0, 0, HZ);
  sky.addColorStop(0, s.sky[0]); sky.addColorStop(1, s.sky[1]); g.fillStyle = sky; g.fillRect(0, 0, W, HZ + 2);
  const u = Math.min(W, H * 1.5), sh = -bend() * 60;
  g.fillStyle = '#ffffff99';
  for (const [a, b, w] of [[.12, .3, .16], [.72, .2, .2], [.93, .45, .13]]) {
    const x = ((a * W + t * 3 + sh) % (W * 1.3)) - W * .1, y = HZ * b, q = u * w;
    g.beginPath(); g.ellipse(x, y, q * .5, q * .07, 0, 0, 7); g.ellipse(x - q * .1, y - q * .06, q * .2, q * .09, 0, 0, 7); g.ellipse(x + q * .13, y - q * .04, q * .16, q * .07, 0, 0, 7); g.fill();
  }
  const cx = W * .73 + sh;
  if (s.peak === 'fuji') stamp('fuji', cx, HZ + 1, u * .25);
  else if (s.peak === 'farm') stamp('snowpeaks', W * .5 + sh * .7, HZ + 1, Math.max(u * .13, W * .1));
  else if (s.peak === 'volcano') {
    const h = u * .155, top = HZ - h * .93, x0 = cx + h * .42; // 噴煙は風下(右)へ広がる
    const puffs = []; for (let i = 25; i >= 0; i--) { const a = i / 25, n = Math.sin(i * 5.3) , m = Math.cos(i * 3.1); puffs.push([x0 + h * (a * 1.55 + a * a * .6 + n * .05 * (a + .15)), top - h * (Math.sqrt(a) * .62 - .02 + m * .07 * (a + .1)) + Math.sin(t * .5 + i) * 1.5, h * (.05 + a * .17 + Math.abs(n) * .035), a]); }
    for (const [ox, oy, k, c] of [[.22, .28, 1, '#8b949b'], [0, 0, .95, '#b4bbc0'], [-.22, -.24, .68, '#d8dde0']]) for (const [x, y, q, a] of puffs) { g.fillStyle = c; g.beginPath(); g.arc(x + ox * q, y + oy * q, q * k, 0, 7); g.fill(); }
    g.globalAlpha = 1; stamp('sakurajima', cx, HZ + 2, h);
  } else if (s.peak === 'cloud') { // 入道雲
    const P = [[-1.7, .1, .5], [-1.05, .5, .62], [-.25, .8, .72], [.55, 1.3, .58], [-.05, 1.65, .5], [.35, 1.95, .34], [1.05, .7, .62], [1.75, .2, .5], [.4, .3, .8], [-.8, .15, .6]];
    for (const [dx, dy, k, col] of [[.05, -.06, 1, '#b9d3e4'], [0, 0, .95, '#e9f3f8'], [-.1, .1, .72, '#ffffff']]) { g.fillStyle = col; for (const [a, b, c] of P) { g.beginPath(); g.arc(cx + (a + dx) * u * .1, HZ - (b + dy) * u * .1, c * u * .11 * k, 0, 7); g.fill(); } }
    g.fillStyle = '#d5ecf5'; g.fillRect(cx - u * .2, HZ - u * .012, u * .42, u * .014);
  } else ridge(s.far, u * .07, u * .045, 300 - sh, .9, 2.1);
  if (s.peak === 'city') skyline(u, sh); else ridge(s.near, u * .022 * (s.sea ? .5 : 1), u * .016, 900 - sh * 1.6, 1.7, 3.3);
  if (s.peak === 'pagoda') { // 五重塔は木に隠れないよう、小さな丘の上に建てる
    const x = W * .2 + sh, y = HZ - u * .034; g.fillStyle = s.near; g.beginPath(); g.moveTo(x - u * .22, HZ + 1); g.bezierCurveTo(x - u * .12, HZ - u * .01, x - u * .1, y, x - u * .05, y); g.lineTo(x + u * .05, y); g.bezierCurveTo(x + u * .1, y, x + u * .12, HZ - u * .01, x + u * .22, HZ + 1); g.fill();
    stamp('pagoda', x, y + 1, u * .255);
  }
  if (s.peak === 'farm') stamp('farm', W * .24 + sh, HZ + u * .008, u * .075);
  if (s.peak === 'thatch') stamp('thatch', W * .24 + sh, HZ + u * .006, u * .085);
}
// 赤白の電波塔。半幅の表から、すそが広がる鉄骨を描く
const RISE = [[0, .142], [.06, .118], [.12, .098], [.18, .081], [.25, .066], [.32, .054], [.4, .043], [.5, .034], [.6, .027], [.7, .021], [.78, .016]];
const girth = t => { const i = Math.max(1, RISE.findIndex(r => r[0] >= t)), [a, p] = RISE[i - 1], [b, q] = RISE[i]; return p + (q - p) * (t - a) / (b - a); };
function tower(x, y, h) {
  const red = '#e0452b', white = '#fbf7f0', X = a => x + a * h, Y = t => y - t * h;
  const seg = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = Math.max(.7, w * h); g.beginPath(); p.forEach(([a, t], i) => i ? g.lineTo(X(a), Y(t)) : g.moveTo(X(a), Y(t))); g.stroke(); };
  g.save(); g.lineJoin = 'round'; g.lineCap = 'butt';
  const steps = [0, .06, .12, .18, .25, .32, .4, .46, .51, .555, .6, .645, .69, .735, .78], tint = t => t < .46 ? red : t < .555 ? white : t < .645 ? red : t < .735 ? white : red;
  for (let i = 1; i < steps.length; i++) {
    const a = steps[i - 1], b = steps[i], p = girth(a), q = girth(b), c = tint(a), low = a < .18;
    g.globalAlpha = low ? .16 : .42; poly(c, [X(-p), Y(a)], [X(p), Y(a)], [X(q), Y(b)], [X(-q), Y(b)]); g.globalAlpha = 1; // 奥の鉄骨は薄い面で表す
    if (low) for (const s of [-1, 1]) { // 足もとは左右の脚に分かれる
      const m = t => girth(t) * (.52 - t * 1.9);
      seg(c, .006, [s * m(a), a], [s * m(b), b]); seg(c, .004, [s * p, a], [s * m(b), b]); seg(c, .004, [s * m(a), a], [s * q, b]); seg(c, .004, [s * q, b], [s * m(b), b]);
    } else { seg(c, .0045, [-p, a], [q, b]); seg(c, .0045, [p, a], [-q, b]); seg(c, .006, [-q, b], [q, b]); }
    for (const s of [-1, 1]) seg(c, .013 - a * .008, [s * p, a], [s * q, b]);
  }
  seg(red, .011, [-girth(.18), .18], [girth(.18), .18]);
  g.strokeStyle = red; g.lineWidth = Math.max(1, h * .008); g.beginPath(); g.moveTo(X(-.07), Y(.02)); g.quadraticCurveTo(X(0), Y(.25), X(.07), Y(.02)); g.stroke(); // 脚の間のアーチ
  const floor = (t, w, d, n) => { // 展望台
    poly(white, [X(-w), Y(t)], [X(w), Y(t)], [X(w), Y(t + d)], [X(-w), Y(t + d)]); poly('#c9ced1', [X(-w), Y(t)], [X(w), Y(t)], [X(w * .78), Y(t - d * .35)], [X(-w * .78), Y(t - d * .35)]);
    g.fillStyle = '#35566f'; for (let i = 0; i < n; i++) g.fillRect(X(-w), Y(t + d * (.42 + i * .42)), w * 2 * h, Math.max(1, d * .2 * h)); g.fillStyle = red; g.fillRect(X(-w * .9), Y(t + d) - Math.max(1, h * .006), w * 1.8 * h, Math.max(1, h * .006));
  };
  floor(.425, .064, .05, 2); floor(.745, .03, .032, 1);
  for (const [a, b, w, v, c] of [[.785, .85, .011, .009, white], [.85, .91, .008, .006, red], [.91, .96, .005, .004, white], [.96, 1.02, .003, .0015, red]]) poly(c, [X(-w), Y(a)], [X(w), Y(a)], [X(v), Y(b)], [X(-v), Y(b)]);
  g.fillStyle = '#7f95a4'; g.fillRect(X(-.045), Y(.035), .09 * h, .035 * h); g.fillStyle = '#ffffff70'; g.fillRect(X(-.04), Y(.024), .08 * h, Math.max(1, .008 * h)); // 塔の下の建物
  g.restore();
}
function skyline(u, sh) { // ビル街と電波塔
  for (let i = -2; i < W / (u * .05) + 2; i++) { const r = Math.abs(Math.sin(i * 7.77) * 999) % 1, w = u * .05, x = i * w + sh, h = u * (.03 + r * .1); g.fillStyle = i % 2 ? '#8ea6b8' : '#7a93a7'; g.fillRect(x, HZ - h, w * .92, h); g.fillStyle = '#ffffff55'; for (let y = HZ - h + w * .2; y < HZ - w * .2; y += w * .3) g.fillRect(x + w * .14, y, w * .62, w * .1); }
  tower(W * .24 + sh, HZ, u * .27);
}
function offshore() { // 海と、海に立つもの
  const s = scene, u = Math.min(W, H * 1.5), sh = -bend() * 60, y1 = py(0, 17), d = y1 - HZ; if (!s.sea) return;
  g.fillStyle = s.sea; g.fillRect(0, HZ, W, d); g.fillStyle = '#ffffff40'; for (let i = 0; i < 14; i++) g.fillRect((i * .083 * W + (i % 3) * 20 + sh + W) % W, HZ + d * (.15 + (i * .37 % .7)), u * .05, 2);
  if (s.peak === 'torii') {
    const x = W * .2 + sh, y = HZ + d * .62, h = u * .2;
    g.save(); g.globalAlpha = .28; g.translate(0, y * 2); g.scale(1, -1); g.beginPath(); g.rect(0, y - (y1 - y), W, y1 - y); g.clip(); stamp('torii', x, y, h); g.restore(); // 水面に映る影
    stamp('torii', x, y, h);
    g.fillStyle = '#ffffff70'; for (const a of [-.33, .33]) g.fillRect(x + a * h - h * .19, y - 1, h * .38, 2);
  } else if (s.peak === 'bridge') {
    const y = HZ + d * .22, top = u * .175, a = W * .13 + sh, b = W * .87 + sh, m = y - u * .036, far = '#c3d0d6', near = '#f3f7f8', k = Math.max(1, u * .0022), over = W * .45;
    const cable = t => m - u * .012 - (top - u * .055) * (2 * t - 1) ** 2, legs = (x, c, o) => { g.fillStyle = c; g.fillRect(x + o - u * .005, y - top, u * .01, top + d * .12); };
    for (const [o, c] of [[u * .022, far], [0, near]]) { // 奥と手前の2組のケーブル
      for (const x of [a, b]) legs(x, c, o);
      g.strokeStyle = c; g.lineWidth = k * 1.7; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, x = a + o + (b - a) * t; i ? g.lineTo(x, cable(t)) : g.moveTo(x, cable(t)); } g.moveTo(a + o, cable(0)); g.quadraticCurveTo(a - over * .5, m - u * .03, a - over, m); g.moveTo(b + o, cable(1)); g.quadraticCurveTo(b + over * .5, m - u * .03, b + over, m); g.stroke();
      g.lineWidth = k * .6; g.beginPath(); for (let i = 1; i < 40; i++) { const t = i / 40, x = a + o + (b - a) * t; g.moveTo(x, cable(t)); g.lineTo(x, m); } g.stroke();
    }
    g.fillStyle = near; for (const x of [a, b]) { for (const f of [.02, .3, .55, .985]) g.fillRect(x - u * .005, y - top * f - u * .012, u * .032, u * .009); g.strokeStyle = near; g.lineWidth = k; g.beginPath(); for (const [p, q] of [[.33, .55], [.59, .97]]) { g.moveTo(x, y - top * p); g.lineTo(x + u * .022, y - top * q); g.moveTo(x + u * .022, y - top * p); g.lineTo(x, y - top * q); } g.stroke(); g.fillStyle = '#9fb0b8'; g.fillRect(x - u * .018, y + d * .06, u * .058, d * .14); g.fillStyle = near; }
    g.fillRect(-20, m - k, W + 40, k * 2.2); g.fillStyle = '#b4c3ca'; g.fillRect(-20, m + u * .013, W + 40, k * 1.3); g.strokeStyle = '#d5e0e4'; g.lineWidth = k * .8; g.beginPath(); for (let x = -20 + (sh % (u * .022)), i = 0; x < W + 20; x += u * .011, i++) i ? g.lineTo(x, m + (i % 2 ? u * .013 : 0)) : g.moveTo(x, m); g.stroke(); // トラスの橋げた
  }
}
function road() {
  const s = scene; g.fillStyle = s.ground; g.fillRect(0, HZ, W, H - HZ);
  const zs = []; for (let z = 90; z > 1.1; z *= .9) zs.push(z); zs.push(1.1);
  const step = 6, strips = (x0, x1, col, len, gap) => { // 道の模様は距離で流す
    const per = len + gap, k0 = Math.floor(dist / per);
    for (let k = k0 + Math.ceil(80 / per); k >= k0 - 1; k--) { const a = Math.max(1.05, k * per - dist), b = k * per + len - dist; if (b <= 1.1 || a > 85) continue; poly(col, [px(x0, a), py(0, a)], [px(x1, a), py(0, a)], [px(x1, b), py(0, b)], [px(x0, b), py(0, b)]); }
  };
  const k0 = Math.floor(dist / step);
  for (let k = k0 + 13; k >= k0 - 1; k--) if (k % 2) { const a = Math.max(1.05, k * step - dist), b = k * step + step - dist; if (b > 1.1) { g.fillStyle = s.ground2; g.fillRect(0, py(0, b), W, py(0, a) - py(0, b)); } }
  offshore();
  const band = (x0, x1, c) => { g.fillStyle = c; g.beginPath(); zs.forEach((z, i) => i ? g.lineTo(px(x0, z), py(0, z)) : g.moveTo(px(x0, z), py(0, z))); [...zs].reverse().forEach(z => g.lineTo(px(x1, z), py(0, z))); g.fill(); };
  if (s.sea) { band(-14.6, 14.6, '#f3ead0'); band(-13.6, 13.6, s.ground); }
  if (s.peak === 'cloud') stamp('redtile', px(-10.5, 27), py(0, 27), Math.min(W, H * 1.5) * .085);
  if (s.peak === 'thatch') { g.globalAlpha = .3; for (let x = 7; x < 60; x += x < 20 ? 2.2 : 5) for (const k of [-1, 1]) band(k * x, k * (x + .5), '#9a6d1c'); g.globalAlpha = 1; } // 稲の列
  band(-4, 4, '#4a545e'); band(-3.65, -3.45, '#fff'); band(3.45, 3.65, '#fff'); strips(-.1, .1, '#fff', 4, 4);
}
function tree(x, z, seed) {
  const s = scene, v = ((seed % 3) + 3) % 3, kind = s.extra && seed % 2 === 0 ? s.extra : s.tree, q = F / z, X = px(x, z), Y = py(0, z), h = q * (2.9 + (((seed % 5) + 5) % 5) * .35);
  if (X < -h * .6 || X > W + h * .6) return;
  g.fillStyle = '#00000022'; g.beginPath(); g.ellipse(X + h * .1, Y, h * .3, h * .045, 0, 0, 7); g.fill();
  const need = h * (cv.width / W), p = need > 380 ? 760 : need > 130 ? 260 : 90, c = sprite(s.id + kind + v, treeArt(kind, v), p), k = h / p; // 遠くの木は小さい画像を使う
  g.drawImage(c, X - c.width * k / 2, Y - h, c.width * k, c.height * k);
}
function scenery(from, to) {
  const gap = 5, k0 = Math.floor(dist / gap);
  for (let k = k0 + 17; k > k0; k--) { const z = k * gap - dist; if (z < 1.6 || z < from || z >= to) continue;
    const r = Math.abs(Math.sin(k * 12.9898) * 43758.5) % 1;
    tree(-6.4 - r * 5, z, k); tree(6.2 + (1 - r) * 5, z + .4, k + 3);
    for (const x of [-4.4, 4.4]) { const q = F / z, X = px(x, z), Y = py(0, z); g.fillStyle = '#fff'; g.fillRect(X - q * .06, Y - q * .75, q * .12, q * .75); g.fillStyle = '#e8452f'; g.fillRect(X - q * .06, Y - q * .64, q * .12, q * .14); } }
}
// 標識は一度だけ別のキャンバスに描いて使い回す
const face = document.createElement('canvas'); face.width = 1216; face.height = 624;
function paintSign(q) {
  const c = face.getContext('2d'), w = face.width, h = face.height, n = [...q.word].length;
  c.clearRect(0, 0, w, h); c.fillStyle = '#0b4ea2'; c.beginPath(); c.roundRect(0, 0, w, h, 60); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 16; c.beginPath(); c.roundRect(24, 24, w - 48, h - 48, 42); c.stroke();
  const fs = Math.min(430, (w - 130) / n); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.font = `900 ${fs}px "Noto Sans JP","Hiragino Sans","Yu Gothic UI",sans-serif`;
  const m = c.measureText(q.word); c.fillText(q.word, w / 2, h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  if (q.again) { c.fillStyle = '#ffd21f'; c.beginPath(); c.roundRect(w / 2 - 110, 0, 220, 62, 14); c.fill(); c.fillStyle = '#12202e'; c.font = '900 38px "Noto Sans JP",sans-serif'; c.fillText('再挑戦', w / 2, 46); }
}
const box = z => { const q = F / z, w = SW * q, h = SH * q; return [px(0, z) - w / 2, py(.55, z) - h, w, h]; };
function wall(z) {
  const [x, y, w, h] = box(z), q = F / z;
  g.fillStyle = '#8b98a5'; for (const a of [.14, .82]) g.fillRect(x + w * a, y + h * .9, w * .04, py(0, z) - y - h * .9);
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(px(0, z), py(0, z), w * .52, q * .16, 0, 0, 7); g.fill();
  g.drawImage(face, x, y, w, h);
}
function shatter() {
  const [x, y, w, h] = box(Z1 * 1.15), nx = calm ? 4 : 9, ny = calm ? 2 : 5, cw = face.width / nx, ch = face.height / ny; shards = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (const k of [0, 1]) {
    const dx = (i + .5) / nx - .5, dy = (j + .5) / ny - .5;
    shards.push({sx: i * cw, sy: j * ch, cw, ch, k, w: w / nx, h: h / ny, x: x + (i + .5) * w / nx, y: y + (j + .5) * h / ny, vx: dx * W * 2.6 + (Math.random() - .5) * 260, vy: dy * H * 1.6 - 260 - Math.random() * 240, a: 0, va: (Math.random() - .5) * 14, s: 1, t: 0});
  }
}
const PIECE = face.cloneNode(); let ready = false;
function drawShards(dt) {
  for (const p of shards) {
    p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 1500 * dt; p.a += p.va * dt; p.s += 1.5 * dt;
    g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(p.s, p.s); g.globalAlpha = Math.max(0, 1 - p.t / .85);
    g.beginPath(); const a = p.w / 2, b = p.h / 2; p.k ? (g.moveTo(-a, -b), g.lineTo(a, -b), g.lineTo(-a, b)) : (g.moveTo(a, -b), g.lineTo(a, b), g.lineTo(-a, b)); g.clip();
    g.drawImage(PIECE, p.sx, p.sy, p.cw, p.ch, -a, -b, p.w, p.h); g.restore();
  }
  shards = shards.filter(p => p.t < .85);
}
function dash() {
  const y = H - (padOn ? 84 : Math.max(110, H * .17));
  g.fillStyle = '#c3281d'; g.beginPath(); g.moveTo(W * .08, H); g.quadraticCurveTo(W * .16, y - H * .035, W * .5, y - H * .04); g.quadraticCurveTo(W * .84, y - H * .035, W * .92, H); g.fill();
  g.fillStyle = '#ffffff2e'; g.beginPath(); g.moveTo(W * .2, y + H * .02); g.quadraticCurveTo(W * .3, y - H * .025, W * .5, y - H * .028); g.quadraticCurveTo(W * .3, y - H * .005, W * .2, y + H * .02); g.fill();
  g.fillStyle = '#1b2733'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y + H * .05); g.quadraticCurveTo(W * .5, y - H * .03, W, y + H * .05); g.lineTo(W, H); g.fill();
  g.strokeStyle = '#33475a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, y + H * .05); g.quadraticCurveTo(W * .5, y - H * .03, W, y + H * .05); g.stroke();
}

// ---- 進行 ----
let padOn = matchMedia('(hover:none) and (pointer:coarse)').matches;
// キーボードの分だけ、走行画面とHUDを縮める
function fitPad() {
  const on = padOn && (mode === 'play' || mode === 'pause'), b = document.body;
  $('pad').hidden = !on; b.classList.toggle('padded', on);
  const p = $('pad').getBoundingClientRect(), side = p.height > innerHeight * .9;
  b.style.setProperty('--kb', on && !side ? p.height + 'px' : '0px'); b.style.setProperty('--kr', on && side ? p.width + 'px' : '0px');
}
// ボタンのアイコン
const ico = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {map: ico('<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>'), back: ico('<path d="M9 5L4 10l5 5M4 10h10a5 5 0 0 1 0 10h-4"/>'), pause: ico('<path class="fill" d="M7 4.500h3v15H7zM14 4.500h3v15h-3z"/>'), play: ico('<path class="fill" d="M6 3.500v17L20.500 12z"/>'),
  next: ico('<path d="M4 12h15M13 6l6 6-6 6"/>'), again: ico('<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300L20 9.400M20 4v5.400h-5.400"/>'), book: ico('<path d="M12 6.500C10 4.800 7 4.200 3 4.500v14c4-.300 7 .300 9 2 2-1.700 5-2.300 9-2v-14c-4-.300-7 .300-9 2zM12 6.500v14"/>')};
document.querySelectorAll('[data-icon]').forEach(b => b.insertAdjacentHTML('afterbegin', ICON[b.dataset.icon]));
let run = null, mode = 'menu', pick = 0, last = 0;
const show = m => { mode = m; for (const id of ['menu', 'map', 'result', 'pause', 'book']) $(id).hidden = id !== m; $('hud').hidden = m !== 'play' && m !== 'pause'; fitPad(); $('sound').hidden = m === 'play' || m === 'pause' || m === 'book'; guard(); };
// ブラウザの「戻る」でページを離れず、1つ前の画面に戻す。トップで押したときだけページを離れる
let guarded = false;
const guard = () => { if (mode !== 'menu' && !guarded) { try { history.pushState({soha: 1}, ''); guarded = true; } catch {} } };
addEventListener('popstate', () => {
  if (!guarded) return;
  guarded = false;
  if (mode === 'menu') history.back(); else if (mode === 'play') halt(); else if (mode === 'pause') leave(); else if (mode === 'result') $('rBtns').querySelector('[data-go=map],[data-go=book]').click(); else menu();
});
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const missed = q => !!save.miss[q.word];

function deck(stage) {
  const mine = shuffle(words.filter(q => q.level === save.level && q.stage === stage + 1));
  const old = shuffle(words.filter(q => q.level === save.level && done(q.stage - 1) && q.stage !== stage + 1 && missed(q))).slice(0, REVIEW);
  mine.sort((a, b) => (missed(b) - missed(a)) || ((save.read[a.word] || 0) - (save.read[b.word] || 0)));
  return shuffle([...mine.slice(0, WALLS - old.length), ...old]).map(q => ({...q, again: missed(q)}));
}
// course を渡すと復習コース。耐久とパスに制限はなく、必ず最後まで走れる
async function start(stage, course) {
  wake(); if (!course) pick = stage;
  scene = STAGES[course ? Math.floor(Math.random() * STAGES.length) : stage];
  run = {stage, review: !!course, deck: course || deck(stage), i: -1, lives: course ? Infinity : LIVES, pass: course ? Infinity : PASSES, combo: 0, top: 0, score: 0, bad: new Set(), raw: '', state: 'wait', t: 0, limit: SPEEDS[save.speed][1]};
  speed = 14; shards = [];
  for (const id of ['leave', 'quit']) { const t = course ? '一覧へ戻る' : '地図へ戻る'; $(id).innerHTML = `${course ? ICON.back : ICON.map}<span>${t}</span>`; $(id).setAttribute('aria-label', t); }
  show('play'); hud(); say(`<b>${course ? '復習コース' : STAGES[stage].name}</b>${padOn ? '読みを入れて 決定' : '読みを打って Enter'}`, 'big'); typed();
  const mineRun = run;
  try { await Promise.race([document.fonts.load('900 100px "Noto Sans JP"', run.deck.map(q => q.word).join('')), new Promise(r => setTimeout(r, 2500))]); } catch {}
  if (run === mineRun) { run.state = 'intro'; run.t = 0; }
}
function next() {
  run.i++;
  if (run.i >= run.deck.length) return finishRun(true);
  run.q = run.deck[run.i]; run.raw = ''; run.left = run.limit || 12; run.state = 'come'; run.t = 0;
  paintSign(run.q); $('word').textContent = run.q.word; hud(); typed();
}
function say(html, cls = '', keep = false) { const s = $('say'); s.className = cls; s.innerHTML = html && `<div>${html}</div>`; run.sayT = keep ? 1e9 : 1.5; }
const card = q => `<b>${q.word}  ${q.yomi}</b>${q.mean}`;
function hud() {
  $('hStage').textContent = run.review ? '復習コース' : `${STAGES[run.stage].name}・${LEVELS[save.level][0]}`;
  $('hLife').hidden = run.review;
  $('hCount').textContent = `${Math.min(Math.max(run.i + 1, 1), run.deck.length)} / ${run.deck.length} 枚目`;
  $('tires').innerHTML = Array.from({length: LIVES}, (_, i) => `<i class="${i < run.lives ? '' : 'off'}"></i>`).join('');
  $('tires').setAttribute('role', 'img'); $('tires').setAttribute('aria-label', `残り${run.lives}`);
  $('hSpeed').textContent = run.combo > 1 ? `${run.combo}連続 ${60 + run.combo * 12} km/h` : `${60 + run.combo * 12} km/h`;
  $('pass').textContent = run.review ? 'パス Q' : `パス Q(残り${run.pass})`; $('pass').disabled = !run.pass; padPass();
}
function reading() {
  const a = toKana(run.raw, true), b = toKana(run.raw, false);
  return a.kana !== b.kana && run.q?.all.some(y => y.startsWith(a.kana)) ? a : b;
}
function typed() { const r = reading(), a = $('answer'); a.textContent = r.kana; if (r.rest) { const s = document.createElement('span'); s.textContent = r.rest; a.append(s); } const m = $('pad').querySelector('[data-m] .d0'); if (m) m.textContent = marked(''); }
function gap1(a, b) { // 1文字違いか
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0; while (i < a.length && a[i] === b[i]) i++; while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++;
  return Math.max(a.length, b.length) - i - j <= 1;
}
function submit() {
  if (run.state === 'crash' && run.t > .5) return resumeRun();
  if (run.state !== 'come') return;
  const tries = [finish(toKana(run.raw, true)), finish(toKana(run.raw, false))];
  if (!tries[1] && !tries[0]) return;
  run.raw = ''; typed();
  const q = run.q;
  if (tries.some(x => q.all.includes(x))) {
    run.combo++; run.top = Math.max(run.top, run.combo);
    run.score += 100 + (run.limit ? Math.round(100 * run.left / run.limit) : 0) + (run.combo - 1) * 10;
    if (!run.bad.has(q.word)) { delete save.miss[q.word]; save.read[q.word] = (save.read[q.word] || 0) + 1; store(); }
    run.from = depth(); run.state = 'dash'; run.t = 0; hud(); say('');
  } else if (tries.some(x => x.length > 1 && q.all.some(y => gap1(x, y)))) { sfx.near(); say('<b>おしい!</b>1文字ちがい'); }
  else { sfx.wrong(); run.combo = 0; if (run.limit) run.left -= WRONG_COST; hud(); say(run.limit ? '<b>ちがう!</b>標識が近づいた' : '<b>ちがう!</b>もう一度', 'bad'); }
}
function markMiss() { run.bad.add(run.q.word); save.miss[run.q.word] = 1; save.ng[run.q.word] = (save.ng[run.q.word] || 0) + 1; run.combo = 0; run.raw = ''; typed(); store(); }
function pass() {
  if (run?.state !== 'come' || !run.pass) return;
  run.pass--; markMiss(); run.from = depth(); run.state = 'skip'; run.t = 0; hud(); say(card(run.q), '', true);
}
function crash() {
  run.lives--; markMiss(); run.state = 'crash'; run.t = 0; shake = calm ? 0 : 1; flash = 1; sfx.crash(); hud();
  say(`${card(run.q)}<br><small>${padOn ? '決定' : 'Enter'}で再発進</small>`, 'bad', true);
}
function resumeRun() { say(''); run.lives > 0 ? next() : finishRun(false); }
function finishRun(ok) {
  if (run.review) return finishCourse();
  const s = run.stage, key = save.level + ids[s], first = ok && !done(s);
  if (ok) { if (first) (save.done[save.level] ??= []).push(ids[s]); sfx.goal(); }
  const all = count(save.level) === ids.length, more = s < ids.length - 1;
  const record = ok && run.score > (save.best[key] || 0); if (record) save.best[key] = run.score;
  store(); $('word').textContent = '';
  const seen = run.deck.slice(0, ok ? WALLS : run.i + 1), good = seen.filter(q => !run.bad.has(q.word)).length;
  $('rTitle').textContent = ok ? (first && all ? '日本を走破!' : `${STAGES[s].name}を走破!`) : '走行不能';
  $('score').textContent = `${good} / ${WALLS} 枚突破、最大${run.top}連続、${run.score.toLocaleString()}点` + (record ? '(自己ベスト)' : '') + (ok ? '' : '。読めなかった言葉は次の走行で優先して出ます。');
  $('rBtns').innerHTML = (ok && more ? `<button class="main" data-go="${s + 1}">${ICON.next}次のエリアへ進む</button><button class="sub" data-go="${s}">${ICON.again}もう一度</button>` : `<button class="main" data-go="${s}">${ICON.again}もう一度</button>`) + '<button class="sub" data-go="map">' + ICON.map + '地図へ</button>';
  listResult(seen); pick = first && more ? s + 1 : s; openResult();
}
function listResult(seen) {
  $('rList').innerHTML = [...seen].sort((a, b) => run.bad.has(b.word) - run.bad.has(a.word)).map(q => `<li class="${run.bad.has(q.word) ? 'miss' : q.again ? 'back' : ''}"><b>${q.word}</b><span>${q.yomi}</span><small>${q.mean}</small></li>`).join('');
}
function openResult() { run = null; speed = 14; show('result'); $('result').scrollTop = 0; $('rBtns').firstChild.focus({preventScroll: true}); }
function finishCourse() {
  const all = run.deck.length, left = run.deck.filter(q => run.bad.has(q.word)), back = run.deck.filter(q => q.again && !run.bad.has(q.word)).length;
  store(); sfx.goal(); $('word').textContent = '';
  $('rTitle').textContent = left.length ? '復習コースを完走!' : '全部読めた!';
  $('score').textContent = `${all - left.length} / ${all} 枚突破、最大${run.top}連続` + (back ? `。読めなかった漢字のうち${back}語が読めるようになりました。` : '');
  again = left.map(q => q.word);
  $('rBtns').innerHTML = (left.length ? `<button class="main" data-go="again">${ICON.again}残りの${left.length}語をもう一度</button>` : '') + `<button class="${left.length ? 'sub' : 'main'}" data-go="book">${ICON.book}出会った漢字へ</button><button class="sub" data-go="menu">${ICON.back}トップへ</button>`;
  listResult(run.deck); openResult();
}
const depth = () => { if (!run.limit) { const p = 1 - run.left / 12; return Z0 + (Z1 * 1.7 - Z0) * p; } return Z0 + (Z1 - Z0) * Math.min(1, 1 - run.left / run.limit); };

function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  const moving = mode !== 'pause'; let z = 0;
  if (moving) {
    let want = 14;
    if (run) {
      run.t += dt; run.sayT -= dt; if (run.sayT < 0 && $('say').innerHTML) say('');
      want = 16 + run.combo * 4;
      if (run.state === 'intro' && run.t > 1.2) next();
      else if (run.state === 'come') { run.left -= dt; if (!run.limit) run.left = Math.max(0, run.left); else if (run.left <= 0) crash(); }
      else if (run.state === 'dash') { speed = 70; if (run.t > .16) { PIECE.getContext('2d').clearRect(0, 0, 9999, 9999); PIECE.getContext('2d').drawImage(face, 0, 0); shatter(); sfx.hit(run.combo); shake = calm ? 0 : .35; say(card(run.q)); run.sayT = 1.9; run.state = 'broke'; run.t = 0; } }
      else if (run.state === 'broke' && run.t > .95) next();
      else if (run.state === 'skip' && run.t > 2) { say(''); next(); }
      else if (run.state === 'crash') { want = 0; speed *= .85; if (run.t > 4.5) resumeRun(); }
    }
    speed += (want - speed) * Math.min(1, dt * 2.5); dist += speed * dt;
    shake = Math.max(0, shake - dt * 1.8); flash = Math.max(0, flash - dt * 2);
  }
  if (run) {
    if (run.state === 'come' || run.state === 'crash') z = depth();
    if (run.state === 'dash') z = run.from + (Z1 * 1.15 - run.from) * Math.min(1, run.t / .16);
    if (run.state === 'skip') z = run.from;
  }
  if (mode === 'map') return requestAnimationFrame(tick);
  g.save(); if (shake) g.translate((Math.random() - .5) * 26 * shake, (Math.random() - .5) * 26 * shake);
  backdrop(now / 1000); road(); scenery(z || 0, 999);
  if (z) { if (run.state === 'skip') g.globalAlpha = Math.max(0, 1 - run.t * 2.5); wall(z); g.globalAlpha = 1; scenery(0, z); }
  if (moving) drawShards(dt);
  if (run) dash(); g.restore();
  if (flash) { g.fillStyle = `rgba(215,40,29,${flash * .55})`; g.fillRect(0, 0, W, H); }
  if (run) $('time').firstChild.style.transform = `scaleX(${run.state === 'come' ? run.limit ? Math.max(0, run.left / run.limit) : 1 : 0})`;
  requestAnimationFrame(tick);
}

// ---- 出会った漢字 ----
const KINDS = {miss: '読めなかった', back: '再挑戦で読めた', read: '読めた'};
const kind = q => save.miss[q.word] ? 'miss' : save.read[q.word] ? save.ng[q.word] ? 'back' : 'read' : '';
let again = [], chosen = new Set(), bookKind = 'all', bookLevel = 'all';
const inLevel = q => bookLevel === 'all' || q.level === bookLevel;
const course = () => words.filter(q => chosen.has(q.word)).sort((a, b) => (save.ng[b.word] || 0) - (save.ng[a.word] || 0));
const ride = list => start(null, shuffle(list.slice(0, COURSE)).map(q => ({...q, again: missed(q)})));
function openBook() {
  scene = STAGES[3]; run = null; bookKind = bookLevel = 'all';
  chosen = new Set(words.filter(missed).map(q => q.word)); // 最初は読めなかった漢字を全部入れておく
  show('book'); $('book').scrollTop = 0; drawBook();
}
function drawBook() {
  const met = words.filter(kind), here = met.filter(inLevel), order = Object.keys(KINDS);
  const list = here.filter(q => bookKind === 'all' || kind(q) === bookKind).sort((a, b) => order.indexOf(kind(a)) - order.indexOf(kind(b)) || (save.ng[b.word] || 0) - (save.ng[a.word] || 0));
  $('bLead').textContent = `全${words.length}語のうち${met.length}語に出会いました。`;
  $('bLevel').innerHTML = [['all', 'すべて'], ...Object.entries(LEVELS).map(([k, v]) => [k, v[0]])].map(([k, n]) => `<button data-k="${k}" aria-pressed="${k === bookLevel}">${n}</button>`).join('');
  $('bKind').innerHTML = [['all', 'すべて'], ...Object.entries(KINDS)].map(([k, n]) => `<button data-k="${k}" aria-pressed="${k === bookKind}">${n} <b>${k === 'all' ? here.length : here.filter(q => kind(q) === k).length}</b></button>`).join('');
  $('bList').innerHTML = list.map(q => `<li><button class="${kind(q)}" data-w="${q.word}" aria-pressed="${chosen.has(q.word)}"><i></i><b>${q.word}</b><span>${q.yomi}</span><em>${KINDS[kind(q)]}${save.ng[q.word] > 1 ? ` ×${save.ng[q.word]}` : ''}</em><small>${q.mean}</small></button></li>`).join('');
  $('bNone').hidden = list.length > 0;
  $('bNone').textContent = met.length ? 'この条件に当てはまる漢字はありません。' : 'まだ出会った漢字がありません。ステージを走ると、ここに並びます。';
  drawCourse();
}
function drawCourse() {
  const n = chosen.size;
  $('bCount').textContent = n > COURSE ? `${n}語を選択中。間違いの多い${COURSE}語が出ます。` : n ? `${n}語を選択中` : '漢字を押すと、復習コースに入ります。';
  $('bRun').disabled = !n; $('bClear').disabled = !n; $('bMiss').disabled = !words.some(q => missed(q) && inLevel(q));
}
$('bLevel').onclick = e => { const b = e.target.closest('button'); if (b) { bookLevel = b.dataset.k; drawBook(); $('bLevel').querySelector('[aria-pressed=true]').focus(); } };
$('bKind').onclick = e => { const b = e.target.closest('button'); if (b) { bookKind = b.dataset.k; drawBook(); $('bKind').querySelector('[aria-pressed=true]').focus(); } };
$('bList').onclick = e => { const b = e.target.closest('button'); if (!b) return; const w = b.dataset.w; chosen.has(w) ? chosen.delete(w) : chosen.add(w); b.setAttribute('aria-pressed', chosen.has(w)); drawCourse(); };
$('bMiss').onclick = () => { chosen = new Set(words.filter(q => missed(q) && inLevel(q)).map(q => q.word)); drawBook(); };
$('bClear').onclick = () => { chosen.clear(); drawBook(); };
$('bRun').onclick = () => ride(course());
$('bBack').onclick = () => menu(); $('openBook').onclick = openBook;

// ---- メニューと地図 ----
function menu() {
  scene = STAGES[3]; run = null; show('menu');
  const weak = words.filter(missed).length; $('weak').textContent = weak ? `読めなかった ${weak}語` : `${words.filter(kind).length} / ${words.length}語`;
  $('level').innerHTML = Object.entries(LEVELS).map(([k, [n, d]]) => `<button class="${k}" data-k="${k}" aria-pressed="${k === save.level}"><b>${n}</b><small>${d}</small><small>${count(k)} / ${ids.length} 走破</small></button>`).join('');
  $('speed').innerHTML = Object.entries(SPEEDS).map(([k, [n, s]]) => `<button data-k="${k}" aria-pressed="${k === save.speed}">${n}<small>${s ? s + '秒' : '時間切れなし'}</small></button>`).join('');
}
for (const id of ['level', 'speed']) $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; save[id] = b.dataset.k; store(); menu(); $(id).querySelector('[aria-pressed=true]').focus(); };
function map(sel = upto()) {
  run = null; pick = open(sel) ? sel : upto(); show('map');
  const legs = STAGES.slice(1).map((s, i) => `M${STAGES[i].at.join(' ')}L${s.at.join(' ')}`);
  const z = innerWidth < 700 ? 1.4 : 1; $('jp').setAttribute('viewBox', z > 1 ? '-10 -10 850 860' : '-30 -10 840 840');
  $('jp').innerHTML = `<path class="land" d="${JAPAN}"/><rect class="inset" x="545" y="605" width="230" height="222" rx="14"/><path class="land" d="${OKINAWA}"/><path class="way" d="${legs.join('')}"/><path class="done" d="${legs.filter((_, i) => done(i) && done(i + 1)).join('')}"/>` + STAGES.map((s, i) => {
    const w = ([...s.name].length * 26 + 78) * z, [dx, dy] = s.tag, x = dx < 0 ? s.at[0] + dx - w / 2 : s.at[0] + dx, y = s.at[1] + dy, lock = !open(i);
    return `<circle cx="${s.at[0]}" cy="${s.at[1]}" r="15" fill="${done(i) ? '#d7281d' : '#fff'}" stroke="#07376f" stroke-width="5"/><g role="button" tabindex="${lock ? -1 : 0}" aria-disabled="${lock}" aria-label="${s.name}${lock ? ' 未開放' : done(i) ? ' 走破済み' : ''}" data-i="${i}" class="${lock ? 'locked' : i === pick ? 'on' : ''}"><rect class="hit" x="${x - 40}" y="${y - 24 * z - 5}" width="${w + 50}" height="${52 * z + 10}"/><rect x="${x}" y="${y - 24 * z}" width="${w}" height="${52 * z}" rx="10"/><text x="${x + 20 * z}" y="${y + 11 * z}" style="font-size:${26 * z}px">${i + 1}  ${s.name}</text></g>`; }).join('');
  const s = STAGES[pick], best = save.best[save.level + ids[pick]];
  $('mTitle').textContent = s.name; $('mText').textContent = `${s.text}${save.level === 'p' ? `${s.name}の地名が出ます。` : `難易度は${LEVELS[save.level][0]}、`}${SPEEDS[save.speed][1] ? '1問' + SPEEDS[save.speed][1] + '秒' : '時間は無制限'}。` + (best ? `自己ベスト ${best.toLocaleString()}点。` : '');
}
$('jp').onclick = e => { const b = e.target.closest('g[data-i]'); if (b && open(+b.dataset.i)) { map(+b.dataset.i); $('drive').focus(); } };
$('jp').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); e.target.dispatchEvent(new MouseEvent('click', {bubbles: true})); } };
$('go').onclick = () => { wake(); map(); $('drive').focus(); };
$('drive').onclick = () => start(pick); $('toMenu').onclick = menu;
$('rBtns').onclick = e => { const v = e.target.closest('button')?.dataset.go; if (!v) return;
  if (v === 'map') map(pick); else if (v === 'book') openBook(); else if (v === 'menu') menu();
  else if (v === 'again') ride(words.filter(q => again.includes(q.word))); else start(+v); };
const halt = () => { if (mode === 'play') { show('pause'); $('resume').focus(); } };
const leave = () => run.review ? openBook() : map(pick);
$('redo').onclick = () => { run.review ? start(null, shuffle([...run.deck])) : start(run.stage); document.activeElement?.blur(); };
$('stop').onclick = halt; $('resume').onclick = () => { show('play'); document.activeElement?.blur(); }; $('quit').onclick = $('leave').onclick = leave;
$('pass').onclick = () => { pass(); $('pass').blur(); };
const mute = () => $('sound').textContent = save.mute ? '音 オフ' : '音 オン';
$('sound').onclick = () => { save.mute = !save.mute; store(); mute(); wake(); }; mute();
addEventListener('blur', halt); addEventListener('resize', () => mode === 'map' && map(pick)); document.addEventListener('visibilitychange', () => document.hidden && halt());


addEventListener('keydown', e => {
  const esc = e.key === 'Escape' || e.code === 'Escape';
  if (mode === 'book' && esc) return menu();
  if (mode === 'pause' && esc) { e.preventDefault(); return $('resume').click(); }
  if (mode !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (esc) return halt();
  if (e.key === 'Enter' || e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (!e.repeat) submit(); return; }
  if (e.key === 'Backspace' || e.code === 'Backspace') {
    e.preventDefault(); const r = reading(); run.raw = r.rest ? run.raw.slice(0, -1) : run.raw.slice(0, run.raw.length - (r.units.at(-1)?.[1] || 0)); return typed();
  }
  // IMEがオンだと key が Process になるため、キーの位置から文字を求める
  let c = e.key.length === 1 ? e.key.normalize('NFKC').toLowerCase() : '';
  if (!/^[a-z'ー-]$/.test(c)) c = /^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : e.code === 'Minus' ? '-' : '';
  if (!c || run.state !== 'come') return;
  e.preventDefault(); if (padOn) { padOn = false; fitPad(); } // 物理キーボードで打ち始めたら画面のキーは隠す
  if (c === 'q') return pass();
  if (run.raw.length < 40) { run.raw += c; sfx.key(); typed(); }
});
// ---- 画面内のかなキーボード ----
// フリックは [中央, 左, 上, 右, 下]
const FLICK = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や ゆ よ', 'らりるれろ', '小', 'わをんー ', 'ー'];
const CYCLE = ['かが', 'きぎ', 'くぐ', 'けげ', 'こご', 'さざ', 'しじ', 'すず', 'せぜ', 'そぞ', 'ただ', 'ちぢ', 'つっづ', 'てで', 'とど', 'はばぱ', 'ひびぴ', 'ふぶぷ', 'へべぺ', 'ほぼぽ', 'やゃ', 'ゆゅ', 'よょ', 'あぁ', 'いぃ', 'うぅゔ', 'えぇ', 'おぉ'];
// 濁点キー: タップで順に切り替え、左フリックで゛、右で゜、上で小さい字
const MARKS = {dak: 'がぎぐげござじずぜぞだぢづでどばびぶべぼゔ', han: 'ぱぴぷぺぽ', mini: 'っゃゅょぁぃぅぇぉ'}, MARK_FLICK = ['', 'dak', 'mini', 'han', ''];
const MARK_KEY = cls => `<button data-m="1" class="${cls}" tabindex="-1" aria-label="濁点、半濁点、小さい字"><span class="d0"></span><span class="d1">゛</span><span class="d2">小</span><span class="d3">゜</span></button>`;
const markKey = (m, t, l) => `<button data-a="${m}" class="mark" tabindex="-1" aria-label="${l}">${t}</button>`;
function marked(kind) { // 最後の字に印を付けた結果。付かない字なら空
  const c = run?.raw.at(-1), set = c && CYCLE.find(x => x.includes(c)); if (!set) return '';
  if (!kind) return set[(set.indexOf(c) + 1) % set.length];
  const to = [...set].find(x => MARKS[kind].includes(x)); return !to ? '' : to === c ? set[0] : to;
}
function mark(kind) { const c = marked(kind); if (c && run.state === 'come') { run.raw = run.raw.slice(0, -1) + c; sfx.key(); typed(); } }
const ERASE = '<svg viewBox="0 0 28 20" aria-hidden="true"><path d="M9 2h17v16H9L2 10z M13.500 6.500l7 7m0-7l-7 7"/></svg>';
if (!['flick', 'table'].includes(save.pad)) save.pad = 'flick';
function drawPad() {
  const act = (a, html, label) => `<button data-a="${a}" class="act ${a}" tabindex="-1" aria-label="${label}">${html}</button>`, flick = save.pad === 'flick';
  const acts = act('pass', '', 'パス') + act('swap', flick ? '50音' : 'フリック', 'キーボードの種類を変える') + act('stop', '停止', '一時停止') + act('del', ERASE, '1文字消す') + act('ok', '決定', '決定');
  const key = k => `<button data-k="${k}" tabindex="-1" aria-label="${k}">${k}</button>`;
  $('pad').className = save.pad;
  $('pad').innerHTML = flick
    ? acts + FLICK.map((f, i) => f === '小' ? MARK_KEY('k' + i) : `<button data-f="${i}" class="k${i}" tabindex="-1" aria-label="${f[0]}">${[...f].map((c, j) => c === ' ' ? '' : `<span class="d${j}">${c}</span>`).join('')}</button>`).join('')
    : `<div>${[0, 1, 2, 3, 4].map(r => ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や゛ゆ゜よ', 'らりるれろ', 'わをんー小'].map(c => c[r] === '゛' ? markKey('dak', '゛', '濁点') : c[r] === '゜' ? markKey('han', '゜', '半濁点') : c[r] === '小' ? markKey('mini', '小', '小さい字') : key(c[r])).join('')).join('')}</div>` + acts;
  padPass(); if (run) typed();
}
function padPass() { const b = $('pad').querySelector('.pass'); if (b && run) { b.innerHTML = run.review ? 'パス' : `パス<small>残り${run.pass}</small>`; b.disabled = !run.pass; } }
function put(c) { if (run?.state === 'come' && c && c !== ' ' && run.raw.length < 40) { run.raw += c; sfx.key(); typed(); } }
function act(a) {
  if (a === 'ok') { if (run) submit(); }
  else if (a === 'del') { if (run) { run.raw = run.raw.slice(0, -1); sfx.key(); typed(); } }
  else if (MARKS[a]) mark(a);
  else if (a === 'pass') pass();
  else if (a === 'stop') halt();
  else if (a === 'swap') { save.pad = save.pad === 'flick' ? 'table' : 'flick'; store(); drawPad(); fitPad(); }
}
let held = null, rep = 0;
const aim = (h, e) => { const dx = e.clientX - h.x, dy = e.clientY - h.y; return Math.hypot(dx, dy) < 18 ? 0 : Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 1 : 3 : dy < 0 ? 2 : 4; };
const flickChar = h => h.f < 0 ? h.d === 4 ? ' ' : marked(MARK_FLICK[h.d]) || ' ' : FLICK[h.f][h.d] || ' ';
function bubble() {
  const b = $('bubble'); b.hidden = !held; if (!held) return;
  const r = held.el.getBoundingClientRect(), c = flickChar(held); b.textContent = c === ' ' ? '' : c; b.hidden = c === ' ';
  b.style.left = Math.min(innerWidth - 36, Math.max(36, r.left + r.width / 2)) + 'px'; b.style.top = r.top - 8 + 'px';
}
function release() { if (held) { const h = held; held = null; h.el.classList.remove('down'); bubble(); h.f < 0 ? h.d !== 4 && mark(MARK_FLICK[h.d]) : put(flickChar(h)); } }
const pad = $('pad');
pad.addEventListener('pointerdown', e => {
  const el = e.target.closest('button'); if (!el || el.disabled) return; e.preventDefault(); wake();
  release(); // 前の指が残ったまま次を押したら、前の字を先に確定する
  if (el.dataset.f || el.dataset.m) { held = {el, f: el.dataset.m ? -1 : +el.dataset.f, x: e.clientX, y: e.clientY, d: 0, id: e.pointerId}; el.classList.add('down'); try { el.setPointerCapture(e.pointerId); } catch {} bubble(); }
  else if (el.dataset.k) put(el.dataset.k);
  else if (['ok', 'del', 'dak', 'han', 'mini'].includes(el.dataset.a)) { act(el.dataset.a); if (el.dataset.a === 'del') { clearTimeout(rep); const again = () => { act('del'); rep = setTimeout(again, 90); }; rep = setTimeout(again, 400); } }
});
addEventListener('pointermove', e => { if (held?.id === e.pointerId) { held.d = aim(held, e); bubble(); } });
addEventListener('pointerup', e => { clearTimeout(rep); if (held?.id === e.pointerId) { held.d = aim(held, e); release(); } });
addEventListener('pointercancel', () => { clearTimeout(rep); if (held) { held.el.classList.remove('down'); held = null; bubble(); } });
pad.addEventListener('click', e => { // 読み上げ機能からの操作(detailが0)では、どのキーもclickで動かす
  const d = e.target.closest('button:not(:disabled)')?.dataset; if (!d) return;
  if (['pass', 'stop', 'swap'].includes(d.a) || (e.detail === 0 && d.a)) act(d.a); else if (e.detail === 0) d.m ? mark('') : put(d.k || FLICK[d.f][0]);
});
pad.addEventListener('contextmenu', e => e.preventDefault());
// 指で触ったら画面のキーボードを出す(タッチ対応PCなど)
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !padOn) { padOn = true; fitPad(); } }, true);
addEventListener('resize', fitPad);

drawPad(); menu(); requestAnimationFrame(tick);
}
