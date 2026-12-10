// look at the playground slide from chosen cameras: node slideview.js tag [WxH] [t1,t2 of the ride to show]
const {chromium}=require('playwright');const fs=require('fs');
const L='lib/r147/package/';const map={'build/three.min.js':L+'build/three.min.js','loaders/GLTFLoader.js':L+'examples/js/loaders/GLTFLoader.js','loaders/RGBELoader.js':L+'examples/js/loaders/RGBELoader.js','loaders/DRACOLoader.js':L+'examples/js/loaders/DRACOLoader.js'};
const tag=process.argv[2]||'sv',sz=(process.argv[3]||'640x480').split('x').map(Number),places=(process.argv[4]||'garden,bakery,flower,pond,play,tree,friend').split(',');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:sz[0],height:sz[1]}});
await p.route('https://cdn.jsdelivr.net/**',r=>{const u=r.request().url();const k=Object.keys(map).find(k=>u.endsWith(k));if(!k)return r.abort();r.fulfill({body:fs.readFileSync(map[k]),contentType:'application/javascript'})});
await p.route('**/game.js',r=>{let s=fs.readFileSync('site/game.js','utf8');
  const a='  ren.render(P.scene,cam)}';if(!s.includes(a))throw new Error('hook');s=s.replace(a,'  if(window.__CAM){const c=window.__CAM;cam.position.set(c[0],c[1],c[2]);cam.lookAt(c[3],c[4],c[5])}\n'+a);
  const h='if(b){b.t+=dt;';if(!s.includes(h))throw new Error('hook a');s=s.replace(h,h+'if(window.__CT!=null&&b.cs){b.t=window.__CT}');
  s=s.replace(/\}\s*$/,'window.__D={T,W,cam,PX,PLD,CUT,enterPlace,runPAct,size,cutAny,cutScan,pgroundY,get S(){return S}};}\n');r.fulfill({body:s,contentType:'application/javascript'})});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
await p.goto('http://localhost:8765/');await p.waitForFunction(()=>!document.getElementById('load'),null,{timeout:120000});await p.waitForTimeout(1000);
for(const pl of places){await p.evaluate(pl=>{window.__CAM=null;__D.enterPlace(pl)},pl);await p.waitForFunction(()=>__D.PX.on,null,{timeout:60000});await p.waitForTimeout(3500);await p.screenshot({path:`${tag}-${pl}.png`});
  const B=await p.evaluate(()=>{const d=__D.PLD[__D.PX.id||__D.PX.k||Object.keys(__D.PLD).find(k=>__D.PLD[k]===__D.PX.def)]||{};return d.bounds||null});
  if(process.argv[5]){const b=B||[-2,2,-1,1.4],cx=(b[0]+b[1])/2;await p.evaluate(c=>{window.__CAM=c},[cx+1.6,.5,b[3]+.5,cx-.3,.3,b[2]]);await p.waitForTimeout(2500);await p.screenshot({path:`${tag}-${pl}-low.png`})}
  await p.evaluate(()=>{window.__CAM=null;try{document.getElementById('pquit').click()}catch(e){}});await p.waitForTimeout(1500)}
console.log(errs.join('\n')||'no errors');await b.close()})();
