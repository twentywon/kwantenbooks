// node lab.js WxH script.js [save.json]   — script: module.exports=async(p,E,shot)=>{...}; E(code) evaluates inside the game's scope
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const L='lib/r147/package/';const map={'build/three.min.js':L+'build/three.min.js','loaders/GLTFLoader.js':L+'examples/js/loaders/GLTFLoader.js','loaders/RGBELoader.js':L+'examples/js/loaders/RGBELoader.js','loaders/DRACOLoader.js':L+'examples/js/loaders/DRACOLoader.js'};
const sz=(process.argv[2]||'640x480').split('x').map(Number),scr=require(path.resolve(process.argv[3])),PORT=process.env.PORT||8765,DIR=process.env.DIR||'site';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const ctx=await b.newContext({viewport:{width:sz[0],height:sz[1]}});const p=await ctx.newPage();
await p.route('https://cdn.jsdelivr.net/**',r=>{const u=r.request().url();const k=Object.keys(map).find(k=>u.endsWith(k));if(!k)return r.abort();r.fulfill({body:fs.readFileSync(map[k]),contentType:'application/javascript'})});
await p.route('https://fonts.googleapis.com/**',r=>r.abort());await p.route('https://fonts.gstatic.com/**',r=>r.abort());
await p.route('**/game.js',r=>{let s=fs.readFileSync(DIR+'/game.js','utf8');s=s.replace('stepBrush(dt);ren.render(scene,cam);','stepBrush(dt);if(window.__CAM){const c=window.__CAM;cam.position.set(c[0],c[1],c[2]);cam.lookAt(c[3],c[4],c[5])}ren.render(scene,cam);');s=s.replace(/\}\s*$/,'window.__E=c=>eval(c);}\n');r.fulfill({body:s,contentType:'application/javascript'})});
if(process.argv[4]){const sv=fs.readFileSync(process.argv[4],'utf8');await ctx.addInitScript(([k,v])=>{try{if(!localStorage.getItem('__lab')){for(const kk of k)localStorage.setItem(kk,v);localStorage.setItem('__lab','1')}}catch(e){}},[(process.env.KEYS||'turtle-pet-1').split(','),sv])}
const errs=[];p.on('pageerror',e=>errs.push((e.stack||e.message).slice(0,700)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
await p.goto('http://localhost:'+PORT+'/');await p.waitForFunction(()=>!document.getElementById('load'),null,{timeout:180000});
const E=c=>p.evaluate(c=>window.__E(c),c),shot=n=>p.screenshot({path:n+'.png'});
E.intro=async()=>{if(await p.$('#intro')){await p.waitForSelector('#intro.rdy',{timeout:20000});await p.click('#intro');await p.waitForTimeout(900)}};
try{await scr(p,E,shot,sz)}catch(e){errs.push('SCRIPT: '+e.message.slice(0,400))}
console.log(errs.join('\n')||'no errors');await b.close()})();
