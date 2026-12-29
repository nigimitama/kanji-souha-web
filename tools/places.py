# 地名データの照合と places.js の書き出し。引数: posuto(PyPI)の postaldata.db、JMdict/JMnedict のDB(jamdict-data)
import sqlite3,sys,json,re
p=sqlite3.connect(sys.argv[1]);j=sqlite3.connect(sys.argv[2])
PREF={1:['北海道'],2:['青森県','岩手県','宮城県','秋田県','山形県','福島県'],3:['茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県'],4:['新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県'],5:['三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県'],6:['鳥取県','島根県','岡山県','広島県','山口県'],7:['徳島県','香川県','愛媛県','高知県'],8:['福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県'],9:['沖縄県']}
h=lambda s:''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in s)
rows=[json.loads(r[0]) for r in p.execute('select data from postal_data')]
old=set(re.findall(r'^  \["\w", \d, "(.*?)"',open('../words.js').read(),re.M))
out=[];s=0;seen=set()
for l in open('places.txt'):
    l=l.strip()
    if not l: continue
    if l[0]=='#': s=int(l[2:]);continue
    w,r,where,m=l.split(' ',3)
    city=w+'市' if where=='市' else where
    hit=[x for x in rows if x['prefecture'] in PREF[s] and x['city']==city]
    town=[x for x in hit if x['neighborhood'].startswith(w)]
    ck=(where=='市' or w in where)
    src=town if not ck else hit
    kana={h(x['neighborhood_kana'] if not ck else x['city_kana']) for x in src}
    ok=any(r in k for k in kana)
    ne=[h(a[0]) for a in j.execute('select r.text from NEKanji k join NEKana r on r.idseq=k.idseq where k.text=?',(w,))]
    pref={x['prefecture'] for x in hit}
    if s not in(1,9) and pref and not any(m.startswith(x) or m.startswith(x[:-1]+'市') or m.startswith(city[:3]) for x in pref): print('PREF?',w,pref,m)
    if not ok: print('NG' ,w,r,'postal',sorted(kana)[:4],len(hit),'jmnedict',r in ne)
    if w in seen or w in old: print('DUP',w)
    seen.add(w)
    alt=[a for a in {r.replace('づ','ず').replace('ぢ','じ')} if a!=r]
    out.append(['p',s,w,r,alt,m])
open('../places.js','w').write('// 地名の問題: 並びは words.js と同じ。難易度は p=地名\n// 読みと所在地は日本郵便の郵便番号データと照合。説明はこのゲームのための書き下ろし\nconst PLACES = [\n'+''.join('  '+json.dumps(a,ensure_ascii=False)+',\n' for a in out)+'];\n')
from collections import Counter;print(len(out),Counter(a[1] for a in out))
