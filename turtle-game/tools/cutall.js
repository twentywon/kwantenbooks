// node cutview.js PLACE "hot|action|t1,t2,t3;hot|action|..." [WxH] [tag]
const {chromium}=require('playwright');const fs=require('fs');
eval(fs.readFileSync('vphone.js','utf8').split('\n')[1].replace(/^const L=/,'var L=').replace(/;const map=/,';var map='));
const place=process.argv[2]||'garden',specs=(process.argv[3]||'').split(';').filter(Boolean).map(s=>s.split('|')),[W,H]=(process.argv[4]||'640x480').split('x').map(Number),tag=process.argv[5]||'cv';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:W,height:H}});
await p.route('https://cdn.jsdelivr.net/**',r=>{const u=r.request().url();const k=Object.keys(map).find(k=>u.endsWith(k));if(!k)return r.abort();r.fulfill({body:fs.readFileSync(map[k]),contentType:'application/javascript'})});
await p.route('**/game.js',r=>{let s=fs.readFileSync('site/game.js','utf8');
  const a='if(b){b.t+=dt;';if(!s.includes(a))throw new Error('hook a');s=s.replace(a,a+'if(window.__CT!=null&&b.cs){b.t=window.__CT}');
  const c='CUT.k=snap?0:';if(!s.includes(c))throw new Error('hook c');s=s.replace(c,'CUT.k=window.__CT!=null?1:snap?0:');
  s=s.replace(/\}\s*$/,'window.__D={T,W,cam,PX,PLD,CUT,enterPlace,runPAct,pst,pday,size,farm,cutEnv,cutAny,cutScan,pgroundY,get S(){return S}};}\n');r.fulfill({body:s,contentType:'application/javascript'})});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
await p.addInitScript(()=>{try{if(!localStorage.getItem("turtle-pet-1"))localStorage.setItem("turtle-pet-1",JSON.stringify({name:"꼬북이",tut:{st:"done",ack:1}}))}catch(e){}});await p.goto('http://localhost:8765/');await p.waitForFunction(()=>!document.getElementById('load'),null,{timeout:180000});if(await p.$('#intro')){await p.waitForSelector('#intro.rdy',{timeout:20000});await p.click('#intro');await p.waitForTimeout(900)}await p.waitForTimeout(1200);
await p.evaluate(pl=>{const D=__D,S=D.S;S.coins=80;S.hunger=40;S.food.lettuce=3;S.food.berry=2;
  const G=D.farm();G.can=0;G.fert=3;G.seed.lettuce=2;G.seed.carrot=2;const now=Date.now()/6e4;
  Object.assign(G.plots[0],{c:'carrot',g:1,t:now,f:0,weed:0,wet:0});Object.assign(G.plots[1],{c:'lettuce',g:.4,t:now,f:0,weed:1,wet:0});Object.assign(G.plots[2],{c:null});Object.assign(G.plots[3],{c:'berry',g:1,t:now,f:0,weed:0,wet:0});Object.assign(G.plots[4],{c:'sun',g:1,t:now,f:0,weed:0,wet:0});
  try{const F=D.pst('friend');F.bq=2}catch(e){}
  D.enterPlace(pl)},place);
