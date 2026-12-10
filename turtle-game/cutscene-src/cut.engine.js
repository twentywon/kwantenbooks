let zTex=null;
const ZAX=new THREE.Vector3(0,0,1);
function cutProp(P,name,arg,key){const K=P.cprops||(P.cprops={}),id=key||name;let g=K[id];const sig=arg?JSON.stringify(arg):'';
  if(g&&g.userData.sig!==sig){g.parent&&g.parent.remove(g);g=null}
  if(!g){g=new THREE.Group();CPROP[name](g,arg);g.userData.sig=sig;g.userData.cutp=1;g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=false}});K[id]=g}
  return g}
function cutFx(col,p,vx,vy,vz,o){const P=PX.P;if(!P||PX.fx.length>240)return;o=o||{};const tex=col==='h'?TEX.h:col==='s'?TEX.s:col==='w'?TEX.w:col==='b'?TEX.b:col==='z'?(zTex||(zTex=spr(x=>{x.fillStyle='#fffbef';x.strokeStyle='#17332e';x.lineWidth=5;x.font='900 46px sans-serif';x.textAlign='center';x.textBaseline='middle';x.strokeText('Z',32,34);x.fillText('Z',32,34)}))):ctex(col);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));const sc=(o.s||.03)*(.75+Math.random()*.5);s.scale.set(sc,sc,1);s.position.copy(p);P.scene.add(s);
  PX.fx.push({s,vx,vy,vz,g:o.g==null?2:o.g,l:(o.l||.6)*(.8+Math.random()*.4),a:o.a||1,fl:o.fl})}
/* --- which cutscene an action gets --- */
const CUTAN={nod:'wave',nap:'nap',look:'gaze',lookup:'breeze',lookdown:'peer',sniff:'sniff',scratch:'scratch',dig:'dig',eat:'munch',toss:'toss'};
function cutFor(a){const k=a.cs||CUTAN[a.an||'']||(a.mv||a.tick||a.y?'follow':'');if(!k||!CUTS[k])return null;const d=Object.assign({key:k},CUTS[k]);if(a.csCam)d.cam=Object.assign({},d.cam,a.csCam);return d}
/* --- nothing may poke into anything else ---
   the place's solid things, as simple shapes (box, cylinder, ball), and sample points on the turtle and on what it holds:
   before a scene starts its whole acting is tried out once, and the turtle is set back (or let forward, for things it leans on) until no point is inside a shape */
function cutEnv(P){const L=[],gy=pgroundY(PX.x,PX.z),bx=new THREE.Box3(),m4=new THREE.Matrix4(),ref=new THREE.Vector3(PX.x,gy+.06*size(),PX.z);
  P.scene.updateMatrixWorld(true);
  const far=CUT.c&&CUT.c.def.envR||1.1;P.scene.traverse(m=>{if(!m.isMesh||!m.geometry||m.userData.proxy||m.userData.noCut)return;const mt=m.material;if(!mt||mt.transparent||mt.side===THREE.BackSide||mt.opacity<1)return;
    for(let q=m;q;q=q.parent)if(q===P.t.o||(!q.visible&&!m.userData.cutOnly)||q.userData.cutp)return;
    const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;bx.copy(bb).applyMatrix4(m.matrixWorld);
    if(bx.max.y<gy+.014||bx.max.y-bx.min.y<.006)return;const cx=Math.max(bx.min.x,Math.min(bx.max.x,PX.x)),cz=Math.max(bx.min.z,Math.min(bx.max.z,PX.z));if(Math.hypot(cx-PX.x,cz-PX.z)>far)return;
    const e=m.matrixWorld.elements,sx=Math.hypot(e[0],e[1],e[2])||1,sy=Math.hypot(e[4],e[5],e[6])||1,sz=Math.hypot(e[8],e[9],e[10])||1,t=g.type,pr=g.parameters||{};
    const s={inv:new THREE.Matrix4().copy(m.matrixWorld).invert(),k:t==='BoxGeometry'?0:t==='CylinderGeometry'||t==='ConeGeometry'?1:t==='SphereGeometry'?2:3,
      c:[(bb.min.x+bb.max.x)/2,(bb.min.y+bb.max.y)/2,(bb.min.z+bb.max.z)/2],h:[(bb.max.x-bb.min.x)/2,(bb.max.y-bb.min.y)/2,(bb.max.z-bb.min.z)/2],sc:[sx,sy,sz],
      rt:t==='ConeGeometry'?0:pr.radiusTop,rb:t==='ConeGeometry'?pr.radius:pr.radiusBottom,hh:pr.height,r:pr.radius,wc:bx.getCenter(new THREE.Vector3()),wr:bx.min.distanceTo(bx.max)/2,o:m};
    if(s.k===1&&(s.rb==null||!s.hh))s.k=3;if(s.k===2&&!s.r)s.k=3;
    if(cutIn(s,ref.x,ref.y,ref.z,0))return;   // what it already stands in (a pavilion's air, a doorway) is not in its way
    L.push(s)});return L}
