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
