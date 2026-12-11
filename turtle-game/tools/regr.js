// quick regression of what the trick rewrite could have touched: petting in the room, modes, race, walk.  node regr.js SIZE tag
const {chromium}=require('playwright');const fs=require('fs');
const L='lib/r147/package/';const map={'build/three.min.js':L+'build/three.min.js','loaders/GLTFLoader.js':L+'examples/js/loaders/GLTFLoader.js','loaders/RGBELoader.js':L+'examples/js/loaders/RGBELoader.js','loaders/DRACOLoader.js':L+'examples/js/loaders/DRACOLoader.js'};
const sz=(process.argv[2]||'640x480').split('x').map(Number),tag=process.argv[3]||'rg2';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:sz[0],height:sz[1]}});
await p.route('https://cdn.jsdelivr.net/**',r=>{const u=r.request().url();const k=Object.keys(map).find(k=>u.endsWith(k));if(!k)return r.abort();r.fulfill({body:fs.readFileSync(map[k]),contentType:'application/javascript'})});
await p.route('**/game.js',r=>{let s=fs.readFileSync('site/game.js','utf8');s=s.replace(/\}\s*$/,'window.__D={T,FM,W,cam,get S(){return S},get mode(){return mode}};}\n');r.fulfill({body:s,contentType:'application/javascript'})});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
await p.addInitScript(()=>{try{if(!localStorage.getItem("turtle-pet-1"))localStorage.setItem("turtle-pet-1",JSON.stringify({name:"꼬북이",tut:{st:"done",ack:1}}))}catch(e){}});await p.goto('http://localhost:8765/');await p.waitForFunction(()=>!document.getElementById('load'),null,{timeout:180000});if(await p.$('#intro')){await p.waitForSelector('#intro.rdy',{timeout:20000});await p.click('#intro');await p.waitForTimeout(900)}await p.waitForTimeout(1500);
const gest=(kind)=>p.evaluate((kind)=>{const D=__D,cv=document.querySelector('#stage canvas'),r=cv.getBoundingClientRect(),v=new THREE.Vector3(),bb=new THREE.Box3();
  bb.setFromObject(D.W.hitBody[0]);bb.getCenter(v);v.y+=(bb.max.y-v.y)*.4;v.project(D.cam);const x=r.left+(v.x+1)/2*r.width,y=r.top+(1-v.y)/2*r.height;
  const ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:1,pointerType:'mouse',isPrimary:true,bubbles:true,cancelable:true,buttons:t==='pointerup'?0:1}));
  if(kind==='tap'){ev('pointerdown',x,y);ev('pointerup',x,y)}else if(kind==='tap2'){ev('pointerdown',x,y);ev('pointerup',x,y);ev('pointerdown',x,y);ev('pointerup',x,y)}
  else{ev('pointerdown',x,y);for(let i=0;i<30;i++)ev('pointermove',x+Math.sin(i*.7)*18,y+Math.cos(i*.9)*4);ev('pointerup',x,y)}return[x|0,y|0]},kind);
const st=()=>p.evaluate(()=>({mood:+__D.S.mood.toFixed(2),bond:+__D.S.bond.toFixed(2),pose:__D.T.pose,trick:__D.T.trick&&__D.T.trick.k,hide:+__D.T.hideT.toFixed(2),mode:__D.mode}));
let a=await st();console.log('start',JSON.stringify(a));
console.log('rub at',await gest('rub'));await p.waitForTimeout(600);let c=await st();console.log('after rub',JSON.stringify(c),c.bond>a.bond||c.mood>a.mood?'petting works':'!! WRONG: no petting');
await gest('tap');await gest('tap2');await p.waitForTimeout(600);c=await st();console.log('taps while not called',JSON.stringify(c),!c.pose&&!c.trick?'no trick (right)':'!! WRONG: trick without calling');
await p.screenshot({path:tag+'-room.png'});
for(const m of ['feed','play','brush','pet']){await p.click('#menu');await p.waitForTimeout(400);await p.click(`[data-mode="${m}"]`);await p.waitForTimeout(900);console.log('mode',m,'→',(await st()).mode,'|',(await p.textContent('#msg')||'').slice(0,60))}
await p.click('#menu');await p.waitForTimeout(400);await p.click('#statb');await p.waitForTimeout(500);await p.click('#bookb2');await p.waitForTimeout(600);console.log('book from status:',await p.evaluate(()=>document.getElementById('ov-book').classList.contains('on')),'| status still open:',await p.evaluate(()=>document.getElementById('ov-stat').classList.contains('on')));
await p.screenshot({path:tag+'-book.png'});await p.click('#ov-book [data-close]');await p.waitForTimeout(400);
await p.click('#menu').catch(()=>{});await p.waitForTimeout(400);await p.click('#raceb');await p.waitForTimeout(2500);await p.screenshot({path:tag+'-race.png'});console.log('race sheet:',await p.evaluate(()=>[...document.querySelectorAll('.ov.on')].map(e=>e.id).join(',')));
await p.evaluate(()=>{const o=document.querySelector('.ov.on [data-close]');if(o)o.click()});await p.waitForTimeout(500);
await p.click('#menu').catch(()=>{});await p.waitForTimeout(400);await p.click('#walkb');await p.waitForTimeout(2500);await p.screenshot({path:tag+'-walk.png'});console.log('walk sheet:',await p.evaluate(()=>[...document.querySelectorAll('.ov.on')].map(e=>e.id).join(',')));
console.log(errs.join('\n')||'no errors');await b.close()})();
