// the new training flow (button after each led action, one word per press, no counts), with a stand-in for dictation: node trtest.js SIZE tag [typed]
const {chromium}=require('playwright');const fs=require('fs');
const L='lib/r147/package/';const map={'build/three.min.js':L+'build/three.min.js','loaders/GLTFLoader.js':L+'examples/js/loaders/GLTFLoader.js','loaders/RGBELoader.js':L+'examples/js/loaders/RGBELoader.js','loaders/DRACOLoader.js':L+'examples/js/loaders/DRACOLoader.js'};
const sz=process.argv[2]||'640x480',tag=process.argv[3]||'tr',typed=process.argv[4]==='typed';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const [vw,vh]=sz.split('x').map(Number);const p=await b.newPage({viewport:{width:vw,height:vh}});
await p.route('https://cdn.jsdelivr.net/**',r=>{const u=r.request().url();const k=Object.keys(map).find(k=>u.endsWith(k));if(!k)return r.abort();r.fulfill({body:fs.readFileSync(map[k]),contentType:'application/javascript'})});
await p.route('**/game.js',r=>{let s=fs.readFileSync('site/game.js','utf8');s=s.replace(/\}\s*$/,'window.__D={T,FM,TR,VC,W,cam,TRK,POOL,get S(){return S},hear,doTrick,get tm(){return tm},get mode(){return mode}};}\n');r.fulfill({body:s,contentType:'application/javascript'})});
if(!typed)await p.addInitScript(()=>{const H={p:[],f:[],s:[]};let st='idle';const set=(s,reason)=>{st=s;H.s.forEach(h=>h({state:s,reason}))};
  const d={start(o){window.__starts=(window.__starts||0)+1;window.__lang=o&&o.language;set('starting');return new Promise(r=>setTimeout(()=>{set('listening');r()},120))},stop(){if(st!=='idle')set('idle','stopped');return Promise.resolve()},active(){return st!=='idle'},
    onPartial(h){H.p.push(h);return()=>{}},onFinal(h){H.f.push(h);return()=>{}},onState(h){H.s.push(h);return()=>{}}};
  window.claude={use:n=>Promise.resolve(n==='dictation'?d:null)};
  window.__speak=t=>{if(st!=='listening')return false;H.p.forEach(h=>h({text:t.slice(0,2)}));setTimeout(()=>{H.p.forEach(h=>h({text:''}));H.f.forEach(h=>h({text:' '+t}))},150);return true}});
const errs=[],log=(...a)=>console.log(...a);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
await p.addInitScript(()=>{try{if(!localStorage.getItem("turtle-pet-1"))localStorage.setItem("turtle-pet-1",JSON.stringify({name:"초록",tut:{st:"done",ack:1},bond:60,voice:{name:{n:5,w:["초록"]},tr:{},sk:{}}}))}catch(e){}});await p.goto('http://localhost:8765/');await p.waitForFunction(()=>!document.getElementById('load'),null,{timeout:180000});if(await p.$('#intro')){await p.waitForSelector('#intro.rdy',{timeout:20000});await p.click('#intro');await p.waitForTimeout(900)}await p.waitForTimeout(1500);
const toast=()=>p.evaluate(()=>document.getElementById('msg').textContent);
const st=()=>p.evaluate(()=>({pose:__D.T.pose,trick:__D.T.trick&&(__D.T.trick.k+(__D.T.trick.of?':'+__D.T.trick.of:'')),fm:__D.FM.on,arr:__D.FM.arr,TR:__D.TR.on?__D.TR.k:null,tb:!document.getElementById('trainb').hidden&&!document.getElementById('vrow').hidden?document.getElementById('trainb').textContent:null,bar:!document.getElementById('vbar').hidden,learn:document.getElementById('learn').hidden?null:document.getElementById('learn').textContent,stt:document.getElementById('trst').hidden?null:document.getElementById('trst').textContent,offer:__D.TR.offer,tr:__D.S.voice.tr,sk:__D.S.voice.sk,name:__D.S.voice.name.n,vc:__D.VC.st,typed:__D.VC.typed}));
const speak=async t=>{if(typed){await p.fill('#vin',t);await p.press('#vin','Enter');await p.waitForTimeout(500)}else{const ok=await p.evaluate(t=>window.__speak(t),t);if(!ok)log('  (not listening for)',t);await p.waitForTimeout(450);await p.waitForFunction(()=>!__D.VC.buf&&!__D.VC.part,null,{timeout:8000}).catch(()=>log('  (never flushed)'));await p.waitForTimeout(250)}};
// one gesture = one burst of pointer events on the canvas, so its timing is that of a real, quick hand; luck fixes Math.random for the burst (advanced tricks succeed by chance)
const gest=(kind,arg,luck)=>p.evaluate(([kind,arg,luck])=>{const D=__D,cv=document.querySelector('#stage canvas'),r=cv.getBoundingClientRect(),v=new THREE.Vector3(),bb=new THREE.Box3();
  const scr=()=>{v.project(D.cam);return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]};
  const body=()=>{const m=D.W.hitBody[0];bb.setFromObject(m);bb.getCenter(v);if(!D.T.pose||D.T.pose==='down'||D.T.pose==='hide')v.y+=(bb.max.y-v.y)*.5;return scr()},head=()=>{D.W.skull.getWorldPosition(v);return scr()},paw=j=>{bb.setFromObject(D.W.legs[j]);bb.getCenter(v);return scr()};
  const ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:1,pointerType:'mouse',isPrimary:true,bubbles:true,cancelable:true,buttons:t==='pointerup'?0:1}));
  const run=(pts)=>{ev('pointerdown',pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ev('pointermove',pts[i][0],pts[i][1]);const e=pts[pts.length-1];ev('pointerup',e[0],e[1])};
  const R=Math.random;if(luck!==null&&luck!==undefined)Math.random=()=>luck;let at;
  try{if(kind==='swipe'){const [x,y]=at=body();run([[x,y],[x+arg[0]/2,y+arg[1]/2],[x+arg[0],y+arg[1]]])}
    else if(kind==='tap2'){const [x,y]=at=body();run([[x,y]]);run([[x,y]])}
    else if(kind==='tap'){const [x,y]=at=body();run([[x,y]])}
    else if(kind==='circle'){const [x,y]=at=body(),pts=[[x,y]],rr=arg||58;for(let i=0;i<=26;i++){const a=i/20*Math.PI*2;pts.push([x+Math.cos(a)*rr-rr,y+Math.sin(a)*rr])}run(pts)}
    else if(kind==='shakeH'){const [x,y]=at=arg==='body'?body():head(),pts=[[x,y]];for(let i=0;i<6;i++){pts.push([x+(i%2?-40:40)*.5,y+2]);pts.push([x+(i%2?-40:40),y])}run(pts)}
    else if(kind==='shakeV'){const [x,y]=at=body(),pts=[[x,y]];for(let i=0;i<6;i++){pts.push([x+2,y+(i%2?-40:40)*.5]);pts.push([x,y+(i%2?-40:40)])}run(pts)}
    else if(kind==='paw'){const [x,y]=at=paw(arg||0);run([[x,y],[x,y-30],[x+3,y-70]])}}finally{Math.random=R}
  return at.map(Math.round)},[kind,arg,luck===undefined?null:luck]);
