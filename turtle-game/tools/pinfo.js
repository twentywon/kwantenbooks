// draw calls and triangles per place: node pinfo.js GAMEFILE
const {chromium}=require('playwright');const fs=require('fs');
const L='lib/r147/package/';const map={'build/three.min.js':L+'build/three.min.js','loaders/GLTFLoader.js':L+'examples/js/loaders/GLTFLoader.js','loaders/RGBELoader.js':L+'examples/js/loaders/RGBELoader.js','loaders/DRACOLoader.js':L+'examples/js/loaders/DRACOLoader.js'};
const gf=process.argv[2]||'site/game.js';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:640,height:480}});
await p.route('https://cdn.jsdelivr.net/**',r=>{const u=r.request().url();const k=Object.keys(map).find(k=>u.endsWith(k));if(!k)return r.abort();r.fulfill({body:fs.readFileSync(map[k]),contentType:'application/javascript'})});
await p.route('**/game.js',r=>{let s=fs.readFileSync(gf,'utf8');s=s.replace(/\}\s*$/,'window.__D={T,W,cam,PX,PLD,enterPlace,ren,QS,get S(){return S}};}\n');r.fulfill({body:s,contentType:'application/javascript'})});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/');await p.waitForFunction(()=>!document.getElementById('load'),null,{timeout:120000});await p.waitForTimeout(1000);
for(const pl of ['garden','bakery','flower','pond','play','tree','friend']){await p.evaluate(pl=>__D.enterPlace(pl),pl);await p.waitForFunction(()=>__D.PX.on,null,{timeout:60000});await p.waitForTimeout(3000);
  const r=await p.evaluate(async()=>{const D=__D,i=D.ren.info;D.ren.info.autoReset=true;let n=0,t0=performance.now();await new Promise(res=>{const f=()=>{if(++n<12)requestAnimationFrame(f);else res()};requestAnimationFrame(f)});const ms=(performance.now()-t0)/12;let meshes=0;D.PX.P.scene.traverse(m=>{if(m.isMesh)meshes++});return {calls:i.render.calls,tris:i.render.triangles,meshes,ms:+ms.toFixed(0),lv:D.QS.lv}});
  console.log(pl,JSON.stringify(r));await p.evaluate(()=>{try{document.getElementById('pquit').click()}catch(e){}});await p.waitForTimeout(1500)}
console.log(errs.join('\n')||'no errors');await b.close()})();
