// node cutflow.js PLACE  (real time, no freezing; spec third field: 'skip' presses the skip button)  // "hot|action|t1,t2,t3;hot|action|..." [WxH] [tag]
const {chromium}=require('playwright');const fs=require('fs');
eval(fs.readFileSync('vphone.js','utf8').split('\n')[1].replace(/^const L=/,'var L=').replace(/;const map=/,';var map='));
const place=process.argv[2]||'garden',specs=(process.argv[3]||'').split(';').filter(Boolean).map(s=>s.split('|')),[W,H]=(process.argv[4]||'640x480').split('x').map(Number),tag=process.argv[5]||'cv';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:W,height:H}});
await p.route('https://cdn.jsdelivr.net/**',r=>{const u=r.request().url();const k=Object.keys(map).find(k=>u.endsWith(k));if(!k)return r.abort();r.fulfill({body:fs.readFileSync(map[k]),contentType:'application/javascript'})});
await p.route('**/game.js',r=>{let s=fs.readFileSync('site/game.js','utf8');
  const a='if(b){b.t+=dt;';if(!s.includes(a))throw new Error('hook a');s=s.replace(a,a+'if(window.__CT!=null&&b.cs){b.t=window.__CT}');
  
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
let k=0;for(const [hn,an,mode] of specs){k++;
  const r=await p.evaluate(([hn,an])=>{const D=__D,PX=D.PX,P=PX.P,h=P.hots.find(h=>h.n===hn)||P.hots.find(h=>h.n.includes(hn));if(!h)return 'no hot '+hn;const st=h.st||[h.x,h.z+.3];PX.busy=null;PX.go=null;PX.x=st[0];PX.z=st[1];PX.a=h.fa!=null?h.fa:Math.atan2(-(h.z-PX.z),h.x-PX.x);PX.v=0;PX.hot=h;PX.iw=0;
    if(an.includes('채우기'))D.farm().can=0;const acts=h.acts();const i=acts.findIndex(a=>a.t.includes(an));if(i<0)return 'no act '+an;if(acts[i].dis)return 'disabled: '+acts[i].dis;PX.acts=acts;document.getElementById('pact').hidden=false;D.runPAct(i);const b=PX.busy;return b?('ok cs='+(b.cs&&b.cs.key)+' d='+b.d+' cutting='+document.body.classList.contains('cutting')):'no busy'},[hn,an]);
  console.log(hn,an,'→',r);if(!r.startsWith('ok'))continue;const d=+r.match(/d=([\d.]+)/)[1];
  let shot=0,skipped=false;const t0=Date.now();
  for(let i=0;i<400;i++){await p.waitForTimeout(700);const s=await p.evaluate(()=>{const b=__D.PX.busy;return b?[+b.t.toFixed(2),__D.PX.fx.length]:null});if(!s)break;
    if(mode==='skip'&&!skipped&&s[0]>.8){const vis=await p.evaluate(()=>{const e=document.getElementById('cskip'),c=getComputedStyle(e),r=e.getBoundingClientRect();return c.opacity+' '+c.pointerEvents+' '+Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)+'x'+Math.round(r.height)});await p.click('#cskip');skipped=true;console.log('   skip pressed at t='+s[0],'button',vis)}
    if(shot<3&&s[0]>d*(.3+.22*shot)){await p.screenshot({path:`${tag}-${k}-${shot}.png`});shot++;console.log('   t='+s[0],'fx',s[1])}}
  await p.waitForTimeout(1500);
  console.log('   done in',((Date.now()-t0)/1000).toFixed(0)+'s',await p.evaluate(()=>{const D=__D,P=D.PX.P,r=P.t,o=r.o.rotation;const vis=Object.keys(P.cprops||{}).filter(k=>P.cprops[k].visible);
    return JSON.stringify({busy:!!D.PX.busy,cutting:document.body.classList.contains('cutting'),on:D.CUT.on,k:+D.CUT.k.toFixed(2),propsLeft:vis,rot:[+o.x.toFixed(3),+o.z.toFixed(3)],headRot:[+r.head.rotation.z.toFixed(2),+r.head.rotation.y.toFixed(2)],xz:[+D.PX.x.toFixed(2),+D.PX.z.toFixed(2)],msg:document.getElementById('msg').textContent.slice(0,40),panel:!document.getElementById('pact').hidden})}));
  await p.waitForTimeout(2500);await p.screenshot({path:`${tag}-${k}-9.png`})}
console.log(errs.join('\n')||'no errors');await b.close()})();
