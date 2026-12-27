import asyncio,json
from playwright.async_api import async_playwright
U='http://localhost:8123/lammah/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={'width':390,'height':844}); pg=await c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); await pg.goto(U); pg.set_default_timeout(0)
    r=await pg.evaluate('''async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),bad=[],mx={};let n=0;
for(const lang of ['ar','en']){lammah.set.lang=lang;for(const s of lang==='en'?['letters']:['paint','dots','lines','nums','letters','mazes','memory','logic','cubes'])for(let l=0;l<3;l++)for(let i=0;i<50;i++)for(const dirty of [0,1]){
localStorage.clear();location.hash='';await w(1);location.hash=`/${s}/${l}/${i}`;let c,k=0;do{await w(3);c=lammah.cards()[0]}while((!c||c===window.__p||!c.el.isConnected)&&k++<400);window.__p=c;
if(c.el.querySelector('.ask')){const o=window.setTimeout;window.setTimeout=(f,t)=>o(f,t/200);await Promise.race([c.run(),new Promise(r=>o(r,4000))]);window.setTimeout=o}
c.b.clean?.();
if(dirty){ // حالة غلط: نص الحل مع تخريب
 const e=JSON.parse(JSON.stringify(c.b.get()));c.b.solve();let g=JSON.parse(JSON.stringify(c.b.get()));
 if(Array.isArray(g)&&g.length>2&&typeof g[0]!=='object'&&['paint'].includes(s)&&g.length===e.length){const pal=[...new Set(g.filter(v=>v>=0))];g=g.map((v,j)=>e[j]===v&&e[j]>=0?v:pal[j%pal.length])}else g=e;
 c.b.set(g)}
const t=c.el.querySelector('.tip');if(t.hidden||t.offsetWidth===0){bad.push([s,l+1,i+1,'الزر مخفي']);continue}
if(document.documentElement.scrollWidth>390)bad.push([s,l+1,i+1,'عرض']);
let h=0,txt='';while(!c.b.check().ok&&h<250&&!t.hidden){t.click();h++;if(!c.win()&&!c.el.querySelector('.say').textContent)bad.push([s,l+1,i+1,'بدون نص'])}
if(!c.b.check().ok)bad.push([s,l+1,i+1,'ما وصل للحل',h]);const nm=c.el.querySelector('h2').textContent;mx[nm]=[Math.min(mx[nm]?.[0]??999,h),Math.max(mx[nm]?.[1]??0,h)];
if(!c.win())c.el.querySelector('.act .btn').click();if(!c.win())bad.push([s,l+1,i+1,'ما انقبل']);n++}}
return [n,bad.length,bad.slice(0,15),mx]}''')
    print(r[0],r[1],r[2],errs[:3]); print(r[3])
    await pg.evaluate('localStorage.clear()'); D='/home/claude/al7ebi.github.io/lammah/data/'
    k=0
    for s,l,kd,t in [('paint',0,'pturn',2),('nums',1,'algebra',1),('nums',1,'search',1),('logic',1,'matrix',2),('mazes',1,'mrect',2),('mazes',1,'mrobot',1),('lines',0,'threads',1),('lines',1,'flow',2)]:
      e=json.load(open(D+s+'.json'))[l];i=next(i for i,q in enumerate(e) if q['k']==kd);await pg.goto(U+f'?t{k}#/{s}/{l}/{i}');await pg.wait_for_selector('.tip')
      for _ in range(t): await pg.click('.tip')
      await pg.wait_for_timeout(60);
      if k==0: await pg.click('.act .btn');await pg.click('.act .btn');await pg.wait_for_timeout(400)
      await pg.screenshot(path=f'/tmp/v/t{k}.png',full_page=True);k+=1
    await b.close()
asyncio.run(main())
from PIL import Image
S=Image.new('RGB',(1600,1800))
for j in range(8):S.paste(Image.open(f'/tmp/v/t{j}.png').convert('RGB').crop((0,0,390,900)),(j%4*400,j//4*900))
S.save('/tmp/v/t.png')
