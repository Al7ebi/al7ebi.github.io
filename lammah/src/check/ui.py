import asyncio,json
from playwright.async_api import async_playwright
D='/home/claude/al7ebi.github.io/lammah/data/';U='http://localhost:8123/lammah/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=1); pg=await c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U)
    # كل بطاقة: حل + ضغط زر تحقّق الحقيقي + التأكد من تسجيل التقدم
    r=await pg.evaluate('''async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),bad=[];let n=0;
for(const lang of ['ar','en']){lammah.set.lang=lang;for(const s of lang==='en'?['letters']:['paint','dots','lines','nums','letters','mazes','memory','logic','cubes'])for(let l=0;l<3;l++)for(let i=0;i<50;i++){
location.hash=`/${s}/${l}/${i}`;let c,k=0;const want=`${s}${l}${i}${lang}`;await w(4);do{await w(3);c=lammah.cards()[0]}while((!c||c===window.__p||!c.el.isConnected)&&k++<400);window.__p=c;
if(document.documentElement.scrollWidth>390)bad.push([s,l+1,i+1,'عرض زايد']);
const ask=c.el.querySelector('.ask');if(ask){const o=window.setTimeout;window.setTimeout=(f,t)=>o(f,t/200);await Promise.race([c.run(),new Promise(r=>o(r,4000))]);window.setTimeout=o}
const btn=c.el.querySelector('.act .btn');if(!btn.hidden){btn.click();if(c.win())bad.push([s,l+1,i+1,'قبل لوح فاضي'])}
c.b.solve();if(!btn.hidden){btn.click();if(!c.win())bad.push([s,l+1,i+1,'الزر رفض الصح'])}else if(!c.b.check().ok)bad.push([s,l+1,i+1,'x']);n++}}
return [n,bad]}''')
    print('من الشاشة',r[0],r[1][:20],'أخطاء برمجية',errs[:3])
    d=json.load(open(D+'paint.json'))
    f=[(l,i) for l in range(3) for i,q in enumerate(d[l]) if q['k']=='pturn' and q['g'].get('h')==1 and all(t[0]==5 for t in q['g']['c'])]; print(f,[ (d[l][i]['m'],d[l][i]['tf'],d[l][i]['pal']) for l,i in f])
    await c.clear_cookies(); await pg.evaluate('localStorage.clear()')
    im=[]
    for l,i in f:
      q=d[l][i]
      if sorted(q['pal'])!=[0,2]:continue
      for mode in('copy','right'):
        await pg.evaluate('localStorage.clear()');await pg.goto(U+f'?{mode}{l}{i}#/paint/{l}/{i}');await pg.wait_for_selector('.card');cur=None
        async def paint(fx,fy,col):
          await pg.click(f'.sw:nth-child({q["pal"].index(col)+1})');bb=await pg.locator('.tgt svg').bounding_box();await pg.mouse.click(bb['x']+bb['width']*fx,bb['y']+bb['height']*fy)
        TL,TR,BL,BR=('OO','OW','RR','OO')
        if mode=='right':TL,TR,BL,BR=BL,TL,BR,TR
        for (x,y),v in {(0,0):TL,(1,0):TR,(0,1):BL,(1,1):BR}.items():
          m={'O':2,'R':0}
          if v[0] in m:await paint(.04+x*.5,.04+y*.5,m[v[0]])
          if v[1] in m:await paint(.25+x*.5,.25+y*.5,m[v[1]])
        await pg.click('.act .btn');print(l+1,i+1,mode,await pg.inner_text('.say'));await pg.wait_for_timeout(350);await pg.screenshot(path=f'/tmp/v/{mode}.png',full_page=True)
    k=0
    for s,kd in(('dots','dturn'),('dots','cmir')):
      e=json.load(open(D+s+'.json'))[1];i=next(i for i,q in enumerate(e) if q['k']==kd);await pg.goto(U+f'?z#/{s}/1/{i}');await pg.wait_for_timeout(300);k+=1;await pg.screenshot(path=f'/tmp/v/z{k}.png',full_page=True)
    await b.close()
asyncio.run(main())
from PIL import Image
S=Image.new('RGB',(1600,900))
for j,f in enumerate(['copy','right','z1','z2']):S.paste(Image.open(f'/tmp/v/{f}.png').convert('RGB'),(j*400,0))
S.save('/tmp/v/t.png')
