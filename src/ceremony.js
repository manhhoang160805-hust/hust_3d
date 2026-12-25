import * as T from 'three';
import {canvas,texture} from './kit.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// A reenactment of the C2 ceremony on 9–10 May 2026. Reference for the
// colours, attire and screen layout (no photograph or student names used):
// hust.edu.vn/vi/news/hoat-dong-chung/ngay-tot-nghiep-va-su-khoi-dau-moi-655892.html
const {PI,sin,cos}=Math;
const {lerp,smoothstep:smooth}=T.MathUtils;
const stepY=1.058,standX=3.48,standZ=-15.24;
const majors=['Kỹ thuật Ô tô','Khoa học Máy tính','Kỹ thuật Cơ điện tử'];
const period=10,halfTurn=PI/2;

// Red and amber ribbons frame the screen. Only repaint on the arrival of a
// new graduate, rather than uploading a moving canvas every frame.
function programme(panel){
  const c=canvas(1792,896),map=texture(c);
  const original=panel.material.map;
  let last=null;
  function text(s,y,font,colour,width=1340,x=896){
    c.fillStyle=colour;c.font=font;c.fillText(s,x,y,width);
  }
  function paint(card){
    if(card===last)return;
    last=card;
    if(card===null){panel.material.map=original;return}
    panel.material.map=map;
    const red='#c51c2d',ink='#233755';
    const background=c.createLinearGradient(0,0,0,896);
    background.addColorStop(0,'#fbfdff');background.addColorStop(1,'#dceafa');
    c.fillStyle=background;c.fillRect(0,0,1792,896);
    for(let i=0;i<2;i++){
      c.save();c.translate(896,448);c.rotate(i*PI);
      for(const [w,a,b] of [[392,'#ffaf31','#ffdf68'],[314,'#b40718','#fa533c'],
        [239,'#eaf6ff','#ffffff'],[196,'#de1a22','#ff8341'],[170,'#a7081e','#dd1a26']]){
        const t=c.createLinearGradient(-855,-440,-694,420);
        t.addColorStop(0,a);t.addColorStop(1,b);c.fillStyle=t;
        c.beginPath();c.moveTo(-901,-456);c.lineTo(-929+w,-456);
        c.quadraticCurveTo(-1160+w*.78,42,-502,453);
        c.lineTo(-901,453);c.closePath();c.fill();
      }
      c.strokeStyle='#ffdb82';c.lineWidth=3;c.beginPath();c.moveTo(-684,-456);
      c.bezierCurveTo(-871,-291,-937,74,-778,457);c.stroke();c.restore();
    }
    c.textAlign='center';c.textBaseline='middle';
    text('BỘ GIÁO DỤC VÀ ĐÀO TẠO',74,'34px Arial',ink);
    text('ĐẠI HỌC BÁCH KHOA HÀ NỘI',124,'bold 39px Arial',ink);
    text('HUST',210,'italic 900 60px Arial',red,176,823);
    c.fillStyle='#dfa231';c.fillRect(927,168,3,77);
    text('70',198,'italic 900 66px Georgia',red,123,1001);
    text('1956 – 2026',241,'bold 15px Arial',red,125,1002);
    const opening=card==='opening';
    text(opening?'LỄ TỐT NGHIỆP':'LỄ TRAO BẰNG TỐT NGHIỆP',355,
      opening?'bold 127px "Times New Roman"':'bold 97px "Times New Roman"',red,1218);
    if(opening)text('Graduation Ceremony',492,'italic 68px Georgia',ink);
    const y=opening?602:471;
    text('2026',y,'bold 97px Georgia',red);
    for(const s of [-1,1]){
      c.fillStyle=red;c.fillRect(896+s*210-68,y,136,4);
      c.beginPath();c.arc(896+s*131,y+2,7,0,2*PI);c.fill();
    }
    if(opening)text('Hà Nội, tháng 5 năm 2026',707,'italic 36px Georgia',ink);
    else{
      text('Chúc mừng',592,'italic 57px Georgia',red);
      text(card==='visitor'?'BẠN ĐÃ TỐT NGHIỆP':'TÂN CỬ NHÂN',671,'bold 59px Arial',red);
      text(card==='visitor'?'Hà Nội, tháng 5 năm 2026':'Ngành '+majors[card],
        744,'bold 38px Arial',ink);
    }
    map.needsUpdate=true;
  }
  return paint;
}

