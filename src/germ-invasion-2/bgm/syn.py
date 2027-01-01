import numpy as np, numba as nb
from scipy.signal import fftconvolve, butter, sosfilt
SR=44100; rng=np.random.default_rng(7)
def mtof(m): return 440*2**((np.asarray(m,float)-69)/12)
@nb.njit(cache=True)
def saw(f,ph):
    o=np.empty(len(f)); p=ph
    for i in range(len(f)):
        d=f[i]/44100; p+=d
        if p>=1: p-=1
        v=2*p-1
        if p<d: t=p/d; v-=t+t-t*t-1
        elif p>1-d: t=(p-1)/d; v-=t*t+t+t+1
        o[i]=v
    return o
@nb.njit(cache=True)
def svf(x,fc,q,mode):
    o=np.empty(len(x)); a=0.; b=0.; k=1/q
    for i in range(len(x)):
        g=np.tan(np.pi*min(max(fc[i],20.),19000.)/44100); a1=1/(1+g*(g+k)); a2=g*a1; a3=g*a2
        v3=x[i]-b; v1=a1*a+a2*v3; v2=b+a2*a+a3*v3; a=2*v1-a; b=2*v2-b
        o[i]= v2 if mode==0 else (v1 if mode==1 else x[i]-k*v1-v2)
    return o
def lp(x,f,q=.707): return svf(x,np.broadcast_to(np.asarray(f,float),x.shape).copy(),q,0)
def bp(x,f,q=1.): return svf(x,np.broadcast_to(np.asarray(f,float),x.shape).copy(),q,1)/q
def hp(x,f,q=.707): return svf(x,np.broadcast_to(np.asarray(f,float),x.shape).copy(),q,2)
def st(fn,x,*a): return np.stack([fn(x[0].copy(),*a),fn(x[1].copy(),*a)])
def adsr(n,a,d,s,r,gate):
    t=np.arange(n)/SR; e=np.where(t<a,t/a,s+(1-s)*np.exp(-(t-a)/d)); rel=np.where(t>gate,np.exp(-(t-gate)/r),1.); return e*rel
def sat(x,d): return np.tanh(x*d)/np.tanh(d)
class Mix:
    def __init__(s,bpm,bars,tail=5.): s.bpm=bpm; s.sp=60/bpm/4; s.bars=bars; s.L=int(round(bars*16*s.sp*SR)); s.N=s.L+int(tail*SR); s.b={}
    def bus(s,n):
        if n not in s.b: s.b[n]=np.zeros((2,s.N))
        return s.b[n]
    def at(s,step): return int(round(step*s.sp*SR))
    def put(s,bus,step,x,g=1.,pan=0.,sw=0.):
        i=s.at(step)+int(sw*SR); B=s.bus(bus)
        if x.ndim==1: a=(pan+1)*np.pi/4; x=np.stack([x*np.cos(a),x*np.sin(a)])*1.2
        n=min(x.shape[1],s.N-i)
        if n>0 and i>=0: B[:,i:i+n]+=x[:,:n]*g
# ---- 악기 ----
def supersaw(m,dur,rel=.4,att=.01,cut=3500,env=3000,dec=.3,det=.012,v=7,sus=.8,q=.8):
    n=int((dur+rel*4)*SR); f=mtof(m); o=np.zeros((2,n))
    for i in range(v):
        r=(i-(v-1)/2)/((v-1)/2 or 1); w=saw(np.full(n,f*(1+det*r)),rng.random()); p=(r*.8+1)*np.pi/4; o[0]+=w*np.cos(p); o[1]+=w*np.sin(p)
    e=adsr(n,att,dec,sus,rel,dur); c=cut+env*np.exp(-np.arange(n)/SR/dec); o=st(lp,o/v**.5,c,q); return o*e
def pluck(m,dur=.12,cut=900,env=5000,dec=.09,q=1.6,rel=.12):
    n=int((dur+rel*5)*SR); f=mtof(m); t=np.arange(n)/SR; x=saw(np.full(n,f*1.003),.1)+saw(np.full(n,f*.997),.6)+.5*np.sign(np.sin(2*np.pi*f*t)); return lp(x*.4,cut+env*np.exp(-t/dec),q)*adsr(n,.002,.18,.25,rel,dur)
def ep(m,dur,rel=.5,bright=1.):       # FM 전기 피아노
    n=int((dur+rel*4)*SR); t=np.arange(n)/SR; f=mtof(m); i=bright*(1.3*np.exp(-t/.35)+.25); x=np.sin(2*np.pi*f*t+i*np.sin(2*np.pi*f*t))+.22*np.sin(2*np.pi*f*t+1.2*np.exp(-t/.06)*np.sin(2*np.pi*f*14*t)); return x*adsr(n,.003,1.1,.25,rel,dur)*.6
