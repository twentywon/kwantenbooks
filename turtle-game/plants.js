/* Trees, bushes and hedges shared by the village, the race venue and the places.
   The prototypes come from build/plants_build.py: a bark mesh and a leaf mesh each; leaves are crossed cards cut out of leaf_atlas.webp.
   PLANTS.load(assetDir) starts loading; PLANTS.ready(cb) calls back when they can be used.
   PLANTS.grow(list,opts) -> THREE.Group of instanced meshes. list: [{k:'round_a',x,y,z,s,ry,tint}]
     opts.lit=false (default): own sun-and-sky shading for scenes whose light is baked (village, race); opts.sun = direction the sunlight travels
     opts.lit=true: MeshStandardMaterial, for scenes with real lights and shadows (places) */
const PLANTS=(()=>{
let P=null,state=0;const wait=[],U={time:{value:0}};
const VS=`varying vec2 vUv;varying vec3 vCol,vN,vW;uniform float time,sway;
#include <common>
#include <fog_pars_vertex>
void main(){vUv=uv;
#ifdef USE_COLOR_ALPHA
vCol=color.rgb;
#else
vCol=color;
#endif
#ifdef USE_INSTANCING_COLOR
vCol*=instanceColor;
#endif
mat4 mm=modelMatrix;
#ifdef USE_INSTANCING
mm=modelMatrix*instanceMatrix;
#endif
vec4 wp=mm*vec4(position,1.0);vec3 b=mm[3].xyz;float sc=length(mm[1].xyz);
float hh=max(0.0,(wp.y-b.y)/sc-.9),ph=b.x*.35+b.z*.21;
wp.x+=sin(time*1.25+ph+wp.y*.22)*.024*hh*sc*sway;wp.z+=cos(time*1.05+ph*1.3-wp.y*.19)*.019*hh*sc*sway;
#ifdef LEAF
wp.xyz+=vec3(sin(time*2.7+wp.z*2.1+wp.y*1.3),sin(time*2.2+wp.x*1.7)*.6,cos(time*2.4+wp.x*2.3-wp.y*1.1))*.010*sc*sway;
#endif
vW=wp.xyz;vN=normalize(mat3(mm)*normal);vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const FS=`uniform sampler2D map;uniform vec3 sunD,sunC,skyC,gndC;uniform float expo;varying vec2 vUv;varying vec3 vCol,vN,vW;
#include <common>
#include <fog_pars_fragment>
void main(){vec4 t=texture2D(map,vUv);
#ifdef LEAF
if(t.a<.4)discard;
#endif
vec3 a=t.rgb*vCol,N=normalize(vN);float nl=dot(N,-sunD);
#ifdef LEAF
float d=max(nl,0.0)*.9+max(-nl,0.0)*.16+.06;            // leaves pass a little light through
float sh=smoothstep(.25,.75,dot(vCol,vec3(.4)));       // deep inside the crown the sun hardly reaches
vec3 L=sunC*d*mix(.35,1.0,sh);
#else
vec3 L=sunC*max(nl,0.0)*.8;
#endif
L+=mix(gndC,skyC,N.y*.5+.5);
gl_FragColor=vec4(a*L*expo,1.0);
#include <tonemapping_fragment>
#include <encodings_fragment>
#include <fog_fragment>
}`;
function b64buf(t){const b=atob(t.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
function load(A){if(state)return;state=1;
  const tl=new THREE.TextureLoader(),leaf=tl.load(A+'leaf_atlas.webp'),bark=tl.load(A+'bark.webp');
  for(const t of [leaf,bark]){t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=4}
  bark.wrapS=bark.wrapT=THREE.RepeatWrapping;
  new THREE.FileLoader().load(A+'plants-glb.b64.txt',txt=>{new THREE.GLTFLoader().parse(b64buf(txt),'',g=>{
    const geo={};let info={};g.scene.traverse(o=>{if(o.isMesh)geo[o.name]=o.geometry;if(o.name==='plants')info=o.userData||{}});
    P={geo,info,leaf,bark,mats:{}};state=2;wait.splice(0).forEach(f=>f(P))},e=>{console.error(e);state=3;wait.splice(0).forEach(f=>f(null))})},undefined,()=>{state=3;wait.splice(0).forEach(f=>f(null))})}
function ready(cb){if(state>=2)cb(P);else wait.push(cb)}
function mat(part,o){const leaf=part==='leaf';
  if(o.lit){const k='L'+part;if(P.mats[k])return P.mats[k];
    const m=P.mats[k]=new THREE.MeshStandardMaterial({map:leaf?P.leaf:P.bark,vertexColors:true,roughness:leaf?.72:.95,metalness:0,envMapIntensity:.55,alphaTest:leaf?.4:0,side:leaf?THREE.DoubleSide:THREE.FrontSide,shadowSide:THREE.DoubleSide});
    if(leaf){m.color.setScalar(1.75);m.emissive.setRGB(.035,.06,.012);m.emissiveMap=P.leaf}   // leaves let light through, so they never go as dark as a solid would
    m.onBeforeCompile=sh=>{sh.uniforms.time=U.time;sh.vertexShader='uniform float time;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{vec3 ib=instanceMatrix[3].xyz;float hh=max(0.0,transformed.y-.9),ph=ib.x*.35+ib.z*.21;transformed.x+=sin(time*1.25+ph+transformed.y*.22)*.024*hh;transformed.z+=cos(time*1.05+ph*1.3-transformed.y*.19)*.019*hh;
${leaf?'transformed+=vec3(sin(time*2.7+position.z*2.1+position.y*1.3),sin(time*2.2+position.x*1.7)*.6,cos(time*2.4+position.x*2.3-position.y*1.1))*.010;':''}}
#endif`)};
    return m}
  const m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,vertexColors:true,fog:true,side:leaf?THREE.DoubleSide:THREE.FrontSide,defines:leaf?{LEAF:''}:{},
    uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},sunD:{value:new THREE.Vector3(-.5,-.75,-.43).normalize()},sunC:{value:new THREE.Color(1.42,1.3,1.1)},
      skyC:{value:new THREE.Color(.40,.50,.64)},gndC:{value:new THREE.Color(.17,.21,.11)},expo:{value:1},sway:{value:1},time:{value:0}}])});
  m.uniforms.time=o.time||U.time;m.uniforms.map.value=o.map||(leaf?P.leaf:P.bark);if(o.sun)m.uniforms.sunD.value.copy(o.sun);
  if(o.sunC)m.uniforms.sunC.value.copy(o.sunC);if(o.skyC)m.uniforms.skyC.value.copy(o.skyC);if(o.gndC)m.uniforms.gndC.value.copy(o.gndC);if(o.expo!=null)m.uniforms.expo.value=o.expo;if(o.sway!=null)m.uniforms.sway.value=o.sway;
  if(leaf)m.alphaToCoverage=true;return m}
