// ローマ字 → ひらがな。IMEを使わず、打鍵をゲーム側で変換する
const ROMAJI = (() => {
  const t = {a:'あ',i:'い',u:'う',e:'え',o:'お',yi:'い',wu:'う',ye:'いぇ',nn:'ん',"n'":'ん',xn:'ん','-':'ー'};
  const row = (heads, kana) => { for (const h of heads.split(' ')) [...'aiueo'].forEach((v, i) => { if (kana[i] !== '・') t[h + v] ??= kana[i]; }); };
  row('k', 'かきくけこ'); row('c', 'かしくせこ'); row('s', 'さしすせそ'); row('t', 'たちつてと'); row('n', 'なにぬねの');
  row('h', 'はひふへほ'); row('m', 'まみむめも'); row('r', 'らりるれろ'); row('g', 'がぎぐげご'); row('z', 'ざじずぜぞ');
  row('d', 'だぢづでど'); row('b', 'ばびぶべぼ'); row('p', 'ぱぴぷぺぽ'); row('x l', 'ぁぃぅぇぉ');
  Object.assign(t, {ya:'や',yu:'ゆ',yo:'よ',wa:'わ',wo:'を',wi:'うぃ',we:'うぇ',shi:'し',chi:'ち',tsu:'つ',fu:'ふ',ji:'じ',dzu:'づ',
    xya:'ゃ',xyu:'ゅ',xyo:'ょ',lya:'ゃ',lyu:'ゅ',lyo:'ょ',xtu:'っ',ltu:'っ',xtsu:'っ',ltsu:'っ',fa:'ふぁ',fi:'ふぃ',fe:'ふぇ',fo:'ふぉ',
    va:'ゔぁ',vi:'ゔぃ',vu:'ゔ',ve:'ゔぇ',vo:'ゔぉ',thi:'てぃ',dhi:'でぃ'});
  const small = {a:'ゃ',i:'ぃ',u:'ゅ',e:'ぇ',o:'ょ'};
  const yo = (heads, k, bare) => { for (const h of heads.split(' ')) for (const v in small) if (!(bare && v === 'i')) t[h + v] = k + small[v]; };
  yo('ky', 'き'); yo('sy', 'し'); yo('ty cy', 'ち'); yo('ny', 'に'); yo('hy', 'ひ'); yo('my', 'み'); yo('ry', 'り'); yo('gy', 'ぎ');
  yo('zy jy', 'じ'); yo('dy', 'ぢ'); yo('by', 'び'); yo('py', 'ぴ'); yo('sh', 'し', true); yo('ch', 'ち', true); yo('j', 'じ', true);
  return t;
})();

// nn の後に母音やyが続くとき、strict は「ん+あ」、そうでなければ「ん+な」と読む
function toKana(raw, strict) {
  const units = [];
  let i = 0;
  while (i < raw.length) {
    const c = raw[i], rest = raw.slice(i);
    if (/[ぁ-ゖー]/.test(c)) { units.push([c, 1]); i++; continue; }
    if (!strict && /^nn[aiueoy]/.test(rest)) { units.push(['ん', 1]); i++; continue; }
    if (/^([b-df-hj-mp-tv-z])\1/.test(rest) || /^tch/.test(rest)) { units.push(['っ', 1]); i++; continue; }
    let hit = 0;
    for (let n = 4; n; n--) { const k = rest.slice(0, n); if (k.length === n && ROMAJI[k]) { units.push([ROMAJI[k], n]); i += n; hit = 1; break; } }
    if (hit) continue;
    if (/^n[^aiueoyn']/.test(rest)) { units.push(['ん', 1]); i++; continue; }
    if (Object.keys(ROMAJI).some(k => k.startsWith(rest)) || rest.length < 2) break;
    i++; units.push(['', 1]);
  }
  return {kana: units.map(u => u[0]).join(''), rest: raw.slice(i), units};
}
const finish = r => r.kana + (r.rest === 'n' ? 'ん' : r.rest);