function cutIn(s,x,y,z,mg){const dx=x-s.wc.x,dy=y-s.wc.y,dz=z-s.wc.z;if(dx*dx+dy*dy+dz*dz>s.wr*s.wr)return false;
  const e=s.inv.elements,lx=e[0]*x+e[4]*y+e[8]*z+e[12],ly=e[1]*x+e[5]*y+e[9]*z+e[13],lz=e[2]*x+e[6]*y+e[10]*z+e[14],mx=mg/s.sc[0],my=mg/s.sc[1],mz=mg/s.sc[2];
  if(s.k===0)return Math.abs(lx-s.c[0])<s.h[0]-mx&&Math.abs(ly-s.c[1])<s.h[1]-my&&Math.abs(lz-s.c[2])<s.h[2]-mz;
  if(s.k===1){if(Math.abs(ly)>=s.hh/2-my)return false;const r=s.rb+(s.rt-s.rb)*(ly/s.hh+.5)-mx;return r>0&&lx*lx+lz*lz<r*r}
  if(s.k===2){const r=s.r-mx;return r>0&&lx*lx+ly*ly+lz*lz<r*r}
  const ax=s.h[0]-mx,ay=s.h[1]-my,az=s.h[2]-mz;if(ax<=0||ay<=0||az<=0)return false;const ux=(lx-s.c[0])/ax,uy=(ly-s.c[1])/ay,uz=(lz-s.c[2])/az;return ux*ux+uy*uy+uz*uz<1}
function cutAny(env,x,y,z,mg){for(const s of env)if(cutIn(s,x,y,z,mg))return s;return null}
// sample points on a model's surface (a spread of its vertices), in the world; returns the lowest height
function cutScan(o,out,w){let lo=1e9;const v=CUT.v;o.traverse(m=>{if(!m.isMesh||!m.geometry)return;for(let q=m;q&&q!==o.parent;q=q.parent)if(!q.visible)return;
    let sp=m.userData.sp;if(!sp){const pa=m.geometry.attributes.position,n=pa.count,want=/shell|plastron/i.test(m.name)?56:/skull/i.test(m.name)?36:14,st=Math.max(1,Math.floor(n/want));sp=[];for(let i=0;i<n;i+=st)sp.push(pa.getX(i),pa.getY(i),pa.getZ(i));m.userData.sp=sp}
    const e=m.matrixWorld.elements;for(let i=0;i<sp.length;i+=3){const x=sp[i],y=sp[i+1],z=sp[i+2],wy=e[1]*x+e[5]*y+e[9]*z+e[13];if(wy<lo)lo=wy;if(out)out.push(e[0]*x+e[4]*y+e[8]*z+e[12],wy,e[2]*x+e[6]*y+e[10]*z+e[14],w)}});return lo}
