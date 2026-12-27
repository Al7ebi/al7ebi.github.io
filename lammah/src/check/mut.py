import asyncio,json
from playwright.async_api import async_playwright
JS='''async()=>{const {B}=await import('./boards.js');let n=0,bad=[];const X={N:v=>String(v),ar:1,off:()=>false,pre(){},chg(){}};
for(const s of ['paint','dots','lines','nums','letters','mazes','memory','logic','cubes']){const d=await (await fetch('data/'+s+'.json')).json();d.forEach((A,l)=>A.forEach((q,i)=>{for(const p of q.L?[q.ar,q.en]:[q]){const b=B[p.b](p,X);b.solve();const g=b.get(),T=[];
if(p.b==='pick')p.opts.forEach((_,j)=>j!==p.ans&&T.push(j));
else if(['paint','cells','fill'].includes(p.b))g.forEach((v,j)=>{if(p.lock?.includes(j)||p.fix?.[j]>0&&p.b==='cells'||(p.b==='fill'&&p.cells[j].a===undefined))return;const h=[...g];
 if(p.b==='paint')h[j]=p.rule?p.fix[j]>=0?h[j]:a2(p,g,j):v===p.pal[0]?-1:p.pal[0];else if(p.b==='cells')h[j]=p.s===3?(v===2?1:2):v?0:1;else h[j]=typeof v==='number'?v+1:'#';if(h[j]!==g[j])T.push(h)});
else if(p.b==='dots')g.forEach((_,j)=>T.push(g.filter((_,z)=>z!==j)));else if(['path','stroke','words','seq','anag','pairs'].includes(p.b)&&g.length>1)T.push(g.slice(0,-1));
for(const h of T){b.set(h);n++;if(b.check().ok)bad.push([s,l+1,i+1,q.k])}}}))}
function a2(p,g,j){return p.adj[j].length?g[p.adj[j][0]]:g[j]}
return [n,bad.length,bad.slice(0,20)]}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2); pg=await c.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); pg.set_default_timeout(0)
    await pg.goto('http://localhost:8123/lammah/'); print('إجابات غلط متعمدة',json.dumps(await pg.evaluate(JS)))
    await pg.goto('http://localhost:8123/lammah/#/lines/0/1'); await pg.wait_for_selector('.card')
    for j,k in enumerate((2,7,5)): await pg.click(f'.tgt [data-i="{j}"]'); await pg.click(f'.keys button:text-is("{"٠١٢٣٤٥٦٧٨٩"[k]}")')
    await pg.click('.act .btn'); print('حل المستخدم',await pg.inner_text('.say')); await pg.screenshot(path='/tmp/v/a.png')
    await pg.goto('http://localhost:8123/lammah/#/lines/0/8'); await pg.wait_for_timeout(300)
    for _ in range(2): await pg.click('.act .btn')
    await pg.click('.act .txt'); await pg.wait_for_timeout(400); await pg.screenshot(path='/tmp/v/b.png')
    await pg.goto('http://localhost:8123/lammah/#/nums/1/28'); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/v/c.png'); await b.close()
asyncio.run(main())
from PIL import Image
S=Image.new('RGB',(1200,866))
for j,f in enumerate('abc'):S.paste(Image.open(f'/tmp/v/{f}.png').convert('RGB').resize((390,844)),(j*400,0))
S.save('/tmp/v/abc.png')
