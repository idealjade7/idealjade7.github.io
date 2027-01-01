# 로비·보스·이야기 음악. 선율과 화음은 게임의 8비트 악보(engine.js, music2.js)에서 그대로 읽어 편곡한다.
import re,os,sys
from tracks import *; import tracks as T1
H=os.path.dirname(os.path.abspath(__file__)); SRC=''.join(open(f'{H}/../{f}').read() for f in ('engine.js','story.js','music2.js'))
CD={n:(int(r),[int(x) for x in iv.split(',')]) for n,r,iv in re.findall(r'(\w+)\s*[:=]\s*\[(\d+),\s*\[([\d,]+)\]\]',SRC)}
def score(name):
    m=re.search(r'(?:const '+name.upper()+r'|TRACKS\.'+name+r')\s*=\s*\{.*?bars:\[(.*?)\].*?lead:\[(.*?)\]\],',SRC,re.S)
    return [CD[c] for c in re.findall(r'"(\w+)"',m[1])],[tuple(map(int,x)) for x in re.findall(r'\[(\d+),(\d+),(\d+)',m[2]+']')]
def low(r,a=33): 
    while r>=a+12: r-=12
    while r<a: r+=12
    return r
def vo(c,lo=55,add=True):                               # 가까운 자리에 모은 화음
    r,iv=c; P=[(r+i)%12 for i in iv]; o=[]; n=lo
    while len(o)<4:
        if n%12 in P: o.append(n)
        n+=1
    return o
def tone(c,d):                                          # 0 근음, 3 셋째음, 7 다섯째음, 12 옥타브
    return {0:0,3:c[1][1],7:c[1][2],12:12}[d]
