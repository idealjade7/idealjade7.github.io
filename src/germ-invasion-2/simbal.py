# 클리어율·보스 시간·지는 이유를 한 번에:  python3 simbal.py [판수] [정답률들] [덮어쓸 JS]
import sys,sim,simwhy; from concurrent.futures import ProcessPoolExecutor
if __name__=='__main__':
    n=int(sys.argv[1]); A=[float(x) for x in sys.argv[2].split(',')]; ov=sys.argv[3] if len(sys.argv)>3 else ''; R={a:[] for a in A}
    with ProcessPoolExecutor() as ex:
        for a,p,r in ex.map(sim.job,[('v2',a,'smart',3,simwhy.W+';'+ov+';0') for a in A for _ in range(n//3)]): R[a]+=r
    m=lambda v:sorted(v)[len(v)//2] if v else '-'
    for a,r in R.items():
        L=[x for x in r if not x['win']]; T=sum(sum(x['d'].values()) for x in r); g=lambda s:round(100*sum(x['d'].get(s,0) for x in r)/T)
        print(f"{a*100:.0f}% 클리어 {len(r)-len(L)}/{len(r)}={100*(len(r)-len(L))//len(r)}% 세균{g('일반세균')} 보스{g('보스몸')+g('기술')} | 보스전 중 패배 {sum(bool(x['die']) for x in L)}/{len(L)} | 시간",' '.join(f"{k}:{m([x['bt'][str(k)] for x in r if str(k) in x['bt']])}" for k in list(range(1,11))+[12]),'| 루카',sum(x['hid']==2 for x in r),'/',sum(x['hid']>0 for x in r))
