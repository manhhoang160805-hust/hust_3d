import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {canvas,texture} from './kit.js';

// The installation photographed in front of C1 in 2022 and 2024 is a stack
// of four white/red forms on a black wheeled plinth. The outlines below are
// in centimetres, traced by proportions against people standing alongside.
// The position of the mobile plinth varies between events.
const X=7.36, Z=-259.64, LIGHT=0xfffefa, RED=0xc92535, INK=0x21222b;
const {sin,cos,PI}=Math, TAU=PI*2;
function sculpture(group){
  const I=new T.Shape();
  I.moveTo(0,0).lineTo(50,0).lineTo(50,10)
    .bezierCurveTo(40,11,37,11,37,20).lineTo(37,64)
    .bezierCurveTo(37,73,40,73,50,74).lineTo(50,83)
    .lineTo(0,83).lineTo(0,74).bezierCurveTo(10,73,13,73,13,64)
    .lineTo(13,20).bezierCurveTo(13,11,10,11,0,10).closePath();
  const B=new T.Shape();
  B.moveTo(0,0).lineTo(51,0)
    .bezierCurveTo(80,-.5,97,9,97,31)
    .bezierCurveTo(97,43,89,52,78,55)
    .bezierCurveTo(87,60,91,66,91,75)
    .bezierCurveTo(91,94,76,100,51,100)
    .lineTo(0,100).lineTo(0,89)
    .bezierCurveTo(9,88,12,87,12,79).lineTo(12,21)
    .bezierCurveTo(12,13,10,12,0,11).closePath();
  const upper=new T.Path();
  upper.moveTo(36,61).lineTo(36,80).quadraticCurveTo(36,87,42,87)
    .lineTo(49,87).bezierCurveTo(72,87,72,61,49,61).closePath();
  const lower=new T.Path();
  lower.moveTo(36,48).lineTo(51,48)
    .bezierCurveTo(77,48,77,14,51,14).lineTo(44,14)
    .quadraticCurveTo(36,14,36,22).closePath();
  B.holes.push(upper,lower);
  const K=new T.Shape();
  K.moveTo(0,0).lineTo(51,0).lineTo(51,11)
    .quadraticCurveTo(37,11,37,21).lineTo(37,39)
    .lineTo(49,49).lineTo(67,20)
    .quadraticCurveTo(73,11,57,11).lineTo(57,0)
    .lineTo(109,0).lineTo(109,11).quadraticCurveTo(99,11,93,20)
    .lineTo(66,66).lineTo(83,82).quadraticCurveTo(91,90,102,90)
    .lineTo(102,100).lineTo(52,100).lineTo(52,89)
    .quadraticCurveTo(69,89,61,81).lineTo(37,57).lineTo(37,79)
    .quadraticCurveTo(37,89,49,89).lineTo(49,100).lineTo(0,100)
    .lineTo(0,89).quadraticCurveTo(13,89,13,79).lineTo(13,21)
    .quadraticCurveTo(13,11,0,11).closePath();
  // The heart leans left. Its lower point rests on the upright stem of K.
  const heart=new T.Shape();
  heart.moveTo(26,0)
    .bezierCurveTo(12,10,-16,13,-40,24)
    .bezierCurveTo(-61,34,-65,54,-50,69)
    .bezierCurveTo(-41,79,-29,85,-16,78)
    .bezierCurveTo(-12,98,11,110,29,100)
    .bezierCurveTo(49,90,49,71,42,53)
    .bezierCurveTo(35,35,28,20,26,0).closePath();
  const parts=[];
  for(const [shape,x,y,depth,paint] of [
    [B,-107,36,32,LIGHT],[K,-10,36,32,LIGHT],
    [I,-107,137,32,LIGHT],[heart,-10,137,31.9,RED]
  ]){
    const geo=new T.ExtrudeGeometry(shape,{depth,curveSegments:12,steps:1,
      bevelThickness:.46,bevelSize:.42,bevelSegments:2});
    geo.translate(x,y,-depth/2);geo.scale(.01,.01,.01);
    const p=geo.attributes.position, normal=geo.attributes.normal;
    const c=new T.Color(paint),colors=[];
    for(let k=0;k<p.count;k++){
      const height=p.getY(k)-y*.01;
      const tint=(.73+.27*Math.min(1,Math.abs(normal.getZ(k))))*
        (1-.39*Math.exp(-Math.max(0,height)*15));
      colors.push(c.r*tint,c.g*tint,c.b*tint);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    parts.push(geo);
  }
  const enamel=new T.MeshPhongMaterial({vertexColors:true,shininess:46,specular:0x776059});
  const glow={value:0};
  enamel.onBeforeCompile=s=>{
    s.uniforms.plinthLight=glow;
    s.vertexShader='varying vec3 letterPos;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      letterPos=position;
    `);
    s.fragmentShader='uniform float plinthLight; varying vec3 letterPos;\n'+s.fragmentShader
      .replace('#include <opaque_fragment>',`
        float h=letterPos.y;
        float foot=exp(-max(.0,h-.358)*71.);
        float join=exp(-abs(h-1.365)*58.);
        float grit=fract(sin(dot(floor(letterPos.xy*208.),vec2(1.618,3.725)))*1471.47);
        float streak=fract(sin(floor(letterPos.x*90.))*141.323);
        outgoingLight*=1.-(.27+.38*grit+.22*streak)*(foot+.49*join)-.026*grit;
        outgoingLight+=plinthLight*diffuseColor.rgb*vec3(1.,.87,.70)*(.81-.16*h);
        #include <opaque_fragment>
      `);
  };
  const letters=new T.Mesh(mergeGeometries(parts),enamel);
  letters.castShadow=letters.receiveShadow=true;letters.name='I ♥ BK';group.add(letters);
  return glow;
}

// One vertex-coloured static mesh for the low plinth, castors and hardware.
function details(group){
  const parts=[];
  function add(geo,x,y,z,c,rx=0,ry=0,rz=0){
    if(geo.index)geo=geo.toNonIndexed();
    geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z);
    geo.deleteAttribute('uv');
    const color=new T.Color(c),n=geo.attributes.position.count,data=new Float32Array(n*3);
    for(let i=0;i<n;i++)color.toArray(data,i*3);
    geo.setAttribute('color',new T.BufferAttribute(data,3));parts.push(geo);
  }
  const box=(x,y,z,w,h,d,c,rx,ry,rz)=>add(new T.BoxGeometry(w,h,d),x,y,z,c,rx,ry,rz);
  const tube=(x,y,z,r,h,c,rx,ry,rz)=>add(new T.CylinderGeometry(r,r,h,14),x,y,z,c,rx,ry,rz);
  function finish(name){
    const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshPhongMaterial({vertexColors:true,shininess:23,specular:0x2f2e2a}));
    mesh.castShadow=mesh.receiveShadow=true;mesh.name=name;group.add(mesh);
  }
  return {add,box,tube,finish};
}

function plinth(group){
  const {box,tube,finish}=details(group);
  box(0,.211,0,2.33,.27,.747,INK);
  box(0,.35,0,2.338,.012,.756,0x373440);
  box(0,.079,0,2.314,.01,.73,0x13151a);
  box(-.821,1.366,0,.499,.004,.317,0xb8b8ab);
  for(const sign of [-1,1]){
    for(const x of [-1.014,1.014]){
      const z=sign*.244;
      tube(x,.049,z,.048,.044,0x23222a,PI/2);
      tube(x,.049,z,.021,.051,0x948374,PI/2);
      box(x,.071,z,.043,.043,.055,0x5d5b55);
    }
    for(const x of [-.898,-.094,.876]){
      tube(x,.278,sign*.374,.026,.004,0x484447,PI/2);
      tube(x,.278,sign*.377,.022,.003,0x100f15,PI/2);
      tube(x,.275,sign*.38,.007,.002,0x7b725f,PI/2);
    }
    for(const x of [-1.12,1.12])for(const h of [.112,.319])
      tube(x,h,sign*.375,.005,.007,0x616265,PI/2);
  }
  finish('C1 · Bệ lưu động');
}

// White garden urns with layered leaves, marigolds and scarlet flowers.
function garden(vases){
  const {add,tube,finish}=details(vases);
  const profile=[[0,0],[.19,0],[.19,.041],[.173,.062],[.184,.084],
    [.15,.106],[.102,.166],[.093,.396],[.127,.444],[.113,.47],
    [.213,.512],[.299,.584],[.351,.672],[.354,.719],[.38,.724],
    [.381,.754],[.346,.765],[.34,.716],[0,.717]];
  add(new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),24),0,0,0,0xf1eee3);
  for(const [r,y,h,c] of [[.102,.296,.015,0xada992],[.114,.403,.012,0xcfb484],[.34,.743,.012,0x46321e]])
    tube(0,y,0,r,h,c);
  finish('C1 · Chậu hoa');
}

// Curved petals are folded along their midrib so they catch the light from
// either side of the square. No billboards: their silhouette holds at eye level.
function blossoms(container,seed,small=false){
  const random=()=>((seed=(seed*16807)%2147483647)/2147483647);
  const points=[],colors=[],indices=[],colour=new T.Color();
  const n=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3();
  const Y=new T.Vector3(0,1,0),P=new T.Vector3();
  function petal(base,length,angle,tint,lift,fat){
    const start=points.length/3;
    const c=cos(angle),s=sin(angle);
    colour.set(tint);
    for(const [u,v,h,shade] of [[0,0,0,.57],[.63,-fat,.19,.85],[1,0,lift,1.13],[.63,fat,.19,.97],[.52,0,.09,.88]]){
      P.copy(base).addScaledVector(side,(c*u-s*v)*length)
        .addScaledVector(up,(s*u+c*v)*length).addScaledVector(n,h*length);
      points.push(P.x,P.y,P.z);
      colors.push(colour.r*shade,colour.g*shade,colour.b*shade);
    }
    for(let i=0;i<4;i++)indices.push(start+i,start+(i+1)%4,start+4);
  }
  const green=[0x536c26,0x344c29,0x729038,0x324722,0x507039];
  const gold=[0xffda31,0xf68a19,0xffb719],pink=[0xff5a63,0xeb2c32,0xb32236];
  const center=new T.Vector3();
  const leaves=small?36:93,count=small?24:58;
  for(let j=0;j<leaves+count;j++){
    const a=j*2.39996,b=j<leaves?random():Math.sqrt((j-leaves+.31)/count);
    const h=Math.sqrt(1-b*b);
    n.set(b*cos(a),h+.068,b*sin(a)).normalize();
    side.crossVectors(Y,n).normalize();up.crossVectors(n,side);
    center.set(.35*b*cos(a),.761+h*.199,.35*b*sin(a));
    if(j<leaves){
      petal(center,.055+random()*.108,random()*TAU,green[j%5],random()*.52-.05,.265);
    }else{
      center.addScaledVector(n,.052+random()*.059);
      const r=(small?.07:.045)+random()*.024, palette=j%4===0?pink:gold;
      const tint=palette[Math.floor(random()*3)];
      const petals=small?5:8;
      for(let k=0;k<petals;k++)petal(center,r,TAU*k/petals,tint,.21+random()*.28,.365);
      for(let k=0;k<3;k++)petal(center,r*.48,k*TAU/3,j%4?0xea8011:0xffb720,.85,.62);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const flowers=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  flowers.name='C1 · Hoa cúc';flowers.receiveShadow=true;
  const bunch=new T.Group();
  const core=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:0x3c5520}));
  core.scale.set(.348,.218,.348);core.position.y=.756;
  bunch.add(core,flowers);
  if(container)container.add(bunch);
  return bunch;
}

function repeat(parent,source,placements){
  const pose=new T.Object3D();
  source.updateMatrixWorld(true);
  source.traverse(part=>{
    if(!part.isMesh)return;
    const mesh=new T.InstancedMesh(part.geometry,part.material,placements.length);
    mesh.name=part.name;mesh.castShadow=part.castShadow;mesh.receiveShadow=part.receiveShadow;
    placements.forEach(([x,y,z,yaw,scale=1],i)=>{
      pose.position.set(x,y,z);pose.rotation.y=yaw;pose.scale.setScalar(scale);
      pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix.multiply(part.matrixWorld));
    });
    parent.add(mesh);
  });
}

function pennant(){
  const ctx=canvas(512,1024);
  const red=ctx.createLinearGradient(0,0,0,1024);
  red.addColorStop(0,'#741624');red.addColorStop(.46,'#bd2037');red.addColorStop(1,'#921b2a');
  ctx.fillStyle=red;ctx.fillRect(0,0,512,1024);
  ctx.lineWidth=4;ctx.strokeStyle='#ffce78';ctx.strokeRect(19,20,474,984);
  ctx.textBaseline='middle';ctx.textAlign='center';
  function print(text,y,font,fill='#fffaf2'){
    ctx.font=font;ctx.fillStyle=fill;ctx.fillText(text,256,y,426);
  }
  print('ĐẠI HỌC',94,'bold 36px Arial');
  print('BÁCH KHOA HÀ NỘI',138,'bold 36px Arial');
  ctx.beginPath();ctx.moveTo(92,200);ctx.lineTo(420,200);ctx.stroke();
  ctx.fillStyle='#ffdf8f';
  ctx.beginPath();ctx.moveTo(100,367);ctx.lineTo(256,298);ctx.lineTo(412,367);
  ctx.lineTo(256,434);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(159,409);ctx.lineTo(256,452);ctx.lineTo(353,409);
  ctx.lineTo(353,470);ctx.quadraticCurveTo(256,523,159,470);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(393,375);ctx.lineTo(393,461);ctx.lineWidth=8;ctx.stroke();
  ctx.fillRect(384,457,18,41);
  print('LỄ',610,'bold 101px Georgia','#ffdd85');
  print('TỐT NGHIỆP',726,'bold 88px Arial','#ffdd85');
  ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(92,834);ctx.lineTo(420,834);ctx.stroke();
  print('HUST',919,'bold 57px Arial');
  const cloth=new T.MeshPhongMaterial({map:texture(ctx),side:T.DoubleSide,shininess:3});
  const time={value:0};
  cloth.onBeforeCompile=s=>{
    s.uniforms.clothTime=time;
    s.vertexShader='uniform float clothTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float edge=1.-uv.y;
      float sway=.025*sin(8.*uv.y+clothTime*2.31)+.052*cos(clothTime*1.51);
      transformed.z+=edge*(sway+.024*cos(uv.x*11.+clothTime));
      transformed.x+=edge*.041*sin(3.4*uv.y+clothTime*1.7);
    `);
  };
  const flag=new T.Mesh(new T.PlaneGeometry(.93,1.86,13,24),cloth);
  flag.castShadow=flag.receiveShadow=true;
  return {flag,time};
}

