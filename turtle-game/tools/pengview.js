// look at the penguin friend from close up: node pengview.js tag [WxH]
const {chromium}=require('playwright');const fs=require('fs');
const L='lib/r147/package/';const map={'build/three.min.js':L+'build/three.min.js','loaders/GLTFLoader.js':L+'examples/js/loaders/GLTFLoader.js','loaders/RGBELoader.js':L+'examples/js/loaders/RGBELoader.js','loaders/DRACOLoader.js':L+'examples/js/loaders/DRACOLoader.js'};
const tag=process.argv[2]||'sv',sz=(process.argv[3]||'640x480').split('x').map(Number),ride=[];
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:sz[0],height:sz[1]}});
await p.route('https://cdn.jsdelivr.net/**',r=>{const u=r.request().url();const k=Object.keys(map).find(k=>u.endsWith(k));if(!k)return r.abort();r.fulfill({body:fs.readFileSync(map[k]),contentType:'application/javascript'})});
await p.route('**/game.js',r=>{let s=fs.readFileSync('site/game.js','utf8');
  const a='  ren.render(P.scene,cam)}';if(!s.includes(a))throw new Error('hook');s=s.replace(a,'  if(window.__CAM){const c=window.__CAM;cam.position.set(c[0],c[1],c[2]);cam.lookAt(c[3],c[4],c[5])}\n'+a);
  const h='if(b){b.t+=dt;';if(!s.includes(h))throw new Error('hook a');s=s.replace(h,h+'if(window.__CT!=null&&b.cs){b.t=window.__CT}');
  s=s.replace(/\}\s*$/,'window.__D={T,W,cam,PX,PLD,CUT,enterPlace,runPAct,size,cutAny,cutScan,pgroundY,get S(){return S}};}\n');r.fulfill({body:s,contentType:'application/javascript'})});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
await p.goto('http://localhost:8765/');await p.waitForFunction(()=>!document.getElementById('load'),null,{timeout:120000});await p.waitForTimeout(1000);
await p.evaluate(()=>__D.enterPlace('friend'));await p.waitForFunction(()=>__D.PX.on,null,{timeout:60000});await p.waitForTimeout(2500);
await p.addStyleTag({content:'.ptop,.phint,.pact,.pquit,#msg,.cutb,.cskip{visibility:hidden!important}'});
const fr=()=>p.evaluate(()=>{const f=__D.PX.P.fr;return[f.x,f.z,f.a]});
const set=o=>p.evaluate(o=>{const f=__D.PX.P.fr;Object.assign(f,o);f.go=null;f.wt=99},o);
await p.evaluate(()=>{__D.PX.x=-1.2;__D.PX.z=1.1});
await set({x:.35,z:.05,a:-Math.PI/2+.5,an:'',v:0});const [X,,]=[.35],Z=.05;
const cams={front:[X+.25,.28,Z+.62,X,.15,Z],side:[X+.65,.22,Z+.1,X,.15,Z],back:[X-.3,.3,Z-.6,X,.15,Z],top:[X+.2,.75,Z+.35,X,.12,Z],close:[X+.12,.26,Z+.36,X,.2,Z]};
for(const k in cams){await p.evaluate(c=>{window.__CAM=c},cams[k]);await p.waitForTimeout(2200);await p.screenshot({path:`${tag}-${k}.png`})}
await p.evaluate(c=>{window.__CAM=c},cams.front);
for(const an of ['nod','eat','nap']){await set({an,at:an==='eat'?.2:.22,anT:99});await p.waitForTimeout(1500);await p.screenshot({path:`${tag}-${an}.png`})}
await set({an:'',anT:0});await p.evaluate(()=>{const f=__D.PX.P.fr;f.go=[-.6,.5];f.fast=false});await p.waitForTimeout(2500);await p.evaluate(()=>{const f=__D.PX.P.fr;window.__CAM=[f.x+.2,.3,f.z+.65,f.x,.15,f.z]});await p.waitForTimeout(1200);await p.screenshot({path:`${tag}-walk.png`});
console.log(errs.join('\n')||'no errors');await b.close()})();
