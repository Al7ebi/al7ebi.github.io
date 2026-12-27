import asyncio,json
from playwright.async_api import async_playwright
JS='''async()=>{const {B}=await import('./boards.js');const {mazeGeo}=await import('./geom.js');const out=[];
const X={N:v=>String(v),ar:1,off:()=>false,pre(){},chg(){}};
const PT=[];{let z=12345;const r=()=>(z=(z*1103515245+12345)%2147483648)/2147483648;for(let i=0;i<900;i++)PT.push([1+r()*98,1+r()*98])}
const INV={mx:(x,y)=>[100-x,y],my:(x,y)=>[x,100-y],r90:(x,y)=>[y,100-x],r180:(x,y)=>[100-x,100-y],r270:(x,y)=>[100-y,x]};
const samp=(v,f)=>{const ps=[...v.querySelectorAll('.rg')],hh=v.viewBox.baseVal.height-4;return PT.map(([x,y])=>{y=y*hh/100;if(f)[x,y]=f(x,y);let c='-';for(const p of ps){const m=p.parentNode.transform.baseVal.consolidate();let q=new DOMPoint(x,y);if(m)q=q.matrixTransform(DOMMatrix.fromMatrix(m.matrix).inverse());if(p.isPointInFill(q))c=p.style.fill||'w'}return c})};
const FO={v:(x,y)=>[Math.min(x,100-x),y],'+':(x,y)=>[Math.min(x,100-x),Math.min(y,100-y)],o:(x,y)=>{for(let k=0;k<4&&!(x<50&&y<50);k++)[x,y]=[y,100-x];return[x,y]}};
const segs=(v,sel)=>[...v.querySelectorAll(sel)].map(e=>e.getAttribute('d').match(/-?[\\d.]+/g).map(Number));
for(const s of ['paint','dots','lines','nums','letters','mazes','memory','logic','cubes']){const d=await (await fetch('data/'+s+'.json',{cache:'no-store'})).json();
for(let l=0;l<3;l++)for(let i=0;i<50;i++){const q=d[l][i];for(const L of q.L?['ar','en']:['']){const p=L?q[L]:q;const b=B[p.b](p,X);const h=document.createElement('div');h.style.width='300px';document.body.append(h);if(b.model)h.append(b.model);h.append(b.target);b.solve();const r={s,l,i,k:q.k,L};
const ms=b.model?(b.model.tagName==='svg'?[b.model]:[...b.model.querySelectorAll('svg')]):[];
if(p.b==='paint'&&!p.txt&&p.g.t!=='m'){r.t=samp(b.target);r.m=ms.map(v=>samp(v,INV[p.tf]));const fx=b.get();if(p.fix){b.set(p.fix);r.f=samp(b.target);r.ff=samp(b.target,FO[p.ax]);b.set(fx)}}
if(p.b==='dots'){r.t=segs(b.target,'.sg.me,.sg.fx');r.tf=segs(b.target,'.sg.fx');r.m=ms.map(v=>segs(v,'.sg'))}
if(p.deco?.t==='thr'){r.th=segs(b.target,'.thr').map((d,z)=>d);r.top=[...b.target.querySelectorAll('circle')].map((c,z)=>[+c.getAttribute('cx'),c.nextSibling.textContent]);r.bot=[...b.target.querySelectorAll('[data-i]')].map(g=>[+g.querySelector('rect').getAttribute('x'),g.textContent])}
if(p.b==='path'&&!p.open){const G=mazeGeo(p.m),w=b.target.querySelector('.wall').getAttribute('d'),k=40,c=new OffscreenCanvas(Math.ceil(G.W*k)+4,Math.ceil(G.H*k)+4),x=c.getContext('2d');x.scale(k,k);x.lineWidth=.08;x.stroke(new Path2D(w));const im=x.getImageData(0,0,c.width,c.height),dark=(a,b)=>{for(let t=0;t<=1;t+=.02){const u=Math.round((a[0]+(b[0]-a[0])*t)*k),v=Math.round((a[1]+(b[1]-a[1])*t)*k);if(im.data[(v*c.width+u)*4+3]>100)return 1}return 0};
r.open=[];G.nb.forEach((n,a)=>n.forEach(z=>{if(z>a&&!dark(G.c[a],G.c[z]))r.open.push([a,z])}));r.n=G.c.length}
if(p.deco?.t==='code'){}
out.push(r);h.remove()}}}return out}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); pg.set_default_timeout(0)
    await pg.goto('http://localhost:8123/lammah/'); r=await pg.evaluate(JS); json.dump(r,open('/tmp/v/dump.json','w')); print(len(r))
    # صور الخيارات
    import hashlib; D='/home/claude/al7ebi.github.io/lammah/data/'; bad=[]
    from PIL import Image,ImageChops; import io
    for s in ('logic','cubes'):
      d=json.load(open(D+s+'.json'))
      for l in range(3):
        for i,q in enumerate(d[l]):
          if q['b']!='pick': continue
          await pg.goto(f'http://localhost:8123/lammah/#/{s}/{l}/{i}'); await pg.wait_for_function(f"document.querySelector('.top p')?.textContent.includes('')&&lammah.cards().length&&document.querySelectorAll('.opt').length=={len(q['opts'])}"); await pg.wait_for_timeout(25)
          im=[Image.open(io.BytesIO(await e.screenshot())).convert('RGB').resize((70,70)).crop((6,6,64,64)) for e in await pg.query_selector_all('.opt svg')]
          for a in range(len(im)):
            for c in range(a):
              m=sum(ImageChops.difference(im[a],im[c]).histogram()[60:])
              if m<12: bad.append((s,l+1,i+1,q['k'],a,c,m))
    print('خيارات متشابهة',bad)
    await b.close()
asyncio.run(main())
