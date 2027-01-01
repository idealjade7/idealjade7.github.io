# 정답률별 클리어율 시험:  python3 sim.py [판수] [v1|v2|raid] [정답률,정답률...] [방침 smart|never]
import sys,json,os
from concurrent.futures import ProcessPoolExecutor
D=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.normpath(os.path.join(D,'..','..'))
def job(a):
    ver,acc,pol,n,ov=a
    from playwright.sync_api import sync_playwright
    f='germ-invasion.html' if ver=='v1' else 'germ-invasion-2.html'
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--disable-component-update']); pg=b.new_page(viewport={'width':1180,'height':820})
        pg.set_default_timeout(0); pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file') else r.abort())
        pg.add_init_script('window.requestAnimationFrame=()=>0;window.setInterval=()=>0;')
        pg.goto('file://'+ROOT+'/'+f); pg.add_script_tag(path=D+'/sim.js')
        if ov: pg.evaluate(ov)
        r=[pg.evaluate('o=>simRun(o)',{'acc':acc,'policy':pol,'raid':ver=='raid','daily':os.environ.get('DAILY','')}) for _ in range(n)]; b.close(); return (acc,pol,r)
if __name__=='__main__':
    A=sys.argv; n=int(A[1]) if len(A)>1 else 6; ver=A[2] if len(A)>2 else 'v2'; accs=[float(x) for x in (A[3] if len(A)>3 else '1,.9,.8,.7,.5').split(',')]; pols=(A[4] if len(A)>4 else 'smart').split(','); ov=A[5] if len(A)>5 else ''
    w=os.cpu_count() or 4; per=max(1,n//3); jobs=[(ver,a,p,per,ov) for a in accs for p in pols for _ in range(n//per)]; R={}
    with ProcessPoolExecutor(w) as ex:
        for acc,pol,r in ex.map(job,jobs): R.setdefault((acc,pol),[]).extend(r)
    m=lambda v:sorted(v)[len(v)//2]
    for (a,p),r in R.items():
        win=[x for x in r if x['win']]; print(f"{ver} 정답률{int(a*100):3d}% {p:6s} 클리어 {len(win)}/{len(r)}  보스중앙 {m([x['boss'] for x in r])}  시간중앙 {m([x['t'] for x in r])}  클리어시간 {m([x['t'] for x in win]) if win else '-'}  레벨 {m([x['lvl'] for x in r])} 문제 {m([x['q'] for x in r])} 교체 {m([x['sw'] for x in r])} 변이 {m([x['mut'] for x in r])} 진화 {m([x['ev'] for x in r])} 피해 {m([x['dmg'] for x in r])} 반응 {m([x['rx'] for x in r])} 숨은보스 {sum(x['hid']==2 for x in r)}/{sum(x['hid']>0 for x in r)} 시간 {m([x['ht'] for x in r if x['hid']] or [0])}")
