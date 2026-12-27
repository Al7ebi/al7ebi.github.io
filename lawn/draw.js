// الرسم: كل شكل قائمة أجزاء. f = مساحة، s = خط بعرض. ثم يُقسم الشكل آلياً إلى خانات بعدد الأيام.
const SH={
heart:['قلب',[['f','M100 182C40 138 14 104 14 68C14 38 36 18 62 18C80 18 93 28 100 42C107 28 120 18 138 18C164 18 186 38 186 68C186 104 160 138 100 182Z']]],
butterfly:['فراشة',[['f','M96 92C80 40 40 14 16 26C0 36 10 92 40 104C20 112 18 150 38 170C60 184 88 150 96 116Z'],['f','M104 92C120 40 160 14 184 26C200 36 190 92 160 104C180 112 182 150 162 170C140 184 112 150 104 116Z'],['s','M100 72V142',9]],'M100 68C96 50 86 42 78 38M100 68C104 50 114 42 122 38'],
tree:['شجرة',[['f','M86 190L92 120H108L114 190Z'],['f','M100 12a40 40 0 0 1 38 28a38 38 0 0 1 22 66a34 34 0 0 1-42 24h-36a34 34 0 0 1-42-24a38 38 0 0 1 22-66a40 40 0 0 1 38-28Z']]],
palm:['نخلة',[['s','M100 184C106 150 97 120 100 82',17],['s','M100 80C80 48 46 46 18 76',18],['s','M100 80C120 48 154 46 182 76',18],['s','M100 80C76 74 48 90 38 128',17],['s','M100 80C124 74 152 90 162 128',17],['s','M100 80C94 48 78 26 52 18',17],['s','M100 80C106 48 122 26 148 18',17],['s','M58 186H142',14]]],
mosque:['مسجد',[['f','M52 108C52 74 84 62 100 34C116 62 148 74 148 108Z'],['f','M40 108H160V188H40Z'],['f','M12 70L23 40L34 70V188H12Z'],['f','M166 70L177 40L188 70V188H166Z'],['s','M100 36V18',6]],'M84 188V154C84 140 96 136 100 126C104 136 116 140 116 154V188M12 92H34M166 92H188M40 108H160'],
crescent:['هلال',[['f','M118 14A88 88 0 1 0 186 132A72 72 0 0 1 118 14Z'],['f','M150 40l8 16 18 3-13 12 3 18-16-9-16 9 3-18-13-12 18-3Z']]],
lantern:['فانوس',[['s','M100 22a8 8 0 1 1 .1 0',5],['f','M100 24L138 58H62Z'],['f','M58 60H142L154 98L134 162H66L46 98Z'],['f','M60 164H140V188H60Z']],'M62 58H138M66 163H134M82 60L78 162M118 60L122 162'],
dallah:['دلّة',[['s','M97 12V24',9],['f','M68 58L97 22L126 58Z'],['f','M64 60H130L142 100C158 140 152 170 138 188H58C42 170 38 140 54 100Z'],['f','M132 78C152 74 160 58 194 48C178 72 168 104 144 114Z'],['s','M58 72C16 64 8 122 46 148',11]],'M64 60H130M54 100H142'],
khatam:['نجمة ثمانية',[['f','M40 40H160V160H40Z'],['f','M100 15L185 100L100 185L15 100Z']]],
bottle:['قارورة ماء',[['f','M82 10H118V34C118 46 142 52 142 74V174Q142 190 126 190H74Q58 190 58 174V74C58 52 82 46 82 34Z']],'M82 30H118'],
leaf:['ورقة',[['f','M26 176C8 90 60 20 182 18C186 130 120 188 26 176Z']],'M16 190C56 130 100 90 150 50'],
wave:['موجة',[['f','M8 186V120C30 58 80 16 134 24C174 30 194 62 184 90C176 72 156 62 140 72C118 86 126 120 150 130C166 136 182 132 192 124V186Z']]],
lungs:['رئتان',[['f','M88 84C84 50 70 34 56 40C28 54 12 110 14 160C16 186 44 182 64 170C84 160 90 150 90 130Z'],['f','M112 84C116 50 130 34 144 40C172 54 188 110 186 160C184 186 156 182 136 170C116 160 110 150 110 130Z'],['s','M100 14V74',14],['s','M84 98L100 72L116 98',10]]],
bulb:['لمبة',[['f','M100 12C58 12 32 42 32 76C32 108 62 122 68 150H132C138 122 168 108 168 76C168 42 142 12 100 12Z'],['f','M70 154H130V172H70Z'],['f','M80 175H120L112 190H88Z']],'M84 150L78 92L100 104L122 92L116 150'],
mountain:['جبل وشروق',[['f','M146 58a30 30 0 1 1-60 0a30 30 0 1 1 60 0Z'],['f','M4 186L68 76L104 132L132 94L196 186Z']]],
turtle:['سلحفاة',[['s','M132 66L152 32',22],['s','M74 66L52 36',20],['s','M132 142L152 174',22],['s','M74 142L52 172',20],['s','M40 104L18 110',9],['f','M196 102a20 16 0 1 1-40 0a20 16 0 1 1 40 0Z'],['f','M162 104a61 48 0 1 1-122 0a61 48 0 1 1 122 0Z']]],
shapebook:['كتاب مفتوح',[['f','M100 50C76 28 40 28 10 38V162C40 152 76 152 100 172C124 152 160 152 190 162V38C160 28 124 28 100 50Z']],'M100 50V172'],
bag:['صرّة ادخار',[['f','M72 16C90 26 110 26 128 16L116 48C164 76 184 124 174 162C168 186 150 190 100 190C50 190 32 186 26 162C16 124 36 76 84 48Z']],'M80 48H120'],
foot:['خطوة',[['f','M70 18C102 4 134 26 134 68C134 94 126 106 122 124H74C70 100 52 88 50 62C50 40 56 26 70 18Z'],['f','M76 130H122C128 162 122 190 100 190C76 190 72 162 76 130Z']]],
candles:['شموع',[['s','M33 92V188',5],['f','M17 110H49V170H17Z'],['s','M78 56V158',5],['f','M62 78H94V140H62Z'],['s','M123 76V152',5],['f','M107 94H139V134H107Z'],['s','M168 10V124',5],['f','M152 28H184V104H152Z']]],
dumbbell:['دمبل',[['f','M34 52H60V148H34Z'],['f','M140 52H166V148H140Z'],['f','M10 72H31V128H10Z'],['f','M169 72H190V128H169Z'],['s','M56 100H144',22]]],
runner:['عدّاء',[['s','M132 26h.1',32],['s','M118 62L94 108',30],['s','M116 60L146 86L172 68',14],['s','M108 58L74 64L58 94',14],['s','M98 110L132 132L124 180',19],['s','M92 110L68 146L24 150',18]]],
sit:['جلسة هدوء',[['s','M100 32h.1',38],['s','M100 82V136',46],['s','M80 74L50 112L42 148',14],['s','M120 74L150 112L158 148',14],['s','M34 172C80 150 120 150 166 172',28]]],
hiker:['ماشي',[['s','M106 26h.1',32],['s','M104 62L98 108',30],['s','M74 62V98',22],['s','M110 64L142 94',13],['s','M142 66L154 188',7],['s','M100 112L124 146L126 186',19],['s','M96 112L80 148L56 184',18]]],
jar:['مرطبان السنة',[['f','M58 12H142V34H58Z'],['f','M62 38H138C162 46 174 62 174 86V162Q174 190 146 190H54Q26 190 26 162V86C26 62 38 46 62 38Z']]]};
const DG=['M22 10C2 10 2 82 22 82C42 82 42 10 22 10Z','M10 24L27 10V82','M6 28C8 4 40 6 38 30C36 48 14 60 6 82H40','M8 16C24 4 42 14 36 32C34 40 26 43 20 43C34 43 42 52 38 66C34 84 12 86 5 74','M30 82V10L4 60H42','M38 10H12L9 42C26 32 42 44 38 62C34 84 12 86 5 74','M34 10C10 26 2 50 8 66C14 86 38 82 38 62C38 44 16 40 8 58','M5 10H40L16 82','M22 44C4 40 4 10 22 10C40 10 40 40 22 44C0 48 0 82 22 82C44 82 44 48 22 44Z','M10 82C34 66 42 42 36 26C30 8 6 10 6 30C6 48 28 52 36 34'];
const shapeOf=n=>{if(n.startsWith('#')){const d=n.slice(1);return{w:212,h:96,p:[...d].map((c,i)=>['s',DG[+c],15,5+i*52,2])}}const s=SH[n];return{w:200,h:200,p:s[1],l:s[2]}};
const YV={classic:'شبكة السنة',sadu:'سدو',radial:'دائرة السنة',rings:'حلقات الشجرة',arc:'قوس السنة',fan:'مروحة الشهور',book:'كتاب التقويم',jar:'مرطبان السنة',number:'رقم السنة'};
const MV={cal:'تقويم الشهر',ring:'حلقة الشهر',hcircle:'دائرة العادات',harc:'قوس العادات'};
const viewName=v=>YV[v]||MV[v]||(v==='grid'?'شبكة':SH[v][0]);
const isY=v=>v in YV;
const P2=n=>String(n).padStart(2,'0'),K=d=>d.getFullYear()+'-'+P2(d.getMonth()+1)+'-'+P2(d.getDate()),D=k=>{const[y,m,d]=k.split('-');return new Date(+y,m-1,+d)},plus=(k,n)=>{const d=D(k);d.setDate(d.getDate()+n);return K(d)},TODAY=()=>K(new Date());
const dim=(y,m)=>new Date(y,m+1,0).getDate(),key=(y,m,d)=>y+'-'+P2(m+1)+'-'+P2(d),R=n=>Math.round(n*10)/10;
const mix=(a,t)=>'#'+[1,3,5].map(i=>{const v=parseInt(a.slice(i,i+2),16);return P2(Math.round(v+(255-v)*t).toString(16)).slice(-2)}).join('');
const memo={};
function inside(s){const c=document.createElement('canvas');c.width=s.w;c.height=s.h;const x=c.getContext('2d',{willReadFrequently:true});x.lineCap=x.lineJoin='round';
 for(const[t,d,w,tx,ty]of s.p){x.setTransform(1,0,0,1,tx||0,ty||0);const p=new Path2D(d);if(t==='f')x.fill(p);else{x.lineWidth=w;x.stroke(p)}}
 const a=x.getImageData(0,0,s.w,s.h).data,o=[];for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++)if(a[(j*s.w+i)*4+3]>120)o.push([i+.5,j+.5]);return o}
