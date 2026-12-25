import * as T from 'three';
import {canvas, texture} from './kit.js';
import {graduation} from './ceremony.js';

// Local origin: the cross aisle of C2. Positive x points to the open east
// entrance. The room arrangement is estimated from event and handover photos.
const X = -71.9, Y = 1.02, Z = -155;
const rows = [...Array.from({length:9}, (_,i) => -9.02+i*.91),
              ...Array.from({length:19}, (_,i) => 1.74+i*.91)];
const banks = [[-7.94,8],[0,14],[7.94,8]];
const riser = .069;
const rise = z => Math.max(0, Math.min(19, Math.floor((z-1.285)/.91)+1)) * riser;
const level = z => T.MathUtils.clamp((z-1.285)/.91+.5, 0, 19) * riser;
const copper = '#bd7742', brass = '#e5a54c', oak = '#a96637';
const bone = '#ede8de', charcoal = '#323033', bronze = '#56321f';

function auditoriumMap(x,z) {
  x -= X; z -= Z;
  const a = Math.abs(x), b = Math.abs(z);
  if (x>21.31 || x< -16.78 || b>36.6) return null;
  if (x>18.4 && b>13.72) return null;
  if (x>16.42) {
    for(const u of [4.16,8.32,12.48]) {
      if((Math.abs(x-20.23)<.44 || Math.abs(x-18.17)<.44) && Math.abs(b-u)<.45) return false;
    }
    if (b>12.78 && x>18.4) return false;
    if (b>2.84 && x<17.09) return false;
    return Y - .92 * T.MathUtils.clamp((x-18.91)/2.37, 0, 1);
  }
  // Lobby, including the open door leaves and corridor benches.
  if (x>11.47) {
    if(z< -21.1 || z>32.74 || (b>2.66 && b<3.36 && x>15.4)) return false;
    if(x>15.38 && b>2.85) return false;
    if(x<12.32 && b>3.25 && b<6.29) return false;
    if(x<13.08 && (Math.abs(b-6.55)<.61 || Math.abs(b-17.86)<.61))return false;
    if(z>31.33 && (x<13.14 || x>14.79))return false;
    if(x<12.18 && (Math.abs(z-27.42)>1.23 && b>1.27)) return false;
    if(x<12.94 && ((b>1.28&&b<1.91)||Math.abs(Math.abs(z-27.42)-1.45)<.35)) return false;
    return Y;
  }
  // Conference room behind the auditorium.
  if (z>21.35) {
    if(z<21.82 || z>32.72 || x< -9.91 || (x>11.12&&Math.abs(z-27.42)>1.17))return false;
    if(Math.abs(z-27.42)<2.62 && x> -6.18 && x<7.37)return false;
    return Y;
  }
  if (z>20.98 || x< -11.18 || (x>11.09 && b>1.29)) return false;
  // A pair of side stairs lets a visitor climb onto the stage.
  if (z< -12.85) {
    if(a>7.68 || z< -18.24 || (x>5.37&&x<6.84&&Math.abs(z+15.3)<.8)) return false;
    return Y+1.02;
  }
  if (z< -11.05 && Math.abs(a-5.18)<1.18)
    return Y+1.02*T.MathUtils.clamp((-z-11.05)/1.8, 0, 1);
  if(z< -12.54 || (z> -10.54&&z< -9.54&&a<9.73&&Math.abs(a-4.98)>.96))return false;
  if (z> -9.51 && z<19.03 && b>1.24 && (a<4.24 || (a>5.42&&a<10.45))) return false;
  return Y+level(z);
}

// Baked ambient light is kept independent of the outdoor sun. All surfaces
// still react to the moving viewer light and the scene's screen-space AO.
function indoorMaterial(map, gloss=10) {
  const m = new T.MeshPhongMaterial({map,shininess:gloss,specular:0x2e2623});
  m.onBeforeCompile = shader => {
    const fields='varying vec3 roomP, roomN;\n';
    shader.vertexShader = fields + shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      roomP = (instanceMatrix * vec4(transformed,1.)).xyz;
      roomN = normalize(mat3(instanceMatrix)*normal);
    `);
    shader.fragmentShader = fields + shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p = roomP;
      vec2 cell = mod(p.xz + vec2(1.45,1.35),vec2(2.9,2.7))-vec2(1.45,1.35);
      float pool = exp(-dot(cell,cell)*.9);
      float side = .10*roomN.x - .06*roomN.z;
      float top = .26*roomN.y;
      float ao = .78 + .22 * smoothstep(0., .7, p.y);
      float bounce = .61 + side + top + .075*pool + .10*smoothstep(3.,7.,p.y);
      if(p.z < -12.4){
        float spots = exp(-pow(abs(mod(p.x+1.55,3.1)-1.55)/.78,2.));
        bounce += .12 + .31*exp(-pow(abs(p.x-1.25)/4.,2.)) + .47*spots*smoothstep(1.,7.,p.y);
      }
      if(p.z > -9.5 && p.z < 19.2 && abs(p.x)<10.3) {
        float row = clamp(p.z - .92,0.,18.5)*.075;
        float gap = min(abs(abs(p.x)-4.91), abs(abs(p.x)-11.4));
        if(gap > .75 && p.y < 1.08 + row)
          bounce *= .59 + .43*smoothstep(.24,.98,p.y-row);
      }
      if(p.x>11.3 || p.z>21.4) bounce += .19;
      vec3 indirect = diffuseColor.rgb * vec3(1.03,.96,.87) * bounce * ao;
      outgoingLight = indirect + .39*outgoingLight;
      #include <opaque_fragment>
    `);
  };
  return m;
}