def bell(m,dur=1.6):
    n=int(dur*2*SR); t=np.arange(n)/SR; f=mtof(m); x=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/(dur*d)) for r,a,d in ((1,1,.6),(2.0,.5,.45),(3.01,.28,.3),(4.2,.22,.2),(6.8,.12,.1))); return x*.5*np.minimum(1,t/.002)
def strings(m,dur,rel=.15,att=.02,cut=3800):
    n=int((dur+rel*5)*SR); t=np.arange(n)/SR; f=mtof(m); o=np.zeros((2,n))
    for i in range(6):
        vib=1+.0035*np.sin(2*np.pi*(5+.3*i)*t+i)*np.minimum(1,t/.25); w=saw(f*(1+(i-2.5)*.0028)*vib,rng.random()); p=(i/5)*np.pi/2; o[0]+=w*np.cos(p); o[1]+=w*np.sin(p)
    nz=rng.standard_normal(n)*.05*np.exp(-t/.04); o=st(lp,o*.35+nz,np.full(n,cut),.7); return st(hp,o,np.full(n,160.))*adsr(n,att,.25,.7,rel,dur)
def choir(m,dur,rel=.8,att=.25):
    n=int((dur+rel*4)*SR); t=np.arange(n)/SR; f=mtof(m); o=np.zeros((2,n))
    for i in range(5):
        w=saw(f*(1+(i-2)*.004)*(1+.005*np.sin(2*np.pi*(4.6+.25*i)*t+i*2)),rng.random()); y=sum(g*bp(w,F,8.)*6 for F,g in ((600,1),(1040,.6),(2250,.22),(2450,.18),(2750,.08))); p=(i/4)*np.pi/2; o[0]+=y*np.cos(p); o[1]+=y*np.sin(p)
    return o*.35*adsr(n,att,1.,.9,rel,dur)
def brass(m,dur,rel=.18):
    n=int((dur+rel*5)*SR); t=np.arange(n)/SR; f=mtof(m); o=np.zeros((2,n))
    for i in range(5):
        w=saw(f*(1+(i-2)*.005)*(1-.02*np.exp(-t/.03)),rng.random()); p=(i/4)*np.pi/2; o[0]+=w*np.cos(p); o[1]+=w*np.sin(p)
    return sat(st(lp,o*.4,500+3600*(1-np.exp(-t/.05))*np.exp(-t/.7),.9),1.6)*adsr(n,.018,.4,.65,rel,dur)
# ---- 드럼 ----
def kick(f0=48,punch=190,dec=.22,drive=2.2,click=.5,l=.5):
    n=int(l*SR); t=np.arange(n)/SR; f=f0+punch*np.exp(-t/.028)+420*np.exp(-t/.004); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-np.maximum(0,t-.03)/dec); c=hp(rng.standard_normal(n),3000.)*np.exp(-t/.0035)*click; y=sat(x*1.05+c*.35,drive); return y*np.minimum(1,(n-np.arange(n))/900)
def snare(f=188,dec=.15,nd=.16,bright=1.,l=.5):
    n=int(l*SR); t=np.arange(n)/SR; b=(np.sin(2*np.pi*np.cumsum(f+110*np.exp(-t/.012))/SR)+.5*np.sin(2*np.pi*f*1.78*t))*np.exp(-t/(dec*.55)); z=rng.standard_normal((2,n)); z=st(hp,z,np.full(n,900.)); z=.6*z+.5*st(bp,z,np.full(n,4200.),.8); return sat((b*.8+z*np.exp(-t/nd)*.42*bright),1.7)*.9
def clap(l=.5):
    n=int(l*SR); t=np.arange(n)/SR; e=sum(np.where(t>=d,np.exp(-(t-d)/(.008 if d<.03 else .11)),0) for d in (0,.011,.021,.031)); z=rng.standard_normal((2,n)); return st(bp,z,np.full(n,1500.),.9)*e*.9+st(hp,z,np.full(n,5000.))*e*.1
def hat(dec=.03,l=None,tone=1.):
    n=int((l or dec*7)*SR); t=np.arange(n)/SR; m=sum(np.sign(np.sin(2*np.pi*fr*tone*t+i)) for i,fr in enumerate((2050,3070,4170,5390,6530,8210)))/6; z=rng.standard_normal(n); return hp(hp(m*.7+z*.55,7200.),6000.)*np.exp(-t/dec)*.6
