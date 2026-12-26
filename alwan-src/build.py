"""يختار اللوحات المفحوصة ويكتب levels.js. يحتاج playwright. التشغيل من جذر المستودع: python3 alwan-src/build.py"""
import json, threading, http.server, functools
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
    def do_GET(s):
        if s.path == '/_b':
            s.send_response(200); s.send_header('content-type', 'text/html'); s.end_headers()
            s.wfile.write(b"<script type=module>import * as A from '/alwan/art.js';window.A=A</script>")
        else: super().do_GET()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8199), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = """([style,q,seeds,lo,hi])=>{let best=null;for(const s of seeds){const g=A.analyse(A.make(style,s,q)),au=g.items.filter(i=>i.auto).length;
let md=99;g.cols.forEach((a,i)=>g.cols.slice(0,i).forEach(b=>md=Math.min(md,A.dE(a,b))));
const pen=au/g.total*60+(g.total<lo?(lo-g.total)/lo*40:0)+(g.total>hi?(g.total-hi)/hi*40:0)+(md<11?20:0)+(g.cols.length>18?15:0)+(g.cols.length<4?30:0);
if(!best||pen<best.pen)best={style,seed:s,q,pen,n:g.total,c:g.cols.length,name:g.name,tall:g.h>1100?1:0,au,md};if(pen<2)break}return best}"""
with sync_playwright() as p:
    pg = p.chromium.launch().new_page(); pg.goto('http://127.0.0.1:8199/_b'); pg.wait_for_function('window.A')
    SC = pg.evaluate('A.SCENES'); sd = [1000]
    def pick(st, q, lo, hi, tries=9):
        sd[0] += 37; return pg.evaluate(JS, [st, round(q, 3), [sd[0] * 13 + i * 101 for i in range(tries)], lo, hi])
    def level(q0, q1, lo, hi):
        st = SC + ['mandala'] * 14 + ['kaleido'] * 6 + ['star'] * 6; st += [SC[(i * 7 + int(q0 * 10)) % len(SC)] for i in range(50 - len(st))]
        out = [pick(s, q0 + (q1 - q0) * ((i * 19) % 50) / 49, lo, hi) for i, s in enumerate(st)]
        good = ['fish', 'garden', 'butterfly', 'mandala', 'whale', 'jar', 'compass', 'pineapple', 'peacock', 'boat', 'kaleido', 'star']
        for i, x in enumerate(out):  # ما لا يبلغ كثافة المستوى يُستبدل
            t = 0
            while (out[i]['n'] < lo * (.6 if lo < 20 else .93) or out[i]['n'] > hi * 1.12 or out[i]['au'] > out[i]['n'] * .25) and t < 8:
                out[i] = pick(good[(i + t) % len(good)], q0 + (q1 - q0) * ((i * 19 + t * 7) % 50) / 49, lo, hi); t += 1
        return sorted(out, key=lambda x: x['n'] + 2 * x['c'])
    L = {'b': level(0, .22, 14, 60), 'm': level(.27, .58, 62, 165), 'a': level(.64, 1, 170, 480)}
    # العشوائي: خمس مجموعات × ٥٠، أنماط وصعوبات مخلوطة
    pool = []
    for s in range(5):
        st = (SC + ['mandala'] * 14 + ['kaleido'] * 6 + ['star'] * 6 + SC)[:50]
        order = sorted(range(50), key=lambda i: (i * 31 + s * 17 + (i * i * 7) % 23) % 53)
        pool += [pick(st[i], ((i * 23 + s * 11) % 50) / 49, 14, 480, 5) for i in order]
    L['r'] = pool
def spread(a):  # لا رسمتين من نفس النوع متتاليتين، مع بقاء التدرّج
    for i in range(1, len(a)):
        if a[i]['style'] == a[i-1]['style']:
            for j in range(i + 1, min(i + 5, len(a))):
                if a[j]['style'] != a[i-1]['style']: a.insert(i, a.pop(j)); break
    return a
for k in L: spread(L[k])
for k, v in L.items(): print(k, len(v), 'مناطق', [x['n'] for x in v][:50], 'ألوان', min(x['c'] for x in v), max(x['c'] for x in v), 'auto max', max(x['au'] / x['n'] for x in v), 'bad', [(x['style'], x['q'], x['n'], x['au'], round(x['md'])) for x in v if x['pen'] > 9][:12])
rows = {k: [[x['style'], x['seed'], x['q'], x['n'], x['c'], x['name'], x['tall']] for x in v] for k, v in L.items()}
open('alwan/levels.js', 'w').write('// مولّد من alwan-src/build.py — [النمط، البذرة، التفصيل، المناطق، الألوان، الاسم، طولية]\nexport const LEVELS = {\n' + ',\n'.join(f"  {k}: [\n" + ',\n'.join('    ' + json.dumps(r, ensure_ascii=False) for r in v) + '\n  ]' for k, v in rows.items()) + '\n};\nexport const REPLACED = [];\n')
