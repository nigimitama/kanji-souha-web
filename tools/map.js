const t=require(process.argv[2]+'/node_modules/topojson-client'),R=process.argv[2]+'/node_modules/world-atlas/';
const fs=require('fs');const w=JSON.parse(fs.readFileSync(R+'countries-50m.json'));
const jp=t.feature(w,w.objects.countries.geometries.find(g=>g.id=='392'));
const k=Math.cos(36*Math.PI/180),P=([a,b])=>[(a-127.5)*k*50,(46-b)*50];
let d='';for(const p of jp.geometry.coordinates){const r=p[0].map(P);const xs=r.map(q=>q[0]),ys=r.map(q=>q[1]);if(Math.max(...ys)>800||(Math.max(...xs)-Math.min(...xs)<5&&Math.max(...ys)-Math.min(...ys)<5))continue;d+='M'+r.map(q=>q.map(v=>v.toFixed(0)).join(' ')).filter((v,i,a)=>v!==a[i-1]).join('L')+'Z'}
// 沖縄本島は位置を離し、大きくして別枠に置く
const main=jp.geometry.coordinates.map(p=>p[0]).filter(r=>r.some(([a,b])=>a>127.5&&a<128.4&&b>26&&b<26.95));
let e='';for(const r of main){const q=r.map(([a,b])=>[(a-127.95)*k*130+660,(26.48-b)*130+700]);e+='M'+q.map(v=>v.map(n=>n.toFixed(0)).join(' ')).filter((v,i,a)=>v!==a[i-1]).join('L')+'Z'}
fs.writeFileSync(__dirname+'/../map.js','// 地図の輪郭: Natural Earth(パブリックドメイン)から作成\nconst JAPAN = "'+d+'";\nconst OKINAWA = "'+e+'";\n');
console.log(d.length,e);
