# Builds assets/tile_*.webp: the seamless ground and wall textures of the village, the places and the race venue.
# Each tile is a small height field plus colour, lit softly from the top left with its hollows darkened, so it reads as a photo of the material.
# Everything wraps (noise is made in frequency space, cells and bricks repeat), so the tiles repeat without seams.
# Run: python build/tiles_build.py   (needs numpy, scipy, pillow). Prints the TILES means that game.js divides by.
import numpy as np, os
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

N=512
OUT=os.path.join(os.path.dirname(__file__),'..','assets')
Y,X=np.mgrid[0:N,0:N]/N
RNG=np.random.default_rng

def fbm(seed,b=1.4,lo=1,hi=256,ax=1.,ay=1.):
    # wrapping noise, unit variance; b: how fast fine detail fades; ax, ay stretch it along x or y
    r=RNG(seed);fy=np.fft.fftfreq(N)[:,None]*N*ay;fx=np.fft.fftfreq(N)[None,:]*N*ax
    f=np.sqrt(fx*fx+fy*fy);amp=np.where((f>=lo)&(f<=hi),np.maximum(f,1e-6)**-b,0)
    z=np.fft.ifft2(amp*np.exp(1j*r.uniform(0,2*np.pi,(N,N)))).real
    return (z-z.mean())/z.std()
def sm(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def cells(seed,G,jit=.85):
    # wrapping Voronoi: distance to the nearest and second nearest point (tile units) and the nearest cell's index
    r=RNG(seed);gy,gx=np.mgrid[0:G,0:G];p=np.stack([(gx+.5+jit*r.uniform(-.5,.5,(G,G)))/G,(gy+.5+jit*r.uniform(-.5,.5,(G,G)))/G],-1).reshape(-1,2)
    P=np.concatenate([p+np.array([i,j]) for i in(-1,0,1) for j in(-1,0,1)])
    d,i=cKDTree(P).query(np.stack([X.ravel(),Y.ravel()],1),k=2)
    return d[:,0].reshape(N,N),d[:,1].reshape(N,N),(i[:,0]%len(p)).reshape(N,N),len(p)
def light(h,size,ao=1.,rel=1.):
    # h in metres over a tile of `size` metres: soft sky light with the hollows darkened, plus a low sun from the top left
    px=size/N;gx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*px)*rel;gy=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*px)*rel
    nz=1/np.sqrt(gx*gx+gy*gy+1);L=np.array([-.42,-.5,.76]);L/=np.linalg.norm(L)
    lam=np.clip((-gx*L[0]-gy*L[1]+L[2])*nz,0,None)/L[2]
    occ=0
    for s in(2,5,12):occ=occ+np.clip((ndi.gaussian_filter(h,s,mode='wrap')-h)/(s*px),0,None)
    a=1/(1+ao*1.6*occ)
    return .6*a+.4*lam*(.5+.5*a)
def save(name,rgb):
    # rgb linear 0..1
    im=np.clip(rgb,0,1);s=np.where(im<=.0031308,im*12.92,1.055*im**(1/2.4)-.055)
    Image.fromarray((s*255+.5).astype(np.uint8)).save(os.path.join(OUT,f'tile_{name}.webp'),quality=92,method=6)
    q=np.asarray(Image.open(os.path.join(OUT,f'tile_{name}.webp')).convert('RGB'))/255.
    l=np.where(q<=.04045,q/12.92,((q+.055)/1.055)**2.4);MEANS[name]=[round(float(v),4) for v in l.mean((0,1))]
MEANS={}
def grey(v):return np.repeat(v[...,None],3,2)
def per(idx,n,seed,lo,hi):return RNG(seed).uniform(lo,hi,n)[idx]

