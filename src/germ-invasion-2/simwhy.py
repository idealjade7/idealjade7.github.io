# 왜 지는가: 피해 원인, 질 때의 상황, 보스전 생존율:  python3 simwhy.py [판수] [정답률들] [덮어쓸 JS]
import sys,sim; from concurrent.futures import ProcessPoolExecutor
W='''{const D0=damagePlayer,S0=simRun;let S;damagePlayer=function(d){const p=G.p,h=p.hp;let src="기술";for(const e of G.enemies)if(!e.dead&&!e.under&&dist2(e,p)<(e.r+p.r)**2){src=e.type==="boss"?"보스몸":"일반세균";if(src==="일반세균")break}D0(d);const q=Math.max(0,h-p.hp),b=G.enemies.some(e=>e.type==="boss");S.d[src]=(S.d[src]||0)+q;S[b?"db":"dn"]+=q;S.last=src};
const L0=loseGame;loseGame=function(){const b=G.enemies.filter(e=>e.type==="boss");S.die=b.length?b.map(e=>[e.k,Math.round(G.t-e.born),Math.round(e.hp/e.maxhp*100)]):[];S.mobs=G.enemies.length;S.rev=G.revived;S.mainRes=G.res[G.main];S.atk=accMul();return L0()};
simRun=o=>{S={d:{},db:0,dn:0};const r=S0(o);return Object.assign(r,S)}}'''
if __name__=='__main__':
    n=int(sys.argv[1]); A=[float(x) for x in sys.argv[2].split(',')]; ov=sys.argv[3] if len(sys.argv)>3 else ''; R={a:[] for a in A}
    with ProcessPoolExecutor() as ex:
        for a,p,r in ex.map(sim.job,[('v2',a,'smart',3,W+';'+ov+';0') for a in A for _ in range(n//3)]): R[a]+=r
    m=lambda v:sorted(v)[len(v)//2] if v else '-'
    for a,r in R.items():
        L=[x for x in r if not x['win']]; T=sum(sum(x['d'].values()) for x in r); k={s:round(100*sum(x['d'].get(s,0) for x in r)/T) for s in('일반세균','보스몸','기술')}
        print(f"\n{a*100:.0f}%: 클리어 {len(r)-len(L)}/{len(r)} 피해원인% {k} 보스있을때 {round(100*sum(x['db'] for x in r)/T)}% | 질 때: 보스 있음 {sum(bool(x['die']) for x in L)}/{len(L)}, 보스 2마리+ {sum(len(x['die'])>1 for x in L)}, 보스 남은체력 {m([d[2] for x in L for d in x['die']])}%, 보스전 {m([d[1] for x in L for d in x['die']])}초째, 마지막 {[(s,sum(x.get('last')==s for x in L)) for s in k]}, 시각 {m([x['t'] for x in L])}, 공격배율 {m([round(x['atk'],2) for x in L])} | 레벨 {m([x['lvl'] for x in r])} 진화 {m([x['ev'] for x in r])}")
        print('  진 라운드(보스 k):',{q:sum(x['boss']==q-1 for x in L) for q in range(1,11)},' 보스전 만남→승:',' '.join(f"{q}:{sum(x['boss']>=q for x in r)}/{sum(x['boss']>=q or any(d[0]==q for d in x['die']) for x in r)}" if 1 else '' for q in range(1,11)))
