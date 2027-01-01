from syn import *
import sys, subprocess, wave
K=lambda s:CH[s%8]
def snap(n,b,k):                                       # 베이스 경과음을 조성 안으로
    sc={2,4,5,7,9,10,1} if b%8==7 else {2,4,5,7,9,10,0}
    while (n-k)%12 not in sc: n+=1
    return n
def lead_ev(k=0,bar0=0,mul=1,sel=None): return [(bar0*16+s*mul,m+k,l*mul*.94,1.) for s,m,l in LEAD if sel is None or sel(s)]
def voice(mx,ev,cut=2600,det=.006,glide=.025,vib=.004,env=2200):       # 부드러운 신시 리드
    f,g,si=line(mx,ev,glide,.008,.06); t=np.arange(mx.N)/SR; f=f*(1+vib*np.sin(2*np.pi*5.4*t)*np.clip((si-.18)/.25,0,1)); a=saw(f*(1+det),.2); b=saw(f*(1-det),.6); c=np.sign(np.sin(2*np.pi*np.cumsum(f/2)/SR))*.35
    fc=cut+env*np.exp(-si/.16); return np.stack([lp((a+.45*b+c)*.4,fc,1.1),lp((b+.45*a+c)*.4,fc,1.1)])*g
def A():   # 네온 랩: 미드템포 사이버펑크
    mx=Mix(108,32); k=-1                                  # C#단조: 저음이 35~55Hz에 걸린다
    bs=[]; W=np.zeros(mx.N); pat=[(0,0,2.6,1),(3,0,1.5,.85),(6,12,1,.8),(7,0,1.6,.9),(10,0,1.5,.85),(12,-2,1.6,.9),(14,3,1.7,.95)]; pat2=[(0,0,3.6,1),(4,12,.9,.8),(5,0,.9,.8),(7,0,2.6,.95),(10,7,1.6,.85),(12,0,1.,.9),(13,0,1,.8),(14,12,.8,.8),(15,10,.9,.85)]
    for b in range(32):
        brk=16<=b<22
        r=ROOT[b%8]+k; P=pat if b%2==0 else pat2
        if brk: bs.append((b*16,r,15.5,.5)); continue
        for s,d,l,a in P: bs.append((b*16+s,snap(r+d,b,k),l,a))
    f,g,si=line(mx,bs,.028,.004,.03); t=np.arange(mx.N)/SR; beat=t/(mx.sp*4); wob=np.clip(.10+.75*np.exp(-si/.11)+.35*(.5-.5*np.cos(2*np.pi*beat*2))*((beat%8)>6),0,1)
    full=np.ones(mx.N); full[mx.at(256):mx.at(352)]=.18; mx.bus('sub')[:]=sub(f,g)*.80; mx.bus('bass')[:]=growl(f,g*full,wob,2.6,.9)*.62+reese(f,g*full,500+2600*wob,.007,2.6)*.34
    kd=[]; 
    for b in range(32):
        if 16<=b<22: 
            mx.put('hat',b*16+8,clap(),.25); continue
        ks=[0,7,10] if b%2==0 else [0,3,10,13]
        if b%8==7: ks=[0,6,7,10]
        for s in ks: kd.append(b*16+s); mx.put('drum',b*16+s,kick(46,180,.2,2.6),.95 if s==0 else .8)
        for s in (4,12): mx.put('drum',b*16+s,snare(176,.17,.19),.78,0); mx.put('drum',b*16+s,clap(),.5)
        if b%4==3: [mx.put('drum',b*16+s,snare(210,.08,.07),v) for s,v in ((14,.28),(15,.4))]
        for s in range(16):
            v=(.34,.13,.24,.15)[s%4]; mx.put('hat',b*16+s,hat(.022 if s%4!=2 else .055),v*1.15,.22 if s%2 else -.18,(.010 if s%2 else 0))
        for s in (2,6,10,14): mx.put('hat',b*16+s,shaker(),.5,-.4)
        if b%8==7: [mx.put('drum',b*16+s,tom(f_),.55,p) for s,f_,p in ((12,130,-.4),(13,110,-.1),(14,88,.2),(15,70,.4))]
    for b in (0,8,22,24): mx.put('fx',b*16,crash(),.5); mx.put('fx',b*16,impact(),.42)
    mx.put('fx',4*16*5+0,riser(mx.sp*32),.55)             # 20마디째부터 차오름
    for b in range(32):                                    # 화음 찌르기 + 아르페지오
        c=[n+k for n in K(b)]
        if 16<=b<22:
            for i,n in enumerate(c): mx.put('pad',b*16,choir(n,16*mx.sp*.95),.30); mx.put('pad',b*16,supersaw(n,16*mx.sp*.95,.9,.35,700,200,1.,.01,5),.13)
        else:
            for n in c: mx.put('pad',b*16,supersaw(n-0,16*mx.sp*.9,.6,.12,520,300,.8,.011,5),.10)
            if b>=8:
                for s in (3,11): [mx.put('stab',b*16+s,supersaw(n,.13,.14,.004,900,4200,.08,.012,5,.4),.15) for n in c]
        ar=[c[0],c[2],c[3],c[1]+12,c[2],c[3],c[4%len(c)],c[1]+12]
        for s in range(0,16,1 if b>=24 else 2): mx.put('arp',b*16+s,pluck(ar[(s if b>=24 else s//2)%8]+12,.07,600,2600+2200*np.sin(b*.39+s*.1)**2),.15,.5*np.sin(s*1.3))
    mx.bus('lead')[:]+=voice(mx,lead_ev(k,8)+lead_ev(k,24),2500)*.42
    mx.bus('lead')[:]+=voice(mx,lead_ev(k-12,24),1500)*.24
    for s,m,l in LEAD:
        if s<96: mx.put('key',16*16+s,ep(m+k,l*mx.sp,.6),.34,.1)
    return mx,kd,dict(pad=(.75,.2),stab=(.7,.14),arp=(.6,.12),lead=(.35,.14),key=(.3,.2),bass=(.72,.09),sub=(.85,.1)),(.75*4*mx.sp,.30),2.0,-11.5
def B():   # 바이러스 러시: 드럼 앤 베이스
    mx=Mix(174,48); k=1; R8=[r+k if r+k<43 else r+k-12 for r in ROOT]; R8=[r if r>=34 else r+12 for r in R8]
    bs=[]; seg=[0]*16+[1]*16+[2]*4+[3]*12
    for b in range(48):                                    # 화음은 두 마디에 하나
        r=R8[(b//2)%8]
        if seg[b]==2: bs.append((b*16,r,15.5,.6)); continue
        P=[(0,0,5.6,1),(6,0,1.6,.8),(8,12,1.6,.75),(10,0,5.4,.95)] if b%2==0 else [(0,0,2.6,1),(3,0,2.6,.85),(6,7,1.6,.8),(8,0,3.6,.95),(12,10,1.7,.85),(14,12,1.7,.9)]
        bs+=[(b*16+s,snap(r+d,b//2 if mx.bars==48 else b,k),l,a) for s,d,l,a in P]
    f,g,si=line(mx,bs,.035,.005,.03); t=np.arange(mx.N)/SR; beat=t/(mx.sp*4); mv=.5-.5*np.cos(2*np.pi*beat/4); cut=320+1900*mv**2+1500*np.exp(-si/.09); cut[mx.at(512):mx.at(576)]=260
    mx.bus('sub')[:]=sub(f,g,1.2)*.84; mx.bus('bass')[:]=reese(f,g,cut,.0105,3.0,1.3,.9)*.66
    w=np.zeros(mx.N); w[mx.at(576):]=1; w[:mx.at(0)+1]=0; wob=np.clip(.2+.6*(.5-.5*np.cos(2*np.pi*beat*1.5))*np.exp(-si/.4),0,1); mx.bus('bass')[:]+=growl(f,g*w,wob,2.6)*.34
    kd=[]; kk=kick(54,210,.13,2.6,.7); sn=snare(205,.13,.14,1.15)
    for b in range(48):
        if seg[b]==2:
            if b>=34: [mx.put('drum',b*16+s,snare(200,.1,.08),.18+.5*((b-34)*16+s)/32) for s in range(0,16,2 if b==34 else 1)]
            for s in range(0,16,4): mx.put('hat',b*16+s,hat(.03),.2)
            continue
        ks=[0,10] if b%4!=3 else [0,6,10]
        for s in ks: kd.append(b*16+s); mx.put('drum',b*16+s,kk,.95)
        for s in (4,12): mx.put('drum',b*16+s,sn,.85); mx.put('drum',b*16+s,clap(),.22)
        for s,v in ((7,.16),(9,.20),(15,.14)): mx.put('drum',b*16+s,snare(230,.05,.05),v,.15)
        for s in range(0,16,2): mx.put('hat',b*16+s,hat(.02 if s%4 else .05),.32 if s%4 else .22,.15)
        for s in (1,3,5,7,9,11,13,15): mx.put('hat',b*16+s,shaker(),.34,-.35,.006)
        if seg[b]==3: [mx.put('hat',b*16+s,hat(.28,1.,.8),.14,-.2) for s in (0,4,8,12)]
        if b%8==7: [mx.put('drum',b*16+s,snare(200+10*s,.06,.06),.25+.03*s) for s in (11,13,14,15)]
    for b in (0,16,36): mx.put('fx',b*16,crash(),.5); mx.put('fx',b*16,impact(),.36)
    mx.put('fx',32*16,riser(mx.sp*64),.6)
    for b in range(0,48,2):
        c=[n+k for n in K(b//2)]
        for i,n in enumerate(c): mx.put('pad',b*16,supersaw(n,32*mx.sp*.95,.8,.3,900+500*(seg[b]==2),300,1.,.012,7),.125)
        for s,v in ((0,1),(6,.7),(14,.6),(20,.8),(26,.6)): [mx.put('key',b*16+s,ep(n+(0 if i else 12),.22 if s%16 else .5,.35),.17*v,(i-2)*.25) for i,n in enumerate(c)]
        if seg[b]!=0:
            ar=[c[0]+12,c[1]+12,c[2]+12,c[3]+12]; [mx.put('arp',b*16+s,pluck(ar[(s*3//2)%4],.05,800,3000),.10,.6*np.sin(s)) for s in range(0,32,2)]
    L2=[(s*2,m,l*2) for s,m,l in LEAD]                     # 주제는 두 배로 느리게, 위에 떠 있듯
    mx.bus('lead')[:]+=voice(mx,[(16*16+s,m+k,l*.95,1) for s,m,l in L2],2100,.008,.05,.006)*.44
    mx.bus('lead')[:]+=voice(mx,[(36*16+s,m+k,l*.95,1) for s,m,l in L2 if s<192],2600,.008,.05,.006)*.44
    for s,m,l in L2:
        if s<192: mx.put('bell',36*16+s,bell(m+k+12,.7),.13,.3)
    for s,m,l in LEAD: mx.put('bell',s*2,bell(m+k,1.0),.15,-.2)
    return mx,kd,dict(pad=(.55,.12),key=(.3,.1),arp=(.4,.08),lead=(.2,.1),bass=(.6,.06),sub=(.8,.07)),(3*mx.sp,.28),2.4,-11.
def C():   # 미생물 클럽: 베이스 하우스
    mx=Mix(126,32); k=3; R8=[r+k-12 if r+k>=44 else r+k for r in ROOT]; R8=[r if r>=33 else r+12 for r in R8]
    call=[(2,0,1.3,1),(4.5,0,.8,.8),(6,12,1.2,.9),(8,0,.9,.9),(10,0,1.4,1),(12,3,.9,.85),(13,0,.9,.85),(14,-2,1.6,.95)]; resp=[(1,0,.8,.8),(2,0,1.3,1),(5,12,.7,.85),(6,10,.7,.85),(7,7,.8,.85),(9,0,.8,.9),(10,0,2.6,1),(14,12,.8,.9),(15,0,.8,.8)]
    bs=[]; br=lambda b:16<=b<24
    for b in range(32):
        r=R8[b%8]
        if br(b): bs+= [(b*16+s,r,1.6,.55) for s in (2,6,10,14)] if b>=20 else [(b*16,r,15,.45)]; continue
        bs+=[(b*16+s,snap(r+d,b,k),l,a) for s,d,l,a in (call if b%2==0 else resp)]
    f,g,si=line(mx,bs,.02,.003,.025); t=np.arange(mx.N)/SR; beat=t/(mx.sp*4); sh=np.zeros(mx.N)
    for i,(s,_,l,_2) in enumerate(sorted(bs)): a=mx.at(s); z=mx.at(s+l); sh[a:z]=(i*37%5)/5
    wob=np.clip(.15+.75*sh*np.sin(np.pi*np.clip(si/.16,0,1))+.5*np.exp(-si/.05),0,1); lv=np.ones(mx.N); lv[mx.at(256):mx.at(384)]=.12
    mx.bus('sub')[:]=sub(f,g,1.5)*.82; mx.bus('bass')[:]=growl(f,g*lv,wob,3.4,1.25)*.80
    kd=[]; kk=kick(49,200,.19,2.5,.6)
    for b in range(32):
        q=br(b)
        for s in (0,4,8,12):
            if q and b<20: continue
            if b==23 and s>=8: continue
            kd.append(b*16+s); mx.put('drum',b*16+s,kk,.98 if not q else .7)
        if not q or b>=20: [mx.put('drum',b*16+s,clap(),.72) for s in (4,12)]; 
        if not q: [mx.put('drum',b*16+s,snare(190,.1,.1),.34) for s in (4,12)]
        for s in (2,6,10,14): mx.put('hat',b*16+s,hat(.10,.6),.36 if not q else .18,.1)
        for s in range(16): mx.put('hat',b*16+s,hat(.016),(.12,.17,.1,.2)[s%4]*(1 if not q else .6),-.25,.012*(s%2))
        if not q: [mx.put('hat',b*16+s,shaker(),.42,.4,.01*(s%2)) for s in range(1,16,2)]
        if b%4==3 and not q: [mx.put('drum',b*16+s,tom(f_),.4,p) for s,f_,p in ((11,150,.3),(14,120,-.3))]
        if b in (22,23): [mx.put('drum',b*16+s,snare(200,.07,.07),.15+.45*((b-22)*16+s)/32) for s in range(0,16,2 if b==22 else 1)]
    for b in (0,8,24): mx.put('fx',b*16,crash(),.5); mx.put('fx',b*16,impact(),.36)
    mx.put('fx',20*16,riser(mx.sp*64),.6)
    for b in range(32):
        c=[n+k-(12 if k>2 else 0)+0 for n in K(b)]
        if br(b): [mx.put('pad',b*16,supersaw(n+12,16*mx.sp*.96,.5,.06,800+230*(b-16),300,1.,.013,7),.15) for n in c]
        else:
            for s in ((0,3,6,10,13) if b>=8 else (3,10)): [mx.put('stab',b*16+s,supersaw(n+12,.11,.12,.003,700,4600,.07,.013,7,.35),.135) for n in c]
    for bar in (8,24):
        for s,m,l in LEAD:
            mx.put('lead',bar*16+s,pluck(m+k-(0 if k<4 else 12),l*mx.sp*.5,1100,5200,.16,1.2,.25),.34,-.08); mx.put('lead',bar*16+s,supersaw(m+k,l*mx.sp*.85,.18,.006,2200,2600,.15,.014,7),.17)
    for s,m,l in LEAD: mx.put('key',16*16+s,ep(m+k,l*mx.sp,.7),.30,.1)
    return mx,kd,dict(pad=(.85,.18),stab=(.8,.13),lead=(.45,.1),key=(.4,.14),bass=(.85,.07),sub=(.95,.085)),(3*mx.sp,.26),1.8,-11.
def D():   # 내성왕: 808 트랩과 오케스트라
    mx=Mix(140,32); k=-2; R8=[r+k for r in ROOT]; R8=[r if r>=33 else r+12 for r in R8]; R8=[r if r<=42 else r-12 for r in R8]
    bs=[]; br=lambda b:16<=b<20
    for b in range(32):
        r=R8[b%8]
        if br(b): bs.append((b*16,r,15.5,.55)); continue
        P=[(0,0,5.7,1),(6,0,3.6,.95),(10,0,3.5,.95),(14,12,1.8,.9)] if b%2==0 else [(0,0,3.6,1),(4,0,1.8,.85),(7,0,2.7,.95),(10,7,2.5,.9),(13,10,1.2,.9),(14.5,0,1.4,.95)]
        bs+=[(b*16+s,snap(r+d,b//2 if mx.bars==48 else b,k),l,a) for s,d,l,a in P]
    f,g,si=line(mx,bs,.055,.003,.05,1.1,.45); f2=f*(1+1.6*np.exp(-si/.012)); x=np.sin(2*np.pi*np.cumsum(f2)/SR)*g
    mx.bus('sub')[:]=sat(x,1.9)*.84; h=sat(x+.25*np.sin(4*np.pi*np.cumsum(f2)/SR)*g,6.5); h=hp(lp(h,1500+2600*np.exp(-si/.12),.8),110.); mx.bus('bass')[:]=h*.46
    w=np.zeros(mx.N); w[mx.at(320):]=1; mx.bus('bass')[:]+=reese(f,g*w,420+1300*np.exp(-si/.2),.009,3.2,1.1,.9)*.36
    kd=[]
    for b in range(32):
        if br(b): [mx.put('drum',b*16+s,tom(f_),v) for s,f_,v in ((0,62,.8),(6,62,.5),(8,82,.6),(14,62,.5))]; continue
        for s in ((0,6,10) if b%2==0 else (0,7,13)): kd.append(b*16+s); mx.put('drum',b*16+s,kick(50,230,.12,2.9,.9),.9)
        mx.put('drum',b*16+8,snare(182,.16,.2,1.1),.9); mx.put('drum',b*16+8,clap(),.62)
        for s in range(0,16,2): mx.put('hat',b*16+s,hat(.02),.30 if s%4==0 else .22,.18)
        rolls={1:[(12,3)],3:[(6,4),(14,6)],5:[(10,3)],7:[(4,3),(12,8)]}.get(b%8,[])
        for s,n in rolls: [mx.put('hat',b*16+s+2*i/n,hat(.014),.14+.16*i/n,.18-.5*i/n) for i in range(n)]
        mx.put('hat',b*16+14,hat(.16,.8),.2,-.2)
        if b%4==3: [mx.put('drum',b*16+s,tom(f_),.6,p) for s,f_,p in ((12,110,-.4),(13,92,0),(14,76,.3))]
    for b in (0,8,20,24): mx.put('fx',b*16,crash(),.5); mx.put('fx',b*16,impact(),.55)
    mx.put('fx',18*16,riser(mx.sp*32),.62)
    for b in range(32):
        c=[n+k for n in K(b)]; d=16*mx.sp*.97
        for n in c[:4]: mx.put('choir',b*16,choir(n+(12 if br(b) else 0),d,.7,.18),.20 if b>=8 else .13)
        os=[c[0],c[2],c[0]+12,c[2],c[1],c[2],c[0]+12,c[3]]             # 현악 오스티나토
        for s in range(0,16,1): 
            if br(b) and s%2: continue
            mx.put('str',b*16+s,strings(os[s%8],mx.sp*.55,.07,.006,2600+1400*(s%4==0)),.25*(1 if s%4==0 else .62),.35)
        if not br(b):
            r=R8[b%8]+12
            for s,l in ((0,3),(6,2),(10,4)) if b%2==0 else ((0,2),(3,2),(12,3)):
                [mx.put('brass',b*16+s,brass(r+i,l*mx.sp*.8),.23) for i in (0,7,12)]
    for bar in (8,24):
        for s,m,l in LEAD:
            mx.put('lead',bar*16+s,strings(m+k,l*mx.sp*.95,.22,.03,5200),.40,0); mx.put('lead',bar*16+s,brass(m+k-12,l*mx.sp*.9),.26)
            if bar==24: mx.put('lead',bar*16+s,strings(m+k+12,l*mx.sp*.95,.22,.03,6000),.22)
    for s,m,l in LEAD: mx.put('bell',s,bell(m+k+(0 if m>72 else 12),.9),.17,-.25)
    for s,m,l in LEAD:
        if s<64: mx.put('bell',16*16+s,bell(m+k+12,1.1),.22,.2)
    return mx,kd,dict(choir=(.45,.15),str=(.35,.1),brass=(.25,.1),bass=(.5,.06),sub=(.6,.06)),(3*mx.sp,.22),2.6,-11.
REV=dict(pad=.35,stab=.30,arp=.35,lead=.26,key=.34,bell=.5,choir=.5,str=.28,brass=.3,drum=.055,hat=.05,fx=.25,bass=.02); DLY=dict(lead=.30,arp=.45,bell=.35,stab=.18,key=.15)
TG=dict(drum=-11,sub=-13.2,bass=-12.6,hat=-22.5,lead=-16,pad=-22,stab=-20,arp=-23,key=-20,bell=-23,choir=-21,str=-21,brass=-19,fx=-20)
ADJ=dict(A={},B=dict(hat=.8,lead=-.5),C=dict(bass=.8,lead=.5,hat=.5),D=dict(hat=1.5,bass=-.5,str=1.5,sub=.8))
def act(b):                                            # 소리가 나는 구간만의 평균 세기
    p=(b**2).mean(0); n=len(p)//4410; e=p[:n*4410].reshape(n,-1).mean(1); return 10*np.log10(e[e>max(1e-7,e.max()*1e-3)].mean())
def render(fn,name):
    mx,kd,du,(dt,fb),rt,lu=fn(); x=np.zeros((2,mx.N)); rv=np.zeros((2,mx.N)); dl=np.zeros((2,mx.N)); lev={}
    for n,b in mx.b.items():
        b=b*10**((TG[n]+ADJ[name].get(n,0)-act(b))/20)
        if n in du: b=b*duck(mx,kd,*du[n])
        if n not in('sub','drum','bass','fx'): b=st(hp,b,np.full(mx.N,180.))
        if n=='drum': b=glue(b,.45,3.,.012,.12)
        lev[n]=round(20*np.log10(np.sqrt((b**2).mean())+1e-9),1); x+=b; rv+=b*REV.get(n,0); dl+=b*DLY.get(n,0)
    d=delay(dl,dt,.4); x+=d*.8+reverb(rv+d*.3,rt)*.62
    hs=st(hp,x,np.full(mx.N,3500.)); x=x+hs*.45                # 위쪽을 조금 밝게
    y=master(mx,x,lu); pcm=(np.clip(y.T,-1,1)*32767).astype('<i2')
    with wave.open(name+'.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    import pyloudnorm as pl; import scipy.signal as ss
    F,P=ss.welch(y.mean(0),SR,nperseg=8192); tot=P.sum(); B=lambda a,b:round(10*np.log10(P[(F>=a)&(F<b)].sum()/tot),1)
    print(name,f'{mx.L/SR:.1f}s LUFS {pl.Meter(SR).integrated_loudness(y.T):.1f} peak {np.abs(y).max():.2f} crest {20*np.log10(np.abs(y).max()/np.sqrt((y**2).mean())):.1f}dB','| 20-60',B(20,60),'60-120',B(60,120),'120-300',B(120,300),'300-1k',B(300,1000),'1-4k',B(1000,4000),'4-16k',B(4000,16000),'| 상관',round(np.corrcoef(y)[0,1],2),lev)
if __name__=='__main__':
    for c in sys.argv[1]: render(globals()[c],c)