function cutSolve(P){const c=CUT.c,b=PX.busy,r=P.t,z=size(),def=c.def;c.off=0;c.slot={};c.env=cutEnv(P);if(def.block)for(const s of def.block(P))c.env.push({k:2,inv:new THREE.Matrix4().makeTranslation(-s[0],-s[1],-s[2]),r:s[3],sc:[1,1,1],wc:new THREE.Vector3(s[0],s[1],s[2]),wr:s[3]});if(!def.f||def.free||!c.env.length)return;
  const pts=[],N=10,gy=pgroundY(PX.x,PX.z),env=c.env,fx=Math.cos(PX.a),fz=-Math.sin(PX.a);c.dry=1;
  for(let i=0;i<N;i++){b.t=c.d*(i+.5)/N;r.o.scale.setScalar(z);const yo=animTurtle(r,PX.cyc,0,false,.016,'',b.t,0);r.o.position.set(PX.x,gy+yo+(b.y?b.y(b):0),PX.z);r.o.rotation.y=PX.a;cutPose(P,0);
    cutScan(r.o,pts,c.w0);for(const k in P.cprops){const g=P.cprops[k];if(g.visible&&g.parent===P.scene&&g.userData.solve){g.updateMatrixWorld(true);cutScan(g,pts,1)}}}
  b.t=0;c.dry=0;for(const k in P.cprops)P.cprops[k].visible=false;
  const pen=(B,stop)=>{let n=0;for(let i=0;i<pts.length;i+=4){const w=pts[i+3];if(cutAny(env,pts[i]-fx*B*w,pts[i+1],pts[i+2]-fz*B*w,.002)&&++n>stop)break}return n};
  const near=(def.near||0)*z;let B=0,n0=pen(0,1e9);
  if(!n0){for(let s=.01;s<=near+1e-6;s+=.01){if(pen(-s,0)){break}B=-s}}
  else{let bn=n0;for(let s=.01;s<=.46;s+=.01){const n=pen(s,bn);if(n<bn){bn=n;B=s}if(!n)break}}
  c.off=B;c.pen=n0}
// a free spot on the ground for a thing set down beside the turtle
function cutSlot(c,bx,bz,fw,rt,rad){const a=PX.a,fx=Math.cos(a),fz=-Math.sin(a),sx=-Math.sin(a),sz=-Math.cos(a),env=c.env||[],gy=pgroundY(bx,bz),B=PX.P.D.bounds;let first=null;
  for(const df of [0,-.14,.14,-.28,.28])for(const s of [CUT.side,-CUT.side]){const x=bx+fx*(fw+df)+sx*rt*s,z=bz+fz*(fw+df)+sz*rt*s;if(!first)first=[x,z];
    if(x<B[0]-.1||x>B[1]+.1||z<B[2]-.1||z>B[3]+.1)continue;let ok=true;
    for(let i=0;i<9&&ok;i++){const t=i/8*6.283,px=x+(i<8?Math.cos(t)*rad:0),pz=z+(i<8?Math.sin(t)*rad:0);if(cutAny(env,px,gy+.03,pz,0)||cutAny(env,px,gy+.09,pz,0))ok=false}
    for(const k in c.slot){const o=c.slot[k];if(Math.hypot(o[0]-x,o[1]-z)<rad*2.1)ok=false}
    if(ok)return[x,z]}return first}
const CUTRAY=[null,[.16,.1],[-.08,.1],[.17,.04],[.16,.17],[0,.15]];
function cutStart(def,a){const P=PX.P,z=size();CUT.on=true;CUT.c={def,t:0,d:def.d||a.d,arg:a.csArg||null,once:{},acc:{},hid:[],undo:[],slot:{},off:0,w0:0};document.body.classList.add('cutting');
  noteOff();cutSolve(P);
  // the side to film from: the one the camera is already on, unless something stands in the way
  const fx=Math.cos(PX.a),fz=-Math.sin(PX.a),cx=cam.position.x-PX.x,cz=cam.position.z-PX.z;let side=(fx*cz-fz*cx)<0?1:-1;if(def.cam&&def.cam.side)side=def.cam.side;
  // a view counts as clear when nothing stands between the camera and the turtle's middle, its head, or the spot it is looking at
  const gy=pgroundY(PX.x,PX.z),ox=PX.x-fx*CUT.c.off,oz=PX.z-fz*CUT.c.off;
  const clear=(s,da,de)=>{CUT.side=s;CUT.daz=da;CUT.del=de;CUT.dk=1;cutCam(z,.5);let best=1;
    for(let i=0;i<6;i++){const q=CUTRAY[i],L=q?CUT.v2.set(ox+fx*q[0]*z,gy+q[1]*z,oz+fz*q[0]*z):CUT.v2.copy(CUT.cl),dir=CUT.v.copy(CUT.cc).sub(L),len=dir.length();dir.normalize();CUT.ray.set(L,dir);CUT.ray.far=len;CUT.ray.camera=cam;
      for(const h of CUT.ray.intersectObjects(P.scene.children,true)){const o=h.object;if(o.isSprite||o.userData.proxy||!o.isMesh||o.material&&o.material.transparent)continue;let q=o,ok=true;while(q){if(q===P.t.o||!q.visible||q.userData.cutp){ok=false;break}q=q.parent}if(ok){best=Math.min(best,h.distance/len);break}}}
    return best};
  // try the usual view from either side, then from further round behind, then from higher up; failing all, the least blocked one, moved in
  let pick=null,pv=0;for(const [da,de] of [[0,0],[.6,0],[0,.35],[.6,.35],[1.2,.2],[-.4,.3]]){for(const s of [side,-side]){const v=clear(s,da,de);if(v>pv){pv=v;pick=[s,da,de]}if(v>=1)break}if(pv>=1)break}
  CUT.side=pick[0];CUT.daz=pick[1];CUT.del=pick[2];CUT.dk=pv>=1?1:Math.max(.55,pv*.92)}