# ---- grass: blades drawn from the deepest to the topmost, in patches of longer, yellower or darker turf (2.5 m) ----
def grass():
    S=2;M=N*S;r=RNG(11)
    pat=fbm(1,1.7,1,12);dry=fbm(2,1.5,2,20);g0=fbm(3,1.,8)
    base=np.stack([.030+.004*g0,.062+.008*g0,.018+.003*g0],-1)*(1+.12*pat[...,None])
    s=lambda c:tuple(int(255*np.clip(np.where(v<=.0031308,v*12.92,1.055*v**(1/2.4)-.055),0,1)+.5) for v in np.asarray(c,float))
    im=Image.fromarray((np.clip(np.where(base<=.0031308,base*12.92,1.055*base**(1/2.4)-.055),0,1)*255).astype(np.uint8)).resize((M,M),Image.BILINEAR)
    d=ImageDraw.Draw(im);nb=110000
    x=r.uniform(0,M,nb);y=r.uniform(0,M,nb);lay=np.sort(r.uniform(0,1,nb)**.8);ang=r.uniform(0,2*np.pi,nb)+.6*np.sin(x/M*2*np.pi)
    pi=pat[(y/S).astype(int)%N,(x/S).astype(int)%N];di=dry[(y/S).astype(int)%N,(x/S).astype(int)%N]
    ln=S*(5+9*r.uniform(0,1,nb)**1.5)*(1+.25*pi)*(.6+.6*lay);bend=r.normal(0,.35,nb)
    for i in range(nb):
        t=lay[i];k=r.uniform()
        c=np.array([.040,.150,.022])*(1-k)+np.array([.150,.330,.050])*k          # deep green .. yellow-green
        if di[i]+r.normal(0,.6)>2.2:c=np.array([.30,.27,.10])                   # a dry blade
        c=c*(.34+.74*t)*(1+.10*pi[i])
        dx,dy=np.cos(ang[i])*ln[i],np.sin(ang[i])*ln[i];mx,my=x[i]+dx*.5-dy*bend[i]*.3,y[i]+dy*.5+dx*bend[i]*.3
        ex,ey=x[i]+dx,y[i]+dy;w=1 if t<.5 else 2
        for ox in(-M,0,M):
            if not(-40<min(x[i],ex)+ox and max(x[i],ex)+ox<M+40):continue
            for oy in(-M,0,M):
                if not(-40<min(y[i],ey)+oy and max(y[i],ey)+oy<M+40):continue
                d.line([(x[i]+ox,y[i]+oy),(mx+ox,my+oy)],fill=s(c*.78),width=w);d.line([(mx+ox,my+oy),(ex+ox,ey+oy)],fill=s(c*1.12),width=w)
    q=np.asarray(im.resize((N,N),Image.LANCZOS))/255.;l=np.where(q<=.04045,q/12.92,((q+.055)/1.055)**2.4)
    save('grass',l*1.12*(1+.05*fbm(4,1.8,1,6)[...,None]))

# ---- dirt: packed earth with clods, damp patches and small stones (1.5 m) ----
def dirt():
    d1,d2,ci,n=cells(21,30,1.);rad=per(ci,n,22,.004,.013);on=per(ci,n,23,0,1)<.3
    peb=np.where(on,np.sqrt(np.clip(1-(d1/rad)**2,0,1)),0)
    h=.010*fbm(24,1.5,2)+.003*fbm(25,.8,20)+peb*rad*1.5*.6
    damp=sm(.2,1.4,fbm(26,1.8,1,8))
    a=np.array([.56,.34,.16])*(1+.16*fbm(27,1.6,1,10)[...,None]+.09*fbm(28,.7,24)[...,None])*(1-.28*damp[...,None])
    pc=np.stack([per(ci,n,29,.38,.62)]*3,-1)*np.array([1,.93,.82]);m=sm(.0,.5,peb)[...,None]
    save('dirt',(a*(1-m)+pc*m)*light(h,1.5,1.2)[...,None])

# ---- sand: fine grains, faint wind ripples, a few dark grains and shell chips (1.5 m) ----
def sand():
    w=fbm(31,1.8,1,6);rip=np.sin(2*np.pi*(14*Y+3*X)+1.3*w)
    h=.0035*rip*(.5+.5*sm(-1,1,fbm(32,1.8,1,5)))+.002*fbm(33,1.,10)+.0007*fbm(34,.3,60)
    r=RNG(35);g=r.uniform(0,1,(N,N));sp=np.where(g>.992,-.35,0)+np.where(g<.006,.25,0)
    a=np.array([.74,.60,.38])*(1+.05*fbm(36,1.7,1,8)[...,None]+.05*fbm(37,.2,40)[...,None]+sp[...,None])
    save('sand',a*light(h,1.5,.8)[...,None])

