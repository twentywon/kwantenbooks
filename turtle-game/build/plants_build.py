# Builds the plants every outdoor scene shares:
#   assets/plants-glb.b64.txt  tree, bush and hedge prototypes: a bark mesh and a leaf mesh each (p_<name>_bark / p_<name>_leaf)
#   assets/leaf_atlas.webp     2x2 sheets of leafy twigs with alpha: broadleaf, willow, pine, small-leaved shrub
#   assets/bark.webp           seamless bark
# A tree is a trunk and limbs (tubes) carrying a few hundred crossed cards, each a twig of leaves; the game instances them.
# Vertex colour = tint x how open to the sky that spot is; leaf normals point out of the crown so it shades as a volume.
# Run: python build/plants_build.py   (needs numpy, scipy, pillow)
import numpy as np, json, struct, base64, os, sys
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi
OUT=os.path.join(os.path.dirname(__file__),'..','assets')
V=lambda *a:np.array(a,float)
def unit(v):return v/max(np.linalg.norm(v),1e-9)
def s8(c):
    c=np.clip(np.asarray(c,float),0,1);return tuple(int(v*255+.5) for v in np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055))

# ------------------------------------------------------------------ leaf sheets
C=512;SS=2
def twigs(r,n_side,spread,droop=0.,length=.86):
    # a main twig from the bottom centre and side twigs off it; returns polylines in cell units (y up)
    out=[];main=[V(.5,.02)];d=V(r.normal(0,.05),1.)
    for i in range(12):
        d=unit(d+V(r.normal(0,.10),-droop*.05));main.append(main[-1]+d*length/12)
    out.append(np.array(main))
    for k in range(n_side):
        t=.15+.75*(k+r.uniform(0,.6))/n_side;i=int(t*12);p=main[i].copy();sg=1 if k%2 else -1
        d=unit(unit(main[min(i+1,12)]-main[i])+V(sg*spread*r.uniform(.7,1.2),r.uniform(-.1,.3)-droop*.4));L=r.uniform(.22,.42)*(1.15-t*.5);pts=[p]
        for j in range(6):
            d=unit(d+V(r.normal(0,.12),.10-droop*.25));pts.append(pts[-1]+d*L/6)
        out.append(np.array(pts))
    return out
def leaf_poly(p,ang,L,W,curl=0.):
    t=np.linspace(0,1,9);w=np.sin(np.pi*t**.75)*W*.5;ax=V(np.cos(ang),np.sin(ang));nx=V(-ax[1],ax[0])
    c=p[None]+ax[None]*(t*L)[:,None]+nx[None]*(curl*L*np.sin(np.pi*t))[:,None]
    return np.concatenate([c+nx*w[:,None],(c-nx*w[:,None])[::-1]]),c
