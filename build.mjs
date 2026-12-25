// Rebuild the self-contained file. Set ESBUILD_BINARY to use an existing CLI.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const aliases={
 'three':'./vendor/three.module.min.js',
 'three/addons/utils/BufferGeometryUtils.js':'./vendor/BufferGeometryUtils.js',
 'three/addons/controls/OrbitControls.js':'./vendor/OrbitControls.js'
};
let js;
if(process.env.ESBUILD_BINARY){
  js=execFileSync(process.env.ESBUILD_BINARY,['src/app.js','--minify','--bundle','--legal-comments=inline',...Object.entries(aliases).map(([k,v])=>'--alias:'+k+'='+v)],{encoding:'utf8',maxBuffer:4e6});
}else {
  const {build}=await import('esbuild');
  js=(await build({entryPoints:['src/app.js'],bundle:true,minify:true,write:false,legalComments:'inline',alias:aliases})).outputFiles[0].text;
}
const read=f=>fs.readFileSync(f,'utf8');
const previews=Array.from({length:8},(_,i)=>'data:image/jpeg;base64,'+fs.readFileSync('assets/'+i+'.jpg').toString('base64'));
const interiors=['c7','hanh-lang','sanh','411','c2','hoi-thao','c1','lift','b10','b9','b6','thang-bo','b8'].map(id=>
  'data:image/jpeg;base64,'+fs.readFileSync('assets/rooms/'+id+'.jpg').toString('base64'));
const routeImages=['gate','hall','robots','game'].map(id=>'data:image/jpeg;base64,'+fs.readFileSync('assets/stories/'+id+'.jpg').toString('base64'));
const photos=Object.fromEntries(fs.readdirSync('assets/materials').filter(f=>f.endsWith('.jpg')).map(f=>[
  f.slice(0,-4),'data:image/jpeg;base64,'+fs.readFileSync('assets/materials/'+f).toString('base64')
]));
const html=read('src/shell.html')
 .replace('/* style */',()=>read('src/style.css'))
 .replace('/* license */',()=>read('vendor/LICENSE'))
 .replace('/* journeys */',()=>JSON.stringify(routeImages))
 .replace('/* interiors */',()=>JSON.stringify(interiors))
 .replace('/* previews */',()=>JSON.stringify(previews))
 .replace('/* surface maps */',()=>JSON.stringify(photos))
 .replace('/* application */',()=>js.replace(/<\/script/gi,'<\\/script'));
fs.writeFileSync('index.html',html);
console.log('Built index.html ('+Math.round(Buffer.byteLength(html)/1024)+' KiB)');