function order(c,n,h){const area=c.length?h/Math.max(4,Math.sqrt(n)):1;return c.sort((a,b)=>Math.floor(b[1]/area)-Math.floor(a[1]/area)||b[0]-a[0])}
function split(n,N){const mk='v'+n+N;if(memo[mk])return memo[mk];const s=shapeOf(n),all=inside(s),st=Math.max(1,Math.floor(all.length/(N*(N>100?14:30)))),q=all.filter((_,i)=>i%st===0);
 let c=Array.from({length:N},(_,i)=>q[Math.floor((i+.5)*q.length/N)].slice());
 for(let it=0;it<(N>100?9:18);it++){const a=c.map(()=>[0,0,0]);for(const p of q){let b=0,bd=1e9;for(let i=0;i<N;i++){const dx=p[0]-c[i][0],dy=p[1]-c[i][1],d=dx*dx+dy*dy;if(d<bd){bd=d;b=i}}a[b][0]+=p[0];a[b][1]+=p[1];a[b][2]++}c=c.map((o,i)=>a[i][2]?[a[i][0]/a[i][2],a[i][1]/a[i][2]]:o)}
 order(c,N,s.h);
 const cells=c.map((p,i)=>{let g=[[-4,-4],[s.w+4,-4],[s.w+4,s.h+4],[-4,s.h+4]];c.forEach((o,j)=>{if(i===j)return;const mx=(p[0]+o[0])/2,my=(p[1]+o[1])/2,nx=o[0]-p[0],ny=o[1]-p[1],r=[];for(let k=0;k<g.length;k++){const A=g[k],B=g[(k+1)%g.length],a=(A[0]-mx)*nx+(A[1]-my)*ny,b=(B[0]-mx)*nx+(B[1]-my)*ny;if(a<=0)r.push(A);if(a*b<0){const t=a/(a-b);r.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t])}}g=r});return{p:'M'+g.map(v=>R(v[0])+' '+R(v[1])).join('L')+'Z',x:p[0],y:p[1]}});
 return memo[mk]={s,cells}}
