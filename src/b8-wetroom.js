import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {canvas,texture} from './kit.js';

// Two separate cubicles at the right rear of B8. All dimensions and the
// interaction points are local to the dormitory room, in metres.
const {PI,cos,sin}=Math,TAU=2*PI;
const wc=-5.50,bath=-6.84,split=-6.17;
const pair=[-1,1],white=0xf9f9f6,ivory=0xeeeae2,steel=0xc6cfd0;
const charcoal=0x3b5156,rubber=0x263637,teal=0x397d7b;
const flat=[-PI/2,0,0],facingLeft=[0,-PI/2,0];
const up=new T.Vector3(0,1,0);
const v=(...args)=>new T.Vector3(...args);

const tilesBySurface=new Map();
function tiles(floor){
  if(tilesBySurface.has(floor))return tilesBySurface.get(floor);
  const w=floor?1024:1536,h=1024,cols=floor?6:8,rows=floor?6:8;
  const ctx=canvas(w,h),a=w/cols,b=h/rows;
  const fill=(c,x,y,u,d)=>{ctx.fillStyle=c;ctx.fillRect(x,y,u,d)};
  let state=7368;
  const rand=()=>((state=state*16807%2147483647)/2147483647);
  fill(floor?'#808481':'#b5bcb7',0,0,w,h);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x=i*a,y=j*b;
    const grad=ctx.createLinearGradient(x,y,x+a,y+b);
    const lower=j>4;
    grad.addColorStop(0,floor?'#adc0bb':lower?'#a6cccb':'#f8f7ee');
    grad.addColorStop(.53,floor?'#95aba5':lower?'#89b4b3':'#ecefe7');
    grad.addColorStop(1,floor?'#b2bfbb':lower?'#afd2d1':'#f7f6ed');
    fill(grad,x+1,y+1,a-2,b-2);
    fill('rgba(68,80,76,'+(rand()*.081)+')',x+1,y+1,a-2,b-2);
    for(let k=0;k<(floor?168:7);k++){
      const u=x+2+rand()*(a-5),d=y+2+rand()*(b-5);
      if(floor){
        fill(rand()>.47?'#fffbdf45':'#26444532',u,d,rand()*3.5,rand()*3.6);
      }else{
        ctx.strokeStyle='#ffffff2c';ctx.lineWidth=rand()*3+.5;
        ctx.beginPath();ctx.moveTo(x+2,d);
        ctx.bezierCurveTo(u,d,u,y+rand()*b,x+a-3,d*.35+(y+b*.55)*.65);ctx.stroke();
      }
    }
    fill('#ffffff84',x+1,y+1,a-2,1);fill('#ffffff72',x+1,y+1,1,b-2);
    fill('#34444538',x+1,y+b-3,a-2,2);fill('#34444538',x+a-3,y+1,2,b-2);
    if(!floor&&j===4){
      // Glazed border with interlocking waves and a small leaf pattern.
      for(const d of [39,47,106,113])fill(d%2?'#4b8b8d':'#b18e61',x+1,y+d,a-2,3);
      for(let k=0;k<4;k++){
        ctx.fillStyle=k%2?'#569998':'#8cbdb7';
        ctx.beginPath();ctx.ellipse(x+24+k*48,y+78,24,6,k%2?-.56:.56,0,TAU);ctx.fill();
        ctx.fillStyle='#bd9360';ctx.beginPath();ctx.arc(x+25+k*48,y+(k%2?93:62),2.7,0,TAU);ctx.fill();
      }
    }
  }
  const map=texture(ctx);map.wrapS=map.wrapT=T.RepeatWrapping;
  tilesBySurface.set(floor,map);
  return map;
}

// Rounded sanitary ware and rounded wall plates. Individual vertices of
// the box project onto the radius of the closest edge or corner.
function bevel(w,h,d,r){
  if(!r)return new T.BoxGeometry(w,h,d);
  r=Math.min(r,w*.49,h*.49,d*.49);
  const g=new T.BoxGeometry(2,2,2,5,5,5),pos=g.attributes.position,norm=g.attributes.normal;
  const p=v(),n=v();
  function round(u,len,q){return Math.sign(u)*(len*.5-r)+q*r}
  function edge(u){return Math.sign(u)*Math.max(0,Math.abs(u)-.21)}
  for(let i=0;i<pos.count;i++){
    p.fromBufferAttribute(pos,i);
    n.set(edge(p.x),edge(p.y),edge(p.z)).normalize();
    pos.setXYZ(i,round(p.x,w,n.x),round(p.y,h,n.y),round(p.z,d,n.z));
    norm.setXYZ(i,n.x,n.y,n.z);
  }
  return g;
}

