import * as T from 'three';
import {batch,canvas,texture} from './kit.js';

// A small, original exhibition in the library forecourt, inspired by HRA.
// Two student-built pushbots try to hold the circle. This is a demonstration,
// independent of the competition rules and participating teams.
const X=118,Z=10.8, deck=.444, red=0xd62237,blue=0x137eb7,frame=0x303944,alloy=0xc0c6c7;
const teams=['Cơ khí','Điện tử'],colors=[red,blue];
const pi=Math.PI;
function field(){
  const c=canvas(1024,768);
  c.fillStyle='#d9dede';c.fillRect(0,0,1024,768);
  c.strokeStyle='#93a3ae';c.lineWidth=1;
  for(let x=0;x<1024;x+=64)for(let z=0;z<768;z+=64){
    c.strokeRect(x,z,64,64);
    c.fillStyle='#618090';c.fillRect(x-1,z-1,3,3);
  }
  c.translate(512,384);c.strokeStyle='#ffffff';c.lineWidth=9;
  c.beginPath();c.moveTo(0,-384);c.lineTo(0,384);c.stroke();
  for(const s of [-1,1]){
    const color=s<0?'#0577a9':'#cb2637';
    c.fillStyle=color;c.fillRect(s*389,-384,s*123,768);
    c.save();c.scale(s,1);
    for(let i=0;i<9;i++){
      c.beginPath();c.moveTo(452,-319+i*78);c.lineTo(406,-295+i*78);c.lineTo(452,-271+i*78);
      c.strokeStyle='#ffffffb5';c.stroke();
    }
    c.restore();
  }
  c.rotate(pi);
  for(const [r,col] of [[185,'#263c53'],[172,'#fcffff'],[164,'#293c52']]){
    c.beginPath();c.arc(0,0,r,0,pi*2);c.fillStyle=col;c.fill();
  }
  c.textAlign='center';c.font='900 109px Arial';c.fillStyle='#f3f6fc';c.fillText('HRA',0,30);
  c.font='bold 25px Arial';c.fillStyle='#adc4d3';c.fillText('H U S T',0,77);
  c.font='bold 35px Arial';c.fillStyle='#263e54';c.fillText('TRƯỜNG CƠ KHÍ',0,295);c.fillText('HUST ROBOT ARENA',0,-274);
  return texture(c);
}
function pushbot(root,team){
  const pivot=new T.Group();root.add(pivot);
  const B=batch(pivot),{box,tube,rod,put}=B;
  const coat=colors[team];
  box(0,.148,0,.515,.148,.643,frame);
  box(0,.235,-.042,.533,.065,.521,coat);
  for(let i=-2;i<=2;i++)box(i*.071,.275,-.18,.04,.013,.16,0x192532);
  const wheel=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),pi/2);
  for(const side of [-1,1]){
    for(const z of [-.212,.205]){
      put('tube',side*.284,.123,z,.246,.115,.246,0x22252c,wheel);
      put('tube',side*.348,.123,z,.146,.022,.146,alloy,wheel);
      put('tube',side*.362,.123,z,.094,.015,.094,coat,wheel);
      for(let k=0;k<10;k++){
        const a=k*pi/5;
        put('box',side*.285,.123+.117*Math.cos(a),z+.117*Math.sin(a),.11,.014,.035,frame,
          new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a));
      }
    }
    box(side*.218,.3,.005,.047,.067,.572,alloy);
    rod([side*.225,.335,.216],[side*.294,.064,.399],.036,coat);
    for(const z of [-.217,.003,.214])tube(side*.219,.339,z,.021,.016,frame);
    box(side*.211,.197,.33,.081,.051,.022,0xffdf84,0,'light');
    box(side*.085,.305,.116,.139,.067,.171,0x3e536b);
    rod([side*.147,.337,.18],[side*.147,.407,.05],.019,coat);
    rod([side*.147,.407,.05],[side*.1,.326,-.08],.018,coat);
  }
  put('box',0,.091,.375,.74,.052,.234,coat,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.48));
  box(0,.035,.482,.75,.021,.03,alloy);
  tube(0,.392,-.132,.014,.238,frame);
  box(.073,.487,-.13,.143,.083,.009,coat);
  B.finish()(.65);
  return pivot;
}