/* list: [{k,x,y,z,s,ry,tint:[r,g,b]}] */
function grow(list,o){o=o||{};const g=new THREE.Group(),by={},cell=o.cell||0;if(!P)return g;
  // with opts.cell the instances are grouped by squares of that many metres, each drawn only when in view
  for(const t of list){const key=cell?t.k+'|'+Math.floor(t.x/cell)+'|'+Math.floor(t.z/cell):t.k;(by[key]=by[key]||[]).push(t)}
  const M=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),p=new THREE.Vector3(),sc=new THREE.Vector3(),c=new THREE.Color();
  for(const key in by)for(const part of ['bark','leaf']){const L=by[key],k=L[0].k;let ge=P.geo['p_'+k+'_'+part];if(!ge)continue;
    if(cell){const g0=ge,inf=P.info[k]||{h:5,r:2},c=new THREE.Vector3();let R=0;for(const t of L)c.add(p.set(t.x,(t.y||0)+inf.h*(t.s||1)*.5,t.z));c.multiplyScalar(1/L.length);
      for(const t of L)R=Math.max(R,c.distanceTo(p.set(t.x,(t.y||0)+inf.h*(t.s||1)*.5,t.z))+Math.max(inf.h*(t.sy||1)*.6,inf.r*1.3)*(t.s||1));
      ge=new THREE.BufferGeometry();ge.attributes=g0.attributes;ge.index=g0.index;ge.boundingSphere=new THREE.Sphere(c,R);ge.boundingBox=g0.boundingBox}
    const im=new THREE.InstancedMesh(ge,mat(part,o),L.length);
    L.forEach((t,i)=>{q.setFromAxisAngle(Y,t.ry||0);p.set(t.x,t.y||0,t.z);const s=t.s||1;sc.set(s,s*(t.sy||1),s);M.compose(p,q,sc);im.setMatrixAt(i,M);
      const tn=t.tint||[1,1,1];c.setRGB(tn[0],tn[1],tn[2]);im.setColorAt(i,c)});
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.frustumCulled=!!cell;im.userData.noCut=true;
    if(o.lit){im.castShadow=o.cast!==false;im.receiveShadow=part==='bark'}
    // for the game's own sight lines (is the camera's view blocked?) a crown counts as a ball; trunks are not in the way
    if(o.ray){const inf=P.info[k]||{h:5,r:2},S=new THREE.Sphere(),v=new THREE.Vector3();im.userData.soft=1;
      im.raycast=part!=='leaf'?()=>{}:function(rc,hits){for(const t of L){const s=t.s||1;S.center.set(t.x,(t.y||0)+inf.h*s*(inf.h>2?.64:.55),t.z);S.radius=inf.r*s*.8;
        if(rc.ray.intersectSphere(S,v)){const d=rc.ray.origin.distanceTo(v);if(d>=rc.near&&d<=rc.far)hits.push({distance:d,point:v.clone(),object:this})}}}}
    g.add(im)}
  return g}
return{load,ready,grow,mat,U,get info(){return P&&P.info},get P(){return P}}})();