def sheet(kind,seed):
    r=np.random.default_rng(seed);M=C*SS;col=Image.new('RGB',(M,M),(0,0,0));al=Image.new('L',(M,M),0);dc=ImageDraw.Draw(col);da=ImageDraw.Draw(al)
    P=lambda q:[(float(x*M),float((1-y)*M)) for x,y in q]
    if kind=='broad':tw=twigs(r,7,.9,length=.92);base=V(.075,.19,.035);L0,W0,dens,sp=.135,.56,8,1.05;fans=(-.62,-.3,.3,.62);fl=.8
    elif kind=='willow':tw=[];base=V(.11,.22,.04);L0,W0,dens,sp=.15,.17,12,.5;fans=();fl=1
    elif kind=='shrub':tw=twigs(r,9,1.1,length=.7);base=V(.06,.16,.035);L0,W0,dens,sp=.062,.62,13,1.2;fans=(-.7,-.35,.35,.7);fl=.62
    else:tw=twigs(r,8,.75,length=.94);base=V(.045,.115,.045);L0,W0,dens,sp=.085,.0,40,1.0;fans=(-.6,-.3,.3,.6);fl=.8
    for a in fans:                                                  # more twigs fanned from the foot, so the sheet is well filled
        for q in twigs(r,7 if kind!='pine' else 6,1.1 if kind=='shrub' else .85,length=fl):
            c,s=np.cos(a),np.sin(a);tw.append(np.stack([.5+(q[:,0]-.5)*c-(q[:,1]-.02)*s,.02+(q[:,0]-.5)*s+(q[:,1]-.02)*c],1))
    if kind=='willow':                                              # a curtain: several strands side by side
        for x in(-.36,-.24,-.12,0,.12,.24,.36):
            for q in twigs(r,2,.3,droop=-1.,length=r.uniform(.8,.95))[:1]:tw.append(q+V(x+r.normal(0,.02),0))
    items=[]
    for q in tw:
        seg=np.diff(q,axis=0);ln=np.linalg.norm(seg,axis=1);tot=ln.sum();n=max(2,int(tot*dens*(3 if kind!='pine' else 1)))
        for i in range(n if kind!='pine' else int(tot*dens*6)):
            t=r.uniform(.08,1);s=t*tot;j=min(np.searchsorted(np.cumsum(ln),s),len(seg)-1);p=q[j]+seg[j]*r.uniform();ta=np.arctan2(seg[j][1],seg[j][0])
            sg=1 if i%2 else -1
            if kind=='pine':items.append((r.uniform(),p,ta+sg*r.uniform(.5,1.25),L0*r.uniform(.7,1.2),0))
            else:items.append((r.uniform(),p,ta+sg*sp*r.uniform(.45,1.1)+(-.5 if kind=='willow' else 0)*0,L0*r.uniform(.7,1.25)*(1.1-.3*t),W0*r.uniform(.85,1.15)))
    for q in tw:                                                    # the wood, under the leaves
        w=max(2,int(.012*M));dc.line(P(q),fill=s8((.10,.07,.045)),width=w);da.line(P(q),fill=255,width=w)
    for z,p,ang,L,W in sorted(items,key=lambda a:a[0]):
        k=.55+.75*z;hue=r.normal(0,1);c=base*k*(1+V(.10,.02,-.12)*hue)
        if kind=='willow':ang=ang*.35-np.pi/2*.0+(-.9 if np.sin(ang)>0 else .0)*0
        if kind=='pine':
            a=p;b=p+V(np.cos(ang),np.sin(ang))*L;w=max(2,int(.0075*M));dc.line(P([a,b]),fill=s8(c),width=w);da.line(P([a,b]),fill=255,width=w)
            dc.line(P([a+(b-a)*.5,b]),fill=s8(c*1.3),width=max(1,w-1));continue
        poly,mid=leaf_poly(p,ang,L,L*W,r.normal(0,.05));dc.polygon(P(poly),fill=s8(c));da.polygon(P(poly),fill=255)
        hi,_=leaf_poly(p+(mid[4]-p)*.35,ang,L*.62,L*W*.55,0);dc.polygon(P(hi),fill=s8(c*1.22))            # the lit middle of the blade
        dc.line(P(mid),fill=s8(c*1.5),width=max(1,int(.0022*M)))                                           # midrib
    a=np.asarray(al.resize((C,C),Image.LANCZOS))/255.;rgb=np.asarray(col.resize((C,C),Image.LANCZOS))/255.
    # bleed leaf colour out under the transparent part so mip levels do not darken the edges
    m=a>.5;idx=ndi.distance_transform_edt(~m,return_distances=False,return_indices=True);rgb=np.where(m[...,None],rgb,rgb[idx[0],idx[1]])
    return np.dstack([rgb,a])