const until=(f,arg,ms,what)=>p.waitForFunction(f,arg,{timeout:ms||180000}).catch(()=>log('  !! timed out:',what||''));
const idle=()=>until(()=>!__D.T.trick,null,240000,'trick end');
const snap=n=>p.screenshot({path:`${tag}-${n}.png`});
let fails=0;const want=(ok,what)=>{if(!ok){fails++;log('  !! WRONG:',what)}};

const open_=async()=>{await p.click('#callb');await p.waitForTimeout(500)};
// 0. the name: one call, the turtle comes, listening is over, the turtle stays called
await p.evaluate(()=>{__D.S.voice.name.n=5;__D.S.bond=80});
await open_();let s=await st();log('opened: bar',s.bar,'vc',s.vc,'typed',s.typed);want(s.bar,'bar open');
await speak('초록아');await p.waitForTimeout(400);s=await st();log('after the name: bar',s.bar,'vc',s.vc,'typed',s.typed,'fm',s.fm);want(!s.bar&&s.vc==='idle'&&!s.typed&&s.fm,'closed after one name, still called');
await until(()=>__D.FM.on&&__D.FM.arr,null,120000,'arrival');await p.waitForTimeout(800);s=await st();log('arrived: fm',s.fm,'tb',s.tb);want(s.fm&&!s.tb,'no train button before any action');
// 1. three goes of paw: the button only after each action
for(let i=1;i<=3;i++){
  await gest('paw',i%2);await p.waitForTimeout(300);s=await st();log(`go ${i}: trick`,s.trick,'offer',s.offer,'button:',s.tb);want(s.trick==='paw'&&s.offer==='paw'&&s.tb&&!/\d/.test(s.tb),'button after the action, no numbers');if(i===1)await snap('1-button');
  await p.click('#trainb');await p.waitForTimeout(500);s=await st();log('   pressed: TR',s.TR,'bar',s.bar,'status:',s.stt,'button',s.tb);want(s.TR==='paw'&&s.bar&&!s.tb&&s.stt&&!/\d/.test(s.stt),'listening for the word');if(i===1)await snap('1-listen');
  await speak('손');await p.waitForTimeout(400);s=await st();log('   said: tr',JSON.stringify(s.tr.paw),'TR',s.TR,'offer',s.offer,'button',s.tb,'bar',s.bar,'fm',s.fm,'learn:',s.learn,'| toast:',await toast());
  want(s.tr.paw&&s.tr.paw.n===i&&!s.TR&&!s.offer&&!s.tb&&!s.bar&&s.fm,'one lesson, listening over, still called');
  if(i<3){want(!s.learn,'no learned card yet');await open_();s=await st();const n0=s.tr.paw.n;await p.click('#vx');await p.waitForTimeout(200);want((await st()).tr.paw.n===n0,'no lesson without the action')}
  else{want(s.learn&&/배웠어요/.test(s.learn),'learned card');await snap('1-learned');const bx=await p.evaluate(()=>{const r=document.getElementById('learn').getBoundingClientRect();return[Math.round(r.left+r.width/2),Math.round(r.top+r.height/2),innerWidth,innerHeight,Math.round(r.width)]});log('   card centre',bx.join(','));want(Math.abs(bx[0]-bx[2]/2)<4&&Math.abs(bx[1]-bx[3]/2)<bx[3]*.14,'card in the middle')}
  await idle();await p.waitForTimeout(400)}
