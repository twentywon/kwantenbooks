// walk with place maps: arrive -> the place map opens by itself -> do something -> continue; optional 'go home' half way; always ends at home
const {chromium}=require('playwright');const fs=require('fs');
const L='lib/r147/package/';const map={'build/three.min.js':L+'build/three.min.js','loaders/GLTFLoader.js':L+'examples/js/loaders/GLTFLoader.js','loaders/RGBELoader.js':L+'examples/js/loaders/RGBELoader.js','loaders/DRACOLoader.js':L+'examples/js/loaders/DRACOLoader.js'};
const sz=process.argv[2]||'390x844',stops=(process.argv[3]||'bakery,pond').split(','),quitAt=process.argv[4]||'',tag=process.argv[5]||'wp';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const [vw,vh]=sz.split('x').map(Number);
const p=await b.newPage({viewport:{width:vw,height:vh},deviceScaleFactor:1});
await p.route('https://cdn.jsdelivr.net/**',r=>{const u=r.request().url();const k=Object.keys(map).find(k=>u.endsWith(k));if(!k)return r.abort();r.fulfill({body:fs.readFileSync(map[k]),contentType:'application/javascript'})});
await p.route('**/game.js',r=>{let s=fs.readFileSync('site/game.js','utf8');
  s=s.replace('else if(WK.on){tm+=dt;decay(dt);stepWalk(dt);drawWalk(dt)}','else if(WK.on){tm+=dt;decay(dt);const n=window.__WS||1;for(let i=0;i<n;i++)stepWalk(dt);drawWalk(dt)}');if(!s.includes('__WS'))throw 'nohook';
  s=s.replace(/\}\s*$/,'window.__D={T,WK,WP,get VW(){return VW},get S(){return S},cam,planSet};window.__P={PX,pwalkTo};}\n');r.fulfill({body:s,contentType:'application/javascript'})});
const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
await p.addInitScript(()=>{try{if(!localStorage.getItem("turtle-pet-1"))localStorage.setItem("turtle-pet-1",JSON.stringify({name:"꼬북이",tut:{st:"done",ack:1}}))}catch(e){}});await p.goto('http://localhost:8765/');await p.waitForFunction(()=>!document.getElementById('load'),null,{timeout:180000});if(await p.$('#intro')){await p.waitForSelector('#intro.rdy',{timeout:20000});await p.click('#intro');await p.waitForTimeout(900)}
await p.evaluate(()=>{__D.S.hunger=60;__D.S.coins=40});
await p.click('#menu');await p.click('#walkb');await p.evaluate(s=>__D.planSet(s),stops);await p.waitForFunction(()=>__D.VW,null,{timeout:120000});
console.log('plan list',await p.evaluate(()=>[...document.querySelectorAll('.course li')].map(l=>l.textContent).join(' > ')));
await p.click('#wgo');await p.waitForFunction(()=>__D.WK.on,null,{timeout:60000});
console.log('marks',JSON.stringify(await p.evaluate(()=>__D.WK.marks.map(m=>m.id+(m.auto?'(auto)':'')))));
const st=()=>p.evaluate(()=>{const W=__D.WK;return{ph:W.phase,mi:W.mi,x:+W.x.toFixed(1),z:+W.z.toFixed(1),homing:!!W.homing,coins:W.gain.coins,place:__P.PX.on&&__P.PX.id}});
let n=0,visited=[];const shot=async nm=>{await p.screenshot({path:`${tag}-${sz}-${String(n++).padStart(2,'0')}-${nm}.png`})};
for(let i=0;i<2000;i++){await p.evaluate(()=>{window.__WS=5});await p.waitForTimeout(150);let s=await st();
  if(s.ph==='visit'){await p.evaluate(()=>{window.__WS=1});const id=await p.evaluate(()=>__D.WK.marks[__D.WK.mi].id);
    const entered=await p.waitForFunction(()=>__P.PX.on,null,{timeout:30000}).then(()=>true,()=>false);console.log('arrived',id,'-> place map',entered,JSON.stringify(await st()));
    if(entered){await p.waitForTimeout(1500);await shot(id);visited.push(id);
      // walk to the first thing and use it
      const h=await p.evaluate(()=>{const h=__P.PX.P.hots[0];__P.pwalkTo(h.st[0],h.st[1],h);return h.n});
      const ok=await p.waitForFunction(()=>!document.getElementById('pact').hidden&&!__P.PX.busy,null,{timeout:90000}).then(()=>true,()=>false);
      const btns=await p.$$eval('#pab button',bs=>bs.map(b=>b.textContent+(b.disabled?'(x)':'')));console.log('  at',h,ok,JSON.stringify(btns));
      const i0=await p.evaluate(()=>[...document.querySelectorAll('#pab button')].findIndex(b=>!b.disabled&&!b.dataset.x));
      if(i0>=0){await p.click(`#pab button:nth-child(${i0+1})`);await p.waitForTimeout(500);await p.waitForFunction(()=>!__P.PX.busy,null,{timeout:60000});console.log('  ->',await p.textContent('#msg'))}
      await shot(id+'-did');await p.click('#pquit');await p.waitForFunction(()=>!__P.PX.on,null,{timeout:10000});await p.waitForTimeout(600);console.log('  back on the walk',JSON.stringify(await st()),'whud',await p.evaluate(()=>!document.getElementById('whud').hidden))}
    await p.waitForFunction(()=>__D.WK.phase!=='visit',null,{timeout:60000})}
  if(s.ph==='meet'){await p.waitForTimeout(1200);const ok=await p.evaluate(()=>{const b=document.querySelector('#wab button[data-leave]');if(b&&!b.disabled){b.click();return true}return false});console.log('met someone on the way -> leave button',ok);await p.waitForTimeout(400)}
  if(quitAt&&visited.includes(quitAt)&&s.ph==='go'&&!s.homing&&i%10===0&&(await p.evaluate(()=>__D.WK.t))>0){const before=await st();await p.click('#wquit');await p.waitForTimeout(800);
    console.log('pressed go home at',JSON.stringify(before),'->',JSON.stringify(await st()),'marks',JSON.stringify(await p.evaluate(()=>__D.WK.marks.map(m=>m.id))),'| toast',await p.textContent('#msg'),'| button off',await p.evaluate(()=>document.getElementById('wquit').disabled));await shot('gohome')}
  if(s.ph==='end'||s.ph==='over'||s.ph==='done')break;
  if(i%60===30)console.log('go',JSON.stringify(s))}
await p.evaluate(()=>{window.__WS=1});await p.waitForFunction(()=>__D.WK.phase==='over',null,{timeout:60000});await p.waitForTimeout(800);await shot('summary');
console.log('final',JSON.stringify(await st()),'| summary',await p.textContent('#wsum'));
console.log(sz,errs.join('\n')||'no errors');await b.close()})();