def atlas():
    A=np.zeros((2*C,2*C,4));cells=['broad','willow','pine','shrub']
    for i,k in enumerate(cells):
        s=sheet(k,100+i);s[:3,:,3]=0;s[-3:,:,3]=0;s[:,:3,3]=0;s[:,-3:,3]=0;A[(i//2)*C:(i//2+1)*C,(i%2)*C:(i%2+1)*C]=s
        print(k,'cover %.2f'%(s[...,3]>.5).mean())
    Image.fromarray((A*255+.5).astype(np.uint8),'RGBA').save(os.path.join(OUT,'leaf_atlas.webp'),quality=90,method=6,exact=True)
CELL={'broad':0,'willow':1,'pine':2,'shrub':3}
def cell_uv(k):
    i=CELL[k];u0=(i%2)*.5;v0=(i//2)*.5;e=.004       # image row 0 is the top; glTF v=0 is the top as well
    return u0+e,v0+e,u0+.5-e,v0+.5-e

# ------------------------------------------------------------------ bark
def bark():
    N=512;Y,X=np.mgrid[0:N,0:N]/N
    def fbm(seed,b,lo=1,hi=256,ax=1.,ay=1.):
        r=np.random.default_rng(seed);fy=np.fft.fftfreq(N)[:,None]*N*ay;fx=np.fft.fftfreq(N)[None,:]*N*ax;f=np.sqrt(fx*fx+fy*fy)
        z=np.fft.ifft2(np.where((f>=lo)&(f<=hi),np.maximum(f,1e-6)**-b,0)*np.exp(1j*r.uniform(0,2*np.pi,(N,N)))).real;return (z-z.mean())/z.std()
    w=fbm(1,1.6,1,8);g=fbm(2,1.2,2,200,ax=1.,ay=.14)+.5*fbm(3,.8,6,200,ax=1.,ay=.3)
    ridge=1-np.abs(np.sin(np.pi*(7*X+.5*w+.3*g)));ridge=ridge**1.2*(.75+.25*fbm(4,1.2,2,40,ay=.2))
    h=.035*ridge+.0006*fbm(5,.6,20)
    px=1./N;gx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*px);gy=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*px);nz=1/np.sqrt(gx*gx+gy*gy+1)
    lam=np.clip((gx*.45+gy*.3+.84)*nz,0,None)/.84;occ=sum(np.clip((ndi.gaussian_filter(h,s,mode='wrap')-h)/(s*px),0,None) for s in(2,5))
    lit=.6/(1+2.2*occ)+.4*lam
    a=(V(.46,.37,.29)*(.34+.9*ridge[...,None]))*(1+.12*fbm(6,1.4,1,12)[...,None])
    lich=.6*np.clip(fbm(7,1.5,2,30)-1.9,0,1)[...,None];a=a*(1-lich)+V(.34,.38,.26)*lich
    im=np.clip(a*lit[...,None],0,1);s=np.where(im<=.0031308,im*12.92,1.055*im**(1/2.4)-.055)
    Image.fromarray((s*255+.5).astype(np.uint8)).save(os.path.join(OUT,'bark.webp'),quality=90,method=6)

# ------------------------------------------------------------------ meshes
class Mesh:
    def __init__(s):s.p=[];s.n=[];s.uv=[];s.c=[];s.i=[];s.nv=0
    def add(s,p,n,uv,c,i):
        s.p.append(p);s.n.append(n);s.uv.append(uv);s.c.append(c);s.i.append(np.asarray(i)+s.nv);s.nv+=len(p)
    def arrays(s):
        if not s.p:return None
        return [np.concatenate(a).astype(np.float32) for a in(s.p,s.n,s.uv,s.c)]+[np.concatenate(s.i).astype(np.uint32)]
def tube(M,pts,rad,col,seg=8,flare=0.,v0=0.):
    pts=np.array(pts,float);n=len(pts);tan=np.gradient(pts,axis=0);tan/=np.linalg.norm(tan,axis=1,keepdims=True)
    u=np.cross(tan[0],V(0,0,1));u=unit(u) if np.linalg.norm(u)>.1 else V(1,0,0);P=[];Nn=[];UV=[];Cc=[];L=v0
    for i in range(n):
        u=unit(u-tan[i]*(u@tan[i]));w=np.cross(tan[i],u)
        if i:L+=np.linalg.norm(pts[i]-pts[i-1])
        r=rad[i]
        for k in range(seg+1):
            a=2*np.pi*k/seg;d=np.cos(a)*u+np.sin(a)*w;rr=r*(1+flare*(.6+.4*np.sin(a*3+1.3)) if i==0 else 1)
            P.append(pts[i]+d*rr);Nn.append(d);UV.append((k/seg*max(1,round(2*np.pi*rad[0]/.9)),L/.9));Cc.append(col[i] if np.ndim(col)>1 else col)
    ix=[]
    for i in range(n-1):
        for k in range(seg):
            a=i*(seg+1)+k;b=a+seg+1;ix+=[a,b,a+1,a+1,b,b+1]
    M.add(np.array(P),np.array(Nn),np.array(UV),np.array(Cc),ix)
def card(M,base,d,size,kind,centre,R,tint,ao,r,width=1.,cross=True,up_bias=.25):
    # a twig of leaves: its foot at `base`, growing along d; two crossed quads
    d=unit(d);s=np.cross(d,V(0,1,0));s=unit(s) if np.linalg.norm(s)>.15 else V(1,0,0);t=np.cross(s,d);u0,v0,u1,v1=cell_uv(kind)
    rot=r.uniform(0,np.pi);s,t=np.cos(rot)*s+np.sin(rot)*t,-np.sin(rot)*s+np.cos(rot)*t
    for side in((s,t) if cross else (s,)):
        hw=size*.5*width;p=np.array([base-side*hw,base+side*hw,base+side*hw+d*size,base-side*hw+d*size])
        n=np.array([unit(unit((q-centre)/R)+V(0,up_bias,0)) for q in p])
        M.add(p,n,np.array([(u0,v1),(u1,v1),(u1,v0),(u0,v0)]),np.tile(np.asarray(tint)*ao,(4,1)),[0,1,2,0,2,3])
def core(M,ctr,R,r,k=.55,col=(.13,.30,.10)):
    nu,nv=9,6;P=[];Nn=[];UV=[];ix=[]
    for j in range(nv+1):
        th=np.pi*j/nv
        for i in range(nu+1):
            ph=2*np.pi*i/nu;d=V(np.sin(th)*np.cos(ph),np.cos(th),np.sin(th)*np.sin(ph));w=k*(1+.16*np.sin(3*ph+th*2+r.uniform(0,.01))+.1*np.cos(5*ph-th*3))
            P.append(ctr+R*d*w);Nn.append(unit(d/R));UV.append((i/nu*2,j/nv*2))
    for j in range(nv):
        for i in range(nu):
            a=j*(nu+1)+i;b=a+nu+1;ix+=[a,a+1,b,a+1,b+1,b]
    P=np.array(P);sh=np.clip(.45+.55*(P[:,1]-ctr[1]+R[1]*k)/(2*R[1]*k),0,1)[:,None]
    M.add(P,np.array(Nn),np.array(UV),np.asarray(col)*sh,ix)
def limb(r,p0,d0,L,n,up=.0,wob=.12):
    pts=[np.array(p0,float)];d=unit(d0)
    for i in range(n):
        d=unit(d+V(r.normal(0,wob),up/n+r.normal(0,wob*.5),r.normal(0,wob)));pts.append(pts[-1]+d*L/n)
    return np.array(pts)
def tints(r):
    h=r.normal(0,1);return V(1,1,1)*r.uniform(.82,1.12)*(1+V(.10,.03,-.10)*h)
BARK=V(.92,.9,.88)

def broadleaf(seed,H=4.2,R=(1.55,1.25,1.55),trunk=.115,clear=.42,n_cards=130,size=.98,kind='broad',limbs=6,lean=.0,hang=0.,twigs2=1,seg=8):
    r=np.random.default_rng(seed);B=Mesh();L=Mesh();R=V(*R);cy=H-R[1]*.98;ctr=V(lean*.5,cy,0)
    th=cy+R[1]*.25;tp=limb(r,(0,-.12,0),(lean*.15,1,0),th+.12,7,wob=.035);tr=trunk*(1-.55*np.linspace(0,1,8)**1.1)
    aoT=np.clip(.6+.4*(1-(tp[:,1]/(H*clear+.01))),.6,1)[:,None]*BARK
    tube(B,tp,tr,aoT,seg,flare=.55);core(B,ctr,R,r,.6)
    ends=[]
    for k in range(limbs):
        i=int(np.clip(np.ceil((cy-R[1]*.72)/(th+.12)*7)+2.2*(k+r.uniform())/limbs,2,6.4));p0=tp[i];az=k*2.4+r.uniform(-.4,.4);el=r.uniform(.55,1.1)
        d=V(np.cos(az)*np.cos(el),np.sin(el),np.sin(az)*np.cos(el));Ln=float(np.linalg.norm(R[[0,2]]))*.5*r.uniform(.6,.95)
        q=limb(r,p0,d,Ln,5,up=.5,wob=.09);rr=tr[i]*.55*(1-.7*np.linspace(0,1,6));tube(B,q,rr,BARK*.72,4);ends.append(q)
        for j in range(twigs2):
            a=q[2+j];d2=unit(q[3+j]-a+V(r.normal(0,.6),r.uniform(0,.5),r.normal(0,.6)));q2=limb(r,a,d2,Ln*.55,4,up=.3,wob=.12);tube(B,q2,rr[2+j]*.6*(1-.75*np.linspace(0,1,5)),BARK*.62,3);ends.append(q2)
    for i in range(n_cards):
        v=unit(V(r.normal(),r.normal()*.9+.25,r.normal()));
        if v[1]<-.45:v[1]*=-.6;v=unit(v)
        rho=r.uniform(.42,1.)**.55;p=ctr+R*v*rho;out=unit(v*V(1,.8,1))
        d=unit(out*.65+V(0,.35-hang*1.5,0)+V(r.normal(0,.35),r.normal(0,.25),r.normal(0,.35)));sz=size*r.uniform(.75,1.2)
        ao=(.24+.76*np.clip((rho-.4)/.6,0,1)**1.4)*(.66+.34*np.clip(v[1]*.8+.5,0,1))
        card(L,p-d*sz*.45,d,sz,kind,ctr,R,tints(r),ao,r,width=.9 if kind!='willow' else .55)
    return B,L,dict(h=H,r=float(max(R[0],R[2])))
def willow(seed):
    B,L,info=broadleaf(seed,H=4.6,R=(1.7,1.2,1.7),trunk=.13,clear=.36,n_cards=70,size=.9,limbs=7)
    r=np.random.default_rng(seed+7);R=V(1.75,1.2,1.75);ctr=V(0,4.6-1.2,0)
    for i in range(120):                                             # the curtains: long strands hanging from the outside of the crown
        az=r.uniform(0,2*np.pi);rho=r.uniform(.55,1.02);y=ctr[1]+R[1]*r.uniform(-.1,.75)*np.sqrt(max(0,1-rho*rho*.8))
        p=V(np.cos(az)*R[0]*rho,y,np.sin(az)*R[2]*rho);d=unit(V(np.cos(az)*.12,-1,np.sin(az)*.12)+V(r.normal(0,.06),0,r.normal(0,.06)));sz=r.uniform(1.3,2.0)
        if p[1]-sz<.55:sz=max(.6,p[1]-.55)
        card(L,p,d,sz,'willow',ctr,R,tints(r)*V(1.08,1.06,.9),.5+.5*rho**2,r,width=.42,up_bias=.5)
    return B,L,dict(h=4.6,r=1.75)
def pine(seed,H=6.6,Rb=1.6,lev=11,wood=True,seg=8,dens=1.):
    r=np.random.default_rng(seed);B=Mesh();L=Mesh();tp=limb(r,(0,-.12,0),(0,1,0),H+.12,9,wob=.012);tr=.13*(1-.93*np.linspace(0,1,10)**.9)
    tube(B,tp,tr,BARK*V(.8,.72,.66)*np.clip(1.05-.6*np.linspace(0,1,10),.45,1)[:,None],seg,flare=.35)
    ctr=V(0,H*.5,0);R=V(Rb,H*.5,Rb)
    for k in range(lev):
        t=(k+.3)/lev;y=H*(.2+.78*t);Lb=Rb*(1-t)**.85*r.uniform(.9,1.1)+.12;nb=max(3,int(round((7-3*t)*dens)));a0=r.uniform(0,6.28)
        for j in range(nb):
            az=a0+j*2*np.pi/nb+r.normal(0,.18);dv=V(np.cos(az),-.18+.25*t,np.sin(az));q=limb(r,(0,y,0),dv,Lb,4,up=.28,wob=.03)
            if wood and k<5:tube(B,q[::2],.03*(1-t*.6)*(1-.7*np.linspace(0,1,3)),BARK*V(.6,.52,.46)*.6,3)
            ns=max(1,int(round(Lb/.62*dens)))
            for m in range(ns):
                f=(m+.35)/ns;a=q[0]+(q[-1]-q[0])*f*.9;d=unit(q[-1]-q[0]+V(0,-.15,0));sz=min(1.15,Lb*(1.05-f*.55)+.25)*r.uniform(.85,1.1)/np.sqrt(dens)
                ao=(.38+.62*f**.7)*(.75+.25*t);tn=tints(r)*V(.95,1,1.04)
                # a flat spray lying along the branch, and an upright one so it reads from the side
                s=unit(np.cross(d,V(0,1,0)));u0,v0,u1,v1=cell_uv('pine')
                for side in(s,unit(V(0,1,0)+d*.2)):
                    hw=sz*.5*(1 if side is s else .55);p=np.array([a-side*hw,a+side*hw,a+side*hw+d*sz,a-side*hw+d*sz])+V(0,-.05,0)
                    n=np.array([unit(unit((x-ctr)/R)*V(1,.4,1)+V(0,.45,0)) for x in p]);L.add(p,n,np.array([(u0,v1),(u1,v1),(u1,v0),(u0,v0)]),np.tile(tn*ao,(4,1)),[0,1,2,0,2,3])
    for m in range(4):card(L,V(0,H-.75+m*.1,0),V(r.normal(0,.3),1,r.normal(0,.3)),.8,'pine',ctr,R,tints(r),1.,r,width=.6)
    return B,L,dict(h=H,r=Rb)
def shrub(seed,R=(.62,.48,.62),n=40,size=.5,box=False):
    r=np.random.default_rng(seed);B=Mesh();L=Mesh();R=V(*R);ctr=V(0,R[1]*.95,0)
    core(B,ctr,R,r,.72)
    for k in range(3):
        q=limb(r,(r.normal(0,.05),-.03,r.normal(0,.05)),(r.normal(0,.5),1,r.normal(0,.5)),R[1]*1.1,3,wob=.15);tube(B,q,.016*(1-.6*np.linspace(0,1,4)),BARK*.4,4)
    for i in range(n):
        if box:
            v=V(r.uniform(-1,1),r.uniform(-.9,1),r.uniform(-1,1));f=np.argmax(np.abs(v)/V(1,1,1));v[f]=np.sign(v[f]) if not(f==1 and v[1]<0) else v[f];rho=r.uniform(.72,1.);p=ctr+R*v*rho;out=unit(np.eye(3)[f]*np.sign(v[f])+v*.25)
        else:
            v=unit(V(r.normal(),abs(r.normal())*.8+.1,r.normal()));rho=r.uniform(.5,1.)**.6;p=ctr+R*v*rho;out=v
        d=unit(out*.7+V(0,.4,0)+V(r.normal(0,.3),r.normal(0,.2),r.normal(0,.3)));sz=size*r.uniform(.8,1.2)
        ao=(.4+.6*np.clip((rho-.45)/.55,0,1))*(.6+.4*np.clip((p[1])/(2*R[1]),0,1))
        card(L,p-d*sz*.5,d,sz,'shrub',ctr,R,tints(r),ao,r)
    return B,L,dict(h=float(R[1]*2),r=float(max(R[0],R[2])))

PROTOS={
 'round_a':lambda:broadleaf(1),'round_b':lambda:broadleaf(2,H=4.0,R=(1.45,1.35,1.5),limbs=5,lean=.3),'round_c':lambda:broadleaf(3,H=4.4,R=(1.6,1.1,1.5),clear=.5),
 'street':lambda:broadleaf(4,H=4.9,R=(1.9,1.45,1.9),trunk=.12,clear=.55,n_cards=190,size=1.0),
 'big':lambda:broadleaf(5,H=6.7,R=(3.7,1.75,3.4),trunk=.5,clear=.5,n_cards=560,size=.62,limbs=9),
 'willow':lambda:willow(6),'pine_a':lambda:pine(7),'pine_b':lambda:pine(8,H=6.1,Rb=1.75),
 'bush_a':lambda:shrub(9),'bush_b':lambda:shrub(10,R=(.5,.36,.55),n=30,size=.42),'hedge':lambda:shrub(11,R=(.75,.55,.75),n=56,size=.52),
 'far_round':lambda:broadleaf(12,n_cards=30,size=1.75,limbs=0,seg=5),'far_pine':lambda:pine(13,lev=6,wood=False,seg=4,dens=.55),
}

def write_glb(path,objs,extras):
    buf=bytearray();views=[];accs=[];meshes=[];nodes=[]
    def add(arr,target,minmax=False):
        arr=np.ascontiguousarray(arr);off=len(buf);buf.extend(arr.tobytes())
        while len(buf)%4:buf.append(0)
        views.append({'buffer':0,'byteOffset':off,'byteLength':arr.nbytes,'target':target})
        a={'bufferView':len(views)-1,'componentType':5126 if arr.dtype==np.float32 else 5125,'count':len(arr),'type':{1:'SCALAR',2:'VEC2',3:'VEC3'}[1 if arr.ndim==1 else arr.shape[1]]}
        if minmax:a['min']=arr.min(0).tolist();a['max']=arr.max(0).tolist()
        accs.append(a);return len(accs)-1
    for name,(p,n,uv,c,i) in objs:
        n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
        prim={'attributes':{'POSITION':add(p,34962,True),'NORMAL':add(n.astype(np.float32),34962),'TEXCOORD_0':add(uv,34962),'COLOR_0':add(np.clip(c,0,1).astype(np.float32),34962)},'indices':add(i,34963)}
        meshes.append({'name':name,'primitives':[prim]});nodes.append({'name':name,'mesh':len(meshes)-1})
    nodes.append({'name':'plants','children':list(range(len(nodes))),'extras':extras})
    J={'asset':{'version':'2.0','generator':'yumidogs plants_build'},'scene':0,'scenes':[{'nodes':[len(nodes)-1]}],'nodes':nodes,'meshes':meshes,'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(buf)}]}
    js=json.dumps(J,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
    glb=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x004E4942)+bytes(buf)
    open(path,'w').write(base64.b64encode(glb).decode());return len(glb)

if __name__=='__main__':
    if 'mesh' not in sys.argv:atlas();bark()
    objs=[];ex={};tv=0
    for k,f in PROTOS.items():
        B,L,info=f();ex[k]=info;print(' ',k,sum(len(i) for i in B.i)//3,'+',sum(len(i) for i in L.i)//3,'tris')
        for part,M in(('bark',B),('leaf',L)):
            a=M.arrays()
            if a:objs.append((f'p_{k}_{part}',a));tv+=len(a[4])//3
    n=write_glb(os.path.join(OUT,'plants-glb.b64.txt'),objs,ex);print('plants: %d prototypes, %d tris, glb %.0f KB'%(len(PROTOS),tv,n/1024))