await p.waitForTimeout(4500);s=await st();want(!s.learn,'card gone after a while');
// 2. the learned word by voice: one command and listening is over
await gest('paw',0);await p.waitForTimeout(300);s=await st();log('paw again when learned: button',s.tb);want(!s.tb,'no button for a learned trick');await idle();
await open_();await speak('손');await p.waitForTimeout(300);s=await st();log('word 손 →',s.trick,'bar',s.bar,'fm',s.fm);want(s.trick==='paw'&&!s.bar&&s.fm,'trick by word, then closed');await idle();
// 3. a held pose: down, lesson, it gets up by itself so the next go can follow
await gest('swipe',[0,90]);await p.waitForTimeout(300);s=await st();log('down: pose',s.pose,'button',s.tb);want(s.pose==='down'&&s.tb,'down offered');
await p.click('#trainb');await p.waitForTimeout(500);await speak('납작');await p.waitForTimeout(300);s=await st();log(' lesson:',JSON.stringify(s.tr.down),'button',s.tb);want(s.tr.down.n===1,'down 1');
await until(()=>!__D.T.pose&&!__D.T.trick,null,120000,'gets up after the lesson');await p.waitForTimeout(1200);
await gest('swipe',[0,90]);await p.waitForTimeout(300);s=await st();log('down again: trick',s.trick,'pose',s.pose,'button',s.tb);want(s.pose==='down'&&s.trick==='down'&&s.tb,'down offered again');
// 4. a wrong word: the name; the button stays for another try
await p.click('#trainb');await p.waitForTimeout(500);await speak('초록아');await p.waitForTimeout(300);s=await st();log(' name as a word →',JSON.stringify(s.tr.down),'TR',s.TR,'button',s.tb,'bar',s.bar,'|',await toast());want(s.tr.down.n===1&&!s.TR&&s.tb&&!s.bar,'refused, button still there');
// 5. cancel: press, then close without a word
await p.click('#trainb');await p.waitForTimeout(500);s=await st();want(s.TR==='down','listening again');await p.click('#vx');await p.waitForTimeout(600);s=await st();log(' closed without a word → TR',s.TR,'button',s.tb,JSON.stringify(s.tr.down));want(!s.TR&&s.tb&&s.tr.down.n===1,'cancel keeps the offer');
await p.click('#trainb');await p.waitForTimeout(500);await speak('납작');await p.waitForTimeout(300);s=await st();log(' second lesson:',JSON.stringify(s.tr.down),'learn',s.learn);want(s.tr.down.n===2&&!s.learn,'down 2');
// 6. the offer runs out
await until(()=>!__D.T.pose&&!__D.T.trick,null,120000,'up');await p.waitForTimeout(800);await gest('circle',58);await p.waitForTimeout(300);s=await st();log('spin: button',s.tb,'offT',await p.evaluate(()=>__D.TR.offT.toFixed(1)));want(s.tb,'spin offered');
await p.evaluate(()=>{__D.TR.offT=.3});await p.waitForTimeout(1500);s=await st();log(' later: button',s.tb,'offer',s.offer);want(!s.tb&&!s.offer,'offer gone');await idle();
// 7. an unknown word: closes too, turtle stays
await open_();await speak('안녕하세요');await p.waitForTimeout(300);s=await st();log('unknown word → bar',s.bar,'fm',s.fm);want(!s.bar&&s.fm,'closed after an unknown word');
// 8. the book: no numbers for words
await p.click('#bookb');await p.waitForTimeout(600);await snap('8-book');
const bk=await p.evaluate(()=>[...document.querySelectorAll('#vlist li')].map(l=>l.querySelector('b').textContent+' / '+l.querySelector('em').textContent.trim()).join(' ; '));log('book:',bk);want(!/\d\/\d/.test(bk.split(';').slice(1).join(';')),'no counts in the book');
log('head:',await p.evaluate(()=>document.querySelector('#vlist .sub').textContent+' | '+[...document.querySelectorAll('#vlist .vh')].map(x=>x.textContent).join(' | ')));
await p.click('#ov-book [data-close]');
log(fails?`${fails} WRONG`:'all as expected');console.log(errs.join('\n')||'no errors');await b.close()})();
