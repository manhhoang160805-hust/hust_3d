import * as T from 'three';
import {batch} from './kit.js';
import {streetLights,floodlights} from './dorm-ground.js';
import {amenities} from './dorm-amenities.js';

export function dormCampus(scene,shade,trees){
  const root=new T.Group();root.name='Khu nội trú · Sân và lối đi';scene.add(root);
  const B=batch(root),{box,tube,put,rod,sign}=B;
  const obstacles=amenities(B,root);
  let seed=1063;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function row(x,z,dx,dz,count,h=10){
    for(let i=0;i<count;i++){
      trees.tree(x+i*dx+.3*rand(),z+i*dz+.4*rand(),h*(.82+.36*rand()),rand()>.94);
    }
  }
  row(285,-170,0,11,9);row(285,-55,0,10,4);row(286,8,0,10,10);
  row(310,-11,9.1,0,6,9);row(313,1.7,10,0,3,8);
  row(305,-54,11,0,5);row(307,-42,12,0,4,8);
  row(357,-57,-.05,11,4);row(356.5,-145,0,10,8,8);
  row(375,-57,-.25,12,4);row(385,-51,9,0,5);
  row(380,-126,35,0,2,7);
  row(378,-143.6,8,0,3,9);row(412,-143.6,0,0,1,9);
  row(444,-46,9,0,3,8);row(476,-46,8.5,0,3,9);
  row(454,-83,10,0,5);row(454,-112,12,0,4);
  row(455,-143,11,0,4);row(451,-13,8,0,3);
  row(385,16,7,1,5);row(306,60,7,0,6);row(505,8,0,10,5);
  row(520,-193,0,10,18);row(296,-202,9,0,16);row(459,-203,9,0,7);
  for(const [x,z] of [[462,-43],[474,-43],[399,-124.7],[409,-124.7]]){
    trees.palm(x,z,6+rand());trees.coords.push([x,z]);
    tube(x,.33,z,1.52,.55,0xb98567);tube(x,.63,z,1.65,.12,0xddc4a7);
    tube(x,.71,z,1.43,.05,0x5d7243);
    obstacles.push([x,z,1.42,1.42]);
  }
  const steel=0x586269,ivory=0xeee6d7;
  // Two entry markers parallel to the mapped gates. Leave the centre clear.
  for(const [x,z,angle,label] of [[296.4,-3.4,-Math.PI/2,'KÝ TÚC XÁ  •  ĐẠI HỌC BÁCH KHOA HÀ NỘI'],
    [441.6,-55.1,-Math.PI/2,'KHU NỘI TRÚ   B3   ·   B10']]){
    const s=Math.sin(angle),c=Math.cos(angle);
    for(const side of [-1,1]){
      const u=x+side*c*4.1,v=z-side*s*4.1;
      box(u,2.74,v,.72,5.42,.81,ivory);box(u,.76,v,.83,1.44,.93,0x847763);
      box(u,5.48,v,.88,.16,.96,ivory);obstacles.push([u,v,.88,1]);
      for(const h of [1.51,3.98,5.1])box(u,h,v,.75,.09,.85,0xb39780);
    }
    box(x,4.63,z,8.2,.86,.47,0x9d1d29,angle);
    box(x,5.13,z,9.25,.17,1.14,ivory,angle);
    sign(label,x+s*.25,4.63,z+c*.25,8.1,.85,angle,'#991a28','#ffedcd','bold 58px Arial');
  }
  for(const [x,z] of streetLights){
    tube(x,2.7,z,.111,5.24,steel);tube(x,.42,z,.22,.65,steel);
    rod([x,5.17,z],[x,5.73,z+1.3],.09,steel);
    box(x,5.74,z+1.46,.44,.12,.77,steel);box(x,5.66,z+1.46,.37,.054,.69,ivory,0,'light');
    obstacles.push([x,z,.14,.14]);shade(x,z,.6,.51);
  }
  for(const [x,z] of [[308,-12],[338,-12],[461,-47.8],[477,-47.8],[389,-51],[378,-127],[417,-127],[325,-58],[341,-58],[495,-48]]){
    for(const s of [-1,1]){
      box(x+.82*s,.35,z,.195,.5,.53,0x918f81);
      box(x+.84*s,.72,z+.23,.11,.68,.105,0x918f81);
    }
    box(x,.57,z,2.14,.115,.54,0xd7c1a4);
    box(x,.94,z+.25,2.14,.35,.12,0xd9cbb6);
    obstacles.push([x,z,2.1,.56]);shade(x,z,1.78,.42);
  }
  const projector=new T.MeshLambertMaterial();
  B.addMat('floodlight',projector);
  for(const [x,z] of floodlights){
    const s=z< -90?1:-1;
    tube(x,4.97,z,.155,9.76,steel);tube(x,.63,z,.32,1.07,steel);
    box(x,9.74,z,1.43,.114,.12,steel);
    for(const dx of [-.46,.46]){
      box(x+dx,9.93,z,.73,.52,.21,steel);
      box(x+dx,9.91,z+s*.127,.66,.43,.057,ivory,0,'floodlight');
    }
    obstacles.push([x,z,.31,.31]);
  }
  // Corrugated steel shade roofs over the B6, B13 and B1 scooter bays.
  for(const [x,z,len] of [[309,-176.9,23],[342,-176.9,22],[478,-155.8,37],[320,29.4,39]]){
    const depth=z>0?11:5.4, count=Math.round(len/5.5);
    box(x,3.19,z,len,.126,depth,0x628293);
    for(let i=0;i<=count;i++){
      const u=x+(len-.42)*(i/count-.5);
      for(const s of [-1,1]){
        const v=z+s*(depth*.5-.3);
        tube(u,1.62,v,.116,3.04,steel);tube(u,.32,v,.217,.46,0x8a9295);
        rod([u,2.39,v],[u,3.12,v-s*.97],.079,steel);
        obstacles.push([u,v,.16,.16]);
      }
      box(u,3.05,z,.12,.159,depth,steel);
    }
    for(const s of [-1,1])box(x,3.16,z+s*depth/2,len,.285,.103,0x3e617d);
    for(let u=x-len*.5;u<x+len*.5;u+=.467)box(u,3.254,z,.076,.058,depth,0x7898a9);
    sign('NHÀ XE  '+(z>0?'B1':x>400?'B13':'B6'),x,2.77,z+depth*.5,2.95,.52,0,'#215078');
  }
  const update=B.finish();
  return {obstacles,update(t,night,camera,evening=0){
    projector.emissive.setRGB(.87,.94,1).multiplyScalar(night*evening*2);
    root.visible=camera.position.x>40||camera.position.y>50||camera.position.z> -210;
    if(root.visible)update(night);
  }};
}
