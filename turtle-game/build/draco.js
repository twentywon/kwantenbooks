// node build/draco.js IN.b64.txt OUT.b64.txt  — Draco-compress every mesh of a base64 GLB (needs: npm i gltf-pipeline@4); textures stay the separate files they already are
const gp=require('gltf-pipeline'),fs=require('fs'),path=require('path');
const [,,inp,out]=process.argv;const glb=Buffer.from(fs.readFileSync(inp,'utf8'),'base64');
(async()=>{const r=await gp.processGlb(glb,{resourceDirectory:path.resolve(path.dirname(inp)),separateTextures:true,keepUnusedElements:true,
  dracoOptions:{compressionLevel:7,quantizePositionBits:16,quantizeNormalBits:12,quantizeTexcoordBits:14,quantizeColorBits:10,quantizeGenericBits:12}});
  const b=Buffer.from(r.glb);fs.writeFileSync(out,b.toString('base64'));
  console.log('in',glb.length>>10,'KB out',b.length>>10,'KB; separate:',Object.keys(r.separateResources||{}).join(' '))})().catch(e=>{console.error(e);process.exit(1)});