await p.waitForFunction(()=>__D.PX.on,null,{timeout:60000});await p.waitForTimeout(2500);
console.log('hots',await p.evaluate(()=>__D.PX.P.hots.map(h=>h.n+':'+(h.acts?h.acts().map(a=>a.t+(a.dis?'(x '+a.dis+')':'')).join('/'):'')).join(' | ')));
if(!specs.length){const all=await p.evaluate(()=>__D.PX.P.hots.flatMap(h=>h.acts?h.acts().map(a=>[h.n,a.t,'']):[]));specs.push(...all)}
let k=0;for(const [hn,an,ts] of specs){k++;
  const r=await p.evaluate(([hn,an])=>{const D=__D,PX=D.PX,P=PX.P,h=P.hots.find(h=>h.n===hn)||P.hots.find(h=>h.n.includes(hn));if(!h)return 'no hot '+hn;const st=h.st||[h.x,h.z+.3];PX.busy=null;PX.go=null;PX.x=st[0];PX.z=st[1];PX.a=h.fa!=null?h.fa:Math.atan2(-(h.z-PX.z),h.x-PX.x);PX.v=0;PX.hot=h;PX.iw=0;window.__CT=null;
    if(an.includes('채우기'))D.farm().can=0;const acts=h.acts();const i=acts.findIndex(a=>a.t.includes(an));if(i<0)return 'no act '+an+' in '+acts.map(a=>a.t).join('/');if(acts[i].dis)return 'disabled: '+acts[i].dis;PX.acts=acts;document.getElementById('pact').hidden=false;window.__CT=0;window.__CUTDBG=1;D.runPAct(i);const b=PX.busy;return b?('ok cs='+(b.cs&&b.cs.key)+' d='+b.d+' side='+D.CUT.side+' daz='+D.CUT.daz+' del='+D.CUT.del+' dk='+D.CUT.dk.toFixed(2)+' off='+(D.CUT.c.off||0).toFixed(3)+' pen0='+D.CUT.c.pen+' env='+(D.CUT.c.env||[]).length+(D.CUT.c.why?' | stopped by '+D.CUT.c.why:'')):'no busy'},[hn,an]);
  console.log(hn,an,'→',r);if(!r.startsWith('ok'))continue;
  const d=+r.match(/d=([\d.]+)/)[1];const times=ts?ts.split(',').map(Number):[.25,.5,.75].map(x=>+(x*d).toFixed(2));let n=0;
  for(const t of times){await p.evaluate(t=>{window.__CT=t},t);await p.waitForTimeout(process.env.FAST?1500:2600);if(!process.env.FAST)await p.screenshot({path:`${tag}-${k}-${n}.png`});n++;
    console.log('   t='+t,await p.evaluate(()=>{const D=__D,P=D.PX.P,r=P.t,env=D.CUT.c.env||[],pts=[];r.o.updateMatrixWorld(true);const lo=D.cutScan(r.o,pts,1),gy=D.pgroundY(D.PX.x,D.PX.z);let inEnv=0,who={};
      for(let i=0;i<pts.length;i+=4){const s=D.cutAny(env,pts[i],pts[i+1],pts[i+2],.002);if(s){inEnv++;const bb=s.o&&new THREE.Box3().setFromObject(s.o),f=v=>v.toFixed(2);const nm=s.o?((s.o.name||s.o.geometry.type)+'['+f(bb.min.x)+','+f(bb.min.y)+','+f(bb.min.z)+'~'+f(bb.max.x)+','+f(bb.max.y)+','+f(bb.max.z)+']#'+s.o.material.color.getHexString()):'ball';who[nm]=(who[nm]||0)+1}}
      // things it holds: are any of their points inside the turtle's own body? (odd number of surface crossings along a ray = inside)
      const rc=new THREE.Raycaster(),dir=new THREE.Vector3(.31,.83,.46).normalize(),body=[];r.o.traverse(m=>{if(m.isMesh){let q=m,pr=false;while(q&&q!==r.o){if(q.userData.cutp)pr=true;q=q.parent}if(!pr)body.push(m)}});
      const sides=body.map(m=>m.material.side);body.forEach(m=>m.material.side=THREE.DoubleSide);let inBody=0,np=0,where={};
      for(const k in (P.cprops||{})){const g=P.cprops[k];if(!g.visible)continue;const pp=[];g.updateMatrixWorld(true);D.cutScan(g,pp,1);for(let i=0;i<pp.length;i+=4){np++;const o=new THREE.Vector3(pp[i],pp[i+1],pp[i+2]);for(const m of body){rc.set(o,dir);const h=rc.intersectObject(m,false);if(h.length%2){inBody++;where[k+'>'+m.name]=(where[k+'>'+m.name]||0)+1;break}}}}
      body.forEach((m,i)=>m.material.side=sides[i]);
      return JSON.stringify({pts:pts.length/4,inEnv,who,low:+(lo-gy).toFixed(4),propPts:np,inBody,where})}))}
  await p.evaluate(()=>{window.__CT=null;const b=__D.PX.busy;if(b)b.t=b.d});await p.waitForTimeout(1500)}
console.log(errs.join('\n')||'no errors');await b.close()})();