def crash(l=2.6):
    n=int(l*SR); t=np.arange(n)/SR; z=rng.standard_normal((2,n)); m=sum(np.sin(2*np.pi*fr*t+i) for i,fr in enumerate((3120,4230,5170,6710,7920,9340)))*.12; return st(hp,z*.5+m,np.full(n,4200.))*np.exp(-t/.75)*np.minimum(1,t/.002)*.5
def shaker(): n=int(.09*SR); t=np.arange(n)/SR; return hp(rng.standard_normal(n),6500.)*np.minimum(1,t/.018)*np.exp(-t/.028)*.4
def riser(dur):
    n=int(dur*SR); t=np.arange(n)/SR; u=t/dur; z=rng.standard_normal((2,n)); w=saw(110*2**(u*2.4),0.); return (st(bp,z,300+9000*u**2.2,1.4)*.8+np.stack([w,np.roll(w,300)])*.10*u)*u**1.6
def impact(l=3.5):
    n=int(l*SR); t=np.arange(n)/SR; b=np.sin(2*np.pi*np.cumsum(34+60*np.exp(-t/.10))/SR)*np.exp(-t/.9); z=rng.standard_normal((2,n)); return sat(b*1.1+st(lp,z,300+5000*np.exp(-t/.12),.7)*np.exp(-t/.5)*.5,1.8)
def tom(f=90): n=int(.5*SR); t=np.arange(n)/SR; return sat(np.sin(2*np.pi*np.cumsum(f+f*1.1*np.exp(-t/.03))/SR)*np.exp(-t/.16)+rng.standard_normal(n)*np.exp(-t/.01)*.15,1.6)
# ---- 단음 선율을 이어서 그리는 베이스/리드 ----
def line(mx,ev,glide=.0,a=.003,r=.03,d=None,s=1.):   # ev: (step,midi,len,acc) -> 음높이, 세기, 지난 시간
    N=mx.N; f=np.zeros(N); g=np.zeros(N); since=np.full(N,9.); ev=sorted(ev); cur=None
    for j,(st_,m,l,ac) in enumerate(ev):
        i=mx.at(st_); e=min(N,mx.at(st_+l)); nx=mx.at(ev[j+1][0]) if j+1<len(ev) else N; f0=mtof(m)
        k=np.arange(nx-i)/SR; f[i:nx]=f0 if (cur is None or glide<=0) else f0*(cur/f0)**np.exp(-k/glide); cur=f0
        k=np.arange(e-i)/SR; env=np.minimum(1,k/a)*(1. if d is None else s+(1-s)*np.exp(-k/d)); nr=int(r*SR); env[-nr:]*=np.linspace(1,0,min(nr,len(env))) if len(env)>=nr else 1
        g[i:e]=np.maximum(g[i:e],env*ac); since[i:nx]=np.arange(nx-i)/SR
    f[f==0]=mtof(ev[0][1]); return f,g,since
def sub(f,g,drive=1.4): return sat(np.sin(2*np.pi*np.cumsum(f)/SR)*g,drive)
def reese(f,g,cut,det=.008,drive=2.5,q=.9,w=.5):
    a=saw(f*(1+det),.1); b=saw(f*(1-det),.4); c=saw(f*(1+det*.37),.7); d=saw(f*(1-det*.45),.9); m=(a+b+c+d)*.3
    L=m+w*(a-b)*.22; R=m-w*(a-b)*.22; o=np.stack([L,R]); o=st(lp,o,cut,q); o=sat(o*g,drive); return st(hp,o,np.full(len(f),95.))
def growl(f,g,wob,drive=3.,hi=1.):          # 말하듯 입 모양이 바뀌는 베이스. wob 0~1
    ph=2*np.pi*np.cumsum(f)/SR; x=np.sin(ph+(1+5.5*wob)*np.sin(ph)+ (1.8*wob)*np.sin(ph*2)); x=sat(x+.35*saw(f,.2),drive); F1=280+560*wob; F2=800+1500*wob; F3=2300+900*wob
    y=.55*lp(x,300+3800*wob,1.1)+.9*bp(x,F1,3.)+.75*bp(x,F2,4.)+.3*hi*bp(x,F3,5.); y=sat(y*g,2.4); z=np.stack([y,y]); dl=int(.007*SR); h=hp(y,900.); z[0]+=.22*np.roll(h,dl); z[1]-=.22*np.roll(h,dl); return st(hp,z,np.full(len(f),90.))
