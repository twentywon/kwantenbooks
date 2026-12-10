/* ======================= cutscenes: when the turtle does something at a place, the camera moves in and the turtle acts it out with the things it uses ======================= */
const CUT={pts:[],bx:new THREE.Box3(),on:false,k:0,c:null,side:1,dk:1,cc:new THREE.Vector3(),cl:new THREE.Vector3(),q:new THREE.Quaternion(),q2:new THREE.Quaternion(),e:new THREE.Euler(0,0,0,'YXZ'),v:new THREE.Vector3(),v2:new THREE.Vector3(),v3:new THREE.Vector3(),ray:new THREE.Raycaster(),u0:null,zt:null};
/* --- the things it holds: small models, made once per place --- */
const CPROP={
  can(g){pcy(g,.05,.056,.1,'#4f9a8a',0,-.05,0);pcy(g,.052,.052,.012,'#3e7a6e',0,.04,0);pmk(g,new THREE.CylinderGeometry(.009,.014,.13,10),pm('#4f9a8a'),.085,.012,0,{rz:-.95});
    pmk(g,new THREE.CylinderGeometry(.026,.012,.022,14),pm('#3e7a6e'),.142,.052,0,{rz:-.95});pmk(g,new THREE.TorusGeometry(.04,.008,6,14,Math.PI),pm('#3e7a6e'),-.052,0,0,{rz:Math.PI/2});
    pmk(g,new THREE.CircleGeometry(.044,16),pm('#8fd2f0',.2),0,.041,0,{rx:-Math.PI/2,ns:true});g.userData.tip=[.152,.06,0];g.userData.grip=[-.094,0,0]},
  seeds(g,a){pbx(g,.05,.066,.012,'#fbf3dc',0,-.033,0);pbx(g,.051,.022,.013,a&&a.col||'#7fc85a',0,-.006,0);pbx(g,.051,.006,.013,'#c9b98a',0,.027,0);g.userData.tip=[0,.036,0];g.userData.grip=[0,-.036,0]},
  sack(g,a){const c=a&&a.col||'#b98a5a';psp(g,.05,c,0,-.012,0,{s:[1,1.15,.8]});pcy(g,.02,.03,.03,c,0,.038,0);pmk(g,new THREE.TorusGeometry(.021,.005,6,12),pm('#7a5636'),0,.04,0,{rx:Math.PI/2});
    pcy(g,.026,.02,.012,a&&a.in||'#5e4027',0,.066,0);g.userData.tip=[0,.08,0];g.userData.grip=[0,-.072,0]},
  basket(g){pmk(g,new THREE.CylinderGeometry(.075,.058,.06,16,1,true),pm('#c8925a',.9,{side:THREE.DoubleSide}),0,.03,0);pcy(g,.058,.058,.008,'#a87444',0,0,0);
    pmk(g,new THREE.TorusGeometry(.075,.007,6,18),pm('#a87444'),0,.06,0,{rx:Math.PI/2});pmk(g,new THREE.TorusGeometry(.07,.006,6,16,Math.PI),pm('#a87444'),0,.06,0)},
  trowel(g){pmk(g,new THREE.CylinderGeometry(.009,.009,.07,8),pm('#c8925a'),-.02,0,0,{rz:Math.PI/2});pmk(g,new THREE.SphereGeometry(.03,12,8),pm('#aeb6bd',.35,{metalness:.5}),.045,0,0,{s:[1.45,.22,.9]});
    pmk(g,new THREE.SphereGeometry(.02,10,8),pm('#5e4027'),.05,.008,0,{s:[1.2,.6,.9]}).name='load';g.userData.tip=[.06,.01,0];g.userData.grip=[-.058,0,0]},
  bucket(g,a){const c=a&&a.col||'#e8564a';pmk(g,new THREE.CylinderGeometry(.058,.042,.085,16,1,true),pm(c,.7,{side:THREE.DoubleSide}),0,0,0);pcy(g,.042,.042,.006,c,0,-.0425,0);
    pmk(g,new THREE.TorusGeometry(.058,.006,6,16),pm('#fffbef'),0,.0425,0,{rx:Math.PI/2});pmk(g,new THREE.TorusGeometry(.06,.004,6,16,Math.PI),pm('#fffbef'),0,.044,0,{ry:Math.PI/2});
    pmk(g,new THREE.CircleGeometry(.054,16),pm('#e8d29c',.95),0,.03,0,{rx:-Math.PI/2,ns:true}).name='load';g.userData.tip=[0,.05,0];g.userData.grip=[0,.106,0]},
  crop(g,a){const k=a&&a.k||'lettuce',c=a&&a.col||'#7fc85a';
    if(k==='carrot'){pcone(g,.022,.085,c,0,-.085,0,{rx:Math.PI});for(let i=0;i<4;i++)pcone(g,.009,.05,'#4a9a3a',Math.cos(i*1.6)*.01,0,Math.sin(i*1.6)*.01,{rz:Math.cos(i*1.6)*.35,rx:Math.sin(i*1.6)*.35},6)}
    else if(k==='berry'){psp(g,.03,c,0,-.03,0,{s:[1,1.15,1]});for(let i=0;i<5;i++)pcone(g,.008,.022,'#4a9a3a',Math.cos(i*1.26)*.013,-.006,Math.sin(i*1.26)*.013,{rz:-Math.cos(i*1.26)*1.2,rx:Math.sin(i*1.26)*1.2},5)}
    else if(k==='sun'){pcy(g,.034,.034,.012,'#6a4a2c',0,-.006,0,{rx:Math.PI/2});for(let i=0;i<12;i++){const t=i/12*6.283;pmk(g,new THREE.SphereGeometry(.014,8,6),pm(c),Math.cos(t)*.044,Math.sin(t)*.044,0,{s:[1.5,.7,.35],rz:t})}pcy(g,.005,.005,.07,'#4a9a3a',0,-.11,0)}
    else{for(let i=0;i<7;i++){const t=i/7*6.283,r=i?.022:0;psp(g,.026,i%2?c:'#9bd96f',Math.cos(t)*r,-.022+(i?0:.012),Math.sin(t)*r,{s:[1,.75,1]})}}},
  weed(g){for(let i=0;i<5;i++)pcone(g,.007,.06+i%2*.02,i%2?'#3e7a2e':'#5a9a3a',Math.cos(i*1.3)*.008,-.02,Math.sin(i*1.3)*.008,{rz:Math.cos(i*1.3)*.5,rx:Math.sin(i*1.3)*.5},5);psp(g,.014,'#6a4a2c',0,-.026,0)},
  pebble(g){psp(g,.022,'#dfe6ee',0,0,0,{s:[1.2,.7,1]}).material=pm('#dfe6ee',.15,{metalness:.3})},
  food(g,a){const k=a&&a.k||'bun';
    if(k==='cake'){pcy(g,.04,.04,.04,'#fff3e2',0,-.03,0);pcy(g,.041,.041,.012,'#f6a9b8',0,.008,0);psp(g,.014,'#e8394a',0,.03,0)}
    else if(k==='cro'){for(let i=-2;i<=2;i++)psp(g,.024-Math.abs(i)*.004,i%2?'#d9a05b':'#e7b46c',i*.02,-Math.abs(i)*.006,0,{s:[.8,1,1.2]})}
    else if(k==='lettuce'){for(let i=0;i<6;i++){const t=i/6*6.283;psp(g,.026,i%2?'#7fc85a':'#9bd96f',Math.cos(t)*.018,0,Math.sin(t)*.018,{s:[1,.7,1]})}}
    else if(k==='berry'){psp(g,.032,'#e8394a',0,0,0,{s:[1,1.15,1]});pcone(g,.016,.014,'#4a9a3a',0,.03,0,null,6)}
    else{psp(g,.04,'#d9a05b',0,0,0,{s:[1.15,.75,1]});psp(g,.03,'#f0cf8e',0,.012,0,{s:[1.2,.5,1.05]})}},
  bouquet(g){pcone(g,.036,.09,'#fbf3dc',0,-.09,0,{rx:Math.PI},10);pmk(g,new THREE.TorusGeometry(.016,.005,6,10),pm('#e8564a'),0,-.05,0,{rx:Math.PI/2});
    ['#ff8aa3','#ffcf2e','#c59af0','#ff6f59','#fffbef'].forEach((c,i)=>{const t=i/5*6.283,r=i<4?.022:0;psp(g,.02,c,Math.cos(t)*r,.012+(i<4?0:.012),Math.sin(t)*r);});for(let i=0;i<4;i++)pcone(g,.01,.03,'#4a9a3a',Math.cos(i*1.57+.8)*.034,-.012,Math.sin(i*1.57+.8)*.034,{rz:-Math.cos(i*1.57+.8)*.9,rx:Math.sin(i*1.57+.8)*.9},5);g.userData.grip=[0,-.094,0]},
  plate(g){pcy(g,.062,.045,.01,'#fffbef',0,0,0);pmk(g,new THREE.TorusGeometry(.06,.005,6,20),pm('#e8564a'),0,.011,0,{rx:Math.PI/2})},
  bowl(g){pmk(g,new THREE.CylinderGeometry(.062,.046,.036,18,1,true),pm('#6f9fd8',.6,{side:THREE.DoubleSide}),0,.018,0);pcy(g,.046,.046,.006,'#6f9fd8',0,0,0);pmk(g,new THREE.TorusGeometry(.062,.005,6,20),pm('#fffbef'),0,.036,0,{rx:Math.PI/2});pmk(g,new THREE.CircleGeometry(.057,18),pm('#8fd2f0',.15),0,.028,0,{rx:-Math.PI/2,ns:true})}
};