function cover(){
  // A commemorative folder, deliberately distinct from an actual credential.
  const c=canvas(448,608);
  const paper=c.createLinearGradient(0,0,448,608);
  paper.addColorStop(0,'#871425');paper.addColorStop(.5,'#b9142f');paper.addColorStop(1,'#800e21');
  c.fillStyle=paper;c.fillRect(0,0,448,608);
  c.strokeStyle='#e7ad58';c.lineWidth=2;
  c.strokeRect(32,25,390,558);c.lineWidth=.9;c.strokeRect(38,31,378,546);
  c.fillStyle='#ffe1a3';c.textAlign='center';
  c.font='bold 17px Arial';c.fillText('ĐẠI HỌC BÁCH KHOA HÀ NỘI',226,91);
  c.font='italic 900 49px Arial';c.fillText('HUST',226,239);
  c.save();c.translate(225,224);
  for(let i=0;i<21;i++){
    c.rotate(PI/18);
    for(let s=0;s<2;s++){
      c.beginPath();c.ellipse(s===0?97:110,0,4,13,s===0?.49:-.49,0,2*PI);c.fill();
    }
  }
  c.restore();
  c.font='bold 31px Georgia';c.fillText('KỶ NIỆM',226,394);
  c.fillText('TỐT NGHIỆP',226,435);
  c.font='italic 29px Georgia';c.fillText('2026',226,514);
  const g=new T.BoxGeometry(.255,.339,.018);
  const m=new T.MeshBasicMaterial({map:texture(c)});
  return ()=>new T.Mesh(g,m);
}

// The visitor holds the lower-right corner. Fingers stay behind the folder,
// with the thumb and nail on the front. Local dimensions are in metres.
function grip(folder){
  const shapes=[];
  function add(g,x,y,z,w,h,d,angle,tone){
    g.scale(w,h,d).rotateZ(angle).translate(x,y,z);
    const n=g.attributes.position.count,shades=new Float32Array(n*3);
    const c=new T.Color(tone);
    for(let i=0;i<n;i++)c.toArray(shades,i*3);
    g.setAttribute('color',new T.BufferAttribute(shades,3));shapes.push(g);
  }
  const ellipsoid=(...a)=>add(new T.SphereGeometry(1,14,10),...a);
  const wrist=0xd48d69,palm=0xe8aa83;
  ellipsoid(.133,-.122,-.018,.037,.057,.025,.327,palm);
  ellipsoid(.148,-.173,-.013,.031,.053,.023,.322,wrist);
  for(let j=0;j<4;j++){
    ellipsoid(.116+.002*j,-.069-.017*j,-.018,.037-j*.003,.009,.011,-.45,palm);
  }
  ellipsoid(.143,-.117,.005,.021,.041,.023,.23,palm);
  ellipsoid(.128,-.095,.015,.015,.036,.016,.76,palm);
  ellipsoid(.105,-.077,.018,.013,.023,.012,.887,0xefb88e);
  ellipsoid(.1,-.073,.029,.008,.011,.0025,.887,0xffd6bd);
  const sleeve=(x,y,w,h,c)=>add(new T.CylinderGeometry(.85,1,1,16),x,y,-.011,w,h,w,.33,c);
  sleeve(.184,-.264,.058,.149,0x192746);
  sleeve(.163,-.203,.051,.014,0xa21733);
  sleeve(.157,-.19,.037,.016,0xe5e3df);
  const m=new T.MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight=.47*outgoingLight+.62*diffuseColor.rgb;
      #include <opaque_fragment>
    `);
  };
  folder.add(new T.Mesh(mergeGeometries(shapes),m));
  for(const g of shapes)g.dispose();
}

// A single instanced shape for the middle and distant rows. Near the aisle
// the full articulated student rigs replace these, with a disjoint seat list.
function fillRows(group,seats){
  const parts=[];
  function piece(g,x,y,z,w,h,d,tint,ry=0,rz=0,rx=0){
    if(g.index)g=g.toNonIndexed();
    g.scale(w,h,d).rotateX(rx).rotateZ(rz).rotateY(ry).translate(x,y,z);
    const count=g.attributes.position.count,rgb=new Float32Array(count*3);
    const colour=new T.Color(tint);
    for(let k=0;k<count;k++)colour.toArray(rgb,k*3);
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    parts.push(g);
  }
  const box=(...args)=>piece(new T.BoxGeometry(),...args);
  const ball=(...args)=>piece(new T.SphereGeometry(.5,7,5),...args);
  const cone=(...args)=>piece(new T.CylinderGeometry(.5,.415,1,7,1,true),...args);
  const robe=0x182443,red=0xc31d34,skin=0xeab28e,hair=0x241e21;
  cone(0,.804,0,.42,.57,.261,robe);
  cone(0,1.091,.004,.134,.139,.127,skin);
  ball(0,1.225,.011,.174,.236,.193,skin);
  ball(0,1.241,-.037,.19,.228,.164,hair);
  for(const s of [-1,1]){
    box(s*.033,1.24,.1,.026,.009,.005,0x432c27);
    box(s*.102,.565,.136,.158,.149,.349,robe);
    cone(s*.096,.315,.311,.139,.442,.135,0x1d2130);
    box(s*.096,.085,.36,.113,.093,.23,0x1c1921);
    cone(s*.192,.901,.068,.122,.365,.119,robe,0,s*.088,-.41);
    box(s*.167,.749,.17,.11,.104,.235,robe,s*-.45);
    box(s*.094,.705,.262,.077,.048,.104,skin);
    for(const d of [-1,1])box(s*.099,1.017,d*.102,.232,.067,.063,red,0,.417*s);
  }
  cone(0,1.316,0,.214,.105,.226,robe);
  cone(0,1.284,0,.207,.013,.227,red);
  box(0,1.367,0,.283,.019,.283,0x111a34,PI/4);
  box(.189,1.26,0,.013,.211,.012,red);
  box(.189,1.178,0,.017,.058,.02,red);
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight=.56*outgoingLight+diffuseColor.rgb*vec3(.72,.68,.64);
      #include <opaque_fragment>
    `);
  };
  const geometry=mergeGeometries(parts);
  const dummy=new T.Object3D(),tint=new T.Color();
  // Split across the cross aisle for independent frustum culling.
  for(const bank of [seats.filter(p=>p[2]<0),seats.filter(p=>p[2]>0)]){
    const crowd=new T.InstancedMesh(geometry,mat,bank.length);
    bank.forEach(([x,y,z],i)=>{
      dummy.position.set(x,y,z-.022);
      dummy.rotation.set(0,PI+.118*sin(i*8.52),.027*cos(i*2.54));
      dummy.scale.set(.97+.06*sin(i*3.42),1+.043*cos(i*2.253),1);
      dummy.updateMatrix();
      crowd.setMatrixAt(i,dummy.matrix);
      crowd.setColorAt(i,tint.setScalar(.72+.27*cos(i*4.8)));
    });
    group.add(crowd);
  }
  for(const g of parts)g.dispose();
}