# ---- 공간·마스터 ----
def reverb(x,dec=1.8,pre=.018,lo=250,hi=7000,seed=1):
    n=int(dec*1.5*SR); t=np.arange(n)/SR; r=np.random.default_rng(seed); ir=r.standard_normal((2,n))*np.exp(-t*6.9/dec)*np.minimum(1,t/.006); ir=st(lp,ir,1500+hi*np.exp(-t/(dec*.35)),.7); ir=st(hp,ir,np.full(n,float(lo))); ir/=np.sqrt((ir**2).sum(1,keepdims=True)); p=int(pre*SR); o=np.zeros_like(x)
    for c in (0,1): y=fftconvolve(x[c],ir[c])[:x.shape[1]]; o[c,p:]=y[:-p] if p else y
    return o
def delay(x,sec,fb=.42,hi=3800,lo=350):
    o=np.zeros_like(x); d=int(sec*SR); y=st(hp,st(lp,x,np.full(x.shape[1],float(hi)),.7),np.full(x.shape[1],float(lo))); g=1.
    for k in range(1,7):
        s=d*k
        if s>=x.shape[1]: break
        q=y if k%2 else y[::-1]; pan=(1.,.35) if k%2 else (.35,1.); o[0,s:]+=q[0,:-s]*g*pan[0]; o[1,s:]+=q[1,:-s]*g*pan[1]; g*=fb
    return o
def duck(mx,steps,depth=.8,rel=.16,hold=.03):
    g=np.ones(mx.N); n=int((hold+rel*4)*SR); k=np.arange(n)/SR; c=1-depth*np.where(k<hold,1,np.exp(-(k-hold)/rel))
    for s in steps: i=mx.at(s); m=min(n,mx.N-i); g[i:i+m]=np.minimum(g[i:i+m],c[:m])
    return g
@nb.njit(cache=True)
def comp(k,th,ra,at,re):
    o=np.empty(len(k)); e=0.; a=np.exp(-1/(at*44100)); r=np.exp(-1/(re*44100))
    for i in range(len(k)): x=k[i]; e=x+(e-x)*(a if x>e else r); o[i]= 1. if e<=th else (e/th)**(1/ra-1)
    return o
def glue(x,th=.25,ra=2.5,at=.02,re=.18): return x*comp(np.abs(x).max(0),th,ra,at,re)
def limit(x,ceil=.94):
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    p=np.abs(x).max(0); g=np.minimum(1,ceil/np.maximum(p,1e-9)); w=int(.005*SR); g=minimum_filter1d(g,w*2+1); g=uniform_filter1d(g,w); return np.clip(x*g,-ceil,ceil)
def master(mx,x,lufs=-12.):
    import pyloudnorm as pl
    y=x[:,:mx.L].copy(); t=x[:,mx.L:]; y[:,:t.shape[1]]+=t                     # 끝 여운을 앞에 겹쳐 이음매 없이 돌게
    y=np.concatenate([y,y],1); sos=butter(2,26,'hp',fs=SR,output='sos'); y=sosfilt(sos,y)
    lo=np.stack([lp(y.mean(0),120.)]*2); sl=np.stack([lp(y[c].copy(),120.) for c in (0,1)]); y=y-sl+lo          # 120Hz 아래는 가운데로
    y=glue(y/np.abs(y).max()*.9,.28,2.); M=pl.Meter(SR)
    for _ in range(3): y=limit(sat(y*10**((lufs-M.integrated_loudness(y.T))/20)*.9,.9) if _==0 else y*10**((lufs-M.integrated_loudness(y.T))/20))
    return y[:,mx.L:]
# 1장 주제(D단조)와 화음
LEAD=[[0,74,3],[3,77,3],[6,81,4],[10,79,2],[12,77,2],[14,76,2],[16,74,6],[22,69,2],[24,72,4],[28,74,4],[32,74,3],[35,77,3],[38,82,4],[42,81,2],[44,77,4],[48,79,6],[54,76,2],[56,72,8],[64,81,3],[67,82,3],[70,81,2],[72,77,4],[76,74,4],[80,84,4],[84,81,4],[88,77,4],[92,81,4],[96,82,3],[99,81,3],[102,79,2],[104,74,4],[108,79,4],[112,76,4],[116,81,4],[120,85,6]]
ROOT=[38,38,34,36,38,41,43,45]
CH=[[57,60,64,65,69],[57,60,65,69],[58,62,65,69],[55,60,62,64,69],[57,60,64,65,69],[57,60,64,65],[58,62,65,69],[57,61,64,67]]
