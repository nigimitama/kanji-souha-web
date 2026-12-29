// 景色の部品。どれも「高さ1、足もとの中央が原点、上がプラス」の座標で描き、game.js が一度だけ画像にして使い回す
const ART = (() => {
  const mix = (a, b, t) => { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const dark = (c, t) => mix(c, '#0b1420', t), light = (c, t) => mix(c, '#ffffff', t);
  const rnd = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
  const poly = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
  const rect = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const oval = (c, col, x, y, a, b = a, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
  const smooth = (c, p) => { c.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(...p.at(-1)); };
  const fade = (c, y0, y1, ...s) => { const f = c.createLinearGradient(0, y0, 0, y1); s.forEach((v, i) => f.addColorStop(i / (s.length - 1), v)); return f; };

  // 反りのある瓦屋根。R=軒の半幅、T=上の半幅
  function roof(c, y, h, R, T, col, lift = .012, ribs = 9) {
    const side = s => { c.quadraticCurveTo(s * (T + (R - T) * .42), y + h * .3, s * R, y + lift); };
    c.fillStyle = col; c.beginPath(); c.moveTo(-T, y + h); c.lineTo(T, y + h); side(1); c.quadraticCurveTo(R * .55, y - .002, 0, y - .002); c.quadraticCurveTo(-R * .55, y - .002, -R, y + lift); c.quadraticCurveTo(-(T + (R - T) * .42), y + h * .3, -T, y + h); c.fill();
    c.save(); c.clip(); c.lineCap = 'butt';
    for (let i = -ribs; i <= ribs; i++) { const k = i / ribs; c.strokeStyle = i % 2 ? '#ffffff1c' : '#0000002e'; c.lineWidth = .0035; c.beginPath(); c.moveTo(k * T, y + h); c.quadraticCurveTo(k * (T + (R - T) * .42), y + h * .3, k * R, y - .004); c.stroke(); }
    c.fillStyle = '#00000024'; c.fillRect(0, y - .01, R * 1.1, h + .02); c.restore();
    c.strokeStyle = light(col, .28); c.lineWidth = .0045; c.beginPath(); c.moveTo(-R, y + lift); c.quadraticCurveTo(-R * .55, y - .002, 0, y - .002); c.quadraticCurveTo(R * .55, y - .002, R, y + lift); c.stroke();
    for (const s of [-1, 1]) { c.strokeStyle = dark(col, .3); c.lineWidth = .006; c.beginPath(); c.moveTo(s * T, y + h); c.quadraticCurveTo(s * (T + (R - T) * .42), y + h * .3, s * R, y + lift + .002); c.stroke(); }
  }

  function pagoda(c) {
    const wood = '#9c3a26', deep = '#5a2119', wall = '#f4e3c3', tile = '#474451', gold = '#d9a441';
    rect(c, '#b9aa98', -.165, 0, .33, .014); rect(c, '#9d8f80', -.15, .014, .3, .012);
    let y = .026;
    const P = [.166, .151, .140, .131, .126], R = [.246, .226, .206, .187, .170], B = [.122, .107, .094, .082, .071];
    for (let i = 0; i < 5; i++) {
      const p = P[i], b = B[i], r = R[i], wh = p * (i ? .3 : .42), y0 = y;
      if (i) y += p * .06;
      rect(c, wall, -b, y, b * 2, wh);
      for (const k of [-1, 1]) { rect(c, deep, k * b * .66 - b * .19, y + wh * .22, b * .38, wh * .56); for (let j = 0; j < 4; j++) rect(c, '#7fa08a', k * b * .66 - b * .15 + j * b * .085, y + wh * .26, b * .035, wh * .48); } // 連子窓
      rect(c, deep, -b * .27, y, b * .54, wh * .86); line(c, gold, .0025, [0, y], [0, y + wh * .86]); // 扉
      for (const k of [-1, -.36, .36, 1]) rect(c, wood, k * b - .0055, y, .011, wh); // 柱
      rect(c, wood, -b - .004, y + wh * .84, b * 2 + .008, wh * .16);
      if (i) { rect(c, wood, -b * 1.3, y0 + .001, b * 2.6, .006); rect(c, wood, -b * 1.3, y0 + p * .17, b * 2.6, .004); for (let j = -5; j <= 5; j++) rect(c, wood, j * b * .257 - .0015, y0, .003, p * .18); } // 高欄
      y += wh;
      const eh = p * .17; poly(c, deep, [-b, y], [b, y], [r * .9, y + eh], [-r * .9, y + eh]); // 組物と軒裏
      for (let j = -4; j <= 4; j++) { const x = j / 4 * b; poly(c, wood, [x - .004, y], [x + .004, y], [x * 1.45 + .009, y + eh * .62], [x * 1.45 - .009, y + eh * .62]); }
      for (let j = -11; j <= 11; j++) rect(c, '#e9c98f', j / 11 * r * .86 - .002, y + eh * .72, .004, eh * .2); // 垂木の先
      y += eh * .82; const rh = p * (i === 4 ? .5 : .4);
      roof(c, y, rh, r, i === 4 ? .012 : B[i + 1] * 1.32, tile);
      for (const s of [-1, 1]) { line(c, gold, .002, [s * r * .985, y + .008], [s * r * .985, y - .006]); oval(c, gold, s * r * .985, y - .009, .0035, .005); } // 風鐸
      y += rh * (i === 4 ? 1 : .96);
    }
    const m = '#6d5a3c'; rect(c, m, -.017, y - .006, .034, .016); c.fillStyle = m; c.beginPath(); c.arc(0, y + .01, .013, 0, Math.PI); c.fill(); // 相輪
    rect(c, m, -.0035, y, .007, 1 - y - .01); const a = y + .034, z = .93;
    for (let i = 0; i < 9; i++) { const t = i / 8, w = .021 - t * .007; rect(c, m, -w, a + (z - a) * t, w * 2, .011); rect(c, '#c79d55', -w, a + (z - a) * t + .006, w * 1.2, .0035); }
    poly(c, '#a98343', [0, z + .014], [.013, z + .024], [.007, z + .046], [0, z + .058], [-.007, z + .046], [-.013, z + .024]); oval(c, gold, 0, .994, .0055);
  }

  // 厳島の大鳥居。前後に袖柱があり、海の中に立つ
  function torii(c) {
    const red = '#d8432a', deep = '#a52c1c', bark = '#6b5a4c', x = .33;
    const post = (a, w, h, col, lean = 0) => { poly(c, col, [a - w, 0], [a + w, 0], [a - lean + w * .82, h], [a - lean - w * .82, h]); poly(c, '#0000002b', [a + w * .25, 0], [a + w, 0], [a - lean + w * .82, h], [a - lean + w * .2, h]); poly(c, '#33403a', [a - w * 1.06, 0], [a + w * 1.06, 0], [a + w * 1.02, .05], [a - w * 1.02, .055]); };
    for (const s of [-1, 1]) for (const k of [-1, 1]) { // 袖柱
      const a = s * x + k * .125; post(a, .024, .49, deep);
      poly(c, bark, [a - .06, .485], [a + .06, .485], [a + .035, .53], [a - .035, .53]); rect(c, red, a - .045, .472, .09, .016);
    }
    for (const s of [-1, 1]) for (const y of [.17, .38]) rect(c, red, s * x - .165, y, .33, .034);
    for (const s of [-1, 1]) { post(s * x, .052, .86, red, s * .03); line(c, '#ffffff38', .01, [s * x - .03, .07], [s * (x - .03) - .024, .84]); }
    rect(c, red, -.47, .665, .94, .062); rect(c, deep, -.47, .665, .94, .014); for (const s of [-1, 1]) rect(c, '#f4ead6', s * .47 - .007, .672, .014, .05);
    rect(c, deep, -.04, .727, .08, .14); rect(c, '#2b2622', -.052, .735, .104, .118); c.strokeStyle = '#d9a441'; c.lineWidth = .009; c.strokeRect(-.052, .735, .104, .118); rect(c, '#d9a441', -.01, .755, .02, .076); // 扁額
    const beam = (y0, h, w, up, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-w, y0 + up); c.quadraticCurveTo(0, y0 - up * .35, w, y0 + up); c.lineTo(w + h * .25, y0 + up + h); c.quadraticCurveTo(0, y0 + h - up * .35, -w - h * .25, y0 + up + h); c.fill(); };
    beam(.852, .042, .6, .03, red); beam(.888, .03, .655, .038, light(red, .12)); beam(.915, .045, .7, .042, bark); beam(.95, .014, .715, .044, light(bark, .25));
    poly(c, bark, [-.05, .945], [.05, .945], [.035, .985], [-.035, .985]);
  }

  // すそのほうが緩やかな円すい形の山。k=-1〜1 は山腹の位置
  function fuji(c) {
    const X = y => .15 + 2.25 * (1 - y ** .5), at = (k, y) => [k * X(y) + (k > -.5 && k < .5 ? 0 : 0), y], r = rnd(7), body = () => {
      c.beginPath(); c.moveTo(-X(0), 0); for (let y = 0; y <= .97; y += .03) c.lineTo(-X(y), y); c.lineTo(-.15, .985); c.lineTo(-.105, 1); c.lineTo(-.06, .982); c.lineTo(-.01, .988); c.lineTo(.045, .976); c.lineTo(.1, .992); c.lineTo(.155, .978); for (let y = .96; y >= 0; y -= .03) c.lineTo(X(y), y); c.lineTo(X(0), 0); c.closePath(); };
    body(); c.fillStyle = fade(c, 1, 0, '#4f6ea8', '#5f80b8', '#8fa6cf'); c.fill(); c.save(); c.clip();
    const sun = c.createLinearGradient(-1.1, 0, 1.3, 0); sun.addColorStop(0, '#ffffff22'); sun.addColorStop(.45, '#ffffff00'); sun.addColorStop(.6, '#1c2f6433'); sun.addColorStop(1, '#1c2f6455'); c.fillStyle = sun; c.fillRect(-3, 0, 6, 1);
    for (let i = 0; i < 26; i++) { const k = -.95 + i / 25 * 1.9 + (r() - .5) * .05, a = .5 + r() * .22, b = .08 + r() * .22, w = .02 + r() * .03; poly(c, k > .1 ? '#1d2f5f3d' : '#24407a2b', at(k, a), at(k + w, b), at(k - w, b + .03)); }
    const edge = []; const n = 30; for (let i = 0; i <= n; i++) { const k = -1.05 + 2.1 * i / n; edge.push(at(k, i % 2 ? .5 + r() * .09 : .66 + r() * .09)); }
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-1.6, 1.1); edge.forEach(p => c.lineTo(...p)); c.lineTo(1.6, 1.1); c.fill();
    for (let i = 0; i < 17; i++) { const k = -.8 + i * .105 + r() * .03, w = .022 + r() * .03, b = .62 + r() * .1; poly(c, k > .05 ? '#7e9ccd9c' : '#a9c0e36e', at(k, .985), at(k + w, b), at(k - w * .4, b + .05)); }
    c.restore();
  }

  // 桜島。左から北岳、中岳、南岳
  function sakurajima(c) {
    const p = [[-2.7, 0], [-2.1, .1], [-1.5, .27], [-1.02, .52], [-.72, .77], [-.52, .94], [-.4, 1], [-.28, .985], [-.17, .9], [-.05, .86], [.05, .885], [.13, .87], [.22, .9], [.3, .955], [.37, .93], [.45, .925], [.53, .95], [.62, .87], [.82, .66], [1.12, .42], [1.6, .19], [2.2, .07], [2.8, 0]], r = rnd(23);
    c.beginPath(); smooth(c, p); c.closePath(); c.fillStyle = fade(c, 1, 0, '#8b8580', '#7c7a72', '#5f7a5c', '#3c7a4d'); c.fill(); c.save(); c.clip();
    const s = c.createLinearGradient(-1.5, 0, 1.8, 0); s.addColorStop(0, '#fff2d62e'); s.addColorStop(.5, '#00000000'); s.addColorStop(1, '#0d1c2a66'); c.fillStyle = s; c.fillRect(-3, 0, 6, 1.1);
    for (const [cx, top, n] of [[-.4, 1, 17], [.42, .94, 17]]) for (let i = 0; i < n; i++) { const d = (i / (n - 1) - .5) * 2, a = top - .05 - r() * .1, L = (.42 + r() * .3) * ((cx < 0 ? d : -d) > .3 ? .5 : 1), w = .025 + r() * .035, x0 = cx + d * .13, x1 = cx + d * (.42 + L * .75); poly(c, d > .1 ? '#2a2c3052' : '#3535353a', [x0, a], [x1 + w, a - L], [x1 - w, a - L + .05]); if (i % 2) poly(c, '#d9cfc02e', [x0 - .02, a], [x1 - w, a - L * .9], [x1 - w * 2.6, a - L * .9]); }
    for (let i = 0; i < 90; i++) { const x = -2.4 + r() * 4.9; oval(c, i % 3 ? '#2f6b4366' : '#4f8f5566', x, r() * .24 * (1 - Math.abs(x) / 3.4), .07 + r() * .06, .03 + r() * .02); }
    c.restore();
    poly(c, '#4a4541', [.31, .945], [.52, .945], [.47, .925], [.36, .92]);
  }

  // 低くなだらかな雪の連峰
  function snowpeaks(c) {
    const p = [[-3, 0], [-2.6, .28], [-2.2, .5], [-1.95, .44], [-1.6, .72], [-1.35, .62], [-1.02, .9], [-.8, .8], [-.45, 1], [-.2, .84], [.1, .93], [.45, .7], [.8, .82], [1.15, .58], [1.5, .68], [1.95, .4], [2.4, .46], [3, 0]], r = rnd(5);
    c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fade(c, 1, 0, '#ffffff', '#e6f0f7', '#bfd3e2'); c.fill(); c.save(); c.clip();
    for (let i = 1; i < p.length - 1; i++) { const [x, y] = p[i]; if (y < p[i - 1][1] || y < p[i + 1][1]) continue; poly(c, '#8fb0cc', [x, y], [x + .42 * y + .05, 0], [x + .02, 0], [x + .1, y * .45], [x + .03, y * .62]); for (let j = 0; j < 5; j++) { const a = y * (.8 - j * .13), d = -(.06 + j * .07); poly(c, '#5f86a899', [x + d, a], [x + d - .035, a - .2 - r() * .1], [x + d + .02, a - .14]); } }
    c.restore();
  }

  // 赤い屋根の牛舎とサイロ
  function farm(c) {
    for (const [x, h] of [[-.62, .92], [-.4, .78]]) { rect(c, '#c9d3da', x - .1, 0, .2, h * .8); rect(c, '#9fb0bc', x + .02, 0, .08, h * .8); for (let i = 1; i < 6; i++) rect(c, '#8c9eab', x - .1, h * .8 * i / 6, .2, .012); c.fillStyle = '#c23b2c'; c.beginPath(); c.ellipse(x, h * .8, .115, .15, 0, 0, Math.PI); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x - .02, h * .8 + .05, .085, .1, 0, .2, Math.PI - .1); c.fill(); }
    rect(c, '#f4ead7', -.24, 0, .52, .4); rect(c, '#d9c9ac', .28, 0, .66, .34);
    poly(c, '#f4ead7', [-.24, .4], [.28, .4], [.2, .6], [.02, .72], [-.16, .6]);
    poly(c, '#b93527', [.02, .77], [.72, .77], [.98, .33], [.34, .33], [.23, .61]); poly(c, '#fff', [.02, .8], [.73, .8], [.86, .57], [.24, .57], [.2, .64]); poly(c, '#d5e4ee', [.24, .57], [.86, .57], [.88, .54], [.25, .54]);
    line(c, '#b93527', .035, [-.29, .37], [-.18, .61], [.02, .75], [.22, .61], [.33, .37]); line(c, '#fff', .026, [-.2, .62], [.02, .78], [.2, .65]);
    rect(c, '#a8382b', -.09, 0, .22, .27); line(c, '#f4ead7', .014, [-.09, 0], [.13, .27]); line(c, '#f4ead7', .014, [.13, 0], [-.09, .27]); rect(c, '#4a5b68', -.04, .43, .12, .11);
    for (let i = 0; i < 4; i++) rect(c, '#4a5b68', .4 + i * .13, .13, .075, .1);
    oval(c, '#ffffff', .1, 0, 1, .035);
  }

  // かやぶきの農家
  function thatch(c) {
    rect(c, '#efe0c2', -.62, 0, 1.24, .34); for (let i = 0; i <= 8; i++) rect(c, '#5c4130', -.62 + i * .152, 0, .026, .34); rect(c, '#5c4130', -.64, .19, 1.28, .024);
    rect(c, '#39291f', -.44, 0, .13, .2); rect(c, '#fbf6e8', .02, .02, .13, .17); rect(c, '#fbf6e8', .17, .02, .13, .17); for (const x of [.02, .17]) { line(c, '#8a6a4c', .009, [x + .065, .02], [x + .065, .19]); line(c, '#8a6a4c', .009, [x, .105], [x + .13, .105]); }
    c.fillStyle = fade(c, .95, .28, '#8a7346', '#b39a5e', '#7b6338'); c.beginPath(); c.moveTo(-.8, .3); c.quadraticCurveTo(-.66, .52, -.44, .9); c.lineTo(.44, .9); c.quadraticCurveTo(.66, .52, .8, .3); c.quadraticCurveTo(0, .25, -.8, .3); c.fill(); c.save(); c.clip();
    const r = rnd(3); for (let i = 0; i < 70; i++) { const x = -.8 + i / 69 * 1.6; line(c, i % 2 ? '#5b482742' : '#e0ca8c42', .009, [x * .58, .92], [x, .26 + r() * .05]); } rect(c, '#00000022', .2, .2, .7, .8); c.restore();
    c.strokeStyle = '#5a4526'; c.lineWidth = .022; c.beginPath(); c.moveTo(-.8, .295); c.quadraticCurveTo(0, .245, .8, .295); c.stroke();
    rect(c, '#6b5533', -.48, .87, .96, .075); for (let i = -4; i <= 4; i++) line(c, '#4a3820', .024, [i * .105 - .035, .85], [i * .105 + .035, .985]);
  }

  // 沖縄の赤瓦の家と石垣
  function redtile(c) {
    rect(c, '#f7f1e2', -.6, .1, 1.2, .38); rect(c, '#5a3d2b', -.38, .1, .3, .3); rect(c, '#5a3d2b', .02, .1, .3, .3); for (const x of [-.6, -.41, -.055, .34, .57]) rect(c, '#8a6040', x, .1, .035, .38);
    c.fillStyle = fade(c, .95, .42, '#d5633c', '#b8472a'); c.beginPath(); c.moveTo(-.86, .45); c.quadraticCurveTo(-.55, .58, -.36, .88); c.lineTo(.36, .88); c.quadraticCurveTo(.55, .58, .86, .45); c.closePath(); c.fill(); c.save(); c.clip();
    for (let i = -13; i <= 13; i++) { c.strokeStyle = '#f6e6d2b5'; c.lineWidth = .012; c.beginPath(); c.moveTo(i / 13 * .36, .9); c.quadraticCurveTo(i / 13 * .55, .58, i / 13 * .88, .43); c.stroke(); } rect(c, '#0000001f', .15, .4, .8, .6); c.restore();
    line(c, '#fbf3e4', .035, [-.38, .885], [.38, .885]); for (const s of [-1, 1]) { c.strokeStyle = '#fbf3e4'; c.lineWidth = .026; c.beginPath(); c.moveTo(s * .36, .88); c.quadraticCurveTo(s * .55, .58, s * .86, .45); c.stroke(); } rect(c, '#8f3a22', -.86, .43, 1.72, .025);
    oval(c, '#c65a33', 0, .95, .045, .04); oval(c, '#c65a33', .035, .995, .032); poly(c, '#c65a33', [-.05, .9], [.055, .9], [.05, .97], [-.04, .97]); // シーサー
    const r = rnd(9); for (let row = 0; row < 3; row++) for (let i = 0; i < 17; i++) { const x = -1.08 + i * .128 + (row % 2) * .06; oval(c, ['#b9b2a1', '#cfc8b6', '#a59e8e'][Math.floor(r() * 3)], x, .035 + row * .062, .074, .042); }
    for (const [x, y] of [[-.95, .24], [-.86, .27], [.84, .25], [.93, .22], [.78, .22]]) { oval(c, '#2f8a48', x, y, .08, .05); oval(c, '#e8375c', x + .02, y + .02, .026); oval(c, '#e8375c', x - .04, y - .005, .022); }
  }

  // ---- 木 ----
  const crown = (c, col, blobs, seed) => { // 葉のかたまり。ふちに小さな房を並べ、影、地の色、日なたの順に重ねる
    const r = rnd(seed), puff = (x, y, a, k, fill) => { oval(c, fill, x, y, a * k * .84, a * k * .8); for (let i = 0; i < 11; i++) { const t = i / 11 * 6.283 + r() * .3; oval(c, fill, x + Math.cos(t) * a * k * .74, y + Math.sin(t) * a * k * .7, a * k * (.24 + r() * .08)); } };
    for (const [x, y, a] of blobs) puff(x + .012, y - .026, a, 1, dark(col, .36));
    for (const [x, y, a] of blobs) { puff(x, y, a, .94, dark(col, .1)); puff(x - a * .1, y + a * .14, a, .72, col); for (let i = 0; i < 9; i++) { const t = r() * 6.283, d = a * .5 * r(); oval(c, i % 3 ? light(col, .2) : light(col, .34), x - a * .2 + Math.cos(t) * d, y + a * .3 + Math.sin(t) * d * .8, a * (.1 + r() * .07), a * .085); } }
  };
  const trunk = (c, h, w, col = '#5f4433') => { poly(c, col, [-w * 1.5, 0], [w * 1.5, 0], [w * .7, h], [-w * .7, h]); poly(c, dark(col, .3), [w * .2, 0], [w * 1.5, 0], [w * .7, h], [w * .1, h]); };
  const branch = (c, h, col = '#5f4433') => { for (const s of [-1, 1]) line(c, col, .022, [0, h], [s * .13, h + .16]); };
  const TREES = {
    fir(c, s, v) { trunk(c, .2, .022); const n = 7, r = rnd(31 + v); for (let i = 0; i < n; i++) { const t = i / n, y = .11 + t * .72, w = (.27 - t * .215) * (1 + (r() - .5) * .14), h = .24 - t * .07, p = [], q = []; for (let j = 0; j <= 8; j++) { const x = -w + w * 2 * j / 8; p.push([x, y + (j % 2 ? .022 : 0) + Math.abs(x) * -.09]); } for (let j = 4; j <= 8; j++) q.push(p[j]);
      poly(c, light(s.leaf, t * .1), ...p, [0, y + h]); poly(c, '#0000002e', ...q, [0, y + h]);
      if (s.snow) { poly(c, '#ffffff', [-w * .74, y + .05], [-w * .5, y + .035], [-w * .3, y + .07], [-w * .06, y + .045], [w * .16, y + .08], [w * .36, y + .055], [w * .5, y + .075], [0, y + h]); poly(c, '#c4d8e6', [0, y + .06], [w * .16, y + .08], [w * .36, y + .055], [w * .5, y + .075], [0, y + h]); } } },
    round(c, s, v) { trunk(c, .42, .026); branch(c, .36); const f = v % 2 ? -1 : 1; crown(c, s.leaf, [[-.17 * f, .47, .13], [.18 * f, .5, .135], [0, .5, .15], [-.13 * f, .64, .15], [.13 * f, .67, .145], [0, .8, .15]], 41 + v);
      if (s.fruit) { const r = rnd(5 + v); for (let i = 0; i < 17; i++) { const t = r() * 7, d = r() ** .6, x = Math.cos(t) * .23 * d, y = .64 + Math.sin(t) * .22 * d; oval(c, dark(s.fruit, .25), x + .004, y - .005, .025); oval(c, s.fruit, x, y, .023); oval(c, light(s.fruit, .5), x - .007, y + .008, .007); } } },
    ginkgo(c, s, v) { trunk(c, .4, .024, '#6b5847'); branch(c, .3, '#6b5847'); const f = v % 2 ? -1 : 1; crown(c, s.leaf, [[-.15 * f, .37, .1], [.16 * f, .4, .105], [0, .4, .12], [-.12 * f, .52, .12], [.12 * f, .55, .115], [-.05 * f, .67, .115], [.06 * f, .73, .1], [0, .85, .075], [0, .92, .045]], 61 + v, 1); const r = rnd(80 + v); for (let i = 0; i < 16; i++) oval(c, dark(s.leaf, .06), -.3 + r() * .6, .006 + r() * .012, .014, .007); },
    maple(c, s, v) { const f = v % 2 ? -1 : 1, w = '#4d342b'; trunk(c, .3, .022, w); for (const [x, y] of [[-.24, .56], [.22, .6], [-.08, .72], [.1, .75]]) line(c, w, .018, [0, .26], [x * f * .5, y * .72], [x * f, y]); const L = [s.leaf, '#e8641f', '#b92a1e'];
      crown(c, L[(v + 2) % 3], [[-.27 * f, .5, .09], [.27 * f, .54, .09], [-.02, .52, .1]], 91 + v, 1); crown(c, L[v % 3], [[-.2 * f, .6, .11], [.18 * f, .65, .11], [-.36 * f, .54, .06], [.36 * f, .58, .06]], 95 + v, 1); crown(c, L[(v + 1) % 3], [[-.08 * f, .74, .12], [.09 * f, .8, .1], [0, .88, .07]], 99 + v, 1); const r = rnd(70 + v); for (let i = 0; i < 18; i++) oval(c, L[i % 3], -.32 + r() * .64, .005 + r() * .014, .013, .007); },
    pine(c, s, v) { const f = v % 2 ? -1 : 1, w = '#6a4a38', p = [[0, 0], [.05 * f, .2], [-.05 * f, .4], [.04 * f, .6], [-.01, .84]]; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = w; c.lineWidth = .05; c.beginPath(); smooth(c, p); c.stroke(); c.strokeStyle = dark(w, .35); c.lineWidth = .016; c.beginPath(); smooth(c, p.map(([x, y]) => [x + .016, y])); c.stroke();
      const pads = [[-.23 * f, .42, .19], [.23 * f, .53, .17], [-.16 * f, .64, .17], [.13 * f, .75, .15], [-.02 * f, .87, .13]]; for (const [x, y] of pads) line(c, w, .02, [0, y - .08], [x, y - .01]);
      const r = rnd(12 + v); for (const [x, y, a] of pads) { oval(c, dark(s.leaf, .38), x, y - .012, a, .05); for (let i = 0; i < 6; i++) oval(c, s.leaf, x + (i / 5 - .5) * a * 1.5, y + .018 + Math.sin(i / 5 * Math.PI) * .03, a * .3, .042); for (let i = 0; i < 13; i++) { const q = x + (r() - .5) * a * 1.7, z = y + .03 + r() * .045; line(c, light(s.leaf, .25), .006, [q, z], [q + (r() - .5) * .03, z + .026]); } } },
    palm(c, s, v) { const f = v % 2 ? -1 : 1, top = [.1 * f, .74], w = '#8a6a4b'; const T = t => [(.1 * t * t) * f, .74 * t]; for (let i = 0; i < 24; i++) { const a = T(i / 24), b = T((i + 1) / 24), k = .03 - i * .0006; poly(c, i % 2 ? w : dark(w, .18), [a[0] - k, a[1]], [a[0] + k, a[1]], [b[0] + k * .86, b[1]], [b[0] - k * .86, b[1]]); }
      const leaf = (ang, len, col) => { const dx = Math.cos(ang), up = Math.sin(ang), P = t => [top[0] + dx * len * t, top[1] + up * len * t - .34 * len * t * t * (1.2 + Math.abs(dx))]; c.lineCap = 'round'; for (let i = 1; i <= 17; i++) { const t = i / 17, [x, y] = P(t), l = .12 * Math.sin(Math.PI * (.12 + t * .84)); line(c, i % 2 ? col : dark(col, .13), .013, [x, y], [x + dx * l * .5, y - l * .85]); line(c, light(col, .14), .011, [x, y], [x + dx * l * .85, y + l * .22 - .01]); } c.strokeStyle = light(col, .3); c.lineWidth = .008; c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(...P(i / 12)); c.stroke(); };
      for (const a of [2.95, .2, 2.5, .62]) leaf(a, .4, dark(s.leaf, .28)); for (const a of [3.3, -.14, 2.1, 1.08, 2.75, .4]) leaf(a, .37 + (a * 10 % 3) * .015, s.leaf); for (const x of [-.026, .024, 0]) oval(c, x ? '#7a5230' : '#94663c', top[0] + x, top[1] - .025, .023); },
    // 刈った稲を杭に積んで干したもの
    sheaf(c) { const r = rnd(17); rect(c, '#6b4a31', -.012, 0, .024, .66); for (let i = 0; i < 6; i++) { const y = .05 + i * .092, w = .17 - i * .013; poly(c, dark('#d9a83a', .2), [-w * 1.05, y - .035], [w * 1.05, y - .035], [w * .62, y + .1], [-w * .62, y + .1]); for (let j = 0; j < 15; j++) { const x = (j / 14 - .5) * 2; line(c, ['#e8c25a', '#cf9b2f', '#f2d47c'][Math.floor(r() * 3)], .014, [x * w * .6, y + .1], [x * w * 1.04, y - .04 + r() * .02]); } } },
  };
  return {
    pagoda: {draw: pagoda, w: .5, h: 1.01}, torii: {draw: torii, w: 1.6, h: 1.03}, fuji: {draw: fuji, w: 4.9, h: 1.01}, sakurajima: {draw: sakurajima, w: 5.6, h: 1.02},
    snowpeaks: {draw: snowpeaks, w: 6, h: 1.01}, farm: {draw: farm, w: 2.2, h: 1}, thatch: {draw: thatch, w: 1.7, h: 1.02}, redtile: {draw: redtile, w: 2.4, h: 1.05}, trees: TREES,
  };
})();
