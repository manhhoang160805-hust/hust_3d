import assert from 'node:assert/strict';
import test from 'node:test';
import {registerHooks} from 'node:module';
import {Scene} from '../vendor/three.module.min.js';

registerHooks({resolve(specifier,ctx,next){
  if(specifier==='three')return {url:new URL('../vendor/three.module.min.js',import.meta.url).href,shortCircuit:true};
  return next(specifier,ctx);
}});
// Geometry and collisions run unchanged in Node. Only texture painting is
// stubbed. Visual validation is performed on the built HTML in a browser.
globalThis.document={createElement(type){
  assert.equal(type,'canvas');
  const element={};
  const gradient=()=>({addColorStop(){}});
  const painter=new Proxy({canvas:element,createLinearGradient:gradient,createRadialGradient:gradient},{
    get(self,k){return self[k]??(()=>{})}
  });
  element.getContext=()=>painter;
  return element;
}};
const {buildLibraryInterior}=await import('../src/library-interior.js');
const {buildC7Interior}=await import('../src/c7-interior.js');
const {buildC2Interior}=await import('../src/c2-interior.js');
const {navigation}=await import('../src/navigation.js');
const scene=new Scene();
const rooms=[...buildLibraryInterior(scene),buildC7Interior(scene),buildC2Interior(scene)];
const nav=navigation({rooms,treeTrunks:[]});
function line(...path){
  let prev;
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1], dx=path[i][0]-x,dz=path[i][1]-z,n=Math.ceil(Math.hypot(dx,dz)/.045);
    for(let j=0;j<=n;j++){
      const u=x+dx*j/n,v=z+dz*j/n;
      const h=nav.sample(u,v);
      assert.notEqual(h,false,'blocked at '+u+', '+v);
      if(prev!=null)assert.ok(Math.abs(h-prev)<.275,'step at '+u+', '+v);
      prev=h;
    }
  }
}
test('Các điểm mở phòng có sàn, hướng nhìn và tên đúng',()=>{
  for(const {spot,id} of nav.landmarks){
    const [x,z,a,b]=spot;
    assert.ok(Number.isFinite(nav.sample(x,z,id==='reading')),id);
    assert.equal(nav.location(x,z,id==='reading')?.id,id);
    assert.ok(Math.hypot(x-a,z-b)>1);
  }
});
test('Lối vào C7, hai sân trời và dãy bàn 109 nối liền nhau',()=>{
  line([225.4,-15],[225.4,-94.95],[236.92,-94.95],[236.92,-110]);
  for(const z of [-47.8,-83.1])line([185,z],[225,z]);
  assert.equal(nav.sample(234.65,-96.74),false);
  assert.equal(nav.sample(231.9,-97.1),false);
  assert.ok(nav.interaction(236.92,-109.28)?.seat);
});
test('Hai cánh cửa thư viện, thang máy và ghế phòng đọc',()=>{
  for(const x of [114.95,121.05])line([x,30.65],[x,47]);
  for(const high of [false,true]){
    const [x,z]=nav.byId.lobby.lift;
    assert.equal(nav.interaction(x,z,high).destination,high?'lobby':'reading');
    assert.ok(Number.isFinite(nav.sample(x,z,high)));
  }
  assert.equal(nav.sample(118,59,true),false);
  assert.ok(nav.interaction(113.3,74.35,true)?.seat);
});
test('Cửa đông C2, lối sân khấu và phòng hội thảo',()=>{
  line([-47,-155],[-71.9,-155],[-66.72,-155],[-66.72,-171]);
  line([-58,-155],[-58,-127.58],[-63.3,-127.58]);
  assert.equal(nav.sample(-71.9,-150),false);
});
test('Thang máy có đường đi bộ từ sảnh và từ phòng đọc',()=>{
  for(const id of ['lobby','reading']){
    const {spawn:[x,z],lift:[a,b]}=nav.byId[id],high=id==='reading';
    const pending=[[x,z]], seen=new Set();
    let ok=false;
    for(let i=0;i<pending.length;i++){
      const [u,v]=pending[i];
      if(Math.hypot(u-a,v-b)<.35){ok=true;break}
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const px=u+dx*.23,pz=v+dz*.23,key=Math.round(px*100)*10000+Math.round(pz*100);
        if(seen.has(key)||px<98||px>138||pz<45.4||pz>86)continue;
        seen.add(key);
        if(nav.sample(px,pz,high)!==false)pending.push([px,pz]);
      }
    }
    assert.ok(ok,id);
  }
});
