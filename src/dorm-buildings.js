import * as T from 'three';
import {canvas, texture} from './kit.js';
import {buildB8} from './b8.js';
import {dorms} from './dorm-data.js';
import {furnishDorm} from './dorm-furniture.js';

// Metres. The common stair and open corridor are on the north side.
// Bay spacing and stair placement are estimates. Room areas follow HUST's
// published 60 m² (B10) and 35–40 m² (B6 & B9) accommodation descriptions.
const H=3.54, BASE=.55, HIGH=3.35, doorZ=2.94, run=3.52, foot=3.02;
const tileY=i=>BASE+i*H;
const sides=[-1,1], cream=0xf7f0db, rim=0xede8d6, concrete=0xb9b8a8;
const dark=0x3f484d,blue=0x425973,ochre=0xeab766,grille=0x768385;
const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
const clamp=T.MathUtils.clamp;

function surfaces(){
  const stone=canvas(512),noise=canvas(256);
  let seed=224;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  stone.fillStyle='#aaa599';stone.fillRect(0,0,512,512);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const v=228+Math.round(rand()*20);
    stone.fillStyle='rgb('+[v,v-3,v-8].join(',')+')';
    stone.fillRect(i*64,j*64,63,63);
  }
  const pixels=noise.createImageData(256,256);
  for(let k=0;k<256*256*4;k+=4){
    pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=rand()*255;pixels.data[k+3]=255;
  }
  noise.putImageData(pixels,0,0);
  const pattern=texture(noise),floor=texture(stone);
  pattern.wrapS=pattern.wrapT=floor.wrapS=floor.wrapT=T.RepeatWrapping;
  pattern.colorSpace=T.NoColorSpace;
  const wall=new T.MeshLambertMaterial();
  // Paint mottling and rain shadows are projected in metres, so adjacent
  // wall panels line up, even when they use different instance scales.
  wall.onBeforeCompile=s=>{
    s.uniforms.ageMap={value:pattern};
    s.vertexShader='varying vec3 dormP;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      dormP=(instanceMatrix*vec4(transformed,1.)).xyz;
    `);
    s.fragmentShader='uniform sampler2D ageMap; varying vec3 dormP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 st=vec2(dormP.x+dormP.z,dormP.y);
      float mottling=texture2D(ageMap,st*.035).r;
      float runoff=texture2D(ageMap,st*vec2(.136,.002)).r;
      float y=mod(dormP.y-.55,3.54);
      float grime=smoothstep(.5,1.,runoff)*smoothstep(.1,1.22,y)*(1.-smoothstep(1.21,1.49,y));
      float weather=1.-.23*grime-.16*pow(mottling,2.)-.31*(1.-smoothstep(.0,1.1,dormP.y));
      outgoingLight*=weather;
      #include <opaque_fragment>
    `);
  };
  const night={value:0};
  function lit(tiles){
    const m=new T.MeshPhongMaterial({map:tiles?floor:null,shininess:tiles?32:11,specular:0x292522});
    m.onBeforeCompile=s=>{
      s.uniforms.dormNight=night;
      s.vertexShader='varying vec3 pDorm; varying float upFace;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        pDorm=(instanceMatrix*vec4(transformed,1.)).xyz;
        upFace=normal.y;
      `);
      s.fragmentShader='uniform float dormNight; varying vec3 pDorm; varying float upFace;\n'+s.fragmentShader
        .replace('#include <map_fragment>',tiles?'diffuseColor *= mix( vec4(1.), texture2D(map,pDorm.xz * .278), step(.5,upFace) );':'')
        .replace('#include <opaque_fragment>',`
           vec3 N=(vec4(normal,0.)*viewMatrix).xyz;
           float localY=mod(pDorm.y-.546,3.54);
           bool large=pDorm.x>436.;
           vec2 p=pDorm.xz-(large?vec2(468.,-40.):pDorm.x<365.?vec2(326.,-169.1):vec2(404.,-119.5));
           float D=large?10.30:8.34;
           float W=large?5.75:4.75;
           float dx=abs(abs(p.x)-(large?7.75:7.62));
           float dz=p.y-2.94;
           bool room=dx<W*.5+.23 && dz>=-.01;
           float ao=.76+.24*smoothstep(.02,.42,localY);
           if(upFace>.5) {
             float clearDist=room?min(W*.5-dx,min(dz,D-dz)):min(p.y,2.85-p.y);
             ao=.71+.29*smoothstep(.0,.34,clearDist);
           }
           // Soft pools under the four fluorescent battens and in the gallery.
           vec2 offset=room?vec2(dx-W*.236,abs(dz-.46*D)-.23*D)
                           :vec2(abs(mod(dx+(W+.2)*.5,W+.2)-(W+.2)*.5),p.y-1.48);
           float falloff=1./(1.+dot(offset,offset)*mix(.23,1.53,smoothstep(1.,3.47,localY)));
           float strength=.69+.4*falloff+.22*dormNight;
           vec3 warmth=mix(vec3(1.,.95,.87),vec3(1.,.90,.77),dormNight);
           outgoingLight=.33*outgoingLight+diffuseColor.rgb*warmth*(.48+.17*N.y+.07*N.x)*ao*strength;
           #include <opaque_fragment>
        `);
    };
    return m;
  }
  return {night,wall,plain:new T.MeshLambertMaterial(),inner:lit(false),tiles:lit(true),
    glass:new T.MeshPhongMaterial({color:0xb9dbe3,opacity:.18,transparent:true,depthWrite:false,shininess:62}),
    lamp:new T.MeshBasicMaterial({color:new T.Color(1.95,1.8,1.46)}),
    glow:new T.MeshPhongMaterial({color:0xffffff,emissive:0xffbd70,shininess:48})};
}

// A single texture page for all room signs and the laundry along the galleries.
function decalSheet(){
  const g=canvas(2048,2048), cells=new Map();
  let line=0;
  const points=[],uv=[],indices=[];
  function add(x,y,z,w,h,text,back,ink='#fffaf0',south=false){
    const key=text+back+ink;
    let index=cells.get(key);
    if(index===undefined){
      index=line++;cells.set(key,index);
      const cx=index%8*256,cy=Math.floor(index/8)*96;
      g.fillStyle=back;g.fillRect(cx,cy,256,96);
      g.strokeStyle='#e1e1cb';g.lineWidth=2;g.strokeRect(cx+6,cy+6,244,84);
      g.font='bold '+(text.length<6?63:42)+'px Arial';
      g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
      g.fillText(text,cx+128,cy+51,224);
    }
    const k=points.length/3;
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      points.push(x+(south?1:-1)*(a-.5)*w,y+(b-.5)*h,z);
      uv.push((index%8*256+2+a*252)/2048,1-(Math.floor(index/8)*96+94-b*92)/2048);
    }
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  function flush(scene){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
    scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:texture(g)})));
  }
  return {add,flush};
}

// Open rooms have separate furniture and obstacles at each storey.
function walkable(name,X,Z,width,levels,w,d,offset,obstacles,people,seats){
  const story=height=>clamp(Math.round((height-BASE)/H),0,levels-1)+1;
  function sample(px,pz,height=.1){
    const x=px-X,z=pz-Z,ax=Math.abs(x);
    if(ax>width/2+.18||z>(name==='B10'?16.2:13.38))return null;
    if(name==='B9'&&Math.abs(ax-15)<5.31&&z>=-4.42&&z<.25)return false;
    if(Math.abs(ax-2.28)<.433&&Math.abs(z+1.91)<.464)return false;
    if(z< -1.51)return null;
    const f=story(height)-1;
    if(z<.25){
      if(ax>1.87)return z<-.22?null:false;
      if(f>0)return false;
      return .1+.45*clamp((z+1.31)/1.24,0,1);
    }
    if(ax>width/2-.41)return false;
    if(z<2.55){
      if(ax>=1.87&&(z<.54||z<.69&&Math.abs(ax-2.17)<.4))return false;
      if(ax>=1.79&&z>2.23&&Math.abs(ax-offset)>.61)return false;
      return tileY(f);
    }
    if(ax<1.79){
      if(z<foot-.07)return tileY(f);
      if(z>8.02)return false;
      const cross=z>=foot+run+.014;
      if(!cross&&ax<.16)return false;
      const slope=clamp((z-foot)/run,0,1);
      // Resolve the nearer of the two vertically overlapping flights at
      // this coordinate. The landing connects both lanes without teleporting.
      const delta=cross?.5:x<0?.5*slope:1-.5*slope;
      const flight=Math.round((height-BASE)/H-delta);
      if(flight<0||flight>=levels-1)return false;
      return tileY(flight)+delta*H;
    }
    const cx=Math.sign(x)*offset;
    if(z<doorZ+.23 && Math.abs(x-cx)>.61)return false;
    if(Math.abs(x-cx)>w/2-.205 || z>doorZ+d-.24)return false;
    for(const [bx,bz,bw,bd] of obstacles[f]){
      if(Math.abs(px-bx)<bw&&Math.abs(pz-bz)<bd)return false;
    }
    return tileY(f);
  }
  function detail(x,z,height=.1){
    const n=story(height),a=Math.abs(x-X);
    if(z<Z+.25)return 'Lối vào '+name;
    if(z<Z+2.68)return 'Hành lang '+name+' · Tầng '+n;
    if(a<1.88)return 'Cầu thang '+name+' · Tầng '+n;
    return name+' · Phòng '+(n*100+(x<X?4:5));
  }
  return {id:name.toLowerCase(),name:'Ký túc xá '+name,floor:'Tầng 1',baseY:BASE,
    floors:levels,storyHeight:H,story,detail,sample,seats,people,
    spawn:[X+offset,Z+3.53,X+offset,Z+doorZ+d,-.057],
    hall:[X-1.16,Z+1.46,X+9,Z+1.46,.012],
    stair:[X-.95,Z+1.48,X-.95,Z+7.13,.19],
    entry:[X,Z-5,X,Z+4,.14]};
}

// A room and its next duplicate are separated by two storeys or by an
// entire courtyard. Their furniture visibility ranges never intersect.
// Reuse one group and its instance buffers per side, layout and capacity.
// Collision, desk and resident positions remain available on every floor.
function furniturePool(scene,updaters){
  const pool=new Map();
  return function addRoom(side,options){
    const {x,y,z,variant,occupants,blocks,seats,people}=options;
    const key=occupants+'/'+side+'/'+variant;
    let slot=pool.get(key);
    if(!slot){
      const group=new T.Group();
      group.name='KTX · Nội thất dùng chung '+key;
      scene.add(group);
      slot={blocks:[],seats:[],people:[],origins:[]};
      pool.set(key,slot);
      const update=furnishDorm(group,{...options,blocks:slot.blocks,seats:slot.seats,people:slot.people});
      const localCamera={position:new T.Vector3()};
      updaters.push((t,night,camera)=>{
        const p=camera?.position;
        let active=null;
        for(const origin of slot.origins){
          if(!p||Math.abs(p.y-origin.y-HIGH*.5)<HIGH*.592&&
            Math.abs(p.x-origin.x)<options.w*.5+8.5&&Math.abs(p.z-origin.z)<options.d*.5+11){
            active=origin;break;
          }
        }
        group.visible=!!active;
        if(!active)return;
        group.position.copy(active.delta);
        if(p)localCamera.position.copy(p).sub(active.delta);
        update(t,night,p?localCamera:null);
      });
    }
    const delta=new T.Vector3(x,y,z);
    if(slot.origins.length)delta.sub(slot.origins[0]);
    else delta.set(0,0,0);
    slot.origins.push({x,y,z,delta});
    for(const [bx,bz,bw,bd] of slot.blocks)blocks.push([bx+delta.x,bz+delta.z,bw,bd]);
    const copy=a=>({...a,x:a.x+delta.x,y:a.y+delta.y,z:a.z+delta.z});
    seats.push(...slot.seats.map(copy));
    people.push(...slot.people.map(copy));
  };
}

export function buildDormBuildings(scene){
  const mats=surfaces(),rooms=[],decals=decalSheet(),updaters=[],obstacles=[];
  const addRoom=furniturePool(scene,updaters);
  const boxGeo=new T.BoxGeometry(),postGeo=new T.CylinderGeometry(.5,.5,1,10);
  const roundGeo=new T.TorusGeometry(.62,.081,6,22);
  const obj=new T.Object3D(),up=new T.Vector3(0,1,0);
  let buckets=new Map(),seed=370;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  function part(geo,x,y,z,w,h,d,c,material='plain',rotation=0){
    const key=geo.id+'-'+material;
    if(!buckets.has(key))buckets.set(key,{geo,mat:mats[material],list:[]});
    obj.position.set(x,y,z);obj.scale.set(w,h,d);
    if(typeof rotation==='number')obj.rotation.set(0,rotation,0);
    else obj.quaternion.copy(rotation);
    obj.updateMatrix();buckets.get(key).list.push([obj.matrix.clone(),c]);
  }
  const box=(...args)=>part(boxGeo,...args);
  const pole=(x,y,z,r,h,c)=>part(postGeo,x,y,z,r,h,r,c);
  function line(a,b,r,c){
    const v=new T.Vector3(...b),m=new T.Vector3(...a);v.sub(m);
    const l=v.length();m.addScaledVector(v,.5);
    part(boxGeo,...m.toArray(),r,l,r,c,'plain',new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  function flush(name,x,z){
    const group=new T.Group();group.name='KTX · '+name;
    // Keep the coarse shell at the front of each buffer. A distant building
    // uses the same instances and materials but omits bars, handles and laundry.
    const reduced=[];
    const scale=new T.Vector3();
    for(const {geo,mat,list} of buckets.values()){
      const mesh=new T.InstancedMesh(geo,mat,list.length);
      const color=new T.Color();
      const small=[];
      let count=0;
      function put([matrix,tint]){
        mesh.setMatrixAt(count,matrix);mesh.setColorAt(count++,color.set(tint));
      }
      for(const item of list){
        const {x:a,y:b,z:c}=scale.setFromMatrixScale(item[0]);
        if(Math.max(a*b,b*c,a*c)>.73)put(item);
        else small.push(item);
      }
      if(small.length)reduced.push([mesh,count,list.length]);
      small.forEach(put);
      mesh.computeBoundingSphere();
      mesh.castShadow=mat===mats.wall||mat===mats.plain||mat===mats.tiles;
      mesh.receiveShadow=!mat.transparent;
      group.add(mesh);
    }
    scene.add(group);buckets=new Map();
    let far=false;
    updaters.push((t,night,camera)=>{
      const p=camera?.position;
      const dist=p?(p.x-x)**2+(p.y-7)**2+(p.z-z)**2:0;
      // The small exterior fixtures on distant buildings are occluded
      // behind the neighbouring wings in a dorm-room view.
      const next=dist>(camera?.far<500?(far?66:76):(far?195:212))**2;
      if(far===next)return;
      far=next;
      for(const [mesh,low,full] of reduced){
        mesh.count=far?low:full;mesh.visible=mesh.count>0;
      }
    });
  }
  const paint=[0x4b5a69,0xf0eee8,0x727373,0xae4448,0x3d7398,0xc99a5d,0x305879,0x506251,0x563d43];
  function laundry(x,y,z,w,n){
    box(x,y,z,w,.025,.025,dark);
    for(let i=0;i<n;i++){
      const u=x-w/2+.27+(w-.54)*i/(n-1),size=.48+rnd()*.38;
      const c=paint[Math.floor(rnd()*paint.length)],a=(rnd()-.5)*.54;
      box(u,y-size*.5-.03,z,.31+rnd()*.14,size,.058,c,'plain',a);
      if(rnd()>.33)box(u,y-.151,z,.535,.19,.075,c,'plain',a);
      else box(u+.102,y-.032,z,.028,.088,.047,cream);
    }
  }
  function rooftop(x,z,w,d,h,roofColor=0x98948a){
    box(x,h,z,w+.56,.24,d+.48,concrete,'wall');
    box(x,h+.13,z,w+.24,.045,d+.15,roofColor);
    for(const s of sides){
      box(x,h+.31,z+s*(d/2-.24),w,.43,.13,cream,'wall');
      box(x+s*(w/2-.08),h+.31,z,.15,.43,d-.49,cream,'wall');
    }
    for(let i=-1;i<=1;i++){
      const u=x+i*2.18;
      part(postGeo,u,h+.92,z+.14,1.29,1.89,1.29,0xbcc8c9,'plain',turn);
      for(const s of sides){
        box(u,h+.34,z+.14+s*.53,1.4,.37,.16,grille);
        part(postGeo,u,h+.92,z+.14+s*.59,1.33,.074,1.33,blue,'plain',turn);
      }
    }
  }
  function openWindow(x,y,z,w,h,back=false){
    const sign=back?1:-1;
    box(x,y,z,w,h,.09,0x29383d);
    const mat=rnd()<.29?'glow':'plain';
    box(x,y,z+sign*.06,w-.11,h-.13,.054,[0x637883,0x586671,0x42555c,0x657b81][Math.floor(rnd()*4)],mat);
    box(x,y,z+sign*.088,.068,h,.075,grille);
    box(x,y+.26*h,z+sign*.097,w,.065,.083,grille);
    box(x,y-h/2,z+sign*.03,w+.21,.084,.29,concrete);
  }
  function exteriorBlock(name,x,z,w,d,n,serial=0){
    const front=z-d/2,rear=z+d/2,h=tileY(n),single=n===1;
    obstacles.push([x,z,w,d]);
    const col=(name==='B6'||name==='B7bis')?0xd7dacd:(name==='B8'?0xd8a066:0xe9b96c);
    const count=Math.max(3,Math.round((w-4.4)/4.3)),pitch=(w-4.4)/count;
    box(x,h/2,z+1.03,w,h,d-2.06,col,'wall');
    box(x,.27,z,w,.54,d,0x948d7d);
    for(const side of sides){
      const u=x+side*(w/2-1.08);
      box(u,h*.5,front+1.19,2.2,h,2.38,col,'wall');
      pipe(u+side*.91,front-.15,h);
      for(let f=0;f<n;f++){
        const y=tileY(f);
        if(name==='B13'){
          const cy=y+1.91;
          part(roundGeo,u,cy,front-.081,1,1,1,rim);
          part(postGeo,u,cy,front-.039,1.152,.084,1.152,dark,'plain',turn);
          for(const k of [-1,0,1]){
            box(u+.27*k,cy,front-.14,.066,k?1.01:1.17,.067,cream);
            box(u,cy+.27*k,front-.14,k?1.01:1.17,.068,.067,cream);
          }
        }else{
          box(u,y+1.81,front-.05,1.33,1.66,.14,dark);
          for(let j=0;j<7;j++)box(u,y+1.16+j*.21,front-.147,1.41,.095,.22,rim);
        }
      }
    }
    if(!serial){
      decals.add(x-w/2+1.09,Math.min(4.05,h-.4),front-.156,1.26,.55,name,'#254260');
      decals.add(x,Math.min(4.02,h-.52),rear+.09,1.41,.61,name,'#253f60','#fff9d8',true);
    }
    for(let f=0;f<n;f++){
      const y=tileY(f);
      box(x,y-.085,front+1.04,w,.17,2.49,concrete);
      box(x,y+.46,front,w-4.21,.96,.21,col,'wall');
      box(x,y+1.01,front,w-4.1,.11,.35,rim,'wall');
      box(x,y+3.17,front,w-4.22,.42,.23,col,'wall');
      box(x,y+3.01,front,w-4.21,.08,.34,rim);
      for(let j=0;j<count;j++){
        const u=x+(j+.5-count*.5)*pitch;
        if(j)box(u-pitch/2,y+1.94,front+.12,.88,2.05,.47,col,'wall');
        box(u,y+1.41,front+2,.94,2.77,.17,dark);
        box(u,y+1.88,front+1.87,.81,1.61,.1,0x678088);
        if(f>0&&rnd()>.23)laundry(u,y+2.30,front+.44,pitch-1.4,3+Math.floor(rnd()*3));
        if(f===0)for(let k=-4;k<=4;k++)box(u+k*.33,y+2.04,front,.025,1.94,.04,dark);
        openWindow(u,y+1.84,rear,2.72,1.86,true);
      }
    }
    if(!single){
      obstacles.push([x-w/2+2.3,front-.53,4.73,1.09]);
      box(x-w/2+2.3,3.39,front-.91,5.27,.34,2.41,col,'wall');
      for(let i=0;i<3;i++)box(x-w/2+2.3,.14+i*.078,front-.9+i*.33,4.73,.27+i*.155,.36,concrete);
      box(x-w/2+2.3,1.81,front-.18,2.42,2.67,.15,dark);
      for(const s of sides)box(x-w/2+2.3+s*.59,1.72,front-.27,1.11,2.21,.07,0x596268);
    }
    rooftop(x,z,w,d,h,name==='B3'?0xaf8a68:0x999488);
  }
  function pipe(x,z,h){
    pole(x,h*.5,z,.11,h,0xadb0a8);
    for(let y=1;y<h;y+=H)box(x,y,z,.14,.095,.28,0x74726d);
  }
  function light(x,y,z,l=1.27){
    box(x,y-.052,z,l,.094,.23,concrete);
    box(x,y-.114,z,l-.06,.044,.163,0xfff9e6,'lamp');
  }
  function stairs(X,Y,Z,f,n) {
    const end=foot+run, back=8.36, half=H/2, step=H/22;
    const wall=(x,y,z,w,h,d,c)=>box(X+x,Y+y,Z+z,w,h,d,c,'inner');
    for(const side of sides)wall(side*1.94,H/2,5.6,.2,H,5.5,0xf2e9d5);
    wall(0,H*.5,back+.13,3.84,H,.23,0xf0d5aa);
    openWindow(X,Y+2.14,Z+back-.033,2.8,1.95);
    // The ends of the stairwell are closed on the lowest & highest landings.
    if(f===0||f===n-1){
      const x=f===0?.93:-.93;
      wall(x,.51,3.05,1.84,1.02,.125,0xa5b5ae);
      wall(x,1.04,3.05,1.84,.07,.159,blue);
    }
    light(X,Y+HIGH,Z+2.81);
    if(f===n-1)return;
    wall(0,half-.105,(end+back)/2,3.8,.21,back-end,0xbebbb0);
    box(X,Y+half-.015,Z+(end+back)/2,3.72,.032,back-end,0xf2eee4,'tiles');
    const yAt=(s,j)=>Y+(s<0?step*(j+1):H-step*j);
    for(const s of sides) {
      const x=X+s*.96;
      for(let j=0;j<11;j++){
        const z=Z+foot+(j+.5)*run/11, y=yAt(s,j);
        box(x,y-.127,z,1.79,.254,.321,0xd4cfbf,'inner');
        box(x,y-.008,z+s*.107,1.78,.019,.045,0x888476);
        if(j%2===0)pole(X+s*.059,y+.47,z,.047,.959,grille);
      }
      for(const side of [.059,1.764])for(const r of side<.5?[.27,.59,.96]:[.96]){
        const sx=X+side*s;
        line([sx,yAt(s,0)+r,Z+foot+.16],[sx,yAt(s,10)+r,Z+end-.16],r===.96?.077:.035,r===.96?0x80523d:grille);
      }
    }
    decals.add(X,Y+2.45,Z+back-.209,1.04,.42,'↑  TẦNG '+(f+2),'#2a5571');
  }
  function roomFront(name,x,y,z,pitch,number,open) {
    const dw=1.57,top=2.34;
    box(x,y+2.91,z-.10,pitch,1.18,.20,0xffebc8,'inner');
    for(const side of sides){
      const u=x+side*(pitch+dw)*.25;
      box(u,y+top/2,z-.10,(pitch-dw)/2,top,.20,0xf7e6c6,'inner');
      box(u,y+.57,z-.212,(pitch-dw)/2,1.14,.03,0xb6ccbc,'inner');
      box(u,y+.067,z-.229,(pitch-dw)/2,.134,.034,0x6f807b);
      box(x+side*.788,y+1.18,z-.134,.085,2.36,.265,blue);
    }
    box(x,y+top,z-.132,1.66,.098,.268,blue);
    box(x,y+2.613,z-.22,1.66,.472,.08,0x324952);
    for(let k=-2;k<=2;k++)box(x+k*.31,y+2.613,z-.276,.033,.47,.038,grille);
    if(!open){
      for(const s of sides){
        box(x+s*.38,y+1.16,z-.103,.748,2.31,.072,blue);
        box(x+s*.38,y+1.51,z-.145,.67,1.43,.048,0x576c77);
      }
      box(x-.13,y+1.12,z-.192,.19,.042,.06,cream);
    }else{
      // Sliding leaves park against the corridor wall; the clear opening is 1.49m.
      for(const s of sides){
        const ux=x+s*1.191;
        box(ux,y+1.155,z-.27,.743,2.31,.058,0x586c71);
        box(ux,y+1.52,z-.306,.64,1.408,.023,0x344755);
        box(ux,y+1.81,z-.33,.64,.045,.039,grille);
        box(x+s*.876,y+1.1,z-.35,.032,.249,.055,cream);
      }
      box(x,y+.01,z-.13,1.56,.02,.244,grille);
    }
    decals.add(x,y+3.04,z-.209,.728,.314,name+'-'+number,open?'#0b6756':'#214664');
  }
  function roomBack(x,y,z,w){
    const frame=0xe4e6de;
    box(x,y+.437,z+.1,w,.874,.2,cream,'inner');
    box(x,y+.89,z+.1,w,.059,.33,0xb9b1a0);
    box(x,y+3.136,z+.1,w,.49,.2,cream,'inner');
    box(x,y+1.91,z+.1,w-.43,2,.037,0xcde8ec,'glass');
    for(const s of sides)box(x+s*(w/2-.121),y+1.91,z+.1,.24,2,.2,cream,'inner');
    for(let k=-3;k<=3;k++)box(x+k*(w-.48)/6,y+1.91,z+.082,.055,2.04,.11,frame);
    for(const h of [.926,2.48,2.868])box(x,y+h,z+.082,w-.4,.056,.118,frame);
  }
  function residence(name,X,Z,width,n){
    const big=name==='B10', count=big?4:5, w=big?5.75:4.75, d=big?10.3:8.34;
    const west=name==='B6', column=west?0xe6dfbf:ochre;
    const rear=doorZ+d, span=big?16:13.18, h=tileY(n), offset=big?7.75:7.62;
    const pitch=w+.20, inner=offset-pitch/2, band=big?0x647784:west?0xa4b2a1:0xe9b867;
    const people=[],seats=[],obstacles=Array.from({length:n},()=>[]);
    box(X,BASE/2-.077,Z+span/2,width,BASE-.154,span,0x898577);
    for(let i=0;i<3;i++){
      const top=.25+.15*i;
      box(X,top/2,Z-1.1+.437*i,3.96,top,.437,concrete);
      box(X,top+.003,Z-1.266+.437*i,3.91,.009,.038,grille);
    }
    box(X,3.51,Z-.96,5.47,.37,2.94,0xb7bcb9,'wall');
    box(X,3.38,Z-2.45,5.49,.093,.061,big?blue:west?0x536f68:ochre);
    decals.add(X,3.68,Z-2.51,3.73,.61,'KÝ TÚC XÁ  '+name,'#234363');
    for(const s of sides){
      const u=X+s*(width/2-.095);
      pipe(u,Z-.16,h);pipe(u,Z+span+.15,h);
      box(u,h/2,Z+span/2,.19,h,span,column,'wall');
      box(X+s*2.28,1.77,Z-1.91,.29,3.37,.34,concrete,'wall');
      box(X+s*2.28,.55,Z-1.91,.41,1.04,.46,0x94948b);
      if(name==='B9'){
        const portal=X+s*15;
        box(portal,h*.5,Z-2.08,10.14,h,4.2,ochre,'wall');
        box(portal,h,Z-2.08,10.48,.31,4.44,cream,'wall');
        for(let f=0;f<n;f++)for(const side of sides){
          openWindow(portal+side*2.28,tileY(f)+1.72,Z-4.22,2.61,1.78);
          box(portal+side*2.28,tileY(f)+2.7,Z-4.49,3,.117,.76,cream,'wall');
        }
      }
    }
    for(let f=0;f<n;f++){
      const y=tileY(f);
      function slab(x0,x1,z0,z1){
        box(X+(x0+x1)/2,y-.095,Z+(z0+z1)/2,x1-x0,.19,z1-z0,0xf1eee3,'tiles');
      }
      slab(-width/2,width/2,0,foot);slab(-width/2,width/2,8.36,span);
      for(const s of sides)slab(s<0?-width/2:1.84,s<0?-1.84:width/2,foot,8.36);
      stairs(X,y,Z,f,n);
      // Service rooms and cross walls behind the two flights.
      box(X,y+1.69,Z+(8.58+rear)/2,2*inner,3.38,rear-8.58,column,'wall');
      box(X,y+1.84,Z+rear+.038,2.21,.88,.1,0x46575c);
      for(const s of sides){
        const length=width/2-(f?0:1.96), u=X+s*(width/2-length/2);
        box(u,y+.467,Z+.006,length,.982,.20,band,'wall');
        box(u,y+1.013,Z+.006,length,.122,.33,rim,'wall');
        if(big)box(u,y+.897,Z-.103,length,.082,.038,0xa95543);
        if(west){
          box(u,y+.137,Z-.097,length,.174,.062,0x647b73,'wall');
          const end=X+s*(width/2-1.07);
          box(end,y+1.993,Z+.057,2.04,2.174,.249,column,'wall');
          box(end,y+2.04,Z-.084,1.49,1.38,.068,dark);
          for(let i=0;i<7;i++)box(end,y+1.422+i*.199,Z-.142,1.53,.091,.193,cream,'wall');
        }
        box(X+s*width/4,y+.48,Z+span-.105,width/2,1.02,.22,band,'wall');
        box(X+s*width/4,y+1.042,Z+span-.105,width/2,.097,.31,rim,'wall');
        const service=(inner-1.87);
        box(X+s*(1.87+service/2),y+HIGH/2,Z+(8.56+doorZ)/2,service,HIGH,8.56-doorZ,0xece4d0,'inner');
        openWindow(X+s*3.41,y+1.75,Z+doorZ-.045,1.33,1.52);
        // A second, south-facing gallery with clothes lines outside the rooms.
        for(let j=0;j<count;j++){
          const x=X+s*(offset+j*pitch), xx=X+s*(inner+j*pitch);
          const open=!j, no=100*(f+1)+(s<0?4-j:5+j);
          roomFront(name,x,y,Z+doorZ,pitch,no,open);
          light(x,y+HIGH,Z+1.48);
          if(open){
            for(const a of sides){
              box(x+a*(w/2+.1),y+HIGH/2,Z+doorZ+d/2,.2,HIGH,d+.04,west?0xe1eee6:0xf5edda,'inner');
              box(x+a*(w/2-.009),y+.067,Z+doorZ+d/2,.019,.134,d,0x988878,'inner');
              for(const k of [.23,.69])light(x+a*w*.236,y+HIGH,Z+doorZ+d*k);
            }
            roomBack(x,y,Z+rear,pitch);
            addRoom(s,{x,y,z:Z+doorZ+d/2,w,d,h:HIGH,
              variant:(f+(s>0?1:0)+(west?1:0))%2,occupants:big?12:8,blocks:obstacles[f],people,seats});
          }else{
            box(x,y+HIGH/2,Z+doorZ+d/2+.071,pitch-.018,HIGH,d+.14,0xf1ddae,'inner');
            openWindow(x,y+1.743,Z+rear+.16,w-.98,1.82,true);
          }
          box(xx,y+HIGH/2,Z+.081,.612,HIGH,.385,column,'wall');
          box(xx,y+HIGH/2,Z+span-.181,.39,HIGH,.42,column,'wall');
          if(big)for(const v of sides)box(xx+v*.291,y+HIGH/2,Z-.13,.043,HIGH,.088,0xa95744);
          if(j&&rnd()>.21)laundry(x,y+2.31,Z+span-.63,pitch-.94,6);
          if(j&&rnd()>.52)laundry(x,y+2.32,Z+.383,pitch-1.13,5);
        }
        box(X+s*2.17,y+HIGH/2,Z+.06,.59,HIGH,.41,column,'wall');
        box(X+s*2.19,y+1.63,Z+.33,.348,.74,.165,0xaa3b2e);
        box(X+s*2.19,y+1.66,Z+.43,.252,.492,.037,dark);
        const gap=width/2-inner-count*pitch;
        if(gap>0)box(X+s*(width/2-gap/2),y+1.68,Z+(rear+doorZ)/2,gap,3.36,d+.27,column,'wall');
      }
      box(X,y+3.237,Z+.02,width,.26,.376,band,'wall');
      for(let j=0;j<(big?3:1);j++)box(X,y+3.087-j*.157,Z-.063,width,.073,.219,rim);
      box(X,y+3.237,Z+span-.09,width,.254,.376,band,'wall');
      box(X,y+2.99,Z+.25,1.27,.45,.086,blue);
      decals.add(X,y+2.99,Z+.297,1.25,.43,'TẦNG '+(f+1),'#214664','#fff',true);
      for(const s of sides){
        decals.add(X+s*2.16,y+2.41,Z+.284,.51,.23,'PCCC','#b43930','#fff',true);
        decals.add(X+s*3.52,y+2.84,Z+doorZ-.015,1.48,.343,s>0?'←  PHÒNG '+(105+f*100):'PHÒNG '+(104+f*100)+'  →','#2e536c');
      }
    }
    box(X,h-.151,Z+span/2,width,.079,span,0xe9e6de,'inner');
    rooftop(X,Z+span/2,width,span,h);
    box(X,h+.035,Z-.42,width+.993,.192,1.15,rim,'wall');
    decals.add(X,h-.35,Z+span+.266,1.49,.63,name,'#234363','#fff',true);
    rooms.push(walkable(name,X,Z,width,n,w,d,offset,obstacles,people,seats));
  }
  for(const [name,x,z,w,d,n] of dorms){
    if(name==='B6')residence(name,x,-169.1,w,n);
    else if(name==='B10'||name==='B9')residence(name,x,name==='B10'?z-8:z-4.5,w,n);
    else if(name==='B13'){
      exteriorBlock(name,470.5,-178.1,41.6,10,n);
      exteriorBlock(name,496.4,-170,24.6,10.2,n,1);
    }else if(name==='B8'){
      const b8=buildB8(scene);
      rooms.push(b8);updaters.push(b8.tick);
      exteriorBlock(name,337.75,-31.9,25.5,9.6,n,1);
    }else exteriorBlock(name,x,z,w,d,n);
    flush(name,x,z);
  }
  decals.flush(scene);
  return {rooms,obstacles,update(t,night,camera){
    mats.night.value=night;
    mats.glow.emissiveIntensity=.87*night;
    for(const update of updaters)update(t,night,camera);
  }};
}
