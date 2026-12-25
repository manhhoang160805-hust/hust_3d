import * as T from 'three';
import {batch,canvas,texture} from './kit.js';
import {buildLibraryLift} from './lift.js';

// Tạ Quang Bửu, service plan (2022). North is the main entrance. Dimensions
// are reconstructed from the photographs and the outside structural grid.
const Y1=1.554, Y4=13.05, CX=118, CZ=58.8;
const PI=Math.PI, TAU=PI*2;
const cream=0xf7f1dd, pale=0xe2dbc8, trim=0xaea795, bronze=0x6b3c25, gold=0xc19a60;
const deep=0x193d69, steel=0x96a2a2, ink=0x30323a, paper=0xf4efdf, ivory=0xf2f4ef;
const lift=[105.7,69.6];

export function buildLibraryInterior(scene){
  let seed=4102111;
  const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const pick=p=>p[Math.floor(rnd()*p.length)];
  const root=new T.Group();
  root.name='Thư viện • Sảnh thông tầng và phòng 411';
  scene.add(root);
  const {box:raw,tube:round,put,addMat,finish}=batch(root);
  const box=(x,y,z,w,h,d,c,angle=0,m='inside')=>raw(x,y,z,w,h,d,c,angle,m);
  const tube=(x,y,z,d,h,c,m='inside')=>round(x,y,z,d,h,c,m);
  const darkness={value:0};
  const upstairs=[], downstairs=[], readers=[], visitors=[],seats=[],lobbySeats=[];
  const block=(list,x,z,w,d)=>list.push([x,z,w*.5+.23,d*.5+.23]);
  const blocked=(list,x,z)=>list.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);
  function lit(color=0xffffff,map=null,factor=.58,polished=false){
    const mat=new T.MeshLambertMaterial({color,map});
    // Diffuse bounce from the bright walls and the rows of tube fixtures.
    mat.onBeforeCompile=shader=>{
      shader.uniforms.afterDark=darkness;
      shader.fragmentShader='uniform float afterDark;\n'+shader.fragmentShader;
      // Positions are world metres. Match the transverse fluorescent rows in
      // the reading room and the softer daylight falling into the atrium.
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 worldEye=(vec4(vViewPosition,0.)*viewMatrix).xyz;
        vec3 p=cameraPosition-worldEye;
        float byWindow=smoothstep(77.,86.7,p.z);
        float byEntry=1.-smoothstep(43.7,52.8,p.z);
        float library=step(72.37,p.z)*step(12.9,p.y);
        float height=mod(p.y-1.554+.2,3.832);
        float contact=smoothstep(.18,.58,height)*(1.-smoothstep(3.2,3.94,height));
        float well=1.-smoothstep(4.8,10.8,length((p.xz-vec2(118.,58.8))*vec2(1.,.78)));
        vec2 cell=fract((p.xz-vec2(118.,73.76))/vec2(3.5,2.75)+.5)-.5;
        float underLamp=1.-smoothstep(.06,.57,length(cell*vec2(.81,1.1)));
        float contrast=mix(.76+.24*well,.69+.17*underLamp,library);
        vec3 daylight=vec3(.84,.95,1.13)*(byWindow+byEntry)*(.34-.32*afterDark);
        vec3 bounce=mix(vec3(1.05,.99,.92),vec3(.94,.99,1.03),library);
        float cavity=mix(.64,1.,contact);
        if(p.y>2.62&&p.y<12.9&&well>.22)cavity=.97;
        if(p.y>19.6)cavity=1.;
        if(p.y>16.25&&library>.5)cavity=.84+underLamp*.16;
        float ao=mix(.54,1.,smoothstep(.0,.75,min(16.6-abs(p.x-118.),14.16-abs(p.z-58.8))));
        if(library>.5)ao=mix(.6,1.,smoothstep(.0,.7,min(19.7-abs(p.x-118.),7.21-abs(p.z-79.56))));
        outgoingLight=(diffuseColor.rgb*${factor.toFixed(3)}*bounce+outgoingLight*.405)*contrast
           + diffuseColor.rgb*daylight;
        ${polished ? `
          // Polished tile catches elongated highlights from overhead lamps.
          // A reflected sightline locates them without a second scene pass.
          vec3 reflection=reflect(-normalize(worldEye),vec3(0.,1.,0.));
          vec2 hit=p.xz+reflection.xz*3.28/max(.085,reflection.y);
          vec2 stepSize=mix(vec2(3.51,4.21),vec2(3.5,2.75),library);
          vec2 origin=mix(vec2(118.,46.81),vec2(118.,73.76),library);
          vec2 displacement=abs(fract((hit-origin)/stepSize+.5)-.5);
          float streak=1.-smoothstep(.025,.175,length(displacement*vec2(.77,1.42)));
          float mask=library>.5?step(72.,hit.y)*step(hit.y,86.):
            smoothstep(7.4,10.4,length((hit-vec2(118.,58.8))*vec2(1.,.81)));
          float fresco=pow(1.-max(0.,reflection.y),2.);
          outgoingLight*=ao;
          outgoingLight+=vec3(.115,.109,.093)*mask*streak*(.4+fresco);
          outgoingLight+=vec3(.126,.141,.166)*byWindow*fresco*(1.-afterDark);
        ` : `
          outgoingLight*=cavity*mix(.84,1.,ao);
        `}
        #include <opaque_fragment>
      `);
    };
    mat.customProgramCacheKey=()=> 'lib-bounce-'+factor+'-'+polished;
    return mat;
  }
  const paint=lit();
  addMat('inside',paint);
  addMat('metal',new T.MeshPhongMaterial({specular:0xa8b1b6,shininess:52,emissive:0x323235}));
  addMat('lightPanel',new T.MeshBasicMaterial({color:0xfffdf0}));
  addMat('glazing',new T.MeshPhongMaterial({color:0xb5d7e1,transparent:true,opacity:.14,
    depthWrite:false,side:T.DoubleSide,specular:0x909ba2,shininess:59}));
  const wood=canvas(512,256);
  wood.fillStyle='#f6e5d0';wood.fillRect(0,0,512,256);
  for(let j=0;j<460;j++){
    const y=rnd()*256;
    wood.strokeStyle='rgba(91,51,27,'+(.04+rnd()*.14)+')';
    wood.beginPath();wood.moveTo(0,y);
    wood.bezierCurveTo(134,y-5*rnd(),402,y+rnd()*6,512,y);wood.stroke();
  }
  addMat('wood',lit(0xffffff,texture(wood),.64));
  function pane(x,y,z,w,h,a=0){
    put('plane',x,y,z,w,h,1,0xffffff,a,'glazing');
  }
  const signMats=new Map();
  function label(str,x,y,z,w,h,a=0,bg='#163a64',fg='#fff9e8'){
    const key=[str,w,h,bg,fg].join('/');
    if(!signMats.has(key)){
      const c=canvas(Math.min(1536,Math.ceil(128*w/h)),128);
      c.fillStyle=bg;c.fillRect(0,0,c.canvas.width,128);
      c.fillStyle=fg;c.font='600 72px Arial';c.textAlign='center';c.textBaseline='middle';
      c.fillText(str,c.canvas.width/2,67,c.canvas.width*.91);
      signMats.set(key,new T.MeshBasicMaterial({map:texture(c)}));
    }
    const obj=new T.Mesh(new T.PlaneGeometry(w,h),signMats.get(key));
    obj.position.set(x,y,z);obj.rotation.y=a;root.add(obj);
  }
  // Warm polished tile, brass compass roses and ambient contact beneath
  // counters, columns and shelving, in a common world-to-floor mapping.
  function tiled(x0,z0,w,d,isLobby){
    const ctx=canvas(2048,Math.round(2048*d/w));
    const s=2048/w;
    ctx.scale(s,s);ctx.translate(-x0,-z0);
    ctx.fillStyle='#998e7f';ctx.fillRect(x0,z0,w,d);
    for(let i=0;i<=w/.68;i++) for(let j=0;j<=d/.68;j++){
      const k=Math.floor(rnd()*9),x=x0+i*.68,z=z0+j*.68;
      ctx.fillStyle='rgb('+(225+k)+','+(isLobby?206+k:216+k)+','+(isLobby?181+k:198+k)+')';
      ctx.fillRect(x+.006,z+.006,.669,.669);
      if(rnd()<.56){
        ctx.fillStyle='#fdf7e933';ctx.fillRect(x+.016,z+.015,.646,.014);
      }
    }
    function rose(x,z,r){
      for(let i=0;i<16;i++){
        const a=TAU*i/16,b=TAU*(i+1)/16;
        const ri=i%2===0?r:r*.39,rj=i%2===0?r*.39:r;
        ctx.fillStyle=i%2?'#8d553c':'#b27b55';
        ctx.beginPath();ctx.moveTo(x,z);
        ctx.lineTo(x+Math.cos(a)*ri,z+Math.sin(a)*ri);
        ctx.lineTo(x+Math.cos(b)*rj,z+Math.sin(b)*rj);
        ctx.closePath();ctx.fill();
      }
    }
    if(isLobby){
      for(const u of [112.6,123.4]) for(const v of [55,62.5])rose(u,v,1.64);
      rose(118,58.8,3.55);
      for(const x of [103.2,132.8]){
        ctx.fillStyle='#ad9274';ctx.fillRect(x,z0,.15,d);
      }
    }
    function soft(x,z,w,d,color){
      ctx.save();ctx.translate(x,z);ctx.scale(w,d);
      const g=ctx.createRadialGradient(0,0,.12,0,0,1);
      g.addColorStop(0,color);g.addColorStop(1,'rgba(60,40,19,0)');
      ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    for(let i=0;i<450;i++)soft(x0+w*rnd(),z0+d*rnd(),rnd()*1.44,.48,'#6e50300a');
    return {
      floor(y,objects){
        for(const [x,z,u,v] of objects)soft(x,z,u*1.31+.31,v*1.31+.31,'#3e281984');
        const map=texture(ctx);
        const obj=new T.Mesh(new T.PlaneGeometry(w,d),lit(0xffffff,map,.57,true));
        obj.position.set(x0+w/2,y,z0+d/2);obj.rotation.x=-PI/2;
        obj.name=isLobby?'Sàn sảnh thư viện':'Sàn phòng 411';root.add(obj);
      }
    };
  }
  const lobbyTiles=tiled(101.45,44.61,33.1,28.49,true);
  const readingTiles=tiled(98.35,72.38,39.3,14.37,false);

  function lamp(x,y,z,wide=false){
    const w=wide?1.18:.61,d=wide?.36:.61;
    box(x,y,z,w+.09,.079,d+.09,trim);
    box(x,y-.045,z,w,.022,d,0xffffff,0,'lightPanel');
    if(wide){
      for(let k=-3;k<=3;k++)box(x+.143*k,y-.063,z,.012,.017,d,steel);
      box(x,y-.061,z,w,.013,.019,steel);
    }
  }
  function pillar(x,z,y,h,list,r=.43){
    tube(x,y+h/2,z,2*r,h,cream);
    tube(x,y+.105,z,2*r+.085,.21,0x706558);
    tube(x,y+h-.188,z,2*r+.12,.376,cream);
    tube(x,y+h-.055,z,2*r+.29,.11,pale);
    tube(x,y+h-.344,z,2*r+.145,.044,trim);
    if(list)block(list,x,z,r*2,r*2);
  }
  const story=[Y1,5.386,9.218,Y4,16.882];
  const elevator=buildLibraryLift(root,story);

  // The four stacked galleries follow a rounded opening. A continuous dark
  // timber rail and recessed cream panels run around both curved ends.
  const rx=7.15,rz=9.48,radius=5.63;
  const corners=[[rx-radius,rz-radius],[-rx+radius,rz-radius],[-rx+radius,-rz+radius],[rx-radius,-rz+radius]];
  const contour=[];
  for(let i=0;i<4;i++){
    const [x,z]=corners[i];
    for(let j=0;j<=9;j++){
      const a=(i+j/9)*PI/2;
      contour.push([CX+x+radius*Math.cos(a),CZ+z+radius*Math.sin(a)]);
    }
  }
  const slab=new T.Shape([new T.Vector2(101.45,-44.68),new T.Vector2(134.55,-44.68),
    new T.Vector2(134.55,-73.1),new T.Vector2(101.45,-73.1)]);
  slab.holes.push(new T.Path(contour.map(([x,z])=>new T.Vector2(x,-z))));
  // The lift travels through actual openings, including the mezzanines.
  slab.holes.push(new T.Path([[101.83,67.89],[104.16,67.89],[104.16,71.31],[101.83,71.31]]
    .map(([x,z])=>new T.Vector2(x,-z))));
  const slabGeo=new T.ExtrudeGeometry(slab,{depth:.235,bevelEnabled:false}).rotateX(-PI/2);
  const galleryTile=canvas(512);
  galleryTile.fillStyle='#b4ab9d';galleryTile.fillRect(0,0,512,512);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    galleryTile.fillStyle=['#eadfcc','#e9dcc9','#e8dbc7','#ebdfcc'][(i*3+j)%4];
    galleryTile.fillRect(128*i+1,128*j+1,126,126);
  }
  const tileMap=texture(galleryTile);
  tileMap.wrapS=tileMap.wrapT=T.RepeatWrapping;
  tileMap.repeat.set(1/2.72,1/2.72);
  const upperFloor=new T.ShapeGeometry(slab).rotateX(-PI/2);
  const galleryMat=lit(0xffffff,tileMap,.59,true);
  const slabMat=lit(0xe6ddca);
  for(let level=0;level<5;level++){
    const y=story[level];
    const fh=3.832;
    if(level>0){
      const mesh=new T.Mesh(slabGeo,slabMat);mesh.position.y=y-.235;root.add(mesh);
      const tiles=new T.Mesh(upperFloor,galleryMat);tiles.position.y=y+.004;root.add(tiles);
      for(let i=0;i<contour.length;i++){
        const [ax,az]=contour[i],[bx,bz]=contour[(i+1)%contour.length];
        const len=Math.hypot(bx-ax,bz-az),a=Math.atan2(az-bz,bx-ax);
        const x=(ax+bx)/2,z=(az+bz)/2;
        box(x,y+.387,z,len+.021,1.14,.188,cream,a);
        const n=Math.ceil(len/1.96);
        for(let j=0;j<n;j++){
          const t=(j+.5)/n;
          box(ax+(bx-ax)*t,y+.393,az+(bz-az)*t,len/n-.083,.952,.203,0xc3b8a6,a);
        }
        box(x,y+.998,z,len+.031,.104,.218,bronze,a,'wood');
        box(x,y-.211,z,len+.045,.116,.21,0xa49a8d,a);
        if(level===3){
          // Keep the pedestrian camera behind the balustrade.
          for(let k=0;k<Math.ceil(len/.4);k++){
            const t=k/Math.ceil(len/.4);
            block(upstairs,ax+(bx-ax)*t,az+(bz-az)*t,.31,.31);
          }
        }
      }
    }
    const crowd=level===0?downstairs:level===3?upstairs:null;
    for(const s of [-1,1]){
      const x=CX+s*16.53;
      box(x,y+fh/2,58.81,.21,fh,28.35,cream);
      box(x-s*.104,y+.088,58.81,.084,.176,28.35,0x675d53);
      for(const z of [48.12,52.48,56.84,61.2,65.56,69.92]){
        if(s===-1 && z>69.)continue;
        box(x-s*.13,y+1.98,z,.052,1.61,3.91,level%2?0x889392:0x81918e);
        for(let k=-2;k<=2;k++)box(x-s*.19,y+1.98,z+.977*k,.06,1.66,.046,steel);
        box(x-s*.19,y+2.38,z,.065,.055,3.99,steel);
        box(x-s*.22,y+1.13,z,.16,.076,4.05,pale);
      }
      for(const z of [50.35,56.1,61.85,67.32])pillar(CX+s*8.56,z,y,fh-.228,crowd);
      for(const z of [48.3,52.51,56.72,60.93,65.14,69.35])lamp(CX+s*11.78,y+3.555,z);
    }
    if(level>0)box(118,y+1.82,44.89,33,3.65,.2,cream);
    if(level!==3)box(118,y+1.82,72.64,33,3.65,.24,cream);
    for(const z of [46.81,70.21])for(let k=-2;k<=2;k++)lamp(118+k*3.51,y+3.555,z);
    for(const x of [111.46,124.54])for(const z of [47.5,69.6])pillar(x,z,y,fh-.228,crowd,.36);
    if(level>0 && level!==3){
      for(const s of [-1,1]){
        box(118+s*7.92,y+1.96,72.46,8.25,1.76,.102,0x8a9597);
        for(let i=-3;i<=3;i++)box(118+s*7.92+i*1.3,y+1.96,72.37,.055,1.8,.076,trim);
      }
    }
  }
  // Ceiling rosette inspired by the orange sunburst over the atrium.
  const ceiling=canvas(1024);
  ceiling.fillStyle='#ece7da';ceiling.fillRect(0,0,1024,1024);
  ceiling.translate(512,512);
  for(let i=0;i<18;i++){
    ceiling.rotate(TAU/18);
    for(const s of [-1,1]){
      ceiling.fillStyle=s<0?'#c56825':'#eea334';
      ceiling.beginPath();ceiling.moveTo(0,169);ceiling.lineTo(50*s,377);
      ceiling.lineTo(0,443);ceiling.fill();
    }
    ceiling.fillStyle='#8d4a27';ceiling.beginPath();ceiling.arc(0,128,12,0,TAU);ceiling.fill();
    ceiling.fillStyle='#dc8c1e';ceiling.beginPath();ceiling.ellipse(0,53,8,38,0,0,TAU);ceiling.fill();
  }
  const rosette=new T.Mesh(new T.CircleGeometry(6.9,80),lit(0xffffff,texture(ceiling),.78));
  rosette.rotation.x=PI/2;rosette.position.set(CX,20.35,CZ);root.add(rosette);
  box(CX,20.52,CZ,33.17,.23,28.61,cream);

  // Main entrance. Both passages are physically open between the blue jambs.
  for(const [x,w] of [[110.75,4.34],[118,2.12],[125.25,4.34]]){
    pane(x,3.414,44.472,w,3.72);
    box(x,3.191,44.446,w,.047,.04,0xb54131);
  }
  pane(118,6.59,44.472,18.85,2.41);
  for(const x of [114.95,121.05]){
    for(const s of [-1,1]){
      pane(x+1.53*s,3.26,43.98,.39,3.31);
      box(x+1.351*s,3.25,43.971,.06,3.35,.075,steel,0,'metal');
      box(x+1.43*s,2.86,43.856,.031,.712,.045,steel,0,'metal');
    }
    label('LỐI RA',x,4.51,44.91,1.04,.255,0,'#20744a');
    label('LỐI VÀO',x,4.51,44.801,1.04,.255,PI,'#1a4465');
    box(x,4.51,44.85,1.12,.31,.085,ink);
    for(const side of [-1,1])tube(x+.396*side,4.89,44.85,.014,.54,steel);
  }
  function doors(x,z,y,a,text){
    const n=Math.sin(a),m=Math.cos(a);
    const panel=(u,dy,v,w,h,d,c)=>box(x+u*m+n*v,y+dy,z-u*n+m*v,w,h,d,c,a);
    panel(0,1.38,.029,3.31,2.76,.23,steel);
    for(const s of [-1,1]){
      panel(s*.777,1.27,.16,1.47,2.38,.066,0x627477);
      panel(s*.117,1.13,.242,.048,.58,.06,ivory);
    }
    label(text,x+n*.21,y+2.98,z+m*.21,3.75,.41,a);
  }
  doors(118,72.47,Y1,PI,'111   MƯỢN GIÁO TRÌNH');
  doors(134.38,57.04,Y1,-PI/2,'102   MƯỢN SÁCH THAM KHẢO');
  doors(101.61,56.2,Y1,PI/2,'PHÒNG GỬI ĐỒ');
  label('THANG MÁY   →',118,4.35,47.94,2.61,.432,PI);
  label('LỐI RA   ↑',118,4.35,48.042,2.61,.432,0,'#23704f');
  box(118,4.35,47.991,2.7,.49,.075,deep);
  for(const x of [117.12,118.88])tube(x,4.88,47.991,.025,.61,steel);
  label('THANG MÁY   →',109.58,4.312,64.86,2.53,.383,PI);
  box(109.58,4.312,64.914,2.58,.453,.094,deep);
  label('LỐI RA   ↑',109.58,4.312,64.968,2.53,.383,0,'#23704f');
  for(const x of [108.7,110.46])tube(x,4.858,64.914,.026,.64,steel);
  // Level-four wayfinding is visible to people leaving either the lift or
  // the reading room, even when the map overlay is closed.
  box(108.12,Y4+2.772,69.598,.062,.382,2.41,deep);
  for(const z of [68.86,70.34])tube(108.12,Y4+3.255,z,.019,.646,steel);
  label('PHÒNG 411   ↗',108.083,Y4+2.772,69.598,2.35,.346,-PI/2);
  label('THANG MÁY   ↑',108.157,Y4+2.772,69.598,2.35,.346,PI/2);
  for(const x of [111.62,124.38]){
    label('←   THANG MÁY',x,Y4+2.775,70.224,2.2,.34);
    box(x,Y4+2.775,70.18,2.27,.39,.07,deep);
    for(const side of [-1,1])tube(x+.86*side,Y4+3.25,70.18,.016,.63,steel);
  }

  const covers=[0x427a92,0xc6884a,0xae4c39,0x586a88,0x303847,0x6b8067,
    0xd7bf85,0xeee0c8,0x673735,0x7b7b73,0x386d71,0x993e21,0x322d3b,0xf4ebd2];
  function book(x,y,z,a=0){
    box(x,y+.013,z,.185,.025,.256,paper,a);
    box(x,y+.027,z,.19,.007,.26,pick(covers),a);
    box(x,y+.031,z-.045,.098,.002,.012,paper,a);
  }
  function chair(x,y,z,dir){
    const blue=pick([0x244779,0x254887,0x355283]);
    box(x,y+.408,z,.437,.086,.427,blue);
    box(x,y+.706,z-.211*dir,.456,.394,.063,ink);
    box(x,y+.714,z-.189*dir,.428,.371,.065,blue);
    for(const s of [-1,1]){
      box(x+s*.19,y+.329,z-.18*dir,.031,.65,.031,ink);
      box(x+s*.19,y+.206,z+.172*dir,.031,.411,.031,ink);
      box(x+s*.19,y+.152,z,.029,.039,.373,ink);
    }
  }
  const catalogue=canvas(640,360);
  catalogue.fillStyle='#e8edef';catalogue.fillRect(0,0,640,360);
  catalogue.fillStyle='#16354d';catalogue.fillRect(0,0,640,73);
  catalogue.fillStyle='#ffffff';catalogue.font='bold 23px Arial';
  catalogue.fillText('THƯ VIỆN TẠ QUANG BỬU',28,45);
  catalogue.fillStyle='#a32b37';catalogue.fillRect(461,96,147,36);
  catalogue.fillStyle='#fff';catalogue.fillRect(28,96,425,36);
  catalogue.font='bold 17px Arial';catalogue.fillText('TRA CỨU',502,121);
  catalogue.fillStyle='#435d72';catalogue.font='18px Arial';
  catalogue.fillText('Tìm theo nhan đề hoặc tác giả',39,121);
  for(const [i,title] of ['Giải tích','Vật lý đại cương','Đại số tuyến tính'].entries()){
    const y=153+i*65;
    catalogue.fillStyle=['#7b3c34','#4f7172','#ba8843'][i];catalogue.fillRect(29,y,34,49);
    catalogue.fillStyle='#314c66';catalogue.fillText(title,79,y+19);
    catalogue.fillStyle='#8d9ca2';catalogue.fillRect(79,y+33,260-i*14,5);
    catalogue.fillStyle='#458763';catalogue.fillRect(533,y+9,72,16);
  }
  addMat('catalogue',new T.MeshBasicMaterial({map:texture(catalogue)}));
  function counter(x,y,z,list){
    box(x,y+.483,z,4.05,.968,.89,0x955f3b,0,'wood');
    box(x,y+.98,z,4.24,.091,.973,0xa97245,0,'wood');
    box(x,y+.144,z,4.09,.18,.93,bronze);
    box(x,y+.822,z,4.09,.04,.94,gold);
    for(const s of [-1,1]){
      const px=x+s*1.056;
      box(px,y+1.16,z,.08,.279,.12,ink);
      box(px,y+1.34,z,.535,.329,.066,ink);
      put('plane',px,y+1.34,z+.036,.49,.277,1,0xffffff,0,'catalogue');
      box(px,y+1.041,z+.256,.396,.028,.149,ink);
      for(let row=0;row<4;row++){
        box(px,y+1.056,z+.197+row*.033,.366,.006,.022,0x515962);
      }
      for(let i=0;i<5;i++)box(px-.15+i*.075,y+1.059,z+.246,.006,.005,.13,ink);
      box(px,y+1.349,z-.034,.136,.035,.004,steel);
      box(px,y+1.038,z-.043,.269,.023,.166,ink);
      book(px+.43,y+1.03,z,.112);
    }
    block(list,x,z,4.27,1.04);
  }
  function plant(x,y,z,list){
    tube(x,y+.307,z,.566,.614,0xe9e3d6);
    tube(x,y+.611,z,.594,.052,pale);
    tube(x,y+.642,z,.53,.03,0x594332);
    for(let j=0;j<16;j++){
      const p=TAU*rnd(),r=.21*rnd(),h=.37+rnd()*.56;
      put('leaf',x+Math.sin(p)*r,y+.61+h*.41,z+Math.cos(p)*r,.16,h,.075,
        pick([0x44693d,0x657d41,0x2f5739]),new T.Quaternion().setFromEuler(new T.Euler(.1+r*3,p,0,'YXZ')),'inside');
    }
    block(list,x,z,.63,.63);
  }
  // Entrance directory and information counter.
  counter(126,Y1,49.04,downstairs);
  label('THÔNG TIN',126,Y1+.562,48.576,2.37,.314,PI,'#704229','#fff6d8');
  visitors.push({x:125.93,y:Y1,z:49.88,yaw:PI},{x:126.04,y:Y1,z:48.01,yaw:0});
  visitors.push({x:109.82,y:Y1,z:55.06,yaw:PI/2},{x:122.19,y:Y1,z:64.97,yaw:-PI/2});
  const guide=canvas(768,1024);
  guide.fillStyle='#eee9db';guide.fillRect(0,0,768,1024);
  guide.fillStyle='#153b61';guide.fillRect(0,0,768,179);
  guide.fillStyle='#fff6e4';guide.font='bold 46px Arial';guide.fillText('THƯ VIỆN TẠ QUANG BỬU',51,85);
  guide.font='26px Arial';guide.fillText('ĐẠI HỌC BÁCH KHOA HÀ NỘI',55,134);
  const guideRows=[['01','Sảnh chính','Mượn giáo trình • Sách tham khảo'],
    ['02','Văn phòng','Luận án • Luận văn'],['03','Phòng tự học','Phòng đa phương tiện'],
    ['04','Đọc chuyên ngành','Phòng 411 • Khoa học tự nhiên'],['05','Đọc chuyên ngành','Kỹ thuật • Công nghệ']];
  guideRows.forEach(([n,title,desc],i)=>{
    const v=206+142*i;
    guide.fillStyle='#a56738';guide.font='bold 59px Arial';guide.fillText(n,52,v+76);
    guide.fillStyle='#173957';guide.font='bold 42px Arial';guide.fillText(title,181,v+57);
    guide.font='30px Arial';guide.fillText(desc,182,v+102);
    guide.fillStyle='#c1aa8d';guide.fillRect(53,v+128,660,2);
  });
  guide.fillStyle='#a52128';guide.fillRect(0,926,768,98);
  guide.fillStyle='white';guide.font='bold 34px Arial';guide.fillText('THANG MÁY     →',260,987);
  addMat('directory',new T.MeshBasicMaterial({map:texture(guide)}));
  box(112.15,Y1+1.19,48.96,1.53,2.36,.184,bronze,0,'wood');
  put('plane',112.15,Y1+1.27,48.86,1.45,2.03,1,0xffffff,PI,'directory');
  block(downstairs,112.15,48.96,1.6,.38);
  for(const [x,z] of [[110.47,48.53],[128.72,48.21],[115.04,71.19],[120.96,71.19],
    [102.55,64.3],[132.76,65.78]])plant(x,Y1,z,downstairs);

  // Book exhibition around the star inlay, with timber slats, reading
  // benches and the small round stools seen in photographs of the hall.
  const newTitles=['GIẢI TÍCH','VẬT LÝ','ĐẠI SỐ','HÓA HỌC','XÁC SUẤT','CƠ HỌC','ĐIỆN TỬ','THIÊN VĂN'];
  for(const [i,title] of newTitles.entries()){
    const c=canvas(256,384);
    c.fillStyle=['#234a62','#80512c','#3a614d','#316771','#5f3453','#314464','#8c3435','#233456'][i];
    c.fillRect(0,0,256,384);
    c.fillStyle='#fff6e3';c.textAlign='center';c.font='bold 13px Arial';
    c.fillText('ĐẠI HỌC BÁCH KHOA HÀ NỘI',128,31);
    c.fillStyle='#eed6a6';c.fillRect(31,47,194,2);
    c.font='bold 36px Arial';c.fillText(title,128,113,209);
    c.fillStyle='#f7f0e5';c.font='18px Arial';c.fillText('Giáo trình đại học',128,144);
    c.font='13px Arial';c.fillText('HÀ NỘI',128,361);
    c.translate(128,240);
    for(let j=0;j<11;j++){
      c.strokeStyle=j%2?'#f2e5beaf':'#eeeed58a';c.lineWidth=1.6;
      c.rotate(PI/(3+i));
      c.beginPath();c.ellipse(0,0,78-j*1.6,16+i*2,0,0,TAU);c.stroke();
    }
    addMat('cover'+i,lit(0xffffff,texture(c),.67));
  }
  for(const [x,z] of [[112.49,54],[123.51,54],[112.49,62.32],[123.51,62.32]]){
    box(x,Y1+.37,z,2.84,.735,.66,0xc99a65,0,'wood');
    box(x,Y1+.756,z,2.94,.078,.76,0xd2ae79,0,'wood');
    box(x,Y1+1.508,z+.306,2.91,1.387,.05,0xdfd1ab,0,'wood');
    for(let k=-6;k<=6;k++){
      box(x+k*.242,Y1+1.264,z+.356,.041,2.512,.047,bronze);
      if(k%2===0)book(x+k*.198,Y1+.796,z-.067,rnd()*.26-.13);
    }
    for(const v of [.797,1.489,2.187,2.511])box(x,Y1+v,z+.332,2.98,.059,.072,bronze);
    box(x,Y1+1.486,z+.214,2.937,.044,.219,0xb18a5d,0,'wood');
    box(x,Y1+1.494,z+.108,2.941,.037,.016,bronze);
    for(let j=-4;j<=4;j++){
      const h=.265+rnd()*.12;
      box(x+j*.289,Y1+1.508+h/2,z+.216,.211,h,.069,pick(covers));
      put('plane',x+j*.289,Y1+1.508+h/2,z+.179,.209,h,1,0xffffff,PI,
        'cover'+((j+4+(x<118?0:3)+(z>60?5:0))%8));
    }
    block(downstairs,x,z,3.02,.83);
  }
  label('SÁCH MỚI',112.49,Y1+1.152,54.24,1.99,.28,PI,'#754828');
  label('SÁCH CHUYÊN NGÀNH',123.51,Y1+1.152,54.24,2.35,.28,PI,'#754828');
  for(const x of [112.28,113.09,123.12,123.93])for(const z of [56.86,58.05]){
    chair(x,Y1,z,1);
    lobbySeats.push({x,y:Y1,z,yaw:0});
    block(downstairs,x,z,.49,.53);
  }
  for(const [x,z,c] of [[112.26,60.61,0x7e9b54],[113.42,59.98,0xb7504a],[122.86,60.63,0x9b4662],[123.91,60.24,0xe68434]]){
    tube(x,Y1+.215,z,.756,.43,c);block(downstairs,x,z,.72,.72);
  }
  for(const s of [-1,1])for(const z of [51.83,61.71]){
    const x=118+13.82*s;
    box(x,Y1+.42,z,.59,.101,2.45,0xbd8c55,0,'wood');
    for(let j=-1;j<=1;j++)box(x+s*.28,Y1+.716+.126*j,z,.077,.11,2.45,0xb98551,0,'wood');
    for(const h of [-1,1])box(x,Y1+.216,z+h*1.043,.51,.43,.084,ink);
    block(downstairs,x,z,.71,2.51);
  }
  // Level four opens onto the same gallery. Its two clear passages lead
  // into 411, the reading room for the Q–S collection.
  const doors411=[111.62,124.38];
  box(118,Y4+3.556,79.53,39.48,.214,14.67,0xf6f5ea);
  for(const x of [98.36,137.64])box(x,Y4+1.754,79.51,.166,3.518,14.67,cream);
  for(const [x,w] of [[104.24,11.8],[118,9.76],[131.76,11.8]]){
    box(x,Y4+.522,72.52,w,1.045,.164,cream);
    // Corridor windows let the visitor see the seats and the daylight on
    // the opposite side of the building before passing through the gates.
    pane(x,Y4+1.87,72.52,w,1.69);
    box(x,Y4+3.06,72.52,w,.832,.186,cream);
    for(let i=-4;i<=4;i++)box(x+i*(w-.11)/8,Y4+1.87,72.52,.057,1.74,.149,steel);
    box(x,Y4+2.29,72.52,w,.056,.14,steel);
    block(upstairs,x,72.52,w,.18);
  }
  for(const x of doors411){
    box(x,Y4+3.03,72.52,2.99,.874,.186,pale);
    label('411   PHÒNG ĐỌC CHUYÊN NGÀNH',x,Y4+2.99,72.41,2.93,.397,PI);
    label('LỐI RA',x,Y4+2.87,72.631,1.12,.276,0,'#20744a');
    for(const s of [-1,1]){
      box(x+s*1.428,Y4+1.339,72.52,.111,2.68,.192,steel);
      box(x+s*.965,Y4+.676,72.93,.122,1.357,.556,ivory);
      box(x+s*.965,Y4+1.343,72.93,.115,.047,.488,deep);
      box(x+s*.965,Y4+.201,72.93,.148,.394,.587,steel);
      box(x+s*.965,Y4+1.268,72.642,.091,.057,.029,0x47c19a);
      box(x+s*.965,Y4+.838,72.632,.026,.658,.036,0xb8c3c6);
      block(upstairs,x+s*.965,72.93,.14,.587);
    }
  }
  // Genuinely transparent window bays facing the D9 side of campus.
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const x=118+s*(3.46+i*6.61);
    pane(x,15.32,86.726,5.79,2.28);
    box(x,15.32,86.704,.054,2.31,.119,steel);
    box(x,15.692,86.704,5.89,.054,.136,steel);
    for(let k=0;k<=5;k++)box(x+(k-2.5)*1.161,15.32,86.704,.069,2.315,.113,steel);
    for(const k of [-1,1]){
      box(x+k*3.109,15.32,86.691,.415,2.336,.20,cream);
      for(let b=0;b<6;b++)box(x+k*(2.80-b*.065),15.33,86.438,.089,2.25,.05,0xe9e1c7,.46);
    }
    box(x,14.17,86.594,6.66,.085,.348,pale);
    box(x,16.407,86.43,6.49,.142,.11,trim);
  }
  for(let k=-5;k<=5;k++)for(let j=0;j<5;j++)lamp(CX+k*3.5,Y4+3.406,73.76+j*2.75,true);
  const fanCenters=[];
  for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
    const x=CX+i*6.9,z=75.16+j*4.18;
    tube(x,Y4+3.237,z,.043,.419,0x498378);
    tube(x,Y4+3.412,z,.166,.135,0x82a897);
    tube(x,Y4+3.034,z,.224,.115,0x538e7d);
    fanCenters.push([x,z,rnd()*TAU,2.7+rnd()*.68]);
  }
  const rotor=new T.InstancedMesh(new T.BoxGeometry(),lit(0x618e7c),fanCenters.length*3);
  const transform=new T.Object3D();
  rotor.frustumCulled=false;root.add(rotor);
  function spin(t){
    let k=0;
    for(const [x,z,phase,speed] of fanCenters)for(let i=0;i<3;i++){
      const a=phase+t*speed+i*TAU/3;
      transform.position.set(x+.378*Math.cos(a),Y4+3.023,z-.378*Math.sin(a));
      transform.rotation.set(.09,a,.006,'YXZ');transform.scale.set(.601,.022,.122);
      transform.updateMatrix();rotor.setMatrixAt(k++,transform.matrix);
    }
    rotor.instanceMatrix.needsUpdate=true;
  }
  spin(0);
  for(const x of [109.51,126.49])for(const z of [77.96,82.47]){
    pillar(x,z,Y4,3.447,upstairs,.37);
  }
  counter(105.14,Y4,74.31,upstairs);
  label('QUẦY THỦ THƯ',105.14,Y4+.538,74.797,2.45,.29,0,'#704229','#fff6d8');
  readers.push({x:105.16,y:Y4,z:73.556,yaw:0});
  plant(107.92,Y4,74.09,upstairs);
  plant(128.27,Y4,74.09,upstairs);
  label('GIỮ TRẬT TỰ',118,Y4+2.88,72.637,2.32,.439,0,'#f9f3de','#9c2530');
  for(const x of [103.33,132.67]){
    box(x,Y4+2.99,72.786,1.53,.371,.344,ivory);
    box(x,Y4+2.88,72.972,1.38,.062,.086,ink);
  }

  // Book spines are drawn once for each length of shelving. The individual
  // volumes and their shelf marks have independent widths, tints and heights.
  const categories=['QA   Toán học','QB   Thiên văn học','QC   Vật lý học','QD   Hóa học',
    'QE   Địa chất học','QH   Sinh học','R   Y học','S   Nông nghiệp'];
  for(let i=0;i<4;i++){
    const c=canvas(1536,256);
    c.fillStyle='#3a3228';c.fillRect(0,0,1536,256);
    let u=0;
    while(u<1536){
      const w=13+Math.floor(rnd()*21),h=145+Math.floor(rnd()*98);
      const tone=new T.Color(pick(covers));
      c.fillStyle='#'+tone.getHexString();c.fillRect(u,256-h,w-1,h);
      c.fillStyle='#ffffff30';c.fillRect(u+2,256-h,w*.1,h);
      c.fillStyle='#f7f2de';c.fillRect(u+1,201,w-3,32);
      c.fillStyle='#2a2521';c.font='7px Arial';c.fillText('Q'+i,u+2,211,w-4);
      c.fillText(''+Math.floor(rnd()*991),u+2,221,w-4);
      c.fillStyle=tone.r<.39?'#e3d5ae':'#503929';
      c.save();c.translate(u+w*.68,267-h);c.rotate(PI/2);c.font='bold 9px Arial';
      c.fillText(pick(['KHOA HỌC','ĐẠI CƯƠNG','BÁCH KHOA','HÀ NỘI','THỰC HÀNH']),0,0,102);
      c.restore();
      u+=w;
    }
    addMat('volumes'+i,lit(0xffffff,texture(c),.58));
  }
  for(let i=0;i<8;i++){
    const x=i<4?99.83+i*2.41:128.94+(i-4)*2.41,z=80.31;
    block(upstairs,x,z,.69,7.08);
    box(x,Y4+.12,z,.633,.232,6.94,0x826145,0,'wood');
    box(x,Y4+1.091,z,.58,2.067,6.92,0x45362e);
    for(let j=0;j<=5;j++)box(x,Y4+.204+j*.387,z,.693,.037,6.99,0xd4b687,0,'wood');
    for(let j=0;j<=4;j++)box(x,Y4+1.105,z+(j-2)*1.75,.689,2.178,.065,0xd8b485,0,'wood');
    for(const s of [-1,1]){
      for(let j=0;j<5;j++)for(let k=0;k<4;k++){
        put('plane',x+s*.308,Y4+.395+j*.387,z+(k-1.5)*1.75,1.688,.353,1,0xffffff,s*PI/2,'volumes'+Math.floor(4*rnd()));
      }
    }
    label(categories[i],x,Y4+1.745,z-3.542,.604,.182,PI,'#213f56');
  }
  for(const x of [114.82,121.18])for(const z of [76.13,79.87,83.61]){
    const w=4.18;
    box(x,Y4+.731,z,w,.058,1.224,0xf2d6a6,0,'wood');
    box(x,Y4+.657,z,w-.086,.12,1.122,0x997451,0,'wood');
    for(const s of [-1,1])for(const j of [-1,1]){
      box(x+s*(w/2-.13),Y4+.334,z+j*.495,.083,.668,.083,ink);
    }
    block(upstairs,x,z,w,2.104);
    for(const dir of [-1,1])for(let k=0;k<4;k++){
      const px=x+(k-1.5)*1.015,pz=z-dir*.819;
      chair(px,Y4,pz,dir);
      if(rnd()<.56 && !(dir===1 && k===0 && x===114.82 && z===76.13)){
        readers.push({x:px,y:Y4,z:pz,yaw:dir===1?0:PI,seated:true,study:true});
        if(rnd()<.6)book(px+.335,Y4+.761,z-dir*.32,-.13);
      }else{
        seats.push({x:px,y:Y4,z:pz,yaw:dir===1?0:PI});
        if(rnd()<.53)book(px,Y4+.761,z-dir*.35,.13);
      }
      if(rnd()<.24){
        tube(px-.367,Y4+.867,z-dir*.143,.072,.214,0x7dabc0);
        tube(px-.367,Y4+.997,z-dir*.143,.048,.049,0x295da4);
      }
    }
  }
  lobbyTiles.floor(Y1,downstairs);
  readingTiles.floor(Y4,upstairs);
  finish();
  // Painted surfaces retain their own soft contact shadows, avoiding an
  // extra shadow-map pass for every chair and every book.
  root.traverse(o=>{if(o.isMesh)o.castShadow=false;});
  function lobbyHeight(x,z){
    const u=Math.abs(x-118);
    if(z<30.94||z>73.14||u>22.08)return null;
    // Keep the one-metre strip of paving below the stairs continuous with
    // the walk from the forecourt, ahead of the coarse building mask.
    if(z<31.968)return .1;
    if(z<34.92){
      const k=T.MathUtils.clamp(Math.floor((z-31.98)/.325),0,8);
      if(u>22.06-.05*k)return null;
      return .105+(k+1)*.159;
    }
    if(z<44.75){
      if(u>21.64)return null;
      if(z>40.05&&u>9.077)return false;
      if(z>43.57&&Math.abs(u-3.05)>1.12)return false;
      for(const [cx,cz,r] of [[8.62,36.46,.97],[8.62,39.5,.97],[17.53,36.46,.73],[17.53,39.5,.73]]){
        if((u-cx)**2+(z-cz)**2<r*r)return false;
      }
      return Y1;
    }
    if(u>16.62)return null;
    if(z<45.16&&Math.abs(u-3.05)>1.12)return false;
    const cabin=elevator.sample(x,z,false);
    if(cabin!==null)return cabin;
    if(z>72.06||u>16.08||blocked(downstairs,x,z))return false;
    return Y1;
  }
  function readingHeight(x,z){
    if(z<45.31||z>86.13||x<98.79||x>137.21)return null;
    if(z<72.66&&Math.abs(x-118)>16.05)return false;
    const dx=Math.max(0,Math.abs(x-CX)-(rx-radius)),dz=Math.max(0,Math.abs(z-CZ)-(rz-radius));
    if(dx*dx+dz*dz<(radius+.36)**2)return false;
    const cabin=elevator.sample(x,z,true);
    if(cabin!==null)return cabin;
    if(blocked(upstairs,x,z))return false;
    return Y4;
  }
  function update(t,night,camera){
    const p=camera.position;
    darkness.value=night;
    root.visible=Math.abs(p.x-118)<84&&Math.abs(p.z-64)<103&&p.y<45;
    elevator.update(t,camera);
    if(root.visible && p.y>10&&p.y<19)spin(t);
  }
  return [
    {id:'lobby',name:'Sảnh thư viện',floor:'Tầng 1',spawn:[118,50.2,118,61,.316],
      sample:lobbyHeight,lift,elevator,people:visitors,seats:lobbySeats,update},
    {id:'reading',name:'Phòng đọc 411',floor:'Tầng 4',spawn:[111.62,73.91,117.8,80.41,-.035],
      sample:readingHeight,lift,elevator,people:readers,seats,update}
  ];
}
