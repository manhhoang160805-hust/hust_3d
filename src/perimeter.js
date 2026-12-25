import * as T from 'three';
import {parcels} from './site-boundaries.js';
import {canvas,texture} from './kit.js';

// Only the developed C/D and B areas are fenced. The paths below follow the
// OSM boundaries with local setbacks for the paved roads in this model.
// Where building gables already form the boundary, stop at the gable.
const [main,west,east]=parcels.map(p=>p.poly);
const segments=[
  // Đại Cồ Việt. Leave the two side gates and the axis of C1 open.
  [[-31.9,-272.08],[2.2,-272.46]],[[19.8,-273.81],[52.8,-274]],
  // NE diagonal. The outer footway runs parallel to this wall.
  [[106.8,-274],[117.6,-254.8],[131.6,-240.7],[162,-224.1],
    [196.6,-204.3],[207.8,-194.8]],
  [[219.8,-184.1],[239.4,-164.1],[259.5,-143.3]],
  // C15 and C7. Gate piers are set back from Trần Đại Nghĩa.
  [[main[0][0]-1.27,-130.5],[main[1][0]-.63,-95.7],[265.5,-19.7],[261.1,-18.05]],
  [[261.1,9.52],[263.2,11.8],[262.6,20.8],[261.6,38.8],[260.2,44.2],
    main[8],[245.23,76.6],[239.85,84.6],[209,113.6],main[10]],
  // Southern edge behind D9 and the lake. The curve keeps clear of the
  // lakeside promenade and of the south end of the library access road.
  [main[10],main[11],main[14],main[15],[59.5,145.3],[6.5,141.7],main[16],[-65.6,135.74]],
  [[-73.7,135.13],main[17],[-77.2,99.44],[-119.35,98.84]],
  // Dorms B6–B8, opposite C7. The three west-facing pedestrian openings
  // correspond to the B6 car park, B7bis lane and the existing KTX arch.
  [[292.16,-124.2],[293.44,-168.72]],
  [[291.2,-67.27],[289.77,-68.94]],
  [[288.99,-31.5],[289.23,-36.1]],
  [[288.94,-19.5],[289,-13.44],[291.3,-11.87],[295.8,-11.62]],
  [[289.16,6.5],[289.03,13.65]],
  // North of B6 parking and along B5b. The service road is on the north.
  [[294.2,-175.95],[296.7,-179.3],[299.7,-180.41],[336.7,-180.08],[368.5,-179.82]],
  [[372.5,-179.82],[378.3,-179.99],west[26],[409,-189],[428.1,-191.48],
    [433.65,-189.22],[434.25,-185.67],[434.45,-166.32]],
  // B1 and south arcade. Keep the scooter bays and B1 entrance open.
  [[299.45,52.22],[319.89,37.06],[326.57,39.63],[358.4,74.72]],
  [[365.6,82.28],[385.4,104.44]],
  // The courts already have nets. Fence the verge north of their far goal.
  [[434.65,-104.1],[432.63,-93.8],[429.43,-76.96]],
  [[427.58,-60.32],[424.92,-49.65],[422.77,-42.87]],
  // B13, east side of Tạ Quang Bửu. Gate breaks at -164.3, -147.5,
  // -98.5 and -55.1. Do not fence across the paths leading into B10.
  [[452.44,-160.63],[452.56,-151.02]],
  [[452.48,-143.44],[451.52,-112.71],[450.33,-102.32]],
  [[449.39,-94.61],[446.47,-74.55],[445.51,-66.34],[443.14,-60.11]],
  [[441.49,-49.94],[438.52,-40.2],[431.29,-22.1],[425.24,-7.03]],
  [[422.79,-1.74],[421.2,5.2],[424.51,12.01],[east[5][0]+1.85,39.54],[448.48,33.04]],
  [[456.91,49.04],[497.46,50.28],[499.6,-12.1],[502.6,-27.16],[505.74,-50.26]],
  // External edge returns behind B3 and the medical centre.
  [[505.42,-77.74],[500.08,-84.52],[496.67,-95.92],[493.23,-102.76],
    [484.05,-106.56],east[28],[514.01,-145.81],[516.37,-151.58],[513.15,-157.66]],
  [[511.04,-166.54],[510.82,-197.82],[452.3,-197.82]],
];

// Frontages on Giải Phóng and the northwest corner already exist in plaza.js.
const existing=[
  [[-144,-278],[-144,-35.6],[-122,-35.6],[-122,-15.51]],
  [[-122,-6.49],[-122,5.2],[-144,5.2],[-144,45.62]],
  [[-144,55.61],[-144,139.8]],
  [[-143,-274],[-42,-274]],[[65,-274],[106.8,-274]]
];

