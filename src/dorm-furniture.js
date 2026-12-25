import * as T from 'three';
import { canvas, texture } from './kit.js';

// HUST Admissions describes the metal bunks, lockers, study tables and fans.
// The B9/B10 photographs published in August 2025 show slatted wood decks.
// Fabrics, labels and personal belongings are original illustrative details.
const { PI, sin, cos, abs, min, max } = Math;
const TAU = PI*2, pair = [-1,1], white=0xffffff, black=0x212a30;
const blue=0x30445b, warm=0xffeabe, steel=0x929d9d, paper=0xf8f2dd;
const wallWood=0xc59459, darkWood=0x7e503a;
const flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-PI/2);
const turn=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
const up=new T.Vector3(0,1,0);

function maker(n) {
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}
function artwork(type){
  const g=canvas(512), r=maker(739);
  const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  fill('#f8f5ef',0,0,512,512);
  if(type==='ao'){
    g.clearRect(0,0,512,512);
    const grad=g.createRadialGradient(256,256,0,256,256,256);
    for(const [k,a] of [[0,.77],[.3,.64],[.6,.36],[.84,.101],[1,0]])
      grad.addColorStop(k,'rgba(18,11,9,'+a+')');
    fill(grad,0,0,512,512);
  } else if(type==='notice'){
    fill('#886344',0,0,512,512);fill('#b58358',9,9,494,494);
    for(let i=0;i<3700;i++)fill(r()>.5?'#35291e23':'#fffeef2b',10+r()*490,10+r()*490,r()*3,3);
    fill('#ad1a2c',24,27,465,72);
    g.fillStyle='white';g.font='bold 37px Arial';g.textAlign='center';g.fillText('BÁCH KHOA HÀ NỘI',256,77,429);
    fill('#f8f1dc',28,119,455,190);
    g.fillStyle='#262631';g.font='bold 22px Arial';g.fillText('THỜI KHÓA BIỂU',259,149);
    for(let i=0;i<7;i++) {
      fill('#7b8fa4',47,161+i*22,420,1);
      fill('#7b8fa4',47+i*70,161,1,132);
      if(i<6){
        g.font='bold 14px Arial';g.fillStyle='#644b44';g.fillText('T'+(i+2),82+i*70,177);
        for(let j=0;j<5;j++)if(r()>.45)
          fill(['#baccc9','#cee0ee','#f7d4c2','#f5e3a5'][i%4],49+i*70,185+j*22,66,18);
      }
    }
    for(let i=0;i<3;i++){
      g.save();g.translate(95+159*i,405);g.rotate(.16*(r()-.48));
      fill(['#f6d068','#d6e6dc','#ffebe0'][i],-62,-62,124,132);
      fill('#bf2c2d',-6,-59,12,12);g.fillStyle='#403733';g.font='bold 21px Arial';
      g.fillText(['Trực nhật','Đồ án','Học nhóm'][i],0,-19,115);
      for(let j=0;j<5;j++)fill('#4c5666a0',-44,-6+j*13,43+41*r(),2);
      g.restore();
    }
    for(const x of [37,472])fill('#c52d2e',x,126,7,7);
  } else if(type==='wood'){
    for(let i=0;i<500;i++){
      const y=r()*512;
      g.beginPath();g.moveTo(0,y);g.bezierCurveTo(140,y+11,251,y-15,512,y+r()*6);
      g.strokeStyle=r()>.5?'#4722141a':'#fffdfb29';g.lineWidth=.15+2*r();g.stroke();
    }
  } else {
    if(type==='check'){
      for(let i=0;i<512;i+=64)for(const k of [0,1]){
        fill('#312e413b',k?i:0,k?0:i,k?21:512,k?512:21);
        fill('#312e4156',k?i+27:0,k?0:i+27,k?3:512,k?512:3);
        fill('#fffdf753',k?i+40:0,k?0:i+40,k?6:512,k?512:6);
      }
    }
    for(let i=0;i<512;i+=3){
      fill('#3d403413',i,0,1,512);
      fill('#5442380c',0,i,512,1);
    }
    for(let i=0;i<10000;i++)fill(r()>.5?'#1d251819':'#fffff43c',r()*512,r()*512,2,2);
  }
  return texture(g);
}