function cutEnd(){const c=CUT.c;CUT.on=false;document.body.classList.remove('cutting');if(!c||c.done)return;const P=PX.P;
  if(P){const r=P.t;r.o.rotation.x=0;r.o.rotation.z=0;r.head.rotation.x=0;for(const k in (P.cprops||{}))P.cprops[k].visible=false}
  for(const o of c.hid)o.visible=true;for(const f of c.undo)f();c.done=true}
function cutSkip(){const b=PX.busy;if(!b||!b.cs)return;b.t=Math.max(b.t,b.d-.42)}
function cutCam(z,u){const c=CUT.c,m=c.def.cam||{},asp=stage.clientWidth/Math.max(1,stage.clientHeight),tall=asp<1;
  const h=PX.hot,td=h?Math.hypot(h.x-PX.x,h.z-PX.z):0,two=m.two&&h?1:m.mid&&h?.6:0,fx=Math.cos(PX.a),fz=-Math.sin(PX.a);
  const lf=two?td*.5*(m.two?1:.8):(m.lf==null?.14:m.lf)*z,gy=pgroundY(PX.x,PX.z),bx=PX.x-fx*c.off,bz=PX.z-fz*c.off;
  const az=PX.a+CUT.side*((m.az==null?1.1:m.az)*(tall&&!m.keep?.72:1)+(CUT.daz||0)+(m.orb==null?.3:m.orb)*(u-.5)),el=(m.el==null?.3:m.el)+(tall?.1:0)+(CUT.del||0);
  const dist=((m.dist||1)*z+td*.8*two)*(1-(m.push==null?.1:m.push)*u)*(tall?1.2:1)*CUT.dk/Math.max(.75,Math.min(1.6,ZM));
  CUT.cl.set(bx+fx*lf,gy+(m.ly==null?.1:m.ly)*z+(c.ly||0),bz+fz*lf);
  CUT.cc.set(CUT.cl.x+Math.cos(az)*Math.cos(el)*dist,CUT.cl.y+Math.sin(el)*dist,CUT.cl.z-Math.sin(az)*Math.cos(el)*dist)}
