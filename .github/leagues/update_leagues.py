"""يجدد جداول الدوريات الستة من ESPN ويكتب leagues.json. يشغّله GitHub يوميًا، والموسم الجديد يدخل لحاله أول ما يُنشر."""
import json,sys,time,datetime as dt,urllib.request
from names import ar
L={'sa':'ksa.1','en':'eng.1','es':'esp.1','it':'ita.1','cl':'uefa.champions','ch':'eng.2'}
B='https://site.api.espn.com/apis/site/v2/sports/soccer/%s/scoreboard?dates=%s'
R=dt.timezone(dt.timedelta(hours=3))
def get(s,d):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(B%(s,d),headers={'User-Agent':'mawaeed'}),timeout=25) as r:return json.load(r)
        except Exception as e:
            if i==2:print('تعذّر',s,d,e);return None
            time.sleep(3)
def days(s,j,today):
    c=j['leagues'][0];cal=c.get('calendar',[])
    if c.get('calendarType')=='day':return {x[:10].replace('-','') for x in cal if isinstance(x,str)}
    out=set() # البطولات: كل أيام الأدوار من الثلاثاء إلى الخميس، ويوم السبت للنهائي
    for e in (cal[0].get('entries',[]) if cal else []):
        a,b=(dt.date.fromisoformat(e[k][:10]) for k in('startDate','endDate'))
        while a<b:
            if a.weekday() in(1,2,3) or (a.weekday()==5 and 'Final'==e['label']):out.add(a.strftime('%Y%m%d'))
            a+=dt.timedelta(1)
    return out
def parse(j):
    out=[]
    for e in (j or {}).get('events',[]):
        c=e['competitions'][0]
        if c['status']['type']['state']=='post' or c['status']['type']['name'] in('STATUS_CANCELED','STATUS_POSTPONED'):continue
        t=dt.datetime.fromisoformat(c['date'].replace('Z','+00:00')).astimezone(R);n={x['homeAway']:ar(x['team']['displayName']) for x in c['competitors']}
        ok=c.get('timeValid',True);out.append([t.strftime('%Y-%m-%d'),t.strftime('%H:%M') if ok else '',n['home'],n['away'],0 if ok else 1])
    return out
def main(path):
    today=dt.datetime.now(R).date();old=json.load(open(path,encoding='utf8'));new={}
    for k,s in L.items():
        D=set();season=''
        for d in {today,dt.date(today.year,8,25)} if today.month in(5,6,7,8) else {today}:
            j=get(s,d.strftime('%Y%m%d'))
            if j:D|=days(s,j,today);season=max(season,j['leagues'][0]['season']['displayName'][:7])
        lim=(today-dt.timedelta(1)).strftime('%Y%m%d');M=[]
        for d in sorted(x for x in D if x>=lim):M+=parse(get(s,d));time.sleep(.2)
        M=sorted({tuple(m) for m in M if m[0]>=str(today)})
        new[k]={'s':season,'m':[list(m) for m in M]} if M else old['l'].get(k,{'s':season,'m':[]}) # فشل المصدر لا يمسح القديم
        print(k,season,len(M))
    json.dump({'u':str(today),'l':new},open(path,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
if __name__=='__main__':main(sys.argv[1] if len(sys.argv)>1 else 'leagues.json')
