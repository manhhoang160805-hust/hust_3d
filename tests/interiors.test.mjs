import assert from 'node:assert/strict';
import test from 'node:test';
import {registerHooks} from 'node:module';
import {Scene,PerspectiveCamera} from '../vendor/three.module.min.js';

registerHooks({resolve(specifier,ctx,next){
  if(specifier==='three/addons/utils/BufferGeometryUtils.js')return {url:new URL('../vendor/BufferGeometryUtils.js',import.meta.url).href,shortCircuit:true};
  if(specifier==='three')return {url:new URL('../vendor/three.module.min.js',import.meta.url).href,shortCircuit:true};
  return next(specifier,ctx);
}});
// Geometry and collisions run unchanged in Node. Only texture painting is
// stubbed. Visual validation is performed on the built HTML in a browser.
globalThis.document={createElement(type){
  assert.equal(type,'canvas');
  const element={};
  const gradient=()=>({addColorStop(){}});
  const painter=new Proxy({canvas:element,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient:gradient,createRadialGradient:gradient},{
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
const {buildDormBuildings}=await import('../src/dorm-buildings.js');
const dorm=buildDormBuildings(scene);
const rooms=[...dorm.rooms,...buildLibraryInterior(scene),buildC7Interior(scene),buildC2Interior(scene)];
const {dormCampus}=await import('../src/dorm-campus.js');
const {buildTraffic}=await import('../src/mobility.js');
const trunks=[];
const plant=(x,z)=>trunks.push([x,z]);
const east=dormCampus(scene,()=>{},{tree:plant,palm:()=>{},coords:trunks});
buildTraffic(scene,east.obstacles);
const {arena}=await import('../src/robot-arena.js');
const {memories}=await import('../src/c1-memories.js');
const {redStairs}=await import('../src/red-stairs.js');
const {experiences,eventsAt}=await import('../src/experiences.js');
const {buildMatch}=await import('../src/football.js');
rooms.push(redStairs());
const {perimeter}=await import('../src/perimeter.js');
const world={rooms,treeTrunks:trunks,boundary:perimeter(scene,trunks),arena:arena(scene),memories:memories(scene)};
world.obstacles=dorm.obstacles.concat(east.obstacles,world.memories.obstacles);
const nav=navigation(world);
function line(...path){
  let prev;
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1], dx=path[i][0]-x,dz=path[i][1]-z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.045));
    for(let j=0;j<=n;j++){
      const u=x+dx*j/n,v=z+dz*j/n;
      const h=nav.sample(u,v,false,prev);
      assert.notEqual(h,false,'blocked at '+u+', '+v);
      if(prev!=null)assert.ok(Math.abs(h-prev)<.275,'step at '+u+', '+v);
      prev=h;
    }
  }
}
test('B8 · chỉ dựng nội thất khi cần và dùng lại qua các tầng',async()=>{
  const {buildB8}=await import('../src/b8.js');
  const local=new Scene(),r=buildB8(local),camera=new PerspectiveCamera();
  const count=()=>{
    let total=0;
    local.traverse(o=>{if(o.isMesh)total++});
    return total;
  };
  const initial=count();
  const view=(x,z,y)=>{
    camera.position.set(x,y+1.62,z);
    r.tick(11,0,camera);
    return count();
  };
  assert.equal(view(12,-256,.1),initial);
  const [x,z]=r.spawn;
  const single=view(x,z,r.baseY);
  assert.ok(single>initial);
  for(let i=1;i<4;i++)assert.equal(view(x,z,r.baseY+r.storyHeight*i),single);
  const pair=view(r.entry[0],r.entry[1],r.baseY);
  assert.equal(pair-single,single-initial);
  assert.equal(view(x,z,r.baseY),pair);
  assert.equal(view(12,-256,.1),pair);
  const maps=new Set();
  local.traverse(o=>{
    if(o.material?.map?.image.width>=1024&&o.material.map.image.height>=1024)maps.add(o.material.map);
  });
  // Bedding, dry tiles, wet floor and wall are shared by both bays.
  assert.equal(maps.size,4);
});