// Index short spans, including the occasional return wall, so a diagonal
// fence never blocks an entire bounding rectangle.
function collision(){
  const cells=new Map(),cell=v=>Math.floor(v/12),key=(x,z)=>x*128+z;
  function add([x,z],[u,v],r=.45){
    const dx=u-x,dz=v-z,len2=dx*dx+dz*dz;
    const segment={x,z,dx,dz,len2,r2:r*r};
    for(let i=cell(Math.min(x,u)-r);i<=cell(Math.max(x,u)+r);i++)
      for(let j=cell(Math.min(z,v)-r);j<=cell(Math.max(z,v)+r);j++){
        const id=key(i,j);
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(segment);
      }
  }
  function blocked(x,z){
    const list=cells.get(key(cell(x),cell(z)));
    if(!list)return false;
    for(const b of list){
      const a=x-b.x,c=z-b.z;
      const t=b.len2?Math.max(0,Math.min(1,(a*b.dx+c*b.dz)/b.len2)):0;
      if((a-t*b.dx)**2+(c-t*b.dz)**2<b.r2)return true;
    }
    return false;
  }
  return {add,blocked};
}

const steel=0x384445,light=0xeee5d3,base=0xb4aa92;
// At distance, a picket narrower than a pixel flickers in motion. Each bay
// gets one filtered panel instead. The bar count follows the physical bay.
function distantBars(){
  const g=canvas(64,8);g.clearRect(0,0,64,8);
  g.fillStyle='#ffffff';g.fillRect(27,0,10,8);
  const map=texture(g);map.wrapS=T.RepeatWrapping;
  const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false});
  mat.forceSinglePass=true;
  mat.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vMapUv.x*=floor(length(instanceMatrix[0].xyz)/.224+.5);
    `);
  };
  return mat;
}

function gate(group,box,add){
  // The painted zebra crossing is centred at z=-10. The gate is recessed
  // from the pavement, with a separate unobstructed exit to the south.
  const g=canvas(256,512);
  g.fillStyle='#8e202e';g.fillRect(0,0,256,512);
  g.strokeStyle='#d7b468';g.lineWidth=6;g.strokeRect(8,8,240,496);
  g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#ffdc7f';g.font='bold 69px Arial';g.fillText('HUST',128,85,197);
  g.fillStyle='#fff3d2';
  for(const [title,h,font] of [['ĐẠI HỌC',186,42],['BÁCH KHOA',247,39],['HÀ NỘI',305,42],
    ['CỔNG',401,31],['TRẦN ĐẠI NGHĨA',452,28]]){
    g.font='bold '+font+'px Arial';g.fillText(title,128,h,223);
  }
  g.fillStyle='#efcb77';for(const h of [138,350])g.fillRect(40,h,176,3);
  const plate=new T.Mesh(new T.PlaneGeometry(.752,1.504),
    new T.MeshBasicMaterial({map:texture(g)}));
  plate.rotation.y=Math.PI/2;
  for(const z of [-17.75,9.22]){
    const x=261.1;
    box(x,1.917,z,.842,3.64,1.016,light);
    box(x,.495,z,.928,.803,1.1,0x8c7e6e);
    box(x,3.58,z,.913,.141,1.097,base);
    box(x,3.781,z,1.012,.116,1.185,light);
    box(x+.425,2.616,z,.041,1.581,.827,0x866e52);
    const label=plate.clone();label.position.set(x+.451,2.616,z);group.add(label);
    for(const sign of [-1,1])box(x-.41,2.21,z+.396*sign,.081,2.49,.07,0xbdb5a6);
    add([x,z-.114],[x,z+.114],.704);
  }
}

export function perimeter(scene,trees=[]){
  const root=new T.Group();root.name='Bách khoa · Tường rào và cổng';scene.add(root);
  const {add,blocked}=collision();
  for(const run of existing)for(let i=1;i<run.length;i++)add(run[i-1],run[i],.494);
  let seed=632;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const groups=new Map(),obj=new T.Object3D(),paint=new T.Color();
  const boxGeo=new T.BoxGeometry();
  // Vertical bars are sealed at both ends by the horizontal rails.
  const barGeo=boxGeo.clone(),idx=barGeo.index.array;
  barGeo.setIndex([...idx.slice(0,12),...idx.slice(24)]);
  const hedgeGeo=new T.IcosahedronGeometry(.5,0),panelGeo=new T.PlaneGeometry();
  const region=(x,z)=>x<250?(z<-130?'Bắc C':'Nam D'):x<308?'Trần Đại Nghĩa':x<435?'Khu B':'Tạ Quang Bửu';
  function put(geo,x,y,z,w,h,d,color,angle=0,name=region(x,z)){
    const k=geo.id+name;
    if(!groups.has(k))groups.set(k,{name,geo,items:[]});
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,angle,0);
    obj.updateMatrix();
    groups.get(k).items.push([obj.matrix.clone(),color]);
  }
  const box=(...v)=>put(boxGeo,...v);
  const piers=[];
  function pier(x,z,a){
    if(piers.some(([u,v])=>(x-u)**2+(z-v)**2<.47))return;
    piers.push([x,z]);
    box(x,1.202,z,.345,2.23,.345,light,a);
    box(x,.43,z,.412,.68,.407,base,a);
    box(x,2.227,z,.382,.072,.382,0xc4bca9,a);
    box(x,2.333,z,.455,.107,.455,0xe5decf,a);
    add([x,z],[x,z],.456);
  }
  function rail([x,z],[u,v],hedge){
    const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len,a=-Math.atan2(dz,dx);
    const mx=(x+u)*.5,mz=(z+v)*.5;
    const bays=Math.max(1,Math.round(len/3.94)),pitch=len/bays;
    add([x,z],[u,v],.412);
    for(const [y,h,d,c] of [[.18,.19,.371,0x948d7f],[.439,.36,.315,0xd2c8b3],
      [.65,.089,.403,light],[.756,.072,.08,steel],[1.93,.048,.07,steel],[2.091,.081,.089,steel]]){
      box(mx,y,mz,len,h,d,c,a);
    }
    for(let n=0;n<=bays;n++){
      const start=n*pitch;
      pier(x+dx*start,z+dz*start,a);
      if(n===bays)break;
      const bars=Math.max(2,Math.round((pitch-.34)/.224));
      const cx=x+dx*(start+.5*pitch),cz=z+dz*(start+.5*pitch);
      const name=region(cx,cz);
      put(panelGeo,cx,1.425,cz,pitch-.34,1.279,1,steel,a,name);
      for(let i=0;i<bars;i++){
        const f=start+.17+(i+.5)*(pitch-.34)/bars;
        const wide=i===Math.floor(bars*.5);
        put(barGeo,x+dx*f,1.425,z+dz*f,wide?.061:.033,1.279,.048,wide?0x425052:steel,a,name);
      }
    }
    if(hedge&&len>4.6){
      const offset=hedge*.592;
      const cx=x-dz*offset,cz=z+dx*offset;
      const margin=.99;
      add([cx+dx*margin,cz+dz*margin],[cx+dx*(len-margin),cz+dz*(len-margin)],.558);
      box(mx-dz*offset,.195,mz+dx*offset,len-1.21,.198,.76,0xcbc1ad,a);
      box(mx-dz*offset,.295,mz+dx*offset,len-1.35,.026,.624,0x5e533f,a);
      for(let f=margin;f<len-.68;f+=.59){
        const color=[0x47682a,0x5b762c,0x557434,0x638132][Math.floor(rand()*4)];
        const off=(rand()-.5)*.081;
        put(hedgeGeo,cx+dx*f-dz*off,.534,cz+dz*f+dx*off,.94,.675+rand()*.21,.812,color,a+rand()*.47);
      }
    }
  }
  function run(A,B,hedge){
    // Give trunks already present in the scene a small break in the rail.
    const dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
    const point=t=>[A[0]+ux*t,A[1]+uz*t];
    const cuts=[];
    for(const [x,z] of trees){
      const q=x-A[0],r=z-A[1],d=q*ux+r*uz;
      if(Math.abs(q*uz-r*ux)<.58&&d>-.52&&d<L+.52)cuts.push(d);
    }
    cuts.sort((a,b)=>a-b);
    let last=0;
    for(const cut of cuts){
      if(cut-.66-last>.85)rail(point(last),point(cut-.66),hedge);
      last=cut+.66;
    }
    if(L-last>.85)rail(point(last),B,hedge);
  }
  for(const path of segments)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1];
    const inside=x>264&&x<267&&z<=-29?1:x>290&&x<294&&z<-120?1:
      x>118&&x<196&&z<-201?1:x>162&&x<199&&z>118?1:0;
    run(path[i-1],path[i],inside);
  }
  gate(root,box,add);
  const mat=new T.MeshLambertMaterial();
  mat.onBeforeCompile=s=>{
    s.vertexShader='varying float weather;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 sitePos=(instanceMatrix*vec4(transformed,1.)).xyz;
      weather= .72+.28*smoothstep(.05,.76,sitePos.y);
      weather*=.965+.035*cos(sitePos.z*.38+sitePos.x*.5);
    `);
    s.fragmentShader='varying float weather;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      diffuseColor.rgb*=weather;
    `);
  };
  const filtered=distantBars();
  function make({name,geo,items}){
    const mesh=new T.InstancedMesh(geo,geo===panelGeo?filtered:mat,items.length);
    mesh.name='Rào · '+name;
    items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,paint.set(c))});
    mesh.receiveShadow=true;mesh.castShadow=geo===boxGeo||geo===hedgeGeo;
    return mesh;
  }
  for(const entry of groups.values()){
    if(entry.geo===panelGeo)continue;
    const mesh=make(entry);
    if(entry.geo!==barGeo){root.add(mesh);continue}
    const far=make(groups.get(panelGeo.id+entry.name));
    const levels=new T.LOD();
    mesh.computeBoundingSphere();
    levels.position.copy(mesh.boundingSphere.center);
    mesh.position.copy(levels.position).negate();
    far.position.copy(mesh.position);far.visible=false;
    levels.addLevel(mesh,0);
    levels.addLevel(far,mesh.boundingSphere.radius+33,.055);
    root.add(levels);
  }
  return {blocked};
}
