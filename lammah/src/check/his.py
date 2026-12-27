import asyncio,sys
from playwright.async_api import async_playwright
U='http://localhost:8123/lammah/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2); pg=await c.new_page(); pg.on('pageerror',lambda e:print('ERR',e))
    await pg.goto(U+'#/paint/0/0'); await pg.wait_for_selector('.card')
    async def tap(fx,fy,name):
      await pg.locator(f'.sw[aria-label="{name}"]').tap(); bb=await pg.locator('.tgt svg').bounding_box(); await pg.touchscreen.tap(bb['x']+bb['width']*fx,bb['y']+bb['height']*fy)
    O,R='برتقالي','أحمر'
    E=[(.04,.04),(.25,.25)]
    async def cell(x,y,bg,mid):
      if bg: await tap(.04+x*.5,.04+y*.5,bg)
      if mid: await tap(.25+x*.5,.25+y*.5,mid)
    # لوحة صورته
    await cell(0,0,O,O);await cell(1,0,O,None);await cell(0,1,R,R);await cell(1,1,O,O)
    await pg.locator('.act .btn').tap(); print('مثل صورته:',await pg.inner_text('.say'))
    await pg.reload(); await pg.wait_for_selector('.card')
    st=lambda: pg.evaluate("lammah.cards()[0].b.get()"); print('محفوظ',await st())
    # يعيد تلوين كل الخانات بالحل الصح فوق القديم
    er='ممحاة' if await pg.locator('.sw.er').count() else None
    await cell(0,0,R,R);await cell(1,0,O,O);await cell(0,1,O,O);await cell(1,1,O,er)
    print('بعد',await st()); await pg.locator('.act .btn').tap(); print('الحل فوق القديم:',await pg.inner_text('.say')); await pg.screenshot(path='/tmp/v/h.png',full_page=True)
    if await pg.locator('button.cue').count():
      await pg.locator('button.cue').tap(); await pg.wait_for_timeout(1300); await pg.screenshot(path='/tmp/v/h2.png',full_page=True)
    await b.close()
asyncio.run(main())
