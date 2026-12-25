import * as T from 'three';
import {canvas,texture} from './kit.js';

const {PI,sin,cos,sqrt,max,min}=Math;
const both=[-1,1], white=0xffffff, charcoal=0x242b34, chrome=0xbfc6c6;
const frame=0x677c7f, dark=0x465c60, cream=0xf5eddb, wine=0xad2035;
const turn=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
const flat=turn(-PI/2,0,0),up=new T.Vector3(0,1,0);

// One atlas for the six residents. Textiles occupy the top half, and
// personal ephemera share the rest. Everything is generated locally.
let fabrics;
function swatches(){
  if(fabrics)return fabrics;
  const size=384,g=canvas(size*4);
  let seed=5338;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function cell(i){
    g.restore();g.save();
    g.translate(i%4*size,Math.floor(i/4)*size);
    g.beginPath();g.rect(0,0,size,size);g.clip();
  }
  function fill(c,x=0,y=0,w=size,h=size){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function text(t,x,y,n,c,w=352){
    g.fillStyle=c;g.font='bold '+n+'px Arial';g.textAlign='center';g.fillText(t,x,y,w);
  }
  g.save();fill('#fff',0,0,size*4,size*4);
  for(let id=1;id<=7;id++){
    cell(id);
    if(id===2 || id===3){
      // Two-colour gingham with a fine contrasting pinstripe.
      const period=id===2?64:96;
      for(let i=0;i<384;i+=period){
        fill('#10243940',i,0,period*.39,384);
        fill('#1620394c',0,i,384,period*.39);
        fill('#09254d80',i+period*.54,0,2);
        fill('#11245370',0,i+period*.54,384,2);
        fill('#fff7d990',i+period*.76,0,4);
        fill('#fff7d990',0,i+period*.76,384,4);
        if(id===3)fill('#71381d76',0,i+period*.68,384,5);
      }
    }
    if(id===4){
      for(let k=0;k<11;k++){
        fill('#23405751',0,k*36,384,12);
        fill('#193e6b9b',0,k*36+16,384,2);
      }
      for(const y of [19,356])fill('#ffefcb',0,y,384,7);
    }
    if(id===5){
      for(let j=0;j<7;j++)for(let i=0;i<6;i++){
        const x=i*64+j%2*32,y=j*61;
        g.save();g.translate(x,y);g.rotate(rand()*2);
        for(let k=0;k<6;k++){
          g.fillStyle=['#536d67a0','#c8717788','#42508080'][i%3];
          g.beginPath();g.ellipse(0,10,4,9,0,0,2*PI);g.fill();g.rotate(PI/3);
        }
        g.restore();
      }
    }
    if(id===6){
      fill('#dcae72');
      for(let k=0;k<180;k++)fill(k%2?'#63371156':'#fff2ba63',0,k*2.14,384,.92);
      for(let k=0;k<13;k++)fill('#61422361',k*32,0,1.7);
      for(const i of [3,368]){fill('#8c3637',i,0,12);fill('#ffb469',i+6,0,2);}
    }
    if(id===7){
      for(let j=0;j<360;j++){
        const y=rand()*size;
        g.strokeStyle=j%2?'#fef9e62c':'#4f281612';g.beginPath();g.moveTo(0,y);
        g.bezierCurveTo(120,y-16,180,y+17,390,y+10*rand());g.stroke();
      }
    }else{
      for(let j=0;j<size;j+=3){
        fill('#15354114',j,0,1);fill('#78542c11',0,j,size,1);
      }
    }
    for(let k=0;k<5400;k++)fill(k%2?'#fffbec58':'#102c4222',rand()*size,rand()*size,2,1.5);
  }
  for(let i=0;i<3;i++){
    cell(i+8);fill('#3c494e');fill('#f7f1df',7,16,370,352);
    fill('#ab182f',7,16,117,352);
    text('B8',65,255,182,'#fff',96);
    text('KTX BÁCH KHOA',249,115,77,'#30435d',218);
    text('0'+(i+1),248,313,209,'#263344',202);
    for(const x of [16,362])fill('#9ca39c',x,178,7,21);
  }
  cell(11);fill('#a7102b');text('HUST',192,226,117,'#fff');
  fill('#ffe19c',29,253,326,8);text('BÁCH KHOA HÀ NỘI',192,304,31,'#fff6da');
  cell(12);fill('#e0bc87');fill('#895633',0,33,384,9);fill('#895633',0,342,384,9);
  text('MÌ TÔM',192,170,91,'#ac2927');text('TÔM CHUA CAY',192,228,34,'#513121');
  text('30 GÓI',289,301,38,'#75452e',142);
  for(let i=0;i<35;i++)fill('#49362e',24+i*3,266,1+rand()*2,51);
  cell(13);fill('#fffaf1');fill('#305e7f',0,0,384,62);
  text('LỊCH HỌC',192,47,37,'#fff');
  for(let j=0;j<8;j++)for(let i=0;i<6;i++){
    const x=16+59*i,y=77+36*j;
    fill(rand()<.39?['#e6b1ae','#9dd0c7','#bed8ee','#edce88'][j%4]:'#e2e5de',x,y,56,32);
    if(rand()<.68)for(let k=0;k<3;k++)fill('#364e6d73',x+6,y+7+k*6,14+rand()*27,2);
  }
  cell(14);fill('#173950');fill('#b42430',23,0,9,384);
  text('ĐẠI HỌC BÁCH KHOA HÀ NỘI',210,50,22,'#fff',300);
  text('GIẢI TÍCH',209,168,63,'#fff1be',287);text('I',203,233,52,'#fff',230);
  for(let j=0;j<18;j++)fill('#8cb5c9',87+j*14,310+23*sin(j*.39),4,32);
  cell(15);fill('#e7eef1');fill('#a5c9d6',16,14,352,310);
  fill('#ffe2a4',234,63,56,56);
  for(let i=0;i<9;i++)fill(i%2?'#799a87':'#617f86',16+39*i,164+42*sin(i),40,94);
  fill('#974735',64,186,255,104);fill('#e3d6af',74,196,235,88);
  for(let i=0;i<11;i++)fill('#487682',85+20*i,204,11,74);
  fill('#487451',16,269,352,55);text('HÀ NỘI',192,365,27,'#5a443a');
  g.restore();fabrics=texture(g);return fabrics;
}

// Soft-sided boxes are graded by distance from the stitched perimeter.
// The mattress has a narrow welt, the pillow a sunken centre and the
// quilt a few large wrinkles, with smaller creases following its hem.
function bedding(kind){
  const pillow=kind==='pillow',quilt=kind==='quilt';
  const g=new T.BoxGeometry(1,1,1,quilt?18:14,2,quilt?15:10);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)*2,y=p.getY(i)*2,z=p.getZ(i)*2;
    const puff=sqrt(max(0,(1-x*x)*(1-z*z)));
    const fold=sin(8*x+5*z)+.4*cos(24*z-6*x)+.55*sin(16*x-4*z);
    let a=x,b=y,c=z;
    if(pillow){
      a*=1-.078*z**8-.025*y**2;c*=1-.09*x**8-.033*y**2;
      b*=.155+.93*puff-.18*Math.exp(-8*(x*x+z*z));
      b+=.047*fold+.032*sin(26*x+15*z)*(1-puff);
    }else if(quilt){
      a*=1-.052*z**8-.026*y**2;
      c*=1-.036*x**8-.03*y**2;
      b*=.48+.53*sqrt(puff);
      b+=.14*fold+.182*sin(6*x-4*z)*sin(9*z);
      c+=.04*sin(5*x+z)+.02*sin(8*x+4*z);
    }else{
      a*=1-.022*z**12-.015*y**6;c*=1-.014*x**12-.01*y**6;
      b*=.849+.136*sqrt(puff);b+=.013*fold;
    }
    p.setXYZ(i,a*.5,b*.5,c*.5);
  }
  g.computeVertexNormals();return g;
}
function pleats(tied){
  const g=new T.PlaneGeometry(1,1,36,11),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),drift=.5-y;
    const a=14*PI*x+1.44*sin(2*y+x)+.4*sin(17*x+4*y);
    const gather=tied?1-.59*Math.exp(-((y+.084)**2)/.023):1;
    const edge=drift*(.015*sin(a)+.018*sin(5*x+4*y));
    p.setXYZ(i,x*gather,y+edge,gather*(.027*sin(a)+.011*sin(2*a)+.015*sin(9*x+y)));
  }
  g.computeVertexNormals();return g;
}
function cushion(){
  const g=new T.BoxGeometry(1,1,1,4,3,4),p=g.attributes.position;
  for(let j=0;j<p.count;j++){
    const a=p.getX(j),b=p.getY(j),c=p.getZ(j);
    p.setXYZ(j,a*(1-.115*(b*2)**6-.13*(c*2)**4),
      b*(1-.075*(a*2)**6-.071*(c*2)**4),c*(1-.118*(a*2)**4-.088*(b*2)**4));
  }
  g.computeVertexNormals();return g;
}

