import {perimeter} from './perimeter.js';
import {lakeGarden} from './lake-garden.js';
import {memories} from './c1-memories.js';
import {arena} from './robot-arena.js';
import {redStairs} from './red-stairs.js';
import {eventsAt} from './experiences.js';
import {buildDormBuildings} from './dorm-buildings.js';
import {dormCampus} from './dorm-campus.js';
import {buildC7Interior} from './c7-interior.js';
import {buildC2Interior} from './c2-interior.js';
import {buildLibraryInterior} from './library-interior.js';
import * as T from 'three';
import {batch} from './kit.js';
import {lake} from './map-data.js';
import {ground} from './ground.js';
import {buildC1} from './c1.js';
import {buildLibrary} from './library.js';
import {buildWater} from './water.js';
import {buildPeople} from './people.js';
import {buildTraffic} from './mobility.js';
import {plazas} from './plaza.js';
import {trees} from './trees.js';
import {district} from './district.js';
import {daylight} from './sky.js';
import {photographicLens} from './lens.js';
import {localReflections} from './reflections.js';
import {canopy} from './canopy.js';
import {buildLandmarks} from './landmarks.js';

export const places=[
  ['Quảng trường C1','Nhà C1','Đại Cồ Việt',[12.6,2.22,-273],[10.6,7.1,-231],[11,-260]],
  ['Thư viện Tạ Quang Bửu','Thư viện','Khu D',[118,2.5,-12],[118,14,43],[118,23]],
  ['Hồ Tiền','Hồ Tiền','Khu D',[15,3.3,127],[78,11,66],[38,101]],
  ['Cổng Parabol','Parabol','Giải Phóng',[-138.4,2.08,-12.6],[-121,3.32,-11],[-121,-11]],
  ['Vườn hoa C1','Vườn hoa','Khu C',[10,3.4,-117],[13,4.2,-139],[13,-137]],
  ['Tòa nhà C7','Nhà C7','Khu C',[132,37,5],[204,17,-69],[210,-65]],
  ['Toàn cảnh Bách khoa','Toàn cảnh','Hà Nội',[-144,284,-355],[43,1,-112],[48,-69]],
  ['Khu ký túc xá','Ký túc xá','Trần Đại Nghĩa',[345,44,-6],[395,3,-102],[365,-40]]
];
const routes=[
  [8,2.5,[[-33,-253],[9,-253],[55,-253]]],
  [5,4.6,[[10,-273],[10,-252],[11,-243]]],
  [4,2.1,[[-22,-254],[0,-254],[20,-254],[47,-254]]],
  [7,1.8,[[-11,-243],[36,-243]]],
  [13,3,[[88,29],[118,29],[152,30]]],
  [9,3.7,[[111,6],[111,29]]],
  [6,2.8,[[72,126],[74,60],[75,-3]]],
  [6,2.45,[[3,128],[3,73],[9,57],[18,55],[58,59],[67,61]]],
  [5,2,[[23,56],[23,53],[65,57],[72,58]]],
  [8,2.2,[[-147,-9],[-121,-9],[-106,-4]]],
  [12,2.2,[[-106,-10],[26,-9],[46,-9]]],
  [11,2.9,[[-22,-193],[-22,-80],[12,-80],[47,-79]]],
  [7,2,[[13,-190],[13,-151],[3,-146],[0,-138],[3,-127],[13,-122],[13,-87]]],
  [8,2.8,[[47,-78],[48,-150],[49,-193],[15,-194]]],
  [9,2.7,[[172,-154],[171,-20],[174,-8],[231,-8]]],
  [6,2.8,[[87,-5],[157,-5]]],
  [8,1.5,[[7.1,-258],[7.1,-187]]],
  [7,1.5,[[15.1,-258],[15.1,-187]]]
].map(([count,width,points])=>({count,width,points}));
const groups=[[5.5,-243.15],[21,-242.95],[-7.7,-253.35],[30,-253],[120,22],[107,29],[101,10],[135,30],[73,74],[2,93],[7,-128],[8,-145],[-128,-13],[-115,-7],[174,-80],[194,-13],[-47,-10]];
export function buildWorld(renderer){
  const scene=new T.Scene(),B=batch(scene);
  const {shade,canvas,lights}=ground(scene);
  const sky=daylight(scene,renderer);
  const c1=buildC1(),lib=buildLibrary();
  c1.group.position.set(11,.1,-222);c1.group.rotation.y=Math.PI;
  lib.group.position.set(118,.1,62);lib.group.rotation.y=Math.PI;
  scene.add(c1.group,lib.group);
  const landmarks=buildLandmarks(scene);
  district(B,scene);
  const benches=[],plaza=plazas(scene,B,shade,benches);
  const garden=lakeGarden(scene,shade),robot=arena(scene),photo=memories(scene);
  const tree=trees(scene,B,shade);
  const leaves=canopy(scene,shade);
  const dormGroup=new T.Group();scene.add(dormGroup);
  const dorm=buildDormBuildings(dormGroup);
  const east=dormCampus(scene,shade,tree);
  const boundary=perimeter(scene,tree.coords);
  const staticUpdate=B.finish();
  const c2=buildC2Interior(scene);
  const rooms=[buildC7Interior(scene),c2,redStairs(),...buildLibraryInterior(scene),...dorm.rooms];
  const c7=scene.getObjectByName('C7 · Giảng đường và hai sân trời');
  const shell=new T.Mesh(new T.BoxGeometry(23,4.1,92),new T.MeshLambertMaterial({color:0xdcdcd7}));
  shell.position.set(230.5,2.15,-65.3);scene.add(shell);
  const updates=[...new Set(rooms.map(r=>r.update).filter(Boolean))];
  const graduates=[9.02,9.65,10.31].map((x,i)=>({x,z:-260.06,y:.1,yaw:Math.PI+.08*(i-1),event:'graduation'}));
  const spectators=[-99,-95,-91,-83,-80,-76].map(z=>({x:373.68,y:.1,z,yaw:Math.PI/2,event:'match'}));
  const people=buildPeople(routes,groups,rooms.flatMap(room=>room.people??[]).concat(graduates,robot.people,spectators));
  const bounce=new T.PointLight(0xfff4da,0,9,2);scene.add(bounce);
  scene.add(people.group);
  const traffic=buildTraffic(scene,east.obstacles);
  const water=buildWater(scene,lake);
  const project=photographicLens(renderer);
  const reflect=localReflections(renderer,scene,scene.getObjectByName('Sàn sảnh C1'),scene.getObjectByName('Nước đài phun'));
  function render(t,hour,camera,focus,events=eventsAt(hour),lowCost=false){
    camera.updateMatrixWorld(true);
    const p=camera.position;
    const interior=rooms.find(r=>(r.story||(r.id==='reading'?p.y>10:p.y<10))&&r.sample(p.x,p.z,p.y-1.62)!=null);
    // Limit the view distance inside enclosed rooms and cull distant details.
    c7.visible=p.x>54&&p.x<319&&p.z<120&&p.y<102;
    shell.visible=!c7.visible;
    const enclosed=interior?.id==='c2'&&p.x< -61;
    const inRoom=interior?.id==='class'&&p.x>232&&p.z< -93;
    const inDorm=interior?.entry&&p.y<interior.floors*interior.storyHeight+1;
    const inCar=interior?.elevator?.rider(p.x,p.z);
    const insideB8=interior?.id==='b8'&&inDorm&&p.z<interior.plan.Z0-.02;
    const far=inCar?72:insideB8?112:inDorm?185:enclosed?105:inRoom?340:1400;
    if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix()}
    const night=sky.update(t,hour,camera,focus);
    garden.update(t,hour,camera.position);
    photo.update(t,night,camera,events.graduation);
    robot.update(t,night,camera,events.arena);
    c2.ceremony(events.graduation,t);
    for(const update of updates)update(t,night,camera);
    const evening=T.MathUtils.smoothstep(hour,16.5,18.25)*(1-T.MathUtils.smoothstep(hour,21.75,22.25));
    lights.set(night,evening*night);
    dormGroup.visible=p.x>40||p.y>50||p.z> -210||focus.x>p.x+24;
    if(dormGroup.visible)dorm.update(t,night,camera);
    east.update(t,night,camera,evening);
    bounce.position.copy(p);bounce.position.y+=.69;
    bounce.intensity=interior?1.45+night*.68:0;
    staticUpdate(night);landmarks(t,night);
    c1.update(t,night);lib.update(t,night,hour);
    tree.update(t);leaves(t,p);plaza(t,night);
    traffic(t,night,hour,camera);people.update(t,night,camera,hour,events);
    if(p.x<268&&!enclosed&&!inRoom&&!inCar&&!interior?.elevator)water(t,night,camera,renderer,sky.dir,sky.horizon);
    reflect(t,camera);
    project(scene,camera,sky.dir,night,inCar||enclosed,lowCost);
  }
  return {scene,canvas,render,rooms,boundary,benches,memories:photo,arena:robot,score:people.score,
    treeTrunks:tree.coords.concat(garden.trunks),obstacles:east.obstacles.concat(dorm.obstacles,photo.obstacles,
      benches.map(b=>[b.x,b.z,Math.abs(Math.cos(b.yaw))>0.5?2.05:.51,Math.abs(Math.cos(b.yaw))>0.5?.51:2.05]))};
}
