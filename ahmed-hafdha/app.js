AYAT.baqarah=[AYAT.b285+' ۝٢٨٥',AYAT.b286+' ۝٢٨٦'];
const $=i=>document.getElementById(i),ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k,d){try{const v=localStorage.getItem('ahlib:'+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('ahlib:'+k,JSON.stringify(v))}catch{}}};
const TZ='Asia/Riyadh',DAY=864e5;
const kd=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ}).format(d); // اليوم بتوقيت السعودية
const framed=(()=>{try{return window.top!==window}catch{return true}})();
let toastT;function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,2600)}

/* ---------- الأدعية ---------- */
const PR={d:['هُمَا','هِمَا'],m:['هُ','هِ'],f:['هَا','هَا']};
function dua(i,w){const x=DUAS[i];return x.t.replace(/\{([^{}|]+)\|([^{}|]+)\|([^{}|]+)\}/g,(_,d,m,f)=>({d,m,f})[w]).replace(/\{H\}/g,PR[w][0]).replace(/\{h\}/g,PR[w][1]).replace('{N}',NAMES[w])}
let who='d',homeDua=Math.floor(Date.parse(kd())/DAY)%DUAS.length;
function drawHomeDua(){$('hd-text').textContent=dua(homeDua,'d');$('hd-src').textContent=DUAS[homeDua].s}
function drawDuas(){
  for(const b of $('who').children)b.setAttribute('aria-pressed',b.dataset.w===who);
  $('duas').innerHTML=DUAS.map((x,i)=>`<li><p class="nas">${esc(dua(i,who))}</p><div class="foot"><small>${esc(x.s)}</small><span><button class="lite" data-copy="${i}">نسخ</button><button class="lite" data-img="${i}">صورة</button></span></div></li>`).join('');
  $('qduas').innerHTML=QDUAS.map(([k,s],i)=>`<li><p class="qr">${esc(AYAT[k])}</p><div class="foot"><small>${s}</small><span><button class="lite" data-qcopy="${i}">نسخ</button></span></div></li>`).join('')}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('نُسخ')}catch{toast('تعذّر النسخ، انسخ النص بالضغط المطوّل')}}
const sig=w=>'مكتبة '+NAMES[w]+(w==='d'?'، رحمهما الله':w==='m'?'، رحمه الله':'، رحمها الله');

/* صورة الدعاء للمشاركة */
let shot;
async function makeImage(text,w){
  const W=1080,H=1620,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  await Promise.all(['44px Amiri','700 56px Ruqaa','34px Plex'].map(f=>document.fonts.load(f,'ا')));
  const pal=look==='palm',cv=k=>getComputedStyle(document.documentElement).getPropertyValue('--'+k).trim();
  if(pal){const L={'--s1':'#0f4f5c','--s2':'#6fa7a3','--s3':'#f6d3a2','--sun':'#fff3cf','--h1':'#8fb3a4','--h2':'#5f9184','--h3':'#3d7367','--g1':'#2f6257','--g2':'#173f3a','--f1':'#123d36','--f2':'#2a6154','--t1':'#6b4a34','--t2':'#46301f','--d1':'#d98a1f','--d2':'#a8551b'};
  const s=new XMLSerializer().serializeToString($('art')).replace(/var\((--\w+)\)/g,(_,k)=>L[k]||'#000').replace('<svg ','<svg width="1080" height="948" ');
  const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)});
  x.fillStyle='#0f4f5c';x.fillRect(0,0,W,H);x.drawImage(im,0,H-860,W,948)}
  else{x.fillStyle=cv('bg');x.fillRect(0,0,W,H);x.strokeStyle=cv('date');x.lineWidth=5;x.strokeRect(46,46,W-92,H-92);x.lineWidth=1.5;x.strokeRect(62,62,W-124,H-124);
    const st=(cx,cy,R,fill)=>{x.beginPath();for(let i=0;i<16;i++){const q=i%2?R*.7654:R,a=i*Math.PI/8;x.lineTo(cx+q*Math.cos(a),cy+q*Math.sin(a))}x.closePath();x.fillStyle=fill;x.fill();x.lineWidth=3;x.stroke()};
    for(const[a,b]of[[54,54],[W-54,54],[54,H-54],[W-54,H-54]])st(a,b,30,cv('card'));st(W/2,H-230,64,cv('card'));st(W/2,H-230,30,cv('tint'))}
  x.direction='rtl';x.textAlign='center';const C=pal?['#fff','#cfe5dc']:[cv('ink'),cv('mut')],Y=pal?0:60;
  let size=66,lines;for(;;){x.font=size+'px Amiri';lines=[];let l='';for(const word of text.split(' ')){const t=l?l+' '+word:word;if(x.measureText(t).width>W-200&&l){lines.push(l);l=word}else l=t}lines.push(l);if(lines.length*size*1.75<=780||size<30)break;size-=2}
  let y=235+Y*1.5+(780-lines.length*size*1.75)/2+size;
  x.fillStyle=pal?'#fff':cv('acc');x.font=pal?'700 50px Ruqaa':'58px Amiri';x.fillText(NAMES[w],W/2,128+Y);x.font='34px Plex';x.fillStyle=C[1];x.fillText({d:'رحمهما الله',m:'رحمه الله',f:'رحمها الله'}[w],W/2,186+Y);
  x.font=size+'px Amiri';x.fillStyle=C[0];for(const l of lines){x.fillText(l,W/2,y);y+=size*1.75}
  return new Promise(r=>c.toBlob(r,'image/png'))}
async function openImage(text,w){
  try{const b=await makeImage(text,w);if(shot)URL.revokeObjectURL(shot.u);shot={b,u:URL.createObjectURL(b),text:text+'\n\n'+sig(w)};
    $('shot-img').src=shot.u;const f=new File([b],'dua.png',{type:'image/png'});
    $('shot-share').hidden=framed||!(navigator.canShare&&navigator.canShare({files:[f]}));$('shot').showModal()}
  catch(e){toast('تعذّر تجهيز الصورة')}}

/* ---------- الصلاة ---------- */
const PN=[['fajr','الفجر','#414f86'],['sunrise','الشروق','#cfe0ea'],['dhuhr','الظهر','#f0e4c8'],['asr','العصر','#dfac62'],['maghrib','المغرب','#a54c4c'],['isha','العشاء','#222c55']];
let city=Math.min(store.get('city',0),CITIES.length-1);
const hij=(d,o)=>new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab',{timeZone:TZ,...o}).format(d);
function timesFor(d){const[y,m,dd]=kd(d).split('-').map(Number),p=adhan.CalculationMethod.UmmAlQura();
  const hm=+new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{timeZone:TZ,month:'numeric'}).formatToParts(d).find(z=>z.type==='month').value;
  if(hm===9)p.ishaInterval=120; // رمضان في تقويم أم القرى
  return new adhan.PrayerTimes(new adhan.Coordinates(CITIES[city][1],CITIES[city][2]),new Date(y,m-1,dd),p)}