# ---- cobble: rounded warm-grey setts bedded in sandy mortar (2 m) ----
def stones(name,seed,G,size,gap,rise,col,var,dome,mortar,mseed):
    d1,d2,ci,n=cells(seed,G,.82);e=d2-d1;m=sm(gap*.35,gap*1.6,e);R=.5/G
    tilt=(per(ci,n,seed+1,-1,1)*(X-.5)+per(ci,n,seed+2,-1,1)*(Y-.5))*.02
    top=rise*(1-dome*np.clip(d1/R,0,1.4)**2)+.0025*fbm(seed+3,1.2,6)+tilt*0
    h=m*top+(1-m)*(.002*fbm(seed+4,.6,30))
    v=per(ci,n,seed+5,1-var,1+var);hue=per(ci,n,seed+6,-1,1)
    a=np.array(col)*v[...,None]*(1+np.stack([.05*hue,0*hue,-.06*hue],-1))*(1+.10*fbm(seed+7,1.3,3)[...,None]+.05*fbm(seed+8,.5,30)[...,None])
    mo=np.array(mortar)*(1+.12*fbm(mseed,.5,20)[...,None])
    a=a*(.86+.14*sm(0,gap*5,e))[...,None]                                  # worn, dirtier edges
    save(name,(a*m[...,None]+mo*(1-m[...,None]))*light(h,size,1.3)[...,None])

# ---- square slabs: pavers (4x4) and pool mosaic (16x16) ----
def slabs(name,seed,G,size,gap,rise,base,var,speck,pores,groutc):
    u=X*G;v=Y*G;fu=u-np.floor(u);fv=v-np.floor(v);idx=(np.floor(v).astype(int)%G)*G+np.floor(u).astype(int)%G
    e=np.minimum(np.minimum(fu,1-fu),np.minimum(fv,1-fv))/G;m=sm(gap*.5,gap*1.5,e)
    tx=per(idx,G*G,seed,-1,1)*(fu-.5)+per(idx,G*G,seed+1,-1,1)*(fv-.5)
    h=m*(rise+.0012*tx+.0006*fbm(seed+2,.8,10))+(1-m)*.0005*fbm(seed+3,.5,30)
    a=base*per(idx,G*G,seed+4,1-var,1+var)*(1+speck*fbm(seed+5,.35,24)+.04*fbm(seed+6,1.6,1,8))
    if pores:r=RNG(seed+7).uniform(0,1,(N,N));a=a*np.where(ndi.gaussian_filter((r>.994).astype(float),.7,mode='wrap')>.08,.72,1)
    a=a*(.9+.1*sm(0,gap*6,e))
    save(name,grey(a*m+groutc*(1+.1*fbm(seed+8,.5,20))*(1-m))*light(h,size,1.2)[...,None])

# ---- plaster: trowelled render with a fine grain and faint weather streaks (2 m) ----
def plaster():
    h=.0012*fbm(51,.7,8)+.0025*fbm(52,1.7,2,20,ax=.6)+.0006*fbm(53,.2,50)
    a=.9*(1+.025*fbm(54,1.8,1,6)-.035*sm(.3,2,fbm(55,1.6,1,30,ax=6.,ay=.5)))
    save('plaster',grey(a)*light(h,2,.9,1.4)[...,None])

# ---- roof: overlapping clay tiles, 4 across and 8 rows, every other row shifted half a tile ----
def roof():
    R,C=8,4;v=Y*R;row=np.floor(v).astype(int)%R;fv=v-np.floor(v);u=X*C+.5*(row%2);col=np.floor(u).astype(int)%C;fu=u-np.floor(u);idx=row*C+col
    side=np.minimum(fu,1-fu);edge=sm(0,.045,side)
    low=1-.10*(2*fu-1)**4;                                              # the rounded lower edge of a tile
    h=(.014*np.clip(fv/low,0,1)+.006*np.sin(np.pi*fu)**.7)*edge+.0008*fbm(61,.9,10)
    h=np.where(fv>low,.0,h)                                             # past its lower edge the next tile shows
    a=.6*per(idx,R*C,62,.82,1.16)*(1+.07*fbm(63,1.4,4)+.05*fbm(64,.4,30)-.10*sm(.2,1.8,fbm(65,1.6,1,40,ax=5.,ay=.4)))
    a=a*(.8+.2*edge)*np.where(fv>low,.6,1)
    save('roof',grey(a)*light(h,2,1.5)[...,None])

