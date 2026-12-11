// place maps: enter from the room (debug), walk to things by tapping, use them, leave
const {chromium}=require('playwright');const fs=require('fs');
const L='lib/r147/package/';const map={'build/three.min.js':L+'build/three.min.js','loaders/GLTFLoader.js':L+'examples/js/loaders/GLTFLoader.js','loaders/RGBELoader.js':L+'examples/js/loaders/RGBELoader.js','loaders/DRACOLoader.js':L+'examples/js/loaders/DRACOLoader.js'};
const sz=process.argv[2]||'390x844',ids=(process.argv[3]||'garden').split(','),tag=process.argv[4]||'pl';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const [vw,vh]=sz.split('x').map(Number);
const p=await b.newPage({viewport:{width:vw,height:vh},deviceScaleFactor:1});
await p.route('https://cdn.jsdelivr.net/**',r=>{const u=r.request().url();const k=Object.keys(map).find(k=>u.endsWith(k));if(!k)return r.abort();r.fulfill({body:fs.readFileSync(map[k]),contentType:'application/javascript'})});
await p.route('**/game.js',r=>{let s=fs.readFileSync('site/game.js','utf8');s=s.replace(/\}\s*$/,'window.__D={T,W,cam,get S(){return S},ui,save};window.__P={PX,PLD,PXC,enterPlace,exitPlace,farm,farmTick,runPAct,miniStop};}\n');r.fulfill({body:s,contentType:'application/javascript'})});

const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
await p.addInitScript(()=>{try{if(!localStorage.getItem("turtle-pet-1"))localStorage.setItem("turtle-pet-1",JSON.stringify({name:"꼬북이",tut:{st:"done",ack:1}}))}catch(e){}});await p.goto('http://localhost:8765/');await p.waitForFunction(()=>!document.getElementById('load'),null,{timeout:180000});if(await p.$('#intro')){await p.waitForSelector('#intro.rdy',{timeout:20000});await p.click('#intro');await p.waitForTimeout(900)}
if(errs.length)console.log("LOAD ERRS",errs.join("\n"));await p.evaluate(()=>{__D.S.coins=60});
const ev=(t,x,y)=>p.evaluate(([t,x,y])=>document.querySelector('#stage canvas').dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:1,pointerType:'mouse',isPrimary:true,bubbles:true,cancelable:true,buttons:t==='pointerup'?0:1})),[t,x,y]);
const tap=async(x,y)=>{await ev('pointerdown',x,y);await ev('pointerup',x,y)};
const projP=(x,y,z)=>p.evaluate(([x,y,z])=>{const v=new THREE.Vector3(x,y,z).project(__D.cam),c=document.querySelector('#stage canvas').getBoundingClientRect();return[c.left+(v.x+1)/2*c.width,c.top+(1-v.y)/2*c.height]},[x,y,z]);
const st=()=>p.evaluate(()=>{const P=__P.PX;return{x:+P.x.toFixed(2),z:+P.z.toFixed(2),hot:P.hot&&P.hot.n,busy:!!P.busy,go:!!P.go,panel:!document.getElementById('pact').hidden,coins:__D.S.coins}});
const panel=()=>p.evaluate(()=>[document.getElementById('pat').textContent,document.getElementById('pad').textContent,[...document.querySelectorAll('#pab button')].map(b=>b.textContent+(b.disabled?'(x)':''))]);
const goHot=async(name)=>{const h=await p.evaluate(n=>{const h=__P.PX.P.hots.find(h=>h.n===n);return h&&[h.x,h.z]},name);if(!h){console.log('  no hot',name);return false}
  const [sx,sy]=await projP(h[0],.12,h[1]);await tap(sx,sy);
  for(let i=0;i<45;i++){await p.waitForTimeout(1000);const s=await st();if(s.panel&&s.hot===name&&!s.busy)return true}console.log('  could not reach',name,JSON.stringify(await st()));return false};
const act=async(label)=>{const i=await p.evaluate(l=>[...document.querySelectorAll('#pab button')].findIndex(b=>b.textContent.startsWith(l)&&!b.disabled),label);if(i<0){console.log('  no act',label,JSON.stringify(await panel()));return false}
  const t0=await p.evaluate(()=>__P.PX.t);await p.evaluate(i=>document.querySelectorAll('#pab button')[i].click(),i);await p.waitForTimeout(300);console.log('    clicked',label,'busy',await p.evaluate(()=>!!__P.PX.busy),'mini',await p.evaluate(()=>!!__P.PX.mini));for(let k=0;k<160;k++){await p.waitForTimeout(400);const s=await st();if(!s.busy&&!(await p.evaluate(()=>!!__P.PX.mini)))break}return true};