const clock=d=>new Intl.DateTimeFormat('ar-SA-u-nu-arab',{timeZone:TZ,hour:'numeric',minute:'2-digit'}).format(d);
function next(now){for(const o of[0,1]){const t=timesFor(new Date(+now+o*DAY));for(const[k,n]of PN)if(k!=='sunrise'&&t[k]>now)return{k,n,at:t[k],tom:o}}}
const left=ms=>{const m=Math.max(1,Math.ceil(ms/6e4)),h=Math.floor(m/60);return(h?ar(h)+' س ':'')+ar(m%60)+' د'};
let nowSet='sabah',ticks=store.get('ticks',{}),ptKey='';
const KASH={fajr:'الفجـــر',sunrise:'الشـــروق',dhuhr:'الظهـــر',asr:'العصـــر',maghrib:'المغـــرب',isha:'العشـــاء'};
const RAW={fajr:['ركعتان قبلها','ركعتان خفيفتان بعد الأذان وقبل الفريضة، وهما خير من الدنيا وما فيها.','مسلم (725)'],
dhuhr:['٤ ركعات قبلها، وركعتان بعدها','الأربع قبلها تُصلّى ركعتين ركعتين.','مسلم (730)'],
fri:['٤ ركعات بعدها أو ركعتان','يتنفّل قبلها بما تيسّر، وليس لها راتبة محددة قبلها.','البخاري (937) ومسلم (881، 882)'],
asr:['٤ ركعات مستحبة قبلها','ليست من الرواتب الاثنتي عشرة.','أبو داود (1271) والترمذي (430)'],
maghrib:['ركعتان مستحبتان قبلها، وركعتان بعدها','الراتبة هي اللتان بعدها، واللتان قبلها لمن شاء.','البخاري (1183) ومسلم (730)'],
isha:['ركعتان مستحبتان قبلها، وركعتان بعدها','الراتبة هي اللتان بعدها، واللتان قبلها لمن شاء.','البخاري (627) ومسلم (730، 838)']};
const timeHtml=d=>clock(d).replace(/\s*([صم])$/,'<small>$1</small>');
/* مسار الشمس: الشروق يمينًا والغروب يسارًا */
const AX=f=>400-360*f,AY=f=>190-178*4*f*(1-f);
function drawArc(now,t){const span=t.maghrib-t.sunrise,F=d=>(d-t.sunrise)/span,f=F(now),up=f>=0&&f<=1;
  let d='';for(let i=0;i<=40;i++)d+=(i?'L':'M')+AX(i/40).toFixed(1)+' '+AY(i/40).toFixed(1);
  const dot=(z,c)=>`<circle cx="${AX(z)}" cy="${AY(z)}" r="5.500" fill="${c}" stroke="var(--mut)"/>`,z=up?f:f>1&&now<t.isha?1:0;
  $('arc').innerHTML=`<path d="${d}Z" fill="url(#skf)"/><path d="${d}" fill="none" stroke="var(--mut)" stroke-width="1.600" stroke-dasharray="2 5" stroke-linecap="round"/>${dot(F(t.dhuhr),'#f0e4c8')}${dot(F(t.asr),'#dfac62')}<circle cx="${AX(z)}" cy="${AY(z)}" r="${up?10:7}" fill="${up?'var(--date)':'var(--bg)'}" stroke="var(--date)" stroke-width="2.500"/>`}
function drawTimer(){if($('v-prayer').hidden)return;const now=new Date(),nx=next(now),q=Math.max(0,Math.floor((nx.at-now)/1000)),z=n=>ar(String(n).padStart(2,'0'));
  if(nx.k+kd()!==drawTimer.k){drawTimer.k=nx.k+kd();drawPrayer()}
  $('p-timer').innerHTML=`${ar(Math.floor(q/3600))}:${z(Math.floor(q/60)%60)}<i>:${z(q%60)}</i>`}
