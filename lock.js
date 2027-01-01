// قفل تطبيق (apps) أو قسم كامل (sections) برقم سري أو بالبصمة. يُضاف بعد <title> في كل تطبيق مقفول:  <script src="/lock.js"></script>
// قفل عادي يمنع الدخول من الرابط، وليس تشفيراً: ملفات الموقع مكشوفة على GitHub، فلا تضع خلفه معلومات حساسة.
// الرقم نفسه غير مكتوب هنا، بل بصمته فقط. code فارغ = لا يوجد قفل
window.HUB_LOCK=(()=>{
const C=Object.assign({apps:['stocks/'],sections:[],code:'4-f9239e018a36-6e47963ca1ac20ce8f8994cb82d8d1d6'},window.HUB_LOCK_CFG||{}),K='hub-open',T='hub-tries',B='hub-bio';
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
.s{animation:s .4s}@keyframes s{20%,60%{transform:translateX(-9px)}40%,80%{transform:translateX(9px)}}@media(prefers-reduced-motion:reduce){.s{animation:none}}.w{min-height:54px;padding:0 30px;border-radius:99px;background:#fff;color:#1d1740;font-size:17px;font-weight:600;grid-auto-flow:column;gap:10px}.w svg{width:27px;height:27px}.x{min-height:48px;padding:0 18px;font-size:16px}@media(max-height:760px){#p{gap:15px}#k{gap:10px 20px}#k button{height:66px}}@media(max-height:640px){#p{gap:13px}#k{gap:8px 20px}#k button{height:60px;width:60px;justify-self:center}.i{display:none}}`;
// البصمة: مفتاح مرور على هذا الجهاز وحده، مربوط ببصمة الرقم، فإذا تغيّر الرقم تُفعَّل من جديد
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt()),rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const bio=()=>{const[c,i]=(store.get(B)||'').split('|');return c===C.code&&i?i:''},uv=r=>(new Uint8Array(r.response.authenticatorData)[32]&4)>0;
const canBio=async()=>{try{return!!window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()}catch{return false}};
const enroll=async()=>{const r=await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:'تطبيقات الحبي'},user:{id:rnd(16),name:'تطبيقات الحبي',displayName:'تطبيقات الحبي'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},timeout:60000}});store.set(B,C.code+'|'+b64(r.rawId))};
const check=async()=>{const r=await navigator.credentials.get({publicKey:{challenge:rnd(32),allowCredentials:[{type:'public-key',id:un(bio()),transports:['internal']}],userVerification:'required',timeout:60000}});if(!uv(r))throw 0};
const FP='<path d="M6.500 18c1-2 1.500-4 1.500-6.500a4 4 0 0 1 8 0c0 3-.4 5.500-1.300 8M12 11.500c0 3.500-.6 6-2 8.500M4.500 14.500c.4-1 .5-2 .5-3a7 7 0 0 1 11.500-5.400M18.500 8.700c.3.900.5 1.800.5 2.800 0 2-.1 3.700-.5 5.500"/>';
// بعد الرقم الصحيح: نعرض تفعيل البصمة إن كان الجهاز يدعمها
const offer=async()=>{if(C.store||bio()||!await canBio())return;await new Promise(ok=>{const h=document.createElement('div'),r=h.attachShadow({mode:'open'});
 r.innerHTML=`<style>${CSS}</style><div id="p" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="t"><div class="i">${I(FP)}</div><div><h1 id="t">تفتح المرة الجاية بالبصمة؟</h1><p id="m" role="status">بصمة الوجه أو الإصبع حسب جهازك، والرقم يبقى احتياط.</p></div><button class="w" id="y">فعّل البصمة</button><button class="x" id="n">لا، بالرقم فقط</button></div>`;
 const q=i=>r.getElementById(i),off=()=>{h.remove();ok()};q('n').onclick=off;q('y').onclick=async()=>{try{await enroll();off()}catch{q('m').textContent='ما تفعّلت البصمة. جرّب مرة ثانية أو كمّل بالرقم.'}};
 document.documentElement.append(h);q('p').focus({preventScroll:true})})};