export function memories(scene){
  const fixed=new T.Group(),plaque=new T.Group(),ceremony=new T.Group();
  fixed.name='Quảng trường C1 · Điểm lưu niệm';
  ceremony.name='C1 · Lễ tốt nghiệp';ceremony.visible=false;
  scene.add(fixed);fixed.add(plaque,ceremony);
  plaque.rotation.y=PI;plaque.position.set(X,.1,Z);
  const glow=sculpture(plaque);
  plinth(plaque);
  const obstacles=[[X,Z,2.34,.754]];
  const vases=new T.Group();garden(vases);
  blossoms(vases,54973);
  const flowers=blossoms(null,93484,true);
  const urnLocations=[],bouquetLocations=[];
  const {flag,time}=pennant(),stand=details(ceremony);
  for(const side of [-1,1]){
    const x=11+side*6.25;
    for(const z of [-259.43,-267.67]){
      urnLocations.push([x,.1,z,(x+z)*7]);obstacles.push([x,z,.71,.71]);
    }
    const z=-259.18;
    stand.tube(x,.136,z,.163,.072,0x37323a);
    stand.tube(x,1.739,z,.028,3.15,0xaa8355);
    stand.tube(x,3.31,z-.108,.023,1.11,0xb99565,0,0,PI/2);
    stand.tube(x,3.31,z-.05,.026,.113,0xb99565,PI/2);
    stand.tube(x,3.367,z,.049,.107,0xd4aa63);
    const banner=flag.clone();
    banner.rotation.y=PI;banner.position.set(x,2.373,z-.148);ceremony.add(banner);
  }
  repeat(fixed,vases,urnLocations);
  stand.finish('C1 · Giá treo cờ lễ');
  const seasonal=new T.Group();seasonal.position.copy(plaque.position);seasonal.rotation.y=PI;
  ceremony.add(seasonal);
  const base=details(seasonal);
  for(const side of [-1,1]){
    const x=side*.926;
    base.box(x,.069,.389,.455,.13,.166,0x802639);
    base.box(x,.132,.389,.469,.029,.181,0xf7ce80);
    for(const k of [-1,1])bouquetLocations.push([x+k*.117,-.133,.399,x*9+k,.319]);
  }
  repeat(seasonal,flowers,bouquetLocations);
  base.finish('C1 · Lẵng hoa');
  return {spot:[8.1,-265.68,8.13,Z,.138],obstacles,update(t,night,camera,graduationActive=false){
    const p=camera?.position;
    const dist=p?(p.x-11)**2+(p.z+262)**2+p.y**2:0;
    fixed.visible=dist<165**2;
    seasonal.visible=dist<47**2;
    ceremony.visible=!!graduationActive;
    time.value=t;
    glow.value=.032+.72*night;
  }};
}