function drawPrayer(){
  const now=new Date(),nx=next(now),day=new Date(+now+(nx.tom?DAY:0)),t=timesFor(day),td=timesFor(now),fri=new Intl.DateTimeFormat('en-US',{timeZone:TZ,weekday:'short'}).format(day)==='Fri';
  $('strip').innerHTML=PN.map(([k,n,c])=>`<li style="--c:${c}"${nx.k===k?' aria-current="true"':''}><i></i><span>${fri&&k==='dhuhr'?'الجمعة':n}</span><b>${clock(t[k]).replace(/\s*[صم]$/,'')}</b></li>`).join('');
  const key=kd(day)+city+nx.k;if(key!==ptKey){ptKey=key; // لا تُعد الرسم وإلا انغلق ما فتحه الزائر
    $('pt').innerHTML=PN.map(([k,n,c])=>{const f=fri&&k==='dhuhr',x=RAW[f?'fri':k],on=nx.k===k,row=`<i></i><span><b>${f?'الجمعـــة':KASH[k]}</b>${x?`<small>${x[0]}</small>`:''}</span><time>${timeHtml(t[k])}</time>`;
      return`<li style="--c:${c}"${on?' class="on" aria-current="true"':''}>${x?`<details><summary class="pr">${row}</summary><div class="more"><p>${x[1]}</p><small>${x[2]}</small></div></details>`:`<div class="pr no">${row}</div>`}</li>`}).join('')}
  $('p-day').textContent=nx.tom?'مواقيت الغد':'مواقيت اليوم';
  const nn=fri&&nx.k==='dhuhr'?'الجمعة':nx.n;$('p-lab').textContent='تبقّى على أذان '+nn;
  $('p-date').textContent=hij(now,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'، '+new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-arab',{timeZone:TZ,day:'numeric',month:'long'}).format(now);
  $('h-left').textContent=nn+(nx.tom?' غدًا':'')+' بعد '+left(nx.at-now);$('h-city').textContent=CITIES[city][0]+' ←';$('p-cn').textContent=CITIES[city][0];
  const early=now<td.fajr,mg=early?timesFor(new Date(now-DAY)).maghrib:td.maghrib,fj=early?td.fajr:timesFor(new Date(+now+DAY)).fajr;
  $('p-mid').innerHTML=timeHtml(new Date(+mg+(fj-mg)/2));$('p-third').innerHTML=timeHtml(new Date(+mg+(fj-mg)*2/3));
  $('p-qibla').textContent=ar(Math.round(adhan.Qibla(new adhan.Coordinates(CITIES[city][1],CITIES[city][2]))))+'°';drawArc(now,td);drawNow(now,td)}
function drawCities(){$('cities').innerHTML=CITIES.map((c,i)=>`<li><button data-city="${i}" aria-pressed="${i===city}">${c[0]}</button></li>`).join('')}
function setCity(i){city=i;store.set('city',i);drawPrayer();$('cityd').close()}
$('p-city').onclick=()=>{drawCities();$('cityd').showModal()};$('city-x').onclick=()=>$('cityd').close();$('cityd').onclick=e=>{if(e.target===$('cityd'))$('cityd').close()};
$('near').hidden=framed||!navigator.geolocation;$('near').onclick=()=>navigator.geolocation.getCurrentPosition(({coords:c})=>{let b=0,m=1e9;CITIES.forEach((x,i)=>{const d=(x[1]-c.latitude)**2+((x[2]-c.longitude)*Math.cos(c.latitude*Math.PI/180))**2;if(d<m){m=d;b=i}});setCity(b);toast('اختيرت '+CITIES[b][0])},()=>toast('تعذّر تحديد موقعك، اختر المدينة من القائمة'));
const TODO={sabah:['أذكار الصباح','#adhkar'],masa:['أذكار المساء','#adhkar'],nawm:['أذكار النوم','#adhkar'],salah:['أذكار بعد الصلاة','#adhkar'],duha:['صلاة الضحى','#prayer','أقلها ركعتان'],mulk:['سورة الملك','#page-562','ثلاثون آية'],witr:['صلاة الوتر','#prayer','آخر صلاة الليل'],wird:['ورد القرآن','#khatma','من ختمتك'],dua:['ادعُ لهما','#dua','أحمد وحفظاء، رحمهما الله']};
function drawNow(now,t){
  const wd=new Intl.DateTimeFormat('en-US',{timeZone:TZ,weekday:'short'}).format(now),fr=wd==='Fri'&&now<t.maghrib;
  $('kahf').hidden=!(fr||(wd==='Thu'&&now>t.maghrib))&&card!==18;$('kahf-d').textContent=fr?'اليوم الجمعة':'ليلة الجمعة';
  let a;if(now<t.fajr||now>=t.isha)a=['الآن، من الليل',['nawm','mulk','witr','dua']];else if(now<t.dhuhr)a=['الآن، أول النهار',['sabah','duha','wird','dua']];else if(now<t.asr)a=['الآن، بعد الظهر',['salah','wird','dua']];else a=['الآن، آخر النهار',['masa','wird','dua']];
  nowSet=a[1][0];if(ticks.day!==kd())ticks={day:kd()};$('now-t').textContent=a[0];
  $('now').innerHTML=a[1].map(k=>{const x=TODO[k],c=ADHKAR[k]&&cnt(k),on=ticks[k]??(c&&c.done===c.all);return`<li><button data-tick="${k}" aria-pressed="${!!on}" aria-label="تمّ: ${x[0]}"></button><a href="${x[1]}"${ADHKAR[k]?` data-open="${k}"`:''}><b>${x[0]}</b><small>${c?(c.done?`${ar(c.done)} من ${ar(c.all)}`:`${ar(c.all)} ذكرًا`):x[2]}</small></a></li>`}).join('')}

/* ---------- الثيمات ---------- */
const LOOKS=[['sand','رملي'],['emerald','زمردي'],['rose','وردي'],['night','ليلي'],['navy','كحلي'],['palm','نخيل الفجر']];
let look=document.documentElement.dataset.look||'sand';if(!LOOKS.some(l=>l[0]===look))look='sand';
function drawLook(){document.documentElement.dataset.look=look;$('look-n').textContent=LOOKS.find(l=>l[0]===look)[1];
  $('looks').innerHTML=LOOKS.map(([k,n])=>`<li><button data-look="${k}" data-lk="${k}" aria-pressed="${k===look}"><i>أحمد</i>${n}</button></li>`).join('')}
$('go-look').onclick=$('go-look2').onclick=()=>$('look').showModal();$('look-x').onclick=()=>$('look').close();
$('look').onclick=e=>{if(e.target===$('look'))$('look').close()};
$('go-find').onclick=()=>{location.hash='quran';setTimeout(()=>$('q-find').focus(),60)};drawLook();

/* ---------- الأذكار ---------- */
let set=null,dk=store.get('dhikr',{});if(dk.day!==kd())dk={day:kd()};
function cnt(s){const l=ADHKAR[s].list,d=dk[s]||{};return{all:l.length,done:l.filter((x,i)=>(d[i]||0)>=x.n).length}}
function body(x){if(!x.q)return`<p class="nas">${esc(x.t)}</p>`;const v=AYAT[x.q];return(x.b?`<p class="qr bas">${AYAT.bas}</p>`:'')+`<p class="qr">${esc(Array.isArray(v)?v.join(' '):v)}</p>`}
function drawAdhkar(){
  for(const b of $('sets').children)b.setAttribute('aria-pressed',b.dataset.set===set);
  $('a-title').textContent=set==='tasbih'?'التسبيـــح':'أذكار '+ADHKAR[set].name;$('t-pane').hidden=set!=='tasbih';$('a-pane').hidden=set==='tasbih';if(set==='tasbih')return drawTasbih();
  const c=cnt(set),d=dk[set]||{};$('a-sum').textContent=c.done===c.all?'أتممتها كلها، تقبّل الله منك':`${ar(c.done)} من ${ar(c.all)}`;$('a-bar').style.width=c.done/c.all*100+'%';
  $('adh').innerHTML=ADHKAR[set].list.map((x,i)=>{const r=x.n-(d[i]||0);return`<li${r<=0?' class="ok"':''}>${body(x)}${x.f?`<p class="fadl"><b>الفضل</b>${esc(x.f)}</p>`:''}<div class="foot"><small>${esc(x.s)}</small><button class="tap" data-i="${i}" style="--p:${(1-r/x.n)*100}%" aria-label="${r>0?'المتبقي '+ar(r)+'، اضغط للعد':'تم'}">${r>0?ar(r):'✓'}</button></div></li>`}).join('')}
function tapDhikr(i){const x=ADHKAR[set].list[i],d=dk[set]||(dk[set]={});if((d[i]||0)>=x.n)return;if(dk.day!==kd())dk={day:kd(),[set]:d};
  d[i]=(d[i]||0)+1;store.set('dhikr',dk);navigator.vibrate&&navigator.vibrate(d[i]>=x.n?40:8);drawAdhkar();const b=$('adh').querySelector(`[data-i="${i}"]`);b&&b.focus({preventScroll:true});
  if(d[i]>=x.n&&$('adh').children[i+1])$('adh').children[i+1].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'})}
let tb=store.get('tasbih',{i:0,n:0,goal:33,total:0});
function drawTasbih(){$('t-phr').innerHTML=TASBIH.map((p,i)=>`<button aria-pressed="${i===tb.i}" data-p="${i}">${p}</button>`).join('');
  $('t-word').textContent=TASBIH[tb.i];$('t-n').textContent=ar(tb.n);$('t-goal').textContent=tb.goal?'من '+ar(tb.goal):'عدّ مفتوح';$('t-total').textContent='مجموع تسبيحك هنا: '+ar(tb.total);
  $('t-big').style.setProperty('--p',tb.goal?Math.min(100,tb.n/tb.goal*100)+'%':'0%');for(const b of $('t-goals').children)b.setAttribute('aria-pressed',+b.dataset.g===tb.goal)}

/* ---------- المصحف ---------- */
const au=$('audio');let live=false,card=0,tm=null,pend=false; // card: رقم سورة البطاقة التي تُشغَّل من الرئيسية
let QD=null,pages=null,page=store.get('page',1),fs=store.get('fs2',0),LN,qtab='sur';
let kh=store.get('khatma',{done:[],days:30,start:kd(),count:0});let done=new Set(kh.done);
const saveKh=()=>{kh.done=[...done];store.set('khatma',kh)};
let qp;function loadQ(){return qp||(qp=Promise.all(['quran.json','lines.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()}))).then(([d,l])=>{LN=l;QD=d;pages=[];for(const r of d)(pages[r[2]]||(pages[r[2]]=[])).push(r)}).catch(e=>{qp=null;throw e}))}
const surOf=p=>{let i=0;while(i<113&&SURAHS[i+1][2]<=p)i++;return i},juzOf=p=>{let j=0;while(j<29&&JUZ[j+1]<=p)j++;return j+1};
const firstSur=p=>pages?pages[p][0][0]-1:surOf(p);
const plain=s=>s.replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').trim();
function drawIndex(){
  for(const b of $('q-tabs').children)b.setAttribute('aria-pressed',b.dataset.t===qtab);
  $('resume').hidden=page<2;$('resume-t').textContent=`سورة ${SURAHS[firstSur(page)][0]}، صفحة ${ar(page)}`;
  const q=plain($('q-find').value),L=$('q-list');
  if(q.length>1){
    const s=SURAHS.map((x,i)=>[x,i]).filter(([x])=>plain(x[0]).includes(q));
    const res=QD?QD.filter(r=>plain(r[4]).includes(q)):[];
    L.innerHTML=s.map(([x,i])=>srow(x,i)).join('')+res.slice(0,60).map(r=>`<li><button data-page="${r[2]}" data-ay="${r[0]}:${r[1]}" class="hit"><span class="qr">${esc(r[3])}</span><small>${SURAHS[r[0]-1][0]} ${ar(r[1])}</small></button></li>`).join('');
    $('q-note').textContent=!QD?'جارٍ تجهيز البحث في الآيات…':s.length+res.length?`${ar(res.length)} آية${res.length>60?'، المعروض أول ٦٠':''}`:'لا نتائج. جرّب كلمة أقصر أو بلا تشكيل.';if(!QD)loadQ().then(drawIndex,()=>{$('q-note').textContent='تعذّر تحميل المصحف، تحقّق من الاتصال.'});return}
  $('q-note').textContent=qtab==='mark'&&!marks.length?'لا علامات بعد. افتح صفحة والمس آية ثم اضغط «علامة».':'';
  if(qtab==='mark'){if(!QD&&marks.length){loadQ().then(drawIndex,()=>{});return}L.innerHTML=marks.map(k=>{const r=rowOf(k);return`<li><button data-page="${r[2]}" data-ay="${k}" class="hit"><span class="qr">${esc(r[3].split(' ').slice(0,9).join(' '))}</span><small>${nameOf(k)}، ص ${ar(r[2])}</small></button></li>`}).join('');return}
  L.innerHTML=qtab==='sur'?SURAHS.map(srow).join(''):JUZ.map((p,i)=>`<li><button data-page="${p}"><i>${ar(i+1)}</i><span><b>الجزء ${ar(i+1)}</b><small>يبدأ في سورة ${SURAHS[JSUR[i]][0]}</small></span><small>ص ${ar(p)}</small></button></li>`).join('')}
const srow=(x,i)=>`<li><button data-page="${x[2]}" data-ay="${i+1}:1"><i>${ar(i+1)}</i><span><b>${x[0]}</b><small>${x[3]?'مكية':'مدنية'}، ${ar(x[1])} آية</small></span><small>ص ${ar(x[2])}</small></button></li>`;
let startAy=null; // السورة أو الآية التي فُتحت الصفحة لأجلها
async function openPage(p,ay){
  startAy=ay||null;if(ay&&au.paused)playing=null;
  if(page!==p&&!playing&&!$('tafd').open)sel=null;page=Math.max(1,Math.min(604,p));store.set('page',page);$('reader').hidden=false;document.body.classList.add('reading');$('q-home').hidden=true;
  try{if(!pages){$('r-text').textContent='جارٍ فتح المصحف…';await loadQ()}}catch{$('r-text').textContent='تعذّر تحميل المصحف، تحقّق من الاتصال ثم أعد المحاولة.';return}
  fs?drawBig(ay):await drawPage(ay);
  $('r-sur').textContent=SURAHS[(ay?+ay.split(':')[0]:pages[page][0][0])-1][0];$('r-juz').textContent='الجزء '+ar(juzOf(page));$('r-num').textContent=ar(page);document.body.classList.toggle('orig-on',$('r-text').className==='orig');document.body.classList.toggle('printed',qv==='print');if(!$('tools').hidden)drawTools();
  $('r-next').disabled=page===604;$('r-prev').disabled=page===1;drawDone();
  const hs='#page-'+page+(ay&&ay.endsWith(':1')?'-'+ay.split(':')[0]:'');if(location.hash!==hs)history.replaceState(null,'',hs);playUi();
  const s=fs&&ay&&ay.endsWith(':1')&&pages[page][0][0]!==+ay.split(':')[0]&&$('r-text').querySelector(`h3[data-s="${ay.split(':')[0]}"]`),m=$('r-text').querySelector('.mark');if(s)scrollTo(0,s.getBoundingClientRect().top+scrollY-76);else if(m&&fs)m.scrollIntoView({block:'center'});else scrollTo(0,0)}
/* صفحة المصحف كما أصدرها مجمع الملك فهد (مصحف المدينة ١٤٤١هـ): رسم المتجهات الأصلي مع الإطار وعلامات الهامش.
   الملفات مضغوطة deflate، ويرسمها محرك Quran.ws. إن تعذّر ذلك تُعرض الأسطر نصًا (drawLines). */
const DARK=()=>look==='night'||look==='navy',P3=n=>String(n).padStart(3,'0');
const packs=new Map,unz=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
const get=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return r.arrayBuffer()};
/* نسخة المعاينة تحزم كل ٢٠ صفحة في ملف، والمنشورة ملف لكل صفحة */
async function inflate(u){const m=framed&&u.match(/(\d{3})\.bin$/);if(!m)return unz(await get(u));
  const n=m[1]-1,k=Math.floor(n/20);if(!packs.has(k)){const p=get(`mushaf/p${String(k).padStart(2,'0')}.bin`);p.catch(()=>packs.delete(k));packs.set(k,p);if(packs.size>4)packs.delete(packs.keys().next().value)}
  const b=await packs.get(k),v=new DataView(b),c=v.getUint32(0,true);let o=4+4*c;for(let i=0;i<n%20;i++)o+=v.getUint32(4+4*i,true);return unz(b.slice(o,o+v.getUint32(4+4*(n%20),true)))}
let engine,opening,raw=new Map,shown=null,drawNo=0;
function getEngine(){return engine||(engine=(async()=>{
  if(!self.QVP)await new Promise((ok,no)=>{const x=document.createElement('script');x.src='qvp.js';x.onload=ok;x.onerror=no;document.head.append(x)});
  const[w,...o]=await Promise.all([fetch('qvp.wasm').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}),...['page-frames','surah-headers','ayah-markers','labels','margin-frames'].map(k=>inflate(`mushaf/${k}.bin`))]);
  const e=await QVP.QvpEngine.init(new Uint8Array(w)),set=e.loadOrnaments(o[0]);o.slice(1).forEach(b=>set.add(b));return{e,set}})().catch(x=>{engine=null;throw x}))}
const rawPage=n=>{if(!raw.has(n)){const p=inflate(`mushaf/${P3(n)}.bin`);p.catch(()=>raw.delete(n));raw.set(n,p);if(raw.size>12)raw.delete(raw.keys().next().value)}return raw.get(n)};
async function drawPage(ay){
  const no=++drawNo,el=$('r-text'),n=page;
  try{const[{e,set},b]=await Promise.all([getEngine(),rawPage(n)]);
    if(n<3)await(opening||(opening=inflate('mushaf/opening-frames.bin').then(b=>set.add(b)).catch(x=>{opening=null;throw x})));
    if(no!==drawNo)return;
    if(shown)shown.free();shown=e.loadPage(b);view=null;el.className='orig';document.body.classList.add('orig-on');el.style.cssText='';
    el.innerHTML=`<canvas id="pg" role="img" aria-label="صفحة ${ar(n)} من المصحف، سورة ${SURAHS[pages[n][0][0]-1][0]}، من الآية ${ar(pages[n][0][1])} إلى الآية ${ar(pages[n].at(-1)[1])}"></canvas>`;paintPage(set);
    for(const k of[n+1,n-1])if(k>0&&k<605)rawPage(k).catch(()=>{})}
  catch(x){if(no===drawNo)await drawLines(ay)}}
/* شكلان: «clean» بلا إطار ويملأ الشاشة بألوان الثيم، و«print» بإطار المصحف المطبوع */
let qv=store.get('qview','clean'),sel=null,view=null;
const cssv=k=>getComputedStyle(document.documentElement).getPropertyValue('--'+k).trim();
const hex3=c=>{c=c.replace('#','');if(c.length===3)c=[...c].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(c.slice(i,i+2),16))},mix=(a,b,t)=>'#'+hex3(a).map((v,i)=>Math.round(v+(hex3(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
/* يعيد تلوين زخرفة المصحف بدرجات الثيم حسب إضاءة كل لون أصلي */
function goldColors(set){const line=cssv('acc'),mid=cssv('date'),pale=mix(cssv('bg'),mid,.16),out=[];
  for(const o of set.list){if(o.kind==='lettering'||o.kind==='margin_frame')continue;for(const p of o.parts){if(p.name==='slot')continue;const c=p.color>>>0,L=(.3*(c>>>24)+.59*(c>>>16&255)+.11*(c>>>8&255))/255;
    out.push([o.index,p.index,p.name==='line'?line:L>.7?pale:L>.45?mix(pale,mid,.45):mix(pale,mid,.85)])}}return out}
function band(k,c){const[a,b]=k.split(':').map(Number);shown.highlight(QVP.T.ayah(a,b),{mode:'band',band:c})}
async function paintPage(set){
  if(!shown||!$('pg')||!$('pg').parentNode.offsetWidth)return;set=set||(await getEngine()).set;const c=$('pg'),d=DARK(),clean=qv==='clean',W=$('reader').clientWidth,H=Math.max(420,innerHeight-($('r-top').offsetHeight+$('r-bot').offsetHeight+(clean?40:10)));
  c.style.cssText=`width:${W}px;height:${H}px`;const spec={viewportW:W,viewportH:H,padTop:4,padBottom:4,padLeft:4,padRight:4};shown.setDefaultColor(d?cssv('ink'):'#231f20');
  if(clean&&shown.page>2){let a=345,b=0;for(const w of shown.words){if(w.x0<a)a=w.x0;if(w.x1>b)b=w.x1}
    Object.assign(spec,{padLeft:14,padRight:14,cropLeft:Math.max(0,Math.min(a-2,36)),cropRight:Math.max(0,Math.min(343-b,36)),fillHeight:true,maxAspectSlack:1.15})}
  shown.layout(spec);
  if(clean)shown.dress(set,shown.page<3?{style:'hafs-kfgqpc-1441',colors:goldColors(set)}:{ayahMark:'hafs-kfgqpc-1441',surahHeader:'hafs-kfgqpc-1441',colors:goldColors(set)});
  else shown.dress(set,{style:'hafs-kfgqpc-1441',labels:true,dark:d});
  view=shown.currentLayout;const on=x=>x&&pages[page].some(r=>r[0]+':'+r[1]===x)&&x,fst=pages[page][0].slice(0,2).join(':'),k=on(sel)||on(playing)||(startAy!==fst&&on(startAy));shown.clearHighlights();
  if(k&&pages[page].some(r=>r[0]+':'+r[1]===k))band(k,(d?cssv('date')+'3a':'#d6a32638'));
  new QVP.CanvasRenderer(c).draw(shown,undefined,Math.max(2,devicePixelRatio||1))}

/* لمس الآية يحددها ويفتح الأدوات */
function tapPage(e){if(!shown||!view)return;const b=$('pg').getBoundingClientRect(),h=shown.hitTestView((e.clientX-b.left-view.fitX)/view.fitScale,(e.clientY-b.top-view.fitY)/view.fitScale),w=h&&h.word>=0&&shown.words[h.word];
  const k=w&&w.ayah?w.surah+':'+w.ayah:null;if(!$('tools').hidden&&(k===sel||!k))return tools(false);sel=k;startAy=null;$('tools').classList.toggle('up',e.clientY>innerHeight*.52);tools(true);paintPage()}
function tools(on){$('tools').hidden=!on;if(!on){sel=null;paintPage();return}drawTools()}
const onPg=k=>k&&pages[page].some(r=>r[0]+':'+r[1]===k)&&k,curAy=()=>sel||onPg(playing)||onPg(startAy)||pages[page][0].slice(0,2).join(':'),rowOf=k=>QD.find(r=>r[0]+':'+r[1]===k),nameOf=k=>{const[a,b]=k.split(':');return`${SURAHS[a-1][0]} ${ar(b)}`};
let marks=store.get('marks',[]);
function drawTools(){$('tl-r').value=page;$('tl-n').textContent=`${ar(page)} من ٦٠٤`;$('tl-a').textContent=sel?'الآية المحددة: '+nameOf(sel):'المس آية لتحديدها';
  $('tl-mark').setAttribute('aria-pressed',marks.includes(curAy()));$('tl-done').setAttribute('aria-pressed',done.has(page));$('tl-dt').textContent=done.has(page)?'أتممتها':'أتممت'}

/* التلاوة في القراءة هي ملف السورة نفسه: التوقيت من mp3quran.net يحدد الآية فتُظلَّل وتُقلَّب الصفحة */
let playing=null;
function playAy(k){const[a,b]=k.split(':').map(Number);sel=null;play(a-1,a===2||a===18&&!$('kahf').hidden?a:0,b);const r=rowOf(k);if(r[2]!==page)openPage(r[2]);else paintPage();if(!$('tools').hidden)drawTools()}
function playUi(){const on=live&&!au.paused;$('r-play').setAttribute('aria-label',on?'أوقف التلاوة':'استمع لهذه الصفحة');$('r-play').classList.toggle('on',on)}
function track(){if(!live||pend||!tm)return;const ms=au.currentTime*1000+80;let a=1;for(const r of tm){if(r[1]>ms)break;a=Math.max(1,r[0])}
  const k=tr+1+':'+a,was=playing;if(k===was)return;playing=k;if($('reader').hidden||!QD)return;const p=rowOf(k)[2];
  if(p!==page){if(was&&rowOf(was)[2]===page&&$('tools').hidden)openPage(p);else paintPage()}else{$('r-sur').textContent=SURAHS[tr][0];paintPage()}}

/* التفسير الميسر */
let taf;const getTaf=()=>taf||(taf=inflate('mushaf/muyassar.bin').then(b=>JSON.parse(new TextDecoder().decode(b))).catch(e=>{taf=null;throw e}));let tafK;
async function openTaf(k){tafK=k;const i=QD.findIndex(r=>r[0]+':'+r[1]===k),r=QD[i];$('tf-h').textContent=nameOf(k);$('tf-a').textContent=r[3]+' ۝'+ar(r[1]);$('tf-t').textContent='جارٍ فتح التفسير…';if(!$('tafd').open)$('tafd').showModal();$('tf-b').scrollTop=0;$('tf-p').disabled=!i;$('tf-n').disabled=i===QD.length-1;
  try{const t=(await getTaf())[i];if(tafK===k)$('tf-t').textContent=t}catch{$('tf-t').textContent='تعذّر فتح التفسير، تحقّق من الاتصال.'}}
const tafGo=d=>{const r=QD[QD.findIndex(r=>r[0]+':'+r[1]===tafK)+d];if(!r)return;sel=r[0]+':'+r[1];openTaf(sel);if(r[2]!==page)openPage(r[2]);else{paintPage();drawTools()}};

/* بديل نصي: أسطر مصحف المدينة نفسها، يُضبط كل سطر على عرض الإطار */
const MEASURE=18.6,CENTER=9.4; // عرض السطر بوحدة حجم الخط، وما دون CENTER يُوسَّط كما في المطبوع
async function drawLines(ay){
  const el=$('r-text');el.className='mus';await document.fonts.load('30px Hafs','ا');
  const tk=[];for(const r of pages[page]){const k=r[0]+':'+r[1];for(const w of r[3].split(' '))tk.push([w,k]);tk.push(['۝'+ar(r[1]),k])}
  let i=0;el.innerHTML=LN[page-1].map(n=>{
    if(n<0)return`<h3 class="ln" data-s="${-n}">سورة ${SURAHS[-n-1][0]}</h3>`;if(n===0)return`<p class="ln bsm"><span>${AYAT.bas}</span></p>`;
    let h='',k='';for(const[w,q]of tk.slice(i,i+n)){if(q!==k){h+=(k?'</i> ':'')+`<i${q===ay&&!q.endsWith(':1')?' class="mark"':''}>`;k=q}else h+=' ';h+=esc(w)}i+=n;return`<p class="ln tx"><span>${h}</i></span></p>`}).join('');fitPage()}
function fitPage(){
  const el=$('r-text');if(!el.classList.contains('mus')||!pages)return;const op=page<3,box=$('reader').clientWidth-28,room=innerHeight-(op?250:196);
  const W=Math.min(box-34,op?420:610,Math.max(300,room/15/1.8*MEASURE)),f=W/(op?14.6:MEASURE),n=LN[page-1].length,lh=Math.min(f*(op?2.5:2.3),Math.max(f*1.72,room/(op?10:15)));
  el.style.cssText=`width:${W+34}px;font-size:${f}px;--lh:${lh}px`;
  const sp=[...el.querySelectorAll('.tx span')];sp.forEach(x=>x.style.cssText='');const ws=sp.map(x=>x.getBoundingClientRect().width);
  sp.forEach((x,j)=>{const w=ws[j],g=x.textContent.split(' ').length-1;if(op||w<CENTER*f){if(w>W)x.style.transform=`scaleX(${W/w})`;return}
    const sx0=Math.min(1.05,W/w)>=1?Math.min(1.05,W/w):1,d=Math.max(-.09*f,(W/sx0-w)/g),sx=W/(w+d*g);x.style.cssText=`word-spacing:${d}px;transform:scaleX(${sx})`})}
addEventListener('resize',()=>{if($('reader').hidden)return;$('r-text').className==='orig'?paintPage():fitPage()});
/* نص مكبّر لمن يصعب عليه خط الصفحة */
function drawBig(ay){let h='',cur=0;for(const r of pages[page]){
    if(r[1]===1){if(cur)h+='</p>';h+=`<h3 data-s="${r[0]}">سورة ${SURAHS[r[0]-1][0]}</h3>`;if(r[0]!==1&&r[0]!==9)h+=`<p class="qr bas">${AYAT.bas}</p>`;h+='<p class="qr">'}else if(!cur)h+='<p class="qr">';
    cur=1;h+=`<span${ay===r[0]+':'+r[1]&&r[1]>1?' class="mark"':''}>${esc(r[3])} ۝${ar(r[1])}</span> `}
  $('r-text').className='big';$('r-text').innerHTML=h+'</p>';$('r-text').style.cssText=`font-size:${fs}px`}
function drawDone(){if(!$('tools').hidden)drawTools()}
function closeReader(){$('tools').hidden=true;sel=null;$('reader').hidden=true;document.body.classList.remove('reading');$('q-home').hidden=false}

/* ---------- الختمة ---------- */
function wird(){const rest=604-done.size,gone=Math.round((Date.parse(kd())-Date.parse(kh.start))/DAY),dl=Math.max(1,kh.days-gone);
  // ثبّت ورد اليوم كي لا يتبدّل أثناء القراءة
  if(!kh.w||kh.w.day!==kd()||kh.w.days!==kh.days){const n=Math.ceil(rest/dl),l=[];for(let p=1;p<=604&&l.length<n;p++)if(!done.has(p))l.push(p);kh.w={day:kd(),days:kh.days,l};saveKh()}
  return{l:kh.w.l,todo:kh.w.l.filter(p=>!done.has(p)),rest,dl}}
function drawKhatma(){
  const w=wird(),pc=Math.floor(done.size/604*100);
  $('k-pc').textContent=ar(pc)+'٪';$('k-sum').textContent=`${ar(done.size)} صفحة من ٦٠٤`;$('k-bar').style.width=done.size/6.04+'%';
  $('h-kh').textContent=done.size?`${ar(done.size)} صفحة من ٦٠٤`:'لم تبدأ بعد';
  $('k-w').textContent=!w.rest?'اكتملت الختمة، تقبّل الله منك':w.todo.length?`ورد اليوم: ${ar(w.todo.length)} صفحة، من صفحة ${ar(w.todo[0])}`:'أتممت ورد اليوم';
  $('k-go').textContent=!w.rest?'ابدأ ختمة جديدة':w.todo.length?'اقرأ ورد اليوم':'زِد على وردك';
  $('k-count').textContent=kh.count?`ختمات سابقة: ${ar(kh.count)}`:'';
  for(const b of $('k-days').children)b.setAttribute('aria-pressed',+b.dataset.d===kh.days);
  $('k-juz').innerHTML=JUZ.map((p,i)=>{const e=(JUZ[i+1]||605)-1;let n=0;for(let q=p;q<=e;q++)n+=done.has(q);const f=n/(e-p+1);return`<li><button data-page="${p}" class="${f===1?'full':''}" style="--p:${f*100}%" aria-label="الجزء ${ar(i+1)}، ${ar(n)} من ${ar(e-p+1)} صفحة">${ar(i+1)}</button></li>`}).join('')}

/* ---------- الاستماع ---------- */
let rec=Math.max(0,RECITERS.findIndex(r=>r[1]===store.get('qari',''))),tr=store.get('track',0);
const cdn=k=>`https://cdn.mp3quran.net/audio/${k}.mp3`,keyOf=s=>`${RECITERS[rec][1]}/${P3(s)}`,src=()=>saved.get(keyOf(tr+1))?.url||cdn(keyOf(tr+1));
/* حفظ السورة للاستماع بلا إنترنت: أجزاء في IndexedDB كي يُستأنف التحميل المنقطع، ومعها توقيت الآيات */
const saved=new Map,getting=new Map,PART=4<<20;let idb;
const DB=()=>idb||(idb=new Promise((ok,no)=>{const q=indexedDB.open('ahlib-audio',1);q.onupgradeneeded=()=>{q.result.createObjectStore('meta');q.result.createObjectStore('parts')};q.onsuccess=()=>ok(q.result);q.onerror=()=>{idb=null;no(q.error)}}));
const dbx=async(m,f)=>{const d=await DB();return new Promise((ok,no)=>{const t=d.transaction(['meta','parts'],m),q=f(t.objectStore('meta'),t.objectStore('parts'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})};
const rng=k=>IDBKeyRange.bound(k+'#',k+'#~'),pk=(k,n)=>`${k}#${String(n).padStart(4,'0')}`;
async function openSaved(k){const m=await dbx('readonly',x=>x.get(k));if(!m||!m.done)return;const b=await dbx('readonly',(x,y)=>y.getAll(rng(k)));saved.set(k,{url:URL.createObjectURL(new Blob(b,{type:'audio/mpeg'})),t:m.t,size:m.have})}
const savedReady=framed||!self.indexedDB?Promise.resolve():dbx('readonly',x=>x.getAllKeys()).then(ks=>Promise.all(ks.map(openSaved))).then(()=>drawCards()).catch(()=>{});
async function dropSaved(k){await dbx('readwrite',(x,y)=>{x.delete(k);y.delete(rng(k))});const o=saved.get(k);saved.delete(k);if(o&&srcOn===o.url)stop();if(o)URL.revokeObjectURL(o.url)}
async function saveSurah(k){if(getting.has(k))return;const g={have:0,all:0};getting.set(k,g);drawCards();navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{});
  try{const[c,s]=[k.slice(0,-4),+k.slice(-3)],t=await times(RECITERS.findIndex(r=>r[1]===c),s);
    let m=await dbx('readonly',x=>x.get(k))||{n:0,have:0},r=await fetch(cdn(k),m.have?{headers:{Range:`bytes=${m.have}-`}}:{});
    if(r.status===416)await dropSaved(k);if(!r.ok)throw 0;if(m.have&&r.status!==206){await dbx('readwrite',(x,y)=>{x.delete(k);y.delete(rng(k))});m={n:0,have:0}}
    g.have=m.have;const len=+r.headers.get('content-length');g.all=len?m.have+len:0;const rd=r.body.getReader();let buf=[],sz=0;
    const flush=async()=>{if(!sz)return;const b=new Blob(buf),n=m.n;m={...m,n:n+1,have:m.have+sz};buf=[];sz=0;await dbx('readwrite',(x,y)=>{y.put(b,pk(k,n));x.put(m,k)})};
    try{for(;;){const{done,value}=await rd.read();if(done)break;buf.push(value);sz+=value.length;g.have+=value.length;if(sz>=PART)await flush();if(Date.now()-(g.at||0)>400){g.at=Date.now();drawCards()}}}finally{await flush()}
    if(g.all&&m.have!==g.all)throw 0;m={...m,done:true,t};await dbx('readwrite',x=>x.put(m,k));await openSaved(k);toast('حُفظت السورة، تعمل الآن بلا إنترنت')}
  catch(e){toast(e&&e.name==='QuotaExceededError'?'لا توجد مساحة كافية في جهازك':'انقطع التحميل، اضغط لإكماله من حيث توقف')}
  getting.delete(k);drawCards()}
const MB=n=>ar(Math.max(1,Math.round(n/1e6)));let ask={}; // خطوة التأكيد قبل التحميل أو الحذف
async function saveTap(k){if(getting.has(k))return;const has=saved.has(k);
  if(ask.k===k){ask={};if(has){await dropSaved(k);toast('حُذفت من جهازك');drawCards()}else saveSurah(k);return}
  if(has)ask={k,t:'اضغط مرة أخرى لحذفها'};else{ask={k,t:'اضغط مرة أخرى لبدء التحميل'};try{const n=+(await fetch(cdn(k),{method:'HEAD'})).headers.get('content-length');if(n&&ask.k===k)ask.t=`الحجم ${MB(n)} ميجابايت، اضغط للتحميل`}catch{if(!navigator.onLine){ask={};toast('لا يوجد اتصال بالإنترنت')}}}drawCards()}

const tmc=new Map,times=(r,s)=>{const sv=saved.get(`${RECITERS[r][1]}/${P3(s)}`);if(sv)return Promise.resolve(sv.t);const u=`https://api.mp3quran.net/v4/recitations/${RECITERS[r][1]}/surahs/${s}/ayah-timings`;if(!tmc.has(u)){const p=fetch(u).then(x=>{if(!x.ok)throw 0;return x.json()}).then(x=>x.data.ayahs);p.catch(()=>tmc.delete(u));tmc.set(u,p)}return tmc.get(u)};
const mm=s=>isFinite(s)?ar(Math.floor(s/60))+':'+ar(String(Math.floor(s%60)).padStart(2,'0')):'--:--';
function drawListen(){$('l-rec').value=rec;$('l-list').innerHTML=SURAHS.map((x,i)=>`<li><button data-tr="${i}"${i===tr&&live?' aria-current="true"':''}><i>${ar(i+1)}</i><span><b>${x[0]}</b></span><small>${i===tr&&live?'الآن':'استمع'}</small></button></li>`).join('')}
const posK=s=>`pos${s}-${RECITERS[rec][1]}`,CARDS=[[18,'kahf'],[2,'bq']];
let go=0,srcOn='';
/* يبدأ الصوت فورًا داخل اللمسة (شرط الآيفون) مكتومًا، ثم ينتقل إلى الموضع ويُسمع */
async function seekTo(ay,at){const no=++go;pend=au.muted=!!(ay||at);if(!pend)return;
  try{const[T]=await Promise.all([ay?times(rec,tr+1):0,au.readyState?0:new Promise(r=>au.addEventListener('loadedmetadata',r,{once:true}))]);if(no!==go)return;
    if(ay){const x=T.find(r=>r[0]===ay);if(!x)throw 0;at=x[1]/1000}if(at<au.duration-3)au.currentTime=at}
  catch{if(no===go){playing=tr+1+':1';if(!$('reader').hidden)paintPage();toast('تعذّر الانتقال إلى الآية، بدأت التلاوة من أول السورة')}}
  if(no===go){pend=au.muted=false;track()}}
function play(i,c=0,ay=0){keepPos();card=c;tr=i;live=true;document.body.classList.toggle('bq-on',!!card);store.set('track',tr);const u=src(),no=rec+'-'+tr;if(srcOn!==u||au.error||au.ended){au.src=u;srcOn=u;tm=null}
  playing=`${tr+1}:${ay||1}`;times(rec,tr+1).then(t=>{if(live&&no===rec+'-'+tr){tm=t;track()}},()=>{});
  $('player').hidden=false;$('pl-err').hidden=true;$('pl-t').textContent='سورة '+SURAHS[tr][0];$('pl-r').textContent=RECITERS[rec][0];$('pl-out').href=u;
  const at=card&&!ay?store.get(posK(card),0):0;if(ay===1||!ay&&!at){seekTo();if(au.currentTime)au.currentTime=0}else seekTo(ay,at);au.play().catch(()=>{});drawListen();drawCards();playUi();
  if('mediaSession'in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:'سورة '+SURAHS[tr][0],artist:RECITERS[rec][0],album:sig('d')})}
function stop(){keepPos();go++;live=false;card=0;playing=null;tm=null;srcOn='';pend=au.muted=false;document.body.classList.remove('bq-on');au.pause();au.removeAttribute('src');$('player').hidden=true;drawListen();drawCards();playUi();if(!$('reader').hidden)paintPage()}
let posT=0;function keepPos(){if(card&&live&&!pend&&!au.ended&&au.currentTime>5)store.set(posK(card),Math.floor(au.currentTime))}
au.onerror=()=>{if(!live)return;if(card||!$('reader').hidden){stop();toast(framed?'التلاوة تعمل في الموقع المنشور':navigator.onLine?'تعذّر تشغيل التلاوة، تحقّق من الاتصال':'هذه السورة بصوت هذا القارئ غير محفوظة في جهازك')}else $('pl-err').hidden=false};
au.onended=()=>{if(card){store.set(posK(card),0);stop()}else if(tr<113)play(tr+1);else stop()};
/* بطاقتا الكهف والبقرة: قراءة واستماع */
function drawCards(){for(const[s,id]of CARDS){const q=c=>$(id).querySelector(c),on=card===s&&live,run=on&&!au.paused,at=on&&!pend&&au.currentTime?au.currentTime:store.get(posK(s),0),d=on&&au.duration;
  q('.c-t').textContent=run?'إيقاف مؤقت':at>5?'أكمل الاستماع':'استمع';q('.c-go').classList.toggle('on',run);q('select').value=rec;
  q('.c-s').textContent=d?mm2(au.currentTime)+' من '+mm2(d):at>5?'توقفت عند '+mm2(at):'';q('.c-bar').hidden=!d;const k=q('.c-bar input');if(d&&document.activeElement!==k)k.value=au.currentTime/d*1000;q('.c-0').hidden=!(at>5);
  const key=keyOf(s),g=getting.get(key),b=q('.c-off');b.hidden=framed||!self.indexedDB;b.classList.toggle('ok',saved.has(key)&&!g);b.querySelector('span').textContent=g?(g.all?`جارٍ الحفظ: ${MB(g.have)} من ${MB(g.all)} ميجابايت`:'جارٍ الحفظ…'):ask.k===key?ask.t:saved.has(key)?'محفوظة، تعمل بلا إنترنت':'احفظها للاستماع بلا إنترنت'}}
const mm2=x=>{x=Math.floor(x);const h=Math.floor(x/3600),z=n=>ar(String(n).padStart(2,'0'));return(h?ar(h)+':':'')+z(Math.floor(x/60)%60)+':'+z(x%60)};
const toggle=()=>au.paused?au.play().catch(()=>{}):au.pause();
for(const[s,id]of CARDS){const q=c=>$(id).querySelector(c),mine=()=>card===s&&live;
  q('.c-go').onclick=()=>mine()?toggle():play(s-1,s);
  q('.c-off').onclick=()=>saveTap(keyOf(s));
  q('.c-0').onclick=()=>{store.set(posK(s),0);if(mine())au.currentTime=0;drawCards()};
  q('.c-bar input').onchange=e=>{if(mine()&&au.duration)au.currentTime=e.target.value/1000*au.duration;e.target.blur()};
  q('select').innerHTML=RECITERS.map((r,i)=>`<option value="${i}">${r[0]}</option>`).join('');q('select').onchange=e=>setRec(e.target.value);
  // من يستمع ثم يفتح القراءة يصل إلى الآية التي يتلوها القارئ
  for(const l of $(id).querySelectorAll('a'))l.onclick=async e=>{if(!mine()||!playing)return;e.preventDefault();try{await loadQ()}catch{}location.hash=QD&&playing?'page-'+rowOf(playing)[2]:l.hash}}
addEventListener('pagehide',()=>keepPos());document.addEventListener('visibilitychange',()=>keepPos());
if('mediaSession'in navigator){const h=(k,f)=>{try{navigator.mediaSession.setActionHandler(k,f)}catch{}};h('play',()=>au.play());h('pause',()=>au.pause());
  h('seekbackward',()=>{au.currentTime=Math.max(0,au.currentTime-15)});h('seekforward',()=>{au.currentTime+=15})}
au.onplay=au.onpause=()=>{keepPos();drawCards();playUi();$('pl-pp').textContent=au.paused?'تشغيل':'إيقاف'};
au.onseeked=track;au.ontimeupdate=()=>{track();if(card&&Date.now()-posT>1000){posT=Date.now();drawCards();if(posT%5000<1000)keepPos()}$('pl-time').textContent=mm(au.currentTime)+' / '+mm(au.duration);if(au.duration)$('pl-seek').value=au.currentTime/au.duration*1000};
$('pl-seek').oninput=e=>{if(au.duration)au.currentTime=e.target.value/1000*au.duration};
$('pl-pp').onclick=()=>au.paused?au.play().catch(()=>{}):au.pause();$('pl-n').onclick=()=>tr<113&&play(tr+1);$('pl-p').onclick=()=>tr&&play(tr-1);$('pl-x').onclick=stop;

/* ---------- التنقل ---------- */
const GROUP={home:'home',quran:'quran',khatma:'quran',listen:'quran',adhkar:'adhkar',tasbih:'adhkar',prayer:'prayer',dua:'dua'};
function route(){
  const h=location.hash.slice(1),m=h.match(/^page-(\d+)(?:-(\d+))?$/),v=m?'quran':GROUP[h]?h:'home';
  if(!m)fromKh=false;closeReader();for(const s of document.querySelectorAll('main>section'))s.hidden=s.id!=='v-'+(v==='tasbih'?'adhkar':v);document.body.classList.toggle('at-home',v==='home');if(v==='home')drawCards();
  for(const a of $('nav').children)a.toggleAttribute('aria-current',a.hash==='#'+GROUP[v]);
  for(const n of document.querySelectorAll('.sub'))for(const a of n.children)a.toggleAttribute('aria-current',a.hash==='#'+v);
  if(v==='quran'){drawIndex();if(m)return openPage(+m[1],m[2]&&m[2]+':1')}
  if(v==='khatma')drawKhatma();if(v==='listen')drawListen();
  if(v==='tasbih'){set='tasbih';drawAdhkar()}if(v==='adhkar'){if(!set||set==='tasbih')set=nowSet;drawAdhkar()}
  if(v==='prayer'){drawPrayer();drawTimer()}if(v==='dua')drawDuas();if(v==='home'){drawKhatma();drawPrayer()}scrollTo(0,0)}
const showOn=()=>document.querySelectorAll('.chips [aria-pressed=true],.tabs [aria-pressed=true]').forEach(b=>{const c=b.parentNode,r=b.getBoundingClientRect(),q=c.getBoundingClientRect();if(r.width&&(r.left<q.left||r.right>q.right))c.scrollLeft+=r.left+r.width/2-q.left-q.width/2});
addEventListener('hashchange',()=>{route();showOn()});
document.addEventListener('click',e=>{
  const o=e.target.closest('[data-open]');if(o)set=o.dataset.open;
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.city){setCity(+d.city);return}
  if(d.lk){look=d.lk;store.set('look',look);drawLook();$('looks').querySelector(`[data-lk=${look}]`).focus();return}
  if(d.tick){const k=d.tick;ticks[k]=b.getAttribute('aria-pressed')!=='true';store.set('ticks',ticks);b.setAttribute('aria-pressed',ticks[k]);return}
  if(d.page){if(b.closest('#v-khatma')){location.hash='page-'+d.page;return}openPage(+d.page,d.ay)}
  else if(d.tr)play(+d.tr);else if(d.p){tb.i=+d.p;tb.n=0;store.set('tasbih',tb);drawTasbih()}
  else if(d.g){tb.goal=+d.g;tb.n=0;store.set('tasbih',tb);drawTasbih()}
  else if(d.d){kh.days=+d.d;kh.start=kd();saveKh();drawKhatma()}
  else if(d.w){who=d.w;drawDuas()}else if(d.t){qtab=d.t;$('q-find').value='';drawIndex()}
  else if(d.i)tapDhikr(+d.i);else if(d.copy)copy(dua(+d.copy,who)+'\n\n'+sig(who));
  else if(d.img)openImage(dua(+d.img,who),who);else if(d.qcopy)copy(AYAT[QDUAS[d.qcopy][0]]+'\n('+QDUAS[d.qcopy][1]+')');
  else if(d.set){set=d.set;if(set==='tasbih')location.hash='tasbih';else if(location.hash!=='#adhkar')location.hash='adhkar';else drawAdhkar()}});
$('hd-more').onclick=()=>{homeDua=(homeDua+1)%DUAS.length;drawHomeDua()};$('hd-img').onclick=()=>openImage(dua(homeDua,'d'),'d');
$('shot-x').onclick=()=>$('shot').close();$('shot-copy').onclick=()=>copy(shot.text);
$('shot-share').onclick=()=>navigator.share({files:[new File([shot.b],'dua.png',{type:'image/png'})]}).catch(()=>{});
$('t-big').onclick=()=>{tb.n=tb.goal&&tb.n>=tb.goal?1:tb.n+1;tb.total++;store.set('tasbih',tb);navigator.vibrate&&navigator.vibrate(tb.n===tb.goal?60:8);drawTasbih()};
$('t-reset').onclick=()=>{tb.n=0;store.set('tasbih',tb);drawTasbih()};
$('a-reset').onclick=()=>{delete dk[set];store.set('dhikr',dk);drawAdhkar()};
$('q-find').oninput=drawIndex;$('resume').onclick=()=>openPage(page);
$('r-back').onclick=()=>{location.hash==='#quran'?route():location.hash='quran'};
const markDone=()=>{if(done.has(page))return;done.add(page);saveKh();if(done.size===604)toast('اكتملت الختمة، تقبّل الله منك')};
let fromKh=false; // من فتح ورده من الختمة تُحسب له الصفحة عند الانتقال للتالية
const fwd=()=>{if(page>603){if(fromKh){markDone();drawDone()}return}if(fromKh)markDone();openPage(page+1)},bwd=()=>{if(page<2)return;openPage(page-1)};
$('r-next').onclick=fwd;$('r-prev').onclick=bwd;
$('r-play').onclick=()=>{if(live&&!au.paused)au.pause();else if(live&&!sel&&onPg(playing))toggle();else playAy(curAy())};
$('r-text').addEventListener('click',e=>{if(e.target.id==='pg'&&!swiped)tapPage(e);else if(!swiped&&!fs)tools($('tools').hidden)});
$('r-num').parentNode.onclick=()=>{$('tools').classList.remove('up');tools($('tools').hidden)};
$('tl-r').oninput=e=>{$('tl-n').textContent=`${ar(e.target.value)} من ٦٠٤، ${SURAHS[firstSur(+e.target.value)][0]}`};$('tl-r').onchange=e=>{openPage(+e.target.value)};
$('tl-play').onclick=()=>playAy(curAy());$('tl-taf').onclick=()=>openTaf(curAy());
$('tl-share').onclick=()=>{const k=curAy(),x=rowOf(k),t=`﴿${x[3]}﴾\n[${nameOf(k)}]`,u=location.href.split(/[?#]/)[0]+'#page-'+page;if(!framed&&navigator.share)navigator.share({text:t+'\n\n'+sig('d')+'\n'+u}).catch(()=>{});else copy(t+(framed?'':'\n'+u))};
$('tl-mark').onclick=()=>{const k=curAy();marks=marks.includes(k)?marks.filter(x=>x!==k):[k,...marks];store.set('marks',marks);toast(marks.includes(k)?'حُفظت العلامة: '+nameOf(k):'أُزيلت العلامة');drawTools()};
$('tl-done').onclick=()=>{if(done.has(page)){done.delete(page);saveKh()}else markDone();drawTools()};
$('tf-p').onclick=()=>tafGo(-1);$('tf-n').onclick=()=>tafGo(1);$('tf-x').onclick=()=>$('tafd').close();$('tf-c').onclick=()=>copy($('tf-a').textContent+'\n\n'+$('tf-t').textContent+'\n(التفسير الميسر)');
const drawSet=()=>{for(const b of $('s-view').children)b.setAttribute('aria-pressed',b.dataset.qv===(fs?'big':qv));$('s-size').hidden=!fs;$('s-rec').value=rec};
$('r-set').onclick=()=>{drawSet();$('setd').showModal()};$('s-x').onclick=()=>$('setd').close();$('r-idx').onclick=()=>$('r-back').onclick();
for(const i of['setd','tafd'])$(i).onclick=e=>{if(e.target===$(i))$(i).close()};
$('s-view').onclick=e=>{const v=e.target.closest('button')?.dataset.qv;if(!v)return;if(v==='big')fs=fs||27;else{fs=0;qv=v;store.set('qview',v)}store.set('fs2',fs);drawSet();openPage(page)};
$('r-big').onclick=()=>{fs=Math.min(45,fs+3);store.set('fs2',fs);openPage(page)};$('r-small').onclick=()=>{fs=Math.max(21,fs-3);store.set('fs2',fs);openPage(page)};
$('s-rec').innerHTML=RECITERS.map((x,i)=>`<option value="${i}">${x[0]}</option>`).join('');$('s-rec').onchange=e=>setRec(e.target.value);
let swiped=false;let tx,ty;$('reader').addEventListener('touchstart',e=>{swiped=false;tx=e.touches.length===1?e.touches[0].clientX:null;ty=e.touches[0].clientY},{passive:true});
$('reader').addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy)){swiped=true;setTimeout(()=>swiped=false,350);dx>0?fwd():bwd()}},{passive:true});
addEventListener('keydown',e=>{if($('reader').hidden||e.target.matches('input,select'))return;if(document.querySelector('dialog[open]'))return;if(e.key==='ArrowLeft')fwd();if(e.key==='ArrowRight')bwd()});
$('k-go').onclick=()=>{const w=wird();if(!w.rest){done=new Set;kh={done:[],days:kh.days,start:kd(),count:kh.count+1};saveKh();return drawKhatma()}let p=w.todo[0];if(!p)for(p=1;done.has(p);)p++;fromKh=true;location.hash='page-'+p};
$('k-reset').onclick=()=>{$('k-sure').hidden=false};$('k-no').onclick=()=>{$('k-sure').hidden=true};$('k-yes').onclick=()=>{done=new Set;kh={done:[],days:kh.days,start:kd(),count:kh.count};saveKh();$('k-sure').hidden=true;drawKhatma()};
$('l-rec').innerHTML=RECITERS.map((r,i)=>`<option value="${i}">${r[0]}</option>`).join('');const setRec=v=>{keepPos();rec=+v;store.set('qari',RECITERS[rec][1]);if(live)play(tr,card,+playing.split(':')[1]);drawCards()};$('l-rec').onchange=e=>setRec(e.target.value);
$('share').hidden=framed;$('share').onclick=()=>{const u=location.href.split('#')[0];navigator.share?navigator.share({title:document.title,text:sig('d')+'\nلا تنسهما من دعائك',url:u}).catch(()=>{}):copy(u)};
drawCards();drawHomeDua();drawPrayer();route();showOn();setInterval(drawPrayer,2e4);setInterval(drawTimer,1000);

/* التثبيت كتطبيق والعمل بلا إنترنت (في النسخة المنشورة فقط) */
if(!framed&&'serviceWorker'in navigator&&document.querySelector('link[rel=manifest]')){
  navigator.serviceWorker.register('sw.js').catch(()=>{});let ev;
  if(!matchMedia('(display-mode:standalone)').matches&&!navigator.standalone)$('inst').hidden=false;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e});addEventListener('appinstalled',()=>$('inst').hidden=true);
  const MC='ahlib-mushaf-1',MF=[...Array.from({length:604},(_,i)=>`mushaf/${P3(i+1)}.bin`),...['page-frames','surah-headers','ayah-markers','labels','margin-frames','opening-frames','muyassar'].map(k=>`mushaf/${k}.bin`)];let dl=false;
  const offState=async()=>{const c=await caches.open(MC),h=new Set((await c.keys()).map(q=>new URL(q.url).pathname.split('/').slice(-2).join('/')));return{c,need:MF.filter(f=>!h.has(f))}};
  const offShow=n=>{$('off').hidden=false;$('off-s').textContent=n?(dl?`جارٍ التحميل: ${ar(Math.floor((1-n/MF.length)*100))}٪`:'لقراءته بلا إنترنت، نحو ٤٣ ميجابايت'):'محفوظ كاملًا في جهازك';$('off-b').style.width=(1-n/MF.length)*100+'%'};
  async function offGet(){if(dl)return;dl=true;navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{});let{c,need}=await offState(),n=need.length,bad=0;offShow(n);
    const one=async()=>{for(let f;f=need.shift();){try{const q=await fetch(f);if(!q.ok)throw 0;await c.put(f,q);n--}catch{bad++}offShow(n)}};await Promise.all(Array.from({length:6},one));dl=false;offShow(n);toast(bad?'انقطع التحميل، اضغط لإكماله':'المصحف كاملًا محفوظ في جهازك')}
  offState().then(({need})=>{offShow(need.length);if(need.length&&(matchMedia('(display-mode:standalone)').matches||navigator.standalone)&&!(navigator.connection&&navigator.connection.saveData))offGet()});$('off').onclick=()=>offState().then(({need})=>need.length?offGet():toast('المصحف كاملًا محفوظ في جهازك'));
  $('inst').onclick=()=>ev?ev.prompt():$('instd').showModal();$('inst-x').onclick=()=>$('instd').close()}