// o: title, text, len, back(), done(pin) يعيد نص خطأ أو '' عند القبول
const pad=o=>{const h=document.createElement('div'),r=h.attachShadow({mode:'open'});let v='';
 r.innerHTML=`<style>${CSS}</style><div id="p" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="t"><div class="i">${I(LOCK)}</div><div><h1 id="t"></h1><p id="m" role="status"></p></div><div id="d" aria-hidden="true">${'<i></i>'.repeat(o.len)}</div><div id="k">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}">${ar(n)}</button>`).join('')}<button class="x" id="b">رجوع</button><button data-n="0">٠</button><button class="x" id="e" aria-label="مسح">${I('<path d="M9 5h11v14H9l-6-7zM12.500 9.500l4.500 5M17 9.500l-4.500 5"/>')}</button></div>${o.bio?`<button class="w" id="f">${I(FP)}افتح بالبصمة</button>`:''}</div>`;
 const q=i=>r.getElementById(i),busy=b=>q('p').setAttribute('aria-busy',String(b)),show=()=>[...q('d').children].forEach((x,i)=>x.className=i<v.length?'f':'');
 q('t').textContent=o.title;q('m').textContent=o.text;
 const off=()=>{removeEventListener('keydown',key,true);h.remove()},on=()=>q('p').getAttribute('aria-busy')==='true';
 const put=async n=>{if(on()||v.length>=o.len)return;v+=n;show();if(v.length<o.len)return;busy(true);let bad='';try{bad=await o.done(v)}catch{bad='متصفحك ما يدعم القفل. حدّثه وجرّب مرة ثانية.'}v='';
  if(!bad){off();return}show();busy(false);q('m').textContent=bad;q('d').className='';void q('d').offsetWidth;q('d').className='s'};
 const scan=async quiet=>{if(on())return;busy(true);try{await o.bio();off()}catch{busy(false);if(!quiet)q('m').textContent='ما انفتح بالبصمة. جرّب ثانية أو اكتب الرقم.'}};
 const del=()=>{if(!on()){v=v.slice(0,-1);show()}},back=()=>{off();o.back?.()};
 const key=e=>{const n='٠١٢٣٤٥٦٧٨٩'.indexOf(e.key);if(/^\d$/.test(e.key)||e.key.length===1&&n>=0)put(n>=0?String(n):e.key);else if(e.key==='Backspace')del();else if(e.key==='Escape')back();else return;e.preventDefault();e.stopPropagation()};
 r.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.id==='f'?scan():b.dataset.n!=null?put(b.dataset.n):b.id==='e'?del():back()});
 addEventListener('keydown',key,true);document.documentElement.append(h);q('p').focus({preventScroll:true});if(o.bio&&o.auto)scan(true)};
const open=(title,ok,back,auto)=>{const[len,salt,fp]=C.code.split('-');
 const pass=()=>{store.set(T,null);store.set(K,C.code);ok()};
 pad({title,text:bio()?'بالبصمة أو الرقم السري':'اكتب الرقم السري',len:+len,back,auto,bio:bio()&&(async()=>{await check();pass()}),done:async pin=>{let[n,t]=(store.get(T)||'0,0').split(',').map(Number);const w=Math.ceil((t-Date.now())/1e3);if(w>0)return'محاولات كثيرة. جرّب بعد '+ar(w)+' ثانية';
  if(await print(pin,salt)!==fp){n++;store.set(T,n+','+(n%5?0:Date.now()+3e4));return n%5?'الرقم غير صحيح':'محاولات كثيرة. جرّب بعد ٣٠ ثانية'}
  offer().then(pass);return''}})};
const api={locked,has:s=>!!C.code&&C.sections.includes(s),app:p=>!!C.code&&C.apps.includes(p),open,close:()=>store.set(K,null),pad,make,cfg:C,icon:I(LOCK)};
// صفحة تطبيق مقفول: لا يظهر منها شيء قبل الرقم
if(!C.code||window.HUB_LOCK_CFG||location.pathname==='/')return api;
if(locked()){const s=document.createElement('style');s.textContent='body{display:none!important}';document.documentElement.append(s);
 document.title='تطبيق مقفول';open('التطبيق مقفول',()=>location.reload(),()=>{location.href='/'})}
addEventListener('pageshow',e=>{if(e.persisted&&locked())location.reload()});return api})();
