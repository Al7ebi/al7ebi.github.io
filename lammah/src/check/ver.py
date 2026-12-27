import json,itertools,sys,collections
from fractions import Fraction as F
from pysat.solvers import Glucose4
from pysat.card import CardEnc
D='/home/claude/al7ebi.github.io/lammah/data/'
dump={(r['s'],r['l'],r['i'],r['L']):r for r in json.load(open('/tmp/v/dump.json'))}
bad=[];warn=[];seen=collections.Counter()
class Sat:
  def __init__(s): s.n=0; s.c=[]
  def v(s): s.n+=1; return s.n
  def add(s,*c): s.c.append(list(c))
  def exact(s,l,k):
    if k<0 or k>len(l): s.add(); return
    e=CardEnc.equals(lits=l,bound=k,top_id=s.n); s.n=max(s.n,e.nv); s.c+=e.clauses
  def sols(s,vars,lim=2,valid=lambda m:None):
    S=Glucose4(bootstrap_with=s.c); o=[]
    while len(o)<lim and S.solve():
      m=set(x for x in S.get_model() if x>0); x=valid(m)
      if x is not None:
        for z in x: S.add_clause(z)
        continue
      o.append(m); S.add_clause([-v if v in m else v for v in vars])
    return o
def nbr(i,w,h):
  x,y=i%w,i//w; return [b*w+a for a,b in((x-1,y),(x+1,y),(x,y-1),(x,y+1)) if 0<=a<w and 0<=b<h]
def unit(segs):
  # يحول الخطوط لمجموعة نقاط عينة هندسية مستقلة: كل خط -> (طرفان مرتبان)
  return {tuple(sorted([(round(a,2),round(b,2)),(round(c,2),round(d,2))])) for a,b,c,d in segs}
def ext(P): return max(p[0] for p in P),max(p[1] for p in P)
def pts(s):
  if s['t']=='g': return [(x,y) for y in range(s['h']) for x in range(s['w'])]
  if s['t']=='o': n=s['n']; return [(x,y) for y in range(n) for x in range(n) if x in(0,n-1) or y in(0,n-1)]
  if s['t']=='8': return [(x,y) for x in(0,4.8) for y in(0,4.8)]
  r=s['r']; return [(0,r*.8660254),(2*r,0),(2*r,2*r*.8660254)]
def tr(sg,t,W,H):
  f={'mx':lambda x,y:(W-x,y),'my':lambda x,y:(x,H-y),'r90':lambda x,y:(H-y,x),'r180':lambda x,y:(W-x,H-y),'r270':lambda x,y:(y,W-x),None:lambda x,y:(x,y)}[t]
  return {tuple(sorted([tuple(round(v,2) for v in f(*a)),tuple(round(v,2) for v in f(*b))])) for a,b in sg}
def close(A,B):
  k=lambda S:sorted((round(a[0]*20),round(a[1]*20),round(b[0]*20),round(b[1]*20)) for a,b in S)
  if len(A)!=len(B): return False
  B=list(B)
  for a,b in A:
    m=[q for q in B if all(abs(q[i][j]-(a,b)[i][j])<.03 for i in(0,1) for j in(0,1)) or all(abs(q[1-i][j]-(a,b)[i][j])<.03 for i in(0,1) for j in(0,1))]
    if not m: return False
    B.remove(m[0])
  return True
RGB={'rgb(229, 83, 61)':0,'rgb(34, 87, 181)':1,'rgb(240, 138, 29)':2,'rgb(31, 160, 149)':3,'rgb(132, 64, 168)':4,'rgb(238, 143, 192)':5,'rgb(125, 185, 61)':6,'rgb(91, 184, 234)':7,'rgb(138, 90, 59)':8,'rgb(249, 216, 52)':9,'w':-1,'-':-2}
def norm(c): 
  a=min(x for x,y in c);b=min(y for x,y in c); return tuple(sorted((x-a,y-b) for x,y in c))
def rots(c): 
  o=[];c=[tuple(p) for p in c]
  for _ in range(4): o.append(norm(c)); c=[(-y,x) for x,y in c]
  return o