export function arena(scene){
  const root=new T.Group();root.position.set(X,0,Z);root.name='HUST Robot Arena · Mô phỏng';scene.add(root);
  const B=batch(root),{box,tube,sign,rod}=B;
  const floor=new T.Mesh(new T.PlaneGeometry(6.4,4.8),new T.MeshLambertMaterial({map:field()}));
  floor.position.y=deck;floor.rotation.x=-pi/2;floor.receiveShadow=true;root.add(floor);
  box(0,.251,0,6.59,.37,4.93,0x283646);
  box(0,.309,-2.484,6.61,.128,.066,0xc81e35);
  const glass=new T.MeshPhongMaterial({color:0xacc9e4,transparent:true,opacity:.106,depthWrite:false});
  B.addMat('glassWall',glass);
  for(const side of [-1,1]){
    box(side*3.244,.859,0,.039,.84,4.9,0xffffff,0,'glassWall');
    box(0,.859,side*2.437,6.5,.84,.035,0xffffff,0,'glassWall');
    for(const h of [.472,1.281]){
      box(side*3.236,h,0,.067,.052,4.93,frame);
      box(0,h,side*2.44,6.52,.038,.047,frame);
    }
    for(const z of [-2.43,0,2.43])box(side*3.242,.8,z,.084,1.01,.084,alloy);
    for(const x of [-3.07,3.07]){
      tube(x+side*.107,1.738,2.78,.048,3.31,alloy);
      for(let k=0;k<9;k++)rod([x+side*.107,.28+k*.332,2.78],[x-side*.107,.612+k*.332,2.78],.028,alloy);
    }
    box(2.38*side,1.925,2.798,1.201,2.82,.078,side<0?blue:red);
    sign(side<0?'ĐIỆN TỬ':'CƠ KHÍ',side*2.38,2.335,2.749,1.16,.326,pi,side<0?'#086da1':'#b41b31');
    sign(side<0?'02':'01',side*2.38,1.74,2.747,1.1,.8,pi,side<0?'#086da1':'#b41b31');
    for(let j=0;j<3;j++)box(side*2.38,.95+.14*j,2.737,.81,.06,.04,alloy);
    tube(side*3.87,2.02,2.62,.046,3.92,alloy);
    box(side*3.87,2.788,2.62,.62,2.435,.038,red);
    sign('BK',side*3.87,3.54,2.59,.59,.38,pi,'#cd1930');
    sign('HUST',side*3.87,1.84,2.59,.59,.28,pi,'#cd1930');
  }
  const board=canvas(1024,420),map=texture(board);
  const screen=new T.Mesh(new T.PlaneGeometry(3.56,1.48),new T.MeshBasicMaterial({map}));
  screen.position.set(0,2.238,2.705);screen.rotation.y=pi;root.add(screen);
  box(0,2.19,2.78,3.72,1.792,.112,frame);
  box(0,3.51,2.78,6.6,.682,.193,0x203651);
  sign('HUST  ROBOT  ARENA',0,3.508,2.668,6.52,.663,pi,'#132c46','#fff6e5','900 99px Arial');
  const bots=[pushbot(root,0),pushbot(root,1)];
  const people=[];
  for(const s of [-1,1])for(let j=0;j<6;j++)people.push({x:X+s*(3.83+j%2*.34),y:.1,z:Z-2.53+j*.828,yaw:-s*pi/2,event:'arena'});
  const lighting=B.finish();
  let started=null,t=0,key='',active=false;
  function run(){started=t}
  function reset(){started=null}
  function interaction(x,z){
    if(!active||Math.abs(x-X)>5.45||z<Z-6.7||z>Z+2.85||started!==null&&t-started<18)return null;
    return {label:started===null?'Khởi động robot':'Đấu lại',activate:run};
  }
  function setActive(enabled){
    active=enabled;
    if(!enabled)reset();
  }
  function update(time,night,camera,enabled){
    t=time;setActive(enabled);
    const p=camera.position;
    root.visible=enabled&&(p.x-X)**2+(p.z-Z)**2<217**2;
    if(!root.visible)return;
    lighting(night);
    const age=started===null?0:Math.max(0,t-started);
    const seconds=started===null?0:Math.min(age,18);
    const phase=started===null?'Nhấn E để bắt đầu':age<2?'Chuẩn bị':'Giữ vòng tròn';
    const u=Math.max(0,seconds-2),ticks=Math.floor(u);
    const ahead=.76*Math.sin(1.41*u)-.44*Math.sin(2.62*u);
    const distance=2.23-1.75*T.MathUtils.smoothstep(u,0,1.6)+.39*Math.sin(.97*u)**10;
    for(let i=0;i<2;i++){
      const angle=.75*Math.sin(u*.92),r=distance*(1-2*i);
      const x=Math.cos(angle)*r+ahead*T.MathUtils.smoothstep(u,1,2),z=Math.sin(angle)*r+.39*Math.sin(u*.71);
      bots[i].position.set(x,deck+.006,z);
      bots[i].rotation.y=-pi/2+i*pi-angle;
    }
    const score=[0,0];
    for(let j=2;j<=ticks;j++)score[.76*Math.sin(1.41*j)-.44*Math.sin(2.62*j)<0?0:1]++;
    const title=age>=18?teams[score[0]>score[1]?0:1]+' thắng':phase;
    const k=[title,ticks].join();
    if(key===k)return;key=k;
    board.fillStyle='#10223a';board.fillRect(0,0,1024,420);
    board.fillStyle='#d91e39';board.fillRect(0,0,512,12);board.fillStyle='#2b9ddb';board.fillRect(512,0,512,12);
    board.textAlign='center';board.font='bold 58px Arial';board.fillStyle='#fffbee';board.fillText(title,512,91);
    board.fillStyle='#ff5260';board.font='bold 202px Arial';board.fillText(score[0],203,311);
    board.fillStyle='#68cfff';board.fillText(score[1],821,311);
    board.fillStyle='#fadf95';board.font='bold 88px Arial';board.fillText('00:'+String(16-ticks).padStart(2,'0'),512,252);
    board.fillStyle='#b6c6db';board.font='bold 38px Arial';board.fillText('BÁCH KHOA HÀ NỘI     •     GIAO LƯU ROBOT',512,383);
    map.needsUpdate=true;
  }
  return {spot:[X,Z-5.17,X,Z,-.061],people,update,interaction,reset,setActive,
    blocked(x,z){return active&&Math.abs(X-x)<3.56&&z>Z-2.73&&z<Z+3.06}};
}
