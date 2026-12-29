import sys,sqlite3,json,re,tarfile,glob,lzma,os
D=os.path.expanduser('~/work/dl')
sys.path.append(D+'/py')
k=sqlite3.connect(D+'/kj_kanjidb.sqlite')
lv={r[0]:(str(r[1]),str(r[2])) for r in k.execute('select kanji,grade,kanken from kanjidict')}
xz=glob.glob(D+'/jd/**/*.xz',recursive=True)
db=D+'/jam.db'
if xz and not os.path.exists(db): open(db,'wb').write(lzma.open(xz[0]).read())
j=sqlite3.connect(db)
from sudachipy import dictionary
t=dictionary.Dictionary(dict='core').create()
h=lambda s:''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in s)
out=[];d=s=None;n=0;seen=set()
print(sorted(set(v[1] for v in lv.values())))
for l in open('words.txt'):
    l=l.strip()
    if l.startswith('#'): _,d,s=l.split();continue
    w,r,m=l.split(' ',2)
    if w in seen: print('DUP',w)
    seen.add(w)
    rows=j.execute('select k.idseq,r.text,r.id from Kanji k join Kana r on r.idseq=k.idseq where k.text=?',(w,)).fetchall()
    acc=[]
    for q,x,rid in rows:
        rs=[a[0] for a in j.execute('select text from KNR where kid=?',(rid,))] if True else []
        info=[a[0] for a in j.execute('select text from KNI where kid=?',(rid,))]
        re_=[a[0] for a in j.execute('select text from KNR where kid=?',(rid,))]
        if re_ and w not in re_: continue
        x=h(x)
        if any('out-dated' in i or 'obsolete' in i or 'irregular' in i for i in info): 0 and print('  info',w,x,info)
        bad=any('out-dated' in i or 'irregular' in i for i in info) or 'ー' in x or (w,x) in {('梟','さけ'),('贔屓','びし'),('贔屓','ひき'),('左右','とかく'),('歩行','かち'),('蜻蛉','とんぼう'),('饂飩','わんたん'),('一日','つきたち'),('鰻','う'),('蛤','かえる'),('蛤','かわず')}
        if x not in acc and not bad: acc.append(x)
    su=h(''.join(a.reading_form() for a in t.tokenize(w)))
    ks=[(c,)+lv.get(c,('?','?')) for c in w if '一'<=c<='龥']
    flag='' if r in acc else ' !!JMDICT'
    if su!=r: flag+=' ??SUDACHI '+su
    print(d+s,w,r,acc,' '.join('/'.join(x) for x in ks),flag)
    out.append([d,int(s),w,r,[a for a in acc if a!=r],m]);n+=1
print(n)

# words.js を書き出す
EXTRA={'蜻蛉':['かげろう']}
old=re.search(r'^(//.*\n)+',open('../words.js').read())[0]
W=[[*a[:4],a[4]+[y for y in EXTRA.get(a[2],[]) if y not in a[4]],a[5]] for a in out];W.sort(key=lambda a:('emhx'.index(a[0]),a[1]))
open('../words.js','w').write(old+'const WORDS = [\n'+''.join('  '+json.dumps(a,ensure_ascii=False)+',\n' for a in W)+'];\n')
# 漢字の範囲が難易度に合うか
G=lambda c:lv.get(c,('?','?'))
for d,_,w,*_ in W:
    ks=[c for c in w if '一'<=c<='龥']
    k=[G(c)[1] for c in ks]
    ok={'e':all(any(f'({n} grade of primary' in G(c)[0] for n in('1st','2nd','3rd')) for c in ks),
        'm':any(x in('4','3') for x in k) and not any(x in('pre-2','2','pre-1','1') for x in k),
        'h':any(x in('pre-2','2') for x in k) and not any(x in('pre-1','1') for x in k),
        'x':any(x in('pre-1','1') for x in k)}[d]
    if not ok: print('LEVEL',d,w,k)