def mir(c): return [(-x,y) for x,y in c]
def fold3(c):
  # طي بمتجهات ثلاثية: لكل خلية ناظم ومحاور
  P={tuple(p):i for i,p in enumerate(c)}; N={}
  neg=lambda v:tuple(-x for x in v)
  st=[(tuple(c[0]),(1,0,0),(0,1,0),(0,0,1))]
  while st:
    p,u,v,n=st.pop()
    if P[p] in N: continue
    N[P[p]]=n; x,y=p
    for q,a in (((x+1,y),(neg(n),v,u)),((x-1,y),(n,v,neg(u))),((x,y+1),(u,neg(n),v)),((x,y-1),(u,n,neg(v)))):
      if q in P and P[q] not in N: st.append((q,)+a)
  return N
AL={'ar':'أبتثجحخدذرزسشصضطظعغفقكلمنهوي','en':'ABCDEFGHIJKLMNOPQRSTUVWXYZ'}
def fams(v):
  # v قائمة فيها None؛ يرجع توقعات كل عائلة قواعد تنطبق
  n=len(v);K=[(i,x) for i,x in enumerate(v) if x is not None];out={}
  def fit(name,basis):
    # حل خطي بمتغيرات basis
    import sympy
  def lin(name,rows):
    k=len(rows[0]);M=[[F(a) for a in rows[i]]+[F(x)] for i,x in K];r=0;pv=[]
    for c in range(k):
      p=next((i for i in range(r,len(M)) if M[i][c]!=0),None)
      if p is None: return
      M[r],M[p]=M[p],M[r];d=M[r][c];M[r]=[a/d for a in M[r]]
      for i in range(len(M)):
        if i!=r and M[i][c]!=0: f=M[i][c];M[i]=[a-f*b for a,b in zip(M[i],M[r])]
      r+=1
    if any(m[k]!=0 for m in M[r:]) or len(K)<=k: return
    s=[M[i][k] for i in range(k)]; out[name]=[sum(a*b for a,b in zip(rows[i],s)) for i in range(n)]
  lin('حسابية',[[1,i] for i in range(n)]); lin('تربيعية',[[1,i,i*i] for i in range(n)])
  lin('فرقان متناوبان',[[1,(i+1)//2,i//2] for i in range(n)]); lin('سلسلتان',[[i%2==0,(i//2)*(i%2==0),i%2==1,(i//2)*(i%2==1)] for i in range(n)])
  for m in (2,3):
    for c in range(-5,8):
      for a in range(1,40):
        s=[a]
        while len(s)<n: s.append(s[-1]*m+c)
        if all(s[i]==x for i,x in K): out[f'×{m}{c:+}']=s
  for a in range(1,60):
    for b in range(1,60):
      s=[a,b]
      while len(s)<n: s.append(s[-1]+s[-2])
      if all(s[i]==x for i,x in K): out['فيبوناتشي']=s
    for e in range(1,8):
      s=[a]
      while len(s)<n: s.append(s[-1]+e if len(s)%2 else s[-1]*2)
      if all(s[i]==x for i,x in K): out['+ثم×']=s
  return out
def ver(s,l,i,L,p,k):
  r=dump[(s,l,i,L)]; E=[]; e=E.append
  if s=='paint':
    if k=='pmap':
      n,c=p['g']['n'],p['g']['c'];a=p['ans']
      for x in range(n*n):
        for y in range(n*n):
          if x!=y and max(abs(x%n-y%n),abs(x//n-y//n))==1 and c[x]!=c[y] and a[c[x]]==a[c[y]]: e('لونان متلامسان متشابهان')
      if any(p['fix'][z]!=a[z] for z in p['lock']): e('المقفل يخالف الحل')
      for z in range(max(c)+1):
        q=[t for t in range(n*n) if c[t]==z];st=[q[0]];S={q[0]}
        while st:
          for y in nbr(st.pop(),n,n):
            if c[y]==z and y not in S:S.add(y);st.append(y)
        if len(S)!=len(q): e('منطقة مقسومة قطعتين')
      return E
    T=r['t'];d=0;tot=len(T)
    MX={frozenset((0,1)):4,frozenset((0,9)):2,frozenset((1,9)):6}
    for j in range(tot):
      t=RGB[T[j]]
      if k=='phalf':
        w=RGB[r['ff'][j]];f=RGB[r['f'][j]]
        if f>=0 and f!=t:d+=1
      else:
        w=RGB[r['m'][0][j]]
        if 'key' in p: w=dict(map(tuple,p['key'])).get(w,w)
        if 'm2' in p:
          z=RGB[r['m'][1][j]]; w=max(w,z) if w<0 or z<0 or w==z else MX[frozenset((w,z))]
      d+=w!=t
    if d>3: e(f'التلوين المحفوظ يخالف المطلوب ({d}/{tot} عينة)')
    return E
  if s=='dots' or k in('slither','mdots'):
    if p['b']=='cells':
      w=p['w'];m=p['m'];n=len(m)
      x={'ccopy':m,'cinv':[0 if v else 1 for v in m],'cmir':[m[j//w*w+w-1-j%w] for j in range(n)],'cadd':[a or b for a,b in zip(m,p.get('m2',m))]}[k]
      if x!=p['ans']: e('الخرز المحفوظ غلط')
      if k=='cadd' and any(a and b for a,b in zip(m,p['m2'])): e('خرزتان بنفس المكان')
      return E
    T=unit(r['t'])
    if k=='slither':
      W=p['s']['w'];n=W-1;S=Sat();h={};vv={}
      for y in range(W):
        for x in range(n):h[x,y]=S.v();vv[y,x]=S.v()   # vv[x,y] عمودي
      for y in range(n):
        for x in range(n):
          c=p['clue'][y*n+x]
          if c>=0:S.exact([h[x,y],h[x,y+1],vv[x,y],vv[x+1,y]],c)
      inc={}
      for (x,y),q in h.items():
        for t in((x,y),(x+1,y)):inc.setdefault(t,[]).append(q)
      for (x,y),q in vv.items():
        for t in((x,y),(x,y+1)):inc.setdefault(t,[]).append(q)
      for q in inc.values():
        for a in q:
          S.add(-a,*[b for b in q if b!=a])
        for t in itertools.combinations(q,3):S.add(*[-a for a in t])
      ed={**{q:((x,y),(x+1,y)) for (x,y),q in h.items()},**{q:((x,y),(x,y+1)) for (x,y),q in vv.items()}}
      def one(m):
        on=[q for q in ed if q in m]
        if not on:return [[q for q in ed]]
        S1={on[0]};ch=1
        while ch:
          ch=0;P={t for q in S1 for t in ed[q]}
          for q in on:
            if q not in S1 and (ed[q][0] in P or ed[q][1] in P):S1.add(q);ch=1
        if len(S1)==len(on):return None
        alone=all(c<0 or sum(q in S1 for q in(h[j%n,j//n],h[j%n,j//n+1],vv[j%n,j//n],vv[j%n+1,j//n]))==c for j,c in enumerate(p['clue']))
        return [[-q for q in S1]+[-z] for z in ed if z not in S1] if alone else [[-q for q in S1]]
      o=S.sols(list(ed),2,one)
      if len(o)!=1:e(f'عدد الحلول {len(o)}+')
      elif {tuple(sorted(ed[q])) for q in ed if q in o[0]}!={tuple(sorted(((a),(b)))) for a,b in T}: e('السور المحفوظ غلط')
      return E
    W,H=ext(pts(p['s'])); M=[unit(m) for m in r['m']]
    if k=='dhalf': want=unit(r['tf'])|tr(unit(r['tf']),'mx',W,H)
    elif k=='dbig': want=None
    elif k=='dadd': want=M[0]|M[1]
    elif k=='dsub': want=M[0]-M[1]
    elif k=='dxor': want=M[0]^M[1]
    else: want=tr(M[0],p.get('tf'),W,H)
    if k=='dsub' and not M[1]<=M[0]: e('المطروح فيه خط مو بالأول')
    if k=='dbig':
      tot=lambda S:sum(((a[0]-b[0])**2+(a[1]-b[1])**2)**.5 for a,b in S)
      B=tr(M[0],None,0,0);B={((2*a[0],2*a[1]),(2*b[0],2*b[1])) for a,b in B}
      def on(t,sg):
        (x,y),((a,b),(c,d))=t,sg; return abs((c-a)*(y-b)-(d-b)*(x-a))<1e-6 and min(a,c)<=x<=max(a,c) and min(b,d)<=y<=max(b,d)
      if abs(tot(B)-tot(T))>.1 or not all(any(on(a,g) and on(b,g) for g in B) for a,b in T): e('الشكل المكبّر غلط')
    elif not close(want,T): e('الرسم المحفوظ يخالف المطلوب')
    return E
  if k=='flow':
    n=p['n'];u=[c for a in p['ans'] for c in a]
    if sorted(u)!=list(range(n*n)):e('ما يغطي الكل')
    for a,z in zip(p['ans'],p['ends']):
      if [a[0],a[-1]]!=z or any(y not in nbr(x,n,n) for x,y in zip(a,a[1:])):e('مسار مقطوع')
    return E
  if k=='stroke':
    a=p['ans'];w=['-'.join(map(str,sorted(t))) for t in zip(a,a[1:])]
    if sorted(w)!=sorted(p['e']) or p.get('st',a[0])!=a[0]:e('المسار غلط')
    return E
  if k=='pipes':
    n=p['n'];d=[(0,-1),(1,0),(0,1),(-1,0)];o=[{(q+a)%4 for q in range(4) if v>>q&1} for v,a in zip(p['v'],p['ans'])];S={p['src']};st=[p['src']]
    for c in range(n*n):
      for q in o[c]:
        x,y=c%n+d[q][0],c//n+d[q][1]
        if not(0<=x<n and 0<=y<n and (q+2)%4 in o[y*n+x]):e('تسريب')
    while st:
      c=st.pop()
      for q in o[c]:
        z=(c//n+d[q][1])*n+c%n+d[q][0]
        if z not in S:S.add(z);st.append(z)
    if len(S)!=n*n:e('ماسورة معزولة')
    return E
  if k=='threads':
    top={round(x):t for x,t in r['top']}
    for t in r['th']:
      a,b=t[0],t[-2]; got=next(v for x,v in r['bot'] if x<b<x+10)
      if got!=top[round(a)]: e('الرقم عند نهاية الخيط غلط');break
    return E
  if k=='untangle':
    P=p['ans'];o=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    for a,b in itertools.combinations(p['e'],2):
      if set(a)&set(b):continue
      A,B,C,Z=P[a[0]],P[a[1]],P[b[0]],P[b[1]]
      if o(A,B,C)*o(A,B,Z)<=0 and o(C,Z,A)*o(C,Z,B)<=0:e('الحل فيه تقاطع');break
    return E
  if k in('search','lsearch'):
    w,h,g=p['w'],p['h'],p['g']
    for x,a in zip(p['list'],p['ans']):
      if ''.join(g[c] for c in a)!=x:e('مكان الكلمة غلط '+x)
      n=0
      for c in range(w*h):
        for dx,dy in itertools.product((-1,0,1),repeat=2):
          if (dx or dy) and all(0<=c%w+dx*j<w and 0<=c//w+dy*j<h and g[(c//w+dy*j)*w+c%w+dx*j]==t for j,t in enumerate(x)):n+=1
      if n!=1:e(f'{x} موجودة {n} مرات')
    return E
  if k in('sudoku','futo'):
    n=p['w'];S=Sat();V=[[S.v() for _ in range(n)] for _ in range(n*n)]
    for c in V:S.exact(c,1)
    G=[[y*n+x for x in range(n)] for y in range(n)]+[[y*n+x for y in range(n)] for x in range(n)]
    if 'grid' in p:
      bx,by=p['grid'];G+=[[ (Y+y)*n+X+x for y in range(by) for x in range(bx)] for Y in range(0,n,by) for X in range(0,n,bx)]
    for g in G:
      for v in range(n):S.exact([V[c][v] for c in g],1)
    for c in p['cells']:
      if 'v' in c:S.add(V[c['y']*n+c['x']][c['v']-1])
    for a,b in p.get('lt',[]):
      for x in range(n):
        for y in range(x+1):S.add(-V[a][x],-V[b][y])
    o=S.sols([x for c in V for x in c])
    if len(o)!=1:e('عدد الحلول '+str(len(o)))
    elif any(V[c['y']*n+c['x']][c.get('a',c.get('v'))-1] not in o[0] for c in p['cells']):e('الحل المحفوظ غلط')
    return E
  if k=='pyramid':
    h=p['h'];X={};
    for c in p['cells']:X[c['y'],round(c['x']-(h-1-c['y'])/2)]=c
    # صف القاعدة مجاهيل: تفرد الحل برتبة المصفوفة
    from math import comb
    R=[[F(comb(h-1-y,j-i_)) if 0<=j-i_<=h-1-y else F(0) for j in range(h)]+[F(c['v'])] for (y,i_),c in X.items() if 'v' in c];rk=0
    for c in range(h):
      q=next((t for t in range(rk,len(R)) if R[t][c]!=0),None)
      if q is None:e('أكثر من حل');return E
      R[rk],R[q]=R[q],R[rk];d=R[rk][c];R[rk]=[a/d for a in R[rk]]
      for t in range(len(R)):
        if t!=rk:f=R[t][c];R[t]=[a-f*b for a,b in zip(R[t],R[rk])]
      rk+=1
    b=[R[t][h] for t in range(h)]
    for (y,i_),c in X.items():
      if sum(comb(h-1-y,j)*b[i_+j] for j in range(h-y))!=c.get('a',c.get('v')):e('رقم غلط بالهرم')
    return E
  if k=='sums':
    C={(c['x'],c['y']):c for c in p['cells']};sol=[]
    for q in itertools.permutations(range(1,10)):
      if all(sum(q[y*3:y*3+3])==C[3,y]['t'] for y in range(3)) and all(q[x]+q[x+3]+q[x+6]==C[x,3]['t'] for x in range(3)) and all(C[j%3,j//3].get('v',q[j])==q[j] for j in range(9)):sol.append(q)
    if len(sol)!=1:e(f'{len(sol)} حلول')
    elif any(C[j%3,j//3].get('a',sol[0][j])!=sol[0][j] for j in range(9)):e('الحل المحفوظ غلط')
    return E
  if k=='series':
    v=[c.get('v') for c in p['cells']];a=[c.get('a',c.get('v')) for c in p['cells']];f=fams(v)
    if not f:e(f'ما فيه قاعدة واضحة {v} ← {a}')
    elif all(list(x)!=a for x in f.values()):e(f'الجواب غلط {v} {a} {list(f.items())}')
    elif any(list(x)!=a for x in f.values()):e(f'قاعدتان بجوابين مختلفين: {v}: '+'، '.join(f'{n}={[str(x[j]) for j in range(len(v)) if v[j] is None]}' for n,x in f.items()))
    return E
  if k=='algebra':
    d=p['deco'];syms=sorted({t['s'] for q in d['eq'] for t in q if isinstance(t,dict)});rng=range(0,41);sol=[]
    def ev(t,m): return eval(''.join(str(m[x['s']]) if isinstance(x,dict) else {'×':'*','−':'-'}.get(x,str(x)) for x in t))
    for v in itertools.product(range(1,21),repeat=len(syms)) if len(syms)<4 else []:
      m=dict(zip(syms,v))
      if all(ev(q[:-2],m)==q[-1] for q in d['eq']):sol.append(m)
    if len(syms)==4:
      def rec(m):
        if len(m)==4:sol.append(dict(m));return
        for z in syms:
          if z in m:continue
          Q=[q for q in d['eq'] if {t['s'] for t in q if isinstance(t,dict)}<=set(m)|{z} and any(isinstance(t,dict) and t['s']==z for t in q)]
          if Q:
            for v in range(1,41):
              if all(ev(q[:-2],{**m,z:v})==q[-1] for q in Q):rec({**m,z:v})
            return
      rec({})
    A={ev(d['q'],m) for m in sol}
    if A!={p['cells'][0]['a']}:e(f'الجواب {p["cells"][0]["a"]} والصح {A}')
    return E
  if k in('route','labc','mzip','mrect','mhex','mcirc','mstars'):
    a=p['ans'];
    if len(set(a))!=len(a):e('يرجع على نفسه')
    if p.get('open'):
      w,h=p['m']['w'],p['m']['h']
      if any(y not in nbr(x,w,h) for x,y in zip(a,a[1:])):e('قفزة')
    else:
      O={tuple(sorted(x)) for x in r['open']};S={p['s']};st=[p['s']];ad=collections.defaultdict(list)
      for x,y in O:ad[x].append(y);ad[y].append(x)
      if any(tuple(sorted(t)) not in O for t in zip(a,a[1:])):e('الحل يمر بجدار')
      if len(O)!=len(p['E']):e(f'الجدران المرسومة تخالف المتاهة {len(O)}≠{len(p["E"])}')
      while st:
        for y in ad[st.pop()]:
          if y not in S:S.add(y);st.append(y)
      if len(S)!=r['n']:e('منطقة مقفولة')
    if a[0]!=p['s'] or ('e' in p and a[-1]!=p['e']):e('بداية أو نهاية غلط')
    if k=='route' and sum(p['txt'][x] for x in a)!=p['goal']:e('المجموع غلط')
    if k=='labc':
      q=''.join(p['txt'][x] for x in a)
      if q not in AL[L] or q!=''.join(p['seq']):e('الترتيب غلط')
    if k=='mzip' and (len(a)!=p['m']['w']**2 or [p['nums'][str(x)] for x in a if str(x) in p['nums']]!=list(range(1,len(p['nums'])+1))):e('ترتيب غلط')
    if k=='mstars' and not set(p['must'])<=set(a):e('جوهرة ناقصة')
    return E
  if k=='lcolor':
    m=dict(map(tuple,p['lkey']))
    if [m[t] for t in p['txt']]!=p['ans'] or len(set(m.values()))!=len(m):e('لون حرف غلط')
    return E
  if k=='lodd':
    if [int(t==p['find']) for t in p['txt']]!=p['ans'] or sum(p['ans'])!=p['cn'] or len(set(p['txt']))!=2:e('الحروف المحددة غلط')
    return E
  if k=='lanag':
    if sorted(p['tiles'])!=sorted(p['ans']):e('حروف ناقصة')
    warn.append(('بعثرة',L,l,i,p['cat'],''.join(p['ans'])));return E
  if k=='lcode':
    m={a:b for a,b in p['deco']['key']}
    if [m[x] for x in p['deco']['msg']]!=[c['a'] for c in p['cells']] or len(m)!=len(p['deco']['key']) or not {c['a'] for c in p['cells']}<=set(p['keys']):e('الشفرة غلط')
    return E
  if k=='lmiss':
    if not {c['a'] for c in p['cells'] if 'a' in c}<=set(p['keys']):e('الحرف مو موجود بالأزرار')
    warn.append(('ناقص',L,l,i,p['deco']['cat'],''.join(c.get('v','_') for c in p['cells']),''.join(c.get('a','') for c in p['cells']),''.join(p['keys'])));return E
  if k=='mrobot':
    n=p['w'];x,y,d=p['bot'];D4=[(0,-1),(1,0),(0,1),(-1,0)]
    for c in p['cmd']:
      if c in'LR':d=(d+(1 if c=='R' else 3))%4
      else:
        q=D4[d] if c[0]=='F' else D4[int(c[1])];z=int(c[1]) if c[0]=='F' else 1;x+=q[0]*z;y+=q[1]*z
        if not(0<=x<n and 0<=y<n):e('يطلع برا')
    if p['ans']!=[int(j==y*n+x) for j in range(n*n)]:e('مربع النهاية غلط')
    return E
  if k=='mice':
    n=p['n'];R=set(p['rock']);D4=[(0,-1),(1,0),(0,1),(-1,0)]
    def go(c,d):
      x,y=c%n,c//n
      while 0<=x+D4[d][0]<n and 0<=y+D4[d][1]<n and (y+D4[d][1])*n+x+D4[d][0] not in R:x+=D4[d][0];y+=D4[d][1]
      return y*n+x
    ds={p['s']:0};q=[p['s']]
    for c in q:
      for d in range(4):
        t=go(c,d)
        if t not in ds:ds[t]=ds[c]+1;q.append(t)
    c=p['s']
    for d in p['ans']:c=go(c,d)
    if c!=p['e'] or ds.get(p['e'])!=len(p['ans']):e('الحل أو أقل عدد غلط')
    return E
  if k in('mcells','mcolor'):
    if p['m']!=p['ans']:e('غلط')
    return E
  if k in('mseq','mrev'):
    if p['ans']!=(p['s'] if k=='mseq' else p['s'][::-1]):e('الترتيب غلط')
    return E
  if k=='mpairs':
    if any(v!=2 for v in collections.Counter(p['ans']).values()):e('زوج ناقص')
    return E
  if k=='mchange':
    if [int(a!=b) for a,b in zip(p['ic'],p['ic2'])]!=p['ans'] or sum(p['ans'])!=p['cn']:e('المتغيّر غلط')
    return E
  if k in('matrix','next'):
    g=p['d']['g'];vis=lambda q:{**q,'r':0 if q['s'] in(0,1,6) else q['r']%2 if q['s']==4 else q['r']};G=[vis(q) for q in g];P=set();pred={}
    for z in 'sncfzr':
      v=[q[z] for q in G];o=set()
      if k=='matrix':
        x=lambda c,rr:v[rr*3+c]
        if all(x(0,y)==x(1,y)==x(2,y) for y in(0,1)) and x(0,2)==x(1,2):o.add(x(0,2))
        if all(x(c,0)==x(c,1)==x(c,2) for c in(0,1)) and x(2,0)==x(2,1):o.add(x(2,0))
        if not o:
          for sg in(1,-1):
            t={}
            if all(t.setdefault((j%3+sg*(j//3))%3,v[j])==v[j] for j in range(8)):o.add(t[(2+sg*2)%3])
      else:
        for per in range(1,5):
          if all(v[j]==v[j-per] for j in range(per,len(v))):o.add(v[len(v)-per]);break
      if len(o)!=1:e(f'قاعدة غير محسومة ({z})')
      else:pred[z]=o.pop()
    O=[vis(q) for q in p['opts']];ok=[j for j,q in enumerate(O) if vis({**q,**{a:b for a,b in pred.items() if a!='r' or q['s'] not in(0,1,6)}})==q and all(q[a]==b for a,b in pred.items() if a!='r')]
    if ok!=[p['ans']]:e(f'الخيارات الصحيحة {ok} والمحفوظ {p["ans"]}')
    S=[json.dumps(q,sort_keys=True) for q in O]
    if len(set(S))<len(S):e('خياران متطابقان شكلاً')
    return E
  if k=='nono':
    n=p['w'];S=Sat();V=[S.v() for _ in range(n*n)]
    def pat(c):
      if c==[0]:return [[0]*n]
      o=[]
      def go(j,a):
        if j==len(c):o.append(a+[0]*(n-len(a)));return
        rest=sum(c[j:])+len(c)-j-1
        for st in range(len(a),n-rest+1):go(j+1,(a+[0]*(st-len(a))+[1]*c[j]+[0])[:n])
      go(0,[]);return o
    for t in range(2*n):
      ln=[V[t*n+x] for x in range(n)] if t<n else [V[y*n+t-n] for y in range(n)];ps=[]
      for q in pat(p['R'][t] if t<n else p['C'][t-n]):
        z=S.v();ps.append(z)
        for a,b in zip(ln,q):S.add(-z,a if b else -a)
      S.add(*ps)
    o=S.sols(V)
    if len(o)!=1:e(f'{len(o)} حلول')
    elif [int(v in o[0]) for v in V]!=p['ans']:e('الحل غلط')
    return E
  if k=='crowns':
    n=p['w'];g=p['reg'];o=[]
    for q in itertools.permutations(range(n)):
      if all(abs(a-b)>1 for a,b in zip(q,q[1:])) and len({g[y*n+x] for y,x in enumerate(q)})==n:o.append(q)
    if len(o)!=1:e(f'{len(o)} حلول')
    elif [int(o[0][j//n]==j%n) for j in range(n*n)]!=p['ans']:e('الحل غلط')
    return E
  if k=='suns':
    n=p['w'];S=Sat();V=[S.v() for _ in range(n*n)]
    for t in range(2*n):
      ln=[V[t*n+x] for x in range(n)] if t<n else [V[y*n+t-n] for y in range(n)];S.exact(ln,n//2)
      for a,b,c in zip(ln,ln[1:],ln[2:]):S.add(a,b,c);S.add(-a,-b,-c)
    for v,f in zip(V,p['fix']):
      if f:S.add(v if f==1 else -v)
    o=S.sols(V)
    if len(o)!=1:e(f'{len(o)} حلول')
    elif [1 if v in o[0] else 2 for v in V]!=p['ans']:e('الحل غلط')
    return E
  if k=='lights':
    n=p['w'];s2=p['lit'][:]
    for c,a in enumerate(p['ans']):
      if a:
        for z in [c]+nbr(c,n,n):s2[z]^=1
    if any(s2):e('ما تنطفي')
    return E
  if k in('impostor','spin','missing'):
    if k=='impostor':
      C=[rots(o)for o in p['opts']];odd=[j for j in range(len(C)) if sum(norm([tuple(q) for q in p['opts'][z]]) in C[j] for z in range(len(C)))==1]
      if odd!=[p['ans']]:e(f'الدخيل {odd}')
    else:
      if k=='spin':t=[tuple(q) for q in p['d']['c']]
      else:n=p['d']['n'];t=[(j%n,j//n) for j in range(n*n) if j not in p['d']['c']]
      R=rots(t);R=R if k=='spin' or p['turn'] else R[:1];ok=[j for j,o in enumerate(p['opts']) if norm([tuple(q) for q in o]) in R]
      if ok!=[p['ans']]:e(f'الصحيح {ok}')
    return E
  if k=='count':
    if sum(map(sum,p['deco']['h']))!=p['cells'][0]['a']:e('العدد غلط')
    h=p['deco']['h']
    if any((y+1<len(h) and h[y+1][x]>h[y][x]) or (x+1<len(h[0]) and h[y][x+1]>h[y][x]) for y in range(len(h)) for x in range(len(h[0]))):e('عمود مخفي')
    return E
  if k=='view':
    h=p['iso'];w,H=p['w'],p['h'];c=[max(q[x] for q in h) for x in range(len(h[0]))] if not p['side'] else [max(q) for q in h][::-1]
    if len(c)!=w or p['ans']!=[int(H-j//w<=c[j%w]) for j in range(w*H)]:e('المنظر غلط')
    return E
  if k=='net':
    f=[len(set(fold3(o).values()))==6 for o in p['opts']];ok=[j for j,x in enumerate(f) if x!=bool(p.get('inv'))]
    if ok!=[p['ans']]:e(f'الصحيح {ok}')
    return E
  if k=='opposite':
    N=fold3(p['d']['c']);q=N[p['d']['q']];j=next(z for z in N if N[z]==tuple(-a for a in q))
    if p['opts'][p['ans']]!=p['d']['ic'][j] or len({json.dumps(o) for o in p['opts']})!=len(p['opts']):e('المقابل غلط')
    return E
  if k=='punch':
    n=p['w'];hit=set()
    for y in range(n):
      for x in range(n):
        a,b=x+.5,y+.5;q=[0,0,n,n]
        for f in p['fold']:
          mx,my=(q[0]+q[2])/2,(q[1]+q[3])/2
          if f=='R':a=2*mx-a if a<mx else a;q[0]=mx
          if f=='L':a=2*mx-a if a>mx else a;q[2]=mx
          if f=='D':b=2*my-b if b<my else b;q[1]=my
          if f=='U':b=2*my-b if b>my else b;q[3]=my
        if int(b)*n+int(a) in p['holes']:hit.add(y*n+x)
    if p['ans']!=[int(j in hit) for j in range(n*n)]:e('الثقوب غلط')
    return E
  if k=='pack':
    u=[]
    for q,(x,y,t) in zip(p['p'],p['ans']):
      c=[tuple(z) for z in q['c']]
      for _ in range(t):c=[(-b,a) for a,b in c]
      if t and not p['rot']:e('يحتاج لف وهو مقفول')
      u+=[(a+x,b+y) for a,b in norm(c)]
    if sorted(u)!=sorted((x,y) for x in range(p['w']) for y in range(p['h'])):e('ما تغطي اللوح')
    return E
  e('نوع بدون فاحص');return E
import time;TM=collections.Counter()
n=0
for s in 'paint dots lines nums letters mazes memory logic cubes'.split():
  for l,Lv in enumerate(json.load(open(D+s+'.json'))):
    for i,q in enumerate(Lv):
      for L in (['ar','en'] if q.get('L') else ['']):
        p=q[L] if L else q;n+=1;seen[q['k']]+=1
        t0=time.time()
        try:E=ver(s,l,i,L,p,q['k'])
        except Exception as x:
          import traceback;E=['خلل بالفاحص '+repr(x)+traceback.format_exc()[-200:]]
        TM[q['k']]+=time.time()-t0
        if E:bad.append((s,l,i,L,q['k'],E))
print(TM.most_common(5))
print('فُحص',n,'أنواع',len(seen),'أخطاء',len(bad))
c=collections.Counter((b[4],b[5][0][:28]) for b in bad)
for x in c.items():print(x)
for b in bad:
  if b[4]!='threads':print(b[0],b[1]+1,b[2]+1,b[3],b[4],b[5][:2])
print('threads',[(b[1]+1,b[2]+1) for b in bad if b[4]=='threads'],seen['threads'])
json.dump(warn,open('/tmp/v/words.json','w'),ensure_ascii=False)
json.dump([b[:5] for b in bad],open('/tmp/v/bad.json','w'))