// Cross section in metres [height, radius along X, radius along Z, x, z].
// Follow the outside up, across the rim and down into the hollow basin.
function vitreous(profile){
  const n=40,positions=[],uv=[],index=[];
  for(let i=0;i<profile.length;i++){
    const [y,rx,rz,x=0,z=0]=profile[i];
    for(let j=0;j<n;j++){
      const a=j/n*TAU;
      positions.push(x+rx*sin(a),y,z+rz*cos(a));uv.push(j/n,i/profile.length);
      const b=i*n+j,c=i*n+(j+1)%n;
      if(i)index.push(b-n,c-n,b,b,c-n,c);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(index);g.computeVertexNormals();return g;
}

function finishMaterial(kind,night){
  const chrome=kind==='chrome',tile=kind==='tile'||kind==='floor';
  if(kind==='lamp')return new T.MeshBasicMaterial({vertexColors:true});
  const m=new T.MeshPhongMaterial({vertexColors:true,shininess:chrome?88:tile?37:46,
    map:tile?tiles(kind==='floor'):null,specular:chrome?0x879294:tile?0x282826:0x4d4c44});
  m.onBeforeCompile=s=>{
    s.uniforms.darkness=night;
    s.vertexShader='varying vec3 wetP;varying vec2 finishUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      wetP=position;
      finishUV=uv;
    `);
    s.fragmentShader='uniform float darkness; varying vec3 wetP;varying vec2 finishUV;\n'+s.fragmentShader
      .replace('#include <opaque_fragment>',`
        vec3 n=(vec4(normal,0.)*viewMatrix).xyz;
        vec3 bounce=mix(vec3(.92,.984,1.),vec3(1.,.923,.805),darkness);
        vec3 local=vec3(wetP.x-1.59, wetP.y, abs(wetP.z+6.17)-.66);
        float edgeDist=min(.8-abs(local.x),.615-abs(local.z));
        float ao=.74+.26*smoothstep(.0,.36,local.y);
        if(wetP.z< -4.91 && wetP.x>.8){
          if(abs(n.y)>.78)ao*=.69+.31*smoothstep(.0,.32,edgeDist);
          if(wetP.y<.021){
            vec2 bowlOffset=(wetP.xz-vec2(2.06,-5.51))*vec2(2.95,4.32);
            ao*=1.-.72*exp(-dot(bowlOffset,bowlOffset)*1.32);
          }
        }
        ${kind==='tile'?`
          // Diffuse contact shadows behind the fixtures and wall shelf.
          if(wetP.z> -4.835){
            float dx=abs(wetP.x-1.56);
            vec2 basin=vec2(dx*2.93,(wetP.y-.73)*4.85);
            ao*=1.-.41*exp(-dot(basin,basin));
            ao*=1.-.33*(1.-smoothstep(.30,.38,dx))*(1.-smoothstep(.0,.092,abs(wetP.y-1.08)));
            ao*=1.-.245*(1.-smoothstep(.323,.374,dx))*(1.-smoothstep(.448,.494,abs(wetP.y-1.61)));
          }else if(wetP.x>2.392){
            vec2 wc=vec2(abs(wetP.z+5.53),wetP.y);
            ao*=1.-.36*(1.-smoothstep(.14,.31,wc.x))*(1.-smoothstep(.66,.89,wc.y));
            float rail=abs(wetP.z+6.84);
            ao*=1.-.19*(1.-smoothstep(.0,.093,rail))*(1.-smoothstep(.51,.73,abs(wetP.y-1.61)));
            ao*=1.-.28*(1.-smoothstep(.0,.105,abs(wetP.y-1.26)))*(1.-smoothstep(.16,.25,abs(wetP.z+6.46)));
          }
        `:''}
        float pool=1./(1.+.59*dot(local.xz,local.xz));
        float fill=.43+.155*pool+.14*darkness+.17*n.y-.067*n.x;
        outgoingLight=ao*(.33*outgoingLight+bounce*diffuseColor.rgb*fill);
        ${chrome?`
          vec3 r=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
          float room=1.-smoothstep(.0,.12,abs(r.y-.45));
          float sky=smoothstep(.06,.52,r.y);
          float strip=pow(max(0.,r.y),32.);
          float trim=.24+.24*sky+.74*strip+.4*room+.18*sin(9.*r.y);
          float rib=120.*finishUV.x+.96*finishUV.y;
          float amplitude=.22*(1.-smoothstep(.1,.68,fwidth(rib)));
          if(finishUV.x<0.)trim+=amplitude*sin(6.283185* rib);
          outgoingLight=.37*outgoingLight+diffuseColor.rgb*trim;
        `:''}
        #include <opaque_fragment>
      `);
  };
  m.customProgramCacheKey=()=>'b8-wet-'+kind;
  return m;
}

// Both vinyl partitions share one draw call. The seven rigid leaves stay
// connected as the runner slides. Each floor keeps its own closed state.
function foldingDoors(group,doors){
  const material=new T.MeshPhongMaterial({shininess:28});
  material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight=.48*outgoingLight+.56*diffuseColor.rgb;\n#include <opaque_fragment>');
  };
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,doors.length*14);
  mesh.name='B8 · Cửa xếp';mesh.receiveShadow=true;mesh.castShadow=true;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.boundingSphere=new T.Sphere(v(.75,1.07,split),1.72);
  group.add(mesh);
  const obj=new T.Object3D(),color=new T.Color();
  const states=new Map(),amount=[0,0];
  let level=0,last=0;
  const closed=(f,i)=>!!((states.get(f)||0)&(1<<i));
  function draw(i,a){
    const {z}=doors[i],start=z-.57,dz=(.163+.813*a)/7;
    const angle=Math.asin(dz/.146);
    let k=i*14;
    function box(x,y,u,w,h,d,rotation,tint){
      obj.position.set(x,y,u);obj.rotation.y=rotation;obj.scale.set(w,h,d);
      obj.updateMatrix();mesh.setMatrixAt(k,obj.matrix);mesh.setColorAt(k++,color.set(tint));
    }
    for(let j=0;j<7;j++){
      box(.738,1.076,start+dz*(j+.5),.147,2.039,.018,j%2?angle:-angle,
        j%2?0x9fbbb3:0xc8d9d2);
    }
    const u=start+dz*7;
    box(.736,1.079,u,.118,2.055,.028,0,0x708983);
    for(const s of pair){
      box(.736+s*.107,1.04,u-.043,.016,.224,.016,0x677d7f);
      for(const y of [.932,1.148])box(.736+s*.08,y,u-.021,.069,.015,.054,0,steel);
    }
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
  }
  doors.forEach((_,i)=>draw(i,0));
  return {
    update(t,f){
      const step=T.MathUtils.clamp((t-last)/.56,0,1);
      for(let i=0;i<doors.length;i++){
        const target=Number(closed(f,i)),a=amount[i];
        if(a===target)continue;
        amount[i]=level===f?a+T.MathUtils.clamp(target-a,-step,step):target;
        draw(i,amount[i]**2*(3-2*amount[i]));
      }
      level=f;last=t;
    },
    mask:f=>states.get(f)||0,
    blocked(x,z,f){
      if(Math.abs(x-.744)>.294)return false;
      for(let i=0;i<doors.length;i++){
        if(Math.abs(z-doors[i].z)<.45&&(closed(f,i)||f===level&&amount[i]>.025))return true;
      }
      return false;
    },
    interaction(x,z,yaw,f){
      if(yaw==null)return;
      const facing=sin(yaw);
      const outside=x>=-.93&&x<=.417&&facing>.56;
      const inside=x>1.068&&x<2.28&&facing<-.56;
      if(!outside&&!inside)return;
      const i=doors.findIndex(d=>Math.abs(z-d.z)<.47);
      if(i<0)return;
      return {label:(closed(f,i)?'Mở':'Đóng')+' cửa '+(i?'nhà tắm':'WC'),
        activate:()=>states.set(f,(states.get(f)||0)^(1<<i))};
    }
  };
}

export function wetroom(root){
  const blocks=[],night={value:0},groups=new Map();
  const group=new T.Group();group.name='B8 · WC, phòng tắm và lavabo';root.add(group);
  const doors=[{label:'WC',z:wc},{label:'Nhà tắm',z:bath}];
  function add(g,x,y,z,tint,kind='body',rot){
    if(rot?.isQuaternion)g.applyQuaternion(rot);
    else if(rot)g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot,'YXZ')));
    g.translate(x,y,z);
    if(g.index)g=g.toNonIndexed();
    const color=new T.Color(tint),n=g.attributes.position.count,values=new Float32Array(n*3);
    for(let i=0;i<n;i++)color.toArray(values,i*3);
    g.setAttribute('color',new T.BufferAttribute(values,3));
    if(!groups.has(kind))groups.set(kind,[]);
    groups.get(kind).push(g);
  }
  const box=(x,y,z,w,h,d,c,r=0,k='body',rot)=>add(bevel(w,h,d,r),x,y,z,c,k,rot);
  const oval=(x,y,z,w,h,d,c,rot)=>add(new T.SphereGeometry(.5,18,12).scale(w,h,d),x,y,z,c,'body',rot);
  const tube=(x,y,z,r,h,c=steel,rot,k='chrome',n=14)=>
    add(new T.CylinderGeometry(r,r,h,n),x,y,z,c,k,rot);
  function bar(a,b,r,c=steel,k='chrome'){
    const d=v(...b).sub(v(...a)),m=v(...a).addScaledVector(d,.5);
    tube(m.x,m.y,m.z,r,d.length(),c,new T.Quaternion().setFromUnitVectors(up,d.normalize()),k);
  }
  function hose(path,r,c=steel,k='chrome'){
    const spline=new T.CatmullRomCurve3(path.map(a=>v(...a)));
    const g=new T.TubeGeometry(spline,Math.max(19,path.length*6),r,7,false);
    const uv=g.attributes.uv,length=spline.getLength();
    for(let j=0;j<uv.count;j++)uv.setX(j,-uv.getX(j)*length);
    add(g,0,0,0,c,k);
  }
  function panel(x,y,z,w,h,rot,floor=false){
    const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,uv.getX(i)*w/(floor?1.5:3.6),uv.getY(i)*h/(floor?1.5:2.4));
    }
    add(g,x,y,z,white,floor?'floor':'tile',rot);
  }
  // All small labels share one atlas, including the signs above each door.
  const atlas=canvas(512,1024),labels=[];
  function sign(text,x,y,z,w,h,angle,bg,fg='#fffcef'){
    const i=labels.length,g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
    atlas.fillStyle=bg;atlas.fillRect(0,i*128,512,128);
    atlas.fillStyle=fg;atlas.font=w<.1?'bold 117px Arial':'bold 78px Arial';atlas.textAlign='center';atlas.textBaseline='middle';
    atlas.fillText(text,256,i*128+69,471);
    for(let j=0;j<uv.count;j++)uv.setY(j,1-(i*128+124-uv.getY(j)*120)/1024);
    labels.push(g.rotateY(angle).translate(x,y,z));
  }

  // The rear and right structural walls belong to the parent room. A thin
  // tiled lining sits just proud of those surfaces and the front partition.
  for(const z of [split,-4.887]){
    box(1.55,1.565,z,1.7,3.13,.094,ivory);
    blocks.push([1.55,z,1.7,.094]);
  }
  panel(1.55,1.2,-4.834,1.698,2.4,[0,0,0]);
  for(const [a,b] of [[-7.49,split-.047],[split+.047,-4.934]]){
    const z=(a+b)/2;
    panel(1.595,1.204,a+.004,1.597,2.4,[0,0,0]);
    panel(1.595,1.204,b-.004,1.597,2.4,[0,PI,0]);
    panel(2.394,1.204,z,b-a,2.4,facingLeft);
    panel(1.572,.018,z,1.645,b-a,flat,true);
    for(const d of [a+.009,b-.009]){
      box(1.595,.053,d,1.596,.072,.017,teal);
      box(1.595,2.412,d,1.597,.017,.014,steel,0,'chrome');
    }
    box(2.384,.053,z,.019,.071,b-a,teal);
    box(2.383,2.412,z,.021,.017,b-a,steel,0,'chrome');
    // Small surface-mounted LED battens in each compartment.
    box(1.548,3.071,z,.778,.098,.163,white,.023);
    box(1.548,3.013,z,.708,.041,.114,0xfffae2,.014,'lamp');
  }
  for(const [z0,z1] of [[-7.5,bath-.431],[bath+.431,wc-.431],[wc+.431,-4.84]]){
    const z=(z0+z1)/2,d=z1-z0;
    box(.748,1.565,z,.096,3.13,d,ivory);
    blocks.push([.748,z,.108,d]);
    panel(.696,1.2,z,d-.003,2.4,facingLeft);
  }
  box(.748,2.653,split,.096,.954,2.66,ivory);
  box(.69,2.408,split,.017,.016,2.658,steel,0,'chrome');
  box(1.55,2.408,-4.83,1.697,.016,.017,steel,0,'chrome');
  for(const {label,z} of doors){
    box(.744,.018,z,.134,.034,.886,0x9ba8a5);
    box(.744,2.149,z,.121,.069,.934,steel,0,'chrome');
    box(.743,2.112,z,.045,.014,.932,charcoal);
    for(const s of pair)box(.744,1.07,z+s*.436,.117,2.14,.036,steel,0,'chrome');
    box(.684,2.656,z,.048,.364,.81,0x738482);
    for(let j=0;j<5;j++)box(.652,2.52+j*.067,z,.059,.022,.753,0xc9d7d5,0,'body',[0,0,-.43]);
    box(.678,2.315,z,.036,.168,.462,0x46514e,.006);
    sign(label.toUpperCase(),.658,2.315,z,.441,.144,-PI/2,'#25575b');
  }
  // Toilet, including a ceramic interior, raised lid, seat, cistern and a
  // separate trigger sprayer with its own angle valve and flexible hose.
  const bowlX=1.96,toiletZ=-5.53;
  blocks.push([2.045,toiletZ,.673,.396]);
  add(vitreous([
    [.021,.203,.125,.077],[.034,.207,.129,.077],[.061,.199,.122,.076],
    [.141,.176,.105,.064],[.213,.184,.112,.035],[.268,.218,.151,.008],
    [.319,.237,.174],[.357,.241,.182],[.377,.238,.178],[.385,.228,.172],
    [.385,.199,.142],[.374,.192,.134],[.308,.184,.126],[.268,.161,.112],
    [.237,.114,.088,.026],[.213,.063,.05,.043],[.202,.001,.001,.049]
  ]),bowlX,0,toiletZ,white);
  oval(bowlX+.04,.238,toiletZ,.229,.005,.173,0x88bdc3);
  box(2.233,.287,toiletZ,.196,.173,.255,white,.043);
  box(2.277,.544,toiletZ,.192,.361,.378,white,.049);
  box(2.277,.724,toiletZ,.199,.012,.38,0x929f9d);
  box(2.277,.743,toiletZ,.202,.033,.387,white,.016);
  tube(2.265,.762,toiletZ,.042,.008);
  tube(2.265,.768,toiletZ,.034,.006,0xe8ebea);
  box(2.265,.772,toiletZ,.065,.002,.002,rubber);
  const rim=[[.39,.219,.171],[.402,.232,.177],[.419,.229,.175],[.428,.22,.167],
    [.429,.179,.123],[.419,.172,.116],[.402,.172,.117],[.39,.182,.125],[.39,.219,.171]];
  add(vitreous(rim),bowlX,0,toiletZ,0xf1f2ef);
  oval(2.155,.638,toiletZ,.038,.452,.353,0xe8ebe8,[0,0,-.082]);
  oval(2.139,.636,toiletZ,.014,.411,.324,white,[0,0,-.082]);
  for(const s of pair){
    bar([2.134,.422,toiletZ+.049*s],[2.134,.422,toiletZ+.11*s],.016);
    oval(2.13,.714,toiletZ+.117*s,.011,.031,.021,ivory);
  }
  const alongX=[0,0,PI/2],alongZ=[PI/2,0,0];
  for(const y of [.282,.819])tube(2.374,y,-5.161,.036,.035,steel,alongX);
  bar([2.382,.282,-5.161],[2.26,.282,-5.161],.018);
  bar([2.29,.28,-5.163],[2.29,.333,-5.163],.012);
  hose([[2.31,.27,-5.161],[2.239,.161,-5.185],[2.095,.156,-5.216],[2.17,.252,-5.251],[2.24,.336,-5.271],[2.257,.481,-5.334]],.009);
  hose([[2.285,.269,-5.149],[2.267,.121,-5.082],[2.093,.099,-5.116],[2.097,.395,-5.16],[2.231,.609,-5.161],[2.285,.741,-5.161]],.008);
  bar([2.285,.739,-5.161],[2.313,.882,-5.161],.018,white,'body');
  bar([2.313,.88,-5.161],[2.268,.87,-5.161],.022,white,'body');
  tube(2.268,.871,-5.161,.019,.015,steel,alongX);
  box(2.334,.82,-5.161,.038,.033,.04,steel,0,'chrome');
  // Tissue roll on the dry side of the cistern.
  for(const s of pair)bar([1.806+s*.077,.743,-6.119],[1.806+s*.077,.743,-6.037],.009);
  tube(1.806,.743,-6.033,.011,.162,steel,alongX);
  tube(1.806,.743,-6.033,.057,.109,white,alongX,'body',26);
  box(1.806,.692,-5.977,.109,.104,.002,ivory);
  // Exhaust outlet and screen on the tiled return, with concentric grille.
  for(const z of [wc,bath]){
    box(2.363,2.677,z,.063,.347,.347,ivory,.021);
    tube(2.325,2.677,z,.149,.011,0x465454,alongX,'body',32);
    for(let j=-4;j<=4;j++){
      const length=2*Math.sqrt(.148**2-(j*.029)**2);
      box(2.309,2.677+j*.029,z,.035,.011,length,0xedeee7,0,'body',[0,0,-.27]);
    }
    for(const s of pair)box(2.302,2.677,z+s*.057,.012,.268,.009,0xced6d1);
  }

  // Recessed drains and narrow stainless slits, set just above the tile.
  function drain(x,z){
    box(x,.019,z,.146,.002,.146,0x6a7474);
    box(x,.021,z,.134,.003,.134,steel,0,'chrome');
    for(let i=-3;i<=3;i++)for(const s of pair)
      box(x+.014*i,.023,z+s*.027,.006,.001,.044,rubber);
    for(const s of pair)tube(x+s*.056,.024,z,.004,.001,rubber);
  }
  drain(2.181,-7.288);drain(2.12,-5.103);
  // Shower rail, wall mixer, trigger and hanging steel braid.
  const z0=-6.842;
  for(const s of pair){
    const z=z0+s*.076;
    tube(2.371,1.017,z,.038,.038,steel,alongX);
    tube(2.319,1.017,z,.017,.107,steel,alongX);
    tube(2.264,1.017,z0+s*.104,.027,.051,steel,alongZ);
    tube(2.264,1.017,z0+s*.129,.018,.005,s>0?0xb9403b:0x347db1,alongZ,'body');
  }
  tube(2.264,1.017,z0,.031,.182,steel,alongZ);
  tube(2.264,1.061,z0,.026,.034);
  box(2.228,1.081,z0,.111,.013,.024,steel,.005,'chrome');
  bar([2.264,1.017,z0],[2.101,1.017,z0],.018);
  tube(2.103,1.002,z0,.021,.033);
  bar([2.302,1.243,z0],[2.302,2.132,z0],.011);
  for(const y of [1.261,2.114]){
    tube(2.383,y,z0,.031,.022,steel,alongX);
    tube(2.338,y,z0,.016,.081,steel,alongX);
  }
  hose([[2.265,.991,z0+.038],[2.249,.644,z0+.169],[2.212,.429,z0+.12],
    [2.123,.45,z0-.107],[2.118,.857,z0-.187],[2.153,1.268,z0-.127],[2.166,1.664,z0]],.009);
  bar([2.301,1.747,z0],[2.156,1.747,z0],.022);
  bar([2.166,1.651,z0],[2.124,1.891,z0],.019);
  for(const y of [1.684,1.73,1.768])tube(2.166-.175*(y-1.651),y,z0,.022,.009);
  const nozzle=v(2.113,1.927,z0),direction=v(-.71,-.704,0).normalize();
  const tilt=new T.Quaternion().setFromUnitVectors(up,direction);
  const face=nozzle.clone().addScaledVector(direction,.018);
  tube(...nozzle.toArray(),.064,.03,steel,tilt,'chrome',32);
  tube(...face.toArray(),.058,.008,0x424d52,tilt,'body',32);
  const jets=[];
  for(const [radius,n] of [[.016,6],[.032,12],[.048,17]]){
    for(let j=0;j<n;j++){
      const jet=v(radius*sin(TAU*j/n),.005,radius*cos(TAU*j/n)).applyQuaternion(tilt).add(face);
      tube(...jet.toArray(),.0027,.004,0xaac7bf,tilt,'body',6);
      jets.push(jet);
    }
  }
  // Steel caddy with bottle silhouettes, pump spouts and a slotted soap tray.
  box(2.316,1.291,-6.464,.142,.012,.392,steel,0,'chrome');
  for(const h of [1.308,1.367])bar([2.25,h,-6.657],[2.25,h,-6.269],.004);
  for(const s of pair){
    const z=-6.463+s*.19;
    bar([2.25,1.29,z],[2.25,1.37,z],.004);
    bar([2.25,1.37,z],[2.39,1.37,z],.004);
    tube(2.385,1.372,z,.018,.02,steel,alongX);
  }
  for(const [i,c] of [0x456c84,0xf1e8d3,0x639d8b].entries()){
    const x=2.311,z=-6.578+i*.11,h=[.201,.178,.224][i];
    box(x,1.298+h/2,z,.063,h,.079,c,.026);
    tube(x,1.304+h,z,.017,.029,ivory,null,'body');
    tube(x,1.333+h,z,.006,.032,white,null,'body');
    box(x-.014,1.35+h,z,.052,.008,.016,white);
    sign(['GỘI','XẢ','TẮM'][i],2.278,1.415,z,.062,.031,-PI/2,
      ['#395969','#d5b99c','#38725b'][i]);
  }
  // Full width towels drape back over a stainless rail. Vertical folds,
  // edge piping and woven stripes are all in the same piece of geometry.
  function towel(x,y,z,w,length,c,light){
    bar([x-w*.76,y,z],[x+w*.76,y,z],.012);
    for(const s of pair){
      tube(x+s*w*.71,y,z-.045,.012,.092,steel,alongZ);
      tube(x+s*w*.71,y,z-.086,.028,.021,steel,alongZ);
    }
    for(const s of pair){
      const g=new T.PlaneGeometry(1,1,28,31),p=g.attributes.position;
      const l=s>0?length:length*.77;
      for(let j=0;j<p.count;j++){
        const u=p.getX(j),d=.5-p.getY(j),sag=.015*cos(u*23.1)*d;
        const waves=.015*sin(28*u+.65*d)+.007*cos(53*u+d)+.003*cos(64*u-3*d);
        p.setXYZ(j,x+u*w*(1+.05*sin(4*d)),y+.011-d*l+sag,
          z+s*(.023+waves*(.66+.34*d)+.013*sin(3*d)));
      }
      g.computeVertexNormals();
      const source=g.toNonIndexed(),count=source.attributes.position.count;
      const colors=new Float32Array(count*3),a=new T.Color(c),b=new T.Color(light);
      for(let j=0;j<count;j++){
        const t=source.attributes.uv.getY(j);
        const stripe=t<.04||t>.086&&t<.11||t>.135&&t<.17;
        (stripe?b:a).toArray(colors,j*3);
      }
      source.setAttribute('color',new T.BufferAttribute(colors,3));
      groups.get('body').push(source);
    }
    tube(x,y+.007,z,.024,w,c,[0,0,PI/2],'body');
  }
  towel(1.394,1.557,-7.392,.372,.767,0x52768f,0xa7cfce);
  towel(2.079,1.302,-4.739,.276,.448,0xb59463,0xf9ecd4);

  // Washbasin on the outside face of the wall. The chrome bottle trap
  // follows the bowl outlet into the wall above a small isolation valve.
  const sx=1.56,sz=-4.58;
  blocks.push([sx,-4.603,.602,.455]);
  add(vitreous([
    [.621,.039,.032],[.634,.122,.084],[.681,.211,.141],[.742,.271,.183],
    [.794,.293,.203],[.821,.293,.202],[.837,.279,.191],[.839,.249,.164],
    [.828,.238,.156],[.784,.222,.148],[.737,.18,.114],[.694,.118,.074],
    [.681,.032,.029],[.681,.001,.001]
  ]),sx,0,sz,white);
  box(sx,.804,-4.777,.492,.068,.103,white,.031);
  tube(sx,.691,sz,.031,.011);
  tube(sx,.696,sz,.022,.004,charcoal,null,'body');
  tube(sx,.701,sz,.014,.006);
  tube(sx,.543,sz,.023,.179);
  tube(sx,.43,sz,.04,.152);
  tube(sx,.362,sz,.044,.02);
  tube(sx,.465,-4.699,.022,.235,steel,alongZ);
  tube(sx,.465,-4.824,.052,.019,steel,alongZ);
  tube(sx-.115,.565,-4.812,.027,.044,steel,alongZ);
  hose([[sx-.115,.565,-4.789],[sx-.097,.517,-4.734],[sx-.049,.567,-4.697],[sx,.788,-4.773]],.007);
  tube(sx,.848,-4.767,.034,.021);
  tube(sx,.921,-4.767,.026,.15);
  tube(sx,1.007,-4.767,.024,.029);
  box(sx,1.023,-4.728,.028,.009,.119,steel,.004,'chrome');
  box(sx,.964,-4.68,.036,.027,.179,steel,.012,'chrome');
  tube(sx,.947,-4.602,.016,.025);
  tube(sx,.935,-4.602,.013,.007,rubber);
  // A small ledge, toothbrushes, dispenser and bar of soap under the mirror.
  box(sx,1.104,-4.758,.66,.021,.132,0xa3bbb9,.008);
  for(const s of pair)box(sx+s*.257,1.08,-4.771,.023,.034,.097,steel,0,'chrome');
  tube(1.323,1.165,-4.748,.041,.104,0x5b969b,null,'body');
  for(let j=-1;j<2;j++){
    const x=1.323+.037*j,z=-4.748+.014*j,c=[0xf4c980,0x548caa,0xd96863][j+1];
    bar([1.323+.018*j,1.19,z],[x,1.319,z],.005,c,'body');
    box(x,1.318,z,.009,.027,.006,c);
    box(x,1.318,z+.006,.008,.024,.009,white);
  }
  tube(1.759,1.188,-4.751,.036,.149,0xdea658,null,'body');
  tube(1.759,1.194,-4.751,.0365,.054,ivory,null,'body');
  tube(1.759,1.281,-4.751,.009,.044,white,null,'body');
  box(1.759,1.3,-4.733,.022,.012,.053,white);
  box(1.446,1.124,-4.759,.119,.018,.104,ivory,.008);
  box(1.446,1.15,-4.759,.093,.037,.066,0xf4bc91,.017);
  box(sx,1.61,-4.811,.669,.893,.039,0xd5dddc,.014,'chrome');
  box(sx,2.104,-4.754,.584,.071,.146,white,.029);
  box(sx,2.075,-4.746,.542,.037,.118,0xfffcf1,.014,'lamp');
  const mirror=new T.Mesh(new T.PlaneGeometry(.637,.861),frosted(night));
  mirror.position.set(sx,1.61,-4.789);group.add(mirror);

  for(const [key,list] of groups){
    const mesh=new T.Mesh(mergeGeometries(list),finishMaterial(key,night));
    mesh.name='B8 · '+key;
    group.add(mesh);for(const g of list)g.dispose();
  }
  const signs=new T.Mesh(mergeGeometries(labels),new T.MeshBasicMaterial({map:texture(atlas)}));
  group.add(signs);
  for(const g of labels)g.dispose();

  // No water draw calls or buffer uploads while both taps are closed.
  const spray=flow(group,jets,.026),tap=flow(group,[v(sx,.932,-4.602)],.703);
  const folding=foldingDoors(group,doors);
  let now=0;
  function update(t,dark,level=0){
    folding.update(t,level);
    now=t;night.value=dark;
    spray.update(t);tap.update(t);
  }
  function interaction(x,z,yaw,level=0){
    const door=folding.interaction(x,z,yaw,level);
    if(door)return door;
    const washing=Math.abs(x-sx)<.707&&z> -4.48&&z< -3.72;
    const showering=x>1.01&&x<2.42&&Math.abs(z-bath)<.567;
    if(!washing&&!showering)return null;
    const valve=washing?tap:spray;
    const label=washing?(valve.on(now)?'Khóa vòi rửa tay':'Mở vòi rửa tay'):
      (valve.on(now)?'Tắt vòi sen':'Bật vòi sen');
    return {label,activate(){valve.toggle(now)}};
  }
  return {blocks,doors,update,interaction,blocked:folding.blocked,doorMask:folding.mask};
}

// A frosted cabinet panel suggests the light from the opposite window.
// Its highlights follow the viewer without a second render of the dorm.
function frosted(night){
  const m=new T.MeshPhongMaterial({color:0xabc0c2,shininess:75,specular:0x777f7f});
  m.onBeforeCompile=s=>{
    s.uniforms.darkness=night;
    s.vertexShader='varying vec2 glassUv;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      glassUv=uv;
    `);
    s.fragmentShader='uniform float darkness;varying vec2 glassUv;\n'+s.fragmentShader
      .replace('#include <opaque_fragment>',`
        vec3 r=reflect(-normalize(vViewPosition),normal);
        vec2 q=(vec4(r,0.)*viewMatrix).xy;
        vec2 st=glassUv+q*1.34;
        float windowLight=1.-smoothstep(.08,.5,abs(st.x-.18));
        float sill=smoothstep(-.35,.25,st.y);
        float wall=.5+.23*smoothstep(-.21,.9,st.y);
        float pattern=fract(sin(dot(floor(glassUv*455.),vec2(17.42,61.61)))*12451.);
        vec3 light=mix(vec3(.74,.9,.95),vec3(.72,.67,.56),darkness);
        vec3 roomTint=vec3(.32,.365,.357)*wall+.12*smoothstep(.09,.97,st.y);
        float edge=min(min(glassUv.x,1.-glassUv.x),min(glassUv.y,1.-glassUv.y));
        outgoingLight=.12*outgoingLight+mix(roomTint,light,.71*windowLight*sill)+.019*pattern;
        outgoingLight*=.79+.21*smoothstep(0.,.034,edge);
        #include <opaque_fragment>
      `);
  };
  return m;
}

// Quadratic trajectories for individual shower jets. The initially
// coherent stream breaks into droplets and leaves ripple rings on impact.
function flow(group,jets,ground){
  const shower=jets.length>1,n=shower?22:16;
  const points=[],st=[];
  jets.forEach((p,i)=>{
    const phase=sin(i*6.268)+i*1.48;
    const vx=shower?-.97+(p.x-2.10)*2.7:0;
    const vy=shower?-1.11-.11*cos(i*3.8):-.39;
    const vz=shower?(p.z+6.842)*3.49:.081;
    const flight=(vy+Math.sqrt(vy*vy+19.62*(p.y-ground)))/9.81;
    for(let j=0;j<=n;j++){
      const t=flight*j/n;
      const x=p.x+t*vx,y=p.y+vy*t-4.905*t*t,z=p.z+t*vz;
      if(j===n)points.push(x,y,z);
      st.push(x,y,z,phase,j/n);
    }
  });
  const water=new T.Group();water.visible=false;group.add(water);
  // Outward-facing ribbons attached to the active view, about two
  // millimetres wide at a nozzle and eleven millimetres at the basin tap.
  const positions=[],uv=[],indices=[];
  for(let i=0;i<jets.length;i++)for(let j=0;j<=n;j++){
    const a=(i*(n+1)+j)*5,b=positions.length/3;
    for(const s of pair){
      positions.push(st[a],st[a+1],st[a+2]);uv.push(s,st[a+3],st[a+4]);
    }
    if(j)indices.push(b-2,b-1,b,b,b-1,b+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('jet',new T.Float32BufferAttribute(uv,3));g.setIndex(indices);
  const time={value:0};
  const m=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
    uniforms:{time,jetSize:{value:shower?.00172:.0058}},
    vertexShader:`
      attribute vec3 jet;
      varying vec3 strand;
      uniform float time,jetSize;
      void main(){
        strand=jet;
        vec4 p=modelViewMatrix*vec4(position,1.);
        float wave=.17*sin(26.*jet.z-time*22.+jet.y);
        p.x+=jet.x*jetSize*(1.+wave-.26*jet.z);
        p.x+=jet.z*jetSize*.66*sin(time*7.+jet.z*12.+jet.y);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform float time;
      varying vec3 strand;
      void main(){
        float pulse=.5+.5*cos(164.*strand.z-42.*time+strand.y);
        float rim=.5+.5*strand.x;
        float alpha=mix(.54,.08+.88*pulse,strand.z);
        gl_FragColor=vec4(mix(vec3(.27,.57,.64),vec3(.88,.99,1.),rim),alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  m.forceSinglePass=true;
  water.add(new T.Mesh(g,m));
  const ring=new T.InstancedMesh(new T.RingGeometry(.875,1,14).rotateX(-PI/2),
    new T.MeshBasicMaterial({transparent:true,opacity:.5,color:0xcdedfb,depthWrite:false}),
    shower?jets.length:3);
  ring.instanceMatrix.setUsage(T.DynamicDrawUsage);ring.frustumCulled=false;water.add(ring);
  let stop=-Infinity;
  const mat=new T.Matrix4();
  function update(t){
    water.visible=t<stop;
    if(!water.visible)return;
    time.value=t;
    for(let j=0;j<ring.count;j++){
      const i=(j%jets.length)*3,f=(t*2.44+j*.381966)%1;
      const r=(shower?.073:.041)*(.09+f);
      mat.makeScale(r,1,r).setPosition(points[i],ground+.002,points[i+2]);
      ring.setMatrixAt(j,mat);
    }
    ring.instanceMatrix.needsUpdate=true;
  }
  return {update,on:t=>t<stop,toggle(t){stop=t<stop?-Infinity:t+10;update(t)}};
}