function createTextures() {
  let seed=244;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const timber=canvas(256,512);
  timber.fillStyle='#e1c19d';timber.fillRect(0,0,256,512);
  for(let i=0;i<850;i++){
    const x=rnd()*256;
    timber.strokeStyle=i%2?'rgba(255,252,232,.14)':'rgba(79,43,25,.12)';
    timber.lineWidth=.2+rnd()*1.15;
    timber.beginPath();timber.moveTo(x,0);
    timber.bezierCurveTo(x+5,158,x-9,240,x+rnd()*4,512);timber.stroke();
  }
  const curtain=canvas(256,256);
  for(let i=0;i<256;i++){
    const u=i*Math.PI/128;
    const value=Math.round(189+48*Math.cos(9*u+.52*Math.sin(u*3))+17*Math.sin(18*u));
    curtain.fillStyle='rgb('+[value,value,value].join(',')+')';curtain.fillRect(i,0,1,256);
  }
  const tile=canvas(512);
  tile.fillStyle='#aca9a1';tile.fillRect(0,0,512,512);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const value=209+Math.floor(rnd()*23);
    tile.fillStyle='rgb('+[value+2,value,value-4].join(',')+')';
    tile.fillRect(i*64,j*64,63,63);
  }
  const floor=texture(tile);floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(5,3);
  const lobby=floor.clone();lobby.repeat.set(1,11);
  const flower=canvas(128);
  flower.translate(64,64);
  for(let ring=0;ring<3;ring++)for(let i=0;i<12;i++){
    flower.rotate(Math.PI/6+.004);
    const petal=flower.createLinearGradient(0,0,0,60);
    petal.addColorStop(0,'#7a3e10');petal.addColorStop(.56-ring*.095,'#f4e3bc');petal.addColorStop(1,'#fff');
    flower.fillStyle=petal;
    flower.beginPath();flower.ellipse(0,32-7*ring,9,29-6*ring,0,0,2*Math.PI);flower.fill();
  }
  flower.fillStyle='#f5af19';flower.beginPath();flower.arc(0,0,13,0,Math.PI*2);flower.fill();
  return {wood:indoorMaterial(texture(timber),23),cloth:indoorMaterial(texture(curtain),2),
    stone:indoorMaterial(floor,49),lobby:indoorMaterial(lobby,49),plain:indoorMaterial(null),
    flower:new T.MeshBasicMaterial({map:texture(flower),alphaTest:.37,side:T.DoubleSide}),
    glass:new T.MeshPhongMaterial({transparent:true,opacity:.24,depthWrite:false,shininess:75,specular:0x7c99a6}),
    white:new T.MeshBasicMaterial({color:new T.Color(2.35,2.28,2.12)})};
}

// Rounded top corners on the thin red upholstered backs, flat lower edge.
function seatModel(){
  const s=new T.Shape();
  s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(.5,.37);
  s.quadraticCurveTo(.5,.5,.37,.5);s.lineTo(-.37,.5);
  s.quadraticCurveTo(-.5,.5,-.5,.37);s.closePath();
  const model=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:3});
  model.translate(0,0,-.5);
  return model;
}

