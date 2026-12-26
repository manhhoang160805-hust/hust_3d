import * as T from 'three';
import {batch,canvas,texture} from './kit.js';
import {bunks} from './b8-bunks.js';
import {wetroom} from './b8-wetroom.js';

// Local frame of each bay: the doorway is (0,0), the rear wall is at -7.50.
// Clear dimensions include the two wet cubicles and all the furniture.
const X=311,Z=-20.18,Z0=Z-2.16,offset=4.44;
const H=3.32,BASE=.55,Y=i=>BASE+H*i,levels=4;
const {PI}=Math,signs=[-1,1],clamp=T.MathUtils.clamp;
const up=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-PI/2);
const lime=0xeee6cd,ink=0x29424d,mint=0xb5c7af,steel=0x748384,white=0xfffdf1;
const jug=[-1.318,-7.225,.367,.367];
const cupboards=[-2.11,-6.12,.56,2.32],table=[2.082,-3.36,.61,1.66],chair=[1.43,-3.34,.4,.41];
const sideOf=x=>x<X?-1:1;
const origin=x=>X+sideOf(x)*offset;
const story=y=>1+clamp(Math.round((y-BASE)/H),0,levels-1);
const number=(x,f)=>100*f+(x<X?7:8);

function roomPaint(map=null){
  const mat=new T.MeshLambertMaterial({map});
  mat.onBeforeCompile=s=>{
    // Vary the plaster near the slab and the skirting. Use world coordinates
    // so separate wall segments share the same grain and ambient shading.
    s.vertexShader='varying vec3 b8point;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nb8point=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='varying vec3 b8point;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float height=mod(b8point.y-.55,3.32);
      float softEdge=1.-.145*(1.-smoothstep(.0,.26,min(height,abs(3.13-height))));
      float grain=fract(52.982*fract(dot(floor(b8point.xz*180.)+b8point.y*135.,vec2(.06711,.00584))));
      float paint=.989+.022*grain;
      vec3 base=outgoingLight*.56+diffuseColor.rgb*vec3(.495,.487,.454);
      outgoingLight=base*paint*mix(softEdge,1.,.67*abs((vec4(normal,0.)*viewMatrix).y));
      #include <opaque_fragment>
    `);
  };
  return mat;
}
let floorTiles;
function tileFinish(){
  if(floorTiles)return floorTiles;
  const c=canvas(1024,1600),u=64;
  let seed=796;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  c.fillStyle='#877f74';c.fillRect(0,0,1024,1600);
  for(let r=0;r<25;r++)for(let j=0;j<16;j++){
    const x=j*u,y=r*u;
    const g=c.createLinearGradient(x,y,x+u,y+u);
    g.addColorStop(0,'#efe8d3');g.addColorStop(.5,'#ded4bd');g.addColorStop(1,'#d3c6b0');
    c.fillStyle=g;c.fillRect(x+.7,y+.7,62.8,62.8);
    c.fillStyle='rgba(91,71,58,'+rand()*.11+')';c.fillRect(x+1,y+1,62,62);
    for(let k=0;k<82;k++){
      c.fillStyle=rand()>.48?'#6850391d':'#ffffff3b';
      c.fillRect(x+rand()*63,y+rand()*63,rand()*2.4,.7);
    }
  }
  // Contact shadows of furniture and wall junctions, in the floor's UV frame.
  c.save();c.scale(1024/4.8,1600/7.5);c.translate(2.4,7.5);
  for(const [x,z,w,d] of [cupboards,table,chair,jug,[-1.83,-2.35,1.03,4.37],[1.83,-1.28,1.06,2.05],
    [1.55,-6.15,1.68,2.6],[-2.5,-3.75,.17,8],[2.5,-3.75,.17,8],[0,-7.6,5,.17]]){
    for(let j=0;j<16;j++){
      const a=.025*j;c.fillStyle='rgba(42,33,31,'+.106*(1-j/16)+')';
      c.beginPath();c.roundRect(x-w/2-a,z-d/2-a,w+2*a,d+2*a,.02+a);c.fill();
    }
  }
  c.restore();floorTiles=texture(c);return floorTiles;
}

function lockers(root,B){
  const {box}=B;
  const [cx,cz,w,d]=cupboards;
  const paint=[0x86a4a5,0x84a3a1,0x92aba6,0x8ca7a3];
  const doors=[];
  box(cx,.094,cz,w-.044,.156,d-.053,ink);
  box(cx-w/2+.008,1.01,cz,.016,1.81,d,ink);
  for(let i=0;i<=4;i++)box(cx,1.015,cz-d/2+i*.58,w,1.82,.021,0x607e81);
  for(let i=0;i<=2;i++)box(cx,.127+i*.891,cz,w+.011,.035,d+.022,0x698688);
  for(let col=0;col<4;col++)for(let row=0;row<2;row++){
    const z=cz+.87-.58*col,y=.57+.89*row,n=col+1+row*4;
    box(cx,y-.107,z,.538,.018,.55,0x748c90);
    for(let k=0;k<3;k++)box(cx+.056,y-.063+.079*k,z,.382,.076,.409,
      [0xa1423e,0xc7bd9f,0x465670,0x739d92][(n+k)%4],(n-k%2)*.018,'inside');
    for(let k=0;k<5;k++)box(cx+.051,y-.29,z-.13+.061*k,.341,.262+k*.012,.053,
      [0xa68358,0x567b82,0x465368,0xe7e0b5,0x854234][k],0,'inside');
    const door=new T.Group();door.position.set(-1.816,y,z+.27);root.add(door);
    const parts=batch(door);parts.addMat('base',roomPaint());
    parts.box(0,0,-.268,.028,.848,.54,paint[(col+row)%4]);
    parts.box(.016,0,-.268,.009,.809,.502,paint[(col+row+1)%4]);
    for(let j=0;j<4;j++){
      parts.box(.022,.286-.032*j,-.27,.01,.017,.305,0x394e51);
      parts.box(.03,.293-.032*j,-.27,.012,.011,.316,0xb6c7bd);
    }
    for(const v of signs)parts.tube(.018,v*.299,-.004,.031,.092,steel);
    parts.box(.025,.068,-.413,.018,.076,.149,0x516467);
    parts.sign('0'+n,.036,.068,-.413,.132,.063,PI/2,'#e9e3cd','#2a393e','bold 92px Arial');
    parts.box(.043,-.027,-.46,.048,.03,.086,ink);
    for(const v of signs)parts.tube(.065,-.056,-.465+v*.014,.008,.043,0xe8e9da);
    parts.box(.066,-.092,-.465,.033,.05,.063,[0x997640,0xc39142,0x41516a][n%3]);
    parts.box(.085,-.093,-.465,.004,.018,.006,0x272529);
    parts.finish();doors.push({door,n,z});
  }
  // Woven duffel and strapped boxes on the shared cabinet top.
  for(const [z,h,c] of [[-5.36,.29,0x344965],[-6.17,.354,0xb29267],[-6.88,.245,0x8a5134]]){
    box(cx,1.927+h*.5,z,.478,h,.635,c,0,'inside');
    for(const k of signs)box(cx,1.927+h*.5,z+.18*k,.49,h+.012,.033,0x393c38);
    box(cx+.243,1.927+h*.5,z,.008,.096,.19,0xe5dfc6);
  }
  let selected=null;
  return {
    interaction(x,z,yaw){
      if(x>.31||z< -7.36||z> -4.82)return;
      if(yaw!=null&&Math.sin(yaw)>-.25)return;
      const col=clamp(Math.floor((-z-4.96)/.58),0,3);
      const options=doors.filter(d=>(d.n-1)%4===col);
      // E cycles the pair at the current column, then shuts both doors.
      const next=selected===options[0]?options[1]:selected===options[1]?null:options[0];
      return {label:next?'Mở tủ số '+next.n:'Đóng tủ',activate:()=>{selected=next}};
    },
    update(keep,x,z,dt){
      if(!keep||x>.35||Math.abs(z-cz)>1.53)selected=null;
      // Leave body clearance when the visitor approaches the hinged edge.
      const angle=Math.min(1.42,Math.asin(clamp((1.816+x-.123)/.54,0,1)));
      for(const item of doors){
        const target=item===selected?-angle:0;
        item.door.rotation.y=Math.max(-angle,T.MathUtils.damp(item.door.rotation.y,target,10,dt));
      }
    }
  };
}

// Build each furnishing set only on first approach. Keep the concrete
// structure at all distances. Each side shares one kit across four levels.
function inRange(p,side){
  return Math.abs(p.x-X-side*offset)<13&&p.z>Z0-9&&p.z<Z+18&&p.y<Y(levels)+1.56&&
    (Math.abs(p.x-X)<1.96||p.z>Z0||Math.sign(p.x-X)===side);
}
function furnish(scene,side){
  const group=new T.Group();group.name='B8 · Nội thất '+(side<0?'07':'08');scene.add(group);
  const beds=bunks(group),wet=wetroom(group),B=batch(group);
  const {box,rod,tube,sign,put}=B;
  B.addMat('inside',roomPaint());
  B.addMat('tile',roomPaint(tileFinish()));
  put('plane',0,.004,-3.75,4.8,7.5,1,white,up,'tile');
  const lockersHere=lockers(group,B);
  const blocks=[...beds.blocks,...wet.blocks,cupboards,table,chair,jug];
  for(const a of signs){
    const depth=a>0?4.834:7.5;
    box(a*2.391,.081,-depth*.5,.017,.162,depth,0x655b4f,0,'inside');
    box(a*2.396,.691,-depth*.5,.008,1.088,depth,mint,0,'inside');
    box(a*2.39,1.239,-depth*.5,.018,.025,depth,0x788679);
    box(a*2.394,3.06,-3.75,.012,.14,7.5,0xd9d4bd,0,'inside');
    box(a*1.87,3.087,-3.57,.073,.074,1.24,0xacaea0);
    box(a*1.87,3.046,-3.57,.053,.041,1.18,white,0,'light');
    rod([a*1.87,3.117,-3.57],[0,3.117,-3.57],.019,0xb0b5aa);
  }
  // Narrow study table between the single bunk and the basin.
  for(const s of signs)for(const j of signs){
    box(2.083+s*.251,.371,-3.36+j*.77,.044,.73,.044,ink);
    box(1.43+s*.153,.209,-3.34+j*.15,.034,.42,.034,0x394c58);
  }
  box(2.082,.723,-3.36,.61,.045,1.66,0x996337,0,'inside');
  box(2.082,.75,-3.36,.612,.009,1.66,0xc09b69,0,'inside');
  box(1.43,.433,-3.34,.4,.045,.41,0x9f6744,0,'inside');
  for(const s of signs)box(1.25,.617,-3.34+s*.16,.031,.42,.031,ink);
  box(1.245,.762,-3.34,.033,.155,.401,0xad8156,0,'inside');
  // Notebook PC, keys, handouts and a desk light.
  const screen=new T.Quaternion().setFromEuler(new T.Euler(0,0,-.23));
  box(2,.765,-3.34,.26,.019,.387,ink);
  box(2.153,.899,-3.34,.018,.27,.39,ink,screen);
  box(2.142,.903,-3.34,.003,.239,.363,0x7bc7df,screen,'light');
  for(let j=0;j<5;j++)for(let k=0;k<13;k++)box(1.957+.026*j,.778,-3.49+.025*k,.019,.005,.02,0x909c9b);
  for(let j=0;j<8;j++){
    const h=.22+.07*Math.sin(j*1.68);
    box(2.245,.757+h*.5,-4.065+j*.042,.198,h,.041,[ink,0x9f4738,0xc59c64,0x376f69][j%4],0,'inside');
    box(2.144,.79,-4.065+j*.042,.005,.016,.034,white,0,'inside');
  }
  box(1.966,.763,-2.87,.256,.015,.343,0xe4ddcb,.13,'inside');
  for(let j=0;j<12;j++)box(1.86+.017*j,.772,-2.864,.002,.001,.288,0x7696a2,.13);
  tube(2.262,.778,-2.68,.17,.044,0x5e827d);
  rod([2.262,.796,-2.68],[2.24,1.233,-2.79],.02,steel);
  rod([2.24,1.233,-2.79],[1.99,1.153,-2.927],.022,steel);
  tube(1.99,1.13,-2.927,.151,.098,0x568179);tube(1.99,1.078,-2.927,.144,.011,white,'light');
  box(2.365,1.72,-3.44,.043,.594,.956,0x805e3b);
  box(2.338,1.72,-3.44,.015,.543,.904,0xc2a06d,0,'inside');
  sign('BÁCH KHOA  ·  HÀ NỘI',2.325,1.914,-3.44,.837,.103,-PI/2,'#9e2631');
  for(let k=0;k<3;k++){
    const z=-3.706+.27*k;
    box(2.319,1.651,z,.009,.31,.233,0xfff8d8,new T.Quaternion().setFromEuler(new T.Euler(.09*(k-1),0,0)),'inside');
    for(let j=0;j<8;j++)box(2.312,1.547+j*.028,z,.006,.006,.16,0x697176);
    box(2.304,1.805,z,.017,.023,.02,0xa12731);
  }
  // Fan with a stationary stem and a three-blade rotor.
  tube(0,2.942,-3.57,.04,.365,steel);tube(0,3.084,-3.57,.166,.084,0xc1beb1);
  const fan=new T.Group();group.add(fan);fan.position.set(0,2.746,-3.57);
  const rot=batch(fan);
  rot.tube(0,0,0,.261,.134,0x91aaa1);rot.tube(0,-.059,0,.228,.049,0xc5d2c2);
  for(let j=0;j<3;j++){
    const yaw=2*PI*j/3;
    rot.box(.374*Math.cos(yaw),0,-.374*Math.sin(yaw),.57,.022,.134,0xa8bdb3,
      new T.Quaternion().setFromEuler(new T.Euler(.136,yaw,0,'YXZ')));
  }
  rot.finish();
  // A gathered curtain and a few hanging items by the rear window.
  rod([-1.68,2.595,-7.352],[.65,2.595,-7.352],.024,steel);
  for(let j=0;j<13;j++){
    const h=1.78+Math.sin(j*1.3)*.036;
    box(-1.575+j*.034,2.586-h/2,-7.351+.028*Math.sin(j*1.6),.055,h,.053,
      [0x6e9392,0x527875,0x90a8a2][j%3],.16*Math.sin(j*1.6),'inside');
  }
  box(-.533,.072,-7.486,2.594,.142,.022,0x67645b);
  box(-.533,.49,-7.494,2.594,.698,.011,mint,0,'inside');
  // A refillable jug, its hand pump and a drip tray on a low plastic stand.
  const [jx,jz]=jug;
  for(const a of signs)for(const b of signs)
    rod([jx+.17*a,.01,jz+.17*b],[jx+.128*a,.287,jz+.128*b],.037,0x3c807a,'inside',true);
  box(jx,.291,jz,.373,.053,.373,0x499387,0,'inside');
  tube(jx,.526,jz,.27,.416,0x457992,'inside');
  for(let k=0;k<4;k++)tube(jx,.362+k*.111,jz,.286,.028,0x59899f,'inside');
  tube(jx,.552,jz,.284,.119,0xe8eeea,'inside');
  tube(jx,.593,jz,.287,.018,0x428996,'inside');
  put('leaf',jx,.718,jz,.272,.146,.272,0x41738f,0,'inside');
  tube(jx,.792,jz,.103,.067,0x336193,'inside');
  tube(jx,.854,jz,.135,.098,white,'inside');
  tube(jx,.921,jz,.118,.051,0x5593aa,'inside');
  rod([jx,.857,jz+.059],[jx,.857,jz+.181],.023,white,'inside');
  tube(jx,.83,jz+.18,.024,.061,white,'inside');
  // Plants catch the light on the inside edge of the window sill.
  for(const [x,tint] of [[.266,0x975c40],[.049,0xdbdbc8]]){
    tube(x,.977,-7.446,.136,.131,tint,'inside');
    tube(x,1.042,-7.446,.152,.025,tint,'inside');
    tube(x,1.054,-7.446,.126,.008,0x423422);
    for(let k=0;k<11;k++){
      const a=k*2.399+x*3,h=.106+.006*k;
      const tilt=new T.Quaternion().setFromEuler(new T.Euler(.37+k*.065,a,0,'YXZ'));
      put('leaf',x+.049*Math.sin(a),1.064+h*.26,-7.446+.049*Math.cos(a),.05,h,.025,
        [0x477245,0x779762,0x738e49,0x436445][k%4],tilt,'inside');
    }
  }
  // The desk cable drops into a surface-mounted socket below the noticeboard.
  for(const z of [-3.16,-3.31]){
    box(2.368,1.084,z,.062,.104,.144,0xf2f0e8,0,'inside');
    for(const a of signs)box(2.335,1.085,z+.017*a,.006,.022,.009,ink);
  }
  box(2.308,1.085,-3.31,.068,.059,.06,ink);
  const lead=[[2.285,1.085,-3.31],[2.26,1.031,-3.315],[2.249,.897,-3.345],[2.269,.775,-3.438],
    [2.235,.762,-3.537],[2.162,.762,-3.61],[2.089,.763,-3.596],[2.05,.765,-3.528]];
  for(let k=1;k<lead.length;k++)rod(lead[k-1],lead[k],.008,ink);
  box(2.381,.544,-3.234,.022,1.012,.032,0xe5dbc3,0,'inside');
  // Thin cotton mat in front of the shower.
  box(.191,.011,-6.85,.657,.012,.692,0x49777a,0,'inside');
  for(let k=0;k<6;k++)box(.191,.018,-7.116+k*.108,.614,.002,.024,0x9eb5a7,0,'inside');
  const lighting=B.finish();
  let last=0;
  return {blocks,blocked:wet.blocked,doorMask:wet.doorMask,
    interaction:(x,z,yaw,level)=>wet.interaction(x,z,yaw,level)||lockersHere.interaction(x,z,yaw),
    update(t,night,p){
      const x=X+side*offset,dy=p.y-1.56;
      const visible=inRange(p,side);
      if(!visible&&!group.visible)return;
      group.visible=visible;
      group.position.set(x,Y(story(dy)-1),Z0);
      const localX=p.x-x,localZ=p.z-Z0;
      lockersHere.update(visible,localX,localZ,Math.min(.25,t-last));last=t;
      if(!visible)return;
      lighting(night);fan.rotation.y=t*3.36;
      beds.update(t,night);wet.update(t,night,story(dy)-1);
    }};
}

// Keep the original stepped footprint by the Trần Đại Nghĩa gate. The
// attached eastern wing remains an exterior volume in dorm-buildings.js.
export function buildB8(scene){
  const shell=new T.Group();shell.name='Ký túc xá B8';scene.add(shell);
  const B=batch(shell),{box,rod,tube,sign}=B;
  B.addMat('wall',roomPaint());
  const ochre=0xe5b667,faded=0xe5cf95,rail=0x436362;
  const run=3.24,foot=2.19,top=foot+run,landing=top+1.49;
  const seats=[],rooms=[null,null];
  const bay=x=>{
    const i=x<X?0:1;
    return rooms[i]??=furnish(shell,signs[i]);
  };
  const wall=(x,y,z,w,h,d,c=lime)=>box(x,y,z,w,h,d,c,0,'wall');
  const wallFace=Z0+.08,back=Z0-7.58;
  box(X,.226,Z-4.91,43.6,.265,9.81,0x847969);
  for(let i=0;i<3;i++)box(X,.175+i*.15,Z+.48-i*.32,3.82,.15,.97-.32*i,0xb7ab98);
  function window(x,y,z,w,h,closed){
    if(closed)box(x,y,z,w,h,.044,0x4b6062,0,'glass');
    for(const s of signs){
      wall(x+s*w/2,y,z,.049,h,.148,rail);
      wall(x,y+s*h/2,z,w+.1,.06,.149,rail);
    }
    for(let i=1;i<12;i++)box(x+w*(i/12-.5),y,z,i===6?.048:.014,h,.018,rail);
    for(const s of signs)box(x,y+s*h*.246,z,w,.019,.022,rail);
    wall(x,y-h/2-.042,z,w+.194,.078,.328,0xbaa98a);
  }
  for(let i=0;i<levels;i++){
    const y=Y(i);
    for(const s of signs){
      wall(X+s*11.84,y-.095,Z-4.91,19.92,.19,9.82,0xded3bc);
      wall(X+s*1.96,y+1.565,Z-5.978,.16,3.13,7.68);
      wall(X+s*21.72,y+1.565,Z-5.99,.16,3.13,7.66,ochre);
      for(let j=0;j<4;j++){
        const x=X+s*(offset+4.96*j);
        const col=x-s*2.48;
        wall(col,y+1.56,Z-.126,.264,3.13,.33,faded);
        tube(col+s*.216,y+1.56,Z-.022,.081,3.14,0x8d8a7b);
        for(let a=0;a<2;a++)tube(col+s*.216,y+.54+a*1.93,Z-.022,.096,.049,steel);
        wall(x,y+.292,Z-.12,4.963,.584,.16,ochre);
        wall(x,y+.611,Z-.121,4.977,.059,.234,lime);
        box(x,y+1.048,Z-.121,4.968,.059,.068,rail);
        for(let k=-7;k<=7;k++)box(x+.304*k,y+.831,Z-.12,.029,.418,.034,rail);
        if(j){
          wall(x,y+1.565,Z0-3.75,4.96,3.13,7.5,ochre);
          wall(x,y+1.565,back,4.959,3.13,.16,faded);
          window(x,y+1.682,back-.105,2.3,1.48,true);
          wall(x,y+1.09,wallFace,1.09,2.18,.145,rail);
          for(let k=0;k<10;k++)box(x,y+1.65+.047*k,wallFace+.084,.842,.019,.012,ink);
          box(x+s*.399,y+1.04,wallFace+.105,.051,.052,.075,0xc3b583);
          if((j+i+(s>0?1:0))%3===1){
            const line=Z-.42;
            rod([x-2.25,y+2.63,line],[x+2.25,y+2.63,line],.012,rail);
            for(let k=0;k<5;k++){
              const u=x-1.29+k*.59,h=.64+.21*Math.sin(k*i+.6);
              for(const a of signs)rod([u,y+2.614,line],[u+.227*a,y+2.442,line],.011,steel);
              box(u,y+2.435-h/2,line,.431,h,.053,[0xe7dfc9,0x415878,0xb56f64,0x5b7474,0xd6ba89][k]);
            }
          }
        }else{
          wall(x+s*2.48,y+1.565,Z0-3.75,.16,3.13,7.5);
          // Barred window over the free strip between lockers and shower.
          for(const [u,v] of [[-2.4,-1.6],[.54,2.4]])wall(x+(u+v)/2,y+1.565,back,v-u,3.13,.16);
          wall(x-.53,y+.456,back,2.14,.912,.16);
          wall(x-.53,y+2.804,back,2.14,.652,.16);
          window(x-.53,y+1.695,back,2.14,1.566,false);
          // Folding grille leaves lie flat against the corridor wall.
          for(const a of signs){
            wall(x+a*.561,y+1.099,Z0+.08,.053,2.2,.213,rail);
            box(x+a*.868,y+1.094,Z0+.209,.545,2.142,.072,rail);
            box(x+a*.868,y+1.115,Z0+.248,.466,1.967,.016,0x547570);
            for(let l=0;l<9;l++)box(x+a*.868,y+1.548+l*.049,Z0+.258,.382,.021,.021,ink);
          }
          seats.push({x:x+chair[0],z:Z0+chair[1],y,yaw:PI/2});
          sign(String(number(x,i+1)),x,y+2.512,Z0+.168,.517,.258,0,'#235165');
        }
        wall(x,y+2.672,wallFace,1.08,.916,.16);
        for(const a of signs){
          const mid=x+a*1.51;
          wall(x+a*.721,y+1.565,wallFace,.362,3.13,.16);
          wall(x+a*2.285,y+1.565,wallFace,.39,3.13,.16);
          wall(mid,y+.52,wallFace,1.22,1.04,.16);
          wall(mid,y+2.802,wallFace,1.22,.656,.16);
          window(mid,y+1.757,wallFace,1.22,1.434,j>0);
        }
      }
      box(X+s*21.68,y+1.566,Z-.126,.245,3.132,.314,faded);
      box(X+s*21.68,y+.515,Z-1.074,.19,1.03,2.07,faded);
      box(X+s*2.29,y+1.54,Z-.331,.44,.796,.204,0xb52525);
      box(X+s*2.29,y+1.54,Z-.438,.35,.612,.019,ink);
    }
    wall(X,y-.095,Z-foot/2,3.76,.19,foot,0xdbd3bb);
    if(i)wall(X,y+.526,Z-.121,3.92,1.052,.195,faded);
    wall(X,y+1.66,back,3.76,3.32,.16,ochre);
    wall(X,y+3.011,Z-.138,43.61,.238,.363,ochre);
    wall(X,y+3.197,Z-.09,43.93,.163,.674,lime);
    sign('B8  •  TẦNG '+(i+1),X,y+2.992,Z+.05,1.61,.226,0,'#314c61');
    if(i===levels-1)continue;
    wall(X,y+H/2-.088,Z-top-.745,3.76,.176,1.49,0xd5c7ab);
    for(let l=0;l<2;l++){
      const dir=1-l*2,u=X-dir*.942;
      for(let k=0;k<10;k++){
        const v=Z-foot-(l?9.5-k:k+.5)*run/10,b=y+H/2*(l+(k+1)/10);
        wall(u,b-.147,v,1.875,.294,run/10,0xc8b79a);
        box(u,b-.008,v+dir*.145,1.876,.019,.037,ink);
        if(!(k%2))box(X-dir*.066,b+.433,v,.035,.868,.034,rail);
      }
      rod([X-dir*.066,y+.933+l*H/2,Z-foot-l*run],[X-dir*.066,y+.933+(l+1)*H/2,Z-top+l*run],.068,rail);
    }
  }
  const roof=Y(levels);
  wall(X,roof-.095,Z-4.87,44.18,.19,10.67,0xd3c8b1);
  for(const a of signs){
    const x=X+a*15;
    box(x,roof+.31,Z-5.38,2.2,.621,2.22,rail);
    tube(x,roof+1.465,Z-5.38,1.71,1.75,0xc3cbcc);
    for(let k=0;k<8;k++)tube(x,roof+.69+k*.224,Z-5.38,1.745,.049,steel);
    tube(x,roof+2.37,Z-5.38,.638,.067,ink);
    wall(X,roof+.24,Z-4.886+a*4.849,43.77,.48,.178,faded);
    sign('B8',X+a*21.815,roof-2.073,Z-5.97,2.97,1.61,a*PI/2,'#225479');
  }
  sign('B8',X,roof+.78,Z+.18,2.15,1.32,0,'#1f536e','#ffffff','bold 104px Arial');
  const lighting=B.finish();

  function sample(x,z,h=.1){
    const a=Math.abs(x-X),s=Z-z;
    if(a>21.96||s>9.98||s< -1.095)return null;
    const f=story(h)-1;
    if(s<.435){
      if(a>=1.66||f)return s<-.29?null:false;
      return .1+.45*clamp((s+.96)/.96,0,1);
    }
    if(a>21.35)return false;
    if(s<1.79)return Y(f);
    if(a<1.675){
      if(s<=foot)return Y(f);
      if(s>landing-.19)return false;
      if(s>=top){
        const lower=Math.round((h-BASE)/H-.5);
        return lower<0||lower>=levels-1?false:Y(lower)+H/2;
      }
      if(a<.256)return false;
      const rise=(s-foot)/run*H*.5*(x<X?1:-1);
      const level=Math.round((h-BASE-rise)/H);
      return (x<X?level>=levels-1:level<1)?false:Y(level)+rise;
    }
    const u=x-origin(x),v=z-Z0;
    if(Math.abs(u)>2.2||v< -7.3||(v>-.185&&Math.abs(u)>.325))return false;
    const room=bay(x);
    if(room.blocked(u,v,f))return false;
    for(const [cx,cz,w,d] of room.blocks){
      if(Math.abs(u-cx)<w/2+.2&&Math.abs(v-cz)<d/2+.2)return false;
    }
    return Y(f);
  }
  function detail(x,z,h){
    const f=story(h);
    if(z>Z-.32)return 'Lối vào B8';
    if(z>Z0+.13)return 'Hành lang B8 · Tầng '+f;
    if(Math.abs(x-X)<1.96)return 'Cầu thang B8 · Tầng '+f;
    return 'Phòng '+number(x,f)+' · 36 m²';
  }
  return {id:'b8',name:'Ký túc xá B8',floor:'Tầng 1',story,floors:levels,baseY:BASE,storyHeight:H,
    plan:{X,Z,Z0,offset,cupboards,table,chair,jug,width:4.8,depth:7.5},
    people:[],seats,sample,detail,
    entry:[X,Z+5,X,Z-4,.154],hall:[X+.5,Z-1.113,X+6,Z-1.71,-.045],
    stair:[X-.94,Z-1.32,X-.94,Z-6,.164],
    spawn:[X+offset,Z0-.083,X+offset,Z0-7,-.087],
    viewpoints(side){
      const x=X+offset*side;
      return [
        ['Cửa phòng',[x,Z0-.083,x,Z0-7,-.087]],
        ['Giường',[x-.43,Z0-6.96,x+.18,Z0-.14,-.117]],
        ['Tủ đồ',[x+.216,Z0-6.11,x-2.17,Z0-6.11,-.264]],
        ['WC · Tắm',[x-1.33,Z0-6.129,x+1.7,Z0-6.129,-.208]]
      ];
    },
    doorMask(x,f){return bay(x).doorMask(f-1)},
    interaction(x,z,yaw,h=.1){
      if(z>Z0||Math.abs(x-X)<1.96)return;
      return bay(x).interaction(x-origin(x),z-Z0,yaw,story(h)-1);
    },
    tick(t,night,camera){
      if(!camera?.position)return;
      const p=camera.position;
      shell.visible=Math.hypot(p.x-X,p.z-Z)<445||p.y>44;
      if(!shell.visible)return;
      lighting(night);
      for(let i=0;i<2;i++){
        if(!rooms[i]&&inRange(p,signs[i]))rooms[i]=furnish(shell,signs[i]);
        rooms[i]?.update(t,night,p);
      }
    }};
}