function dots(n,N){const mk='d'+n+N;if(memo[mk])return memo[mk];const s=shapeOf(n),all=inside(s),set=new Set(all.map(p=>(p[0]|0)+','+(p[1]|0)));let lo=1.5,hi=40,best=[];
 for(let k=0;k<16;k++){const g=(lo+hi)/2,o=[];let r=0;for(let y=g/2;y<s.h;y+=g*.866,r++)for(let x=(r%2?g:g/2);x<s.w;x+=g)if(set.has((x|0)+','+(y|0)))o.push([x,y]);if(o.length>=N){best=o;best.g=g;lo=g}else hi=g}
 const g=best.g||2;best=best.sort((a,b)=>b[1]-a[1]||b[0]-a[0]).slice(0,N);return memo[mk]={s,c:best,g}}
const prims=(s,at)=>s.p.map(([t,d,w,tx,ty])=>`<path d="${d}" ${tx!=null?`transform="translate(${tx} ${ty})"`:''} ${t==='f'?at(0):at(w)}/>`).join('');
const pol=(cx,cy,r,a)=>R(cx+r*Math.sin(a))+' '+R(cy-r*Math.cos(a));
const arcCell=(cx,cy,r0,r1,a0,a1)=>{const l=a1-a0>Math.PI?1:0;return{p:`M${pol(cx,cy,r1,a0)}A${R(r1)} ${R(r1)} 0 ${l} 1 ${pol(cx,cy,r1,a1)}L${pol(cx,cy,r0,a1)}A${R(r0)} ${R(r0)} 0 ${l} 0 ${pol(cx,cy,r0,a0)}Z`,x:cx+(r0+r1)/2*Math.sin((a0+a1)/2),y:cy-(r0+r1)/2*Math.cos((a0+a1)/2)}};
const box=(x,y,w,h,r=2.5)=>({p:`M${R(x+r)} ${R(y)}h${R(w-2*r)}a${r} ${r} 0 0 1 ${r} ${r}v${R(h-2*r)}a${r} ${r} 0 0 1-${r} ${r}h-${R(w-2*r)}a${r} ${r} 0 0 1-${r}-${r}v-${R(h-2*r)}a${r} ${r} 0 0 1 ${r}-${r}Z`,x:x+w/2,y:y+h/2});
const txt=(x,y,t,s=9,f='var(--mut)',w=500)=>`<text x="${R(x)}" y="${R(y)}" font-size="${s}" text-anchor="middle" fill="${f}" font-weight="${w}" font-family="IBM Plex Sans Arabic,Tahoma,sans-serif">${t}</text>`;
let uid=0;
function color(b,k){const i=b.marks.findIndex(m=>m.k===k);if(i<0)return null;const m=b.marks[i];if(m.c)return m.c;const p=PAL[b.pal]||PAL[0];if(b.kind==='a')return mix(p[0],i/b.marks.length*.95);if((b.kind==='y'||b.kind==='w')&&i)return MUTED;return p[i%p.length]}
const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return v[0]*.3+v[1]*.59+v[2]*.11};
const months=(b,off)=>{const now=new Date(),m0=b.from?+b.from.slice(5)-1:0,y0=b.from?+b.from.slice(0,4):now.getFullYear();return Array.from({length:12},(_,i)=>{const d=new Date(y0+off,m0+i,1);return[d.getFullYear(),d.getMonth()]})};
// o: {off, ym:[y,m], nums, live}
function draw(b,v,o={}){const id='g'+(++uid),defs=[],gr={};let W=200,H=200,out='',pre='',post='';const td=TODAY();
 const fill=k=>{const e=b.e[k];if(!e||!e.m)return null;const c=e.m.map(m=>color(b,m)).filter(Boolean);if(!c.length)return null;if(c.length===1)return c[0];const q=c.join('');if(!gr[q]){gr[q]=id+'c'+Object.keys(gr).length;defs.push(`<linearGradient id="${gr[q]}" x1="0" y1="0" x2="1" y2="0">${c.map((x,i)=>`<stop offset="${i/c.length}" stop-color="${x}"/><stop offset="${(i+1)/c.length}" stop-color="${x}"/>`).join('')}</linearGradient>`)}return`url(#${gr[q]})`};
 const cell=(g,k,n,s=8,f)=>{const c=f===undefined?fill(k):f,t=o.live&&k===td;return`<path d="${g.p}" fill="${c||'var(--empty)'}" ${o.live?`data-d="${k}"`:''} ${t?'stroke="var(--ink)" stroke-width="2.4" paint-order="stroke"':`stroke="var(--card)" stroke-width="${W>300?.5:.9}"`}/>`+(o.nums&&n?`<g pointer-events="none">${txt(g.x,g.y+s*.35,n,s,c?(c[0]==='#'&&lum(c)>150?'#2b0a17':'#fff'):'var(--mut)')}</g>`:'')};
 const shape=(name,ks)=>{const{s,cells}=split(name,ks.length);W=s.w;H=s.h;defs.push(`<mask id="${id}m" maskUnits="userSpaceOnUse" x="-6" y="-6" width="${W+12}" height="${H+12}">${prims(s,w=>w?`fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:'fill="#fff"')}</mask>`);
  out=`<g mask="url(#${id}m)">${cells.map((c,i)=>cell(c,ks[i],i+1,ks.length>40?6.5:8.5)).join('')}</g>`+(s.l?`<path d="${s.l}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>`:'')};
 if(b.kind==='g'){const N=Math.min(1000,Math.max(10,Math.round(b.goal))),{s,c,g}=dots(SH[v]?v:'khatam',N),per=b.goal/N,pal=PAL[b.pal];W=s.w;H=s.h;const ev=Object.keys(b.e).filter(k=>b.e[k].v>0).sort();let i=0,sum=0,ei=0;const cs=[];for(const k of ev){sum+=b.e[k].v;const to=Math.min(N,Math.floor(sum/per+1e-6));for(;i<to;i++)cs[i]=pal[(+k.slice(5,7)-1)%7]}
  out=c.map((p,j)=>`<circle cx="${R(p[0])}" cy="${R(p[1])}" r="${R(g*.41)}" fill="${cs[j]||'var(--empty)'}"/>`).join('')}
 else if(b.period==='66'&&!isY(v)){const ks=Array.from({length:66},(_,i)=>plus(b.start,i));if(SH[v])shape(v,ks);else if(v==='ring'){ks.forEach((k,i)=>out+=cell(arcCell(100,100,62,98,i*Math.PI/33,(i+1)*Math.PI/33),k,i+1,6));post=txt(100,110,ks.filter(k=>fill(k)).length,34,'var(--ink)',700)}else ks.forEach((k,i)=>out+=cell(box(200-((i%11)+1)*18-1,(i/11|0)*32+5,16.5,30),k,i+1))}
 else if(isY(v)){const ms=months(b,o.off||0),all=[];ms.forEach(([y,m],mi)=>{for(let d=1;d<=dim(y,m);d++)all.push([key(y,m,d),mi,d])});const N=all.length,T=Math.PI*2;
  if(v==='classic'){W=268;H=516;ms.forEach(([y,m],i)=>pre+=txt(W-24-i*20-9,11,m+1,10));for(let d=1;d<=31;d++)if(d===1||d%5===0)pre+=txt(W-9,16+(d-1)*16+11,d,9);for(const[k,m,d]of all)out+=cell(box(W-24-m*20-19,16+(d-1)*16,18.5,14.5),k)}
  else if(v==='sadu'){const C=27,w=10,h=13;W=C*w+w;H=Math.ceil(N/C)*h;all.forEach(([k],i)=>{const r=i/C|0,c=i%C,x=W-(c+2)*w+(0),y=r*h,up=(r+c)%2;out+=cell({p:up?`M${x} ${y+h}h${2*w}L${x+w} ${y}Z`:`M${x} ${y}h${2*w}L${x+w} ${y+h}Z`,x:x+w,y:y+h/2},k)})}
  else if(v==='radial'){W=H=240;for(const[k,m,d]of all){const r=22+(d-1)*2.75;out+=cell(arcCell(120,120,r,r+2.75,m*T/12+.015,(m+1)*T/12-.015),k)}ms.forEach(([y,m],i)=>{const a=(i+.5)*T/12;post+=txt(120+114*Math.sin(a),123-114*Math.cos(a),m+1,10)})}
  else if(v==='rings'){W=H=240;for(const[k,m,d]of all){const n=dim(...ms[m]),r=20+m*8.2;out+=cell(arcCell(120,120,r,r+7.6,(d-1)*T/n,d*T/n),k)}}
  else if(v==='arc'){W=260;H=136;for(const[k,m,d]of all){const n=dim(...ms[m]),r=22+m*8.8,a=Math.PI/2;out+=cell(arcCell(130,132,r,r+8.2,-a+(d-1)*Math.PI/n,-a+d*Math.PI/n),k)}}
  else if(v==='fan'){W=260;H=150;for(const[k,m,d]of all){const s=Math.PI*1.06/12,a0=-Math.PI*.53+m*s+.02,sw=(s-.04)/4,row=(d-1)>>2,c=(d-1)%4,r=26+row*12.2;out+=cell(arcCell(130,132,r,r+11.6,a0+c*sw,a0+(c+1)*sw),k)}}
  else if(v==='book'){W=252;H=284;for(const[k,m,d]of all){const f=new Date(...ms[m],1).getDay(),q=f+d-1,x0=W-(m%3)*86-80,y0=(m/3|0)*71+13;out+=cell(box(x0+(6-q%7)*11,y0+(q/7|0)*9.4,10,8.6,1.5),k)}ms.forEach(([y,m],i)=>pre+=txt(W-(i%3)*86-42,(i/3|0)*71+9,MON[m],8.5))}
  else if(v==='jar')shape('jar',all.map(a=>a[0]));else shape('#'+ms[11][0],all.map(a=>a[0]))}
 else{const[y,m]=o.ym||[new Date().getFullYear(),new Date().getMonth()],n=dim(y,m),ks=Array.from({length:n},(_,i)=>key(y,m,i+1));
  if(v==='cal'||v==='grid'){const f=new Date(y,m,1).getDay();W=210;const rows=Math.ceil((f+n)/7);H=16+rows*30;DAY.forEach((d,i)=>pre+=txt(W-i*30-15,10,d.replace('ال','').slice(0,3),8));ks.forEach((k,i)=>{const q=f+i;out+=cell(box(W-(q%7+1)*30+1,16+(q/7|0)*30,28,28,4),k,i+1,10)})}
  else if(v==='hcircle'||v==='harc'){const M=b.marks,full=v==='hcircle',sp=full?Math.PI*1.72:Math.PI,s0=full?.02:-Math.PI/2,rw=Math.min(17,70/M.length);W=220;H=full?220:118;const cy=full?110:112;M.forEach((q,j)=>{const r=104-(j+1)*rw;ks.forEach((k,i)=>{const e=b.e[k],on=e&&e.m&&e.m.includes(q.k);out+=cell(arcCell(110,cy,r,r+rw-1,s0+i*sp/n,s0+(i+1)*sp/n),k,'',7,on?color(b,q.k):null)})});}
  else if(v==='ring'){W=H=200;ks.forEach((k,i)=>out+=cell(arcCell(100,100,58,98,i*Math.PI*2/n,(i+1)*Math.PI*2/n),k,i+1,8));post=txt(100,108,ks.filter(k=>fill(k)).length,38,'var(--ink)',700)+txt(100,126,'من '+n,11)}
  else shape(v,ks)}
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label||viewName(v)}"><defs>${defs.join('')}</defs>${pre}${out}${post}</svg>`}
