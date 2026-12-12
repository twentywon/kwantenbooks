{
const $=id=>document.getElementById(id);
const OVL=document.getElementsByClassName('ov'),ovOn=()=>{for(let i=0;i<OVL.length;i++)if(OVL[i].classList.contains('on'))return true;return false};   // the sheets (live list)
if(!window.THREE||!THREE.GLTFLoader||!THREE.RGBELoader){{const i=$('intro');if(i)i.remove()}$('load').textContent='3D 엔진을 불러오지 못했어요. 페이지를 새로 고쳐 주세요.';throw new Error('three missing')}
const A='assets/',KEY='turtle-pet-1',LM_SCALE=4;
const POOL={x:1.25,z:-.85,r:.58},STONE={x:-1.25,z:-1.05},LAMP=new THREE.Vector3(-1.25,.56,-1.05),WATER=.045,BR=.035;
const SUN_DIR=new THREE.Vector3(.7827,-.582,.2208).normalize(),SUN_COS=.582;
const SHELL='#d4f0b2',lc=h=>new THREE.Color(h).convertSRGBToLinear();
const FOODS={
  pellet:{n:'사료',unit:'줌',fill:4,mood:1,price:5,pack:5,count:4,bites:1,crumb:'#9a6a35',say:'오독오독',d:'고소한 거북이 사료 · 먹이 접시에 한 줌 부어 줘요'},
  lettuce:{n:'상추',unit:'장',fill:6,mood:1,price:6,pack:3,count:1,bites:3,crumb:'#86c64e',say:'아삭아삭',d:'싱싱한 잎채소 · 세 입에 나눠 먹어요'},
  shrimp:{n:'건새우',unit:'마리',fill:14,mood:4,price:8,pack:2,count:1,bites:2,crumb:'#f19366',say:'바삭바삭!',d:'단백질이 많은 간식'},
  berry:{n:'딸기',unit:'개',fill:6,mood:8,price:7,pack:1,count:1,bites:2,crumb:'#e0344a',say:'달콤해!',d:'가끔 주는 달콤한 별식'}};
const DECO={plant:{n:'연잎',price:25,d:'수영장에 띄우는 연잎과 꽃',c:'#3f8c3c'},log:{n:'유목',price:35,d:'바닥에 눕힌 나무 등걸',c:'#7d5a3c'},flower:{n:'꽃 화분',price:45,d:'튤립 세 송이 화분',c:'#f04e6a'}};
const ST=[['hunger','배부름','#f29a3a'],['mood','기분','#ff5d7d'],['clean','청결','#2aa3c6'],['bond','친밀도','#3f9a45']];
const HINT0={pet:'등을 문지르거나 머리를 살살 긁어 주세요. 톡 치면 숨어요.',feed:'먹이를 골라 바닥을 누르면 떨어뜨려요. 불러서 손으로 줘도 돼요.',brush:'목욕은 풀장에서 해요. 물에 들어가면 등껍질을 문질러 주세요.',play:'장난감을 집어 아래로 당겼다 놓으면 날아가요. 멀면 바닥을 눌러 가져오게 해요.'};const HINT=HINT0;
const CUPS=[{n:'새싹컵',d:'처음 나가는 거북이들의 짧은 물길',len:5,beat:.62,riv:[.24,.27,.29],prize:[15,8,4,2]},
  {n:'물결컵',d:'제법 빠른 거북이들이 모여요',len:6,beat:.58,riv:[.3,.33,.36],prize:[30,15,8,3]},
  {n:'파도컵',d:'박자를 거의 완벽하게 맞춰야 이겨요',len:7,beat:.54,riv:[.36,.39,.42],prize:[60,30,15,5]}];
const RIV=[{n:'번개',c:'#e8862f',sh:'#ffc98c',s:1.02},{n:'느긋이',c:'#8f7be0',sh:'#d2bfff',s:.96},{n:'파도',c:'#2f93d0',sh:'#a9d6ff',s:1}];
const now=()=>Date.now(),cl=v=>Math.max(0,Math.min(100,+v||0)),V=()=>new THREE.Vector3();
const bat=w=>{const c=w.charCodeAt(w.length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28>0};
const jo=(w,a,b)=>w+(bat(w)?a:b);
const callName=n=>{if(n.length>1&&n.endsWith('이')&&bat(n.slice(0,-1)))return n.slice(0,-1)+'아';return n+(bat(n)?'아':'야')};
const NM=()=>S&&S.name||'거북이';
const fresh=()=>({name:'',tut:{st:'egg',ack:0},stage:0,egg:'',grow:0,nur:{t:21,h:55,fuel:0,wood:0,pot:0,potK:0,water:0},hunger:58,mood:72,clean:46,bond:22,coins:30,bowl:0,food:{pellet:5,lettuce:4,shrimp:3,berry:1},deco:{plant:true,log:false,flower:false},req:{day:'',list:[]},place:{},voice:{name:{n:0,w:[]},tr:{},sk:{}},tip:{},lamp:true,snd:true,wins:0,races:0,plays:0,walks:0,walkM:0,cup:0,best:[0,0,0],born:now()-2*864e5,last:now()});
const rugH=(x,z)=>Math.hypot(x+.45,z+.75)<.95?.01:0;
const stoneH=(x,z)=>{const dx=(x-STONE.x)/.33,dz=(z-STONE.z)/.27,r2=dx*dx+dz*dz;return r2<1?-.005+.09*Math.sqrt(1-r2*r2*r2):-1};
const poolH=(x,z)=>{const r=Math.hypot(x-POOL.x,z-POOL.z);return r<.58?.008:r<.7?.008+.08*Math.sin(Math.PI*(r-.58)/.12):-1};
const hAt=(x,z)=>Math.max(rugH(x,z),stoneH(x,z),poolH(x,z));
const inPool=(x,z)=>Math.hypot(x-POOL.x,z-POOL.z)<.56;
let ZM=1,S,mode='pet',sel='lettuce',drag=null,sw=null,tm=0,last=0,acc=0,camMode='close',sunK=0,ready=false;
const T={x:-.35,z:-.25,y:.01,a:2.6,tx:STONE.x,tz:STONE.z,idle:2,busy:0,hide:0,hideT:0,ph:0,chomp:0,nod:0,blink:3,sayT:0,cool:0,bask:0,mv:false,needT:6,lunge:0,scr:0,kick:0,tired:0,plays:0,wasWet:false,rt:0,handFood:null,v:0,want:0,turn:false,dip:0,cyc:0,gk:0,bk:0,trick:null,face:0,pit:0,rol:0,pose:null,poseT:0,pw:{down:0,flip:0,stand:0},fdir:1,chain:null};
// free-spirited pottering: the pace drifts, the line wobbles, and now and then the turtle stops to sniff or look about
const FREE={pace:1,paceT:1,pt:0,wt:0,w1:0,w2:2,wa:.4,halt:0,micro:'',ta:0,hz:0,hy:0,gl:0,glT:0};
function freePace(o,dt){o.pt-=dt;if(o.pt<=0){const r=Math.random();o.paceT=r<.13?1.2+Math.random()*.2:r<.33?.3+Math.random()*.25:.62+Math.random()*.5;o.pt=r<.13?.45+Math.random()*.7:.9+Math.random()*2.4}
  o.pace+=(o.paceT-o.pace)*Math.min(1,dt*3)}
const freeWob=(o,t)=>(Math.sin(t*1.7+o.w1)*.6+Math.sin(t*3.3+o.w2)*.4)*o.wa;
/* stepping: diagonal pairs, each foot pushes back on the ground, then lifts and swings forward */
const LSIDE=[-1,1,-1,1],LOFF=[0,.5,.5,0];
const gaitAmp=v=>.3+.5*Math.min(1,v/.9);
// share of a step a foot stays on the ground: a careful walk when slow, a little trot when hurrying
const gaitDuty=v=>.6-.14*Math.min(1,v/.9);
// steps a second that keep a planted foot still on the ground: while a foot is down the body moves as far as the foot sweeps back
const gaitHz=(v,z)=>v<.02?0:Math.min(9,v*gaitDuty(v)/(2*Math.sin(gaitAmp(v))*.043*z));
function gaitLegs(legs,cyc,amp,lift,k,jit,D){D=D||.58;for(let j=0;j<4;j++){const l=legs[j];if(!l)continue;let u=(cyc+LOFF[j])%1;if(u<0)u+=1;let sw,lf=0;
    if(u<D)sw=1-2*u/D;else{const w=(u-D)/(1-D),e=w*w*(3-2*w);sw=2*e-1;lf=Math.sin(Math.PI*w)}
    const sd=LSIDE[j],a=amp*(1+(jit||0)*Math.sin(cyc*2.3+j*1.7));l.rotation.set(-sd*lf*lift*k,sd*sw*a*k,0)}}
const F=[],P=[],RP=[];
const FM={on:false,arr:false,wide:false,tx:0,tz:0,dx:0,dz:1,idle:0,react:0,lx:0,ly:0,tlx:0,tly:0,q:null};
const B={on:false,p:new THREE.Vector3(),v:new THREE.Vector3(),wet:false,rest:0,snd:0};
const FIMG={};
// stages of growing up: an egg, a baby with its yolk sac that lives in the tank, a young turtle in the room (slow on its feet), the grown turtle
const GST=[{n:'알',sz:.3,head:1},{n:'아기 거북이',sz:.34,need:48*3600,head:1.24},{n:'어린 거북이',sz:.6,need:72*3600,head:1.1},{n:'어른 거북이',sz:1,head:1}];
const gst=()=>GST[S&&S.stage>=0&&S.stage<=3?S.stage:3];let GRK=1;
const size=()=>gst().sz*GRK*(.8+Math.min(100,S.bond)/100*.3);
const gSpd=()=>S&&S.stage===2?.5:1;

/* ---------- sound: recorded effects, with tiny synthesized ones until they are ready ---------- */
const SND=(()=>{let ac=null,out=null,nb=null,raw=null,dec=false;const BUF={},last={},ok=()=>ac&&S&&S.snd,rr=(a,b)=>a+Math.random()*(b-a);
  // recorded samples (all CC0, listed in assets/sfx-credits.md), packed as "name base64" lines. The synth calls only fill in until they are decoded.
  fetch(A+'sfx.b64.txt').then(r=>r.ok?r.text():'').then(t=>{raw={};t.split('\n').forEach(l=>{const i=l.indexOf(' ');if(i>0)raw[l.slice(0,i)]=l.slice(i+1).trim()});decode()}).catch(()=>{});
  function decode(){if(!ac||!raw||dec)return;dec=true;const r=raw;raw=null;for(const k in r){try{const b=atob(r[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);ac.decodeAudioData(u.buffer,x=>{BUF[k]=x},()=>{})}catch(e){}}}
  function wake(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();out=ac.createGain();out.gain.value=.8;out.connect(ac.destination)}if(ac.state==='suspended')ac.resume();decode()}catch(e){ac=null}}
  // plays a sample; false only when it is not decoded yet, so the caller can fall back to the synth. o: delay, gap (seconds before the same sound may start again), dur (cut short with a fade)
  function smp(k,vol,rate,o){if(!ok())return true;const b=BUF[k];if(!b)return false;o=o||{};const t=ac.currentTime+(o.delay||0);if(o.gap){if(last[k]>t-o.gap)return true;last[k]=t}
    const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.setValueAtTime(vol,t);s.connect(g);g.connect(out);
    if(o.dur){g.gain.setValueAtTime(vol,t+o.dur*.6);g.gain.linearRampToValueAtTime(.0001,t+o.dur);s.start(t,.024,o.dur*(rate||1)+.02)}else s.start(t,.024);return true}
  function tone(f0,f1,dur,type,vol,delay){if(!ok())return;const t=ac.currentTime+(delay||0),o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.2,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05)}
  function hiss(dur,f0,f1,vol,delay,q){if(!ok())return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const t=ac.currentTime+(delay||0),s=ac.createBufferSource();s.buffer=nb;const fl=ac.createBiquadFilter();fl.type='bandpass';fl.Q.value=q||1;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+dur);
    const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
  return{wake,n:()=>Object.keys(BUF).length,
    chomp(){smp(Math.random()<.5?'crunch1':'crunch2',.5,rr(1.05,1.3),{gap:.12})||(hiss(.07,2600,900,.25,0,2),hiss(.06,2100,800,.18,.1,2))},
    plop(w){(w?smp('splash',.3,rr(1.5,1.8),{dur:.3}):smp('drop',.5,rr(.9,1.15)))||tone(720,180,.14,'sine',.14)},
    tick(){smp('tick',.28,1)||tone(1500,1500,.03,'square',.03)},
    splash(v){smp('splash',.6*(v||1),rr(.92,1.1),{gap:.1})||hiss(.4,1600,300,.16*(v||1),0,.6)},
    plunge(v){smp('splash',.7*(v||1),rr(.78,.88))||hiss(.5,2000,800,.13*(v||1),.06,.7)},
    paddle(){smp('splash',.22,rr(1.5,1.9),{dur:.26,gap:.12})||hiss(.12,2600,1400,.1,0,1.3)},
    bounce(s){smp('bounce',Math.min(.7,.14+s*.3),rr(.92,1.1))||tone(190,110,.12,'sine',Math.min(.3,.06+s*.1))},
    boop(){smp('pop',.34,rr(.94,1.08),{gap:.05})||tone(520,880,.1,'sine',.12)},
    happy(){tone(760,1140,.1,'triangle',.1);tone(980,1470,.12,'triangle',.1,.11)},
    call(){smp('whistle',.42,rr(.97,1.04),{gap:.3})||(tone(880,1320,.16,'sine',.14),tone(1100,1650,.22,'sine',.14,.22))},
    whoosh(){smp('whoosh',.36,rr(.9,1.15))||hiss(.25,600,2600,.14,0,.8)},
    beep(go){smp(go?'go':'beep',go?.4:.3,1)||tone(go?988:660,go?988:660,go?.42:.16,'square',.06)},
    stroke(q){smp('splash',q==='p'?.5:.32,rr(1.25,1.5),{dur:.35})||hiss(.18,q==='p'?1500:900,300,q==='p'?.2:.12,0,.8)},
    scrub(){smp('scrub',.4,rr(.9,1.15),{gap:.2})||hiss(.18,900,300,.12,0,.8)},
    coin(){smp('coin',.4,rr(.97,1.05),{gap:.1})||(tone(1320,1320,.07,'square',.05),tone(1760,1760,.14,'square',.05,.08))},
    fanfare(){smp('tada',.45,1,{gap:.5})||[523,659,784,1047].forEach((f,i)=>tone(f,f*1.001,.3,'triangle',.12,i*.13))},
    hide(){tone(420,160,.18,'sine',.12)},
    chop(){hiss(.09,900,300,.45,0,1.2);tone(170,70,.16,'triangle',.3)},
    crack(){hiss(.05,4200,1800,.3,0,3);hiss(.04,3000,1400,.22,.05,3)},
    fire(){hiss(.5,300,1400,.18,0,.7);for(let i=0;i<5;i++)hiss(.03,2600,1200,.12,.08+Math.random()*.5,4)},
    lever(){tone(330,240,.12,'square',.04);hiss(.1,1600,700,.08,.02,2)},
    gush(k){hiss(.3,900,520,.07+.1*(k||1),0,.9)},
    chirp(){smp('chirp',.16,rr(.92,1.12))||(()=>{const b=2500+Math.random()*900;for(let i=0;i<3;i++)tone(b,b*1.3,.06,'sine',.03,i*.1+Math.random()*.03)})()},
    squeak(){smp('squeak',.5,rr(.94,1.08),{gap:.1})||(tone(1150,1750,.08,'square',.04),tone(1750,1250,.09,'square',.04,.09))},
    pour(){smp('pour',.85,1)||(()=>{for(let i=0;i<14;i++)hiss(.05,2400+Math.random()*1800,900,.12,i*.085+Math.random()*.03,2.5)})()}}})();

/* ---------- renderer ---------- */
const stage=$('stage');
const ren=new THREE.WebGLRenderer({antialias:true});
ren.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.0;ren.physicallyCorrectLights=true;
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
stage.insertBefore(ren.domElement,$('bub'));const cv=ren.domElement;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x1d2826);
const cam=new THREE.PerspectiveCamera(38,1,.02,60);
const sun=new THREE.DirectionalLight(0xfff0d8,0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.5,far:14});sun.shadow.bias=-.0003;sun.shadow.normalBias=.006;sun.shadow.radius=3;
sun.position.copy(SUN_DIR).multiplyScalar(-7);scene.add(sun,sun.target);
const spot=new THREE.SpotLight(0xffb873,0,3,.83,.75,2);spot.position.copy(LAMP);spot.target.position.set(LAMP.x,0,LAMP.z);
spot.shadow.mapSize.set(1024,1024);spot.shadow.bias=-.0004;spot.shadow.radius=3;spot.shadow.camera.near=.05;scene.add(spot,spot.target);
let FOVB=38;   // 46 at the race venue, so the stands and the sky fit above the pool
function fit(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=cam.aspect<1.2?Math.min(66,FOVB*Math.pow(1.2/cam.aspect,.6)):FOVB;cam.updateProjectionMatrix()}
const ro=new ResizeObserver(fit);ro.observe(stage);fit();

/* ---------- graphics quality: measured on this device, three levels ---------- */
const QLV=[{n:'낮음',pr:1,sun:1024,spot:0,rip:false},{n:'보통',pr:1.5,sun:1024,spot:512,rip:true},{n:'높음',pr:2,sun:2048,spot:1024,rip:true}];
const QK='turtle-gfx';   // kept apart from the save, so a save code does not carry one device's setting to another
const QS={auto:true,lv:2,ph:'warm',t:0,n:0,sum:0,up:true,win:[],sh:[]};
try{const o=JSON.parse(localStorage.getItem(QK)||'null');if(o){QS.auto=o.auto!==false;QS.lv=Math.max(0,Math.min(2,o.lv|0))}}catch(e){}
function shadowSize(l,n){if(l.shadow.mapSize.x===n)return;l.shadow.mapSize.set(n,n);if(l.shadow.map){l.shadow.map.dispose();l.shadow.map=null}}
function qLight(l,k){QS.sh.push([l,k]);qApplyLight(l,k)}
function qApplyLight(l,k){const L=QLV[QS.lv];if(k==='spot'){if(L.spot)shadowSize(l,L.spot)}else shadowSize(l,L.sun)}   // the lamp's shadow is switched in draw()
function qApply(){const L=QLV[QS.lv];ren.setPixelRatio(Math.min(L.pr,window.devicePixelRatio||1));fit();
  for(const [l,k] of QS.sh)qApplyLight(l,k);
  const w=QS.water;if(w&&w.userData.nm){const m=w.material,want=L.rip?w.userData.nm:null;if(m.normalMap!==want){m.normalMap=want;m.needsUpdate=true}}}
function qSave(){try{localStorage.setItem(QK,JSON.stringify({auto:QS.auto,lv:QS.lv}))}catch(e){}}
function qSet(lv){QS.lv=lv;qApply();QS.ph='warm';QS.t=0;QS.n=0;QS.sum=0;QS.win=[]}
// frame time in ms, before the game clamps it. Probe: 1 s to settle, then 4 s of frames.
function qTick(ms){if(!QS.auto||!ready||ms>250||document.hidden)return;
  if(QS.ph==='warm'){QS.t+=ms;if(QS.t>1000){QS.ph='probe';QS.t=0;QS.n=0;QS.sum=0}return}
  if(QS.ph==='probe'){QS.t+=ms;QS.n++;QS.sum+=ms;if(QS.t<4000)return;const fps=1000*QS.n/QS.sum;
    if(fps<26&&QS.lv>0){QS.up=false;qSet(QS.lv-1);return}
    if(fps>=55&&QS.lv<2&&QS.up){QS.up=false;qSet(QS.lv+1);return}
    QS.ph='watch';QS.win=[];qSave();return}
  // afterwards: if it stays slow for 6 s (a heavier scene), step down once more
  QS.win.push(ms);let s=0;for(const v of QS.win)s+=v;while(s>6000){s-=QS.win.shift()}
  if(s>5000&&QS.win.length/(s/1000)<20&&QS.lv>0){qSet(QS.lv-1);QS.up=false;qSave()}}
qLight(sun,'sun');qLight(spot,'spot');qApply();

/* room shader: baked albedo x (baked GI + lamp) with real-time shadows cut out of the direct light */
const VS=`varying vec2 vUv;uniform float swT,swK;
#include <common>
#include <shadowmap_pars_vertex>
void main(){vUv=uv;
#include <beginnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
if(swK>.5){vec3 wq=(modelMatrix*vec4(transformed,1.0)).xyz,dv=vec3(0.0);
  if(swK<1.5){if(wq.x<-1.7&&wq.z<-1.5&&wq.y>.5){float h=wq.y-.5,a=sin(swT*.9+wq.x*2.1+wq.z*1.7)+.4*sin(swT*2.3+wq.y*4.0);dv=vec3(a*.011,0.0,cos(swT*.7+wq.x*1.9)*.008)*h*h;}}
  else if(wq.x>-2.5&&wq.x<-2.2&&wq.y>.04&&wq.y<2.44){float m=max(1.0-smoothstep(-1.9,-1.5,wq.z),smoothstep(-.1,.3,wq.z)),h=(2.45-wq.y)/2.4,a=sin(swT*.7+wq.z*5.0+wq.y*1.5);dv=vec3(a*.013,0.0,a*.004)*h*h*m;}
  transformed+=dv*mat3(modelMatrix);}
#include <project_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
}`;
const FS=`uniform sampler2D albedo,lmBase,lmLamp,lmSun;uniform float lmScale,lampK,dayK;varying vec2 vUv;
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
vec3 dec(vec4 t){return pow(t.rgb,vec3(2.2))*lmScale;}
void main(){vec3 a=texture2D(albedo,vUv).rgb;
vec3 base=dec(texture2D(lmBase,vUv)),lamp=dec(texture2D(lmLamp,vUv))*lampK,sd=dec(texture2D(lmSun,vUv));
float m=getShadowMask();
vec3 L=max(base-sd,vec3(0.0))*(.8+.2*dayK)+(sd*dayK+lamp)*m;
gl_FragColor=vec4(a*L,1.0);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`;
const roomMats=[];
function roomMat(albedo,b,l,s){const m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,lights:true,
  uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.lights,{albedo:{value:null},lmBase:{value:null},lmLamp:{value:null},lmSun:{value:null},lmScale:{value:LM_SCALE},lampK:{value:1},dayK:{value:1},swT:{value:0},swK:{value:0}}])});
  m.uniforms.albedo.value=albedo;m.uniforms.lmBase.value=b;m.uniforms.lmLamp.value=l;m.uniforms.lmSun.value=s;roomMats.push(m);return m}

/* sprites + small procedural textures */
const canvasTex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)};
/* ---------- day and night, by the real clock ---------- */
// Indoors the lights are always on, so only the sunshine through the window comes and goes. Out of doors a scene that says so (userData.sky, its strength)
// is drawn as by day and then graded for night on top: a blue multiply over the whole picture, then stars and whatever lamps the scene lists (userData.lamps).
const DN={k:1,force:null};   // k: 1 full day … 0 night
function dnNow(){if(DN.force!==null)return DN.force;const d=new Date(),h=d.getHours()+d.getMinutes()/60,sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};return sm(5.6,7.4,h)*(1-sm(17.3,19.2,h))}
const NG=(()=>{const sc=new THREE.Scene(),pv=new THREE.Vector3(),tint=new THREE.Color(1,1,1),NT=[.27,.34,.54],rnd=(()=>{let a=7;return()=>{a=(a*16807)%2147483647;return a/2147483647}})();
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{c:{value:tint},lt:{value:0},asp:{value:1},ctr:{value:new THREE.Vector2(0,-.22)}},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform vec3 c;uniform float lt,asp;uniform vec2 ctr;varying vec2 v;void main(){vec2 d=(v-ctr)*vec2(asp,1.)/vec2(.95,.7);float g=smoothstep(1.,.15,length(d))*lt;gl_FragColor=vec4(mix(c,vec3(.86,.78,.6),g*.72),1.);}',   // the warm round patch is the lantern the walker carries: it sits on the scene's userData.focus (the turtle), so the turtle can still be seen
    blending:THREE.MultiplyBlending,transparent:true,depthTest:false,depthWrite:false}));
  quad.frustumCulled=false;quad.renderOrder=-10;sc.add(quad);
  const sp=[];for(let i=0;i<260;i++){const a=rnd()*6.2832,e=.1+rnd()*1.4,c=Math.cos(e);sp.push(Math.cos(a)*c,Math.sin(e),Math.sin(a)*c)}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
  const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xdfe8ff,size:1.7,sizeAttenuation:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));stars.frustumCulled=false;stars.renderOrder=-5;sc.add(stars);
  const glowT=canvasTex(64,64,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});
  const halo=new THREE.PointsMaterial({map:glowT,color:0xffd58a,size:2.6,sizeAttenuation:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}),
    pool=new THREE.MeshBasicMaterial({map:glowT,color:0xffc070,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),cg=new THREE.CircleGeometry(1,24);cg.rotateX(-Math.PI/2);
  let cur=null;
  function lamps(scn){let g=scn.userData.lampG;if(g===undefined){const L=scn.userData.lamps;g=null;if(L&&L.length){g=new THREE.Group();const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(L.flatMap(l=>[l[0],l[1],l[2]]),3));
        const pts=new THREE.Points(pg,halo);pts.frustumCulled=false;g.add(pts);const im=new THREE.InstancedMesh(cg,pool,L.length),m=new THREE.Matrix4();L.forEach((l,i)=>{m.makeScale(l[4]||4.6,1,l[4]||4.6);m.setPosition(l[0],l[3]+.04,l[2]);im.setMatrixAt(i,m)});im.frustumCulled=false;g.add(im)}scn.userData.lampG=g}
    if(cur!==g){if(cur)sc.remove(cur);if(g)sc.add(g);cur=g}}
  return{pass(scn,c,r0){const n=(1-DN.k)*Math.min(1,+scn.userData.sky||1),lit=Math.max(0,Math.min(1,(n-.35)/.4));tint.setRGB(1-(1-NT[0])*n,1-(1-NT[1])*n,1-(1-NT[2])*n);
      stars.position.copy(c.position);stars.scale.setScalar(c.far*.85);stars.material.opacity=Math.max(0,n*2.2-1.2)*.9;stars.visible=stars.material.opacity>.01;
      lamps(scn);{const u=quad.material.uniforms,f=scn.userData.focus;u.lt.value=lit;u.asp.value=c.aspect||1;if(f){pv.copy(f).project(c);u.ctr.value.set(Math.max(-.9,Math.min(.9,pv.x)),Math.max(-.9,Math.min(.6,pv.y-.06)))}else u.ctr.value.set(0,-.22)}halo.opacity=lit;pool.opacity=lit*.5;if(cur)cur.visible=lit>.01;
      const ac=ren.autoClear;ren.autoClear=false;r0(sc,c);ren.autoClear=ac}}})();
{const r0=ren.render.bind(ren);ren.render=(sc,c)=>{r0(sc,c);if(sc.userData.sky&&DN.k<.995)NG.pass(sc,c,r0)}}
const spr=fn=>{const t=canvasTex(64,64,fn);t.encoding=THREE.sRGBEncoding;return t};
const TEX={h:spr(x=>{x.fillStyle='#ff5d73';x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.moveTo(32,54);x.bezierCurveTo(4,34,10,8,32,22);x.bezierCurveTo(54,8,60,34,32,54);x.fill();x.stroke()}),
  b:spr(x=>{x.fillStyle='rgba(255,255,255,.3)';x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=3;x.beginPath();x.arc(32,32,24,0,7);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(24,22,5,0,7);x.fill()}),
  s:spr(x=>{x.fillStyle='#fff6a8';x.beginPath();for(let i=0;i<8;i++){const r=i%2?8:28,a=i/8*Math.PI*2;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}x.fill()}),
  w:spr(x=>{const g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)})};
const crumbT={};const ctex=c=>crumbT[c]||(crumbT[c]=spr(x=>{x.fillStyle=c;x.beginPath();x.arc(32,32,20,0,7);x.fill()}));
const ripple=(()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n),H=(i,j)=>Math.sin(i/n*Math.PI*6)*.5+Math.sin((i+j)/n*Math.PI*8)*.35+Math.sin((j*2-i)/n*Math.PI*4)*.4;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const dx=H(i+1,j)-H(i-1,j),dy=H(i,j+1)-H(i,j-1),l=Math.hypot(dx,dy,.25),k=(j*n+i)*4;d.data[k]=(-dx/l*.5+.5)*255;d.data[k+1]=(-dy/l*.5+.5)*255;d.data[k+2]=(.25/l*.5+.5)*255;d.data[k+3]=255}
  x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t})();
const blobTex=canvasTex(128,128,(x)=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.55,'rgba(0,0,0,.25)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const ringTex=canvasTex(128,128,x=>{const g=x.createRadialGradient(64,64,30,64,64,63);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.62,'rgba(255,255,255,.12)');g.addColorStop(.82,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});   // a soft swell, not a drawn circle
const ballTex=canvasTex(256,128,(x,w,h)=>{const cs=['#e8443a','#fff7ea','#f7c331','#fff7ea','#2f8bd6','#fff7ea'];for(let i=0;i<6;i++){x.fillStyle=cs[i];x.fillRect(i*w/6-1,0,w/6+2,h)}x.fillStyle='#fff7ea';x.fillRect(0,0,w,h*.1);x.fillRect(0,h*.9,w,h*.1)});ballTex.encoding=THREE.sRGBEncoding;

/* ---------- load assets ---------- */
const W={};const sunPix={};
const mgr=new THREE.LoadingManager();let glbPct=0,items=[0,1];
mgr.onProgress=(u,l,t)=>{items=[l,t];showLoad()};
function showLoad(){const p=Math.round((glbPct*.7+items[0]/items[1]*.3)*100),t=`방을 꾸미는 중이에요... ${Math.min(99,p)}%`;$('load').textContent=t;const i=$('instart');if(i)i.textContent=t}
const tl=new THREE.TextureLoader(mgr);
const lmTex=(n,s)=>{const t=tl.load(`${A}${n}_lm_${s}.webp`);t.flipY=false;return t};
function readPixels(img){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);return{w:c.width,h:c.height,d:x.getImageData(0,0,c.width,c.height).data}}
const groups=['room_floor','room_walls','room_props'];
const LM={};for(const g of groups)LM[g]={base:lmTex(g,'base'),lamp:lmTex(g,'lamp'),sun:lmTex(g,'sun')};
/* the artifact host serves binary models/HDR as base64 text; decode them here */
function b64buf(t){const b=atob(t.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
const loadErr=err=>{const i=$('intro');if(i)i.remove();$('load').textContent='방 모델을 불러오지 못했어요. 새로 고쳐 주세요.';console.error(err)};
function loadBin(name,onBuf,onProg){const fl=new THREE.FileLoader(mgr);fl.setResponseType('text');
  fl.load(A+name,t=>{mgr.itemStart(name+'#parse');try{onBuf(b64buf(t),()=>mgr.itemEnd(name+'#parse'))}catch(e){loadErr(e);mgr.itemEnd(name+'#parse')}},onProg,loadErr)}
loadBin('env-hdr.b64.txt',(buf,done)=>{const d=new THREE.RGBELoader().parse(buf);
  const hdr=new THREE.DataTexture(d.data,d.width,d.height,THREE.RGBAFormat,d.type);hdr.encoding=THREE.LinearEncoding;hdr.minFilter=hdr.magFilter=THREE.LinearFilter;hdr.generateMipmaps=false;hdr.flipY=true;hdr.mapping=THREE.EquirectangularReflectionMapping;hdr.needsUpdate=true;
  const pm=new THREE.PMREMGenerator(ren);scene.environment=pm.fromEquirectangular(hdr).texture;hdr.dispose();pm.dispose();done()});
loadBin('scene-glb.b64.txt',(buf,done)=>{const dl=mkDraco(mgr);new THREE.GLTFLoader().setDRACOLoader(dl).parse(buf,A,g=>{W.gltf=g;dl.dispose();done()},e=>{dl.dispose();loadErr(e);done()})},e=>{if(e.total){glbPct=e.loaded/e.total;showLoad()}});
mgr.onLoad=()=>{if(W.gltf)build(W.gltf)};

function build(g){
  const root=g.scene;scene.add(root);
  for(const n of groups){const o=root.getObjectByName(n);if(!o)continue;const mesh=o.isMesh?o:o.children.find(c=>c.isMesh);
    mesh.material=roomMat(mesh.material.map,LM[n].base,LM[n].lamp,LM[n].sun);mesh.receiveShadow=true;mesh.castShadow=false;W[n]=mesh;
    if(n!=='room_walls')sunPix[n]=readPixels(LM[n].sun.image)}
  const sky=root.getObjectByName('sky');if(sky)sky.traverse(o=>{if(o.isMesh)o.material=new THREE.MeshBasicMaterial({color:0xe3f1fb,toneMapped:false})});
  try{roomLive(root,sky)}catch(e){console.error(e)}
  W.bulbM=new THREE.MeshBasicMaterial({color:0xfff0c8,toneMapped:false});const bl=root.getObjectByName('bulb');if(bl)bl.traverse(o=>{if(o.isMesh)o.material=W.bulbM});
  W.turtle=root.getObjectByName('turtle');W.body=root.getObjectByName('t_body');W.head=root.getObjectByName('t_head');W.tail=root.getObjectByName('t_tail');
  W.legs=['t_legFL','t_legFR','t_legBL','t_legBR'].map(n=>root.getObjectByName(n));W.legY=W.legs.map(l=>l.position.y);
  W.eyes=['t_eyeL','t_eyeR'].map(n=>root.getObjectByName(n));W.mouth=root.getObjectByName('t_mouth');W.skull=root.getObjectByName('t_skull');
  W.headX=W.head.position.x;W.headY=W.head.position.y;W.bodyY=W.body.position.y;
  const mesh=n=>{const o=root.getObjectByName(n);return o&&(o.isMesh?o:o.children.find(c=>c.isMesh))};
  W.hitBody=[mesh('t_shell'),mesh('t_plastron')].filter(Boolean);W.hitHead=[mesh('t_skull'),mesh('t_neck')].filter(Boolean);
  try{floorInit()}catch(e){console.error(e)}
  const plush=(src,col)=>{const m=new THREE.MeshPhysicalMaterial({map:src.map,normalMap:src.normalMap,normalScale:src.normalScale.clone().multiplyScalar(.6),roughness:.92,sheen:1,sheenRoughness:.42,sheenColor:new THREE.Color(1,1,1),envMapIntensity:.9});m.name=src.name;if(col)m.color.copy(lc(col));return m};
  const PM={};W.turtle.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;const n=o.material&&o.material.name;
    if(n==='turtle_shell'||n==='turtle_skin')o.material=PM[n]||(PM[n]=plush(o.material,n==='turtle_shell'?SHELL:null));else if(o.material)o.material.envMapIntensity=1}});
  W.food={};for(const k in FOODS){const o=root.getObjectByName('food_'+k);if(o){o.parent.remove(o);o.traverse(c=>{if(c.isMesh){c.castShadow=true;if(c.material)c.material.side=THREE.DoubleSide}});W.food[k]=o}}
  W.deco={};for(const k in DECO){const o=root.getObjectByName('deco_'+k);if(o){o.traverse(c=>{if(c.isMesh){c.castShadow=true;c.receiveShadow=true}});W.deco[k]=o}}
  try{decoUp(root)}catch(e){console.error(e)}
  const water=new THREE.Mesh(new THREE.CircleGeometry(.585,72),new THREE.MeshPhysicalMaterial({color:0xcdeef3,roughness:.05,metalness:0,transparent:true,opacity:.42,normalMap:ripple,normalScale:new THREE.Vector2(.35,.35),envMapIntensity:1.4,depthWrite:false}));
  water.rotation.x=-Math.PI/2;water.position.set(POOL.x,WATER,POOL.z);water.renderOrder=2;scene.add(water);W.water=water;water.userData.nm=ripple;QS.water=water;qApply();
  const blobM=()=>new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  W.blob=new THREE.Mesh(new THREE.PlaneGeometry(.42,.36),blobM());W.blob.rotation.x=-Math.PI/2;scene.add(W.blob);
  W.bblob=new THREE.Mesh(new THREE.PlaneGeometry(.1,.1),blobM());W.bblob.rotation.x=-Math.PI/2;W.bblob.visible=false;scene.add(W.bblob);
  W.pick=[W.room_floor,W.room_props,water].filter(Boolean);W.ray=new THREE.Raycaster();
  window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}


/* live detail over the baked room: the view outside the window, dust in the sunbeam, light on the pool floor, a glow at the lamp, leaves and curtains that stir */
const RL={t:{value:0}};
function roomLive(root,sky){
  if(W.room_walls)W.room_walls.material.uniforms.swK.value=2;
  const NZ=`float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.0,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p*=2.03;a*=.5;}return s;}`;
  if(sky){ // outside: a pale sky with slow clouds over far hills and a line of trees (written as screen colours, like the flat sky it replaces)
    const m=new THREE.ShaderMaterial({uniforms:{time:RL.t},vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:`uniform float time;varying vec3 vW;${NZ}
void main(){float y=clamp((vW.y-.9)/1.9,0.0,1.0);vec3 c=mix(vec3(.93,.97,1.0),vec3(.66,.83,.98),y);
vec2 cp=vec2(vW.z*.6+time*.02,vW.y*1.1);float cl=smoothstep(.45,.7,fb(cp*1.5));c=mix(c,vec3(1.0),cl*.9*smoothstep(1.15,1.6,vW.y));
float hl=1.42+.1*sin(vW.z*1.3+1.0)+.05*sin(vW.z*3.1);c=mix(c,vec3(.74,.87,.82),smoothstep(hl+.012,hl-.012,vW.y));
float tl=1.2+.06*sin(vW.z*5.0)+.04*sin(vW.z*11.0+2.0)+.025*sin(vW.z*23.0+time*.4)+.05*fb(vec2(vW.z*6.0,1.0));c=mix(c,mix(vec3(.5,.72,.5),vec3(.62,.8,.58),fb(vW.zy*9.0)),smoothstep(tl+.012,tl-.012,vW.y));
gl_FragColor=vec4(c,1.0);}`});
    sky.traverse(o=>{if(o.isMesh)o.material=m})}
  { // dust in the sunbeam: it enters by the window (x=-2.6, y .8-2.0, z -1.55 to -.05) and falls along the sun's direction to the floor
    const n=90,P=[],Sd=[];for(let i=0;i<n;i++){const y=.85+Math.random()*1.1,z=-1.5+Math.random()*1.4,t=(.06+Math.random()*.9)*y/-SUN_DIR.y;P.push(-2.6+SUN_DIR.x*t,y+SUN_DIR.y*t+.02,z+SUN_DIR.z*t);Sd.push(Math.random()*6.283,Math.random()*6.283,.6+Math.random()*.8)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('sd',new THREE.Float32BufferAttribute(Sd,3));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time:RL.t,pk:{value:600}},
      vertexShader:`uniform float time,pk;attribute vec3 sd;varying float vA;void main(){vec3 p=position+.07*vec3(sin(time*.21*sd.z+sd.x),sin(time*.17*sd.z+sd.y)*.8-.2*fract(time*.01*sd.z+sd.x),cos(time*.19*sd.z+sd.x+sd.y));
vec4 mv=viewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;float d=-mv.z;gl_PointSize=clamp(.011*sd.z*pk/d,1.0,7.0);vA=(.45+.55*sin(time*.9*sd.z+sd.y*3.0))*smoothstep(.25,.7,d);}`,
      fragmentShader:`varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.1,d)*.55*vA;if(a<.01)discard;gl_FragColor=vec4(vec3(1.0,.93,.78)*a,a);}`});
    const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.renderOrder=4;scene.add(pts);RL.dust=pts}
  { // light net on the pool floor
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,uniforms:{time:RL.t},
      vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:`uniform float time;varying vec2 vP;
vec2 ch(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float vor(vec2 p,float t){vec2 i=floor(p),f=fract(p);float d1=8.0,d2=8.0;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=ch(i+g);o=.5+.42*sin(t+6.2832*o);float d=length(g+o-f);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}return d2-d1;}
void main(){float r=length(vP)/${(POOL.r-.03).toFixed(3)};float c=pow(1.0-smoothstep(0.0,.3,vor(vP*9.0,time*1.3)),3.0)*.6+pow(1.0-smoothstep(0.0,.24,vor(vP*15.0+3.1,time*1.7)),3.0)*.4;
float a=c*.3*(1.0-smoothstep(.72,1.0,r));gl_FragColor=vec4(vec3(1.0,.98,.9)*a,a);}`});
    const c=new THREE.Mesh(new THREE.CircleGeometry(POOL.r-.03,48),m);c.rotation.x=-Math.PI/2;c.position.set(POOL.x,poolH(POOL.x,POOL.z)+.004,POOL.z);c.renderOrder=1;scene.add(c);RL.caus=c}
  { // a warm glow at the lamp when it is on
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.w,color:0xffc878,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));sp.position.set(LAMP.x,LAMP.y+.03,LAMP.z);sp.scale.set(.42,.42,1);sp.renderOrder=4;scene.add(sp);RL.glow=sp}
  // lily pads ride the water
  RL.lily=['lily0','lily1','lily2','lily3','lily_flower'].map((n,i)=>{const o=root.getObjectByName(n);return o?{o,p:o.position.clone(),ph:n==='lily_flower'?0:i*1.7}:null}).filter(Boolean)}
function roomLiveDraw(){RL.t.value=tm;const lv=QS.lv;for(const m of roomMats)m.uniforms.swT.value=tm;
  if(RL.dust){RL.dust.visible=lv>0;RL.dust.material.uniforms.pk.value=ren.domElement.height/(2*Math.tan(cam.fov*Math.PI/360))}
  if(RL.caus)RL.caus.visible=lv>0;
  if(RL.glow){const k=roomMats.length?roomMats[0].uniforms.lampK.value:0;RL.glow.material.opacity=k*.5*(.94+.06*Math.sin(tm*2.3));RL.glow.visible=k>.02}
  if(RL.lily)for(const l of RL.lily){l.o.position.set(l.p.x+Math.sin(tm*.5+l.ph)*.004,l.p.y+Math.sin(tm*1.2+l.ph)*.0012,l.p.z+Math.cos(tm*.43+l.ph)*.004)}}

/* food icons: render each 3D food once into a small transparent image */
function thumbs(){const w=192,h=144,rt=new THREE.WebGLRenderTarget(w,h);rt.texture.encoding=THREE.sRGBEncoding;
  const s=new THREE.Scene();s.environment=scene.environment;s.add(new THREE.HemisphereLight(0xffffff,0x8a7a62,1.1));const dl=new THREE.DirectionalLight(0xffffff,2.2);dl.position.set(.6,1,.9);s.add(dl);
  const c=new THREE.PerspectiveCamera(30,w/h,.001,5),buf=new Uint8Array(w*h*4),big=document.createElement('canvas'),out=document.createElement('canvas');big.width=w;big.height=h;out.width=96;out.height=72;
  const bx=big.getContext('2d'),ox=out.getContext('2d'),oc=ren.getClearColor(new THREE.Color()),oa=ren.getClearAlpha();ren.setClearColor(0x000000,0);
  for(const k in FOODS){if(!W.food[k])continue;const g=new THREE.Group();const n=k==='pellet'?3:1;
    for(let i=0;i<n;i++){const o=W.food[k].clone();if(n>1){o.position.set((i-1)*.011,0,(i%2)*.009-.004);o.rotation.y=i*1.2+.3}else o.rotation.y=k==='lettuce'?.5:k==='shrimp'?-.6:.3;g.add(o)}
    s.add(g);const bb=new THREE.Box3().setFromObject(g),ctr=bb.getCenter(V()),sz=bb.getSize(V()).length();
    c.position.copy(ctr).add(V().set(0,.8,1).normalize().multiplyScalar(sz*(k==='pellet'?1.25:1.1)));c.lookAt(ctr);
    ren.setRenderTarget(rt);ren.clear();ren.render(s,c);ren.readRenderTargetPixels(rt,0,0,w,h,buf);
    const id=bx.createImageData(w,h);for(let y=0;y<h;y++)id.data.set(buf.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);bx.putImageData(id,0,0);
    ox.clearRect(0,0,96,72);ox.drawImage(big,0,0,96,72);FIMG[k]=out.toDataURL('image/png');s.remove(g)}
  for(const k in TOYS){const t=makeToy(k),g=t.g;g.remove(t.pick);g.rotation.y=k==='hand'?-.5:k==='bone'?.35:.2;s.add(g);
    const bb=new THREE.Box3().setFromObject(g),ctr=bb.getCenter(V()),sz=bb.getSize(V()).length();
    c.position.copy(ctr).add(V().set(0,1,.75).normalize().multiplyScalar(sz*1.15));c.lookAt(ctr);
    ren.setRenderTarget(rt);ren.clear();ren.render(s,c);ren.readRenderTargetPixels(rt,0,0,w,h,buf);
    const id=bx.createImageData(w,h);for(let y=0;y<h;y++)id.data.set(buf.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);bx.putImageData(id,0,0);
    ox.clearRect(0,0,96,72);ox.drawImage(big,0,0,96,72);TIMG[k]=out.toDataURL('image/png');s.remove(g)}
  ren.setRenderTarget(null);ren.setClearColor(oc,oa);rt.dispose()}
const fimg=k=>FIMG[k]?`<img class="ic" src="${FIMG[k]}" alt="">`:'<span class="ic"></span>';

/* ---------- state ---------- */
// per hour: hunger 10, clean 4, mood 5 (+8 hungry, +5 dirty, +3 lamp off)
function decay(sec){const h=sec/3600;S.hunger=cl(S.hunger-10*h);S.clean=cl(S.clean-4*h);S.mood=cl(S.mood-(5+(S.hunger<25?8:0)+(S.clean<25?5:0)+(S.lamp?0:3))*h)}
// time away: at most 12 h counts, and it never pushes a stat below 20 (or below where it already was)
function awayDecay(){const pre={hunger:S.hunger,clean:S.clean,mood:S.mood};decay(Math.min(Math.max(0,(now()-S.last)/1000),43200));for(const k in pre)S[k]=Math.max(S[k],Math.min(pre[k],20))}
function save(){if(!S)return;S.last=now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function boot(hot){
  let sv=null;try{sv=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
  const src=hot&&(hot.name||hot.stage!=null)?hot:sv;S=fresh();
  if(src&&typeof src==='object')for(const k in S){const v=src[k];if(v==null)continue;if(Array.isArray(S[k])){if(Array.isArray(v))S[k]=S[k].map((d,i)=>+v[i]||d)}else if(typeof S[k]==='object'){if(typeof v==='object')Object.assign(S[k],v)}else S[k]=v}
  for(const[k]of ST)S[k]=cl(S[k]);
  if(src&&typeof src==='object'&&src.stage==null&&(src.name||src.tut)){S.stage=3;S.egg='green'}   // a turtle from before the eggs: already grown
  S.stage=Math.max(0,Math.min(3,Math.floor(+S.stage||0)));if(!EGG[S.egg])S.egg=S.stage>0?'green':'';S.grow=Math.max(0,+S.grow||0);nurFix();
  for(const k in FOODS)S.food[k]=Math.max(0,Math.floor(+S.food[k]||0));
  for(const k in DECO)S.deco[k]=!!S.deco[k];
  S.coins=Math.max(0,Math.floor(+S.coins||0));S.wins=+S.wins||0;S.races=+S.races||0;S.plays=+S.plays||0;S.walks=+S.walks||0;S.walkM=+S.walkM||0;S.cup=Math.max(0,Math.min(CUPS.length-1,Math.floor(+S.cup||0)));
  S.best=CUPS.map((c,i)=>Math.max(0,+S.best[i]||0));
  S.bowl=Math.max(0,Math.min(8,Math.floor(+S.bowl||0)));S.name=String(S.name||'').slice(0,8);if(!S.tut||typeof S.tut!=='object')S.tut={st:'name',ack:0};if(typeof S.tut.st!=='string')S.tut.st='name';S.tut.ack=S.tut.ack?1:0;
  if(src&&typeof src==='object'&&(!src.tut||typeof src.tut!=='object')&&S.name)S.tut={st:S.voice&&S.voice.tr&&Object.keys(S.voice.tr).length?'done':'wait',ack:1};   // a turtle from before the guide: only training is still to be shown
  if(!S.name&&S.stage>=1)S.tut.st='name';if(S.stage===0&&!/^(egg|warm|fuel|pump|boil|incub)$/.test(S.tut.st))S.tut.st=S.egg?'incub':'egg';S.lamp=!!S.lamp;S.snd=S.snd!==false;S.born=+S.born||now();S.last=+S.last||now();
  if(src&&typeof src==='object'&&(!src.tip||typeof src.tip!=='object'))S.tip={intro:1,pet:1,feed:1,brush:1,play:1,hand:1};   // a keeper from before has seen the how-to lines
  vEnsure();{const gap=Math.min(Math.max(0,(now()-S.last)/1000),7*86400),h0=S.hunger;awayDecay();if(S.stage<2)envAway(gap,h0);else if(S.stage===2)S.grow=Math.min(GST[2].need-.5,S.grow+Math.min(gap,Math.max(0,(h0-30)/10*3600)))}
}
const hush=()=>{};   // lines that only narrated what the player can see stay unsaid
let toastT=0,noteN=0;function note(t){noteN++;const m=$('msg');m.textContent=t;m.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>m.classList.remove('on'),3800)}
// several short notes one after another; stops if another note takes the toast meanwhile
function noteOff(){const m=$('msg');m.textContent='';m.classList.remove('on');clearTimeout(toastT)}
function noteSeq(a,i=0){if(i>=a.length)return;note(a[i]);setTimeout(()=>{if($('msg').textContent===a[i])noteSeq(a,i+1)},3600)}
function needWord(){if(S.hunger<30)return '배고파요…';if(S.clean<30)return '등이 간지러워요…';if(S.mood<35)return '심심해요…';if(!S.lamp)return '추워요…';return ''}
function need(){const n=jo(NM(),'이','가');
  if(S.hunger<30)return `${n} 배고파 보여요. 먹이를 주세요.`;
  if(S.clean<30)return '등껍질이 지저분해요. 목욕을 시켜 주세요.';
  if(S.mood<35)return `${n} 심심해 보여요. 놀아 주거나 쓰다듬어 주세요.`;
  if(!S.lamp)return '조명이 꺼져 있어요. 일광욕을 해야 건강해요.';
  if(S.clean<60)return `${n} 잘 지내요. 등껍질에 때가 조금 꼈네요.`;
  return `${n} 기분 좋은 하루를 보내고 있어요.`}
function say(t){$('bub').textContent=t;T.sayT=2.2}
function headPos(){const v=V();W.skull.getWorldPosition(v);return v}
function puff(k,p,n,tex){for(let i=0;i<n;i++){if(P.length>90){const o=P.shift();o.s.parent.remove(o.s);o.s.material.dispose()}
  const c=k==='c',s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex||TEX[k],transparent:true,depthWrite:false}));const sc=(c?.008:k==='b'?.03:.045)*(.7+Math.random()*.6)*(FM.on&&!c?.55:1);s.scale.set(sc,sc,1);
  s.position.set(p.x+(Math.random()-.5)*.04,p.y+Math.random()*.02,p.z+(Math.random()-.5)*.04);scene.add(s);
  P.push({s,k,vx:(Math.random()-.5)*(c?.35:.06),vy:c?.3+Math.random()*.25:.07+Math.random()*.07,vz:(Math.random()-.5)*(c?.35:.06),l:c?.45:1.4})}}
const ringGeo=new THREE.PlaneGeometry(1,1);
// a ripple is cut off at the water's edge, however close to the rim it starts
const ringClip=m=>{m.onBeforeCompile=sh=>{sh.vertexShader='varying vec2 vWp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.0)).xz;');
    sh.fragmentShader='varying vec2 vWp;\n'+sh.fragmentShader.replace('void main() {',`void main() {\nif(distance(vWp,vec2(${POOL.x.toFixed(3)},${POOL.z.toFixed(3)}))>.572)discard;`)};return m};
function ring(x,z,s){if(RP.length>24){const o=RP.shift();scene.remove(o.m);o.m.material.dispose()}
  const m=new THREE.Mesh(ringGeo,ringClip(new THREE.MeshBasicMaterial({map:ringTex,transparent:true,depthWrite:false,opacity:.6,color:0xeefaff})));m.rotation.x=-Math.PI/2;m.position.set(x,WATER+.003,z);m.renderOrder=3;scene.add(m);RP.push({m,t:0,s:s||1})}
function kill(o){scene.remove(o)}

/* ---------- room greenery rebuilt in three.js: the driftwood, the tulip pot and the corner plant ---------- */
const GREEN={sway:[]};
function decoUp(root){
  let sd=90210;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a);
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z),STD=o=>new THREE.MeshStandardMaterial(o),UP=V3(0,1,0);
  const sh=m=>{m.castShadow=true;m.receiveShadow=true;return m},mk=(g,geo,mat)=>{const m=sh(new THREE.Mesh(geo,mat));g.add(m);return m};
  const tx=(w,h,fn,rx,ry)=>{const t=canvasTex(w,h,fn);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.anisotropy=4;return t};
  // a normal map worked out from a grey height drawing
  const nx=(w,h,fn,k,rx,ry)=>{const t=canvasTex(w,h,(g,cw,ch)=>{fn(g,cw,ch);const im=g.getImageData(0,0,cw,ch),s=im.data,o=new Uint8ClampedArray(s.length),H=(x,y)=>s[(((y+ch)%ch)*cw+((x+cw)%cw))*4];
      for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const dx=(H(x+1,y)-H(x-1,y))*k/255,dy=(H(x,y+1)-H(x,y-1))*k/255,l=Math.hypot(dx,dy,1),i=(y*cw+x)*4;o[i]=(-dx/l*.5+.5)*255;o[i+1]=(dy/l*.5+.5)*255;o[i+2]=(1/l*.5+.5)*255;o[i+3]=255}
      im.data.set(o);g.putImageData(im,0,0)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);return t};
  const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},ns=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return (h2(xi,yi)*(1-u)+h2(xi+1,yi)*u)*(1-v)+(h2(xi,yi+1)*(1-u)+h2(xi+1,yi+1)*u)*v};
  const geo=(pos,uv,cl,idx)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(cl)g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setIndex(idx);g.computeVertexNormals();return g};
  // a tube along a curve: rad(u), outline(th,u) as a factor on the radius, col(u,th,colour,y); o.floor keeps it from sinking into the floor
  const tube=(curve,n,seg,rad,shape,col,o)=>{o=o||{};const fr=curve.computeFrenetFrames(n,false),pos=[],uv=[],cl=[],idx=[],c=new THREE.Color(),p=V3();
    for(let i=0;i<=n;i++){const u=i/n;curve.getPointAt(u,p);const N=fr.normals[i],B=fr.binormals[i],r=rad(u);
      for(let j=0;j<=seg;j++){const th=j/seg*Math.PI*2,k=r*(shape?shape(th,u):1),cx=Math.cos(th)*k,sy=Math.sin(th)*k;let y=p.y+N.y*cx+B.y*sy;if(o.floor!==undefined&&y<o.floor)y=o.floor;
        pos.push(p.x+N.x*cx+B.x*sy,y,p.z+N.z*cx+B.z*sy);uv.push(u*(o.ru||1),j/seg*(o.rv||1));col(u,th,c,y);cl.push(c.r,c.g,c.b)}}
    for(let i=0;i<n;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;idx.push(a,a+1,b,b,a+1,b+1)}
    const g=geo(pos,uv,cl,idx),nm=g.attributes.normal;
    for(let i=0;i<=n;i++){const a=i*(seg+1),b=a+seg,x=nm.getX(a)+nm.getX(b),y=nm.getY(a)+nm.getY(b),z=nm.getZ(a)+nm.getZ(b),l=Math.hypot(x,y,z)||1;nm.setXYZ(a,x/l,y/l,z/l);nm.setXYZ(b,x/l,y/l,z/l)}
    g.userData={n,seg};return g};
  // the cut end of a tube: ring i of its vertices closed with a slightly domed fan
  const cap=(g,i,first,bulge)=>{const {seg}=g.userData,P=g.attributes.position,o=i*(seg+1),c=V3(),v=V3(),pos=[],uv=[],idx=[];for(let j=0;j<seg;j++)c.add(v.fromBufferAttribute(P,o+j));c.multiplyScalar(1/seg);
    const a=V3().fromBufferAttribute(P,o).sub(c),b=V3().fromBufferAttribute(P,o+Math.round(seg/4)).sub(c),nrm=a.clone().cross(b).normalize();if(first)nrm.negate();
    pos.push(c.x+nrm.x*bulge,c.y+nrm.y*bulge,c.z+nrm.z*bulge);uv.push(.5,.5);
    for(let j=0;j<=seg;j++){v.fromBufferAttribute(P,o+j);pos.push(v.x,v.y,v.z);const th=j/seg*Math.PI*2;uv.push(.5+Math.cos(th)*.48,.5+Math.sin(th)*.48)}
    for(let j=0;j<seg;j++)first?idx.push(0,j+2,j+1):idx.push(0,j+1,j+2);return geo(pos,uv,null,idx)};
  const lathe=(pts,seg)=>new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),seg||40);
  const soil=(r,y,bump)=>{const g=new THREE.CircleGeometry(r,28);g.rotateX(-Math.PI/2);const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),e=1-Math.min(1,Math.hypot(x,z)/r);P.setY(i,y+(ns(x*60,z*60)-.5)*bump*Math.min(1,e*4)+e*bump)}g.computeVertexNormals();return g};
  const soilT=tx(128,128,(g,w,h)=>{g.fillStyle='#4a3424';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=['#3a281b','#5b4230','#2f2016','#6a4f39'][i%4];const s=1+rnd()*2.6;g.beginPath();g.ellipse(rnd()*w,rnd()*h,s,s*.6,rnd()*3,0,7);g.fill()}},2,2),
    soilM=STD({map:soilT,bumpMap:soilT,bumpScale:.004,roughness:1});

  /* --- driftwood: a bleached, twisted trunk with a broken branch, two twigs, moss and a pair of mushrooms --- */
  const grain=(g,w,h,dark)=>{let s2=777;const r=()=>(s2=s2*16807%2147483647)/2147483647;g.fillStyle=dark?'#808080':'#efe9df';g.fillRect(0,0,w,h);
    for(let i=0;i<170;i++){const y0=r()*h,len=w*(.3+r()*.9),x0=r()*w,a=r(),wob=(r()-.5)*7;g.strokeStyle=dark?`rgba(${a>.5?20:235},${a>.5?20:235},${a>.5?20:235},${.1+r()*.22})`:`rgba(${a>.5?92:255},${a>.5?74:250},${a>.5?56:238},${.06+r()*.2})`;g.lineWidth=.6+r()*1.8;
      for(const dx of [-w,0])for(const dy of [-h,0,h]){g.beginPath();g.moveTo(x0+dx,y0+dy);g.bezierCurveTo(x0+dx+len*.3,y0+dy+wob,x0+dx+len*.7,y0+dy-wob,x0+dx+len,y0+dy+wob*.4);g.stroke()}}
    for(let i=0;i<9;i++){const x0=r()*w,y0=r()*h,len=30+r()*70;g.strokeStyle=dark?'rgba(0,0,0,.55)':'rgba(58,44,32,.5)';g.lineWidth=1+r();g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+len,y0+(r()-.5)*5);g.stroke()}};
  const woodT=tx(256,256,(g,w,h)=>grain(g,w,h,false),3,2),woodN=nx(256,256,(g,w,h)=>grain(g,w,h,true),5,3,2);
  const woodM=STD({map:woodT,normalMap:woodN,normalScale:new THREE.Vector2(.9,.9),vertexColors:true,roughness:.93,envMapIntensity:.6});
  const ringT=tx(128,128,(g,w,h)=>{g.fillStyle='#cdb999';g.fillRect(0,0,w,h);for(let i=13;i>0;i--){g.strokeStyle=`rgba(${96+i*3},${70+i*3},${46+i*2},${.35+.25*(i%2)})`;g.lineWidth=1+(i%3)*.5;g.beginPath();for(let a=0;a<=40;a++){const th=a/40*6.2832,rd=i*4.6*(1+.07*Math.sin(th*3+i)+.04*Math.sin(th*5-i*2));a?g.lineTo(64+Math.cos(th)*rd,64+Math.sin(th)*rd):g.moveTo(64+Math.cos(th)*rd,64+Math.sin(th)*rd)}g.stroke()}
      g.strokeStyle='rgba(60,42,28,.6)';g.lineWidth=1.3;for(let i=0;i<5;i++){const th=i*1.31+.4;g.beginPath();g.moveTo(64+Math.cos(th)*5,64+Math.sin(th)*5);g.lineTo(64+Math.cos(th+.1)*(30+i*5),64+Math.sin(th+.1)*(30+i*5));g.stroke()}g.fillStyle='rgba(70,50,34,.55)';g.beginPath();g.arc(64,64,3.5,0,7);g.fill()}),
    ringM=STD({map:ringT,roughness:.95,envMapIntensity:.5});
  const cA=lc('#d8ccb6'),cB=lc('#9c876c'),cD=lc('#5d4a38');
  const woodCol=(sc,knot)=>(u,th,c,y)=>{const n=ns(u*sc+Math.cos(th)*1.4,Math.sin(th)*1.4+3.7),k=Math.max(0,Math.min(1,(y-.004)/.05));c.copy(cB).lerp(cA,Math.min(1,n*1.25)).multiplyScalar(.5+.5*k);
    if(knot){const d=Math.hypot((u-knot[0])*9,Math.atan2(Math.sin(th-knot[1]),Math.cos(th-knot[1]))*1.3);if(d<1)c.lerp(cD,(1-d)*.85)}};
  const logG=new THREE.Group();
  { const cv=new THREE.CatmullRomCurve3([V3(-.682,.064,-1.803),V3(-.52,.06,-1.772),V3(-.33,.057,-1.792),V3(-.14,.051,-1.774),V3(-.008,.045,-1.752)]),rad=u=>.057-.021*u+.011*Math.exp(-u*u*55);
    const out=(th,u)=>1+.09*Math.sin(3*th+u*4)+.055*Math.sin(5*th-u*7+1)+.12*(ns(u*7+Math.cos(th)*1.2,Math.sin(th)*1.2)-.5)+.16*Math.exp(-(Math.pow((u-.3)*11,2)+Math.pow(Math.atan2(Math.sin(th-1.2),Math.cos(th-1.2))*1.6,2)));
    const g=tube(cv,30,16,rad,out,woodCol(7,[.3,1.2]),{floor:.002,ru:1,rv:1});mk(logG,g,woodM);mk(logG,cap(g,0,true,-.006),ringM);mk(logG,cap(g,30,false,-.004),ringM);
    const br=new THREE.CatmullRomCurve3([V3(-.39,.07,-1.786),V3(-.325,.148,-1.8),V3(-.25,.205,-1.828),V3(-.208,.238,-1.845)]),bg=tube(br,12,10,u=>.025-.01*u+.008*Math.exp(-u*u*30),(th,u)=>1+.08*Math.sin(3*th+u*5),woodCol(9),{rv:.5,ru:.5});mk(logG,bg,woodM);mk(logG,cap(bg,12,false,-.003),ringM);
    const tw=new THREE.CatmullRomCurve3([V3(-.175,.058,-1.752),V3(-.115,.074,-1.702),V3(-.078,.058,-1.668),V3(-.052,.03,-1.65)]);mk(logG,tube(tw,10,8,u=>.0145-.0105*u,null,woodCol(9),{floor:.002,rv:.4,ru:.4}),woodM);
    const fk=new THREE.CatmullRomCurve3([V3(-.3,.166,-1.806),V3(-.305,.2,-1.772),V3(-.322,.226,-1.746)]);mk(logG,tube(fk,6,6,u=>.009-.006*u,null,woodCol(9),{rv:.3,ru:.3}),woodM);
    const rt=new THREE.CatmullRomCurve3([V3(-.655,.05,-1.83),V3(-.69,.03,-1.868),V3(-.712,.012,-1.895)]);mk(logG,tube(rt,6,7,u=>.02-.013*u,null,woodCol(9),{floor:.002,rv:.3,ru:.3}),woodM);
    const mossM=[STD({color:lc('#7c9f49'),roughness:1,envMapIntensity:.4}),STD({color:lc('#94b45e'),roughness:1,envMapIntensity:.4})],mossG=new THREE.IcosahedronGeometry(1,1),p=V3();
    for(const [u,off,s] of [[.1,.012,.03],[.16,-.014,.022],[.2,.004,.026],[.52,.01,.024],[.58,-.008,.03],[.64,.012,.018],[.84,0,.02]]){cv.getPointAt(u,p);const m=mk(logG,mossG,mossM[(u*50|0)%2]);m.position.set(p.x,p.y+rad(u)*.86,p.z+off);m.scale.set(s,s*.42,s*.8);m.rotation.y=u*9}
    const capM=STD({color:lc('#d49a62'),roughness:.7}),stemM=STD({color:lc('#efe4cf'),roughness:.9});
    for(const [x,z,s] of [[-.6,-1.712,1],[-.573,-1.698,.7]]){const st=mk(logG,new THREE.CylinderGeometry(.0032*s,.0042*s,.024*s,8),stemM);st.position.set(x,.012*s,z);const cp=mk(logG,new THREE.SphereGeometry(.013*s,14,8,0,Math.PI*2,0,Math.PI/2),capM);cp.position.set(x,.021*s,z);cp.scale.y=.75} }

  /* --- the tulip pot: a terracotta pot on its saucer, three tulips with cupped petals and long leaves --- */
  const old=W.deco.flower,oc=n=>{const m=old&&old.getObjectByName(n);return m&&m.material&&m.material.color?m.material.color.clone():null};
  const terraT=tx(128,128,(g,w,h)=>{g.fillStyle='#c56b42';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){g.fillStyle=['#b65d36','#d17a50','#bf6640','#da8a60'][i%4];const s=.8+rnd()*2.2;g.beginPath();g.ellipse(rnd()*w,rnd()*h,s*1.6,s*.7,0,0,7);g.fill()}
      const gr=g.createLinearGradient(0,h,0,h*.55);gr.addColorStop(0,'rgba(240,222,200,.5)');gr.addColorStop(1,'rgba(240,222,200,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)},3,1),
    terraM=STD({map:terraT,bumpMap:terraT,bumpScale:.002,roughness:.88,envMapIntensity:.6,side:THREE.DoubleSide});
  const flG=new THREE.Group(),FX=.35,FZ=-1.95;
  { const pot=new THREE.Group();pot.position.set(FX,0,FZ);flG.add(pot);
    mk(pot,lathe([[0,0],[.098,0],[.107,.005],[.11,.015],[.105,.02],[.098,.013],[0,.012]],40),terraM);
    mk(pot,lathe([[0,.012],[.06,.012],[.066,.018],[.09,.148],[.092,.158],[.101,.16],[.1045,.168],[.103,.18],[.098,.186],[.09,.184],[.0865,.176],[.0845,.15]],40),terraM);
    mk(pot,soil(.0855,.158,.006),soilM);
    const stemM=STD({vertexColors:true,roughness:.6,envMapIntensity:.6}),leafM=STD({vertexColors:true,roughness:.55,side:THREE.DoubleSide,envMapIntensity:.6}),petM=STD({vertexColors:true,roughness:.5,side:THREE.DoubleSide,envMapIntensity:.7});
    const g1=lc('#5f9d45'),g2=lc('#3f7a33'),g3=lc('#8fc46a');
    const leaf=(len,wid,az,lean)=>{const pos=[],uv=[],cl=[],idx=[],c=new THREE.Color(),ox=Math.cos(az),oz=Math.sin(az),n=12;
      for(let i=0;i<=n;i++){const v=i/n,up=len*v*(1-.28*v*lean),out=len*(.1*v+.5*v*v*lean),w=wid*.5*Math.sin(Math.PI*Math.pow(v,.62))+.0006,fold=w*.55;
        for(const s of [-1,0,1]){pos.push(ox*out-oz*w*s+ox*fold*Math.abs(s)*.5,up+fold*Math.abs(s)*.25,oz*out+ox*w*s+oz*fold*Math.abs(s)*.5);uv.push(v,s*.5+.5);c.copy(s?g2:g1).lerp(g3,v*v*.35);cl.push(c.r,c.g,c.b)}}
      for(let i=0;i<n;i++)for(let j=0;j<2;j++){const a=i*3+j,b=a+3;idx.push(a,a+1,b,b,a+1,b+1)}return geo(pos,uv,cl,idx)};
    const head=(col)=>{const pos=[],uv=[],cl=[],idx=[],c=new THREE.Color(),base=lc('#f3e9b0'),dark=col.clone().multiplyScalar(.72);let o=0;
      for(let k=0;k<6;k++){const inner=k%2,R=inner?.0245:.029,H=inner?.068:.063,a0=inner?.92:1.08,rot=k*Math.PI/3,nt=9,nsg=6;
        for(let i=0;i<=nt;i++){const t=i/nt,al=a0*Math.pow(Math.sin(Math.PI*Math.min(1,.1+t*.9)),.5)*(1-.93*Math.pow(t,3.2)),rho=R*(.22+.96*Math.sin(Math.PI*.5*Math.min(1,t*1.3)))*(1-.3*Math.pow(t,2.6))+(inner?0:.0022*t);
          for(let j=0;j<=nsg;j++){const s=j/nsg*2-1,ph=rot+s*al,rr2=rho*(1+.06*s*s*t);pos.push(Math.cos(ph)*rr2,H*t,Math.sin(ph)*rr2);uv.push(s*.5+.5,t);c.copy(base).lerp(col,Math.min(1,t*4.5)).lerp(dark,(1-Math.abs(s))*.22+(inner?.12:0));cl.push(c.r,c.g,c.b)}}
        for(let i=0;i<nt;i++)for(let j=0;j<nsg;j++){const a=o+i*(nsg+1)+j,b=a+nsg+1;idx.push(a,a+1,b,b,a+1,b+1)}o+=(nt+1)*(nsg+1)}
      return geo(pos,uv,cl,idx)};
    const stemCol=(u,th,c)=>{c.copy(g2).lerp(g1,u)};
    [[-.036,.004,-.043,.345,.006,oc('fhead0')||lc('#e8394a'),0],[.03,-.012,.048,.4,-.012,oc('fhead1')||lc('#ffc93c'),2.1],[.004,.03,.004,.3,.036,oc('fhead2')||lc('#f58fb0'),4.2]].forEach(([bx,bz,hx,hy,hz,col,ph],i)=>{
      const G=new THREE.Group();G.position.set(bx,.158,bz);pot.add(G);const tip=V3(hx-bx,hy,hz-bz),cv=new THREE.QuadraticBezierCurve3(V3(0,0,0),V3(tip.x*.1,tip.y*.62,tip.z*.1),tip);
      mk(G,tube(cv,10,7,u=>.0056-.0012*u,null,stemCol),stemM);
      const hd=mk(G,head(col),petM);hd.position.copy(tip);hd.quaternion.setFromUnitVectors(UP,cv.getTangentAt(1));
      const sep=mk(G,new THREE.SphereGeometry(.0075,10,8),STD({color:g1,roughness:.6}));sep.position.copy(tip);sep.scale.y=.7;
      const a=Math.atan2(bz,bx);mk(G,leaf(.2+.03*i,.052,a+.5,1),leafM);mk(G,leaf(.15+.02*i,.046,a-2.3,.8),leafM);if(i===1)mk(G,leaf(.24,.048,a+3,.6),leafM);
      GREEN.sway.push({o:G,ph,amp:.022})}) }

  /* --- the corner plant: a ribbed ceramic planter and a monstera with split leaves on arching stalks --- */
  const cpG=new THREE.Group(),CX=-1.95,CZ=-2.04;
  { cpG.position.set(CX,0,CZ);
    const ribN=nx(128,8,(g,w,h)=>{for(let x=0;x<w;x++){const v=Math.round(128+110*Math.sin(x/w*Math.PI*2*4));g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,0,1,h)}},7,8,1);
    const glazeT=tx(64,64,(g,w,h)=>{g.fillStyle='#ece5d6';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){g.fillStyle=i%2?'rgba(255,255,255,.35)':'rgba(190,176,150,.22)';g.beginPath();g.arc(rnd()*w,rnd()*h,.6+rnd()*1.6,0,7);g.fill()}},4,2);
    const potM=STD({map:glazeT,normalMap:ribN,normalScale:new THREE.Vector2(1.2,1.2),roughness:.42,envMapIntensity:.8}),rimM=STD({map:glazeT,roughness:.38,envMapIntensity:.8,side:THREE.DoubleSide}),footM=STD({color:lc('#b08a5c'),roughness:.7});
    mk(cpG,lathe([[0,.014],[.15,.014],[.158,.02],[.166,.034],[.196,.33],[.2,.342]],56),potM);
    mk(cpG,lathe([[.2,.342],[.2045,.356],[.2035,.372],[.197,.381],[.188,.379],[.183,.368],[.18,.33]],56),rimM);
    mk(cpG,lathe([[0,0],[.142,0],[.15,.004],[.15,.014],[0,.014]],40),footM);
    mk(cpG,soil(.181,.34,.01),soilM);
    const chipM=STD({color:lc('#6e4f36'),roughness:1}),chipG=new THREE.IcosahedronGeometry(1,0);for(let i=0;i<16;i++){const a=rnd()*6.283,d=.04+rnd()*.12,m=mk(cpG,chipG,chipM);m.position.set(Math.cos(a)*d,.352,Math.sin(a)*d);m.scale.set(rr(.008,.016),.004,rr(.005,.01));m.rotation.y=rnd()*3}
    const shape=g=>{for(const s of [-1,1]){g.beginPath();g.moveTo(24,128);g.bezierCurveTo(2,128+s*72,62,128+s*124,142,128+s*113);g.bezierCurveTo(206,128+s*100,244,128+s*46,253,128);g.closePath();g.fill()}};
    const cuts=g=>{for(const s of [-1,1]){for(let i=0;i<5;i++){const x0=60+i*33,ex=x0+48,ey=128+s*(122-i*5);g.beginPath();g.moveTo(x0+2,128+s*30);g.quadraticCurveTo(x0+16,128+s*68,ex-8,ey);g.lineTo(ex+8,ey);g.quadraticCurveTo(x0+28,128+s*64,x0+2,128+s*30);g.fill()}
        for(let i=0;i<4;i++){g.beginPath();g.ellipse(74+i*34,128+s*15,9-i,4.2,s*.45,0,7);g.fill()}}g.beginPath();g.moveTo(0,128);g.lineTo(30,116);g.lineTo(38,128);g.lineTo(30,140);g.closePath();g.fill()};
    const leafT=tx(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#2c6a33');gr.addColorStop(.55,'#27602f');gr.addColorStop(1,'#3d8040');g.fillStyle=gr;g.fillRect(0,0,w,h);
        for(let i=0;i<500;i++){g.fillStyle=i%2?'rgba(70,140,70,.12)':'rgba(15,60,30,.12)';g.beginPath();g.ellipse(rnd()*w,rnd()*h,3+rnd()*9,1+rnd()*2,rnd()*3,0,7);g.fill()}
        g.strokeStyle='rgba(168,214,132,.7)';g.lineCap='round';g.lineWidth=3;g.beginPath();g.moveTo(24,128);g.lineTo(252,128);g.stroke();g.lineWidth=1.5;g.strokeStyle='rgba(150,205,120,.55)';
        for(const s of [-1,1])for(let i=0;i<6;i++){const x0=42+i*33;g.beginPath();g.moveTo(x0,128);g.quadraticCurveTo(x0+14,128+s*42,x0+42,128+s*(104-i*6));g.stroke()}}),
      leafA=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';shape(g);g.fillStyle='#000';cuts(g)});
    const mLeaf=STD({map:leafT,alphaMap:leafA,alphaTest:.5,side:THREE.DoubleSide,roughness:.42,envMapIntensity:.75}),stalkM=STD({vertexColors:true,roughness:.55,envMapIntensity:.6}),s1=lc('#3f7d3a'),s2=lc('#5fa04c');
    const blade=(L,droop)=>{const Wd=L*.94,nxs=10,nzs=8,pos=[],uv=[],idx=[];for(let i=0;i<=nxs;i++)for(let j=0;j<=nzs;j++){const u=i/nxs,v=j/nzs,z=(v-.5)*Wd,q=(v-.5)*2;pos.push(u*L-.13*L,-droop*L*u*u+.16*Wd*q*q*(.35+.65*u)-.05*L*Math.sin(u*Math.PI)*Math.abs(q),z);uv.push(u,v)}
      for(let i=0;i<nxs;i++)for(let j=0;j<nzs;j++){const a=i*(nzs+1)+j,b=a+nzs+1;idx.push(a,a+1,b,b,a+1,b+1)}return geo(pos,uv,null,idx)};
    [[-20,.2,1.02,.34,-.45,.1],[-70,.22,1.12,.36,-.5,-.12],[-120,.16,1,.3,-.35,.15],[35,.2,1.18,.33,-.4,-.1],[100,.08,1.32,.27,-.15,.08],[160,.12,1.2,.3,-.2,-.1],[-160,.15,.88,.3,-.55,.12],[-45,.1,1.4,.28,.12,0],[18,.26,.84,.3,-.6,-.15]].forEach(([azd,reach,hh,L,pitch,roll],i)=>{
      const az=azd*Math.PI/180,ox=Math.cos(az),oz=-Math.sin(az),S0=V3(ox*.035,.345,oz*.035),P=V3(ox*reach,hh,oz*reach),cv=new THREE.QuadraticBezierCurve3(S0,V3(ox*reach*.12,hh*.82,oz*reach*.12),P);
      mk(cpG,tube(cv,12,6,u=>.0088-.003*u,null,(u,th,c)=>c.copy(s1).lerp(s2,u)),stalkM);
      const G=new THREE.Group();G.position.copy(P);G.rotation.order='YZX';G.rotation.set(roll,az,pitch);cpG.add(G);mk(G,blade(L,.34),mLeaf);GREEN.sway.push({o:G,ph:i*1.7,amp:.014,leaf:1,rz:pitch,rx:roll})}) }
  scene.add(cpG);   // the corner plant: the baked room leaves its spot empty
  for(const [k,G] of [['log',logG],['flower',flG]]){const o=W.deco[k];if(o&&o.parent)o.parent.remove(o);scene.add(G);W.deco[k]=G}
}
function greenDraw(){for(const s of GREEN.sway){const o=s.o,a=Math.sin(tm*.9+s.ph)*s.amp,b=Math.cos(tm*.63+s.ph*1.3)*s.amp*.6;if(s.leaf){o.rotation.z=s.rz+a;o.rotation.x=s.rx+b}else{o.rotation.z=a;o.rotation.x=b}}}

/* ---------- the feeding dish: pellets are poured into it, and the turtle plods over to eat ---------- */
const BOWL={x:-.5,z:.42},BOWLN=4,BOWLV=new THREE.Vector3(BOWL.x,.04,BOWL.z),POUR={on:false,t:0,g:null,bag:null,mound:null,bits:null,n:28,fill:0};
function bowlBuild(){const g=new THREE.Group();g.position.set(BOWL.x,0,BOWL.z);scene.add(g);POUR.g=g;const V2=(x,y)=>new THREE.Vector2(x,y);
  // a low terracotta saucer, glazed inside
  const clay=new THREE.MeshStandardMaterial({color:lc('#c9774a'),roughness:.82}),glaze=new THREE.MeshStandardMaterial({color:lc('#f2e6cf'),roughness:.35,envMapIntensity:.7});
  const out=new THREE.Mesh(new THREE.LatheGeometry([V2(0,0),V2(.07,0),V2(.086,.012),V2(.094,.03),V2(.09,.034),V2(.084,.03)],36),clay);out.castShadow=true;out.receiveShadow=true;g.add(out);
  const inn=new THREE.Mesh(new THREE.LatheGeometry([V2(.0845,.0302),V2(.074,.014),V2(.05,.0105),V2(0,.01)],36),glaze);inn.receiveShadow=true;g.add(inn);
  // the pellets in it: a low heap with loose pieces on top
  const mound=new THREE.Group(),km=new THREE.MeshStandardMaterial({color:lc('#8f5a2a'),roughness:.85}),heap=new THREE.Mesh(new THREE.SphereGeometry(.05,20,10,0,6.2832,0,1.25),km);heap.scale.y=.36;heap.position.y=-.004;mound.add(heap);
  const pg=new THREE.IcosahedronGeometry(.0068,0);for(let i=0;i<22;i++){const a=i*2.4,r=.007+.04*Math.sqrt((i+.5)/22),q=new THREE.Mesh(pg,km);q.position.set(Math.cos(a)*r,.017*(1-r*r/.0024)+.003,Math.sin(a)*r);q.rotation.set(i,i*1.7,i*.6);q.scale.set(1,.7,1.15);q.castShadow=true;mound.add(q)}
  mound.position.y=.014;g.add(mound);POUR.mound=mound;
  // the pouch it comes from (only seen while pouring)
  const lab=canvasTex(256,384,(c,w,h)=>{c.fillStyle='#5d9c78';c.fillRect(0,0,w,h);c.fillStyle='#f7ecd2';c.fillRect(22,96,w-44,170);c.fillStyle='#2f6d58';c.font='84px Jua,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('사료',w/2,160);
    c.fillStyle='#8f5a2a';for(const [x,y,r] of [[92,222,9],[116,228,9],[140,222,9],[164,228,9]]){c.beginPath();c.arc(x,y,r,0,6.3);c.fill()}c.fillStyle='rgba(20,60,45,.25)';c.fillRect(0,0,w,26);c.fillRect(0,h-20,w,20)});lab.encoding=THREE.sRGBEncoding;
  const bag=new THREE.Group(),bm=new THREE.MeshStandardMaterial({map:lab,roughness:.8}),bx=new THREE.Mesh(new THREE.BoxGeometry(.115,.165,.06),bm);bx.position.y=-.095;bx.castShadow=true;bag.add(bx);
  const lip=new THREE.Mesh(new THREE.BoxGeometry(.115,.014,.045),new THREE.MeshStandardMaterial({color:lc('#3f7d62'),roughness:.85}));lip.position.y=-.007;bag.add(lip);bag.visible=false;scene.add(bag);POUR.bag=bag;
  const bits=new THREE.InstancedMesh(pg,km,POUR.n);bits.count=0;bits.frustumCulled=false;bits.castShadow=true;scene.add(bits);POUR.bits=bits;
  if(S.bowl>0)F.push({t:'pellet',bowl:true,x:BOWL.x,z:BOWL.z,y:0,vy:0,land:true,wet:false,m:mound,bite:1,ph:0,dx:0,dz:0});bowlShow()}
// how full the dish looks: f while pouring, otherwise what is left
function bowlShow(f){const m=POUR.mound;if(!m)return;const k=f!==undefined?f:Math.min(1,(S.bowl||0)/BOWLN);m.visible=k>.02;const e=.35+.65*k;m.scale.set(.55+.45*e,e,.55+.45*e);m.position.y=.012+.003*k}
function pourStart(){if(POUR.on||!ready||RC.on||WK.on||pxOn())return;const d=FOODS.pellet;SND.wake();
  if(S.bowl>0){note('먹이 접시에 사료가 아직 남아 있어요. 다 먹고 나면 또 부어 주세요.');return}
  if(S.food.pellet<=0){note(`${jo(d.n,'이','가')} 다 떨어졌어요. 상점에서 사 주세요.`);return}
  S.food.pellet--;endFace(false);closeFan();Object.assign(POUR,{on:true,t:0,fill:0,snd:false});document.body.classList.add('pouring');T.busy=Math.max(T.busy,.3);if(T.sayT<=0)say('!');ui();save()}
const _pm=new THREE.Matrix4(),_pq=new THREE.Quaternion(),_ps=new THREE.Vector3(1,.7,1.15),_pv=new THREE.Vector3(),_pe=new THREE.Euler();
// about three seconds: the pouch comes down and tips, pellets rattle into the dish, the pouch goes away, and the turtle sets off to eat
function pourStep(dt){const P=POUR,t=(P.t+=dt),bag=P.bag,e=x=>x*x*(3-2*x),c=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
  const inK=e(c(0,.45)),tip=e(c(.3,.75))*(1-e(c(2.05,2.4))),out=e(c(2.3,2.75)),mx=BOWL.x-.075,my=.2+(1-inK)*.3+out*.35,mz=BOWL.z;
  bag.visible=true;bag.position.set(mx-.05*(1-tip),my,mz);bag.rotation.set(0,0,-2.15*tip);
  if(!P.snd&&t>.62){P.snd=true;SND.pour()}
  const n=P.n,T0=.72,GAP=1.25/n,FL=.3;let live=0,landed=0;
  for(let i=0;i<n;i++){const u=(t-T0-i*GAP)/FL;if(u>=1){landed++;continue}if(u<0)continue;const a=i*2.4,r=.04*Math.sqrt(((i*7)%n+.5)/n);
    _pv.set(mx+.02+(BOWL.x+Math.cos(a)*r-mx-.02)*u,my-.02-(my-.02-.025)*u*u,mz+Math.sin(a)*r*u);_pe.set(i+t*9,i*1.7+t*7,i);_pq.setFromEuler(_pe);_pm.compose(_pv,_pq,_ps);P.bits.setMatrixAt(live++,_pm)}
  P.bits.count=live;P.bits.instanceMatrix.needsUpdate=true;bowlShow(landed/n);
  if(t>=2.85){P.on=false;document.body.classList.remove('pouring');bag.visible=false;P.bits.count=0;S.bowl=BOWLN;bowlShow();F.push({t:'pellet',bowl:true,x:BOWL.x,z:BOWL.z,y:0,vy:0,land:true,wet:false,m:P.mound,bite:0,ph:0,dx:0,dz:0});
    T.joy=1;say(S.hunger<96?'밥이다!':'배불러요');save()}}

/* ---------- food ---------- */
function bite(f){const d=FOODS[f.t];f.bite++;if(f.bite===1)reqHit('eat_'+f.t);if(!f.bowl||S.bowl<=1)tutEvent('eat');S.hunger=cl(S.hunger+d.fill);S.mood=cl(S.mood+d.mood);S.bond=cl(S.bond+.3);T.chomp=.45;T.lunge=.3;T.busy=f.bowl?.85:.6;
  puff('c',f.bowl?BOWLV:f.m.position,f.bowl?2:4,ctex(d.crumb));SND.chomp();
  if(f.bowl){S.bowl=Math.max(0,S.bowl-1);bowlShow();if(S.bowl<=0){F.splice(F.indexOf(f),1);puff('h',headPos(),1);say('잘 먹었어요!');SND.happy()}save();return}
  if(f.bite>=d.bites){F.splice(F.indexOf(f),1);kill(f.m);if(f.t!=='pellet'||Math.random()<.35){puff('h',headPos(),1);say(d.say)}}
  else{f.m.scale.multiplyScalar(.72);f.m.rotation.y+=.6}save()}
function drop(x,z){if(sel==='pellet'){pourStart();return}
  if(F.length>=12){note('먹이가 충분해요. 먼저 먹을 때까지 기다려 주세요.');return}
  const d=FOODS[sel];if(S.food[sel]<=0){note(`${jo(d.n,'이','가')} 다 떨어졌어요. 상점에서 사 주세요.`);return}
  x=Math.max(-1.8,Math.min(1.8,x));z=Math.max(-1.55,Math.min(.85,z));S.food[sel]--;
  for(let i=0;i<d.count;i++){const m=W.food[sel].clone();m.rotation.y=Math.random()*6.28;scene.add(m);const sp=d.count>1?.08:0;
    F.push({t:sel,x:x+(Math.random()-.5)*sp,z:z+(Math.random()-.5)*sp,y:.5+i*.05,vy:0,land:false,wet:false,m,bite:0,ph:Math.random()*6,dx:(Math.random()-.5)*.02,dz:(Math.random()-.5)*.02})}
  ui();save()}
function stepFood(dt){for(const f of F){const pr=Math.hypot(f.x-POOL.x,f.z-POOL.z);
  if(pr<.55&&(f.wet||f.y<=WATER)){if(!f.wet){f.wet=true;f.land=true;ring(f.x,f.z,.7);SND.plop(1);f.vy*=.15}
    f.vy+=((WATER-.002-f.y)*60-f.vy*5)*dt;f.y+=f.vy*dt;f.x+=f.dx*dt;f.z+=f.dz*dt;const r=Math.hypot(f.x-POOL.x,f.z-POOL.z);if(r>.48){f.dx-=(f.x-POOL.x)/r*.02*dt*20;f.dz-=(f.z-POOL.z)/r*.02*dt*20}
    f.m.position.set(f.x,f.y+Math.sin(tm*2.2+f.ph)*.0015,f.z);f.m.rotation.y+=dt*.15;f.m.rotation.x=Math.sin(tm*1.7+f.ph)*.06;continue}
  if(f.land)continue;const ly=hAt(f.x,f.z);f.vy-=9.8*dt;f.y+=f.vy*dt;
  if(f.y<=ly){f.y=ly;if(f.vy<-1.6){f.vy*=-.22}else{f.land=true;puff('c',new THREE.Vector3(f.x,f.y+.005,f.z),2,ctex(FOODS[f.t].crumb))}}
  f.m.position.set(f.x,f.y,f.z);f.m.rotation.y+=dt*(f.land?0:4)}}
function handFeed(){if(T.handFood||T.hideT>0)return;const d=FOODS[sel];
  if(S.food[sel]<=0){note(`${jo(d.n,'이','가')} 다 떨어졌어요. 상점에서 사 주세요.`);return}
  S.food[sel]--;const m=W.food[sel].clone();scene.add(m);T.handFood={k:sel,m,left:d.bites*d.count,t:-.35};FM.idle=0;ui();save();say('냠?')}
function handFeedStep(dt){const h=T.handFood,z=size(),d=FOODS[h.k];h.t+=dt;
  const ca=Math.cos(T.a),sa=-Math.sin(T.a);h.m.position.set(T.x+ca*.3*z,T.y+.062*z+Math.sin(tm*3)*.002,T.z+sa*.3*z);h.m.rotation.set(0,T.a+.4,h.k==='lettuce'?.5:0);
  if(h.t>=.55){h.t=0;h.left--;if(!h.rq){h.rq=1;reqHit('hand');reqHit('eat_'+h.k);tutEvent('eat')}T.chomp=.45;T.lunge=.3;S.hunger=cl(S.hunger+d.fill);S.mood=cl(S.mood+d.mood+.5);S.bond=cl(S.bond+.6*(1-S.bond/115));
    puff('c',h.m.position,4,ctex(d.crumb));SND.chomp();
    if(h.left<=0){kill(h.m);T.handFood=null;say(d.say);puff('h',headPos(),3);SND.happy();save()}
    else if(d.count>1&&h.left%d.bites===0)h.m.scale.setScalar(1);else h.m.scale.multiplyScalar(.72)}}

/* ---------- petting ---------- */
function rub(p){FM.idle=0;
  if(mode==='brush'){if(!inPool(T.x,T.z)){if(T.sayT<=0)say('풀장으로 갈게요');if(!T.bathN||tm-T.bathN>6){T.bathN=tm;hush(`목욕은 풀장에서 해요. ${jo(NM(),'이','가')} 물에 들어가면 등껍질을 문질러 주세요.`)}T.busy=Math.min(T.busy,.15);return}
    const b=S.clean;S.clean=cl(S.clean+2.6);S.mood=cl(S.mood+.25);if(Math.random()<.35)puff('b',p,1);if(Math.random()<.5)SND.scrub();if(S.clean>=90)tutEvent('bath');
    if(b<100&&S.clean>=100){reqHit('shine');say('반짝반짝!');puff('s',headPos(),5);SND.happy();hush('등껍질이 반짝반짝해졌어요!')}}
  else{reqHit('pet');S.mood=cl(S.mood+1.4);S.bond=cl(S.bond+.35*(1-S.bond/115));if(Math.random()<.22)puff('h',p,1);if(T.hideT>0)T.hideT=Math.min(T.hideT,.25);if(T.sayT<=0&&Math.random()<.18)say(['좋아요','헤헤','더 해줘요','기분 최고'][Math.random()*4|0])}}
function scratch(p){FM.idle=0;reqHit('scratch');T.scr=Math.min(1,T.scr+.35);S.mood=cl(S.mood+1.2);S.bond=cl(S.bond+.45*(1-S.bond/115));if(Math.random()<.25)puff('h',p,1);T.hideT=Math.min(T.hideT,.2);
  if(T.sayT<=0&&Math.random()<.22)say(['시원해요','거기거기!','헤헤','좋아요~'][Math.random()*4|0]);if(Math.random()<.2)SND.happy()}
function tapHead(){FM.idle=0;const shy=FM.on?(S.bond<20?.5:.08):(S.bond<35?1:.3);
  if(Math.random()<shy){T.hideT=1.8;S.mood=cl(S.mood-1);say('깜짝!');SND.hide();hush(`${jo(NM(),'이','가')} 놀라서 등껍질 속에 숨었어요. 등을 문질러 달래 주세요.`)}
  else{T.nod=.9;S.mood=cl(S.mood+2);S.bond=cl(S.bond+.3);puff('h',headPos(),2);SND.boop();say(FM.on?['안녕!','헤헤','왜 불렀어요?'][Math.random()*3|0]:'안녕!')}}

/* ---------- call: the turtle walks up to the screen ---------- */
function camOK(x,z){if(x<-2.3||x>2.3||z<-2.3||z>1.9)return false;if(x>.45&&x<2.15&&z<-1.9)return false;if(Math.hypot(x+1.95,z+2.05)<.36)return false;if(Math.hypot(x+1.78,z+1.5)<.15)return false;if(x>1.75&&z>-2.05&&z<-1.35)return false;if(x>-1.4&&x<-.1&&z<-2.05)return false;return true}
function callTurtle(){if(!ready||RC.on||FM.on)return;SND.wake();SND.call();const best=callSpot();
  Object.assign(FM,{on:true,arr:false,wide:!!best.wide,tx:best.tx,tz:best.tz,dx:best.ux,dz:best.uz,idle:0,react:S.bond<20?1.1:.45,tlx:0,tly:0,q:null});
  T.busy=0;T.hideT=Math.min(T.hideT,.3);T.face=0;trst()}
const FMWAIT=12;   // seconds the called turtle waits for something to happen
// off to play by itself: it plods away to another part of the room
function goPlay(){if(T.pose)poseSet(null);T.tx=T.x<0?.5+Math.random()*1:-.6-Math.random()*.9;T.tz=-1.2+Math.random()*1.2;T.idle=.3;FREE.halt=0;FREE.micro='';if(T.sayT<=0)say(['놀러 갈래요!','심심해요~','엉금엉금~'][Math.random()*3|0])}
function endFace(auto){if(!FM.on)return;FM.on=false;FM.q=null;T.idle=2+Math.random()*2;GT.tapT=0;T.chain=null;T.poseT=Math.min(T.poseT,1.2);
  if(T.handFood){const h=T.handFood;if(h.left===FOODS[h.k].bites*FOODS[h.k].count)S.food[h.k]++;kill(h.m);T.handFood=null}
  TR.on=false;TR.offer=null;trst();
  if(auto)hush(`${jo(NM(),'이','가')} 다시 방을 돌아다녀요.`)}

/* ---------- voice: the turtle learns its name and spoken words by repetition ----------
   The page never touches the microphone: the viewer's speech arrives as text (dictation), or is typed where dictation is not offered.
   The name is taught by calling it. A trick is led by touch while the turtle is called; each time it has done one it has not learned yet, a button offers to say its word once.
   The word is known after enough of those, and the game never shows how many are left. Listening always ends after one name or word. */
const VN=5,VNB=3,VNA=8;
// lv 0: basic (learned in VNB lessons, always done when led by hand); lv 1: advanced (starts from a held pose, often fails at first, VNA lessons)
// hold: the turtle stays in that pose for a while; pre: the pose the trick starts from
const TRK={
  down:{n:'엎드려',lv:0,hold:'down',dur:.9,sayit:'납작~',go:'거북이를 아래로 밀고',pl:'거북이를 아래로 밀어',how:'거북이를 아래로 한 번 밀기',act:'납작 엎드려요'},
  paw:{n:'손',lv:0,dur:2,sayit:'손!',go:'앞발을 잡아 위로 올리고',pl:'앞발을 잡아 위로 올려',how:'앞발을 잡고 위로 올리기',act:'한 손을 번쩍 들어요'},
  flip:{n:'뒤집어',lv:0,hold:'flip',dur:1,sayit:'발라당!',go:'거북이를 옆으로 밀고',pl:'거북이를 옆으로 밀어',how:'거북이를 옆으로 밀기',act:'발라당 뒤집어요'},
  hide:{n:'쏙',lv:0,hold:'hide',dur:.8,sayit:'쏙!',go:'등껍질을 두 번 톡톡 치고',pl:'등껍질을 두 번 톡톡 쳐',how:'등껍질을 두 번 톡톡 치기',act:'등껍질 속으로 쏙 들어가요'},
  spin:{n:'돌아',lv:0,dur:1.7,sayit:'빙글!',go:'거북이를 누른 채 원을 그리고',pl:'거북이를 누른 채 원을 그려',how:'거북이를 누른 채 원 그리기',act:'한 바퀴 돌아요'},
  stand:{n:'일어서',lv:0,hold:'stand',dur:1,sayit:'영차!',go:'거북이를 위로 밀고',pl:'거북이를 위로 밀어',how:'거북이를 위로 밀기',act:'두 발로 일어서요'},
  shake:{n:'도리도리',lv:0,dur:1.8,sayit:'도리도리~',go:'머리를 누른 채 좌우로 흔들고',pl:'머리를 누른 채 좌우로 흔들어',how:'머리를 누른 채 좌우로 흔들기',act:'머리를 좌우로 흔들어요'},
  hstand:{n:'물구나무',lv:1,pre:'down',dur:3.6,sayit:'으랏차!',go:'엎드린 거북이를 아래로 한 번 더 밀고',pl:'엎드린 거북이를 아래로 한 번 더 밀어',how:'엎드려 상태에서 아래로 한 번 더 밀기',act:'물구나무를 섰다가 앞으로 한 바퀴 굴러요'},
  wmill:{n:'윈드밀',lv:1,pre:'flip',dur:2.6,sayit:'빙글빙글!',go:'뒤집힌 거북이를 누른 채 원을 그리고',pl:'뒤집힌 거북이를 누른 채 원을 그려',how:'뒤집어 상태에서 누른 채 원 그리기',act:'등껍질을 바닥에 대고 빙글 돌아요'},
  roll:{n:'굴러',lv:1,pre:'hide',dur:6,sayit:'데굴데굴~',go:'쏙 들어간 거북이를 튕기고',pl:'쏙 들어간 거북이를 튕겨',how:'쏙 상태에서 거북이를 튕기기',act:'튕긴 쪽으로 데굴데굴 굴러다녀요'},
  dance:{n:'춤춰',lv:1,pre:'stand',dur:3.6,sayit:'실룩실룩~',go:'일어선 거북이를 누른 채 위아래로 흔들고',pl:'일어선 거북이를 누른 채 위아래로 흔들어',how:'일어서 상태에서 누른 채 위아래로 흔들기',act:'실룩실룩 춤을 춰요'}};
const vNeed=k=>TRK[k].lv?VNA:VNB,skOdds=k=>Math.min(.95,.25+.1*(S.voice.sk[k]||0));
const VC={d:null,st:'idle',buf:'',part:'',ft:0,wait:0,idle:0,typed:false,koFail:false,denied:false,odd:'',lang:false,done:false};
const TR={on:false,k:null,idle:0,offer:null,offT:0};
const GT={tapT:0};
const VJ=['ㄱㄱㄴㄷㄷㄹㅁㅂㅂㅅㅅ ㅈㅈㅊㅋㅌㅍㅎ','ㅏㅔㅑㅖㅓㅔㅕㅖㅗㅘㅞㅞㅛㅜㅝㅞㅟㅠㅡㅢㅣ',['','ㄱ','ㄱ','ㄱ','ㄴ','ㄴ','ㄴ','ㄷ','ㄹ','ㄱ','ㅁ','ㄹ','ㄹ','ㄹ','ㅂ','ㄹ','ㅁ','ㅂ','ㅂ','ㄷ','ㄷ','ㅇ','ㄷ','ㄷ','ㄱ','ㄷ','ㅂ','ㄷ']];
// what a phrase sounds like: Hangul split into sounds (tense and plain consonants, ㅐ and ㅔ, and final consonants that sound alike are folded together), other letters lower-cased, everything else dropped
function vkey(s){let o='';for(const c of String(s||'').normalize('NFC').toLowerCase()){const k=c.charCodeAt(0);
    if(k>=0xAC00&&k<=0xD7A3){const i=k-0xAC00;o+=VJ[0][i/588|0].trim()+VJ[1][(i%588)/28|0]+VJ[2][i%28]}else if(/[\p{L}\p{N}]/u.test(c))o+=c}return o}
// edit distance; with sub the pattern b may sit anywhere inside a
function vlev(a,b,sub){const n=a.length,m=b.length;let p=[],q=[];for(let j=0;j<=n;j++)p[j]=sub?0:j;
  for(let i=1;i<=m;i++){q[0]=i;for(let j=1;j<=n;j++)q[j]=Math.min(p[j-1]+(a[j-1]===b[i-1]?0:1),p[j]+1,q[j-1]+1);[p,q]=[q,p]}
  return sub?Math.min(...p):p[n]}
const vsame=(a,b)=>!a||!b?0:1-vlev(a,b)/Math.max(a.length,b.length);
const vfind=(h,p)=>!h||!p?0:Math.max(0,1-vlev(h,p,true)/p.length);
const vhit=(h,p)=>{const f=vfind(h,p),L=p.length;return f>=(L<=3?1:L<=5?.8:.7)?f:0};
function vEnsure(){let v=S.voice;if(!v||typeof v!=='object')v=S.voice={};const fix=(o,mx)=>{o=o&&typeof o==='object'?o:{};return{n:Math.max(0,Math.min(mx,Math.floor(+o.n||0))),w:(Array.isArray(o.w)?o.w:[]).map(x=>String(x).slice(0,16)).filter(x=>vkey(x)).slice(0,4)}};
  v.name=fix(v.name,VN);const t=v.tr&&typeof v.tr==='object'?v.tr:{};v.tr={};for(const k in TRK){const r=fix(t[k],vNeed(k));if(!r.w.length)r.n=0;if(r.n||r.w.length)v.tr[k]=r}
  const sk=v.sk&&typeof v.sk==='object'?v.sk:{};v.sk={};for(const k in TRK)if(TRK[k].lv){const n=Math.max(0,Math.min(99,Math.floor(+sk[k]||0)));if(n)v.sk[k]=n}}
const vName=()=>S.voice.name.n>=VN;
const nameKeys=()=>[...new Set([S.name,callName(S.name),...S.voice.name.w].map(vkey).filter(Boolean))];
const wq=w=>`‘${w}’`,rago=w=>wq(w)+(bat(w)?'이라고':'라고');
function vTrickHit(h){let best=null;for(const k in S.voice.tr){const r=S.voice.tr[k];if(!r.n)continue;for(const w of r.w){const p=vkey(w),f=vhit(h,p);if(f&&(!best||f*p.length>best.s))best={k,s:f*p.length}}}return best&&best.k}
const VBYE=['그만','잘가','가서놀아','이제가','들어가'].map(vkey);

/* --- hearing --- */
function hear(raw){const txt=String(raw||'').replace(/[\s​]+/g,' ').replace(/^[\s.,!?~]+|[\s.,!?~]+$/g,'').slice(0,40),h=vkey(txt);if(!h||!ready||RC.on||WK.on||pxOn())return;VC.idle=0;FM.idle=0;TR.idle=0;
  if(!S.name){nameHeard(txt);return}
  if(TR.on){trainHear(txt,h);return}
  if(!vName()){nameLesson(txt,h);return}
  const tk=vTrickHit(h),nm=nameKeys().some(p=>vhit(h,p));
  if(!tk&&!nm&&FM.on&&VBYE.some(p=>vhit(h,p))){hush(`“${txt}” ${jo(NM(),'을','를')} 돌려보냈어요.`);say('또 불러요!');endFace(false);return}
  if(nm){if(FM.on){T.nod=.5;if(!tk)say(['네!','여기 있어요','왜요?'][Math.random()*3|0])}else{callTurtle();FM.q=tk||null;hush(`“${txt}” ${jo(NM(),'이','가')} 이름을 듣고 다가와요.`+(tk?'':' 오면 손으로 동작을 시켜 보세요.'));return}}
  if(tk){voiceTrick(tk,txt);return}
  if(!nm){T.nod=.3;if(T.sayT<=0)say('?');hush(`“${txt}” ${jo(NM(),'은','는')} 아직 모르는 말이에요.`)}}
function voiceTrick(k,txt){const r=S.voice.tr[k],D=TRK[k],nd=vNeed(k);
  if(T.hideT>0&&T.pose!=='hide'){hush(`${jo(NM(),'이','가')} 숨어 있어요. 등을 문질러 달래 주세요.`);return}
  if(T.trick||T.chain)return;
  if(r.n<nd&&Math.random()>r.n/nd*.9){T.nod=.35;say('??');hush(`“${txt}” ${jo(NM(),'이','가')} 고개를 갸웃해요. 아직 헷갈려해요.`);return}
  const ok=`“${txt}” ${jo(NM(),'이','가')} 알아듣고 ${D.act}!`;
  if(D.hold&&T.pose===D.hold){poseSet(D.hold);T.nod=.4;FM.idle=0;hush(`“${txt}” ${jo(NM(),'은','는')} 벌써 하고 있어요.`);return}
  if(D.pre&&T.pose!==D.pre){if(doTrick(D.pre,{voice:true,pre:true})){T.chain=k;hush(ok)}return}   // an advanced trick by word: the turtle takes up the starting pose by itself first
  if(doTrick(k,{voice:true}))hush(ok)}
// where "I" am when the turtle is called. Following it closely, I stand at the very front of the room and it comes right up to the screen, in the middle;
// looking at the whole room, the view stays as it is and the turtle comes to the floor under the middle of the screen
function callSpot(){const z=size(),k=(cam.aspect<1?1.3:1)*z,cx=v=>Math.max(-1.7,Math.min(1.8,v)),cz=v=>Math.max(-1.5,Math.min(.82,v));
  if(camMode==='wide'){const o=cam.position,d=cam.getWorldDirection(V());
    if(d.y<-.05){const t=(o.y-.14*z)/-d.y,tx=cx(o.x+d.x*t),tz=cz(o.z+d.z*t);let ux=o.x-tx,uz=o.z-tz;const l=Math.hypot(ux,uz)||1;return{tx,tz,ux:ux/l,uz:uz/l,wide:true}}}
  return{tx:cx(cam.position.x),tz:Math.min(.82,1.88-.95*k),ux:0,uz:1,wide:false}}
function nameLesson(txt,h){const N=S.voice.name,keys=nameKeys(),m=Math.max(...keys.map(p=>Math.max(vsame(h,p),vfind(h,p))));let ok=m>=.6;
  if(!ok){if(VC.odd&&vsame(h,VC.odd)>=.7&&h.length<=24)ok=true;else{VC.odd=h;T.nod=.3;if(T.sayT<=0)say('?');
      note(`“${txt}”${bat(txt)?'으로':'로'} 들렸어요. ${wq(NM())} 이름을 또박또박 불러 주세요. 같은 소리로 한 번 더 들리면 그 소리를 이름으로 기억해요.`);return}}
  VC.odd='';if(m<.999&&N.w.length<4&&txt.length<=16&&!N.w.some(w=>vkey(w)===h))N.w.push(txt);
  N.n++;SND.call();const nm=S.name,c=`(${N.n}/${VN})`;
  if(N.n>=VN){N.n=VN;S.mood=cl(S.mood+6);S.bond=cl(S.bond+2);SND.fanfare();callTurtle();puff('h',headPos(),5);reqHit('teach');
    note(`${jo(nm,'이','가')} 이름을 알아들었어요!`)}
  else if(N.n===1){T.nod=.4;say('?');FREE.halt=1.8;FREE.micro='look';hush(`“${txt}” ${jo(nm,'이','가')} 소리에 귀를 쫑긋해요. 계속 불러 주세요. ${c}`)}
  else if(N.n===2){T.face=2.4;say('??');hush(`“${txt}” ${jo(nm,'이','가')} 이쪽을 돌아봐요. 한 번 더! ${c}`)}
  else{const b=callSpot(),f=N.n===3?.4:.75;T.tx=T.x+(b.tx-T.x)*f;T.tz=T.z+(b.tz-T.z)*f;T.idle=4.5;T.face=0;say(N.n===3?'나?':'나 부르는 거예요?');puff('h',headPos(),1);
    hush(`“${txt}” ${jo(nm,'이','가')} ${N.n===3?'몇 걸음 다가와요':'가까이 다가와요'}. 조금만 더! ${c}`)}
  save();ui()}

/* --- tricks --- */
const sm01=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function poseSet(p,hold){T.pose=p||null;T.poseT=p?(hold||(FM.on?14:4.5)):0}
function poseOff(){if(!T.pose||T.trick)return;poseSet(null);T.chain=null;T.busy=Math.max(T.busy,.7);FM.idle=0;say('영차');SND.boop()}
function doTrick(k,o){o=o||{};const D=TRK[k];if(!D||T.trick||T.handFood||(T.hideT>0&&T.pose!=='hide'))return false;if(D.pre&&T.pose!==D.pre)return false;
  const q=T.trick={k,t:0,dur:D.dur,dir:o.dir||1,side:o.side?1:0,voice:!!o.voice};
  if(D.hold){if(k==='flip'&&T.pose!=='flip')T.fdir=o.dir||1;poseSet(D.hold)}
  else if(D.pre||((k==='paw'||k==='shake')&&(T.pose==='down'||T.pose==='stand'||(k==='shake'&&T.pose==='flip')))){if(T.pose)T.poseT=Math.max(T.poseT,D.dur+12)}
  else poseSet(null);
  if(k==='roll')rollStart(q,o);
  T.busy=Math.max(T.busy,D.dur+.15);FM.idle=0;FREE.halt=0;FREE.micro='';
  S.mood=cl(S.mood+(o.voice?2.5:.8));S.bond=cl(S.bond+(o.voice?.5:.15)*(1-S.bond/115));say(D.sayit);
  if(k==='flip'||k==='hstand'||k==='roll'||k==='wmill')SND.whoosh();else if(k==='hide')SND.hide();else if(k==='paw'||k==='down')SND.boop();else SND.happy();
  if(o.voice&&!o.pre){reqHit('trick');puff('h',headPos(),3)}return true}
// an advanced trick that does not come off: a wobble, and the starting pose is kept for another go
function tryFail(k){const D=TRK[k];T.trick={k:'fail',of:k,t:0,dur:1.15,dir:1,side:0,voice:false};T.busy=Math.max(T.busy,1.3);T.poseT=Math.max(T.poseT,14);FM.idle=0;
  say(['으읏…','어려워요','아이쿠!','다시 할래요'][Math.random()*4|0]);SND.hide();
  hush(`${wq(D.n)}${bat(D.n)?'은':'는'} 어려운 동작이라 아직 서툴러요. 다시 ${D.pl} 보세요. 할수록 잘해요.`)}
function trickDone(q){if(q.k==='fail')return;puff('h',headPos(),q.voice?3:1);if(q.voice)SND.happy();
  if(q.k==='wmill')poseSet('flip');else if(q.k==='dance')poseSet('stand');else if(q.k==='roll')poseSet('hide',FM.on?6:1.6)}
const ROLQ=new THREE.Quaternion(),ROLA=new THREE.Vector3(),QID=new THREE.Quaternion();
function rollStart(q,o){let dx=o.vx,dz=o.vz;if(dx===undefined||!(Math.hypot(dx,dz)>1e-6)){const a=T.a+(Math.random()-.5)*1.4;dx=Math.cos(a);dz=-Math.sin(a)}
  const l=Math.hypot(dx,dz),sp=o.sp||2;q.vx=dx/l*sp;q.vz=dz/l*sp;q.rq=new THREE.Quaternion();q.end=0;q.bn=-1}
// tucked into its shell the turtle rolls like a ball: it slows down, and bounces off the walls and the furniture
function rollStep(q,dt){let v=Math.hypot(q.vx,q.vz);
  if(!q.end){const f=Math.exp(-dt*.8);q.vx*=f;q.vz*=f;let nx=T.x+q.vx*dt,nz=T.z+q.vz*dt,hit=false;
    if(nx<-2.2||nx>2.2){q.vx=-q.vx*.8;nx=Math.max(-2.2,Math.min(2.2,nx));hit=true}
    if(nz<-2.2||nz>.9){q.vz=-q.vz*.8;nz=Math.max(-2.2,Math.min(.9,nz));hit=true}
    for(const [cx,cz,cr,dk] of TOBS)if(!dk||S.deco[dk]){const ox=nx-cx,oz=nz-cz,d=Math.hypot(ox,oz),R=cr+.02;if(d<R&&d>1e-6){const ux=ox/d,uz=oz/d,vn=q.vx*ux+q.vz*uz;if(vn<0){q.vx-=1.8*vn*ux;q.vz-=1.8*vn*uz}nx=cx+ux*R;nz=cz+uz*R;hit=true}}
    {const ox=nx-POOL.x,oz=nz-POOL.z,d=Math.hypot(ox,oz)||1e-6,ux=ox/d,uz=oz/d,vn=q.vx*ux+q.vz*uz,ins=Math.hypot(T.x-POOL.x,T.z-POOL.z)<.6;   // the pool's soft rim: it bounces off it from either side
      if(ins?d>.46:d<.74){if(ins?vn>0:vn<0){q.vx-=1.8*vn*ux;q.vz-=1.8*vn*uz}const R=ins?.46:.74;nx=POOL.x+ux*R;nz=POOL.z+uz*R;hit=true}}
    if(S.deco.log&&nx>-.9&&nx<.2&&nz>-2.1&&nz<-1.46){if(T.z>=-1.46){q.vz=Math.abs(q.vz)*.8;nz=-1.46}else if(T.x<=-.9){q.vx=-Math.abs(q.vx)*.8;nx=-.9}else if(T.x>=.2){q.vx=Math.abs(q.vx)*.8;nx=.2}else{q.vz=-Math.abs(q.vz)*.8;nz=-2.1}hit=true}
    if(hit&&q.t-q.bn>.15){q.bn=q.t;SND.bounce(v*.5)}
    const d=Math.hypot(nx-T.x,nz-T.z);T.x=nx;T.z=nz;v=Math.hypot(q.vx,q.vz);
    if(d>1e-5&&v>1e-5){ROLQ.setFromAxisAngle(ROLA.set(q.vz/v,0,-q.vx/v),d/(.085*size()));q.rq.premultiply(ROLQ)}
    if(v<.25||q.t>q.dur-.7)q.end=q.t}
  else{q.rq.slerp(QID,Math.min(1,dt*8));if(q.t-q.end>.5){q.rq.identity();q.dur=q.t}}}
function trickStep(dt){const q=T.trick;
  if(q){q.t+=dt;if(q.k==='roll')rollStep(q,dt);else if(q.k==='hstand'&&q.t>.45&&T.pose)poseSet(null);if(q.t>=q.dur){T.trick=null;trickDone(q)}}
  if(T.pose){T.busy=Math.max(T.busy,.25);if(T.pose==='hide')T.hideT=Math.max(T.hideT,.3);
    if(!T.trick&&!T.chain){T.poseT-=dt;if(T.poseT<=0||T.handFood||mode!=='pet'){poseSet(null);T.busy=Math.max(T.busy,.6)}}}
  else if(FM.on&&FM.arr&&!T.trick&&Math.hypot(T.x-FM.tx,T.z-FM.tz)>.12){FM.arr=false;FM.idle=-25;trst()}   // it rolled away: it walks back to where it was called
  {const tl=T.pose==='stand'||(q&&(q.k==='hstand'&&q.t<q.dur*.8||q.k==='dance'))?1:0;T.tall=(T.tall||0)+Math.max(-dt*1.6,Math.min(dt*2.4,tl-(T.tall||0)))}
  for(const k in T.pw){const d=(T.pose===k?1:0)-T.pw[k],sp=dt*(k==='flip'?1.25:1.9);T.pw[k]+=Math.max(-sp,Math.min(sp,d))}
  if(T.chain&&!T.trick){const k=T.chain,pp=TRK[k].pre;if(T.pose!==pp)T.chain=null;else if(pp==='hide'?T.hide>.9:T.pw[pp]>=.999){T.chain=null;doTrick(k,{voice:true})}}}
// a trick led by hand while the turtle is called
function gestTrick(k,o){if(!FM.on||!FM.arr||mode!=='pet')return;const D=TRK[k];
  if(D.lv&&!T.trick&&T.pose===D.pre&&!T.handFood&&Math.random()>skOdds(k)){tryFail(k);return}
  if(!doTrick(k,o))return;tutEvent('gest');const r=S.voice.tr[k];if(D.lv)S.voice.sk[k]=Math.min(99,(S.voice.sk[k]||0)+1);
  if(TR.on&&TR.k!==k)trainEnd();
  if(r&&r.n>=vNeed(k)){if(!TR.on){TR.offer=null;trst()}return}
  TR.offer=k;TR.offT=D.dur+10;trst()}   // the turtle has just done it: now, and only now, its word can be said once
// the 훈련 button: listen for one word for the trick the turtle has just been led through
function trainStart(k){const D=TRK[k];if(!D||!FM.on)return;const r=S.voice.tr[k];if(r&&r.n>=vNeed(k))return;TR.on=true;TR.k=k;TR.idle=0;trst()}
// listening is over without a lesson: the offer stays a little longer, so the button can be pressed again
function trainEnd(){if(!TR.on)return;TR.on=false;if(TR.offer)TR.offT=Math.max(TR.offT,7);trst();vbar()}
function trainHear(txt,h){const k=TR.k,r=S.voice.tr[k];let bad='';
  if(txt.length>12||h.length<2)bad=`“${txt}” 짧고 또렷한 한마디로 가르쳐 주세요.`;
  else if(nameKeys().some(p=>vsame(h,p)>=.75))bad=`“${txt}”${bat(txt)?'은':'는'} 이름이에요. 동작에는 다른 말을 붙여 주세요.`;
  else{for(const o in S.voice.tr)if(o!==k&&S.voice.tr[o].w.some(w=>vsame(h,vkey(w))>=.75)){bad=`“${txt}”${bat(txt)?'은':'는'} 이미 ${wq(TRK[o].n)}에 붙인 말이에요. 다른 말로 가르쳐 주세요.`;break}
    if(!bad&&r&&r.w.length&&Math.max(...r.w.map(w=>vsame(h,vkey(w))))<.6)bad=`아까는 ${wq(r.w[0])}였는데 이번엔 “${txt}”${bat(txt)?'으로':'로'} 들렸어요. 같은 말로 가르쳐 주세요.`}
  if(bad){note(bad);T.nod=.3;trainEnd();return}
  trainRep(txt,h)}
function trainRep(txt,h){const k=TR.k,D=TRK[k];let r=S.voice.tr[k];if(!r)r=S.voice.tr[k]={n:0,w:[]};
  if(!r.w.some(w=>vkey(w)===h)&&r.w.length<4)r.w.push(txt);r.n=Math.min(vNeed(k),r.n+1);S.mood=cl(S.mood+1.5);S.bond=cl(S.bond+.4*(1-S.bond/115));puff('h',headPos(),3);T.nod=.5;if(T.pose&&D.hold===T.pose&&!T.trick)T.poseT=Math.min(T.poseT,1.4);   // it gets up again, ready for the next go
  TR.on=false;TR.offer=null;TR.offT=0;tutEvent('word');const w=r.w[0],nd=vNeed(k);   // one lesson for one go: the next needs the trick to be led again
  if(r.n>=nd){SND.fanfare();puff('s',headPos(),6);reqHit('teach');say(w+'!');learned(`${wq(w)}${bat(w)?'을':'를'} 배웠어요!`,`이제 ${rago(w)} 말하면 ${D.act}.`)}
  else{SND.happy();say(w+(r.n*2>=nd?'!':'…?'))}
  trst();vbar();save();ui()}
// the message in the middle of the screen when a word has been learned
let learnT=0;function learned(a,b){const m=$('learn');m.innerHTML='<b></b><span></span>';m.firstChild.textContent=a;m.lastChild.textContent=b||'';m.hidden=false;m.classList.remove('on');void m.offsetWidth;m.classList.add('on');
  clearTimeout(learnT);learnT=setTimeout(()=>{m.classList.remove('on');learnT=setTimeout(()=>{m.hidden=true},400)},3600)}
// the row of buttons over the dock: the offer to train after a touch-led trick, the word being listened for, sending the turtle away
function trst(){const row=$('vrow'),fm=FM.on&&!RC.on&&!WK.on&&!pxOn(),tb=$('trainb'),st=$('trst');
  $('byeb').hidden=!fm||TR.on;st.hidden=!TR.on;
  if(TR.on){const D=TRK[TR.k],r=S.voice.tr[TR.k],w=r&&r.w[0];st.innerHTML=`<b>${wq(D.n)} 훈련</b><span>${w?rago(w)+' 말해요':'이 동작에 붙일 말을 말해요'}</span>`}
  const k=fm&&!TR.on?TR.offer:null;tb.hidden=!k;if(k){const r=S.voice.tr[k],t=`훈련 · ${wq(r&&r.w.length?r.w[0]:TRK[k].n)}`;if(tb.dataset.t!==t){tb.dataset.t=t;tb.innerHTML='<svg aria-hidden="true"><use href="#i-mic"/></svg><span></span>';tb.lastChild.textContent=t}}
  row.hidden=!fm;if(VC.typed&&VC.st==='idle'&&!$('vbar').hidden)$('vin').placeholder=vAsk()}

/* --- the microphone (dictation) and the typed way --- */
function vAsk(){if(TR.on){const r=S.voice.tr[TR.k];return r&&r.w.length?`${rago(r.w[0])} 말해요`:'붙일 말을 짧게'}return !S.name?'지어 줄 이름':vName()?'이름이나 배운 말':`이름 부르기 ${S.voice.name.n}/${VN}`}
function vbar(){const b=$('vbar'),lis=VC.st!=='idle',on=(lis||VC.typed)&&!RC.on&&!WK.on&&!pxOn();b.hidden=!on;$('callb').setAttribute('aria-pressed',on);$('callt').textContent=lis?'듣는 중':'말하기';if(!on)return;
  $('vin').hidden=$('vsend').hidden=lis;$('vkb').hidden=!lis;$('vtxt').hidden=!lis;b.classList.toggle('lis',VC.st==='listening');
  if(lis){const t=VC.part||VC.buf.trim();$('vtxt').textContent=VC.st==='starting'?'마이크를 여는 중…':t?`“${t}”`:`듣는 중… ${vAsk()}`}else $('vin').placeholder=vAsk()}
function vFlush(){const t=VC.buf;VC.buf='';VC.ft=0;VC.wait=0;if(t.trim()&&!VC.done)vHeard(t);vbar()}
// one name or one word, and listening is over: the turtle stays called, only the microphone (or the typed bar) closes
function vHeard(t){if(!vkey(t)||!ready||RC.on||WK.on||pxOn())return;VC.done=true;hear(t);if(TR.on)trainEnd();VC.typed=false;try{$('vin').blur()}catch(e){}if(VC.st!=='idle')try{VC.d.stop().catch(()=>{})}catch(e){}vbar()}
// in the Android app there is no window.claude: the app listens itself (YumiSpeech) and is wrapped here to look like the same dictation object
function vNative(){const N=window.YumiSpeech;let ok=false;try{ok=!!N&&N.available()}catch(e){}if(!ok)return null;let fp,ff,fs,act=false;
  window.__yumiSpeech=(k,v)=>{if(k==='partial'){if(fp)fp({text:v})}else if(k==='final'){if(ff)ff({text:v})}else if(k==='state'){act=true;if(fs)fs({state:v})}else if(k==='end'){act=false;if(fs)fs({state:'idle',reason:v})}};
  return{start:o=>{act=true;N.start(o&&o.language||'');return Promise.resolve()},stop:()=>{N.stop();return Promise.resolve()},active:()=>act,onPartial:f=>{fp=f},onFinal:f=>{ff=f},onState:f=>{fs=f}}}
function vInit(){try{const c=window.claude,use=d=>{if(!d)return;VC.d=d;
    d.onPartial(e=>{VC.part=VC.done?'':String(e&&e.text||'');if(VC.part)VC.idle=0;vbar()});
    d.onFinal(e=>{const t=String(e&&e.text||'');if(!t.trim()||VC.done)return;VC.buf+=t;VC.ft=.6;VC.wait=0;VC.idle=0;vbar()});
    d.onState(e=>{VC.st=e&&e.state||'idle';if(VC.st==='idle'){VC.part='';vFlush();const r=e.reason;if(r&&r!=='stopped'&&r!=='viewer_stopped'&&r!=='hidden'&&r!=='time_limit')micFail(r,VC.lang)}vbar()})};
  if(!c||typeof c.use!=='function'){use(vNative());return}c.use('dictation').then(use).catch(()=>{})}catch(e){}}
function micFail(code,hadLang){VC.st=VC.d&&VC.d.active&&VC.d.active()?VC.st:'idle';
  if(code==='stopped'){}
  else if(code==='unavailable'&&hadLang&&!VC.koFail){VC.koFail=true;note('한국어 듣기를 쓸 수 없어 기본 언어로 다시 해 볼게요. 말하기 버튼을 한 번 더 눌러 주세요.')}
  else if(code==='unavailable'){VC.d=null;VC.typed=true;note('이 화면에서는 목소리 듣기를 쓸 수 없어요. 글로 적어서 말해요.')}
  else if(code==='not_granted'){VC.denied=true;VC.typed=true;note('마이크 사용이 꺼져 있어요. 글로 적어서 말할 수 있어요.')}
  else if(code==='dismissed')note('마이크 사용을 허용하면 목소리로 말할 수 있어요.')
  else if(code==='rate_limited')note('지금은 목소리 듣기가 바빠요. 잠시 뒤에 다시 눌러 주세요.')
  else{VC.typed=true;note('목소리 듣기에 문제가 생겼어요. 글로 적어서 말할 수 있어요.')}
  vbar();if(VC.typed)vFocus()}
function vFocus(){setTimeout(()=>{try{if(!$('vin').hidden)$('vin').focus({preventScroll:true})}catch(e){}},60)}
// must run straight from a click: the first use asks the viewer for leave to listen
function micOpen(keep){SND.wake();closeFan();if(!ready||RC.on||WK.on||pxOn())return;const d=VC.d;
  if(d&&!VC.denied&&!VC.typed){if(VC.st!=='idle'){if(!keep)try{d.stop().catch(()=>{})}catch(e){}return}
    VC.buf='';VC.part='';VC.idle=0;VC.done=false;VC.lang=!VC.koFail;let p;try{p=d.start(VC.lang?{language:'ko'}:undefined)}catch(e){p=Promise.reject(e)}
    VC.st='starting';vbar();const L=VC.lang;Promise.resolve(p).then(()=>{if(!S.voice.name.n&&!TR.on)hush(`${wq(NM())} 하고 이름을 불러 주세요. 여러 번 불러야 알아들어요.`)}).catch(e=>micFail(e&&e.code,L));return}
  if(VC.typed&&!keep){VC.typed=false;vbar();return}
  VC.typed=true;VC.done=false;vbar();vFocus();if(!S.voice.name.n&&!TR.on)hush(`${wq(NM())} 하고 이름을 적어 불러 주세요. 여러 번 불러야 알아들어요.`)}
let vLast=0;
function vTick(){const n=performance.now(),dt=Math.min(1,(n-vLast)/1000);vLast=n;   // real time: speech does not slow down with the frame rate
  if(TR.on){if(!FM.on||(VC.st==='idle'&&!VC.typed))trainEnd()}
  else if(TR.offT>0){TR.offT-=dt;if(TR.offT<=0&&TR.offer){TR.offer=null;trst()}}
  if(VC.st==='idle')return;
  if(RC.on||WK.on||pxOn()){try{VC.d.stop().catch(()=>{})}catch(e){}return}
  if(VC.buf){if(VC.ft>0)VC.ft-=dt;else{VC.wait+=dt;if(!VC.part||VC.wait>2)vFlush()}}
  if(VC.st==='listening'){VC.idle+=dt;if(VC.idle>25){VC.idle=0;try{VC.d.stop().catch(()=>{})}catch(e){}}}}
function vList(){const N=S.voice.name,li=(b,e,how,p,done)=>`<li${done?' class="done"':''}><b>${b}</b><em>${e}</em><span class="how">${how}</span><div class="rbar"><i style="width:${Math.round(p*100)}%"></i></div></li>`,esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  let got=0,all=0;const sec=lv=>{let h='';for(const k in TRK){const D=TRK[k];if(D.lv!==lv)continue;const r=S.voice.tr[k],nd=vNeed(k),n=r?r.n:0,w=r&&r.w[0],sk=S.voice.sk[k]||0;all++;if(n>=nd)got++;
      h+=li(D.n+(w?` <small>말 ${wq(esc(w))}</small>`:''),(n>=nd?'배웠어요':r?'배우는 중':sk?'연습 중':'아직')+(r?` <button class="x vfg" data-forget="${k}">잊기</button>`:''),(n>=nd?`${D.how} → ${D.act}`:r||sk?'몸으로 찾아낸 동작이에요. 다 배우면 방법이 수첩에 적혀요.':'어떻게 하는지는 아직 몰라요. 거북이에게 여러 손동작을 해 보며 찾아보세요.')+(lv?` <i class="vsk">손으로 성공 ${sk}번 · 지금 성공률 ${Math.round(skOdds(k)*100)}%</i>`:''),n/nd,n>=nd)}return h};
  const b=sec(0),a=sec(1);
  const h=`<p class="sub">배운 훈련 <b>${got}/${all}</b> · 부른 뒤 손으로 동작을 시키면 훈련 버튼이 떠요. 누르고 그 동작에 붙일 말을 한 번 말해요. 동작과 말을 여러 번 되풀이하면 배워요.</p><ul class="reql">`+li(`이름 ${wq(esc(S.name))}`,vName()?'알아들어요':`${N.n}/${VN}`,vName()?'말하기를 누르고 이름을 부르면 다가와요.':'말하기를 누르고 이름을 여러 번 불러요.',N.n/VN,vName())+
    `</ul><h3 class="vh">초급 훈련 <small>몇 번 되풀이하면 배워요</small></h3><ul class="reql">${b}</ul><h3 class="vh">고급 훈련 <small>처음엔 가끔만 성공해요 · 오래 되풀이해야 배워요</small></h3><ul class="reql">${a}</ul>`;
  $('bookt').textContent=`훈련 ${got}/${all}`;$('bookb').classList.toggle('all',got===all);
  if(h!==vList.h){vList.h=h;$('vlist').innerHTML=h}}   // only when it changed: the list is redrawn with the rest of the HUD, and a button swapped mid-press would lose the press

/* ---------- toys: pick one up when it is close, throw it, the turtle brings it back ---------- */
const TOYS={
  ball:{n:'공',d:'통통 튀는 비치볼',r:.04,h:.04,roll:true,co:.03,cy:0,snd:'bounce',e:.7,ew:.72,mu:.06,rr:.32,drag:.12},
  bone:{n:'뼈다귀',d:'말랑한 고무 뼈다귀',r:.07,h:.02,co:0,cy:Math.PI/2,snd:'squeak',e:.45,ew:.5,mu:.42,drag:.03},
  hand:{n:'잘린 손',d:'할로윈 고무 손 모형',r:.06,h:.019,co:.05,cy:0,snd:'squeak',e:.36,ew:.42,mu:.55,drag:.03},
  ribbon:{n:'리본',d:'반짝이는 새틴 리본',r:.05,h:.011,co:.012,cy:Math.PI/2,snd:'soft',e:.12,ew:.18,mu:.75,drag:.5}};
const REACH=.85;                    // how far from the player a toy can be and still be picked up
const PL={x:0,z:1.3};               // where the player crouches while playing
const TY={k:null,g:null,pick:null,p:V(),v:V(),w:V(),st:'free',wet:false,snd:0,rest:0,bl:1};
const FT={st:'',t:0,n:0,wait:0,delay:0,cool:0};
const HT={x:0,y:0,gx:0,gy:0,hist:[]};
const TIMG={};
const tmat={
  bone:new THREE.MeshPhysicalMaterial({color:lc('#f3e4c8'),roughness:.5,clearcoat:.35,clearcoatRoughness:.35}),
  hand:new THREE.MeshPhysicalMaterial({color:lc('#f0c2a2'),roughness:.4,clearcoat:.55,clearcoatRoughness:.3}),
  nail:new THREE.MeshPhysicalMaterial({color:lc('#f8ddd0'),roughness:.25,clearcoat:.8}),
  cuff:new THREE.MeshPhysicalMaterial({color:lc('#9a84d6'),roughness:.9,sheen:1,sheenRoughness:.5,sheenColor:new THREE.Color(1,1,1)}),
  stitch:new THREE.MeshStandardMaterial({color:lc('#4b3474'),roughness:.8}),
  rib:new THREE.MeshPhysicalMaterial({color:lc('#e4435d'),roughness:.3,sheen:1,sheenRoughness:.25,sheenColor:lc('#ffb6c4'),clearcoat:.3,clearcoatRoughness:.2,side:THREE.DoubleSide}),
  ball:new THREE.MeshPhysicalMaterial({map:ballTex,roughness:.35,clearcoat:.8,clearcoatRoughness:.15})};
function makeToy(k){const g=new THREE.Group(),M=(geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
  if(k==='ball')M(new THREE.SphereGeometry(.04,32,20),tmat.ball);
  if(k==='bone'){M(new THREE.CapsuleGeometry(.013,.09,6,16),tmat.bone).rotation.z=Math.PI/2;
    for(const sx of[-1,1])for(const sz of[-1,1])M(new THREE.SphereGeometry(.02,20,14),tmat.bone,sx*.058,0,sz*.014)}
  if(k==='hand'){M(new THREE.SphereGeometry(1,24,16),tmat.hand,.004).scale.set(.038,.016,.035);
    [[-.024,.026],[-.008,.033],[.008,.031],[.024,.025]].forEach(([fz,len])=>{const f=M(new THREE.CapsuleGeometry(.0085,len,4,10),tmat.hand,.036+len/2,-.002,fz);f.rotation.set(0,-fz*1.6,Math.PI/2);
      const n=M(new THREE.SphereGeometry(.0062,10,8),tmat.nail,.036+len+.004,.004,fz+fz*.05);n.scale.set(1,.35,.9)});
    const th=M(new THREE.CapsuleGeometry(.0088,.022,4,10),tmat.hand,.012,-.002,.04);th.rotation.set(0,-.75,Math.PI/2);
    M(new THREE.CylinderGeometry(.03,.031,.026,28),tmat.cuff,-.043).rotation.z=Math.PI/2;g.children[g.children.length-1].scale.set(.6,1,1);
    const sc=M(new THREE.TorusGeometry(.0305,.0017,6,40),tmat.stitch,-.0565);sc.rotation.y=Math.PI/2;sc.scale.set(1,.62,1);
    const sc2=M(new THREE.TorusGeometry(.0305,.0017,6,40),tmat.stitch,-.0295);sc2.rotation.y=Math.PI/2;sc2.scale.set(1,.62,1)}
  if(k==='ribbon'){for(const s of[-1,1]){const l=M(new THREE.TorusGeometry(.022,.0075,12,40),tmat.rib,s*.025,.001,0);l.rotation.set(Math.PI/2,0,s*.25);l.scale.set(1.2,.62,1)}
    const kn=M(new THREE.SphereGeometry(.011,16,12),tmat.rib,0,.002,0);kn.scale.set(.9,.85,1.2);
    for(const s of[-1,1]){const geo=new THREE.PlaneGeometry(.015,.055,1,10),pa=geo.attributes.position;
      for(let i=0;i<pa.count;i++){const yy=pa.getY(i),t=(yy+.0275)/.055;pa.setZ(i,Math.sin(t*Math.PI*1.5)*.003)}
      geo.computeVertexNormals();const tl=M(geo,tmat.rib,s*.012,-.004,.026);tl.rotation.set(-Math.PI/2,0,s*.45)}}
  const pick=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),new THREE.MeshBasicMaterial({visible:false}));g.add(pick);
  return{g,pick}}
const eT=new THREE.Euler(),qT=new THREE.Quaternion(),qa=new THREE.Quaternion(),va=V();
const nearRing=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:ringTex,transparent:true,depthWrite:false,color:0xffe08a,opacity:0}));nearRing.rotation.x=-Math.PI/2;nearRing.renderOrder=3;scene.add(nearRing);
function gB(x,z){let g=Math.max(rugH(x,z),stoneH(x,z),Math.hypot(x-POOL.x,z-POOL.z)<.6?.008:0);if(Math.hypot(x+1.78,z+1.5)<.15)g=Math.max(g,.024);return g}
function hit(s){if(s<.3||TY.snd>0)return;TY.snd=.08;const k=TOYS[TY.k].snd;if(k==='bounce')SND.bounce(s);else if(k==='squeak'){if(s>.7)SND.squeak()}else SND.bounce(s*.4)}
function circ(p,v,r,cx,cz,cr){const dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz),R=cr+r;if(d<R&&d>1e-6){const ux=dx/d,uz=dz/d;p.x=cx+ux*R;p.z=cz+uz*R;const dot=v.x*ux+v.z*uz;if(dot<0){v.x-=1.6*dot*ux;v.z-=1.6*dot*uz;hit(-dot)}}}
function box(p,v,r,h_,x0,x1,z0,z1,h){if(p.y-h_>h)return;if(p.x>x0-r&&p.x<x1+r&&p.z>z0-r&&p.z<z1+r){const dl=p.x-(x0-r),dr=x1+r-p.x,dn=p.z-(z0-r),df=z1+r-p.z,m=Math.min(dl,dr,dn,df);
  if(m===dl){p.x=x0-r;if(v.x>0){hit(v.x);v.x*=-.6}}else if(m===dr){p.x=x1+r;if(v.x<0){hit(-v.x);v.x*=-.6}}else if(m===dn){p.z=z0-r;if(v.z>0){hit(v.z);v.z*=-.6}}else{p.z=z1+r;if(v.z<0){hit(-v.z);v.z*=-.6}}}}
const toyNear=()=>Math.hypot(TY.p.x-PL.x,TY.p.z-PL.z)<=REACH;
const canGrab=()=>TY.g&&((TY.st==='free'&&toyNear())||(TY.st==='mouth'&&Math.hypot(T.x-PL.x,T.z-PL.z)<=REACH+.15));
function dropPt(){return{x:Math.max(-1.7,Math.min(1.8,PL.x)),z:Math.min(.8,PL.z-.62)}}
function mouthPos(){const z=size();W.turtle.position.set(T.x,T.y,T.z);W.turtle.rotation.y=T.a;W.turtle.scale.setScalar(z);// sync the model first: the simulation can step ahead of the last draw
  const p=headPos(),d=TOYS[TY.k],f=.062*z+d.co*z;p.x+=Math.cos(T.a)*f;p.z-=Math.sin(T.a)*f;p.y-=.012*z;return p}
function heldTarget(){const r=cv.getBoundingClientRect();ndc.set((HT.x-r.left)/r.width*2-1,-(HT.y-r.top)/r.height*2+1);W.ray.setFromCamera(ndc,cam);return W.ray.ray.origin.clone().addScaledVector(W.ray.ray.direction,.55*Math.sqrt(38/cam.fov))}
function spawnToy(k){if(TY.g){scene.remove(TY.g)}const t=makeToy(k);Object.assign(TY,{k,g:t.g,pick:t.pick,st:'free',wet:false,rest:0});scene.add(t.g);
  const D=dropPt();TY.p.set(D.x+(Math.random()-.5)*.2,gB(D.x,D.z)+.3,D.z+.12);TY.v.set(0,0,0);TY.w.set(2,5,1);t.g.position.copy(TY.p);t.g.rotation.y=Math.random()*6;FT.st='';
  document.querySelectorAll('[data-toy]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.toy===k))}
function grabToy(e){if(TY.st==='mouth'){FT.st='wait';FT.wait=0;T.nod=.4;say('놓을게요')}
  TY.st='held';HT.x=HT.gx=e.clientX;HT.y=HT.gy=e.clientY;
  // a full-strength pull fits between the toy and the bottom of the screen, wherever the toy lies
  {const r=cv.getBoundingClientRect();HT.pm=Math.max(80,Math.min(.3*Math.min(innerWidth,innerHeight),r.bottom-e.clientY-14))}
  HT.hist=[{x:e.clientX,y:e.clientY,t:e.timeStamp||performance.now()}];TY.w.set(0,0,0);SND.boop();handAt(e.clientX,e.clientY,true);
  if(FT.st==='go'||FT.st==='')FT.st='wait',FT.wait=0}
function releaseToy(e){const t1=e.timeStamp||performance.now();HT.hist.push({x:e.clientX,y:e.clientY,t:t1});HT.x=e.clientX;HT.y=e.clientY;
  // speed over the last ~110 ms, but always across at least two moves: on a slow frame rate the moves arrive coalesced
  const H=HT.hist;let j=Math.max(0,H.length-3);while(j>0&&t1-H[j-1].t<=110)j--;const s=H[j];
  const dtm=Math.max(16,t1-s.t),vx=(e.clientX-s.x)/dtm,vy=(e.clientY-s.y)/dtm,spd=Math.hypot(vx,vy),aim=aimNow();
  TY.st='free';TY.rest=0;handAt(0,0,false);aimShow(null);
  let v0=null;
  if(-vy>.35&&spd>.45){const hs=Math.max(.9,Math.min(6.3,spd*2.1));v0=throwVel(vx,-vy,hs,.9+.3*hs)}  // a quick flick: off the way the finger went
  else if(aim)v0=aim;                                                                                 // pulled back: along the dotted line
  if(v0){TY.v.copy(v0);const hs=Math.hypot(v0.x,v0.z);
    if(TOYS[TY.k].roll)TY.w.set(-v0.z,0,v0.x).normalize().multiplyScalar(hs*6);else TY.w.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(6+hs*2.5);
    SND.whoosh();endFace(false);
    if(T.tired>0){if(T.sayT<=0)say('좀 쉴래요')}
    else if(S.hunger<15){if(T.sayT<=0)say('배고파요…')}
    else{FT.st='go';FT.t=0;FT.delay=.3;FT.ap=null;if(Math.random()<.5)say(['잡으러 갈게요!','저기다!','기다려!'][Math.random()*3|0])}}
  else{TY.v.set(0,0,0)}}
function fetched(){tutEvent('play');reqHit('fetch');if(TY.k==='ball')reqHit('fetch_ball');FT.n++;S.plays++;S.mood=cl(S.mood+3);S.bond=cl(S.bond+.6*(1-S.bond/115));S.hunger=cl(S.hunger-.6);puff('h',headPos(),2);SND.happy();T.nod=.5;
  say(['가져왔어요!','또 던져 주세요!','찾았다!','헤헤, 여기요'][Math.random()*4|0]);save();
  if(FT.n>=6+Math.random()*4){FT.n=0;FT.st='';T.tired=18;T.tx=S.lamp?STONE.x:POOL.x;T.tz=S.lamp?STONE.z:POOL.z;T.idle=4;
    setTimeout(()=>{say('헥헥, 좀 쉴래요')},1200)}}
function stepToy(dt){nearRing.material.opacity=0;W.bblob.visible=false;if(!TY.g){aimShow(null);return}
  TY.g.visible=mode==='play';if(mode!=='play'){aimShow(null);return}   // the toy is put away outside play time
  const d=TOYS[TY.k],g=TY.g,p=TY.p,v=TY.v,r=d.r,h=d.h;TY.snd-=dt;
  if(TY.st==='held'){p.lerp(heldTarget(),Math.min(1,dt*18));g.position.copy(p);aimShow(aimNow());
    if(!d.roll){qT.setFromEuler(eT.set(Math.PI/2*.8,0,0));qa.copy(cam.quaternion).multiply(qT);g.quaternion.slerp(qa,Math.min(1,dt*10))}return}
  aimShow(null);
  if(TY.st==='mouth'){const m=mouthPos();if(TY.bl<1){TY.bl=Math.min(1,TY.bl+dt*7);p.lerp(m,TY.bl)}else p.copy(m);g.position.copy(p);qT.setFromEuler(eT.set(0,T.a+d.cy,0));g.quaternion.slerp(qT,Math.min(1,dt*14));v.set(0,0,0);TY.wet=false;return}
  // a toy that settles where the turtle cannot stand level beside it (the corner behind the pot, behind the pouf, on the log)
  // rolls slowly back out towards open floor, so it can always be fetched
  if(TY.st!=='free'||TY.wet){TY.stuck=false;TY.force=0}
  else if(TY.rest>.35||TY.stuck){TY.rc=(TY.rc||0)-dt;if(TY.rc<=0){TY.rc=.25;TY.stuck=!approachPt(mouthL()).ok}}
  if(TY.force>0)TY.force-=dt;
  if(TY.stuck||TY.force>0){if(!TY.sd||(TY.sdT=(TY.sdT||0)-dt)<=0){TY.sdT=.6;TY.sd=freeDir(p.x,p.z)}const k=Math.min(1,dt*4);v.x+=(TY.sd[0]*.4-v.x)*k;v.z+=(TY.sd[1]*.4-v.z)*k}
  // small substeps, so a hard throw cannot pass through a wall, a pot or the turtle
  const n=Math.min(10,Math.max(1,Math.ceil(Math.max(Math.hypot(v.x,v.z),Math.abs(v.y))*dt/.012)));let res=null,ev=0;
  for(let i=0;i<n;i++){res=toyPhys(p,v,d,dt/n,false);ev=Math.max(ev,res.ev)}
  if(ev>.3)hit(ev);
  if(res.wet&&!TY.wet){ring(p.x,p.z,1.3);SND.plunge(.6)}TY.wet=res.wet;
  const hs=Math.hypot(v.x,v.z),ground=res.ground;
  if(d.roll){
    // a ball rolls without slipping on the floor and keeps its spin in the air
    if(ground&&hs>1e-3)TY.w.set(v.z/r,0,-v.x/r).multiplyScalar(TY.wet?.4:1);
    const wl=TY.w.length();if(wl>1e-3){va.copy(TY.w).divideScalar(wl);qa.setFromAxisAngle(va,wl*dt);g.quaternion.premultiply(qa)}}
  else if(!ground&&!TY.wet){const wl=TY.w.length();if(wl>1e-3){va.copy(TY.w).divideScalar(wl);qa.setFromAxisAngle(va,wl*dt);g.quaternion.premultiply(qa)}}
  else{
    // on the floor: a fast slide still tumbles a little, then the toy settles flat
    const wl=TY.w.length();if(wl>.5&&hs>.35){va.copy(TY.w).divideScalar(wl);qa.setFromAxisAngle(va,wl*dt*Math.min(1,hs));g.quaternion.premultiply(qa)}
    TY.w.multiplyScalar(Math.max(0,1-dt*(hs>.35?3:10)));eT.setFromQuaternion(g.quaternion,'YXZ');qT.setFromEuler(eT.set(0,eT.y+hs*dt*3,0));g.quaternion.slerp(qT,Math.min(1,dt*(TY.wet?4:hs>.35?4:10)))}
  g.position.copy(p);TY.rest=hs<.04&&Math.abs(v.y)<.06?TY.rest+dt:0;
  const gg=topAt(p.x,p.z,p.y-h);W.bblob.visible=!TY.wet;W.bblob.scale.setScalar(r/.04);W.bblob.position.set(p.x,gg+.004,p.z);W.bblob.material.opacity=Math.max(0,.85-(p.y-h-gg)*3);
  if(mode==='play'&&toyNear()&&TY.rest>.2){nearRing.position.set(p.x,(TY.wet?WATER:gg)+.005,p.z);nearRing.scale.setScalar(r*2.6+.05);nearRing.material.opacity=.4+.25*Math.sin(tm*4)}}
/* ---- toy physics ----
   the room's real walls, the player's knees at the front, and the furniture a toy can bounce off or land on */
const RB={x0:-2.47,x1:2.47,z0:-2.47,z1:1.0};
const OBC=[{x:-1.95,z:-2.04,r:.2,top:.47,slip:1},{x:2.1,z:-1.7,r:.23,top:.16,dome:1,slip:1},{x:.33,z:-1.98,r:.1,top:.18,slip:1,deco:'flower'},{x:-1.78,z:-1.5,r:.016,top:.75},
  {x:.62,z:-2.42,r:.022,top:.22},{x:.62,z:-2.08,r:.022,top:.22},{x:1.98,z:-2.42,r:.022,top:.22},{x:1.98,z:-2.08,r:.022,top:.22}];   // plant pot, cushion, flower pot, lamp pole, the sideboard's legs
const OBB=[{x0:-.73,x1:.03,z0:-1.93,z1:-1.63,y0:0,y1:.12,deco:'log'},{x0:-1.27,x1:-.23,z0:-2.5,z1:-2.2,y0:0,y1:.4,slip:1},{x0:.54,x1:2.06,z0:-2.5,z1:-2.02,y0:.22,y1:.78,slip:1}];
const obsOn=o=>!o.deco||S.deco[o.deco];
let TOPO=null;   // what the toy is standing on, if it is a piece of furniture
function topAt(x,z,y){let g=gB(x,z);TOPO=null;
  for(const o of OBC){if(!obsOn(o)||o.top>y+.03)continue;const dd=Math.hypot(x-o.x,z-o.z);if(dd<o.r){const t=o.dome?o.top-.04*(dd/o.r)**2:o.top;if(t>g){g=t;TOPO=o}}}
  for(const o of OBB)if(obsOn(o)&&o.y1<=y+.03&&x>o.x0&&x<o.x1&&z>o.z0&&z<o.z1&&o.y1>g){g=o.y1;TOPO=o}
  return g}
// one substep for a loose toy; sim=true is a dry run for the aim preview (no turtle, no side effects)
function toyPhys(p,v,d,dt,sim){const r=d.r,h=d.h;let ev=0,wet=false;
  const dp=Math.hypot(p.x-POOL.x,p.z-POOL.z),inP=dp<.585;
  v.y-=9.8*dt;
  {const s=v.length();if(s>0)v.multiplyScalar(Math.max(0,1-d.drag*s*dt))}            // air drag: the beach ball and the ribbon are light
  if(inP&&p.y<WATER+h*.3){const k=(WATER+h*.3-p.y)/Math.max(.02,h);v.y+=k*70*dt;const dr=Math.min(1,2.2*dt);v.x*=1-dr;v.z*=1-dr;v.y*=1-Math.min(1,5*dt);wet=true}
  const nx=p.x+v.x*dt,nz=p.z+v.z*dt,nd=Math.hypot(nx-POOL.x,nz-POOL.z);
  if(p.y-h<.09&&(dp<.6)!==(nd<.6)){const ux=(p.x-POOL.x)/(dp||1),uz=(p.z-POOL.z)/(dp||1),dot=v.x*ux+v.z*uz;v.x-=(1+d.ew)*dot*ux;v.z-=(1+d.ew)*dot*uz;ev=Math.max(ev,Math.abs(dot))}
  else{const gn=gB(nx,nz);if(gn>p.y-h+.02){const e=.01,gx=(gB(nx+e,nz)-gB(nx-e,nz))/(2*e),gz=(gB(nx,nz+e)-gB(nx,nz-e))/(2*e),l=Math.hypot(gx,gz)||1,ux=-gx/l,uz=-gz/l,dot=v.x*ux+v.z*uz;if(dot<0){v.x-=(1+d.ew)*dot*ux;v.z-=(1+d.ew)*dot*uz;ev=Math.max(ev,-dot)}}else{p.x=nx;p.z=nz}}
  // walls: bounce back (some energy lost, a little rub along the wall)
  const wall=(n)=>{ev=Math.max(ev,Math.abs(n));if(!sim&&!d.roll)TY.w.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(Math.abs(n)*9)};
  if(p.x<RB.x0+r){p.x=RB.x0+r;if(v.x<0){wall(v.x);v.x*=-d.ew;v.z*=.85;v.y*=.95}}
  if(p.x>RB.x1-r){p.x=RB.x1-r;if(v.x>0){wall(v.x);v.x*=-d.ew;v.z*=.85;v.y*=.95}}
  if(p.z<RB.z0+r){p.z=RB.z0+r;if(v.z<0){wall(v.z);v.z*=-d.ew;v.x*=.85;v.y*=.95}}
  if(p.z>RB.z1){p.z=RB.z1;if(v.z>0){ev=Math.max(ev,v.z*.5);v.z*=-.3;v.x*=.8}}
  // round things: the plant pot, the cushion, the flower pot, the lamp pole
  for(const o of OBC){if(!obsOn(o)||p.y-h>=o.top-.01)continue;const dx=p.x-o.x,dz=p.z-o.z,dd=Math.hypot(dx,dz),R=o.r+r;
    if(dd<R&&dd>1e-6){const ux=dx/dd,uz=dz/dd;p.x=o.x+ux*R;p.z=o.z+uz*R;const dot=v.x*ux+v.z*uz;if(dot<0){wall(dot);v.x-=(1+d.ew)*dot*ux;v.z-=(1+d.ew)*dot*uz;v.x*=.9;v.z*=.9}}}
  // boxes: the log, the desk's top (a toy rolls under the desk, between its legs)
  for(const o of OBB){if(!obsOn(o)||p.y+h<=o.y0||p.y-h>=o.y1-.01||p.x<=o.x0-r||p.x>=o.x1+r||p.z<=o.z0-r||p.z>=o.z1+r)continue;
    const pen=[p.x-(o.x0-r),o.x1+r-p.x,p.z-(o.z0-r),o.z1+r-p.z,o.y0>0?p.y+h-o.y0:9],m=Math.min(...pen),i=pen.indexOf(m);
    if(i===0){p.x=o.x0-r;if(v.x>0){wall(v.x);v.x*=-d.ew}}else if(i===1){p.x=o.x1+r;if(v.x<0){wall(v.x);v.x*=-d.ew}}
    else if(i===2){p.z=o.z0-r;if(v.z>0){wall(v.z);v.z*=-d.ew}}else if(i===3){p.z=o.z1+r;if(v.z<0){wall(v.z);v.z*=-d.ew}}
    else{p.y=o.y0-h;if(v.y>0){ev=Math.max(ev,v.y);v.y*=-d.ew}}}
  // the turtle: a toy that flies into it bounces off the shell
  if(!sim){const z=size(),dx=p.x-T.x,dz=p.z-T.z,dd=Math.hypot(dx,dz),R=.15*z+r*.8;
    if(dd<R&&p.y-h<T.y+.13*z&&FT.st!=='pick'&&FT.st!=='line'){const ux=dx/(dd||1),uz=dz/(dd||1);p.x=T.x+ux*R;p.z=T.z+uz*R;const dot=v.x*ux+v.z*uz;
      if(dot<-.8){ev=Math.max(ev,-dot);v.x-=1.4*dot*ux;v.z-=1.4*dot*uz;if(-dot>1.6&&T.sayT<=0){T.nod=.35;say(['앗!','아야!','깜짝이야'][Math.random()*3|0])}}
      else if(dot<.2){v.x+=ux*(.2-dot);v.z+=uz*(.2-dot)}}}
  p.y+=v.y*dt;let ground=false;
  if(!wet){const gg=topAt(p.x,p.z,p.y-h),top=TOPO;
    if(p.y-h<=gg){p.y=gg+h;ground=true;
      if(v.y<-.4-9.8*dt){ev=Math.max(ev,-v.y*.7);const vi=-v.y,h0=Math.hypot(v.x,v.z);v.y*=-d.e;   // a real landing, not one step's worth of gravity on a slow frame
        // the floor's grip during the knock: a ball turns it into spin and runs on, a bone or a ribbon loses most of its glide
        const k=d.roll?1-d.mu*.4:Math.max(0,h0-d.mu*(1+d.e)*vi*.8)/(h0||1);v.x*=k;v.z*=k;
        if(!sim&&!d.roll){const s=Math.hypot(v.x,v.z);TY.w.set(-v.z,(Math.random()-.5)*.6,v.x).normalize().multiplyScalar(s*14+Math.abs(v.y)*6)}}
      else{v.y=0;
        // rolling (the ball) or sliding (the rest): a steady drag that brings the toy to a clean stop
        const hs=Math.hypot(v.x,v.z),rug=rugH(p.x,p.z)>0,dec=d.roll?d.rr*(rug?4:1):d.mu*9.8*(rug?1.5:1);if(hs>0){const k=Math.max(0,hs-dec*dt)/hs;v.x*=k;v.z*=k}
        // nothing stays on the cushion, the plant pot or the desk: it slides off, back to where the turtle can get it
        if(top&&top.slip){if(top.r){const dx=p.x-top.x,dz=p.z-top.z,l=Math.hypot(dx,dz)||1;const a=dx===0&&dz===0?Math.random()*6.3:0;v.x+=(a?Math.cos(a):dx/l)*2.2*dt;v.z+=(a?Math.sin(a):dz/l)*2.2*dt}else v.z+=2.2*dt}}}}
  return{ground,wet,ev}}
/* ---- aiming: hold a toy and pull it back; a dotted line shows where it will fly (bouncing off walls) and where it lands ---- */
const aimDots=[],aimDotTex=canvasTex(32,32,(x)=>{x.fillStyle='rgba(70,45,15,.45)';x.beginPath();x.arc(16,16,14,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(16,16,10,0,7);x.fill()});   // a white dot with a dark rim: seen on the pale rug and the dark floor
for(let i=0;i<34;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:aimDotTex,color:0xfff3c4,transparent:true,depthWrite:false,opacity:.9}));s.scale.setScalar(.03);s.visible=false;s.renderOrder=4;scene.add(s);aimDots.push(s)}
const aimRing=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:ringTex,transparent:true,depthWrite:false,color:0xffd25a}));aimRing.rotation.x=-Math.PI/2;aimRing.renderOrder=4;aimRing.visible=false;scene.add(aimRing);
const AIM={pull:0};
// the throw a pull-back gives: pull down to aim up the room; the further the pull, the harder the throw
function aimNow(){const dx=HT.x-HT.gx,dy=HT.y-HT.gy,l=Math.hypot(dx,dy);if(dy<10||l<22)return null;
  const P=Math.min(1,(l-22)/Math.max(50,(HT.pm||.3*Math.min(innerWidth,innerHeight))-22));AIM.pull=P;return throwVel(-dx,dy,.6+5.7*Math.pow(P,1.15),.9+1.6*P)}
// a direction drawn on the screen (right, up) as a direction on the floor, seen from the camera
function throwVel(sx,sy,hs,vy){cam.getWorldDirection(va);let fx=va.x,fz=va.z;const fl=Math.hypot(fx,fz)||1;fx/=fl;fz/=fl;
  let ax=-fz*sx+fx*sy,az=fx*sx+fz*sy;const l=Math.hypot(ax,az)||1;return V().set(ax/l*hs,vy,az/l*hs)}
function aimPath(p0,v0,d){const p=p0.clone(),v=v0.clone(),pts=[];let land=null;
  for(let i=0;i<300;i++){const r=toyPhys(p,v,d,1/90,true);if(i%3===2)pts.push(p.clone());if((r.ground&&i>4)||r.wet){land=p.clone();land.y-=d.h;break}}
  return{pts,land}}
function aimShow(v0){if(!v0){if(aimRing.visible||aimDots[0].visible){aimRing.visible=false;for(const s of aimDots)s.visible=false}return}
  const d=TOYS[TY.k],A=aimPath(TY.p,v0,d);
  for(let i=0;i<aimDots.length;i++){const s=aimDots[i],q=A.pts[i];s.visible=!!q;if(q){s.position.copy(q);s.material.opacity=.95-.5*i/aimDots.length}}
  aimRing.visible=!!A.land;if(A.land){aimRing.position.set(A.land.x,A.land.y+.006,A.land.z);aimRing.scale.setScalar(.12+d.r*1.5);aimRing.material.opacity=.7+.25*Math.sin(tm*6)}}
// the fetch routine; returns true while it is steering the turtle
function fetchStep(dt,z,sp){const run=sp*1.35,p=TY.p,d=TOYS[TY.k],far=!toyNear();FT.delay-=dt;FT.cool-=dt;
  const face=()=>turnTo(Math.atan2(-(PL.z-T.z),PL.x-T.x),dt);
  if(TY.st==='held'&&FT.st!=='wait'){FT.st='wait';FT.wait=0}
  switch(FT.st){
    case 'go':{if(TY.st!=='free'){FT.st='';return false}
      if(FT.delay>0){turnTo(Math.atan2(-(p.z-T.z),p.x-T.x),dt);return true}
      FT.t+=dt;const L=mouthL(),dd=Math.hypot(p.x-T.x,p.z-T.z),air=!TY.wet&&p.y-d.h>topAt(p.x,p.z,p.y-d.h)+.03,mv=Math.hypot(TY.v.x,TY.v.z);
      // close by and the toy has come to rest: walk to a spot level with it, from where the mouth just reaches it
      let A=null;if(!air&&mv<.6&&dd<L+.6){if(!FT.ap||Math.hypot(FT.ap.tx-p.x,FT.ap.tz-p.z)>.03)FT.ap=approachPt(L);A=FT.ap.ok?FT.ap:null}
      if(A){const r=steer(A.x,A.z,.012,dt,Math.min(run,.45),false);if(r.arr){FT.st='line';FT.t2=0}}
      else if(dd>L+.1)steer(p.x,p.z,L+.02,dt,run,true);
      else if(!air&&mv<.6){FT.st='line';FT.t2=0}
      else turnTo(Math.atan2(-(p.z-T.z),p.x-T.x),dt);
      // no closer for a few seconds: the toy is wedged somewhere awkward, so it rolls out a little and the turtle tries again
      if(FT.t<=dt+1e-6){FT.pb=1e9;FT.pt=0}if(dd<FT.pb-.05){FT.pb=dd;FT.pt=0}else if((FT.pt+=dt)>4&&TY.rest>.3){TY.force=1.2;FT.pt=0;FT.pb=1e9;FT.ap=null}
      if(FT.t>14){FT.st='';T.idle=2;say('못 찾겠어요…');TY.force=1.5}
      return true}
    case 'line':{if(TY.st!=='free'){FT.st='';return false}
      FT.t2+=dt;const L=mouthL(),dd=Math.hypot(p.x-T.x,p.z-T.z);
      if(dd>L+.25||Math.hypot(TY.v.x,TY.v.z)>.6){FT.st='go';return true}
      const df=turnTo(Math.atan2(-(p.z-T.z),p.x-T.x),dt*.8),m=mouthPos(),ex=p.x-m.x,ez=p.z-m.z,c=Math.cos(T.a),sn=Math.sin(T.a),along=ex*c-ez*sn,side=Math.abs(ex*sn+ez*c);
      if(df<.1){if(along>.006){T.want=Math.min(.2,along*4+.04);const st=Math.min(along,T.v*dt);T.x+=c*st;T.z-=sn*st}
        else if(along<-.012){const st=Math.min(-along,.12*dt);T.x-=c*st;T.z+=sn*st;T.bk=.12}   // a little step back
        else if(side<.02&&(TY.wet||p.y-d.h<topAt(p.x,p.z,p.y-d.h)+.012)){FT.st='pick';FT.t=.3}}   // floating, or lying still on the ground
      if(FT.t2>3.5){FT.st='pick';FT.t=.3}
      return true}
    case 'pick':{FT.t-=dt;
      if(FT.t<=.13&&TY.st==='free'){TY.st='mouth';TY.bl=0;TY.w.set(0,0,0);T.chomp=.25;if(d.snd==='squeak')SND.squeak();else SND.chomp()}
      if(FT.t<=0){FT.st=TY.st==='mouth'?'back':'go';FT.t=0}return true}
    case 'back':{if(TY.st!=='mouth'){FT.st='';return false}const D=dropPt(),r=steer(D.x,D.z,.05,dt,run,false);FT.t+=dt;if(r.arr||FT.t>12){FT.st='drop';FT.t=.4}return true}
    case 'drop':{if(TY.st!=='mouth'){FT.st='wait';FT.wait=0;return true}
      if(face()<.15){FT.t-=dt;if(FT.t<=0){TY.st='free';TY.p.copy(mouthPos());TY.v.set(Math.cos(T.a)*.12,.2,-Math.sin(T.a)*.12);FT.st='wait';FT.wait=0;fetched()}}return true}
    case 'wait':{FT.wait+=dt;
      if(TY.st==='free'&&far&&TY.rest>.3){FT.st='go';FT.t=0;FT.delay=.25;return true}
      // like an eager dog: trot over to the player and look up, waiting for the throw
      const D=dropPt();if(FT.wait<25&&Math.hypot(T.x-D.x,T.z-D.z)>.5)steer(D.x,D.z,.3,dt,sp,false);else face();
      if(FT.wait>25){FT.st='';T.idle=3;FT.cool=20}
      return true}
    default:{if(TY.st==='mouth'){FT.st='back';FT.t=0;return true}
      if(TY.st==='free'&&far&&TY.rest>.6){FT.st='go';FT.t=0;FT.delay=.5;return true}
      if(FT.cool<=0&&(TY.st==='held'||TY.st==='free')){FT.st='wait';FT.wait=0;return true}
      return false}}}

/* ---- the scrubbing brush: in bath mode it sits on the shell under your finger and scrubs as you rub ---- */
const SB={g:new THREE.Group(),head:new THREE.Group(),vis:0,p:V(),n:V(0,1,0),tp:V(),tn:V(0,1,0),dist:1,ph:0,press:0,touch:false,have:false,t:V(),b:V(),m:new THREE.Matrix4()};
{const wood=new THREE.MeshStandardMaterial({color:0xc58a52,roughness:.5}),paint=new THREE.MeshStandardMaterial({color:0x4fb3a6,roughness:.42}),bri=new THREE.MeshStandardMaterial({color:0xf5e6c2,roughness:.9});
  const base=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,28),wood);base.scale.set(.046,.012,.027);base.position.y=.028;
  const dome=new THREE.Mesh(new THREE.SphereGeometry(1,28,12,0,Math.PI*2,0,Math.PI/2),paint);dome.scale.set(.046,.017,.027);dome.position.y=.034;
  // the handle rises from the back of the brush, toward the right of the screen
  const hg=new THREE.CylinderGeometry(.0072,.0095,.11,14);hg.translate(0,.055,0);const handle=new THREE.Mesh(hg,wood);handle.position.set(.028,.042,0);handle.rotation.z=-.95;
  const knob=new THREE.Mesh(new THREE.SphereGeometry(.0115,14,10),paint);knob.position.set(.028+Math.sin(.95)*.112,.042+Math.cos(.95)*.112,0);
  // tufts of bristles, tips at y=0, roots in the wooden base
  const tg=new THREE.CylinderGeometry(.0034,.0028,.024,6);tg.translate(0,-.012,0);const tufts=[];
  for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){const x=i*.0092,z=j*.0082+(i&1?.0041:0);if((x/.04)**2+(z/.022)**2<=1)tufts.push([x,z])}
  const br=new THREE.InstancedMesh(tg,bri,tufts.length),m4=new THREE.Matrix4();tufts.forEach(([x,z],k)=>{m4.makeTranslation(x,0,z);br.setMatrixAt(k,m4)});br.position.y=.024;
  SB.br=br;SB.head.add(base,dome,handle,knob,br);for(const o of [base,dome,handle,knob,br])o.castShadow=true;
  SB.g.add(SB.head);SB.g.visible=false;scene.add(SB.g)}
// where the finger is: on the shell (the brush presses on it), or just off it (the brush hovers, following the finger)
function brushTo(ht,moved){
  if(ht){SB.tp.copy(ht.point);SB.tn.copy(ht.face.normal).transformDirection(ht.object.matrixWorld);if(SB.tn.dot(W.ray.ray.direction)>0)SB.tn.negate();SB.dist=ht.distance;SB.touch=true;
    if(!SB.have||SB.vis<.05){SB.p.copy(SB.tp);SB.n.copy(SB.tn)}SB.have=true;SB.ph+=moved*.16}
  else if(SB.have){SB.tp.copy(W.ray.ray.origin).addScaledVector(W.ray.ray.direction,SB.dist-.03);SB.touch=false}}
function stepBrush(dt){const on=mode==='brush'&&!!drag&&SB.have;SB.vis+=((on?1:0)-SB.vis)*Math.min(1,dt*(on?14:9));
  SB.g.visible=SB.vis>.02;if(!SB.g.visible){if(!drag)SB.have=false;return}
  SB.p.lerp(SB.tp,Math.min(1,dt*24));SB.n.lerp(SB.tn,Math.min(1,dt*12)).normalize();SB.press+=((SB.touch&&on?1:0)-SB.press)*Math.min(1,dt*12);
  // bristles along the shell's normal, the handle toward the right of the screen
  SB.t.setFromMatrixColumn(cam.matrixWorld,0);SB.t.addScaledVector(SB.n,-SB.t.dot(SB.n)).normalize();SB.b.crossVectors(SB.t,SB.n);
  SB.m.makeBasis(SB.t,SB.n,SB.b);SB.g.quaternion.setFromRotationMatrix(SB.m);
  const w=Math.sin(SB.ph);SB.head.rotation.y=w*.16;SB.head.position.x=w*.007;SB.br.scale.set(1+.14*SB.press,1-.25*SB.press,1+.14*SB.press);   // pressed: the bristles squash and splay
  const z=size()*.88;SB.g.scale.setScalar(z*(.6+.4*SB.vis));SB.g.position.copy(SB.p).addScaledVector(SB.n,((1-SB.press)*.022-.006*SB.press)*z)}

/* ---------- turtle brain ---------- */
// lamp pole, cushion, plant pot, flower pot (when out), the sideboard's legs: the turtle walks round them
const TOBS=[[-1.78,-1.5,.22],[2.1,-1.7,.38],[-1.95,-2.04,.36],[.33,-1.98,.24,'flower'],[.62,-2.08,.15],[1.98,-2.08,.15],[.62,-2.42,.15],[1.98,-2.42,.15]];
function wander(){const r=Math.random();
  if(S.lamp&&r<.27){T.tx=STONE.x+(Math.random()-.5)*.08;T.tz=STONE.z+(Math.random()-.5)*.08}
  else if(r<.47){const a=Math.random()*6.28,d=Math.random()*.38;T.tx=POOL.x+Math.cos(a)*d;T.tz=POOL.z+Math.sin(a)*d}
  else if(r<.8){const a=T.a+(Math.random()-.5)*3,d=.15+Math.random()*.55;T.tx=Math.max(-1.6,Math.min(1.5,T.x+Math.cos(a)*d));T.tz=Math.max(-1.5,Math.min(.8,T.z-Math.sin(a)*d))} // a little potter close by
  else{T.tx=-1.6+Math.random()*3.1;T.tz=-1.5+Math.random()*2.3}
  FREE.wa=.18+Math.random()*.42;FREE.w1=Math.random()*6.3;FREE.w2=Math.random()*6.3;
  T.idle=Math.random()<.3?2+Math.random()*4:.4+Math.random()*1.6}
// walking-dog pace: speed eases in and out (T.v follows T.want), turns are quick; free>0 lets the line wobble and the pace drift
// a pot, the pouf or a sideboard leg standing in the way: head for a point beside it instead of pushing into it
function detour(tx,tz){const vx=tx-T.x,vz=tz-T.z,L=Math.hypot(vx,vz);if(L<.05)return null;const ux=vx/L,uz=vz/L;let b=null;
  for(const [cx,cz,cr,dk] of TOBS){if(dk&&!S.deco[dk])continue;const R=cr+.05,px=cx-T.x,pz=cz-T.z,t=px*ux+pz*uz,sd=px*uz-pz*ux;
    if(t<-.02||t>L||Math.abs(sd)>=R||Math.hypot(tx-cx,tz-cz)<R)continue;if(!b||t<b.t)b={t,cx,cz,R,sd}}
  if(!b)return null;const k=(b.sd>0?-1:1)*b.R*1.25;return[b.cx+uz*k,b.cz-ux*k]}
function steer(tx,tz,stop,dt,sp,face,free){const dv=detour(tx,tz);if(dv&&Math.hypot(tx-T.x,tz-T.z)>stop+.05){tx=dv[0];tz=dv[1];stop=0;face=false}
  const dx=tx-T.x,dz=tz-T.z,d=Math.hypot(dx,dz);
  if(d<=stop+.004&&!face)return{arr:true,df:0};
  const wob=free?freeWob(FREE,FREE.wt)*free*Math.min(1,(d-stop)/.35):0;
  let df=Math.atan2(-dz,dx)+wob-T.a;df=Math.atan2(Math.sin(df),Math.cos(df));T.a+=Math.sign(df)*Math.min(Math.abs(df),7*dt);if(Math.abs(df)>.05)T.turn=true;
  if(d<=stop+.004)return{arr:true,df};
  T.want=sp*Math.max(0,Math.cos(df))*Math.min(1,(d-stop)/.3+.2)*(free?1+(FREE.pace-1)*free:1);
  const s=Math.min(d-stop,T.v*dt);T.x+=Math.cos(T.a)*s;T.z-=Math.sin(T.a)*s;
  return{arr:false,df}}
function turnTo(a,dt){let df=a-T.a;df=Math.atan2(Math.sin(df),Math.cos(df));T.a+=Math.sign(df)*Math.min(Math.abs(df),6*dt);if(Math.abs(df)>.05)T.turn=true;return Math.abs(df)}
// the way out of a tight spot: of 16 directions, the open one closest to 'towards the middle of the room'
function freeDir(x,z){const cx=-x,cz=-.6-z,cl_=Math.hypot(cx,cz)||1;
  // open: where the turtle could stand next to it; solid: what the toy itself cannot roll through
  const open=(px,pz)=>px>-2.2&&px<2.2&&pz>-2.2&&pz<.85&&!TOBS.some(([ox,oz,r,dk])=>(!dk||S.deco[dk])&&Math.hypot(px-ox,pz-oz)<r+.08)&&!(S.deco.log&&px>-.95&&px<.25&&pz<-1.42);
  const solid=(px,pz)=>px<-2.42||px>2.42||pz<-2.42||pz>.98||TOBS.some(([ox,oz,r,dk])=>(!dk||S.deco[dk])&&Math.hypot(px-ox,pz-oz)<r-.02)||(S.deco.log&&px>-.87&&px<.17&&pz>-1.88&&pz<-1.68);
  let best=null,bs=1e9;
  for(let i=0;i<16;i++){const a=i/16*6.2832,ux=Math.cos(a),uz=Math.sin(a);
    for(let r=.06;r<=1.5;r+=.06){const px=x+ux*r,pz=z+uz*r;if(solid(px,pz))break;if(open(px,pz)){const sc=r-.15*(ux*cx+uz*cz)/cl_;if(sc<bs){bs=sc;best=[ux,uz]}break}}}
  return best||[cx/cl_,cz/cl_]}
// where to stand to pick the toy up: the mouth over it, the feet on the same level (not up on the pool's rim or the stone), clear of walls and furniture
function approachPt(L){const p=TY.p,d=TOYS[TY.k],tg=TY.wet?null:topAt(p.x,p.z,p.y-d.h);let best={ok:false,tx:p.x,tz:p.z},bc=1e9;
  for(let i=0;i<24;i++){const th=i/24*6.2832,c=Math.cos(th),sn=Math.sin(th),x=p.x-c*L,z=p.z+sn*L;
    if(x<-2.3||x>2.3||z<-2.3||z>.95)continue;
    if(TOBS.some(([cx,cz,cr,dk])=>(!dk||S.deco[dk])&&Math.hypot(x-cx,z-cz)<cr))continue;
    if(S.deco.log&&x>-1.0&&x<.3&&z<-1.36)continue;
    if(tg!==null){const h=hAt(x,z),hm=hAt(x+c*L*.5,z-sn*L*.5),hb=hAt(x-c*.1,z+sn*.1);if(Math.abs(h-tg)>.015||Math.abs(hm-tg)>.02||Math.abs(hb-tg)>.02)continue}
    // the nearest such spot, a little in favour of the way the turtle is already facing
    const cost=Math.hypot(x-T.x,z-T.z)+.08*(1-Math.cos(th-T.a));if(cost<bc){bc=cost;best={ok:true,x,z,tx:p.x,tz:p.z}}}
  return best}
function mouthL(){const m=mouthPos();return Math.hypot(m.x-T.x,m.z-T.z)}
function dropFromMouth(){if(TY.st!=='mouth')return;TY.st='free';TY.p.copy(mouthPos());TY.v.set(0,.1,0);FT.st=''}
// the baked sunlight on the floor under the turtle; the cast through the room's ~20k triangles is only made again once the turtle has moved 2 cm (the light follows it smoothly anyway)
const SSN={x:1e9,z:1e9,v:0,o:V(),d:V().set(0,-1,0)};
function sampleSun(){if(Math.abs(T.x-SSN.x)<.02&&Math.abs(T.z-SSN.z)<.02)return SSN.v;SSN.x=T.x;SSN.z=T.z;SSN.v=0;
  const ray=W.ray;ray.set(SSN.o.set(T.x,1,T.z),SSN.d);
  const h=ray.intersectObjects([W.room_floor,W.room_props].filter(Boolean),false)[0];
  if(!h||!h.uv)return 0;const px=sunPix[h.object===W.room_floor?'room_floor':'room_props'];if(!px)return 0;
  const i=Math.min(px.w-1,Math.max(0,Math.floor(h.uv.x*px.w))),j=Math.min(px.h-1,Math.max(0,Math.floor(h.uv.y*px.h))),k=(j*px.w+i)*4;
  return SSN.v=Math.pow(px.d[k+1]/255,2.2)*LM_SCALE}

function step(dt){
  tm+=dt;decay(dt);const z=size();
  stepFood(dt);stepToy(dt);
  for(const p of P){p.s.position.x+=p.vx*dt;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt;p.l-=dt;if(p.k==='c')p.vy-=2*dt;p.s.material.opacity=Math.min(1,p.l*1.5)}
  for(let i=P.length-1;i>=0;i--)if(P[i].l<=0){P[i].s.parent.remove(P[i].s);P[i].s.material.dispose();P.splice(i,1)}
  for(let i=RP.length-1;i>=0;i--){const r=RP[i];r.t+=dt;const k=r.t/1.3;r.m.scale.setScalar((.04+k*.34)*r.s);r.m.material.opacity=.6*(1-k);if(k>=1){scene.remove(r.m);r.m.material.dispose();RP.splice(i,1)}}
  T.busy=Math.max(0,T.busy-dt);T.hideT-=dt;T.nod=Math.max(0,T.nod-dt);T.chomp=Math.max(0,T.chomp-dt);T.lunge=Math.max(0,T.lunge-dt);T.scr=Math.max(0,T.scr-dt*.8);
  T.kick-=dt;T.tired-=dt;T.sayT-=dt;T.cool-=dt;T.blink-=dt;if(T.blink<-.14)T.blink=2+Math.random()*3.5;
  T.hide+=((T.hideT>0?1:0)-T.hide)*Math.min(1,dt*10);
  const wet=inPool(T.x,T.z);if(wet!==T.wasWet){if(wet){SND.plunge(1);ring(T.x,T.z,1.3)}else SND.paddle(0);T.wasWet=wet}
  trickStep(dt);if(POUR.on)pourStep(dt);
  T.want=0;T.turn=false;T.bk=0;const sp=(wet?.7:1)*(.55+S.mood/450)*(S.hunger<15?.6:1)*gSpd(),can=T.busy<=0&&T.hideT<=0;
  if(POUR.on){turnTo(Math.atan2(-(BOWL.z-T.z),BOWL.x-T.x),dt)}   // watching the pellets go into the dish
  else if(FM.on){FM.idle+=dt;
    if(T.handFood){if(FM.arr)handFeedStep(dt)}
    else if(FM.react>0){FM.react-=dt;if(FM.react<=0){say('!');T.nod=.4}}
    else if(can){if(!FM.arr){const r=steer(FM.tx,FM.tz,.02,dt,sp*1.1,false);if(r.arr||FM.idle>9){FM.arr=true;FM.idle=0;FM.tx=T.x;FM.tz=T.z;trst();if(!Object.keys(S.voice.tr).length&&!FM.q)hush('가까이 왔어요! 밀거나 톡톡 치거나 원을 그려 보세요. 방법은 훈련 수첩에 있어요.')}}
      else{turnTo(Math.atan2(-FM.dz,FM.dx),dt);if(FM.q){const k=FM.q;FM.q=null;voiceTrick(k,S.voice.tr[k]?S.voice.tr[k].w[0]:'')}}}
    if(FM.arr&&FM.idle>(S.tut&&/^tr[23]$/.test(S.tut.st)?30:FMWAIT)&&!T.trick&&!T.pose&&!T.handFood&&!TR.on&&VC.st==='idle'&&!VC.typed&&!TU.open&&T.busy<=0){endFace(true);goPlay()}
    else if(FM.idle>75)endFace(true)}
  else{let tgt=null;
    if(F.length&&S.hunger<96)tgt=F.reduce((a,f)=>Math.hypot(f.x-T.x,f.z-T.z)<Math.hypot(a.x-T.x,a.z-T.z)?f:a);
    else if(F.length&&T.cool<=0){say('배불러요');T.cool=6}
    const fetch=mode==='play'&&TY.g&&T.tired<=0&&S.hunger>=15&&!(tgt&&S.hunger<70);
    if(can){
      if(tgt&&!(fetch&&FT.st)){const r=steer(tgt.x,tgt.z,.2*z,dt,sp,true);if(r.arr&&tgt.land&&Math.abs(r.df)<.35)bite(tgt)}
      else if(mode==='brush'){const r=steer(POOL.x-.04,POOL.z+.1,.05,dt,sp*1.15,false);if(r.arr)turnTo(Math.atan2(-(cam.position.z-T.z),cam.position.x-T.x)+.9,dt)}   // bath time: into the pool, side on to the viewer
      else if(fetch&&fetchStep(dt,z,sp)){}
      else if(T.face>0){T.face-=dt;turnTo(Math.atan2(-(cam.position.z-T.z),cam.position.x-T.x),dt)}
      else if(FREE.halt>0){FREE.halt-=dt;if(FREE.micro==='turn')turnTo(FREE.ta,dt);if(FREE.halt<=0)FREE.micro=''}
      else{const r=steer(T.tx,T.tz,.03,dt,sp,false,1);if(r.arr){T.idle-=dt*(S.mood<30?.5:1);if(T.idle<=0)wander()}
        else if(T.v>.12&&Math.random()<dt*.17){FREE.halt=.6+Math.random()*1.7;FREE.micro=['sniff','sniff','look','look','scratch','turn'][Math.random()*6|0];FREE.ta=T.a+(Math.random()<.5?-1:1)*(.5+Math.random()*.9);
          if(FREE.micro==='sniff'&&Math.random()<.35)say(['킁킁','킁킁킁','뭐지?'][Math.random()*3|0])}}}}
  if(FREE.micro&&(FM.on||F.length||FT.st||!can))FREE.halt=0,FREE.micro='';
  FREE.wt+=dt;freePace(FREE,dt);
  FREE.glT-=dt;if(FREE.glT<=0){FREE.glT=1.2+Math.random()*3;FREE.gl=Math.random()<.45?(Math.random()-.5)*1.1:0}
  // a toy in the mouth is dropped as soon as the turtle stops fetching (called, fed, tired, other mode)
  if(TY.st==='mouth'&&(FM.on||mode!=='play'||T.tired>0||!(FT.st==='back'||FT.st==='drop'||FT.st==='pick')))dropFromMouth();
  T.v+=(T.want-T.v)*Math.min(1,dt*(T.want>T.v?5:10));if(T.v<.003)T.v=0;
  const mv=T.v>.04||T.turn||T.bk>0;
  T.x=Math.max(-2.3,Math.min(2.3,T.x));T.z=Math.max(-2.3,Math.min(.95,T.z));
  for(const [cx,cz,cr,dk] of TOBS)if(!dk||S.deco[dk]){const dx=T.x-cx,dz=T.z-cz,d=Math.hypot(dx,dz);if(d<cr&&d>1e-6){T.x=cx+dx/d*cr;T.z=cz+dz/d*cr}}
  if(S.deco.log&&T.x>-.87&&T.x<.17&&T.z>-2.07&&T.z<-1.49){const m=Math.min(T.x+.87,.17-T.x,T.z+2.07,-1.49-T.z);if(m===T.x+.87)T.x=-.87;else if(m===.17-T.x)T.x=.17;else if(m===T.z+2.07)T.z=-2.07;else T.z=-1.49}
  T.mv=mv;T.ph+=dt*(T.v>.04?(wet?6+T.v*8:8+T.v*14):T.turn?9:(wet?2.2:0));
  T.cyc+=dt*(T.v>.04?gaitHz(T.v,z):T.bk>0?-gaitHz(T.bk,z):T.turn?2.4:0);T.gk+=((mv&&!wet?1:0)-T.gk)*Math.min(1,dt*(mv?10:6));
  if(wet&&T.v>.1&&(T.rt-=dt)<0){T.rt=.3;T.pad=(T.pad||0)+1;SND.paddle(T.pad)}
  { // the belly is a plane resting on what is under the turtle: sloped from end to end and side to side, and no lower than any point sampled beneath it
    const c=Math.cos(T.a),sn=Math.sin(T.a),f=.19*z,b=.17*z,w=.11*z,H=(d,l)=>hAt(T.x+c*d+sn*l,T.z-sn*d+c*l),hF=H(f,0),hB=H(-b,0),hL=H(0,w),hR=H(0,-w);
    const sp=Math.max(-.6,Math.min(.6,(hF-hB)/(f+b))),sr=Math.max(-.6,Math.min(.6,(hL-hR)/(2*w)));
    const gy=Math.max(H(0,0),hF-sp*f,H(f*.5,0)-sp*f*.5,H(-b*.5,0)+sp*b*.5,hL-sr*w,hR+sr*w,H(f*.5,w*.8)-sp*f*.5-sr*w*.8,H(f*.5,-w*.8)-sp*f*.5+sr*w*.8,H(-b*.5,w*.8)+sp*b*.5-sr*w*.8,H(-b*.5,-w*.8)+sp*b*.5+sr*w*.8),k=Math.min(1,dt*9);
    T.y+=(gy-T.y)*Math.min(1,dt*10);T.pit+=(Math.atan(sp)-T.pit)*k;T.rol+=(-Math.atan(sr)-T.rol)*k}
  if(S.lamp&&Math.hypot(T.x-STONE.x,T.z-STONE.z)<.16&&!mv){S.mood=cl(S.mood+dt*.9);T.bask+=dt;if(T.bask>7){T.bask=0;say('따뜻해요~');puff('s',headPos(),3)}}
  if(wet)S.clean=cl(S.clean+dt*.06);
  T.needT-=dt;if(T.needT<=0){T.needT=14;const w=needWord();if(w&&T.sayT<=0&&T.hideT<=0&&!FM.on)say(w)}
}
// held poses and tricks take over the turtle's pose (it rolls about its own long axis and pitches about its width: rotation order YXZ)
// however it is turned, it is lifted so that the lowest point of its shell rests on the floor
const HULL=[[.19,0,0],[-.16,0,0],[0,0,.16],[0,0,-.16],[.13,0,.12],[.13,0,-.12],[-.13,0,.12],[-.13,0,-.12],[.17,.05,0],[-.145,.05,0],[0,.05,.155],[0,.05,-.155],[.12,.05,.11],[.12,.05,-.11],[-.12,.05,.11],[-.12,.05,-.11],[.1,.115,0],[-.1,.115,0],[0,.115,.09],[0,.115,-.09],[0,.14,0]].map(p=>new THREE.Vector3(p[0],p[1],p[2]));
const TQ=new THREE.Quaternion(),TQ2=new THREE.Quaternion(),TE=new THREE.Euler(0,0,0,'YXZ'),YUP=new THREE.Vector3(0,1,0),HV=new THREE.Vector3();
function hullLift(q){let m=1e9;for(const p of HULL){const y=HV.copy(p).applyQuaternion(q).y;if(y<m)m=y}return Math.max(0,.001-m-(W.body?W.body.position.y-W.bodyY:0))}   // the body may sit lower than at rest (lying flat)
function trickPose(z){const q=T.trick,R=W.turtle.rotation,H=W.head;if(R.order!=='YXZ')R.order='YXZ';H.rotation.x=0;
  const wd=sm01(T.pw.down),wf=sm01(T.pw.flip),ws=sm01(T.pw.stand);
  if(!q&&!wd&&!wf&&!ws){R.x=T.rol;R.z=T.pit;return}
  const L=W.legs,sd=j=>LSIDE[j],sm=(e0,e1,x)=>sm01((x-e0)/(e1-e0)),leg=(j,lift,swing,w)=>{const l=L[j];if(l){l.rotation.x+=(-sd(j)*lift-l.rotation.x)*w;l.rotation.y+=(sd(j)*swing-l.rotation.y)*w;l.rotation.z*=1-w}},eyes=k=>W.eyes.forEach(x=>{if(x)x.scale.y=Math.min(x.scale.y,k)});
  let roll=0,pit=0,yaw=0,y=0,fwd=0;
  if(wd){W.body.position.y-=.011*wd;W.body.rotation.x*=1-wd;for(let j=0;j<4;j++)leg(j,.55,j<2?.75:-.75,wd);
    H.rotation.z+=(-.3-H.rotation.z)*wd;H.rotation.y*=1-wd*.7;H.position.x+=.012*wd;H.position.y-=.012*wd;eyes(1-.45*wd)}
  if(wf){roll+=T.fdir*Math.PI*wf;y+=Math.sin(Math.PI*T.pw.flip)*.03*z;for(let j=0;j<4;j++)leg(j,.25+.2*Math.sin(tm*5+j),Math.sin(tm*7+j*1.9)*.4,wf);
    H.rotation.y+=Math.sin(tm*2.6)*.4*wf;H.rotation.z+=.25*wf}
  if(ws){pit+=1.2*ws;fwd+=.058*ws;roll+=Math.sin(tm*2.2)*.035*ws;for(let j=0;j<4;j++)leg(j,j<2?-.35+Math.sin(tm*3+j*3)*.08:.1,j<2?-.25:-1.15,ws);
    H.rotation.z-=.95*ws;H.rotation.y*=1-ws*.5}
  if(q){const a=Math.min(1,q.t/q.dur),t=q.t,env=(i,o)=>sm(0,i,a)*(1-sm(o,1,a));
    if(q.k==='paw'){const e=env(.18,.82),j=q.side?0:1;leg(j,1.5+Math.sin(t*9)*.16,.12+Math.sin(t*9)*.2,e);if(!ws)leg(1-j,-.22,.1,e*(1-wd));roll+=sd(j)*.06*e*(1-ws);pit+=.08*e*(1-ws);H.rotation.z+=.3*e*(1-ws);H.rotation.y+=-sd(j)*.18*e}
    else if(q.k==='spin'){const u=sm(.06,.9,a);yaw=q.dir*Math.PI*2*u;y+=Math.sin(Math.PI*sm(.8,1,a))*.03*z;gaitLegs(L,t*3.4,.55,.45,env(.08,.9),.1,.5);roll+=-q.dir*.1*Math.sin(Math.PI*u)}
    else if(q.k==='shake'){const e=env(.12,.88),w=Math.sin(t*10.5);H.rotation.y=w*.8*e+H.rotation.y*(1-e);yaw=-w*.05*e;eyes(1-.7*e)}
    else if(q.k==='hstand'){const uA=sm(0,.2,a),uB=sm(.56,.86,a),on=uA*(1-uB),tk=Math.sin(Math.PI*uB);
      pit+=-1.6*uA-(Math.PI*2-1.6)*uB+on*Math.sin(t*6)*.06;roll+=on*Math.sin(t*4.3)*.05;y+=(Math.sin(Math.PI*sm(.86,1,a))*.012+.024*on)*z;fwd-=.05*on;
      for(const j of [0,1])leg(j,-.1,1.15,on);for(const j of [2,3])leg(j,.35+.25*Math.sin(t*9+j),-.2+Math.sin(t*8+j*2)*.45,on);
      H.rotation.z+=(1-H.rotation.z)*on-.5*tk;H.rotation.y*=1-Math.max(on,tk);H.position.x-=.02*on;if(tk>.2)eyes(1-.8*tk)}
    else if(q.k==='wmill'){const u=sm(.04,.96,a),e=env(.1,.9);yaw=q.dir*Math.PI*4*u;for(let j=0;j<4;j++)leg(j,.05,j<2?.35:-.35,e);roll+=Math.sin(t*9)*.05*e;H.rotation.y*=1-e;H.rotation.z+=.15*e}
    else if(q.k==='dance'){const e=env(.1,.9),b=t*7.5;roll+=Math.sin(b)*.2*e;yaw=Math.sin(b*.5)*.32*e;y+=Math.abs(Math.sin(b))*.012*z*e;leg(0,-.35+Math.sin(b)*.7,-.25,e);leg(1,-.35-Math.sin(b)*.7,-.25,e);H.rotation.x=-Math.sin(b)*.22*e;H.rotation.y+=Math.sin(b*.5)*.3*e}
    else if(q.k==='fail'){const e=env(.2,.8),o=q.of;if(o==='hstand'){pit-=.45*e*Math.abs(Math.sin(t*5.5));roll+=Math.sin(t*19)*.05*e}else if(o==='wmill')yaw=Math.sin(t*9)*.4*e;else if(o==='roll'){yaw=Math.sin(t*15)*.22*e;y+=Math.abs(Math.sin(t*9))*.012*z*e}else{roll+=Math.sin(t*10)*.14*e;pit-=.25*e*sm(.3,.6,a)}
      H.rotation.y+=Math.sin(t*14)*.25*e}
    else if(q.k==='roll'){W.turtle.quaternion.copy(q.rq).multiply(TQ2.setFromAxisAngle(YUP,T.a));W.turtle.position.y=T.y+hullLift(W.turtle.quaternion)*z;return}}
  TQ.setFromEuler(TE.set(roll,0,pit,'YXZ'));
  R.set(roll+T.rol,T.a+yaw,pit+T.pit);W.turtle.position.y=T.y+y+hullLift(TQ)*z;
  if(fwd){W.turtle.position.x+=Math.cos(T.a)*fwd*z;W.turtle.position.z-=Math.sin(T.a)*fwd*z}}   // standing up or on its hands, it stays over the spot where it was lying
/* --- floor contact: the shell's real outline lifts the whole turtle; a head or a leg that would dip into the floor is squashed against it instead --- */
const FL={ok:false,parts:[],inv:new THREE.Matrix4(),v:new THREE.Vector3(),o:new THREE.Vector3(),r:[0,0,0,0]};
function floorInit(){if(FL.ok||!W.turtle||!W.head)return;FL.ok=true;
  const fib=n=>{const d=[],g=(1+Math.sqrt(5))/2;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2*Math.PI/g;d.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r))}return d};
  // the outermost points of some meshes, in the space of `root`: the vertex furthest out in each of n directions
  const sup=(root,meshes,n)=>{W.turtle.updateWorldMatrix(true,true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),pts=[],m4=new THREE.Matrix4(),out=[];
    for(const m of meshes){const P=m.geometry.attributes.position;m4.multiplyMatrices(inv,m.matrixWorld);for(let i=0;i<P.count;i++)pts.push(new THREE.Vector3().fromBufferAttribute(P,i).applyMatrix4(m4))}
    for(const d of fib(n)){let b=null,bd=-1e9;for(const q of pts){const t=q.dot(d);if(t>bd){bd=t;b=q}}if(b&&!out.includes(b))out.push(b)}return out};
  const meshes=o=>{const a=[];o.traverse(c=>{if(c.isMesh&&c.geometry&&c.geometry.attributes.position)a.push(c)});return a};
  const hull=sup(W.turtle,W.hitBody,420);if(hull.length>20){HULL.length=0;HULL.push(...hull)}
  FL.parts.push({o:W.head,pts:sup(W.head,meshes(W.head),220),undo:[0,0,1],u:[0,0,0]});
  for(const l of W.legs)if(l)FL.parts.push({o:l,pts:sup(l,meshes(l),110),undo:[1,0,1],u:[0,0,0]});
  if(W.tail)FL.parts.push({o:W.tail,pts:sup(W.tail,meshes(W.tail),30),undo:[1,1,1],u:[0,0,0]})}
// what the last frame moved and the pose code does not reset by itself
function floorUndo(){for(const P of FL.parts){const u=P.u;if(u[0]||u[1]||u[2]){P.o.position.x-=u[0];P.o.position.y-=u[1];P.o.position.z-=u[2];u[0]=u[1]=u[2]=0}}}
// how far the part's lowest point is above the floor under it (the floor is not level at the rug's edge or on the stone), and the part's height
function floorLow(P){const e=P.o.matrixWorld.elements,r=FL.r;let cl=1e9,mn=1e9,mx=-1e9;for(const q of P.pts){const y=e[1]*q.x+e[5]*q.y+e[9]*q.z+e[13];if(y>mx)mx=y;if(y<mn)mn=y;const c=y-hAt(e[0]*q.x+e[4]*q.y+e[8]*q.z+e[12],e[2]*q.x+e[6]*q.y+e[10]*q.z+e[14]);if(c<cl)cl=c}r[0]=cl;r[1]=mx-mn;return r}
function floorFit(z){if(!FL.ok)return;W.turtle.updateMatrixWorld(true);
  for(const P of FL.parts){const o=P.o;let r=floorLow(P),d=.0012-r[0];if(d<=.0015*z)continue;
    const e=o.matrixWorld.elements;let ax=0,best=-1;for(let i=0;i<3;i++){const k=Math.abs(e[i*4+1])/(Math.hypot(e[i*4],e[i*4+1],e[i*4+2])||1);if(k>best){best=k;ax=i}}
    const sq=Math.max(.5,1-d/Math.max(1e-4,r[1])),wide=Math.min(1.22,1/Math.sqrt(sq));for(let i=0;i<3;i++)o.scale.setComponent(i,o.scale.getComponent(i)*(i===ax?sq:wide));
    o.updateMatrix();o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix);r=floorLow(P);d=.0012-r[0];
    if(d>0){d=Math.min(d,.07*z);FL.inv.copy(o.parent.matrixWorld).invert();const v=FL.v.set(0,d,0).applyMatrix4(FL.inv).sub(FL.o.set(0,0,0).applyMatrix4(FL.inv));o.position.add(v);P.u[0]=v.x*P.undo[0];P.u[1]=v.y*P.undo[1];P.u[2]=v.z*P.undo[2]}}}
const camPos=V(),camLook=V(),tmp=V();
function roomLight(dt){
  const on=S.lamp;for(const m of roomMats){m.uniforms.lampK.value+=((on?1:0)-m.uniforms.lampK.value)*Math.min(1,dt*6);m.uniforms.dayK.value=DN.k}
  spot.intensity=on?.72*roomMats[0].uniforms.lampK.value:0;const ssh=on&&QLV[QS.lv].spot>0;if(spot.castShadow!==ssh)spot.castShadow=ssh;
  W.bulbM.color.setHex(on?0xfff0c8:0x6e6a62);
  sunK+=(Math.PI*sampleSun()/SUN_COS-sunK)*Math.min(1,dt*4);sun.intensity=sunK*DN.k;
}
function draw(dt){
  const z=size(),h=T.hide,wet=inPool(T.x,T.z);floorUndo();
  W.turtle.position.set(T.x,T.y,T.z);W.turtle.rotation.y=T.a;W.turtle.scale.setScalar(z);
  const C2=T.cyc*Math.PI*2,stp=T.gk*Math.min(1,T.v/.25+(T.turn?.5:0));
  W.body.position.y=W.bodyY+(wet?Math.sin(tm*2)*.004:Math.abs(Math.sin(C2))*.0035*stp);W.body.rotation.z=wet?.05+Math.sin(tm*1.6)*.02:0;W.body.rotation.x=T.scr*Math.sin(tm*8)*.03+(wet?0:Math.sin(C2)*.045*stp);
  const amp=T.mv?(wet?.75:.5):(wet?.3:0);
  if(wet)W.legs.forEach((l,i)=>{const ph=(i===0||i===3)?0:Math.PI;l.rotation.set(0,Math.sin(T.ph+ph)*.35*(1-h),Math.sin(T.ph+ph)*amp*(1-h))});
  else{gaitLegs(W.legs,T.cyc,T.v>.04?gaitAmp(T.v):T.bk>0?gaitAmp(T.bk):.2,.4,T.gk*(1-h),.14,gaitDuty(T.v));
    if(FREE.micro==='scratch'&&W.legs[2]){W.legs[2].rotation.y=-.5+Math.sin(tm*26)*.45;W.legs[2].rotation.x=.35}}
  W.legs.forEach((l,i)=>{l.scale.setScalar(1-h*.55);l.position.y=W.legY[i]+h*.012});
  {const m=FREE.micro;FREE.hz+=((m==='sniff'?-.3+Math.sin(tm*19)*.06:m==='look'?.16:0)-FREE.hz)*Math.min(1,dt*8);
   FREE.hy+=((m==='look'?Math.sin(tm*2.2)*.55:!T.mv&&!FM.on&&FT.st!=='line'&&FT.st!=='pick'?FREE.gl:0)-FREE.hy)*Math.min(1,dt*4)}
  const lg=T.lunge>0?Math.sin((1-T.lunge/.3)*Math.PI)*.028:0;
  W.head.position.x=W.headX-h*.1+lg+T.scr*.014;W.head.position.y=W.headY;W.head.scale.setScalar((1-h*.3)*gst().head);
  T.dip+=((FT.st==='pick'||(FT.st==='drop'&&FT.t<.35)?1:FT.st==='line'?.4:0)-T.dip)*Math.min(1,dt*12);const waitUp=mode==='play'&&FT.st==='wait'&&!FM.on?.18:0;
  const look=FM.on&&FM.arr&&!T.handFood;FM.lx+=((look?FM.tlx:0)-FM.lx)*Math.min(1,dt*5);FM.ly+=((look?FM.tly:0)-FM.ly)*Math.min(1,dt*5);
  W.head.rotation.z=FREE.hz+(T.mv?Math.sin(C2*2)*.035:Math.sin(tm*1.7)*.06*(look?.3:1))+(T.nod>0?Math.sin(T.nod*16)*.22:0)+(T.chomp>0?-Math.abs(Math.sin(T.chomp*20))*.12:0)+FM.ly*.35+T.scr*.2+(look?.2:0)-T.dip*.42+waitUp+(TY.st==='mouth'?.06:0);
  W.head.rotation.y=(T.mv||look||FM.on||FREE.micro||FT.st==='line'||FT.st==='pick'?0:Math.sin(tm*.6)*.25)+FM.lx*.6+FREE.hy;
  if(W.tail)W.tail.scale.setScalar(1-h*.7);
  W.eyes.forEach(e=>{if(e)e.scale.y=T.blink<0?.12:1-.62*T.scr});
  if(W.mouth)W.mouth.scale.y=TY.st==='mouth'?1.9:T.chomp>0&&Math.sin(T.chomp*22)>0?2.2:1;
  trickPose(z);floorFit(z);
  W.blob.position.set(T.x,hAt(T.x,T.z)+.003,T.z);W.blob.rotation.z=T.a;W.blob.scale.setScalar(z);W.blob.material.opacity=wet?.25:1;
  for(const k in DECO)if(W.deco[k])W.deco[k].visible=S.deco[k];
  greenDraw();
  ripple.offset.set(tm*.012,tm*.008);roomLiveDraw();
  roomLight(dt);
  if(POUR.on){const por=cam.aspect<1;camLook.lerp(tmp.set(BOWL.x-.04,.09,BOWL.z),Math.min(1,dt*5));camPos.set(BOWL.x-(por?.2:.42),por?.52:.38,BOWL.z+(por?1:.72))}
  else if(FM.on&&!FM.wide){const k=(cam.aspect<1?1.3:1)*z;
    if(!FM.arr){camLook.lerp(tmp.set(T.x,T.y+.06,T.z),Math.min(1,dt*3));camPos.set(FM.tx+FM.dx*.85*k,T.y+.3*k,FM.tz+FM.dz*.85*k)}
    else{const st=sm01(T.tall||0);camLook.lerp(tmp.set(T.x+FM.dx*.07*z,T.y+(.05+.15*st)*z,T.z+FM.dz*.07*z),Math.min(1,dt*3));camPos.set(FM.tx+FM.dx*.7*k*(1+.36*st),T.y+(.22+.09*st)*k,FM.tz+FM.dz*.7*k*(1+.36*st))}}
  else if(mode==='play'&&camMode==='close'&&TY.g){const por=cam.aspect<1;camPos.set(PL.x,por?.78:.6,PL.z+(por?.5:.3));
    // frame what matters, most important first: the loose toy, the turtle, then the player's reach (where a returned toy lands)
    const D=dropPt(),pts=[];if(TY.st==='free')pts.push([TY.p.x,TY.p.y,TY.p.z]);pts.push([T.x,T.y+.05,T.z]);pts.push([D.x,.02,D.z]);
    const vf=cam.fov/2*Math.PI/180,hf=Math.atan(Math.tan(vf)*cam.aspect),mb=.17,mt=.08,mh=.07;let y0,y1,p0,p1;
    for(const [x,y,z] of pts){const dx=x-camPos.x,dz=z-camPos.z,ya=Math.atan2(dx,-dz),pa=Math.atan2(y-camPos.y,Math.hypot(dx,dz));
      if(y0===undefined){y0=y1=ya;p0=p1=pa;continue}
      const a0=Math.min(y0,ya),a1=Math.max(y1,ya),b0=Math.min(p0,pa),b1=Math.max(p1,pa);
      if(a1-a0<=2*(hf-mh)&&b1-b0<=2*vf-mb-mt){y0=a0;y1=a1;p0=b0;p1=b1}}
    const ya=(y0+y1)/2,pa=(p0+p1)/2+(mb-mt)/2;
    camLook.lerp(tmp.set(camPos.x+Math.sin(ya)*Math.cos(pa),camPos.y+Math.sin(pa),camPos.z-Math.cos(ya)*Math.cos(pa)),Math.min(1,dt*3))}
  else if(camMode==='close'){const k=Math.max(1,Math.pow(.8/cam.aspect,cam.aspect<1.2?.35:1))*(.75+.25*z);
    tmp.set(T.x,T.y+.06,T.z);camLook.lerp(tmp,Math.min(1,dt*4.5));
    camPos.set(Math.max(-2.2,Math.min(2.2,camLook.x+.28*k)),camLook.y+.26*k,Math.min(1.95,camLook.z+.95*k))}
  else if(cam.aspect<1){if(!FM.on)camLook.lerp(tmp.set(T.x*.4,0,-.6),Math.min(1,dt*2));camPos.set(camLook.x*.5,2.1,1.9)}
  else{const k=Math.max(1,1.1/cam.aspect);if(!FM.on)camLook.lerp(tmp.set(T.x*.25+.22,.25,-.55),Math.min(1,dt*2));camPos.set(camLook.x*.5,.25+1.05*k,-.55+2.75*k)}
  if(ZM!==1){tmp.subVectors(camPos,camLook).divideScalar(ZM);camPos.copy(camLook).add(tmp);camPos.x=Math.max(-2.25,Math.min(2.25,camPos.x));camPos.y=Math.max(.06,Math.min(2.4,camPos.y));camPos.z=Math.max(-1.9,Math.min(2.02,camPos.z))}
  panStep(dt);cam.position.lerp(tmp.set(camPos.x+PAN.x,camPos.y,camPos.z+PAN.z),Math.min(1,dt*(look?9:3.5)));cam.lookAt(tmp.set(camLook.x+PAN.x,camLook.y,camLook.z+PAN.z));
  stepBrush(dt);ren.render(scene,cam);
  const b=$('bub');if(T.sayT>0){const p=headPos();p.y+=.11*z;p.project(cam);let bx=(p.x+1)/2*stage.clientWidth,by=(1-p.y)/2*stage.clientHeight;if(by<64){const sw=stage.clientWidth,o=Math.min(sw*.26,150);bx+=bx+o<sw-70?o:-o;by+=34}b.style.left=bx.toFixed(0)+'px';b.style.top=Math.max(64,by).toFixed(0)+'px';b.classList.add('on')}else b.classList.remove('on');
  const hd=$('hand');if(T.handFood){const p=T.handFood.m.position.clone().project(cam);hd.style.left=((p.x+1)/2*stage.clientWidth).toFixed(0)+'px';hd.style.top=((1-p.y)/2*stage.clientHeight+6).toFixed(0)+'px';hd.removeAttribute('hidden')}else if(!drag)hd.setAttribute('hidden','');
}

/* ---------- HUD ---------- */
function ui(){tutTick();stageUI();growUI();
  for(const[k]of ST){const v=Math.round(S[k]);$('v-'+k).textContent=v;$('b-'+k).style.width=v+'%';const gg=$('g-'+k);if(gg){gg.style.setProperty('--v',v);gg.classList.toggle('low',v<25)}}
  $('coin').textContent=S.coins;$('nmt').textContent=S.name||'이름 없음';$('snm').textContent=NM();$('needt').textContent=need();
  $('day').textContent=(Math.floor((now()-S.born)/864e5)+1)+'일째';$('len').textContent=(size()*30).toFixed(1)+'cm';$('wins').textContent=S.wins+'회';$('plays').textContent=S.plays+'번';$('walks').textContent=S.walks+'번';
  for(const k in FOODS)$('c-'+k).textContent=S.food[k];
  $('lampb').setAttribute('aria-pressed',S.lamp);$('sndb').setAttribute('aria-pressed',S.snd);
  $('trick').textContent=(vName()?`말하기 버튼을 누르고 이름을 부르면 ${jo(NM(),'이','가')} 화면 앞으로 다가와요. 다가오면 손으로 동작을 시켜요. 동작을 하면 훈련 버튼이 뜨고, 누른 뒤 붙일 말을 한 번 말해요. 동작은 훈련 수첩에 있어요.`:`말하기 버튼을 누르고 이름을 불러 주세요. ${VN}번 부르면 ${jo(NM(),'이','가')} 자기 이름을 알아들어요.`)+(S.bond>=30?' 쓰다듬기 상태에서 바닥을 누르면 그쪽으로 와요.':' 친밀도가 30이 되면 바닥을 눌러 원하는 곳으로 부를 수도 있어요.');vList();
}
// a tray on the same bottom row as the buttons (wide, short screens) slides into the free space between them and the date
function trayFit(){}
addEventListener('resize',trayFit);
function closeFan(){$('fan').hidden=true;$('menu').setAttribute('aria-expanded','false');$('menu').setAttribute('aria-label','메뉴 열기')}
function setMode(m,quiet){mode=m;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));document.body.className='mode-'+m;$('tray').hidden=m!=='feed';$('ttray').hidden=m!=='play';$('micon').setAttribute('href','#i-'+m);closeFan();trayFit();if(m==='brush')endFace(false);
  if(m!=='play'){if(TY.st==='held'){TY.st='free';TY.v.set(0,0,0);handAt(0,0,false)}dropFromMouth();FT.st=''}
  if(m==='play'&&ready){endFace(false);PL.x=Math.max(-1.2,Math.min(1.2,T.x));FT.st='';FT.cool=0;if(!TY.g)spawnToy('ball')}if(!quiet){const tk=FM.on&&m==='feed'?'hand':m;if(!S.tip[tk]){S.tip[tk]=1;note(tk==='hand'?'화면을 누르면 손에 든 먹이를 입 앞에 내밀어요.':HINT[m])}}}
function clock(){const d=new Date(),h=d.getHours();$('ampm').textContent=h<12?'오전':'오후';$('time').textContent=`${(h%12)||12}:${String(d.getMinutes()).padStart(2,'0')}`;$('tod').setAttribute('href',dnNow()>.5?'#i-sun':'#i-moon');$('date').textContent=$('date2').textContent=`${d.getMonth()+1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}`}
function setFood(k){sel=k;document.querySelectorAll('[data-food]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.food===k))}
function show(id){closeFan();$('ov-'+id).classList.add('on')}
function closeAll(){document.querySelectorAll('.ov').forEach(o=>o.classList.remove('on'))}

/* ---------- swimming race ---------- */
const LANES=[.63,.21,-.21,-.63],RW=1.68;
const RC={on:false,phase:'',t:0,tr:0,ci:0,cup:null,rs:[],last:-9,stam:100,combo:0,bi:-1,ck:-1,endT:0,fx:[],look:new THREE.Vector3()};
let RS=null;
function buildRaceSimple(){
  const s=new THREE.Scene();
  const skyT=canvasTex(2,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#62b2ea');g.addColorStop(.62,'#cfe9f6');g.addColorStop(1,'#eef5e6');x.fillStyle=g;x.fillRect(0,0,w,h)});skyT.encoding=THREE.sRGBEncoding;s.background=skyT;
  s.userData.sky=.75;s.fog=new THREE.Fog(0xd5ebf3,9,28);s.environment=scene.environment;
  s.add(new THREE.HemisphereLight(0xe6f4ff,0x5d8a43,1.4));
  const sl=new THREE.DirectionalLight(0xfff0d6,3.1);sl.castShadow=true;qLight(sl,'sun');Object.assign(sl.shadow.camera,{left:-3.4,right:3.4,top:3.4,bottom:-3.4,near:.5,far:20});sl.shadow.bias=-.0004;sl.shadow.normalBias=.01;s.add(sl,sl.target);
  const tex=(w,h,fn,rx,ry)=>{const t=canvasTex(w,h,fn);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t};
  const grass=tex(256,256,(x,w,h)=>{x.fillStyle='#6aa246';x.fillRect(0,0,w,h);for(let i=0;i<6000;i++){const g=80+Math.random()*100|0;x.fillStyle=`rgba(${g*.6|0},${g+30},${g*.35|0},.45)`;x.fillRect(Math.random()*w,Math.random()*h,1.4,2+Math.random()*4)}},12,4);
  const wood=tex(512,64,(x,w,h)=>{x.fillStyle='#c08a57';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){x.strokeStyle=`rgba(95,55,25,${.06+Math.random()*.16})`;x.lineWidth=1+Math.random();const y=Math.random()*h;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+Math.random()*8-4,w*.7,y+Math.random()*8-4,w,y);x.stroke()}x.fillStyle='rgba(70,40,18,.55)';for(let k=0;k<4;k++)x.fillRect(k*128,0,3,h);x.fillRect(0,h/2-1,w,2)},5,1);
  const tile=tex(128,128,(x,w,h)=>{x.fillStyle='#62bfd6';x.fillRect(0,0,w,h);x.strokeStyle='#bfe8f1';x.lineWidth=3;x.beginPath();for(let i=0;i<=4;i++){x.moveTo(i*32,0);x.lineTo(i*32,h);x.moveTo(0,i*32);x.lineTo(w,i*32)}x.stroke()},40,7);
  const sign=(t1,col)=>{const c=canvasTex(512,256,(x,w,h)=>{x.fillStyle='#fffbef';x.fillRect(0,0,w,h);for(let i=0;i<16;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#173a33':'#fffbef';x.fillRect(i*32,j*16,32,16);x.fillRect(i*32,h-32+j*16,32,16)}
    x.fillStyle=col;x.font='112px Jua, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t1,w/2,h/2+6)});c.encoding=THREE.sRGBEncoding;c.anisotropy=4;return c};
  const G=(geo,mat,x,y,z,sh=true)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=sh;m.receiveShadow=true;s.add(m);return m};
  const X0=-1.4,X1=8.6,XL=X1-X0,XC=(X0+X1)/2,WZ=RW/2+.06;
  const gm=new THREE.MeshStandardMaterial({map:grass,roughness:1}),wm=new THREE.MeshStandardMaterial({map:wood,roughness:.75});
  for(const [w,d,x,z] of [[44,14,XC,WZ+.06+7],[44,14,XC,-WZ-.06-7],[14,RW+.24,X0-.06-7,0],[14,RW+.24,X1+.06+7,0]])G(new THREE.PlaneGeometry(w,d),gm,x,.12,z,false).rotation.x=-Math.PI/2;
  G(new THREE.PlaneGeometry(XL,RW),new THREE.MeshStandardMaterial({map:tile,roughness:.5}),XC,-.16,0,false).rotation.x=-Math.PI/2;
  const lm=new THREE.MeshStandardMaterial({color:0x1d6b96,roughness:.6});for(const z of LANES)G(new THREE.PlaneGeometry(XL-.9,.045),lm,XC,-.157,z,false).rotation.x=-Math.PI/2;
  for(const z of [WZ,-WZ])G(new THREE.BoxGeometry(XL+.24,.32,.12),wm,XC,-.04,z);
  for(const x of [X0-.06,X1+.06])G(new THREE.BoxGeometry(.12,.32,RW),wm,x,-.04,0);
  const water=G(new THREE.PlaneGeometry(XL,RW),new THREE.MeshPhysicalMaterial({color:0x2f9fc4,roughness:.04,transparent:true,opacity:.6,normalMap:(()=>{const t=ripple.clone();t.needsUpdate=true;t.repeat.set(22,4);return t})(),normalScale:new THREE.Vector2(.45,.45),envMapIntensity:1.3,depthWrite:false}),XC,0,0,false);
  water.rotation.x=-Math.PI/2;water.renderOrder=2;
  { // lane ropes
    const xs=[];for(let x=X0+.12;x<X1-.08;x+=.11)xs.push(x);const ropes=[.42,0,-.42],n=xs.length*ropes.length;
    const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.026,10,8),new THREE.MeshStandardMaterial({roughness:.45}),n);im.castShadow=true;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(1.6,1,1),c=new THREE.Color();let i=0;
    for(const z of ropes)xs.forEach((x,j)=>{m4.compose(new THREE.Vector3(x,.006,z),q,sc);im.setMatrixAt(i,m4);c.set(x<X0+1||x>X1-1?'#e0413a':(j>>1)%2?'#f5f3ea':'#2f7fd0');im.setColorAt(i++,c)});s.add(im)}
  G(new THREE.BoxGeometry(.9,.16,RW+.24),wm,X0+.45,.04,0);
  {const st=tex(64,8,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#fff':'#e0413a';x.fillRect(i*8,0,8,h)}},6,1);const bar=G(new THREE.CylinderGeometry(.018,.018,RW,12),new THREE.MeshStandardMaterial({map:st,roughness:.5}),-.22,.07,0);bar.rotation.x=Math.PI/2}
  const fin=new THREE.Group();s.add(fin);
  {const ck=tex(64,64,(x,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#173a33':'#ffffff';x.fillRect(i*16,j*16,16,16)}},1,7);
    const strip=new THREE.Mesh(new THREE.PlaneGeometry(.16,RW),new THREE.MeshStandardMaterial({map:ck,roughness:.6}));strip.rotation.x=-Math.PI/2;strip.position.y=.008;strip.renderOrder=3;fin.add(strip);
    const pm=new THREE.MeshStandardMaterial({color:0xfdfbf4,roughness:.5});for(const z of [WZ+.16,-WZ-.16]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.3,14),pm);p.position.set(0,.65,z);p.castShadow=true;fin.add(p)}
    const ban=new THREE.Mesh(new THREE.BoxGeometry(.05,.34,RW+.5),[pm,pm,pm,pm,new THREE.MeshStandardMaterial({map:sign('결승선','#e0413a'),roughness:.6}),new THREE.MeshStandardMaterial({map:sign('결승선','#e0413a'),roughness:.6})]);ban.position.y=1.18;ban.castShadow=true;fin.add(ban);
    const bp=new THREE.Mesh(new THREE.BoxGeometry(1.24,.04,.04),wm);bp.position.set(0,.3,-WZ-.52);fin.add(bp)}
  {const bd=G(new THREE.PlaneGeometry(1.2,.6),new THREE.MeshStandardMaterial({map:sign('출발','#2f7fd0'),roughness:.6}),0,.62,-WZ-.5,false);const lg=new THREE.MeshStandardMaterial({color:0x7a5534});for(const dx of [-.5,.5])G(new THREE.CylinderGeometry(.02,.02,.62,8),lg,dx,.31,-WZ-.52)}
  {const sb=G(new THREE.PlaneGeometry(3.2,.9),new THREE.MeshStandardMaterial({map:(()=>{const t=canvasTex(1024,256,(x,w,h)=>{x.fillStyle='#1f5a4e';x.fillRect(0,0,w,h);x.strokeStyle='#ffc23d';x.lineWidth=12;x.strokeRect(10,10,w-20,h-20);x.fillStyle='#fffbef';x.font='118px Jua, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('거북이 수영 대회',w/2,h/2+8)});t.encoding=THREE.sRGBEncoding;return t})(),roughness:.7}),3.4,1.75,-3.2,false);
    const lg=new THREE.MeshStandardMaterial({color:0x6b4a2e,roughness:.8});for(const dx of [-1.4,1.4])G(new THREE.CylinderGeometry(.05,.05,1.6,10),lg,3.4+dx,.85,-3.22)}
  { // bunting on the far side
    const poles=[];for(let x=-1.2;x<=9.2;x+=2.6)poles.push(x);const pm=new THREE.MeshStandardMaterial({color:0xf5f1e6,roughness:.6});
    for(const x of poles)G(new THREE.CylinderGeometry(.018,.018,1.1,8),pm,x,.62,-WZ-.28);
    const tri=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.05,0,0),new THREE.Vector3(.05,0,0),new THREE.Vector3(0,-.12,0)]);tri.computeVertexNormals();
    const cols=['#e8443a','#f7c331','#2f8bd6','#3f9a45','#ffffff'],flags=[];for(let x=poles[0]+.08;x<poles[poles.length-1];x+=.15)flags.push(x);
    const im=new THREE.InstancedMesh(tri,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.7}),flags.length);const m4=new THREE.Matrix4(),c=new THREE.Color();
    flags.forEach((x,i)=>{const seg=(x-poles[0])%2.6/2.6,y=1.14-Math.sin(seg*Math.PI)*.16;m4.makeTranslation(x,y,-WZ-.28);im.setMatrixAt(i,m4);c.set(cols[i%cols.length]);im.setColorAt(i,c)});im.castShadow=true;s.add(im)}
  { // trees and bushes
    const tr=new THREE.MeshStandardMaterial({color:0x7a5534,roughness:.9}),lf=[0x3f7f35,0x4d8f3a,0x356f2e].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.85,flatShading:true}));
    for(let i=0;i<16;i++){const x=-3+i*.85+Math.random()*.4,z=-2.4-Math.random()*3,h=.9+Math.random()*.7;G(new THREE.CylinderGeometry(.05,.08,h,8),tr,x,.12+h/2,z);
      const f=G(new THREE.IcosahedronGeometry(.42+Math.random()*.25,1),lf[i%3],x,.12+h+.25,z);f.scale.y=1.15}
    for(let i=0;i<12;i++){const b=G(new THREE.IcosahedronGeometry(.16+Math.random()*.1,1),lf[i%3],-1.5+i*.95+Math.random()*.4,.17,-WZ-.75-Math.random()*.5);b.scale.y=.7}}
  {const bd=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.6),new THREE.MeshStandardMaterial({map:sign('결승','#e0413a'),roughness:.6}));bd.position.set(0,.62,-WZ-.5);fin.add(bd)}
  return{scene:s,fin,venue:false,tick(dt,px){sl.position.set(px+2.6,6,3.6);sl.target.position.set(px+1,0,0);water.material.normalMap.offset.set(tm*.02,tm*.012)}}}
/* --- race venue: an outdoor pool baked in Blender (lazy-loaded, like the village) --- */
const RGRP=['rc_pool','rc_stand','rc_crowd','rc_lawn','rc_trees','rc_far'],RSH={time:{value:0},cheer:{value:.2}};
const RMAT={v_pool:['pool',2,1],v_coping:['paver',2,.5],v_deck:['paver',2,1],v_grass:['grass',.7,1],v_wood:['wood',1,1],v_stone:['stone',.5,1],v_leaf:['grass',.7,.55],v_soil:['dirt',.5,1],v_bark:['wood',1.6,.35]};
const VFP=`uniform sampler2D nrm;uniform float time;uniform vec3 sunD,tint,skyH,skyZ;varying vec3 vW;
#include <common>
#include <fog_pars_fragment>
void main(){vec2 p=vW.xz;vec3 n1=texture2D(nrm,p*.8+vec2(time*.035,time*.02)).xyz*2.0-1.0,n2=texture2D(nrm,p*.47-vec2(time*.02,-time*.04)).xyz*2.0-1.0;
vec3 N=normalize(vec3(n1.x+n2.x,5.5,n1.y+n2.y)),Vd=normalize(cameraPosition-vW);float fr=.02+.98*pow(1.0-max(dot(N,Vd),0.0),5.0);
vec3 R=reflect(-Vd,N),sky=mix(skyH,skyZ,clamp(R.y*1.4,0.0,1.0));vec3 c=mix(tint,sky,clamp(fr*1.2,0.0,1.0));
c+=vec3(1.0,.95,.85)*pow(max(dot(R,-sunD),0.0),300.0)*4.0;gl_FragColor=vec4(c,mix(.3,.92,fr));
#include <tonemapping_fragment>
#include <encodings_fragment>
#include <fog_fragment>
}`;
// trees round the race venue: [x, base y, z, height, pine?] — near ones, the far wood, and bushes [x,y,z,radius,height]
const RPLANTS={near:[[-15.9,0.65,-3.23,3.23,0],[-15.36,0.5,5.79,3.72,0],[-14.4,0.55,-7.12,2.66,0],[-13.71,0.32,0.36,4.16,0],[-13.37,0.31,-4.42,3.72,0],[-13.15,0.54,10.57,2.41,0],[-12.88,0.62,-10.1,4.36,1],[-10.94,0.54,11.68,3.69,0],[-10.75,0.09,-3.44,2.57,0],[-10.7,0.09,0.71,2.93,0],[-10.5,0.17,7,3.78,1],[-9.86,0.13,-6.62,3.76,0],[-7.48,0.64,13.55,2.81,1],[-7.01,0.4,-11.78,2.46,0],[-6.47,0.06,6.43,3.4,0],[-6.4,0.08,-8.08,3.73,0],[-4.75,0.18,9.38,3.9,0],[-3.51,0.06,-5.82,4.26,1],[-3.53,0.42,12.17,3.21,0],[-0.86,0.33,-11.54,3.05,0],[-0.82,0.33,11.36,3.12,0],[-0.28,0.58,13.86,2.81,1],[0.26,0.11,-8.92,2.73,0],[1.8,0.04,-6.35,3.89,1],[2.84,0.27,-11.01,3.12,0],[3.08,0.09,-8.56,2.44,0],[4.19,0.49,13.31,3.41,1],[4.86,0.48,-12.9,3.69,0],[5.42,0.2,9.97,3.14,0],[8.74,0.05,-6.25,3.36,1],[9.02,0.47,12.85,3.26,1],[9.19,0.23,-10.45,3.12,0],[12.21,0.51,-12.9,3.78,0],[14.96,0.33,10.42,2.36,0],[15.11,0.57,12.69,2.96,0],[15.46,0.07,-5.74,3.15,0],[17.19,0.13,-7.77,2.76,0],[17.4,0.56,-12.03,4.26,0],[17.64,0.05,1.1,3.31,1],[17.84,0.44,10.02,4.15,1],[19.27,0.18,4.62,3.98,0],[20.44,0.25,-2.72,4.27,0],[21.15,0.69,9.29,3,0],[22.67,0.54,-5.64,2.3,0],[23.59,0.68,3.73,3.84,1],[23.93,0.7,-0.79,4.16,0]],
  far:[[-33.93,2.84,-14.67,5.27,0],[-33.89,3.57,21.66,4.2,0],[-33.87,2.63,-9.16,4.31,0],[-33.6,3.71,-24.51,4.58,0],[-33.15,3.6,10.16,5.86,0],[-33.11,3.2,1.28,5.44,0],[-32.42,3.59,-32.36,3.16,0],[-31.5,3.36,17.64,5.6,0],[-31.04,2.92,-16.19,3.78,0],[-30.97,4.02,30.19,4.39,0],[-30.21,3.1,-20.73,3.94,0],[-30.21,3.23,20.08,5.72,0],[-30.17,2.91,7.08,4.77,0],[-30.02,3.41,-28.67,5.81,0],[-29.93,2.73,-12.99,5.93,0],[-29.69,3.33,-32.89,5.48,0],[-29.46,2.88,-0.74,5.44,0],[-29.39,2.99,16.04,4.57,0],[-28.71,2.8,-17.69,3.48,0],[-28.7,2.75,-5.61,4.61,0],[-28.67,2.67,13.06,4.04,0],[-28.14,2.67,-11.02,5.2,0],[-27.91,3.07,-24.92,5.36,0],[-27.74,3.11,21.79,5.13,0],[-27.48,3.58,25.75,4.88,0],[-27.46,2.22,9.71,4.03,0],[-26.97,2.27,3.54,5.33,0],[-26.86,2.98,-35.01,5.55,0],[-26.4,4.29,32.45,3.68,0],[-26.36,2.48,-13.59,4.22,0],[-25.99,1.89,6.41,5.05,0],[-25.92,2.45,-17.86,4.61,0],[-25.89,2.49,17.33,5.44,0],[-25.66,2.86,-28.41,5.59,0],[-25.43,2.27,-2.99,4.38,0],[-25.24,1.79,11.44,6.13,0],[-25.12,2.84,-32.55,5.72,0],[-24.97,2.26,-7.34,5.41,0],[-24.79,2.64,-25.08,4.69,0],[-24.66,4.05,30.39,4.28,0],[-24.35,2.69,19.88,5,0],[-23.46,2.68,-35.65,3.84,0],[-23.43,2.08,-13.32,5.3,0],[-23.33,3.02,22.65,5.31,0],[-22.94,2.56,-28.61,4.06,0],[-22.78,1.59,0.78,4.59,0],[-22.15,1.81,-8.43,5.8,0],[-22.01,1.31,12.71,3.67,0],[-21.96,3.69,27.04,5.54,0],[-20.88,2.42,20.1,3.63,0],[-20.79,2.54,-32.79,3.33,0],[-20.79,1.41,-4.63,5.17,0],[-20.72,1.95,-21.24,5.64,0],[-20.4,1.68,-15.47,4.24,0],[-20.22,2.4,-27.9,5.41,0],[-20.08,2.11,-24.02,4.03,0],[-19.92,0.96,11.06,3.65,0],[-19.27,3.67,27.23,3.51,0],[-19.2,1.45,15.44,5.89,0],[-19.09,0.95,0.06,5.37,0],[-18.02,1.86,17.97,5.63,0],[-17.83,0.66,6,4.58,0],[-17.74,1.18,-10.97,5.29,0],[-17.7,1.78,-21.78,3.67,0],[-17.27,2.2,-25.77,3.8,0],[-17.04,3.33,25.65,4.64,0],[-16.88,3.66,32.98,5.25,0],[-15.64,2.63,-32.06,4.16,0],[-15.19,0.63,10.63,4.17,0],[-15.15,2.28,20.91,4.75,0],[-14.58,3.48,28.37,4.51,0],[-14.47,1.39,16.77,5.11,0],[-14.04,0.88,13.63,3.47,0],[-12.91,2.6,-28.44,5.26,0],[-12.59,2.09,-24.15,4.11,0],[-12.54,2.52,23.15,4.54,0],[-12.36,1.1,-16.25,5.97,0],[-12,1.62,-20.65,3.55,0],[-11.96,3.17,33.09,5.61,0],[-11.37,2.89,25.84,3.9,0],[-10.68,3.14,30.59,4.68,0],[-10.2,1.12,16.86,4.96,0],[-10.05,2.99,-35.97,4.43,0],[-9.33,0.94,-15.75,4.61,0],[-8.67,2.22,23.09,4.34,0],[-8.29,1.67,-20.5,3.98,0],[-8.24,2.54,-25.93,4.96,0],[-7.23,2.92,-28.56,4.13,0],[-6.92,2.77,33.61,5.3,0],[-6.28,1.11,-16.93,4.97,0],[-6.12,3.28,-35.69,5.84,0],[-5.52,2.68,28.54,3.84,0],[-5.12,2.47,-24.29,4.04,0],[-3.81,1.65,-19.61,3.91,0],[-3.42,3.42,-32.72,4.28,0],[-3.12,2.41,27.13,4.22,0],[-2.78,3.23,-28.82,3.92,0],[-2.56,2.44,-23.37,5.72,0],[-2.18,2.65,32.87,5.37,0],[-0.55,1.23,-17.2,4.33,0],[-0.21,3.47,-30.71,4.37,0],[1.07,1.62,22.08,4.4,0],[1.17,2.27,26.94,3.39,0],[1.27,2.6,30.74,3.89,0],[1.3,3.58,-33.53,4.55,0],[1.69,1.62,-19.04,4.37,0],[2.19,3.35,-29.12,4.84,0],[2.4,2.43,-23.04,4.02,0],[4.31,2.88,-25.52,5.22,0],[5.62,2.77,30.84,5.27,0],[5.89,1.54,-18.8,5.1,0],[6.99,2.51,27.44,4.94,0],[7.23,3.46,-34.8,3.94,0],[7.54,1.77,22.56,5.07,0],[7.54,3.19,-28.05,4.09,0],[8.2,3.08,33.64,3.39,0],[9.41,2.24,-22.02,4.73,0],[9.75,3.42,-31.77,4.57,0],[9.86,3.07,-26.76,4.25,0],[10.54,2.72,26.74,4.19,0],[10.59,3.19,29.96,5.32,0],[11.41,1.69,-19.34,4.1,0],[11.51,2.28,24.15,5.33,0],[12.29,3.44,33,4.96,0],[12.81,3.3,-29,5.68,0],[13.08,3.03,-26.11,4.77,0],[13.35,3.2,27.76,5.76,0],[13.69,2.07,-20.72,3.4,0],[14.49,2.08,22.02,5.96,0],[14.63,2.82,25.19,4.27,0],[15.5,3.77,30.93,3.32,0],[15.57,3.01,-34.5,4.15,0],[17.01,3.39,-28.63,5.19,0],[17.66,2.82,-23.19,3.58,0],[18.35,3.12,24.79,4.3,0],[19.07,3.11,-33.25,5.16,0],[19.17,1.52,-16.82,4.76,0],[19.81,4.02,31.63,3.83,0],[21.17,1.65,16.86,5.96,0],[21.55,3.58,-27.93,5.61,0],[22.05,2.28,19.66,5.67,0],[22.2,1.23,-13.52,3.36,0],[22.63,4.01,32.13,3.82,0],[22.85,3.2,-33.92,5.77,0],[23.03,2.99,-22.19,5.51,0],[23.74,3.78,26.46,4.38,0],[23.76,3.62,-29.51,5.46,0],[24.06,1.4,12.91,3.52,0],[24.52,2.44,-18.99,3.45,0],[24.87,3.48,-31.88,4.41,0],[24.9,1.89,-15.68,5.84,0],[24.98,4,30.77,3.67,0],[25.43,1.24,10.22,5.02,0],[25.61,3.52,24.47,4.64,0],[25.71,2.62,19.71,5.68,0],[26.22,3.34,-24.85,5.11,0],[26.28,1.14,-8.7,4.17,0],[26.4,3.6,-28.16,4.49,0],[26.48,3.95,28.41,4.13,0],[26.52,1.15,6.47,5.87,0],[26.87,1.1,1.88,4.26,0],[26.91,1.02,-4.03,4.01,0],[27.72,3.56,-31.81,5.14,0],[28.11,1.23,-6.71,3.68,0],[28.42,2.86,-21.52,4.84,0],[28.62,1.61,9.84,4.07,0],[28.75,1.73,-12.66,4.83,0],[28.84,1.47,-9.49,3.94,0],[29.28,3.41,24.23,5.48,0],[29.52,3.62,-34.71,4.74,0],[29.84,1.43,-2.96,5.48,0],[30.07,1.51,0.9,5.81,0],[30.46,2.21,-15.87,4.72,0],[30.5,1.6,4.78,4.29,0],[30.6,2.07,12.68,3.6,0],[30.95,2.51,-18.56,4.27,0],[31.07,3.64,28.29,3.5,0],[31.22,3.55,-30.36,4.13,0],[31.61,1.87,8.77,4.31,0],[31.69,2.76,19.95,4.28,0],[31.77,3.65,32.07,5.41,0],[31.92,1.59,-6.18,4.96,0],[31.93,3.07,-24.21,3.37,0],[32.38,2.47,16.74,3.93,0],[33.18,2.04,-12.74,4.44,0],[33.62,3.84,-35.68,5.82,0],[33.63,2.88,22.55,4.58,0],[34.07,3.49,-30.04,5.41,0],[34.12,2.74,-20.69,4.36,0],[34.3,1.83,-2.83,4.14,0],[34.49,3.38,29.24,4.43,0],[34.69,3.48,32.99,3.48,0],[34.71,1.88,-6.87,3.95,0],[34.79,2.26,12.7,3.57,0],[34.91,2.55,19.57,3.82,0],[35.14,2.94,25.01,4.47,0],[36,2.37,15.06,4.72,0],[36.39,2.14,2.71,5.51,0],[37.01,2.29,6.8,4.21,0],[37.52,2.36,-12,5.49,0],[37.71,2.46,22.4,5.37,0],[37.75,2.97,-21.35,5.69,0],[38.23,2.94,27.2,4.95,0],[38.39,2.2,-2.01,4.01,0],[38.51,2.84,-16.94,6.12,0],[38.56,2.29,-9.36,3.62,0],[38.87,2.21,-6.52,4.42,0],[38.99,2.36,13.22,5.58,0],[39.56,2.74,-13.68,5.34,0],[39.57,3.22,32.16,3.39,0],[40.04,3.38,-26.65,4.65,0],[40.1,2.26,16.36,4.54,0],[40.31,3.76,-35.52,5.47,0],[40.51,3.19,-19.68,3.61,0],[41.76,2.54,-7.65,5.37,0],[41.88,2.34,13.68,4.74,0],[42.25,2.54,4.07,3.47,0],[42.3,3.54,-22.44,5.1,0],[42.58,3.3,-15.75,3.79,0],[42.93,3.71,-28.22,6.08,0],[43.25,2.21,18.74,3.83,0],[43.36,3.59,-18.49,5.03,0],[44.08,3.23,31.2,4.2,0],[44.1,2.4,22.94,4.69,0],[44.13,2.94,27.95,4.2,0],[45.02,2.36,-1.18,5.27,0],[45.42,3.97,-22.55,4.06,0],[45.52,2.33,14.01,5,0],[45.82,2.45,3.77,3.74,0],[45.87,2.68,24.88,3.53,0]],
  bush:[[-8.79,0.06,6.99,0.42,0.56],[-8.48,-0.03,4.14,0.38,0.52],[-7.59,-0.01,4.62,0.39,0.54],[17.05,-0.04,3.57,0.41,0.6],[17.46,-0.09,3.52,0.54,0.72],[18.02,-0.03,3.59,0.53,0.67],[18.96,0.05,3.23,0.42,0.57],[21.58,0.44,7.63,0.53,0.7]]};
// the lawn's light was baked one square at a time, which shows as a mosaic: gather it into one small map over the whole lawn (a texel a square) so it blends smoothly
function vRelawn(geo,lm){const p=geo.attributes.position,u=geo.attributes.uv2,c=geo.attributes.color;if(!u||geo.index&&p.count%4)return null;const px=readPixels(lm.image);
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  const W=Math.round(x1-x0),H=Math.round(z1-z0),d=new Uint8Array(W*H*4),has=new Uint8Array(W*H);
  for(let i=0;i<p.count;i+=4){let mx=1e9,mz=1e9,cu=0,cv=0;for(let j=0;j<4;j++){mx=Math.min(mx,p.getX(i+j));mz=Math.min(mz,p.getZ(i+j));cu+=u.getX(i+j)/4;cv+=u.getY(i+j)/4}
    const ix=Math.round(mx-x0),iz=Math.round(mz-z0);if(ix<0||iz<0||ix>=W||iz>=H)continue;const k=(Math.min(px.h-1,Math.floor(cv*px.h))*px.w+Math.min(px.w-1,Math.floor(cu*px.w)))*4,o=(iz*W+ix)*4;
    d[o]=px.d[k];d[o+1]=px.d[k+1];d[o+2]=px.d[k+2];d[o+3]=255;has[iz*W+ix]=1}
  for(let iz=0;iz<H;iz++)for(let ix=0;ix<W;ix++)if(!has[iz*W+ix]){let r=0,g=0,b=0,n=0;for(let R=1;R<8&&!n;R++)for(let dz=-R;dz<=R;dz++)for(let dx=-R;dx<=R;dx++){const a=ix+dx,q=iz+dz;if(a>=0&&q>=0&&a<W&&q<H&&has[q*W+a]){const o=(q*W+a)*4;r+=d[o];g+=d[o+1];b+=d[o+2];n++}}
    const o=(iz*W+ix)*4;if(n){d[o]=r/n;d[o+1]=g/n;d[o+2]=b/n}d[o+3]=255}
  { // a light blur, so a tree's shadow is a soft patch rather than a few squares
    const t=new Float32Array(W*H*3);for(let iz=0;iz<H;iz++)for(let ix=0;ix<W;ix++)for(let ch=0;ch<3;ch++){let v=0,w=0;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const a=ix+dx,q=iz+dz;if(a<0||q<0||a>=W||q>=H)continue;const k=(dx?1:2)*(dz?1:2);v+=d[(q*W+a)*4+ch]*k;w+=k}t[(iz*W+ix)*3+ch]=v/w}
    for(let i=0;i<W*H;i++)for(let ch=0;ch<3;ch++)d[i*4+ch]=t[i*3+ch]}
  for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)-x0)/W,(p.getZ(i)-z0)/H);u.needsUpdate=true;
  if(c){for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*.93,c.getY(i)*.80,c.getZ(i)*.95);c.needsUpdate=true}
  const t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
// the hedge round the deck, as boxes [x,y0,z,rx,h,rz]
const RHEDGE=[[-5.225,.1,-.925,.19,.6,2.54],[4,.1,-3.275,9.02,.6,.19],[13.225,.1,-.925,.19,.6,2.54]];
let RSq=null;
function ensureRace(cb){if(RS){if(cb)cb();return}if(RSq){if(cb)RSq.push(cb);return}RSq=cb?[cb]:[];
  const done=()=>{const q=RSq;RSq=null;q.forEach(f=>f())},fail=()=>{console.warn('race venue: using the simple pool');RS=buildRaceSimple();done()};
  const m=new THREE.LoadingManager(),tl=new THREE.TextureLoader(m);let gp=0,ld=[0,1];
  const prog=()=>{const p=Math.round((gp*.6+ld[0]/Math.max(1,ld[1])*.4)*100);$('wload').textContent=`경기장으로 가는 중이에요... ${Math.min(99,p)}%`};
  m.onProgress=(u,a,b)=>{ld=[a,b];prog()};
  const lms={};for(const g of RGRP){const t=tl.load(`${A}${g}_lm.webp`);t.flipY=false;lms[g]=t}
  const tiles={};for(const k of ['grass','wood','stone','dirt','pool','paver']){const t=tl.load(`${A}tile_${k}.webp`);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());tiles[k]=t}
  PLANTS.load(A);
  let gltf=null;const fl=new THREE.FileLoader(m);fl.setResponseType('text');
  fl.load(A+'race-glb.b64.txt',t=>parseB64(m,t,'rparse',g=>{gltf=g}),
    e=>{if(e.total){gp=e.loaded/e.total;prog()}},e=>console.error(e));
  m.onLoad=()=>PLANTS.ready(()=>{if(RS)return;if(!gltf){fail();return}try{RS=buildVenue(gltf,lms,tiles)}catch(e){console.error(e);fail();return}done()})}
function boardTex(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=4;return{c,x:c.getContext('2d'),t}}
function rrect(x,l,t,w,h,r){x.beginPath();x.moveTo(l+r,t);x.arcTo(l+w,t,l+w,t+h,r);x.arcTo(l+w,t+h,l,t+h,r);x.arcTo(l,t+h,l,t,r);x.arcTo(l,t,l+w,t,r);x.closePath()}
function buildVenue(g,lms,tiles){
  const s=new THREE.Scene(),C=h=>lc(h),skyH=C('#d6e8f2'),skyZ=C('#4f93d0'),gnd=C('#8a9a72');
  s.userData.sky=.75;s.fog=new THREE.Fog(new THREE.Color('#cfe2ea'),28,105);
  const skyU={hz:{value:skyH},zen:{value:skyZ},gnd:{value:gnd},sunD:{value:VSUN},time:RSH.time},SVS='varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
  const sky=new THREE.Mesh(new THREE.SphereGeometry(120,32,16),new THREE.ShaderMaterial({vertexShader:SVS,fragmentShader:VSKY,uniforms:skyU,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false}));
  sky.renderOrder=-1;sky.frustumCulled=false;s.add(sky);
  {const es=new THREE.Scene(),sm=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.ShaderMaterial({vertexShader:SVS,fragmentShader:VSKY.replace('#include <tonemapping_fragment>','').replace('#include <encodings_fragment>',''),uniforms:skyU,side:THREE.BackSide}));es.add(sm);
    const pm=new THREE.PMREMGenerator(ren);s.environment=pm.fromScene(es,.02).texture;pm.dispose();sm.geometry.dispose();sm.material.dispose()}
  s.add(new THREE.HemisphereLight(0xdcecf8,0x7d8f5a,1.1));
  const sl=new THREE.DirectionalLight(0xfff1dc,3);sl.position.copy(VSUN).multiplyScalar(-30);s.add(sl,sl.target);
  const nrm=ripple.clone();nrm.needsUpdate=true;nrm.wrapS=nrm.wrapT=THREE.RepeatWrapping;
  // signs: the title board and a live scoreboard (canvas textures on the baked quads)
  const title=boardTex(1024,132);{const x=title.x;x.fillStyle='#1f5a4e';x.fillRect(0,0,1024,132);x.strokeStyle='#ffc23d';x.lineWidth=10;x.strokeRect(5,5,1014,122);
    x.fillStyle='#fffbef';x.font='84px Jua, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('거북이 수영 대회',512,70);title.t.needsUpdate=true}
  const board=boardTex(512,266);
  const base=()=>THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{lm:{value:null},lmScale:{value:VLM},expo:{value:1},time:{value:0}}]),cache={};
  const matFor=(grp,mn)=>{const key=grp+'|'+mn;if(cache[key])return cache[key];let m;
    if(mn==='v_water'){m=new THREE.ShaderMaterial({vertexShader:VWVS,fragmentShader:VFP,fog:true,transparent:true,depthWrite:false,
        uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{nrm:{value:null},time:{value:0},sunD:{value:VSUN},tint:{value:C('#2c9fbe')},skyH:{value:skyH},skyZ:{value:skyZ}}])});m.uniforms.nrm.value=nrm}
    else if(mn==='v_sign_title')m=new THREE.MeshBasicMaterial({map:title.t,color:0xe8e8e8});
    else if(mn==='v_sign_board')m=new THREE.MeshBasicMaterial({map:board.t});
    else{const tx=RMAT[mn],defs={};if(tx)defs.TEX='';if(mn==='v_leaf')defs.SWAY='';if(mn==='v_grass')defs.UNTILE='';if(mn==='v_pool')defs.CAUST='';if(mn==='v_crowd')defs.CROWD='';
      m=new THREE.ShaderMaterial({vertexShader:VVS,fragmentShader:VFS,fog:true,vertexColors:true,defines:defs,uniforms:THREE.UniformsUtils.merge([base(),{tex:{value:null},texS:{value:tx?tx[1]:1},texK:{value:tx?tx[2]:0},texMean:{value:new THREE.Vector3(...(tx?TILES[tx[0]]:[1,1,1]))},skyH:{value:skyH},skyZ:{value:skyZ},cheer:{value:0}}])});
      m.uniforms.lm.value=lms[grp]||lms.rc_stand;if(tx)m.uniforms.tex.value=tiles[tx[0]];m.uniforms.cheer=RSH.cheer}
    if(m.uniforms&&m.uniforms.time)m.uniforms.time=RSH.time;return cache[key]=m};
  const root=g.scene;root.traverse(o=>{if(!o.isMesh)return;let p=o,grp='';while(p){if(/^(rc_|water_|sign_)/.test(p.name)){grp=p.name.replace(/_\d+$/,'');break}p=p.parent}
    const mn=(o.material&&o.material.name)||'';o.material=matFor(grp,mn);o.castShadow=o.receiveShadow=false;if(mn==='v_water')o.renderOrder=2;if(mn==='v_crowd')o.frustumCulled=false;
    if(PLANTS.P){if(grp==='rc_trees'||(grp==='rc_far'&&(mn==='v_leaf'||mn==='v_bark')))o.visible=false;
      else if(grp==='rc_stand'&&mn==='v_leaf')vCutBoxes(o.geometry,RHEDGE);
      else if(mn==='v_paint'||mn==='v_roof')vRetint(o.geometry,mn==='v_roof')}
    if(grp==='rc_lawn'&&mn==='v_grass')try{const t=vRelawn(o.geometry,lms.rc_lawn);if(t)o.material.uniforms.lm.value=t}catch(e){console.warn(e)}});
  s.add(root);
  if(PLANTS.P){ // trees, the far wood and the clipped hedge round the deck, from the shared prototypes
    const hs=i=>{const v=Math.sin(i*12.9898+7.7)*43758.5453;return v-Math.floor(v)},I=PLANTS.info,RK=['round_a','round_b','round_c'],o={sun:VSUN,time:RSH.time,cell:18},L=[];
    const put=(t,i,k)=>{const b=.88+.2*hs(i+50),h=hs(i+90)-.5,sc=t[3]/I[k].h*(t[4]?1.12:1.18);L.push({k,x:t[0],y:t[1]-.05*sc,z:t[2],s:sc,sy:.95+.12*hs(i+7),ry:hs(i)*6.283,tint:[b*(1+.1*h),b,b*(1-.12*h)]})};
    RPLANTS.near.forEach((t,i)=>put(t,i,t[4]?(i%2?'pine_a':'pine_b'):RK[i%3]));
    RPLANTS.far.forEach((t,i)=>{const d=Math.hypot(t[0]-4,t[2]),pine=hs(i+300)<.28;put(pine?[t[0],t[1],t[2],t[3]*1.25,1]:t,i+100,d<27?(pine?(i%2?'pine_a':'pine_b'):RK[i%3]):(pine?'far_pine':'far_round'))});
    RPLANTS.bush.forEach((t,i)=>{const sc=t[3]/I.bush_a.r*1.15;L.push({k:'bush_a',x:t[0],y:t[1]-.03,z:t[2],s:sc,sy:t[4]/I.bush_a.h/sc*1.1,ry:hs(i+20)*6.283})});
    for(const b of RHEDGE){const lx=b[3]>b[5],n=Math.round((lx?b[3]:b[5])*2/.27);for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,j=L.length,v=.9+.16*hs(j+5);
      L.push({k:'hedge',x:b[0]+(lx?u*b[3]:(hs(j)-.5)*.05),y:b[1]-.03,z:b[2]+(lx?(hs(j)-.5)*.05:u*b[5]),s:.3,sy:1.75+.25*hs(j+9),ry:hs(j+2)*6.283,tint:[v,v,v*.95]})}}
    s.add(PLANTS.grow(L,o))}
  const X0=-1.4,X1=8.6,WZ=RW/2;
  { // lane ropes: floats bobbing on the water
    const xs=[];for(let x=-.38;x<X1-.06;x+=.072)xs.push(x);const ropes=[.42,0,-.42],n=xs.length*ropes.length;
    const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.021,12,8),new THREE.MeshStandardMaterial({roughness:.35}),n);const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(1.45,.8,1),c=new THREE.Color();let i=0;
    for(const z of ropes)xs.forEach((x,j)=>{m4.compose(new THREE.Vector3(x,.004,z),q,sc);im.setMatrixAt(i,m4);c.set(x<.6||x>X1-1?'#d8362f':(j>>1)%2?'#eeeae0':'#1f6fc8');im.setColorAt(i++,c)});s.add(im)}
  const fin=new THREE.Group();s.add(fin);
  { // finish: a striped inflatable arch, a hanging banner and a chequered line on the water
    const red=new THREE.MeshStandardMaterial({color:0xe8443a,roughness:.45}),wht=new THREE.MeshStandardMaterial({color:0xfaf6ee,roughness:.45});
    const arch=new THREE.Group(),N=12,AR=1.1;for(let i=0;i<N;i++){const sg=new THREE.Mesh(new THREE.TorusGeometry(AR,.06,10,8,Math.PI/N+.002),i%2?wht:red);sg.rotation.z=i*Math.PI/N;arch.add(sg)}
    arch.rotation.y=Math.PI/2;arch.scale.y=.85;arch.position.y=.12;fin.add(arch);
    const ft=new THREE.MeshStandardMaterial({color:0x2b3a40,roughness:.7});for(const z of [-AR,AR]){const f=new THREE.Mesh(new THREE.CylinderGeometry(.09,.1,.06,16),ft);f.position.set(0,.15,z);fin.add(f)}
    const ban=boardTex(1024,205);{const x=ban.x;x.fillStyle='#fffbef';x.fillRect(0,0,1024,205);for(let i=0;i<32;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#173a33':'#fffbef';x.fillRect(i*32,j*16,32,16);x.fillRect(i*32,205-32+j*16,32,16)}
      x.fillStyle='#e0413a';x.font='116px Jua, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('결승선',512,108);ban.t.flipY=true;ban.t.needsUpdate=true}
    const bm=new THREE.MeshStandardMaterial({map:ban.t,roughness:.7});for(const sd of [-1,1]){const bn=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.28),bm);bn.rotation.y=sd*Math.PI/2;bn.position.set(sd*.002,.64,0);fin.add(bn)}
    const st=new THREE.MeshBasicMaterial({color:0x6b4a2e});for(const z of [-.62,.62]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.14,5),st);c.position.set(0,.84,z);fin.add(c)}
    const ck=canvasTex(64,64,(x,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#173a33':'#ffffff';x.fillRect(i*16,j*16,16,16)}});ck.wrapS=ck.wrapT=THREE.RepeatWrapping;ck.repeat.set(1,9);
    const strip=new THREE.Mesh(new THREE.PlaneGeometry(.1,RW),new THREE.MeshStandardMaterial({map:ck,roughness:.6,transparent:true,opacity:.92,depthWrite:false}));strip.rotation.x=-Math.PI/2;strip.position.y=.005;strip.renderOrder=3;fin.add(strip);
    const bd=new THREE.Mesh(new THREE.PlaneGeometry(.66,.3),new THREE.MeshStandardMaterial({map:signTex('결승','#e0413a'),roughness:.6}));bd.material.map.flipY=true;bd.position.set(0,.42,-1.2);fin.add(bd);
    const lg=new THREE.MeshStandardMaterial({color:0x6b4a2e,roughness:.8});for(const dx of [-.28,.28]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.3,8),lg);l.position.set(dx,.27,-1.21);fin.add(l)}}
  { // start board
    const bd=new THREE.Mesh(new THREE.PlaneGeometry(.6,.27),new THREE.MeshStandardMaterial({map:signTex('출발','#2f7fd0'),roughness:.6}));bd.material.map.flipY=true;bd.position.set(-.85,.42,-1.2);s.add(bd);
    const lg=new THREE.MeshStandardMaterial({color:0x6b4a2e,roughness:.8});for(const dx of [-.25,.25]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.3,8),lg);l.position.set(-.85+dx,.27,-1.21);s.add(l)}}
  const shG=new THREE.PlaneGeometry(.34,.24),shM=new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,opacity:.5,fog:false});
  const ringT=canvasTex(128,128,x=>{const g=x.createRadialGradient(64,64,30,64,64,62);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.55,'rgba(255,255,255,.75)');g.addColorStop(.75,'rgba(255,255,255,.25)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
  const ringG=new THREE.PlaneGeometry(1,1);ringG.rotateX(-Math.PI/2);
  const wakes=[],conf=[],confG=new THREE.PlaneGeometry(.026,.016),CC=['#e8443a','#f7c331','#2f8bd6','#3f9a45','#ff8fb1','#ffffff'].map(c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));
  const R={scene:s,fin,venue:true,shG,shM,bt:0,
    wake(x,z,sc){const m=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({map:ringT,transparent:true,depthWrite:false,opacity:.55,fog:false}));m.position.set(x,.006,z);m.renderOrder=3;m.scale.setScalar(.12*sc);s.add(m);wakes.push({m,l:1.3,sc});
      while(wakes.length>48){const w=wakes.shift();s.remove(w.m);w.m.material.dispose()}},
    confetti(x){for(let i=0;i<110;i++){const m=new THREE.Mesh(confG,CC[i%CC.length]);const z=(Math.random()-.5)*2.4;m.position.set(x+(Math.random()-.5)*.6,.9+Math.random()*.5,z);m.rotation.set(Math.random()*6,Math.random()*6,0);s.add(m);
      conf.push({m,vx:(Math.random()-.5)*.6,vy:.4+Math.random()*.9,vz:(Math.random()-.5)*.6,sp:(Math.random()-.5)*14,l:3.5+Math.random()*1.5})}},
    clear(){for(const w of wakes)s.remove(w.m),w.m.material.dispose();wakes.length=0;for(const c of conf)s.remove(c.m);conf.length=0},
    tick(dt,px){RSH.time.value+=dt;sky.position.copy(cam.position);
      const ph=RC.phase,want=ph==='intro'?.12:ph==='count'?.3:ph==='run'?.22+(RC.hype||0):1;RC.hype=Math.max(0,(RC.hype||0)-dt*.5);RSH.cheer.value+=(want-RSH.cheer.value)*Math.min(1,dt*3);
      for(let i=wakes.length-1;i>=0;i--){const w=wakes[i];w.l-=dt;const k=1-w.l/1.3;w.m.scale.setScalar((.12+k*.5)*w.sc);w.m.material.opacity=.5*(1-k);if(w.l<=0){s.remove(w.m);w.m.material.dispose();wakes.splice(i,1)}}
      for(let i=conf.length-1;i>=0;i--){const c=conf[i];c.l-=dt;c.vy-=1.4*dt;c.vx*=1-dt*1.2;c.vz*=1-dt*1.2;c.vy=Math.max(c.vy,-.35);c.m.position.x+=c.vx*dt;c.m.position.y+=c.vy*dt;c.m.position.z+=c.vz*dt;c.m.rotation.x+=c.sp*dt;c.m.rotation.y+=c.sp*.6*dt;
        if(c.m.position.y<.13&&Math.abs(c.m.position.z)>WZ+.05){c.m.position.y=.13;c.vy=0;c.vx=c.vz=0;c.sp=0}if(c.m.position.y<.005&&Math.abs(c.m.position.z)<=WZ){c.m.position.y=.005;c.vy=0;c.sp*=.9}
        if(c.l<=0){s.remove(c.m);conf.splice(i,1)}}
      if((R.bt-=dt)<0){R.bt=.25;drawBoard(board)}}};
  drawBoard(board);return R}
function drawBoard(b){const x=b.x,W=512,H=266,c=RC.cup;x.fillStyle='#123a33';x.fillRect(0,0,W,H);
  x.fillStyle='#ffc23d';x.font='30px Jua, sans-serif';x.textAlign='left';x.textBaseline='middle';x.fillText(c?c.n:'거북이 수영 대회',20,30);
  x.textAlign='right';x.fillStyle='#fffbef';x.fillText(RC.on&&RC.phase!=='intro'&&RC.phase!=='count'?(RC.rs[0]&&RC.rs[0].fin||RC.tr).toFixed(1)+'초':'준비',W-20,30);
  x.fillStyle='rgba(255,255,255,.14)';x.fillRect(16,54,W-32,3);
  if(RC.rs.length&&RC.cup){const done=RC.rs.filter(r=>r.fin).sort((a,b)=>a.fin-b.fin),rest=RC.rs.filter(r=>!r.fin).sort((a,b)=>b.x-a.x);
    [...done,...rest].forEach((r,i)=>{const y=82+i*48;if(r.me){x.fillStyle='rgba(255,194,61,.18)';rrect(x,14,y-22,W-28,44,10);x.fill()}
      x.fillStyle='#fffbef';x.font='28px Jua, sans-serif';x.textAlign='left';x.fillText(`${i+1}`,26,y+1);x.fillStyle=r.col;x.beginPath();x.arc(70,y,12,0,7);x.fill();
      x.fillStyle='#fffbef';x.fillText(r.name.slice(0,8),94,y+1);x.textAlign='right';x.fillStyle=r.fin?'#ffc23d':'#bfe3d6';
      x.fillText(r.fin?r.fin.toFixed(2)+'초':Math.min(c.len,Math.max(0,r.x)).toFixed(1)+'m',W-24,y+1)})}
  else{x.fillStyle='#fffbef';x.font='34px Jua, sans-serif';x.textAlign='center';x.fillText('곧 경기가 시작돼요',W/2,150)}
  b.t.needsUpdate=true}
function nameTag(text,col){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  fontThen(text,38,()=>{x.clearRect(0,0,256,64);x.font='38px Jua, sans-serif';const w=Math.min(244,x.measureText(text).width+40);
    x.fillStyle='rgba(255,251,239,.96)';x.strokeStyle=col;x.lineWidth=6;x.beginPath();x.moveTo((256-w)/2+26,6);x.arcTo((256+w)/2,6,(256+w)/2,58,26);x.arcTo((256+w)/2,58,(256-w)/2,58,26);x.arcTo((256-w)/2,58,(256-w)/2,6,26);x.arcTo((256-w)/2,6,(256+w)/2,6,26);x.closePath();x.fill();x.stroke();
    x.fillStyle='#173a33';x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,34);t.needsUpdate=true});
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false,transparent:true,fog:false}));sp.scale.set(.3,.075,1);return sp}
function makeRacer(i,target){const me=i===0,rv=me?null:RIV[i-1],col=me?'#3f9a45':rv.c,o=W.turtle.clone(true);
  o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;if(rv&&m.material&&/shell/i.test(m.material.name)){m.material=m.material.clone();m.material.color.copy(lc(rv.sh))}}});
  const head=o.getObjectByName('t_head'),body=o.getObjectByName('t_body'),legs=['t_legFL','t_legFR','t_legBL','t_legBR'].map(n=>o.getObjectByName(n));
  head.position.x=W.headX;head.scale.setScalar(1);head.rotation.set(0,0,0);body.position.y=W.bodyY;body.rotation.set(0,0,0);legs.forEach((l,j)=>{l.scale.setScalar(1);l.position.y=W.legY[j]});
  for(const n of ['t_eyeL','t_eyeR','t_mouth','t_tail']){const e=o.getObjectByName(n);if(e)e.scale.setScalar(1)}
  o.scale.setScalar(me?size():rv.s);o.position.set(0,-.03,LANES[i]);o.rotation.set(0,0,0);const lab=nameTag(me?NM():rv.n,col);RS.scene.add(o,lab);
  let sh=null;if(RS.venue){sh=new THREE.Mesh(RS.shG,RS.shM);sh.rotation.x=-Math.PI/2;sh.position.set(-.107,-.155,LANES[i]-.092);RS.scene.add(sh)}
  const c=RC.cup,B_=c.beat*(.93+Math.random()*.14);
  return{i,me,name:me?NM():rv.n,col,o,head,body,legs,lab,sh,wk:Math.random()*.2,x:0,v:0,ph:Math.random()*6,kick:0,fin:0,ai:me?null:{B:B_,I:target*B_*1.15,next:.12+Math.random()*.35,style:['steady','fader','sprinter'][Math.random()*3|0]}}}
const aiMult=(st,p)=>st==='fader'?1.12-.28*p:st==='sprinter'?(p<.65?.93:1.25):1;
function openRace(){if(RC.on)return;endFace(false);const hungry=S.hunger<20;
  $('cups').innerHTML=CUPS.map((c,i)=>{const lock=i>S.cup;const best=S.best[i]?`최고 기록 ${S.best[i].toFixed(1)}초`:'아직 기록 없음';
    return `<div class="cup${lock?' lock':''}"><div><b>${c.n}</b><small>${c.d} · ${c.len}m</small><span class="meta">우승 ${c.prize[0]}코인 · ${lock?`${jo(CUPS[i-1].n,'을','를')} 우승하면 열려요`:best}</span></div><button class="tb" data-cup="${i}" ${lock||hungry?'disabled':''}>${lock?'잠김':'출전'}</button></div>`}).join('');
  $('rinfo').textContent=hungry?`${jo(NM(),'이','가')} 배가 고파서 헤엄칠 힘이 없어요. 먹이를 먼저 주세요.`:'네 마리가 물길을 헤엄쳐 결승선까지 겨뤄요. 흰 고리가 줄어들어 빨간 버튼 테두리에 닿는 순간 ‘헤엄!’을 누르면 완벽한 젓기가 돼요. 마구 누르면 금방 지쳐요. 스페이스 키로도 저을 수 있어요.';
  show('race');ensureRace()}
function count(t){const e=$('rcount');e.textContent=t;e.classList.toggle('small',t.length>2);e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
function startRace(ci){const c=CUPS[ci];if(ci>S.cup)return;if(S.hunger<20){note(`${jo(NM(),'이','가')} 배가 고파요. 먹이를 먼저 주세요.`);return}noteOff();
  if(!RS){closeAll();$('wload').hidden=false;$('wload').textContent='경기장으로 가는 중이에요...';document.body.classList.add('racing');
    ensureRace(()=>{$('wload').hidden=true;document.body.classList.remove('racing');startRace(ci)});return}
  closeAll();endFace(false);SND.wake();if(TY.st==='held'){TY.st='free';handAt(0,0,false)}dropFromMouth();
  for(const r of RC.rs){RS.scene.remove(r.o,r.lab);if(r.sh)RS.scene.remove(r.sh)}
  if(RS.venue)RS.clear();
  RC.cup=c;RS.fin.position.x=c.len;const sp=[...c.riv].sort(()=>Math.random()-.5);
  if(!RC.on){RC.saveCam={p:cam.position.clone(),l:camLook.clone(),near:cam.near,far:cam.far};if(RS.venue){cam.near=.03;cam.far=150;FOVB=46;fit()}}
  RC.hype=0;
  Object.assign(RC,{on:true,phase:'intro',t:0,tr:0,ci,last:-9,stam:100,combo:0,bi:-1,ck:-1,endT:0});
  RC.rs=[0,1,2,3].map(i=>makeRacer(i,sp[i-1]||0));
  cam.position.set(c.len+1.7,.75,0);RC.look.set(0,0,0);
  document.body.classList.add('racing');$('rhud').hidden=false;$('rbtn').hidden=false;$('rcombo').textContent='';$('rring').style.transform='scale(2.2)';
  $('rprog').innerHTML=RC.rs.map(r=>`<i class="${r.me?'me':''}" style="background:${r.col};left:0%"></i>`).join('');count(c.n)}
function quitRace(){if(!RC.on)return;RC.on=false;FOVB=38;document.body.classList.remove('racing');$('rhud').hidden=true;closeAll();
  if(RC.saveCam){cam.position.copy(RC.saveCam.p);camLook.copy(RC.saveCam.l);cam.near=RC.saveCam.near;cam.far=RC.saveCam.far;cam.updateProjectionMatrix();cam.lookAt(camLook)}fit();ui()}
function judge(q){const e=$('rjudge');e.textContent={p:'완벽!',g:'좋아',m:'아쉬워',x:'너무 빨라!'}[q];e.className='rjudge '+(q==='x'?'m':q);void e.offsetWidth;e.classList.add('on')}
function rsplash(x,z,n,big){for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:i%2?TEX.w:TEX.b,transparent:true,depthWrite:false}));const sc=(big?.05:.03)*(.6+Math.random()*.8);s.scale.set(sc,sc,1);
  s.position.set(x+(Math.random()-.5)*.08,.01,z+(Math.random()-.5)*.18);RS.scene.add(s);RC.fx.push({s,vx:-.2-Math.random()*.3,vy:.25+Math.random()*.35,vz:(Math.random()-.5)*.3,l:.6})}
  while(RC.fx.length>120){const o=RC.fx.shift();RS.scene.remove(o.s);o.s.material.dispose()}}
function stroke(){if(!RC.on||RC.phase!=='run')return;const c=RC.cup,tr=RC.tr,B_=c.beat,k=Math.round(tr/B_),e=Math.abs(tr-k*B_);
  const q=k===RC.last?'x':e<.075?'p':e<.16?'g':'m';RC.last=k;
  if(q==='p')RC.combo++;else RC.combo=0;
  const K={p:1.3,g:1,m:.4,x:.25}[q],cost={p:3,g:4.5,m:9,x:10}[q],me=RC.rs[0];
  const base=.22*(S.stage===2?.75:1)*(1+S.bond/400)*(.8+S.mood/500)*(1+Math.min(8,RC.combo)*.03);
  me.v+=base*K*(.45+.55*RC.stam/100);me.kick=.35;RC.stam=Math.max(0,RC.stam-cost);
  if(q==='p')RC.hype=Math.min(.8,(RC.hype||0)+.3);judge(q);SND.stroke(q);rsplash(me.x-.05,LANES[0],q==='p'?6:3,q==='p');$('rcombo').textContent=RC.combo>=2?`콤보 ${RC.combo}`:''}
function stepRace(dt){RC.t+=dt;const c=RC.cup;
  if(RC.phase==='intro'&&RC.t>2.3){RC.phase='count';RC.t=0;RC.ck=-1}
  if(RC.phase==='count'){const k=Math.floor(RC.t);if(k!==RC.ck){RC.ck=k;if(k<3){count(String(3-k));SND.beep(false)}else{count('출발!');SND.beep(true);RC.phase='run';RC.tr=0}}}
  if(RC.phase==='run'||RC.phase==='fin'||RC.phase==='res'){RC.tr+=dt;const tr=RC.tr,B_=c.beat;
    if(RC.phase==='run'){const f=(tr%B_)/B_;const rg=$('rring');rg.style.transform=`scale(${(1+1.2*(1-f)).toFixed(3)})`;rg.style.opacity=(.35+.65*f).toFixed(2);
      const bi=Math.floor(tr/B_);if(bi!==RC.bi){RC.bi=bi;SND.tick()}}
    RC.stam=Math.min(100,RC.stam+dt*7*(.5+S.hunger/200));
    for(const r of RC.rs){
      if(r.ai&&!r.fin){const a=r.ai;while(tr>=a.next){r.v+=a.I*aiMult(a.style,r.x/c.len)*(.85+Math.random()*.3);r.kick=.35;a.next+=a.B*(.9+Math.random()*.2)}}
      if(r.fin){r.v+=(.08-r.v)*Math.min(1,dt*1.5)}
      r.v-=r.v*1.15*dt;r.x=Math.min(c.len+1.2,r.x+r.v*dt);
      if(!r.fin&&r.x>=c.len){r.fin=Math.max(.01,tr-(r.x-c.len)/Math.max(.05,r.v));if(r.me){RC.phase='fin';RC.endT=tr;count('골인!');SND.fanfare();$('rbtn').hidden=true;$('rcombo').textContent='';if(RS.venue)RS.confetti(c.len)}}}
    if(RC.phase==='fin'&&(tr-RC.endT>2.8||RC.rs.every(r=>r.fin)&&tr-RC.endT>1.2))results()}
  for(let i=RC.fx.length-1;i>=0;i--){const p=RC.fx[i];p.s.position.x+=p.vx*dt;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt;p.vy-=1.6*dt;p.l-=dt;p.s.material.opacity=Math.max(0,p.l/.6);if(p.l<=0||p.s.position.y<0){RS.scene.remove(p.s);p.s.material.dispose();RC.fx.splice(i,1)}}}
function results(){RC.phase='res';const c=RC.cup,est=r=>r.fin||RC.tr+(c.len-r.x)/Math.max(.12,r.v),order=[...RC.rs].sort((a,b)=>est(a)-est(b)),me=RC.rs[0],rank=order.indexOf(me)+1,prize=c.prize[rank-1];
  S.coins+=prize;S.races++;reqHit('race');if(rank===1)S.wins++;S.hunger=cl(S.hunger-8);S.mood=cl(S.mood+(rank===1?10:4));S.bond=cl(S.bond+2);
  let rec=false;if(!S.best[RC.ci]||me.fin<S.best[RC.ci]){S.best[RC.ci]=Math.round(me.fin*100)/100;rec=true}
  let unlock='';if(rank===1&&RC.ci===S.cup&&S.cup<CUPS.length-1){S.cup++;unlock=` ${jo(CUPS[S.cup].n,'이','가')} 열렸어요!`}
  $('resl').innerHTML=order.map((r,i)=>`<li class="${r.me?'me':''}"><span>${i+1}등</span><span class="dot" style="background:${r.col}"></span><span>${r.name.replace(/[&<>"']/g,'')}</span><span class="tm">${est(r).toFixed(2)}초${r.fin?'':' 예상'}</span></li>`).join('');
  $('prize').textContent=`${rank}등 · ${prize}코인을 받았어요.`+(rec?' 새 기록!':'')+unlock;
  $('rhud').hidden=true;show('res');ui();save();if(rank===1)SND.coin();else SND.coin()}
const rpos=V(),rlook=V();
function drawRace(dt){const c=RC.cup,me=RC.rs[0];
  for(const r of RC.rs){r.ph+=dt*(2.5+r.v*15+(r.kick>0?7:0));r.kick=Math.max(0,r.kick-dt);r.o.position.x=r.x;r.o.position.y=-.03+Math.sin(tm*2.3+r.i)*.004;
    r.legs.forEach((l,j)=>{const ph=r.ph+((j===0||j===3)?0:Math.PI);l.rotation.y=Math.sin(ph)*.6;l.rotation.z=Math.cos(ph)*.22});
    r.head.rotation.z=.1+Math.sin(r.ph*.5)*.04;r.body.rotation.x=Math.sin(r.ph)*.035;r.lab.position.set(r.x+.02,.27,LANES[r.i]);
    if(r.v>.12&&Math.random()<dt*r.v*14)rsplash(r.x-.12*r.o.scale.x,LANES[r.i],1,false);
    if(r.sh)r.sh.position.x=r.x-.107;
    if(RS.venue&&(r.wk-=dt)<0&&r.v>.05){r.wk=.3-Math.min(.15,r.v*.3);RS.wake(r.x-.04,LANES[r.i],r.o.scale.x)}}
  const px=Math.min(me.x,c.len),por=cam.aspect<1;
  const end=RC.phase==='fin'||RC.phase==='res';
  if(end){rpos.set(c.len+1.45,.5,por?.6:.4);rlook.set(c.len-.5,0,por?.25:.1)}else if(por){rpos.set(px-1.2,.8,1.1);rlook.set(px+1.3,-.05,-.05)}
  else if(RS.venue){rpos.set(px+.25,.62,2.13);rlook.set(px+.75,.03,-.07)}   // low over the near edge: the stands and the sky stay in view
  else{rpos.set(px+.3,.8,2.2);rlook.set(px+.62,-.06,.12)}
  if(ZM!==1){tmp.subVectors(rpos,rlook).divideScalar(ZM);rpos.copy(rlook).add(tmp);rpos.y=Math.max(.12,rpos.y)}
  if(RC.phase==='intro'){const k=Math.min(1,RC.t/2.3),e=k*k*(3-2*k);
    if(RS.venue){rpos.lerpVectors(tmp.set(c.len*.5+.6,2.3,por?5.6:4.4),rpos,e);rlook.lerpVectors(V().set(c.len*.5,.15,-1.3),rlook,e)}   // crane shot over the venue
    else{rpos.lerpVectors(tmp.set(c.len+1.7,.75,0),rpos,e);rlook.lerpVectors(V().set(0,0,0),rlook,e)}cam.position.copy(rpos);RC.look.copy(rlook)}
  else{const k=Math.min(1,dt*(end?1.6:3));cam.position.lerp(rpos,k);RC.look.lerp(rlook,k)}
  cam.lookAt(RC.look);RS.tick(dt,px);
  ren.render(RS.scene,cam);
  if(RC.phase!=='res'){const done=RC.rs.filter(r=>r.fin).sort((a,b)=>a.fin-b.fin),rest=RC.rs.filter(r=>!r.fin).sort((a,b)=>b.x-a.x),rank=[...done,...rest].indexOf(me)+1;
    $('rrank').textContent=RC.phase==='intro'||RC.phase==='count'?'-':rank+'위';$('rtime').textContent=(me.fin||RC.tr).toFixed(1)+'초';$('rsta').style.width=RC.stam.toFixed(0)+'%';
    const dots=$('rprog').children;RC.rs.forEach((r,i)=>{dots[i].style.left=(Math.min(1,r.x/c.len)*100).toFixed(1)+'%'})}}
$('cups').addEventListener('click',e=>{const b=e.target.closest('[data-cup]');if(b&&!b.disabled)startRace(+b.dataset.cup)});
$('rbtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();stroke()});
$('rquit').addEventListener('click',()=>{quitRace();hush('경주를 그만두고 방으로 돌아왔어요.')});
$('again').addEventListener('click',()=>startRace(RC.ci));
$('other').addEventListener('click',()=>{quitRace();openRace()});
$('home').addEventListener('click',()=>quitRace());

/* ---------- shop ---------- */
function shop(){
  const row=(id,ic,n,d,p,own)=>`<div class="it">${ic}<div><b>${n}</b><small>${d}</small></div><button class="buy" data-buy="${id}" ${own||S.coins<p?'disabled':''}>${own?'설치됨':p+' 코인'}</button></div>`;
  $('shopl').innerHTML='<h3>먹이</h3>'+Object.entries(FOODS).map(([k,f])=>row('food:'+k,fimg(k),`${f.n} ${f.pack}${f.unit}`,`${f.d} · 지금 ${S.food[k]}${f.unit}`,f.price,false)).join('')
    +'<h3>장식</h3>'+Object.entries(DECO).map(([k,d])=>row('deco:'+k,`<span class="sw" style="background:${d.c}"></span>`,d.n,d.d,d.price,S.deco[k])).join('');
  $('scoin').textContent=S.coins}
$('shopl').addEventListener('click',e=>{const b=e.target.closest('[data-buy]');if(!b||b.disabled)return;const[t,k]=b.dataset.buy.split(':');
  if(t==='food'){const f=FOODS[k];if(S.coins<f.price)return;S.coins-=f.price;S.food[k]+=f.pack;hush(`${f.n} ${f.pack}${jo(f.unit,'을','를')} 샀어요.`)}
  else{const d=DECO[k];if(S.coins<d.price||S.deco[k])return;S.coins-=d.price;S.deco[k]=true;hush(`${jo(d.n,'을','를')} 방에 놓았어요.`)}
  SND.coin();shop();ui();save()});

/* ---------- name ---------- */
let rstArm=false;
function openName(){$('nmi').value=S.name;rstArm=false;$('rst').textContent='새로 시작';show('name');$('nmi').focus()}
$('nms').addEventListener('click',()=>{const o=S.name;S.name=$('nmi').value.trim().slice(0,8)||o;const ch=o!==S.name;if(ch){S.voice.name={n:0,w:[]};VC.odd='';endFace(false)}closeAll();if(S.name&&S.tut.st==='name')tutSet(S.stage<2?'nfeed':'call');ui();save();if(ch&&S.stage>=2)nameStep();else hush(`이름은 그대로 ${S.name}${bat(S.name)?'이에요':'예요'}.`)});
// after a new name: straight on to teaching it by voice (this runs inside the press on Save, so the microphone may open)
function nameStep(){hush(`이제 이름은 ${S.name}${bat(S.name)?'이에요':'예요'}. 새 이름을 ${VN}번 불러서 가르쳐 주세요. (0/${VN})`);if(VC.st==='idle'&&!(VC.typed&&!$('vbar').hidden))micOpen(true);else vbar()}
$('nmi').addEventListener('keydown',e=>{if(e.key==='Enter')$('nms').click()});
$('rst').addEventListener('click',()=>{if(!rstArm){rstArm=true;$('rst').textContent='한 번 더 누르면 초기화';return}
  const nm=$('nmi').value.trim().slice(0,8);endFace(false);S=fresh();S.born=now();if(nm)S.name=nm;TU.cand='';TU.key='';TU.seen='';T.trick=null;T.pose=null;T.chain=null;T.pw.down=T.pw.flip=T.pw.stand=0;reqEnsure(true);F.splice(0).forEach(f=>{if(!f.bowl)kill(f.m)});bowlShow();if(TY.g){scene.remove(TY.g);TY.g=null;TY.k=null;TY.st='free'}FT.st='';
  Object.assign(T,{x:-.35,z:-.25,tx:STONE.x,tz:STONE.z,hideT:0,busy:0,tired:0});closeAll();nurSync();save();hush(`새 거북이 ${jo(NM(),'와','과')} 함께 시작해요! 먼저 이름을 ${VN}번 불러서 가르쳐 주세요.`)});


/* ---------- save code: the same turtle in another browser ---------- */
const hash5=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36).padStart(5,'0').slice(-5)};
function saveCode(){S.last=now();const by=new TextEncoder().encode(JSON.stringify(S));let bin='';for(const c of by)bin+=String.fromCharCode(c);
  const b=btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');return 'TURTLE1.'+b+'.'+hash5(b)}
function readCode(t){const m=/^TURTLE1\.([A-Za-z0-9_-]+)\.([0-9a-z]{5})$/.exec(String(t||'').replace(/\s+/g,''));if(!m||hash5(m[1])!==m[2])return null;
  try{let b=m[1].replace(/-/g,'+').replace(/_/g,'/');while(b.length%4)b+='=';const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b),c=>c.charCodeAt(0))));
    return o&&typeof o==='object'&&typeof o.name==='string'&&(o.name||o.stage!=null)&&isFinite(+o.hunger)&&isFinite(+o.born)?o:null}catch(e){return null}}
let codeArm='';
function codeReset(){codeArm='';$('codel').textContent='불러오기'}
function openCode(){$('codeo').value=saveCode();$('codei').value='';$('codem').textContent='';codeReset();show('code')}
$('codeb').addEventListener('click',()=>{closeAll();openCode()});
$('codec').addEventListener('click',async()=>{const t=$('codeo');let ok=false;
  try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){}
  if(!ok){t.focus();t.select();try{ok=document.execCommand('copy')}catch(e){}}
  t.focus();t.select();$('codem').textContent=ok?'복사했어요. 다른 기기에서 붙여 넣으세요.':'복사가 막혀 있어요. 코드를 길게 눌러 직접 복사해 주세요.'});
$('codei').addEventListener('input',codeReset);
$('codel').addEventListener('click',()=>{const raw=$('codei').value,o=readCode(raw);
  if(!o){codeReset();$('codem').textContent=raw.trim()?'코드가 올바르지 않아요. 빠진 글자 없이 전부 붙여 넣었는지 확인해 주세요.':'먼저 받은 코드를 붙여 넣어 주세요.';return}
  const nm=String(o.name).slice(0,8)||(+o.stage===0?'알':'아기 거북이');
  if(codeArm!==raw){codeArm=raw;$('codel').textContent='한 번 더 누르면 불러오기';
    $('codem').textContent=`${jo(nm,'을','를')} 불러와요. 키운 날 ${Math.floor((now()-(+o.born))/864e5)+1}일째, 코인 ${Math.max(0,Math.floor(+o.coins||0))}개예요. 지금 거북이는 이 거북이로 바뀌어요.`;return}
  o.last=now();F.splice(0).forEach(f=>{if(!f.bowl)kill(f.m)});endFace(false);if(TY.g){scene.remove(TY.g);TY.g=null;TY.k=null;TY.st='free'}FT.st='';
  boot(o);reqEnsure(true);nurSync();Object.assign(T,{x:-.35,z:-.25,tx:STONE.x,tz:STONE.z,hideT:0,busy:0,tired:0});if(mode==='play')spawnToy('ball');
  closeAll();ui();save();note(`${jo(NM(),'이','가')} 이 기기로 이사 왔어요!`)});


/* ---------- today's requests: three a day in the turtle's own words, new at 5 a.m., no penalty ---------- */
const REQD={
  eat_pellet:{c:'food',t:'사료 먹고 싶어요',how:'먹이에서 사료를 골라 주세요.',goal:1,coins:10},
  eat_lettuce:{c:'food',t:'아삭한 상추 먹고 싶어요',how:'먹이에서 상추를 골라 주세요.',goal:1,coins:10},
  eat_shrimp:{c:'food',t:'건새우 먹고 싶어요',how:'먹이에서 건새우를 골라 주세요.',goal:1,coins:12},
  eat_berry:{c:'food',t:'딸기 먹고 싶어요',how:'먹이에서 딸기를 골라 주세요.',goal:1,coins:14},
  hand:{c:'food',t:'손으로 먹이 받고 싶어요',how:'불러서 가까이 오면 먹이에서 화면을 눌러요.',goal:1,coins:12},
  fetch:{c:'play',t:'장난감 세 번 물어올래요',how:'장난감을 던지면 물어 와요.',goal:3,coins:15},
  fetch_ball:{c:'play',t:'공 두 번 물어올래요',how:'장난감에서 공을 골라 던져 주세요.',goal:2,coins:15},
  pet:{c:'care',t:'등 많이 쓰다듬어 주세요',how:'쓰다듬기에서 등을 문질러 주세요.',goal:30,coins:10},
  scratch:{c:'care',t:'머리 살살 긁어 주세요',how:'쓰다듬기에서 머리를 문질러 주세요.',goal:12,coins:10},
  shine:{c:'care',t:'등껍질 반짝반짝 닦아 주세요',how:'목욕에서 청결을 100까지 채워요.',goal:1,coins:15},
  race:{c:'out',t:'경주 한 번 나가 볼래요',how:'메뉴의 경주에서 끝까지 헤엄쳐요.',goal:1,coins:15}};
for(const st of VILLAGE.stops)if(st.id!=='home')   // VSTOP is set up further down, so read the village data itself
  REQD['walk_'+st.id]={c:'out',t:`${st.n}까지 산책 가요`,how:`산책 길에 ${jo(st.n,'을','를')} 넣어 주세요.`,goal:1,coins:20};
const reqDay=()=>{const d=new Date(now()-5*36e5);return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
function rng(a){a>>>=0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function reqMake(day){const r=rng(parseInt(hash5(day+'|'+S.born),36)),cats=['food','play','care','out'];cats.splice(r()*4|0,1);
  return{day,list:cats.map(c=>{const ks=Object.keys(REQD).filter(k=>REQD[k].c===c);return{k:ks[r()*ks.length|0],prog:0,done:false}})}}
function reqEnsure(quiet){if(!S)return;const d=reqDay(),R=S.req;
  if(R&&Array.isArray(R.list))for(const q of R.list)if(q&&q.k==='walk_bridge'){q.k='walk_garden';q.prog=0;q.done=false}   // the bridge is no longer a place to visit
  if(S.place&&S.place.bridge)delete S.place.bridge;
  const ok=R&&R.day===d&&Array.isArray(R.list)&&R.list.length===3&&R.list.every(q=>q&&REQD[q.k]);
  if(ok){for(const q of R.list){q.prog=Math.max(0,Math.min(REQD[q.k].goal,+q.prog||0));q.done=!!q.done}}
  else{const had=R&&R.day;S.req=reqMake(d);if(!quiet&&had){hush('오늘의 부탁이 새로 왔어요!');SND.boop()}}
  reqUI()}
function reqHit(k,n=1){if(!S||!S.req||!Array.isArray(S.req.list))return;let hit=false;
  for(const q of S.req.list){if(q.k!==k||q.done)continue;const d=REQD[k];q.prog=Math.min(d.goal,q.prog+n);hit=true;
    if(q.prog>=d.goal){q.done=true;S.coins+=d.coins;save();
      const all=S.req.list.every(x=>x.done),msg=all?`오늘 부탁을 다 들어줬어요! 코인 ${d.coins}개를 받았어요.`:`“${d.t}” 부탁을 들어줬어요! 코인 ${d.coins}개`;
      // the action that finished it may post its own note right after this: let that one be read first
      const n0=noteN,tell=()=>{note(msg);say('고마워요!');SND.coin()};setTimeout(()=>{if(noteN!==n0)setTimeout(tell,2200);else tell()},0)}}
  if(hit)reqUI()}
function reqUI(){if(!S||!S.req)return;const L=S.req.list,d=L.filter(q=>q.done).length;$('reqt').textContent=`부탁 ${d}/${L.length}`;
  $('reqb').classList.toggle('all',d===L.length);$('reqb').setAttribute('aria-label',`오늘의 부탁, ${L.length}개 중 ${d}개 들어줌`);
  if($('ov-req').classList.contains('on'))reqList()}
function reqList(){const L=S.req.list,left=L.filter(q=>!q.done).length;
  $('reqs').textContent=left?`${jo(NM(),'이','가')} 오늘 이런 걸 하고 싶대요.`:`오늘 부탁을 다 들어줬어요. ${jo(NM(),'이','가')} 아주 기뻐해요!`;
  $('reql').innerHTML=L.map(q=>{const d=REQD[q.k],pc=Math.round(100*Math.min(1,q.prog/d.goal));
    return `<li class="${q.done?'done':''}"><b>“${d.t}”</b><em><svg width="20" height="20" aria-hidden="true"><use href="#i-coin"/></svg>${q.done?'받았어요':'+'+d.coins}</em>`+
      `<span class="how">${q.done?'들어줬어요. 고마워요!':d.how+(d.goal>1&&d.goal<10?` (${q.prog}/${d.goal})`:'')}</span>`+
      (d.goal>1&&!q.done?`<span class="rbar" role="progressbar" aria-label="진행" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><i style="width:${pc}%"></i></span>`:'')+'</li>'}).join('')}

/* ---------- graphics setting: automatic, or one fixed level ---------- */
function gfxLabel(){$('gfxb').textContent=QS.auto?`그래픽: 자동 (${QLV[QS.lv].n})`:`그래픽: ${QLV[QS.lv].n}`}
$('gfxb').addEventListener('click',()=>{   // 자동 → 높음 → 보통 → 낮음 → 자동
  if(QS.auto){QS.auto=false;qSet(2)}else if(QS.lv>0)qSet(QS.lv-1);else{QS.auto=true;QS.up=true;qSet(QS.lv)}
  qSave();gfxLabel()});

/* ---------- pointer ---------- */
const ndc=new THREE.Vector2();
function castXY(cx,cy,objs){const r=cv.getBoundingClientRect();ndc.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);W.ray.setFromCamera(ndc,cam);return W.ray.intersectObjects(objs,false)[0]}
const cast=(e,o)=>castXY(e.clientX,e.clientY,o);
function handAt(x,y,on){const h=$('hand');if(!on){h.setAttribute('hidden','');return}const r=stage.getBoundingClientRect();h.style.left=(x-r.left)+'px';h.style.top=(y-r.top)+'px';h.removeAttribute('hidden')}
/* zoom: mouse wheel on a computer, two-finger pinch on a touch screen */
const ZMIN=.6,ZMAX=2.4,PT=new Map();let pinch=null,pinchLock=false,zt=0;
function setZoom(z){const n=Math.max(WK.on?.35:ZMIN,Math.min(ZMAX,z));if(Math.abs(n-ZM)<1e-4)return;ZM=n;const el=$('zoomi');el.textContent=`${ZM<1?'축소':'확대'} ${ZM.toFixed(1)}배`;el.classList.add('on');clearTimeout(zt);zt=setTimeout(()=>el.classList.remove('on'),900)}
cv.addEventListener('wheel',e=>{if(!ready)return;e.preventDefault();const d=e.deltaMode===1?e.deltaY*33:e.deltaMode===2?e.deltaY*400:e.deltaY;setZoom(ZM*Math.exp(-Math.max(-300,Math.min(300,d))*.0016))},{passive:false});
function cancelGesture(){if(TY.st==='held'){TY.st='free';TY.v.set(0,0,0);TY.rest=0}drag=null;if(!T.handFood)handAt(0,0,false)}
cv.addEventListener('pointerdown',e=>{PT.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(PT.size===2){const [a,b]=[...PT.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,z:ZM};pinchLock=true;cancelGesture();e.stopImmediatePropagation();e.preventDefault()}
  else if(PT.size>2||pinchLock){e.stopImmediatePropagation();e.preventDefault()}},true);
cv.addEventListener('pointermove',e=>{if(!PT.has(e.pointerId))return;PT.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&PT.size>=2){const [a,b]=[...PT.values()];setZoom(pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d);e.stopImmediatePropagation()}
  else if(pinchLock)e.stopImmediatePropagation()},true);
const ptEnd=e=>{PT.delete(e.pointerId);if(PT.size<2)pinch=null;if(pinchLock){e.stopImmediatePropagation();if(PT.size===0)pinchLock=false}};
cv.addEventListener('pointerup',ptEnd,true);cv.addEventListener('pointercancel',ptEnd,true);
/* ---------- walk: the village map, the route planner and the 3D walk through the village ---------- */
const VG=VILLAGE,VNODE=VG.nodes,VSTOP=Object.fromEntries(VG.stops.map(s=>[s.id,s]));
const GATE=[-27.9,8],WSPEED=.75,VLM=2.5,VSUN=new THREE.Vector3(-.5007,-.751,-.4306).normalize(),BRG=[17,25,1.7],BRR=1.5;   // the bridge: x from, x to, half width; BRR: length of the cobbled ramp at either end
const VADJ={};for(const [a,b] of VG.edges){const d=Math.hypot(VNODE[a][0]-VNODE[b][0],VNODE[a][1]-VNODE[b][1]);(VADJ[a]=VADJ[a]||[]).push([b,d]);(VADJ[b]=VADJ[b]||[]).push([a,d])}
function vpath(a,b){const D={[a]:0},P={},Q=new Set([a]),done=new Set();
  while(Q.size){let u=null;for(const q of Q)if(u===null||D[q]<D[u])u=q;Q.delete(u);done.add(u);if(u===b)break;
    for(const [v,d] of VADJ[u]){if(done.has(v))continue;const nd=D[u]+d;if(D[v]===undefined||nd<D[v]){D[v]=nd;P[v]=u;Q.add(v)}}}
  const out=[b];while(out[0]!==a)out.unshift(P[out[0]]);return out}
const WEV={
  bakery:{say:'고소한 냄새!',msg:'빵집 아저씨가 갓 구운 빵 부스러기를 나눠 줬어요.',g:{hunger:8,mood:4},fx:'h'},
  flower:{say:'꽃향기 좋아요',msg:'꽃집 앞 화분에 코를 대고 꽃향기를 맡았어요.',g:{mood:7},fx:'petal'},
  pond:{say:'시원해요!',msg:'연못가에서 물에 발을 담갔어요. 몸이 깨끗해졌어요.',g:{clean:10,mood:4},fx:'drop'},
  play:{say:'신난다!',msg:'놀이터 모래밭에서 신나게 뛰어놀았어요.',g:{mood:9,hunger:-3},fx:'h'},
  garden:{say:'텃밭이다!',msg:'텃밭 할머니가 반갑게 맞아 줬어요.',g:{mood:3},fx:'h'},
  tree:{say:'그늘이 좋아요',msg:'정자나무 그늘에서 한숨 쉬어 갔어요.',g:{mood:4,bond:2},fx:'z'},
  friend:{say:'페더스야, 안녕!',msg:'친구 페더스가 집 앞으로 마중 나왔어요.',g:{mood:4,bond:1},fx:'h'},
  home:{say:'다녀왔어요!',msg:'',g:{},fx:'h'}};
const WPRE=[{n:'빵집 다녀오기',s:['bakery','home']},{n:'공원 한 바퀴',s:['pond','play','home']},{n:'마을 한 바퀴',s:['bakery','flower','garden','friend','home']}];
const WP={stops:['home'],legs:[]};
const WK={on:false,phase:'',pts:[],cum:[],len:0,marks:[],mi:0,s:0,x:0,y:0,z:0,a:0,v:0,ph:0,fast:false,t:0,vt:0,coins:[],gain:{},seen:{},zm0:1,yaw:0,yawOff:0,pitch:0,lastDrag:-9,drag:null,cp:V(),cl:V(),fx:[],walked:0,fr:null};
let VW=null,VWload=null;

/* --- planning --- */
function planAdd(id){const last=WP.stops[WP.stops.length-1];
  if(id===last){note(id==='home'?'지금 우리 집에 있어요. 들를 곳을 골라 주세요.':`이미 ${jo(VSTOP[id].n,'으로','로')} 가는 길이에요.`);return}
  if(WP.stops.length>8){note('한 번 산책에 여덟 군데까지 들를 수 있어요.');return}
  if(S.stage===2){WP.legs.push(vpath(VSTOP[last].node,VSTOP[id].node));WP.stops.push(id);const L=planPts().len;WP.legs.pop();WP.stops.pop();
    if(L>JUVMAX){note(`아직 어린 거북이라 걸음이 느려요. 다녀오는 길이 ${JUVMAX}m 안이어야 해요. (이 코스는 ${Math.round(L)}m)`);return}}
  WP.legs.push(vpath(VSTOP[last].node,VSTOP[id].node));WP.stops.push(id);SND.boop();drawPlan()}
function planUndo(){if(WP.stops.length>1){WP.stops.pop();WP.legs.pop();drawPlan()}}
function planSet(list){WP.stops=['home'];WP.legs=[];for(const id of list)planAdd(id)}
// kind[i]: how far the turtle may stray from the middle on the stretch that ends at pts[i] (lane, park path, bridge; 0 through the yard gate)
const EKIND={road:1,path:.4,bridge:.45},ekind=(a,b)=>{const e=VG.edges.find(e=>(e[0]===a&&e[1]===b)||(e[0]===b&&e[1]===a));return e?EKIND[e[2]]||0:0};
function planPts(){const pts=[GATE.slice()],marks=[{id:'home',i:0}],kind=[0];
  const add=(p,k)=>{const l=pts[pts.length-1];if(Math.hypot(l[0]-p[0],l[1]-p[1])>.01){pts.push(p.slice());kind.push(k)}};
  WP.legs.forEach((leg,k)=>{leg.forEach((n,j)=>add(VNODE[n],j?ekind(leg[j-1],n):0));marks.push({id:WP.stops[k+1],i:pts.length-1})});
  // every walk ends back at home: when the plan stops somewhere else, the shortest way home is added
  const lastId=WP.stops[WP.stops.length-1];
  if(WP.stops.length>1&&lastId!=='home'){const leg=vpath(VSTOP[lastId].node,VSTOP.home.node);leg.forEach((n,j)=>add(VNODE[n],j?ekind(leg[j-1],n):0));marks.push({id:'home',i:pts.length-1,auto:true})}
  if(WP.stops.length>1){pts.push(GATE.slice());kind.push(0);marks[marks.length-1].i=pts.length-1}
  const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  return{pts,marks,cum,len:cum[cum.length-1],kind}}
const mmss=s=>{s=Math.round(s);return s<60?`${s}초`:`${Math.floor(s/60)}분${s%60?` ${s%60}초`:''}`};

/* --- the illustrated map (SVG in metres: x east, y = z south) --- */
const MV={x:-37,z:-36,w:76,h:63};
const f2=v=>(+v).toFixed(2),pl=pts=>pts.map(p=>f2(p[0])+','+f2(p[1])).join(' ');
const pondR=a=>VG.pond.r*(1+.07*Math.sin(a*3+.5)+.04*Math.sin(a*5+2));
const vfoot=b=>b.face==='n'||b.face==='s'?[b.x-b.w/2,b.x+b.w/2,b.z-b.d/2,b.z+b.d/2]:[b.x-b.d/2,b.x+b.d/2,b.z-b.w/2,b.z+b.w/2];
const shade=(h,k)=>{const c=new THREE.Color(h);c.r*=k;c.g*=k;c.b*=k;return '#'+c.getHexString()};
let MAPBASE='';
function mapBase(){if(MAPBASE)return MAPBASE;const o=[],G=VG.ground,pk=VG.park,pg=VG.playground,gd=VG.garden,pv=VG.pavilion;
  o.push(`<defs><pattern id="mgr" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M1 2.2l.35-.9M1.5 2.3l.2-.8M3.4 4.4l.35-.9M3.9 4.5l.2-.8" stroke="#8fbf66" stroke-width=".22" stroke-linecap="round"/></pattern></defs>`);
  o.push(`<rect x="${G.x0}" y="${G.z0}" width="${G.x1-G.x0}" height="${G.z1-G.z0}" fill="#b8db8d"/><rect x="${G.x0}" y="${G.z0}" width="${G.x1-G.x0}" height="${G.z1-G.z0}" fill="url(#mgr)"/>`);
  o.push(`<rect x="${pk.x0}" y="${pk.z0}" width="${pk.x1-pk.x0}" height="${pk.z1-pk.z0}" rx="2" fill="#a6d47e" stroke="#5f9d4a" stroke-width=".9" stroke-dasharray="1.6 .5"/>`);
  o.push(`<rect x="${pg.x0}" y="${pg.z0}" width="${pg.x1-pg.x0}" height="${pg.z1-pg.z0}" rx="1.2" fill="#f2e1b3" stroke="#d4ba83" stroke-width=".35"/>`);
  o.push(`<rect x="${pg.x0+1.2}" y="${pg.z0+1.4}" width="1.2" height="4.2" fill="#ff9a62" stroke="#b5643b" stroke-width=".2"/><path d="M${pg.x0+4} ${pg.z0+2.4}h3.6M${pg.x0+4.6} ${pg.z0+2.4}v1.6M${pg.x0+6.8} ${pg.z0+2.4}v1.6" stroke="#4d7fae" stroke-width=".35" fill="none"/><circle cx="${pg.x1-2.4}" cy="${pg.z1-2.6}" r=".9" fill="#7cc95a" stroke="#2d6c33" stroke-width=".2"/>`);
  let rows='';for(let z=gd.z0+1;z<gd.z1-.5;z+=1.5)rows+=`<rect x="${gd.x0+.8}" y="${f2(z)}" width="${gd.x1-gd.x0-1.6}" height=".9" rx=".4" fill="#9b6d43"/><path d="M${gd.x0+1.4} ${f2(z+.45)}h${gd.x1-gd.x0-2.8}" stroke="#6fae4a" stroke-width=".55" stroke-dasharray=".5 .5"/>`;
  o.push(`<rect x="${gd.x0}" y="${gd.z0}" width="${gd.x1-gd.x0}" height="${gd.z1-gd.z0}" rx=".8" fill="#c99a68" stroke="#8a6440" stroke-width=".3"/>${rows}`);
  o.push(`<circle cx="${pv.x}" cy="${pv.z}" r="4.2" fill="#e8d3a4"/>`);
  const st=VG.stream;o.push(`<polyline points="${pl(st)}" fill="none" stroke="#e8dcb0" stroke-width="${VG.streamW+2.6}" stroke-linejoin="round"/><polyline points="${pl(st)}" fill="none" stroke="#74c2e4" stroke-width="${VG.streamW}" stroke-linejoin="round"/><polyline points="${pl(st)}" fill="none" stroke="#b5e3f4" stroke-width=".5" stroke-dasharray="3 4"/>`);
  const pp=(k)=>{const a=[];for(let i=0;i<48;i++){const t=i/48*Math.PI*2,r=pondR(t)+k;a.push([VG.pond.x+Math.cos(t)*r,VG.pond.z+Math.sin(t)*r])}return 'M'+pl(a).replace(/ /g,' L')+'Z'};
  o.push(`<path d="${pp(1.1)}" fill="#e8dcb0"/><path d="${pp(.2)}" fill="#74c2e4"/><path d="${pp(-1.2)}" fill="#5fb3da" opacity=".5"/>`);
  for(const [dx,dz,r] of [[-2.6,1.2,.55],[-1.6,2.1,.45],[2.4,-1.8,.5],[3,-.6,.4]])o.push(`<circle cx="${VG.pond.x+dx}" cy="${VG.pond.z+dz}" r="${r}" fill="#6fae4a"/>`);
  const E=VG.edges.map(([a,b,k])=>({a:VNODE[a],b:VNODE[b],k}));
  for(const e of E)if(e.k!=='path')o.push(`<line x1="${e.a[0]}" y1="${e.a[1]}" x2="${e.b[0]}" y2="${e.b[1]}" stroke="#cbb994" stroke-width="${VG.roadW+.7}" stroke-linecap="round"/>`);
  for(const e of E)if(e.k==='path')o.push(`<line x1="${e.a[0]}" y1="${e.a[1]}" x2="${e.b[0]}" y2="${e.b[1]}" stroke="#d9c08c" stroke-width="${VG.pathW+.5}" stroke-linecap="round"/><line x1="${e.a[0]}" y1="${e.a[1]}" x2="${e.b[0]}" y2="${e.b[1]}" stroke="#ead6a8" stroke-width="${VG.pathW-.2}" stroke-linecap="round"/>`);
  for(const e of E)if(e.k!=='path')o.push(`<line x1="${e.a[0]}" y1="${e.a[1]}" x2="${e.b[0]}" y2="${e.b[1]}" stroke="#f3ead6" stroke-width="${VG.roadW}" stroke-linecap="round"/>`);
  o.push(`<rect x="${BRG[0]}" y="${-BRG[2]}" width="${BRG[1]-BRG[0]}" height="${BRG[2]*2}" rx=".5" fill="#c99a62" stroke="#7a5534" stroke-width=".35"/><path d="M${BRG[0]} ${-BRG[2]+.25}H${BRG[1]}M${BRG[0]} ${BRG[2]-.25}H${BRG[1]}" stroke="#7a5534" stroke-width=".35"/>`);
  const hf=GATE;o.push(`<path d="M-26.3 3.2V7.3M-26.3 8.7V12.8M-26.3 3.2H-28.5M-26.3 12.8H-28.5" stroke="#fffaf0" stroke-width=".3"/><path d="M${hf[0]+.5} 8H-28.4" stroke="#bdb2a0" stroke-width=".7" stroke-dasharray=".5 .3"/>`);
  for(const b of VG.buildings){const [x0,x1,z0,z1]=vfoot(b),w=x1-x0,d=z1-z0;o.push(`<rect x="${f2(x0-.9)}" y="${f2(z0-.9)}" width="${f2(w)}" height="${f2(d)}" rx=".3" fill="#3d5a35" opacity=".22"/>`)}
  for(const b of VG.buildings){const [x0,x1,z0,z1]=vfoot(b),w=x1-x0,d=z1-z0,ns=b.face==='n'||b.face==='s',dk=shade(b.roof,.72);
    o.push(`<rect x="${f2(x0)}" y="${f2(z0)}" width="${f2(w)}" height="${f2(d)}" rx=".25" fill="${b.roof}" stroke="${dk}" stroke-width=".3"/>`);
    o.push(ns?`<rect x="${f2(x0)}" y="${f2(z0)}" width="${f2(w)}" height="${f2(d/2)}" fill="#000" opacity=".14"/><path d="M${f2(x0)} ${f2(b.z)}H${f2(x1)}" stroke="${dk}" stroke-width=".35"/>`:`<rect x="${f2(x0)}" y="${f2(z0)}" width="${f2(w/2)}" height="${f2(d)}" fill="#000" opacity=".14"/><path d="M${f2(b.x)} ${f2(z0)}V${f2(z1)}" stroke="${dk}" stroke-width=".35"/>`);
    if(b.aw){const [c1,c2]=b.aw,y=b.face==='n'?z0-.9:z1,n=8,sw=(w-1.2)/n;let s='';for(let i=0;i<n;i++)s+=`<rect x="${f2(x0+.6+i*sw)}" y="${f2(y)}" width="${f2(sw)}" height=".9" fill="${i%2?c2:c1}"/>`;o.push(s)}}
  o.push(`<rect x="${pv.x-2.2}" y="${pv.z-2.2}" width="4.4" height="4.4" rx=".3" fill="#b5543b" stroke="#7a3424" stroke-width=".3"/><path d="M${pv.x-2.2} ${pv.z-2.2}L${pv.x+2.2} ${pv.z+2.2}M${pv.x+2.2} ${pv.z-2.2}L${pv.x-2.2} ${pv.z+2.2}" stroke="#7a3424" stroke-width=".3"/>`);
  const TC={round:['#5e9d48','#3f7a33','#86c060'],street:['#6aa84f','#467f37','#92c86d'],willow:['#86b95a','#5c8f3c','#a9d47a'],pine:['#3f7f4a','#2b5c35','#5f9f62'],big:['#4f8f3f','#33682b','#79b25a']},TR={round:1.35,street:1.05,willow:1.5,pine:.95,big:1.45};
  let sh='',cn='';for(const t of VG.trees){const r=t.s*TR[t.k],c=TC[t.k];sh+=`<circle cx="${f2(t.x-r*.35)}" cy="${f2(t.z-r*.35)}" r="${f2(r)}"/>`;
    cn+=`<circle cx="${t.x}" cy="${t.z}" r="${f2(r)}" fill="${c[0]}" stroke="${c[1]}" stroke-width=".3"/><circle cx="${f2(t.x+r*.25)}" cy="${f2(t.z+r*.25)}" r="${f2(r*.5)}" fill="${c[2]}" opacity=".7"/>`}
  o.push(`<g fill="#2f4a28" opacity=".2">${sh}</g>${cn}`);
  return MAPBASE=o.join('')}
const LBL={tree:1};
function stopsSvg(u,active){return VG.stops.map(s=>{const [x,z]=VNODE[s.node],me=s.id==='home',up=LBL[s.id]===-1,ty=up?z-22*u:z+27*u,on=active.includes(s.id);
  return `<g class="mstop${on?' on':''}" data-stop="${s.id}" tabindex="0" role="button" aria-label="${s.n}${me?' (출발하는 곳)':' 들르기'}"><circle cx="${x}" cy="${z}" r="${f2(22*u)}" fill="transparent"/>
    <circle cx="${x}" cy="${z}" r="${f2(15*u)}" fill="${me?'#f2553f':'#fffbef'}" stroke="${me?'#fffbef':on?'#f2553f':'#1f5a4e'}" stroke-width="${f2(3*u)}"/>
    <use href="#s-${s.ic}" x="${f2(x-10*u)}" y="${f2(z-10*u)}" width="${f2(20*u)}" height="${f2(20*u)}" color="${me?'#fffbef':'#1f5a4e'}"/>
    <text x="${x}" y="${f2(ty)}" font-size="${f2(14*u)}" text-anchor="middle" stroke="#fffbef" stroke-width="${f2(4*u)}" paint-order="stroke" fill="#173a33">${s.n}</text></g>`}).join('')}
function routeSvg(u,pts,marks){if(pts.length<2)return '';let s=`<polyline points="${pl(pts)}" fill="none" stroke="#fffbef" stroke-width="${f2(11*u)}" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${pl(pts)}" fill="none" stroke="#f2553f" stroke-width="${f2(6*u)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  // little arrows every few metres so the direction reads at a glance
  const gap=Math.max(5,46*u);let acc=gap*.6;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-3)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,an=Math.atan2(dz,dx)*180/Math.PI;
    while(acc<L){const x=a[0]+dx*acc,z=a[1]+dz*acc;s+=`<path d="M${f2(-2.2*u)} ${f2(-2.6*u)}L${f2(1.8*u)} 0L${f2(-2.2*u)} ${f2(2.6*u)}" transform="translate(${f2(x)} ${f2(z)}) rotate(${an.toFixed(0)})" fill="none" stroke="#fffbef" stroke-width="${f2(1.6*u)}" stroke-linecap="round" stroke-linejoin="round"/>`;acc+=gap}acc-=L}
  const seen={};marks.forEach((m,k)=>{if(k===0)return;const [x,z]=pts[m.i],n=seen[m.id]=(seen[m.id]||0)+1,ox=(13+(n-1)*15)*u;
    s+=`<g transform="translate(${f2(x+ox)} ${f2(z-13*u)})"><circle r="${f2(8.5*u)}" fill="#f2553f" stroke="#fffbef" stroke-width="${f2(2*u)}"/><text y="${f2(4*u)}" font-size="${f2(11*u)}" text-anchor="middle" fill="#fff">${k}</text></g>`});return s}
function mapK(svg){const r=svg.getBoundingClientRect();return r.width>0?r.width/MV.w:5}
function drawPlan(){const svg=$('msvg');if(!svg.firstChild)svg.innerHTML=mapBase()+'<g id="mroute"></g><g id="mstops"></g><g id="mme"></g>';
  const u=1/mapK(svg),R=planPts();$('mroute').innerHTML=routeSvg(u,R.pts,R.marks);$('mstops').innerHTML=stopsSvg(u,WP.stops);
  $('mme').innerHTML=`<g transform="translate(${GATE[0]-2.2} ${GATE[1]}) scale(${f2(u*1.1)})"><ellipse rx="11" ry="9" fill="#d4f0b2" stroke="#173a33" stroke-width="2.4"/><circle cx="12" cy="0" r="4.5" fill="#fff" stroke="#173a33" stroke-width="2.2"/></g>`;
  const n=WP.stops.length-1,list=n&&WP.stops[n]!=='home'?WP.stops.concat('home'):WP.stops,ln=list.length-1;
  $('course').innerHTML=list.map((id,i)=>`<li class="${i===0?'st0':i===ln&&n?'stn':''}"><span class="cn">${i===0?'출발':i===ln&&n?'도착':i}</span>${VSTOP[id].n}${i===ln&&n&&i>n?' (돌아오기)':''}${id==='garden'?farmNote():''}</li>`).join('');
  $('mstat').textContent=n?`거리 ${Math.round(R.len)}m · 걸어서 약 ${mmss(R.len/(WSPEED*.8*gSpd()))} · 들르는 곳 ${n}군데`:'지도에서 들를 곳을 차례로 눌러 코스를 만들어 주세요. 길을 따라 가장 가까운 길로 이어져요.'+(S.stage===2?` 아직 어린 거북이라 다녀오는 길이 ${JUVMAX}m 안인 곳만 갈 수 있어요.`:'');
  $('wundo').disabled=!n;$('wclear').disabled=!n;$('whome').hidden=true;$('wgo').disabled=!n}
const mapRO=new ResizeObserver(()=>{if($('ov-walk').classList.contains('on'))drawPlan()});mapRO.observe($('map'));
function openWalk(){if(!ready||RC.on||WK.on)return;closeFan();endFace(false);
  if(S.hunger<20){note(`${jo(NM(),'이','가')} 배가 고파서 산책 갈 힘이 없어요. 먹이를 먼저 주세요.`);return}
  $('wpre').innerHTML=WPRE.map((p,i)=>`<button class="chip" data-pre="${i}">${p.n}</button>`).join('');
  show('walk');drawPlan();ensureVillage()}
$('msvg').addEventListener('click',e=>{const g=e.target.closest('[data-stop]');if(g)planAdd(g.dataset.stop)});
$('msvg').addEventListener('keydown',e=>{const g=e.target.closest('[data-stop]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();planAdd(g.dataset.stop)}});
$('wpre').addEventListener('click',e=>{const b=e.target.closest('[data-pre]');if(b)planSet(WPRE[+b.dataset.pre].s)});
$('wundo').addEventListener('click',planUndo);
$('wclear').addEventListener('click',()=>{WP.stops=['home'];WP.legs=[];drawPlan()});
$('whome').addEventListener('click',()=>planAdd('home'));
$('wgo').addEventListener('click',()=>{if(WP.stops.length>1)startWalk()});

/* --- loading the village (lazy: only when the first walk is planned) --- */
const VSH={time:{value:0}};
const VVS=`attribute vec2 uv2;varying vec2 vUv,vLm;varying vec3 vCol,vW,vN;uniform float time;
#ifdef CROWD
uniform float cheer;
#endif
#include <common>
#include <fog_pars_vertex>
void main(){vUv=uv;vLm=uv2;
#ifdef USE_COLOR_ALPHA
vCol=color.rgb;
#elif defined(USE_COLOR)
vCol=color;
#else
vCol=vec3(1.0);
#endif
vec4 wp=modelMatrix*vec4(position,1.0);
#ifdef SWAY
float hh=max(0.0,wp.y-1.1);wp.x+=sin(time*1.3+wp.x*.35+wp.z*.21)*.028*hh;wp.z+=cos(time*1.1+wp.x*.27-wp.z*.3)*.022*hh;
#endif
#ifdef CROWD
float ph=uv.x*6.2832;wp.y+=max(0.0,sin(time*(8.0+uv.x*4.0)+ph*5.0))*cheer*.045+sin(time*1.6+ph)*.003;
#endif
vW=wp.xyz;vN=normalize(mat3(modelMatrix)*normal);vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const VFS=`uniform sampler2D lm,tex;uniform float lmScale,texS,texK,expo;uniform vec3 texMean,skyH,skyZ;varying vec2 vUv,vLm;varying vec3 vCol,vW,vN;
#include <common>
#include <fog_pars_fragment>
#ifdef CAUST
uniform float time;
vec2 ch2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float cvor(vec2 p,float t){vec2 i=floor(p),f=fract(p);float d1=8.0,d2=8.0;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=ch2(i+g);o=.5+.42*sin(t+6.2832*o);float d=length(g+o-f);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}return d2-d1;}
float caus(vec2 p,float t){return pow(1.0-smoothstep(0.0,.32,cvor(p,t)),3.0)*.65+pow(1.0-smoothstep(0.0,.24,cvor(p*1.7+3.1,t*1.25)),3.0)*.45;}
#endif
void main(){vec3 a=vCol;
#ifdef TEX
vec3 t=texture2D(tex,vUv*texS).rgb;
#ifdef UNTILE
{vec2 q=vUv*texS;vec3 t2=texture2D(tex,vec2(q.x*.8-q.y*.6,q.x*.6+q.y*.8)*.43+.31).rgb;   // a second, turned and larger copy hides the repeat
float w=.5+.5*sin(vW.x*.37+sin(vW.z*.29)*1.7)*sin(vW.z*.41+1.3);t=mix(t,t2,.25+.5*w);
t=mix(t,texMean,.45*smoothstep(6.0,30.0,distance(vW,cameraPosition)));}
#endif
a*=mix(vec3(1.0),t/texMean,texK);
#endif
vec3 L=pow(texture2D(lm,vLm).rgb,vec3(2.2))*lmScale;
#ifdef SOFTSH
L=mix(L,dot(L,vec3(.3,.59,.11))*vec3(1.03,1.0,.97),.42);
#endif
vec3 c=a*L*expo;
#ifdef CAUST
if(vW.y<-.004){float dp=clamp(-vW.y/.16,0.0,1.0),sh=clamp(dot(L,vec3(.333))/1.2,0.0,1.0);
c=c*mix(vec3(1.0),vec3(.62,.86,.93),.3+.7*dp)+a*caus(vW.xz*6.5,time*1.5)*sh*sh*.85*expo;}
#endif
#ifdef GLASS
vec3 Vd=normalize(vW-cameraPosition),N=normalize(vN);if(dot(N,Vd)>0.0)N=-N;vec3 R=reflect(Vd,N);float f=pow(1.0-max(0.0,dot(-Vd,N)),3.0);
c+=mix(skyH*.55,skyZ,clamp(R.y*2.0,0.0,1.0))*(.1+.55*f);
#endif
gl_FragColor=vec4(c,1.0);
#include <tonemapping_fragment>
#include <encodings_fragment>
#include <fog_fragment>
}`;
const VFT=`uniform sampler2D lm,splat,tG,tD,tS,tC;uniform vec4 gb;uniform float lmScale,expo;uniform vec3 mG;varying vec2 vUv,vLm;varying vec3 vCol,vW,vN;
#include <common>
#include <fog_pars_fragment>
void main(){vec2 p=vW.xz;vec4 w=texture2D(splat,vec2((p.x-gb.x)*gb.z,(p.y-gb.y)*gb.w));
vec3 g=texture2D(tG,p*.4).rgb;float m=texture2D(tG,p*.023+.31).g/mG.g;g*=.82+.3*m;g=mix(g,g*vec3(1.08,1.0,.8),smoothstep(.9,1.25,texture2D(tG,p*.011).g/mG.g));
vec3 d=texture2D(tD,p*.33).rgb,s=texture2D(tS,p*.4).rgb,cb=texture2D(tC,p*.5).rgb;
vec3 a=g*(1.0-min(1.0,w.r+w.g+w.b))+d*w.r+s*w.g+cb*w.b;float sx=21.0+1.5*sin(p.y/9.0+.3)-1.5*sin(.3);vec2 pd=p-vec2(-9.0,-12.0);float pa=atan(pd.y,pd.x),pr=5.4*(1.0+.07*sin(pa*3.0+.5)+.04*sin(pa*5.0+2.0));
float wet=clamp(1.0-smoothstep(1.6,2.5,abs(p.x-sx))+1.0-smoothstep(-.4,.3,length(pd)-pr),0.0,1.0);a*=1.0-.35*wet;
vec3 L=pow(texture2D(lm,vLm).rgb,vec3(2.2))*lmScale;L=mix(L,dot(L,vec3(.3,.59,.11))*vec3(1.03,1.0,.97),.42);gl_FragColor=vec4(a*L*expo,1.0);
#include <tonemapping_fragment>
#include <encodings_fragment>
#include <fog_fragment>
}`;
const VFW=`uniform sampler2D nrm;uniform float time,flow;uniform vec3 sunD,deep,skyH,skyZ;varying vec3 vW;
#include <common>
#include <fog_pars_fragment>
void main(){vec2 p=vW.xz;vec3 n1=texture2D(nrm,p*.32+vec2(time*.015,time*.16*flow)).xyz*2.0-1.0,n2=texture2D(nrm,p*.19-vec2(time*.03,time*.09*flow+time*.02)).xyz*2.0-1.0;
vec3 N=normalize(vec3(n1.x+n2.x,3.2,n1.y+n2.y)),Vd=normalize(cameraPosition-vW);float fr=.02+.98*pow(1.0-max(dot(N,Vd),0.0),5.0);
vec3 R=reflect(-Vd,N),sky=mix(skyH,skyZ,clamp(R.y*1.4,0.0,1.0));vec3 c=mix(deep,sky,fr*.85);
c+=vec3(1.0,.95,.85)*pow(max(dot(R,-sunD),0.0),260.0)*5.0;gl_FragColor=vec4(c,mix(.55,.92,fr));
#include <tonemapping_fragment>
#include <encodings_fragment>
#include <fog_fragment>
}`;
const VWVS=`varying vec3 vW;
#include <common>
#include <fog_pars_vertex>
void main(){vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const VSKY=`uniform vec3 hz,zen,gnd,sunD;uniform float time;varying vec3 vD;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.0,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p*=2.03;a*=.5;}return s;}
void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=y>0.0?mix(hz,zen,pow(clamp(y,0.0,1.0),.5)):mix(hz,gnd,clamp(-y*5.0,0.0,1.0));
if(y>.01){vec2 cp=d.xz/(y+.15)*1.3+vec2(time*.006,time*.002);float cl=smoothstep(.5,.8,fb(cp));c=mix(c,vec3(1.0,.99,.97)*mix(.86,1.06,fb(cp*2.3+3.0)),cl*smoothstep(.01,.25,y)*.9);}
float s=max(dot(d,-sunD),0.0);c+=vec3(1.0,.92,.75)*(pow(s,900.0)*12.0+pow(s,10.0)*.18);gl_FragColor=vec4(c,1.0);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`;
const TILES={pool:[0.6378,0.6378,0.6378],paver:[0.6163,0.6163,0.6163],grass:[0.094,0.2256,0.0377],dirt:[0.3562,0.2259,0.1164],sand:[0.6194,0.5041,0.3213],cobble:[0.4321,0.388,0.3135],plaster:[0.7964,0.7962,0.7964],roof:[0.5155,0.5155,0.5155],wood:[0.6232,0.6232,0.6232],stone:[0.3798,0.3838,0.3878]};
const VMAT={v_plaster:['plaster',.5,1],v_roof:['roof',.5,1],v_wood:['wood',1,1],v_stone:['stone',.5,1],v_leaf:['grass',.7,.55],v_soil:['dirt',.5,1],v_bark:['wood',1.6,.35]};
const VGRP=['vg_ground','vg_build','vg_props','vg_trees','vg_far'];
function walkFail(){VWload=null;$('wload').textContent='마을을 불러오지 못했어요. 잠시 뒤 다시 해 주세요.';setTimeout(()=>{if(!WK.on){$('wload').hidden=true;document.body.classList.remove('walking')}},2600)}
function ensureVillage(cb){if(VW){if(cb)cb();return}if(VWload){if(cb)VWload.push(cb);return}VWload=cb?[cb]:[];
  const m=new THREE.LoadingManager(),tl2=new THREE.TextureLoader(m);let gp=0,ld=[0,1];const prog=()=>{const p=Math.round((gp*.6+ld[0]/Math.max(1,ld[1])*.4)*100);$('wload').textContent=`마을로 가는 중이에요... ${Math.min(99,p)}%`};
  m.onProgress=(u,a,b)=>{ld=[a,b];prog()};
  const lms={};for(const g of VGRP){const t=tl2.load(`${A}${g}_lm.webp`);t.flipY=false;lms[g]=t}
  const tiles={};for(const k in TILES){const t=tl2.load(`${A}tile_${k}.webp`);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());tiles[k]=t}
  const splat=tl2.load(`${A}village_splat.webp`);splat.flipY=false;
  let gltf=null;const fl=new THREE.FileLoader(m);fl.setResponseType('text');
  fl.load(A+'village-glb.b64.txt',t=>parseB64(m,t,'vparse',g=>{gltf=g}),
    e=>{if(e.total){gp=e.loaded/e.total;prog()}},e=>console.error(e));
  PLANTS.load(A);
  m.onLoad=()=>PLANTS.ready(()=>{if(!gltf){walkFail();return}
    try{buildVillage(gltf,lms,tiles,splat)}catch(e){console.error(e);walkFail();return}
    const q=VWload;VWload=null;q.forEach(f=>f())})}
const WASM_OK=(()=>{try{return typeof WebAssembly==='object'&&!!new WebAssembly.Module(Uint8Array.of(0,97,115,109,1,0,0,0))}catch(e){return false}})();   // else the plain-JS decoder
function mkDraco(m){const dl=new THREE.DRACOLoader(m);
  // the decoder ships with the page (the page may not fetch from other hosts): wrapper as text, wasm as base64 text
  dl._loadLibrary=function(url,rt){const f=new THREE.FileLoader(this.manager);f.setResponseType('text');const nm={'draco_wasm_wrapper.js':'draco-wrapper.txt','draco_decoder.wasm':'draco-wasm.b64.txt','draco_decoder.js':'draco-decoder.txt'}[url];
    return new Promise((res,rej)=>f.load(A+nm,x=>res(rt==='arraybuffer'?b64buf(x):x),undefined,rej))};
  dl.setDecoderConfig({type:WASM_OK?'wasm':'js'});return dl}
// decode a base64 GLB with Draco; a decode that never answers ends after a minute, so the caller can fall back
function parseB64(m,t,tag,cb){m.itemStart(tag);let end=false;const dl=mkDraco(m),fin=g=>{if(end)return;end=true;clearTimeout(to);if(g)cb(g);dl.dispose();m.itemEnd(tag)};
  const to=setTimeout(()=>{console.error(tag+': decoding timed out');fin(null)},60000);
  try{new THREE.GLTFLoader().setDRACOLoader(dl).parse(b64buf(t),A,fin,e=>{console.error(e);fin(null)})}catch(e){console.error(e);fin(null)}}
// text drawn on a canvas does not wait for the web font: draw now, and once more when the letters it needs have arrived
function fontThen(text,px,draw){draw();try{if(document.fonts&&document.fonts.load)document.fonts.load(px+'px Jua',text).then(draw,()=>{})}catch(_){}}
function signTex(text,col){const c=document.createElement('canvas');c.width=512;c.height=112;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=4;
  fontThen(text,72,()=>{x.fillStyle='#fff6e2';x.fillRect(0,0,512,112);x.strokeStyle='#6b4a2e';x.lineWidth=10;x.strokeRect(5,5,502,102);x.fillStyle=col;x.font='72px Jua, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,60);t.needsUpdate=true});
  return t}
function placeTag(text){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  fontThen(text,64,()=>{x.clearRect(0,0,512,128);x.font='64px Jua, sans-serif';const w=Math.min(500,x.measureText(text).width+70);
    x.fillStyle='rgba(255,251,239,.94)';x.strokeStyle='#1f5a4e';x.lineWidth=8;const l=(512-w)/2;x.beginPath();x.moveTo(l+40,10);x.arcTo(l+w-4,10,l+w-4,108,40);x.arcTo(l+w-4,108,l+4,108,40);x.arcTo(l+4,108,l+4,10,40);x.arcTo(l+4,10,l+w,10,40);x.closePath();x.fill();x.stroke();
    x.fillStyle='#173a33';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,62);t.needsUpdate=true});
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));sp.scale.set(2.4,.6,1);return sp}
/* --- 페더스: the neighbour, a small round all-black penguin with a cream face, a yellow crest and a striped scarf (own design; forward is +x, like the turtle) --- */
let PGM=null;
function pengMats(){if(PGM)return PGM;const M=(c,r)=>new THREE.MeshStandardMaterial({color:lc(c),roughness:r==null?.85:r});
  const cv=document.createElement('canvas');cv.width=64;cv.height=16;const x=cv.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=i%2?'#fff6e2':'#2fa89c';x.fillRect(i*8,0,8,16)}
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(2,1);
  return PGM={navy:M('#25282e'),cream:M('#fff6e6'),beak:M('#ff9a3c',.6),foot:M('#ff8a2a',.7),eye:M('#1b1f2a',.25),hi:new THREE.MeshBasicMaterial({color:0xffffff}),cheek:M('#ff9fb4'),crest:M('#ffd23f',.7),teal:M('#2fa89c',.95),scarf:new THREE.MeshStandardMaterial({map:tx,roughness:.95})}}
function buildPeng(shadow){const M=pengMats(),o=new THREE.Group(),G=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g},
    mk=(p,geo,mat,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(sx)m.scale.set(sx,sy,sz);m.castShadow=!!shadow;m.receiveShadow=false;p.add(m);return m},sp=(r,w,h)=>new THREE.SphereGeometry(r,w||18,h||12);
  const body=G(o,0,.016,0);   // its pivot is on the ground between the feet: the waddle rocks about it
  mk(body,sp(.1,24,16),M.navy,0,.1,0,.76,1,.84);mk(body,sp(.1,24,16),M.navy,.024,.088,0,.6,.84,.66);
  mk(body,new THREE.ConeGeometry(.022,.05,10),M.navy,-.07,.032,0).rotation.z=1.05;
  mk(body,new THREE.TorusGeometry(.055,.019,10,24),M.scarf,.004,.178,0).rotation.x=Math.PI/2;
  {const tl=G(body,.03,.172,.056);tl.rotation.set(.16,0,-.1);[M.teal,M.cream,M.teal].forEach((m,i)=>mk(tl,new THREE.BoxGeometry(.016,.026,.036),m,0,-.02-i*.026,0))}
  const head=G(body,0,.19,0);mk(head,sp(.07,24,16),M.navy,0,.05,0);
  for(const s of [-1,1]){mk(head,sp(.052,20,14),M.cream,.026,.052,s*.022);mk(head,sp(.013),M.cheek,.0695,.034,s*.046,.4,.8,1)}
  const eyes=[-1,1].map(s=>{const e=mk(head,sp(.013,14,10),M.eye,.073,.06,s*.027);mk(e,sp(.0045,8,6),M.hi,.009,.005,-s*.004);return e});
  const bk=G(head,.072,.04,0),cone=(r,h)=>new THREE.ConeGeometry(r,h,12);
  {const u=mk(bk,cone(.019,.042),M.beak,.016,.004,0,.6,1,1);u.rotation.z=-Math.PI/2}
  const beak=G(bk,0,-.002,0);{const l=mk(beak,cone(.015,.03),M.beak,.011,-.005,0,.4,1,1);l.rotation.z=-Math.PI/2}
  for(const i of [-1,0,1]){const f=mk(head,sp(.014,10,8),M.crest,-.01-Math.abs(i)*.004,.128-Math.abs(i)*.006,i*.015,.45,1.9,.4);f.rotation.set(i*.5,0,.55)}
  const wings=[-1,1].map(s=>{const w=G(body,0,.168,s*.079);mk(w,sp(.03,16,10),M.navy,0,-.058,0,.8,2.2,.32);w.userData.s=s;return w});
  const feet=[-1,1].map(s=>{const f=G(o,.005,.008,s*.04);mk(f,sp(.03,14,8),M.foot,.022,.003,0,1.3,.3,.95);return f});
  return{o,body,head,eyes,beak,wings,feet,peng:1,top:.326,gk:0,ln:0,hz:0,hy:0,fl:0,sq:0}}
// an: '' idle, 'nod' a bow with a flutter of the flippers, 'eat' pecking, 'nap' dozing on its feet; sqz (0..1, set by the game) is a quick duck of the head
function animPeng(r,cyc,v,turn,dt,an,t){t=t||0;const mv=v>.04||turn,z=Math.min(1,dt*8);r.gk+=((mv?1:0)-r.gk)*Math.min(1,dt*(mv?10:6));const k=r.gk,C=cyc*Math.PI*2,run=Math.min(1,v/.4);
  let ln=0,hz=0,hy=0,fl=0,open=0,sq=r.sqz||0;
  if(an==='nod'){const p=Math.max(0,Math.sin(t*6.5));ln=-.16*p;hz=-.5*p;fl=t<1.1?.45+.45*Math.sin(t*20):0}
  else if(an==='eat'){const p=Math.max(0,Math.sin(t*7));ln=-.5*p;hz=-.4*p;open=p<.35?.55:0;fl=.1}
  else if(an==='nap'){ln=-.06;hz=-.55+Math.sin(t*1.6)*.04;sq+=.03+.03*Math.sin(t*1.6)}
  else if(!mv){hy=Math.sin(tm*.55+1.3)*.4*(1-k);hz=Math.sin(tm*.8)*.05;fl=Math.max(0,Math.sin(tm*.37+2)-.93)*9*(.5+.5*Math.sin(tm*24))}
  if(mv)fl=Math.max(fl,.25+.55*run+Math.sin(C*2)*.12);
  r.ln+=(ln-r.ln)*Math.min(1,z*1.5);r.hz+=(hz-r.hz)*Math.min(1,z*1.5);r.hy+=(hy-r.hy)*Math.min(1,dt*3);r.fl+=(fl-r.fl)*Math.min(1,dt*14);r.sq+=(sq-r.sq)*Math.min(1,dt*16);
  const roll=Math.sin(C)*.17*k;
  r.body.rotation.set(roll,0,r.ln);r.body.position.y=.016+Math.abs(Math.sin(C))*.007*k;r.body.scale.set(1+r.sq*.5,1-r.sq+(mv?0:Math.sin(tm*2.1)*.008),1+r.sq*.5);
  r.head.rotation.set(-roll*.7,r.hy,r.hz+(mv?Math.sin(C*2)*.04:0));r.beak.rotation.z=-open;
  r.wings.forEach(w=>{const s=w.userData.s;w.rotation.set(-s*(.26+r.fl*.95),0,mv?Math.sin(C)*s*.3*k:0)});
  r.feet.forEach((f,i)=>{const ph=C+i*Math.PI,st=k*Math.min(1,v/.2+(turn?.5:0));f.position.x=.005+Math.sin(ph)*.02*st;f.position.y=.008+Math.max(0,Math.cos(ph))*.013*st;f.rotation.z=Math.max(0,Math.cos(ph))*.35*st});
  const bl=an==='nap'||Math.sin(tm*.9+1)>.985?.12:1;r.eyes.forEach(e=>{e.scale.y=bl});
  return 0}
function cloneTurtle(shell){const o=W.turtle.clone(true);
  o.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=false;if(shell&&m.material&&/shell/i.test(m.material.name)){m.material=m.material.clone();m.material.color.copy(lc(shell))}}});
  const g=n=>o.getObjectByName(n),r={o,head:g('t_head'),body:g('t_body'),skull:g('t_skull'),mouth:g('t_mouth'),eyes:['t_eyeL','t_eyeR'].map(g).filter(Boolean),legs:['t_legFL','t_legFR','t_legBL','t_legBR'].map(g)};
  r.head.position.x=W.headX;r.head.scale.setScalar(1);r.head.rotation.set(0,0,0);r.body.position.y=W.bodyY;r.body.rotation.set(0,0,0);r.legs.forEach((l,j)=>{l.scale.setScalar(1);l.position.y=W.legY[j];l.rotation.set(0,0,0)});
  for(const n of ['t_eyeL','t_eyeR','t_mouth','t_tail']){const e=g(n);if(e)e.scale.setScalar(1)}return r}
/* --- roadside life, drawn live over the baked village: grass tufts, wild flowers, butterflies, birds, drifting fluff --- */
function buildVLife(s,splat,lmPix){
  const G=VG.ground,r=rng(77),lv=QS.lv,sp=(()=>{try{return readPixels(splat.image)}catch(e){return null}})();
  const segs=VG.edges.filter(e=>e[2]!=='bridge').map(([a,b,k])=>({A:VNODE[a],B:VNODE[b],h:(k==='path'?VG.pathW:VG.roadW)/2,L:Math.hypot(VNODE[b][0]-VNODE[a][0],VNODE[b][1]-VNODE[a][1])}));
  const dseg=(x,z,A,B)=>{const dx=B[0]-A[0],dz=B[1]-A[1],t=Math.max(0,Math.min(1,((x-A[0])*dx+(z-A[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-A[0]-dx*t,z-A[1]-dz*t)};
  const pix=(p,x,z)=>((Math.max(0,Math.min(p.h-1,Math.floor((z-G.z0)/(G.z1-G.z0)*p.h))))*p.w+Math.max(0,Math.min(p.w-1,Math.floor((x-G.x0)/(G.x1-G.x0)*p.w))))*4;
  const doors=VG.stops.map(st=>[VNODE[st.node],st.look]);
  const ok=(x,z,m)=>{if(x<G.x0+2||x>G.x1-2||z<G.z0+2||z>G.z1-2)return false;
    if(sp){const k=pix(sp,x,z);if(sp.d[k]+sp.d[k+1]+sp.d[k+2]>46)return false}
    for(const g of segs)if(dseg(x,z,g.A,g.B)<g.h+m)return false;
    for(const d of doors)if(dseg(x,z,d[0],d[1])<1)return false;
    for(const b of VG.buildings)if(Math.abs(x-b.x)<b.w/2+.45&&Math.abs(z-b.z)<b.d/2+.45)return false;
    for(const t of VG.trees)if(Math.abs(x-t.x)<.6&&Math.abs(z-t.z)<.6)return false;
    if(Math.hypot(x-VG.pond.x,z-VG.pond.z)<VG.pond.r+.7)return false;
    if(Math.abs(x-(21+1.5*Math.sin(z/9+.3)-1.5*Math.sin(.3)))<VG.streamW/2+.9)return false;
    for(const q of [VG.playground,VG.garden])if(x>q.x0-.3&&x<q.x1+.3&&z>q.z0-.3&&z<q.z1+.3)return false;
    return true};
  // the baked light where something stands, softened the same way as the ground shader does
  const light=(x,z,c)=>{let R=1.2,Gc=1.2,B=1.2;if(lmPix){const k=pix(lmPix,x,z),d=lmPix.d;R=Math.pow(d[k]/255,2.2)*VLM;Gc=Math.pow(d[k+1]/255,2.2)*VLM;B=Math.pow(d[k+2]/255,2.2)*VLM;const y=R*.3+Gc*.59+B*.11;R+=(y*1.03-R)*.42;Gc+=(y-Gc)*.42;B+=(y*.97-B)*.42}return c.setRGB(R,Gc,B)};
  const tot=segs.reduce((a,g)=>a+g.L,0),PK=VG.park,near=(d0,d1,pw)=>{if(r()<.22)for(let n=0;n<20;n++){const x=PK.x0+.6+r()*(PK.x1-PK.x0-1.2),z=PK.z0+.6+r()*(PK.z1-PK.z0-1.2);if(ok(x,z,.3))return[x,z]}
    for(let n=0;n<40;n++){let u=r()*tot,g=segs[0];for(const q of segs){if(u<q.L){g=q;break}u-=q.L}
      const t=r(),dx=(g.B[0]-g.A[0])/g.L,dz=(g.B[1]-g.A[1])/g.L,d=(g.h+d0+(d1-d0)*Math.pow(r(),pw))*(r()<.5?-1:1),x=g.A[0]+dx*g.L*t-dz*d,z=g.A[1]+dz*g.L*t+dx*d;if(ok(x,z,d0*.8))return[x,z]}return null};
  const sway=(m,k)=>{m.onBeforeCompile=sh=>{sh.uniforms.uT=VSH.time;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{vec4 ip=instanceMatrix*vec4(0.0,0.0,0.0,1.0);float sw=sin(uT*1.6+ip.x*1.3+ip.z*1.1)+.5*sin(uT*3.1+ip.x*.7-ip.z*.9);transformed.x+=sw*transformed.y*transformed.y*${k.toFixed(2)};transformed.z+=sw*transformed.y*transformed.y*${(k*.6).toFixed(2)};}
#endif`)};return m};
  const geo=(P,C)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g};
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),Sv=V(),Pv=V(),col=new THREE.Color(),L=new THREE.Color(),life={flies:{flies:[]},birds:[]};
  { // grass tufts: seven tapering blades leaning outward
    const P=[],C=[],b0=[.09,.22,.035],b1=[.17,.42,.07],b2=[.3,.6,.12];
    for(let i=0;i<9;i++){const a=i/9*6.283+r()*.6,h=.055+r()*.075,w=.009+r()*.005,ln=.5+r()*.9,cx=Math.cos(a),cz=Math.sin(a),px=-cz*w,pz=cx*w,x0=cx*.03*r(),z0=cz*.03*r(),x1=x0+cx*h*ln*.45,z1=z0+cz*h*ln*.45,x2=x0+cx*h*ln,z2=z0+cz*h*ln;
      P.push(x0-px,0,z0-pz,x0+px,0,z0+pz,x1+px*.7,h*.55,z1+pz*.7, x0-px,0,z0-pz,x1+px*.7,h*.55,z1+pz*.7,x1-px*.7,h*.55,z1-pz*.7, x1-px*.7,h*.55,z1-pz*.7,x1+px*.7,h*.55,z1+pz*.7,x2,h,z2);
      C.push(...b0,...b0,...b1,...b0,...b1,...b1,...b1,...b1,...b2)}
    const n=[1500,3600,3600][lv],im=new THREE.InstancedMesh(geo(P,C),sway(new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),.3),n);let c=0;
    for(let i=0;i<n*3&&c<n;i++){const p=near(.12,3.4,1.7);if(!p)continue;const sc=.8+r()*.9;M.compose(Pv.set(p[0],0,p[1]),Q.setFromEuler(E.set(0,r()*6.283,0)),Sv.set(sc,sc*(.8+r()*.5),sc));im.setMatrixAt(c,M);
      light(p[0],p[1],L);const v=.85+r()*.35;im.setColorAt(c,col.setRGB(L.r*v*(.9+r()*.25),L.g*v,L.b*v*(.8+r()*.3)));c++}
    im.count=c;im.frustumCulled=false;s.add(im);life.tufts=im;life.tn=c}
  { // wild flowers in patches of one colour; a butterfly keeps to some of them
    const SP=[],SC=[],HP=[],HC=[],g0=[.07,.2,.03],g1=[.2,.45,.08];
    for(let i=0;i<3;i++){const a=i*2.094,b=a+2.094,w=.004;SP.push(Math.cos(a)*w,0,Math.sin(a)*w,Math.cos(b)*w,0,Math.sin(b)*w,0,1,0);SC.push(...g0,...g0,...g1)}
    for(const sg of [-1,1]){const a=sg*.9;SP.push(0,.3,0,Math.cos(a)*.04,.5,Math.sin(a)*.04,Math.cos(a)*.028,.26,Math.sin(a)*.028);SC.push(...g1,...g1,...g0)}   // two leaves
    for(let i=0;i<6;i++){const a=i/6*6.283,b=a+.62,c2=a-.62,R=1;HP.push(0,0,0,Math.cos(c2)*R*.55,.28,Math.sin(c2)*R*.55,Math.cos(a)*R,.5,Math.sin(a)*R, 0,0,0,Math.cos(a)*R,.5,Math.sin(a)*R,Math.cos(b)*R*.55,.28,Math.sin(b)*R*.55);
      for(let k=0;k<2;k++)HC.push(.72,.72,.72,.95,.95,.95,1,1,1)}
    for(let i=0;i<6;i++){const a=i/6*6.283,b=a+1.0472;HP.push(0,.42,0,Math.cos(b)*.32,.2,Math.sin(b)*.32,Math.cos(a)*.32,.2,Math.sin(a)*.32);HC.push(1.6,1.15,.2,1.3,.9,.12,1.3,.9,.12)}
    const np=[36,70,100][lv],cap=np*9,st=new THREE.InstancedMesh(geo(SP,SC),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),cap),hd=new THREE.InstancedMesh(geo(HP,HC),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),cap);
    const tints=[[1,1,1],[1,.86,.25],[1,.55,.7],[.74,.6,1],[1,.6,.3],[1,1,1],[.98,.42,.4]],spots=[];let c=0;
    for(let p=0;p<np;p++){const ctr=near(.4,2.0,1.4);if(!ctr)continue;const tn=tints[p%tints.length],m=5+(r()*5|0);let put=0;
      for(let i=0;i<m&&c<cap;i++){const a=r()*6.283,d=Math.sqrt(r())*.55,x=ctr[0]+Math.cos(a)*d,z=ctr[1]+Math.sin(a)*d;if(!ok(x,z,.3))continue;const h=.14+r()*.13,hr=.04+r()*.022,ry=r()*6.283,tx=(r()-.5)*.7,tz=(r()-.5)*.7;
        Q.setFromEuler(E.set(tx,ry,tz));M.compose(Pv.set(x,0,z),Q,Sv.set(1,h,1));st.setMatrixAt(c,M);Pv.set(0,h,0).applyQuaternion(Q).add(V().set(x,0,z));M.compose(Pv,Q,Sv.set(hr,hr,hr));hd.setMatrixAt(c,M);
        light(x,z,L);const k=Math.min(.95,Math.max(L.r,L.g,L.b))/Math.max(.001,Math.max(L.r,L.g,L.b));st.setColorAt(c,col.setRGB(L.r,L.g,L.b));hd.setColorAt(c,col.setRGB(L.r*k*tn[0],L.g*k*tn[1],L.b*k*tn[2]));c++;put++}
      if(put>2)spots.push([ctr[0],ctr[1],tn])}
    st.count=hd.count=c;st.frustumCulled=hd.frustumCulled=false;s.add(st,hd);
    const hex=t=>'#'+new THREE.Color(t[0],t[1],t[2]).getHexString(),nb=[5,9,13][lv],list=[];for(let i=0;i<spots.length&&list.length<nb;i+=Math.max(1,Math.floor(spots.length/nb))){const q=spots[i];list.push([q[0],q[1],['#fff6dc','#ffd76a','#ff9fc0','#b79cff','#ffffff'][list.length%5],.7+r()*.5,.26+r()*.14])}
    pflies(life.flies,s,list);life.spots=spots}
  { // birds: a small flock circling over the roofs, wings beating
    const wing=sg=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.09,0,0,.1,sg*.46,0,.02, 0,0,-.09,sg*.46,0,.02,sg*.3,0,-.12],3));return g},bm=new THREE.MeshBasicMaterial({color:lc('#39424f'),side:THREE.DoubleSide}),WL=wing(-1),WR=wing(1),BG=new THREE.ConeGeometry(.045,.34,5);BG.rotateX(Math.PI/2);
    const flock=(cx,cz,R,H,w,n,ph)=>{for(let i=0;i<n;i++){const g=new THREE.Group(),a=new THREE.Mesh(WL,bm),b=new THREE.Mesh(WR,bm);g.add(new THREE.Mesh(BG,bm),a,b);g.scale.setScalar(.9+r()*.3);s.add(g);
        life.birds.push({g,a,b,cx,cz,R:R+(i%2?1:-1)*Math.ceil(i/2)*1.1,H:H+(r()-.5)*.8,w,ph:ph-Math.ceil(i/2)*.045*Math.sign(w),fl:r()*6.283})}};
    flock(-9,-6,27,12.5,.085,5,0);flock(8,6,36,16,-.06,4,2.2)}
  { // fluff drifting on the wind, kept around the camera
    const n=80,P=[];for(let i=0;i<n;i++)P.push(r()*16,r()*4.5,r()*16);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:VSH.time,cp:{value:V()},pk:{value:600}},
      vertexShader:`uniform float time,pk;uniform vec3 cp;varying float vA;void main(){vec3 p=position+vec3(time*.22+sin(time*.5+position.z)*.4,sin(time*.35+position.x*2.0)*.35,time*.1);
p.xz=mod(p.xz-cp.xz+8.0,16.0)-8.0+cp.xz;p.y=mod(p.y,4.5)+.12;vec4 mv=viewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;float d=-mv.z;gl_PointSize=clamp(.03*pk/d,1.0,14.0);vA=smoothstep(.5,1.6,d)*(1.0-smoothstep(5.5,8.0,length(p.xz-cp.xz)));}`,
      fragmentShader:`varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.12,d)*.75*vA;if(a<.01)discard;gl_FragColor=vec4(1.0,.99,.94,a);}`});
    const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.renderOrder=3;s.add(pts);life.fluff=m;life.pts=pts}
  return life}
function vlifeDraw(){const F=VW.life;if(!F)return;pfliesDraw(F.flies);F.tufts.count=Math.min(F.tn,[1000,2200,3600][QS.lv]);if(F.pts)F.pts.visible=QS.lv>0;
  for(const b of F.birds){const a=tm*b.w+b.ph,g=b.g;g.position.set(b.cx+Math.cos(a)*b.R,b.H+Math.sin(tm*.7+b.fl)*.25,b.cz+Math.sin(a)*b.R);g.rotation.set(0,-a+(b.w>0?Math.PI:0),Math.sign(b.w)*-.22,'YXZ');
    const f=Math.sin(tm*7.5+b.fl)*.6+.12;b.a.rotation.z=-f;b.b.rotation.z=f}
  if(F.fluff){F.fluff.uniforms.cp.value.copy(cam.position);F.fluff.uniforms.pk.value=ren.domElement.height/(2*Math.tan(cam.fov*Math.PI/360))}}
/* the bridge is tied into the lane: cobbled ramps up to the deck, splayed stone walls ending in posts, stone abutments under both ends */
function buildVBridge(s,lms,tiles,terr,mkStone){
  const G=VG.ground,toSun=V().copy(VSUN).multiplyScalar(-1),mk=()=>({p:[],n:[],u:[],u2:[],c:[]}),st=mk(),tp=mk(),cA=V(),cB=V(),cN=V();
  const quad=(B,a,b,c,d,col,out)=>{cA.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);cB.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]);cN.crossVectors(cA,cB).normalize();let q=[a,b,c,a,c,d];
    if(cN.x*out[0]+cN.y*out[1]+cN.z*out[2]<0){cN.multiplyScalar(-1);q=[a,c,b,a,d,c]}
    const k=Math.max(.66,Math.min(1.04,.7+.34*cN.dot(toSun)/.75)),up=Math.abs(cN.y)>.6;
    for(const v of q){B.p.push(v[0],v[1],v[2]);B.n.push(cN.x,cN.y,cN.z);B.u.push(up?v[0]:v[0]+v[2],up?v[2]:v[1]);B.u2.push((v[0]-G.x0)/(G.x1-G.x0),(v[2]-G.z0)/(G.z1-G.z0));if(col)B.c.push(col.r*k,col.g*k,col.b*k)}};
  const box=(x0,x1,y0,y1,z0,z1,col)=>{quad(st,[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],col,[0,1,0]);quad(st,[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],col,[0,0,-1]);quad(st,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col,[0,0,1]);
    quad(st,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col,[-1,0,0]);quad(st,[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],col,[1,0,0])};
  const post=(x,z,w,h,col,cap)=>{box(x-w/2,x+w/2,-.1,h,z-w/2,z+w/2,col);box(x-w/2-.04,x+w/2+.04,h,h+.07,z-w/2-.04,z+w/2+.04,cap);box(x-w/4,x+w/4,h+.07,h+.13,z-w/4,z+w/4,cap)};
  const wall=lc('#8d8779'),cope=lc('#a59f91'),abut=lc('#7f796d'),dark=lc('#4f4a43'),by=x=>.02+.42*Math.sin(Math.PI*Math.max(0,Math.min(1,(x-BRG[0])/(BRG[1]-BRG[0])))),N=10;
  for(const dir of [1,-1]){const xb=dir>0?BRG[0]:BRG[1],X=u=>xb-dir*(1-u)*BRR,Y=u=>.004+.116*Math.pow(u,1.7),Z=u=>BRG[2]-.04+.7*Math.pow(1-u,1.6);
    for(let i=0;i<N;i++){const u0=i/N,u1=(i+1)/N,x0=X(u0),x1=X(u1),y0=Y(u0),y1=Y(u1),z0=Z(u0),z1=Z(u1);
      quad(tp,[x0,y0,-z0],[x1,y1,-z1],[x1,y1,0],[x0,y0,0],null,[0,1,0]);quad(tp,[x0,y0,0],[x1,y1,0],[x1,y1,z1],[x0,y0,z0],null,[0,1,0]);
      for(const sg of [-1,1]){   // the wall on this side: body, then a wider coping stone on top
        const tx=x1-x0,tz=(z1-z0)*sg,tl=Math.hypot(tx,tz),nx=-(z1-z0)*dir/tl,nz=Math.abs(tx)/tl*sg,h0=y0+.34+.4*u0,h1=y1+.34+.4*u1;
        const P=(x,z,o)=>[x+nx*o,0,z*sg+nz*o],seg=(o0,o1,ya,yb,col,top)=>{const a=P(x0,z0,o0),b=P(x1,z1,o0),c=P(x1,z1,o1),d=P(x0,z0,o1);
            quad(st,[a[0],-.1,a[2]],[b[0],-.1,b[2]],[b[0],yb(1),b[2]],[a[0],ya(1),a[2]],col,[-nx,0,-nz]);quad(st,[d[0],-.1,d[2]],[c[0],-.1,c[2]],[c[0],yb(1),c[2]],[d[0],ya(1),d[2]],col,[nx,0,nz]);
            if(top)quad(st,[a[0],ya(1),a[2]],[b[0],yb(1),b[2]],[c[0],yb(1),c[2]],[d[0],ya(1),d[2]],col,[0,1,0])};
        seg(-.1,.1,()=>h0-.06,()=>h1-.06,wall,false);
        {const a=P(x0,z0,-.14),b=P(x1,z1,-.14),c=P(x1,z1,.14),d=P(x0,z0,.14),A=h0-.06,B=h1-.06;
          quad(st,[a[0],A,a[2]],[b[0],B,b[2]],[b[0],h1,b[2]],[a[0],h0,a[2]],cope,[-nx,0,-nz]);quad(st,[d[0],A,d[2]],[c[0],B,c[2]],[c[0],h1,c[2]],[d[0],h0,d[2]],cope,[nx,0,nz]);
          quad(st,[a[0],h0,a[2]],[b[0],h1,b[2]],[c[0],h1,c[2]],[d[0],h0,d[2]],cope,[0,1,0]);quad(st,[a[0],A,a[2]],[b[0],B,b[2]],[c[0],B,c[2]],[d[0],A,d[2]],dark,[0,-1,0])}}}
    for(const sg of [-1,1]){post(X(0),Z(0)*sg,.34,.5,wall,cope);post(xb-dir*.03,(BRG[2]-.04)*sg,.4,1.2,wall,cope)}
    if(dir>0)post(16.5,1.75,.42,Y(.667)+.34+.4*.667+.08,wall,cope);   // the street lamp at this corner now stands on a pier of the wall
    // the abutment: stone from the bank up to the underside of the deck, a little wider than the deck
    const M=8,xa=xb-dir*.12,xe=xb+dir*2.05,zw=BRG[2]+.09;
    for(let i=0;i<M;i++){const a=xa+(xe-xa)*i/M,b=xa+(xe-xa)*(i+1)/M,ya=by(a)-.062,yb=by(b)-.062;
      for(const sg of [-1,1])quad(st,[a,-1.1,zw*sg],[b,-1.1,zw*sg],[b,yb,zw*sg],[a,ya,zw*sg],abut,[0,0,sg]);
      quad(st,[a,ya,-zw],[b,yb,-zw],[b,yb,zw],[a,ya,zw],abut,[0,1,0])}
    quad(st,[xe,-1.1,-zw],[xe,-1.1,zw],[xe,by(xe)-.062,zw],[xe,by(xe)-.062,-zw],abut,[dir,0,0])}
  const geo=(B,c)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));
    g.setAttribute('uv2',new THREE.Float32BufferAttribute(B.u2,2));if(c)g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));return g};
  const rm=terr.clone();for(const k in terr.uniforms)rm.uniforms[k]=terr.uniforms[k];rm.polygonOffset=true;rm.polygonOffsetFactor=-2;rm.polygonOffsetUnits=-2;
  const top=new THREE.Mesh(geo(tp,false),rm),stone=new THREE.Mesh(geo(st,true),mkStone());top.frustumCulled=stone.frustumCulled=false;s.add(top,stone);return{top,stone}}
// roofs and paintwork lose their toy-box brightness: colours are pulled towards grey, the blues and purples to slate
function vRetint(geo,roof){const c=geo.attributes.color;if(!c)return;const k0=roof?.5:.7;
  for(let i=0;i<c.count;i++){const r=c.getX(i),g=c.getY(i),b=c.getZ(i),l=.3*r+.59*g+.11*b,k=k0*(b>r&&b>g*.9?.4:g>r*1.25&&g>b?.55:1),m=roof?.88:1;c.setXYZ(i,(l+(r-l)*k)*m,(l+(g-l)*k)*m,(l+(b-l)*k)*m)}
  c.needsUpdate=true}
// drops the triangles of a merged mesh that lie inside the given boxes [x,y0,z,rx,h,rz]
// the gaps in the picket fences that the paths go through (the home gate, the vegetable garden's): k is the axis that is fixed along the fence (c its value),
// s the axis it runs along, a..b the opening. The fence was baked with its two rails running straight across; the parts of them in the opening are cut away.
const VGATES=[{k:'x',c:-26.3,s:'z',a:7.34,b:8.66},{k:'z',c:4.5,s:'x',a:29.34,b:30.66}];
function vGateCut(geo){const ix=geo.index,A=geo.attributes,P=A.position;if(!ix||!P)return;const names=Object.keys(A).filter(n=>!A[n].isInterleavedBufferAttribute),src=ix.array,out=[],nv=[];
  const ax={x:0,y:1,z:2},at=(i,k)=>P.getComponent?P.getComponent(i,k):[P.getX(i),P.getY(i),P.getZ(i)][k];
  for(let t=0;t<src.length;t+=3){const v=[src[t],src[t+1],src[t+2]];let G=null;
    for(const q of VGATES){let on=true,lo=1e9,hi=-1e9;for(const i of v){const c=at(i,ax[q.k]),y=at(i,1),s=at(i,ax[q.s]);if(Math.abs(c-q.c)>.14||y<.1||y>.8){on=false;break}lo=Math.min(lo,s);hi=Math.max(hi,s)}
      if(on&&hi-lo>.3&&lo<q.b&&hi>q.a){G=q;break}}
    if(!G){out.push(v[0],v[1],v[2]);continue}
    // keep the part of the triangle on each side of the opening: clipped against one plane at a time, new corners made between two old ones
    for(const side of [-1,1]){const lim=side<0?G.a:G.b,f=i=>(at(i,ax[G.s])-lim)*side,poly=[];
      for(let e=0;e<3;e++){const i=v[e],j=v[(e+1)%3],fi=f(i),fj=f(j);if(fi>=0)poly.push(i);if((fi>=0)!==(fj>=0)){const k=fi/(fi-fj);poly.push(P.count+nv.length);nv.push([i,j,k])}}
      for(let e=1;e+1<poly.length;e++)out.push(poly[0],poly[e],poly[e+1])}}
  if(!nv.length)return;
  for(const n of names){const a=A[n],w=a.itemSize,C=a.array.constructor,arr=new C((a.count+nv.length)*w);arr.set(a.array);const intT=!(a.array instanceof Float32Array||a.array instanceof Float64Array);
    nv.forEach(([i,j,k],m)=>{for(let c=0;c<w;c++){const x=a.array[i*w+c]+(a.array[j*w+c]-a.array[i*w+c])*k;arr[(a.count+m)*w+c]=intT?Math.round(x):x}});
    geo.setAttribute(n,new THREE.BufferAttribute(arr,w,a.normalized))}
  geo.setIndex(out)}
function vCutBoxes(geo,B){const p=geo.attributes.position,ix=geo.index;if(!ix)return;const a=ix.array,out=[];
  for(let i=0;i<a.length;i+=3){const x=(p.getX(a[i])+p.getX(a[i+1])+p.getX(a[i+2]))/3,y=(p.getY(a[i])+p.getY(a[i+1])+p.getY(a[i+2]))/3,z=(p.getZ(a[i])+p.getZ(a[i+1])+p.getZ(a[i+2]))/3;let hit=false;
    for(const b of B)if(Math.abs(x-b[0])<b[3]+.06&&Math.abs(z-b[2])<b[5]+.06&&y>b[1]-.1&&y<b[1]+b[4]+.1){hit=true;break}
    if(!hit)out.push(a[i],a[i+1],a[i+2])}
  geo.setIndex(out)}
function buildVillage(g,lms,tiles,splat){
  const s=new THREE.Scene(),C=h=>lc(h),skyH=C('#d6e8f2'),skyZ=C('#4f93d0'),gnd=C('#8a9a72');
  s.userData.sky=1;s.fog=new THREE.Fog(new THREE.Color('#cfe2ea'),60,175);
  const skyU={hz:{value:skyH},zen:{value:skyZ},gnd:{value:gnd},sunD:{value:VSUN},time:VSH.time};
  const sky=new THREE.Mesh(new THREE.SphereGeometry(400,32,16),new THREE.ShaderMaterial({vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:VSKY,uniforms:skyU,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false}));
  sky.renderOrder=-1;sky.frustumCulled=false;s.add(sky);
  { // image-based light for the plush turtle: the same sky, blurred
    const es=new THREE.Scene(),sm=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.ShaderMaterial({vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:VSKY.replace('#include <tonemapping_fragment>','').replace('#include <encodings_fragment>',''),uniforms:skyU,side:THREE.BackSide}));es.add(sm);
    const pm=new THREE.PMREMGenerator(ren);s.environment=pm.fromScene(es,.02).texture;pm.dispose();sm.geometry.dispose();sm.material.dispose()}
  s.add(new THREE.HemisphereLight(0xdcecf8,0x7d8f5a,1.1));
  const sl=new THREE.DirectionalLight(0xfff1dc,3);sl.position.copy(VSUN).multiplyScalar(-30);s.add(sl,sl.target);
  const nrm=ripple.clone();nrm.needsUpdate=true;nrm.wrapS=nrm.wrapT=THREE.RepeatWrapping;
  const GB=new THREE.Vector4(VG.ground.x0,VG.ground.z0,1/(VG.ground.x1-VG.ground.x0),1/(VG.ground.z1-VG.ground.z0));
  const cache={},base=()=>THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{lm:{value:null},lmScale:{value:VLM},expo:{value:1},time:{value:0}}]);
  const matFor=(grp,mn)=>{const key=grp+'|'+mn;if(cache[key])return cache[key];let m;
    if(mn==='v_water'){const st=grp==='water_stream';m=new THREE.ShaderMaterial({vertexShader:VWVS,fragmentShader:VFW,fog:true,transparent:true,depthWrite:false,
        uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{nrm:{value:null},flow:{value:st?1:0},sunD:{value:VSUN},deep:{value:C(st?'#3c8fa8':'#3f8f9a')},skyH:{value:skyH},skyZ:{value:skyZ}}])});
      m.uniforms.nrm.value=nrm;m.uniforms.time=VSH.time}
    else if(mn.startsWith('v_sign_')){const id=mn.slice(2),b=VG.buildings.find(b=>'sign_'+b.id===id);m=new THREE.MeshBasicMaterial({map:signTex(b?b.sign:'',id==='sign_flower'?'#3f8a3c':id==='sign_post'?'#c2402f':'#8a4a22'),color:0xe6e6e6})}
    else if(grp==='vg_ground'&&mn==='v_terrain'){m=new THREE.ShaderMaterial({vertexShader:VVS,fragmentShader:VFT,fog:true,uniforms:THREE.UniformsUtils.merge([base(),{splat:{value:null},tG:{value:null},tD:{value:null},tS:{value:null},tC:{value:null},gb:{value:GB},mG:{value:new THREE.Vector3(...TILES.grass)}}])});
      m.uniforms.lm.value=lms.vg_ground;m.uniforms.splat.value=splat;m.uniforms.tG.value=tiles.grass;m.uniforms.tD.value=tiles.dirt;m.uniforms.tS.value=tiles.sand;m.uniforms.tC.value=tiles.cobble}
    else{const tx=VMAT[mn],defs={SOFTSH:''};if(tx)defs.TEX='';if(mn==='v_glass')defs.GLASS='';if(mn==='v_leaf')defs.SWAY='';
      m=new THREE.ShaderMaterial({vertexShader:VVS,fragmentShader:VFS,fog:true,vertexColors:true,defines:defs,uniforms:THREE.UniformsUtils.merge([base(),{tex:{value:null},texS:{value:tx?tx[1]:1},texK:{value:tx?tx[2]:0},texMean:{value:new THREE.Vector3(...(tx?TILES[tx[0]]:[1,1,1]))},skyH:{value:skyH},skyZ:{value:skyZ}}])});
      m.uniforms.lm.value=lms[grp]||lms.vg_props;if(tx)m.uniforms.tex.value=tiles[tx[0]]}
    if(m.uniforms&&m.uniforms.time)m.uniforms.time=VSH.time;return cache[key]=m};
  const root=g.scene;root.traverse(o=>{if(!o.isMesh)return;let p=o,grp='';while(p){if(/^(vg_|water_|sign_)/.test(p.name)){grp=p.name.replace(/_\d+$/,'');break}p=p.parent}
    const mn=(o.material&&o.material.name)||'';if(mn==='v_terrain'&&o.geometry.attributes.color)o.geometry.deleteAttribute('color');
    if(mn==='v_roof'||mn==='v_paint')vRetint(o.geometry,mn==='v_roof');
    if(grp==='vg_props')vGateCut(o.geometry);
    if(PLANTS.P&&grp==='vg_props'&&mn==='v_leaf'&&VG.shrubs)vCutBoxes(o.geometry,VG.shrubs);
    if(PLANTS.P&&grp==='vg_far'){o.visible=false;return}
    o.material=matFor(grp.startsWith('vg_ground')?'vg_ground':grp.startsWith('water_stream')?'water_stream':grp,mn);o.castShadow=o.receiveShadow=false;if(mn==='v_water')o.renderOrder=2});
  s.add(root);
  if(PLANTS.P){ // the trees: instanced from the shared prototypes, in place of the baked low-poly ones
    root.traverse(o=>{if(o.isMesh&&/^vg_trees/.test(o.name||(o.parent&&o.parent.name)||''))o.visible=false});
    const hs=i=>{const v=Math.sin(i*12.9898+4.1)*43758.5453;return v-Math.floor(v)},KIND={round:['round_a','round_b','round_c'],pine:['pine_a','pine_b'],willow:['willow'],street:['street'],big:['big']};
    s.add(PLANTS.grow(VG.trees.map((t,i)=>{const ks=KIND[t.k]||KIND.round,b=.9+.2*hs(i+50),h=hs(i+90)-.5;
      return{k:ks[i%ks.length],x:t.x,y:(t.y!=null?t.y:vH(t.x,t.z))-.06*t.s,z:t.z,s:t.s,sy:.94+.14*hs(i+7),ry:hs(i)*6.283,tint:[b*(1+.10*h),b,b*(1-.12*h)]}}),{sun:VSUN,time:VSH.time,cell:22}));
    // hedges and tub plants, where the old leafy blobs stood
    s.add(PLANTS.grow((VG.shrubs||[]).map((h,i)=>{const small=h[3]<.5,k=small?'bush_b':'hedge',R=small?.52:.75,Hh=small?.72:1.1,sc=Math.max(h[3],h[5])/R*1.08,b=.9+.18*hs(i+11);
      return{k,x:h[0],y:h[1]-.02,z:h[2],s:sc,sy:h[4]/Hh/sc*1.05,ry:hs(i+3)*6.283,tint:[b,b,b*.96]}}),{sun:VSUN,time:VSH.time,sway:.35,cell:22}));
    { // the far hills: a smooth wooded ring round the village
      const G=VG.ground,cx=(G.x0+G.x1)/2,cz=(G.z0+G.z1)/2,hx=(G.x1-G.x0)/2-1.5,hz=(G.z1-G.z0)/2-1.5,NA=144,NR=10,RO=215;
      const r0=a=>1/Math.pow(Math.pow(Math.abs(Math.cos(a))/hx,8)+Math.pow(Math.abs(Math.sin(a))/hz,8),.125),rr=(a,t)=>r0(a)+(RO-r0(a))*Math.pow(t,1.6);
      const HH=a=>10+4.5*Math.sin(3*a+1)+3*Math.sin(7*a+2.3)+1.6*Math.sin(13*a+.7);
      const hy=(a,t)=>{const H=HH(a),u=Math.min(1,t/.5),e=u*u*(3-2*u);return 2.3+(H-2.3)*e-(t>.5?(t-.5)*H*.5:0)+1.1*Math.sin(a*23+t*9)*t};
      const pos=[],col=[],uv=[],idx=[];
      for(let i=0;i<=NA;i++){const a=i/NA*6.28318;for(let j=0;j<=NR;j++){const t=j/NR,r=rr(a,t),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,n=.82+.3*hs(i*17+j*5);
        pos.push(x,hy(a,t),z);uv.push(x*.11,z*.11);col.push(.55*n,.64*n,.42*n)}}
      for(let i=0;i<NA;i++)for(let j=0;j<NR;j++){const p=i*(NR+1)+j,q=p+NR+1;idx.push(p,p+1,q,p+1,q+1,q)}
      const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));hg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));hg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));hg.setIndex(idx);hg.computeVertexNormals();
      const hm=new THREE.Mesh(hg,PLANTS.mat('bark',{map:tiles.grass,sun:VSUN,sway:0}));hm.material.side=THREE.DoubleSide;hm.frustumCulled=false;s.add(hm);
      const far=[];for(let i=0;i<300;i++){const a=hs(i+500)*6.28318,t=.03+.4*Math.pow(hs(i+800),1.15),r=rr(a,t),b=.8+.22*hs(i+900);
        far.push({k:hs(i+700)<.6?'far_pine':'far_round',x:cx+Math.cos(a)*r,y:hy(a,t)-.5,z:cz+Math.sin(a)*r,s:1.5+1.5*hs(i+600),ry:hs(i)*6.283,tint:[b,b,b]})}
      s.add(PLANTS.grow(far,{sun:VSUN,time:VSH.time,sway:.5,cell:60}))}}
  try{buildVBridge(s,lms,tiles,matFor('vg_ground','v_terrain'),()=>{const m=new THREE.ShaderMaterial({vertexShader:VVS,fragmentShader:VFS,fog:true,vertexColors:true,defines:{SOFTSH:'',TEX:''},
      uniforms:THREE.UniformsUtils.merge([base(),{tex:{value:null},texS:{value:.5},texK:{value:1},texMean:{value:new THREE.Vector3(...TILES.stone)},skyH:{value:skyH},skyZ:{value:skyZ}}])});
    m.uniforms.lm.value=lms.vg_ground;m.uniforms.tex.value=tiles.stone;return m})}catch(e){console.error(e)}
  const t=cloneTurtle(null);s.add(t.o);
  const blob=new THREE.Mesh(new THREE.PlaneGeometry(.42,.36),new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,opacity:.8}));blob.rotation.x=-Math.PI/2;s.add(blob);
  const fr=buildPeng(false);fr.o.scale.setScalar(.9);s.add(fr.o);const frTag=nameTag('페더스','#25282e');s.add(frTag);
  const TAGP={bakery:[-14,6.6,9.4],flower:[11,6.2,6.4],pond:[-9,-12,2.2],play:[12,-15.5,3.6],garden:[31.5,9.5,2.6],tree:[-14.5,-31.5,10],friend:[-4,22,9.4]};
  const tags=Object.entries(TAGP).map(([id,[x,z,y]])=>{const sp=placeTag(VSTOP[id].n);sp.position.set(x,y,z);s.add(sp);return{sp,x,z}});
  const coinG=new THREE.CylinderGeometry(.1,.1,.02,24);coinG.rotateZ(Math.PI/2);
  const coinM=new THREE.MeshStandardMaterial({color:0xffc83d,metalness:.85,roughness:.28,emissive:0x5a3a00,emissiveIntensity:.35});
  // ground light at the turtle's feet (baked shade under trees and houses dims the real-time sun on the turtle)
  let lmPix=null;try{lmPix=readPixels(lms.vg_ground.image)}catch(e){}
  let lit=.6;if(lmPix){const a=[];for(let i=0;i<4000;i++){const k=(Math.random()*lmPix.w*lmPix.h|0)*4;a.push(lmPix.d[k+1])}a.sort((p,q)=>p-q);lit=Math.max(.2,Math.pow(a[Math.floor(a.length*.85)]/255,2.2))}
  const E_=buildEncs(s);
  let life=null;try{life=buildVLife(s,splat,lmPix)}catch(e){console.error(e)}
  try{vwLamps(s)}catch(e){console.error(e)}
  VW={scene:s,sky,sun:sl,t,blob,fr,frTag,tags,coinG,coinM,lmPix,lit,root,ec:E_.ec,sp:E_.sp,ringG:E_.ringG,life}}
// street lamps beside the roads and paths: posts by day, and at night each one is a warm pool of light (the night pass reads userData.lamps: x, head y, z, ground y)
function vwLamps(s){const L=[],N=VG.nodes,inB=(x,z)=>(VG.buildings||[]).some(b=>Math.abs(x-b.x)<b.w/2+.8&&Math.abs(z-b.z)<b.d/2+.8),wet=(x,z)=>(VG.stream||[]).some(p=>Math.hypot(p[0]-x,p[1]-z)<VG.streamW/2+1.2)||(VG.pond&&Math.hypot(VG.pond.x-x,VG.pond.z-z)<VG.pond.r+.6);
  VG.edges.forEach(([a,b,kind],ei)=>{if(kind==='bridge')return;const A=N[a],B=N[b],dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len,off=(kind==='path'?VG.pathW:VG.roadW)/2+.6,n=Math.max(1,Math.round(len/(kind==='path'?9:11)));
    for(let i=0;i<n;i++){const t=(i+.5)/n,sd=(i+ei)%2?1:-1,x=A[0]+dx*t-uz*off*sd,z=A[1]+dz*t+ux*off*sd;if(inB(x,z)||wet(x,z))continue;const y=vH(x,z)+groundY(x,z);L.push([x,y+2.72,z,y,4.8])}});
  if(!L.length)return;const m=new THREE.Matrix4(),iron=new THREE.MeshStandardMaterial({color:lc('#2f3d3a'),roughness:.6,metalness:.4}),glass=new THREE.MeshBasicMaterial({color:0xe9e3cf});
  const post=new THREE.InstancedMesh(new THREE.CylinderGeometry(.045,.07,2.6,8),iron,L.length),cap=new THREE.InstancedMesh(new THREE.ConeGeometry(.2,.14,8),iron,L.length),head=new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.09,.24,8),glass,L.length);
  L.forEach((l,i)=>{m.makeTranslation(l[0],l[3]+1.3,l[2]);post.setMatrixAt(i,m);m.makeTranslation(l[0],l[1],l[2]);head.setMatrixAt(i,m);m.makeTranslation(l[0],l[1]+.19,l[2]);cap.setMatrixAt(i,m)});
  for(const o of [post,cap,head]){o.frustumCulled=false;s.add(o)}s.userData.lamps=L;s.userData.lampGlass=glass}
function vH(x,z){const h=VG.hgt;if(!h)return 0;const fx=Math.max(0,Math.min(h.nx-1.001,(x-h.x0)/h.st)),fz=Math.max(0,Math.min(h.nz-1.001,(z-h.z0)/h.st)),i=fx|0,j=fz|0,u=fx-i,v=fz-j,H=(a,b)=>h.h[b*h.nx+a]/100;
  return H(i,j)*(1-u)*(1-v)+H(i+1,j)*u*(1-v)+H(i,j+1)*(1-u)*v+H(i+1,j+1)*u*v}
function groundY(x,z){const d=Math.max(BRG[0]-x,x-BRG[1]);if(d<BRR&&Math.abs(z)<(d>0?2.4:BRG[2])){if(d>0)return .12*Math.pow(1-d/BRR,1.7);return .12+.42*Math.sin(Math.PI*(x-BRG[0])/(BRG[1]-BRG[0]))}return 0}
function shadeAt(x,z){if(!VW.lmPix||(x>BRG[0]&&x<BRG[1]&&Math.abs(z)<BRG[2]))return 1;const G=VG.ground,p=VW.lmPix,i=Math.max(0,Math.min(p.w-1,Math.floor((x-G.x0)/(G.x1-G.x0)*p.w))),j=Math.max(0,Math.min(p.h-1,Math.floor((z-G.z0)/(G.z1-G.z0)*p.h)));
  return Math.max(.28,Math.min(1,Math.pow(p.d[(j*p.w+i)*4+1]/255,2.2)/VW.lit))}

/* --- the walk itself --- */
function ptAt(s){const P=WK.pts,C=WK.cum;s=Math.max(0,Math.min(WK.len,s));let i=1;while(i<C.length-1&&C[i]<s)i++;const L=C[i]-C[i-1]||1,k=(s-C[i-1])/L;return[P[i-1][0]+(P[i][0]-P[i-1][0])*k,P[i-1][1]+(P[i][1]-P[i-1][1])*k]}
function segAt(s){const C=WK.cum;s=Math.max(0,Math.min(WK.len,s));let i=1;while(i<C.length-1&&C[i]<s)i++;return i}
function nrmAt(s){const i=segAt(s),P=WK.pts,dx=P[i][0]-P[i-1][0],dz=P[i][1]-P[i-1][1],L=Math.hypot(dx,dz)||1;return[-dz/L,dx/L]}
// how far along the route the turtle is: the closest point of the route ahead of where it was (only ahead, so that where the
// route comes back the way it went, out to the pond and back, the way back is the one that counts)
function projS(x,z,s0){const P=WK.pts,C=WK.cum;let best=s0,bd=1e9;
  for(let i=1;i<P.length;i++){if(C[i]<s0||C[i-1]>s0+3)continue;const ax=P[i-1][0],az=P[i-1][1],vx=P[i][0]-ax,vz=P[i][1]-az,L2=vx*vx+vz*vz||1;
    const t=Math.max(0,Math.min(1,((x-ax)*vx+(z-az)*vz)/L2)),s=C[i-1]+t*(C[i]-C[i-1]);if(s<s0||s>s0+3)continue;
    const d=Math.hypot(x-ax-vx*t,z-az-vz*t);if(d<bd-1e-6||(d<bd+1e-6&&s>best)){bd=d;best=s}}
  return best}
const segD=(px,pz,f)=>{const [ax,az,bx,bz]=f,vx=bx-ax,vz=bz-az,L2=vx*vx+vz*vz||1,t=Math.max(0,Math.min(1,((px-ax)*vx+(pz-az)*vz)/L2));return Math.hypot(px-ax-vx*t,pz-az-vz*t)};
// how far the turtle may wander off the middle of the lane here: lanes are wide, park paths narrow, gates and stops not at all
function latMax(s){let m=WK.segK[segAt(s)]||0;if(m<=0)return 0;const c=ptAt(s);
  for(const b of VG.buildings){const [x0,x1,z0,z1]=vfoot(b);m=Math.min(m,Math.hypot(Math.max(x0-c[0],0,c[0]-x1),Math.max(z0-c[1],0,c[1]-z1))-.7)}
  for(const f of FENCES)m=Math.min(m,segD(c[0],c[1],f)-.45);
  for(const mk of WK.marks){const d=Math.abs(WK.cum[mk.i]-s);if(d<2.6)m=Math.min(m,(d-.4)*.5)}
  return Math.max(0,m)}
const angD=(a,b)=>{const d=a-b;return Math.atan2(Math.sin(d),Math.cos(d))};
function turnW(a,dt,rate){const df=angD(a,WK.a);WK.a+=Math.sign(df)*Math.min(Math.abs(df),dt*rate);if(Math.abs(df)>.05)WK.turn=true;return Math.abs(df)}
function steerW(tx,tz,stop,sp,dt){const dx=tx-WK.x,dz=tz-WK.z,d=Math.hypot(dx,dz);if(d<=stop+.006)return true;const df=turnW(Math.atan2(-dz,dx),dt,5.5);
  WK.want=Math.min(sp,(d-stop)*3+.06)*Math.max(0,Math.cos(df));const st=Math.min(d-stop+.004,WK.v*dt);WK.x+=Math.cos(WK.a)*st;WK.z-=Math.sin(WK.a)*st;WK.walked+=st;return false}
// the way the route runs just ahead: the walking camera follows this, not every little wobble of the turtle
function chaseYaw(){const r=routeYaw();return r+angD(WK.a,r)*.5+WK.cside*.7}
function routeYaw(){const nx=WK.marks[WK.mi+1];if(!nx)return WK.a;const sEnd=WK.cum[nx.i],a=ptAt(Math.max(0,WK.s-.4)),b=ptAt(Math.min(sEnd,WK.s+2.4)),dx=b[0]-a[0],dz=b[1]-a[1];return Math.hypot(dx,dz)<.3?WK.a:Math.atan2(-dz,dx)}
function startWalk(){if(WK.on)return;closeAll();noteOff();endFace(false);SND.wake();if(TY.st==='held'){TY.st='free';handAt(0,0,false)}dropFromMouth();
  if(!VW){$('wload').hidden=false;$('wload').textContent='마을로 가는 중이에요...';document.body.classList.add('walking');ensureVillage(()=>{$('wload').hidden=true;if(document.body.classList.contains('walking'))beginWalk()});return}
  beginWalk()}
function beginWalk(){const R=planPts();say(['산책이다!','가 보자~','신난다!'][Math.random()*3|0]);Object.assign(WK,{on:true,phase:'go',pts:R.pts,cum:R.cum,len:R.len,marks:R.marks,segK:R.kind,mi:0,s:0,x:GATE[0],z:GATE[1],y:0,a:0,v:0,want:0,t:0,vt:0,homing:false,enterT:0,gain:{coins:0},seen:{},hudT:-1,yawOff:0,pitch:0,lastDrag:-9,drag:null,walked:0,
    lat:0,latT:0,latTm:3,cside:1,pace:1,paceT:1,pt:0,w1:Math.random()*6,w2:Math.random()*6,wa:.13,halt:0,micro:'',ta:0,cyc:0,turn:false,hz:0,hy:0,gl:0,glT:0,act:null,actN:{},enc:null,encs:[],met:[],sfx:WK.sfx||[],rings:WK.rings||[]});
  WK.zm0=ZM;ZM=1;WK.camSave={p:cam.position.clone(),l:camLook.clone(),near:cam.near,far:cam.far};cam.near=.05;cam.far=500;cam.updateProjectionMatrix();
  for(const c of WK.coins||[])VW.scene.remove(c.m);WK.coins=[];
  for(let s=9;s<WK.len-3;s+=13){if(WK.marks.some(m=>Math.abs(WK.cum[m.i]-s)<3))continue;const [x,z]=ptAt(s),m=new THREE.Mesh(VW.coinG,VW.coinM);m.position.set(x,groundY(x,z)+.16,z);VW.scene.add(m);WK.coins.push({m,x,z,got:false,s})}
  for(const o of WK.sfx)o.end&&o.end();WK.sfx=[];
  placeEnc();
  const fr=VW.fr;Object.assign(fr,{x:FRH[0],z:FRH[1],a:Math.PI/2,cyc:0,v:0,turn:false,st:'home',t:0,hz:0,hy:0});fr.o.position.set(fr.x,0,fr.z);fr.o.rotation.y=fr.a;
  VW.t.o.scale.setScalar(size());WK.yaw=0;
  const [x1,z1]=ptAt(1.4);WK.a=Math.atan2(-(z1-WK.z),x1-WK.x);WK.cyaw=WK.a;
  closeAct();camAim(1,true);document.body.classList.add('walking');$('whud').hidden=false;$('wquit').disabled=false;$('wload').hidden=true;$('wfast').setAttribute('aria-pressed',WK.fast);
  MM.vb=MM.tf='';$('minisvg').innerHTML=mapBase()+`<g id="mnr"></g><g id="mnt"><path d="M-1.6 -1.3L1.9 0L-1.6 1.3Z" fill="#f2553f" stroke="#fffbef" stroke-width=".5" stroke-linejoin="round"/></g>`;
  $('mnr').innerHTML=routeSvg(.28,WK.pts,WK.marks);hudWalk();SND.happy();hush(`${jo(NM(),'와','과')} 산책을 나가요! 화면을 끌면 주위를 둘러볼 수 있어요.`)}
const FRH=[-4.3,18.9];
function wfx(kind,x,y,z,n){const P_=WFXP[kind]||WFXP.h,tex=typeof P_.t==='function'?P_.t():P_.t;
  for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false}));const sc=P_.s*(.8+Math.random()*.4);s.scale.set(sc,sc,1);
    s.position.set(x+(Math.random()-.5)*P_.r,y+Math.random()*.1+(P_.y0||0),z+(Math.random()-.5)*P_.r);VW.scene.add(s);
    WK.fx.push({s,vx:(Math.random()-.5)*P_.h_,vy:P_.v0+Math.random()*P_.v1,vz:(Math.random()-.5)*P_.h_,l:P_.l*(.8+Math.random()*.4),g:P_.g,w:P_.w||0,ph:Math.random()*6})}
  while(WK.fx.length>90){const o=WK.fx.shift();VW.scene.remove(o.s);o.s.material.dispose()}}
const WFX={petal:spr(x=>{x.fillStyle='#ff8fb1';x.beginPath();x.ellipse(32,32,22,13,.6,0,7);x.fill();x.fillStyle='#ffc3d6';x.beginPath();x.ellipse(28,28,9,5,.6,0,7);x.fill()}),
  note:spr(x=>{x.fillStyle='#2f7fd0';x.strokeStyle='#2f7fd0';x.lineWidth=6;x.beginPath();x.ellipse(22,46,11,8,-.4,0,7);x.fill();x.beginPath();x.moveTo(31,44);x.lineTo(31,10);x.lineTo(50,16);x.stroke()}),
  z:spr(x=>{x.fillStyle='#4f6f66';x.font='bold 48px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('z',32,34)}),
  spark:spr(x=>{x.fillStyle='#ffd23d';x.beginPath();for(let i=0;i<8;i++){const a=i/8*Math.PI*2,r=i%2?8:28;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}x.fill()}),
  seed:spr(x=>{x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=2;for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*.32;x.beginPath();x.moveTo(32,44);x.lineTo(32+Math.cos(a)*20,44+Math.sin(a)*20);x.stroke()}x.strokeStyle='#8a7a5a';x.lineWidth=3;x.beginPath();x.moveTo(32,44);x.lineTo(32,58);x.stroke()}),
  leaf:spr(x=>{x.fillStyle='#5aa846';x.beginPath();x.ellipse(32,32,24,12,.7,0,7);x.fill();x.strokeStyle='#3f7a30';x.lineWidth=2;x.beginPath();x.moveTo(14,48);x.lineTo(50,16);x.stroke()})};
// particle kinds: texture, size, spread, upward speed, gravity, life, sideways speed
const WFXP={h:{t:()=>TEX.h,s:.09,r:.2,v0:.25,v1:.3,g:-.05,l:1.2,h_:.25},drop:{t:()=>TEX.b,s:.07,r:.2,v0:.45,v1:.35,g:2,l:1,h_:.5},rain:{t:()=>TEX.b,s:.05,r:.35,y0:.55,v0:-.3,v1:.1,g:1.4,l:.8,h_:.1},
  petal:{t:WFX.petal,s:.09,r:.2,v0:.25,v1:.3,g:.05,l:1.4,h_:.3,w:1},petals:{t:WFX.petal,s:.08,r:.5,y0:.2,v0:.1,v1:.5,g:.12,l:2.2,h_:.9,w:1},note:{t:WFX.note,s:.09,r:.2,v0:.25,v1:.25,g:-.05,l:1.3,h_:.25},
  z:{t:WFX.z,s:.08,r:.05,v0:.18,v1:.1,g:-.02,l:1.6,h_:.12},spark:{t:WFX.spark,s:.07,r:.2,v0:.3,v1:.3,g:-.05,l:1,h_:.3},seed:{t:WFX.seed,s:.07,r:.12,y0:.1,v0:.12,v1:.25,g:-.03,l:3.4,h_:.7,w:1},
  sand:{t:()=>ctex('#d9c39a'),s:.04,r:.08,v0:.45,v1:.4,g:2.4,l:.75,h_:.5},soil:{t:()=>ctex('#6b4a2e'),s:.04,r:.08,v0:.45,v1:.4,g:2.4,l:.75,h_:.5},
  crumb:{t:()=>ctex('#d9a35c'),s:.035,r:.1,v0:.2,v1:.3,g:2,l:.7,h_:.4},leafbits:{t:WFX.leaf,s:.05,r:.1,v0:.3,v1:.3,g:1.6,l:.8,h_:.4,w:1}};
function gainAdd(g){for(const k in g){const v=g[k];if(k==='lettuce'){S.food.lettuce+=v}else if(k==='coins'){S.coins+=v}else S[k]=cl(S[k]+v);WK.gain[k]=(WK.gain[k]||0)+v}}
function visit(id){const e=WEV[id];if(!e)return;const first=!WK.seen[id];WK.seen[id]=true;say(e.say);T.sayT=3;
  if(id==='home')return;reqHit('walk_'+id);wfx(e.fx,WK.x,WK.y+.2,WK.z,e.fx==='h'?4:6);
  if(first){gainAdd(e.g);hush(e.msg);SND.happy()}else hush(`${VSTOP[id].n}에 또 왔어요.`);
  if(id==='friend'){const fr=VW.fr;fr.st='come';fr.t=0}}
function hudWalk(){const m=WK.marks[WK.mi+1],e=WK.enc;let t;
  if(WK.phase==='visit'){const id=WK.marks[WK.mi].id;t=`${VSTOP[id].n}에 왔어요`}
  else if((WK.phase==='meet'||WK.phase==='approach')&&e){t=`${jo(WENC[e.k].n,'을','를')} 만났어요`}
  else if(m){const d=Math.max(0,WK.cum[m.i]-WK.s);t=`${m.id==='home'&&WK.mi+1===WK.marks.length-1?'우리 집으로':VSTOP[m.id].n+'까지'} ${Math.ceil(d)}m`}else t='산책 끝!';
  $('wnext').textContent=t;{const n=WK.gain.coins||0;$('wcoins').textContent=n<0?'−'+(-n):'+'+n}$('wprog').style.width=(Math.min(1,WK.s/Math.max(1,WK.len))*100).toFixed(1)+'%'}

/* --- things to do where the walk stops: at each place on the course, and at little surprises by the road --- */
const WACT={
  bakery:[{n:'빵 냄새 맡기',an:'sniff',d:2.2,say:'킁킁… 고소해!',g:{mood:2},fx:'h'},
    {n:'빵 사 먹기',cost:3,an:'eat',d:2.6,say:'냠냠, 폭신폭신!',msg:'갓 구운 모닝빵을 사서 맛있게 먹었어요.',g:{hunger:12,mood:3},fx:'crumb'},
    {n:'아저씨께 인사',an:'nod',d:1.7,say:'안녕하세요!',msg:'빵집 아저씨가 창문 너머로 손을 흔들어 줬어요.',g:{bond:1},fx:'h'}],
  flower:[{n:'꽃향기 맡기',an:'sniff',d:2.2,say:'음~ 향긋해',g:{mood:3},fx:'petal'},
    {n:'꽃잎 날리기',an:'hop',d:2.1,say:'와아!',g:{mood:4},fx:'petals'},
    {n:'꽃집 언니께 인사',an:'nod',d:1.7,say:'안녕하세요!',msg:'꽃집 언니가 등껍질에 꽃잎 하나를 얹어 줬어요.',g:{bond:1},fx:'petal'}],
  pond:[{n:'물에 발 담그기',an:'splash',walk:1.25,d:2.4,say:'앗 차가워! 시원해!',g:{clean:6,mood:2},fx:'drop',ring:1},
    {n:'물고기 구경',an:'look',d:3.2,say:'물고기다!',g:{mood:3},sp:'fish'},
    {n:'돌 퐁당',an:'toss',d:2.2,say:'퐁당!',g:{mood:2},sp:'pebble'}],
  play:[{n:'모래 파기',an:'dig',d:2.6,say:'영차영차',g:{mood:4,clean:-2},fx:'sand'},
    {n:'빙글빙글 돌기',an:'spin',d:2.3,say:'어지러워~',g:{mood:3}},
    {n:'미끄럼틀 구경',an:'lookup',d:2.4,say:'나도 타고 싶다!',g:{mood:1}}],
  garden:[{n:'상추 뜯기',an:'eat',d:2.4,say:'아삭!',max:2,msg:'할머니가 상추 한 장을 뜯어 가라고 했어요.',g:{lettuce:1},fx:'leafbits'},
    {n:'물 주기',an:'nod',d:2.4,say:'쑥쑥 자라라',msg:'할머니를 도와 텃밭에 물을 줬어요.',g:{bond:1,mood:2},fx:'rain'},
    {n:'지렁이 찾기',an:'dig',d:2.6,say:'꿈틀꿈틀!',g:{mood:3},fx:'soil'}],
  tree:[{n:'그늘에서 낮잠',an:'nap',d:4.5,say:'쿨쿨…',g:{mood:4},fx:'z'},
    {n:'도토리 줍기',an:'sniff',d:2.2,say:'도토리다!',max:1,g:{coins:1},fx:'spark'},
    {n:'나무 올려다보기',an:'lookup',d:2.4,say:'와, 크다!',g:{mood:1}}],
  friend:[{n:'코 인사',an:'nod',d:1.8,say:'페더스야 안녕!',g:{bond:2},fx:'h',fr:'nod'},
    {n:'술래잡기',an:'chase',d:5,say:'잡아라~',g:{mood:6,hunger:-2},fr:'run'},
    {n:'간식 나눠 먹기',an:'eat',d:2.6,say:'같이 먹으니 더 맛있어!',need:'snack',g:{mood:5,bond:3},fx:'crumb',fr:'eat'}]};
const WENC={
  butterfly:{n:'나비',say:'어? 나비다!',acts:[{n:'나비 쫓기',an:'chase',d:4.6,say:'기다려~',g:{mood:4,hunger:-1}},{n:'가만히 기다리기',an:'still',d:4.2,say:'쉿…',g:{mood:3,bond:1},ec:'land'}]},
  snail:{n:'달팽이',say:'달팽이다!',acts:[{n:'인사하기',an:'nod',d:1.9,say:'안녕, 달팽아!',g:{bond:1},fx:'h',ec:'wave'},{n:'같이 기어가기',an:'creep',d:4.6,say:'느릿느릿~',g:{mood:3},ec:'creep'}]},
  puddle:{n:'물웅덩이',say:'물웅덩이다!',acts:[{n:'첨벙첨벙',an:'splash',d:2.4,say:'첨벙!',g:{mood:5,clean:-3},fx:'drop',ring:1},{n:'얼굴 비춰 보기',an:'lookdown',d:2.6,say:'어, 누구지?',g:{mood:2}}]},
  dandelion:{n:'민들레',say:'민들레다!',acts:[{n:'후 불기',an:'blow',d:2.5,say:'후~',g:{mood:4},ec:'blow'},{n:'냄새 맡기',an:'sneeze',d:2.1,say:'에… 에취!',g:{mood:3}}]}};
const actKey=i=>(WK.ui.kind==='stop'?WK.ui.id:'e_'+WK.ui.id)+i;
function actState(a,i){if(a.cost&&S.coins<a.cost)return'코인이 모자라요';if(a.need==='snack'&&S.food.shrimp+S.food.berry<=0)return'간식이 없어요';if(a.max&&(WK.actN[actKey(i)]||0)>=a.max)return'다 했어요';return''}
function openAct(kind,id){const acts=kind==='stop'?WACT[id]||[]:WENC[id].acts;WK.ui={kind,id,acts};
  $('wab').innerHTML=acts.map((a,i)=>`<button class="wa" data-i="${i}">${a.n}${a.cost?`<small>${a.cost}코인</small>`:''}</button>`).join('')+'<button class="wa wl" data-leave="1">떠나기</button>';
  $('wact').hidden=false;refreshAct()}
function closeAct(){WK.ui=null;$('wact').hidden=true;$('wab').innerHTML=''}
function refreshAct(){if(!WK.ui)return;$('wab').querySelectorAll('[data-i]').forEach(b=>{const i=+b.dataset.i,a=WK.ui.acts[i],why=actState(a,i),run=WK.act&&WK.act.i===i;
  b.disabled=!!WK.act||!!why;b.classList.toggle('on',!!run);b.title=why||''})}
function runAct(i){if(!WK.ui||WK.act)return;const a=WK.ui.acts[i];if(!a||actState(a,i))return;SND.boop();
  const o={a,i,t:0,ph:'do',hit:false,key:actKey(i)};
  if(a.walk&&WK.ui.kind==='stop'){const L=VSTOP[WK.ui.id].look,dx=L[0]-WK.x,dz=L[1]-WK.z,d=Math.hypot(dx,dz)||1;let w=a.walk;
    // the pond: right down to the water's edge, wherever along the shore the turtle stopped
    if(WK.ui.id==='pond'){const P=VG.pond;w=Math.max(.3,Math.min(2.6,d-pondR(Math.atan2(WK.z-P.z,WK.x-P.x))-.3))}
    o.ph='walk';o.tx=WK.x+dx/d*w;o.tz=WK.z+dz/d*w}
  if(a.an==='chase'){const c=WK.ui.kind==='stop'?[(WK.x+VW.fr.x)/2,(WK.z+VW.fr.z)/2]:[WK.enc.x,WK.enc.z];o.cx=c[0];o.cz=c[1];o.th=Math.atan2(-(WK.z-c[1]),WK.x-c[0]);o.r=Math.max(.42,Math.min(.6,Math.hypot(WK.x-c[0],WK.z-c[1])))}
  WK.act=o;refreshAct()}
// where the turtle looks while it stays: the place, the little thing it met, or its friend
function lookPt(){if(WK.phase==='meet'&&WK.enc)return[WK.enc.x,WK.enc.z];const id=WK.marks[WK.mi].id;if(id==='friend'&&VW.fr.st!=='home'&&VW.fr.st!=='back')return[VW.fr.x,VW.fr.z];return VSTOP[id].look}
function actStep(dt){const o=WK.act;if(!o)return false;const a=o.a,z=size();
  if(o.ph==='walk'){o.wt=(o.wt||0)+dt;if(steerW(o.tx,o.tz,.04,.55,dt)||o.wt>5)o.ph='do';return true}
  o.t+=dt;
  if(!o.hit&&o.t>.35){o.hit=true;const n=(WK.actN[o.key]||0)+1;WK.actN[o.key]=n;say(a.say);T.sayT=2.4;
    if(a.cost){S.coins-=a.cost;WK.gain.coins=(WK.gain.coins||0)-a.cost;SND.coin()}
    if(a.need==='snack'){if(S.food.shrimp>0)S.food.shrimp--;else S.food.berry--}
    if(n===1||a.cost||a.max){gainAdd(a.g);if(a.msg)note(a.msg)}
    const hx=WK.x+Math.cos(WK.a)*.2*z,hz=WK.z-Math.sin(WK.a)*.2*z;
    if(a.fx)wfx(a.fx,a.fx==='rain'||a.fx==='petals'?hx:WK.x,WK.y+.12,a.fx==='rain'||a.fx==='petals'?hz:WK.z,a.fx==='petals'?16:a.fx==='z'?1:a.fx==='rain'?10:6);
    if(a.ring)wring(WK.x,WK.y+.012,WK.z,1.2);if(a.an==='splash')SND.splash(.7);if(a.an==='eat')SND.chomp();if(a.an==='hop'||a.an==='spin')SND.happy();
    if(a.sp)special(a.sp);if(a.ec&&WK.enc)WK.enc.E.act(a.ec,WK);if(a.fr)VW.fr.st=a.fr==='run'?'run':a.fr,VW.fr.t=0;hudWalk()}
  // what the body does
  if(a.an==='spin'&&o.t>.3&&o.t<a.d-.3){WK.a+=dt*6;WK.turn=true}
  else if(a.an==='chase'){o.th+=dt*1.7;const tx=o.cx+Math.cos(o.th)*o.r,tz=o.cz-Math.sin(o.th)*o.r,dx=tx-WK.x,dz=tz-WK.z;WK.want=Math.min(.9,Math.hypot(dx,dz)*6);turnW(Math.atan2(-dz,dx),dt,7);
    const st=Math.min(Math.hypot(dx,dz),WK.v*dt);WK.x+=Math.cos(WK.a)*st;WK.z-=Math.sin(WK.a)*st;WK.walked+=st;if(Math.random()<dt*1.2)wfx('h',WK.x,WK.y+.2,WK.z,1)}
  else if(a.an==='creep'){WK.want=.06;const st=WK.v*dt;WK.x+=Math.cos(WK.a)*st;WK.z-=Math.sin(WK.a)*st;WK.walked+=st}
  else if(a.an==='splash'||a.an==='hop'){const k=o.t*1.5;if(Math.floor(k)!==Math.floor(k-dt*1.5)&&o.t>.4){if(a.an==='splash'){wfx('drop',WK.x,WK.y+.05,WK.z,4);wring(WK.x,WK.y+.012,WK.z,.8)}else wfx('petal',WK.x,WK.y+.15,WK.z,3)}}
  else if(a.an==='dig'&&Math.random()<dt*9)wfx(a.fx,WK.x+Math.cos(WK.a)*.14*z,WK.y+.03,WK.z-Math.sin(WK.a)*.14*z,1);
  else if(a.an==='nap'&&Math.random()<dt*.9)wfx('z',WK.x+Math.cos(WK.a)*.14*z,WK.y+.2,WK.z-Math.sin(WK.a)*.14*z,1);
  else if(a.an==='sneeze'&&o.t>.95&&!o.sn){o.sn=true;wfx('spark',WK.x+Math.cos(WK.a)*.25*z,WK.y+.12,WK.z-Math.sin(WK.a)*.25*z,4);SND.squeak()}
  if(a.an!=='chase'&&a.an!=='spin'&&a.an!=='creep'){const L=lookPt();turnW(Math.atan2(-(L[1]-WK.z),L[0]-WK.x),dt,3.5)}
  if(o.t>=a.d){WK.act=null;if(a.fr&&VW.fr.st!=='home')VW.fr.st='come';if(a.ec&&WK.enc)WK.enc.E.act('',WK);refreshAct()}
  return true}
// "go home": wherever the turtle is, it walks the shortest way back to the house; the walk always ends there
function goHome(){WK.enterT=0;if(!WK.on||WK.homing||!['go','leave','visit','meet','approach'].includes(WK.phase))return;
  const lastLeg=WK.mi>=WK.marks.length-2&&WK.marks[WK.marks.length-1].id==='home';
  WK.fast=true;$('wfast').setAttribute('aria-pressed',true);
  if(lastLeg&&(WK.phase==='go'||WK.phase==='leave')){WK.homing=true;$('wquit').disabled=true;hudWalk();hush('집으로 돌아가는 길이에요. 빨리 걸어요.');return}
  if(WK.act){if(WK.act.a.ec&&WK.enc)WK.enc.E.act('',WK);WK.act=null}
  if(WK.enc){WK.enc.done=true;WK.enc.E.act('bye',WK);WK.enc=null}
  {const fr=VW.fr;if(fr.st!=='home')fr.st='back'}
  closeAct();SND.boop();
  // from where the turtle stands: to the nearer end of the stretch it is on, then along the shortest way home
  const i=segAt(WK.s),P=WK.pts,cur=[WK.x,WK.z],H=VSTOP.home.node,nodeAt=q=>Object.keys(VNODE).find(k=>Math.hypot(VNODE[k][0]-q[0],VNODE[k][1]-q[1])<.02);
  let best=null;
  for(const q of [P[i],P[i-1]]){if(!q)continue;const E=nodeAt(q);if(!E)continue;const path=vpath(E,H);let L=Math.hypot(q[0]-cur[0],q[1]-cur[1]);
    for(let j=1;j<path.length;j++)L+=Math.hypot(VNODE[path[j]][0]-VNODE[path[j-1]][0],VNODE[path[j]][1]-VNODE[path[j-1]][1]);if(!best||L<best.L)best={path,L,k:WK.segK[i]||0}}
  const pts=[cur.slice()],kind=[0];
  if(best){best.path.forEach((n,j)=>{const v=VNODE[n],l=pts[pts.length-1];if(Math.hypot(l[0]-v[0],l[1]-v[1])>.01){pts.push(v.slice());kind.push(j?ekind(best.path[j-1],n):best.k)}})}
  pts.push(GATE.slice());kind.push(0);
  const cum=[0];for(let j=1;j<pts.length;j++)cum.push(cum[j-1]+Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]));
  Object.assign(WK,{pts,cum,len:cum[cum.length-1],segK:kind,marks:[{id:WK.marks[WK.mi].id,i:0},{id:'home',i:pts.length-1}],mi:0,s:0,phase:'leave',vt:0,homing:true,halt:0,micro:'',lat:0});
  for(const c of WK.coins)c.s=-99;for(const e of WK.encs)e.done=true;
  $('mnr').innerHTML=routeSvg(.28,WK.pts,WK.marks);$('wquit').disabled=true;T.sayT=0;say('집에 가요!');hudWalk();hush('집으로 돌아가요. 빨리 걸어요.')}
function leaveStop(){if(!WK.on||!(WK.phase==='visit'||WK.phase==='meet'||WK.phase==='approach'))return;SND.boop();
  if(WK.act){if(WK.act.a.ec&&WK.enc)WK.enc.E.act('',WK);WK.act=null}
  if(WK.enc&&(WK.phase==='meet'||WK.phase==='approach')){WK.enc.done=true;WK.enc.E.act('bye',WK);WK.enc=null}
  else{const fr=VW.fr;if(fr.st!=='home')fr.st='back'}
  closeAct();T.sayT=0;
  if(!WK.marks[WK.mi+1]){WK.phase='end';WK.vt=0;return}
  WK.phase='leave';WK.vt=0;hudWalk()}
$('wab').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.leave)leaveStop();else runAct(+b.dataset.i)});

/* little one-off effects: a fish jumping, a pebble, a leaf boat on the stream, rings on the water */
const strX=z=>21+1.5*Math.sin(z/9+.3)-1.5*Math.sin(.3);
function wring(x,y,z,s){const m=new THREE.Mesh(VW.ringG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,depthWrite:false,fog:false}));m.position.set(x,y,z);m.scale.setScalar(.05);VW.scene.add(m);WK.rings.push({m,t:0,s})}
function waterPt(d){const id=WK.marks[WK.mi].id;
  const L=VSTOP[id].look,dx=L[0]-WK.x,dz=L[1]-WK.z,l=Math.hypot(dx,dz)||1;return[WK.x+dx/l*d,-.25,WK.z+dz/l*d]}
function special(k){const sp=VW.sp;
  if(k==='fish'){const [x,y,z]=waterPt(2.9),a=Math.random()*6.3,f=sp.fish;f.visible=true;wring(x,y+.01,z,1);
    WK.sfx.push({u:0,dur:1.15,upd(u){const s=(u-.5)*.7;f.position.set(x+Math.cos(a)*s,y+Math.sin(Math.PI*u)*.42,z-Math.sin(a)*s);f.rotation.set(0,a,Math.cos(Math.PI*u)*1.1)},
      end(){f.visible=false;wring(x+Math.cos(a)*.35,y+.01,z-Math.sin(a)*.35,1);if(WK.on)wfx('drop',x+Math.cos(a)*.35,y+.02,z-Math.sin(a)*.35,5);SND.splash(.5)}})}
  else if(k==='pebble'){const [x,y,z]=waterPt(2.2),p=sp.pebble,z0=size(),sx=WK.x+Math.cos(WK.a)*.2*z0,sz=WK.z-Math.sin(WK.a)*.2*z0,sy=WK.y+.1;p.visible=true;
    WK.sfx.push({u:0,dur:.85,upd(u){p.position.set(sx+(x-sx)*u,sy+(y-sy)*u+Math.sin(Math.PI*u)*.55,sz+(z-sz)*u)},end(){p.visible=false;wring(x,y+.01,z,1.2);if(WK.on)wfx('drop',x,y+.02,z,6);SND.plop()}})}
  else if(k==='leaf'){const l=sp.leaf,sx=WK.x,sz=WK.z-.5,z1=-1.9,x1=strX(z1);l.visible=true;l.material.opacity=1;
    WK.sfx.push({u:0,dur:9,upd(u,dt){const t=u*9;if(t<1){l.position.set(sx+(x1-sx)*t,.62+(-.41-.62)*t+Math.sin(t*9)*.03,sz+(z1-sz)*t);l.rotation.set(0,t*3,Math.sin(t*7)*.4)}
      else{const zz=z1-(t-1)*.32;l.position.set(strX(zz)+Math.sin(t*1.3)*.15,-.41,zz);l.rotation.set(0,1+t*.4,0);l.material.opacity=Math.min(1,(9-t)/1.5)}},end(){l.visible=false}})}}

/* the little surprises by the road, built once and placed anew for each walk */
function buildEncs(s){const ec={},std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:lc(c),roughness:.75},o||{}));
  { // butterfly over a clump of flowers
    const g=new THREE.Group(),fl=new THREE.Group();g.add(fl);
    [[0,0,'#ff8fb1',.11],[.06,.05,'#ffffff',.08],[-.05,.04,'#ffd23d',.095],[.02,-.06,'#c8a2ff',.07]].forEach(([x,z,c,h])=>{const st=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,h,5),std('#4f8f3a'));st.position.set(x,h/2,z);fl.add(st);
      const hd=new THREE.Mesh(new THREE.SphereGeometry(.018,10,6),std(c));hd.scale.y=.45;hd.position.set(x,h,z);fl.add(hd)});
    const wt=canvasTex(128,128,x=>{const lobe=(cx,cy,rx,ry,r,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(cx,cy,rx,ry,r,0,7);x.fill()};
      lobe(80,58,40,56,.35,'#2a2320');lobe(42,86,30,40,-.3,'#2a2320');lobe(80,60,33,48,.35,'#ff9a2e');lobe(42,88,24,33,-.3,'#ff9a2e');lobe(70,72,16,22,.35,'#ffd15c');
      x.fillStyle='#fff';for(const [a,b] of [[104,26],[112,48],[30,116]]){x.beginPath();x.arc(a,b,5,0,7);x.fill()}});wt.encoding=THREE.sRGBEncoding;
    const wg=new THREE.PlaneGeometry(.065,.065);wg.translate(0,.0325,0);wg.rotateX(Math.PI/2);const wm=new THREE.MeshBasicMaterial({map:wt,transparent:true,side:THREE.DoubleSide,alphaTest:.3});
    const bf=new THREE.Group(),body=new THREE.Mesh(new THREE.CylinderGeometry(.005,.004,.05,6),std('#2a2320'));body.rotation.z=Math.PI/2;bf.add(body);
    const wR=new THREE.Group(),wL=new THREE.Group();wR.add(new THREE.Mesh(wg,wm));wL.add(new THREE.Mesh(wg,wm));wL.scale.z=-1;bf.add(wR,wL);g.add(bf);
    const S_={g,bf,st:'hover',t:Math.random()*9,p:new THREE.Vector3(),land:0};
    S_.reset=()=>{S_.st='hover';S_.p.set(0,.3,0);bf.visible=true;S_.away=0};
    S_.act=(k,W_)=>{if(k==='land')S_.st='land';else if(k==='bye'){S_.st='away';S_.away=0}else if(k==='')S_.st='hover'};
    S_.tick=(dt,W_)=>{S_.t+=dt;const t=S_.t;let f,tgt;const gp=g.position;
      if(S_.st==='away'){S_.away+=dt;tgt=V().set(Math.sin(t)*.4+S_.away*.8,.3+S_.away*.9,S_.away*.5);if(S_.away>4)bf.visible=false}
      else if(S_.st==='land'&&W_.on){tgt=V().set(W_.x-gp.x,W_.y+.165*size()-gp.y,W_.z-gp.z)}
      else if(W_.act&&W_.act.a.an==='chase'&&W_.enc&&W_.enc.E===S_){const o=W_.act,th=o.th+.95;tgt=V().set(o.cx+Math.cos(th)*o.r-gp.x,.22+Math.sin(t*5)*.04,o.cz-Math.sin(th)*o.r-gp.z)}
      else tgt=V().set(Math.sin(t*1.3)*.24,.27+Math.sin(t*2.7)*.05,Math.cos(t*1.7)*.19);
      const prev=S_.p.clone();S_.p.lerp(tgt,1-Math.exp(-dt*(S_.st==='land'?3:5)));bf.position.copy(S_.p);
      const mv=S_.p.clone().sub(prev),sp_=mv.length()/Math.max(dt,1e-4),landed=S_.st==='land'&&tgt.distanceTo(S_.p)<.03;
      if(sp_>.02)bf.rotation.y=Math.atan2(-mv.z,mv.x);f=landed?.9+Math.sin(t*3)*.35:.45+Math.sin(t*24)*.8;wR.rotation.x=-f;wL.rotation.x=f};
    ec.butterfly=S_}
  { // snail
    const g=new THREE.Group(),sn=new THREE.Group();sn.scale.setScalar(1.7);g.add(sn);const skin=std('#d9c4a5',{roughness:.5});
    const bd=new THREE.Mesh(new THREE.CapsuleGeometry(.012,.06,4,8),skin);bd.rotation.z=Math.PI/2;bd.position.y=.011;bd.scale.set(1,1,.85);sn.add(bd);
    const hd=new THREE.Mesh(new THREE.SphereGeometry(.012,10,8),skin);hd.position.set(.042,.02,0);sn.add(hd);
    const stalks=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(.046,.028,s*.006);const c=new THREE.Mesh(new THREE.CylinderGeometry(.0022,.0022,.026,5),skin);c.position.y=.013;p.add(c);
      const e=new THREE.Mesh(new THREE.SphereGeometry(.004,6,5),std('#2a2320'));e.position.y=.027;p.add(e);p.rotation.z=-.35;p.rotation.x=s*.25;sn.add(p);return p});
    const spT=canvasTex(128,128,x=>{x.fillStyle='#c9874a';x.fillRect(0,0,128,128);x.strokeStyle='#7a4a24';x.lineWidth=7;x.beginPath();for(let i=0;i<=120;i++){const a=i/120*Math.PI*5.2,r=4+i*.47;x.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}x.stroke()});spT.encoding=THREE.sRGBEncoding;
    const sh=new THREE.Mesh(new THREE.SphereGeometry(.027,18,12),std('#b87a42',{roughness:.45}));sh.position.set(-.004,.037,0);sh.scale.set(1,1,.72);sn.add(sh);
    for(const s of [-1,1]){const d=new THREE.Mesh(new THREE.CircleGeometry(.024,24),new THREE.MeshStandardMaterial({map:spT,roughness:.45}));d.position.set(-.004,.037,s*.0196);if(s<0)d.rotation.y=Math.PI;sn.add(d)}
    const S_={g,sn,st:'',t:Math.random()*9,h:0};
    S_.reset=()=>{S_.st='';sn.position.set(0,0,0);S_.h=Math.random()*6.3};
    S_.act=(k,W_)=>{S_.st=k==='bye'?'':k;if(k==='creep'){S_.h=W_.a}};
    S_.tick=(dt,W_)=>{S_.t+=dt;const t=S_.t,cr=S_.st==='creep',sp_=cr?.06:.012;if(S_.st!=='wave'){S_.h+=dt*(cr?0:.05);sn.position.x+=Math.cos(S_.h)*sp_*dt;sn.position.z-=Math.sin(S_.h)*sp_*dt}
      sn.rotation.y=S_.h;bd.scale.x=1+Math.sin(t*2.2)*.07;const w=S_.st==='wave'?Math.sin(t*12)*.45:Math.sin(t*2.6)*.15;stalks[0].rotation.x=-.25+w;stalks[1].rotation.x=.25-w*.6};
    ec.snail=S_}
  { // puddle
    const g=new THREE.Group(),sh=new THREE.Shape();for(let i=0;i<=24;i++){const a=i/24*Math.PI*2,r=.4*(1+.16*Math.sin(3*a+1)+.09*Math.sin(5*a+2));const x=Math.cos(a)*r,y=Math.sin(a)*r*.8;i?sh.lineTo(x,y):sh.moveTo(x,y)}
    const geo=new THREE.ShapeGeometry(sh,2);geo.rotateX(-Math.PI/2);
    const rim=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:lc('#5f4f3c'),transparent:true,opacity:.45,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));rim.scale.setScalar(1.18);rim.position.y=.004;
    const wat=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:lc('#8fb2c4'),roughness:.04,metalness:.35,transparent:true,opacity:.86,envMapIntensity:1.3,polygonOffset:true,polygonOffsetFactor:-2}));wat.position.y=.006;g.add(rim,wat);
    const S_={g,reset(){},act(k,W_){},tick(){}};ec.puddle=S_}
  { // dandelions
    const g=new THREE.Group(),lf=std('#4f8f3a',{side:THREE.DoubleSide});
    for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.13,.032),lf);m.geometry.translate(.065,0,0);m.rotation.set(-Math.PI/2+.12,i/7*Math.PI*2,0);m.position.y=.004;g.add(m)}
    const puffT=canvasTex(128,128,x=>{x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=1.6;for(let i=0;i<70;i++){const a=i*2.4,r=40+(i%5)*4;x.beginPath();x.moveTo(64,64);x.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r);x.stroke();x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,3.4,0,7);x.fill()}
      x.fillStyle='#b59a6a';x.beginPath();x.arc(64,64,7,0,7);x.fill()});puffT.encoding=THREE.sRGBEncoding;
    const puffs=[];[[.0,.015,.16],[.05,-.03,.13],[-.045,-.02,.19]].forEach(([x,z,h])=>{const st=new THREE.Mesh(new THREE.CylinderGeometry(.0028,.0028,h,5),lf);st.position.set(x,h/2,z);st.rotation.z=x*1.2;g.add(st);
      const p=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,transparent:true,depthWrite:false}));p.scale.set(.075,.075,1);p.position.set(x-Math.sin(x*1.2)*h*.5,h+.01,z);g.add(p);puffs.push(p)});
    const st2=new THREE.Mesh(new THREE.CylinderGeometry(.0028,.0028,.09,5),lf);st2.position.set(.03,.045,.05);g.add(st2);
    const fl=new THREE.Mesh(new THREE.SphereGeometry(.02,12,8),std('#ffd23d',{roughness:.6}));fl.scale.y=.4;fl.position.set(.03,.09,.05);g.add(fl);
    const S_={g,puffs,st:'',t:0};S_.reset=()=>{puffs.forEach(p=>p.visible=true);S_.st=''};
    S_.act=(k,W_)=>{if(k==='blow'){S_.st='blow';S_.t=0}};
    S_.tick=(dt,W_)=>{S_.t+=dt;if(S_.st==='blow'){for(let i=0;i<puffs.length;i++){const p=puffs[i];if(p.visible&&S_.t>.15+i*.3){p.visible=false;const w=V();p.getWorldPosition(w);wfx('seed',w.x,w.y,w.z,9)}}}
      puffs.forEach((p,i)=>{p.material.rotation=Math.sin(S_.t*.8+i)*.1})};
    ec.dandelion=S_}
  for(const k in ec){ec[k].g.visible=false;s.add(ec[k].g)}
  const sp={};
  {const f=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(.05,12,8),std('#ff8a3d',{roughness:.4}));b.scale.set(1.5,.75,.45);f.add(b);
    const tl=new THREE.Mesh(new THREE.ConeGeometry(.035,.06,3),std('#ff6a2d',{roughness:.4}));tl.rotation.z=Math.PI/2;tl.scale.z=.3;tl.position.x=-.09;f.add(tl);f.visible=false;s.add(f);sp.fish=f}
  {const p=new THREE.Mesh(new THREE.SphereGeometry(.022,10,8),std('#9a958c'));p.scale.y=.7;p.visible=false;s.add(p);sp.pebble=p}
  {const g=new THREE.PlaneGeometry(.1,.05);g.rotateX(-Math.PI/2);const l=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:WFX.leaf,transparent:true,side:THREE.DoubleSide,depthWrite:false}));l.visible=false;s.add(l);sp.leaf=l}
  const ringG=new THREE.RingGeometry(.85,1,40);ringG.rotateX(-Math.PI/2);
  return{ec,sp,ringG}}
function placeEnc(){for(const k in VW.ec)VW.ec[k].g.visible=false;WK.encs=[];WK.enc=null;
  const types=Object.keys(WENC).sort(()=>Math.random()-.5),want=WK.len<22?0:Math.min(3,1+Math.floor(WK.len/45));
  for(let tries=0;tries<80&&WK.encs.length<want;tries++){const s=8+Math.random()*(WK.len-16);
    if(WK.marks.some(m=>Math.abs(WK.cum[m.i]-s)<7)||WK.encs.some(e=>Math.abs(e.s-s)<14))continue;
    const c=ptAt(s);if(c[0]>BRG[0]-1.5&&c[0]<BRG[1]+1.5&&Math.abs(c[1])<BRG[2]+1.5)continue;
    const lm=latMax(s);if(lm<.35)continue;const n_=nrmAt(s),sd=Math.random()<.5?-1:1,off=lm+.3,x=c[0]+n_[0]*sd*off,z=c[1]+n_[1]*sd*off;
    const k=types[WK.encs.length],E=VW.ec[k];E.g.position.set(x,groundY(x,z),z);E.g.rotation.y=k==='butterfly'||k==='snail'?0:Math.random()*6.3;E.g.visible=true;E.reset();WK.encs.push({k,s,x,z,done:false,E})}
  WK.encs.sort((a,b)=>a.s-b.s)}

function stepWalk(dt){if(ovOn())return;WK.t+=dt;VSH.time.value+=dt;if(T.sayT>0)T.sayT-=dt;T.blink-=dt;if(T.blink<-.12)T.blink=2+Math.random()*3;
  const nx=WK.marks[WK.mi+1],sp0=WSPEED*(WK.fast?1.9:1)*(S.hunger<15?.8:1)*gSpd(),z=size();
  freePace(WK,dt);WK.turn=false;WK.want=0;
  WK.glT-=dt;if(WK.glT<=0){WK.glT=1.5+Math.random()*3;WK.gl=Math.random()<.5?(Math.random()-.5)*1.1:0}
  if(WK.phase==='go'&&nx){const sEnd=WK.cum[nx.i];
    WK.s=Math.min(sEnd,Math.max(WK.s,projS(WK.x,WK.z,WK.s)));const tgt=Math.min(sEnd,WK.s+.8);
    // drift from side to side of the lane; a coin just ahead pulls the turtle back to the middle
    WK.latTm-=dt;if(WK.latTm<=0){WK.latTm=1.8+Math.random()*3.6;WK.latT=Math.random()<.2?0:(Math.random()*2-1)*.9}
    const coin=WK.coins.some(c=>!c.got&&c.s>WK.s-.3&&c.s<WK.s+5),lm=latMax(tgt),lt=coin?0:WK.latT*lm;
    // drift across the lane gently (never more than a third of the forward speed), so the turtle keeps facing down the road
    WK.lat+=Math.sign(lt-WK.lat)*Math.min(Math.abs(lt-WK.lat),dt*Math.min(coin?.3:.16,.05+WK.v*.3));if(Math.abs(WK.lat)>lm)WK.lat=Math.sign(WK.lat)*lm;
    const c=ptAt(tgt),n=nrmAt(tgt),tx=c[0]+n[0]*WK.lat,tz=c[1]+n[1]*WK.lat,dx=tx-WK.x,dz=tz-WK.z,d=Math.hypot(dx,dz),near=sEnd-WK.s<1.5;
    if(WK.halt>0){WK.halt-=dt;if(WK.micro==='turn')turnW(WK.ta,dt,3);if(WK.halt<=0)WK.micro=''}
    else if(d>.02){const wob=near?0:freeWob(WK,WK.t)*(WK.fast?.4:1),df=turnW(Math.atan2(-dz,dx)+wob,dt,5.5);
      WK.want=(tgt>=sEnd?Math.min(sp0,d*3):sp0*(WK.fast?Math.max(.85,WK.pace):WK.pace))*Math.max(0,Math.cos(df));
      const st=Math.min(d,WK.v*dt);WK.x+=Math.cos(WK.a)*st;WK.z-=Math.sin(WK.a)*st;WK.walked+=st;
      // now and then a stop to sniff the ground, look about, turn round or have a scratch
      if(!WK.fast&&!near&&WK.t>5&&WK.v>.3&&!WK.encs.some(e=>!e.done&&Math.abs(e.s-WK.s)<5)&&Math.random()<dt*.06){WK.halt=.7+Math.random()*1.6;WK.micro=['sniff','sniff','look','look','scratch','turn'][Math.random()*6|0];WK.ta=WK.a+(Math.random()<.5?-1:1)*(.6+Math.random()*.9);
        if(WK.micro==='sniff'&&Math.random()<.5)say(['킁킁','킁킁킁','무슨 냄새지?'][Math.random()*3|0]);if(WK.micro==='look'&&Math.random()<.35)say(['어디 보자~','두리번두리번'][Math.random()*2|0])}}
    if(tgt>=sEnd&&Math.hypot(c[0]-WK.x,c[1]-WK.z)<.14){WK.mi++;WK.v=0;WK.halt=0;WK.micro='';
      if(WK.mi>=WK.marks.length-1&&WK.marks[WK.mi].id==='home'){WK.phase='end';WK.vt=0;visit('home')}
      else{WK.phase='visit';WK.vt=0;visit(nx.id);if(pxHas(nx.id)){WK.enterT=1.1;say('들어가 볼까요?')}else openAct('stop',nx.id)}}
    else{const e=WK.encs.find(e=>!e.done&&e.s>WK.s-1&&e.s-WK.s<2.6);if(e&&WK.halt<=0){WK.enc=e;WK.phase='approach';WK.vt=0;WK.halt=0;WK.micro='';say(WENC[e.k].say);SND.boop();WK.met.push(e.k);openAct('enc',e.k);hudWalk()}}}
  else if(WK.phase==='approach'){const e=WK.enc,dx=e.x-WK.x,dz=e.z-WK.z,d=Math.hypot(dx,dz)||1;WK.vt+=dt;
    if(steerW(e.x-dx/d*.34,e.z-dz/d*.34,.04,.6,dt)||WK.vt>6){if(turnW(Math.atan2(-dz,dx),dt,4)<.2){WK.phase='meet';WK.vt=0;hudWalk()}}}
  else if(WK.phase==='leave'&&nx){const sEnd=WK.cum[nx.i];WK.s=Math.min(sEnd,Math.max(WK.s,projS(WK.x,WK.z,WK.s)));const c=ptAt(Math.min(sEnd,WK.s+.8));WK.vt+=dt;
    // turn round on the spot first (little steps), and let the camera swing round behind before setting off
    const df=turnW(Math.atan2(-(c[1]-WK.z),c[0]-WK.x),dt,4.2);if((df<.35&&Math.abs(angD(WK.cyaw,chaseYaw()))<.5)||WK.vt>2.5)WK.phase='go'}
  else if(WK.phase==='visit'||WK.phase==='meet'){WK.vt+=dt;if(WK.phase==='visit'&&WK.enterT>0){WK.enterT-=dt;if(WK.enterT<=0){WK.enterT=0;enterPlace(WK.marks[WK.mi].id,true)}}if(!actStep(dt)){const L=lookPt();turnW(Math.atan2(-(L[1]-WK.z),L[0]-WK.x),dt,3.5)}}
  else if(WK.phase==='end'){WK.vt+=dt;if(WK.vt>1.6){WK.phase='done';finishWalk(true)}}
  WK.v+=(WK.want-WK.v)*Math.min(1,dt*(WK.want>WK.v?4:8));if(WK.v<.003)WK.v=0;
  WK.y=groundY(WK.x,WK.z);WK.cyc+=dt*(WK.v>.04?gaitHz(WK.v,z):WK.turn?2.4:0);
  for(const c of WK.coins)if(!c.got&&Math.hypot(c.x-WK.x,c.z-WK.z)<.5){c.got=true;VW.scene.remove(c.m);gainAdd({coins:1});SND.coin();wfx('spark',c.x,c.m.position.y,c.z,5)}
  for(const e of WK.encs)if(e.E.g.visible)e.E.tick(dt,WK);
  stepFriend(dt);
  for(let i=WK.fx.length-1;i>=0;i--){const p=WK.fx[i];p.s.position.x+=(p.vx+(p.w?Math.sin(WK.t*2+p.ph)*.15:0))*dt;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt;p.vy-=p.g*dt;p.l-=dt;p.s.material.opacity=Math.min(1,p.l*1.5);if(p.w)p.s.material.rotation+=dt*2;if(p.l<=0){VW.scene.remove(p.s);p.s.material.dispose();WK.fx.splice(i,1)}}
  for(let i=WK.rings.length-1;i>=0;i--){const r=WK.rings[i];r.t+=dt;const k=r.t/1.2;r.m.scale.setScalar((.05+k*.45)*r.s);r.m.material.opacity=.6*(1-k);if(k>=1){VW.scene.remove(r.m);r.m.material.dispose();WK.rings.splice(i,1)}}
  for(let i=WK.sfx.length-1;i>=0;i--){const o=WK.sfx[i];o.u+=dt/o.dur;if(o.u>=1){WK.sfx.splice(i,1);o.end&&o.end()}else o.upd(o.u,dt)}
  if(Math.random()<dt*.08)SND.chirp();
  if(WK.t-WK.hudT>.25||!(WK.hudT>=0)){WK.hudT=WK.t;hudWalk()}}
// the friend at 페더스의 집 (a penguin): comes out to meet the turtle, plays along, goes back in when the turtle leaves
function stepFriend(dt){const fr=VW.fr,z=size();fr.turn=false;let want=0;fr.t+=dt;
  const go=(tx,tz,stop)=>{const dx=tx-fr.x,dz=tz-fr.z,d=Math.hypot(dx,dz);if(d<=stop+.006)return true;const ta=Math.atan2(-dz,dx),df=angD(ta,fr.a);fr.a+=Math.sign(df)*Math.min(Math.abs(df),dt*5);if(Math.abs(df)>.05)fr.turn=true;
    want=Math.min(.85,(d-stop)*3+.06)*Math.max(0,Math.cos(df));const st=Math.min(d-stop+.004,fr.v*dt);fr.x+=Math.cos(fr.a)*st;fr.z-=Math.sin(fr.a)*st;return false};
  const face=(x,z_)=>{const df=angD(Math.atan2(-(z_-fr.z),x-fr.x),fr.a);fr.a+=Math.sign(df)*Math.min(Math.abs(df),dt*4);if(Math.abs(df)>.05)fr.turn=true};
  if(fr.st==='come'||fr.st==='nod'||fr.st==='eat'){const tx=WK.x+Math.cos(WK.a)*.42,tz=WK.z-Math.sin(WK.a)*.42;if(fr.st!=='come'||go(tx,tz,.05))face(WK.x,WK.z);if(fr.st==='come'&&Math.random()<dt*.5)wfx('h',(fr.x+WK.x)/2,.25,(fr.z+WK.z)/2,1)}
  else if(fr.st==='run'&&WK.act){const o=WK.act,th=o.th+1.3;go(o.cx+Math.cos(th)*o.r,o.cz-Math.sin(th)*o.r,.02)}
  else if(fr.st==='back'){if(go(FRH[0],FRH[1],.05)){fr.st='home'}}
  else if(fr.st==='home'){const df=angD(Math.PI/2,fr.a);fr.a+=Math.sign(df)*Math.min(Math.abs(df),dt*3)}
  fr.v+=(want-fr.v)*Math.min(1,dt*(want>fr.v?4:8));if(fr.v<.003)fr.v=0;fr.cyc+=dt*(fr.v>.04?gaitHz(fr.v,.95):fr.turn?2.4:0)}
const FENCES=[[-26.3,3.2,-26.3,7.3],[-26.3,8.7,-26.3,12.8],[-28.5,3.2,-26.3,3.2],[-28.5,12.8,-26.3,12.8],[27.5,4.5,27.5,14.5],[27.5,14.5,36.5,14.5],[36.5,14.5,36.5,4.5],[36.5,4.5,30.7,4.5],[29.3,4.5,27.5,4.5]];
function segX(ax,az,bx,bz,f){const [cx,cz,dx,dz]=f,r=(bx-ax)*(dz-cz)-(bz-az)*(dx-cx);if(Math.abs(r)<1e-9)return -1;const t=((cx-ax)*(dz-cz)-(cz-az)*(dx-cx))/r,u=((cx-ax)*(bz-az)-(cz-az)*(bx-ax))/r;return t>0&&t<1&&u>=0&&u<=1?t:-1}
function camAim(dt,snap){const z=size(),st=WK.phase==='visit'||WK.phase==='meet',sitting=(st&&WK.vt>.4)||WK.phase==='end'||WK.phase==='done'||WK.phase==='over',enc=(WK.phase==='meet'||WK.phase==='approach')&&WK.enc,id=sitting&&!enc?WK.marks[WK.mi].id:null;
  let yaw;
  if(enc){yaw=Math.atan2(-(WK.enc.z-WK.z),WK.enc.x-WK.x)+(WK.phase==='meet'?.45:0)}
  else if(id){const L=VSTOP[id].look;yaw=Math.atan2(-(L[1]-WK.z),L[0]-WK.x)+(id==='home'?0:.35)}
  else if(WK.phase==='go'||WK.phase==='leave'){if(Math.abs(WK.lat)>.3)WK.cside+=(-Math.sign(WK.lat)-WK.cside)*Math.min(1,dt*.7);yaw=chaseYaw()}
  else yaw=WK.a;
  if(WK.t-WK.lastDrag>3.5){WK.yawOff*=Math.exp(-dt*1.2);WK.pitch*=Math.exp(-dt*1.2)}
  let df=angD(yaw,WK.cyaw);WK.cyaw+=df*(snap?1:Math.min(1,dt*(WK.phase==='leave'?3.4:sitting?2:2.2)));
  const near=enc&&WK.phase==='meet',Y=WK.cyaw+WK.yawOff,fx=Math.cos(Y),fz=-Math.sin(Y),por=cam.aspect<1,dist=(near?1.75:sitting?2.5:1.35)*(por?1.25:1)*z/ZM,h=(near?.85:sitting?1.45:.7)*z/Math.pow(ZM,.75)+WK.pitch*dist;
  const cp=tmp.set(WK.x-fx*dist,WK.y+h,WK.z-fz*dist);
  { // pull the camera in front of any house between it and the turtle (slab test of the turtle-to-camera segment)
    const ox=WK.x,oz=WK.z,dx=cp.x-ox,dz=cp.z-oz;let best=1;
    for(const b of VG.buildings){const [x0,x1,z0,z1]=vfoot(b),m=.4;let t0=0,t1=1,ok=true;
      for(const [o,d,lo,hi] of [[ox,dx,x0-m,x1+m],[oz,dz,z0-m,z1+m]]){if(Math.abs(d)<1e-6){if(o<lo||o>hi)ok=false;continue}const ta=(lo-o)/d,tb=(hi-o)/d;t0=Math.max(t0,Math.min(ta,tb));t1=Math.min(t1,Math.max(ta,tb))}
      if(ok&&t0<=t1&&t0>0)best=Math.min(best,t0)}
    if(best<1){const k=Math.max(.25,best-.05);cp.x=ox+dx*k;cp.z=oz+dz*k;cp.y=WK.y+(cp.y-WK.y)*Math.max(k,.7)}}
  { // picket fences (home yard, vegetable garden): rise over them, or come in front of them
    let tf=1;for(const f of FENCES){const t=segX(WK.x,WK.z,cp.x,cp.z,f);if(t>0&&t<tf)tf=t}
    if(tf<1){const need=WK.y+.95/tf;
      if(need<3.4){cp.y=Math.max(cp.y,need);WK.over=true}else{const L=Math.hypot(cp.x-WK.x,cp.z-WK.z)||1,k=Math.max(.3,(tf*L-.35)/L);cp.x=WK.x+(cp.x-WK.x)*k;cp.z=WK.z+(cp.z-WK.z)*k}}else WK.over=false}
  cp.y=Math.max(cp.y,Math.max(vH(cp.x,cp.z),groundY(cp.x,cp.z))+.22);
  // while walking, aim down the road ahead of the turtle (the camera sits off to one side)
  const ah=(WK.phase==='go'?1.1:.5)*z,ra=WK.phase==='go'?routeYaw():Y;
  let lk=V().set(WK.x+Math.cos(ra)*ah,WK.y+(sitting&&!near&&id!=='home'&&!WK.over?.36:.13)*z,WK.z-Math.sin(ra)*ah);
  if(near)lk.set((WK.x+WK.enc.x)/2,WK.y+.1*z,(WK.z+WK.enc.z)/2);
  if(snap){WK.cp.copy(cp);WK.cl.copy(lk)}else{WK.cp.lerp(cp,1-Math.exp(-dt*3));WK.cl.lerp(lk,1-Math.exp(-dt*4))}
  cam.position.copy(WK.cp);cam.lookAt(WK.cl)}
// poses for things the turtle does on the spot (head up or down, nodding, hopping, a nap...)
function poseOf(an,t,z){let hz=0,hy=0,y=0;
  switch(an){case'sniff':hz=-.3+Math.sin(t*19)*.06;break;case'eat':hz=-.3+Math.abs(Math.sin(t*9))*.1;break;case'nod':hz=Math.sin(t*9)*.28;break;
    case'look':hz=.12;hy=Math.sin(t*1.8)*.5;break;case'lookup':hz=.42;hy=Math.sin(t*1.2)*.2;break;case'lookdown':hz=-.36;break;case'listen':hz=-.08;hy=.42;break;
    case'still':hz=.04;break;case'hop':case'splash':y=Math.max(0,Math.sin(t*Math.PI*3))*.065*z;break;case'dig':hz=-.2;break;case'nap':hz=-.14;break;
    case'toss':hz=t<.45?-.25:t<.8?.38:0;break;case'blow':hz=.14;break;case'sneeze':hz=t<.85?.15+t*.25:t<1.1?-.38:0;break}
  return{hz,hy,y}}
function animTurtle(r,cyc,v,turn,dt,an,t,gl){const mv=v>.04||turn,z=r.o.scale.x;r.gk=(r.gk||0)+((mv?1:0)-(r.gk||0))*Math.min(1,dt*(mv?10:6));
  const P=poseOf(an||'',t||0,z);r.hz=(r.hz||0)+(P.hz-(r.hz||0))*Math.min(1,dt*10);r.hy=(r.hy||0)+(P.hy+(gl||0)-(r.hy||0))*Math.min(1,dt*(an?6:3));
  gaitLegs(r.legs,cyc,v>.04?gaitAmp(v):.2,.4,r.gk,.14,gaitDuty(v));const C2=cyc*Math.PI*2,stp=r.gk*Math.min(1,v/.25+(turn?.5:0));
  r.body.position.y=W.bodyY+Math.abs(Math.sin(C2))*.0035*stp;r.body.rotation.set(Math.sin(C2)*.045*stp,0,an==='dig'?-.07:0);
  r.head.position.x=W.headX+(an==='nap'?-.045:an==='blow'?Math.max(0,Math.sin((t||0)*3))*.015:0);
  r.head.rotation.z=r.hz+(mv?Math.sin(C2*2)*.035:Math.sin(tm*1.7)*.05);r.head.rotation.y=r.hy;
  if(r.mouth)r.mouth.scale.y=an==='eat'&&Math.sin((t||0)*22)>0?2:an==='blow'?1.6:1;
  if(an==='dig'){const a=Math.sin((t||0)*24)*.6;if(r.legs[0])r.legs[0].rotation.set(.25,a,0);if(r.legs[1])r.legs[1].rotation.set(-.25,-a,0)}
  if(an==='scratch'&&r.legs[2]){r.legs[2].rotation.set(.35,-.5+Math.sin(tm*26)*.45,0)}
  return P.y}
function drawWalk(dt){if(!VW)return;(VW.scene.userData.focus||(VW.scene.userData.focus=V())).set(WK.x,WK.y+.14,WK.z);const t=VW.t,z=size(),o=WK.act&&WK.act.ph==='do'?WK.act:null;
  t.o.scale.setScalar(z);const yo=animTurtle(t,WK.cyc,WK.v,WK.turn,dt,o?o.a.an:WK.micro,o?o.t:tm,!o&&!WK.micro&&WK.v<.12&&WK.phase!=='go'&&WK.phase!=='leave'?WK.gl:0);
  t.o.position.set(WK.x,WK.y+yo,WK.z);t.o.rotation.y=WK.a;
  t.eyes.forEach(e=>{e.scale.y=T.blink<0||(o&&o.a.an==='nap')||(o&&o.a.an==='sneeze'&&o.t>.85&&o.t<1.15)?.12:1});
  VW.blob.position.set(WK.x,WK.y+.004,WK.z);VW.blob.rotation.z=WK.a;VW.blob.scale.setScalar(z*(1-yo*3));
  const fr=VW.fr,fo=fr.st==='nod'?'nod':fr.st==='eat'?'eat':'';animPeng(fr,fr.cyc,fr.v,fr.turn,dt,fo,fr.t);fr.o.position.set(fr.x,groundY(fr.x,fr.z),fr.z);fr.o.rotation.y=fr.a;VW.frTag.position.set(fr.x,groundY(fr.x,fr.z)+.47,fr.z);
  const k=shadeAt(WK.x,WK.z);VW.sun.intensity+=(3*k-VW.sun.intensity)*Math.min(1,dt*4);
  for(const c of WK.coins)if(!c.got){c.m.rotation.y+=dt*3;c.m.position.y=groundY(c.x,c.z)+.16+Math.sin(tm*3+c.s)*.025;c.m.visible=Math.hypot(c.x-cam.position.x,c.z-cam.position.z)>.7}
  for(const g of VW.tags){const d=Math.hypot(g.x-WK.x,g.z-WK.z);g.sp.material.opacity=Math.max(0,Math.min(1,(34-d)/10));g.sp.visible=d<34}
  VW.sky.position.copy(cam.position);camAim(dt,false);vlifeDraw();
  ren.render(VW.scene,cam);
  const b=$('bub');if(T.sayT>0){const p=V();t.skull.getWorldPosition(p);p.y+=.12*z;p.project(cam);b.style.left=((p.x+1)/2*stage.clientWidth).toFixed(0)+'px';b.style.top=Math.max(70,(1-p.y)/2*stage.clientHeight).toFixed(0)+'px';b.classList.add('on')}else b.classList.remove('on');
  const R=19,vb=`${f2(WK.x-R)} ${f2(WK.z-R)} ${R*2} ${R*2}`,tf=`translate(${f2(WK.x)} ${f2(WK.z)}) rotate(${(-WK.a*180/Math.PI).toFixed(0)})`;
  if(vb!==MM.vb){MM.vb=vb;$('minisvg').setAttribute('viewBox',vb)}if(tf!==MM.tf){MM.tf=tf;const mt=$('mnt');if(mt)mt.setAttribute('transform',tf)}}
const MM={vb:'',tf:''};
function finishWalk(done){if(!WK.on||WK.phase==='over')return;WK.phase='over';WK.act=null;closeAct();const m=WK.walked;
  const g={mood:Math.min(14,2+m/12),bond:Math.min(5,1+m/90),hunger:-Math.min(10,m/30),clean:-Math.min(8,m/45)};gainAdd(g);
  S.walks=(+S.walks||0)+1;S.walkM=(+S.walkM||0)+Math.round(m);
  const vis=Object.keys(WK.seen).filter(id=>WK.seen[id]&&id!=='home'&&VSTOP[id]),G=WK.gain,line=(n,v,u)=>v?`<li><span>${n}</span><b>${v>0?'+':''}${Math.round(v)}${u||''}</b></li>`:'';
  const met=[...new Set(WK.met)].map(k=>WENC[k].n);
  $('wrt').textContent=done?'산책 끝!':'산책을 마쳤어요';
  $('wsum').textContent=`${Math.round(m)}m를 ${mmss(WK.t)} 동안 걸었어요.`+(vis.length?` ${[...new Set(vis)].map(id=>VSTOP[id].n).join(', ')}에 들렀어요.`:'')+(met.length?` 길에서 ${jo(met.join(', '),'을','를')} 만났어요.`:'');
  $('wgain').innerHTML=line('기분',G.mood)+line('친밀도',G.bond)+line('배부름',G.hunger)+line('청결',G.clean)+line('코인',G.coins,'개')+line('상추',G.lettuce,'장');
  $('whud').hidden=true;show('wres');ui();save();if(done)SND.fanfare()}
function endWalk(){if(!WK.on)return;if(WK.phase!=='over')finishWalk(false);WK.on=false;closeAll();closeAct();document.body.classList.remove('walking');$('whud').hidden=true;$('bub').classList.remove('on');
  ZM=WK.zm0||1;const c=WK.camSave;if(c){cam.near=c.near;cam.far=c.far;cam.updateProjectionMatrix();cam.position.copy(c.p);camLook.copy(c.l);cam.lookAt(camLook)}
  T.sayT=0;fit();ui();save();hush(`${jo(NM(),'이','가')} 집에 돌아왔어요.`)}
function tapWalk(e){const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);W.ray.setFromCamera(ndc,cam);
  if(W.ray.intersectObject(VW.t.o,true)[0]){S.mood=cl(S.mood+.4);S.bond=cl(S.bond+.15);say(['좋아요!','히히','같이 걸어요'][Math.random()*3|0]);wfx('h',WK.x,WK.y+.2,WK.z,2);SND.happy()}}
cv.addEventListener('pointerdown',e=>{if(!WK.on&&!pxOn())return;e.stopImmediatePropagation();e.preventDefault();SND.wake();closeFan();if(pxOn()){pxDown(e);return}if(pinchLock||PT.size>1){WK.drag=null;return}try{cv.setPointerCapture(e.pointerId)}catch(_){}WK.drag={x:e.clientX,y:e.clientY,id:e.pointerId,m:0}},true);
cv.addEventListener('pointermove',e=>{if(!WK.on&&!pxOn())return;e.stopImmediatePropagation();if(pxOn()){pxMove(e);return}const d=WK.drag;if(!d||d.id!==e.pointerId)return;if(!e.buttons){WK.drag=null;return}
  const dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;d.m+=Math.abs(dx)+Math.abs(dy);WK.yawOff-=dx*.007;WK.pitch=Math.max(-.2,Math.min(.7,WK.pitch+dy*.003));WK.lastDrag=WK.t},true);
cv.addEventListener('pointerup',e=>{if(!WK.on&&!pxOn())return;e.stopImmediatePropagation();if(pxOn()){pxUp(e);return}const d=WK.drag;WK.drag=null;if(d&&d.id===e.pointerId&&d.m<8&&VW)tapWalk(e)},true);
cv.addEventListener('pointercancel',e=>{if(WK.on||pxOn()){e.stopImmediatePropagation();WK.drag=null;if(pxOn())PX.drag=null}},true);
// place maps: see the 'places' section further down
const pxOn=()=>PX.on,pxHas=id=>!!PLD[id];
$('walkb').addEventListener('click',openWalk);
$('wfast').addEventListener('click',()=>{WK.fast=!WK.fast;$('wfast').setAttribute('aria-pressed',WK.fast);hush(WK.fast?'두 배로 빨리 걸어요.':'원래 걸음으로 걸어요.')});
$('wquit').addEventListener('click',goHome);
$('wroom').addEventListener('click',endWalk);
$('wagain').addEventListener('click',()=>{endWalk();openWalk()});
cv.addEventListener('pointerdown',e=>{if(!ready)return;e.preventDefault();SND.wake();closeFan();
  if(RC.on){stroke();return}
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
  FM.idle=0;
  if(mode==='play'){if(!TY.g)return;
    if(cast(e,[TY.pick])){if(canGrab())grabToy(e);else note('손이 닿지 않아요. 바닥을 누르면 가져와요.');return}
    lookStart(e,()=>{if(TY.st==='free'&&!toyNear()){if(T.tired>0){if(T.sayT<=0)say('좀 쉴래요')}else{FT.st='go';FT.t=0;FT.delay=.2;hush('“가져와!”');if(T.sayT<=0)say('네!')}}
      else if(TY.st==='free')hush('장난감이 가까이 있어요. 집어서 아래로 당겼다 놓아요.')});
    return}
  if(mode==='feed'){if(FM.on&&FM.arr){handFeed();return}lookStart(e,u=>{const h=cast(u,W.pick);if(h)drop(h.point.x,h.point.z)});return}
  const ht=cast(e,[...W.hitHead,...W.hitBody]),onHead=!!ht&&W.hitHead.includes(ht.object),pj=gestOK()&&!onHead?pawAt(e.clientX,e.clientY):-1,
    mk=head=>({x:e.clientX,y:e.clientY,a:0,m:0,head,t:performance.now(),t0:e.timeStamp||performance.now(),x0:e.clientX,y0:e.clientY,paw:pj,pts:[[e.clientX,e.clientY]],done:false});
  if(!ht&&pj>=0){drag=mk(false);T.busy=Math.max(T.busy,.8);handAt(e.clientX,e.clientY,true);return}   // a front paw taken in the hand
  if(ht&&mode==='pet'&&onHead&&T.hide<.5){drag=mk(true);handAt(e.clientX,e.clientY,true);return}
  if(ht){drag=mk(false);T.busy=Math.max(T.busy,.8);handAt(e.clientX,e.clientY,mode!=='brush');if(mode==='brush'){const hb=cast(e,W.hitBody);brushTo(hb,0);if(!hb)brushTo(ht,0);rub(ht.point)}return}
  if(mode==='pet'&&!FM.on)lookStart(e,u=>{const h=cast(u,W.pick);if(S.bond>=30&&T.hideT<=0&&h){T.tx=Math.max(-1.75,Math.min(1.85,h.point.x));T.tz=Math.max(-1.5,Math.min(.85,h.point.z));T.idle=3;say('가요!')}else if(S.bond<30)hush('거북이를 쓰다듬거나 말하기 버튼으로 이름을 불러 보세요.')});
  else if(mode==='brush')lookStart(e,()=>hush('거북이 등껍질 위를 문질러 주세요.'))});
/* while the turtle is called (and being petted), what the hand does on it leads it into a trick:
   a quick push up, down or sideways, a front paw lifted, two taps on the shell, a circle drawn on it, the head shaken left and right;
   and from a held pose: one more push down, a circle, a flick, a shake up and down */
const gestOK=()=>FM.on&&FM.arr&&mode==='pet'&&!T.handFood;
const gMin=()=>Math.max(44,Math.min(stage.clientWidth,stage.clientHeight)*.085);
const GBOX=new THREE.Box3(),GV=new THREE.Vector3();
function pawAt(x,y){if(T.pose==='hide'||T.pose==='flip'||T.trick)return -1;const r=cv.getBoundingClientRect(),R=Math.max(26,Math.min(r.width,r.height)*.055);let best=-1,bd=R;
  for(const j of [0,1]){const l=W.legs[j];if(!l)continue;GBOX.setFromObject(l).getCenter(GV).project(cam);const d=Math.hypot(r.left+(GV.x+1)/2*r.width-x,r.top+(1-GV.y)/2*r.height-y);if(d<bd){bd=d;best=j}}return best}
// the shape of the stroke so far: a full circle, or a shake back and forth along one line
function gShape(g){const P=g.pts,n=P.length;if(n<6)return null;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of P){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]}
  const w=x1-x0,h=y1-y0,min=gMin();
  if(w>min*.7&&h>min*.7&&w<h*3&&h<w*3){const cx=(x0+x1)/2,cy=(y0+y1)/2;let s=0,pa=null;
    for(const p of P){const dx=p[0]-cx,dy=p[1]-cy;if(dx*dx+dy*dy<49)continue;const a=Math.atan2(dy,dx);if(pa!==null){let d=a-pa;if(d>Math.PI)d-=2*Math.PI;else if(d<-Math.PI)d+=2*Math.PI;s+=d}pa=a}
    if(Math.abs(s)>=5.3)return{k:'circle',dir:s>0?1:-1}}
  const hor=w>=h,ext=hor?w:h,oth=hor?h:w,i=hor?0:1;
  if(ext>=min*.5&&oth<ext*.62){const th=Math.max(12,min*.26);let dir=0,e=P[0][i],rev=0;for(const p of P){const v=p[i];if(!dir){if(Math.abs(v-e)>th){dir=Math.sign(v-e);e=v}}else if((v-e)*dir>0)e=v;else if((e-v)*dir>th){dir=-dir;e=v;rev++}}
    if(rev>=3)return{k:hor?'shakeH':'shakeV'}}
  return null}
function gMove(g,e){if(!g.pts||g.done||!gestOK())return;g.pts.push([e.clientX,e.clientY]);if(g.pts.length>300)g.pts.splice(0,80);const s=gShape(g);if(!s)return;
  if(s.k==='circle'){g.done=true;gestTrick(T.pose==='flip'?'wmill':'spin',{dir:-s.dir})}
  else if(s.k==='shakeH'&&g.head){g.done=true;gestTrick('shake')}
  else if(s.k==='shakeV'&&!g.head&&T.pose==='stand'){g.done=true;gestTrick('dance')}}
function gesture(g,e){if(g.done)return true;if(!gestOK())return false;const now_=e.timeStamp||performance.now(),dt=now_-g.t0,dx=e.clientX-g.x0,dy=e.clientY-g.y0,L=Math.hypot(dx,dy),min=gMin();
  if(g.paw>=0&&-dy>=min*.55&&Math.abs(dx)<-dy*1.3){gestTrick('paw',{side:g.paw===0});return true}
  if(L>=min&&dt<750&&L>g.m*.72){
    if(T.pose==='hide'){const fx=camLook.x-cam.position.x,fz=camLook.z-cam.position.z,fl=Math.hypot(fx,fz)||1,ux=fx/fl,uz=fz/fl;   // a flick: off it rolls, the way it was flicked
      gestTrick('roll',{vx:-uz*dx-ux*dy,vz:ux*dx-uz*dy,sp:Math.max(1.4,Math.min(2.8,1.1+L/Math.max(60,dt)*1.6))})}
    else if(Math.abs(dy)>=Math.abs(dx)){if(dy<0){if(T.pose==='stand'){poseSet('stand');T.nod=.3}else gestTrick('stand')}else gestTrick(T.pose==='down'?'hstand':'down')}
    else if(T.pose==='flip')poseOff();else gestTrick('flip',{dir:dx>0?-1:1});
    return true}
  if(g.head||g.m>=10||dt>420)return false;
  if(GT.tapT&&now_-GT.tapT<340){GT.tapT=0;if(T.pose==='hide')poseOff();else gestTrick('hide')}else GT.tapT=now_;
  return true}
/* dragging on an empty part of the room moves the view (not while the turtle is being called); a plain tap still does what it did */
const PAN={x:0,z:0,t:-1e9};let look=null;
function lookStart(e,tap){if(FM.on){tap(e);return}look={id:e.pointerId,x:e.clientX,y:e.clientY,m:0,moved:false,tap}}
function panBy(dx,dy){const fx=camLook.x+PAN.x-cam.position.x,fz=camLook.z+PAN.z-cam.position.z,fl=Math.hypot(fx,fz)||1,ux=fx/fl,uz=fz/fl,d=cam.position.distanceTo(camLook),
    k=d*2*Math.tan(cam.fov*Math.PI/360)/Math.max(1,stage.clientHeight),down=Math.max(.35,(cam.position.y-camLook.y)/d);
  PAN.x+=(uz*dx+ux*dy/down)*k;PAN.z+=(-ux*dx+uz*dy/down)*k;PAN.t=performance.now();panClamp()}
function panClamp(){PAN.x=Math.max(-2.1-camLook.x,Math.min(2.1-camLook.x,PAN.x));PAN.z=Math.max(-2.0-camLook.z,Math.min(1.1-camLook.z,PAN.z));
  PAN.x=Math.max(-2.25-camPos.x,Math.min(2.25-camPos.x,PAN.x));PAN.z=Math.max(-1.9-camPos.z,Math.min(2.02-camPos.z,PAN.z))}
function panStep(dt){if(FM.on||RC.on){PAN.x*=Math.max(0,1-dt*6);PAN.z*=Math.max(0,1-dt*6)}
  else if(!look&&performance.now()-PAN.t>6000){const k=Math.max(0,1-dt*1.5);PAN.x*=k;PAN.z*=k}
  if(Math.abs(PAN.x)<1e-4)PAN.x=0;if(Math.abs(PAN.z)<1e-4)PAN.z=0;if(PAN.x||PAN.z)panClamp()}
cv.addEventListener('pointermove',e=>{
  if(look&&look.id===e.pointerId){if(!e.buttons||pinchLock){look=null;return}const dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;look.m+=Math.abs(dx)+Math.abs(dy);
    if(look.m>10){look.moved=true;panBy(dx,dy)}return}
  if(TY.st==='held'){const t=e.timeStamp||performance.now();HT.x=e.clientX;HT.y=e.clientY;HT.hist.push({x:e.clientX,y:e.clientY,t});while(HT.hist.length>2&&t-HT.hist[0].t>300)HT.hist.shift();handAt(e.clientX,e.clientY,true);return}
  if(FM.on){const r=cv.getBoundingClientRect();FM.tlx=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1));FM.tly=Math.max(-1,Math.min(1,-(e.clientY-r.top)/r.height*2+1))}
  if(!drag)return;const d=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;drag.m+=d;handAt(e.clientX,e.clientY,mode!=='brush');gMove(drag,e);
  const ht=cast(e,drag.head?[...W.hitHead,...W.hitBody]:W.hitBody);if(mode==='brush')brushTo(ht,d);if(!ht||(gestOK()&&(e.timeStamp||performance.now())-drag.t0<230))return;drag.a+=d;T.busy=Math.max(T.busy,.6);
  const step_=drag.head?30:36;while(drag.a>step_){drag.a-=step_;if(drag.head&&W.hitHead.includes(ht.object))scratch(ht.point);else rub(ht.point)}});
cv.addEventListener('pointerup',e=>{
  if(look){const L=look;look=null;if(L.id===e.pointerId&&!L.moved)L.tap(e);return}
  if(TY.st==='held'){releaseToy(e);return}
if(drag){if(!gesture(drag,e)&&drag.head&&drag.m<10&&(e.timeStamp||performance.now())-drag.t0<450)tapHead();save()}drag=null;if(!T.handFood)handAt(0,0,false)});
cv.addEventListener('pointercancel',()=>{look=null;if(TY.st==='held'){TY.st='free';TY.v.set(0,0,0)}drag=null;handAt(0,0,false)});
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
$('lampb').addEventListener('click',()=>{S.lamp=!S.lamp;closeFan();hush(S.lamp?'조명을 켰어요. 돌 위에서 일광욕을 즐길 거예요.':'조명을 껐어요. 일광욕을 못 하면 기분이 조금씩 처져요.');ui();save()});
$('camb').addEventListener('click',()=>{endFace(false);camMode=camMode==='wide'?'close':'wide';closeFan();hush(camMode==='wide'?'방 전체를 봐요.':`${jo(NM(),'을','를')} 가까이에서 따라가요.`)});
$('sndb').addEventListener('click',()=>{S.snd=!S.snd;SND.wake();ui();save();hush(S.snd?'소리를 켰어요.':'소리를 껐어요.');if(S.snd)SND.boop()});
$('menu').addEventListener('click',()=>{const o=$('fan').hidden;$('fan').hidden=!o;$('menu').setAttribute('aria-expanded',o);$('menu').setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기')});
$('callb').addEventListener('click',()=>micOpen(false));
$('vx').addEventListener('click',()=>{VC.typed=false;if(VC.st!=='idle')try{VC.d.stop().catch(()=>{})}catch(e){}vbar()});
$('vkb').addEventListener('click',()=>{VC.typed=true;if(VC.st!=='idle')try{VC.d.stop().catch(()=>{})}catch(e){}vbar();vFocus()});
$('vsend').addEventListener('click',()=>{const v=$('vin').value;$('vin').value='';if(vkey(v)){VC.done=false;vHeard(v)}else vFocus();vbar()});
$('vin').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('vsend').click()}});
$('trainb').addEventListener('click',()=>{const k=TR.offer;if(!k)return;trainStart(k);micOpen(true)});
$('byeb').addEventListener('click',()=>{endFace(false);hush(`${jo(NM(),'을','를')} 돌려보냈어요.`)});
$('vlist').addEventListener('click',e=>{const b=e.target.closest('[data-forget]');if(!b)return;const k=b.dataset.forget,r=S.voice.tr[k];if(!r)return;if(TR.on&&TR.k===k)trainEnd();if(TR.offer===k){TR.offer=null;trst()}delete S.voice.tr[k];save();ui();hush(`${wq(TRK[k].n)}에 붙인 말을 잊었어요. 다시 가르칠 수 있어요.`)});
vInit();
/* --- as an app --- installed from the Claude desktop app the game runs in a window of its own, with the turtle's face as its icon;
   anywhere else the menu offers the install where it can be made. (The phone app is another thing: it is built from android/.) */
document.addEventListener('yumi-exit',()=>{if(S&&ready)save()});   // the Android app, just before it closes

/* ============ first days: the title screen, then a guide card that walks the keeper through naming the turtle by voice, feeding, washing and play, and, once they are close, training ============ */
const TU={cand:'',key:'',tgt:null,intro:false,arm:null,seen:'',open:false,sp:null},TBOND=40;
const tutOn=()=>!!(S&&S.tut&&S.tut.st!=='done');
function tutSet(st){S.tut.st=st;S.tut.ack=0;TU.cand='';TU.key='';
  if(st==='feed'){if(S.hunger>80)S.hunger=70;if(!Object.values(S.food).some(n=>n>0))S.food.pellet=3}
  if(st==='bath'){if(S.clean>=85)S.clean=60}
  save();tutShow()}
function tutEvent(e){if(!S||!S.tut)return;const st=S.tut.st;
  if(e==='eat'&&st==='nfeed'){S.tut.fed=1;tutSet('grow')}else if(e==='eat'&&st==='feed')tutSet('bath');else if(e==='bath'&&st==='bath')tutSet('play');else if(e==='play'&&st==='play')tutSet('wait');
  else if(e==='gest'&&st==='tr2')tutSet('tr3');else if(e==='word'&&st==='tr3')tutSet('tr4')}
// what the guide says now. Each step is a pop-up message (id: one pop-up per id, shown once until asked for again); after it is closed a small chip keeps the short version (c) and the control to press pulses (tg)
function tutSpec(){const st=S.tut.st,fan=!$('fan').hidden,nm=NM(),mic=!!VC.d&&!VC.denied&&!VC.typed,via=s=>fan?s:'#menu',skip=['건너뛰기','skip',2],go=['알겠어요','go',1];
  switch(st){
    case 'egg':return null;
    case 'warm':return{id:'warm',t:'알을 따뜻하게',x:`알이 깨어나려면 수조 온도가 ${TLO}~${THI}°C로 유지돼야 해요. 지금은 ${S.nur.t.toFixed(0)}°C예요. 먼저 ‘장작 패기’를 눌러 마당에서 장작을 패 와요.`,c:'따뜻하게 · ‘장작 패기’',tg:'#nchop',b:[go]};
    case 'fuel':return{id:'fuel',t:'난로에 장작 넣기',x:`장작이 생겼어요! ‘장작 넣기’를 누르면 난로에 장작이 들어가요. 장작 하나는 3시간쯤 타요. 하나면 26°C쯤, 셋이면 29°C쯤 돼요. 넷 넘게 넣으면 ${THI}°C를 넘어 더워지니 조심해요.`,c:'따뜻하게 · ‘장작 넣기’',tg:'#nfuel',b:[go]};
    case 'pump':return{id:'pump',t:'촉촉하게',x:`알은 습도 ${HLO}% 이상에서 잘 자라요. 난로 위 주전자에 물을 끓이면 김이 나서 촉촉해져요. ‘물 긷기’를 눌러 펌프에서 물을 길어 와요.`,c:'촉촉하게 · ‘물 긷기’',tg:'#npump',b:[go]};
    case 'boil':return{id:'boil',t:'주전자에 물 붓기',x:'물을 길어 왔어요! ‘물 붓기’를 누르면 주전자에 물이 들어가요. 난로에 불이 타고 있어야 물이 끓어요.',c:'촉촉하게 · ‘물 붓기’',tg:'#npour',b:[go]};
    case 'incub':return S.tut.ack?null:{id:'incub',t:'이제 지켜봐요',x:`온도 ${TLO}~${THI}°C와 습도 ${HLO}% 이상이 함께 맞으면 알이 자라요. 오른쪽 위 막대에서 확인해요. 장작 하나와 물 한 동이는 각각 3시간쯤 가요. 알이 깨어나려면 며칠이 걸리니, 하루에 몇 번씩 들러서 떨어지기 전에 채워 주세요.`,c:'부화 기다리기',b:[['알겠어요','ack',1]]};
    case 'nfeed':return{id:'nfeed',t:'아기에게 밥 주기',x:`${jo(nm,'이','가')} 배가 고파요. 메뉴에서 ‘먹이’를 고르고, 아래에서 먹이를 고른 다음 수조 바닥을 눌러 떨어뜨려 주세요.`,c:mode!=='feed'?'밥 주기 · 메뉴에서 ‘먹이’':'밥 주기 · 수조 바닥을 눌러요',tg:mode!=='feed'?via('[data-mode="feed"]'):null,b:[go]};
    case 'grow':return S.tut.ack?null:{id:'grow',t:'쑥쑥 자라요',x:`따뜻하고 촉촉한 수조에서 배불리 먹으면 ${jo(nm,'이','가')} 자라요. 배가 고프면 자라지 않으니 하루에 몇 번씩 밥을 주세요. 며칠 지나 다 자라면 수조 밖으로 나올 수 있어요.`,c:'아기 키우기',b:[['알겠어요','ack',1]]};
    case 'name':if(TU.cand)return{id:'name?'+TU.cand,t:'이름 짓기',x:`${rago(TU.cand)} 들렸어요. 이 이름으로 할까요?`,c:'이름 짓기',b:[['이 이름으로 할게요','ok',1],[mic?'다시 말하기':'다시 적기','again'],['직접 적기','type']]};
      return{id:'name',t:'이름을 지어 주세요',x:(S.stage===1?'알에서 막 깨어난 아기 거북이예요. 아직 이름이 없어요. ':'새 가족이 된 거북이예요. 아직 이름이 없어요. ')+(mic?'‘말하기’ 버튼을 누르고, 지어 줄 이름을 또렷하게 말해 주세요.':'‘말하기’ 버튼을 누르고, 지어 줄 이름을 적어 주세요.'),c:'이름 짓기 · ‘말하기’를 눌러요',tg:'#callb',b:[[mic?'목소리로 짓기':'이름 적기','voice',1],['직접 적기','type']]};
    case 'call':return{id:'call',t:'이름을 가르쳐 주세요',x:`‘말하기’를 누르고 ${wq(nm)} 하고 ${mic?'불러':'적어'} 주세요. ${VN}번 불러 주면 자기 이름을 알아듣고 다가와요.`,n:`${S.voice.name.n}/${VN}`,c:`이름 부르기 ${S.voice.name.n}/${VN}`,tg:'#callb',b:[go]};
    case 'feed':return{id:'feed',t:'밥 주기',x:`${jo(nm,'이','가')} 배가 고파 보여요. 메뉴에서 ‘먹이’를 고르고, 아래에 나오는 ‘사료’를 눌러 주세요. 먹이 접시에 사료를 부어 주면 엉금엉금 다가와서 먹어요.`,c:mode!=='feed'?'밥 주기 · 메뉴에서 ‘먹이’':'밥 주기 · ‘사료’를 눌러요',tg:mode!=='feed'?via('[data-mode="feed"]'):'[data-food="pellet"]',b:[go,skip]};
    case 'bath':return{id:'bath',t:'목욕시키기',x:`등껍질에 물때가 끼었어요. 메뉴에서 ‘목욕’을 고르면 ${jo(nm,'이','가')} 풀장으로 들어가요. 물에 들어가면 등껍질을 문질러 닦아 주세요.`,c:mode!=='brush'?'목욕 · 메뉴에서 ‘목욕’':'목욕 · 등껍질을 문질러요',tg:mode!=='brush'?via('[data-mode="brush"]'):null,b:[go,skip]};
    case 'play':return{id:'play',t:'놀아 주기',x:`이제 놀아 줄 시간이에요. 메뉴에서 ‘장난감’을 고르고, 장난감을 집어 아래로 당겼다 놓으면 날아가요. ${jo(nm,'이','가')} 물어 오면 성공이에요.`,c:mode!=='play'?'놀아 주기 · 메뉴에서 ‘장난감’':'놀아 주기 · 장난감을 당겼다 놓아요',tg:mode!=='play'?via('[data-mode="play"]'):null,b:[go,skip]};
    case 'wait':return S.tut.ack?null:{id:'wait',t:'돌보기를 다 배웠어요!',x:`쓰다듬고, 먹이고, 씻기고, 놀아 주면 ${jo(nm,'과','와')} 점점 친해져요. 친밀도가 ${TBOND}까지 오르면 훈련하는 법을 알려 드릴게요.`,c:'돌보기 완료',b:[['알겠어요','ack',1]]};
    case 'tr1':return{id:'tr1',t:'훈련을 해 봐요',x:`${jo(nm,'과','와')} 제법 친해졌어요! ‘쓰다듬기’ 상태에서 ‘말하기’를 누르고 이름을 불러 앞으로 오게 해 주세요.`,c:mode!=='pet'?'훈련 · 메뉴에서 ‘쓰다듬기’':'훈련 · 이름을 불러요',tg:mode!=='pet'?via('[data-mode="pet"]'):'#callb',b:[go,skip]};
    case 'tr2':return{id:'tr2',t:'손으로 동작 시키기',x:`가까이 온 ${jo(nm,'을','를')} 아래로 한 번 밀어 보세요. 납작 엎드릴 거예요.`,c:'훈련 · 아래로 밀어요',b:[go,skip]};
    case 'tr3':return{id:'tr3',t:'동작에 말 붙이기',x:'잘했어요! 이제 ‘훈련’ 버튼을 누르고, 방금 한 동작에 붙일 말을 한 번 말해 주세요. (예: 엎드려)',c:TR.on?'훈련 · 붙일 말을 말해요':'훈련 · ‘훈련’ 버튼을 눌러요',tg:TR.on?null:'#trainb',b:[go,skip]};
    case 'tr4':return{id:'tr4',t:'훈련 한 번 완료!',x:`같은 동작을 시키고 같은 말을 붙이기를 ${VNB}번 하면, 그 뒤로는 말만 해도 동작을 해요. 다 배운 동작은 ‘훈련’ 수첩에 방법이 적혀요. 아직 못 배운 동작은 손으로 이것저것 해 보며 찾아보세요.`,c:'훈련 완료',tg:'#bookb',b:[['알겠어요','end',1]]}}
  return null}
function tutShow(){const el=$('tut'),chip=$('tchip');if(!el||!S)return;const hide=!ready||!tutOn()||TU.intro||RC.on||WK.on||pxOn()||POUR.on||!!ovOn()||MG.on||!!NUR.anim||NUR.hatch>=0||(S.stage===0&&!S.egg),sp=hide?null:tutSpec();
  // the pop-up waits for a quiet moment: not over a trick in progress, and not while the microphone is listening
  const pop=!!sp&&sp.id!==TU.seen&&(TU.open||(!T.trick&&VC.st==='idle')),tg=sp&&!pop&&sp.tg?document.querySelector(sp.tg):null;
  if(TU.tgt&&TU.tgt!==tg)TU.tgt.classList.remove('tutp');if(tg&&!tg.hidden)tg.classList.add('tutp');TU.tgt=tg;TU.sp=sp;
  if(!pop){if(!el.hidden)el.hidden=true;TU.open=false;TU.key=''}
  else{const key=[sp.t,sp.x,(sp.b||[]).map(b=>b[0]).join()].join('|');
    if(key!==TU.key){TU.key=key;$('tutt').textContent=sp.t;$('tutx').textContent=sp.x;const bx=$('tutb');bx.textContent='';
      for(const [l,a,k] of sp.b||[]){const b=document.createElement('button');b.textContent=l;b.dataset.tu=a;if(k===1)b.className='pri';else if(k===2)b.className='sk';bx.appendChild(b)}}
    if(el.hidden){el.hidden=false;closeFan();const f=el.querySelector('.pri');if(f)try{f.focus({preventScroll:true})}catch(e){}}TU.open=true}
  const ch=!!sp&&!pop&&!!sp.c;if(ch&&$('tchipt').textContent!==sp.c)$('tchipt').textContent=sp.c;if(chip.hidden===ch)chip.hidden=!ch}
// looked at a few times a second: steps that end by themselves, and steps that fall back when their moment has passed
function tutTick(){if(!S||!S.tut||!ready)return;const st=S.tut.st;
  if(st==='name'&&S.name)return tutSet(S.stage<2?'nfeed':'call');
  if(S.stage===0&&S.egg){const N=S.nur;
    if(st==='egg')return tutSet(N.fuel>0?'pump':N.wood>0?'fuel':'warm');
    if(st==='warm'&&(N.wood>0||N.fuel>0))return tutSet(N.fuel>0?'pump':'fuel');
    if(st==='fuel'&&N.fuel>0)return tutSet(N.pot>0?'incub':N.water>0?'boil':'pump');
    if(st==='pump'&&(N.water>0||N.pot>0))return tutSet(N.pot>0?'incub':'boil');
    if(st==='boil'&&N.pot>0)return tutSet('incub')}
  if(S.stage===1&&/^(egg|warm|fuel|pump|boil|incub)$/.test(st)&&!NUR.evo)return tutSet(S.name?'nfeed':'name');
  if(S.stage>=2&&/^(egg|warm|fuel|pump|boil|incub|nfeed|grow)$/.test(st))return tutSet(S.name?'call':'name');
  if(st==='call'&&vName())return tutSet('feed');
  if(st==='wait'&&S.tut.ack&&S.bond>=TBOND&&!RC.on&&!WK.on&&!pxOn())return tutSet(Object.values(S.voice.tr).some(r=>r&&r.n>0)?'done':'tr1');   // whoever has already taught a word needs no lesson
  if(st==='tr1'&&FM.on&&FM.arr&&mode==='pet')return tutSet('tr2');
  if(st==='tr2'&&!FM.on)S.tut.st='tr1';
  if(st==='tr3'&&!TR.on&&!TR.offer)S.tut.st=FM.on?'tr2':'tr1';
  tutShow()}
// a name said (or typed) while the turtle has none: it is offered back for a yes
function nameHeard(txt){const n=String(txt).replace(/[\s.,!?~"'“”‘’]/g,'').slice(0,8);if(!n){note('잘 못 들었어요. 한 번 더 말해 주세요.');return}
  TU.cand=n;SND.call();T.nod=.4;say('?');tutShow()}
function nameGive(n){S.name=n;S.voice.name={n:0,w:[]};VC.odd='';TU.cand='';T.joy=1;T.nod=.5;SND.happy();say('좋아요!');puff('h',headPos(),4);note(`이제 이름은 ${n}${bat(n)?'이에요':'예요'}!`);if(S.tut.st==='name')tutSet(S.stage<2?'nfeed':'call');ui();save()}
$('tchip').addEventListener('click',()=>{SND.wake();TU.seen='';tutShow()});   // the chip brings the pop-up back
$('tutb').addEventListener('click',e=>{const b=e.target.closest('[data-tu]');if(!b)return;const a=b.dataset.tu,st=S.tut.st;SND.wake();if(TU.sp)TU.seen=TU.sp.id;
  if(a==='go')tutShow();
  else if(a==='voice'){tutShow();if(VC.st==='idle'&&!(VC.typed&&!$('vbar').hidden))micOpen(true);else{vbar();vFocus()}}
  else if(a==='ok'&&TU.cand)nameGive(TU.cand);
  else if(a==='again'){TU.cand='';TU.seen='name';tutShow();if(VC.st==='idle'&&!(VC.typed&&!$('vbar').hidden))micOpen(true);else{vbar();vFocus()}}
  else if(a==='type'){TU.cand='';TU.seen='name';tutShow();openName()}
  else if(a==='ack'){S.tut.ack=1;save();tutTick()}
  else if(a==='end')tutSet('done');
  else if(a==='skip'){if(st==='feed'||st==='bath'||st==='play'){S.tut.st='wait';S.tut.ack=1;TU.key='';save();note('돌보기 안내를 건너뛰었어요. 친해지면 훈련을 알려 드릴게요.')}else tutSet('done');tutShow()}});
// the title screen: it plays while the room loads, and a press starts the game
{const el=$('intro');if(el){TU.intro=true;const t0=performance.now();let ok=false;
  const go=()=>{if(!ok)return;ok=false;SND.wake();SND.happy();el.classList.add('out');setTimeout(()=>{el.remove();TU.intro=false;tutTick()},520)};
  el.addEventListener('click',go);document.addEventListener('keydown',e=>{if(TU.intro&&(e.key==='Enter'||e.key===' ')){e.preventDefault();go()}});
  TU.arm=()=>setTimeout(()=>{ok=true;$('instart').textContent='화면을 눌러 시작해요';el.classList.add('rdy')},Math.max(0,3300-(performance.now()-t0)))}}

function appInit(){try{const c=window.claude;if(!c||typeof c.use!=='function')return;c.use('desktop').then(d=>{if(!d)return;const b=$('appb'),own=!!(d.app&&d.app.dock);
    if(own){fetch(A+'icon.png').then(r=>r.blob()).then(x=>new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=rej;f.readAsDataURL(x)})).then(u=>d.app.dock.setIcon(u)).catch(()=>{});
      // the same options on every load: different ones would rebuild the window and load the page again
      if(d.window)d.window.setOptions({width:1180,height:820,minWidth:380,minHeight:600}).catch(()=>{})}
    const ins=d.install;if(!ins)return;
    const offer=st=>{const open=st==='installed'&&!own&&typeof ins.open==='function';if(st!=='available'&&!open){b.hidden=true;return}
      b.hidden=false;$('appt').textContent=open?'앱 열기':'앱 설치';
      b.onclick=()=>{closeFan();ins[open?'open':'request']().then(r=>{if(r==='installed'){hush('컴퓨터에 앱으로 설치하고 있어요.');offer('installed')}else if(r==='failed')hush('앱을 설치하지 못했어요. 잠시 뒤에 다시 해 주세요.');else if(r==='unavailable')offer(r)},()=>{})}};
    ins.state().then(offer,()=>{})}).catch(()=>{})}catch(e){}}
appInit();
$('statb').addEventListener('click',()=>{ui();gfxLabel();show('stat')});
$('bookb').addEventListener('click',()=>{vList();show('book')});$('bookb2').addEventListener('click',()=>{closeAll();vList();show('book')});
$('reqb').addEventListener('click',()=>{reqEnsure();reqList();show('req')});
$('raceb').addEventListener('click',openRace);
$('shopb').addEventListener('click',()=>{shop();show('shop')});
$('nmb').addEventListener('click',()=>{ui();show('stat')});$('nm2').addEventListener('click',openName);
document.addEventListener('click',e=>{const ov=e.target.closest('.ov');if(!ov)return;if(e.target.closest('[data-close]')||e.target===ov){if(ov.id==='ov-res')quitRace();else if(ov.id==='ov-wres')endWalk();else if(ov.id==='ov-evo')evoDone();else if(ov.id==='ov-mgres')mgClose();else closeAll()}});
document.addEventListener('keydown',e=>{
  if(RC.on&&(e.code==='Space'||e.key===' ')&&!e.repeat&&!ovOn()){e.preventDefault();stroke();return}
  if(MG.on&&(e.code==='Space'||e.key===' ')&&!e.repeat&&!ovOn()){e.preventDefault();mgTap();return}
  if(e.key==='Escape'){if($('ov-res').classList.contains('on'))quitRace();else if($('ov-wres').classList.contains('on'))endWalk();else if($('ov-evo').classList.contains('on'))evoDone();else if($('ov-mgres').classList.contains('on'))mgClose();else{closeAll();closeFan()}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else if(S){awayDecay();reqEnsure();save();ui()}});

function frame(n){DN.k=dnNow();qTick(n-last);const dt=Math.min(.05,(n-last)/1000);last=n;vTick();
  growTick(dt);
  if(MG.on){tm+=dt;if(S.stage>0)decay(dt);mgStep(dt);mgDraw(dt)}else if(RC.on){tm+=dt;decay(dt);stepRace(dt);drawRace(dt)}else if(pxOn()){tm+=dt;decay(dt);stepPlace(dt);drawPlace(dt)}else if(WK.on){tm+=dt;decay(dt);stepWalk(dt);drawWalk(dt)}else if(nurOn()){tm+=dt;if(S.stage>0)decay(dt);nurStep(dt);nurDraw(dt)}else{step(dt);draw(dt)}
  acc+=dt;if(acc>.4){acc=0;if(!RC.on&&!WK.on)ui()}requestAnimationFrame(frame)}
/* ============ places: each stop on a walk opens into a little map of its own, with things to do inside ============ */

const PX={on:false,id:null,P:null,x:0,z:0,a:0,v:0,want:0,cyc:0,turn:false,go:null,hot:null,busy:null,t:0,yaw:0,drag:null,fx:[],gl:0,glT:2,
  fromWalk:false,look:V(),cp:V(),swim:0,mini:null,camSave:null,enterT:0};
const PXC={};      // scenes already built, by place
const PLD={};      // place definitions (filled further down)

/* --- little builders --- */
const pmC={};
const pm=(c,r,o)=>{r=r==null?.8:r;const k=c+'|'+r+'|'+(o?JSON.stringify(o):'');return pmC[k]||(pmC[k]=new THREE.MeshStandardMaterial(Object.assign({color:lc(c),roughness:r},o||{})))};
function pmk(g,geo,mat,x,y,z,o){const m=new THREE.Mesh(geo,typeof mat==='string'?pm(mat):mat);m.position.set(x||0,y||0,z||0);m.castShadow=!(o&&o.ns);m.receiveShadow=true;
  if(o){if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;if(o.s)m.scale.set(o.s[0],o.s[1],o.s[2])}g.add(m);return m}
/* --- what a prop is made of ---
   A box or a post given only a colour is finished by that colour: sawn timber for the browns, bare metal for the greys, gloss paint for the bright ones, painted boards for the pale ones.
   Their faces are mapped in metres, so the grain is the same size on a post as on a plank, and their edges are eased the way real edges are. */
let PGRN=null,PRCK=null;const pfC={};
function pgrain(){if(PGRN)return PGRN;const r=rng(31);PGRN=canvasTex(256,256,(x,W,H)=>{x.fillStyle='#a6a6a6';x.fillRect(0,0,W,H);
    for(let i=0;i<520;i++){const y=r()*H,x0=r()*W,L=W*(.25+r()*.9),a=.035+r()*.11,d=r()<.6;x.strokeStyle=d?`rgba(52,44,38,${a})`:`rgba(236,232,224,${a*.8})`;x.lineWidth=.5+r()*1.6;const wv=(r()-.5)*5;
      for(const ox of [-W,0])for(const oy of [-H,0,H]){x.beginPath();x.moveTo(x0+ox,y+oy);x.bezierCurveTo(x0+ox+L*.33,y+oy+wv,x0+ox+L*.66,y+oy-wv,x0+ox+L,y+oy);x.stroke()}}
    for(let i=0;i<3;i++){const kx=r()*W,ky=r()*H;for(let q=5;q>0;q--){x.strokeStyle=`rgba(48,38,30,${.06+.03*(5-q)})`;x.lineWidth=1;x.beginPath();x.ellipse(kx,ky,q*4.2,q*1.6,0,0,7);x.stroke()}x.fillStyle='rgba(44,34,26,.3)';x.beginPath();x.ellipse(kx,ky,3,1.6,0,0,7);x.fill()}});
  PGRN.encoding=THREE.sRGBEncoding;PGRN.wrapS=PGRN.wrapT=THREE.RepeatWrapping;PGRN.repeat.set(2.2,5);PGRN.anisotropy=4;return PGRN}
function prock(){if(PRCK)return PRCK;const r=rng(57);PRCK=canvasTex(256,256,(x,W,H)=>{x.fillStyle='#9c9c9c';x.fillRect(0,0,W,H);
    for(let i=0;i<260;i++){const px=r()*W,py=r()*H,R=6+r()*34,d=r()<.5,a=.05+r()*.12;for(const ox of [-W,0,W])for(const oy of [-H,0,H]){const g=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,R);g.addColorStop(0,d?`rgba(40,40,44,${a})`:`rgba(244,240,230,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px+ox-R,py+oy-R,2*R,2*R)}}
    for(let i=0;i<2600;i++){x.fillStyle=r()<.5?`rgba(30,30,34,${.1+r()*.25})`:`rgba(250,250,244,${.1+r()*.22})`;x.fillRect(r()*W,r()*H,1+r()*1.6,1+r()*1.6)}
    for(let i=0;i<7;i++){let px=r()*W,py=r()*H;x.strokeStyle='rgba(30,28,30,.22)';x.lineWidth=.8;x.beginPath();x.moveTo(px,py);for(let q=0;q<7;q++){px+=(r()-.5)*40;py+=(r()-.5)*40;x.lineTo(px,py)}x.stroke()}});
  PRCK.encoding=THREE.sRGBEncoding;PRCK.wrapS=PRCK.wrapT=THREE.RepeatWrapping;PRCK.anisotropy=4;return PRCK}
function pfin(c){if(pfC[c])return pfC[c];const hs={};new THREE.Color(c).getHSL(hs);const h=hs.h*360,s=hs.s,l=hs.l,col=lc(c),g=pgrain();let m;
  if(c==='#5e4027')m=new THREE.MeshStandardMaterial({color:col,bumpMap:prock(),bumpScale:.006,roughness:1});                                                                                     // earth
  else if(h>20&&h<50&&s>.16&&s<.8&&l>.14&&l<.74)m=new THREE.MeshStandardMaterial({map:g,bumpMap:g,bumpScale:.004,roughness:.82,color:col.clone().multiplyScalar(2.3)});            // timber
  else if(s<.15&&l>.2&&l<.84)m=new THREE.MeshStandardMaterial({color:col,roughness:.36,metalness:.82,envMapIntensity:1.1});                                                    // bare metal
  else if(l>.78)m=new THREE.MeshStandardMaterial({color:col,bumpMap:g,bumpScale:.0025,roughness:.62});                                                                          // painted boards
  else if(h>6&&h<=20&&s>.3&&s<.72&&l>.3&&l<.66)m=new THREE.MeshStandardMaterial({color:col,bumpMap:prock(),bumpScale:.002,roughness:.9});                                                // fired clay
  else if(s>.5&&l>.28&&l<.73)m=new THREE.MeshPhysicalMaterial({color:col,roughness:.46,clearcoat:.5,clearcoatRoughness:.32,envMapIntensity:.9});                                            // gloss paint
  else m=new THREE.MeshStandardMaterial({color:col,roughness:.8});
  m.userData.metre=1;return pfC[c]=m}
// a box with eased edges. Each corner point keeps the normal of the face it lies on, so the narrow strips between the faces shade as a rounding.
const PBF=[[0,1,2,-1,1,1],[0,-1,2,1,1,1],[1,1,0,1,2,-1],[1,-1,0,1,2,1],[2,1,0,1,1,1],[2,-1,0,-1,1,1]];
function pboxGeo(w,h,d,metre){const S=[w,h,d],H=[w/2,h/2,d/2],mn=Math.min(w,h,d),b=mn<.014?0:Math.min(.006,mn*.16),pos=[],nor=[],uv=[];
  const fuv=(f,p)=>{const [n,sg,ua,us,va,vs]=PBF[f];if(!metre)return[us*p[ua]/S[ua]+.5,vs*p[va]/S[va]+.5];return S[va]>S[ua]*1.15?[vs*p[va],us*p[ua]]:[us*p[ua],vs*p[va]]};
  const V=(f,p)=>{const n=[0,0,0];n[PBF[f][0]]=PBF[f][1];return{p,n,t:fuv(f,p)}};
  const tri=(A,B,C)=>{const ax=B.p[0]-A.p[0],ay=B.p[1]-A.p[1],az=B.p[2]-A.p[2],bx=C.p[0]-A.p[0],by=C.p[1]-A.p[1],bz=C.p[2]-A.p[2],cx=ay*bz-az*by,cy=az*bx-ax*bz,cz=ax*by-ay*bx;
    if(cx*(A.n[0]+B.n[0]+C.n[0])+cy*(A.n[1]+B.n[1]+C.n[1])+cz*(A.n[2]+B.n[2]+C.n[2])<0){const t=B;B=C;C=t}for(const q of [A,B,C]){pos.push(q.p[0],q.p[1],q.p[2]);nor.push(q.n[0],q.n[1],q.n[2]);uv.push(q.t[0],q.t[1])}};
  const fof=(ax,sg)=>ax*2+(sg>0?0:1),pt=(f,su,sv)=>{const [n,sg,ua,,va]=PBF[f],p=[0,0,0];p[n]=sg*H[n];p[ua]=su*(H[ua]-b);p[va]=sv*(H[va]-b);return V(f,p)};
  for(let f=0;f<6;f++){const a=pt(f,-1,-1),c=pt(f,1,-1),e=pt(f,1,1),q=pt(f,-1,1);tri(a,c,e);tri(a,e,q)}
  if(b>0){for(let k=0;k<3;k++){const a=(k+1)%3,c=(k+2)%3;for(const sa of [-1,1])for(const sc of [-1,1]){const fa=fof(a,sa),fc=fof(c,sc),mk=(f,sk)=>{const p=[0,0,0];p[k]=sk*(H[k]-b);p[a]=sa*(f===fa?H[a]:H[a]-b);p[c]=sc*(f===fc?H[c]:H[c]-b);return V(f,p)};
        const A1=mk(fa,1),A2=mk(fa,-1),B1=mk(fc,1),B2=mk(fc,-1);tri(A1,A2,B2);tri(A1,B2,B1)}}
    for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1])tri(V(fof(0,sx),[sx*H[0],sy*(H[1]-b),sz*(H[2]-b)]),V(fof(1,sy),[sx*(H[0]-b),sy*H[1],sz*(H[2]-b)]),V(fof(2,sz),[sx*(H[0]-b),sy*(H[1]-b),sz*H[2]]))}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  G.type='BoxGeometry';G.parameters={width:w,height:h,depth:d};return G}
// a post or a drum with eased rims, mapped in metres with the grain along its length
function pcylGeo(r1,r2,h,seg){const b=Math.min(.005,h*.18,Math.min(r1,r2)*.3),hh=h/2,sl=Math.hypot(h-2*b,r2-r1)||1,nr=(h-2*b)/sl,ny=(r2-r1)/sl,cm=Math.PI*(r1+r2);
  const R=[[0,-hh,0,-1,0],[r2-b,-hh,0,-1,0],[r2,-hh+b,nr,ny,1],[r1,hh-b,nr,ny,1],[r1-b,hh,0,1,0],[0,hh,0,1,0]],pos=[],nor=[],uv=[],idx=[],n=seg+1;
  for(const [r,y,qr,qy,side] of R)for(let i=0;i<=seg;i++){const a=i/seg*6.2832,c=Math.cos(a),s=Math.sin(a);pos.push(c*r,y,s*r);nor.push(c*qr,qy,s*qr);if(side)uv.push(y,i/seg*cm);else uv.push(c*r,s*r)}
  for(let j=0;j<R.length-1;j++)for(let i=0;i<seg;i++){const a=j*n+i,c=a+n;idx.push(a,c,a+1,a+1,c,c+1)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(idx);
  G.type='CylinderGeometry';G.parameters={radiusTop:r1,radiusBottom:r2,height:h};return G}
// y is the bottom of a box or cylinder, the centre of a sphere
const pbx=(g,w,h,d,c,x,y,z,o)=>{if(Array.isArray(c))return pmk(g,new THREE.BoxGeometry(w,h,d),c,x,(y||0)+h/2,z,o);const m=typeof c==='string'?pfin(c):c;return pmk(g,pboxGeo(w,h,d,!!m.userData.metre),m,x,(y||0)+h/2,z,o)};
const pcy=(g,r1,r2,h,c,x,y,z,o,seg)=>typeof c==='string'&&(!seg||seg>=8)&&Math.min(r1,r2)>.004?pmk(g,pcylGeo(r1,r2,h,Math.max(seg||0,r1+r2>.06?28:16)),pfin(c),x,(y||0)+h/2,z,o):pmk(g,new THREE.CylinderGeometry(r1,r2,h,seg||(r1+r2>.06?28:18)),c,x,(y||0)+h/2,z,o);
const psp=(g,r,c,x,y,z,o)=>pmk(g,new THREE.SphereGeometry(r,r>.05?28:18,r>.05?18:12),c,x,y,z,o);
const pcone=(g,r,h,c,x,y,z,o,seg)=>pmk(g,new THREE.ConeGeometry(r,h,seg||(r>.05?24:12)),c,x,(y||0)+h/2,z,o);
function ptex(w,h,fn,rx,ry){const t=canvasTex(w,h,fn);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.anisotropy=4;return t}
const speck=(x,w,h,n,cols,s0,s1)=>{for(let i=0;i<n;i++){x.fillStyle=cols[i%cols.length];const s=s0+Math.random()*(s1-s0);x.beginPath();x.ellipse(Math.random()*w,Math.random()*h,s,s*(.5+Math.random()*.6),Math.random()*3,0,7);x.fill()}};
/* the places use the village's photographed-looking tiles: loaded (with the plants) before a place is built; the drawn ones below remain as the fallback */
const PIM={},PIMq=[];let PIMs=0;
function pready(cb){if(PIMs===2){cb();return}PIMq.push(cb);if(PIMs)return;PIMs=1;PLANTS.load(A);
  const m=new THREE.LoadingManager(),il=new THREE.ImageLoader(m);
  for(const k of ['grass','dirt','sand','cobble','stone','paver','plaster','roof','wood','brick','thatch','rubber'])il.load(`${A}tile_${k}.webp`,im=>{PIM[k]=im},undefined,()=>{});
  il.load(A+'bark.webp',im=>{PIM.bark=im},undefined,()=>{});
  m.onLoad=()=>PLANTS.ready(()=>{PIMs=2;PIMq.splice(0).forEach(f=>f())})}
// a tile as a texture of its own: tinted, turned a quarter, or laid n by n with soft patches over it so that the repeat does not show
function pimTex(k,o){o=o||{};const im=PIM[k];if(!im)return null;const n=o.n||1,S=Math.min(1536,im.width*n),c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),w=S/n;
  if(o.rot){x.translate(S/2,S/2);x.rotate(Math.PI/2);x.translate(-S/2,-S/2)}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)x.drawImage(im,i*w,j*w,w,w);x.setTransform(1,0,0,1,0,0);
  if(o.tint){x.globalCompositeOperation='multiply';x.fillStyle=o.tint;x.fillRect(0,0,S,S);x.globalCompositeOperation='source-over'}
  if(o.patch){const r=rng(o.patch);for(let q=0;q<30;q++){const px=r()*S,py=r()*S,R=S*(.07+.13*r()),dk=r()<.55;for(const ox of [-S,0,S])for(const oy of [-S,0,S]){const g=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,R);
    g.addColorStop(0,dk?'rgba(18,40,8,.26)':'rgba(196,204,96,.17)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px+ox-R,py+oy-R,2*R,2*R)}}}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());return t}
const PGR=4.5;   // metres of ground one repeat of the places' grass covers
const PTXI={grass:['grass',{n:3,patch:7},30/PGR,30/PGR],soil:['dirt',{tint:'#8a6f58'},2,1.4],path:['dirt',{tint:'#f2e6d0'},.9,3.2],sand:['sand',null,1.2,.9],rubber:['rubber',null,4,3],stone:['stone',null,.6,1.4]};
const PTX={};
const ptx=k=>PTX[k]||(PTX[k]=(()=>{const d=PTXI[k],t=d&&pimTex(d[0],d[1]);if(t){t.repeat.set(d[2],d[3]);return t}return PTXD[k]()})());
const PTXD=({
  grass:()=>ptex(256,256,(x,w,h)=>{x.fillStyle='#78b552';x.fillRect(0,0,w,h);speck(x,w,h,2600,['#8cc463','#6aa647','#9bd06e','#5f9a40'],1,3.5)},8,8),
  soil:()=>ptex(256,256,(x,w,h)=>{x.fillStyle='#7a5636';x.fillRect(0,0,w,h);speck(x,w,h,1800,['#8a6442','#6a4a2c','#94704c','#5e4027'],1,3)},2,2),
  path:()=>ptex(256,256,(x,w,h)=>{x.fillStyle='#d9c7a0';x.fillRect(0,0,w,h);speck(x,w,h,1400,['#cbb68c','#e6d6b2','#bfa77b','#efe3c6'],1.5,4)},2,2),
  wood:()=>ptex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){const c=['#c8925a','#bd8650','#d19c64','#b97f4a'][i%4];x.fillStyle=c;x.fillRect(0,i*32,w,32);x.fillStyle='rgba(80,45,20,.35)';x.fillRect(0,i*32,w,2);
    for(let k=0;k<6;k++){x.strokeStyle='rgba(90,55,25,.18)';x.beginPath();const y=i*32+6+Math.random()*20;x.moveTo(0,y);x.bezierCurveTo(w*.3,y+4,w*.6,y-4,w,y+2);x.stroke()}x.fillRect(((i*97)%7)*36,i*32,2,32)}},3,3),
  tile:()=>ptex(256,256,(x,w,h)=>{x.fillStyle='#efe3cf';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){x.fillStyle=(i+j)%2?'#e8d6bb':'#f4eadb';x.fillRect(i*64+2,j*64+2,60,60)}},4,4),
  sand:()=>ptex(256,256,(x,w,h)=>{x.fillStyle='#e8d29c';x.fillRect(0,0,w,h);speck(x,w,h,2200,['#dcc38a','#f2e0b2','#d3b77b','#f7e9c4'],.8,2.4)},3,3),
  rubber:()=>ptex(256,256,(x,w,h)=>{x.fillStyle='#d9704f';x.fillRect(0,0,w,h);speck(x,w,h,2600,['#cf6548','#e07d5b','#c45c40'],.8,2)},4,4),
  stone:()=>ptex(256,256,(x,w,h)=>{x.fillStyle='#b9b3a6';x.fillRect(0,0,w,h);for(let j=0;j<5;j++)for(let i=0;i<4;i++){x.fillStyle=['#c9c2b3','#b2ab9c','#bfb8a9','#d3ccbd'][(i*3+j)%4];x.beginPath();x.roundRect?x.roundRect(i*64+(j%2)*32-30,j*52+3,58,46,10):x.rect(i*64+(j%2)*32-30,j*52+3,58,46);x.fill()}},3,3),
  wall:()=>ptex(256,256,(x,w,h)=>{x.fillStyle='#f6ead2';x.fillRect(0,0,w,h);speck(x,w,h,500,['#efe0c2','#fbf2df'],2,6)},2,2),
  water:()=>ptex(256,256,(x,w,h)=>{x.fillStyle='#4f9fc0';x.fillRect(0,0,w,h);x.lineWidth=2;for(let i=0;i<34;i++){x.strokeStyle=i%3?'rgba(255,255,255,.2)':'rgba(20,70,100,.18)';const y=Math.random()*h,x0=Math.random()*w,l=18+Math.random()*40;x.beginPath();x.moveTo(x0,y);x.quadraticCurveTo(x0+l/2,y-4,x0+l,y);x.stroke()}},3,3),
  stripe:()=>ptex(128,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#fffbef':'#e8564a';x.fillRect(i*16,0,16,h)}},1,1)
});
function psky(top,bot){const t=canvasTex(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,w,h)});t.encoding=THREE.sRGBEncoding;return t}
/* --- better building blocks (three.js): surfaces with a little relief, rounded boxes, lumpy leaves, pitched roofs, water --- */
const PTQ={};
const PTD={
  plank:(x,w,h)=>{for(let i=0;i<4;i++){x.fillStyle=['#efe3d0','#e4d5be','#f4eadb','#e9dcc7'][i];x.fillRect(0,i*64,w,64);x.fillStyle='rgba(70,45,25,.42)';x.fillRect(0,i*64,w,3);x.fillStyle='rgba(255,240,210,.25)';x.fillRect(0,i*64+3,w,2);
      for(let k=0;k<7;k++){x.strokeStyle='rgba(120,85,50,.16)';x.lineWidth=1+Math.random();x.beginPath();const y=i*64+10+Math.random()*48;x.moveTo(0,y);x.bezierCurveTo(w*.3,y+5,w*.6,y-5,w,y);x.stroke()}
      x.fillStyle='rgba(70,45,25,.38)';x.fillRect((i*89+40)%w,i*64,3,64);x.fillStyle='rgba(70,45,25,.4)';for(const dx of [8,-10]){x.beginPath();x.arc(((i*89+40)%w+dx+w)%w,i*64+32,2.5,0,7);x.fill()}}},
  plaster:(x,w,h)=>{x.fillStyle='#f3ecdc';x.fillRect(0,0,w,h);speck(x,w,h,260,['rgba(214,202,178,.35)','rgba(255,255,250,.5)','rgba(200,188,160,.25)'],5,18);speck(x,w,h,500,['rgba(170,155,125,.18)','rgba(255,255,255,.3)'],.6,1.8)},
  shingle:(x,w,h)=>{x.fillStyle='#8f8f8f';x.fillRect(0,0,w,h);const R=6,C=6,tw=w/C,th=h/R;for(let j=0;j<R;j++)for(let i=-1;i<C+1;i++){const x0=i*tw+(j%2)*tw/2,y0=j*th,v=205+((i*37+j*91)%5)*10;
      x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.moveTo(x0+1,y0);x.lineTo(x0+tw-1,y0);x.lineTo(x0+tw-1,y0+th*.62);x.quadraticCurveTo(x0+tw/2,y0+th*1.08,x0+1,y0+th*.62);x.closePath();x.fill();
      const g=x.createLinearGradient(0,y0,0,y0+th);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(.3,'rgba(0,0,0,0)');x.fillStyle=g;x.fill()}},
  brick:(x,w,h)=>{x.fillStyle='#d9cdb8';x.fillRect(0,0,w,h);const R=8,C=4,bw=w/C,bh=h/R;for(let j=0;j<R;j++)for(let i=-1;i<C+1;i++){x.fillStyle=['#b5543b','#a84a33','#c0604a','#ad5038'][(i*3+j*5+12)%4];x.fillRect(i*bw+(j%2)*bw/2+2,j*bh+2,bw-4,bh-4)}
    speck(x,w,h,300,['rgba(60,25,15,.14)','rgba(255,220,200,.12)'],1,3)},
  bark:(x,w,h)=>{x.fillStyle='#7a5536';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){x.strokeStyle=i%3?'rgba(50,30,15,.45)':'rgba(170,125,85,.4)';x.lineWidth=1.5+Math.random()*3;const x0=Math.random()*w;x.beginPath();x.moveTo(x0,0);x.bezierCurveTo(x0+12,h*.3,x0-12,h*.6,x0+4,h);x.stroke()}},
  cobble:(x,w,h)=>{x.fillStyle='#8d8676';x.fillRect(0,0,w,h);for(let j=0;j<5;j++)for(let i=-1;i<5;i++){x.fillStyle=['#cfc8b8','#bdb6a6','#c8c1b0','#d8d1c2','#b3ac9c'][(i*3+j*2+9)%5];const x0=i*64+(j%2)*32+4,y0=j*51.2+4;x.beginPath();x.roundRect?x.roundRect(x0,y0,56,43,14):x.rect(x0,y0,56,43);x.fill()}},
  thatch:(x,w,h)=>{x.fillStyle='#d8b25e';x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.strokeStyle=['rgba(150,110,40,.5)','rgba(245,220,150,.55)','rgba(190,150,70,.5)'][i%3];x.lineWidth=1.2;const x0=Math.random()*w,y0=Math.random()*h;x.beginPath();x.moveTo(x0,y0);x.lineTo(x0+(Math.random()-.5)*6,y0+14+Math.random()*22);x.stroke()}}};
// a surface: drawn once, then cloned with its own repeat; the same picture serves as the relief
const PMI={plank:['wood',null,1,.8],board:['wood',{rot:1},.8,1],plaster:['plaster'],stucco:['plaster'],shingle:['roof',null,1.5,.75],cobble:['cobble',null,.55,.55],brick:['brick'],bark:['bark'],thatch:['thatch']};
function pmt(k,rx,ry,o){o=o||{};const key=k+'|'+rx+'|'+ry+'|'+JSON.stringify(o);if(PTQ[key])return PTQ[key];
  const d=PMI[k],ph=d&&PIM[d[0]]?d:null,base=PTQ['#'+k]||(PTQ['#'+k]=(ph&&pimTex(d[0],d[1]))||ptex(256,256,PTD[k],1,1)),t=base.clone();t.repeat.set((rx||1)*(ph&&ph[2]||1),(ry||1)*(ph&&ph[3]||1));if(o.rot)t.rotation=o.rot;t.needsUpdate=true;
  const col=lc(o.c||'#ffffff');if(ph&&k==='shingle'){const l=.3*col.r+.59*col.g+.11*col.b;col.lerp(new THREE.Color(l,l,l),.5)}   // fired clay and slate, not paint
  return PTQ[key]=new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:o.bump==null?.012:o.bump,roughness:o.r==null?.85:o.r,color:col,side:o.ds?THREE.DoubleSide:THREE.FrontSide})}
// a box with rounded edges; y is its bottom
function prb(g,w,h,d,r,mat,x,y,z,o){r=Math.min(r,w/2-.001,d/2-.001);const bv=Math.min(r*.6,h/2-.001),sh=new THREE.Shape(),hw=w/2,hd=d/2;
  sh.moveTo(-hw+r,-hd);sh.lineTo(hw-r,-hd);sh.quadraticCurveTo(hw,-hd,hw,-hd+r);sh.lineTo(hw,hd-r);sh.quadraticCurveTo(hw,hd,hw-r,hd);sh.lineTo(-hw+r,hd);sh.quadraticCurveTo(-hw,hd,-hw,hd-r);sh.lineTo(-hw,-hd+r);sh.quadraticCurveTo(-hw,-hd,-hw+r,-hd);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:h-2*bv,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelOffset:-bv,bevelSegments:3,curveSegments:5});geo.rotateX(-Math.PI/2);geo.translate(0,bv,0);
  return pmk(g,geo,mat,x,y,z,o)}
// lumpy round shapes for leaves and bushes
const PBLOB=[];
function pblobGeo(i){i=i%3;if(PBLOB[i])return PBLOB[i];const g=new THREE.SphereGeometry(1,14,10),p=g.attributes.position,v=new THREE.Vector3();
  for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k);const n=1+.1*Math.sin(v.x*4.1+i*2)*Math.cos(v.y*3.7+i)+.08*Math.sin(v.z*5.3+v.x*2.2+i*1.7)+.05*Math.cos(v.y*7.1+v.z*3.1);v.multiplyScalar(n);p.setXYZ(k,v.x,v.y,v.z)}
  g.computeVertexNormals();return PBLOB[i]=g}
function pblob(g,r,c,x,y,z,sq,i){const m=pmk(g,pblobGeo(i||0),pm(c,.92),x,y,z);m.scale.set(r,r*(sq||1),r);m.rotation.y=(i||0)*1.9+x*3;return m}
const pshade=(c,k)=>"#"+new THREE.Color(c).multiplyScalar(k).getHexString();
const proot=g=>{let q=g;while(q.parent)q=q.parent;return q};
// trees and bushes are noted on the scene and grown together once the place is built (pplants)
function ptree(g,x,z,s,col,k){if(PLANTS.P){const q=proot(g);(q.userData.plants||(q.userData.plants=[])).push({k:k||'tree',x,z,s});return null}
  const t=new THREE.Group(),c=col||'#4f9a45',tr=pmt('bark',2,1,{bump:.02});
  pmk(t,new THREE.CylinderGeometry(.045*s,.085*s,.72*s,10),tr,0,.36*s,0);pmk(t,new THREE.CylinderGeometry(.02*s,.035*s,.3*s,6),tr,.1*s,.62*s,0,{rz:-.7});
  const cr=new THREE.Group();cr.position.y=.6*s;t.add(cr);
  pblob(cr,.4*s,pshade(c,.86),0,.28*s,0,.92,0);pblob(cr,.31*s,c,.23*s,.13*s,.1*s,.9,1);pblob(cr,.29*s,pshade(c,.93),-.21*s,.15*s,-.08*s,.9,2);pblob(cr,.26*s,pshade(c,1.12),.04*s,.5*s,-.04*s,.9,1);pblob(cr,.2*s,pshade(c,1.2),-.12*s,.4*s,.16*s,.85,0);
  t.position.set(x,0,z);g.add(t);let q=g;while(q.parent)q=q.parent;(q.userData.sway||(q.userData.sway=[])).push({o:cr,ph:x*1.3+z*.7,k:1});return t}
function pplants(s){const L=s.userData.plants;if(!L||!PLANTS.P)return;const I=PLANTS.info,hs=i=>{const v=Math.sin(i*12.9898+2.3)*43758.5453;return v-Math.floor(v)},RK=['round_a','round_b','round_c'];
  s.add(PLANTS.grow(L.map((t,i)=>{const h=hs(i+t.x*7.1+t.z*3.3),b=.9+.18*hs(i+40),w=hs(i+80)-.5;let k=t.k,sc,sy=1;
    if(k==='tree'){k=RK[Math.floor(h*3)%3];sc=1.62*t.s/I[k].h;sy=.95+.12*hs(i+9)}else if(k==='bush'){k=h<.5?'bush_a':'bush_b';sc=.33*t.s/I[k].r;sy=.8;t.tint=[1.45*b,1.6*b,1.3*b]}else sc=t.s;
    return{k,x:t.x,y:(t.y||0)-.02*sc,z:t.z,s:sc,sy,ry:t.ry!=null?t.ry:h*6.283,tint:t.tint||[b*(1+.1*w),b,b*(1-.12*w)]}}),{lit:true,cell:9,ray:true}))}
function pbush(g,x,z,s,col){if(PLANTS.P){const q=proot(g);(q.userData.plants||(q.userData.plants=[])).push({k:'bush',x,z,s});return}
  const c=col||'#5aa54b';pblob(g,.2*s,pshade(c,.9),x,.1*s,z,.75,0);pblob(g,.15*s,c,x+.16*s,.08*s,z+.05*s,.75,1);pblob(g,.14*s,pshade(c,1.12),x-.15*s,.08*s,z-.04*s,.75,2);pblob(g,.1*s,pshade(c,1.2),x+.02*s,.17*s,z+.02*s,.75,1)}
// a pitched roof on a box w wide and d deep whose top is at y: two slabs, the two gable ends, a ridge
function proof(g,w,d,y,rise,over,mat,gmat){const hd=d/2,a=Math.atan2(rise,hd),L=Math.hypot(hd,rise)*(1+over/hd),my=y+rise-Math.sin(a)*L/2,mz=Math.cos(a)*L/2;
  for(const sg of [1,-1]){const m=pmk(g,new THREE.BoxGeometry(w+over*2,.05,L),mat,0,my+.02,sg*mz,{rx:sg*a})}
  pmk(g,new THREE.CylinderGeometry(.035,.035,w+over*2+.02,8),mat,0,y+rise+.03,0,{rz:Math.PI/2});
  const tri=new THREE.Shape();tri.moveTo(-hd,0);tri.lineTo(hd,0);tri.lineTo(0,rise);tri.closePath();const tg=new THREE.ShapeGeometry(tri);
  for(const sx of [1,-1])pmk(g,tg,gmat,sx*w/2,y,0,{ry:sx*Math.PI/2})}
// a window: frame, glass, glazing bars; faces +z
function pwin(g,x,y,z,w,h,o){o=o||{};const f=o.frame||'#fffbef',q=new THREE.Group();q.position.set(x,y,z);g.add(q);
  pmk(q,new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({color:lc(o.glass||'#bfe4f5'),roughness:.15,metalness:.1,emissive:lc(o.glass||'#bfe4f5'),emissiveIntensity:.25}),0,h/2,.012,{ns:true});
  for(const [bw,bh,bx,by] of [[w+.06,.035,0,0],[w+.06,.035,0,h],[.035,h,-w/2,h/2],[.035,h,w/2,h/2],[.018,h,0,h/2],[w,.018,0,h*.55]])pmk(q,new THREE.BoxGeometry(bw,bh,.035),f,bx,by,.02);
  pmk(q,new THREE.BoxGeometry(w+.12,.03,.08),f,0,-.02,.04);
  if(o.shut)for(const sx of [-1,1])pmk(q,new THREE.BoxGeometry(w*.42,h,.02),pmt('plank',1,2,{c:o.shut,rot:Math.PI/2}),sx*(w/2+w*.23+.02),h/2,.012);
  if(o.box){prb(q,w+.1,.07,.09,.02,pmt('plank',1,1,{c:'#b98a58'}),0,-.1,.07);for(let i=0;i<5;i++){const fx=-w/2+.03+i*(w-.06)/4;psp(q,.03,i%2?'#4f9a45':'#62ad52',fx,-.02,.075,{s:[1,.7,1]});psp(q,.022,o.box[i%o.box.length],fx,.015,.085,{s:[1,.6,1]})}}
  return q}
/* water that ripples and laps at its edge (for round ponds: the edge is the rim of the disc) */
function pwaterMat(deep,shal){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0},deep:{value:lc(deep||'#2f86b0')},shal:{value:lc(shal||'#8fd3e6')}}]),
  vertexShader:'#include <fog_pars_vertex>\nvarying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:'#include <fog_pars_fragment>\nuniform float t;uniform vec3 deep,shal;varying vec2 vU;varying vec3 vW;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
    'void main(){float r=length(vU-.5)*2.;vec2 p=vW.xz*7.;float a=n(p+vec2(t*.35,t*.2)),b=n(p*1.7-vec2(t*.25,-t*.3));float c=abs(a-b);float ca=smoothstep(.12,.0,c);'+
    'vec3 col=mix(deep,shal,smoothstep(.25,1.,r)*.75+a*.18);col+=ca*.16;float sp=smoothstep(.93,1.,n(p*3.+t*.6)*n(p*2.3-t*.5+7.));col+=sp*.5;'+
    'float fo=smoothstep(.9+.03*sin(t*1.3+atan(vU.y-.5,vU.x-.5)*9.),1.,r);col=mix(col,vec3(1.),fo*.75);gl_FragColor=vec4(col,.84);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n#include <fog_fragment>\n}'});return m}
// a flower: a bent stem with two leaves, and a ring of cupped petals round a domed middle
let PFLG=null;
function pflower(g,x,z,col,h){h=h||.16;const G=PFLG||(PFLG={pet:new THREE.SphereGeometry(1,10,6),stem:new THREE.CylinderGeometry(.0045,.006,1,6),mid:new THREE.SphereGeometry(1,10,7)}),q=new THREE.Group(),lean=(Math.sin(x*37.1+z*17.3))*.12;q.position.set(x,0,z);q.rotation.set(lean,x*5+z*3,lean*.6);g.add(q);
  pmk(q,G.stem,pm('#4a8f3c',.75),0,h/2,0,{s:[1,h,1]});for(const sg of [-1,1])pmk(q,G.pet,pm('#58a045',.7),sg*.022,h*(.3+.12*sg),0,{s:[.026,.004,.011],rz:sg*.55});
  const f=new THREE.Group();f.position.set(0,h,0);q.add(f);const n=6,pmat=pm(col,.6);
  for(let i=0;i<n;i++){const a=i/n*6.283,p=new THREE.Group();p.rotation.y=a;f.add(p);pmk(p,G.pet,pmat,.021,.004,0,{s:[.02,.0045,.0125],rz:.3})}
  pmk(f,G.mid,pm('#ffd23f',.7),0,.004,0,{s:[.011,.008,.011]});return f}
/* a picket fence: square posts with caps, two rails, and pointed pickets nailed to them. One mesh for the lot; what the turtle bumps into is a plain unseen wall along it. */
let PPKG=null;
function pfence(g,x0,z0,x1,z1,c){c=c||'#e9dcc0';const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0),q=new THREE.Group(),m=pfin(c);q.position.set((x0+x1)/2,0,(z0+z1)/2);q.rotation.y=a;g.add(q);
  if(!PPKG){const sh=new THREE.Shape();sh.moveTo(-.019,0);sh.lineTo(.019,0);sh.lineTo(.019,.235);sh.lineTo(0,.268);sh.lineTo(-.019,.235);sh.closePath();PPKG=new THREE.ExtrudeGeometry(sh,{depth:.009,bevelEnabled:true,bevelThickness:.0015,bevelSize:.0015,bevelSegments:1});PPKG.translate(0,0,.011)}
  const np=Math.max(1,Math.round(L/.64));for(let i=0;i<=np;i++){const px=-L/2+L*i/np;pbx(q,.052,.31,.052,c,px,0,0);pbx(q,.064,.012,.064,c,px,.31,0);pmk(q,new THREE.ConeGeometry(.04,.034,4),m,px,.339,0,{ry:Math.PI/4})}
  for(const y of [.085,.2])pbx(q,L,.034,.018,c,0,y,0);
  for(let i=0;i<np;i++){const xa=-L/2+L*i/np,xb=-L/2+L*(i+1)/np,k=Math.max(1,Math.round((xb-xa-.052)/.062));for(let j=0;j<k;j++)pmk(q,PPKG,m,xa+.026+(xb-xa-.052)*(j+.5)/k,.022,0)}
  pmerge(q);const w=pmk(q,new THREE.BoxGeometry(L,.32,.05),m,0,.16,0);w.visible=false;w.userData.cutOnly=1;w.castShadow=false;return q}
// a boulder: a ball pushed in and out by a few slow waves, flattened where it sits, in weathered stone
function pstone(g,x,z,s,c){const r=rng(Math.round((x*131+z*717)*100)+9),geo=new THREE.SphereGeometry(1,18,12),P=geo.attributes.position,W=[];for(let i=0;i<6;i++)W.push([(r()-.5)*5,(r()-.5)*5,(r()-.5)*5,r()*6.283,.05+r()*.09]);
  const uv=geo.attributes.uv;for(let i=0;i<P.count;i++){const px=P.getX(i),py=P.getY(i),pz=P.getZ(i);let d=1;for(const w of W)d+=Math.sin(px*w[0]+py*w[1]+pz*w[2]+w[3])*w[4];const fy=py<-.35?-.35+(py+.35)*.25:py;P.setXYZ(i,px*d,fy*d,pz*d);uv.setXY(i,uv.getX(i)*2,uv.getY(i))}
  geo.computeVertexNormals();{const N=geo.attributes.normal,n=19;for(let j=0;j<=12;j++){const a=j*n,b=a+18,nx=N.getX(a)+N.getX(b),ny=N.getY(a)+N.getY(b),nz=N.getZ(a)+N.getZ(b),l=Math.hypot(nx,ny,nz)||1;N.setXYZ(a,nx/l,ny/l,nz/l);N.setXYZ(b,nx/l,ny/l,nz/l)}for(const j of [0,12]){let nx=0,ny=0,nz=0;for(let i=0;i<n;i++){nx+=N.getX(j*n+i);ny+=N.getY(j*n+i);nz+=N.getZ(j*n+i)}const l=Math.hypot(nx,ny,nz)||1;for(let i=0;i<n;i++)N.setXYZ(j*n+i,nx/l,ny/l,nz/l)}}
  const col=lc(c||'#a9a296').multiplyScalar(2.6),key='rock|'+(c||''),m=pmC[key]||(pmC[key]=new THREE.MeshStandardMaterial({map:prock(),bumpMap:prock(),bumpScale:.006,roughness:.93,color:col}));
  return pmk(g,geo,m,x,.034*s,z,{s:[.1*s,.062*s,.082*s],ry:r()*6.283})}
/* --- small green things: bent blades (grass tufts, reed leaves), and several shapes made one --- */
function pbladeInto(A,ang,h,w,lean,ox,oz,c0,c1,rows){rows=rows||4;const ca=Math.cos(ang),sa=Math.sin(ang),b=A.pos.length/3;
  for(let i=0;i<=rows;i++){const t=i/rows,f=lean*h*t*t,y=h*t*(1-.12*t),ww=w*(1-t*.9)*.5,cx=ox+ca*f,cz=oz-sa*f;
    for(const sg of [-1,1]){A.pos.push(cx+sa*ww*sg,y,cz+ca*ww*sg);A.nor.push(ca*.3*t,1,-sa*.3*t);A.col.push(c0[0]+(c1[0]-c0[0])*t,c0[1]+(c1[1]-c0[1])*t,c0[2]+(c1[2]-c0[2])*t)}
    if(i<rows){const k=b+i*2;A.idx.push(k,k+1,k+2,k+1,k+3,k+2)}}}
function pbladeGeo(A){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(A.pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(A.nor,3));G.setAttribute('color',new THREE.Float32BufferAttribute(A.col,3));G.setIndex(A.idx);return G}
function pgeoJoin(parts){const pos=[],nor=[];for(const [g0,m] of parts){const g=g0.index?g0.toNonIndexed():g0.clone();g.applyMatrix4(m);pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);g.dispose()}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return G}
let PTUFT=null,PDAISY=null,PLEAFM=null;
const pleafM=()=>PLEAFM||(PLEAFM=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.82}));
function ptuft(){if(PTUFT)return PTUFT;const r=rng(5),A={pos:[],nor:[],col:[],idx:[]};for(let i=0;i<10;i++){const a=r()*6.283,h=.04+r()*.055;pbladeInto(A,a,h,.0078,.2+r()*.7,Math.cos(a)*.007,-Math.sin(a)*.007,[.5,.56,.44],[1.15,1.18,.92])}return PTUFT=pbladeGeo(A)}
function pdaisy(){if(PDAISY)return PDAISY;const L=[],g=new THREE.SphereGeometry(1,7,4),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YZX');
  for(let i=0;i<9;i++){const a=i/9*6.283;E.set(0,a,.3);Q.setFromEuler(E);L.push([g,new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a)*.0145,.002,-Math.sin(a)*.0145),Q,new THREE.Vector3(.0115,.0022,.0052))])}
  return PDAISY=pgeoJoin(L)}
// cattails: stalks with their brown heads, and long leaves bending away from the clump
function preed(s,x,z){const r=rng(Math.round((x*91+z*57)*100)+3),q=new THREE.Group(),A={pos:[],nor:[],col:[],idx:[]};q.position.set(x,0,z);s.add(q);
  for(let i=0;i<4;i++){const h=.26+r()*.16,g=new THREE.Group();g.position.set((r()-.5)*.08,0,(r()-.5)*.08);g.rotation.set((r()-.5)*.16,0,(r()-.5)*.16);q.add(g);
    pmk(g,new THREE.CylinderGeometry(.003,.0055,h,6),pm('#6f9a45',.8),0,h/2,0);if(i<3){pmk(g,new THREE.CapsuleGeometry(.0105,.05,4,10),pm('#6b4226',1),0,h*.84,0);pmk(g,new THREE.CylinderGeometry(.001,.003,.05,5),pm('#8a7a45',.9),0,h*.84+.058,0)}}
  for(let i=0;i<6;i++){const a=r()*6.283;pbladeInto(A,a,.2+r()*.16,.013,.25+r()*.5,Math.cos(a)*.02,-Math.sin(a)*.02,[.3,.42,.2],[.5,.66,.3],5)}
  const lf=pmk(q,pbladeGeo(A),pleafM(),0,0,0);lf.userData.noCut=1;return q}
function psign(g,text,x,z,ry,col,w){const p=new THREE.Group();p.position.set(x,0,z);p.rotation.y=ry||0;g.add(p);pcy(p,.015,.015,.3,'#7a5232',0,0,0);
  const t=signTex(text,col||'#2d6c33');t.flipY=true;const m=new THREE.MeshStandardMaterial({map:t,roughness:.8});const W_=w||.34;pmk(p,new THREE.BoxGeometry(W_,W_*112/512,.02),[pm('#a5764a'),pm('#a5764a'),pm('#a5764a'),pm('#a5764a'),m,pm('#a5764a')],0,.33,0);return p}
const _tq=new THREE.Vector3();function ptag(text,s){const sp=placeTag(text);sp.scale.set(.9*(s||1),.225*(s||1),1);return sp}

/* --- graphics pass 3 for the places (three.js): merged decoration, light through windows, dust in the light, soft contact shadows, hanging lamps, far hills and clouds --- */
// decoration that nothing touches: every mesh under g with the same material becomes one mesh (few draw calls), and cutscenes ignore it
const psl=(g,r,c,x,y,z,o)=>pmk(g,new THREE.SphereGeometry(r,10,7),c,x,y,z,o),psm=(g,r,c,x,y,z,o)=>pmk(g,new THREE.SphereGeometry(r,12,8),c,x,y,z,o);
function pmerge(g,cast){g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),by=new Map(),M4=new THREE.Matrix4();
  g.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||Array.isArray(m.material)||m.userData.keep||!m.geometry.attributes.normal)return;let a=by.get(m.material);if(!a)by.set(m.material,a=[]);a.push(m)});
  for(const [mat,list] of by){if(list.length<2){list[0].userData.noCut=1;continue}
    let n=0;const gs=list.map(m=>{const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(M4.multiplyMatrices(inv,m.matrixWorld));n+=q.attributes.position.count;return q});
    const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);let o=0;
    for(const q of gs){pos.set(q.attributes.position.array,o*3);nor.set(q.attributes.normal.array,o*3);if(q.attributes.uv)uv.set(q.attributes.uv.array,o*2);o+=q.attributes.position.count;q.dispose()}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('uv',new THREE.BufferAttribute(uv,2));
    const M=new THREE.Mesh(G,mat);M.castShadow=cast!==false&&list.some(m=>m.castShadow);M.receiveShadow=true;M.userData.noCut=1;for(const m of list){m.parent.remove(m);m.geometry.dispose()}g.add(M)}
  return g}
let PGLOW=null;const pglowTex=()=>PGLOW||(PGLOW=canvasTex(64,64,(c,w,h)=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');c.clearRect(0,0,w,h);c.fillStyle=g;c.fillRect(0,0,w,h)}));
// a soft dark patch where something stands on the floor
let PAOM=null;function pao(s,x,z,w,d,k){PAOM=PAOM||new THREE.MeshBasicMaterial({map:canvasTex(64,64,(c,W,H)=>{const g=c.createRadialGradient(32,32,3,32,32,32);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.6,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');c.clearRect(0,0,W,H);c.fillStyle=g;c.fillRect(0,0,W,H)}),transparent:true,opacity:.34,depthWrite:false,color:0x2a1c10});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d||w),PAOM);m.rotation.x=-Math.PI/2;m.position.set(x,.0032+(k||0),z);m.userData.noCut=1;m.renderOrder=1;s.add(m);return m}
function paoJoin(s){if(!PAOM)return;const l=s.children.filter(m=>m.isMesh&&m.material===PAOM);if(l.length<2)return;const g=new THREE.Group();s.add(g);for(const m of l)g.add(m);pmerge(g,false);g.traverse(m=>{if(m.isMesh){m.renderOrder=1;m.receiveShadow=false}})}
// daylight falling in through a window: a faint beam (a: the window's corners, b: where each lands on the floor) and the bright patch it leaves
function pshaft(s,a,b,col,k,bars){const c=lc(col||'#fff0c4'),pos=[],cl=[],K=k||.1,quad=(p,q,r,t)=>{for(const [v,kk] of [[p,K],[q,K],[r,K*.2],[p,K],[r,K*.2],[t,K*.2]]){pos.push(v[0],v[1],v[2]);cl.push(c.r*kk,c.g*kk,c.b*kk)}};
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(a[i],a[j],b[j],b[i])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.userData.noCut=1;m.renderOrder=3;s.add(m);
  const t=canvasTex(64,64,(x,w,h)=>{x.clearRect(0,0,w,h);const gr=x.createRadialGradient(32,32,8,32,32,34);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,.55)');x.fillStyle=gr;x.fillRect(3,3,58,58);x.clearRect(30,0,4,64);if(bars!==1)x.clearRect(0,27,64,4)});
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute([b[0],b[1],b[2],b[3]].flatMap(v=>[v[0],.006,v[2]]),3));pg.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));pg.setIndex([0,1,2,0,2,3]);
  const pm_=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({map:t,color:c,blending:THREE.AdditiveBlending,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide,fog:false}));pm_.userData.noCut=1;pm_.renderOrder=2;s.add(pm_);return m}
// specks of dust drifting up through a box of air [x0,x1,y0,y1,z0,z1]
function pdust(P,s,box,n,col){if(QS.lv<1)n=Math.ceil(n/2);const pos=new Float32Array(n*3),ph=[];for(let i=0;i<n;i++)ph.push([Math.random(),Math.random(),Math.random(),Math.random()*6.283,.015+Math.random()*.03]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:lc(col||'#fff3cf'),size:.02,sizeAttenuation:true,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false,map:pglowTex(),fog:false}));m.frustumCulled=false;s.add(m);
  const f=()=>{for(let i=0;i<n;i++){const q=ph[i];pos[i*3]=box[0]+(box[1]-box[0])*((q[0]+Math.sin(tm*.3+q[3])*.05+1)%1);pos[i*3+1]=box[2]+(box[3]-box[2])*((q[1]+tm*q[4])%1);pos[i*3+2]=box[4]+(box[5]-box[4])*((q[2]+Math.cos(tm*.25+q[3])*.05+1)%1)}g.attributes.position.needsUpdate=true};
  f();(P.live||(P.live=[])).push(f)}
// a lamp on a cord: shade, bulb, and a soft halo
function plampHang(g,s,x,y,z,col){const c=col||'#e8564a';pcy(g,.004,.004,2.4-y-.1,'#3a2a20',x,y+.1,z,{ns:true},5);
  pmk(g,new THREE.CylinderGeometry(.032,.115,.1,18,1,true),pm(c,.6,{side:THREE.DoubleSide}),x,y+.05,z);pcy(g,.032,.032,.022,c,x,y+.1,z);
  const b=pmk(s,new THREE.SphereGeometry(.034,12,8),new THREE.MeshBasicMaterial({color:0xfff0c0}),x,y+.022,z,{ns:true});b.userData.noCut=1;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:pglowTex(),color:0xffd49a,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));sp.scale.set(.55,.55,1);sp.position.set(x,y+.01,z);s.add(sp);return sp}
// a string hung in swags between x0 and x1, with something on it every step
function pswag(x0,x1,y,z,n,dip,fn){const pts=[];for(let i=0;i<=n;i++){const u=i/n,p=new THREE.Vector3(x0+(x1-x0)*u,y-Math.abs(Math.sin(u*Math.PI*3))*dip,z);pts.push(p);if(fn)fn(p,i,u)}return pts}
const ptube=(g,pts,r,c)=>pmk(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),pts.length*3,r,5,false),c,0,0,0,{ns:true});
// far hills all around and a few slow clouds: what the low camera of a cutscene sees past the fence
let PENV=null;
// outdoors: a real sky with drifting clouds, its light on everything, and wooded hills all round
function pbackdrop(P,s,seed){if(!PLANTS.P||!PIM.grass)return pbackdrop0(P,s,seed);const r=rng(seed||5),D=P.D,C=h=>lc(h),hz=C('#d6e8f2'),zen=C('#4f93d0');
  const sd=P.sun.position.clone().normalize().negate(),U={hz:{value:hz},zen:{value:zen},gnd:{value:C('#8a9a72')},sunD:{value:sd},time:{value:0}},SVS='varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
  const sky=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.ShaderMaterial({vertexShader:SVS,fragmentShader:VSKY,uniforms:U,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false}));
  sky.renderOrder=-1;sky.frustumCulled=false;sky.raycast=()=>{};sky.userData.noCut=1;s.add(sky);s.background=null;s.userData.sky=.9;s.fog=new THREE.Fog(new THREE.Color('#cfe2ea'),13,64);
  if(!PENV){const es=new THREE.Scene(),sm=new THREE.Mesh(new THREE.SphereGeometry(40,32,16),new THREE.ShaderMaterial({vertexShader:SVS,fragmentShader:VSKY.replace('#include <tonemapping_fragment>','').replace('#include <encodings_fragment>',''),uniforms:U,side:THREE.BackSide}));es.add(sm);
    const pg=new THREE.PMREMGenerator(ren);PENV=pg.fromScene(es,.02).texture;pg.dispose();sm.geometry.dispose();sm.material.dispose()}
  s.environment=PENV;
  // the hills: a ring of ground rising behind the place, grassed like the lawn
  const NA=80,NR=8,R0=8.2,R1=36,ph=[r()*6.3,r()*6.3,r()*6.3],rr=t=>R0+(R1-R0)*Math.pow(t,1.35),HH=a=>1.9+.9*Math.sin(3*a+ph[0])+.6*Math.sin(5*a+ph[1])+.35*Math.sin(11*a+ph[2]);
  const hy=(a,t)=>{const u=Math.min(1,t/.55),e=u*u*(3-2*u);return -.06+(HH(a)+.06)*e*(1+.9*t)+.25*Math.sin(a*17+t*8)*t};
  const pos=[],uv=[],idx=[];for(let i=0;i<=NA;i++){const a=i/NA*6.28318;for(let j=0;j<=NR;j++){const t=j/NR,R=rr(t),x=Math.cos(a)*R,z=Math.sin(a)*R;pos.push(x,hy(a,t),z);uv.push((x+15)/PGR,(15-z)/PGR)}}
  for(let i=0;i<NA;i++)for(let j=0;j<NR;j++){const p=i*(NR+1)+j,q=p+NR+1;idx.push(p,p+1,q,p+1,q+1,q)}
  const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));hg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));hg.setIndex(idx);hg.computeVertexNormals();
  const gt=ptx('grass').clone();gt.repeat.set(1,1);gt.needsUpdate=true;
  const hm=new THREE.Mesh(hg,new THREE.MeshStandardMaterial({map:gt,roughness:1,side:THREE.DoubleSide}));hm.receiveShadow=true;hm.userData.noCut=1;hm.raycast=()=>{};s.add(hm);
  const L=s.userData.plants||(s.userData.plants=[]);
  for(let i=0;i<10;i++){const a=i/10*6.283+r()*.5,R=7.6+r()*2.2;L.push({k:'tree',x:Math.cos(a)*R,z:Math.sin(a)*R,s:1.5+r()*.9})}
  for(let i=0;i<110;i++){const a=r()*6.283,t=.06+.62*Math.pow(r(),1.2),R=rr(t),pine=r()<.3,full=R<17,k=pine?(full?(i%2?'pine_a':'pine_b'):'far_pine'):(full?['round_a','round_b','round_c'][i%3]:'far_round'),b=.84+.2*r();
    L.push({k,x:Math.cos(a)*R,y:hy(a,t)-.25,z:Math.sin(a)*R,s:(pine?.62:.85)*(.8+.6*r()),tint:[b,b,b*.97]})}
  (P.live||(P.live=[])).push(dt=>{U.time.value+=dt||0;sky.position.copy(cam.position)})}
function pbackdrop0(P,s,seed){const r=rng(seed||5),d=new THREE.Group();s.add(d);const HC=['#6fae58','#7dba62','#5f9f52','#8bc470'];
  for(let i=0;i<16;i++){const a=i/16*6.283+r()*.25,R=10.5+r()*4,w=2.6+r()*2.6,h=.9+r()*1.5;psm(d,1,HC[i%4],Math.cos(a)*R,-.15,Math.sin(a)*R,{s:[w,h,w*.8],ns:true})}
  for(let i=0;i<9;i++){const a=i/9*6.283+r(),R=7.5+r()*2.5;ptree(d,Math.cos(a)*R,Math.sin(a)*R,1.5+r()*.9,i%2?'#4f9a45':'#5aa34c')}
  pmerge(d,false);
  const cm=new THREE.MeshLambertMaterial({color:0xffffff,emissive:lc('#c9dcea'),fog:false}),cl=new THREE.Group();s.add(cl);
  for(let i=0;i<7;i++){const a=i/7*6.283+r(),R=9+r()*5,g=new THREE.Group();g.position.set(Math.cos(a)*R,3.4+r()*1.8,Math.sin(a)*R);g.rotation.y=-a;cl.add(g);const w=.9+r()*.8;
    for(let k=0;k<4;k++){const m=new THREE.Mesh(pblobGeo(k),cm);m.scale.set(w*(.55+r()*.4),w*(.28+r()*.14),w*(.4+r()*.2));m.position.set((k-1.5)*w*.55,(k%2)*w*.12,r()*.2);g.add(m)}pmerge(g,false)}
  (P.live||(P.live=[])).push(()=>{cl.rotation.y=tm*.006})}
const PUP={};
PTD.check=(x,w,h)=>{const s=w/2;for(let j=0;j<2;j++)for(let i=0;i<2;i++){x.fillStyle=(i+j)%2?'#e6cfa9':'#f8eedb';x.fillRect(i*s,j*s,s,s)}
  speck(x,w,h,240,['rgba(150,110,70,.10)','rgba(255,255,255,.25)'],1,4);x.strokeStyle='rgba(120,90,60,.6)';x.lineWidth=4;for(let i=0;i<=2;i++){x.beginPath();x.moveTo(i*s,0);x.lineTo(i*s,h);x.stroke();x.beginPath();x.moveTo(0,i*s);x.lineTo(w,i*s);x.stroke()}};
PTD.board=(x,w,h)=>{for(let i=0;i<4;i++){x.fillStyle=['#e9dcc7','#f1e6d3','#e3d4bc','#eee1cc'][i];x.fillRect(i*64,0,64,h);x.fillStyle='rgba(70,45,25,.5)';x.fillRect(i*64,0,3,h);x.fillStyle='rgba(255,245,220,.3)';x.fillRect(i*64+3,0,2,h);
    for(let k=0;k<5;k++){x.strokeStyle='rgba(120,85,50,.14)';x.lineWidth=1+Math.random();x.beginPath();const x0=i*64+10+Math.random()*46;x.moveTo(x0,0);x.bezierCurveTo(x0+5,h*.3,x0-5,h*.6,x0,h);x.stroke()}}};
// a wall's lower part in boards, with a cap rail and a skirting (along x if w>d)
function pwains(g,w,d,x,z,h,col,cap){const lx=w>d;pbx(g,w,h,d,pmt('board',(lx?w:d)/.44,1,{c:col}),x,0,z);pbx(g,w+(lx?0:.03),.028,d+(lx?.03:0),cap,x,h,z);pbx(g,w+(lx?0:.02),.06,d+(lx?.02:0),cap,x,0,z)}
function ppic(g,x,y,z,w,h,ry,draw){const t=canvasTex(128,96,draw);t.encoding=THREE.sRGBEncoding;const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=ry||0;g.add(q);pbx(q,w+.04,h+.04,.02,'#8d6239',0,-h/2-.02,0);const m=pmk(q,new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.9}),0,0,.012,{ns:true});m.userData.keep=1;m.userData.noCut=1;return q}

PUP.bakery=(P,s)=>{const d=new THREE.Group();s.add(d);const W='#c79a68',W2='#8d6239';
  pwains(d,3.6,.1,0,-1.375,.42,W,W2);pwains(d,.1,6,-1.755,1.6,.42,W,W2);pwains(d,.1,6,1.755,1.6,.42,W,W2);
  // bunting across the back wall
  {const cols=['#e8564a','#ffd23f','#7fc8a8','#fffbef','#f39aa8'],tri=new THREE.Shape();tri.moveTo(-.065,0);tri.lineTo(.065,0);tri.lineTo(0,-.15);tri.closePath();const tg=new THREE.ShapeGeometry(tri);
    const pts=pswag(-1.7,1.7,1.63,-1.365,21,.1,(p,i)=>{if(i>0&&i<21)pmk(d,tg,pm(cols[i%5],.9),p.x,p.y,p.z+.004,{ns:true})});ptube(d,pts,.005,'#6b4a2e')}
  // shelves of bread on the back wall: brackets, round loaves with a scored top, tin loaves, pretzels, a rack of baguettes
  for(const y of [.75,1.05]){pbx(d,1.66,.035,.22,pmt('plank',2,.4,{c:'#9a6b40'}),-.3,y,-1.3);for(const x of [-1.05,-.3,.45])pbx(d,.03,.1,.16,W2,x,y-.1,-1.31);
    for(let i=0;i<6;i++){const x=-.98+i*.27,k=(i+(y>1?1:0))%3,c=['#d99a52','#c4823e','#e2b06a'][i%3];
      if(k===0){psp(d,.075,c,x,y+.075,-1.3,{s:[1.15,.72,1]});for(const dx of [-.03,0,.03])pbx(d,.008,.012,.09,'#f3d9a8',x+dx,y+.118-Math.abs(dx)*.3,-1.3,{ry:.5})}
      else if(k===1){prb(d,.17,.09,.1,.04,pm(c,.8),x,y+.035,-1.3);pbx(d,.12,.006,.07,'#f3d9a8',x,y+.123,-1.3)}
      else{for(const sx of [-1,1])pmk(d,new THREE.TorusGeometry(.03,.012,6,12),pm('#b9722f'),x+sx*.028,y+.075,-1.3);pmk(d,new THREE.TorusGeometry(.055,.013,6,14,Math.PI),pm('#b9722f'),x,y+.07,-1.3,{rz:Math.PI})}}}
  // framed pictures and a wall clock that keeps the real time
  ppic(d,.62,1.3,-1.375,.3,.22,0,(x,w,h)=>{x.fillStyle='#f6ecd6';x.fillRect(0,0,w,h);x.fillStyle='#d99a52';x.beginPath();x.ellipse(64,58,40,22,0,0,7);x.fill();x.strokeStyle='#f3d9a8';x.lineWidth=4;for(const dx of [-16,0,16]){x.beginPath();x.moveTo(56+dx,44);x.lineTo(70+dx,66);x.stroke()}
    x.strokeStyle='#c9b08a';x.lineWidth=3;for(const dx of [-14,6,26]){x.beginPath();x.moveTo(58+dx,28);x.bezierCurveTo(52+dx,20,66+dx,16,58+dx,8);x.stroke()}});
  {const cx=1.22,cy=1.38,cz=-1.372;pcy(d,.115,.115,.02,W2,cx,cy-.01,cz,{rx:Math.PI/2},28);const f=canvasTex(128,128,(x,w,h)=>{x.fillStyle='#fffaf0';x.beginPath();x.arc(64,64,62,0,7);x.fill();x.fillStyle='#5a3a22';for(let i=0;i<12;i++){const a=i/12*6.283;x.beginPath();x.arc(64+Math.sin(a)*50,64-Math.cos(a)*50,i%3?2.5:5,0,7);x.fill()}});f.encoding=THREE.sRGBEncoding;
    const fm=pmk(s,new THREE.CircleGeometry(.1,28),new THREE.MeshStandardMaterial({map:f,roughness:.8}),cx,cy,cz+.012,{ns:true});fm.userData.noCut=1;
    const hand=(l,w)=>{const q=new THREE.Group();q.position.set(cx,cy,cz+.016);s.add(q);const m=pbx(q,w,l,.004,'#3a2a20',0,-l*.12,0,{ns:true});m.userData.noCut=1;return q},hh=hand(.055,.012),mh=hand(.085,.008);
    (P.live||(P.live=[])).push(()=>{const n=new Date(),m=n.getMinutes()+n.getSeconds()/60;mh.rotation.z=-m/60*6.283;hh.rotation.z=-((n.getHours()%12)+m/60)/12*6.283})}
  // the window: a view outside, curtains on a rod, daylight on the floor
  {const z0=.45;for(const sg of [-1,1])for(let i=0;i<4;i++)pmk(d,new THREE.CylinderGeometry(.03,.034,.72,8),pm(i%2?'#fff6e2':'#f1b9a6',.95),-1.725,.74,z0+sg*(.5-i*.045),{s:[.5,1,1]});
    pmk(d,new THREE.CylinderGeometry(.012,.012,1.16,8),W2,-1.72,1.11,z0,{rx:Math.PI/2});for(const sg of [-1,1])psl(d,.022,W2,-1.72,1.11,z0+sg*.58);
    pbx(d,.07,.025,.86,'#fffbef',-1.72,.445,z0);pcy(d,.035,.028,.05,'#c96f4a',-1.72,.47,z0+.2);psl(d,.04,'#62ad52',-1.72,.55,z0+.2);psl(d,.016,'#ff7aa2',-1.715,.585,z0+.21);
    pshaft(s,[[-1.74,1.0,z0-.34],[-1.74,1.0,z0+.34],[-1.74,.5,z0+.34],[-1.74,.5,z0-.34]],[[-.72,0,z0-.2],[-.72,0,z0+.5],[-1.22,0,z0+.42],[-1.22,0,z0-.28]],'#fff0c4',.024);pdust(P,s,[-1.7,-.75,.08,1.0,z0-.3,z0+.5],26)}
  // lamps over the counter, jars on a shelf, the peel by the oven, a taller chimney, sacks of flour in the corner
  plampHang(d,s,-1.02,1.34,-.82,'#e8564a');plampHang(d,s,.38,1.34,-.82,'#f1b24a');{const l=new THREE.PointLight(0xffd9a0,.45,3);l.position.set(-.3,1.2,-.7);s.add(l)}
  pbx(d,.14,.025,.7,pmt('plank',1,.3,{c:'#9a6b40'}),1.71,.95,.85);['#e8394a','#f0a83c','#7a4a8a','#d9c36a'].forEach((c,i)=>{const z=.6+i*.16;pcy(d,.04,.04,.085,pm(c,.35),1.71,.975,z);pcy(d,.042,.042,.014,'#fffbef',1.71,1.06,z);pbx(d,.002,.03,.05,'#fffbef',1.668,1.0,z)});
  {const q=new THREE.Group();q.position.set(1.72,0,-.44);q.rotation.z=.1;d.add(q);pcy(q,.012,.012,.95,'#b98a58',0,0,0);prb(q,.03,.2,.18,.012,pm('#c9a06c'),0,.95,0)}
  pcy(d,.05,.05,.7,'#8a3f2c',1.5,1.08,-.9);pcy(d,.065,.065,.03,'#6b4a3a',1.5,1.75,-.9);
  for(const [x,y,z,ry] of [[-1.56,0,-1.2,.2],[-1.34,0,-1.24,-.3],[-1.47,.15,-1.22,1.3]]){prb(d,.24,.16,.18,.06,pm('#efe6d2',.95),x,y,z,{ry});pbx(d,.2,.03,.186,'#8fb7d6',x,y+.065,z,{ry})}
  // on the table: a teapot, a cup, a little vase; a bell and a jar on the till
  psl(d,.045,'#fffbef',.6,.495,.37,{s:[1,.85,1]});pcone(d,.012,.05,'#fffbef',.555,.49,.37,{rz:1.1},8);psl(d,.012,'#e8564a',.6,.537,.37);pcy(d,.028,.022,.04,'#fffbef',.88,.45,.33);pcy(d,.024,.024,.003,'#7a4a2a',.88,.487,.33);
  pcy(d,.022,.028,.06,'#8fc4d6',.9,.45,.56);pcy(d,.004,.004,.07,'#3f8a3a',.9,.51,.56);psl(d,.02,'#ffd23f',.9,.59,.56,{s:[1,.5,1]});
  psl(d,.022,'#d9b25e',.9,.39,-.72,{s:[1,.7,1]});pcy(d,.03,.03,.06,pm('#f39aa8',.3),.6,.375,-.72);pcy(d,.032,.032,.01,'#fffbef',.6,.435,-.72);
  pmerge(d);
  for(const [x,z,w,dd] of [[-.3,-.95,1.95,.85],[.75,-.8,.75,.7],[1.35,-.9,1.0,.95],[.75,.45,.5,.5],[.33,.45,.36,.36],[1.17,.45,.36,.36],[-1.45,.45,.85,1.0],[-1.28,-.95,.4,.4],[-1.56,1.28,.42,.42],[1.56,1.28,.42,.42],[-1.46,-1.2,.6,.45],[.75,-1.1,.6,.5]])pao(s,x,z,w,dd)};

PUP.flower=(P,s)=>{const d=new THREE.Group();s.add(d);const W='#a9cfae',W2='#6f9f7a',L1='#4f9a45',L2='#62ad52';
  pwains(d,3.6,.1,0,-1.375,.42,W,W2);pwains(d,.1,6,-1.755,1.6,.42,W,W2);pwains(d,.1,6,1.755,1.6,.42,W,W2);
  // daylight through the four windows, and dust in it
  for(let i=0;i<4;i++){const x=-1.2+i*.8;pshaft(s,[[x-.33,1.38,-1.37],[x+.33,1.38,-1.37],[x+.33,.52,-1.37],[x-.33,.52,-1.37]],[[x-.16,0,-.3],[x+.5,0,-.3],[x+.39,0,-.98],[x-.27,0,-.98]],'#fff6d6',.04,1)}
  pdust(P,s,[-1.5,1.5,.1,1.3,-1.3,-.2],40);
  // vines trailing from the hanging pots
  for(let i=0;i<7;i++){const x=-1.6+i*.52;for(const sx of [-1,1]){const n=3+((i+sx+7)%3);for(let k=0;k<n;k++)psl(d,.03,k%2?L1:L2,x+sx*(.07+k*.012),1.2-k*.065,-1.31+(k%2)*.02,{s:[.7,1,.35],rz:sx*.5})}psl(d,.02,FLW[i%5],x,1.44,-1.3)}
  // a string of little lights that twinkle
  {const pts=pswag(-1.72,1.72,1.66,-1.36,24,.09),n=23,im=new THREE.InstancedMesh(new THREE.SphereGeometry(.02,8,6),new THREE.MeshBasicMaterial(),n),M=new THREE.Matrix4(),c=new THREE.Color(),base=['#ffe9a8','#ffc2d1','#c9f0d0','#fff6e2'].map(lc);ptube(d,pts,.004,'#5a6b4a');
    for(let i=0;i<n;i++){M.makeTranslation(pts[i+1].x,pts[i+1].y-.02,pts[i+1].z+.01);im.setMatrixAt(i,M);im.setColorAt(i,base[i%4])}im.userData.noCut=1;s.add(im);
    (P.live||(P.live=[])).push(()=>{for(let i=0;i<n;i++){const k=.55+.45*Math.sin(tm*2.2+i*1.9);im.setColorAt(i,c.copy(base[i%4]).multiplyScalar(k))}im.instanceColor.needsUpdate=true})}
  // shelves of small pots on the left wall
  for(const [y,z0,n] of [[.95,-.5,5],[1.3,-.2,3]]){pbx(d,.15,.025,n*.26+.1,pmt('plank',1,.3,{c:'#b98a58'}),-1.705,y,z0+(n-1)*.13);for(const dz of [0,(n-1)*.26])pbx(d,.12,.09,.025,W2,-1.72,y-.09,z0+dz);
    for(let i=0;i<n;i++){const z=z0+i*.26,k=(i+(y>1?2:0))%4;pcy(d,.045,.035,.07,['#c96f4a','#fffbef','#8fa3b0','#f1b9a6'][k],-1.705,y+.025,z);
      if(k===0){psl(d,.04,L1,-1.705,y+.135,z,{s:[.8,1.3,.8]});psl(d,.012,'#ff7aa2',-1.705,y+.19,z)}
      else if(k===1)for(let j=0;j<6;j++){const a=j/6*6.283;psl(d,.026,j%2?'#7fbf9a':'#9bd0ae',-1.705+Math.cos(a)*.028,y+.105,z+Math.sin(a)*.028,{s:[1,.5,.7],ry:-a})}
      else if(k===2){for(let j=0;j<5;j++){const a=j/5*6.283;pcone(d,.008,.1,L2,-1.705+Math.cos(a)*.012,y+.09,z+Math.sin(a)*.012,{rx:Math.sin(a)*.45,rz:-Math.cos(a)*.45},5)}}
      else{pcy(d,.004,.004,.1,L1,-1.705,y+.09,z);psl(d,.022,FLW[i%5],-1.705,y+.2,z,{s:[1,.6,1]})}}}
  // tools on a board and a wreath on the right wall
  {const x=1.738;pbx(d,.02,.5,.8,'#e3d2ae',x,.66,-.25);pcy(d,.01,.01,.13,'#8d6239',x-.02,.92,-.5);pbx(d,.006,.12,.06,'#9aa3ab',x-.02,.8,-.5);
    pcy(d,.05,.05,.09,'#7fc8a8',x-.06,.8,-.22);pcone(d,.012,.1,'#7fc8a8',x-.06,.84,-.13,{rx:1.1},8);pmk(d,new THREE.TorusGeometry(.04,.007,6,12),'#7fc8a8',x-.06,.87,-.27,{ry:Math.PI/2});
    pbx(d,.006,.16,.016,'#9aa3ab',x-.02,.86,.0,{rx:.2});pbx(d,.006,.16,.016,'#9aa3ab',x-.02,.86,.02,{rx:-.2});pcy(d,.012,.012,.07,'#e8564a',x-.02,.79,.01);
    pmk(d,new THREE.TorusGeometry(.12,.035,8,20),pm(L1,.95),x-.03,1.25,.7,{ry:Math.PI/2});for(let i=0;i<7;i++){const a=i/7*6.283;psl(d,.026,FLW[i%5],x-.065,1.25+Math.sin(a)*.12,.7+Math.cos(a)*.12,{s:[.6,1,1]})}}
  // wrapping paper, ribbons and a till on the counter; tall vases in the back corners; leaves and price tags among the buckets
  ['#f39aa8','#fff6e2','#8fc4d6'].forEach((c,i)=>pcy(d,.028,.028,.24,pm(c,.7),.93+i*.062,.395,.07));pbx(d,.22,.05,.09,'#b98a58',.992,.395,.07);
  ['#e8564a','#ffd23f','#b28cff'].forEach((c,i)=>{pcy(d,.03,.03,.035,pm(c,.5),.93,.395,-.2+i*.075,{rx:0});pcy(d,.012,.012,.04,'#fffbef',.93,.395,-.2+i*.075)});
  pbx(d,.13,.07,.1,'#7fc8a8',1.07,.395,-.12);pbx(d,.1,.035,.05,'#3a4a44',1.07,.465,-.14,{rx:-.5});
  for(const sx of [-1,1]){const x=sx*1.56;pcy(d,.09,.07,.36,sx<0?'#8fc4d6':'#f1b9a6',x,0,-1.18);for(let i=0;i<5;i++){const a=i*1.26,h=.5+((i*7)%3)*.09,lx=Math.cos(a)*.16,lz=Math.sin(a)*.1;pmk(d,new THREE.CylinderGeometry(.005,.005,h,5),'#b9a06a',x+lx*.5,.36+h/2,-1.18+lz*.5,{rz:-lx*.9,rx:lz*.9});psl(d,.03,'#f3e6c4',x+lx*1.0,.36+h*.98,-1.18+lz,{s:[.7,2.2,.7],rz:-lx*.9})}}
  for(let i=0;i<5;i++){const x=-.9+i*.45;for(const sx of [-1,1])pcone(d,.022,.3,i%2?L1:L2,x+sx*.07,.18,-1.02,{rz:-sx*.45,rx:-.3},6);pcy(d,.004,.004,.16,'#b98a58',x+.13,.0,-1.06);pbx(d,.07,.045,.006,'#fffbef',x+.13,.16,-1.06)}
  pmerge(d);
  // petals on the floor
  {const n=34,r=rng(31),im=new THREE.InstancedMesh(new THREE.CircleGeometry(.02,7),new THREE.MeshStandardMaterial({roughness:.8,side:THREE.DoubleSide}),n),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();
    for(let i=0;i<n;i++){E.set(-Math.PI/2,0,r()*6.283);Q.setFromEuler(E);M.compose(new THREE.Vector3(-1.5+r()*3,.0045,-.75+r()*1.9),Q,new THREE.Vector3(1,.6+r()*.5,1));im.setMatrixAt(i,M);im.setColorAt(i,lc(FLW[(r()*4)|0]))}im.instanceColor.needsUpdate=true;im.receiveShadow=true;im.userData.noCut=1;s.add(im)}
  for(let i=0;i<5;i++)pao(s,-.9+i*.45,-.95,.42,.42);for(let i=0;i<3;i++)pao(s,-1.3,-.45+i*.5,.38,.38);
  for(const [x,z,w,dd] of [[1.0,-.25,.75,1.25],[1.35,-.25,.55,.55],[1.3,.7,.6,.75],[1.56,1.28,.45,.45],[-1.56,1.28,.42,.42],[-1.56,-1.18,.4,.4],[1.56,-1.18,.4,.4]])pao(s,x,z,w,dd)};

PTD.stucco=(x,w,h)=>{x.fillStyle='#f4eede';x.fillRect(0,0,w,h);speck(x,w,h,140,['rgba(214,202,178,.13)','rgba(255,255,250,.2)'],8,22);speck(x,w,h,700,['rgba(170,155,125,.1)','rgba(255,255,255,.18)'],.6,1.6)};
// --- the open-air places: things beyond the fence and small touches that nothing bumps into
const pkin=(g,x,z,r,c,y)=>{y=y||0;psm(g,r,c||'#f08a2c',x,y+r*.72,z,{s:[1,.74,1]});for(let i=0;i<5;i++){const a=i/5*3.1416;psm(g,r*.99,pshade(c||'#f08a2c',.9),x,y+r*.72,z,{s:[.32,.76,1.02],ry:a})}pcy(g,r*.1,r*.14,r*.3,'#5f8f3a',x,y+r*1.38,z)};
PUP.garden=(P,s)=>{const d=new THREE.Group();s.add(d);
  // a wheelbarrow of pumpkins, more pumpkins in the grass, hay bales, a row of sunflowers behind the fence
  {const q=new THREE.Group();q.position.set(2.62,0,-.25);q.rotation.y=.5;d.add(q);pbx(q,.4,.13,.27,'#6f93b5',0,.13,0);pbx(q,.35,.012,.22,'#4d6f8f',0,.252,0);pmk(q,new THREE.CylinderGeometry(.085,.085,.04,16),'#3a3a3a',.27,.085,0,{rx:Math.PI/2});pcy(q,.02,.02,.05,'#d9b25e',.27,.06,0,{rx:Math.PI/2});
    for(const sz of [-1,1]){pmk(q,new THREE.CylinderGeometry(.012,.012,.5,6),'#8d6239',-.2,.2,sz*.11,{rz:Math.PI/2-.2});pbx(q,.02,.13,.02,'#8d6239',-.14,0,sz*.11)}pkin(q,-.07,.0,.085,null,.25);pkin(q,.09,.03,.06,'#f2a03a',.25)}
  pkin(d,2.45,.95,.12);pkin(d,2.78,.7,.09,'#f2a03a');pkin(d,2.5,.55,.07,'#e8782c');for(const [x,z] of [[2.62,.82],[2.4,.72]])psp(d,.07,'#4f9a45',x,.02,z,{s:[1,.2,.8]});
  for(const [x,y,z,ry] of [[-2.65,0,.55,.3],[-2.65,0,.93,.2],[-2.62,.3,.74,.25]])pmk(d,new THREE.CylinderGeometry(.16,.16,.36,16),pmt('thatch',2,1),x,y+.16,z,{rx:Math.PI/2,ry});
  for(let i=0;i<6;i++){const x=-1.75+i*.3,h=.55+((i*7)%3)*.09,z=-1.86-(i%2)*.1;pcy(d,.012,.014,h,'#4f9a45',x,0,z);for(const k of [.35,.6])psl(d,.05,'#5aa548',x+(k>.5?.05:-.05),h*k,z,{s:[1,.25,.6]});
    const f=new THREE.Group();f.position.set(x,h,z+.02);f.rotation.x=.35;d.add(f);pmk(f,new THREE.CylinderGeometry(.05,.05,.02,16),'#6b4a2e',0,0,0,{rx:Math.PI/2});for(let k=0;k<12;k++){const a=k/12*6.283;psl(f,.026,'#ffcf2e',Math.cos(a)*.07,Math.sin(a)*.07,0,{s:[1,.5,.25],rz:a})}}
  pmerge(d)};
PUP.pond=(P,s)=>{
  // koi under the water: they keep away from the turtle
  const fish=[['#f08a2c','#fffbef',.78,.46,.33,0],['#fffbef','#e8564a',.55,.3,-.42,2.1],['#f2b24a','#f08a2c',.95,.55,.27,4.2]].map(([c1,c2,rx,rz,sp,ph])=>{const g=new THREE.Group();s.add(g);psl(g,.05,c1,0,0,0,{s:[1.5,.4,.5],ns:true});psl(g,.03,c2,.02,.012,0,{s:[1.2,.3,.5],ns:true});const t=new THREE.Group();t.position.x=-.07;g.add(t);pcone(t,.03,.06,c1,-.025,-.03,0,{rz:-Math.PI/2,s:[.25,1,1],ns:true});g.traverse(m=>{m.userData.noCut=1});return{g,t,rx,rz,sp,ph}});
  (P.live||(P.live=[])).push(()=>{for(const f of fish){const a=tm*f.sp+f.ph,x=Math.cos(a)*f.rx,z=-.35+Math.sin(a)*f.rz;f.g.position.set(x,-.006,z);f.g.rotation.y=-a-Math.sign(f.sp)*Math.PI/2;f.t.rotation.y=Math.sin(tm*7+f.ph)*.5;f.g.visible=Math.hypot(x-PX.x,z-PX.z)>.4&&!(Math.abs(x-.55)<.3&&Math.abs(z-.52)<.25)}});
  // water lilies in flower near the far bank
  const d=new THREE.Group();s.add(d);for(const [x,z,c] of [[-.55,-.95,'#ff9ab5'],[.35,-1.0,'#fffbef'],[.95,-.7,'#ffc2d1']]){pcy(d,.07,.07,.006,'#4f9a45',x,.008,z,{ns:true},14);for(let i=0;i<7;i++){const a=i/7*6.283;psl(d,.022,c,x+Math.cos(a)*.022,.03,z+Math.sin(a)*.022,{s:[.6,1,.6],rz:-Math.cos(a)*.6,rx:Math.sin(a)*.6,ns:true})}psl(d,.012,'#ffd23f',x,.035,z,{ns:true})}pmerge(d,false)};
PUP.play=(P,s)=>{const d=new THREE.Group();s.add(d);
  // hopscotch chalked on the ground, a bench outside the fence, balloons tied to it
  {const t=canvasTex(128,320,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=5;x.font='bold 34px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(255,255,255,.85)';
      const cell=(cx,cy,n)=>{x.strokeRect(cx-26,cy-26,52,52);x.fillText(n,cx,cy+2)};cell(64,290,1);cell(64,238,2);cell(38,186,3);cell(90,186,4);cell(64,134,5);cell(38,82,6);cell(90,82,7);cell(64,30,8)});t.encoding=THREE.sRGBEncoding;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.36,.9),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.set(-Math.PI/2,0,.5);m.position.set(-1.35,.0045,.8);m.userData.noCut=1;m.renderOrder=1;s.add(m)}
  {const q=new THREE.Group();q.position.set(-2.5,0,.2);q.rotation.y=Math.PI/2;d.add(q);const w=pmt('plank',1,.4,{c:'#c08a55'});pbx(q,.7,.03,.2,w,0,.2,0);pbx(q,.7,.16,.025,w,0,.3,-.1,{rx:-.15});for(const sx of [-1,1]){pbx(q,.04,.2,.04,'#5a6b78',sx*.3,0,.07);pbx(q,.04,.46,.04,'#5a6b78',sx*.3,0,-.1)}}
  pmerge(d);
  const bl=[[-1.65,'#e8564a'],[-.55,'#ffd23f'],[.35,'#7fc8a8'],[1.75,'#b28cff']].map(([x,c],i)=>{const g=new THREE.Group();g.position.set(x,.36,-1.55);s.add(g);pmk(g,new THREE.CylinderGeometry(.002,.002,.42,4),'#fffbef',0,.21,0,{ns:true});psp(g,.085,pm(c,.35),0,.5,0,{s:[1,1.2,1]});pcone(g,.014,.02,c,0,.39,0,null,6);g.traverse(m=>{m.userData.noCut=1});return g});
  (P.live||(P.live=[])).push(()=>{bl.forEach((g,i)=>{g.rotation.z=Math.sin(tm*1.1+i*1.7)*.12;g.rotation.x=Math.sin(tm*.8+i)*.1})})};
PUP.tree=(P,s)=>{
  // lanterns under the pavilion's eaves, and leaves that drift down from the big tree
  for(const x of [PAV.x0+.1,PAV.x1-.1]){const g=new THREE.Group();g.position.set(x,.98,PAV.z1+.03);s.add(g);pcy(g,.003,.003,.1,'#3a2a20',0,-.1,0,{ns:true},4);pcy(g,.04,.04,.085,pm('#e8564a',.5,{emissive:lc('#b8321f'),emissiveIntensity:.5}),0,-.185,0,null,12);for(const y of [-.1,-.195])pcy(g,.03,.03,.012,'#d9b25e',0,y,0,null,12);pcy(g,.004,.004,.05,'#ffd23f',0,-.245,0,{ns:true},4);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:pglowTex(),color:0xffb070,transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));sp.scale.set(.36,.36,1);sp.position.y=-.14;g.add(sp);g.traverse(m=>{m.userData.noCut=1});
    (P.live||(P.live=[])).push(()=>{g.rotation.z=Math.sin(tm*1.3+x*3)*.07})}
  let lt=1;(P.live||(P.live=[])).push(dt=>{lt-=dt;if(lt<=0&&PX.P===P){lt=.9+Math.random()*1.4;const T0=[-.9,-.75];pfx(Math.random()<.5?'#8cc463':'#d9c36a',T0[0]+(Math.random()-.5)*1.5,1.5+Math.random()*.4,T0[1]+(Math.random()-.5)*1.3,1,{g:.22,v0:.001,v1:.12,s:.035,l:3.2,r:.3,a:.9})}})};
PUP.friend=(P,s)=>{const d=new THREE.Group();s.add(d);
  // a washing line of scarves beyond the fence, and a pinwheel that spins
  for(const z of [-.5,.95]){pcy(d,.018,.022,.62,'#b98a58',-2.6,0,z);pbx(d,.03,.02,.16,'#b98a58',-2.6,.6,z)}pmk(d,new THREE.CylinderGeometry(.003,.003,1.45,4),'#fffbef',-2.6,.6,.225,{rx:Math.PI/2,ns:true});
  pmerge(d);
  const cl=[[-.25,'#2fa89c','#fff6e2'],[.1,'#ffd23f','#fffbef'],[.45,'#f39aa8','#fff6e2'],[.75,'#8fc4d6','#fffbef']].map(([z,a,b],i)=>{const g=new THREE.Group();g.position.set(-2.6,.6,z);s.add(g);for(let k=0;k<4;k++)pbx(g,.012,.07,.1,k%2?b:a,0,-.07*(k+1),0);pbx(g,.02,.025,.012,'#b98a58',0,-.01,0);g.traverse(m=>{m.userData.noCut=1});return g});
  const pw=new THREE.Group();pw.position.set(2.42,.52,.95);s.add(pw);pcy(s,.008,.008,.52,'#fffbef',2.42,0,.95).userData.noCut=1;['#e8564a','#ffd23f','#7fc8a8','#8fc4d6'].forEach((c,i)=>{const b=new THREE.Group();b.rotation.x=i*Math.PI/2;pw.add(b);pcone(b,.045,.13,pm(c,.6,{side:THREE.DoubleSide}),0,.0,0,{s:[.25,1,1],rx:.3},3)});psl(pw,.014,'#fffbef',0,0,0);pw.rotation.y=Math.PI/2;pw.traverse(m=>{m.userData.noCut=1});
  (P.live||(P.live=[])).push(()=>{cl.forEach((g,i)=>{g.rotation.z=Math.sin(tm*1.4+i*1.3)*.14});pw.rotation.x=tm*3})};

/* --- saved state of a place, and once-a-day counters --- */
function pst(id){if(!S.place||typeof S.place!=='object')S.place={};const o=S.place[id];return o&&typeof o==='object'?o:(S.place[id]={})}
function pday(st){const d=reqDay();if(st.day!==d||!st.n||typeof st.n!=='object'){st.day=d;st.n={}}return st.n}
const nowM=()=>Date.now();
function pearn(n,why){if(n<=0)return;if(WK.on)gainAdd({coins:n});else S.coins+=n;SND.coin();pfxAt('s',1.2,4);if(why)note(why)}
function ppay(n){if(S.coins<n)return false;S.coins-=n;SND.coin();return true}
function pgain(g){for(const k in g){if(k==='coins'){pearn(g[k]);continue}if(WK.on)gainAdd({[k]:g[k]});else S[k]=cl(S[k]+g[k])}}

/* --- entering and leaving --- */
function buildPlace(id){if(PXC[id])return PXC[id];const D=PLD[id],s=new THREE.Scene();
  s.background=psky(D.sky?D.sky[0]:'#8ec5ee',D.sky?D.sky[1]:'#e7f3f7');s.userData.sky=D.yawLim!=null?0:.9;s.fog=new THREE.Fog(lc(D.fog||'#dcebf0'),D.fogN||7,D.fogF||16);s.environment=scene.environment;
  s.add(new THREE.HemisphereLight(lc(D.hs||'#dcecf8'),lc(D.hg||'#8a7a5a'),D.hi||1.05));
  const sun=new THREE.DirectionalLight(0xfff1dc,D.si||2.4);sun.position.set(2.2,4.6,2.8);sun.target.position.set(0,0,0);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-3.2,right:3.2,top:3.2,bottom:-3.2,near:.5,far:14});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;qLight(sun,'sun');s.add(sun,sun.target);
  const t=cloneTurtle(null);t.o.traverse(m=>{if(m.isMesh)m.castShadow=true});s.add(t.o);
  const P={id,D,scene:s,sun,t,hots:[],obs:[],pick:[],tags:[],prox:[],tick:null,hud:null,ground:null,water:null};
  D.build(P,s);if(PUP[id]){PUP[id](P,s);paoJoin(s)}if(D.yawLim==null)pbackdrop(P,s,id.length*7+id.charCodeAt(0));pplants(s);for(const p of P.prox)p.fix=true;for(const h of P.hots)if(!h.noProx)pprox(P,h,h.x,.1,h.z,h.pr||.24);
  for(const h of P.hots){if(h.tag!==false){const sp=ptag(h.tn||h.n,h.ts);sp.position.set(h.x,(h.ty||.45),h.z);s.add(sp);P.tags.push({sp,h,sx:sp.scale.x,sy:sp.scale.y})}}
  return PXC[id]=P}
function enterPlace(id,fromWalk){const D=PLD[id];if(!D||PX.on)return;
  const fd=$('pfade');fd.classList.add('on');SND.whoosh&&SND.whoosh();
  setTimeout(()=>pready(()=>{const P=buildPlace(id);PX.on=true;PX.id=id;PX.P=P;PX.fromWalk=!!fromWalk;
    const st=D.start;Object.assign(PX,{x:st[0],z:st[1],a:st[2],v:0,want:0,go:null,hot:null,busy:null,t:0,petT:null,yaw:0,swim:0,mini:null,cyc:0,po:0,iw:1,cnOk:0});$('pquit').textContent=fromWalk?'산책 계속하기':'집으로 돌아가기';
    PX.camSave={near:cam.near,far:cam.far,zm:ZM};cam.near=.03;cam.far=60;cam.updateProjectionMatrix();ZM=1;
    document.body.classList.add('walking','placing');$('whud').hidden=true;$('phud').hidden=false;$('pname').textContent=D.n;closeAct&&WK.on&&closeAct();
    if(D.enter)D.enter(P);hudPlace();closePanel();drawPlace(0,true);
    $('phint').textContent=D.hint||'';T.sayT=0;
    setTimeout(()=>fd.classList.remove('on'),60);if(D.hello)setTimeout(()=>{if(PX.on&&PX.id===id)hush(D.hello())},500)}),320)}
function exitPlace(){if(!PX.on)return;cutEnd();const fd=$('pfade');fd.classList.add('on');closePanel();save();
  setTimeout(()=>{const D=PX.P.D;if(D.leave)D.leave(PX.P);PX.on=false;PX.mini=null;
    for(const f of PX.fx){PX.P.scene.remove(f.s);f.s.material.dispose()}PX.fx=[];try{gpuFree(PX.P.scene)}catch(e){console.error(e)}
    cam.near=PX.camSave.near;cam.far=PX.camSave.far;cam.updateProjectionMatrix();ZM=PX.camSave.zm;
    document.body.classList.remove('placing');$('phud').hidden=true;$('bub').classList.remove('on');
    if(PX.fromWalk&&WK.on){$('whud').hidden=false;camAim(1,true);leaveStop()}else{document.body.classList.remove('walking');ui()}
    setTimeout(()=>fd.classList.remove('on'),60)},320)}

// free the graphics memory held by a scene's geometry and textures, except what the room or the village also shows; the objects stay, and three.js uploads them again when they are next drawn
function gpuFree(root){const keep=new Set(),tex=(m,f)=>{for(const k in m){const v=m[k];if(v&&v.isTexture)f(v)}},mats=o=>Array.isArray(o.material)?o.material:o.material?[o.material]:[];
  const mark=o=>{if(o.geometry)keep.add(o.geometry);for(const m of mats(o))tex(m,v=>keep.add(v))};scene.traverse(mark);if(VW&&VW.scene)VW.scene.traverse(mark);
  const done=new Set(),free=x=>{if(!keep.has(x)&&!done.has(x)){done.add(x);x.dispose()}};
  root.traverse(o=>{if(o.geometry)free(o.geometry);for(const m of mats(o))tex(m,free)})}

/* --- moving about: tap the ground to walk there, tap something to go and use it --- */
const PRT=.13;   // the turtle's own radius, for bumping into things
// a tiny path finder: straight when clear, else through points around the obstacles (visibility graph + A*)
const pR=o=>o.r+PRT*size()+.02;
function segClear(ax,az,bx,bz){const vx=bx-ax,vz=bz-az,L2=vx*vx+vz*vz||1e-9;
  for(const o of PX.P.obs){const R=pR(o)-.012;let t=((o.x-ax)*vx+(o.z-az)*vz)/L2;t=Math.max(0,Math.min(1,t));const dx=ax+vx*t-o.x,dz=az+vz*t-o.z;if(dx*dx+dz*dz<R*R)return false}return true}
function padj(x,z){const B=PX.P.D.bounds;for(let k=0;k<4;k++){x=Math.max(B[0],Math.min(B[1],x));z=Math.max(B[2],Math.min(B[3],z));
  for(const o of PX.P.obs){const R=pR(o)+.006,dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz);if(d<R){if(d<1e-6){x+=R;continue}x=o.x+dx/d*R;z=o.z+dz/d*R}}}return[x,z]}
function pfree(x,z){const B=PX.P.D.bounds;if(x<B[0]||x>B[1]||z<B[2]||z>B[3])return false;for(const o of PX.P.obs){const R=pR(o);if((x-o.x)**2+(z-o.z)**2<R*R)return false}return true}
function pplan(tx,tz){const sx=PX.x,sz=PX.z;if(segClear(sx,sz,tx,tz))return[[tx,tz]];
  const N=[[sx,sz],[tx,tz]];for(const o of PX.P.obs){const R=pR(o)*1.15+.02;for(let i=0;i<8;i++){const a=i/8*6.283+.39,x=o.x+Math.cos(a)*R,z=o.z+Math.sin(a)*R;if(pfree(x,z))N.push([x,z])}}
  const n=N.length,g=new Float64Array(n).fill(1e9),prev=new Int32Array(n).fill(-1),done=new Uint8Array(n);g[0]=0;
  for(let it=0;it<n;it++){let u=-1,best=1e9;for(let i=0;i<n;i++)if(!done[i]&&g[i]<1e9){const f=g[i]+Math.hypot(N[i][0]-tx,N[i][1]-tz);if(f<best){best=f;u=i}}
    if(u<0||u===1)break;done[u]=1;
    for(let v=1;v<n;v++){if(done[v]||v===u)continue;const ng=g[u]+Math.hypot(N[u][0]-N[v][0],N[u][1]-N[v][1]);if(ng>=g[v])continue;if(!segClear(N[u][0],N[u][1],N[v][0],N[v][1]))continue;g[v]=ng;prev[v]=u}}
  if(prev[1]<0)return null;const path=[];for(let i=1;i!==0;i=prev[i])path.unshift(N[i]);return path}
function pwalkTo(x,z,hot){[x,z]=padj(x,z);PX.go={x,z,hot:hot||null,t:0,path:pplan(x,z)};if(!hot)closePanel()}
function pface(x,z){return Math.atan2(-(z-PX.z),x-PX.x)}
function pturn(a,dt,rate){let df=a-PX.a;df=Math.atan2(Math.sin(df),Math.cos(df));PX.a+=Math.sign(df)*Math.min(Math.abs(df),dt*rate);if(Math.abs(df)>.05)PX.turn=true;return Math.abs(df)}
function stepPlace(dt){if(ovOn())return;const P=PX.P,D=P.D,z=size();PX.t+=dt;PX.turn=false;PX.want=0;
  if(T.sayT>0)T.sayT-=dt;T.blink-=dt;if(T.blink<-.12)T.blink=2+Math.random()*3;
  PX.glT-=dt;if(PX.glT<=0){PX.glT=1.5+Math.random()*3;PX.gl=Math.random()<.5?(Math.random()-.5)*1:0}
  if(P.tick)P.tick(dt);
  const b=PX.busy;
  if(b){b.t+=dt;if(b.face!=null)pturn(b.face,dt,4);if(b.tick)b.tick(dt,b);if(b.mv)b.mv(b);if(b.t>=b.d){PX.busy=null;if(b.done)b.done();if(PX.hot)openPanel(PX.hot)}}
  else if(PX.go){const g=PX.go;g.t+=dt;let wp=g.path&&g.path.length>1?g.path[0]:null;if(wp&&Math.hypot(wp[0]-PX.x,wp[1]-PX.z)<.07){g.path.shift();wp=g.path.length>1?g.path[0]:null}
    if(g.t>2.5&&!(g.rp>0)){g.rp=1;g.path=pplan(g.x,g.z)}else if(g.rp>0)g.rp-=dt;
    const tx=wp?wp[0]:g.x,tz=wp?wp[1]:g.z;
    const dx=tx-PX.x,dz=tz-PX.z,d=Math.hypot(dx,dz),fin=Math.hypot(g.x-PX.x,g.z-PX.z);
    if(fin<.03||g.t>14){PX.go=null;if(g.hot){PX.hot=g.hot;const h=g.hot;PX.busy={t:0,d:.45,face:h.fa!=null?h.fa:pface(h.x,h.z)}}}
    else{const df=pturn(Math.atan2(-dz,dx),dt,5.5),sp=(PX.swim>.5?.3:.5)*z*(fin<.25?Math.max(.35,fin/.25):1);PX.want=sp*Math.max(0,Math.cos(df));}}
  PX.v+=(PX.want-PX.v)*Math.min(1,dt*(PX.want>PX.v?5:9));if(PX.v<.003)PX.v=0;
  const st=PX.v*dt;PX.x+=Math.cos(PX.a)*st;PX.z-=Math.sin(PX.a)*st;
  // keep inside the place and out of the furniture
  const B=D.bounds;if(!(b&&b.mv)){PX.x=Math.max(B[0],Math.min(B[1],PX.x));PX.z=Math.max(B[2],Math.min(B[3],PX.z));}
  if(!(b&&b.mv))for(const o of P.obs){const R=o.r+PRT*z,dx=PX.x-o.x,dz=PX.z-o.z,d=Math.hypot(dx,dz);if(d<R&&d>1e-6){PX.x=o.x+dx/d*R;PX.z=o.z+dz/d*R}}
  const w=P.water?P.water(PX.x,PX.z):0;PX.swim+=((w?1:0)-PX.swim)*Math.min(1,dt*3);
  PX.cyc+=dt*(PX.v>.03?gaitHz(PX.v,z)*(PX.swim>.5?.6:1):PX.turn?2.4:0);
  if(PX.mini)miniStep(dt);
  for(let i=PX.fx.length-1;i>=0;i--){const p=PX.fx[i];p.s.position.x+=p.vx*dt;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt;p.vy-=p.g*dt;p.l-=dt;if(p.fl!=null&&p.s.position.y<p.fl)p.l=0;p.s.material.opacity=Math.min(1,p.l*1.6)*(p.a||1);if(p.l<=0){P.scene.remove(p.s);p.s.material.dispose();PX.fx.splice(i,1)}}
  hudPlaceT=(hudPlaceT||0)+dt;if(hudPlaceT>.5){hudPlaceT=0;hudPlace();if(PX.hot&&!PX.busy&&!PX.go&&!$('pact').hidden&&!PX.mini)refreshPanel()}}
let hudPlaceT=0;
function pgroundY(x,z){const P=PX.P;return P.ground?P.ground(x,z):0}
function drawPlace(dt,snap){const P=PX.P,D=P.D,t=P.t,z=size(),b=PX.busy;
  t.o.scale.setScalar(z);const yo=animTurtle(t,PX.cyc,PX.v,PX.turn,dt||.016,b?b.an:'',b?b.t:tm,!b&&PX.v<.1?PX.gl:0);
  const gy=pgroundY(PX.x,PX.z),sw=PX.swim*(D.swimY||.05);
  t.o.position.set(PX.x,gy+yo-sw+(b&&b.y?b.y(b):0),PX.z);t.o.rotation.y=PX.a;
  t.eyes.forEach(e=>{e.scale.y=T.blink<0||(b&&b.an==='nap')?.12:1});
  if(CUT.on&&!(b&&b.cs))cutEnd();if(b&&b.cs)cutPose(P,dt||0);
  // camera: behind and above, turned by dragging (inside rooms only a little)
  const yl=D.yawLim==null?Math.PI:D.yawLim;PX.yaw=Math.max(-yl,Math.min(yl,PX.yaw));
  const yaw=(D.yaw||0)+PX.yaw,asp=stage.clientWidth/Math.max(1,stage.clientHeight),wide=asp>=1,pit0=(D.pitch||.8)-(wide?.12:0),dist0=(D.dist||2.2)*(wide?1.45:1+(1-asp)*.8)/Math.max(.6,Math.min(2.2,ZM));
  // arriving: first a wide look at the whole place, then down to the turtle (moving or tapping ends it early)
  if(PX.iw>0&&(PX.t>1.2||PX.v>.05||b||PX.go||!$('pact').hidden))PX.iw=Math.max(0,PX.iw-(dt||.016)/1.4);
  const iw=PX.iw*PX.iw*(3-2*PX.iw),inn=D.yawLim!=null,pit=pit0-(inn?.16:.3)*iw,dist=dist0*(1+(inn?.4:.7)*iw);
  // on a wide screen look a little ahead of the turtle, so more of the place shows; with the panel open, keep the turtle above it
  PX.po+=((!$('pact').hidden?(wide?.06:.2)*dist:(wide?-.17:-.2)*dist)-PX.po)*(snap?1:Math.min(1,(dt||.016)*3));
  const L=tmp.set(PX.x+Math.sin(yaw)*(PX.po-iw*(inn?.3:.75)),gy+.08+iw*.3,PX.z+Math.cos(yaw)*(PX.po-iw*(inn?.3:.75)));if(D.camClamp&&!iw){const c=D.camClamp;L.x=Math.max(c[0],Math.min(c[1],L.x));L.z=Math.max(c[2],Math.min(c[3],L.z))}
  const k=snap?1:Math.min(1,(dt||.016)*3.5);PX.look.lerp(L,k);
  PX.cp.set(PX.look.x+Math.sin(yaw)*Math.cos(pit)*dist,PX.look.y+Math.sin(pit)*dist,PX.look.z+Math.cos(yaw)*Math.cos(pit)*dist);
  (PX.cn||(PX.cn=V())).lerp(PX.cp,snap||!PX.cnOk?1:Math.min(1,(dt||.016)*4));PX.cnOk=1;
  // a cutscene's own shot is blended over the usual one
  CUT.k=snap?0:CUT.k+((CUT.on?1:0)-CUT.k)*Math.min(1,(dt||.016)*4.5);if(CUT.k<.002)CUT.k=0;
  if(CUT.k>0&&CUT.c){if(CUT.on&&b){CUT.c.ly=b.y?b.y(b):0;cutCam(z,b.t/b.d)}const e=CUT.k*CUT.k*(3-2*CUT.k);cam.position.copy(PX.cn).lerp(CUT.cc,e);cam.lookAt(CUT.v3.copy(PX.look).lerp(CUT.cl,e))}
  else{cam.position.copy(PX.cn);cam.lookAt(PX.look)}
  const dT=cam.position.distanceTo(t.o.position);for(const p of P.prox)if(!p.fix){p.m.position.x=p.h.x;p.m.position.z=p.h.z}
  const vw_=stage.clientWidth,vh_=Math.max(1,stage.clientHeight),tpx=vw_<600?25:30,tk=tpx/vh_*2*Math.tan(cam.fov*Math.PI/360);
  for(const g of P.tags){const d=Math.hypot(g.h.x-PX.x,g.h.z-PX.z),dc=cam.position.distanceTo(g.sp.position);g.sp.visible=g.h.on!==false&&!g.h.tagOff;g.sp.position.x=g.h.x;g.sp.position.z=g.h.z;
    const hh=tk*dc;g.sp.scale.set(hh*4,hh,1);
    const q=_tq.copy(g.sp.position);q.y+=.1;q.project(cam);const ex=Math.min(q.x+1,1-q.x)/2*vw_;
    g.sp.material.opacity=PX.hot===g.h&&!$('pact').hidden?0:Math.max(0,Math.min(1,(2.8-d)/.8))*Math.max(0,Math.min(1,(dc-dT+.35)/.35))*Math.max(0,Math.min(1,(.84-q.y)/.1))*Math.max(0,Math.min(1,(ex-tpx*1.5)/(tpx*.7)))*.95*(1-CUT.k)}
  (P.scene.userData.focus||(P.scene.userData.focus=V())).set(PX.x,gy+.14,PX.z);PLANTS.U.time.value=tm;if(P.draw)P.draw(dt||0);if(P.live)for(const f of P.live)f(dt||0);if(P.flies)pfliesDraw(P);{const sw=P.scene.userData.sway;if(sw)for(const w of sw){w.o.rotation.z=Math.sin(tm*1.1+w.ph)*.035*w.k;w.o.rotation.x=Math.sin(tm*.8+w.ph*1.7)*.025*w.k}}
  const bb=$('bub');if(T.sayT>0){const p=V();t.skull.getWorldPosition(p);p.y+=.12*z;p.project(cam);bb.style.left=((p.x+1)/2*stage.clientWidth).toFixed(0)+'px';bb.style.top=Math.max(70,(1-p.y)/2*stage.clientHeight).toFixed(0)+'px';bb.classList.add('on')}else bb.classList.remove('on');
  ren.render(P.scene,cam)}

/* ======================= cutscenes: when the turtle does something at a place, the camera moves in and the turtle acts it out with the things it uses ======================= */
const CUT={pts:[],bx:new THREE.Box3(),on:false,k:0,c:null,side:1,dk:1,cc:new THREE.Vector3(),cl:new THREE.Vector3(),q:new THREE.Quaternion(),q2:new THREE.Quaternion(),e:new THREE.Euler(0,0,0,'YXZ'),v:new THREE.Vector3(),v2:new THREE.Vector3(),v3:new THREE.Vector3(),ray:new THREE.Raycaster(),u0:null,zt:null};
/* --- the things it holds: small models, made once per place --- */
const CPROP={
  can(g){pcy(g,.05,.056,.1,'#4f9a8a',0,-.05,0);pcy(g,.052,.052,.012,'#3e7a6e',0,.04,0);pmk(g,new THREE.CylinderGeometry(.009,.014,.13,10),pm('#4f9a8a'),.085,.012,0,{rz:-.95});
    pmk(g,new THREE.CylinderGeometry(.026,.012,.022,14),pm('#3e7a6e'),.142,.052,0,{rz:-.95});pmk(g,new THREE.TorusGeometry(.04,.008,6,14,Math.PI),pm('#3e7a6e'),-.052,0,0,{rz:Math.PI/2});
    pmk(g,new THREE.CircleGeometry(.044,16),pm('#8fd2f0',.2),0,.041,0,{rx:-Math.PI/2,ns:true});g.userData.tip=[.152,.06,0];g.userData.grip=[-.094,0,0]},
  seeds(g,a){pbx(g,.05,.066,.012,'#fbf3dc',0,-.033,0);pbx(g,.051,.022,.013,a&&a.col||'#7fc85a',0,-.006,0);pbx(g,.051,.006,.013,'#c9b98a',0,.027,0);g.userData.tip=[0,.036,0];g.userData.grip=[0,-.036,0]},
  sack(g,a){const c=a&&a.col||'#b98a5a';psp(g,.05,c,0,-.012,0,{s:[1,1.15,.8]});pcy(g,.02,.03,.03,c,0,.038,0);pmk(g,new THREE.TorusGeometry(.021,.005,6,12),pm('#7a5636'),0,.04,0,{rx:Math.PI/2});
    pcy(g,.026,.02,.012,a&&a.in||'#5e4027',0,.066,0);g.userData.tip=[0,.08,0];g.userData.grip=[0,-.072,0]},
  basket(g){pmk(g,new THREE.CylinderGeometry(.075,.058,.06,16,1,true),pm('#c8925a',.9,{side:THREE.DoubleSide}),0,.03,0);pcy(g,.058,.058,.008,'#a87444',0,0,0);
    pmk(g,new THREE.TorusGeometry(.075,.007,6,18),pm('#a87444'),0,.06,0,{rx:Math.PI/2});pmk(g,new THREE.TorusGeometry(.07,.006,6,16,Math.PI),pm('#a87444'),0,.06,0)},
  trowel(g){pmk(g,new THREE.CylinderGeometry(.009,.009,.07,8),pm('#c8925a'),-.02,0,0,{rz:Math.PI/2});pmk(g,new THREE.SphereGeometry(.03,12,8),pm('#aeb6bd',.35,{metalness:.5}),.045,0,0,{s:[1.45,.22,.9]});
    pmk(g,new THREE.SphereGeometry(.02,10,8),pm('#5e4027'),.05,.008,0,{s:[1.2,.6,.9]}).name='load';g.userData.tip=[.06,.01,0];g.userData.grip=[-.058,0,0]},
  bucket(g,a){const c=a&&a.col||'#e8564a';pmk(g,new THREE.CylinderGeometry(.058,.042,.085,16,1,true),pm(c,.7,{side:THREE.DoubleSide}),0,0,0);pcy(g,.042,.042,.006,c,0,-.0425,0);
    pmk(g,new THREE.TorusGeometry(.058,.006,6,16),pm('#fffbef'),0,.0425,0,{rx:Math.PI/2});pmk(g,new THREE.TorusGeometry(.06,.004,6,16,Math.PI),pm('#fffbef'),0,.044,0,{ry:Math.PI/2});
    pmk(g,new THREE.CircleGeometry(.054,16),pm('#e8d29c',.95),0,.03,0,{rx:-Math.PI/2,ns:true}).name='load';g.userData.tip=[0,.05,0];g.userData.grip=[0,.106,0]},
  crop(g,a){const k=a&&a.k||'lettuce',c=a&&a.col||'#7fc85a';
    if(k==='carrot'){pcone(g,.022,.085,c,0,-.085,0,{rx:Math.PI});for(let i=0;i<4;i++)pcone(g,.009,.05,'#4a9a3a',Math.cos(i*1.6)*.01,0,Math.sin(i*1.6)*.01,{rz:Math.cos(i*1.6)*.35,rx:Math.sin(i*1.6)*.35},6)}
    else if(k==='berry'){psp(g,.03,c,0,-.03,0,{s:[1,1.15,1]});for(let i=0;i<5;i++)pcone(g,.008,.022,'#4a9a3a',Math.cos(i*1.26)*.013,-.006,Math.sin(i*1.26)*.013,{rz:-Math.cos(i*1.26)*1.2,rx:Math.sin(i*1.26)*1.2},5)}
    else if(k==='sun'){pcy(g,.034,.034,.012,'#6a4a2c',0,-.006,0,{rx:Math.PI/2});for(let i=0;i<12;i++){const t=i/12*6.283;pmk(g,new THREE.SphereGeometry(.014,8,6),pm(c),Math.cos(t)*.044,Math.sin(t)*.044,0,{s:[1.5,.7,.35],rz:t})}pcy(g,.005,.005,.07,'#4a9a3a',0,-.11,0)}
    else{for(let i=0;i<7;i++){const t=i/7*6.283,r=i?.022:0;psp(g,.026,i%2?c:'#9bd96f',Math.cos(t)*r,-.022+(i?0:.012),Math.sin(t)*r,{s:[1,.75,1]})}}},
  weed(g){for(let i=0;i<5;i++)pcone(g,.007,.06+i%2*.02,i%2?'#3e7a2e':'#5a9a3a',Math.cos(i*1.3)*.008,-.02,Math.sin(i*1.3)*.008,{rz:Math.cos(i*1.3)*.5,rx:Math.sin(i*1.3)*.5},5);psp(g,.014,'#6a4a2c',0,-.026,0)},
  pebble(g){psp(g,.022,'#dfe6ee',0,0,0,{s:[1.2,.7,1]}).material=pm('#dfe6ee',.15,{metalness:.3})},
  food(g,a){const k=a&&a.k||'bun';
    if(k==='cake'){pcy(g,.04,.04,.04,'#fff3e2',0,-.03,0);pcy(g,.041,.041,.012,'#f6a9b8',0,.008,0);psp(g,.014,'#e8394a',0,.03,0)}
    else if(k==='cro'){for(let i=-2;i<=2;i++)psp(g,.024-Math.abs(i)*.004,i%2?'#d9a05b':'#e7b46c',i*.02,-Math.abs(i)*.006,0,{s:[.8,1,1.2]})}
    else if(k==='lettuce'){for(let i=0;i<6;i++){const t=i/6*6.283;psp(g,.026,i%2?'#7fc85a':'#9bd96f',Math.cos(t)*.018,0,Math.sin(t)*.018,{s:[1,.7,1]})}}
    else if(k==='berry'){psp(g,.032,'#e8394a',0,0,0,{s:[1,1.15,1]});pcone(g,.016,.014,'#4a9a3a',0,.03,0,null,6)}
    else{psp(g,.04,'#d9a05b',0,0,0,{s:[1.15,.75,1]});psp(g,.03,'#f0cf8e',0,.012,0,{s:[1.2,.5,1.05]})}},
  bouquet(g){pcone(g,.036,.09,'#fbf3dc',0,-.09,0,{rx:Math.PI},10);pmk(g,new THREE.TorusGeometry(.016,.005,6,10),pm('#e8564a'),0,-.05,0,{rx:Math.PI/2});
    ['#ff8aa3','#ffcf2e','#c59af0','#ff6f59','#fffbef'].forEach((c,i)=>{const t=i/5*6.283,r=i<4?.022:0;psp(g,.02,c,Math.cos(t)*r,.012+(i<4?0:.012),Math.sin(t)*r);});for(let i=0;i<4;i++)pcone(g,.01,.03,'#4a9a3a',Math.cos(i*1.57+.8)*.034,-.012,Math.sin(i*1.57+.8)*.034,{rz:-Math.cos(i*1.57+.8)*.9,rx:Math.sin(i*1.57+.8)*.9},5);g.userData.grip=[0,-.094,0]},
  plate(g){pcy(g,.062,.045,.01,'#fffbef',0,0,0);pmk(g,new THREE.TorusGeometry(.06,.005,6,20),pm('#e8564a'),0,.011,0,{rx:Math.PI/2})},
  bowl(g){pmk(g,new THREE.CylinderGeometry(.062,.046,.036,18,1,true),pm('#6f9fd8',.6,{side:THREE.DoubleSide}),0,.018,0);pcy(g,.046,.046,.006,'#6f9fd8',0,0,0);pmk(g,new THREE.TorusGeometry(.062,.005,6,20),pm('#fffbef'),0,.036,0,{rx:Math.PI/2});pmk(g,new THREE.CircleGeometry(.057,18),pm('#8fd2f0',.15),0,.028,0,{rx:-Math.PI/2,ns:true})}
};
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
/* --- the scenes: d = length in seconds, goAt = when the result happens, cam = the shot, near = how far it may step up to lean on what is in front, f = the acting --- */
const cutIn2=(C,k)=>{const a=PX.a,s=C.side;return[Math.sin(a)*s*k,Math.cos(a)*s*k]};   // towards the turtle's middle line, from its camera side
const cutBed=C=>C.P.beds&&C.P.beds.find(b=>b.h===C.hot);
Object.assign(CUTS,{
  // sits up, lifts the watering can by its handle in one paw and tips it over the bed
  water:{d:4.2,goAt:3.3,near:.14,cam:{az:1.15,el:.26,dist:1.15,lf:.2},f(C){const j=C.hand,p=C.win(1.1,3.35,.45);C.rear(C.w,1);C.pit-=.22*p;C.head(-.75,C.side*.4,C.w*.85);
    const g=C.hold('can',j,C.w,{dir:[.7,.12+.1*p,.9],tilt:-.5*p+Math.sin(C.t*5)*.04*p,yaw:.28});C.hide(C.P.can);
    if(p>.5)C.after(()=>{C.once('s',()=>SND.splash(.4));const q=C.tip(g),[vx,vz]=C.fwdV(.4*C.z),[ix,iz]=cutIn2(C,.2*C.z),fl=pgroundY(q.x,q.z)+.04;
      C.emit('w',60,()=>C.fx('#9bdcff',q,vx+ix+(Math.random()-.5)*.1,-.05,vz+iz+(Math.random()-.5)*.1,{s:.036*C.z,g:1.9,l:.6,fl}))})}},
  // holds the can out under the stream from the barrel until it is full
  fill:{d:3.6,goAt:2.7,cam:{az:1.2,el:.24,dist:1.2,lf:.2},f(C){const j=C.hand,p=C.win(.8,2.8,.35),h=C.hot;C.rear(C.w,1);C.head(-.75,C.side*.4,C.w*.85);
    const g=C.hold('can',j,C.w,{dir:[.75,.05-.06*C.e(.9,2.7),.85],tilt:.12+Math.sin(C.t*13)*.03*p,yaw:.2});C.hide(C.P.can);
    if(p>.5&&h)C.after(()=>{C.once('s',()=>SND.splash(.5));const q=C.at(g,0,.05,0),dx=q.x-h.x,dz=q.z-h.z,dl=Math.hypot(dx,dz)||1,T=.3,s=new THREE.Vector3(h.x+dx/dl*Math.min(dl*.6,.24),q.y+.22*C.z,h.z+dz/dl*Math.min(dl*.6,.24));
      C.emit('w',40,()=>C.fx('#9bdcff',s,(q.x-s.x)/T+(Math.random()-.5)*.04,(q.y-s.y)/T+.95*T,(q.z-s.z)/T+(Math.random()-.5)*.04,{s:.034*C.z,g:1.9,l:T}));C.emit('b',5,()=>C.fx('b',q,(Math.random()-.5)*.2,.3,(Math.random()-.5)*.2,{s:.022*C.z,g:.8,l:.4}))})}},
  // laps from a bowl, then a happy sigh
  drink:{d:3.2,goAt:2.3,cam:{az:.8,el:.22,dist:1,lf:.2},f(C){const a=C.win(.25,2.35,.3),b=C.win(2.25,3.1,.25),lap=Math.max(0,Math.sin(C.t*11));C.put('bowl',.325,0,0,{solve:1});
    C.pit-=.04*a;C.head(-.26-lap*.07,0,a);C.r.head.position.x+=.014*a;C.mouth(1+lap*1.3*a);C.head(.32,0,b);if(b>.3)C.eyes(.25);
    if(a>.5)C.after(()=>{const q=C.at(C.r.head,.125,-.04,0);C.emit('d',7,()=>C.fx('#9bdcff',q,(Math.random()-.5)*.25,.25,(Math.random()-.5)*.25,{s:.02*C.z,g:2,l:.4}))});
    if(b>.5)C.after(()=>C.once('sp',()=>{const q=C.at(C.r.head,.06,.1,0);for(let i=0;i<4;i++)C.fx('s',q,(Math.random()-.5)*.3,.3+Math.random()*.2,(Math.random()-.5)*.3,{s:.05*C.z,g:.5,l:.8})}))}},
  // props itself up on the edge of the bed, scrabbles a hole, shakes the seeds in and pats the soil
  sow:{d:4.7,goAt:3.25,near:.4,cam:{mid:1,az:1.05,el:.36,dist:.9},f(C){const t=C.t,k=C.w,j=C.hand,o=1-j,a=C.win(.5,1.75,.25),b=C.win(1.7,3.35,.3),c=C.win(3.3,4.3,.25),s=Math.sin(t*21);
    C.pit+=.45*k;C.head(-.55,0,k);C.reach(0,.8,.1,.55,k);C.reach(1,.8,.1,.55,k);C.reach(0,.85,.12+s*.3,.45,a);C.reach(1,.85,.12-s*.3,.45,a);
    if(a>.5)C.after(()=>{const q=C.at(C.r.body,.27,-.03,0),[fx,fz]=C.fwdV(1);C.emit('so',16,()=>C.fx('#7a5636',q,-fx*.5+(Math.random()-.5)*.5,.55+Math.random()*.3,-fz*.5+(Math.random()-.5)*.5,{s:.026*C.z,g:2.6,l:.5,fl:q.y-.03}))});
    if(b>.02){const g=C.hold('seeds',j,b,{dir:[.85,.3,.45],tilt:-2*C.win(2.1,3.3,.3)+Math.sin(t*17)*.12,yaw:.3});C.head(-.5,C.side*.3,b);
      if(t>2.3&&t<3.15)C.after(()=>{C.once('pl',()=>SND.plop());const q=C.tip(g),[vx,vz]=C.fwdV(.35*C.z);C.emit('sd',14,()=>C.fx('#f0e2b2',q,vx+(Math.random()-.5)*.1,.05,vz+(Math.random()-.5)*.1,{s:.018*C.z,g:2.2,l:.55,fl:pgroundY(q.x,q.z)+.06}))})}
    C.reach(o,.85,.1+Math.max(0,Math.sin(t*15))*.4,.45,c);C.reach(j,.85,.1+Math.max(0,-Math.sin(t*15))*.4,.45,c)}},
  // paws up on the edge of the bed, bites the stalk and heaves; out it pops, and into the basket it goes
  harvest:{d:4.8,goAt:2.4,near:.4,cam:{mid:1,az:1,el:.32,dist:.95},f(C){const t=C.t,k=C.w,dn=C.win(.5,2.5,.3),hv=dn*C.sm(1,2.35,t)*(.55+.45*Math.abs(Math.sin(t*9))),up=C.win(2.4,3.5,.3),sd=C.win(3.4,4.55,.25),s=C.side,B=cutBed(C);
    C.put('basket',-.02,.31,0,{rad:.09});C.pit+=.45*k+.12*hv;C.fwd-=.02*hv;C.reach(0,.8,.1,.55,k);C.reach(1,.8,.1,.55,k);C.head(-.55+.2*hv,0,dn);C.r.head.position.x+=.02*dn;C.roll+=Math.sin(t*18)*.025*hv;
    if(B){B.crop.rotation.x=t<2.4?.28*dn+.34*hv:0;C.undo('lean',()=>{B.crop.rotation.x=0})}
    C.pit+=.25*up;C.y+=Math.sin(Math.PI*C.sm(2.4,2.85,t))*.03;C.head(.3,0,up);C.head(-.3,s*1.1,sd);
    const inM=C.e(2.4,2.5)*(1-C.e(3.98,4.04));const sun=C.arg&&C.arg.k==='sun';if(inM>.02)C.bite('crop',inM,sun?{rz:-1.5708,out:.155}:null);
    if(t>4.02){const g=C.put('crop',0,0,sun?.16:.075,{key:'cropB',on:'basket'});g.scale.multiplyScalar(.9);C.once('pl',()=>SND.plop())}
    if(t>2.4)C.after(()=>C.once('sp',()=>{const q=C.at(C.r.head,.14,0,0);for(let i=0;i<6;i++)C.fx(i%2?'s':'#7a5636',q,(Math.random()-.5)*.5,.4+Math.random()*.3,(Math.random()-.5)*.5,{s:(i%2?.05:.024)*C.z,g:i%2?.6:2.4,l:.7})}))}},
  // tugs the weed out and flings it aside
  weed:{d:3.7,goAt:2.2,near:.4,cam:{mid:1,az:1,el:.32,dist:.95},f(C){const t=C.t,k=C.w,dn=C.win(.5,2.3,.3),hv=dn*C.sm(.95,2.15,t)*(.55+.45*Math.abs(Math.sin(t*10))),up=C.win(2.2,3.4,.25),fl=C.sm(2.75,3,t),s=C.side,B=cutBed(C);
    C.pit+=.45*k+.12*hv;C.fwd-=.02*hv;C.reach(0,.8,.1,.55,k);C.reach(1,.8,.1,.55,k);C.head(-.55+.2*hv,0,dn);C.r.head.position.x+=.02*dn;C.roll+=Math.sin(t*18)*.025*hv;
    if(B&&B.wd){B.wd.rotation.x=t<2.2?.28*dn+.34*hv:0;C.undo('lean',()=>{B.wd.rotation.x=0})}
    C.pit+=.2*up;C.head(.25,s*(.5-1.6*fl),up);const inM=C.e(2.2,2.3)*(1-C.e(2.92,2.98));if(inM>.02)C.bite('weed',inM);
    if(t>2.94)C.after(()=>C.once('fl',()=>{const q=C.at(C.r.head,.14,-.02,0),[ix,iz]=cutIn2(C,.9);for(let i=0;i<7;i++)C.fx(i%2?'#3e7a2e':'#5a9a3a',q,ix+(Math.random()-.5)*.3,.5+Math.random()*.4,iz+(Math.random()-.5)*.3,{s:.035*C.z,g:2.2,l:.8})}))}},
  // shakes the sack out over the bed
  fert:{d:3.7,goAt:2.8,cam:{az:1.15,el:.28,dist:1.15,lf:.2},f(C){const j=C.hand,p=C.win(.9,2.95,.35);C.rear(C.w,1);C.pit-=.15*p;C.head(-.75,C.side*.4,C.w*.85);
    const g=C.hold('sack',j,C.w,{dir:[.7,.25,.9],tilt:-1.95*p+Math.sin(C.t*19)*.16*p,yaw:.5});
    if(p>.6)C.after(()=>{const q=C.tip(g),[vx,vz]=C.fwdV(.3*C.z),[ix,iz]=cutIn2(C,.18*C.z),fl=pgroundY(q.x,q.z)+.06;C.emit('p',26,()=>C.fx(Math.random()<.25?'#efe6d2':'#5e4027',q,vx+ix+(Math.random()-.5)*.2,0,vz+iz+(Math.random()-.5)*.2,{s:.024*C.z,g:2.2,l:.6,fl}))})}},
  // two trowels of compost into the sack beside it
  compost:{d:4.2,goAt:3.2,near:.2,cam:{az:1.15,el:.3,dist:1.2,lf:.16},f(C){const t=C.t,j=C.hand,act=C.win(.5,3,.3),ph=(t-.6)/1.15,k=(.5-.5*Math.cos(ph*6.283))*act,up=Math.sin(ph*6.283)>0;
    C.rear(C.w,.9);C.head(-.7,C.side*(.3+.4*k),C.w*.85);const sk=C.put('sack',.02,.37,.072,{key:'sackG',arg:{col:'#b98a5a',in:'#5e4027'},rad:.06});
    const g=C.hold('trowel',j,C.w,{dir:[.85,-.2+.5*k,.5],tilt:-.7+1.3*k,yaw:.25-.9*k}),ld=g.getObjectByName('load');if(ld)ld.visible=act>.5&&up;
    if(act>.5)C.after(()=>{const n=Math.floor(ph);if(ph-n>.5&&ph-n<.64&&n>=0&&n<2)C.once('t'+n,()=>{const q=C.tip(g),T=.42,p=sk.position;
      for(let i=0;i<6;i++)C.fx('#5e4027',q,(p.x-q.x)/T+(Math.random()-.5)*.08,(p.y+.06*C.z-q.y)/T+1.1*T,(p.z-q.z)/T+(Math.random()-.5)*.08,{s:.03*C.z,g:2.2,l:T});SND.plop()})})}},
  // the food on a plate in front of it: munches it down bite by bite
  munch:{d:3.9,goAt:3.05,cam:{az:.85,el:.24,dist:1.02,lf:.2},f(C){const t=C.t,eat=C.win(.6,3.15,.3),bt=Math.max(0,Math.sin(t*8.5))*eat,sh=1-.7*C.e(.9,3.05),b=C.win(3.05,3.8,.25),k=C.arg.k||'bun';
    C.put('plate',.33,0,0,{solve:1});if(t<3.1){const g=C.put('food',.33,0,(k==='lettuce'?.03:k==='berry'?.047:.04),{key:'foodG',solve:1});g.scale.multiplyScalar(sh);g.position.y-=(1-sh)*.028*C.z}
    C.pit-=.04*eat;C.head(-.24-.08*bt,0,eat);C.r.head.position.x+=.012*eat;C.mouth(1+1.3*bt);C.head(.3,0,b);if(b>.4)C.eyes(.25);
    if(eat>.5)C.after(()=>{const q=C.at(C.r.head,.125,-.04,0);C.emit('c',8,()=>C.fx('#e7c98a',q,(Math.random()-.5)*.3,.15,(Math.random()-.5)*.3,{s:.018*C.z,g:2.2,l:.5}));const n=Math.floor((t-.7)/.8);if(n>=0&&n<3)C.once('ch'+n,()=>SND.chomp&&SND.chomp())})}},
  // sits up and waves a paw
  wave:{d:2.9,goAt:2,cam:{az:.62,el:.2,dist:1,lf:.08,ly:.15},f(C){const s=C.side,j=C.hand,wv=C.win(.45,2.5,.25);C.rear(C.w);C.leg(j,1.4+Math.sin(C.t*11)*.32,.15,wv);C.roll+=Math.sin(C.t*5.5)*.03*wv;C.head(-.82,s*.35*wv,C.w*.85);
    if(wv>.6)C.after(()=>C.emit('h',1.6,()=>{const q=C.at(C.r.head,.05,.11,0);C.fx('h',q,(Math.random()-.5)*.15,.22,(Math.random()-.5)*.15,{s:.055*C.z,g:-.05,l:.9})}))}},
  // holds the bouquet out in one paw
  give:{d:3.8,goAt:2.75,cam:{two:1,az:1.42,el:.2,dist:.8,ly:.13},f(C){const j=C.hand,ex=C.win(1.1,3.3,.4),gone=C.e(2.7,2.8);C.rear(C.w,1);C.pit-=.12*ex;C.head(-.78,C.side*.25*(1-ex),C.w*.85);
    const g=C.hold('bouquet',j,C.w*(1-gone),{dir:[.5+.45*ex,.15+.1*ex,.8-.3*ex],tilt:-.35*ex,yaw:.2});
    if(gone>.1)C.after(()=>C.once('sp',()=>{const q=C.at(g,0,0,0);for(let i=0;i<7;i++)C.fx(i%2?'s':'h',q,(Math.random()-.5)*.4,.3+Math.random()*.3,(Math.random()-.5)*.4,{s:.055*C.z,g:.3,l:.9})}));if(gone>.5)C.eyes(.3)}},
  // warms its paws at the fire
  warm:{d:4,goAt:3,cam:{az:1.3,el:.2,dist:1.08,lf:.25,ly:.13},f(C){const t=C.t,rub=Math.sin(t*6)*.12;C.rear(C.w,.75);C.reach(0,.9,.3+rub,.45,C.w);C.reach(1,.9,.3-rub,.45,C.w);C.roll+=Math.sin(t*1.5)*.04*C.w;C.head(-.6,0,C.w*.85);if(C.win(.9,3.7,.3)>.4)C.eyes(.2);
    C.after(()=>{const q=C.at(C.r.body,.2,-.06,0);C.emit('e',5,()=>C.fx('#ffb04a',q,(Math.random()-.5)*.12,.16,(Math.random()-.5)*.12,{s:.02*C.z,g:-.12,l:1}))})}},
  // lies flat and dozes
  nap:{cam:{az:.8,el:.28,dist:1.02,lf:.05,ly:.07,orb:.5,push:.16},f(C){const k=C.w,t=C.t;for(let j=0;j<4;j++)C.leg(j,.55,j<2?.75:-.75,k);C.head(-.2,0,k);C.r.head.position.x+=.012*k;if(C.e(.25,.6)>.5&&t<C.d-.3)C.eyes(.1);
    if(t>.8&&t<C.d-.5)C.after(()=>C.emit('z',.95,()=>{const q=C.at(C.r.head,.08,.1,0);C.fx('z',q,(Math.random()-.5)*.06,.11,(Math.random()-.5)*.06,{s:.06*C.z,g:-.02,l:1.5})}))}},
  // hide and seek: paws up by its eyes, counting
  count:{cam:{az:.5,el:.16,dist:.82,lf:.1,ly:.07,orb:.2,push:.05},f(C){const k=C.w;C.leg(2,.55,-.75,k);C.leg(3,.55,-.75,k);C.reach(0,.8,.5,.25,k);C.reach(1,.8,.5,.25,k);C.head(-.2+Math.sin(C.t*5.9)*.06,0,k);if(k>.5)C.eyes(.1)}},
  // sits up and looks around: over its shoulder we see what it sees
  gaze:{d:3.3,goAt:2.6,cam:{az:2.5,el:.3,dist:1.2,lf:.3,ly:.17,orb:.25},f(C){C.rear(C.w,.62);C.head(-.42,Math.sin(C.t*1.7)*.5*C.w,C.w*.85)}},
  // eyes shut in the breeze
  breeze:{d:3.5,goAt:2.8,cam:{az:.7,el:.15,dist:1.02,ly:.14,orb:.4},f(C){const t=C.t;C.rear(C.w,.5);C.roll+=Math.sin(t*1.8)*.06*C.w;C.head(-.15,Math.sin(t*1.1)*.15,C.w*.85);if(C.win(.6,3.2,.3)>.4)C.eyes(.15);
    C.after(()=>C.emit('lf',4,()=>{const a=PX.a,q=new THREE.Vector3(PX.x-Math.sin(a)*.5+(Math.random()-.5)*.3,pgroundY(PX.x,PX.z)+.12+Math.random()*.3,PX.z-Math.cos(a)*.5+(Math.random()-.5)*.3);C.fx(Math.random()<.5?'#8cc463':'#e9c46a',q,Math.sin(a)*.55,.03,Math.cos(a)*.55,{s:.03*C.z,g:.08,l:1.6})}))}},
  // leans out to watch the fish
  peer:{d:3.3,goAt:2.6,cam:{az:2.3,el:.55,dist:1.2,lf:.3,ly:.04},f(C){const t=C.t,k=C.w;C.head(-.3+Math.sin(t*2)*.06,Math.sin(t*1.3)*.25,k);C.r.head.position.x+=.02*k;
    C.after(()=>C.emit('b',2.2,()=>{const [fx,fz]=C.fwdV((.36+Math.random()*.25)*C.z),a=PX.a,o=(Math.random()-.5)*.3;C.fx('b',new THREE.Vector3(PX.x+fx-Math.sin(a)*o,.02,PX.z+fz-Math.cos(a)*o),0,.05,0,{s:.04*C.z,g:0,l:.9})}))}},
  // a long sniff, then a blissful sigh
  sniff:{d:3.3,goAt:2.6,cam:{az:.9,el:.22,dist:.98,lf:.16,ly:.12},f(C){const t=C.t,a=C.win(.3,1.95,.3),b=C.win(1.85,3.1,.3);C.head(.08+Math.sin(t*24)*.035,0,a);C.r.head.position.x+=.014*a;if(C.e(.9,1.2)>.5)C.eyes(.15);
    C.rear(b,.42);C.roll+=Math.sin(t*3)*.05*b;C.head(.28,0,b);
    C.after(()=>C.emit('p',3,()=>{const q=C.at(C.r.head,.16,.02,0);C.fx(Math.random()<.4?'s':'#ffb7c8',q,(Math.random()-.5)*.12,.14,(Math.random()-.5)*.12,{s:.035*C.z,g:-.03,l:1.1})}))}},
  // the feed sack in one paw, handfuls thrown out over the water with the other
  toss:{d:4,goAt:3.2,cam:{az:1,el:.32,dist:1.3,lf:.36},f(C){const t=C.t,j=C.hand,o=1-j,act=C.win(.6,3.2,.3),th=(t-.8)/.78,n=Math.floor(th),p=th-n,thr=n>=0&&n<3?1:0;
    C.rear(C.w,.95);C.head(-.7,0,C.w*.85);C.hold('sack',j,C.w,{dir:[.4,0,.9],tilt:.1});
    C.leg(o,.25+1.15*Math.sin(Math.PI*Math.min(1,p*1.25))*thr,.15+1*C.sm(.42,.62,p)*thr,act);C.pit-=.1*C.sm(.42,.62,p)*(1-C.sm(.62,.9,p))*thr*act;
    if(thr)C.after(()=>{if(p>.56)C.once('t'+n,()=>{const q=C.at(C.r.legs[o],0,0,(o?1:-1)*.06),[vx,vz]=C.fwdV(1);for(let i=0;i<7;i++){const v=(.75+Math.random()*.5)*C.z;C.fx('#c98235',q,vx*v+(Math.random()-.5)*.25,.85+Math.random()*.3,vz*v+(Math.random()-.5)*.25,{s:.022*C.z,g:2.3,l:.85})}});
      if(p>.95||n>0&&p<.3)C.once('s'+(p>.95?n:n-1),()=>{const [fx,fz]=C.fwdV(.78*C.z),q=new THREE.Vector3(PX.x+fx,.03,PX.z+fz);SND.plop();for(let i=0;i<6;i++)C.fx(i%2?'b':'#bfe6ff',q,(Math.random()-.5)*.4,.35+Math.random()*.2,(Math.random()-.5)*.4,{s:.03*C.z,g:1.8,l:.5})})})}},
  // picks a little thing up in its mouth and shows it off
  pick:{d:2.7,goAt:1.45,cam:{az:.9,el:.26,dist:.95,lf:.12},f(C){const t=C.t,dn=C.win(.25,1.5,.25),up=C.win(1.4,2.5,.25);C.head(-.3,0,dn);C.r.head.position.x+=.016*dn;C.head(.3,0,up);const w=C.e(1.4,1.5)*(1-C.e(2.4,2.5));if(w>.02)C.bite('pebble',w,{out:.026});
    if(t>1.6)C.after(()=>C.once('sp',()=>{const q=C.at(C.r.head,.15,.02,0);for(let i=0;i<5;i++)C.fx('s',q,(Math.random()-.5)*.35,.3+Math.random()*.25,(Math.random()-.5)*.35,{s:.05*C.z,g:.5,l:.8})}))}},
  // nose down, tail up: sand flies out behind its paws
  dig:{d:3.5,goAt:2.9,cam:{az:1.25,el:.2,dist:1.02,lf:.08},f(C){const t=C.t,act=C.win(.3,2.95,.3),s=Math.sin(t*22),pk=C.win(2.9,3.4,.2);C.pit-=.12*act;C.roll+=Math.sin(t*11)*.04*act;C.leg(0,.3,.45+s*.6,act);C.leg(1,.3,.45-s*.6,act);C.head(-.2,0,act);C.head(.3,0,pk);
    if(act>.5)C.after(()=>{const [fx,fz]=C.fwdV(1),col=C.arg.col||'#e8d29c',q=C.at(C.r.body,.16,-.03,0);C.emit('sa',30,()=>C.fx(col,q,-fx*(.5+Math.random()*.5)+(Math.random()-.5)*.5,.6+Math.random()*.5,-fz*(.5+Math.random()*.5)+(Math.random()-.5)*.5,{s:.024*C.z,g:2.6,l:.6,fl:q.y-.03}))})}},
  // fills the bucket, tips it over where the castle will stand, pats it, and lifts it off
  castle:{d:4.8,goAt:3.4,near:.25,block:P=>P.castle?[[P.castle.position.x,P.castle.position.y+.08,P.castle.position.z,.16]]:[],cam:{mid:1,az:1.1,el:.3,dist:1},f(C){const t=C.t,j=C.hand,A=C.win(.3,1.8,.3),B=C.win(1.75,3.45,.25),E=C.win(3.4,4.55,.3),cp=C.P.castle,ar={col:'#3f8fd0'};
    C.rear(A,.8);if(A>.02){const sc=C.win(.6,1.65,.3),g=C.hold('bucket',j,A,{dir:[.35,.15-.5*sc,1],grip:[-.072,.06,0],yaw:-1.5708,tilt:Math.sin(t*15)*.06*sc,arg:ar});if(t>.75&&t<1.5)C.after(()=>{const q=C.tip(g);C.emit('sa',14,()=>C.fx('#e8d29c',q,(Math.random()-.5)*.3,.35,(Math.random()-.5)*.3,{s:.022*C.z,g:2.4,l:.5}))})}
    if(t>1.8&&t<4.15&&cp){const g=cutProp(C.P,'bucket',ar,'bkG');if(g.parent!==C.P.scene)C.P.scene.add(g);g.visible=true;const up=C.sm(3.4,4.1,t);g.scale.setScalar(1.15*(1-.5*C.sm(3.85,4.15,t)));g.position.set(cp.position.x,cp.position.y+.055+up*.32,cp.position.z);g.rotation.set(Math.PI,PX.a,up*.8)}
    const s=Math.sin(t*14);C.pit+=.25*B;C.head(-.4,0,B);C.reach(0,.9,-.1+Math.max(0,s)*.5,.3,B);C.reach(1,.9,-.1+Math.max(0,-s)*.5,.3,B);
    C.rear(E,.7);C.y+=Math.abs(Math.sin(t*9))*.012*E;if(E>.5)C.eyes(.3)}},
  // both paws on the trunk, push, push, until things fall out of the tree
  push:{d:3.4,goAt:2.5,near:.35,cam:{mid:1,az:1.35,el:.1,dist:1.1,ly:.22},f(C){const t=C.t,act=C.win(.6,2.6,.3),ph=Math.max(0,Math.sin(t*9)),h=C.hot;C.rear(C.w,1.1);C.reach(0,.9,.35,.3,C.w);C.reach(1,.9,.35,.3,C.w);C.fwd-=.016*(1-ph)*act;C.head(-.6,0,C.w*.85);
    if(act>.5){if(ph>.9)C.P.shake=1;if(h)C.after(()=>C.emit('lf',9,()=>C.fx(Math.random()<.5?'#5a9a3a':'#8cc463',new THREE.Vector3(h.x+(Math.random()-.5)*.9,.9+Math.random()*.5,h.z+(Math.random()-.5)*.9),(Math.random()-.5)*.2,-.25,(Math.random()-.5)*.2,{s:.04*C.z,g:.35,l:1.7})))}}},
  // turns its back to the trunk and rubs up and down
  scratch:{d:3.6,goAt:2.9,near:.35,cam:{az:1.35,el:.2,dist:1.1,ly:.13},f(C){const t=C.t,tn=C.w,rub=C.win(.9,2.9,.3);C.yaw=Math.PI*tn;C.pit+=.3*rub;C.y+=(.5+.5*Math.sin(t*9))*.02*rub;C.roll+=Math.sin(t*9)*.05*rub;C.head(.15,Math.sin(t*2)*.3,rub);if(rub>.5)C.eyes(.2)}},
  // rides and games: the camera just comes along
  // heading a ball back and forth with a friend: a little hop of the head each time the ball comes down on it
  ball:{cam:{two:1,az:1.42,dist:1},f(C){const p=Math.pow(Math.max(0,Math.cos(C.t/3.2*6.283)),8)*C.w;C.head(.14+.1*Math.sin(C.t*3.93)-.3*p,0,C.w);C.eyes(1-.5*p)}},
  // riding the playground things: the action itself says where the turtle is and how it leans; here it is only kept out of what it rides
  ride:{free:1,live:1,envR:3,cam:{az:1.35,el:.3,dist:1.9,lf:0,ly:.14,orb:.25,push:0,keep:1},f(C){const a=C.arg;if(a&&a.act)a.act(C,PX.busy)}},
  follow:{cam:{az:1.35,el:.3,dist:1.9,lf:0,ly:.14,orb:.25,push:0,keep:1}}
});

/* --- taps --- */
const pray=new THREE.Raycaster(),pndc=new THREE.Vector2();
function tapPlace(e){const P=PX.P,r=cv.getBoundingClientRect();pndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);pray.setFromCamera(pndc,cam);
  if(PX.mini)return;
  if(pray.intersectObject(P.t.o,true)[0]){if(PX.t-(PX.petT==null?-9:PX.petT)>1.5){PX.petT=PX.t;S.mood=cl(S.mood+.4);S.bond=cl(S.bond+.15)}say(['헤헤','좋아요!','여기 재밌어요'][Math.random()*3|0]);pfxAt('h',.2,2);SND.happy();return}
  let hit=pray.intersectObjects(P.prox.map(p=>p.m),false)[0]||null;if(!hit)for(const i of pray.intersectObjects(P.scene.children,true)){if(i.object.userData.proxy||i.object.userData.soft)continue;const o=i.object;if(o.isSprite)continue;let q=o,ok=true;while(q){if(q===P.t.o||(!q.visible&&!o.userData.proxy)){ok=false;break}q=q.parent}if(ok){hit=i;break}}
  if(hit){let o=hit.object;while(o&&!o.userData.hot)o=o.parent;const h=o&&o.userData.hot;
    if(h&&h.on===false){if(!PX.busy){PX.hot=null;pwalkTo(hit.point.x,hit.point.z)}return}
    if(h&&!PX.busy){if(h.st){const sa=padj(h.st[0],h.st[1]);if(PX.hot===h&&Math.hypot(sa[0]-PX.x,sa[1]-PX.z)<.08){openPanel(h);return}closePanel();PX.hot=null;pwalkTo(h.st[0],h.st[1],h);SND.boop();return}}
    if(!h){const p=hit.point;if(!PX.busy){PX.hot=null;pwalkTo(p.x,p.z)}return}}}
function pxDown(e){SND.wake();if(pinchLock||PT.size>1){PX.drag=null;return}try{cv.setPointerCapture(e.pointerId)}catch(_){}PX.drag={x:e.clientX,y:e.clientY,id:e.pointerId,m:0}}
function pxMove(e){const d=PX.drag;if(!d||d.id!==e.pointerId)return;if(!e.buttons){PX.drag=null;return}const dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;d.m+=Math.abs(dx)+Math.abs(dy);if(d.m>8)PX.yaw-=dx*.006}
function pxUp(e){const d=PX.drag;PX.drag=null;if(d&&d.id===e.pointerId&&d.m<8)tapPlace(e)}

/* --- a hot spot: something to tap, a spot to stand, what can be done there --- */
function pprox(P,h,x,y,z,r,fix){const m=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),pm('#ffffff'));m.visible=false;m.userData.proxy=true;m.userData.hot=h;m.position.set(x,y,z);P.scene.add(m);P.prox.push({m,h,fix:!!fix});return m}
function phot(P,o,meshes){const h=Object.assign({r:.3},o);for(const m of [].concat(meshes||[])){m.userData.hot=h;P.pick.push(m)}P.hots.push(h);return h}
// the floor itself (to walk on) is pickable too, with no hot spot
function pfloor(P,m){P.pick.push(m);return m}

/* --- the panel of things to do --- */
function openPanel(h){PX.hot=h;$('pact').hidden=false;$('phint').hidden=true;refreshPanel();SND.boop()}
function closePanel(){$('pact').hidden=true;$('pab').innerHTML='';PX.pabH='';PX.mini=null;$('pmini').hidden=true}
function refreshPanel(){const h=PX.hot;if(!h)return;$('pat').textContent=h.n;$('pad').textContent=h.desc?h.desc():'';
  const acts=h.acts?h.acts():[];PX.acts=acts;
  const html=acts.map((a,i)=>{const why=a.dis||'';return `<button class="wa${a.hi?' wl':''}" data-i="${i}"${why?' disabled title="'+why+'"':''}>${a.t}${a.sub?` <small>${a.sub}</small>`:''}</button>`}).join('')+
    `<button class="wa" data-x="1">닫기</button>`;
  if(html!==PX.pabH||!$('pab').firstChild){PX.pabH=html;$('pab').innerHTML=html}
  const w=acts.find(a=>a.dis&&a.why);$('pwhy').textContent=w?w.dis:''}
function runPAct(i){const a=PX.acts&&PX.acts[i];if(!a||a.dis||PX.busy)return;SND.boop();
  if(a.mini){$('pab').innerHTML='';PX.pabH='';startMini(a.mini);return}
  if(a.d){const cs=cutFor(a);let went=false;const fin=()=>{if(went)return;went=true;if(a.go)a.go();hudPlace();save()};
    PX.busy={t:0,d:cs&&cs.d||a.d,an:cs&&cs.f?'':a.an||'',face:a.face,tick:(dt,b)=>{if(a.tick)a.tick(dt,b);if(cs&&cs.goAt&&b.t>=cs.goAt)fin()},y:a.y,mv:a.mv,cs,done:fin};
    $('pab').innerHTML='';PX.pabH='';if(a.say)say(a.say);if(a.start&&a.start()===false){PX.busy=null;refreshPanel()}else if(cs)cutStart(cs,a)}
  else{if(a.say)say(a.say);if(a.go)a.go();hudPlace();save();refreshPanel()}}


/* --- a timing game: a marker sweeps a bar; stop it in the good part --- */
function startMini(m){PX.mini=Object.assign({t:0,p:0,dir:1,done:false},m);$('pmini').hidden=false;$('pml').textContent=m.label;$('pmgo').textContent=m.btn||'지금!';
  const z=$('pmzone');z.style.left=(m.zone[0]*100)+'%';z.style.width=((m.zone[1]-m.zone[0])*100)+'%';const g=$('pmbest');g.style.left=(m.best[0]*100)+'%';g.style.width=((m.best[1]-m.best[0])*100)+'%';
  $('pmbar').style.background=m.grad||'';miniStep(0)}
function miniStep(dt){const m=PX.mini;if(!m||m.done)return;m.t+=dt;
  if(m.once){m.p=Math.min(1,m.t/m.dur);if(m.p>=1){miniStop()}}else{m.p+=m.dir*dt/m.dur;if(m.p>1){m.p=2-m.p;m.dir=-1}if(m.p<0){m.p=-m.p;m.dir=1}}
  $('pmk').style.left=(m.p*100)+'%';if(m.onT)m.onT(m.p)}
function miniStop(){const m=PX.mini;if(!m||m.done)return;m.done=true;const p=m.p,q=p>=m.best[0]&&p<=m.best[1]?2:p>=m.zone[0]&&p<=m.zone[1]?1:0;
  setTimeout(()=>{if(PX.mini===m){PX.mini=null;$('pmini').hidden=true}m.end(q,p);hudPlace();save();if(PX.hot&&!PX.busy)refreshPanel()},350)}

/* --- little particles --- */
function pfx(kind,x,y,z,n,o){const P=PX.P;if(!P)return;o=o||{};const tex=kind==='h'?TEX.h:kind==='b'?TEX.b:kind==='s'?TEX.s:kind==='w'?TEX.w:ctex(kind);
  for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));const sc=(o.s||.06)*(.7+Math.random()*.6);s.scale.set(sc,sc,1);
    s.position.set(x+(Math.random()-.5)*(o.r||.1),y,z+(Math.random()-.5)*(o.r||.1));P.scene.add(s);
    PX.fx.push({s,vx:(Math.random()-.5)*(o.v1||.3),vy:(o.v0||.4)*(.6+Math.random()*.6),vz:(Math.random()-.5)*(o.v1||.3),g:o.g==null?.4:o.g,l:(o.l||1)*(.7+Math.random()*.5),a:o.a||1})}}
function pfxAt(kind,h,n,o){pfx(kind,PX.x,pgroundY(PX.x,PX.z)+h*size()*.2,PX.z,n,o)}
const mouthAt=(k)=>{const z=size();return[PX.x+Math.cos(PX.a)*.17*z*(k||1),PX.z-Math.sin(PX.a)*.17*z*(k||1)]};

/* --- head-up display --- */
function hudPlace(){if(!PX.on)return;$('pcoins').textContent=S.coins;const D=PX.P.D;$('pinv').innerHTML=D.inv?D.inv().filter(Boolean).map(s=>`<span>${s}</span>`).join(''):''}
$('pab').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.x){closePanel();PX.hot=null;return}runPAct(+b.dataset.i)});
$('pmgo').addEventListener('click',()=>miniStop());
$('pquit').addEventListener('click',()=>{PX.busy=null;PX.go=null;exitPlace()});
$('cskip').addEventListener('click',cutSkip);

const timeLeft=m=>{m=Math.max(1,Math.ceil(m));return m<60?`약 ${m}분`:`약 ${Math.floor(m/60)}시간${m%60?` ${m%60}분`:''}`};


/* --- dressing shared by the places: tufts and wild flowers on the grass, butterflies, rugs --- */
function pscatter(P,s,o){o=o||{};const A=o.area||[-3.4,3.4,-2.2,2.8],r=rng(o.seed||11),keep=o.keep||(()=>true),n=o.n||110,pts=[];
  for(let i=0;i<n*8&&pts.length<n;i++){const x=A[0]+r()*(A[1]-A[0]),z=A[2]+r()*(A[3]-A[2]);if(keep(x,z))pts.push([x,z])}
  if(!pts.length)return;
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),Sc=new THREE.Vector3(),Po=new THREE.Vector3();
  const put=(im,i,x,y,z,rx,ry,rz,sx,sy,sz)=>{E.set(rx,ry,rz);Q.setFromEuler(E);M.compose(Po.set(x,y,z),Q,Sc.set(sx,sy,sz));im.setMatrixAt(i,M)};
  const mk=(geo,cnt,rough,mat)=>{const im=new THREE.InstancedMesh(geo,mat||new THREE.MeshStandardMaterial({roughness:rough==null?.9:rough}),cnt);im.receiveShadow=true;im.castShadow=false;s.add(im);return im};
  const GC=['#4d9a40','#5aa84a','#3f8a38','#6ab552'].map(lc),blades=mk(ptuft(),pts.length*2,0,pleafM());let k=0;
  for(const [x,z] of pts){for(let j=0;j<2;j++){const a=r()*6.283,w=.8+r()*.7;put(blades,k,x+Math.cos(a)*.03*j,0,z+Math.sin(a)*.03*j,0,r()*6.283,0,w,w*(.7+r()*.8),w);blades.setColorAt(k,GC[(r()*4)|0]);k++}}
  blades.instanceColor.needsUpdate=true;
  // some of them carry a small wild flower
  const fl=pts.filter(([x,z])=>r()<(o.fl==null?.32:o.fl)&&(!o.flKeep||o.flKeep(x,z)));if(!fl.length)return;
  const FC=(o.cols||['#ffffff','#ffd23f','#ff9ab5','#c9a6ff','#ff8a4c']).map(lc),stem=mk(new THREE.CylinderGeometry(.004,.004,1,5),fl.length),head=mk(pdaisy(),fl.length,.6),eye=mk(new THREE.SphereGeometry(.009,6,5),fl.length,.7),SG=lc('#3f8a3a'),YE=lc('#ffd23f'),WH=lc('#fff6d8');
  fl.forEach(([x,z],i)=>{const h=.07+r()*.07,dx=(r()-.5)*.03,dz=(r()-.5)*.03,c=FC[(r()*FC.length)|0];put(stem,i,x+dx,h/2,z+dz,0,0,0,1,h,1);stem.setColorAt(i,SG);
    put(head,i,x+dx,h,z+dz,(r()-.5)*.5,r()*6,(r()-.5)*.5,1,1,1);head.setColorAt(i,c);put(eye,i,x+dx,h+.008,z+dz,0,0,0,1,1,1);eye.setColorAt(i,c.r>.9&&c.g>.6&&c.b<.3?WH:YE)});
  for(const im of [stem,head,eye])im.instanceColor.needsUpdate=true}
function pflies(P,s,list){P.flies=[];
  // a wing: a big front lobe and a small back one, hinged along the body
  const lobe=(r,x,z,sx)=>{const g=new THREE.CircleGeometry(r,12);g.scale(sx,1,1);g.rotateX(-Math.PI/2);g.translate(x,0,z);return g},W1=lobe(.034,.03,-.014,1),W2=lobe(.024,.022,.026,.9),D1=lobe(.012,.036,-.016,1);
  for(const [cx,cz,col,r,h] of list){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:lc(col),side:THREE.DoubleSide}),dm=new THREE.MeshBasicMaterial({color:lc('#ff8a4c'),side:THREE.DoubleSide}),a=new THREE.Group(),b=new THREE.Group();
    for(const w of [a,b]){w.add(new THREE.Mesh(W1,m),new THREE.Mesh(W2,m));const d=new THREE.Mesh(D1,dm);d.position.y=.001;w.add(d)}b.scale.x=-1;g.add(a,b);
    pmk(g,new THREE.CylinderGeometry(.005,.004,.06,5),'#3a2a20',0,0,0,{rx:Math.PI/2,ns:true});s.add(g);P.flies.push({g,a,b,cx,cz,r:r||.7,h:h||.32,ph:Math.random()*6.283,sp:.35+Math.random()*.25})}}
function pfliesDraw(P){for(const f of P.flies){const t=tm*f.sp+f.ph,x=f.cx+Math.cos(t)*f.r*(1+.3*Math.sin(t*2.3)),z=f.cz+Math.sin(t*1.3)*f.r*.7,y=f.h+Math.sin(t*3.1)*.07+Math.sin(tm*9+f.ph)*.012,p=f.g.position;
    const dx=x-p.x,dz=z-p.z;if(dx*dx+dz*dz>1e-9)f.g.rotation.y=Math.atan2(-dz,dx)-Math.PI/2;p.set(x,y,z);const w=.15+Math.abs(Math.sin(tm*14+f.ph))*1.15;f.a.rotation.z=w;f.b.rotation.z=-w}}
function prug(s,x,z,r,cols,sx){const t=ptex(256,256,(c,w,h)=>{const R=w/2;c.clearRect(0,0,w,h);[[1,cols[0]],[.86,cols[1]],[.74,cols[0]],[.5,cols[2]],[.38,cols[0]],[.16,cols[1]]].forEach(([k,col])=>{c.fillStyle=col;c.beginPath();c.arc(R,R,R*k,0,7);c.fill()});
    c.strokeStyle='rgba(60,40,20,.16)';c.lineWidth=2;for(let i=0;i<60;i++){const a=i/60*6.283;c.beginPath();c.moveTo(R+Math.cos(a)*R*.9,R+Math.sin(a)*R*.9);c.lineTo(R+Math.cos(a)*R,R+Math.sin(a)*R);c.stroke()}});
  return pmk(s,new THREE.CircleGeometry(r,40),new THREE.MeshStandardMaterial({map:t,roughness:1}),x,.004,z,{rx:-Math.PI/2,ns:true,s:[sx||1,1,1]})}
function pmat(s,x,z,w,d,c1,c2){pbx(s,w,.012,d,c1,x,0,z,{ns:true});const n=5;for(let i=0;i<n;i++)pbx(s,w*.86,.014,d*.07,c2,x,0,z-d*.36+i*d*.18,{ns:true})}
function pplanter(s,x,z,sc,col){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(sc||1);s.add(g);pcy(g,.11,.085,.18,col||'#c96f4a',0,0,0);pcy(g,.1,.1,.02,'#5e4027',0,.17,0);
  for(let i=0;i<7;i++){const a=i/7*6.283,l=.2+((i*5)%3)*.05;pmk(g,new THREE.SphereGeometry(.05,8,6),i%2?'#4f9a45':'#62ad52',Math.cos(a)*.07,.2+l*.45,Math.sin(a)*.07,{s:[.55,l/.05*.5,.3],rz:-Math.cos(a)*.55,rx:Math.sin(a)*.55})}return g}

/* ======================= 텃밭: a little farm ======================= */
const CROP={
  lettuce:{n:'상추',seed:3,min:30,food:'lettuce',k:2,col:'#7fc85a'},
  carrot:{n:'당근',seed:4,min:60,sell:6,k:3,col:'#f08a2c'},
  berry:{n:'딸기',seed:6,min:120,food:'berry',k:2,col:'#e8394a'},
  sun:{n:'해바라기',seed:8,min:240,sell:24,k:1,col:'#ffcf2e'}};
const WET_MS=8*36e5;   // one watering keeps the soil moist for 8 hours
function farm(){const G=pst('garden');
  if(!Array.isArray(G.plots)||G.plots.length!==6)G.plots=Array.from({length:6},()=>({c:null,g:0,wet:0,f:0,weed:0,t:0}));
  for(const p of G.plots){if(p.c&&!CROP[p.c])p.c=null;p.g=Math.max(0,Math.min(1,+p.g||0));p.wet=+p.wet||0;p.t=+p.t||0}
  G.seed=Object.assign({lettuce:0,carrot:0,berry:0,sun:0},G.seed||{});G.crop=Object.assign({carrot:0,sun:0},G.crop||{});
  for(const k in G.seed)G.seed[k]=Math.max(0,Math.floor(+G.seed[k]||0));for(const k in G.crop)G.crop[k]=Math.max(0,Math.floor(+G.crop[k]||0));
  G.fert=Math.max(0,Math.floor(+G.fert||0));G.can=Math.max(0,Math.min(3,Math.floor(+G.can||0)));return G}
// growth only while the soil is moist; fertiliser speeds it up, a weed slows it down. Nothing ever dies.
function farmTick(G){const now=nowM();
  for(const p of G.plots){if(!p.c){p.t=now;continue}const t0=p.t||now,dm=(now-t0)/6e4;if(dm<=0)continue;
    const wm=Math.max(0,Math.min(now,p.wet)-t0)/6e4;
    p.g=Math.min(1,p.g+wm*(p.f?1.5:1)*(p.weed?.6:1)/CROP[p.c].min);p.t=now;
    if(!p.weed&&p.g<1&&Math.random()<1-Math.exp(-dm/120))p.weed=1}}   // a new weed only slows what grows from now on
function farmNote(){const G=S.place&&S.place.garden;if(!G||!Array.isArray(G.plots))return '';farmTick(farm());const r=G.plots.filter(p=>p.c&&p.g>=1).length,d=G.plots.filter(p=>p.c&&p.g<1&&p.wet<nowM()).length;
  return r?` <small class="cnote">수확 ${r}</small>`:d?` <small class="cnote dry">물 필요 ${d}</small>`:''}
const stageOf=p=>!p.c?-1:p.g>=1?3:p.g<.03?0:p.g<.4?1:2;
function cropMesh(c,stg){const g=new THREE.Group(),C=CROP[c];
  if(stg===0){psp(g,.05,'#6a4a2c',0,.005,0,{s:[1,.35,1]});for(let i=0;i<3;i++)psp(g,.008,'#e9d8a6',(i-1)*.02,.02,(i%2)*.01);return g}
  const k=stg===1?.45:stg===2?.8:1;
  if(c==='lettuce'){const n=stg===1?3:stg===2?6:8;for(let i=0;i<n;i++){const a=i/n*6.283,r=.04*k;psp(g,.055*k,i%2?'#8fd168':'#74bf50',Math.cos(a)*r,.03*k,Math.sin(a)*r,{s:[1,.42,.7],ry:-a,rz:.5})}
    if(stg>=2)psp(g,.05*k,'#a6dc7e',0,.045*k,0,{s:[1,.8,1]})}
  else if(c==='carrot'){const n=stg===1?3:6;for(let i=0;i<n;i++){const a=i/n*6.283;pcone(g,.012,.16*k,'#5aa548',Math.cos(a)*.015,0,Math.sin(a)*.015,{rx:Math.sin(a)*.35,rz:-Math.cos(a)*.35},6)}
    if(stg===3)pcone(g,.035,.05,'#f08a2c',0,-.02,0,{rx:Math.PI},12)}
  else if(c==='berry'){const n=stg===1?3:6;for(let i=0;i<n;i++){const a=i/n*6.283+.3,r=.05*k;psp(g,.035*k,'#4f9a45',Math.cos(a)*r,.025*k,Math.sin(a)*r,{s:[1,.35,1]})}
    if(stg===2)for(let i=0;i<3;i++){const a=i*2.1;psp(g,.012,'#ffffff',Math.cos(a)*.035,.06,Math.sin(a)*.035)}
    if(stg===3)for(let i=0;i<5;i++){const a=i*1.26+.2;pcone(g,.016,.03,'#e8394a',Math.cos(a)*.05,.012,Math.sin(a)*.05,{rx:Math.PI},10)}}
  else if(c==='sun'){const h=stg===1?.08:stg===2?.26:.42;pcy(g,.008,.01,h,'#4f9a45',0,0,0);for(let i=0;i<Math.min(4,stg*2);i++){const y=h*(.3+i*.17);psp(g,.03,'#5aa548',(i%2?.03:-.03),y,0,{s:[1,.25,.6]})}
    if(stg===3){const f=new THREE.Group();f.position.set(.01,h,0);f.rotation.z=-.5;g.add(f);pcy(f,.045,.045,.012,'#6b4a2e',0,0,0,{},20);
      for(let i=0;i<12;i++){const a=i/12*6.283;psp(f,.022,'#ffcf2e',Math.cos(a)*.06,.008,Math.sin(a)*.06,{s:[1,.25,.5],ry:-a})}}}
  return g}
function weedMesh(){const g=new THREE.Group();for(let i=0;i<5;i++){const a=i*1.3;pcone(g,.008,.06+Math.random()*.03,'#3e7a2e',Math.cos(a)*.012,0,Math.sin(a)*.012,{rx:Math.sin(a)*.5,rz:Math.cos(a)*.5},5)}g.position.set(.12,0,-.08);return g}

PLD.garden={n:'텃밭',bounds:[-1.9,1.9,-1.4,1.35],start:[0,1.2,Math.PI/2],sky:['#7fbfeb','#eaf4ee'],dist:2.2,pitch:.9,
  hint:'밭이나 가게를 누르면 그쪽으로 가요. 화면을 끌면 둘러볼 수 있어요.',
  build(P,s){const G=farm();
    const gr=pfloor(P,pmk(s,new THREE.PlaneGeometry(30,30),new THREE.MeshStandardMaterial({map:ptx('grass'),roughness:.95}),0,0,0,{rx:-Math.PI/2,ns:true}));
    pmk(s,new THREE.PlaneGeometry(.7,2.6),new THREE.MeshStandardMaterial({map:ptx('path'),roughness:.95}),0,.002,.6,{rx:-Math.PI/2,ns:true});
    pmk(s,new THREE.PlaneGeometry(3.2,2.1),new THREE.MeshStandardMaterial({map:ptx('soil'),roughness:1,color:lc('#c9b59a')}),-.05,.001,-.25,{rx:-Math.PI/2,ns:true});
    // fence round the plot, gate at the front
    pfence(s,-2.05,-1.6,2.05,-1.6);pfence(s,-2.05,-1.6,-2.05,1.5);pfence(s,2.05,-1.6,2.05,1.5);pfence(s,-2.05,1.5,-.42,1.5);pfence(s,.42,1.5,2.05,1.5);
    for(let i=0;i<9;i++){pflower(s,-1.8+i*.45,-1.45,'#ffcf2e',.42+((i*7)%3)*.05);}
    for(let i=0;i<7;i++)ptree(s,-3.4+i*1.15,-2.9-(i%2)*.5,1.3+(i%3)*.25,i%2?'#4f9a45':'#5aa34c');
    ptree(s,-3.2,.6,1.4);ptree(s,3.2,-.4,1.5,'#5aa34c');ptree(s,3.4,1.4,1.2);ptree(s,-3.5,2.2,1.3,'#5aa34c');pbush(s,-2.5,1.7,1.4);pbush(s,2.6,1.9,1.3);
    psign(s,'할머니네 텃밭',-.62,1.56,0,'#2d6c33',.44);
    // six raised beds
    P.beds=[];const XS=[-.75,0,.75],ZS=[-.75,.25];
    for(let i=0;i<6;i++){const x=XS[i%3],z=ZS[i/3|0],b=new THREE.Group();b.position.set(x,0,z);s.add(b);
      for(const [w,d,bx_,bz_] of [[.56,.035,0,-.215],[.56,.035,0,.215],[.035,.43,-.262,0],[.035,.43,.262,0]])pbx(b,w,.075,d,pmt('plank',w>.1?1:.3,.3,{c:'#c08f5c'}),bx_,0,bz_);for(const cx_ of [-.265,.265])for(const cz_ of [-.218,.218])pbx(b,.05,.1,.05,'#8d6239',cx_,0,cz_);
      const soilM=new THREE.MeshStandardMaterial({map:ptx('soil'),roughness:1});const soil=pbx(b,.49,.06,.395,soilM,0,0,0);
      for(let r=0;r<3;r++)pbx(b,.47,.012,.03,soilM,0,.06,-.13+r*.13);
      const crop=new THREE.Group();crop.position.y=.066;b.add(crop);const wd=weedMesh();wd.position.y=.066;b.add(wd);
      const h=phot(P,{n:`${i+1}번 밭`,x,z,st:[x,z+.5],fa:Math.PI/2,ty:.42,ts:.7,
        desc:()=>bedDesc(G.plots[i]),acts:()=>bedActs(G,i)},[b]);
      P.beds.push({g:b,soilM,crop,wd,stg:-2,c:null,h});P.obs.push({x,z,r:.27})}
    // the stall: seeds, fertiliser, and a box for the money
    const stall=new THREE.Group();stall.position.set(1.55,0,-.4);s.add(stall);
    pbx(stall,.36,.42,.72,pmt('plank',1,1.4,{c:'#c9a06c',rot:Math.PI/2}),0,0,0);prb(stall,.46,.04,.82,.03,pmt('plank',1,.6,{c:'#8d6239'}),0,.42,0);
    for(const zz of [-.38,.38])for(const xx of [-.19,.19])pcy(stall,.018,.018,xx<0?.55:.42,'#8d6239',xx,.46,zz);
    const aw=pmk(stall,new THREE.BoxGeometry(.6,.025,.96),new THREE.MeshStandardMaterial({map:ptx('stripe'),roughness:.8}),0,.95,0,{rz:-.25});aw.castShadow=true;
    for(let i=0;i<9;i++)pmk(stall,new THREE.BoxGeometry(.012,.085,.085),i%2?'#fffbef':'#e8564a',-.295,.99,-.44+i*.11,{rx:Math.PI/4});
    const cols=['#7fc85a','#f08a2c','#e8394a','#ffcf2e','#b98a58'];for(let i=0;i<5;i++)pbx(stall,.07,.09,.05,cols[i],-.06,.46,-.26+i*.13,{rz:.15});
    pbx(stall,.1,.08,.1,'#6b4a2e',.02,.46,.33);
    // a crate of carrots beside it, and a tool shed behind the fence
    pbx(s,.28,.13,.2,pmt('plank',1,.5,{c:'#c08f5c'}),1.62,0,.22);for(let i=0;i<5;i++)pcone(s,.022,.1,'#f08a2c',1.52+i*.05,.1,.2+(i%2)*.05,{rz:.5,rx:Math.PI},8);P.obs.push({x:1.62,z:.22,r:.15});
    {const sh=new THREE.Group();sh.position.set(2.95,0,-1.95);sh.rotation.y=-.35;s.add(sh);pbx(sh,1.0,.75,.8,pmt('plank',1,2,{c:'#b98a58',rot:Math.PI/2}),0,0,0);proof(sh,1.0,.8,.75,.38,.1,pmt('shingle',3,1.6,{c:'#c2603f',r:.7,bump:.03}),pmt('plank',1,1,{c:'#b98a58',ds:true}));
      pbx(sh,.3,.5,.03,pmt('plank',1,1,{c:'#8d6239',rot:Math.PI/2}),-.15,0,.405);pwin(sh,.25,.3,.4,.22,.22,{});pbx(sh,.02,.5,.02,'#7a5232',.52,0,.42,{rz:.12});pbx(sh,.14,.02,.1,'#8a8a8a',.55,.5,.42)}
    const sg=psign(s,'씨앗 가게',1.2,-.95,-.4,'#b5543b',.36);
    phot(P,{n:'씨앗 가게',x:1.55,z:-.4,st:[1.05,-.4],fa:0,ty:.95,desc:()=>'필요한 만큼 가져가고 돈은 나무 상자에 넣어요.',acts:()=>stallActs(G)},[stall,sg]);P.obs.push({x:1.55,z:-.55,r:.3},{x:1.55,z:-.15,r:.3});
    // rain barrel and the watering can
    const bar=new THREE.Group();bar.position.set(-1.6,0,-.6);s.add(bar);pcy(bar,.19,.17,.42,pmt('plank',3,1,{c:'#7f9fba',rot:Math.PI/2}),0,0,0);for(const y of [.08,.32])pcy(bar,.195,.195,.03,'#3e5568',0,y,0);
    pmk(bar,new THREE.CircleGeometry(.17,20),pm('#7fb6d6',.15),0,.425,0,{rx:-Math.PI/2,ns:true});
    P.can=new THREE.Group();const cn=P.can;pcy(cn,.05,.055,.1,'#4f9a8a',0,0,0);pcy(cn,.008,.012,.13,'#4f9a8a',.07,.05,0,{rz:-.9});pmk(cn,new THREE.TorusGeometry(.04,.008,6,12,Math.PI),pm('#3e7a6e'),0,.12,0);
    cn.position.set(-1.3,0,-.85);s.add(cn);
    phot(P,{n:'빗물통',x:-1.6,z:-.6,st:[-1.14,-.34],ty:.7,desc:()=>`물뿌리개에 물을 담아요. 지금 ${G.can}/3`,acts:()=>barrelActs(G)},[bar,cn]);P.obs.push({x:-1.6,z:-.6,r:.22});
    // compost bin: one scoop of fertiliser a day
    const cb=new THREE.Group();cb.position.set(-1.6,0,.55);s.add(cb);
    for(let i=0;i<4;i++)pbx(cb,.42,.06,.03,'#9a6b40',0,.03+i*.08,-.2);for(let i=0;i<4;i++)pbx(cb,.42,.06,.03,'#9a6b40',0,.03+i*.08,.2);for(let i=0;i<4;i++)pbx(cb,.03,.06,.42,'#9a6b40',-.2,.03+i*.08,0);
    pbx(cb,.38,.2,.38,'#5e4027',0,0,0);
    phot(P,{n:'퇴비통',x:-1.6,z:.55,st:[-1.14,.74],ty:.62,desc:()=>'잘 삭은 퇴비는 비료가 돼요. 하루에 한 번 가져갈 수 있어요.',acts:()=>compostActs(G)},[cb]);P.obs.push({x:-1.6,z:.55,r:.25});
    // scarecrow
    const sc=new THREE.Group();sc.position.set(1.45,0,.85);s.add(sc);pcy(sc,.015,.015,.75,'#7a5232',0,0,0);pbx(sc,.5,.03,.03,'#7a5232',0,.55,0);pbx(sc,.2,.22,.1,'#d9573f',0,.42,0);
    psp(sc,.08,'#f1dcae',0,.75,0);pcy(sc,.13,.13,.012,pmt('thatch',2,2),0,.8,0);pcy(sc,.06,.07,.08,pmt('thatch',2,1),0,.8,0);for(const sx of [-1,1]){psp(sc,.01,'#2a1d14',sx*.03,.765,.074);for(let i=0;i<3;i++)pcone(sc,.008,.07,'#d8b25e',sx*.27,.535,(i-1)*.012,{rz:sx*(-1.57+(i-1)*.3)},5)}pbx(sc,.04,.008,.005,'#b5543b',0,.73,.078);pbx(sc,.06,.05,.004,'#f1c84a',.04,.46,.052,{rz:.2});P.obs.push({x:1.45,z:.85,r:.12});
    pscatter(P,s,{seed:21,keep:(x,z)=>!(x>-1.72&&x<1.62&&z>-1.36&&z<.86)&&!(Math.abs(x)<.42&&z>.6)&&Math.abs(Math.abs(x)-2.05)>.1&&Math.abs(z-1.5)>.09&&Math.abs(z+1.6)>.09});
    pflies(P,s,[[-.9,.2,'#fff3a8',.8,.42],[1.0,-.3,'#ffffff',.6,.5]]);
    P.tick=dt=>{P.ft=(P.ft||0)+dt;if(P.ft>1){P.ft=0;farmTick(G)}};
    P.draw=()=>{for(let i=0;i<6;i++)bedLook(P.beds[i],G.plots[i])};
    farmTick(G)},
  enter(P){const G=farm();farmTick(G);if(!G.met){G.met=1;G.seed.lettuce+=2;G.can=3;setTimeout(()=>note('할머니가 상추 씨앗 2봉지를 두고 가셨어요. 밭에 심어 보세요!'),600)}},
  inv(){const G=farm(),sd=Object.entries(G.seed).filter(([k,v])=>v>0).map(([k,v])=>`${CROP[k].n} 씨앗 ${v}`);
    return[`물뿌리개 ${G.can}/3`,G.fert?`비료 ${G.fert}`:'',...sd,G.crop.carrot?`당근 ${G.crop.carrot}`:'',G.crop.sun?`해바라기 ${G.crop.sun}`:'']},
  hello(){const G=farm(),r=G.plots.filter(p=>p.c&&p.g>=1).length;return r?`다 자란 작물이 ${r}개 있어요! 수확해 보세요.`:'텃밭에 왔어요. 씨앗을 심고 물을 주면 자라요.'}};
function bedLook(B,p){const stg=stageOf(p);if(stg!==B.stg||p.c!==B.c){B.stg=stg;B.c=p.c;B.crop.clear();if(p.c){const m=cropMesh(p.c,stg);B.crop.add(m)}}
  B.wd.visible=!!(p.c&&p.weed);const wet=p.c?Math.max(0,Math.min(1,(p.wet-nowM())/WET_MS)):0;B.soilM.color.setRGB(1-wet*.45,1-wet*.48,1-wet*.5);
  if(stg===3)B.crop.position.y=.066+Math.abs(Math.sin(tm*2+B.h.x*3))*.006;else B.crop.position.y=.066}
function bedDesc(p){if(!p.c)return '빈 밭이에요. 씨앗을 심어 주세요.';const C=CROP[p.c],now=nowM(),wet=p.wet>now;
  if(p.g>=1)return `${jo(C.n,'이','가')} 다 자랐어요! 수확할 수 있어요.`;
  const rate=(p.f?1.5:1)*(p.weed?.6:1),left=(1-p.g)*C.min/rate;
  return `${C.n} · ${Math.floor(p.g*100)}% 자람 · ${wet?`다 자라기까지 ${timeLeft(left)}`:'흙이 말라서 멈췄어요. 물을 주세요.'}${p.f?' · 비료 줌':''}${p.weed?' · 잡초가 났어요':''}`}
function bedActs(G,i){const p=G.plots[i],A=[];
  if(!p.c){const have=Object.keys(CROP).filter(k=>G.seed[k]>0);
    if(!have.length)A.push({t:'씨앗이 없어요',dis:'씨앗 가게에서 씨앗을 사 주세요.'});
    for(const k of have)A.push({t:`${CROP[k].n} 심기`,sub:`${G.seed[k]}봉지`,an:'dig',cs:'sow',csArg:{col:CROP[k].col},d:1.5,say:'쏙쏙!',go:()=>{if(p.c||G.seed[k]<=0)return;G.seed[k]--;Object.assign(p,{c:k,g:0,t:nowM(),f:0,weed:0});SND.plop();hush(`${jo(CROP[k].n,'을','를')} 심었어요. 물을 주면 자라요.`)}});
    return A}
  const C=CROP[p.c];
  if(p.g>=1)A.push({t:'수확하기',hi:1,an:'eat',cs:'harvest',csArg:{k:p.c,col:C.col},d:1.6,say:'영차!',go:()=>harvest(G,p)});
  else{const wet=p.wet-nowM()>WET_MS*.5;
    A.push({t:'물 주기',sub:`${G.can}/3`,dis:G.can<=0?'물뿌리개가 비었어요. 빗물통에서 채워 주세요.':wet?'흙이 아직 촉촉해요.':'',an:'nod',cs:'water',d:1.6,say:'쏴아~',go:()=>{if(G.can<=0)return;G.can--;p.wet=nowM()+WET_MS;farmTick(G);hush('물을 듬뿍 줬어요. 8시간 동안 촉촉해요.')}});
    if(!p.f)A.push({t:'비료 주기',sub:`${G.fert}봉지`,dis:G.fert<=0?'비료가 없어요. 가게에서 사거나 퇴비통에서 가져와요.':'',an:'dig',cs:'fert',csArg:{col:'#b98a5a',in:'#5e4027'},d:1.3,go:()=>{if(G.fert<=0)return;G.fert--;farmTick(G);p.f=1;pfxAt('#5e4027',.3,6,{g:1.4});hush('비료를 줬어요. 더 빨리 자라요.')}});
    if(p.weed)A.push({t:'잡초 뽑기',an:'eat',cs:'weed',d:1.3,say:'끙차!',go:()=>{farmTick(G);p.weed=0;pgain({mood:2,bond:.5});pfxAt('#3e7a2e',.3,5,{g:1.6});SND.squeak()}})}
  return A}
const P_=()=>PX.P;
function pour(P){const cn=P.can,z=size(),[mx,mz]=mouthAt(1.3);cn.position.set(mx,.12*z,mz);cn.rotation.set(0,PX.a,-.6);
  let n=0;const iv=setInterval(()=>{if(!PX.on||n++>9){clearInterval(iv);cn.position.set(-1.3,0,-.85);cn.rotation.set(0,0,0);return}const [x,zz]=mouthAt(2.1);pfx('#7cc8ff',x,.12,zz,3,{g:2,v0:.05,v1:.15,s:.035,l:.6})},140);SND.splash(.4)}
function harvest(G,p){const C=CROP[p.c];if(p.g<1)return;
  let msg;if(C.food){S.food[C.food]+=C.k;msg=`${C.n} ${C.k}개를 수확했어요! 집 먹이 칸에 넣었어요.`}
  else{G.crop[p.c]+=C.k;msg=`${C.n} ${C.k}개를 수확했어요! 씨앗 가게에서 팔 수 있어요.`}
  if(p.c==='sun'){G.seed.sun+=2;msg+=' 씨앗 2봉지도 얻었어요.'}
  Object.assign(p,{c:null,g:0,f:0,weed:0,wet:p.wet});pgain({mood:5,bond:1});SND.happy();pfxAt('s',1.2,6);reqHit('harvest');ui();note(msg)}
function stallActs(G){const A=[];
  for(const k in CROP){const C=CROP[k];A.push({t:`${C.n} 씨앗`,sub:`${C.seed}코인`,dis:S.coins<C.seed?'코인이 모자라요.':'',go:()=>{if(!ppay(C.seed))return;G.seed[k]++;hush(`${C.n} 씨앗을 한 봉지 샀어요.`)}})}
  A.push({t:'비료',sub:'4코인',dis:S.coins<4?'코인이 모자라요.':'',go:()=>{if(!ppay(4))return;G.fert++;hush('비료를 한 봉지 샀어요.')}});
  for(const k of ['carrot','sun'])if(G.crop[k]>0){const C=CROP[k],n=G.crop[k];A.push({t:`${C.n} 팔기 ×${n}`,sub:`+${n*C.sell}`,hi:1,go:()=>{G.crop[k]=0;pearn(n*C.sell,`${C.n} ${n}개를 팔아 코인 ${n*C.sell}개를 받았어요.`)}})}
  return A}
function barrelActs(G){return[{t:'물뿌리개 채우기',dis:G.can>=3?'벌써 가득 찼어요.':'',an:'nod',cs:'fill',d:1.2,go:()=>{G.can=3;hush('물뿌리개를 가득 채웠어요. 세 번 줄 수 있어요.')}},
  {t:'물 마시기',an:'eat',cs:'drink',d:1.4,say:'시원해!',go:()=>pgain({mood:1})}]}
function compostActs(G){const n=pday(G);return[{t:'퇴비 퍼 오기',dis:n.comp?'오늘은 벌써 가져왔어요. 내일 또 와요.':'',an:'dig',cs:'compost',d:1.6,go:()=>{n.comp=1;G.fert++;hush('퇴비를 한 봉지 가져왔어요. 비료로 쓸 수 있어요.')}}]}

/* ======================= the other places: shared bits ======================= */
function pwater(P,s,geo,x,y,z,deep,shal){const m=pwaterMat(deep,shal),me=pmk(s,geo,m,x,y,z,{rx:-Math.PI/2,ns:true});me.castShadow=false;me.receiveShadow=false;(P.wm||(P.wm=[])).push(m);return me}
function pwaterTick(P,dt){if(P.wm)for(const m of P.wm)m.uniforms.t.value+=dt}
function pgrass(P,s,w,d,col){const m=new THREE.MeshStandardMaterial({map:ptx('grass'),roughness:.95,color:lc(col||'#ffffff')});return pfloor(P,pmk(s,new THREE.PlaneGeometry(w||30,d||30),m,0,0,0,{rx:-Math.PI/2,ns:true}))}
function pnpc(s,x,z,ry,kind){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;s.add(g);
  const c=kind==='bear'?'#a8743f':kind==='bunny'?'#f4efe6':'#e8c26a';
  psp(g,.2,c,0,.24,0,{s:[1,1.1,.9]});psp(g,.14,c,0,.55,0);for(const sx of [-1,1]){psp(g,.06,c,sx*.19,.3,.07,{s:[.8,1.5,.8],rz:sx*.5});psp(g,.024,'#f7a8b0',sx*.085,.515,.112,{s:[1,.7,.4]})}psp(g,.1,'#fff4e2',0,.2,.15,{s:[1,1.1,.5]});
  for(const sx of [-1,1]){psp(g,.018,'#2a1d14',sx*.05,.58,.12);if(kind==='bunny')psp(g,.045,c,sx*.05,.78,-.01,{s:[.55,2.1,.5]});else psp(g,.05,c,sx*.1,.67,0)}
  psp(g,.03,kind==='bunny'?'#f39aa8':'#3a2a20',0,.53,.135);
  if(kind==='bear'){pcy(g,.09,.08,.1,'#ffffff',0,.64,0);psp(g,.11,'#ffffff',0,.78,0,{s:[1,.7,1]})}
  if(kind==='bunny')pbx(g,.3,.2,.02,'#7fc8a8',0,.12,.17);
  g.userData.bob=Math.random()*6;return g}
function pnpcBob(g){if(g)g.position.y=Math.abs(Math.sin(tm*1.6+g.userData.bob))*.012}
const pcapLeft=(st,k,cap)=>Math.max(0,cap-(pday(st)[k]||0));
const pcapHit=(st,k)=>{const n=pday(st);n[k]=(n[k]||0)+1};

/* ======================= 빵집 ======================= */
const BREAD=[{k:'bun',n:'소보로빵',c:3,h:15,m:3},{k:'cro',n:'크루아상',c:5,h:22,m:5},{k:'cake',n:'딸기 케이크',c:8,h:25,m:12,b:1}];
PLD.bakery={n:'빵집',bounds:[-1.45,1.45,-.5,1.05],start:[0,.95,Math.PI/2],sky:['#f3e3c8','#f7ecd9'],fog:'#f2e6d2',fogN:8,fogF:18,hi:1.2,si:1.6,dist:2,pitch:.78,yawLim:.55,
  hint:'진열대·곰 아저씨·화덕·창가를 눌러 보세요.',
  build(P,s){const st=pst('bakery');
    pfloor(P,pmk(s,new THREE.PlaneGeometry(3.6,6),pmt('check',6,10,{r:.42,bump:.005}),0,0,1.6,{rx:-Math.PI/2,ns:true}));
    pmk(s,new THREE.PlaneGeometry(40,40),pm('#c9b08a'),0,-.01,0,{rx:-Math.PI/2,ns:true});
    const wm=pmt('stucco',3,1.5,{c:'#f8ecd2',bump:.004});
    pbx(s,3.6,1.7,.08,wm,0,0,-1.42);pbx(s,.08,1.7,6,wm,-1.8,0,1.6);pbx(s,.08,1.7,6,wm,1.8,0,1.6);
    // shelves of loaves on the back wall
    psign(s,'거북 베이커리',-.3,-1.36,0,'#8a4a22',.6).position.y=1.0;
    // glass display counter
    const ct=new THREE.Group();ct.position.set(-.3,0,-.95);s.add(ct);pbx(ct,1.5,.3,.42,pmt('plank',2,1,{c:'#c9a06c',rot:Math.PI/2}),0,0,0);prb(ct,1.56,.035,.48,.02,pmt('plank',2,.5,{c:'#8d6239'}),0,.3,0);
    pmk(ct,new THREE.BoxGeometry(1.46,.22,.38),new THREE.MeshStandardMaterial({color:lc('#dff3f7'),roughness:.05,transparent:true,opacity:.28}),0,.44,0,{ns:true});
    for(let i=0;i<3;i++){const x=-.5+i*.5,b=BREAD[i];
      if(b.k==='bun')for(let j=0;j<3;j++)psp(ct,.055,'#d99a52',x-.1+j*.1,.37,0,{s:[1,.6,1]});
      if(b.k==='cro')for(let j=0;j<2;j++)pmk(ct,new THREE.TorusGeometry(.05,.026,8,14,Math.PI*1.3),pm('#e2a85a'),x-.07+j*.14,.37,0,{rx:-Math.PI/2,rz:.6});
      if(b.k==='cake'){pcy(ct,.09,.09,.08,'#fff6ec',x,.33,0);pcy(ct,.092,.092,.014,'#f4a6b4',x,.41,0);for(let j=0;j<4;j++)psp(ct,.016,'#e8394a',x+Math.cos(j*1.6)*.05,.43,Math.sin(j*1.6)*.05)}}
    phot(P,{n:'빵 진열대',x:-.3,z:-.95,st:[-.3,-.42],fa:Math.PI/2,ty:.85,desc:()=>'먹고 싶은 빵을 골라요. 그 자리에서 먹어요.',acts:()=>BREAD.map(b=>({t:`${b.n} 먹기`,sub:`${b.c}코인`,dis:S.coins<b.c?'코인이 모자라요.':S.hunger>95?'배가 불러요.':'',an:'eat',csArg:{k:b.k},d:2.4,say:'냠냠!',
      start:()=>ppay(b.c),go:()=>{pgain({hunger:b.h,mood:b.m,bond:b.b||0});hush(`${jo(b.n,'을','를')} 맛있게 먹었어요!`)}}))},[ct]);
    for(const x of [-.9,-.3,.3])P.obs.push({x,z:-.95,r:.24});
    // the baker, by the till
    P.bear=pnpc(s,.75,-1.1,0,'bear');pbx(s,.4,.34,.34,pmt('plank',1,1,{c:'#c9a06c',rot:Math.PI/2}),.75,0,-.8);prb(s,.44,.03,.38,.02,pmt('plank',1,.5,{c:'#8d6239'}),.75,.34,-.8);pbx(s,.16,.1,.12,'#6b6f78',.75,.34,-.8);
    phot(P,{n:'곰 아저씨',x:.75,z:-1.05,st:[.75,-.4],fa:Math.PI/2,ty:1.05,desc:()=>'빵집 주인 곰 아저씨예요. 화덕에서 빵 굽는 걸 도와줄 수 있어요.',acts:()=>{const n=pday(st);return[
      {t:'인사하기',an:'nod',d:1.5,say:'안녕하세요!',go:()=>{pgain({bond:.5});if(!n.roll){n.roll=1;pgain({hunger:8,mood:3});note('곰 아저씨가 갓 구운 모닝빵을 하나 주셨어요!')}else hush('곰 아저씨가 손을 흔들어요.')}},
      {t:'빵 굽기 돕기',sub:`오늘 ${pcapLeft(st,'bake',3)}번`,mini:{label:'빵이 노릇노릇해지면 꺼내요!',btn:'꺼내기!',once:true,dur:2.6,zone:[.55,.84],best:[.64,.74],grad:'linear-gradient(90deg,#f6e7c1,#ecc277 45%,#c98235 70%,#6b3a18)',
        end:q=>{const left=pcapLeft(st,'bake',3);if(q===2){if(left){pcapHit(st,'bake');pearn(4,'황금빛 빵이 나왔어요! 코인 4개를 받았어요.')}else note('황금빛 빵이 나왔어요! (오늘 보상은 다 받았어요)');pgain({mood:4});say('완벽해요!')}
          else if(q===1){if(left){pcapHit(st,'bake');pearn(2,'맛있게 구워졌어요. 코인 2개를 받았어요.')}else note('맛있게 구워졌어요.');pgain({mood:2})}
          else{note('앗, 조금 탔어요… 다시 해 봐요.');say('앗 뜨거!')}}}}]}},[P.bear]);pprox(P,P.hots[P.hots.length-1],.75,.22,-.8,.24);P.obs.push({x:.75,z:-.85,r:.24},{x:.75,z:-1.1,r:.2});
    // brick oven in the corner
    const ov=new THREE.Group();ov.position.set(1.35,0,-.9);s.add(ov);pbx(ov,.6,.5,.55,pmt('brick',2,2.4,{bump:.02}),0,0,0);pmk(ov,new THREE.SphereGeometry(.3,18,12),pmt('brick',3,2.4,{bump:.02}),0,.5,0,{s:[1,.75,.92]});pbx(ov,.64,.03,.59,'#8d8676',0,.5,0);pmk(ov,new THREE.TorusGeometry(.135,.022,8,14,Math.PI),'#6b4a3a',0,.18,.28);
    pmk(ov,new THREE.CircleGeometry(.13,20,0,Math.PI),pm('#2a1410'),0,.18,.278);P.glow=pmk(ov,new THREE.CircleGeometry(.1,16,0,Math.PI),new THREE.MeshBasicMaterial({color:0xff8a3a}),0,.19,.279);
    pcy(ov,.05,.05,.35,'#8a3f2c',.15,.75,0);
    phot(P,{n:'화덕',x:1.35,z:-.9,st:[1.05,-.4],fa:Math.atan2(.5,.3),ty:1.1,desc:()=>`장작불이 따뜻해요. 오늘 굽기 보상 ${pcapLeft(st,'bake',3)}번 남았어요.`,acts:()=>[{t:'불 쬐기',an:'nap',cs:'warm',d:3,say:'따뜻해…',go:()=>{pgain({mood:3});hush('화덕 앞이 따뜻해요.')}}]},[ov]);P.obs.push({x:1.35,z:-.9,r:.36});
    // window seat
    const ws=new THREE.Group();ws.position.set(-1.45,0,.45);s.add(ws);pbx(ws,.5,.2,.7,pmt('plank',1,.6,{c:'#b98a58'}),0,0,0);prb(ws,.47,.07,.67,.05,pm('#e88f7a',.95),0,.2,0);for(const dz of [-.2,.2])prb(ws,.14,.1,.2,.045,pm(dz<0?'#fff1c9':'#8fc4a8',.95),-.14,.25,dz,{rz:.5});
    {const vt=canvasTex(128,96,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#9fd2f2');g.addColorStop(.6,'#e4f3f6');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#8cc66f';x.beginPath();x.ellipse(30,h,60,30,0,0,7);x.fill();x.fillStyle='#74b45c';x.beginPath();x.ellipse(105,h+4,55,36,0,0,7);x.fill();x.fillStyle='#fff';for(const [cx,cy,r] of [[40,22,10],[54,20,13],[68,24,9]]){x.beginPath();x.arc(cx,cy,r,0,7);x.fill()}});vt.encoding=THREE.sRGBEncoding;
      pmk(s,new THREE.PlaneGeometry(.75,.55),new THREE.MeshBasicMaterial({map:vt}),-1.755,.75,.45,{ry:Math.PI/2,ns:true})}
    for(const [w,h,y,z] of [[.06,.6,.47,.45],[.8,.05,1.03,.45],[.8,.05,.47,.45]])pbx(s,.03,h===.6?.6:.05,h===.6?.06:.8,'#fffbef',-1.75,y,z);
    phot(P,{n:'창가 자리',x:-1.45,z:.45,st:[-1.0,.45],fa:Math.PI,ty:.7,desc:()=>'햇살이 드는 창가예요.',acts:()=>[{t:'창가에서 쉬기',an:'nap',d:3.5,say:'포근해…',go:()=>{pgain({mood:6});hush('창가에서 푹 쉬었어요.')}},{t:'창밖 구경',an:'look',d:2.6,go:()=>{pgain({mood:2});hush('밖에 새가 날아가요.')}}]},[ws]);P.obs.push({x:-1.45,z:.3,r:.24},{x:-1.45,z:.6,r:.24});
    // a little table
    pcy(s,.3,.3,.03,pmt('plank',2,2,{c:'#d3a878'}),.75,.42,.45,{},28);pcy(s,.03,.04,.42,'#8d6239',.75,0,.45);for(const dx of [-.42,.42]){pcy(s,.1,.11,.21,'#b98a58',.75+dx,0,.45);prb(s,.25,.06,.25,.11,pm('#e88f7a',.95),.75+dx,.2,.45)}P.obs.push({x:.75,z:.45,r:.32},{x:.33,z:.45,r:.13},{x:1.17,z:.45,r:.13});
    prug(s,-.35,.38,.6,['#f1dcc0','#d98f6a','#b8563f'],1.25);pmat(s,0,1.34,.62,.3,'#8a5a3a','#c79a6b');
    // a basket of baguettes, something on the table, the menu board, plants by the door
    pcy(s,.11,.09,.2,'#c8a06a',-1.28,0,-.95);for(let i=0;i<4;i++)pmk(s,new THREE.CylinderGeometry(.022,.022,.42,8),'#d99a52',-1.28+(i-1.5)*.04,.3,-.95+(i%2)*.04,{rz:(i-1.5)*.12,rx:(i%2-.5)*.2});P.obs.push({x:-1.28,z:-.95,r:.14});
    pcy(s,.1,.1,.012,'#fffbef',.75,.45,.45);pmk(s,new THREE.TorusGeometry(.04,.022,8,14,Math.PI*1.3),pm('#e2a85a'),.75,.48,.45,{rx:-Math.PI/2,rz:.6});
    pbx(s,.03,.52,.8,'#7a5232',1.745,.72,.15);pbx(s,.02,.44,.72,'#2f3b33',1.725,.76,.15);for(let i=0;i<4;i++)pbx(s,.006,.02,.2+((i*7)%3)*.12,'#e9efe6',1.712,1.08-i*.09,.15-((i*5)%3)*.05);
    pplanter(s,-1.56,1.28,1.15);pplanter(s,1.56,1.28,1.15,'#8fa3b0');
    P.tick=dt=>{P.stm=(P.stm||0)-dt;if(P.stm<=0){P.stm=.55;P.stk=!P.stk;if(P.stk)pfx('#ffffff',1.5,1.15,-.9,1,{g:-.05,v0:.14,v1:.05,s:.1,l:1.9,r:.03,a:.35});else pfx('#ffffff',-.3+(Math.random()-.5)*.9,.5,-.95,1,{g:-.03,v0:.07,v1:.03,s:.06,l:1.4,r:.02,a:.22})}};
    const lamp=new THREE.PointLight(0xffc27a,.6,3.5);lamp.position.set(1.2,.6,-.6);s.add(lamp);
    P.draw=()=>{pnpcBob(P.bear);lamp.intensity=.6+Math.sin(tm*7)*.08+Math.sin(tm*3.1)*.07;P.glow.material.color.setRGB(1,.45+Math.sin(tm*7)*.08+Math.sin(tm*3.1)*.06,.15)}},
  inv(){return[]},hello:()=>'빵집에 들어왔어요. 고소한 냄새가 나요!'};

/* ======================= 꽃집 ======================= */
const FLW=['#ff7aa2','#ffd23f','#b28cff','#ff8a4c','#ffffff'];
PLD.flower={n:'꽃집',bounds:[-1.4,1.4,-.55,1.05],start:[0,.95,Math.PI/2],sky:['#e9f3e6','#f6faf2'],fog:'#eef6ea',fogN:8,fogF:18,hi:1.15,si:1.7,dist:2,pitch:.8,yawLim:.55,
  hint:'꽃 양동이·시든 화분·토끼 언니를 눌러 보세요.',
  build(P,s){const st=pst('flower');
    pfloor(P,pmk(s,new THREE.PlaneGeometry(3.6,6),pmt('plank',5,6,{c:'#e2bd8c',r:.62,bump:.008}),0,0,1.6,{rx:-Math.PI/2,ns:true}));
    pmk(s,new THREE.PlaneGeometry(40,40),pm('#a9c48d'),0,-.01,0,{rx:-Math.PI/2,ns:true});
    const wm=pmt('stucco',3,1.5,{c:'#eaf4e2',bump:.004});pbx(s,3.6,1.7,.08,wm,0,0,-1.42);pbx(s,.08,1.7,6,wm,-1.8,0,1.6);pbx(s,.08,1.7,6,wm,1.8,0,1.6);
    for(let i=0;i<4;i++)pwin(s,-1.2+i*.8,.5,-1.385,.66,.9,{glass:'#d2ecf5',frame:'#ffffff'});
    for(let i=0;i<7;i++){const x=-1.6+i*.52;pcy(s,.06,.05,.12,'#c96f4a',x,1.18,-1.33);psp(s,.09,'#5aa54b',x,1.36,-1.33);pcy(s,.006,.006,.36,'#5aa54b',x+.04,.85,-1.36)}
    psign(s,'토끼 꽃집',.0,-1.36,0,'#3f8a3c',.5).position.y=1.45;
    // buckets of flowers along the back
    const bk=new THREE.Group();s.add(bk);for(let i=0;i<5;i++){const x=-.9+i*.45;pcy(bk,.11,.09,.2,'#8fa3b0',x,0,-.95);for(let j=0;j<7;j++){const a=j*.9,r=.05;const f=pflower(bk,x+Math.cos(a)*r,-.95+Math.sin(a)*r,FLW[i],.32+(j%3)*.04);f.scale.setScalar(1.3)}}
    phot(P,{n:'꽃 양동이',x:0,z:-.95,st:[0,-.4],fa:Math.PI/2,ty:.75,desc:()=>'알록달록 꽃이 가득해요.',acts:()=>{const F=pst('friend');return[
      {t:'향기 맡기',an:'sniff',d:2.2,say:'음~ 좋은 냄새',go:()=>{pgain({mood:3});hush(['장미 향이 달콤해요.','프리지어 향이 상큼해요.','라벤더 향에 마음이 편해져요.'][Math.random()*3|0])}},
      {t:'꽃다발 사기',sub:'6코인',dis:S.coins<6?'코인이 모자라요.':'',go:()=>{if(!ppay(6))return;F.bq=(+F.bq||0)+1;note('꽃다발을 샀어요. 페더스의 집에 가져가 선물해요!')}}]}},[bk]);
    for(let i=0;i<5;i++)P.obs.push({x:-.9+i*.45,z:-.95,r:.13});
    // the florist and her counter
    P.bun=pnpc(s,1.35,-.25,-Math.PI/2,'bunny');pbx(s,.36,.36,.8,pmt('plank',1,1.4,{c:'#c9a06c',rot:Math.PI/2}),1.0,0,-.25);prb(s,.42,.035,.86,.02,pmt('plank',1,.6,{c:'#8d6239'}),1.0,.36,-.25);pflower(s,1.0,-.5,'#ff7aa2',.5);
    phot(P,{n:'토끼 언니',x:1.0,z:-.25,st:[.6,-.25],fa:0,ty:1.0,desc:()=>'꽃집 주인 토끼 언니예요. 텃밭 씨앗도 팔아요.',acts:()=>[
      {t:'인사하기',an:'nod',d:1.5,say:'안녕하세요!',go:()=>{pgain({bond:.5,mood:1});hush('토끼 언니가 꽃잎을 하나 꽂아 줬어요.')}},
      {t:'해바라기 씨앗',sub:'8코인',dis:S.coins<8?'코인이 모자라요.':'',go:()=>{if(!ppay(8))return;farm().seed.sun++;hush('해바라기 씨앗을 샀어요. 텃밭에 심어요!')}},
      {t:'딸기 씨앗',sub:'6코인',dis:S.coins<6?'코인이 모자라요.':'',go:()=>{if(!ppay(6))return;farm().seed.berry++;hush('딸기 씨앗을 샀어요. 텃밭에 심어요!')}}]},[P.bun]);pprox(P,P.hots[P.hots.length-1],1.0,.2,-.25,.32);P.obs.push({x:1.0,z:-.45,r:.22},{x:1.0,z:-.05,r:.22},{x:1.35,z:-.25,r:.2});
    // three thirsty pots by the left wall
    P.pots=[];for(let i=0;i<3;i++){const z=-.45+i*.5,g=new THREE.Group();g.position.set(-1.3,0,z);s.add(g);pcy(g,.1,.075,.16,'#c96f4a',0,0,0);pcy(g,.095,.095,.02,'#6a4a2c',0,.15,0);
      const stem=new THREE.Group();stem.position.y=.16;g.add(stem);pcy(stem,.007,.007,.22,'#4f8a3a',0,0,0);const hd=new THREE.Group();hd.position.y=.22;stem.add(hd);
      for(let k=0;k<6;k++){const a=k/6*6.283;psp(hd,.03,FLW[(i+1)%5],Math.cos(a)*.035,0,Math.sin(a)*.035,{s:[1,.45,1]})}psp(hd,.022,'#ffd23f',0,.01,0);
      const h=phot(P,{n:'시든 화분',tn:'화분',x:-1.3,z,st:[-.95,z],fa:Math.PI,ty:.55,ts:.8,desc:()=>pday(st)['p'+i]?'물을 먹고 싱싱해졌어요.':'잎이 축 처졌어요. 물을 주면 살아나요.',
        acts:()=>pday(st)['p'+i]?[{t:'꽃 구경',an:'look',d:2,go:()=>pgain({mood:1})}]:[{t:'물 주기',an:'nod',cs:'water',d:1.8,say:'영차!',go:()=>{pday(st)['p'+i]=1;pearn(2,'화분이 살아났어요! 토끼 언니가 코인 2개를 줬어요.');pgain({mood:2})}}]},[g]);
      P.pots.push({stem,h,i});P.obs.push({x:-1.3,z,r:.13})}
    prug(s,-.1,.35,.58,['#eef4e4','#8fc48a','#f2a9bb'],1.3);pmat(s,0,1.34,.62,.3,'#5f8f4a','#a9d08f');
    pplanter(s,1.56,1.28,1.25,'#8fa3b0');pplanter(s,-1.56,1.28,1.1);
    // seedling crates by the counter
    for(const [x,z] of [[1.3,.55],[1.3,.85]]){pbx(s,.34,.1,.24,'#b98a58',x,0,z);for(let i=0;i<6;i++)psp(s,.035,i%2?'#62ad52':'#4f9a45',x-.11+(i%3)*.11,.12,z-.05+((i/3)|0)*.1,{s:[1,.7,1]})}P.obs.push({x:1.3,z:.7,r:.24});
    P.tick=dt=>{P.ptl=(P.ptl||0)-dt;if(P.ptl<=0){P.ptl=1.1+Math.random();pfx(FLW[Math.random()*4|0],(Math.random()-.5)*2.2,1.25,-.9+Math.random()*1.4,1,{g:.25,v0:.001,v1:.14,s:.028,l:2.9,r:.3,a:.9})}};
    P.draw=()=>{pnpcBob(P.bun);const n=pday(st);for(const p of P.pots){const ok=!!n['p'+p.i];p.h.n=ok?'싱싱한 화분':'시든 화분';p.stem.rotation.z+=((ok?0:1.1)-p.stem.rotation.z)*.05}}},
  inv(){const F=pst('friend');return[F.bq?`꽃다발 ${F.bq}`:'']},hello:()=>'꽃집이에요. 꽃향기가 가득해요!'};

/* ======================= 연못 ======================= */
const inPond=(x,z)=>(x/1.25)**2+((z+.35)/.78)**2<1;
PLD.pond={n:'연못',bounds:[-1.95,1.95,-1.5,1.35],start:[0,1.2,Math.PI/2],sky:['#86c3ea','#e8f4f2'],dist:2.3,pitch:.9,swimY:.05,
  hint:'물을 누르면 헤엄쳐요. 바위에서는 물수제비를 떠요.',
  build(P,s){const st=pst('pond');pgrass(P,s);
    pmk(s,new THREE.CircleGeometry(1,48),pm('#d9c7a0',.95),0,.002,-.35,{rx:-Math.PI/2,s:[1.48,1.0,1],ns:true});
    const bed=pmk(s,new THREE.CircleGeometry(1,48),pm('#4a6f5c'),0,-.03,-.35,{rx:-Math.PI/2,s:[1.27,.8,1],ns:true});
    pfloor(P,pwater(P,s,new THREE.CircleGeometry(1,48),0,.006,-.35)).scale.set(1.27,.8,1);
    const onDeck=(x,z)=>Math.abs(x-.55)<.25&&Math.abs(z-.52)<.2;P.water=(x,z)=>!onDeck(x,z)&&inPond(x,z);const onRock=(x,z)=>Math.hypot(x+.3,(z-.68)/.7)<.24;P.ground=(x,z)=>onDeck(x,z)?.07:onRock(x,z)?.055:inPond(x,z)?-.02:0;
    for(let i=0;i<22;i++){const a=i/22*6.283,x=Math.cos(a)*1.33,z=-.35+Math.sin(a)*.86;if(Math.hypot(x-.55,z-.52)<.42||Math.hypot(x+.3,z-.6)<.34)continue;pstone(s,x,z,.9+Math.random()*.6,i%3?'#a9a296':'#8f897d')}
    for(const [x,z] of [[-1.45,-.95],[-1.2,.35],[1.35,-1.0],[1.5,.25]])preed(s,x,z);
    for(let i=0;i<6;i++)ptree(s,-3.4+i*1.35,-2.6-(i%2)*.6,1.3+(i%3)*.3,i%2?'#4f9a45':'#5aa34c');ptree(s,-3,1.4,1.3);ptree(s,3.1,1.2,1.4,'#5aa34c');pbush(s,2.4,-.6,1.3);pbush(s,-2.5,-.3,1.3);
    // koi
    P.koi=[];for(let i=0;i<3;i++){const f=new THREE.Group();psp(f,.05,i===1?'#ffffff':'#ff7b3a',0,0,0,{s:[1.6,.55,.7]});pcone(f,.035,.06,i===1?'#ff7b3a':'#ffffff',-.09,-.03,0,{rz:Math.PI/2},6);if(i===1)psp(f,.025,'#ff7b3a',.02,.02,0);
      f.position.y=-.015;s.add(f);P.koi.push({f,a:i*2.1,r:.45+i*.18,sp:.35+i*.08,tx:null,tz:null})}
    // feeding deck
    const dk=new THREE.Group();dk.position.set(.55,0,.52);s.add(dk);pbx(dk,.5,.05,.4,pmt('plank',1,1.2,{c:'#c08a55'}),0,.02,0);for(const [x,z] of [[-.22,-.17],[.22,-.17],[-.22,.17],[.22,.17]])pcy(dk,.02,.02,.08,'#7a5232',x,-.03,z);
    pcy(dk,.05,.05,.06,'#e9d8a6',.17,.07,.12);
    phot(P,{n:'물고기 먹이터',x:.55,z:.52,st:[.55,.48],fa:Math.PI/2,ty:.55,desc:()=>'잉어들이 모여드는 곳이에요.',acts:()=>[{t:'물고기 밥 주기',sub:'2코인',dis:S.coins<2?'코인이 모자라요.':'',an:'toss',csArg:{col:'#e9c46a',in:'#c98235'},d:2.4,say:'얘들아~',
      start:()=>{if(!ppay(2))return false;for(const k of P.koi){k.tx=.55+(Math.random()-.5)*.2;k.tz=.05+(Math.random()-.5)*.15;k.tt=7}pfx('#c98a4a',.55,.3,.2,10,{g:1.5,v0:.4,s:.03})},
      go:()=>{pgain({mood:5,bond:.5});hush('잉어들이 우르르 몰려와 냠냠 먹어요!')}},{t:'물고기 구경',an:'lookdown',d:2.6,go:()=>{pgain({mood:2});hush('빨간 잉어가 꼬리를 흔들어요.')}}]},[dk]);
    // three sparkly pebbles, once a day each
    P.peb=[];for(const [i,x,z] of [[0,-1.5,.35],[1,1.6,-.55],[2,-.75,.78]]){const m=pmk(s,new THREE.SphereGeometry(.035,18,12),new THREE.MeshPhysicalMaterial({color:lc('#bfe6ff'),roughness:.12,metalness:.15,clearcoat:1,clearcoatRoughness:.08,emissive:lc('#4fa3d8'),emissiveIntensity:.3}),x,.024,z,{s:[1.15,.6,.9]});
      const h=phot(P,{n:'반짝 조약돌',x,z,st:[x,z+.24],fa:Math.PI/2,ty:.3,ts:.6,desc:()=>'햇빛에 반짝거려요.',acts:()=>[{t:'줍기',an:'eat',cs:'pick',d:1.2,go:()=>{const n=pday(st);if(n['pb'+i])return;n['pb'+i]=1;pearn(2,`반짝 조약돌을 주웠어요! 코인 2개예요. (오늘 ${['pb0','pb1','pb2'].filter(k=>n[k]).length}/3)`);closePanel();PX.hot=null}}]},[m]);
      P.peb.push({m,h,i})}
    // skipping stones from a flat rock on the shore
    const rk=pmk(s,new THREE.CylinderGeometry(.26,.3,.06,10),pm('#a9a296'),-.3,.03,.68,{s:[1,1,.7]});
    P.stone=psp(s,.025,'#8f897d',0,0,0,{s:[1,.45,1]});P.stone.visible=false;
    phot(P,{n:'물수제비 바위',x:-.3,z:.68,st:[-.3,.66],fa:Math.PI/2,ty:.45,desc:()=>`납작한 돌로 물수제비를 떠요. 오늘 보상 ${pcapLeft(st,'skip',5)}번 남았어요.`,acts:()=>[
      {t:'물수제비 뜨기',sub:`${pcapLeft(st,'skip',5)}번`,mini:{label:'가운데에서 멈추면 멀리 튀어요!',btn:'던지기!',dur:.8,zone:[.32,.68],best:[.44,.56],grad:'linear-gradient(90deg,#e8dcc4,#cfe6c4 40%,#cfe6c4 60%,#e8dcc4)',
        end:q=>{const n=q===2?4+(Math.random()<.5?1:0):q===1?2+(Math.random()<.5?1:0):0;skipStone(P,n);const left=pcapLeft(st,'skip',5);
          setTimeout(()=>{if(!PX.on||PX.P!==P)return;if(n===0){note('퐁당! 바로 빠졌어요.');return}const c=n>=4?3:1;if(left){pcapHit(st,'skip');pearn(c,`${n}번 튀었어요! 코인 ${c}개를 받았어요.`)}else note(`${n}번 튀었어요! (오늘 보상은 다 받았어요)`);pgain({mood:n});hudPlace();save();if(PX.hot&&!PX.busy&&!PX.mini)refreshPanel()},300+n*350)}}}]},[rk]);
    // a lily pad to rest on
    P.pad=pmk(s,new THREE.CircleGeometry(.2,24,.3,5.9),pm('#5fae4a'),-.45,.012,-.7,{rx:-Math.PI/2,ns:true});psp(s,.035,'#ffb3c7',-.35,.04,-.62,{s:[1,.6,1]});
    phot(P,{n:'연잎',x:-.45,z:-.7,st:[-.45,-.7],fa:-Math.PI/2,ty:.35,ts:.7,desc:()=>'커다란 연잎이에요. 올라가 쉴 수 있어요.',acts:()=>[{t:'연잎 위에서 쉬기',an:'nap',d:4,y:b=>.09*Math.min(1,b.t*3),say:'둥실둥실…',go:()=>{pgain({mood:6});hush('연잎 위에서 둥실둥실 쉬었어요.')}}]},[P.pad]);
    for(const [x,z,r] of [[.55,-.75,.13],[.15,-.15,.1],[-.85,-.2,.11]]){pmk(s,new THREE.CircleGeometry(r,20,.4,5.7),pm('#69b455'),x,.011,z,{rx:-Math.PI/2,rz:x*3,ns:true});if(r>.1)psp(s,.028,'#ffffff',x+.03,.03,z+.02,{s:[1,.6,1]})}
    pscatter(P,s,{seed:33,keep:(x,z)=>(x/1.58)**2+((z+.35)/1.1)**2>1&&Math.hypot(x+.3,z-.68)>.34});
    pflies(P,s,[[-1.2,.6,'#ffe27a',.6,.36],[.5,-.3,'#bfe6ff',.9,.28]]);
    P.tick=dt=>{pwaterTick(P,dt);if(PX.swim>.5){if(!P.cleanT&&S.clean<99){P.cleanT=1;hush('헤엄치니까 몸이 깨끗해져요!')}pgain({clean:dt*.9,mood:dt*.15})}};
    P.draw=dt=>{for(const k of P.koi){if(k.tt>0){k.tt-=dt;const dx=k.tx-k.f.position.x,dz=k.tz-k.f.position.z,d=Math.hypot(dx,dz);if(d>.03){const a=Math.atan2(-dz,dx);k.f.rotation.y=a;k.f.position.x+=dx/d*Math.min(d,dt*.4);k.f.position.z+=dz/d*Math.min(d,dt*.4)}else k.f.rotation.y+=Math.sin(tm*8)*.02}
        else{k.a+=dt*k.sp/k.r;const x=Math.cos(k.a)*k.r*1.25,z=-.35+Math.sin(k.a)*k.r*.75,ox=k.f.position.x,oz=k.f.position.z;k.f.position.x+=(x-ox)*Math.min(1,dt*2);k.f.position.z+=(z-oz)*Math.min(1,dt*2);k.f.rotation.y=Math.atan2(-(k.f.position.z-oz),k.f.position.x-ox)}}
      const n=pday(st);for(const p of P.peb){const on=!n['pb'+p.i];p.m.visible=on;p.h.on=on;p.m.rotation.y+=dt*1.5}P.pad.rotation.z=Math.sin(tm*.7)*.15;
      const k=P.sk;if(k){k.t+=dt;const f=Math.min(1,k.t/.3),L=k.L[k.i],x=k.x0+k.dx*(k.d+L*f),z=k.z0+k.dz*(k.d+L*f);P.stone.visible=true;P.stone.position.set(x,.03+Math.sin(f*Math.PI)*(k.i?.06:.14),z);
        if(f>=1){k.d+=L;k.i++;k.t=0;if(k.i>=k.L.length){P.stone.visible=false;P.sk=null;pfx('w',x,.02,z,k.real?4:9,{g:.6,v0:k.real?.15:.35,s:k.real?.04:.06});if(!k.real)SND.splash(.4)}else{pfx('w',x,.02,z,4,{g:.5,v0:.15,s:.04});SND.plop()}}}}},
  enter(P){P.cleanT=0;P.sk=null;P.stone.visible=false},inv(){const st=pst('pond'),n=pday(st);return[`반짝 조약돌 ${['pb0','pb1','pb2'].filter(k=>n[k]).length}/3`,`물수제비 보상 ${5-pcapLeft(st,'skip',5)}/5`]},hello:()=>'연못에 왔어요. 잉어가 헤엄쳐요!'};
function skipStone(P,n){const [x,z]=mouthAt(1.2),L=[.28];for(let i=1;i<n;i++)L.push(.14*(1-(i-1)*.15));P.sk={t:0,L,i:0,x0:x,z0:z,dx:-.2,dz:-.98,d:0,real:n};SND.whoosh&&SND.whoosh()}

/* ======================= 놀이터 ======================= */
PLD.play={n:'놀이터',bounds:[-1.95,1.95,-1.45,1.35],start:[0,1.2,Math.PI/2],sky:['#8cc8f0','#eef6f6'],dist:2.3,pitch:.88,
  hint:'모래놀이터·미끄럼틀·시소를 눌러 보세요.',
  build(P,s){const st=pst('play');pgrass(P,s);
    pmk(s,new THREE.PlaneGeometry(3.9,2.9),new THREE.MeshStandardMaterial({map:ptx('rubber'),roughness:.95}),0,.002,0,{rx:-Math.PI/2,ns:true});
    pfence(s,-2.05,-1.55,2.05,-1.55,'#ffd76a');pfence(s,-2.05,-1.55,-2.05,1.45,'#ffd76a');pfence(s,2.05,-1.55,2.05,1.45,'#ffd76a');
    for(let i=0;i<6;i++)ptree(s,-3.3+i*1.3,-2.6-(i%2)*.5,1.3+(i%3)*.3,i%2?'#4f9a45':'#5aa34c');ptree(s,-3,1,1.3);ptree(s,3.1,.6,1.4);
    // sandbox
    const sb=new THREE.Group();sb.position.set(-1.1,0,-.55);s.add(sb);for(const [w,d,x,z] of [[1.28,.08,0,-.46],[1.28,.08,0,.46],[.08,.84,-.6,0],[.08,.84,.6,0]])pbx(sb,w,.085,d,'#b98a58',x,0,z);
    {const tr=new THREE.Shape();tr.moveTo(0,0);tr.lineTo(.24,0);tr.lineTo(0,.24);tr.closePath();const tg=new THREE.ExtrudeGeometry(tr,{depth:.016,bevelEnabled:false});tg.rotateX(-Math.PI/2);
      for(const [sx,sz,ry] of [[-1,1,0],[1,1,Math.PI/2],[1,-1,Math.PI],[-1,-1,-Math.PI/2]])pmk(sb,tg,pfin('#c9a06c'),sx*.64,.085,sz*.5,{ry});
      const sm=new THREE.MeshStandardMaterial({map:ptx('sand'),roughness:1});for(const [x,z,w] of [[.1,.12,.2],[-.28,-.16,.15],[.32,.2,.12]])pmk(sb,new THREE.SphereGeometry(1,20,10),sm,x,.03,z,{s:[w,.035,w*.8],ns:true}).userData.noCut=1}
    pmk(sb,new THREE.PlaneGeometry(1.14,.84),new THREE.MeshStandardMaterial({map:ptx('sand'),roughness:1}),0,.03,0,{rx:-Math.PI/2,ns:true});
    {const bk=new THREE.Group();bk.position.set(.35,.03+.05,-.25);bk.scale.setScalar(1.2);bk.rotation.y=.6;sb.add(bk);CPROP.bucket(bk,{col:'#e8564a'});bk.traverse(m=>{if(m.isMesh)m.castShadow=true});
      pmk(sb,new THREE.CylinderGeometry(.007,.007,.13,8),pfin('#3fb6a8'),-.35,.05,.25,{rz:1.3,ry:.5});pmk(sb,new THREE.SphereGeometry(1,12,8),pfin('#3fb6a8'),-.4,.038,.277,{s:[.034,.007,.027],ry:.5})}P.castle=new THREE.Group();P.castle.position.set(-1.1,.03,-.75);P.castle.visible=false;s.add(P.castle);
    pcy(P.castle,.1,.12,.1,'#e8d29c',0,0,0);for(let i=0;i<4;i++){const a=i*1.57+.78;pcy(P.castle,.035,.04,.14,'#e8d29c',Math.cos(a)*.1,0,Math.sin(a)*.1);pcone(P.castle,.04,.05,'#dcc38a',Math.cos(a)*.1,.14,Math.sin(a)*.1)}pbx(P.castle,.005,.08,.005,'#7a5232',0,.1,0);pbx(P.castle,.05,.03,.003,'#e8564a',.025,.16,0);
    phot(P,{n:'모래놀이터',x:-1.1,z:-.55,st:[-1.1,-.4],fa:Math.PI/2,ty:.45,desc:()=>`모래 속에 뭔가 숨어 있을지도 몰라요. 오늘 ${pcapLeft(st,'dig',3)}번 더 찾을 수 있어요.`,acts:()=>[
      {t:'모래 파기',sub:pcapLeft(st,'dig',3)?`${pcapLeft(st,'dig',3)}번`:'',an:'dig',d:2,say:'파바박!',go:()=>{if(!pcapLeft(st,'dig',3)){pgain({mood:2});note('모래만 나왔어요. 그래도 재밌어요!');return}pcapHit(st,'dig');const r=Math.random();
        if(r<.4)pearn(2,'모래 속에서 코인 2개를 찾았어요!');else if(r<.75){pgain({mood:4});note('예쁜 조개껍데기를 찾았어요!')}else pearn(1,'코인 1개를 찾았어요.')}},
      {t:'모래성 쌓기',an:'dig',cs:'castle',d:3,say:'영차영차',go:()=>{P.castle.visible=true;P.castle.scale.setScalar(.2);pgain({mood:5});hush('멋진 모래성을 쌓았어요!')}}]},[sb]);
    // slide: ladder at the east end, a moulded chute curving down to the west. Wide enough for the biggest turtle to pass between the rails.
    const sl=new THREE.Group();s.add(sl);const X0=1.2,Z=-.55,mB=pm('#3f8fd0',.42,{metalness:.25}),mY=pm('#ffcf2e',.5),mR=pm('#e8564a',.3,{side:THREE.DoubleSide}),mD=pm('#2f5f8a',.6);
    // the tower: four posts through the deck, guard rails, a hoop at each end
    for(const dx of [-.13,.13])for(const dz of [-.225,.225]){pcy(sl,.018,.018,.74,mB,X0+dx,0,Z+dz,null,12);pcy(sl,.034,.038,.014,mD,X0+dx,0,Z+dz,null,12);psp(sl,.026,mY,X0+dx,.745,Z+dz)}
    pbx(sl,.3,.035,.48,mY,X0,.465,Z);for(const dz of [-.225,.225]){pbx(sl,.3,.03,.026,mB,X0,.435,Z+dz);pmk(sl,new THREE.CylinderGeometry(.013,.013,.26,10),mB,X0,.72,Z+dz,{rz:Math.PI/2});pmk(sl,new THREE.CylinderGeometry(.011,.011,.26,10),mY,X0,.61,Z+dz,{rz:Math.PI/2})}
    for(const dx of [-.13,.13]){pmk(sl,new THREE.CylinderGeometry(.011,.011,.45,10),mB,X0+dx,.2,Z,{rx:Math.PI/2});const hp=pmk(sl,new THREE.TorusGeometry(.225,.014,8,24,Math.PI),dx<0?pm('#e8564a',.4):mB,X0+dx,.74,Z,{ry:Math.PI/2});hp.userData.noCut=1}
    // the ladder: two rails leaning on the east posts, five round rungs
    for(const dz of [-.225,.225]){pmk(sl,new THREE.CylinderGeometry(.016,.016,.714,10),mB,X0+.3008,.3136,Z+dz,{rz:.5});pcy(sl,.026,.03,.012,mD,X0+.47,0,Z+dz,null,12)}
    for(let i=0;i<5;i++){const y=.09+.1*i;pmk(sl,new THREE.CylinderGeometry(.013,.013,.45,10),mY,X0+.33-(y-.26)*.5463,y,Z,{rx:Math.PI/2})}
    // the chute's line, by distance along it from the deck: [x, height of its floor, how steeply it heads down]
    const TH=.61,R1=.12,R2=.45,LA=R1*TH,LB=.5888,LC=R2*TH,LD=.08,LT=LA+LB+LC+LD,sT=Math.sin(TH),cT=Math.cos(TH);
    const chute=u=>{let x=X0-.15,y=.5,a=0;if(u<=0)return[x-u,y,0];
      if(u<LA){a=u/R1;return[x-R1*Math.sin(a),y-R1*(1-Math.cos(a)),a]}x-=R1*sT;y-=R1*(1-cT);u-=LA;
      if(u<LB)return[x-u*cT,y-u*sT,TH];x-=LB*cT;y-=LB*sT;u-=LB;
      if(u<LC){a=TH-u/R2;return[x-R2*(sT-Math.sin(a)),y-R2*(Math.cos(a)-cT),a]}
      return[x-R2*sT-(u-LC),y-R2*(1-cT),0]};
    {// what is seen: one smooth moulded trough swept along that line
      const pf=[[-.2,-.022],[.2,-.022],[.225,-.005],[.225,.06],[.218,.075],[.205,.075],[.195,.06],[.19,.012],[.17,0],[-.17,0],[-.19,.012],[-.195,.06],[-.205,.075],[-.218,.075],[-.225,.06],[-.225,-.005]],n=pf.length,N=44,pos=[],idx=[];
      for(let i=0;i<=N;i++){const [x,y,a]=chute(LT*i/N),nx=-Math.sin(a),ny=Math.cos(a);for(const q of pf)pos.push(x+nx*q[1],y+ny*q[1],Z+q[0])}
      for(let i=0;i<N;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n,c=a+n,d=b+n;idx.push(a,c,d,a,d,b)}
      const tri=THREE.ShapeUtils.triangulateShape(pf.map(q=>new THREE.Vector2(q[0],q[1])),[]);for(const t of tri){idx.push(t[0],t[1],t[2]);idx.push(N*n+t[0],N*n+t[2],N*n+t[1])}
      const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ge.setIndex(idx);ge.computeVertexNormals();const cm=pmk(sl,ge,mR,0,0,0);cm.userData.noCut=1;
      // what is felt: plain slabs under the floor and along the walls, unseen, so that whatever rides the chute rests exactly on it
      const M=14;for(let i=0;i<M;i++){const u0=LT*i/M,u1=LT*(i+1)/M,[x0,y0]=chute(u0),[x1,y1]=chute(u1),[,,a]=chute((u0+u1)/2),len=Math.hypot(x1-x0,y1-y0)+.004,mx=(x0+x1)/2,my=(y0+y1)/2,nx=-Math.sin(a),ny=Math.cos(a);
        for(const [w,h,dz,off] of [[len,.022,0,-.011],[len,.075,.21,.0375],[len,.075,-.21,.0375]]){const m=pmk(sl,new THREE.BoxGeometry(w,h,dz?.03:.45),mR,mx+nx*off,my+ny*off,Z+dz,{rz:a,ns:true});m.visible=false;m.userData.cutOnly=1}}
      // legs under the middle of the chute, and a foot under its end
      const [lx,ly]=chute(LA+LB*.55),[ex,ey]=chute(LT-.04);for(const dz of [-.15,.15]){pcy(sl,.016,.016,ly-.04,mB,lx,0,Z+dz,null,10);pcy(sl,.03,.034,.012,mD,lx,0,Z+dz,null,12)}
      pmk(sl,new THREE.CylinderGeometry(.013,.013,.34,10),mB,lx,ly-.045,Z,{rx:Math.PI/2});pbx(sl,.07,ey-.026,.34,mD,ex,0,Z)}
    // where the turtle is on the slide at time t: [x, height, nose-up tilt]. It walks up the rungs, steps onto the deck, then rides the chute.
    const slideAt=t=>{const A=q=>[X0+.344-.479*q,.2677+.878*q];let x,y,p,k;
      if(t<.35){x=X0+.72-.06*sm01(t/.35);y=0;p=0}
      else if(t<.95){k=sm01((t-.35)/.6);const a=A(-.12);x=X0+.66+(a[0]-X0-.66)*k;y=a[1]*k;p=1.07*k}
      else if(t<1.95){k=(t-.95);const a=A(-.12+.42*k);x=a[0];y=a[1];p=1.07}
      else if(t<2.45){k=sm01((t-1.95)/.5);const a=A(.3);x=a[0]+(X0-a[0])*k;y=a[1]+(.5-a[1])*k;p=1.07*(1-k)}
      else if(t<2.95){x=X0;y=.5;p=0}
      else if(t<4.2){k=(t-2.95)/1.25;const e=chute(-.15+(LT+.15)*Math.pow(k,1.8));x=e[0];y=e[1];p=-e[2]}
      else{k=Math.min(1,(t-4.2)/.6);const e=chute(LT);x=e[0]-(e[0]-X0+1.4)*(1-(1-k)*(1-k));y=e[1]*(1-sm01(k*2.5));p=0}
      return[x,y,p]};
    phot(P,{n:'미끄럼틀',x:X0,z:Z,st:[X0+.72,Z],fa:Math.PI,ty:.95,desc:()=>'사다리로 올라가서 쭉 미끄러져 내려와요.',acts:()=>[{t:'미끄럼틀 타기',d:5.2,cs:'ride',say:'야호!',
      csArg:{act:(C,b)=>{const t=b.t,q=slideAt(t),cl=C.sm(.25,.5,t)*(1-C.sm(2.1,2.45,t)),ch=C.sm(2.45,2.6,t)*(1-C.sm(2.85,3,t)),dn=C.sm(3.1,3.35,t)*(1-C.sm(4.4,4.8,t));C.pit+=q[2];
        if(t<2.45)gaitLegs(C.r.legs,t*3.2,.5,.4,Math.max(cl,t<.35?1:0),.1,.55);if(ch>.02){C.reach(C.hand,.2,1,.6,ch);C.head(.3,C.side*.6,ch)}
        if(dn>.02){C.reach(0,.45,1,.5,dn);C.reach(1,.45,1,.5,dn);C.head(.4,0,dn)}}},
      mv:b=>{const q=slideAt(b.t);PX.x=q[0];PX.z=Z;PX.a=Math.PI},y:b=>slideAt(b.t)[1],
      start:()=>SND.whoosh&&setTimeout(()=>SND.whoosh(),3300),go:()=>{pgain({mood:6});hush('슝~ 미끄럼틀 재밌어요!');closePanel();PX.hot=null}}]},[sl]);
    P.obs.push({x:X0,z:Z,r:.28},{x:X0+.36,z:Z,r:.22},{x:X0-.42,z:Z,r:.25},{x:X0-.82,z:Z,r:.25});
    // seesaw
    const ss=new THREE.Group();ss.position.set(.7,0,.45);s.add(ss);{const tb=pfin('#3f8fd0');for(const z of [-.17,.17])for(const sg of [-1,1]){pmk(ss,new THREE.CylinderGeometry(.014,.014,.2,12),tb,sg*.045,.085,z,{rz:sg*.5});pcy(ss,.03,.034,.012,'#3f8fd0',sg*.092,0,z)}
      pmk(ss,new THREE.CylinderGeometry(.012,.012,.4,12),pfin('#9aa3ab'),0,.165,0,{rx:Math.PI/2});for(const x of [-.52,.52])pmk(ss,new THREE.TorusGeometry(.05,.022,8,16,Math.PI),pm('#2b2b2f',.95),x,0,0)}
    P.plank=new THREE.Group();P.plank.position.y=.17;ss.add(P.plank);prb(P.plank,1.1,.03,.28,.05,pfin('#ffcf2e'),0,-.015,0).geometry.type='BoxGeometry';for(const x of [-.5,.5]){pmk(P.plank,new THREE.TorusGeometry(.07,.009,8,18,Math.PI),pfin('#e8564a'),x,.015,0,{ry:Math.PI/2});prb(P.plank,.2,.008,.2,.03,pm('#33343a',.92),x*.72,.015,0)}
    P.duck=new THREE.Group();P.duck.position.set(.38,.015,0);P.plank.add(P.duck);psp(P.duck,.06,'#fff3a8',0,.05,0,{s:[1.2,.9,1]});psp(P.duck,.04,'#fff3a8',.04,.12,0);pcone(P.duck,.015,.03,'#f39a2c',.08,.11,0,{rz:-Math.PI/2},6);
    // where the turtle is on the seesaw at time t: [x, height, nose-up tilt, the plank's tilt]. It hops on, rides three rocks, hops off.
    const seeAt=t=>{const R=.25,r=t>.6&&t<3.9?-Math.sin((t-.6)*Math.PI*3/3.3)*.2:0;let x,y,k;
      if(t<.6){k=t/.6;x=-.05+(.7-R+.05)*sm01(k);y=.185*sm01(k)+Math.sin(Math.PI*k)*.14}
      else if(t<3.9){x=.7-R*Math.cos(r)-.015*Math.sin(r);y=.17-R*Math.sin(r)+.015*Math.cos(r)}
      else{k=Math.min(1,(t-3.9)/.6);x=.7-R+(-.05-.7+R)*sm01(k);y=.185*(1-sm01(k))+Math.sin(Math.PI*k)*.12}
      return[x,y,r,r]};
    phot(P,{n:'시소',x:.7,z:.45,st:[-.05,.45],fa:0,ty:.55,desc:()=>'오리 친구가 반대편에서 기다려요.',acts:()=>[{t:'시소 타기',d:4.6,cs:'ride',say:'올라간다~',
      csArg:{act:(C,b)=>{const t=b.t,q=seeAt(t),hop=1-C.sm(.45,.62,t)+C.sm(3.88,4,t)*(1-C.sm(4.45,4.6,t)),on=C.sm(.6,.8,t)*(1-C.sm(3.7,3.9,t));P.rock=q[3];P.plank.rotation.z=q[3];C.pit+=q[2];
        if(hop>.02&&t>.03&&t<4.5){C.leg(0,.5,.3,hop);C.leg(1,.5,.3,hop);C.leg(2,.5,-.3,hop);C.leg(3,.5,-.3,hop)}C.head(.25*on-q[2]*.6,0,on);if(on>.5&&q[2]<-.12)C.eyes(1)}},
      mv:b=>{PX.x=seeAt(b.t)[0];PX.z=.45;PX.a=0},y:b=>seeAt(b.t)[1],
      tick:(dt,b)=>{P.rock=seeAt(b.t)[3]},go:()=>{P.rock=0;pgain({mood:5,bond:.5});hush('오리랑 시소를 탔어요. 쿵덕쿵덕!')}}]},[ss]);
    P.obs.push({x:.7,z:.45,r:.16},{x:1.12,z:.45,r:.16},{x:.95,z:.45,r:.14},{x:.4,z:.45,r:.16});
    // benches, swing frame for show
    const sw=new THREE.Group();sw.position.set(1.35,0,1.0);sw.rotation.y=Math.PI/2;s.add(sw);{const tb=pfin('#3f8fd0');
      for(const dx of [-.4,.4]){for(const sg of [-1,1]){pmk(sw,new THREE.CylinderGeometry(.016,.016,.76,14),tb,dx,.36,sg*.126,{rx:-sg*.306});pcy(sw,.03,.034,.01,'#3f8fd0',dx,0,sg*.24)}
        pmk(sw,new THREE.CylinderGeometry(.011,.011,.29,10),tb,dx,.3,0,{rx:Math.PI/2});psp(sw,.024,tb,dx,.72,0)}
      pmk(sw,new THREE.CylinderGeometry(.02,.02,.82,14),tb,0,.72,0,{rz:Math.PI/2})}
    P.swing=new THREE.Group();P.swing.position.y=.72;sw.add(P.swing);for(const dx of [-.12,.12]){pmk(P.swing,new THREE.CylinderGeometry(.004,.004,.5,6),pfin('#8a8a8a'),dx,-.27,0);pmk(P.swing,new THREE.TorusGeometry(.012,.004,6,12),pfin('#8a8a8a'),dx,-.012,0,{ry:Math.PI/2});pbx(P.swing,.02,.02,.1,'#8a8a8a',dx,-.535,0)}prb(P.swing,.3,.022,.13,.03,pm('#c8372d',.62),0,-.547,0);
    P.obs.push({x:1.35,z:.6,r:.1},{x:1.35,z:1.4,r:.1});
    pscatter(P,s,{seed:45,keep:(x,z)=>Math.abs(x)>2.14||z>1.56||z<-1.64});
    pflies(P,s,[[-2.4,.5,'#ffffff',.45,.4],[2.5,.9,'#ffd27a',.4,.4]]);
    P.draw=dt=>{P.plank.rotation.z=PX.busy&&PX.busy.tick?(P.rock||0):P.plank.rotation.z*(1-Math.min(1,dt*6));P.swing.rotation.x=Math.sin(tm*1.4)*.12;if(P.castle.visible&&P.castle.scale.x<1)P.castle.scale.setScalar(Math.min(1,P.castle.scale.x+dt*.8))}},
  enter(P){P.castle.visible=false;P.rock=0},inv(){const st=pst('play');return[`보물찾기 ${3-pcapLeft(st,'dig',3)}/3`]},hello:()=>'놀이터예요! 뭐부터 할까요?'};

/* ======================= 정자나무 ======================= */
const PAV={x0:.45,x1:1.4,z0:-1.0,z1:-.1};
function pavY(x,z){const dx=Math.max(PAV.x0-x,0,x-PAV.x1),dz=Math.max(PAV.z0-z,0,z-PAV.z1),d=Math.hypot(dx,dz);return d<=0?.12:d<.12?.12-d*.5:d<.22?.06*(1-(d-.12)/.1):0}
PLD.tree={n:'정자나무',bounds:[-1.95,1.95,-1.45,1.35],start:[0,1.2,Math.PI/2],sky:['#93c9ec','#f0f5ea'],dist:2.4,pitch:.86,
  hint:'도토리가 떨어지면 가서 주워요. 정자에서 쉴 수도 있어요.',
  build(P,s){const st=pst('tree');pgrass(P,s,30,30,'#f2f6e6');P.ground=pavY;
    // the big old tree
    const T_=new THREE.Group();T_.position.set(-.9,0,-.75);s.add(T_);const bk=pmt('bark',3,2,{bump:.03});
    pmk(T_,new THREE.CylinderGeometry(.19,.31,1.5,14),bk,0,.75,0);for(const a of [.5,2.64,3.6,4.6,5.6])pmk(T_,new THREE.CylinderGeometry(.035,.11,.55,8),bk,Math.cos(a)*.27,.06,Math.sin(a)*.27,{rz:Math.cos(a)*1.0,rx:-Math.sin(a)*1.0});
    pmk(T_,new THREE.CylinderGeometry(.06,.1,.7,8),bk,.3,1.35,.1,{rz:-.9});pmk(T_,new THREE.CylinderGeometry(.05,.09,.6,8),bk,-.28,1.4,-.05,{rz:.9});
    const cr_=new THREE.Group();cr_.position.y=1.2;T_.add(cr_);(s.userData.sway||(s.userData.sway=[])).push({o:cr_,ph:1,k:.45});
    if(PLANTS.P){T_.traverse(m=>{if(m.isMesh&&m.position.y>.3){m.visible=false;m.userData.cutOnly=1}});(s.userData.plants||(s.userData.plants=[])).push({k:'big',x:-.9,z:-.75,s:.44,ry:.6,tint:[.96,1,.94]})}
    else [[0,.6,0,.88,0,.82],[.6,.4,.22,.62,1,.95],[-.55,.45,-.1,.66,2,.9],[.1,1.0,-.2,.6,1,1.1],[-.2,.32,.52,.56,0,1.0],[.32,.42,-.56,.56,2,.88],[-.3,.9,.25,.42,0,1.18],[.45,.85,.25,.4,1,1.15]].forEach(([x,y,z,r,i,k])=>pblob(cr_,r,pshade('#4d8f3f',k),x,y,z,.85,i));
    phot(P,{n:'정자나무',x:-.9,z:-.75,st:[-.9,-.2],fa:Math.PI/2,ty:1.0,desc:()=>`수백 살 된 큰 나무예요. 오늘 도토리 ${pday(st).ac||0}/8개 주웠어요.`,acts:()=>[
      {t:'나무에 등 긁기',an:'scratch',d:2.6,say:'아~ 시원해',go:()=>{pgain({mood:4});hush('등이 시원해졌어요!')}},
      {t:'나무 흔들기',an:'nod',cs:'push',d:1.4,say:'흔들흔들!',go:()=>{let k=0;for(let i=0;i<2;i++)if(acornDrop(P,st))k++;note(k?'도토리가 우수수 떨어졌어요!':(pday(st).ac||0)>=8?'오늘 도토리는 다 주웠어요.':'나뭇잎만 흔들려요.')}}]},[T_]);
    P.obs.push({x:-.9,z:-.75,r:.34});
    // the pavilion
    const pv=new THREE.Group();s.add(pv);const cx=(PAV.x0+PAV.x1)/2,cz=(PAV.z0+PAV.z1)/2,w=PAV.x1-PAV.x0,d=PAV.z1-PAV.z0;
    pbx(pv,w+.24,.06,d+.24,pmt('cobble',2,2,{bump:.02}),cx,0,cz);pbx(pv,w,.06,d,pmt('plank',1,3,{c:'#c08a55'}),cx,.06,cz);
    for(const [x,z] of [[PAV.x0+.04,PAV.z0+.04],[PAV.x1-.04,PAV.z0+.04],[PAV.x0+.04,PAV.z1-.04],[PAV.x1-.04,PAV.z1-.04]]){pcy(pv,.05,.06,.05,'#b9b3a6',x,.12,z);pcy(pv,.035,.035,.9,'#a8402e',x,.15,z);P.obs.push({x,z,r:.05})}
    // low rails on the back and the two sides; the front stays open
    {const rl=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0),n=Math.round(L/.13);for(const y of [.2,.3])pbx(pv,L,.025,.025,'#a8402e',(x0+x1)/2,y+.12-.2+.06,(z0+z1)/2,{ry:a});
        for(let i=1;i<n;i++){const t=i/n;pbx(pv,.018,.2,.018,'#a8402e',x0+(x1-x0)*t,.12,z0+(z1-z0)*t);P.obs.push({x:x0+(x1-x0)*t,z:z0+(z1-z0)*t,r:.03})}};
      rl(PAV.x0+.04,PAV.z0+.04,PAV.x1-.04,PAV.z0+.04);rl(PAV.x0+.04,PAV.z0+.04,PAV.x0+.04,PAV.z1-.04);rl(PAV.x1-.04,PAV.z0+.04,PAV.x1-.04,PAV.z1-.04)}
    pbx(pv,w+.1,.07,d+.1,'#a8402e',cx,1.02,cz);for(const [x,z] of [[PAV.x0-.12,PAV.z0-.12],[PAV.x1+.12,PAV.z0-.12],[PAV.x0-.12,PAV.z1+.12],[PAV.x1+.12,PAV.z1+.12]])pbx(pv,.05,.05,.05,'#2f6f62',x,1.06,z);
    {const tile=pmt('shingle',6,1.5,{c:'#4a6f7e',r:.6,bump:.03});pmk(pv,new THREE.CylinderGeometry(.46,1.04,.2,4,1),tile,cx,1.19,cz,{ry:Math.PI/4});pmk(pv,new THREE.ConeGeometry(.5,.36,4),tile,cx,1.47,cz,{ry:Math.PI/4});psp(pv,.045,'#d8b25e',cx,1.68,cz);
      pmk(pv,new THREE.CylinderGeometry(1.0,1.04,.03,4,1),'#f3ead8',cx,1.085,cz,{ry:Math.PI/4})}
    psign(s,'정자나무 쉼터',-.15,.95,0,'#2d6c33',.44);
    phot(P,{n:'정자',x:cx,z:cz,st:[cx,cz+.1],fa:-Math.PI/2,ty:1.25,desc:()=>'시원한 바람이 부는 정자예요.',acts:()=>[{t:'정자에서 낮잠',an:'nap',d:5,say:'쿨…',go:()=>{pgain({mood:8});hush('정자에서 달게 낮잠을 잤어요.')}},{t:'바람 쐬기',an:'lookup',d:3,go:()=>{pgain({mood:4});hush('살랑살랑 바람이 불어요.')}}]},[pv]);
    for(let i=0;i<5;i++)ptree(s,-3.2+i*1.6,-2.6-(i%2)*.5,1.3+(i%3)*.3,i%2?'#4f9a45':'#5aa34c');ptree(s,3,1.2,1.3);ptree(s,-3.1,1.4,1.4);pbush(s,-1.9,.4,1.3);pbush(s,1.9,.7,1.2);
    for(let i=0;i<10;i++)pstone(s,-1.6+i*.35,1.1+(i%2)*.1,.6+Math.random()*.4);
    pscatter(P,s,{seed:57,n:130,keep:(x,z)=>!(x>PAV.x0-.3&&x<PAV.x1+.3&&z>PAV.z0-.3&&z<PAV.z1+.3)&&Math.hypot(x+.9,z+.75)>.5});
    pflies(P,s,[[.2,.5,'#ffd27a',.9,.4],[-1.4,.3,'#ffffff',.5,.45]]);
    P.acorns=[];P.at=2;
    P.tick=dt=>{const n=pday(st);P.at-=dt;if(P.at<=0){P.at=4+Math.random()*4;if(P.acorns.length<2)acornDrop(P,st)}
      for(let i=P.acorns.length-1;i>=0;i--){const a=P.acorns[i];if(a.y>a.gy){a.vy-=dt*4;a.y=Math.max(a.gy,a.y+a.vy*dt);if(a.y===a.gy&&a.vy<-.6){a.vy*=-.3;a.y+=.001}}
        a.m.position.set(a.x,a.y+.015,a.z);if(a.y<=a.gy+.002&&Math.hypot(a.x-PX.x,a.z-PX.z)<.16*size()){s.remove(a.m);P.acorns.splice(i,1);n.ac=(n.ac||0)+1;pearn(1,`도토리를 주웠어요! (오늘 ${n.ac}/8)`);say('찾았다!')}}};
    P.draw=dt=>{if(P.shake>0){P.shake-=dt;T_.rotation.z=Math.sin(tm*30)*.01*P.shake}else T_.rotation.z=0}},
  enter(P){for(const a of P.acorns)P.scene.remove(a.m);P.acorns=[];P.at=1.5},
  inv(){return[`도토리 ${pday(pst('tree')).ac||0}/8`]},hello:()=>'정자나무 아래에 왔어요. 도토리가 떨어질지도 몰라요!'};
function acornDrop(P,st){const n=pday(st);if((n.ac||0)+P.acorns.length>=8)return false;
  for(let k=0;k<20;k++){const a=Math.random()*6.283,r=.5+Math.random()*.7,x=-.9+Math.cos(a)*r,z=-.75+Math.sin(a)*r*.8;const B=P.D.bounds;
    if(x<B[0]+.1||x>B[1]-.1||z<B[2]+.1||z>B[3]-.1||(x>PAV.x0-.25&&z<PAV.z1+.25))continue;
    const m=new THREE.Group();psp(m,.026,'#9a6236',0,0,0,{s:[1,1.2,1]});pcy(m,.026,.024,.016,'#6e4a2c',0,.018,0);P.scene.add(m);P.acorns.push({m,x,z,y:1.4,gy:pavY(x,z),vy:0});return true}
  return false}

/* ======================= 페더스의 집 ======================= */
const HIDE=[{n:'덤불 뒤',x:-1.45,z:-.25,hx:-1.55,hz:-.5},{n:'물통 뒤',x:1.5,z:.55,hx:1.65,hz:.35},{n:'우체통 뒤',x:-1.3,z:.8,hx:-1.45,hz:.6}];
PLD.friend={n:'페더스의 집',bounds:[-1.95,1.95,-1.0,1.35],start:[0,1.2,Math.PI/2],sky:['#8cc6ee','#eef6f2'],dist:2.3,pitch:.86,
  hint:'페더스를 누르면 같이 놀 수 있어요.',
  build(P,s){const F=pst('friend');pgrass(P,s);
    pmk(s,new THREE.PlaneGeometry(.7,1.6),new THREE.MeshStandardMaterial({map:ptx('stone'),roughness:.9}),0,.002,.55,{rx:-Math.PI/2,ns:true});
    // the house
    const hs=new THREE.Group();hs.position.set(-.2,0,-1.6);s.add(hs);const tim=pmt('plank',1,1,{c:'#9a6b40',rot:Math.PI/2});
    pbx(hs,2.08,.13,.98,pmt('cobble',3,.4,{bump:.02}),0,0,0);pbx(hs,2.0,.84,.9,pmt('plaster',2,1,{c:'#f6efe0',bump:.006}),0,.12,0);
    for(const x of [-.99,.99])pbx(hs,.07,.84,.07,tim,x,.12,.43);pbx(hs,2.05,.06,.06,pmt('plank',2,.3,{c:'#9a6b40'}),0,.92,.44);
    proof(hs,2.0,.9,.97,.52,.14,pmt('shingle',5,2.2,{c:'#3d9bd8',r:.6,bump:.03}),pmt('plaster',1,1,{c:'#f6efe0',ds:true}));
    pbx(hs,.2,.62,.2,pmt('brick',1,2.2),.62,1.12,-.15);pbx(hs,.25,.04,.25,'#8d8676',.62,1.74,-.15);
    // door with a wreath, the step, a lamp, two windows with shutters and flower boxes
    pbx(hs,.46,.68,.05,'#fffbef',.2,.12,.44);pbx(hs,.36,.62,.05,pmt('plank',1,1.5,{c:'#a8703f',rot:Math.PI/2}),.2,.12,.455);psp(hs,.022,'#ffd23f',.33,.42,.49);
    pmk(hs,new THREE.TorusGeometry(.07,.02,8,16),'#4f9a45',.2,.58,.49);for(let i=0;i<5;i++)psp(hs,.014,'#e8394a',.2+Math.cos(i*1.26)*.07,.58+Math.sin(i*1.26)*.07,.505);
    prb(hs,.56,.05,.22,.03,pmt('cobble',1,.5),.2,0,.6);pmat(hs,.2,.8,.34,.16,'#3d7fb8','#bfe0f5');
    pbx(hs,.04,.06,.05,'#3a3a3a',-.14,.72,.46);pmk(hs,new THREE.SphereGeometry(.035,10,8),new THREE.MeshBasicMaterial({color:0xfff0b8}),-.14,.7,.5,{ns:true});
    for(const x of [-.6,.7])pwin(hs,x,.42,.45,.3,.3,{shut:'#3d9bd8',box:['#ff7aa2','#ffd23f','#ffffff']});
    psign(s,'페더스의 집',-.85,-1.1,0,'#2f7fd0',.4);
    pfence(s,-2.05,-1.15,-2.05,1.45,'#ffffff');pfence(s,2.05,-1.15,2.05,1.45,'#ffffff');pfence(s,-2.05,1.45,-.4,1.45,'#ffffff');pfence(s,.4,1.45,2.05,1.45,'#ffffff');
    for(let i=0;i<5;i++)ptree(s,-3.4+i*1.7,-2.9-(i%2)*.4,1.4+(i%3)*.3,i%2?'#4f9a45':'#5aa34c');
    // a paddling pool, a mat, and three places to hide behind
    {const vy=c=>new THREE.MeshPhysicalMaterial({color:lc(c),roughness:.3,clearcoat:.8,clearcoatRoughness:.15});pcy(s,.4,.4,.02,vy('#7fd0ee'),1.1,0,-.5);for(const [c,y] of [['#ff8fb0',.036],['#fffbef',.104]])pmk(s,new THREE.TorusGeometry(.41,.037,14,48),vy(c),1.1,y,-.5,{rx:Math.PI/2});pmk(s,new THREE.CylinderGeometry(.012,.012,.02,10),pm('#fffbef',.5),1.555,.1,-.5,{rz:Math.PI/2})}pwater(P,s,new THREE.CircleGeometry(.37,32),1.1,.075,-.5,'#49a6d6','#bfeaf5');P.obs.push({x:1.1,z:-.5,r:.44});
    pmk(s,new THREE.PlaneGeometry(.55,.4),pm('#ffd76a'),.35,.004,.05,{rx:-Math.PI/2,ns:true});
    pbush(s,HIDE[0].hx,HIDE[0].hz,1.6,'#4f9a45');P.obs.push({x:HIDE[0].hx,z:HIDE[0].hz,r:.3});
    pcy(s,.17,.15,.38,pmt('plank',3,1,{c:'#6f93b5',rot:Math.PI/2}),HIDE[1].hx,0,HIDE[1].hz);for(const y of [.07,.3])pcy(s,.176,.17,.025,'#3e5568',HIDE[1].hx,y,HIDE[1].hz);pmk(s,new THREE.CircleGeometry(.15,18),pm('#7fb6d6',.15),HIDE[1].hx,.372,HIDE[1].hz,{rx:-Math.PI/2,ns:true});P.obs.push({x:HIDE[1].hx,z:HIDE[1].hz,r:.2});
    pcy(s,.02,.025,.4,'#7a5232',HIDE[2].hx,0,HIDE[2].hz);prb(s,.24,.14,.17,.04,pfin('#d9573f'),HIDE[2].hx,.4,HIDE[2].hz);pmk(s,new THREE.CylinderGeometry(.085,.085,.24,14,1,false,0,Math.PI),pfin('#d9573f'),HIDE[2].hx,.52,HIDE[2].hz,{rz:Math.PI/2,ry:Math.PI/2});pbx(s,.1,.012,.01,'#fffbef',HIDE[2].hx,.47,HIDE[2].hz+.088);pbx(s,.012,.1,.05,'#ffd23f',HIDE[2].hx+.13,.5,HIDE[2].hz);P.obs.push({x:HIDE[2].hx,z:HIDE[2].hz,r:.1});
    pscatter(P,s,{seed:69,keep:(x,z)=>!(Math.abs(x)<.42&&z>-.3)&&Math.hypot(x-1.1,z+.5)>.52&&z>-1.02&&!(Math.abs(x-.35)<.34&&Math.abs(z-.05)<.26)&&Math.abs(Math.abs(x)-2.05)>.1&&Math.abs(z-1.45)>.09});
    [-1.1,-.9,-.7,-.5,-.3,.35,.55,.75].forEach((x,i)=>pflower(s,x,-1.08,FLW[i%5],.13+(i%3)*.02));
    pflies(P,s,[[-1.0,.2,'#ffb3c7',.6,.4],[1.2,.6,'#fff3a8',.6,.36]]);
    // 페더스
    const fr=buildPeng(true);fr.o.scale.setScalar(.9);s.add(fr.o);
    P.fr={t:fr,x:.35,z:.05,a:Math.PI/2+.4,v:0,cyc:0,an:'',at:0,go:null,wt:2,hide:-1};const ob={x:.35,z:.05,r:.1};P.obs.push(ob);P.frOb=ob;
    P.ball=psp(s,.06,'#ff5d5d',0,.06,0);P.ball.visible=false;
    const h=phot(P,{n:'페더스',x:.35,z:.05,fa:null,ty:.56,desc:()=>{const f=+F.f||0;return P.hs?'페더스가 숨었어요! 어디에 숨었을까요?':`이웃 펭귄 친구 페더스예요. 우정 ${'♥'.repeat(Math.min(5,1+Math.floor(f/10)))} (${f})`},acts:()=>friendActs(P,F)},[fr.o]);
    Object.defineProperty(h,'st',{get(){const f=P.fr,dx=PX.x-f.x,dz=PX.z-f.z,d=Math.hypot(dx,dz)||1;return[f.x+dx/d*.42,f.z+dz/d*.42]}});P.frH=h;
    P.tick=dt=>{pwaterTick(P,dt);friendStep(P,dt)};
    P.draw=dt=>{h.tagOff=!!P.hs;const f=P.fr,yo=animPeng(f.t,f.cyc,f.v,false,dt,f.an,f.at);f.t.o.position.set(f.x,yo,f.z);f.t.o.rotation.y=f.a;if(!P.hs){h.x=f.x;h.z=f.z}P.frOb.x=f.x;P.frOb.z=f.z}},
  enter(P){const f=P.fr;Object.assign(f,{x:.35,z:.05,go:null,onArrive:null,hide:-1,an:'',v:0});P.hs=null;P.ball.visible=false;f.t.o.visible=true},
  inv(){const F=pst('friend');return[`페더스와 우정 ${+F.f||0}`,F.bq?`꽃다발 ${F.bq}`:'']},hello:()=>'페더스의 집에 왔어요. 페더스가 반가워해요!'};
function friendSay(P,t){const f=P.fr;f.an='nod';f.at=0;f.anT=1.2;say(t)}
function friendStep(P,dt){const f=P.fr;f.at+=dt;if(f.anT>0){f.anT-=dt;if(f.anT<=0&&f.an!=='nap')f.an=''}
  if(f.go){const dx=f.go[0]-f.x,dz=f.go[1]-f.z,d=Math.hypot(dx,dz);if(d<.03){f.go=null;f.v=0;if(f.onArrive){const c=f.onArrive;f.onArrive=null;c()}}
    else{const ta=Math.atan2(-dz,dx);let df=Math.atan2(Math.sin(ta-f.a),Math.cos(ta-f.a));f.a+=Math.sign(df)*Math.min(Math.abs(df),dt*5);f.v+=((Math.abs(df)<.6?(f.fast?.5:.22):0)-f.v)*Math.min(1,dt*5);f.x+=Math.cos(f.a)*f.v*dt;f.z-=Math.sin(f.a)*f.v*dt}}
  else{f.v*=.8;if(PX.busy&&PX.hot===P.frH&&!P.hs){const ta=Math.atan2(-(PX.z-f.z),PX.x-f.x),df=Math.atan2(Math.sin(ta-f.a),Math.cos(ta-f.a));f.a+=Math.sign(df)*Math.min(Math.abs(df),dt*5)}   // it looks at the turtle while they do something together
    if(!PX.busy&&!P.hs&&!P.playing){f.wt-=dt;const d=Math.hypot(PX.x-f.x,PX.z-f.z);
      if(d<.8){const ta=Math.atan2(-(PX.z-f.z),PX.x-f.x);let df=Math.atan2(Math.sin(ta-f.a),Math.cos(ta-f.a));f.a+=Math.sign(df)*Math.min(Math.abs(df),dt*2)}
      else if(f.wt<=0){f.wt=3+Math.random()*4;const a=Math.random()*6.283,r=Math.random()*.4;f.go=[Math.max(-.8,Math.min(.8,.3+Math.cos(a)*r)),Math.max(-.2,Math.min(.6,.15+Math.sin(a)*r))];f.fast=false}}}
  f.cyc+=dt*(f.v>.03?gaitHz(f.v,.95):0)}
function friendActs(P,F){const n=pday(F),f=P.fr;
  if(P.hs&&P.hs.ph==='pick')return HIDE.map((o,i)=>({t:o.n,go:()=>{const ok=i===P.hs.i;P.hs=null;f.t.o.visible=true;f.onArrive=null;
      const hp=HIDE[P.hsI];f.x=hp.hx+(hp.x-hp.hx)*.6;f.z=hp.hz+(hp.z-hp.hz)*.6;f.go=[.35,.05];f.fast=true;
      if(ok){const left=pcapLeft(F,'hide',3);if(left){pcapHit(F,'hide');pearn(3,'찾았다! 페더스가 코인 3개를 줬어요.')}else note('찾았다! 페더스가 날개를 파닥여요.');F.f=(+F.f||0)+2;pgain({mood:5})}
      else{note(`땡! 페더스는 ${HIDE[P.hsI].n}에 있었어요.`);pgain({mood:2})}say(ok?'찾았다!':'아깝다!')}})).concat([{t:'그만하기',go:()=>{P.hs=null;f.t.o.visible=true;f.onArrive=null;const hp=HIDE[P.hsI];f.x=hp.x;f.z=hp.z;f.go=[.35,.05]}}]);
  const snack=S.food.lettuce>0?'lettuce':S.food.berry>0?'berry':null;
  return[
    {t:'인사하기',an:'nod',csCam:{two:1,az:1.42,dist:.8},d:1.6,start:()=>friendSay(P,'안녕, 페더스야!'),go:()=>{if(!n.hi){n.hi=1;F.f=(+F.f||0)+1}pgain({bond:.5,mood:2});hush('페더스가 고개를 끄덕여요.')}},
    {t:'간식 나눠 먹기',sub:snack?(snack==='lettuce'?'상추 1':'딸기 1'):'',dis:snack?'':'집에 상추나 딸기가 없어요.',an:'eat',csArg:{k:snack},csCam:{two:1,az:1.42,dist:.8},d:2.6,start:()=>{f.an='eat';f.at=0;f.anT=3.2},
      go:()=>{if(!snack||S.food[snack]<=0)return;S.food[snack]--;if(!n.snack){n.snack=1;F.f=(+F.f||0)+3}pgain({mood:5,hunger:5});hush('페더스랑 사이좋게 나눠 먹었어요.')}},
    {t:'꽃다발 선물',sub:F.bq?`${F.bq}개`:'',dis:F.bq?'':'꽃집에서 꽃다발을 사 와요.',an:'nod',cs:'give',d:2,start:()=>friendSay(P,'선물이야!'),go:()=>{if(!(F.bq>0))return;F.bq--;F.f=(+F.f||0)+10;pgain({mood:8,bond:1});pearn(4,'페더스가 정말 좋아해요! 답례로 코인 4개를 줬어요.');pfx('h',f.x,.25,f.z,6)}},
    {t:'숨바꼭질',sub:pcapLeft(F,'hide',3)?`보상 ${pcapLeft(F,'hide',3)}번`:'',an:'nap',cs:'count',d:3.2,say:'하나, 둘, 셋…',start:()=>{const i=Math.random()*3|0;P.hsI=i;P.hs={i,ph:'hide'};f.go=[HIDE[i].hx+(HIDE[i].x-HIDE[i].hx)*-.15,HIDE[i].hz+(HIDE[i].z-HIDE[i].hz)*-.15];f.fast=true;f.onArrive=()=>{f.t.o.visible=false}},
      go:()=>{f.t.o.visible=false;f.go=null;f.onArrive=null;f.x=HIDE[P.hsI].hx;f.z=HIDE[P.hsI].hz;P.hs.ph='pick';say('어디 숨었지?')}},
    {t:'공놀이',d:4.8,cs:'ball',csCam:{two:1,az:1.42,dist:1},start:()=>{P.playing=1;P.ball.visible=true},tick:(dt,b)=>{const k=(b.t%1.6)/1.6,leg=Math.floor(b.t/1.6)%2,z=size(),fs=f.t.o.scale.x,[mx,mz]=mouthAt(1.06),fx=f.x,fz=f.z,fh=(f.t.top+.012)*fs+.06,near=leg?k:1-k;f.t.sqz=Math.max(0,1-near*5)*.1;
        // the ball bounces from the top of one head to the top of the other, and never sinks into either
        const a=leg?[fx,fz,fh]:[mx,mz,.13*z+.068],c=leg?[mx,mz,.13*z+.068]:[fx,fz,fh];
        P.ball.position.set(a[0]+(c[0]-a[0])*k,a[2]+(c[2]-a[2])*k+Math.sin(k*Math.PI)*.2,a[1]+(c[1]-a[1])*k);f.a=Math.atan2(-(PX.z-f.z),PX.x-f.x)},face:null,
      go:()=>{P.playing=0;P.ball.visible=false;f.t.sqz=0;if(!n.ball){n.ball=1;F.f=(+F.f||0)+1}pgain({mood:6});hush('페더스랑 공놀이를 했어요. 신난다!')}}]}

/* ============ growing up: an egg picked from three is kept in the glass tank by the wood stove. Logs in the stove hold the warmth (26 to 30 degrees);
   water boiled on it holds the damp (80 percent or more). It hatches into a baby with its yolk sac that lives in the tank under the same care,
   grows into a young turtle that lives in the room but is slow on its feet, and in time into the grown turtle ============ */
const EGG={pink:{n:'핑크',c:'#f9c3d3',d:'#e0819f',hue:.63,sat:.78,say:'분홍빛이 도는 알이에요. 아기도 분홍빛을 닮을 거예요.'},
  green:{n:'초록',c:'#d8efbf',d:'#8fc274',hue:0,sat:1,say:'연둣빛 알이에요. 아기도 풀빛을 닮을 거예요.'},
  sky:{n:'하늘',c:'#c6e7f8',d:'#74b6e0',hue:.29,sat:.9,say:'하늘빛 점박이 알이에요. 아기도 하늘빛을 닮을 거예요.'}};
const EGGK=['pink','green','sky'];
// a day-long pace: a log burns for three hours, a bucket of water boils for three hours, the egg needs a day and a half of the right warmth and damp
const HATCH=36*3600,TLO=26,THI=30,HLO=80,AMB=21,JUVMAX=55,FUELMAX=5,WOODMAX=12,WATERMAX=3,BURN=3*3600,POTS=3*3600,POTMAX=3;
// the kettle's outline, from the bottom up (radius, height), and its inside radius at a height
const KP=[[.062,0],[.074,.004],[.084,.026],[.086,.046],[.08,.07],[.066,.09],[.052,.104],[.047,.11],[.047,.116]];
function kr(y){for(let i=1;i<KP.length;i++)if(y<=KP[i][1]){const a=KP[i-1],b=KP[i],k=(y-a[1])/(b[1]-a[1]||1);return a[0]+(b[0]-a[0])*k-.004}return KP[KP.length-1][0]-.004}
// how long the stove and the kettle last, as words
function hm(sec){sec=Math.max(0,sec);const d=Math.floor(sec/86400),h=Math.floor(sec%86400/3600),m=Math.floor(sec%3600/60);return d?`${d}일${h?' '+h+'시간':''}`:h?`${h}시간${m?' '+m+'분':''}`:m?`${m}분`:'1분 미만'}
// where the nursery stands: a low stand with the tank in front of the back wall, the stove against the wall to its right, logs and buckets beside the stove
const NL={sx:-.4,sz:-1.72,sw:.98,sd:.42,sh:.4,tx:-.51,tw:.6,td:.34,th:.32,kx:.34,kz:-2.2,bx:-.03,wx:.64,wz:-1.92,ux:.9,uz:-1.86};
NL.fy=NL.sh+.02+.035;NL.ix=NL.tw/2-.03;NL.iz=NL.td/2-.03;
const NEST={x:.02,z:.01};
const NUR={ok:false,busy:false,g:null,cam:'tank',camT:0,yaw:0,pitch:0,drag:null,egg:null,eggs:[],sel:'',pickT:0,hatch:-1,cup:null,cap:null,crackN:-1,
  B:{x:.05,z:.02,a:Math.PI/2,v:0,want:0,cyc:0,gk:0,tx:.05,tz:.02,idle:2,busy:0,chomp:0,nod:0,sleep:0,cool:6,joy:0,lunge:0,turn:false,look:0},
  F:[],fx:[],anim:null,dialT:0,dialK:'',fogK:-1,wall:0,evo:false,obs:[]};
const nurOn=()=>!!S&&S.stage<2;
const envOK=N=>N.t>=TLO&&N.t<=THI&&N.h>=HLO;
const grow=n=>{if(S&&(S.stage===1||S.stage===2)&&!NUR.evo)S.grow+=n};

/* --- the tank's weather: logs burn down, the stove warms the room towards a level set by what is burning, water on the hot plate boils into steam --- */
// one log holds the tank at about 26 degrees, two at 28, three at 29; a fourth tips it past 30 for a while, so the most for a night is four
function envStep(N,dt){
  if(N.fuel>0)N.fuel=Math.max(0,N.fuel-dt/BURN);
  const f=N.fuel>0?Math.min(1,.35+N.fuel*.22):0;N.fire=f;
  const teq=N.fuel>0?AMB+(4.3+1.2*N.fuel)*(1-Math.exp(-4*N.fuel)):AMB;N.t+=(teq-N.t)*Math.min(1,dt/(teq>N.t?30:120));
  N.potK=Math.max(0,Math.min(1,N.potK+(f>.15?dt/40:-dt/300)));
  const boil=N.pot>0&&N.potK>=1?1:0;N.boil=boil;if(boil)N.pot=Math.max(0,N.pot-dt/POTS);
  N.h+=boil?(92-N.h)*Math.min(1,dt/60):(50-8*f-N.h)*Math.min(1,dt/1800);N.h=Math.max(25,Math.min(99,N.h))}
// time away from the screen: the stove goes on burning and the egg (or baby) goes on growing while the tank stays right, the baby only while it is still fed
// (its hunger falls as it does in decay); the step that ends a stage is left for the player to see
function envAway(sec,h0){if(!S||S.stage>1)return;const N=S.nur;sec=Math.min(sec,7*86400);const st=sec>86400?20:sec>3600?5:2;let h=h0==null?S.hunger:h0;
  for(let t=0;t<sec;t+=st){envStep(N,st);h-=10*st/3600;if(S.stage===0&&S.egg&&envOK(N))S.grow=Math.min(HATCH-.5,S.grow+st);else if(S.stage===1&&envOK(N)&&h>=25)S.grow=Math.min(GST[1].need-.5,S.grow+st)}}
function nurFix(){const N=S.nur&&typeof S.nur==='object'?S.nur:(S.nur={}),num=(v,d,a,b)=>{v=+v;return isFinite(v)?Math.max(a,Math.min(b,v)):d};
  N.t=num(N.t,AMB,0,45);N.h=num(N.h,55,20,99);N.fuel=num(N.fuel,0,0,FUELMAX);N.wood=Math.floor(num(N.wood,0,0,WOODMAX));N.pot=num(N.pot,0,0,POTMAX);N.potK=num(N.potK,0,0,1);N.water=Math.floor(num(N.water,0,0,WATERMAX))}

/* --- the egg's colour carried into the turtle: shell and skin are turned round the colour wheel where they are green, and left alone where they are not --- */
const TINT={hue:{value:0},sat:{value:1},ok:false};
function tintInit(){if(TINT.ok||!W.turtle)return;TINT.ok=true;const seen=new Set();
  W.turtle.traverse(o=>{const m=o.isMesh&&o.material;if(!m||seen.has(m)||!/turtle_(shell|skin)/.test(m.name||''))return;seen.add(m);
    m.onBeforeCompile=sh=>{sh.uniforms.tHue=TINT.hue;sh.uniforms.tSat=TINT.sat;
      sh.fragmentShader='uniform float tHue,tSat;\nvec3 tHsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-10)),d/(q.x+1e-10),q.x);}\n'+
        'vec3 tRgb(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}\n'+
        sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(tHue!=0.){vec3 hv=tHsv(diffuseColor.rgb);float tw=smoothstep(.1,.15,hv.x)*(1.-smoothstep(.48,.54,hv.x));hv.x=fract(hv.x+tHue*tw);hv.y*=mix(1.,tSat,tw);diffuseColor.rgb=tRgb(hv);}')};
    m.customProgramCacheKey=()=>'ttint';m.needsUpdate=true})}
function tintSet(){tintInit();const e=EGG[S&&S.egg]||EGG.green;TINT.hue.value=e.hue;TINT.sat.value=e.sat}

/* --- the yolk sac: under the baby's belly, between its legs --- */
function yolkMake(){if(W.yolk||!W.body)return;const pl=W.hitBody[1]||W.hitBody[0];W.turtle.updateMatrixWorld(true);
  const bb=new THREE.Box3();if(pl){pl.geometry.computeBoundingBox();bb.copy(pl.geometry.boundingBox).applyMatrix4(pl.matrixWorld).applyMatrix4(new THREE.Matrix4().copy(W.body.matrixWorld).invert())}
  const s=W.turtle.scale.x||1,cx=pl?(bb.min.x+bb.max.x)/2:0,by=pl?bb.min.y:-.03,len=pl?(bb.max.x-bb.min.x):.3*s;
  const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshPhysicalMaterial({color:lc('#f3b236'),roughness:.32,clearcoat:.7,clearcoatRoughness:.18,sheen:.6,sheenColor:new THREE.Color(1,.86,.5),emissive:lc('#7a4300'),emissiveIntensity:.22}));
  const r=len*.115;m.scale.set(r*1.15,r*.8,r*1.05);m.position.set(cx-len*.04,by+r*.25,0);m.castShadow=true;W.body.add(m);W.yolk=m;m.visible=false;
  // how far the sac hangs below the feet: the baby stands that much higher, resting on it
  W.turtle.updateMatrixWorld(true);const yb=new THREE.Box3().setFromObject(m),inv=new THREE.Matrix4().copy(W.turtle.matrixWorld).invert(),lo=V().set(0,yb.min.y,0);lo.x=W.turtle.position.x;lo.z=W.turtle.position.z;lo.applyMatrix4(inv);NUR.yolkR=Math.max(0,-lo.y)*.85}

/* --- shapes --- */
function eggGeo(r,h,t0,t1,jag){t0=t0||0;t1=t1==null?1:t1;const pts=[],n=26,R=t=>r*Math.pow(Math.sin(Math.PI*t),.82)*(1.05-.1*t);
  for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n;pts.push(new THREE.Vector2(Math.max(.0006,R(t)),-h/2+h*t))}
  const g=new THREE.LatheGeometry(pts,30);
  if(jag){const p=g.attributes.position,ring=jag>0?n:0;for(let q=0;q<=30;q++){const i=q*(n+1)+ring;p.setY(i,p.getY(i)+(q%2?.0045:-.0045)*(jag>0?1:-1))}p.needsUpdate=true;g.computeVertexNormals()}
  return g}
function eggTex(k,crack){const e=EGG[k],c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),r=rng(k.length*31+7);
  const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,e.c);g.addColorStop(1,shade(e.c,.94));x.fillStyle=g;x.fillRect(0,0,256,128);
  for(let i=0;i<70;i++){const a=r()*256,b=10+r()*108,s=1+r()*4.5;x.fillStyle=i%5?e.d:shade(e.d,.8);x.globalAlpha=.35+r()*.45;x.beginPath();x.ellipse(a,b,s*1.3,s,r()*3,0,7);x.fill()}
  for(let i=0;i<160;i++){x.fillStyle='rgba(255,255,255,.18)';x.globalAlpha=1;x.fillRect(r()*256,r()*128,1.5,1.5)}
  if(crack>0){x.globalAlpha=1;x.strokeStyle='rgba(70,45,30,.85)';x.lineCap='round';x.lineJoin='round';const rc=rng(99);
    for(let L=0;L<crack;L++){let px=20+L*58+rc()*20,py=64+(rc()-.5)*14;x.lineWidth=2.2-L*.25;x.beginPath();x.moveTo(px,py);
      for(let s=0;s<6;s++){px+=7+rc()*9;py+=(s%2?1:-1)*(5+rc()*7);x.lineTo(px,py);if(rc()<.4){x.moveTo(px,py);x.lineTo(px+4,py+(rc()<.5?-9:9));x.moveTo(px,py)}}x.stroke()}}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function eggMat(k,crack){return new THREE.MeshPhysicalMaterial({map:eggTex(k,crack||0),roughness:.5,clearcoat:.25,clearcoatRoughness:.4,sheen:.4,sheenColor:new THREE.Color(1,1,1),sheenRoughness:.6})}
function eggMesh(k){const m=new THREE.Mesh(eggGeo(.03,.07),eggMat(k));m.castShadow=true;m.receiveShadow=true;m.userData.egg=k;return m}
// a ring of numbers for the dial on the tank: degrees on the left, damp on the right, green where it should be
function dialDraw(x,N){const W_=256;x.clearRect(0,0,W_,W_);x.fillStyle='#fbf8ef';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.lineWidth=8;x.strokeStyle='#d9d2c2';x.stroke();
  const arc=(a0,a1,col,w,r)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.arc(128,128,r,a0,a1);x.stroke()};
  // temperature: 15..40 from 7 o'clock up to 11 o'clock on the left; damp: 30..100 from 5 o'clock up to 1 o'clock on the right
  const tA=v=>Math.PI*(.72+.56*Math.max(0,Math.min(1,(v-15)/25))),hA=v=>Math.PI*(.28-.56*Math.max(0,Math.min(1,(v-30)/70)));
  arc(tA(15),tA(40),'#e6dfcf',14,96);arc(tA(TLO),tA(THI),'#5fbf5c',14,96);arc(hA(100),hA(30),'#e6dfcf',14,96);arc(hA(100),hA(HLO),'#5aaee0',14,96);
  x.fillStyle='#3a3a3a';x.font='bold 30px sans-serif';x.textAlign='center';x.fillText('°C',66,140);x.fillText('%',190,140);
  x.font='bold 34px sans-serif';x.fillStyle=envOK(N)?'#2f8a3a':'#c0462e';x.fillText(N.t.toFixed(0),66,182);x.fillText(Math.round(N.h),190,182);
  const nd=(a,col)=>{x.strokeStyle=col;x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(128+Math.cos(a)*18,128+Math.sin(a)*18);x.lineTo(128+Math.cos(a)*104,128+Math.sin(a)*104);x.stroke()};
  nd(tA(N.t),'#d6452f');nd(hA(N.h),'#2477b5');x.fillStyle='#444';x.beginPath();x.arc(128,128,13,0,7);x.fill()}
function flameTex(){const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(32,92,2,32,80,58);
  g.addColorStop(0,'rgba(255,250,210,1)');g.addColorStop(.25,'rgba(255,196,80,.95)');g.addColorStop(.55,'rgba(255,110,30,.55)');g.addColorStop(1,'rgba(200,40,10,0)');
  x.fillStyle=g;x.beginPath();x.moveTo(32,4);x.bezierCurveTo(58,52,62,96,32,124);x.bezierCurveTo(2,96,6,52,32,4);x.fill();const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
function mistTex(){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),r=rng(5);
  const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.6,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,.2)');x.fillStyle=g;x.fillRect(0,0,256,128);
  for(let i=0;i<260;i++){const a=r()*256,b=r()*128,s=.8+r()*2.6;x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(a,b,s,0,7);x.fill();x.fillStyle='rgba(120,140,150,.25)';x.beginPath();x.arc(a+s*.3,b+s*.4,s*.7,0,7);x.fill()}
  for(let i=0;i<14;i++){const a=r()*256,b=r()*60,l=30+r()*70;const g2=x.createLinearGradient(0,b,0,b+l);g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(1,'rgba(255,255,255,.9)');x.clearRect(a,b,2.2,l);x.fillStyle=g2;x.fillRect(a+2.2,b+l-6,2,6)}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
// fire brick for the firebox: rows of bricks with dark joints, sooted towards the top
function brickTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=rng(41);x.fillStyle='#3d2f27';x.fillRect(0,0,256,256);
  for(let row=0;row<8;row++)for(let i=-1;i<5;i++){const bx=i*64+(row%2)*32+2,by=row*32+2,v=r();x.fillStyle=`rgb(${150+v*40|0},${70+v*25|0},${45+v*18|0})`;x.fillRect(bx,by,60,28);
    for(let k=0;k<14;k++){x.fillStyle=`rgba(${r()<.5?60:200},${r()<.5?30:120},20,.18)`;x.fillRect(bx+r()*56,by+r()*25,2+r()*3,2+r()*2)}}
  const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(12,8,6,.82)');g.addColorStop(.55,'rgba(20,12,8,.45)');g.addColorStop(1,'rgba(20,12,8,.15)');x.fillStyle=g;x.fillRect(0,0,256,256);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
// the bed of embers: grey ash with coals that glow when the fire is in
function coalTex(){const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d'),r=rng(77);x.fillStyle='#4a4440';x.fillRect(0,0,256,256);
  for(let i=0;i<220;i++){const a=r()*256,b=r()*256,s=3+r()*9,h=r();const g=x.createRadialGradient(a,b,0,a,b,s);
    g.addColorStop(0,h<.55?`rgba(255,${150+r()*80|0},60,1)`:'rgba(70,60,55,1)');g.addColorStop(.6,h<.55?'rgba(220,70,20,.9)':'rgba(40,34,30,.9)');g.addColorStop(1,'rgba(30,24,20,0)');x.fillStyle=g;x.beginPath();x.arc(a,b,s,0,7);x.fill()}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
// charred bark: black with glowing cracks, the cracks used as the glow
function charTex(){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),r=rng(13);x.fillStyle='#000';x.fillRect(0,0,256,128);x.lineCap='round';
  for(let i=0;i<46;i++){let a=r()*256,b=r()*128;x.strokeStyle=`rgba(255,${120+r()*90|0},40,${.5+r()*.5})`;x.lineWidth=1+r()*2.2;x.beginPath();x.moveTo(a,b);for(let k=0;k<4;k++){a+=(r()-.5)*30;b+=6+r()*10;x.lineTo(a,b)}x.stroke()}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
// the flames over the logs, drawn afresh a dozen times a second
function flameDraw(x,f){x.clearRect(0,0,128,128);if(f<=0)return;
  for(let i=0;i<7;i++){const cx=14+i*16.5+Math.sin(tm*5+i*1.7)*4,h=(52+60*f)*(.62+.38*Math.sin(tm*(8+i*.9)+i*2.1)),w=10+5*Math.sin(tm*6+i);
    const g=x.createLinearGradient(0,126,0,126-h);g.addColorStop(0,'rgba(255,240,190,.95)');g.addColorStop(.28,'rgba(255,185,70,.9)');g.addColorStop(.68,'rgba(235,85,20,.5)');g.addColorStop(1,'rgba(190,35,10,0)');
    x.fillStyle=g;x.beginPath();x.moveTo(cx-w,126);x.quadraticCurveTo(cx-w*.7,126-h*.45,cx+Math.sin(tm*7+i)*6,126-h);x.quadraticCurveTo(cx+w*.7,126-h*.45,cx+w,126);x.fill()}}
// running water for the stream from the bucket: pale streaks along it
function streamTex(){const c=document.createElement('canvas');c.width=128;c.height=32;const x=c.getContext('2d'),r=rng(9);x.fillStyle='#bfe5f1';x.fillRect(0,0,128,32);
  for(let i=0;i<40;i++){x.fillStyle=`rgba(255,255,255,${.25+r()*.5})`;x.fillRect(r()*128,r()*32,8+r()*30,1+r()*2)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;return t}
/* --- building the nursery: stand, tank, basket of eggs, stove with its pot and chimney, the log pile and the water buckets --- */
const LOGM={};
function logMats(){if(LOGM.side)return LOGM;LOGM.side=pmt('bark',1,1.2,{c:'#a88664'});
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'#c9965c');g.addColorStop(.85,'#e2b884');g.addColorStop(.9,'#7a5232');g.addColorStop(1,'#5b3c22');
  x.fillStyle=g;x.fillRect(0,0,128,128);x.strokeStyle='rgba(120,75,35,.45)';for(let r=8;r<56;r+=5+Math.random()*4){x.lineWidth=1+Math.random();x.beginPath();x.arc(64+Math.random()*2,64+Math.random()*2,r,0,7);x.stroke()}
  x.strokeStyle='rgba(90,50,20,.5)';x.lineWidth=1.5;for(let i=0;i<4;i++){const a=Math.random()*6.3;x.beginPath();x.moveTo(64,64);x.lineTo(64+Math.cos(a)*50,64+Math.sin(a)*50);x.stroke()}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;LOGM.end=new THREE.MeshStandardMaterial({map:t,roughness:.85});
  // the split face of a half log: pale wood with grain along it
  const c2=document.createElement('canvas');c2.width=128;c2.height=128;const y=c2.getContext('2d');y.fillStyle='#e6c495';y.fillRect(0,0,128,128);for(let i=0;i<40;i++){y.strokeStyle=`rgba(150,100,55,${.15+Math.random()*.25})`;y.lineWidth=1+Math.random()*2;const x0=Math.random()*128;y.beginPath();y.moveTo(x0,0);y.bezierCurveTo(x0+6,40,x0-6,80,x0+3,128);y.stroke()}
  const t2=new THREE.CanvasTexture(c2);t2.encoding=THREE.sRGBEncoding;LOGM.split=new THREE.MeshStandardMaterial({map:t2,roughness:.8});return LOGM}
// a log lying along z: bark round it, rings at both ends
function logMesh(r,l){const L=logMats(),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.02,l,18),[L.side,L.end,L.end]);m.rotation.x=Math.PI/2;m.castShadow=true;m.receiveShadow=true;return m}
// one half of a split log: the round side of bark and the flat split face (along z)
function halfLog(r,l){const L=logMats(),g=new THREE.CylinderGeometry(r,r,l,14,1,false,0,Math.PI);g.clearGroups();g.addGroup(0,g.index.count,0);
  const sh=new THREE.Mesh(g,L.side);const face=new THREE.Mesh(new THREE.PlaneGeometry(l,2*r),L.split);face.rotation.set(0,-Math.PI/2,Math.PI/2);
  const o=new THREE.Group();o.add(sh,face);sh.castShadow=face.castShadow=true;o.userData.r=r;return o}
function bucketMesh(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:lc('#aab4bb'),roughness:.32,metalness:.85,side:THREE.DoubleSide}),V2=(a,b)=>new THREE.Vector2(a,b);
  const b=new THREE.Mesh(new THREE.LatheGeometry([V2(0,.004),V2(.066,.004),V2(.068,.0),V2(.084,.16),V2(.088,.163),V2(.081,.16),V2(.064,.012),V2(0,.012)],28),m);b.castShadow=true;b.receiveShadow=true;g.add(b);
  for(const y of [.05,.11]){const r=new THREE.Mesh(new THREE.TorusGeometry(.0715+y*.105,.0028,6,36),m);r.rotation.x=Math.PI/2;r.position.y=y;g.add(r)}
  const h=new THREE.Mesh(new THREE.TorusGeometry(.086,.0035,6,24,Math.PI),new THREE.MeshStandardMaterial({color:lc('#6f777d'),roughness:.4,metalness:.8}));h.position.y=.16;h.rotation.y=.3;g.add(h);
  const w=new THREE.Mesh(new THREE.CircleGeometry(.08,28),new THREE.MeshStandardMaterial({color:lc('#8ec7d6'),roughness:.06,metalness:.1,transparent:true,opacity:.86}));w.rotation.x=-Math.PI/2;w.position.y=.13;g.add(w);g.userData.water=w;return g}
function nurBuild(){if(NUR.g)return;const g=new THREE.Group();g.name='nursery';scene.add(g);NUR.g=g;NUR.pk={eggs:[],stove:[],pot:[],wood:[],bucket:[]};
  const wood=pmt('plank',1.4,.6,{c:'#caa47c'}),wood2=pmt('plank',1,.5,{c:'#a77b54'});
  // the stand: a low table with a shelf under it
  const st=new THREE.Group();st.position.set(NL.sx,0,NL.sz);g.add(st);
  prb(st,NL.sw,.035,NL.sd,.012,wood,0,NL.sh-.035,0);for(const x of [-1,1])for(const z of [-1,1])pbx(st,.04,NL.sh-.035,.04,wood2,x*(NL.sw/2-.04),0,z*(NL.sd/2-.04));
  pbx(st,NL.sw-.08,.02,NL.sd-.08,wood2,0,.07,0);pbx(st,.22,.045,.15,'#e7efe9',-.22,.09,.02);pbx(st,.2,.01,.14,'#c9ddd6',-.22,.135,.02);
  pcy(st,.042,.042,.085,'#d9573f',.1,.09,.03);pcy(st,.043,.043,.008,'#e8e2d0',.1,.175,.03);pcy(st,.032,.032,.06,'#5f9fc8',.22,.09,-.04);
  pao(g,NL.sx,NL.sz,NL.sw+.14,NL.sd+.16);
  // the tank: glass on a black frame
  const tk=new THREE.Group();tk.position.set(NL.tx,NL.sh,NL.sz);g.add(tk);NUR.tank=tk;const W2=NL.tw/2,D2=NL.td/2,H=NL.th;
  const fr=new THREE.MeshStandardMaterial({color:lc('#2d3237'),roughness:.42,metalness:.55});
  pbx(tk,NL.tw,.02,NL.td,fr,0,0,0);for(const [w,d,x,z] of [[NL.tw,.012,0,D2-.006],[NL.tw,.012,0,-D2+.006],[.012,NL.td,W2-.006,0],[.012,NL.td,-W2+.006,0]])pbx(tk,w,.014,d,fr,x,H-.014,z);
  const seam=new THREE.MeshStandardMaterial({color:lc('#c8d4d2'),roughness:.3,transparent:true,opacity:.55});for(const x of [-1,1])for(const z of [-1,1])pbx(tk,.007,H-.034,.007,seam,x*(W2-.004),.02,z*(D2-.004));
  const glass=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.04,metalness:0,transparent:true,opacity:.1,envMapIntensity:1.6,clearcoat:1,clearcoatRoughness:.04,depthWrite:false,side:THREE.DoubleSide});
  const mistM=new THREE.MeshBasicMaterial({map:mistTex(),transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});NUR.mistM=mistM;
  const pane=(w,h,x,y,z,ry,m,ro)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.rotation.y=ry;p.renderOrder=ro;tk.add(p);return p};
  const gh=H-.034,gy=.02+gh/2;pane(NL.tw-.01,gh,0,gy,D2,0,glass,4);pane(NL.tw-.01,gh,0,gy,-D2,0,glass,4);pane(NL.td-.01,gh,W2,gy,0,Math.PI/2,glass,4);pane(NL.td-.01,gh,-W2,gy,0,Math.PI/2,glass,4);
  NUR.mist=[pane(NL.tw-.02,gh*.96,0,gy,D2-.003,0,mistM,5),pane(NL.td-.02,gh*.96,W2-.003,gy,0,Math.PI/2,mistM,5),pane(NL.td-.02,gh*.96,-W2+.003,gy,0,Math.PI/2,mistM,5)];
  // inside: damp coco soil, a water dish, a half log to hide under, a fern and moss
  const soilT=ptx('soil').clone();soilT.repeat.set(.7,.4);soilT.needsUpdate=true;const soil=new THREE.MeshStandardMaterial({map:soilT,color:lc('#6a4a34'),roughness:1});
  pbx(tk,NL.tw-.012,.035,NL.td-.012,soil,0,.02,0);const fy=.055;
  const dish=new THREE.Group();dish.position.set(.19,fy-.004,.065);tk.add(dish);
  const V2=(a,b)=>new THREE.Vector2(a,b);const dm=new THREE.Mesh(new THREE.LatheGeometry([V2(0,0),V2(.066,0),V2(.074,.006),V2(.072,.019),V2(.066,.02),V2(.06,.007),V2(0,.007)],28),new THREE.MeshStandardMaterial({color:lc('#b7b3a6'),roughness:.7}));dm.castShadow=dm.receiveShadow=true;dish.add(dm);
  const dw=new THREE.Mesh(new THREE.CircleGeometry(.062,28),new THREE.MeshPhysicalMaterial({color:lc('#a6d6e0'),roughness:.05,transparent:true,opacity:.6,envMapIntensity:1.4,depthWrite:false}));dw.rotation.x=-Math.PI/2;dw.position.y=.015;dw.renderOrder=3;dish.add(dw);
  const hg=new THREE.CylinderGeometry(.052,.052,.15,18,1,true,-Math.PI/2,Math.PI);hg.rotateX(-Math.PI/2);hg.rotateY(Math.PI/2);
  const hide=new THREE.Mesh(hg,new THREE.MeshStandardMaterial({map:pmt('bark',.6,.4,{c:'#9a7a58'}).map,color:lc('#9a7a58'),roughness:.95,side:THREE.DoubleSide}));hide.position.set(-.19,fy-.004,-.055);hide.castShadow=hide.receiveShadow=true;tk.add(hide);
  const leaf=new THREE.MeshStandardMaterial({color:lc('#4f9a47'),roughness:.7,side:THREE.DoubleSide}),fern=new THREE.Group();fern.position.set(-.235,fy,.095);tk.add(fern);
  for(let i=0;i<9;i++){const a=i/9*6.28+.3,l=new THREE.Mesh(new THREE.SphereGeometry(1,10,6),leaf);l.scale.set(.012,.003,.055+.012*(i%3));l.position.set(Math.cos(a)*.03,.03+.01*(i%2),Math.sin(a)*.03);l.rotation.set(-.5,-a+Math.PI/2,0);l.rotation.order='YXZ';l.rotation.y=-a+Math.PI/2;l.rotation.x=-.55;l.castShadow=true;fern.add(l)}
  pcy(fern,.006,.008,.03,'#5a7a3a',0,0,0);
  const moss=new THREE.MeshStandardMaterial({color:lc('#6faa4c'),roughness:1});for(const [x,z,s] of [[-.1,.1,.03],[.07,-.1,.025],[.24,-.08,.022],[-.04,-.09,.02],[NEST.x-.045,NEST.z+.03,.018],[NEST.x+.05,NEST.z-.02,.016],[NEST.x+.01,NEST.z+.05,.015]]){const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),moss);m.scale.set(s,s*.3,s*.8);m.position.set(x,fy,z);m.receiveShadow=true;tk.add(m)}
  for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),pm(['#a9a397','#8f8a80','#c2bcae'][i%3],.8));const s=.007+.004*(i%3);m.scale.set(s,s*.55,s*.8);m.position.set(-.26+i*.085,fy,.13-(i%2)*.012);m.castShadow=true;tk.add(m)}
  // the nest: a ring of moss round a little hollow
  const nest=new THREE.Mesh(new THREE.TorusGeometry(.04,.01,8,24),moss);nest.rotation.x=Math.PI/2;nest.scale.z=.5;nest.position.set(NEST.x,fy+.002,NEST.z);tk.add(nest);
  NUR.obs=[{x:.19,z:.065,r:.08},{x:-.19,z:-.055,r:.085,box:[.085,.06]},{x:-.235,z:.095,r:.06}];
  // the dial: degrees and damp, stuck inside the front glass
  const dc=document.createElement('canvas');dc.width=dc.height=256;const dtx=new THREE.CanvasTexture(dc);dtx.encoding=THREE.sRGBEncoding;dtx.anisotropy=4;NUR.dial={x:dc.getContext('2d'),t:dtx};
  const dial=new THREE.Mesh(new THREE.CircleGeometry(.046,32),new THREE.MeshStandardMaterial({map:dtx,roughness:.35}));dial.position.set(W2-.075,H-.1,D2-.006);dial.renderOrder=6;tk.add(dial);
  const dr=new THREE.Mesh(new THREE.TorusGeometry(.047,.0045,8,32),new THREE.MeshStandardMaterial({color:lc('#e9ecea'),roughness:.3,metalness:.2}));dr.position.copy(dial.position);dr.position.z-=.002;tk.add(dr);
  // the basket the eggs come in
  const bk=new THREE.Group();bk.position.set(NL.bx,NL.sh,NL.sz+.02);g.add(bk);NUR.basket=bk;const wick=pmt('thatch',2.2,.5,{c:'#c49a5c'});
  const bl=new THREE.Mesh(new THREE.LatheGeometry([V2(0,0),V2(.085,0),V2(.106,.06),V2(.112,.066),V2(.1,.064),V2(.08,.01),V2(0,.01)],28),wick);bl.castShadow=bl.receiveShadow=true;bk.add(bl);
  const str=new THREE.Mesh(new THREE.CircleGeometry(.098,24),pmt('thatch',1,1,{c:'#e2c67c'}));str.rotation.x=-Math.PI/2;str.position.y=.042;bk.add(str);
  for(let i=0;i<16;i++){const a=i/16*6.28,s=new THREE.Mesh(new THREE.CylinderGeometry(.0015,.0015,.05,4),pm('#e8cf8a',.9));s.position.set(Math.cos(a)*.085,.06,Math.sin(a)*.085);s.rotation.set(Math.random()-.5,0,1.2+Math.random()*.4);bk.add(s)}
  NUR.eggs=[];EGGK.forEach((k,i)=>{const m=eggMesh(k),p=[[-.046,.066,.022],[.046,.066,.022],[0,.07,-.034]][i];m.position.set(p[0],p[1],p[2]);m.rotation.set(0,i*.7,i===2?1.3:-1.25*(i?1:-1));
    bk.add(m);NUR.eggs.push({k,m,home:m.position.clone(),rz:m.rotation.z,lift:0});NUR.pk.eggs.push(m)});
  // the stove: cast iron on four legs. Its front is a frame round the mouth of a firebox lined with fire brick, where the logs lie on a grate;
  // the door has a glass window onto that fire. A kettle sits on the hot plate and a pipe runs up to the wall.
  const iron=new THREE.MeshStandardMaterial({color:lc('#2c2d31'),roughness:.52,metalness:.62}),iron2=new THREE.MeshStandardMaterial({color:lc('#3d3f45'),roughness:.38,metalness:.72});
  const sv=new THREE.Group();sv.position.set(NL.kx,0,NL.kz);g.add(sv);NUR.stove=sv;
  for(const x of [-1,1])for(const z of [-1,1])pmk(sv,new THREE.CylinderGeometry(.02,.026,.13,12),iron,x*.16,.065,z*.13);
  const FB=NUR.FB={x:.105,y0:.215,y1:.385,z0:-.04,z1:.17};
  const rr=(sh,x0,y0,x1,y1,r)=>{sh.moveTo(x0+r,y0);sh.lineTo(x1-r,y0);sh.quadraticCurveTo(x1,y0,x1,y0+r);sh.lineTo(x1,y1-r);sh.quadraticCurveTo(x1,y1,x1-r,y1);sh.lineTo(x0+r,y1);sh.quadraticCurveTo(x0,y1,x0,y1-r);sh.lineTo(x0,y0+r);sh.quadraticCurveTo(x0,y0,x0+r,y0);return sh};
  const hole=(x0,y0,x1,y1)=>{const h=new THREE.Path();h.moveTo(x0,y0);h.lineTo(x0,y1);h.lineTo(x1,y1);h.lineTo(x1,y0);h.lineTo(x0,y0);return h};
  const back=prb(sv,.4,.34,.13,.025,iron,0,.13,-.105);
  const fs=rr(new THREE.Shape(),-.2,.13,.2,.47,.025);fs.holes.push(hole(-FB.x,FB.y0,FB.x,FB.y1));
  const fg=new THREE.ExtrudeGeometry(fs,{depth:.213,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelOffset:-.006,bevelSegments:2,curveSegments:4});fg.translate(0,0,-.049);
  const front=pmk(sv,fg,iron,0,0,0),top=prb(sv,.44,.026,.38,.01,iron2,0,.47,0);
  // the firebox: brick walls, a grate, a bed of embers, the logs burning on it and the flames over them
  const brick=new THREE.MeshStandardMaterial({map:brickTex(),roughness:.95,emissive:lc('#ff5a1a'),emissiveIntensity:0});NUR.brickM=brick;
  const FW=FB.x*2,FH=FB.y1-FB.y0,FD=FB.z1-FB.z0,fmy=(FB.y0+FB.y1)/2,fmz=(FB.z0+FB.z1)/2;
  const lin=(w,h,x,y,z,rx,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),brick);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0);m.receiveShadow=true;sv.add(m);return m};
  lin(FW,FH,0,fmy,FB.z0+.001);lin(FD,FH,-FB.x+.001,fmy,fmz,0,Math.PI/2);lin(FD,FH,FB.x-.001,fmy,fmz,0,-Math.PI/2);lin(FW,FD,0,FB.y1-.001,fmz,Math.PI/2,0);lin(FW,FD,0,FB.y0+.001,fmz,-Math.PI/2,0);
  for(let i=0;i<5;i++)pmk(sv,new THREE.CylinderGeometry(.0035,.0035,FD-.02,6),iron2,-.08+i*.04,FB.y0+.006,fmz,{rx:Math.PI/2,ns:true});
  const coal=new THREE.Mesh(new THREE.PlaneGeometry(FW-.012,FD-.03),new THREE.MeshBasicMaterial({map:coalTex(),toneMapped:false}));coal.rotation.x=-Math.PI/2;coal.position.set(0,FB.y0+.011,fmz);sv.add(coal);NUR.coal=coal;
  const charM=new THREE.MeshStandardMaterial({color:lc('#3b2616'),roughness:.9,emissive:lc('#ff5512'),emissiveMap:charTex(),emissiveIntensity:0}),charE=new THREE.MeshStandardMaterial({color:lc('#4a2e1c'),roughness:.9,emissive:lc('#ff6a20'),emissiveIntensity:0});NUR.charM=charM;NUR.charE=charE;
  NUR.SL=[[-.062,0,.065,-.06],[.062,0,.065,.07],[0,0,.07,-.03],[-.031,1,.06,.1],[.031,1,.06,-.08]];NUR.inLog=[];
  for(let i=0;i<FUELMAX;i++){const [x,row,z,rz]=NUR.SL[i],m=new THREE.Mesh(new THREE.CylinderGeometry(.0235,.0245,.17,14),[charM,charE,charE]);m.rotation.set(Math.PI/2,0,rz);m.position.set(x,FB.y0+.03+row*.042,z);m.visible=false;m.castShadow=true;sv.add(m);NUR.inLog.push(m)}
  const flc=document.createElement('canvas');flc.width=128;flc.height=128;const flt=new THREE.CanvasTexture(flc);flt.encoding=THREE.sRGBEncoding;NUR.fl={x:flc.getContext('2d'),t:flt,acc:1,q:[]};
  const flm=new THREE.MeshBasicMaterial({map:flt,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});
  for(const [x,z,s] of [[-.042,.05,1],[.042,.075,.92],[0,.105,.8]])for(const ry of [-.55,.55]){const geo=new THREE.PlaneGeometry(.12*s,.15*s);geo.translate(0,.075*s,0);const m=new THREE.Mesh(geo,flm);m.position.set(x,FB.y0+.028,z);m.rotation.y=ry;m.renderOrder=7;sv.add(m);NUR.fl.q.push({m,ph:Math.random()*6.3})}
  // the door: hinged on the left, a window of heat-proof glass in it, a handle with a wooden knob on the right
  const door=new THREE.Group();door.position.set(-.125,.3,FB.z1);sv.add(door);NUR.door=door;
  const ds=rr(new THREE.Shape(),0,-.095,.25,.095,.012),WX0=.05,WX1=.2,WY0=-.052,WY1=.044;ds.holes.push(hole(WX0,WY0,WX1,WY1));
  const dg=new THREE.ExtrudeGeometry(ds,{depth:.01,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelOffset:-.003,bevelSegments:2,curveSegments:4});dg.translate(0,0,.003);const dslab=pmk(door,dg,iron2,0,0,0);
  for(const [w,h,x,y] of [[WX1-WX0+.016,.007,(WX0+WX1)/2,WY1+.0035],[WX1-WX0+.016,.007,(WX0+WX1)/2,WY0-.0035],[.007,WY1-WY0,WX0-.0035,(WY0+WY1)/2],[.007,WY1-WY0,WX1+.0035,(WY0+WY1)/2]])pmk(door,new THREE.BoxGeometry(w,h,.005),iron,x,y,.0175);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(WX1-WX0+.004,WY1-WY0+.004),new THREE.MeshPhysicalMaterial({color:lc('#ffd6a0'),roughness:.06,metalness:0,transparent:true,opacity:.2,clearcoat:1,clearcoatRoughness:.05,depthWrite:false}));gl.position.set((WX0+WX1)/2,(WY0+WY1)/2,.008);gl.renderOrder=8;door.add(gl);
  pmk(door,new THREE.CylinderGeometry(.008,.008,.05,10),iron2,.225,-.005,.03,{rx:Math.PI/2});psp(door,.013,'#8a6a48',.225,-.005,.055);
  for(const y of [-.06,.06])pmk(door,new THREE.CylinderGeometry(.0065,.0065,.03,10),iron2,0,y,.008);
  pbx(sv,.22,.04,.012,iron2,0,.15,FB.z1+.002);for(let i=0;i<4;i++)pbx(sv,.006,.2,.022,iron2,-.203,.2,-.12+i*.08);
  NUR.pk.stove.push(back,front,top,dslab);
  const ch=pmk(sv,new THREE.CylinderGeometry(.046,.046,1.46,20),iron,0,.495+.73,-.1);pmk(sv,new THREE.CylinderGeometry(.052,.052,.04,20),iron2,0,.515,-.1);
  pmk(sv,new THREE.CylinderGeometry(.046,.046,.2,20),iron,0,1.93,-.19,{rx:Math.PI/2});pmk(sv,new THREE.TorusGeometry(.05,.008,8,20),iron2,0,1.93,-.28);
  // the kettle: red enamel with a dark rim, a lid hinged at the back, a spout to the front left and a handle at the back
  const pot=new THREE.Group();pot.position.set(.07,.496,.03);sv.add(pot);NUR.pot=pot;
  const enamel=new THREE.MeshStandardMaterial({color:lc('#c94a3b'),roughness:.26,metalness:.05}),cream=new THREE.MeshStandardMaterial({color:lc('#f1ede2'),roughness:.35,side:THREE.BackSide}),rim=new THREE.MeshStandardMaterial({color:lc('#23262b'),roughness:.35,metalness:.3});
  const kb=new THREE.Mesh(new THREE.LatheGeometry(KP.map(p=>V2(p[0],p[1])),32),enamel);kb.castShadow=true;pot.add(kb);
  pot.add(new THREE.Mesh(new THREE.LatheGeometry(KP.map(p=>V2(Math.max(.001,p[0]-.003),p[1])),32),cream));
  pmk(pot,new THREE.CircleGeometry(.063,24),enamel,0,.001,0,{rx:Math.PI/2,ns:true});pmk(pot,new THREE.CircleGeometry(.07,24),cream.clone(),0,.004,0,{rx:-Math.PI/2,ns:true}).material.side=THREE.FrontSide;
  pmk(pot,new THREE.TorusGeometry(.047,.0028,6,32),rim,0,.116,0,{rx:Math.PI/2});
  const kw=new THREE.Mesh(new THREE.CircleGeometry(1,28),new THREE.MeshStandardMaterial({color:lc('#9fcbd6'),roughness:.05,metalness:.15,transparent:true,opacity:.9}));kw.rotation.x=-Math.PI/2;kw.visible=false;pot.add(kw);NUR.potW=kw;
  const lidP=new THREE.Group();lidP.position.set(0,.116,-.047);pot.add(lidP);NUR.lid=lidP;
  const lidM=enamel.clone();lidM.side=THREE.DoubleSide;const lid=new THREE.Mesh(new THREE.SphereGeometry(.052,24,8,0,Math.PI*2,0,Math.PI*.42),lidM);lid.scale.y=.42;lid.position.set(0,-.004,.047);lid.castShadow=true;lidP.add(lid);
  psp(lidP,.011,rim,0,.023,.047);pmk(lidP,new THREE.CylinderGeometry(.004,.006,.008,10),rim,0,.017,.047);
  const sp=new THREE.Group();sp.position.set(-.056,.04,.056);sp.rotation.y=Math.PI/4;pot.add(sp);const sg=new THREE.CylinderGeometry(.008,.015,.085,14,1,true);sg.translate(0,.0425,0);
  const spm=new THREE.Mesh(sg,enamel.clone());spm.material.side=THREE.DoubleSide;spm.rotation.z=.85;spm.castShadow=true;sp.add(spm);NUR.tip=V().set(-.101,.096,.101);NUR.tipD=V().set(-.531,.657,.531);
  const hd=new THREE.Mesh(new THREE.TorusGeometry(.036,.0055,8,20,Math.PI),rim);hd.position.set(0,.065,-.058);hd.rotation.set(0,Math.PI/2,-Math.PI/2);hd.castShadow=true;pot.add(hd);
  NUR.pk.pot.push(kb,lid,spm);
  const lt=new THREE.PointLight(0xff8a3c,0,2.6,2);lt.position.set(0,.29,.12);sv.add(lt);NUR.light=lt;
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1),new THREE.MeshBasicMaterial({map:pglowTex(),color:0xff8a3c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));glow.rotation.x=-Math.PI/2;glow.position.set(0,.005,.45);sv.add(glow);NUR.glow=glow;
  pao(g,NL.kx,NL.kz,.56,.5);
  NUR.steamM=new THREE.SpriteMaterial({map:pglowTex(),color:0xffffff,transparent:true,opacity:0,depthWrite:false});NUR.steam=[];
  for(let i=0;i<22;i++){const s=new THREE.Sprite(NUR.steamM.clone());s.visible=false;g.add(s);NUR.steam.push({s,t:1,l:1,vx:0,vy:0,vz:0})}
  // the log pile beside the stove: as many logs as are ready to burn
  const wp=new THREE.Group();wp.position.set(NL.wx,0,NL.wz);g.add(wp);NUR.pile=[];
  const LP=[[-.105,0,0],[-.035,0,0],[.035,0,0],[.105,0,0],[-.07,1,.01],[0,1,-.01],[.07,1,.01],[-.035,2,0],[.035,2,.01],[0,3,0],[-.17,-1,.11],[.17,-1,.1]];
  for(let i=0;i<WOODMAX;i++){const [x,row,z]=LP[i],r=.032+(i%3)*.003,m=logMesh(r,.25+(i%4)*.012);
    if(row<0){m.position.set(x,r,z);m.rotation.set(Math.PI/2,0,x<0?1.2:-1.1)}else{m.position.set(x,r+row*.057,z);m.rotation.z+=(i%3-1)*.05}
    wp.add(m);NUR.pile.push(m);NUR.pk.wood.push(m)}
  pao(g,NL.wx,NL.wz,.42,.36);
  // the water buckets
  NUR.bk=[];for(let i=0;i<WATERMAX;i++){const b=bucketMesh();b.position.set(NL.ux+(i-1)*.2,0,NL.uz+(i===1?-.05:.02));b.rotation.y=i*.8;g.add(b);NUR.bk.push(b);b.traverse(o=>{if(o.isMesh)NUR.pk.bucket.push(o)})}
  pao(g,NL.ux,NL.uz,.7,.32);
  // what the hand can press: the tank floor
  NUR.floor=new THREE.Plane(new THREE.Vector3(0,1,0),-(NL.fy));
  NUR.ok=true;nurLook(true)}
// show what the save says: which eggs, how many logs and buckets, the egg in its nest
function nurLook(first){if(!NUR.g)return;const N=S.nur;
  for(let i=0;i<NUR.pile.length;i++)NUR.pile[i].visible=i<N.wood;
  NUR.bk.forEach((b,i)=>{if(b.parent===NUR.g)b.visible=true;b.userData.water.visible=i<N.water});
  const pick=S.stage===0&&!S.egg;NUR.basket.visible=pick||NUR.pickT>0;
  if(S.stage===0&&S.egg&&!NUR.egg&&NUR.hatch<0){const m=eggMesh(S.egg);m.position.set(NL.tx+NEST.x,NL.fy+.02,NL.sz+NEST.z);m.rotation.set(0,.4,1.38);NUR.g.add(m);NUR.egg=m;NUR.crackN=-1}
  if(S.stage===1&&!NUR.cup&&first){const C=eggShell(S.egg||'green');C.cup.position.set(NL.tx+NEST.x+.05,NL.fy+.012,NL.sz+NEST.z+.03);C.cup.rotation.set(.3,0,1.2);NUR.g.add(C.cup);NUR.cup=C.cup}}
function eggShell(k){const m=eggMat(k,4),cup=new THREE.Mesh(eggGeo(.03,.07,0,.56,1),m),cap=new THREE.Mesh(eggGeo(.03,.07,.52,1,-1),m);cup.material.side=THREE.DoubleSide;cup.castShadow=cap.castShadow=true;return{cup,cap}}
/* --- the nursery, frame by frame --- */
const NV={c:V(),p:V(),w:V(),a:V(),b:V()};
function nurStart(){tintSet();yolkMake();const s1=S.stage===1;W.turtle.visible=s1;W.blob.visible=s1;if(W.yolk)W.yolk.visible=s1;NUR.wall=now();NUR.hatch=-1;NUR.evo=false;
  Object.assign(NUR.B,{x:NEST.x+.09,z:NEST.z+.03,a:-1.2,v:0,want:0,tx:.05,tz:0,idle:2,busy:0,sleep:0});NUR.cam=S.stage===0&&!S.egg?'pick':'tank';NUR.yaw=0;
  if(!NUR.g&&!NUR.busy){NUR.busy=true;pready(()=>{NUR.busy=false;if(!nurOn())return;nurBuild();nurLook(true);nurCam(0,true);ui()})}else if(NUR.g){NUR.g.visible=true;nurLook(true)}
  stageUI()}
// out of the tank for good: the nursery is taken away and the room is as it was
function nurClear(){if(NUR.g){scene.remove(NUR.g);for(const f of NUR.F)f.m.parent&&f.m.parent.remove(f.m);try{gpuFree(NUR.g)}catch(e){console.error(e)}}
  NUR.g=null;NUR.ok=false;NUR.egg=null;NUR.cup=null;NUR.cap=null;NUR.eggs=[];NUR.F=[];NUR.anim=null;NUR.hatch=-1;if(W.yolk)W.yolk.visible=false;W.turtle.visible=true;stageUI()}
function nurStep(dt){const N=S.nur;
  for(const p of P){p.s.position.x+=p.vx*dt;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt;p.l-=dt;if(p.k==='c')p.vy-=2*dt;p.s.material.opacity=Math.min(1,p.l*1.5)}
  for(let i=P.length-1;i>=0;i--)if(P[i].l<=0){P[i].s.parent.remove(P[i].s);P[i].s.material.dispose();P.splice(i,1)}
  T.sayT-=dt;T.blink-=dt;if(T.blink<-.14)T.blink=2+Math.random()*3.5;
  if(!NUR.ok)return;
  NUR.camT-=dt;if(NUR.camT<=0&&/^(stove|fuel|pour)$/.test(NUR.cam)&&!NUR.anim)NUR.cam=S.stage===0&&!S.egg?'pick':'tank';
  if(NUR.anim)nurAnimStep(dt);
  nurFoodStep(dt);
  if(NUR.hatch>=0)hatchStep(dt);else if(S.stage===1)babyStep(dt);
  if(S.stage===0&&NUR.egg&&NUR.hatch<0)eggStep(dt);
  if(S.stage===1&&NUR.hatch<0){const c=N.t<TLO-1,h=N.t>THI+1;if(c||h||N.h<HLO-8)S.mood=cl(S.mood-dt*.03)}}

/* --- the baby in the tank --- */
function bSteer(tx,tz,stop,sp,dt){const B=NUR.B,dx=tx-B.x,dz=tz-B.z,d=Math.hypot(dx,dz);if(d<=stop)return true;let df=Math.atan2(-dz,dx)-B.a;df=Math.atan2(Math.sin(df),Math.cos(df));
  B.a+=Math.sign(df)*Math.min(Math.abs(df),3*dt);if(Math.abs(df)>.05)B.turn=true;B.want=sp*Math.max(0,Math.cos(df))*Math.min(1,.35+d/.06);return false}
function bFree(x,z,r){if(Math.abs(x)>NL.ix-r||Math.abs(z)>NL.iz-r)return false;for(const o of NUR.obs)if(Math.hypot(x-o.x,z-o.z)<o.r+r)return false;return true}
function bWander(){const B=NUR.B,z=size(),r=.15*z;for(let i=0;i<12;i++){const x=(Math.random()*2-1)*(NL.ix-r),q=(Math.random()*2-1)*(NL.iz-r);if(bFree(x,q,r)&&Math.hypot(x-B.x,q-B.z)>.06){B.tx=x;B.tz=q;break}}
  B.idle=1.5+Math.random()*3.5;if(Math.random()<.18){B.tx=-.19+.12;B.tz=-.055+.06;B.nap=1}}
function babyStep(dt){const B=NUR.B,N=S.nur,z=size(),cold=N.t<TLO-1,hot=N.t>THI+1,dry=N.h<HLO-6;
  B.busy=Math.max(0,B.busy-dt);B.chomp=Math.max(0,B.chomp-dt);B.nod=Math.max(0,B.nod-dt);B.lunge=Math.max(0,B.lunge-dt);B.joy=Math.max(0,B.joy-dt);B.cool-=dt;
  B.want=0;B.turn=false;const sp=.075*(cold?.45:1)*(S.hunger<15?.6:1);
  let tgt=null;if(NUR.F.length&&S.hunger<96){let bd=1e9;for(const f of NUR.F){if(!f.land)continue;const d=Math.hypot(f.x-B.x,f.z-B.z);if(d<bd){bd=d;tgt=f}}}
  else if(NUR.F.length&&B.cool<=0&&T.sayT<=0){say('배불러요');B.cool=7}
  if(tgt)B.sleep=0;
  if(B.busy<=0){
    if(tgt){const reach=.17*z;if(bSteer(tgt.x,tgt.z,reach,sp,dt)){let df=Math.atan2(-(tgt.z-B.z),tgt.x-B.x)-B.a;df=Math.atan2(Math.sin(df),Math.cos(df));if(Math.abs(df)<.4)babyBite(tgt);else{B.a+=Math.sign(df)*Math.min(Math.abs(df),3*dt);B.turn=true}}}
    else if(B.sleep>0){B.sleep-=dt;if(B.sleep<=0)bWander()}
    else if(bSteer(B.tx,B.tz,.015,sp,dt)){B.idle-=dt;if(B.nap){B.nap=0;B.sleep=4+Math.random()*5}else if(B.idle<=0)bWander()}
    else if(B.v>.03&&Math.random()<dt*.15){B.busy=.6+Math.random();B.look=(Math.random()-.5)*1.2}}
  if(B.cool<=0&&T.sayT<=0&&!tgt){B.cool=10+Math.random()*7;const w=cold?'추워요…':hot?'더워요…':dry?'건조해요…':S.hunger<30?'배고파요…':S.mood>80&&Math.random()<.4?['헤헤','좋아요~','쿨쿨…'][B.sleep>0?2:Math.random()*2|0]:null;if(w)say(w)}
  B.v+=(B.want-B.v)*Math.min(1,dt*(B.want>B.v?5:9));if(B.v<.002)B.v=0;
  B.x+=Math.cos(B.a)*B.v*dt;B.z-=Math.sin(B.a)*B.v*dt;
  const R=.15*z;B.x=Math.max(-NL.ix+R,Math.min(NL.ix-R,B.x));B.z=Math.max(-NL.iz+R,Math.min(NL.iz-R,B.z));
  for(const o of NUR.obs){const dx=B.x-o.x,dz=B.z-o.z,d=Math.hypot(dx,dz),m=o.r+R*.55;if(d<m&&d>1e-6){B.x=o.x+dx/d*m;B.z=o.z+dz/d*m}}
  B.cyc+=dt*(B.v>.008?gaitHz(B.v,z):B.turn?2.4:0);B.gk+=((B.v>.008||B.turn?1:0)-B.gk)*Math.min(1,dt*8);
  B.look+=((B.busy>0?B.look:0)-B.look)*Math.min(1,dt*2)}
function babyBite(f){const d=FOODS[f.k],B=NUR.B;f.bite++;if(f.bite===1)reqHit('eat_'+f.k);tutEvent('eat');S.hunger=cl(S.hunger+d.fill*(f.k==='pellet'?.6:.8));S.mood=cl(S.mood+d.mood*.6);S.bond=cl(S.bond+.35);
  B.chomp=.45;B.lunge=.3;B.busy=.6;grow(180);puff('c',f.m.position,3,ctex(d.crumb));SND.chomp();
  if(f.bite>=f.bites){NUR.F.splice(NUR.F.indexOf(f),1);f.m.parent&&f.m.parent.remove(f.m);if(Math.random()<.5){puff('h',headPos(),1);say(d.say)}}else{f.m.scale.multiplyScalar(.72);f.m.rotation.y+=.6}save()}
function babyPet(p){const B=NUR.B;S.mood=cl(S.mood+1.4);S.bond=cl(S.bond+.4*(1-S.bond/115));B.joy=1;B.nod=.4;B.sleep=0;grow(15);reqHit('pet');
  puff('h',headPos(),1);if(Math.random()<.3){SND.boop();if(T.sayT<=0)say(['헤헤','간지러워요','좋아요~'][Math.random()*3|0])}}
function tankHit(e){const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);W.ray.setFromCamera(ndc,cam);
  const v=W.ray.ray.intersectPlane(NUR.floor,NV.w);if(!v)return null;const x=v.x-NL.tx,z=v.z-NL.sz;if(Math.abs(x)>NL.ix+.03||Math.abs(z)>NL.iz+.03)return null;
  return{x:Math.max(-NL.ix+.02,Math.min(NL.ix-.02,x)),z:Math.max(-NL.iz+.02,Math.min(NL.iz-.02,z))}}
function nurDrop(x,z){const d=FOODS[sel];if(S.food[sel]<=0){note(`${jo(d.n,'이','가')} 다 떨어졌어요. 상점에서 사 주세요.`);return}
  if(NUR.F.length>=8){note('먹이가 충분해요. 먼저 먹을 때까지 기다려 주세요.');return}
  S.food[sel]--;const n=sel==='pellet'?3:1,bt=sel==='pellet'?1:Math.max(1,d.bites-1);
  for(let i=0;i<n;i++){const m=W.food[sel].clone();m.scale.multiplyScalar(sel==='pellet'?.75:.42);m.rotation.y=Math.random()*6.28;NUR.g.add(m);const sp=n>1?.035:0;
    NUR.F.push({k:sel,x:Math.max(-NL.ix+.02,Math.min(NL.ix-.02,x+(Math.random()-.5)*sp)),z:Math.max(-NL.iz+.02,Math.min(NL.iz-.02,z+(Math.random()-.5)*sp)),y:NL.fy+.2+i*.03,vy:0,land:false,m,bite:0,bites:bt})}
  SND.whoosh();ui();save()}
function nurFoodStep(dt){for(const f of NUR.F){if(!f.land){const inDish=Math.hypot(f.x-.19,f.z-.065)<.06,fl=NL.fy+(inDish?.012:0);f.vy-=6*dt;f.y+=f.vy*dt;
      if(f.y<=fl){f.y=fl;if(f.vy<-.9)f.vy*=-.2;else{f.land=true;if(inDish)SND.plop(1);else puff('c',NV.a.set(NL.tx+f.x,f.y+.004,NL.sz+f.z),2,ctex(FOODS[f.k].crumb))}}}
    f.m.position.set(NL.tx+f.x,f.y,NL.sz+f.z);f.m.rotation.y+=dt*(f.land?0:4)}}

/* --- the egg --- */
function eggStep(dt){const k=S.grow/HATCH,e=NUR.egg;NUR.eggT-=dt;
  if(NUR.eggT<=0){NUR.wob=k>.55?.9:0;NUR.eggT=k>.85?1.6+Math.random()*1.5:k>.55?3+Math.random()*4:5;if(NUR.wob)SND.boop()}
  NUR.wob=Math.max(0,(NUR.wob||0)-dt);const a=NUR.wob>0?Math.sin(NUR.wob*22)*(.05+.18*Math.max(0,k-.55))*NUR.wob:0;e.rotation.x=a;
  const n=k<.8?0:k<.88?1:k<.95?2:3;if(n!==NUR.crackN){if(NUR.crackN>=0&&n>NUR.crackN)SND.crack();NUR.crackN=n;const m=e.material;if(m.map)m.map.dispose();m.map=eggTex(S.egg,n);m.needsUpdate=true}}
function eggTouch(){NUR.wob=.5;const N=S.nur;note(envOK(N)?'알이 따뜻하고 촉촉해요. 조금씩 자라고 있어요.':N.t<TLO?'알이 차가워요. 난로에 장작을 넣어 주세요.':N.t>THI?'너무 뜨거워요! 장작이 다 탈 때까지 기다려 주세요.':'알이 말라 가요. 주전자에 물을 끓여 주세요.')}
function eggChoose(k){if(!EGG[k]||S.egg||NUR.anim)return;NUR.sel=k;SND.boop();epickUI()}
function eggConfirm(){const k=NUR.sel;if(!EGG[k]||S.egg||NUR.anim||!NUR.ok)return;const E=NUR.eggs.find(o=>o.k===k);if(!E)return;
  S.egg=k;S.grow=0;tintSet();NUR.g.attach(E.m);NUR.anim={k:'place',t:0,d:1.6,E,from:E.m.position.clone(),r0:E.m.rotation.clone()};NUR.cam='tank';SND.whoosh();epickUI();save()}

/* --- hatching: the egg rocks, cracks open, the cap pops off and the baby climbs out --- */
function hatchStart(){if(NUR.hatch>=0||!NUR.egg||NUR.anim||MG.on)return;NUR.hatch=0;NUR.hs=0;closeFan();closeAll();noteOff();SND.wake()}
function hatchStep(dt){const t=(NUR.hatch+=dt),e=NUR.egg,B=NUR.B,nx=NL.tx+NEST.x,nz=NL.sz+NEST.z;
  if(t<1.7){if(e){e.rotation.x=Math.sin(t*26)*.16*Math.min(1,t*1.5);e.position.y=NL.fy+.02+Math.abs(Math.sin(t*13))*.004}
    if(NUR.hs<3&&t>.25+NUR.hs*.5){NUR.hs++;SND.crack();puff('s',NV.a.set(nx,NL.fy+.05,nz),2);if(e&&NUR.crackN<4){NUR.crackN=4;const m=e.material;m.map&&m.map.dispose();m.map=eggTex(S.egg,4);m.needsUpdate=true}}}
  else if(!NUR.cup){const C=eggShell(S.egg);C.cup.position.copy(e.position);C.cup.rotation.copy(e.rotation);C.cap.position.copy(e.position);C.cap.rotation.copy(e.rotation);NUR.g.add(C.cup,C.cap);NUR.g.remove(e);e.material.map&&e.material.map.dispose();
    NUR.egg=null;NUR.cup=C.cup;NUR.cap=C.cap;NUR.capV=V().set(-.12,.5,.18);SND.crack();SND.happy();puff('s',NV.a.set(nx,NL.fy+.06,nz),5);
    W.turtle.visible=true;W.blob.visible=true;if(W.yolk)W.yolk.visible=true;Object.assign(B,{x:NEST.x,z:NEST.z,a:-Math.PI/2,v:0,want:0,busy:2,cyc:0,gk:0});NUR.babyK=.7}
  if(NUR.cap&&t<3.2){const c=NUR.cap,v=NUR.capV;v.y-=1.8*dt;c.position.x+=v.x*dt;c.position.y+=v.y*dt;c.position.z+=v.z*dt;c.rotation.x+=dt*7;c.rotation.z+=dt*4;
    if(c.position.y<NL.fy+.012){c.position.y=NL.fy+.012;v.set(v.x*.4,Math.abs(v.y)*.25,v.z*.4)}}
  if(t>=1.7){NUR.babyK=Math.min(1,.7+(t-1.7)*.5);if(t>2.6&&t<3.6){B.z=Math.min(NEST.z+.07,B.z+dt*.07);B.cyc+=dt*4;B.gk=1;if(NUR.cup)NUR.cup.rotation.z+=dt*.25}else B.gk=Math.max(0,B.gk-dt*3);B.chomp=t>3.7&&t<4?.3:0}
  if(t>4.2){NUR.hatch=-1;NUR.babyK=1;S.stage=1;S.grow=0;S.hunger=Math.min(S.hunger,62);S.born=now();B.busy=0;B.idle=2;bWander();save();stageUI();
    puff('h',headPos(),5);SND.fanfare();say('안녕!');evoShow(1)}}

/* --- the stove: a log from the pile in through the door onto the grate, a bucket of water poured into the kettle --- */
function nurFuel(){if(!nurOn()||!NUR.ok||NUR.anim||NUR.hatch>=0)return;const N=S.nur;
  if(N.wood<=0){note('장작이 없어요. ‘장작 패기’로 장작을 만들어 주세요.');return}
  if(N.fuel>FUELMAX-1){note('난로가 꽉 찼어요. 장작이 조금 타고 나면 넣어 주세요.');return}
  N.wood--;const top=NUR.pile[N.wood],m=logMesh(.03,.215),slot=Math.min(FUELMAX-1,Math.ceil(N.fuel-1e-6)),sv=NUR.stove,SLt=NUR.SL[slot],FB=NUR.FB;
  top.getWorldPosition(m.position);m.quaternion.copy(top.getWorldQuaternion(new THREE.Quaternion()));top.visible=false;NUR.g.add(m);
  const dest=sv.localToWorld(V().set(SLt[0],FB.y0+.03+SLt[1]*.042,SLt[2])),mouth=sv.localToWorld(V().set(SLt[0]*.6,FB.y0+.06+SLt[1]*.042,FB.z1+.15));
  NUR.anim={k:'fuel',t:0,d:1.95,m,slot,from:m.position.clone(),q0:m.quaternion.clone(),q1:NUR.inLog[slot].quaternion.clone(),mouth,dest};NUR.cam='fuel';NUR.camT=2.6;SND.boop();save()}
function nurPour(){if(!nurOn()||!NUR.ok||NUR.anim||NUR.hatch>=0)return;const N=S.nur;
  if(N.water<=0){note('길어 온 물이 없어요. ‘물 긷기’로 펌프에서 물을 길어 오세요.');return}
  if(N.pot>POTMAX-1+.05){note(`주전자에 물이 넉넉해요. (${hm(N.pot*POTS)} 동안 끓을 양) 조금 줄면 부어 주세요.`);return}
  const i=N.water-1,b=NUR.bk[i],home=b.position.clone(),hr=b.rotation.y;N.water--;
  // the bucket hangs from its rim on the side that pours, so it tips over that lip and the water leaves from it
  const rig=new THREE.Group();NUR.g.add(rig);rig.position.copy(home).add(NV.a.set(-.088,.163,0));NUR.g.remove(b);rig.add(b);b.position.set(.088,-.163,0);b.rotation.y=0;
  const K=NUR.pot.localToWorld(V().set(0,.116,0));
  NUR.anim={k:'pour',t:0,d:3.55,b,rig,home,hr,from:rig.position.clone(),r0:V().set(K.x+.12,K.y+.095,K.z),r1:V().set(K.x+.06,K.y+.058,K.z),K,lv:N.pot};NUR.cam='pour';NUR.camT=3.9;SND.boop();save()}
// a quadratic arc from a through a raised middle to b
function qarc(out,a,b,k,lift,dx){const mx=(a.x+b.x)/2+(dx||0),my=Math.max(a.y,b.y)+lift,mz=(a.z+b.z)/2,u=1-k;out.set(u*u*a.x+2*k*u*mx+k*k*b.x,u*u*a.y+2*k*u*my+k*k*b.y,u*u*a.z+2*k*u*mz+k*k*b.z);return out}
function nurAnimStep(dt){const A=NUR.anim,t=(A.t+=dt),e=x=>x<=0?0:x>=1?1:x*x*(3-2*x),c=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),N=S.nur;
  if(A.k==='fuel'){NUR.door.rotation.y=-1.7*(e(c(0,.4))-e(c(1.45,1.85)));const m=A.m;
    if(t<.9){const k=e(c(.12,.9));qarc(m.position,A.from,A.mouth,k,.22,.05);m.quaternion.copy(A.q0).slerp(A.q1,e(c(.2,.85)));m.scale.setScalar(1-.2*k)}
    else{m.position.copy(A.mouth).lerp(A.dest,e(c(.9,1.3)));m.quaternion.copy(A.q1);m.scale.setScalar(.8)}
    if(t>1.3&&m.visible){m.visible=false;N.fuel=Math.min(FUELMAX,N.fuel+1);NUR.flare=1;SND.fire();puff('s',NV.a.copy(A.mouth).setY(A.mouth.y+.04),3);tutTick()}}
  else if(A.k==='pour'){const R=A.rig,b=A.b,tl=e(c(.75,1.15))-e(c(2.35,2.75));NUR.lidK=e(c(.35,.75))-e(c(2.6,3.0));
    if(t<.75)qarc(R.position,A.from,A.r0,e(c(0,.75)),.06,.1);else if(t<2.75)R.position.copy(A.r0).lerp(A.r1,tl);else qarc(R.position,A.r0,A.from,e(c(2.75,3.45)),.04,.12);
    R.rotation.z=1.95*tl;b.userData.water.visible=t<.9;
    const fl=t>1.12&&t<2.38;
    if(fl&&!A.st){const lip=R.position.clone(),wy=.006+.088*Math.min(1,(A.lv+1)/POTMAX)*.8,end=NUR.pot.localToWorld(V().set(.012,wy,0)),ctl=V().set(lip.x-.025,lip.y,lip.z);
      const geo=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(lip,ctl,end),24,.0068,10,false),tx=streamTex();tx.repeat.set(3,1);
      A.st=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:tx,color:lc('#d4f0f8'),roughness:.05,metalness:.1,transparent:true,opacity:.82}));A.st.renderOrder=6;NUR.g.add(A.st);A.end=end}
    if(A.st){A.st.visible=fl;A.st.material.map.offset.x-=dt*2.4}
    if(fl){N.pot=Math.min(POTMAX,A.lv+c(1.15,2.3));N.potK=Math.min(N.potK,.5);if(!A.snd){A.snd=1;SND.pour()}if(Math.random()<dt*14)puff('c',NV.a.copy(A.end).setY(A.end.y+.01),1,ctex('#e4f6fb'))}}
  else if(A.k==='place'){const E=A.E,m=E.m,k=e(c(0,1.1)),to=NV.b.set(NL.tx+NEST.x,NL.fy+.02,NL.sz+NEST.z),mid=NV.a.copy(A.from).lerp(to,.5);mid.y+=.16;
    m.position.copy(A.from).multiplyScalar((1-k)*(1-k)).addScaledVector(mid,2*k*(1-k)).addScaledVector(to,k*k);m.rotation.set(A.r0.x*(1-k),A.r0.y+(.4-A.r0.y)*k,A.r0.z+(1.38-A.r0.z)*k);
    const bs=1-e(c(1,1.5));NUR.basket.scale.setScalar(Math.max(.001,bs));if(t>1.1&&!A.land){A.land=1;SND.plop(0);puff('s',to,3)}}
  if(t>=A.d){if(A.k==='fuel')NUR.g.remove(A.m);
    if(A.k==='pour'){const b=A.b;A.rig.remove(b);NUR.g.add(b);b.position.copy(A.home);b.rotation.set(0,A.hr,0);NUR.g.remove(A.rig);if(A.st){NUR.g.remove(A.st);A.st.geometry.dispose();A.st.material.map.dispose();A.st.material.dispose()}NUR.lidK=0}
    if(A.k==='place'){NUR.egg=A.E.m;NUR.crackN=-1;NUR.basket.visible=false;NUR.basket.scale.setScalar(1);for(const o of NUR.eggs)if(o!==A.E)o.m.parent&&o.m.parent.remove(o.m);NUR.eggs=[];tutSet('warm');note(`${EGG[S.egg].n} 알을 수조에 눕혔어요. 따뜻하고 촉촉하게 지켜 주세요!`)}
    NUR.anim=null;nurLook();tutTick();save()}}

/* --- drawing --- */
const STM=[];
function nurDraw(dt,snap){const N=S.nur;
  if(NUR.ok){const f=N.fire||0,fl=Math.min(1.3,f*(.84+.16*Math.sin(tm*13)*Math.sin(tm*7.3+1))+(NUR.flare||0)*.45);NUR.flare=Math.max(0,(NUR.flare||0)-dt*1.2);
    const op=Math.min(1,Math.abs(NUR.door.rotation.y)/1.2);NUR.light.intensity=(1.1+1.5*op)*fl;NUR.glow.material.opacity=(.16+.2*op)*fl;
    NUR.brickM.emissiveIntensity=.3*Math.min(1,fl);NUR.charM.emissiveIntensity=1.7*fl;NUR.charE.emissiveIntensity=.55*fl;const ck=.32+.95*Math.min(1,fl);NUR.coal.material.color.setRGB(ck,ck*.8,ck*.7);
    // the logs on the grate: one for each log's worth left to burn, the oldest one burning down
    const nl=Math.ceil(N.fuel-1e-6);NUR.inLog.forEach((m,i)=>{m.visible=i<nl;const k=i===0&&nl>0?.42+.58*(N.fuel-(nl-1)):1;m.scale.set(k,.75+.25*k,k)});
    NUR.fl.acc+=dt;if(NUR.fl.acc>.075){NUR.fl.acc=0;flameDraw(NUR.fl.x,Math.min(1,fl));NUR.fl.t.needsUpdate=true}
    for(const q of NUR.fl.q){q.m.visible=fl>.02;q.m.scale.set(.8+.25*Math.min(1,fl),(.45+.6*Math.min(1,fl))*(.88+.12*Math.sin(tm*9+q.ph)),1)}
    // the kettle: water inside at its level, the lid lifted while it is filled and rattling when it boils
    const wy=.006+.088*Math.min(1,N.pot/POTMAX)*.8,wr=kr(wy);NUR.potW.visible=N.pot>.01;NUR.potW.position.y=wy;NUR.potW.scale.setScalar(wr);
    const lidk=NUR.lidK||0,rat=N.boil&&lidk<.01?Math.max(0,Math.sin(tm*29))*Math.max(0,Math.sin(tm*3.1))*.06:0;NUR.lid.rotation.x=-1.25*lidk-rat;
    const simmer=N.pot>.01?(N.boil?1:Math.max(0,(N.potK-.6)/.4)*.35):0;
    // steam: out of the spout in a plume when it boils, a wisp when the water is only hot
    NUR.stE=(NUR.stE||0)+dt*(N.boil?10:simmer*5);while(NUR.stE>1){NUR.stE-=1;const s=NUR.steam.find(o=>!o.s.visible);if(!s)break;NUR.pot.localToWorld(s.s.position.copy(NUR.tip));
      s.s.visible=true;s.t=0;s.l=1.6+Math.random()*.9;const v=.1+Math.random()*.05;s.vx=NUR.tipD.x*v+(Math.random()-.5)*.02;s.vy=NUR.tipD.y*v;s.vz=NUR.tipD.z*v+(Math.random()-.5)*.02;s.s.scale.setScalar(.025)}
    for(const s of NUR.steam){if(!s.s.visible)continue;s.t+=dt;const k=s.t/s.l;if(k>=1){s.s.visible=false;continue}s.vx*=1-dt*1.5;s.vz*=1-dt*1.5;s.vy+=(.13-s.vy)*Math.min(1,dt*1.5);
      s.s.position.x+=s.vx*dt;s.s.position.y+=s.vy*dt;s.s.position.z+=s.vz*dt;s.s.scale.setScalar(.025+.2*k);s.s.material.opacity=.34*Math.sin(Math.PI*Math.min(1,k*1.4))}
    const mk=Math.max(0,Math.min(1,(N.h-60)/32));NUR.mistM.opacity=.42*mk;
    NUR.dialT-=dt;if(NUR.dialT<=0){NUR.dialT=.35;const k=N.t.toFixed(1)+'|'+N.h.toFixed(0);if(k!==NUR.dialK){NUR.dialK=k;dialDraw(NUR.dial.x,N);NUR.dial.t.needsUpdate=true}}
    const lk=N.wood+'|'+N.water+'|'+S.egg+'|'+S.stage;if(lk!==NUR.lk&&!NUR.anim){NUR.lk=lk;nurLook()}
    if(S.stage===0&&!S.egg)for(const o of NUR.eggs){const on=o.k===NUR.sel;o.lift+=((on?1:0)-o.lift)*Math.min(1,dt*6);o.m.position.y=o.home.y+o.lift*(.035+Math.sin(tm*3)*.006);o.m.rotation.y+=dt*(on?1.2:0)}}
  if(S.stage===1||NUR.hatch>=1.7)babyDraw(dt);
  for(const k in DECO)if(W.deco[k])W.deco[k].visible=k==='plant'&&!!S.deco[k];   // the tulip pot and the driftwood wait until the turtle is out of the tank
  greenDraw();roomLiveDraw();roomLight(dt);nurCam(dt,snap);ren.render(scene,cam);
  const bb=$('bub');if(T.sayT>0&&W.turtle.visible){const p=headPos();p.y+=.06;p.project(cam);const bx=(p.x+1)/2*stage.clientWidth,by=(1-p.y)/2*stage.clientHeight;bb.style.left=bx.toFixed(0)+'px';bb.style.top=Math.max(64,by).toFixed(0)+'px';bb.classList.add('on')}else bb.classList.remove('on')}
function babyDraw(dt){floorUndo();const B=NUR.B,z=size()*(S.stage===0?GST[1].sz/GST[0].sz:1)*(NUR.babyK||1),C2=B.cyc*Math.PI*2,stp=B.gk*Math.min(1,B.v/.06+(B.turn?.5:0)),yl=(W.yolk&&W.yolk.visible?NUR.yolkR||0:0)*z;W.body.rotation.z=0;
  W.turtle.position.set(NL.tx+B.x,NL.fy+yl,NL.sz+B.z);W.turtle.rotation.set(0,B.a,0);W.turtle.scale.setScalar(z);
  W.body.position.y=W.bodyY+Math.abs(Math.sin(C2))*.003*stp;W.body.rotation.set(0,0,0);W.body.rotation.x=Math.sin(C2)*.04*stp;
  gaitLegs(W.legs,B.cyc,B.v>.008?gaitAmp(B.v*5):.2,.4,B.gk,.14,gaitDuty(B.v*5));W.legs.forEach((l,i)=>{l.scale.setScalar(1);l.position.y=W.legY[i]});
  const sl=B.sleep>0?1:0;W.head.position.x=W.headX-sl*.03+(B.lunge>0?Math.sin((1-B.lunge/.3)*Math.PI)*.025:0);W.head.position.y=W.headY;W.head.scale.setScalar(gst().head);
  W.head.rotation.z=(B.v>.01?Math.sin(C2*2)*.035:Math.sin(tm*1.7)*.06)+(B.nod>0?Math.sin(B.nod*16)*.22:0)+(B.chomp>0?-Math.abs(Math.sin(B.chomp*20))*.12:0)-sl*.25+(B.joy>0?.15:0);
  W.head.rotation.y=B.v>.01?0:B.look+Math.sin(tm*.6)*.25*(1-sl);if(W.tail)W.tail.scale.setScalar(1);
  W.eyes.forEach(e=>{if(e)e.scale.y=sl||T.blink<0?.12:1});if(W.mouth)W.mouth.scale.y=B.chomp>0&&Math.sin(B.chomp*22)>0?2.2:1;
  W.blob.position.set(NL.tx+B.x,NL.fy+.002,NL.sz+B.z);W.blob.rotation.z=B.a;W.blob.scale.setScalar(z);W.blob.material.opacity=.8}
function nurCam(dt,snap){let cx,cy,cz,hw,hh,yaw=NUR.yaw,pt=.42;
  if(!NUR.ok){cx=NL.sx;cy=.5;cz=NL.sz;hw=.6;hh=.3}
  else if(NUR.hatch>=0){cx=NL.tx+NEST.x;cy=NL.fy+.03;cz=NL.sz+NEST.z+.02;hw=.16;hh=.1;pt=.55}
  // at the stove: wide while the log or bucket is fetched, close on the door or the kettle while it goes in
  else if(NUR.cam==='fuel'){const at=NUR.anim&&NUR.anim.k==='fuel'?NUR.anim.t:0;if(at>.55&&at<1.75){cx=NL.kx+.06;cy=.3;cz=NL.kz+.17;hw=.2;hh=.13;yaw+=.3;pt=.24}else{cx=NL.kx+.2;cy=.28;cz=NL.kz+.14;hw=.36;hh=.2;yaw+=.3;pt=.3}}
  else if(NUR.cam==='pour'){const at=NUR.anim&&NUR.anim.k==='pour'?NUR.anim.t:0;if(at>.6&&at<2.85){cx=NL.kx+.12;cy=.66;cz=NL.kz+.03;hw=.17;hh=.13;yaw+=.35;pt=.42}else{cx=NL.kx+.26;cy=.42;cz=NL.kz+.1;hw=.36;hh=.4;yaw+=.34;pt=.3}}
  else if(NUR.cam==='stove'){cx=NL.kx+.18;cy=.4;cz=NL.kz+.12;hw=.42;hh=.36;yaw+=.3;pt=.32}
  else if(NUR.cam==='pick'){cx=NL.sx+.03;cy=NL.sh+.1;cz=NL.sz;hw=.5;hh=.2;pt=.5}
  else if(S.stage===1){const B=NUR.B;cx=NL.tx+B.x*.6;cy=NL.fy+.045;cz=NL.sz+B.z*.45;hw=.2;hh=.13;pt=.34}
  else{cx=NL.tx+NEST.x*.5;cy=NL.fy+.06;cz=NL.sz;hw=.3;hh=.18;pt=.44}
  frameCam(cx,cy,cz,hw,hh,yaw,pt,snap?1:Math.min(1,dt*3),.12,true)}
// the camera on a box of the scene (centre, half width and height), turned by yaw and tilted down by pt, so that the box sits in the band of the screen the HUD leaves free
function frameCam(cx,cy,cz,hw,hh,yaw,pt,k,pad,room){const vf=cam.fov*Math.PI/360,tv=Math.tan(vf),hf=Math.atan(tv*cam.aspect),mt=NUR.mt||0,mb=NUR.mb||0,fr=Math.max(.4,1-mt-mb),yc=mb-mt;
  const d=(Math.max(hw/Math.tan(hf),hh/(tv*fr))+pad)/ZM,sh=yc*tv*d,sp=Math.sin(pt),cp=Math.cos(pt),sy=Math.sin(yaw),cy_=Math.cos(yaw);
  camLook.lerp(NV.c.set(cx+sy*sp*sh,cy-cp*sh,cz+cy_*sp*sh),k);
  const p=NV.p.set(camLook.x+sy*cp*d,camLook.y+sp*d,camLook.z+cy_*cp*d);if(room){p.x=Math.max(-2.25,Math.min(2.25,p.x));p.y=Math.min(2.3,p.y);p.z=Math.min(1.95,p.z)}
  camPos.copy(p);cam.position.lerp(p,k);cam.lookAt(camLook)}
// where the HUD leaves the screen free, as parts of its height from the top and the bottom (looked at a few times a second)
function freeBand(){const sr=stage.getBoundingClientRect(),H=sr.height||1,por=cam.aspect<1,vis=el=>el&&!el.hidden&&el.getClientRects().length>0;let top=sr.top,bot=sr.bottom;
  const TL=MG.on?[document.querySelector('#mghud .ptop')]:[document.querySelector('.tag'),por?$('nhud'):null],BL=MG.on?[MG.k==='chop'?$('mgchop'):$('mghint'),document.querySelector('#mghud .rpad')]:[$('epick'),$('hudb')];
  for(const el of TL)if(vis(el))top=Math.max(top,el.getBoundingClientRect().bottom);
  for(const el of BL)if(vis(el)){const r=el.getBoundingClientRect();if(r.height>0)bot=Math.min(bot,r.top)}
  NUR.mt=Math.min(.42,Math.max(0,(top-sr.top+4)/H));NUR.mb=Math.min(.5,Math.max(0,(sr.bottom-bot+4)/H))}

/* --- growing up: one card when the egg hatches and when each stage is reached --- */
function evoOffer(){if(NUR.evo||ovOn()||NUR.anim||NUR.hatch>=0||MG.on||POUR.on||T.trick||FM.on)return;evoShow(S.stage+1)}
function evoShow(n){NUR.evo=true;const nm=NM(),i=$('evi');i.className='evi s'+n;i.style.setProperty('--c',(EGG[S.egg]||EGG.green).c);
  $('evs').textContent=`${n}단계 · ${GST[n].n}`;
  if(n===1){$('evt').textContent='알이 깨어났어요!';$('evx').textContent=`${EGG[S.egg].n} 알에서 아기 거북이가 태어났어요. 배에 달린 노란 주머니는 알에서 가지고 나온 영양 주머니예요. 아기는 수조 안에서만 살아요. 온도와 습도를 계속 지켜 주세요.`;$('evb').textContent=S.name?'좋아요':'이름 지어 주기'}
  else if(n===2){$('evt').textContent=`${jo(nm,'이','가')} 자랐어요!`;$('evx').textContent='영양 주머니가 쏙 들어가고 몸이 단단해졌어요. 이제 수조 밖에서 지낼 수 있어요. 아직 걸음이 많이 느려서 멀리 산책하기는 힘들어요.';$('evb').textContent='수조 밖으로 꺼내 주기'}
  else{$('evt').textContent=`${jo(nm,'이','가')} 어른이 됐어요!`;$('evx').textContent='몸도 커지고 걸음도 씩씩해졌어요. 이제 마을 어디든 산책 갈 수 있어요.';$('evb').textContent='좋아요'}
  NUR.evoN=n;show('evo');SND.fanfare()}
function evoDone(){const n=NUR.evoN;if(!n)return;NUR.evoN=0;closeAll();
  if(n===1){NUR.evo=false;tutTick();return}
  const fd=$('pfade');if(n===2){fd.classList.add('on');setTimeout(()=>{S.stage=2;S.grow=0;nurClear();F.splice(0).forEach(f=>{if(!f.bowl)kill(f.m)});
      Object.assign(T,{x:NL.tx,z:NL.sz+.55,a:-Math.PI/2,tx:NL.tx+.3,tz:NL.sz+.8,idle:3,busy:1,hideT:0,v:0});T.y=hAt(T.x,T.z);camMode='close';camLook.set(T.x,T.y+.06,T.z);cam.position.set(T.x+.4,T.y+.45,T.z+1.2);ZM=1;
      if(/^(nfeed|grow)$/.test(S.tut.st))tutSet('call');NUR.evo=false;save();ui();setTimeout(()=>{fd.classList.remove('on');say('나왔다!');puff('h',headPos(),4);SND.happy()},80)},340)}
  else{S.stage=3;S.grow=0;GRK=.6;NUR.evo=false;save();ui();puff('h',headPos(),5);say('다 컸어요!')}}

// a restart or a loaded code: the nursery is put up again for an egg or a baby, and taken down for a turtle that has left the tank
function nurSync(){NUR.evo=false;NUR.evoN=0;NUR.anim=null;NUR.hatch=-1;NUR.sel='';GRK=1;closeAll();tintSet();
  if(S.stage<2){nurClear();nurStart()}else nurClear();stageUI();ui()}
/* --- the hand in the nursery: tap an egg to pick it, the log pile or the stove to feed the fire, a bucket or the pot to pour, the baby to pet it, the tank floor to drop food --- */
const NP={d:null};
cv.addEventListener('pointerdown',e=>{if(!ready||!(nurOn()||MG.on)||WK.on||pxOn()||RC.on)return;e.stopImmediatePropagation();e.preventDefault();SND.wake();closeFan();
  if(MG.on){mgTap();return}if(pinchLock||PT.size>1){NP.d=null;return}try{cv.setPointerCapture(e.pointerId)}catch(_){}NP.d={x:e.clientX,y:e.clientY,id:e.pointerId,m:0}},true);
cv.addEventListener('pointermove',e=>{if(!ready||!(nurOn()||MG.on)||WK.on||pxOn()||RC.on)return;e.stopImmediatePropagation();const d=NP.d;if(!d||d.id!==e.pointerId)return;if(!e.buttons){NP.d=null;return}
  const dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;d.m+=Math.abs(dx)+Math.abs(dy);if(d.m>8&&NUR.cam==='tank'&&NUR.hatch<0)NUR.yaw=Math.max(-.6,Math.min(.6,NUR.yaw-dx*.004))},true);
cv.addEventListener('pointerup',e=>{if(!ready||!(nurOn()||MG.on)||WK.on||pxOn()||RC.on)return;e.stopImmediatePropagation();const d=NP.d;NP.d=null;if(MG.on||!d||d.id!==e.pointerId||d.m>=8)return;nurTap(e)},true);
function nurTap(e){if(!NUR.ok||NUR.anim||NUR.hatch>=0||ovOn())return;const X=e.clientX,Y=e.clientY,hit=l=>l&&l.length?castXY(X,Y,l):null;
  if(S.stage===0&&!S.egg){const h=hit(NUR.pk.eggs);if(h)eggChoose(h.object.userData.egg);return}
  if(S.stage===1){const hb=hit(W.hitBody.concat(W.hitHead));if(hb&&W.turtle.visible){if(mode==='feed'){const p=tankHit(e);if(p){nurDrop(p.x,p.z);return}}babyPet(hb.point);return}}
  if(hit(NUR.pk.wood)){nurFuel();return}
  if(hit(NUR.pk.bucket)){nurPour();return}
  if(hit(NUR.pk.pot)){const N=S.nur;note(N.pot<=.01?'주전자가 비었어요. 물동이를 눌러 물을 부어 주세요.':N.boil?`물이 보글보글 끓으며 김이 올라와요. 앞으로 ${hm(N.pot*POTS)} 동안 끓을 물이 있어요.`:N.fire>0?'물이 데워지고 있어요. 곧 끓어요.':'불이 꺼져서 물이 끓지 않아요. 장작을 넣어 주세요.');return}
  if(hit(NUR.pk.stove)){const N=S.nur;note(N.fuel>0?`장작이 타고 있어요. 앞으로 ${hm(N.fuel*BURN)} 동안 타요. 장작 더미를 누르면 하나 더 넣어요.`:'불이 꺼져 있어요. 장작 더미를 눌러 장작을 넣어 주세요.');return}
  if(S.stage===0&&NUR.egg&&hit([NUR.egg])){eggTouch();return}
  if(S.stage===1){const p=tankHit(e);if(!p)return;if(mode==='feed'){nurDrop(p.x,p.z);return}const B=NUR.B;if(B.sleep<=0&&!NUR.F.length){B.tx=p.x;B.tz=p.z;B.idle=3;B.nap=0;B.busy=0}}}

/* --- the clock of growing up, every frame wherever the player is --- */
function growTick(dt){if(!S||!ready)return;
  if(NUR.evoN&&!$('ov-evo').classList.contains('on'))evoDone();
  if(GRK<1)GRK=Math.min(1,GRK+(1-GRK)*Math.min(1,dt*1.2)+dt*.02);
  if(S.stage<2){const w=now();if(NUR.wall&&w-NUR.wall>1500)envAway((w-NUR.wall)/1000);NUR.wall=w;envStep(S.nur,dt);
    if(S.stage===0&&S.egg&&NUR.ok&&NUR.hatch<0&&!NUR.anim){if(envOK(S.nur))S.grow=Math.min(HATCH,S.grow+dt);if(S.grow>=HATCH&&!MG.on&&!ovOn())hatchStart()}
    else if(S.stage===1&&NUR.hatch<0){S.clean=Math.max(S.clean,70);if(envOK(S.nur)&&S.hunger>=25)S.grow+=dt;if(S.grow>=GST[1].need&&!MG.on&&!NUR.evo)evoOffer()}}
  else if(S.stage===2){if(S.hunger>=30&&!RC.on)S.grow+=dt;if(S.grow>=GST[2].need&&!RC.on&&!WK.on&&!pxOn()&&!NUR.evo)evoOffer()}}

/* --- what the screen offers at each stage --- */
function stageUI(){if(!S)return;const s=S.stage,nr=s<2,R=document.documentElement,key=s+'|'+(S.tut&&S.tut.st==='name')+'|'+mode;
  if(key!==stageUI.k){stageUI.k=key;R.classList.toggle('nur',nr);R.classList.toggle('egg',s===0);
  for(const q of ['[data-mode="brush"]','[data-mode="play"]','#raceb','#walkb','#lampb','#camb'])document.querySelector(q).hidden=nr;
  document.querySelector('[data-mode="feed"]').hidden=s===0;
  $('reqb').hidden=nr;$('bookb').hidden=nr;$('callb').hidden=nr&&!(s===1&&S.tut&&S.tut.st==='name');
  if(nr&&(mode==='brush'||mode==='play'||(s===0&&mode==='feed')))setMode('pet',true)}
  epickUI();nurUI();if(nurOn()||MG.on)freeBand()}
function epickUI(){const el=$('epick');if(!el)return;const on=!!S&&S.stage===0&&!S.egg&&NUR.ok&&!NUR.anim&&ready&&!TU.intro&&!MG.on;if(el.hidden===on)el.hidden=!on;document.documentElement.classList.toggle('pick',on);if(!on)return;
  el.querySelectorAll('[data-egg]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.egg===NUR.sel));
  $('epd').textContent=NUR.sel?EGG[NUR.sel].say:'바구니에서 알을 하나 골라 주세요. 알을 눌러도 골라져요.';$('epok').disabled=!NUR.sel}
function nurUI(){const el=$('nhud');if(!el||!S)return;const on=nurOn()&&NUR.ok&&!(S.stage===0&&!S.egg)&&NUR.hatch<0&&!MG.on;if(el.hidden===on)el.hidden=!on;if(!on)return;
  const N=S.nur,tk=Math.max(0,Math.min(1,(N.t-15)/25)),hk=Math.max(0,Math.min(1,(N.h-30)/70)),tc=N.t<TLO?'lo':N.t>THI?'hi':'ok',hc=N.h<HLO?'lo':'ok';
  $('ntb').style.setProperty('--v',(tk*100).toFixed(1)+'%');$('ntb').className='nbar t '+tc;$('ntv').textContent=N.t.toFixed(1)+'°C';
  $('nhb').style.setProperty('--v',(hk*100).toFixed(1)+'%');$('nhb').className='nbar h '+hc;$('nhv').textContent=Math.round(N.h)+'%';
  const k=Math.min(1,S.stage===0?S.grow/HATCH:S.grow/GST[1].need),need=S.stage===0?HATCH:GST[1].need;$('ngl').textContent=S.stage===0?'부화':'성장';$('ngb').style.setProperty('--v',(k*100).toFixed(1)+'%');$('ngv').textContent=(Math.floor(k*1000)/10).toFixed(1)+'%';
  $('nleft').textContent=`불 ${N.fuel>0?hm(N.fuel*BURN):'꺼짐'} · 물 ${N.pot>.01?hm(N.pot*POTS):'없음'}`;
  $('nwood').textContent=N.wood;$('nwater').textContent=N.water;
  $('nadv').textContent=N.t<TLO?(N.fuel>0?'따뜻해지는 중… 장작이 더 있으면 빨라요':'추워요! 장작을 넣어 주세요'):N.t>THI?'너무 더워요! 장작이 탈 때까지 기다려요':N.h<HLO?(N.boil?'김이 올라오는 중… 조금만 기다려요':'건조해요! 주전자에 물을 끓여 주세요'):S.stage===0?`딱 좋아요. 이대로면 약 ${hm(need-S.grow)} 뒤에 깨어나요`:S.hunger<25?'배고파서 자라지 않아요. 먹이를 주세요':`딱 좋아요. 이대로면 약 ${hm(need-S.grow)} 뒤에 다 자라요`;
  $('nadv').className='nadv '+(envOK(N)&&(S.stage===0||S.hunger>=25)?'ok':'bad');
  $('nfuel').disabled=N.wood<=0;$('npour').disabled=N.water<=0}
// the name card: the stage, and how far along it the turtle has come
function growUI(){if(!S)return;const s=S.stage,g=$('hgst');if(!g)return;const gt=s===0?'알':s===1?'아기':s===2?'어린이':'';if(g.textContent!==gt)g.textContent=gt;$('hgrow').hidden=s>=3;
  const k=s===0?(S.egg?S.grow/HATCH:0):s===1?S.grow/GST[1].need:s===2?S.grow/GST[2].need:1;$('hgb').style.width=(Math.min(1,k)*100).toFixed(1)+'%';
  $('stg').textContent=`${s}단계 · ${GST[s].n}`+(s<3?` (${(Math.floor(Math.min(1,k)*1000)/10).toFixed(1)}%)`:'');$('stgn').textContent=s===0?'따뜻하고(26~30°C) 촉촉하게(80% 이상) 지켜 주면 알이 깨어나요.':s===1?'수조를 따뜻하고 촉촉하게 지키고 배부르게 먹이면 자라요.':s===2?'배부르게 지내면 자라요. 아직 걸음이 느려서 멀리 산책하기는 힘들어요.':'다 자란 어른 거북이예요.'}

/* ============ the yard: two little games outside the back door, chopping logs on the stump and working the hand pump ============ */
const MG={on:false,k:'',P:null,t:0,ph:'',fx:[],save:null};
function mgBuild(){if(MG.P)return MG.P;const s=new THREE.Scene();s.background=psky('#8ec5ee','#e7f3f7');s.fog=new THREE.Fog(lc('#dcebf0'),9,30);s.environment=scene.environment;
  s.add(new THREE.HemisphereLight(lc('#dcecf8'),lc('#8a7a5a'),1.05));const sun=new THREE.DirectionalLight(0xfff1dc,2.4);sun.position.set(2.2,4.6,2.8);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.5,far:14});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;qLight(sun,'sun');s.add(sun,sun.target);
  const P={D:{},scene:s,sun,live:[]},L=logMats(),C={x:-.75,z:0},U={x:.8,z:-.05};P.C=C;P.U=U;
  // the lawn, with bare earth worn round the stump and under the pump
  const gt=ptx('grass').clone();gt.repeat.set(30/PGR,30/PGR);gt.needsUpdate=true;const gr=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshStandardMaterial({map:gt,roughness:1}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;s.add(gr);
  const am=canvasTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,6,32,32,31);g.addColorStop(0,'#fff');g.addColorStop(.65,'#bbb');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,w,h)});
  for(const [x,z,r] of [[C.x,C.z,.75],[U.x,U.z+.1,.6]]){const st=ptx('soil').clone();st.repeat.set(2*r/PGR*1.6,2*r/PGR*1.6);st.needsUpdate=true;
    const m=new THREE.Mesh(new THREE.CircleGeometry(r,32),new THREE.MeshStandardMaterial({map:st,alphaMap:am,transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.position.set(x,.003,z);m.receiveShadow=true;s.add(m)}
  // the back of the house: plank wall, a door with steps, a window, and the roof edge
  const hw=new THREE.Group();hw.position.set(0,0,-2.3);s.add(hw);pbx(hw,5,2.3,.14,pmt('plank',4,1.6,{c:'#c08a55',rot:Math.PI/2}),0,0,0);
  pbx(hw,.78,1.5,.06,pmt('plank',1,1.4,{c:'#8d6239'}),-1.6,.1,.09);pbx(hw,.9,.1,.5,'#a8a49c',-1.6,0,.3);pbx(hw,.9,.1,.32,'#b5b1a8',-1.6,.1,.22);psp(hw,.025,'#c9a24a',-1.33,.85,.14);
  pbx(hw,.86,.6,.04,'#e9eef0',1.55,1.1,.08);pbx(hw,.94,.06,.08,'#f3efe4',1.55,1.07,.1);pbx(hw,.94,.06,.08,'#f3efe4',1.55,1.7,.1);pbx(hw,.05,.66,.08,'#f3efe4',1.55,1.07,.1);
  const rf=pbx(hw,5.4,.1,1.1,pmt('shingle',6,1.5,{c:'#4a6f7e',r:.6,bump:.03}),0,2.3,.35);rf.rotation.x=.32;
  // a low fence round the yard
  for(const sx of [-1,1]){for(let i=0;i<7;i++)pbx(s,.07,.62,.07,'#d8c3a0',sx*2.4,0,-2.1+i*.55);for(const y of [.2,.48])pbx(s,.04,.07,3.4,'#e2cfad',sx*2.4,y,-.45)}
  pbackdrop(P,s,17);
  // the chopping stump, the log on it, the axe and the split wood stacked so far
  const stp=new THREE.Mesh(new THREE.CylinderGeometry(.26,.3,.42,22),[L.side,L.end,L.end]);stp.position.set(C.x,.21,C.z);stp.castShadow=stp.receiveShadow=true;s.add(stp);P.stump=stp;P.top=.42;
  const sk=new THREE.Group();sk.position.set(C.x-.72,0,C.z-.55);sk.rotation.y=.35;s.add(sk);for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){const h=halfLog(.075,.36);h.rotation.set(0,0,Math.PI/2);h.position.set((i%2-.5)*.03,r*.078,(i-(3-r)/2)*.16);sk.add(h)}
  P.logs=[];P.halves=[];
  const ax=new THREE.Group();s.add(ax);P.axe=ax;const hm=new THREE.MeshStandardMaterial({color:lc('#b88a57'),roughness:.55}),st=new THREE.MeshStandardMaterial({color:lc('#8a9097'),roughness:.28,metalness:.85}),ed=new THREE.MeshStandardMaterial({color:lc('#dde3e8'),roughness:.15,metalness:.95});
  const hd=new THREE.Mesh(new THREE.CylinderGeometry(.016,.021,.66,12),hm);hd.rotation.x=Math.PI/2;hd.position.z=-.33;hd.castShadow=true;ax.add(hd);
  const head=new THREE.Group();head.position.z=-.62;ax.add(head);const hb=new THREE.Mesh(new THREE.BoxGeometry(.04,.075,.085),st);hb.position.y=-.005;head.add(hb);
  const bl=new THREE.Mesh(new THREE.CylinderGeometry(.002,.034,.1,3,1),st);bl.rotation.set(0,Math.PI/2,0);bl.scale.set(.9,1,1.6);bl.position.y=-.085;bl.rotation.z=Math.PI;head.add(bl);
  const eg=new THREE.Mesh(new THREE.BoxGeometry(.006,.012,.11),ed);eg.position.y=-.135;head.add(eg);head.traverse(o=>{if(o.isMesh)o.castShadow=true});
  const pv=V().set(C.x+.03,.98,C.z+.58);ax.position.copy(pv);P.pv=pv;const ty=P.top+.3;P.thS=Math.atan2(ty-pv.y+.14,pv.z-C.z);P.thU=.85;ax.rotation.x=P.thU;
  // the hand pump on its stone, the lever, the spout and the bucket under it
  const iron=new THREE.MeshStandardMaterial({color:lc('#3a4a44'),roughness:.45,metalness:.6}),iron2=new THREE.MeshStandardMaterial({color:lc('#4d5f57'),roughness:.35,metalness:.7});
  const pu=new THREE.Group();pu.position.set(U.x,0,U.z);s.add(pu);P.pump=pu;prb(pu,.46,.1,.4,.03,pmt('cobble',1,1,{c:'#a19c92'}),0,0,-.05);
  pmk(pu,new THREE.CylinderGeometry(.075,.09,.68,20),iron,0,.44,-.08);pmk(pu,new THREE.CylinderGeometry(.095,.095,.05,20),iron2,0,.8,-.08);pmk(pu,new THREE.SphereGeometry(.06,16,10,0,Math.PI*2,0,Math.PI/2),iron2,0,.825,-.08);
  pmk(pu,new THREE.CylinderGeometry(.03,.034,.2,14),iron,0,.62,.04,{rx:Math.PI/2});const nz=pmk(pu,new THREE.CylinderGeometry(.026,.03,.07,14),iron2,0,.6,.15);nz.rotation.x=.25;
  for(const y of [.2,.5])pmk(pu,new THREE.TorusGeometry(.083,.008,6,24),iron2,0,y,-.08,{rx:Math.PI/2});
  const lv=new THREE.Group();lv.position.set(0,.85,-.08);pu.add(lv);P.lever=lv;pmk(lv,new THREE.BoxGeometry(.03,.03,.1),iron2,0,0,0);const lb=pmk(lv,new THREE.CylinderGeometry(.013,.017,.52,10),iron,0,0,-.27,{rx:Math.PI/2});
  pmk(lv,new THREE.CylinderGeometry(.022,.022,.13,12),hm,0,0,-.53,{rx:Math.PI/2});pmk(lv,new THREE.BoxGeometry(.012,.12,.012),iron2,0,-.06,.04);
  P.out=V().set(U.x,.565,U.z+.165);P.bk=[];for(let i=0;i<2;i++){const b=bucketMesh();s.add(b);P.bk.push(b)}P.bk[0].position.set(U.x,.0,U.z+.17);P.bk[1].position.set(U.x+.55,0,U.z+.3);
  P.full=[];for(let i=0;i<WATERMAX;i++){const b=bucketMesh();b.position.set(U.x+.62+i*.22,0,U.z-.35+i*.06);b.visible=false;s.add(b);P.full.push(b)}
  const sm=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,12,1,true),new THREE.MeshStandardMaterial({color:lc('#c4e8f2'),roughness:.05,metalness:.1,transparent:true,opacity:.7}));sm.visible=false;s.add(sm);P.stream=sm;
  const pd=new THREE.Mesh(new THREE.CircleGeometry(.4,28),new THREE.MeshStandardMaterial({color:lc('#6f8790'),roughness:.08,metalness:.2,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));pd.rotation.x=-Math.PI/2;pd.position.set(U.x,.004,U.z+.2);s.add(pd);P.puddle=pd;
  pao(s,C.x,C.z,.8,.8);pao(s,U.x,U.z,.6,.55);pplants(s);P.chip=ctex('#e7c79a');P.drop=ctex('#cfeefa');return MG.P=P}
function mgOpen(k){if(MG.on||!nurOn()||!NUR.ok||NUR.anim||NUR.hatch>=0||ovOn())return;const N=S.nur;
  if(k==='chop'&&N.wood>=WOODMAX){note('장작이 가득 쌓였어요. 난로에 넣고 나서 다시 패 주세요.');return}
  if(k==='pump'&&N.water>=WATERMAX){note('물동이가 모두 찼어요. 주전자에 붓고 나서 다시 길어 오세요.');return}
  closeFan();noteOff();const fd=$('pfade');fd.classList.add('on');SND.whoosh();
  setTimeout(()=>pready(()=>{const P=mgBuild();MG.on=true;MG.k=k;MG.P=P;MG.save={near:cam.near,far:cam.far,zm:ZM,p:cam.position.clone(),l:camLook.clone()};cam.near=.03;cam.far=60;cam.updateProjectionMatrix();ZM=1;
    document.documentElement.classList.add('mg');$('mghud').hidden=false;$('bub').classList.remove('on');stageUI();mgReset();mgDraw(0,true);setTimeout(()=>fd.classList.remove('on'),60)}),320)}
function mgClose(){if(!MG.on||MG.closing)return;MG.closing=true;const fd=$('pfade');fd.classList.add('on');closeAll();save();
  setTimeout(()=>{MG.on=false;MG.closing=false;const P=MG.P;$('mghud').hidden=true;document.documentElement.classList.remove('mg');
    for(const f of MG.fx){f.s.parent&&f.s.parent.remove(f.s);f.s.material.dispose()}MG.fx=[];for(const o of P.logs.concat(P.halves))P.scene.remove(o);P.logs=[];P.halves=[];MG.log=null;
    cam.near=MG.save.near;cam.far=MG.save.far;cam.updateProjectionMatrix();ZM=MG.save.zm;cam.position.copy(MG.save.p);camLook.copy(MG.save.l);try{gpuFree(P.scene)}catch(e){console.error(e)}
    stageUI();ui();tutTick();setTimeout(()=>fd.classList.remove('on'),60)},320)}
function mgHint(t){const h=$('mghint');if(h.textContent!==t)h.textContent=t}
function mgJudge(t,c){const j=$('mgj');j.textContent=t;j.className='mgj on '+(c||'');clearTimeout(MG.jT);MG.jT=setTimeout(()=>j.classList.remove('on'),900)}
function mgReset(){const P=MG.P,k=MG.k;MG.t=0;MG.got=0;MG.n=0;MG.res={p:0,g:0,m:0};MG.ph='aim';
  $('mgt').textContent=k==='chop'?'장작 패기':'물 긷기';$('mgchop').hidden=k!=='chop';$('mgpump').hidden=k!=='pump';$('mggo').querySelector('.core').textContent=k==='chop'?'패기!':'펌프질!';
  if(k==='chop'){for(const o of P.logs)P.scene.remove(o);P.logs=[];MG.log=null;MG.max=5;MG.m=0;MG.dir=1;MG.sw=-1;logNew(true);mgHint('움직이는 막대가 노란 칸에 오면 눌러요. 가운데 초록 칸이면 장작이 2개!')}
  else{MG.pr=0;MG.fill=0;MG.flow=0;MG.lev=0;MG.levT=-1;MG.gT=0;MG.taps=0;MG.swap=-1;P.bk[0].position.set(P.U.x,0,P.U.z+.17);P.bk[0].userData.water.visible=false;P.full.forEach((b,i)=>b.visible=i<S.nur.water);P.puddle.material.opacity=0;MG.wet=0;
    mgHint('버튼을 리듬 있게 눌러 손잡이를 움직여요. 바늘이 파란 칸에 있으면 물이 콸콸 나와요.')}
  mgHud()}
function mgHud(){const N=S.nur;if(MG.k==='chop'){$('mgn').textContent=`통나무 ${Math.min(MG.n+1,MG.max)}/${MG.max} · 장작 ${N.wood}/${WOODMAX}`;
    const w=Math.max(.16,.34-MG.n*.04),pw=Math.max(.05,.09-MG.n*.01);MG.zone=[.5-w/2,.5+w/2];MG.pz=[.5-pw/2,.5+pw/2];
    const z=$('mgz'),p=$('mgzp');z.style.left=(MG.zone[0]*100)+'%';z.style.width=(w*100)+'%';p.style.left=(MG.pz[0]*100)+'%';p.style.width=(pw*100)+'%'}
  else $('mgn').textContent=`물동이 ${N.water}/${WATERMAX}`}
function logNew(first){const P=MG.P,L=logMats(),r=.1+Math.random()*.015,m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.03,.3,18),[L.side,L.end,L.end]);m.castShadow=m.receiveShadow=true;
  m.position.set(P.C.x+(Math.random()-.5)*.02,P.top+.15+(first?0:.7),P.C.z);m.rotation.y=Math.random()*6;P.scene.add(m);P.logs.push(m);MG.log={m,r,vy:0,land:!!first};MG.m=Math.random()*.2;MG.dir=1}
function mgTap(){if(!MG.on||MG.closing||ovOn())return;if(MG.k==='chop')chopSwing();else pumpStroke()}
function chopSwing(){if(MG.ph!=='aim'||!MG.log||!MG.log.land)return;const m=MG.m,q=m>=MG.pz[0]&&m<=MG.pz[1]?2:m>=MG.zone[0]&&m<=MG.zone[1]?1:0;MG.q=q;MG.ph='swing';MG.sw=0;MG.hit=false;SND.whoosh()}
function chopHit(){const P=MG.P,q=MG.q,lg=MG.log,N=S.nur;MG.hit=true;
  if(q>0){const n=Math.min(q,WOODMAX-N.wood);N.wood+=n;MG.got+=n;MG.res[q===2?'p':'g']++;grow(30);SND.chop();setTimeout(()=>SND.crack(),40);
    P.scene.remove(lg.m);P.logs.splice(P.logs.indexOf(lg.m),1);for(const s of [1,-1]){const h=halfLog(lg.r,.3);h.position.copy(lg.m.position);h.rotation.y=lg.m.rotation.y+(s>0?0:Math.PI);P.scene.add(h);P.halves.push(h);
      const a=h.rotation.y;Object.assign(h.userData,{v:V().set(Math.cos(a)*.75*(.8+Math.random()*.4),.9,-Math.sin(a)*.75*(.8+Math.random()*.4)),w:5+Math.random()*3,ax:a,ang:0,r:lg.r})}
    while(P.halves.length>16)P.scene.remove(P.halves.shift());MG.log=null;mgFx(P.chip,V().set(P.C.x,P.top+.3,P.C.z),10,.9);mgJudge(q===2?`완벽해요! 장작 +${n}`:`좋아요! 장작 +${n}`,q===2?'p':'g')}
  else{MG.res.m++;SND.chop();lg.wob=1;mgFx(P.chip,V().set(P.C.x+.06,P.top+.3,P.C.z),4,.6);mgJudge('빗나갔어요…','m')}
  MG.n++;save();mgHud()}
function chopStep(dt){const P=MG.P;
  if(MG.ph==='aim'&&MG.log&&MG.log.land){const sp=.75+MG.n*.2;MG.m+=MG.dir*sp*dt;if(MG.m>1){MG.m=2-MG.m;MG.dir=-1}if(MG.m<0){MG.m=-MG.m;MG.dir=1}}
  if(MG.log&&!MG.log.land){const l=MG.log;l.vy-=7*dt;l.m.position.y+=l.vy*dt;if(l.m.position.y<=P.top+.15){l.m.position.y=P.top+.15;if(l.vy<-1){l.vy*=-.22;SND.chop()}else{l.vy=0;l.land=true}}}
  if(MG.log&&MG.log.wob>0){MG.log.wob=Math.max(0,MG.log.wob-dt*2.5);MG.log.m.rotation.z=Math.sin(MG.log.wob*20)*.06*MG.log.wob}
  if(MG.ph==='swing'){MG.sw+=dt;const t=MG.sw,dn=.2;if(t>=dn&&!MG.hit)chopHit();if(t>.95){MG.ph=MG.n>=MG.max||S.nur.wood>=WOODMAX?'done':'next';MG.sw=0}}
  if(MG.ph==='next'){MG.sw+=dt;if(MG.sw>.15&&!MG.log){logNew();}if(MG.log&&MG.log.land)MG.ph='aim'}
  if(MG.ph==='done'){MG.ph='end';setTimeout(()=>{if(MG.on)mgResult()},600)}
  for(const h of P.halves){const u=h.userData;if(!u.v)continue;u.v.y-=6*dt;h.position.addScaledVector(u.v,dt);
    const da=Math.min(Math.PI/2-u.ang,Math.abs(u.w)*dt);if(da>0){u.ang+=da;h.rotateOnWorldAxis(NV.c.set(Math.sin(u.ax),0,Math.cos(u.ax)),-da)}
    const fl=.15+(u.r-.15)*(u.ang/(Math.PI/2));if(h.position.y<fl){h.position.y=fl;u.v.set(u.v.x*.35,Math.abs(u.v.y)*.15,u.v.z*.35);if(u.ang>=Math.PI/2-.01&&u.v.length()<.12)u.v=null}}}
function axeAngle(){const P=MG.P;if(MG.ph!=='swing')return P.thU+Math.sin(tm*2)*.03;const t=MG.sw,e=x=>x*x;if(t<.2)return P.thU+(P.thS-P.thU)*e(t/.2);if(t<.45)return P.thS+(MG.q?0:.12*Math.sin((t-.2)/.25*Math.PI));const k=Math.min(1,(t-.45)/.45);return P.thS+(P.thU-P.thS)*(1-(1-k)*(1-k))}
function pumpStroke(){if(MG.ph!=='aim')return;MG.levT=0;MG.taps++;MG.pr=Math.min(115,MG.pr+20);SND.lever()}
function pumpStep(dt){const P=MG.P,N=S.nur;MG.pr=Math.max(0,MG.pr-28*dt);const p=MG.pr;
  const f=p<25?0:p<45?(p-25)/20*.55:p<=85?1:.7;MG.flow+=(f-MG.flow)*Math.min(1,dt*6);
  if(MG.levT>=0){MG.levT+=dt;if(MG.levT>.36)MG.levT=-1}
  if(MG.ph==='aim'){MG.fill=Math.min(1,MG.fill+MG.flow*dt*.09);if(p>85&&MG.flow>.2){MG.wet=Math.min(1,MG.wet+dt*.3);if(Math.random()<dt*18)mgFx(P.drop,P.out,2,.9);mgHint('너무 세게 해서 물이 튀어요! 조금 천천히!')}
    else if(MG.taps>0&&p<25)mgHint('조금 더 빠르게 눌러 주세요!');else if(p>=45&&p<=85)mgHint('좋아요! 이 빠르기를 지켜요.');
    if(MG.flow>.1){MG.gT-=dt;if(MG.gT<=0){MG.gT=.28;SND.gush(MG.flow)}}
    if(MG.fill>=1){MG.ph='swap';MG.swap=0;N.water=Math.min(WATERMAX,N.water+1);MG.got++;grow(30);SND.happy();mgJudge('물동이 가득! +1','p');save();mgHud()}}
  if(MG.ph==='swap'){MG.swap+=dt;const k=Math.min(1,MG.swap/.8),b=P.bk[0],tg=P.full[N.water-1];
    if(tg){const fx=P.U.x,fz=P.U.z+.17;b.position.set(fx+(tg.position.x-fx)*k,Math.sin(k*Math.PI)*.12,fz+(tg.position.z-fz)*k)}
    if(k>=1){if(tg)tg.visible=true;MG.fill=0;b.position.set(P.U.x,0,P.U.z+.17);b.userData.water.visible=false;MG.ph=N.water>=WATERMAX?'done':'aim'}}
  if(MG.ph==='done'){MG.ph='end';setTimeout(()=>{if(MG.on)mgResult()},500)}
  P.puddle.material.opacity=.55*MG.wet;P.puddle.scale.setScalar(.4+.6*MG.wet);MG.wet=Math.max(0,MG.wet-dt*.01)}
function mgFx(tex,p,n,sp){const s0=MG.P.scene;for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));const sc=.018+Math.random()*.02;s.scale.set(sc,sc,1);s.position.copy(p);s0.add(s);
  MG.fx.push({s,vx:(Math.random()-.5)*sp,vy:.4+Math.random()*sp,vz:(Math.random()-.5)*sp,l:.6+Math.random()*.4})}}
function mgStep(dt){MG.t+=dt;if(MG.k==='chop')chopStep(dt);else pumpStep(dt);
  for(let i=MG.fx.length-1;i>=0;i--){const f=MG.fx[i];f.vy-=4*dt;f.s.position.x+=f.vx*dt;f.s.position.y+=f.vy*dt;f.s.position.z+=f.vz*dt;f.l-=dt;f.s.material.opacity=Math.min(1,f.l*2);if(f.l<=0||f.s.position.y<0){f.s.parent.remove(f.s);f.s.material.dispose();MG.fx.splice(i,1)}}
  for(const fn of MG.P.live)fn(dt)}
function mgDraw(dt,snap){const P=MG.P;let lx,ly,lz,hw,yaw,pt;
  if(MG.k==='chop'){lx=P.C.x;ly=.55;lz=P.C.z;hw=.62;yaw=.32;pt=.5;P.axe.rotation.x=axeAngle();$('mgk').style.left=(MG.m*100).toFixed(2)+'%'}
  else{lx=P.U.x+.06;ly=.42;lz=P.U.z+.05;hw=.55;yaw=-.55;pt=.32;
    const lk=MG.levT>=0?Math.sin(Math.min(1,MG.levT/.36)*Math.PI):0;P.lever.rotation.x=.42-.8*lk;
    const fl=MG.flow,on=fl>.06&&MG.ph==='aim',sm=P.stream;sm.visible=on;if(on){const top=P.out.y,bot=.015+.148*MG.fill+.01,r=.006+.01*fl;sm.scale.set(r,top-bot,r);sm.position.set(P.out.x,(top+bot)/2,P.out.z+.005)}
    const w=P.bk[0].userData.water;w.visible=MG.fill>.02;w.position.y=.012+.148*MG.fill;w.scale.setScalar((.066+.018*MG.fill)/.08);
    $('mgpk').style.bottom=Math.min(100,MG.pr/115*100).toFixed(1)+'%';$('mgfill').style.height=(MG.fill*100).toFixed(1)+'%'}
  frameCam(lx,ly,lz,hw,hw*.62,yaw,pt,snap?1:Math.min(1,dt*4),.25,false);ren.render(P.scene,cam)}
function mgResult(){const N=S.nur,ch=MG.k==='chop';$('mgrt').textContent=ch?'장작 패기 끝!':'물 긷기 끝!';
  $('mgrx').textContent=ch?`장작 ${MG.got}개를 얻었어요. (완벽 ${MG.res.p}번 · 좋음 ${MG.res.g}번 · 빗나감 ${MG.res.m}번)\n지금 장작 ${N.wood}/${WOODMAX}개`+(N.wood>=WOODMAX?' · 가득 찼어요!':''):`물동이 ${MG.got}개를 채웠어요.\n지금 물동이 ${N.water}/${WATERMAX}개`+(N.water>=WATERMAX?' · 모두 찼어요!':'');
  $('mgagain').hidden=ch?N.wood>=WOODMAX:N.water>=WATERMAX;show('mgres');tutTick()}
$('mggo').addEventListener('click',e=>{e.preventDefault();SND.wake();mgTap()});
$('mgquit').addEventListener('click',mgClose);
$('mgagain').addEventListener('click',()=>{closeAll();if(MG.on)mgReset()});$('mgback').addEventListener('click',mgClose);
$('nchop').addEventListener('click',()=>{SND.wake();mgOpen('chop')});$('npump').addEventListener('click',()=>{SND.wake();mgOpen('pump')});
$('nfuel').addEventListener('click',()=>{SND.wake();nurFuel()});$('npour').addEventListener('click',()=>{SND.wake();nurPour()});
$('epick').addEventListener('click',e=>{const b=e.target.closest('[data-egg]');SND.wake();if(b){eggChoose(b.dataset.egg);return}if(e.target.closest('#epok'))eggConfirm()});
$('evb').addEventListener('click',evoDone);
function start(data){
  boot(data);reqEnsure(true);
  try{thumbs()}catch(e){console.warn('thumbs',e)}
  $('meters').innerHTML=ST.map(([k,n,c])=>`<div class="st"><div class="sl"><span>${n}</span><b id="v-${k}"></b></div><div class="bar"><i id="b-${k}" style="background:${c}"></i></div></div>`).join('');
  $('tray').innerHTML=Object.entries(FOODS).map(([k,f])=>`<button class="fd" data-food="${k}">${fimg(k)}<span>${f.n} <b id="c-${k}"></b></span></button>`).join('');
  $('tray').addEventListener('click',e=>{const b=e.target.closest('[data-food]');if(!b)return;if(b.dataset.food==='pellet'&&!nurOn())pourStart();else setFood(b.dataset.food)});   // pellets go into the dish; the rest is put where the floor is pressed
  $('ttray').innerHTML=Object.entries(TOYS).map(([k,t])=>`<button class="fd" data-toy="${k}" aria-pressed="false">${TIMG[k]?`<img class="ic" src="${TIMG[k]}" alt="">`:'<span class="ic"></span>'}<span>${t.n}</span></button>`).join('');
  $('ttray').addEventListener('click',e=>{const b=e.target.closest('[data-toy]');if(!b)return;const k=b.dataset.toy,t=TOYS[k];
    if(TY.k===k){hush(toyNear()?`${jo(t.n,'이','가')} 바로 앞에 있어요. 눌러서 집어 보세요.`:`${jo(t.n,'은','는')} 멀리 있어요. 바닥을 누르면 가져와요.`);return}
    if(TY.st==='held')handAt(0,0,false);spawnToy(k);SND.boop();hush(`${jo(t.n,'을','를')} 꺼냈어요. ${t.d}${bat(t.d)?'이에요':'예요'}.`)});
  setMode('pet',true);setFood('lettuce');clock();setInterval(clock,10000);
  if(S.stage>=2){const m=W.food.lettuce.clone();scene.add(m);const f={t:'lettuce',x:.15,z:-.45,y:hAt(.15,-.45),vy:0,land:true,wet:false,m,bite:0,ph:0,dx:0,dz:0};m.position.set(f.x,f.y,f.z);F.push(f)}
  T.y=hAt(T.x,T.z);camLook.set(T.x,T.y+.06,T.z);cam.position.set(T.x+.5,T.y+.5,T.z+1.4);
  bowlBuild();tintSet();if(nurOn())nurStart();stageUI();ui();save();setInterval(()=>{reqEnsure();if(!RC.on&&!WK.on)save()},3000);ready=true;$('load').remove();S.tip.intro=1;if(TU.arm)TU.arm();trst();vbar();
  window.claude?.hot?.snapshot?.(()=>S);
  requestAnimationFrame(n=>{last=n;requestAnimationFrame(frame)});
}
}