def boss(name,bpm,style,lu=-11.):
    C,L=score(name); mx=Mix(bpm,32); sp=mx.sp; nb=len(C); kd=[]; bs=[]; calm=lambda b:16<=b<20
    P={'neuro':[[(0,0,1.7,1),(2,0,.9,.8),(3,12,.8,.8),(4.5,0,1.3,.9),(6,0,1.8,.95),(8,7,1,.85),(10,0,2.6,1),(13,3,.9,.85),(14,0,1.7,.95)],[(0,0,2.7,1),(3,0,.9,.8),(4,12,.8,.8),(6,0,3.4,1),(10,0,.9,.85),(11,0,.9,.85),(12,7,1.6,.9),(14,12,1.7,.9)]],
       'break':[[(0,0,1.5,1),(3,0,.8,.85),(5,12,.8,.85),(6,0,1.5,.95),(9,0,.8,.85),(10,7,1.4,.9),(13,0,.8,.9),(14,3,1.5,.95)],[(0,0,1.5,1),(2,12,.7,.8),(3,0,.8,.85),(6,0,1.5,.95),(8,7,.8,.85),(9,7,.8,.85),(11,0,1.4,1),(14,12,.8,.9),(15,0,.8,.9)]],
       'half':[[(0,0,5.6,1),(6,0,1.6,.9),(8,0,3.5,1),(12,3,1.7,.9),(14,0,1.8,.95)],[(0,0,3.6,1),(4,0,1.2,.9),(5.33,0,1.2,.9),(6.66,0,1.2,.9),(8,0,4.6,1),(13,7,2.7,.95)]]}[style]
    for b in range(32):
        c=C[b%nb]; r=low(c[0],34 if style!='half' else 33)
        if calm(b): bs.append((b*16,r,15.5,.55)); continue
        bs+=[(b*16+s,r+tone(c,d),l,a) for s,d,l,a in P[b%2]]
    f,g,si=line(mx,bs,.03,.003,.025); t=np.arange(mx.N)/SR; beat=t/(sp*4); lv=np.ones(mx.N); lv[mx.at(256):mx.at(320)]=.2
    if style=='half': rate=np.choose((beat//2).astype(int)%4,[1.5,2,3,2]); wob=np.clip(.5-.5*np.cos(2*np.pi*beat*rate),0,1)**1.3
    elif style=='neuro': wob=np.clip(.25+.7*np.abs(np.sin(2*np.pi*beat*.75+si*9))*np.exp(-si/.25),0,1)
    else: wob=np.clip(.12+.85*np.exp(-si/.07)+.3*np.sin(beat*2.1)**2,0,1)
    mx.bus('sub')[:]=sub(f,g,1.5); mx.bus('bass')[:]=growl(f,g*lv,wob,3.4,1.2)*.7+reese(f,g*lv,380+2400*wob,.009,3.2,1.2,.8)*.5
    kk=kick(50,215,.14 if style=='neuro' else .2,2.7,.7); sn=snare(198 if style!='half' else 176,.15,.17,1.15); cl=clap()
    for b in range(32):
        if calm(b):
            for s in range(0,16,4 if b<18 else 2): mx.put('drum',b*16+s,tom(72+6*(b-16)),.45+.1*(b-16)); 
            continue
        K={'neuro':([0,10],[0,6,10]),'break':([0,3,10],[0,6,9]),'half':([0,2,10],[0,6,14])}[style][b%2]; S=(8,) if style=='half' else (4,12)
        for s in K: kd.append(b*16+s); mx.put('drum',b*16+s,kk,.95)
        for s in S: mx.put('drum',b*16+s,sn,.9); mx.put('drum',b*16+s,cl,.45)
        if style!='half': [mx.put('drum',b*16+s,snare(232,.05,.05),v,.15) for s,v in ((7,.2),(9,.2),(15,.16))]
        for s in range(0,16,1 if style=='break' else 2): mx.put('hat',b*16+s,hat(.018 if s%4 else .05),(.30,.12,.34,.16)[s%4],.18 if s%2 else -.1,.012*(s%2))
        if style=='half': [mx.put('hat',b*16+12+i*4/3/2,hat(.014),.14+.03*i,.3-.1*i) for i in range(6)] if b%2 else None
        for s in range(1,16,2): mx.put('hat',b*16+s,shaker(),.35,-.35)
        if b%4==3: [mx.put('drum',b*16+s,tom(q),.5,p) for s,q,p in ((12,130,-.4),(13,108,-.1),(14,88,.2),(15,72,.4))]
    for b in (0,8,20,24): mx.put('fx',b*16,crash(),.5); mx.put('fx',b*16,impact(),.5)
    mx.put('fx',18*16,riser(sp*32),.6)
    for b in range(32):
        c=C[b%nb]; v=vo(c); d=16*sp*.97; r=low(c[0],45)
        for n in v: mx.put('choir',b*16,choir(n+(12 if calm(b) else 0),d,.6,.12),.2)
        if calm(b): continue
        if style=='break':                                 # 냄비가 부딪히는 소리 같은 금속음
            for s in (2,5,11,14): mx.put('bell',b*16+s,bell(v[(s+b)%4]+24,.35),.2,.5*(-1)**s)
            for s in (3,7,10,15): [mx.put('stab',b*16+s,supersaw(n+12,.1,.12,.003,800,4600,.07,.013,5,.35),.14) for n in v]
        else:
            for s,l in (((0,2),(3,1.5),(6,2),(10,3)) if b%2==0 else ((0,2),(6,1.5),(8,1.5),(12,3))): [mx.put('brass',b*16+s,brass(r+i,l*sp*.85),.22) for i in (0,7,12)]
            os_=[v[0],v[2],v[1],v[3]]; [mx.put('str',b*16+s,strings(os_[s%4]+12,sp*.5,.07,.005,3000+1500*(s%4==0)),.22*(1 if s%4==0 else .6),.35) for s in range(16)]
    for bar,o in ((0,0),(8,0),(24,0)):
        if bar==0: [mx.put('bell',s,bell(m,.6),.16,-.2) for s,m,l in L]; continue
        for s,m,l in L: mx.put('lead',bar*16+s,strings(m,l*sp*.95,.16,.015,5600),.30); mx.put('lead',bar*16+s,brass(m-12,l*sp*.9),.24)
        mx.bus('lead')[:]+=voice(mx,[(bar*16+s,m,l*.95,1) for s,m,l in L],2900,.008,.018,.004)*(.34 if bar==8 else .44)
    return mx,kd,dict(choir=(.5,.13),str=(.3,.09),brass=(.25,.09),stab=(.6,.12),bass=(.6,.06),sub=(.8,.07)),(3*sp,.24),2.0,lu
def Boss1(): return boss('boss1',172,'neuro')
def Boss2(): return boss('boss2',146,'break')
def Boss3(): return boss('boss3',140,'half')
def Hidden():
    mx,kd,du,dl,rt,lu=boss('hidden',168,'neuro'); C,L=score('hidden'); sp=mx.sp                # 오르간을 겹쳐 태고의 느낌
    for b in range(32):
        for n in vo(C[b%8],48)+[low(C[b%8][0],45)]:
            N=int((16*sp+.5)*SR); t=np.arange(N)/SR; q=mtof(n); x=sum(a*np.sin(2*np.pi*q*h*t+h) for h,a in ((1,1),(2,.7),(3,.35),(4,.45),(6,.16),(8,.2)))*adsr(N,.02,1,1,.12,16*sp*.97); mx.put('organ',b*16,x*.16)
    du['organ']=(.45,.12); return mx,kd,du,dl,3.2,lu
def Lobby():   # 어두운 과학실의 밤: 깊은 베이스 위에 전기 피아노와 여유 있는 박자
    mx=Mix(92,24); sp=mx.sp; k=-1; bs=[]; kd=[]
    for b in range(24):
        r=low(ROOT[b%8]+k,33); P=[(0,0,5.5,1),(6,0,1.4,.75),(10,7,3.4,.85),(14,12,1.6,.7)] if b%2==0 else [(0,0,3.6,1),(7,0,2.6,.85),(10,0,3.5,.9),(14,-2,1.7,.75)]
        bs+=[(b*16+s,T1.snap(r+d,b,k),l,a) for s,d,l,a in P]
    f,g,si=line(mx,bs,.05,.006,.06,.9,.55); mx.bus('sub')[:]=sub(f,g,1.5); mx.bus('bass')[:]=reese(f,g,330+900*np.exp(-si/.14),.005,2.2,1.0,.6)
    kk=kick(47,150,.2,2.,.3); sn=snare(178,.13,.15,.75)
    for b in range(24):
        if b>=2:
            for s in ((0,7,10) if b%2==0 else (0,10)): kd.append(b*16+s); mx.put('drum',b*16+s,kk,.8,0,.012*(s%2))
            for s in (4,12): mx.put('drum',b*16+s,sn,.55); mx.put('drum',b*16+s,clap(),.3)
            if b%4==3: mx.put('drum',b*16+15,snare(220,.05,.05),.25)
        for s in range(0,16,2): mx.put('hat',b*16+s,hat(.02 if s%4 else .03),.26 if s%4 else .15,.2,.022*(s%4==2))
        for s in range(1,16,2): mx.put('hat',b*16+s,shaker(),.28,-.35,.02)
        c=[n+k for n in CH[b%8]]; d=16*sp
        for i,n in enumerate(c): mx.put('key',b*16,ep(n,d*.5,.9,.55),.2,(i-2)*.25,.012*i); mx.put('key',b*16+10,ep(n,d*.22,.5,.4),.13,(i-2)*.25,.01*i); mx.put('pad',b*16,supersaw(n,d*.98,1.2,.5,620,200,1.,.01,5),.12)
        for s in (2,5,8,11,14): mx.put('arp',b*16+s,pluck(c[(s*2+b)%len(c)]+12,.05,500,1500+1200*np.sin(b*.5)**2),.14,.6*np.sin(s+b))
    for s,m,l in LEAD: mx.put('bell',8*16+s,bell(m+k,1.1),.2,.15)
    for s,m,l in LEAD:
        mx.put('key',16*16+s,ep(m+k,l*sp,.7,.8),.34,-.1)
    mx.bus('lead')[:]=voice(mx,[(16*16+s,m+k-12,l*.96,1) for s,m,l in LEAD],1300,.006,.06,.005,900)
    mx.put('fx',0,crash(),.25); mx.put('fx',22*16,riser(sp*32),.25)
    return mx,kd,dict(pad=(.6,.22),key=(.25,.2),bass=(.5,.12),sub=(.6,.12),arp=(.3,.15)),(3*sp,.34),2.8,-14.
def Story():   # 오프닝: 고요한 피아노 → 수호대 등장
    C,L=score('story'); mx=Mix(104,16); sp=mx.sp; kd=[]; bs=[]
    for b in range(16):
        c=C[b%8]; v=vo(c); d=16*sp*.98; big=b>=4; r=low(c[0],33)
        bs+=[(b*16,r,15,.8)] if not big else [(b*16+s,r+tone(c,i),l,a) for s,i,l,a in ((0,0,5.5,1),(6,0,1.5,.8),(8,0,3.5,.9),(12,7,3.5,.85))]
        for n in v: mx.put('str' if big else 'pad',b*16,strings(n,d,.5,.3,1900+1500*big) if big else supersaw(n,d,1.,.6,520,150,1.,.01,5),.16); mx.put('choir',b*16,choir(n,d,.8,.4),.16)
        for s in range(0,16,2): mx.put('arp',b*16+s,pluck(v[(s//2*3)%4]+12,.06,600,1600),.13,.5*np.sin(s))
        if big:
            for s in (0,7,10) if b%2 else (0,8): kd.append(b*16+s); mx.put('drum',b*16+s,kick(48,170,.2,2.3),.85)
            for s in (4,12): mx.put('drum',b*16+s,snare(180,.15,.18),.7); mx.put('drum',b*16+s,clap(),.35)
            for s in range(0,16,2): mx.put('hat',b*16+s,hat(.03),.22,.15)
        else: mx.put('drum',b*16,tom(60),.6)
    for p in (0,1):
        for s,m,l in L:
            o=p*128+s; mx.put('key',o,ep(m,l*sp,.6,.7),.34,-.05); mx.put('key',o,ep(m+12,l*sp*.6,.5,.4),.12,.1)
            if o>=64: mx.put('lead',o,strings(m,l*sp*.95,.25,.05,4200),.3)
            if p: mx.put('lead',o,brass(m-12,l*sp*.9),.2)
    f,g,si=line(mx,bs,.03,.01,.06); mx.bus('sub')[:]=sub(f,g,1.4); mx.bus('bass')[:]=reese(f,g,300+900*np.exp(-si/.2),.006,2.2,1.,.6)
    for b in (4,8): mx.put('fx',b*16,crash(),.45); mx.put('fx',b*16,impact(),.4)
    mx.put('fx',2*16,riser(sp*32),.4); return mx,kd,dict(str=(.3,.15),bass=(.5,.1),sub=(.6,.1)),(3*sp,.3),3.0,-14.
def Ending():  # 따뜻한 피아노와 현악
    C,L=score('ending'); mx=Mix(84,16); sp=mx.sp; kd=[]; bs=[]
    for b in range(16):
        c=C[b%8]; v=vo(c,55); d=16*sp*.99; r=low(c[0],36); big=b>=4; bs+=[(b*16,r,7.6,.9),(b*16+8,r+(0 if b%2 else tone(c,7)),7.6,.8)]
        for i,n in enumerate(v): mx.put('str',b*16,strings(n,d,.7,.45,2200+1400*(b>=8)),.15); mx.put('pad',b*16,supersaw(n,d,1.,.5,700,200,1.,.008,5),.1)
        ar=[v[0]-12,v[1],v[2],v[3],v[2],v[1]+12,v[3],v[2]]
        for i,n in enumerate(ar): mx.put('key',b*16+i*2,ep(n,sp*3,.7,.45),.17,(i-4)*.08,.008*(i%2))
        if big:
            kd.append(b*16); mx.put('drum',b*16,kick(47,130,.2,1.8,.2),.6); mx.put('drum',b*16+8,snare(178,.15,.2,.7),.42); mx.put('drum',b*16+10,kick(47,130,.2,1.8,.2),.45)
            for s in range(0,16,2): mx.put('hat',b*16+s,shaker(),.4,.2)
        if b>=8: [mx.put('choir',b*16,choir(n,d,.8,.5),.15) for n in v]
    for p in (0,1):
        for s,m,l in L: mx.put('key',p*128+s,ep(m,l*sp,.8,.8),.42); mx.put('bell',p*128+s,bell(m+12,1.0),.10,.2); mx.put('lead',p*128+s,strings(m+(12 if p else 0),l*sp*.97,.35,.07,4300),.26) if p or s>=64 else None
    f,g,si=line(mx,bs,.0,.02,.15); mx.bus('sub')[:]=sub(f,g,1.2); mx.bus('bass')[:]=lp(saw(f,.1),420.,.8)*g*.4
    mx.put('fx',8*16,crash(),.35); return mx,kd,dict(str=(.15,.2)),(3*sp,.3),3.2,-15.
def Cookie():  # 냉동고의 No.0: 낮게 웅웅거리는 저음, 먼 종소리
    mx=Mix(70,16); sp=mx.sp; R=[33,33,29,29,33,33,34,28]*2; bs=[(b*16,r+(12 if r<30 else 0),15.9,1) for b,r in enumerate(R)]; f,g,si=line(mx,bs,.25,.3,.4); t=np.arange(mx.N)/SR
    mx.bus('sub')[:]=sub(f,g,1.2); mx.bus('bass')[:]=reese(f,g,230+260*(.5-.5*np.cos(2*np.pi*t/9.))**2,.012,2.6,2.2,1.)
    for b in range(16):
        r=R[b]%12+60; mx.put('drum',b*16,tom(48),.8); mx.put('drum',b*16+3,tom(46),.55)
        for n in (r-12,r-5,r+3 if R[b]!=34 else r+4): mx.put('choir',b*16,choir(n,15*sp,1.2,1.0),.17)
        if b%2: mx.put('bell',b*16+8,bell(r+27-12,2.2),.2,.4); mx.put('bell',b*16+11,bell(r+26-12,2.2),.12,-.4)
        if b%4==3: mx.put('fx',b*16,riser(sp*16),.35)
        mx.put('str',b*16+12,strings(r+13,4*sp,.3,.5,2600),.05,.5)
    return mx,[],{},(3*sp,.5),4.2,-15.
def Victory():
    C,L=score('victory'); mx=Mix(128,16); sp=mx.sp; kd=[]; bs=[]
    for b in range(16):
        c=C[b%len(C)]; v=vo(c,57); r=low(c[0],34); bs+=[(b*16+s,r+tone(c,d),l,1) for s,d,l in ((2,0,1.4),(4.5,0,.9),(6,12,1.2),(8,0,1),(10,0,1.4),(12,7,1),(14,12,1.5))]
        for s in (0,4,8,12): kd.append(b*16+s); mx.put('drum',b*16+s,kick(50,200,.19,2.4),.95)
        for s in (4,12): mx.put('drum',b*16+s,clap(),.75); mx.put('drum',b*16+s,snare(190,.1,.12),.4)
        for s in (2,6,10,14): mx.put('hat',b*16+s,hat(.1,.6),.35,.1)
        for s in range(16): mx.put('hat',b*16+s,shaker(),.3,-.3)
        for s in (0,3,6,10,13): [mx.put('stab',b*16+s,supersaw(n,.16,.2,.004,1600,4800,.1,.013,7,.5),.15) for n in v]
        for n in v: mx.put('pad',b*16,supersaw(n,16*sp*.97,.4,.05,1500,500,1.,.012,7),.1)
        if b%8==7: [mx.put('drum',b*16+s,snare(200,.07,.07),.3+.05*(s-12)) for s in (12,13,14,15)]
    for p in (0,1):
        for s,m,l in L: mx.put('lead',p*128+s,supersaw(m,l*sp*.9,.2,.006,3000,2600,.15,.014,7),.22); mx.put('lead',p*128+s,brass(m-12,l*sp*.9),.24); mx.put('bell',p*128+s,bell(m+12,.5),.14,.2)
    f,g,si=line(mx,bs,.015,.004,.03); mx.bus('sub')[:]=sub(f,g,1.5); mx.bus('bass')[:]=growl(f,g,np.clip(.1+.6*np.exp(-si/.08),0,1),2.6)
    for b in (0,8): mx.put('fx',b*16,crash(),.6); mx.put('fx',b*16,impact(),.4)
    return mx,kd,dict(pad=(.8,.16),stab=(.6,.12),bass=(.8,.07),sub=(.9,.08),lead=(.3,.1)),(3*sp,.24),1.8,-12.
T1.TG['organ']=-19; T1.REV['organ']=.4
T1.ADJ.update(Boss1=dict(hat=.5),Boss2=dict(bell=3),Boss3=dict(bass=.8,choir=1),Hidden=dict(choir=2),Lobby=dict(drum=-2.5,bass=-3.5,sub=-.5,key=3,hat=-3,pad=-2,lead=-7,bell=3,fx=-6),Story=dict(key=3,drum=-3,bass=-4,choir=-2),Ending=dict(key=5,drum=-5,bass=-5,sub=-1,str=3,hat=-7,lead=-1,fx=-6),Cookie=dict(drum=-3,bass=2,choir=4,str=-6,fx=-4),Victory=dict(lead=1))
if __name__=='__main__':
    for n in sys.argv[1:]: T1.render(globals()[n],n)