// Soft rectangular forms with pinched edges and asymmetric cloth creases.
function softBox(pillow){
  const g=new T.BoxGeometry(1,1,1,10,2,9), p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=2*x,v=2*z;
    const edge=(1-u*u)*(1-v*v);
    const creases=.046*sin(20*x+7*z)+.031*cos(27*z-3*x)+.012*sin(48*x+11*z);
    p.setXYZ(i,x*(1-.128*v**8-.033*abs(y)),y*((pillow ? .277 : .67)+
      (pillow ? .83 : .341)*Math.sqrt(max(0,edge)))+creases,z*(1-.064*u**6-.025*abs(y)));
  }
  g.computeVertexNormals();return g;
}
function pleats(){
  const g=new T.PlaneGeometry(1,1,24,6),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),a=x*TAU*6+sin(y*3+x)*.66;
    p.setXYZ(i,x*(1-.14*Math.exp(-((y+.127)**2)/.017)),y+.018*cos(a+.27)*(.5-y),
      .034*sin(a)+.011*cos(2*a)+.016*sin(10*x+4*y));
  }
  g.computeVertexNormals();return g;
}
let shared;
function assets(){
  if(shared)return shared;
  const darkness={value:0};
  function lit(map=null,side=T.FrontSide,shiny=false){
    const mat=shiny?new T.MeshPhongMaterial({map,side,shininess:42,specular:0x353536}):
      new T.MeshLambertMaterial({map,side});
    // Diffuse light from the fluorescent strips and the common wall paint.
    mat.onBeforeCompile=s=>{
      s.uniforms.dormNight=darkness;
      s.fragmentShader='uniform float dormNight;\n'+s.fragmentShader;
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 north=(vec4(normal,0.)*viewMatrix).xyz;
        float top=.73+.21*north.y+.065*north.x;
        vec3 localFill=mix(vec3(1.,.963,.905),vec3(1.,.91,.78),dormNight);
        outgoingLight=outgoingLight*.49+diffuseColor.rgb*localFill*top*(.43+.17*dormNight);
        #include <opaque_fragment>
      `);
    };
    return mat;
  }
  const box=new T.BoxGeometry(),cloth=artwork('cloth'),sheet=lit(cloth);
  const plain=lit(),metal=lit(null,T.FrontSide,true),flatPlane=new T.PlaneGeometry();
  const glow=new T.MeshBasicMaterial({color:0xfff2d2});
  shared={ darkness, entries:{
    solid:[box,plain], alloy:[box,metal], plank:[box,lit(artwork('wood'))],
    post:[new T.CylinderGeometry(.5,.5,1,10),metal],
    round:[new T.SphereGeometry(.5,10,7),plain],
    quilt:[softBox(false),lit(artwork('check'))], pillow:[softBox(true),sheet],
    cover:[box,sheet], fold:[pleats(),lit(cloth,T.DoubleSide)],
    notice:[flatPlane,lit(artwork('notice'))], glow:[box,glow],
    shadow:[flatPlane,new T.MeshBasicMaterial({map:artwork('ao'),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})],
    fern:[new T.IcosahedronGeometry(.5,0),plain]
  }};
  return shared;
}

// World coordinates. The corridor is at -Z, windows at +Z. The shell provides
// light fixtures, walls and floor. B9 and B10 use four and six bunk frames.
export function furnishDorm(group,{x:X,y:Y,z:Z,w=4.75,d=8.34,h=3.35,
  variant=0,occupants=8,blocks=[],seats=[],people=[]}) {
  const root=new T.Group();
  root.name='KTX · '+occupants+' chỗ · nội thất';
  root.position.set(X,Y,Z);group.add(root);
  const r=maker((Math.round(X*457+Z*743+Y*1903)+variant*14687)>>>0);
  const pick=items=>items[Math.floor(r()*items.length)];
  const big=occupants>=12;
  const inks=[0xb13837,0x315166,0x567251,0x744257,0xd7af67,0x2c3b53,0xc98a69,0xe1d7bd,0x538993];
  const linens=variant%2?[0xf7d9c9,0xffe8d3,0xc6d9dc,0xb3c9b3,0xe9dabe]:
    [0xaecedf,0xc1e0e1,0xf4e4cf,0xa8bcc4,0xd6d3c6,0xe5ddba];
  const patterns=variant%2?[0x9e6272,0xc49365,0x89aea4,0x849d8e,0xc5847c]:
    [0x477593,0x659baa,0x357771,0x7b828f,0xb28362,0x606f94];

  const {entries,darkness}=assets();
  const parts={},obj=new T.Object3D();
  const motors=[];
  function put(name,x,y,z,w,h,d,c,rot=0){
    obj.scale.set(w,h,d);
    obj.position.set(x,y,z);
    if(typeof rot==='number')obj.rotation.set(0,rot,0);
    else obj.quaternion.copy(rot);
    obj.updateMatrix();
    (parts[name]??=[]).push([obj.matrix.clone(),c]);
  }
  const box=(...args)=>put('solid',...args);
  const start=new T.Vector3(),dirVec=new T.Vector3(),q=new T.Quaternion();
  function rod(a,b,diam,c){
    dirVec.set(...b).sub(start.set(...a));
    start.addScaledVector(dirVec,.5);
    const length=dirVec.length();
    q.setFromUnitVectors(up,dirVec.normalize());
    put('post',start.x,start.y,start.z,diam,length,diam,c,q);
  }
  function contact(x,y,z,w,d,angle=0) {
    put('shadow',x,y,z,w,d,1,white,angle?turn(-PI*.5,angle,0):flat);
  }
  function barrier(x,z,w,d){blocks.push([X+x,Z+z,w*.5+.22,d*.5+.22])}
  function student(x,z,dir){
    people.push({x:X+x,y:Y,z:Z+z,yaw:dir===1?0:PI,seated:true,study:true});
  }
  function freeSeat(x,z,dir){
    seats.push({x:X+x,y:Y,z:Z+z,yaw:dir===1?0:PI});
  }
  // Align long bed rails with Z. The ladder and the safety rail face the aisle.
  let bedNumber=0;
  // Small shelves on the wall side of selected bunks. The light, postcard
  // strip and towel have different positions for each resident.
  function personalSpace(block,bar,s,level,number){
    const wall=-s*.527;
    const top=level+.568;
    const hanger=level===.413;
    if(number%3===1) {
      block('notice',wall,top+.048,.28,.42,.397,1,white,s*PI/2);
    } else if(number%3===2) {
      for(let j=0;j<4;j++) {
        const v=-.067+.143*j, y=top+.06+.036*sin(j*2);
        block('solid',wall,y,v,.014,.173,.122,paper);
        block('solid',wall+s*.008,y+.012,v,.006,.124,.107,pick(linens));
        block('solid',wall+s*.013,y-.019,v,.006,.06,.107,pick(patterns));
        block('solid',wall+s*.017,y+.086,v,.007,.034,.018,pick(inks));
      }
    } else {
      block('plank',wall+s*.102,top,.364,.194,.023,.674,wallWood);
      for(const k of pair)bar([wall,top-.14,.364+k*.209],[wall+s*.139,top-.02,.364+k*.209],.014,steel);
      for(let j=0;j<7;j++){
        const ht=.169+.065*r();
        block('solid',wall+s*.098,top+.01+ht*.5,.1+j*.034,.152,ht,.031,pick(inks));
        block('solid',wall+s*.176,top+ht*.8,.1+j*.034,.006,.023,.027,paper);
      }
      block('post',wall+s*.089,top+.104,.537,.076,.193,.076,pick(patterns));
      block('post',wall+s*.089,top+.213,.537,.066,.023,.066,black);
    }
    if(hanger){
      block('solid',-.16*s,1.512,.5,.32,.032,.046,black);
      block('glow',-.16*s,1.49,.5,.301,.011,.034,warm);
    }else if(number%3===0){
      block('fold',.503*s,1.717,.605,.299,.416,.397,pick(linens),s*PI/2);
      block('cover',.449*s,1.919,.605,.116,.031,.302,paper);
    }
  }
  function bunk(x,z,s,angle=0) {
    const first=bedNumber++;
    const frame=variant%2?0x535e61:0x687b77;
    const half=.451,end=.977;
    const low=.413,high=1.57;
    function at(u,y,v){return [x+u*cos(angle)+v*sin(angle),y,z-u*sin(angle)+v*cos(angle)]}
    function block(kind,u,y,v,w,h,d,c,a=0){put(kind,...at(u,y,v),w,h,d,c,angle+a)}
    function bar(a,b,d,c=frame){rod(at(...a),at(...b),d,c)}
    barrier(x,z,angle ? 2.04:1.1,angle?1.1:2.04);
    contact(x,.009,z,1.78,3.19,angle);
    for(const i of pair)for(const j of pair){
      const u=i*half,v=j*end;
      bar([u,.017,v],[u,2.048,v],.043);
      block('post',u,2.052,v,.047,.019,.047,black);
      block('post',u,.034,v,.049,.065,.049,black);
      block('post',u,.107,v,.049,.017,.049,steel);
    }
    for(const level of [low,high]){
      for(const k of pair){
        block('alloy',k*half,level-.035,0,.038,.075,1.955,frame);
        block('alloy',0,level-.025,k*end,.91,.047,.034,frame);
        bar([-half,level+.365,k*end],[half,level+.365,k*end],.033);
        bar([-half,level+.18,k*end],[half,level+.18,k*end],.026);
        for(const offset of [-.29,0,.29])bar([offset,level+.18,k*end],[offset,level+.365,k*end],.017);
      }
      for(let i=0;i<10;i++)
        block('plank',0,level,.1895*(i-4.5),.862,.028,.185,i%3?0xc9a675:0xbd9565);
      const tint=pick(linens), cover=pick(patterns);
      block('cover',0,level+.057,0,.854,.088,1.905,tint);
      block('cover',0,level+.023,0,.859,.01,1.909,0xd7d0b6);
      block('pillow',.026*(r()-.5),level+.164,.708,.61,.158,.374,
        r()<.43?0xf7eedb:tint,.132*(r()-.5));
      if((first+variant+(level===high?1:0))%3===0){
        block('quilt',0,level+.144,-.197,.885,.105,1.402,cover);
        block('pillow',0,level+.205,.422,.856,.073,.19,tint);
      }else{
        block('quilt',.009,level+.149,-.66,.779,.112,.51,cover,.034);
        block('quilt',0,level+.245,-.639,.776,.108,.492,cover,-.034);
        block('cover',0,level+.211,-.891,.692,.016,.009,tint);
      }
      // Soft ambient shadows directly underneath the pillows and quilts.
      contact(...at(0,level+.102,.708),.79,.54,angle);
      contact(...at(0,level+.102,-.653),1.05,.723,angle);
      if(level===low && first%2===0) {
        block('solid',s*.348,level+.117,.318,.091,.018,.167,0x222934);
        block('solid',s*.348,level+.127,.318,.081,.003,.146,0x43607c);
      }
      personalSpace(block,bar,s,level,first*2+(level===low?0:1)+variant);
    }
    // Upper safety rail with a clear opening at the foot of the bed.
    for(const y of [1.743,1.901])bar([s*.454,y,-.323],[s*.454,y,end],.031);
    for(const v of [-.326,.315])bar([s*.454,high,v],[s*.454,1.9,v],.028);
    for(const v of [-.839,-.465])bar([s*.588,.024,v],[s*.45,1.925,v],.032);
    for(let j=1;j<6;j++){
      const y=j*.274, u=s*(.589-.073*y);
      bar([u,y,-.838],[u,y,-.464],.031,steel);
      block('alloy',u,y+.011,-.65,.036,.012,.264,black);
    }
    // Some occupants screen part of a lower berth with a gathered curtain.
    if((first+variant)%3!==0) {
      const cloth=pick([0x548490,0x8d809b,0xc1a687,0x709479,0x5686a7]);
      const width=.45+.49*r(), v=.93-width*.5;
      bar([s*.484,1.49,-.346],[s*.484,1.49,.966],.013,steel);
      block('fold',s*.494,1.001,v,width,.941,1,cloth,s*PI/2);
      for(let i=0;i<6;i++)bar([s*.49,1.441,v+(i/5-.5)*width],[s*.49,1.51,v+(i/5-.5)*width],.008,black);
    } else {
      // Backpack looped over the aisle rail at the head of the lower bunk.
      const c=pick(inks);
      block('pillow',s*.518,1.173,.728,.192,.412,.318,c);
      block('pillow',s*.612,1.119,.728,.073,.216,.277,c);
      block('solid',s*.659,1.154,.728,.009,.013,.173,black);
      block('solid',s*.659,1.318,.728,.007,.034,.054,0xc48241);
      for(const k of pair)bar([s*.499,1.346,.728+k*.047],[s*.46,1.586,.728],.016,black);
    }
    // A travel case with molded ribs, a small plastic trunk and handles.
    const bag=pick([0x27384b,0x824f40,0x345c63,0x675d66,0x697377]);
    block('pillow',0,.15,.517,.686,.268,.684,bag);
    block('solid',0,.15,.517,.653,.022,.652,black);
    for(const k of pair) {
      block('solid',s*.339,.15,.517+k*.098,.032,.083,.017,black);
      block('post',.25*k,.033,.245,.053,.055,.053,black);
    }
    block('solid',s*.361,.152,.517,.024,.024,.23,black);
    block('solid',.029,.141,-.163,.614,.24,.438,pick([0x9ba7a5,0x9fb6be,0xdcb98a]));
    block('solid',.029,.272,-.163,.644,.037,.46,0xd6d8cb);
    block('solid',.029+s*.313,.203,-.163,.035,.093,.147,black);
    for(const k of pair){
      block('round',s*.257,.026,-.676+.086*k,.275,.045,.136,black);
      block('round',s*.305,.069,-.676+.086*k,.114,.086,.14,first%2?blue:0x476b6c);
    }
  }
  function desk(x,z,dir,used){
    const wood=variant%2?0xc38e57:0xd5ac76;
    const seat=z-dir*.47;
    barrier(x,z,1.015,.563);
    barrier(x,seat,.442,.423);
    contact(x,.009,z,1.69,1.12);
    contact(x,.009,seat,.822,.92);
    put('plank',x,.738,z,1.013,.044,.56,wood);
    box(x,.688,z,.995,.068,.055,0x625a4a);
    for(const s of pair) {
      box(x+s*.437,.369,z,.036,.729,.04,0x434843);
      box(x+s*.437,.037,z,.051,.049,.489,0x434843);
      box(x+s*.437,.69,z,.046,.045,.489,0x434843);
      for(const k of pair){
        rod([x+s*.181,.013,seat+k*.195],[x+s*.161,.448,seat+k*.16],.025,steel);
        box(x+s*.18,.024,seat+k*.192,.033,.041,.033,black);
      }
      rod([x+s*.164,.441,seat-.165*dir],[x+s*.164,.831,seat-.205*dir],.023,steel);
    }
    put('plank',x,.433,seat,.423,.034,.412,wallWood);
    put('plank',x,.758,seat-.205*dir,.425,.167,.027,wood);
    if(used)student(x,seat,dir);
    else freeSeat(x,seat,dir);
    // Flexible reading lamp, translucent water bottle, stationery and textbooks.
    const lx=x-.382*dir, lz=z+.172*dir;
    put('post',lx,.774,lz,.138,.025,.138,blue);
    const arm=[lx,.976,lz+.061*dir], bulb=[lx+.094*dir,1.122,lz-.08*dir];
    rod([lx,.778,lz],arm,.015,black);
    rod(arm,bulb,.016,steel);
    put('round',...arm,.034,.033,.034,black);
    put('round',...bulb,.132,.092,.182,blue);
    put('glow',bulb[0],1.084,bulb[2],.088,.008,.106,white);
    const wx=x+.364*dir;
    put('post',wx,.892,z+.147*dir,.076,.264,.076,pick([0x65858b,0x719186,0xd2c5a3,0x736456]));
    put('post',wx,1.026,z+.147*dir,.079,.032,.079,black);
    put('post',wx,1.003,z+.147*dir,.078,.009,.078,steel);
    const tint=pick(patterns);
    put('post',lx,.818,z-.058*dir,.09,.116,.09,tint);
    for(let j=0;j<6;j++){
      const px=lx+.028*cos(j*2.4),pz=z+(.02*sin(j*2.4)-.055)*dir;
      rod([px,.85,pz],[px+.021*cos(j*2.4),.941+.045*r(),pz+.019*sin(j*2.4)],.009,pick(inks));
    }
    function books(xx,zz) {
      for(let i=0;i<3;i++){
        const y=.778+i*.032, angle=.22*r()-.11, c=pick(inks);
        put('solid',xx,y,zz,.18,.027,.237,paper,angle);
        put('solid',xx,y+.014,zz,.183,.005,.241,c,angle);
        put('solid',xx+.088*cos(angle),y,zz-.088*sin(angle),.013,.033,.24,c,angle);
      }
    }
    books(x+.345*dir,z-.086*dir);
    if(!used) {
      box(x,.769,z,.281,.015,.217,0x566f79);
      box(x,.778,z,.273,.005,.207,paper);
      put('solid',x-.045,.786,z+.011,.133,.01,.01,blue,-.41);
    }
  }
  function lockers(x,z,n,dir){
    const width=.385*n;
    barrier(x,z,width,.5);
    contact(x,.007,z,width*1.53,.96);
    box(x,.887,z,width,1.711,.462,0x646e6b);
    box(x,1.757,z,width+.037,.037,.492,0xbfc5bc);
    for(let j=0;j<n;j++)for(let level=0;level<2;level++){
      const xx=x+(j-(n-1)/2)*.385,y=.468+level*.837;
      const tint=pick([0xb2bfb9,0xacbbb5,0xb7c4bc,0xbfc7c0]);
      put('alloy',xx,y,z+.234*dir,.373,.82,.023,tint);
      for(let i=0;i<4;i++) box(xx,y+.331-.025*i,z+.247*dir,.202,.012,.005,0x535e5b);
      box(xx-.122,y,z+.254*dir,.032,.108,.023,0x414b49);
      box(xx-.122,y-.017,z+.268*dir,.024,.043,.012,0xc3a76e);
      box(xx,y+.183,z+.248*dir,.108,.05,.005,0x6c7773);
      box(xx,y+.183,z+.252*dir,.094,.035,.004,paper);
      for(let k=0;k<2;k++)box(xx,y+.189-k*.011,z+.255*dir,.037+.034*r(),.004,.002,blue);
    }
    const side=width*.28;
    put('pillow',x-side,1.879,z,.404,.235,.382,pick(patterns));
    put('pillow',x-side,2.041,z,.384,.116,.372,pick(linens));
    box(x+side,1.946,z,.409,.334,.351,0xba915e);
    box(x+side,2.001,z,.088,.227,.36,0xd6b381);
    box(x+side,2.111,z,.09,.01,.358,0xd6b381);
    box(x+side,1.926,z+dir*.183,.127,.064,.005,paper);
  }
  function plant(x,y,z){
    put('post',x,y+.061,z,.144,.122,.144,0xb7704f);
    put('post',x,y+.12,z,.156,.035,.156,0xcf8056);
    put('post',x,y+.14,z,.122,.008,.122,0x56432f);
    for(let i=0;i<15;i++){
      const a=i*2.4, t=.031+r()*.085;
      put('fern',x+t*sin(a),y+.21+.072*r(),z+t*cos(a),.071,.187,.064,pick([0x45693b,0x4c8149,0x6a9045]),turn(.4+.59*r(),a,0));
    }
  }
  function rack(x,z,dir){
    barrier(x,z,1.042,.442);
    contact(x,.009,z,1.555,.847);
    for(const s of pair){
      rod([x+s*.492,.037,z],[x+s*.492,1.72,z],.023,steel);
      box(x+s*.49,.028,z,.043,.052,.418,black);
    }
    rod([x-.51,1.72,z],[x+.51,1.72,z],.024,steel);
    for(let j=0;j<5;j++){
      const xx=x-.334+j*.147;
      const c=pick(inks);
      rod([xx,1.72,z],[xx,1.588,z],.009,black);
      for(const s of pair) {
        rod([xx,1.592,z],[xx,1.488,z+s*.187],.013,black);
        put('cover',xx,1.398,z+s*.183,.095,.232,.139,c,turn(-s*.38,0,0));
      }
      put('pillow',xx,1.226,z,.111,.639,.411,c);
      put('cover',xx,1.487,z,.1,.086,.348,c);
      box(xx,1.527,z,.076,.06,.12,pick([paper,black]));
    }
    for(const y of [.135,.386]){
      put('plank',x,y,z,.983,.029,.389,wallWood);
      for(let j=0;j<3;j++){
        const c=pick([blue,0x98704a,0x873e35,0xd0cebd]);
        for(const s of pair){
          const xx=x+.31*(j-1)+s*.061;
          put('round',xx,y+.04,z,.119,.05,.274,paper);
          put('round',xx,y+.084,z-.02*dir,.118,.105,.258,c);
          box(xx,y+.128,z+.015*dir,.067,.009,.047,0xe8e1d8);
        }
      }
    }
  }

  function bookshelf(x,z,width,dir){
    barrier(x,z,width,.294);contact(x,.012,z,width*1.32,.63);
    for(const k of pair)put('plank',x+k*(width*.5-.018),.63,z,.03,1.222,.283,wallWood);
    box(x,.625,z-dir*.137,width,1.212,.014,darkWood);
    for(let level=0;level<4;level++){
      const y=.076+.378*level;
      put('plank',x,y,z,width,.029,.28,wallWood);
      if(level===3)break;
      let xx=x-width*.5+.036;
      const stop=x+width*(level===2?.061:.327);
      while(xx<stop){
        const width=.018+.026*r(),height=.189+.12*r();
        const c=pick(inks);
        put('solid',xx+width*.5,y+.015+height*.5,z,width-.002,height,.22,c);
        box(xx+width*.5,y+.031+height*.774,z+dir*.111,width*.754,.018,.004,paper);
        if(r()>.4)box(xx+width*.5,y+.031+height*.742,z+dir*.111,width*.745,.006,.004,paper);
        xx+=width;
      }
      if(level===2){
        for(let j=0;j<4;j++) put('solid',x+.185,y+.032+j*.033,z,.241,.031,.181,pick(inks),.07*j);
      }
    }
    plant(x+.236,1.229,z);
  }
  function fan(x,z) {
    const centre=h-.519;
    put('post',x,h-.048,z,.172,.091,.172,paper);
    put('post',x,h-.254,z,.034,.439,.034,steel);
    put('post',x,centre+.062,z,.221,.113,.221,0xb7c3be);
    put('post',x,centre,z,.228,.038,.228,0x526061);
    put('round',x,centre-.021,z,.195,.106,.195,paper);
    motors.push({x,y:centre,z,speed:8.5+3*r()});
  }
  function bulletin(x,z,width) {
    put('notice',x,1.971,z,width,width*.954,1,white);
    for(const i of pair){
      put('plank',x+width*.5*i,1.971,z,.024,width*.973,.037,wallWood);
      put('plank',x,1.971+i*width*.48,z,width,.026,.037,wallWood);
    }
  }

  const door=-d*.5,window=d*.5;
  const columns=occupants/4;
  const lead=door+1.24;
  const mirror=variant%2===0?1:-1;
  for(const s of pair){
    // Two distinct layouts. The second staggers its bed banks and turns
    // the end row of desks toward the common room.
    const skew=variant%2 ? .174*mirror*s:0;
    for(let i=0;i<columns;i++) {
      const z=lead+1.016+i*2.07+skew;
      bunk(s*(w*.5-.561),z,-s);
    }
    const lockerX=s*(w*.5-(big ? .694 : .537));
    lockers(lockerX,door+.297,columns,1);
    const nearEntry=door+.361;
    if(s===mirror)rack(s*(w*.5-(big ? 1.882 : 1.473)),nearEntry,1);
    else{
      const bx=s*(w*.5-(big ? 1.885 : 1.477));
      bookshelf(bx,door+.212,big ? 1.062 : .88,1);
      bulletin(bx,door+.038,big ? 1.001 : .806);
    }
  }
  const rearZ=window-.426;
  const left=-(w*.5-.616);
  const chairX=[left,left+1.034,-left-1.034,-left];
  const occupied=variant%2 ? 2 : 1;
  for(let i=0;i<4;i++){
    const reverse=variant%2 && i>1;
    desk(chairX[i],rearZ-(reverse ? 1.122 : 0),reverse ? -1 : 1,i===occupied || big&&i===3);
  }
  if(big){
    // One upholstered bench under the window between the two double desks.
    const span=w-4.43;
    put('plank',0,.425,window-.324,span,.044,.468,wallWood);
    for(const s of pair)put('plank',s*(span/2-.077),.216,window-.324,.038,.426,.434,darkWood);
    put('pillow',.144,.511,window-.308,.456,.149,.369,pick(patterns),-.115);
    plant(-.407,.448,window-.284);
    barrier(0,window-.324,span,.469);
    contact(0,.011,window-.324,1.67,.902);
  }
  for (const z of [-d*.234,d*.182]) fan(0,z);
  // Fabric window panels frame the view, leaving the centre panes open.
  for(const s of pair){
    const x=s*(w*.5-.368);
    const c=variant%2?0xc39c78:0x7ea6a7;
    put('fold',x,h*.577,window-.097,.642,h*.64,1,c,PI);
    put('alloy',x,h*.9,window-.104,.734,.027,.036,steel);
  }
  // A separate rotating instance buffer only for fan blades.
  const rotors=new T.InstancedMesh(entries.solid[0],entries.solid[1],motors.length*3);
  rotors.instanceMatrix.setUsage(T.DynamicDrawUsage);
  rotors.boundingSphere=new T.Sphere(new T.Vector3(0,h-.519,0),d*.24+.812);
  root.add(rotors);
  function turnFans(t){
    let i=0;
    for(const motor of motors)for(let k=0;k<3;k++){
      const theta=t*motor.speed+k*TAU/3;
      obj.position.set(motor.x+.358*cos(theta),motor.y,motor.z-.358*sin(theta));
      obj.rotation.set(.145,theta,0,'YXZ');
      obj.scale.set(.575,.016,.128);obj.updateMatrix();
      rotors.setMatrixAt(i++,obj.matrix);
    }
    rotors.instanceMatrix.needsUpdate=true;
  }
  turnFans(0);
  for(const [name,items] of Object.entries(parts)){
    const [geometry,material]=entries[name];
    const mesh=new T.InstancedMesh(geometry,material,items.length);
    const color=new T.Color();
    mesh.name='KTX · '+name;
    items.forEach(([matrix,tint],i)=>{
      mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(tint));
    });
    mesh.receiveShadow=name!=='glow'&&name!=='shadow';
    mesh.castShadow=name==='plank'||name==='cover';
    root.add(mesh);
  }
  const update=(t,night,camera)=>{
    darkness.value=night;
    const p=camera?.position;
    root.visible=!p || abs(p.y-(Y+h*.5)) < h*.592 && abs(p.x-X)<w*.5+8.5 && abs(p.z-Z)<d*.5+11;
    if(root.visible)turnFans(t);
  };
  return update;
}
