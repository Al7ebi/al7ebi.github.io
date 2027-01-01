// كبسولة التنقل: رجوع، الرئيسية، تقدم. تُسحب لأي مكان وتنطوي وحدها
// تُضاف لكل تطبيق قبل </body>:  <script src="/nav.js"></script>
// ومع data-hub-only تظهر فقط لمن دخل التطبيق من صفحة «تطبيقات الحبي»
(()=>{
if(window.top!==window)return;
// احتياط: إذا حذف تحديثٌ سطر القفل من صفحة تطبيق مقفول، يُحمَّل من هنا
if(['/stocks/'].some(p=>location.pathname.startsWith(p))&&!window.HUB_LOCK)document.write('<script src="/lock.js"><\/script>');
const hub=location.pathname==='/',ss={get:k=>{try{return sessionStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{sessionStorage.setItem(k,v)}catch{}}};
if(hub)ss.set('nav-hub','1');
const fromHub=!!ss.get('nav-hub'),only=document.currentScript?.hasAttribute('data-hub-only');
// تطبيق مثبّت وحده على الشاشة: لا نخرجه إلى صفحة أخرى
const app=matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true;
if(!fromHub&&(only||app))return;
const file=u=>{try{return new URL(u).pathname}catch{return''}};
if(!hub&&file(ss.get('nav-fwd'))!==location.pathname)ss.set('nav-fwd','');
const go={back(){ss.set('nav-fwd',location.href);if(document.referrer.startsWith(location.origin)&&history.length>1)history.back();else location.href='/'},
 home(){ss.set('nav-fwd',location.href);location.href='/'},
 fwd(){const u=ss.get('nav-fwd');if(u){ss.set('nav-fwd','');location.href=u}},
 can(){const u=ss.get('nav-fwd');return{back:!hub,home:!hub,fwd:!!u&&u!==location.href}}};
const h=document.createElement('div');h.id='hub-nav';const r=h.attachShadow({mode:'open'});
const I=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
r.innerHTML=`<style>:host{all:initial;position:fixed;z-index:2147483000;touch-action:none;direction:rtl}
div{display:flex;padding:3px 5px;border-radius:99px;background:#1b1d2be6;color:#fff;box-shadow:0 0 0 1px #ffffff40,0 8px 20px -6px #000a;transition:opacity .2s}
button{all:unset;box-sizing:border-box;width:46px;height:46px;display:grid;place-items:center;cursor:pointer;border-radius:50%;-webkit-tap-highlight-color:transparent}
button:focus-visible{outline:3px solid #8fb4ff;outline-offset:-3px}button:active{background:#ffffff2e}button:disabled{opacity:.32;cursor:default}
svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
#o{display:none}.s{padding:0;opacity:.85;border-radius:16px 0 0 16px}.s.l{border-radius:0 16px 16px 0}.s #o{width:30px;height:56px;border-radius:inherit}.s svg{width:20px;height:20px}.s.l svg{transform:scaleX(-1)}.s button{display:none}.s #o{display:grid}
@media print{:host{display:none}}</style><div role="group" aria-label="التنقل">
<button id="b" aria-label="رجوع">${I('<path d="M9 5l7 7-7 7"/>')}</button>
<button id="h" aria-label="تطبيقات الحبي">${I('<rect x="4" y="4" width="6.500" height="6.500" rx="2"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="2"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="2"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="2"/>')}</button>
<button id="f" aria-label="تقدم">${I('<path d="M15 5l-7 7 7 7"/>')}</button>
<button id="o" aria-label="إظهار أزرار التنقل">${I('<path d="M15 5l-7 7 7 7"/>')}</button></div>`;
const box=r.querySelector('div'),q=i=>r.getElementById(i);
let pos={side:'right',y:.5};try{pos=JSON.parse(localStorage.getItem('nav-pos'))||pos}catch{}
const place=()=>{const H=innerHeight,m=box.classList.contains('s')?0:12,y=Math.max(60,Math.min(H-88,pos.y*H));h.style.top=y+'px';h.style.left=pos.side==='left'?m+'px':'auto';h.style.right=pos.side==='right'?m+'px':'auto'};
let t;const fold=()=>{box.className='s'+(pos.side==='left'?' l':'');place()},open=()=>{box.className='';place();clearTimeout(t);t=setTimeout(fold,4000)};
const sync=()=>{const c=go.can();q('b').disabled=!c.back;q('h').disabled=!c.home;q('f').disabled=!c.fwd;h.style.display=c.back||c.fwd?'':'none';fold()};
let d=null,moved=false,shut=false;
h.addEventListener('pointerdown',e=>{const b=h.getBoundingClientRect();d={x:e.clientX,y:e.clientY,l:b.left,t:b.top,w:b.width};moved=false;shut=box.classList.contains('s')});
addEventListener('pointermove',e=>{if(!d)return;const x=e.clientX-d.x,y=e.clientY-d.y;if(!moved&&Math.hypot(x,y)<8)return;moved=true;clearTimeout(t);h.style.right='auto';h.style.left=d.l+x+'px';h.style.top=d.t+y+'px'},true);
const up=()=>{if(!d)return;if(moved){const b=h.getBoundingClientRect();pos={side:b.left+b.width/2<innerWidth/2?'left':'right',y:b.top/innerHeight};try{localStorage.setItem('nav-pos',JSON.stringify(pos))}catch{}shut?fold():open()}d=null};
addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
h.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
q('b').onclick=()=>go.back();q('h').onclick=()=>go.home();q('f').onclick=()=>go.fwd();q('o').onclick=open;
addEventListener('resize',place);addEventListener('pageshow',sync);addEventListener('hashchange',sync);
// لمس الكبسولة لا يصل للعبة أو التطبيق تحتها
for(const n of['pointerdown','mousedown','touchstart','click','keydown'])h.addEventListener(n,e=>e.stopPropagation(),{passive:true});
(document.body||document.documentElement).append(h);place();sync();
})();