function contact(){
  const g=canvas(128),shade=g.createRadialGradient(64,64,0,64,64,64);
  for(const [stop,a] of [[0,.83],[.33,.56],[.6,.26],[.82,.065],[1,0]])
    shade.addColorStop(stop,'rgba(18,13,16,'+a+')');
  g.fillStyle=shade;g.fillRect(0,0,128,128);
  return new T.MeshBasicMaterial({map:texture(g),transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
}

function batches(root) {
  const map=swatches(), second={value:0}, evening={value:0};
  function material(metal=false,curtain=false,veil=false) {
    const m=new T.MeshPhongMaterial({map,specular:metal?0x3d4141:0x090908,
      shininess:metal?37:12,side:curtain?T.DoubleSide:T.FrontSide,
      transparent:veil,opacity:veil ? .37 : 1,depthWrite:!veil});
    m.forceSinglePass=true;
    m.customProgramCacheKey=()=>curtain?'b8-curtain':'b8-diffuse';
    m.onBeforeCompile=s=>{
      s.uniforms.b8Time=second;s.uniforms.b8Night=evening;
      s.vertexShader='attribute float swatch; uniform float b8Time;\n'+s.vertexShader.replace(
        '#include <uv_vertex>','#include <uv_vertex>\n'+
        'vMapUv = (vec2(mod(swatch,4.),3.-floor(swatch/4.))+.023+.954*vMapUv)*.25;');
      if(curtain) s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n'+
        'transformed.z+=.009*(.5-position.y)*sin(1.52*b8Time+instanceMatrix[3].z+4.*position.x+position.y);');
      s.fragmentShader='uniform float b8Night;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
        'vec3 nWorld=(vec4(normal,0.)*viewMatrix).xyz;\n'+
        'float overhead=.84+.26*nWorld.y;\n'+
        'vec3 lamps=mix(vec3(.98,.956,.92),vec3(1.,.912,.79),b8Night);\n'+
        'outgoingLight=.48*outgoingLight+diffuseColor.rgb*overhead*lamps*(.43+.18*b8Night);\n'+
        '#include <opaque_fragment>');
    };
    return m;
  }
  const fabric=material(),metal=material(true),fold=material(false,true);
  const shapes={
    box:[new T.BoxGeometry(),fabric],rail:[new T.CylinderGeometry(.5,.5,1,12),metal],
    ball:[new T.SphereGeometry(.5,10,7),fabric],bag:[cushion(),fabric],
    pipe:[new T.TorusGeometry(.417,.083,6,16),metal],
    mattress:[bedding('mattress'),fabric],quilt:[bedding('quilt'),fabric],pillow:[bedding('pillow'),fabric],
    label:[new T.PlaneGeometry(),fabric],tied:[pleats(true),fold],hanging:[pleats(false),fold],
    net:[pleats(false),material(false,true,true)],ao:[new T.PlaneGeometry(),contact()],
    lamp:[new T.BoxGeometry(),new T.MeshBasicMaterial()]
  };
  const parts={},obj=new T.Object3D(),color=new T.Color();
  function put(shape,x,y,z,w,h,d,tint,yaw=0,cell=0){
    obj.position.set(x,y,z);
    obj.scale.set(w,h,d);
    if(typeof yaw==='number')obj.rotation.set(0,yaw,0);else obj.quaternion.copy(yaw);
    obj.updateMatrix();
    (parts[shape]??=[]).push([obj.matrix.clone(),tint,cell]);
  }
  function finish(){
    for(const [name,list] of Object.entries(parts)){
      const [geo,mat]=shapes[name],mesh=new T.InstancedMesh(geo,mat,list.length);
      mesh.name='B8 · '+name;
      const uv=new T.InstancedBufferAttribute(new Float32Array(list.length),1);
      geo.setAttribute('swatch',uv);
      list.forEach(([matrix,tint,cell],i)=>{
        mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(tint));uv.setX(i,cell);
      });
      mesh.receiveShadow=!mat.transparent;
      mesh.castShadow=name==='mattress'||name==='bag';
      root.add(mesh);
    }
    return (t,night)=>{second.value=t;evening.value=night;};
  }
  return {put,finish};
}