function presentation(group){
  // Instances share a baked warm fill with the rest of the wood stage.
  const parts=[],metal=0xdfaf52,velvet=0xa8152f;
  function box(x,y,z,w,h,d,tint){
    const g=new T.BoxGeometry(w,h,d).translate(x,y,z);
    const rgb=new Float32Array(g.attributes.position.count*3);
    const colour=new T.Color(tint);
    for(let k=0;k<rgb.length;k+=3)colour.toArray(rgb,k);
    g.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(g);
  }
  // Velvet skirt, gold edging, stacks of commemorative folders.
  box(standX,1.488,standZ,1.41,.865,.64,0x7c132c);
  for(let j=-7;j<=7;j++)box(standX+j*.092,1.49,standZ+.322,.062,.819,.051,velvet);
  box(standX,1.206,standZ+.349,1.39,.023,.009,metal);
  box(standX,1.91,standZ,1.56,.098,.76,0xa51125);
  box(standX,1.89,standZ,1.57,.014,.77,metal);
  for(let j=0;j<3;j++)for(let k=0;k<6-j;k++){
    const x=standX-.432+j*.432+.011*sin(k*3.92);
    box(x,1.97+k*.027,standZ,.279,.024,.362,velvet);
    box(x,1.971+k*.027,standZ+.181,.271,.009,.004,0xecccb3);
  }
  // Timber steps under the broader presentation screen, and spot heads.
  for(let i=0;i<3;i++){
    box(1.28,1.159+i*.22,-18.199-i*.066,8.37,.212,.309,0xb47543);
    box(1.28,1.238+i*.22,-18.043-i*.066,8.39,.035,.056,0xd5ac75);
  }
  for(let j=-2;j<=2;j++)box(j*2.32,6.775,-14.55,.324,.343,.376,0x212329);
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight=.43*outgoingLight+diffuseColor.rgb*vec3(.8,.745,.685);
      #include <opaque_fragment>
    `);
  };
  group.add(new T.Mesh(mergeGeometries(parts),mat));
  for(const g of parts)g.dispose();
  const label=canvas(768,164);
  label.fillStyle='#771129';label.fillRect(0,0,768,164);label.strokeStyle='#f9c974';
  label.lineWidth=4;label.strokeRect(9,9,750,146);
  label.fillStyle='#ffedbb';label.font='bold 56px Arial';label.textAlign='center';
  label.fillText('BẰNG LƯU NIỆM',384,106);
  const plate=new T.Mesh(new T.PlaneGeometry(1.21,.278),new T.MeshBasicMaterial({map:texture(label)}));
  plate.position.set(standX,1.638,standZ+.357);group.add(plate);

  const pool=canvas(128);
  const grad=pool.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'#fff0bf');grad.addColorStop(.28,'#ffe2a798');grad.addColorStop(1,'#ffd0a000');
  pool.fillStyle=grad;pool.fillRect(0,0,128,128);
  const light=new T.MeshBasicMaterial({map:texture(pool),transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,opacity:.245});
  const glows=new T.InstancedMesh(new T.PlaneGeometry(),light,5),dummy=new T.Object3D();
  const bulbs=new T.InstancedMesh(new T.CircleGeometry(.124,16),
    new T.MeshBasicMaterial({color:new T.Color(2,1.85,1.66)}),5);
  group.add(glows,bulbs);
  for(let i=0;i<5;i++){
    dummy.position.set((i-2)*2.32,6.604,-14.55);
    // Lamps point down with a slight rake towards the audience.
    dummy.rotation.set(1.12,0,0);dummy.position.z+=.081;dummy.updateMatrix();
    bulbs.setMatrixAt(i,dummy.matrix);
  }
  return t=>{
    dummy.rotation.set(-halfTurn,0,0);
    for(let i=0;i<5;i++){
      dummy.position.set((i-2)*2.33+.31+.088*sin(t*.78+i),1.061,-15.4+.23*cos(t+i));
      dummy.scale.set(3.53,3.29,1);dummy.updateMatrix();glows.setMatrixAt(i,dummy.matrix);
    }
    glows.instanceMatrix.needsUpdate=true;
  };
}

// Ease only the first and final steps. Constant speed on the middle segment
// couples the walk cycle to distance and prevents skating during the handoff.
function travel(t,duration){
  const edge=.46,rate=1/(duration-edge);
  const curve=u=>rate*u*u/(2*edge);
  if(t<=0)return 0;
  if(t>=duration)return 1;
  if(t<edge)return curve(t);
  if(t>duration-edge)return 1-curve(duration-t);
  return rate*(t-edge*.5);
}

export function graduation(room,panel,people,available){
  const {x:X,y:Y,z:Z}=room.position;
  const actors=[],extras=[],backRows=[];
  const deck=Y+stepY;
  let active=false,now=0,award=-Infinity,visuals=null;
  function actor(x,z,yaw,teacher=false,reach=0){
    const a={x:X+x,z:Z+z,y:-4,yaw,teacher,reach,stage:true,event:'graduation',
      active:false,walk:0,cycle:0};
    actors.push(a);people.push(a);
    return a;
  }
  const pupilX=.12,profX=pupilX+.736,handoffZ=-14.94;
  const professor=actor(profX,handoffZ,-halfTurn,true);
  actor(2.015,-15.62,-.33,true);
  actor(6.08,-15.839,-.06,true);
  const portrait=actor(-2.41,-16.18,.13,false,1);
  const graduates=majors.map(()=>actor(-8.66,handoffZ,halfTurn));

  let seed=53;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const byAisle=available.filter(([x,,z])=>Math.abs(z)<4.1||z<0&&Math.abs(Math.abs(x)-4.96)<2.16);
  for(let i=0;i<40&&byAisle.length;i++){
    const point=byAisle.splice(Math.floor(random()*byAisle.length),1)[0];
    const [x,y,z]=point;
    const a={x:X+x,y:Y+y,z:Z+z,yaw:PI,seated:true,seatHeight:.513,event:'graduation',active:false};
    extras.push(a);people.push(a);
    available.splice(available.indexOf(point),1);
  }
  for(const point of available){
    const z=point[2];
    if(random()<(z<0?.79:z<8?.52:.159))backRows.push(point);
  }
  function setup(){
    const group=new T.Group();
    group.name='C2 · Lễ trao bằng tốt nghiệp 2026';room.add(group);
    const paint=programme(panel),spots=presentation(group),folder=cover();
    fillRows(group,backRows);
    const gifts=graduates.map(()=>folder()),photo=folder(),keepsake=folder();
    photo.position.set(portrait.x-X+.368*sin(portrait.yaw),stepY+1.19,portrait.z-Z+.368*cos(portrait.yaw));
    photo.rotation.y=portrait.yaw;
    grip(keepsake);keepsake.visible=false;
    group.add(...gifts,photo,keepsake);
    return {group,paint,spots,gifts,keepsake};
  }

  function toggle(enabled,t){
    now=t;
    if(active!==enabled){
      active=enabled;
      for(const a of actors){a.active=enabled;a.y=enabled?deck:-4}
      for(const a of extras)a.active=enabled;
      if(visuals)visuals.group.visible=enabled;
      if(!enabled){
        award=-Infinity;
        visuals?.paint(null);
      }
    }
    if(!active)return;
    // Students enter stage left, turn towards the audience for a photograph,
    // then file behind the presenter and leave through the opposite wing.
    for(let i=0;i<graduates.length;i++){
      const a=graduates[i];
      const age=(now+7.1+i*period)%(period*graduates.length);
      const enter=travel(age,6.78),back=travel(age-10.78,1.77),exit=travel(age-12.68,7.4);
      const dist=8.37*enter+1.88*back+8.32*exit;
      a.x=X+pupilX-8.37*(1-enter)+8.32*exit;
      a.z=Z+handoffZ-1.88*back;
      a.cycle=dist/1.13;
      a.walk=Math.max(
        smooth(age,0,.37)*(1-smooth(age,6.38,6.78)),
        smooth(age,10.78,11.24)*(1-smooth(age,12.09,12.55)),
        smooth(age,12.68,13.11)*(1-smooth(age,19.62,20.08)));
      a.yaw=halfTurn*(1-smooth(age,7.86,8.64))+PI*smooth(age,10.05,10.99)
        -halfTurn*smooth(age,12.07,12.94);
      a.reach=smooth(age,6.54,7.26);
      if(age<period){
        professor.yaw=-halfTurn*(smooth(age,.04,.96)-smooth(age,7.82,8.62));
        professor.reach=smooth(age,5.27,6.26)*(1-smooth(age,7.44,7.97));
      }
      a.active=age<20.2;
      a.y=a.active?deck:-4;
      a.age=age;
    }
  }

  function draw(camera){
    if(!active)return;
    visuals??=setup();
    const {paint,spots,gifts,keepsake}=visuals;
    spots(now);
    const elapsed=now-award;
    let card='opening';
    for(let i=0;i<graduates.length;i++){
      const a=graduates[i],age=a.age,gift=gifts[i];
      if(age>=4.28&&age<period)card=i;
      gift.visible=age>5.47&&a.active;
      if(!gift.visible)continue;
      const owner=age<7.4?professor:a;
      const extension=lerp(.08,.368,owner.reach);
      gift.position.set(owner.x-X+extension*sin(owner.yaw),
        stepY+lerp(.88,1.193,owner.reach),owner.z-Z+extension*cos(owner.yaw));
      gift.rotation.set(0,owner.yaw,.032*sin(now*1.39));
    }
    paint(elapsed<8?'visitor':card);
    // Keep the souvenir in the visitor's hands for a few seconds. Its size
    // is bounded by the field of view so it also fits portrait screens.
    const cameraZ=camera.position.z-Z;
    const present=smooth(elapsed,0,.64)*(1-smooth(elapsed,4.9,5.72));
    keepsake.visible=present>0&&cameraZ<-10.5&&cameraZ>-19.4&&camera.position.y<5.1;
    if(keepsake.visible){
      const height=.57*Math.tan(camera.fov*PI/360),width=height*camera.aspect;
      const scale=Math.min(1,height/.502,width/.464);
      keepsake.position.set(.628*width,height*(-1.66+1.106*present),-.57)
        .applyQuaternion(camera.quaternion).add(camera.position).sub(room.position);
      keepsake.quaternion.copy(camera.quaternion);
      keepsake.rotateY(-.31);keepsake.rotateX(-.23);keepsake.rotateZ(-.075+.01*sin(now*3.71));
      keepsake.scale.setScalar(scale);
    }
  }
  function action(x,z){
    if(!active||now-award<8||z-Z> -12.85||Math.hypot(x-X-standX,z-Z-standZ)>2.7)return null;
    return {label:'Nhận bằng lưu niệm',activate(){award=now}};
  }
  function obstacle(x,z){
    return active&&Math.abs(x-X-standX)<.978&&Math.abs(z-Z-standZ)<.599;
  }
  return {toggle,draw,action,obstacle};
}
