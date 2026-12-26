"""يستبدل المكرر داخل levels.js في مكانه، ويترك بقية اللوحات كما هي حتى لا يضيع تلوينها. من جذر المستودع: python3 alwan-src/dedupe.py"""
import json, re, threading, http.server
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
    def do_GET(s):
        if s.path == '/_b':
            s.send_response(200); s.send_header('content-type', 'text/html'); s.end_headers()
            s.wfile.write(b"<script type=module>import * as A from '/alwan/art.js';import {LEVELS} from '/alwan/levels.js';window.A=A;window.L=LEVELS</script>")
        else: super().do_GET()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8199), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = r"""async()=>{
const GEO=['mandala','kaleido','star'],isG=s=>GEO.includes(s),NEAR=9;
const pic=e=>{const g=A.make(...e.slice(0,3)),c=document.createElement('canvas');c.width=96;c.height=120;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,96,120);x.scale(.096,.096);A.paint(x,g,()=>'#fff',{lw:1.6});const d=x.getImageData(0,0,96,120).data,a=new Uint8Array(96*120);for(let j=0;j<a.length;j++)a[j]=d[j*4+1];return a};
const diff=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=Math.abs(a[i]-b[i]);return s/a.length};
const cross=(a,b,st)=>a==='a0'&&b==='m0'&&A.SCENES.indexOf(st)>=22; // مشاهد الدفعة الثانية: لا تتكرر بين المتوسط والمتقدم
const rep=[],log=[],use={};let sd=50000;
const run=(slots,scopeOf)=>{ // slots: [id, مصفوفة, موضع, مجموعة]
  const P=slots.map(s=>pic(s[1][s[2]])),bad=[];
  slots.forEach((s,i)=>{const e=s[1][s[2]];let dup=false;for(let j=0;j<i&&!dup;j++){if(bad.includes(j))continue;const f=slots[j][1][slots[j][2]];if(f[0]!==e[0])continue;if(!isG(e[0])&&(slots[j][3]===s[3]||cross(s[3],slots[j][3],e[0])))dup=true;else if(diff(P[i],P[j])<NEAR)dup=true}if(dup)bad.push(i)});
  for(const i of bad){const [id,arr,k,set]=slots[i],old=arr[k],T=old[3],q0={b:[0,.24],m:[.26,.6],a:[.62,1],r:[0,1]}[id[0]];
    const inSet=new Set(slots.filter((s,j)=>s[3]===set&&j!==i&&!(bad.includes(j)&&!slots[j].ok)).map(s=>s[1][s[2]][0]));
    slots.forEach(s=>{const t=s[1][s[2]][0];if(cross(set,s[3],t))inSet.add(t)});const cand=isG(old[0])?GEO.concat(A.SCENES.slice(-16).filter(s=>!inSet.has(s))):A.SCENES.filter(s=>!inSet.has(s));
    const rank=s=>(use[s]||0)*2+(A.SCENES.indexOf(s)>=22?0:3)+(isG(s)?1:0);cand.sort((a,b)=>rank(a)-rank(b));
    let best=null;
    for(const [ci,st] of cand.concat(isG(old[0])?[]:GEO).entries()){for(let t=0;t<16;t++){const q=+(q0[0]+(q0[1]-q0[0])*((t*7)%16)/15).toFixed(3),seed=sd++,g=A.analyse(A.make(st,seed,q)),au=g.items.filter(x=>x.auto).length;let md=99;g.cols.forEach((a,x)=>g.cols.slice(0,x).forEach(b=>md=Math.min(md,A.dE(a,b))));
        if(au>g.total*.2||md<11||g.cols.length>18||g.cols.length<4)continue;const off=Math.abs(g.total-T)/T,e=[st,seed,q,g.total,g.cols.length,g.name,g.h>1100?1:0],pen=off*100+ci*.8;if(best&&pen>=best.pen)continue;
        const p=pic(e);if(slots.some((s,j)=>j!==i&&s[1][s[2]][0]===st&&diff(P[j],p)<NEAR+1))continue;best={e,p,pen,off}}if(best&&best.off<.05)break}
    if(!best){log.push('FAIL '+id);continue}
    arr[k]=best.e;P[i]=best.p;slots[i].ok=1;use[best.e[0]]=(use[best.e[0]]||0)+1;rep.push(id);log.push(`${id} ${old[5]} ${T} -> ${best.e[5]} ${best.e[3]}`)}
  // تحقق نهائي
  let near=0,same=0;slots.forEach((s,i)=>{for(let j=0;j<i;j++){const a=s[1][s[2]][0];if(slots[j][1][slots[j][2]][0]!==a)continue;if(!isG(a)&&slots[j][3]===s[3])same++;if(diff(P[i],P[j])<NEAR)near++}});log.push(`== بقي: مشهد مكرر بالمستوى ${same}، متشابه ${near}`)};
const sl=(k,a,b)=>L[k].slice(a,b).map((_,i)=>[k+(a+i+1),L[k],a+i,k+a]);
run([...sl('b',0,50),...sl('m',0,50),...sl('a',0,50),...sl('r',0,50)]);for(let s=1;s<5;s++)run(sl('r',s*50,s*50+50));
return{L,rep,log}}"""
with sync_playwright() as p:
    pg = p.chromium.launch().new_page(); pg.set_default_timeout(0); pg.goto('http://127.0.0.1:8199/_b'); pg.wait_for_function('window.L'); o = pg.evaluate(JS)
print('\n'.join(o['log'])); print('replaced', len(o['rep']))
for k in 'bma': print(k, [e[3] for e in o['L'][k]])
old = open('alwan/levels.js').read(); prev = re.search(r'export const REPLACED = (\[.*?\]);', old); rep = sorted(set((json.loads(prev[1]) if prev else []) + o['rep']))
open('alwan/levels.js', 'w').write(old[:old.index('export const LEVELS')] + 'export const LEVELS = {\n' + ',\n'.join(f"  {k}: [\n" + ',\n'.join('    ' + json.dumps(r, ensure_ascii=False) for r in v) + '\n  ]' for k, v in o['L'].items()) + '\n};\n// لوحات استُبدلت: يُمسح تلوينها القديم مرة واحدة\nexport const REPLACED = ' + json.dumps(rep) + ';\n')