for(const id of ids){
  await p.evaluate(id=>__P.enterPlace(id,false),id);await p.waitForTimeout(2500);
  console.log('==',id,JSON.stringify(await st()),'hots',await p.evaluate(()=>__P.PX.P.hots.map(h=>h.n).join(',')));
  console.log('  inv',await p.textContent('#pinv'),'| toast',await p.textContent('#msg'));
  await p.screenshot({path:`${tag}-${id}-${sz}-0.png`});
  if(id==='garden'){
    if(await goHot('1번 밭')){console.log('  panel',JSON.stringify(await panel()));await p.screenshot({path:`${tag}-${id}-${sz}-1.png`});
      await act('상추 심기');console.log('  planted',JSON.stringify(await p.evaluate(()=>__P.farm().plots[0])));
      await act('물 주기');console.log('  watered',JSON.stringify(await p.evaluate(()=>{const q=__P.farm().plots[0];return{wet:Math.round((q.wet-Date.now())/36e5),can:__P.farm().can}})));
      console.log('  panel',JSON.stringify(await panel()));
      // forty minutes pass
      await p.evaluate(()=>{const G=__P.farm(),q=G.plots[0];q.t-=40*6e4;__P.farmTick(G)});await p.waitForTimeout(1200);console.log('  later',JSON.stringify(await panel()));
      await p.screenshot({path:`${tag}-${id}-${sz}-2.png`});
      const f0=await p.evaluate(()=>__D.S.food.lettuce);await act('잡초 뽑기').catch(()=>{});await act('수확하기');console.log('  harvested lettuce',f0,'->',await p.evaluate(()=>__D.S.food.lettuce),'| toast',await p.textContent('#msg'));}
    if(await goHot('씨앗 가게')){console.log('  stall',JSON.stringify(await panel()));await act('당근 씨앗');await act('비료');console.log('  inv',await p.textContent('#pinv'),'coins',(await st()).coins);await p.screenshot({path:`${tag}-${id}-${sz}-3.png`})}
    if(await goHot('2번 밭')){await act('당근 심기');await act('비료 주기');await act('물 주기');console.log('  bed2',JSON.stringify(await panel()))}
    if(await goHot('빗물통')){await act('물뿌리개 채우기');console.log('  can',await p.evaluate(()=>__P.farm().can))}
    if(await goHot('퇴비통')){await act('퇴비 퍼 오기');console.log('  compost',JSON.stringify(await panel()))}
    await p.evaluate(()=>{const G=__P.farm(),q=G.plots[1];q.t-=60*6e4;__P.farmTick(G)});
    if(await goHot('2번 밭')){console.log('  bed2 later',JSON.stringify(await panel()));await act('수확하기');}
    if(await goHot('씨앗 가게')){console.log('  stall',JSON.stringify(await panel()));await act('당근 팔기');console.log('  coins',(await st()).coins)}
  }
  else{const names=await p.evaluate(()=>[...new Set(__P.PX.P.hots.filter(h=>h.on!==false).map(h=>h.n))]);let shot=1;
    for(const nm of names){if(!(await goHot(nm)))continue;const pa=await panel();console.log('  ',nm,'|',pa[1],'|',pa[2].join(' / '));
      const first=pa[2].find(t=>!t.endsWith('(x)')&&t!=='닫기');if(!first)continue;const lab=first.split(' ')[0];
      await act(lab);if(await p.evaluate(()=>!!__P.PX.mini)){const r=await p.evaluate(()=>new Promise(res=>{const t0=performance.now();const f=()=>{const m=__P.PX.mini;if(!m)return res('gone');if((m.p>=m.best[0]&&m.p<=m.best[1])||performance.now()-t0>8000){document.getElementById('pmgo').click();return res(m.p.toFixed(2))}requestAnimationFrame(f)};f()}));
        console.log('    stopped at',r);await p.waitForTimeout(3000)}
      if(id==='friend'&&first.startsWith('인사')){await act('숨바꼭질');await p.waitForTimeout(500);console.log('    hide',JSON.stringify(await panel()));await act('덤불');await p.waitForTimeout(800);await act('공놀이');}
      console.log('    ->',await p.textContent('#msg'),'| inv',await p.textContent('#pinv'),'| coins',(await st()).coins);
      if(shot<3){await p.screenshot({path:`${tag}-${id}-${sz}-${shot}.png`});shot++}}}
  await p.screenshot({path:`${tag}-${id}-${sz}-9.png`});
  await p.click('#pquit');await p.waitForTimeout(1200);
  console.log('  left',await p.evaluate(()=>({on:__P.PX.on,walking:document.body.classList.contains('walking'),phud:document.getElementById('phud').hidden})));
}
await p.waitForTimeout(800);await p.screenshot({path:`${tag}-room-${sz}.png`});
console.log(sz,errs.join('\n')||'no errors');await b.close()})();