/* --- one frame of the acting: called after the usual pose, so a scene only says what differs --- */
function cutPose(P,dt){const c=CUT.c,b=PX.busy;if(!c||c.done||!b||!b.cs)return;const r=P.t,z=r.o.scale.x,L=r.legs,H=r.head,B=r.body,t=b.t,d=b.d;c.t=t;c.d=d;
  if(!CUT.u0){CUT.u0=[];L.forEach((l,j)=>{let v=new THREE.Vector3(0,-.3,j%2?1:-1).multiplyScalar(.06);l&&l.traverse(m=>{if(m.isMesh&&m.geometry){m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox,zf=Math.abs(bb.min.z)>Math.abs(bb.max.z)?bb.min.z:bb.max.z;v=new THREE.Vector3((bb.min.x+bb.max.x)/2,(bb.min.y+bb.max.y)/2,zf*.9)}});CUT.u0[j]={d:v.clone().normalize(),l:v.length()}})}
  for(const k in (P.cprops||{}))P.cprops[k].visible=false;
  const sd=j=>LSIDE[j],sm=(a,e,x)=>sm01((x-a)/(e-a)),after=[],fx=Math.cos(PX.a),fz=-Math.sin(PX.a);
  const C={P,r,z,t,d,u:t/d,dt,arg:c.arg||{},pit:0,roll:0,yaw:0,y:0,fwd:0,w:sm(0,.45,t)*(1-sm(d-.45,d-.04,t)),sm,side:CUT.side,hand:CUT.side>0?0:1,hot:PX.hot,
    e:(a,e)=>sm(a,e,t),win:(a,e,f)=>sm(a,a+(f||.3),t)*(1-sm(e-(f||.3),e,t)),
    leg(j,lift,swing,w){const l=L[j];if(!l)return;w=w==null?1:w;l.rotation.x+=(-sd(j)*lift-l.rotation.x)*w;l.rotation.y+=(sd(j)*swing-l.rotation.y)*w;l.rotation.z*=1-w},
    aim(j,x,y,zz,w){const l=L[j];if(!l)return;CUT.v.set(x-l.position.x,y-l.position.y,zz-l.position.z).normalize();CUT.q.setFromUnitVectors(CUT.u0[j].d,CUT.v);l.quaternion.slerp(CUT.q,w==null?1:w)},
    // point a paw in a direction given in the world's terms (forward, up, out to its side), whatever way the body leans
    reach(j,fw,up,out,w){const l=L[j];if(!l)return null;const p=C.pit,cp=Math.cos(p),sp=Math.sin(p),sg=j%2?1:-1,dx=cp*fw+sp*up,dy=-sp*fw+cp*up,dz=sg*out,n=Math.hypot(dx,dy,dz)||1,len=CUT.u0[j].l;
      const q=[l.position.x+dx/n*len,l.position.y+dy/n*len,l.position.z+dz/n*len];C.aim(j,q[0],q[1],q[2],w);return q},
    head(hz,hy,w){w=w==null?1:w;H.rotation.z+=(hz-H.rotation.z)*w;H.rotation.y+=((hy||0)-H.rotation.y)*w},
    eyes(k){r.eyes.forEach(e=>{e.scale.y=Math.min(e.scale.y,k)})},mouth(k){if(r.mouth)r.mouth.scale.y=k},
    // sit up on the back of the shell: k = how far, p = how upright
    rear(k,p){p=p||1.08;C.pit+=p*k;C.leg(2,.1,-1.1,k);C.leg(3,.1,-1.1,k);C.leg(0,-.35,-.2,k);C.leg(1,-.35,-.2,k);C.head(-.8*p,0,k)},
    // a thing carried in one paw, out to the side where it touches nothing else; it hangs or tilts about the point the paw grips
    hold(name,j,w,o){o=o||{};const g=cutProp(P,name,o.arg||c.arg,o.key);if(g.parent!==B)B.add(g);g.visible=w>.02;const dr=o.dir||[.55,.05,.83],tp=C.reach(j,dr[0],dr[1],dr[2],w),sg=j%2?1:-1;
      CUT.q.setFromAxisAngle(ZAX,-C.pit);CUT.q2.setFromAxisAngle(YUP,sg*(o.yaw||0));CUT.q.multiply(CUT.q2);CUT.q2.setFromAxisAngle(ZAX,o.tilt||0);CUT.q.multiply(CUT.q2);g.quaternion.copy(CUT.q);
      const gp=o.grip||g.userData.grip||[0,0,0],k=Math.min(1,w*1.6);g.scale.setScalar(k);CUT.v.set(gp[0],gp[1],gp[2]).multiplyScalar(k).applyQuaternion(CUT.q);g.position.set(tp[0]-CUT.v.x,tp[1]-CUT.v.y,tp[2]-CUT.v.z);return g},
    // a thing held in the mouth, hanging straight down from it
    bite(name,w,o){o=o||{};const g=cutProp(P,name,o.arg||c.arg,o.key);if(g.parent!==H)H.add(g);g.visible=w>.02;g.position.set(.116+(o.out||.02),-.03,0);g.rotation.set(0,0,-C.pit-H.rotation.z+(o.rz||0));g.scale.setScalar(Math.min(1,w*1.6));return g},
    // a thing set on the ground: ahead of the turtle (solve: counted when making room), or beside it on a free spot
    put(name,fw,rt,y,o){o=o||{};const key=o.key||name,g=cutProp(P,name,o.arg||c.arg,key);if(g.parent!==P.scene)P.scene.add(g);g.userData.solve=!!o.solve;g.visible=true;const bx=PX.x-fx*c.off,bz=PX.z-fz*c.off;let x,zz;
      if(o.solve){x=bx+fx*fw*z;zz=bz+fz*fw*z}else if(c.dry){x=bx;zz=bz}else{const sk=o.on||key,sl=c.slot[sk]||(c.slot[sk]=cutSlot(c,bx,bz,fw*z,rt*z,(o.rad||.085)*z));x=sl[0];zz=sl[1]}
      g.position.set(x,pgroundY(x,zz)+(y||0)*z,zz);g.rotation.set(0,PX.a,0);g.scale.setScalar(z);return g},
    once(k,f){if(c.dry)return;if(!c.once[k]){c.once[k]=1;f()}},
    emit(k,rate,f){c.acc[k]=(c.acc[k]||0)+dt*rate;let n=0;while(c.acc[k]>=1&&n++<8){c.acc[k]-=1;f()}},
    after(f){after.push(f)},hide(o){if(c.dry)return;if(o&&o.visible){o.visible=false;c.hid.push(o)}},undo(k,f){if(c.dry)return;if(!c.once['u'+k]){c.once['u'+k]=1;c.undo.push(f)}},
    tip(g){const p=g.userData.tip||[0,0,0];return g.localToWorld(new THREE.Vector3(p[0],p[1],p[2]))},
    at(o,x,y,zz){return o.localToWorld(new THREE.Vector3(x,y,zz))},
    fwdV(k){return[fx*k,fz*k]},fx:cutFx};
  c.w0=C.w;C.fwd=-c.off*C.w/z;
  if(Math.abs(c.off)>.03){const mv=C.w*(1-C.w)*4;if(mv>.05)gaitLegs(L,t*2.6,.5,.4,mv,.1,.55)}   // shuffles to its mark
  if(c.def.f)c.def.f(C);
  const R=r.o.rotation;if(R.order!=='YXZ')R.order='YXZ';R.x=C.roll;R.y=PX.a+C.yaw;R.z=C.pit;
  CUT.q.setFromEuler(CUT.e.set(C.roll,0,C.pit,'YXZ'));let m=1e9;if(c.def.free)m=0;else for(const p of HULL){CUT.v.copy(p).applyQuaternion(CUT.q);if(CUT.v.y<m)m=CUT.v.y}
  r.o.position.y+=(C.y+Math.max(0,-m))*z;r.o.position.x+=fx*C.fwd*z;r.o.position.z+=fz*C.fwd*z;r.o.updateMatrixWorld(true);
  // never through the ground: whatever part is lowest rests on it
  if(c.def.free){
    // riding something: it rests on whatever is under it, the ground or the thing it rides, and sinks into neither
    const env=c.env||[];if(c.def.live)for(const s of env)if(s.o){s.o.updateWorldMatrix(true,false);s.inv.copy(s.o.matrixWorld).invert();CUT.bx.copy(s.o.geometry.boundingBox).applyMatrix4(s.o.matrixWorld).getCenter(s.wc)}
    const pts=CUT.pts;pts.length=0;const lo=cutScan(r.o,pts,0),fl=pgroundY(PX.x,PX.z)+.001;let up=Math.max(0,fl-lo);
    const hit=u=>{for(let i=0;i<pts.length;i+=4)if(cutAny(env,pts[i],pts[i+1]+u,pts[i+2],.001))return true;return false};
    if(hit(up)){let u=up;while(u<up+.5&&hit(u))u+=.012;let a=Math.max(up,u-.012),e=u;for(let i=0;i<4;i++){const h=(a+e)/2;if(hit(h))a=h;else e=h}up=e}
    if(up){r.o.position.y+=up;r.o.updateMatrixWorld(true)}c.ly=(c.ly||0)+((b.y?b.y(b):0)-(c.ly||0))*Math.min(1,(dt||.05)*5)}
  else if(PX.swim<.3){const fl=pgroundY(PX.x,PX.z)+(b.y?b.y(b):0)+C.y*z*0+.001,lo=cutScan(r.o,null,0);if(lo<fl){r.o.position.y+=fl-lo;r.o.updateMatrixWorld(true)}}
  if(dt>0)for(const f of after)f()}
const CUTS={};