// The doorway faces -Z. Across each berth, +u always points into the
// aisle, and v is the longitudinal offset along the room's Z axis.
export function bunks(root){
  const {put,finish}=batches(root),blocks=[];
  const low=.416,high=1.615;
  const palettes=[
    [0xc6dade,0x74acce,2],[0xecd8b7,0x8da490,3],[0xaabccd,0x465f84,4],
    [0xe1e6c9,0xf4d8c6,5],[0xc9d4dd,0x7893af,3],[0xe9dbcd,0xb38174,2]
  ];
  function bunk(id,X,Z,side){
    const yaw=side*PI/2, at=(u,y,v)=>[X+u*side,y,Z+v];
    const item=(name,u,y,v,...args)=>put(name,...at(u,y,v),...args);
    const box=(...args)=>item('box',...args);
    const rod=(a,b,d,c=frame)=>{
      const p=new T.Vector3(...at(...a)),q=new T.Vector3(...at(...b)).sub(p);
      const h=q.length();p.addScaledVector(q,.5);
      put('rail',p.x,p.y,p.z,d,h,d,c,new T.Quaternion().setFromUnitVectors(up,q.normalize()));
    };
    const path=(points,d,c=frame)=>{
      for(let k=1;k<points.length;k++)rod(points[k-1],points[k],d,c);
      for(let k=1;k<points.length-1;k++)item('ball',...points[k],d,d,d,c);
    };
    const ao=(u,y,v,w,d)=>{
      const a=max(-.56,u-w/2),b=min(.71,u+w/2);
      item('ao',(a+b)/2,y,v,b-a,d,1,white,flat);
    };
    const label=(u,y,v,w,h,i)=>item('label',u,y,v,w,h,1,white,yaw,i);
    // Full spans. The additional collision strip on the aisle side covers
    // only the sloping ladder, keeping the rest of the passage open.
    blocks.push([X,Z,1.04,2.04],[X+side*.593,Z-.674,.149,.466]);
    ao(0,.003,0,1.47,2.22);
    for(const u of [-.494,.494])for(const v of [-.994,.994]){
      rod([u,.028,v],[u,2.068,v],.046);
      item('rail',u,.033,v,.052,.066,.052,charcoal);
      item('rail',u,2.065,v,.049,.019,.049,dark);
      for(const h of [low,high]) {
        item('rail',u,h-.04,v,.05,.061,.05,dark);
        if(u>0)for(const dy of [-.013,.012])
          item('ball',.518,h-.04+dy,v,.012,.015,.015,chrome);
      }
      ao(u,.004,v,.193,.19);
    }
    for(let j=0;j<2;j++){
      const n=2*id+j,h=j?high:low;
      for(const s of both){
        box(s*.493,h-.035,0,.04,.076,1.982,frame);
        box(s*.494,h-.066,0,.041,.009,1.979,dark);
        box(0,h-.032,s*.992,.975,.063,.039,dark);
        for(const dy of [.184,.39])rod([-.49,h+dy,s*.994],[.49,h+dy,s*.994],.028);
        for(const u of [-.298,-.101,.101,.298])
          rod([u,h+.184,s*.994],[u,h+.39,s*.994],.017);
      }
      for(const v of [-.636,-.203,.203,.636])box(0,h-.032,v,.958,.047,.033,dark);
      for(let k=0;k<13;k++)
        box(0,h+.001,(k-6)*.149,.947,.02,.145,[0xb98755,0xc49360,0xcaa678,0xb48057][(k+n)%4],0,7);
      const [sheet,blanket,pattern]=palettes[n],m=h+.112;
      item('mattress',0,h+.061,0,.938,.101,1.925,sheet,0,n===3?5:1);
      box(.466,h+.059,0,.007,.006,1.871,cream);
      // Bamboo sleeping mats, fitted sheets, folded or partially opened
      // quilts, odd pillows and a rolled blanket give each bed its own use.
      if(n===0||n===3)box(0,m,.004,.914,.007,1.884,white,0,6);
      const p=.697-(n%3)*.013;
      ao(-.041,m+.006,p,.808,.542);
      item('pillow',-.059,m+.066,p,.655,.161,.408,n===2?cream:sheet,.053*sin(n-1),n%3===0?4:1);
      if(n===1||n===4)item('pillow',-.163,m+.143,p+.044,.494,.148,.327,cream,-.12,5);
      const folded=n===0||n===2||n===5;
      if(folded){
        ao(0,m+.006,-.664,.984,.639);
        for(let f=0;f<2;f++)item('quilt',-.017,m+.047+f*.09,-.655+.015*f,
          .793-.027*f,.127,.521,blanket,.029*(f-1),pattern);
        if(n===0){
          item('bag',.051,m+.254,-.659,.398,.068,.249,0x223145,.09,1);
          item('bag',.072,m+.311,-.647,.381,.06,.218,cream,.046,4);
        }
      }else{
        ao(0,m+.006,-.244,1.059,1.632);
        item('quilt',.012,m+.046,-.208,.922,.114,1.315,blanket,.015*sin(n),pattern);
        item('quilt',.026,m+.097,.342,.888,.092,.221,cream,.031*sin(n),4);
      }
      if(n===2||n===5) {
        item('rail',-.343,m+.08,.078,.17,.743,.17,sheet,turn(PI/2,0,0),4);
        for(const s of both)item('ball',-.343,m+.08,.078+s*.368,.161,.163,.068,cream);
      }
      // Postcards, taped schedules and inset shelves on the wall side.
      const wall=-.552,sy=m+.417;
      if(n%3===0) {
        label(wall,sy,-.21,.353,.27,13);
        for(const k of [-1,1])box(wall+.003,sy+.129,-.21+.13*k,.005,.022,.056,0xdcd0a8,turn(.12*k,0,0));
      }else if(n%3===1) {
        for(let k=0;k<3;k++) {
          const v=-.424+k*.173,y=sy+.054+sin(k*4)*.041;
          label(wall,y,v,.134,.161,k===1?11:15);
          box(wall+.005,y+.077,v,.006,.017,.046,cream,turn(.18,0,0));
        }
      }
      if(n!==3 && n!==4){
        box(-.436,sy,.511,.236,.024,.588,0xd2a66b,0,7);
        for(const k of both)rod([-.548,sy-.156,.511+k*.216],[-.369,sy-.021,.511+k*.216],.013,dark);
        for(let k=0;k<5;k++){
          const ht=.169+.016*((k+id)%4),v=.28+.032*k;
          box(-.428,sy+.012+ht/2,v,.147,ht,.031,[0xaf2f35,cream,0x354c67,0xd7904c,0x375050][(n+k)%5]);
          box(-.353,sy+.048,v,.005,.012,.024,cream);
        }
        item('rail',-.418,sy+.116,.677,.073,.206,.073,n===2?0x50908c:chrome);
        item('rail',-.418,sy+.229,.677,.071,.024,.071,charcoal);
        item('rail',-.418,sy+.205,.677,.074,.009,.074,0xf0f0ef);
      }
    }
    // Number plate and rail end connections. The curved upper guard
    // stops before the ladder opening and returns to the top side rail.
    label(.516,high-.035,.657,.194,.057,id+8);
    for(let k=0;k<8;k++)item('ball',.517,high-.04,k*.174-.87,.008,.012,.012,chrome);
    path([[.491,high,-.396],[.491,1.927,-.396],[.491,1.97,-.387],
      [.491,1.993,-.353],[.491,2,-.31],[.491,2,.991]],.034);
    rod([.491,1.845,-.391],[.491,1.845,.99],.026);
    rod([.491,high,.271],[.491,2,.271],.027);
    for(const v of [-.865,-.482]){
      path([[.649,.023,v],[.532,1.53,v],[.526,1.576,v],[.509,high,v]],.034,dark);
      item('rail',.649,.022,v,.041,.04,.041,charcoal);
      item('ball',.531,high-.033,v,.024,.023,.023,chrome);
      ao(.624,.004,v,.149,.129);
    }
    for(let j=1;j<=5;j++){
      const y=.266*j,u=.649-.077*y;
      rod([u,y,-.864],[u,y,-.481],.031,chrome);
      box(u,y+.011,-.673,.04,.014,.286,charcoal);
      for(let r=-2;r<=2;r++)box(u+.007*r,y+.019,-.673,.002,.003,.282,0x575e62);
    }

    // Hand-sewn rings clip the privacy curtain to a line below the deck.
    // Leave the opening on the ladder side. The second bunk also has an
    // upper, translucent mosquito net hanging on a removable extension.
    const curtain=[0x627f98,0x6a9293,0x846958][id];
    rod([.46,1.526,-.99],[.46,1.526,.99],.008,chrome);
    const width=id===1?.781:.394, mid=.932-width*.5;
    for(let k=0;k<7;k++)
      item('pipe',.46,1.515,mid+width*(k/6-.5),.038,.038,.038,chrome);
    item(id===1?'hanging':'tied',.456,1.02,mid,width,.969,1,curtain,yaw,1);
    if(id!==1){
      box(.49,.94,mid,.045,.036,.174,cream);
      item('ball',.516,.944,mid+.049,.034,.047,.061,curtain);
    }
    if(id===1){
      for(const u of [-.49,.49]){
        for(const v of [-.983,.983])rod([u,2.05,v],[u,2.817,v],.017,chrome);
        rod([u,2.796,-.987],[u,2.796,.987],.009,chrome);
      }
      for(const s of both) {
        rod([-.49,2.796,s*.984],[.49,2.796,s*.984],.009,chrome);
        item('net',0,2.29,s*.941,.946,1.007,.61,0xd8ece9,0,1);
      }
      item('net',0,2.791,0,.974,1.94,.64,0xdbf0e9,flat,1);
      item('net',.455,2.29,.673,.516,1.007,.71,0xf5fcf6,yaw,1);
      item('net',.455,2.29,-.741,.393,1.007,.71,0xe4f6e9,yaw,1);
    }
    // Personal towel draped over the guard, with a folded return.
    if(id!==1){
      const v=id===0?.024:.44;
      item('hanging',.535,1.801,v,.327,.41,.394,id?0xe1ae8a:0xe6e4da,yaw,4);
      item('hanging',.453,1.858,v,.323,.299,.369,id?0xe1ae8a:0xe6e4da,yaw,4);
      item('bag',.493,2.009,v,.104,.044,.343,id?0xe1ae8a:0xe6e4da,0,1);
    }
    // Clip light, charging lead, exercise book, and a student's phone.
    const vLight=id===1?-.396:.235;
    box(-.25,1.527,vLight,.323,.032,.046,dark);
    item('lamp',-.25,1.507,vLight,.292,.012,.029,0xffefd3);
    path([[-.41,1.511,vLight],[-.507,1.478,vLight],[-.53,1.293,vLight-.117],
      [-.526,1.087,vLight-.16],[-.551,1.007,vLight-.13]],.005,charcoal);
    if(id!==2){
      item('bag',.293,.546,.28,.089,.018,.164,charcoal,.1);
      box(.293,.556,.28,.079,.003,.147,0x45637c,.1);
      path([[.302,.545,.197],[.397,.55,.171],[.451,.54,.087],[.498,.514,.069],
        [.534,.437,.049],[.534,.318,.07],[.505,.24,.107]],.004,cream);
      if(id===0){
        box(-.042,.549,.146,.164,.032,.238,cream,-.17);
        item('label',-.042,.566,.146,.167,.241,1,white,turn(-PI/2,yaw-.17,0),14);
      }
    }
    // A canvas backpack hung from the end crossbar. The curved zip and
    // front pocket project towards the room entrance, away from the bed.
    if(id===1){
      const v=1.07;
      path([[-.18,1.253,v],[-.177,1.363,v],[-.161,1.391,v],
        [-.086,1.391,v],[-.074,1.357,v],[-.074,1.266,v]],.021,0x253340);
      rod([-.136,1.39,.996],[-.136,1.39,v],.023,chrome);
      rod([-.136,1.39,.996],[-.136,1.561,.996],.016,chrome);
      item('bag',-.127,1.091,v,.337,.471,.145,0x2d4151,0,1);
      item('bag',-.127,1.026,v+.063,.277,.214,.08,0x253541,0,1);
      path([[-.269,1.064,v+.087],[-.249,1.204,v+.074],[-.212,1.25,v+.068],
        [-.076,1.266,v+.061],[-.007,1.216,v+.069],[.013,1.064,v+.078]],.007,0x162834);
      box(-.127,1.098,v+.101,.232,.007,.009,0x979fa4);
      box(-.216,1.084,v+.109,.009,.029,.005,chrome);
      item('label',-.132,1.175,v+.076,.099,.063,1,white,0,11);
    }
    // A moulded suitcase and a small lidded storage container use the
    // 34 cm void below each lower bunk. The third resident keeps a carton.
    const suitcase=[0x36516b,0x6c5362,0x52615f][id];
    item('bag',.049,.159,.611,.701,.267,.478,suitcase);
    ao(.065,.006,.611,1.003,.67);
    for(let j=-3;j<=3;j++)box(.4,.154,.611+j*.049,.009,.168,.021,suitcase);
    for(const s of both) {
      box(.049,.163,.611+s*.16,.718,.281,.027,charcoal);
      item('ball',.319,.032,.611+s*.158,.061,.06,.051,charcoal);
      item('rail',.422,.153,.611+s*.081,.013,.027,.013,chrome);
    }
    rod([.421,.153,.528],[.421,.153,.695],.023,charcoal);
    if(id===2) {
      box(.043,.141,-.584,.558,.273,.473,0xcca577);
      box(.043,.278,-.584,.562,.007,.067,0xd7bf94);
      label(.324,.141,-.584,.463,.27,12);
    }else{
      item('bag',.016,.143,-.563,.676,.266,.523,id?0x9aa99e:0xa8b6bf);
      box(.016,.279,-.563,.678,.033,.525,id?0x466b5b:0x537185);
      box(.355,.246,-.563,.017,.068,.147,cream);
      box(.366,.242,-.563,.024,.026,.097,0x687b7e);
      for(let k=-2;k<=2;k++)box(.352,.132,-.563+.083*k,.009,.152,.013,id?0x82958d:0x8e9eac);
    }
    ao(.022,.004,-.563,1.013,.793);
    for(const s of both){
      const v=.045+s*.079,shoe=id===0?0xe7e2d4:id===1?0x293547:0x304553;
      const u=.412+s*.014;
      ao(u,.005,v,.399,.188);
      item('bag',u,.021,v,.267,.037,.111,id===1?0x1b2534:cream);
      if(id!==1){
        item('bag',u-.002,.058,v,.265,.067,.109,shoe,0,1);
        item('bag',u-.063,.088,v,.148,.091,.104,shoe);
        item('ball',u-.081,.121,v,.082,.026,.061,0x38404a);
        for(let j=0;j<4;j++)box(u-.014+j*.014,.115-j*.008,v,.006,.004,.059,cream,.12*s);
      }else{
        item('bag',u+.046,.057,v,.091,.065,.114,0x35486a);
        for(const d of [-.022,0,.022])box(u+.048+d,.089,v,.006,.007,.083,cream);
      }
    }
    // A sports shirt on a wire hanger beside the head of the right bed.
    if(id===2) {
      const v=1.052;
      path([[.016,1.722,v],[.016,1.783,v],[.008,1.814,v],[-.014,1.823,v],
        [-.034,1.814,v],[-.041,1.785,v]],.007,chrome);
      rod([-.03,1.799,.988],[-.03,1.799,v],.021,dark);
      path([[-.218,1.655,v],[.015,1.725,v],[.233,1.655,v],[-.218,1.655,v]],.008,chrome);
      item('hanging',.014,1.354,v,.405,.624,.829,wine,0,1);
      item('bag',.014,1.65,v,.443,.109,.073,wine,0,1);
      for(const s of both){
        item('bag',.012+s*.236,1.57,v,.112,.186,.072,wine,turn(0,0,s*side*.42),1);
        item('bag',.012+s*.267,1.496,v,.116,.017,.073,cream,turn(0,0,s*side*.42));
      }
      item('ball',.015,1.699,v+.011,.136,.038,.051,cream);
      item('label',.02,1.541,v+.049,.145,.078,1,white,0,11);
    }
  }
  bunk(0,-1.834,-1.27,1);
  bunk(1,-1.834,-3.48,1);
  bunk(2,1.834,-1.27,-1);
  return {blocks,update:finish()};
}