export function buildC2Interior(scene) {
  const room=new T.Group();
  room.name='C2 · Hội trường và phòng hội thảo';room.position.set(X,Y,Z);scene.add(room);
  const materials=createTextures(),people=[],seats=[],batches=new Map(),dummy=new T.Object3D();
  const shapes={cube:new T.BoxGeometry(),seat:seatModel(),bloom:new T.PlaneGeometry(),
    disk:new T.CylinderGeometry(.5,.5,1,12),leaf:new T.IcosahedronGeometry(.5,0)};
  function part(shape,x,y,z,w,h,d,c,mat='plain',pitch=0,yaw=0,roll=0){
    const key=shape+mat;
    if(!batches.has(key))batches.set(key,{geo:shapes[shape],material:materials[mat],list:[]});
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(pitch,yaw,roll);
    dummy.updateMatrix();batches.get(key).list.push([dummy.matrix.clone(),c]);
  }
  const box=(...args)=>part('cube',...args);
  const disk=(x,y,z,w,h,c,mat='plain')=>part('disk',x,y,z,w,h,w,c,mat);
  function plaque(x,y,z,w,h,angle,map){
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    m.position.set(x,y,z);m.rotation.y=angle;room.add(m);
    return m;
  }
  function label(x,y,z,w,h,a,txt,bg,fg='#fff9e7',font='bold 80px Arial'){
    const ctx=canvas(Math.round(128*w/h),128);
    ctx.fillStyle=bg;ctx.fillRect(0,0,ctx.canvas.width,128);
    ctx.fillStyle=fg;ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(txt,ctx.canvas.width*.5,70,ctx.canvas.width*.95);
    return plaque(x,y,z,w,h,a,texture(ctx));
  }
  function bouquet(x,y,z,s=1){
    disk(x,y+.09*s,z,.21*s,.18*s,'#85533a');
    for(let i=0;i<14;i++){
      const a=2.4*i+x;
      part('leaf',x+.107*s*Math.sin(a),y+s*(.17+.005*i),z+.107*s*Math.cos(a),
        .085*s,.12*s,.32*s,i%2?'#507132':'#6d833b','plain',-1.1+i*.096,a);
    }
    for(let i=0;i<44;i++){
      const a=2.4*i+x*1.26, r=s*(.238*Math.sqrt(1-i/44)),size=(.097+.024*Math.cos(i*.47))*s;
      part('bloom',x+r*Math.sin(a),y+s*(.191+.0034*i),z+r*Math.cos(a),
        size,size,1,['#fff8da','#ffe55d','#ff9214','#ffdf40','#fffdf3','#f25e12'][i%6],
        'flower',-1.14,.44*Math.sin(a),a);
    }
  }
  function plant(x,z){
    disk(x,.29,z,.59,.58,'#c1b19c');disk(x,.59,z,.64,.06,bronze);
    for(let k=0;k<19;k++){
      const r=.39*(1-k/21), a=k*2.4;
      part('leaf',x+r*Math.cos(a),.96+k*.044,z+r*Math.sin(a),
        .24,1.18,.16,['#264f26','#49813a','#6b913a'][k%3],'plain',0,-a,-.72+k*.025);
    }
  }
  // Entrance leaves and the white, grey-tiled longitudinal foyer.
  box(14.03,.009,5.8,4.96,.018,54.66,bone,'lobby');
  box(14.02,3.78,5.8,5.4,.14,54.66,bone);
  for(const s of [-1,1]){
    box(14.01,1.88,s<0?-21.4:33.02,5.1,3.83,.22,bone);
    box(16.66,1.81,s*27.56,.17,3.63,13.30,'#dfdfdd');
    box(16.69,1.81,s*12.55,.065,3.63,16.65,'#8aafc0','glass');
    box(16.55,.33,s*12.55,.28,.65,16.67,'#efeeeb');
    box(16.47,.66,s*12.55,.37,.065,16.67,'#d6d1cc');
    box(16.66,1.81,s*3.68,.16,3.63,1.02,bone);
    for(const d of [3.1,1.78]){
      box(16.7,1.75,s*d,.16,3.55,.095,'#a0acad');
    }
    box(16.68,1.44,s*2.42,.06,2.88,1.2,'#6c898f','glass');
    box(16.64,3.12,s*1.56,.07,.68,3.09,'#90a6aa','glass');
    box(16.71,2.78,s*1.56,.18,.11,3.13,'#c7ccca');
    box(16.75,1.39,s*2.3,.16,.073,1.26,bone);
    box(16.65,.21,s*2.37,.16,.44,1.28,'#c2c7c8');
    box(16.88,1.21,s*1.91,.11,.54,.047,bronze);
    box(11.75,1.73,s*1.52,.36,3.54,.19,oak,'wood');
    box(12.26,1.64,s*1.65,1.11,3.27,.09,'#5d3928','wood');
    box(12.52,1.25,s*1.59,.09,.54,.07,brass);
    for(const z of [4.4,5.38]){
      box(12.13,.47,s*z,.67,.11,.95,oak,'wood');
      box(11.91,.84,s*z,.09,.69,.95,copper,'wood');
      for(const dz of [-.34,.34])box(12.11,.23,s*z+dz,.57,.42,.065,bronze);
    }
    plant(12.13,s*6.55);
    plant(12.48,s*17.86);
  }
  for(let i=-5;i<=7;i++){
    const z=i*4.18;
    box(14.06,.023,z,4.94,.008,.51,'#969a97');
    if(i!==0)box(14.04,3.58,z,4.98,.31,.29,'#d5d2cd');
    disk(14,3.69,z+1.82,.32,.06,'#fbf9f4','white');
    if(i!==0)box(16.47,1.86,z,.22,3.71,.3,bone);
    if(Math.abs(z+2.09)>3.5 && Math.abs(z+2.09)<20.9){
      box(16.48,1.4,z+2.09,.2,.081,4.06,'#c2cacc');
      box(16.52,1.92,z+2.09,.14,3.62,.09,'#c2cacc');
    }
  }
  label(13.89,2.43,32.886,3.36,.79,Math.PI,'HỘI THẢO C2','#793326','#ffd785');
  plant(12.47,31.91);plant(15.42,31.91);
  label(13.88,2.25,-21.266,3.18,.73,0,'ĐẠI HỌC BÁCH KHOA HÀ NỘI','#a21e30','#fff2e4','bold 49px Arial');
  box(11.75,3.51,0,.39,.49,3.16,bronze);
  label(11.96,3.52,0,2.92,.44,Math.PI/2,'HỘI TRƯỜNG C2','#853225');
  box(13.95,3.14,9.8,1.63,.35,.1,'#3d3027');
  label(13.95,3.14,9.737,1.59,.32,Math.PI,'PHÒNG HỘI THẢO  ↑','#962030');
  for(const x of [13.28,14.62])box(x,3.46,9.8,.028,.54,.03,bronze);
  // White tiled apron at stage level and gently rising banks at the rear.
  box(0,.012,-5.81,23.59,.024,14.2,'#d9d4ca','stone');
  for(let j=0;j<19;j++){
    const y=(j+1)*riser,z=1.74+j*.91;
    box(0,y*.5,z,23.45,y,.91,j%2?'#baafa0':'#c6b9ab');
    for(const x of [-10.84,-4.88,4.88,10.84]){
      box(x,y+.005,z-.432,1.19,.015,.045,'#f3d6a2');
      box(x,y-.033,z-.455,.38,.026,.022,'#d09b4c','white');
    }
  }
  box(0,19*riser*.5,19.97,23.45,19*riser,2.80,'#c3b5a8');
  const occupied=new Set([5,6,30,55,76,79,107,118,130,131,153,187,201,253,254,299,314,401,429,475]);
  // Individual plate numbers on the backs, packed into one texture and one mesh.
  const tags=canvas(1536,896), positions=[],uv=[],indices=[];
  tags.fillStyle='#354359';tags.fillRect(0,0,1536,896);
  tags.fillStyle='#eee2bc';tags.textAlign='center';tags.font='bold 18px Arial';
  function seatPlate(x,y,z,index){
    const row=Math.floor(index/30),col=index%30;
    tags.fillText((row<26?String.fromCharCode(65+row):String(row+1))+'-'+(col+1),col*51+25,row*32+22,46);
    const start=positions.length/3;
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      positions.push(x-.193+u*.087,y+.912+v*.043,z+.313+v*.006);
      uv.push((col*51+2+u*47)/1536,1-(row*32+29-v*27)/896);
    }
    indices.push(start,start+1,start+2,start,start+2,start+3);
  }
  const audience=[];
  let seatIndex=0;
  for(const z of rows){
    const base=rise(z);
    for(const [center,n] of banks){
      box(center,base+.031,z,n*.58-.18,.042,.34,'#514237');
      box(center,base+.31,z,n*.58-.02,.108,.08,charcoal);
      for(let i=0;i<n;i++){
        const x=center+(i-(n-1)/2)*.58;
        const velvet=['#aa282c','#b13635','#aa2625','#ab3030'][seatIndex%4];
        part('seat',x,base+.704,z+.19,.507,.64,.12,velvet,'plain',.131);
        part('seat',x,base+.69,z+.258,.503,.636,.037,'#975733','wood',.131);
        seatPlate(x,base,z,seatIndex);
        box(x,base+.454,z-.052,.508,.119,.471,velvet);
        box(x,base+.29,z+.04,.116,.53,.195,charcoal);
        box(x+.284,base+.524,z,.064,.285,.39,'#794126','wood');
        box(x+.284,base+.674,z,.063,.058,.415,'#db984e','wood');
        if(i===0)box(x-.286,base+.54,z,.061,.302,.408,'#d09956','wood');
        if(occupied.has(seatIndex))people.push({x:X+x,y:Y+base,z:Z+z-.05,yaw:Math.PI,seated:true,study:false,seatHeight:.513});
        else if(i===0 || i===n-1)seats.push({x:X+x,y:Y+base,z:Z+z-.05,yaw:Math.PI});
        else audience.push([x,base,z-.05]);
        seatIndex++;
      }
    }
  }
  const plaques=new T.BufferGeometry();
  plaques.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  plaques.setAttribute('uv',new T.Float32BufferAttribute(uv,2));plaques.setIndex(indices);
  room.add(new T.Mesh(plaques,new T.MeshBasicMaterial({map:texture(tags)})));
  // Front desks have inset panels facing the stage.
  for(const x of [-7.86,-2.08,2.08,7.86]){
    box(x,.39,-10.02,3.59,.76,.68,copper,'wood');
    box(x,.806,-10.02,3.68,.09,.76,'#d99d5f','wood');
    box(x,.4,-10.374,3.29,.55,.034,bronze);
    box(x,.4,-10.398,3.24,.5,.028,copper,'wood');
    bouquet(x,.86,-10.12,.95);
    for(const dx of [-1.3,.82]){
      box(x+dx,.86,-9.91,.27,.018,.23,bone);
      disk(x+dx+.25,.956,-10.05,.068,.22,'#9ec5d7');
      disk(x+dx+.25,1.08,-10.05,.05,.026,'#367aa1');
    }
  }
  // Side galleries, curtains and wall-mounted speakers.
  for(const s of [-1,1]){
    const side=s*11.75;
    if(s<0)box(side,2.1,0,.26,4.2,42.8,bone);
    for(const d of [-1,1]){
      if(s>0)box(side,2.1,d*11.47,.26,4.2,19.94,bone);
      box(side,6.49,d*10.64,.26,4.66,21.28,bone);
    }
    box(s*10.92,4.49,4.08,1.59,.27,34.66,bone);
    box(s*10.27,4.94,4.08,.098,.65,34.66,'#c18c5c','wood');
    box(s*10.27,5.48,4.08,.083,.075,34.66,'#8a6449');
    for(let i=0;i<50;i++) box(s*10.26,5.38,-12.95+i*.69,.024,.22,.026,bronze);
    for(let j=0;j<8;j++){
      const z=-10.97+j*4.31;
      if (s===1 && j===3) {
        box(s*11.55,6.49,z-2.12,.47,4.29,.37,'#c89962','wood');
      } else {
        box(s*11.55,4.33,z-2.12,.47,8.62,.37,'#c89962','wood');
        box(s*11.23,3.65,z-2.12,.19,.88,.23,charcoal);
      }
      box(s*10.86,4.33,z,.62,.052,1.17,'#f9f7f5','white');
      for(const d of [-1,1]){
        // The upper register has continuous pleated curtains.
        box(s*11.38,6.66,z+d*1.04,.26,3.88,2.09,'#ebd8b5','cloth');
      }
      if(s===1 && Math.abs(z)<2.51)continue;
      box(s*11.535,1.94,z,.157,3.37,3.84,'#394d56');
      box(s*11.39,1.93,z,.14,3.42,.088,'#a7adb2');
      box(s*11.38,3.31,z,.14,.08,3.92,'#a7adb2');
      for(const d of [-1,1]){
        box(s*11.31,2.15,z+d*1.37,.24,4.26,1.26,'#f6dfb3','cloth');
      }
    }
    box(s*11.44,4.33,-17.2,.38,8.65,8.6,'#ba874e','wood');
  }
  // Maple rear wall, double doors, clock synchronised to Hanoi civil time.
  box(0,4.35,21.45,23.64,8.71,.21,bronze);
  for(let i=-6;i<=6;i++)for(let j=0;j<6;j++){
    box(i*1.81,.73+j*1.45,21.31,1.79,1.43,.122,
      (i+j)%2?'#be8653':'#c48e58','wood');
  }
  for(const side of [-1,1]){
    const x=side*4.93;
    box(x,2.89,21.18,2.13,3.16,.17,'#582f23');
    for(const d of [-1,1]){
      box(x+d*.443,2.78,21.07,.861,2.91,.094,'#824629','wood');
      box(x+d*.102,2.49,20.999,.034,.35,.041,brass);
    }
  }
  box(0,4.68,21.15,23.68,.122,.248,'#bc8453','wood');
  const clock=canvas(256);
  clock.fillStyle='#f9f4e2';clock.fillRect(0,0,256,256);
  clock.translate(128,128);
  for(let i=0;i<60;i++){
    clock.fillStyle='#442d26';
    clock.fillRect(-1.5,-117,3,i%5?4:13);clock.rotate(Math.PI/30);
  }
  clock.font='bold 21px Arial';clock.textAlign='center';clock.textBaseline='middle';
  for(let i=1;i<=12;i++)clock.fillText(String(i),90*Math.sin(i*Math.PI/6),-90*Math.cos(i*Math.PI/6));
  part('disk',0,5.39,21.12,1.03,.15,1.03,bronze,'plain',Math.PI/2);
  const clockFace=new T.Mesh(new T.CircleGeometry(.478,42),new T.MeshBasicMaterial({map:texture(clock)}));
  clockFace.position.set(0,5.39,21.03);clockFace.rotation.y=Math.PI;room.add(clockFace);
  const hands=[.236,.349,.39].map((length,j)=>{
    const geo=new T.BoxGeometry(j===2?.008:.023,length,.01);geo.translate(0,length*.42,0);
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:j===2?0xd42113:0x352927}));
    m.position.set(0,0,.018+j*.011);clockFace.add(m);return m;
  });

  // LED panels and the rotating three-blade ceiling fans seen in C2.
  box(0,8.695,0,23.67,.14,42.95,bone);
  for(const s of [-1,1]){
    box(s*10.21,8.62,0,2.88,.12,42.4,'#533c30');
    for(let i=0;i<21;i++)box(s*(8.86+i*.139),8.533,0,.063,.061,42.4,'#936b46','wood');
  }
  const fans=[];
  for(let j=-4;j<=7;j++){
    const z=j*2.67;
    for(let i=-3;i<=3;i++){
      const x=i*2.84;
      box(x,8.596,z,.77,.075,1.25,'#a8a7a1');
      box(x,8.548,z,.69,.035,1.17,'#f4f6ff','white');
      if(i<3){
        for(const k of [-1,1])disk(x+1.49,8.59,z+k*.22,.19,.08,'#fff4ea','white');
      }
      if(j%2===0&&i%2!==0){
        disk(x,8.298,z+1.29,.037,.68,bone);
        disk(x,7.97,z+1.29,.278,.125,'#c5bdb0');
        fans.push([x,z+1.29]);
      }
    }
  }
  const blades=new T.InstancedMesh(shapes.cube,new T.MeshBasicMaterial({color:'#aaa39b'}),fans.length*3);
  blades.instanceMatrix.setUsage(T.DynamicDrawUsage);room.add(blades);
  // A low platform with two flights and a bronze-edged wood proscenium.
  box(0,.518,-17.16,23.62,1.04,8.62,copper,'wood');
  box(0,1.018,-17.07,23.56,.075,8.5,'#ce8d52','wood');
  box(0,.98,-12.83,23.44,.08,.12,brass);
  for(let i=-11;i<=11;i++)box(i,.48,-12.843,.012,.878,.013,bronze);
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const y=.17*(j+1),z=-11.2-.3*j;
      box(s*5.18,y*.5,z,2.43,y,.306,'#973d32','wood');
      box(s*5.18,y-.013,z+.137,2.43,.032,.042,'#d8ad69');
    }
    box(s*9.99,4.26,-13.55,3.44,8.43,.33,'#f4e8d1');
    box(s*8.17,4.19,-13.43,.45,6.32,.78,'#df9c49','wood');
    for(let i=0;i<8;i++)box(s*8.17,1.18+i*.846,-13.01,.48,.019,.08,'#895029');
    for(let j=0;j<6;j++){
      box(s*9.91,5.83+j*.31,-13.075,.76,.29,.64,'#242225','plain',-.21+j*.039);
    }
  }
  box(0,7.53,-13.45,16.81,.59,.8,'#dda054','wood');
  box(0,8.013,-13.47,17,.58,.85,'#ae0412');
  label(0,8.04,-13.026,16.76,.56,0,'ĐẢNG CỘNG SẢN VIỆT NAM QUANG VINH MUÔN NĂM','#af0918','#ffdb55','bold 112px Arial');
  box(0,4.29,-19.62,23.3,8.5,.51,'#161616');
  box(0,7.35,-16.59,16.1,.2,6.35,'#161619');
  // Folded velvet stage returns. Geometry carries the large folds and the
  // material supplies a finer, nonuniform pleat.
  function drape(x,z,w,bottom,h,c){
    const count=Math.ceil(w/.43);
    for(let i=0;i<count;i++){
      const u=x-w/2+w*(i+.5)/count;
      box(u,bottom+h/2,z+(i%2?.048:-.03),w/count+.05,h,.22,c,'cloth',0,i%2?.16:-.16);
    }
  }
  drape(0,-19.1,17.82,1,6.94,'#134230');
  drape(-4.96,-18.67,3.64,1,6.7,'#ea1118');
  for(let i=0;i<3;i++){
    for(const s of [-1,1])drape(s*(7.54-i*.35),-14.13-i*1.52,1.44,1,6.33,'#cb101b');
    drape(0,-14.21-i*1.45,13.87,6.83-i*.13,.58,'#143b30');
  }
  // Brass symbols and ceremonial flowers on the left, lectern on the right.
  const symbols=canvas(768,320);
  symbols.fillStyle='#ffd246'; symbols.textBaseline='middle';symbols.textAlign='center';
  symbols.font='235px "Segoe UI Symbol", Arial';symbols.fillText('☭',201,172);
  symbols.fillText('★',558,172);
  const emblem=new T.Mesh(new T.PlaneGeometry(2.72,1.18),new T.MeshBasicMaterial({map:texture(symbols),alphaTest:.35}));
  emblem.position.set(-4.85,5.79,-18.39);room.add(emblem);
  box(-4.94,1.69,-17.36,.78,1.36,.68,'#7a2c19','wood');
  box(-4.94,2.31,-17.36,.98,.16,.77,brass,'wood');
  bouquet(-4.94,2.41,-17.36,2.17);
  box(6.08,1.57,-15.3,.77,1.12,.48,oak,'wood');
  box(6.08,2.135,-15.3,1.06,.106,.61,'#b77636','wood',-.113);
  box(6.08,1.15,-15.3,.95,.17,.6,bronze,'wood');
  for(const s of [-1,1]){
    box(6.08+s*.24,2.36,-15.35,.019,.4,.024,charcoal,.48);
    box(6.08+s*.24,2.542,-15.27,.057,.06,.15,charcoal,.18);
  }
  bouquet(6.08,2.16,-15.05,1.48);
  // Reusable presentation card. No event date or live broadcast is implied.
  const display=canvas(1600,800),W=display.canvas.width;
  display.fillStyle='#fffaf1';display.fillRect(0,0,W,800);
  display.textAlign='center';display.font='bold 50px Arial';
  display.fillStyle='#414758';display.fillText('ĐẠI HỌC BÁCH KHOA HÀ NỘI',800,142);
  display.fillStyle='#bb1629';display.font='bold 133px Arial';
  display.fillText('HỘI TRƯỜNG C2',800,396);
  display.font='italic 46px Georgia';display.fillStyle='#3e454d';
  display.fillText('Hanoi University of Science and Technology',800,497);
  for(let j=0;j<4;j++){
    display.fillStyle=['#f3ce82','#fbab5e','#cf1a2a','#9c0925'][j];
    display.beginPath();display.moveTo(0,659+j*33);
    display.bezierCurveTo(635,840+j*33,985,390+j*51,1600,649+j*30);
    display.lineTo(1600,800);display.lineTo(0,800);display.fill();
  }
  const screen=texture(display);
  box(1.28,4.09,-18.48,8.59,4.37,.22,charcoal);
  const panel=plaque(1.28,4.09,-18.36,8.4,4.2,0,screen);
  const event=graduation(room,panel,people,audience);

  // C2 meeting room, reached through the same ground-floor corridor. Its
  // proportions and relationship to the main hall are illustrative.
  const middle=27.42;
  box(.8,.015,27.34,22.28,.026,11.68,'#edeae2','stone');
  box(.8,3.89,27.34,22.28,.18,11.68,bone);
  for(let i=0;i<4;i++){
    box(-10.26,1.91,23.02+i*2.89,.21,3.79,2.879,'#ae7955','wood');
  }
  for(let i=0;i<14;i++){
    const x=-9.56+i*1.58;
    box(x,1.87,21.61,1.565,3.74,.16,'#aa7452','wood');
    box(x,1.9,33.14,1.569,3.79,.26,'#b98251','wood');
    box(x,2.22,32.97,1.49,2.68,.074,'#becdc6');
    box(x+.56,1.95,32.74,.56,3.71,.29,'#f6db9e','cloth');
  }
  for(const s of [-1,1]){
    plant(-9.46,middle+s*4.26);
    box(11.77,1.94,middle+s*3.56,.21,3.88,4.27,'#af7550','wood');
    box(12.21,1.59,middle+s*1.47,1.13,3.18,.096,'#774523','wood');
    box(12.57,1.27,middle+s*1.38,.081,.57,.044,brass);
    for(let j=0;j<2;j++){
      box(.81,3.743,middle+s*(4.67-j*.76),20.99-j*1.26,.10,.19,'#5e4130');
      box(.81,3.672,middle+s*(4.67-j*.76),20.99-j*1.26,.044,.085,'#ffd393','white');
    }
    for(let j=0;j<8;j++)disk(-8.22+j*2.48,3.72,middle+s*3.26,.215,.15,'#fff7ed','white');
    for(const x of [-5.68,.75,7.21]){
      box(x,3.71,middle+s*1.3,4.42,.21,.31,'#e7f4fe','white');
    }
    // Conference desks, leather high-back seats and microphones.
    box(.57,.83,middle+s*.916,11.68,.105,1.24,'#73351f','wood');
    box(.57,.42,middle+s*.37,11.47,.83,.094,'#703f32','wood');
    for(let i=0;i<10;i++){
      const x=-4.62+i*1.153;
      box(x,.432,middle+s*.97,.093,.84,1.16,bronze,'wood');
      box(x,.913,middle+s*1.27,.39,.033,.41,bone);
      box(x+.146,.934,middle+s*1.27,.012,.014,.17,'#392e23');
      box(x+.146,.935,middle+s*1.37,.013,.016,.033,brass);
      for(let j=0;j<4;j++)box(x-.025,.931,middle+s*(1.16+j*.036),.24,.002,.005,'#736760');
      box(x,.93,middle+s*.66,.20,.085,.146,'#222225');
      box(x,1.144,middle+s*.74,.018,.46,.018,charcoal,s*.345);
      box(x,1.37,middle+s*.858,.043,.053,.172,charcoal);
      disk(x+.42,1.011,middle+s*1.24,.088,.256,'#8ea6b2');
      disk(x+.42,1.004,middle+s*1.24,.093,.082,'#cee0e6');
      disk(x+.42,1.039,middle+s*1.24,.094,.009,'#a22733');
      disk(x+.42,1.15,middle+s*1.24,.068,.031,'#f2f9f4');
      const chairZ=middle+s*1.96;
      disk(x,.24,chairZ,.11,.42,charcoal);
      disk(x,.102,chairZ,.15,.10,bronze);
      box(x,.51,chairZ,.61,.17,.58,'#262729');
      part('seat',x,.911,chairZ+s*.3,.67,.86,.14,'#222226','plain',s*.11);
      part('seat',x,1.244,chairZ+s*.277,.651,.222,.15,'#302b2c','plain',s*.11);
      for(const dx of [-.32,.32]){
        box(x+dx,.72,chairZ,.052,.076,.61,oak,'wood');
        box(x+dx,.59,chairZ,.046,.27,.057,bronze);
      }
      for(let d=0;d<5;d++){
        const a=d*Math.PI*.4;
        box(x+.219*Math.sin(a),.133,chairZ+.219*Math.cos(a),.061,.046,.426,bronze,'plain',0,a);
        disk(x+.393*Math.sin(a),.073,chairZ+.393*Math.cos(a),.079,.096,charcoal);
      }
    }
  }
  box(11.77,3.55,middle,.24,.70,3.13,'#b08056','wood');
  label(11.913,3.43,middle,2.62,.38,Math.PI/2,'PHÒNG HỘI THẢO','#922239');
  box(-10.13,2.41,middle,.12,2.49,4.88,charcoal);
  plaque(-10.05,2.41,middle,4.79,2.39,Math.PI/2,screen);
  label(-10.13,2.68,middle+3.69,1.51,.59,Math.PI/2,'HUST','#945333','#ffc764','bold 80px Arial');
  box(.59,.55,middle,11.32,.46,.66,'#533224','wood');
  for(let j=0;j<16;j++)bouquet(-4.83+j*.71,.75,middle,.97);
  label(11.39,3.69,0,1.22,.41,-Math.PI/2,'LỐI RA','#18744e');

  for(const {geo,material,list} of batches.values()){
    const mesh=new T.InstancedMesh(geo,material,list.length);
    const color=new T.Color();
    list.forEach(([matrix,tint],i)=>{
      mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(tint));
    });
    room.add(mesh);
  }
  batches.clear();
  let lastSecond=-1;
  function update(t,night,camera){
    const dx=camera.position.x-X,dz=camera.position.z-Z;
    // Only the entrance is visible from the gardens. Avoid drawing hundreds
    // of seats on distant views of the campus.
    room.visible=dx>-20 && dx<60 && Math.abs(dz)<48 && camera.position.y<17;
    if(!room.visible)return;
    event.draw(camera);
    let index=0;
    for(const [x,z] of fans)for(let arm=0;arm<3;arm++){
      const yaw=t*2.48+arm*2*Math.PI/3+x*.44;
      dummy.position.set(x+.41*Math.sin(yaw),7.964,z+.41*Math.cos(yaw));
      dummy.rotation.set(0,yaw,0);dummy.scale.set(.156,.026,.644);dummy.updateMatrix();
      blades.setMatrixAt(index++,dummy.matrix);
    }
    blades.instanceMatrix.needsUpdate=true;
    const now=Math.floor(Date.now()/1000)+7*3600;
    if(now!==lastSecond){
      for(let i=0;i<3;i++)hands[i].rotation.z=-2*Math.PI*(now%[43200,3600,60][i])/[43200,3600,60][i];
      lastSecond=now;
    }
  }
  return {id:'c2',name:'Hội trường C2',floor:'Tầng 1',
    spawn:[X,Z,X,Z-18.44,.086],people,seats,update,
    eventSpot:[X,Z,X+.9,Z-16.65,.103],
    diplomaSpot:[X+3.6,Z-13.6,X+1.28,Z-18.4,.17],
    ceremony:event.toggle,eventAction:event.action,
    sample(x,z){return event.obstacle(x,z)?false:auditoriumMap(x,z)}};
}