test('Các điểm mở phòng có sàn, hướng nhìn và tên đúng',()=>{
  for(const {spot,id} of nav.landmarks){
    const [x,z,a,b]=spot;
    assert.ok(Number.isFinite(nav.sample(x,z,id==='reading')),id);
    assert.equal(nav.location(x,z,id==='reading')?.id,id==='stair'?'b10':id);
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
    assert.ok(nav.interaction(x,z,high).activate);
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

test('Gọi thang, qua cửa, lên tầng 4, xuống tầng 1, chặn lối khi di chuyển',()=>{
  const lift=nav.byId.lobby.elevator, cam=new PerspectiveCamera();
  const z=69.6;
  let t=0;
  function tick(n){
    for(let i=0;i<n;i++){t+=.05;lift.update(t,cam)}
  }
  cam.position.set(106.7,nav.sample(106.7,z)+1.62,z);
  assert.equal(nav.sample(104.2,z),false);
  tick(1);nav.interaction(106.7,z).activate();tick(26);
  for(const high of [false,true]){
    for(let i=0;i<=68;i++)assert.ok(Number.isFinite(nav.sample(106.4-i*.05,z,high)),[106.4-i*.05,high,lift.status(106.4,z,high)].join(' '));
    cam.position.set(103,nav.sample(103,z,high)+1.62,z);
    nav.interaction(103,z,high).activate();
    const start=cam.position.y;
    tick(70);
    assert.equal(nav.sample(104.2,z,high),false);
    assert.ok(Math.abs(cam.position.y-start)>2);
    assert.equal(nav.interaction(103,z,high),null);
    tick(105);
    const ride=lift.rider(103,z);
    assert.equal(ride.upper,!high);
    assert.ok(Math.abs(ride.y+1.62-cam.position.y)<1e-6);
    for(let i=0;i<=68;i++)assert.ok(Number.isFinite(nav.sample(103+i*.05,z,!high)));
  }
  cam.position.set(106.7,3.18,z);
  assert.equal(lift.rider(cam.position.x,z),null);
  // Leave the cabin downstairs, call it from the reading floor, and stand
  // in the doorway while the doors are open. The interlock must hold.
  cam.position.set(105.7,nav.sample(105.7,z,true)+1.62,z);
  nav.interaction(105.7,z,true).activate();
  tick(86);
  assert.equal(nav.sample(104.2,z,true),false);
  tick(85);
  cam.position.x=104.2;
  tick(150);
  assert.ok(Number.isFinite(nav.sample(104.2,z,true)));
  assert.equal(nav.sample(104.2,z,false),false);
  cam.position.x=110;
  tick(135);
  assert.equal(nav.sample(104.2,z,true),false);
});
test('B6, B9, B10 · vào cả 26 phòng, quay lại hành lang, đi đủ hai vế thang theo hai chiều',()=>{
  let total=0;
  for(const room of dorm.rooms.filter(r=>r.id!=='b8')){
    const [X,Z0]=room.entry,Z=Z0+5;
    const offset=room.spawn[0]-X;
    const points=[[X,Z-6],[X,Z+1.48]];
    const flights=[];
    for(let i=0;i<room.floors;i++){
      const y=room.baseY+i*room.storyHeight;
      for(const side of [-1,1]){
        const u=X+offset*side;
        assert.match(nav.location(u,Z+3.53,false,y).title,new RegExp(String((i+1)*100+(side<0?4:5))));
        points.push([u,Z+1.48],[u,Z+3.53],[u,Z+1.48]);total++;
      }
      assert.equal(nav.sample(X+3,Z+3.35,false,y),false);
      if(i<room.floors-1){
        const flight=[[X-.95,Z+1.48],[X-.95,Z+7.13],[X+.95,Z+7.13],[X+.95,Z+1.48]];
        points.push(...flight);flights.push(...flight);
      }
    }
    line(...points,...flights.reverse(),[X,Z+1.48],[X,Z-6]);
    for(const seat of room.seats)assert.equal(nav.interaction(seat.x,seat.z,false,seat.y)?.seat?.y,seat.y);
  }
  assert.equal(total,26);
});

test('B8 · từ Trần Đại Nghĩa qua hành lang vào tám phòng, lên và xuống cả bốn tầng',()=>{
  const r=nav.byId.b8,{X,Z,Z0,offset,width,depth}=r.plan;
  assert.equal(width*depth,36);
  const hall=Z-1.18;
  const path=[[263,-3.7],[296.4,-3.4],[X,-3.4],[X,Z+5],[X,hall]],stairs=[];
  for(let i=0;i<r.floors;i++){
    const y=r.baseY+r.storyHeight*i;
    for(const side of [-1,1]){
      const x=X+side*offset;
      assert.equal(nav.sample(x,Z0-1,false,y),y);
      assert.match(nav.location(x,Z0-1,false,y).title,new RegExp(String((i+1)*100+(side<0?7:8))));
      for(const [label,[a,b]] of r.viewpoints(side))assert.equal(nav.sample(a,b,false,y),y,label);
      path.push([x,hall],[x,Z0-5.5],[x+1.43,Z0-5.5],[x,Z0-5.5],
        [x,Z0-6.84],[x+1.43,Z0-6.84],[x,Z0-6.84],[x,hall]);
    }
    if(i+1===r.floors)break;
    const flight=[[X-.94,hall],[X-.94,Z-6.12],[X+.94,Z-6.12],[X+.94,hall]];
    path.push(...flight);stairs.push(...flight);
  }
  line(...path,...stairs.reverse(),[X,hall],[X,Z+5]);
});
test('B8 · ba giường tầng 2 + 1, ngăn tủ 2 × 4 đối diện hai buồng tắm và vệ sinh',()=>{
  const r=nav.byId.b8,{X,Z0,offset}=r.plan,x=X+offset;
  const hit=(u,v)=>nav.sample(x+u,Z0+v,false,r.baseY);
  for(const [u,v] of [[-1.83,-1.3],[-1.83,-3.48],[1.83,-1.27],[1.5,-6.17],[2.08,-5.5],[2.1,-3.6],[-2.08,-6]])assert.equal(hit(u,v),false);
  for(const v of [-.95,-2.7,-3.7,-5.5,-6.84])assert.equal(hit(0,v),r.baseY);
  for(let i=0;i<4;i++){
    const z=Z0-5.25-i*.58;
    const action=()=>nav.interaction(x-.57,z,false,r.baseY);
    assert.equal(action().label,'Mở tủ số '+(i+1));action().activate();
    assert.equal(action().label,'Mở tủ số '+(i+5));action().activate();
    assert.equal(action().label,'Đóng tủ');action().activate();
  }
  assert.equal(nav.interaction(x-1.33,Z0-6.129,false,r.baseY,Math.PI/2),null);
  assert.match(nav.interaction(x-1.33,Z0-6.129,false,r.baseY,-Math.PI/2).label,/Mở tủ/);
  for(const seat of r.seats)assert.equal(nav.interaction(seat.x,seat.z,false,seat.y)?.seat,seat);
});
test('B8 · cửa xếp có chốt, mở được từ hai phía, trạng thái riêng theo tầng và phòng',()=>{
  const r=nav.byId.b8,{X,Z0,offset}=r.plan,x=X+offset,h=r.baseY;
  const camera=new PerspectiveCamera();
  camera.position.set(x,h+1.62,Z0-5.5);
  r.tick(25,0,camera);
  let t=26;
  for(const [v,bit] of [[-5.5,1],[-6.84,2]]){
    const z=Z0+v,xDoor=x+.744;
    const outside=()=>nav.interaction(x,z,false,h,Math.PI/2);
    const inside=()=>nav.interaction(x+1.35,z,false,h,-Math.PI/2);
    assert.match(outside().label,/Đóng cửa/);
    outside().activate();
    r.tick(t+=.7,0,camera);
    assert.equal(r.doorMask(x,1),bit);
    assert.equal(nav.sample(xDoor,z,false,h),false);
    assert.equal(nav.sample(xDoor,z,false,h+r.storyHeight),h+r.storyHeight);
    assert.equal(nav.sample(xDoor-2*offset,z,false,h),h);
    assert.match(inside().label,/Mở cửa/);
    inside().activate();
    r.tick(t+=.13,0,camera);
    assert.equal(nav.sample(xDoor,z,false,h),false);
    r.tick(t+=.7,0,camera);
    assert.equal(nav.sample(xDoor,z,false,h),h);
    assert.equal(r.doorMask(x,1),0);
  }
});
test('B8 · đi tới lavabo và vòi sen, bật tắt và tự ngắt sau 10 giây',()=>{
  const r=nav.byId.b8,{X,Z0,offset}=r.plan,x=X+offset;
  const camera=new PerspectiveCamera();
  camera.position.set(x,r.baseY+1.62,Z0-4);
  r.tick(10,0,camera);
  const tap=()=>nav.interaction(x+1.367,Z0-3.96,false,r.baseY);
  const spray=()=>nav.interaction(x+1.42,Z0-6.84,false,r.baseY);
  for(const [u,v] of [[1.367,-3.96],[1.42,-6.84]])assert.equal(nav.sample(x+u,Z0+v,false,r.baseY),r.baseY);
  assert.match(tap().label,/Mở vòi/);tap().activate();
  assert.match(spray().label,/Bật vòi/);spray().activate();
  r.tick(19.99,.5,camera);
  assert.match(tap().label,/Khóa vòi/);tap().activate();
  assert.match(spray().label,/Tắt vòi/);
  r.tick(20,1,camera);
  assert.match(tap().label,/Mở vòi/);assert.match(spray().label,/Bật vòi/);
});

test('Qua Trần Đại Nghĩa, vào cổng và đi tới ba cửa ký túc xá',()=>{
  line([263,-3.7],[296.4,-3.4],[364.5,-2.6],[368.5,-148.4],[369.1,-173],[326,-173],[326,-167]);
  line([368.5,-148.4],[404,-147.8],[404,-118]);
  line([365,-2.6],[398,-1],[412,3],[434.5,-55.3],[468,-55.1],[468,-38]);
  assert.equal(nav.sample(405,-157),false);
  assert.equal(nav.sample(404,-140),.1);
  assert.equal(nav.sample(367,-60),.1);
});
test('Tất cả mô hình có tọa độ và ma trận hữu hạn',()=>{
  scene.updateMatrixWorld(true);
  scene.traverse(node=>{
    assert.ok(node.matrixWorld.elements.every(Number.isFinite),node.name);
    if(node.isInstancedMesh){
      const a=node.instanceMatrix.array;
      const k=a.findIndex(n=>!Number.isFinite(n));
      assert.equal(k,-1,[node.parent.name,node.name,node.geometry.type,node.count, k, ...a.slice(k-k%16,k-k%16+16)].join(' '));
    }
  });
});

test('C9 · đi liên tục từ sân qua ba cặp thang, quay lại và xuống sân',()=>{
  const path=[[-35.55,-87.6],[-35.55,-90.52]];
  for(let i=0;i<3;i++)path.push([-29.53,-90.52],[-29.53,-93.02],[-35.55,-93.02],[-35.55,-90.52]);
  line(...path,...path.slice().reverse());
  assert.equal(nav.sample(-31.3,-91.8,false,1.5),false);
  assert.equal(nav.sample(-35,-89.6,false,4.49),false);
});
test('Bốn hành trình có điểm xuất phát hợp lệ và đồng hồ đồng nhất',()=>{
  const {routes,byId}=experiences(world);
  assert.equal(routes.length,4);
  assert.equal(new Set(routes.flatMap(r=>r.ids)).size,15);
  const camera=new PerspectiveCamera();
  for(const r of routes){
    const state=eventsAt(r.time);
    if(r.event)assert.ok(state[r.event]);
    nav.byId.c2.ceremony(state.graduation,12);
    world.arena.update(12,0,camera,state.arena);
    for(const id of r.ids){
      const p=byId[id];
      for(const [x,z] of [p.spot,p.portrait].filter(Boolean)){
        assert.ok(Number.isFinite(nav.sample(x,z,p.upper,p.floor)),id);
      }
    }
  }
  assert.equal(eventsAt(11.5).graduation,false);
  assert.equal(eventsAt(12.5).arena,false);
  assert.equal(eventsAt(20.5).match,false);
});
test('Nhận bằng, chờ lượt tiếp theo và trả lại sân khấu khi hết lễ',()=>{
  const room=nav.byId.c2,[x,z]=room.diplomaSpot;
  room.ceremony(true,13);
  room.eventAction(x,z).activate();
  assert.equal(room.eventAction(x,z),null);
  room.ceremony(true,22);
  assert.ok(room.eventAction(x,z));
  room.ceremony(false,24);
  assert.equal(room.eventAction(x,z),null);
});
test('Khu robot chặn lối lúc thi đấu, kết thúc và khởi động lại được',()=>{
  const r=world.arena,cam=new PerspectiveCamera();
  cam.position.set(118,1.72,5.63);
  r.update(30,0,cam,true);
  assert.equal(nav.sample(118,10.8),false);
  nav.interaction(...r.spot.slice(0,2)).activate();
  r.update(40,0,cam,true);
  assert.equal(r.interaction(118,5.63),null);
  r.update(49,0,cam,true);
  assert.ok(r.interaction(118,5.63));
  r.update(50,0,cam,false);
  assert.equal(nav.sample(118,10.8),.1);
});
test('Bóng đá 5 người · bàn thắng, tỉ số khi đi xa và kết thúc trận',()=>{
  const team=Array.from({length:10},()=>({size:1}));
  const game=buildMatch(new Scene(),team,undefined,0xd5002c);
  game.update(500,true,true);
  assert.equal(game.score(),'0 – 0');
  game.update(515,true,false);
  assert.equal(game.score(),'1 – 0');
  game.update(515,true,true);
  for(const a of team)assert.ok(a.x>374&&a.x<402&&a.z> -105&&a.z< -65);
  game.update(517,false,true);
  assert.equal(game.score(),'0 – 0');
});
