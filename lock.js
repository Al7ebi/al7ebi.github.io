// قفل الأقسام برقم سري. يُضاف في أول <head> لكل تطبيق داخل قسم مقفول:  <script src="/lock.js"></script>
// قفل عادي يمنع الدخول من الرابط، وليس تشفيراً: ملفات الموقع مكشوفة على GitHub، فلا تضع خلفه معلومات حساسة.
// الرقم نفسه غير مكتوب هنا، بل بصمته فقط. code فارغ = لا يوجد قفل
window.HUB_LOCK=(()=>{
const C=Object.assign({sections:['مهام'],code:'4-f9239e018a36-6e47963ca1ac20ce8f8994cb82d8d1d6'},window.HUB_LOCK_CFG||{}),K='hub-open',T='hub-tries';
const ls={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
const store=C.store||ls,ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const print=async(pin,salt)=>{const e=new TextEncoder,k=await crypto.subtle.importKey('raw',e.encode(pin),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode(salt),iterations:300000},k,128))};
// الرمز: عدد الخانات، ثم ملح عشوائي، ثم البصمة
const make=async pin=>{const s=hex(crypto.getRandomValues(new Uint8Array(6)));return pin.length+'-'+s+'-'+await print(pin,s)};
const locked=()=>!!C.code&&store.get(K)!==C.code,I=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const LOCK='<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3M12 14.500v2"/>';
const CSS=`:host{all:initial;position:fixed;inset:0;z-index:2147483600;direction:rtl}*{box-sizing:border-box}
#p{outline:0;position:absolute;inset:0;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:22px;padding:max(20px,env(safe-area-inset-top)) 20px max(20px,env(safe-area-inset-bottom));color:#fff;font-family:Readex,"Readex Pro",Plex,system-ui,sans-serif;text-align:center;background:radial-gradient(90% 38% at 0 18%,#38c6e8a6,transparent),radial-gradient(90% 45% at 100% 82%,#7d3fd699,transparent),linear-gradient(168deg,#2b3f9e 0,#6351c0 24%,#a5488f 52%,#b9455f 76%,#bd5a33 100%)}
.i{width:68px;height:68px;border-radius:22px;display:grid;place-items:center;background:#ffffff30;border:1px solid #ffffff6b}svg{width:34px;height:34px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
h1{font-size:25px;font-weight:600;line-height:1.4;margin:0}p{font-size:16px;line-height:1.5;margin:4px 0 0;min-height:24px}#d{display:flex;gap:16px;direction:ltr;height:18px}#d i{width:16px;height:16px;border-radius:50%;border:2px solid #fff}#d .f{background:#fff}
#k{display:grid;grid-template-columns:repeat(3,76px);gap:14px 20px;direction:ltr}button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#k button{width:76px;height:76px;border-radius:50%;font-size:31px;background:#ffffff2e;border:1px solid #ffffff59}#k button:active{background:#ffffff73}#k .x{background:none;border:0;font-size:17px}#k svg{width:29px;height:29px}button:focus-visible{outline:3px solid #fff;outline-offset:3px}#p[aria-busy=true] #k{opacity:.5;pointer-events:none}
.s{animation:s .4s}@keyframes s{20%,60%{transform:translateX(-9px)}40%,80%{transform:translateX(9px)}}@media(prefers-reduced-motion:reduce){.s{animation:none}}@media(max-height:640px){#p{gap:13px}#k{gap:8px 20px}#k button{height:60px;width:60px;justify-self:center}.i{display:none}}`;
// o: title, text, len, back(), done(pin) يعيد نص خطأ أو '' عند القبول
const pad=o=>{const h=document.createElement('div'),r=h.attachShadow({mode:'open'});let v='';
 r.innerHTML=`<style>${CSS}</style><div id="p" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="t"><div class="i">${I(LOCK)}</div><div><h1 id="t"></h1><p id="m" role="status"></p></div><div id="d" aria-hidden="true">${'<i></i>'.repeat(o.len)}</div><div id="k">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}">${ar(n)}</button>`).join('')}<button class="x" id="b">رجوع</button><button data-n="0">٠</button><button class="x" id="e" aria-label="مسح">${I('<path d="M9 5h11v14H9l-6-7zM12.500 9.500l4.500 5M17 9.500l-4.500 5"/>')}</button></div></div>`;
 const q=i=>r.getElementById(i),busy=b=>q('p').setAttribute('aria-busy',String(b)),show=()=>[...q('d').children].forEach((x,i)=>x.className=i<v.length?'f':'');
 q('t').textContent=o.title;q('m').textContent=o.text;
 const off=()=>{removeEventListener('keydown',key,true);h.remove()},on=()=>q('p').getAttribute('aria-busy')==='true';
 const put=async n=>{if(on()||v.length>=o.len)return;v+=n;show();if(v.length<o.len)return;busy(true);let bad='';try{bad=await o.done(v)}catch{bad='متصفحك ما يدعم القفل. حدّثه وجرّب مرة ثانية.'}v='';
  if(!bad){off();return}show();busy(false);q('m').textContent=bad;q('d').className='';void q('d').offsetWidth;q('d').className='s'};
 const del=()=>{if(!on()){v=v.slice(0,-1);show()}},back=()=>{off();o.back?.()};
 const key=e=>{const n='٠١٢٣٤٥٦٧٨٩'.indexOf(e.key);if(/^\d$/.test(e.key)||e.key.length===1&&n>=0)put(n>=0?String(n):e.key);else if(e.key==='Backspace')del();else if(e.key==='Escape')back();else return;e.preventDefault();e.stopPropagation()};
 r.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.dataset.n!=null?put(b.dataset.n):b.id==='e'?del():back()});
 addEventListener('keydown',key,true);document.documentElement.append(h);q('p').focus({preventScroll:true})};
const open=(title,ok,back)=>{const[len,salt,fp]=C.code.split('-');
 pad({title,text:'اكتب الرقم السري',len:+len,back,done:async pin=>{let[n,t]=(store.get(T)||'0,0').split(',').map(Number);const w=Math.ceil((t-Date.now())/1e3);if(w>0)return'محاولات كثيرة. جرّب بعد '+ar(w)+' ثانية';
  if(await print(pin,salt)!==fp){n++;store.set(T,n+','+(n%5?0:Date.now()+3e4));return n%5?'الرقم غير صحيح':'محاولات كثيرة. جرّب بعد ٣٠ ثانية'}
  store.set(T,null);store.set(K,C.code);ok();return''}})};
const api={locked,has:s=>!!C.code&&C.sections.includes(s),open,close:()=>store.set(K,null),pad,make,cfg:C,icon:I(LOCK)};
// صفحة تطبيق داخل قسم مقفول: لا يظهر منها شيء قبل الرقم
if(!C.code||window.HUB_LOCK_CFG||location.pathname==='/')return api;
if(locked()){const s=document.createElement('style');s.textContent='body{display:none!important}';document.documentElement.append(s);
 open((document.title||'هذا القسم')+' مقفول',()=>location.reload(),()=>{location.href='/'})}
addEventListener('pageshow',e=>{if(e.persisted&&locked())location.reload()});return api})();