# ---- wood: five planks, long grain, small gaps (2 m) ----
def wood():
    P=5;v=Y*P;p=np.floor(v).astype(int)%P;fv=v-np.floor(v);r=RNG(71)
    g=fbm(72,1.5,1,200,ax=.07,ay=1.);g2=fbm(73,.5,1,256,ax=.05,ay=1.6);sh=r.integers(0,N,P)
    G=np.zeros((N,N));G2=np.zeros((N,N))
    for k in range(P):
        rows=np.where(p[:,0]==k)[0];G[rows]=np.roll(g,sh[k],1)[(rows+k*37)%N];G2[rows]=np.roll(g2,sh[k],1)[(rows+k*91)%N]
    ring=np.sin(2*np.pi*(5*fv+.9*G))
    e=np.minimum(fv,1-fv)/P;m=sm(.0012,.004,e)
    a=.66*per(p,P,74,.88,1.1)*(1+.09*ring+.07*G2+.04*fbm(75,1.7,1,6))
    h=m*(.004+.0006*ring+.0005*G2-.001*(2*fv-1)**2)
    save('wood',grey(a*(.45+.55*m))*light(h,2,1.4,1.5)[...,None])

# ---- brick: 4 across and 8 courses in running bond, struck mortar joints (1 m) ----
def brick():
    R,C=8,4;v=Y*R;row=np.floor(v).astype(int)%R;fv=v-np.floor(v);u=X*C+.5*(row%2);col=np.floor(u).astype(int)%C;fu=u-np.floor(u);idx=row*C+col
    e=np.minimum(np.minimum(fu,1-fu)/C,np.minimum(fv,1-fv)/R)+.0012*fbm(111,1.,6,60);m=sm(.004,.0075,e)
    t=per(idx,R*C,112,0,1)[...,None];c=np.array([.36,.105,.055])*(1-t)+np.array([.47,.19,.10])*t
    a=c*per(idx,R*C,113,.82,1.15)[...,None]*(1+.10*fbm(114,.9,6)+.08*fbm(115,.3,40)-.12*sm(.8,2.2,fbm(116,1.2,3,30)))[...,None]
    mo=np.array([.50,.47,.41])*(1+.07*fbm(117,.5,20))[...,None]
    h=m*(.006+.0009*fbm(118,.8,8))+.0006*fbm(119,.3,40)
    save('brick',(a*m[...,None]+mo*(1-m[...,None]))*light(h,1.,1.3)[...,None])

# ---- thatch: bundles of straw running down the slope (1 m) ----
def thatch():
    st=fbm(121,.9,2,256,ax=.22,ay=7.);fi=fbm(122,.3,20,256,ax=.3,ay=5.);bu=fbm(123,1.6,1,10,ax=.6,ay=2.)
    h=.006*st+.002*fi+.004*bu
    t=sm(-1.2,1.4,st)[...,None];a=(np.array([.30,.20,.075])*(1-t)+np.array([.62,.47,.21])*t)*(1+.10*bu+.06*fi)[...,None]
    save('thatch',a*light(h,1.,1.4)[...,None])

# ---- rubber: the poured granule surface of a playground (1 m) ----
def rubber():
    d1,d2,ci,n=cells(131,90,.95);g=per(ci,n,132,0,1);k=per(ci,n,133,.75,1.2)
    c=np.where((g>.93)[...,None],np.array([.10,.09,.08]),np.where((g<.08)[...,None],np.array([.62,.30,.20]),np.array([.50,.135,.075])))
    h=.0016*sm(0,.006,d2-d1)*k+.0006*fbm(134,1.6,1,8)
    save('rubber',c*k[...,None]*(1+.05*fbm(135,1.7,1,6))[...,None]*light(h,1.,1.5)[...,None])

grass();dirt();sand()
stones('cobble',41,10,2.,.010,.020,(.60,.54,.44),.2,.55,(.36,.31,.24),49)
stones('stone',81,5,2.,.007,.012,(.47,.47,.47),.18,.12,(.22,.22,.22),89)
slabs('paver',91,4,2.,.006,.006,.70,.07,.05,True,.42)
slabs('pool',101,16,1.,.0045,.0025,.74,.06,.015,False,.86)
plaster();roof();wood();brick();thatch();rubber()
print('const TILES={'+','.join(f'{k}:{MEANS[k]}' for k in ['pool','paver','grass','dirt','sand','cobble','plaster','roof','wood','stone'])+'};')
