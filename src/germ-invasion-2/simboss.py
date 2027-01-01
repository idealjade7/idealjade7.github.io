# 보스별 잡는 시간(중앙값 / 빠른 25%):  python3 simboss.py [판수] [정답률들] [덮어쓸 JS]
import sys,sim; from concurrent.futures import ProcessPoolExecutor
if __name__=='__main__':
    n=int(sys.argv[1]); A=[float(x) for x in sys.argv[2].split(',')]; ov=sys.argv[3] if len(sys.argv)>3 else ''; R={a:[] for a in A}
    with ProcessPoolExecutor() as ex:
        for a,p,r in ex.map(sim.job,[('v2',a,'smart',3,ov) for a in A for _ in range(n//3)]): R[a]+=r
    q=lambda v,f:sorted(v)[int(len(v)*f)] if v else '-'
    for a,r in R.items(): print(f'{a*100:.0f}% 클리어 {sum(x["win"] for x in r)}/{len(r)} 루카 {sum(x["hid"]==2 for x in r)}/{sum(x["hid"]>0 for x in r)} |',' '.join(f'{k}:{q([x["bt"][str(k)] for x in r if str(k) in x["bt"]],.5)}/{q([x["bt"][str(k)] for x in r if str(k) in x["bt"]],.25)}' for k in list(range(1,11))+[12]))
