import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {canvas,texture,surface,inside} from './kit.js';
import {eastBuildings,dorms} from './dorm-data.js';

const sides=[-1,1], pi=Math.PI;
const steel=0x718083,white=0xf5f3e7,orange=0xd56332,green=0x23544d;
const ground=.1;

// The pitch coordinates use the same metre grid as the painted court lines.
// Obstacles are small axis-aligned rectangles. Leave the central aprons
// between goals and the openings in the perimeter nets walkable.
export function amenities(B,scene){
  const {box,put,rod,tube,addMat}=B;
  const obstacles=[];
  const block=(x,z,w,d)=>obstacles.push([x,z,w,d]);
  // Repeating, mipmapped nets rather than a separate tube for every strand.
  // Scale UVs in world metres so a square stays square on every span.
  function meshNet(name,spacing,color,width){
    const c=canvas(128);
    c.fillStyle='#fff';c.fillRect(0,0,width,128);c.fillRect(0,0,128,width);
    const map=texture(c);map.wrapS=map.wrapT=T.RepeatWrapping;
    const mat=new T.MeshLambertMaterial({map,color,transparent:true,side:T.DoubleSide,
      depthWrite:false,alphaTest:.034});
    mat.forceSinglePass=true;
    mat.onBeforeCompile=s=>{
      s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vMapUv*=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz))/${spacing.toFixed(4)};
      `);
    };
    mat.customProgramCacheKey=()=>name;
    addMat(name,mat);
  }
  meshNet('ballStop',.125,0x36554d,5);
  meshNet('goalMesh',.108,0xeae7dc,6);
  function fence(x1,z1,x2,z2,h){
    const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz);
    const x=(x1+x2)/2,z=(z1+z2)/2,angle=Math.atan2(-dz,dx);
    const n=Math.ceil(len/5);
    for(let k=0;k<=n;k++){
      const px=x1+dx*k/n,pz=z1+dz*k/n;
      tube(px,ground+h*.5,pz,.081,h+.082,green);
      tube(px,ground+.142,pz,.155,.284,0x8e9382);
      tube(px,ground+h+.054,pz,.112,.08,steel);
    }
    put('plane',x,ground+h/2,z,len,h-.058,1,0xffffff,angle,'ballStop');
    for(const y of [.165,h+.066])box(x,y,z,len,.052,.046,green,angle);
    block(x,z,Math.abs(dx)+.135,Math.abs(dz)+.135);
  }
  // The east pitch is offset one metre south. Match the actual goal lines
  // of paintEast(), including the stagger on either side of the divider.
  for(const [x,north,south] of [[374.5,-105.51,-64.49],[401.5,-105.51,-63.49],[428,-104.51,-63.49]]){
    for(const [a,b] of [[north,-97.45],[-94.55,-75.95],[-73.05,south]])fence(x,a,x,b,4.9);
  }
  function goal(x,z,dir){
    // dir points out of the pitch. Net depth stays inside the backstop.
    const back=z+dir*.954,top=2.124;
    for(const s of sides){
      const px=x+s*2.19;
      tube(px,1.126,z,.092,2.06,white);
      rod([px,top,z],[px,top,back],.046,white);
      rod([px,.143,z],[px,.143,back],.055,white);
      rod([px,.143,back],[px,top,back],.048,white);
      rod([px,top-.7,back],[px,top,z],.038,steel);
      put('plane',px,1.118,(z+back)/2,.953,2,1,0xffffff,pi/2,'goalMesh');
      block(px,(z+back)/2,.12,1.095);
    }
    rod([x-2.21,top,z],[x+2.21,top,z],.098,white);
    rod([x-2.21,top,back],[x+2.21,top,back],.046,white);
    box(x,.145,back,4.46,.056,.065,white);
    put('plane',x,1.119,back,4.39,2,1,0xffffff,0,'goalMesh');
    put('plane',x,top,(z+back)/2,4.39,.953,1,0xffffff,
      new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-pi/2),'goalMesh');
    block(x,back,4.47,.105);
  }
  for(const [x,z] of [[388,-85],[415,-84]]){
    for(const dir of sides){
      const end=z+dir*20.51;
      goal(x,z+dir*19.36,dir);
      for(const [a,b] of [[-13.5,-10.3],[-7.7,7.7],[10.3,x===388?13.5:13]]){
        fence(x+a,end,x+b,end,5.32);
      }
    }
  }
  for(const x of [316.5,347.5])fence(x,-101,x,-83,3.3);
  for(const z of [-101,-83]){
    fence(316.5,z,330.25,z,2.18);
    fence(333.75,z,347.5,z,2.18);
  }
  const clear=new T.MeshPhongMaterial({color:0xa3d1d8,transparent:true,opacity:.43,
    shininess:47,specular:0xd1e5e6,depthWrite:false});
  addMat('hoopBoard',clear);
  function hoop(dir){
    const x=332+dir*12.5,z=-92,board=x+dir*.39,base=x+dir*2.053;
    box(base,.243,z,1.106,.27,.976,0xb9b2a6);
    box(base,1.543,z,.168,2.697,.181,green);
    box(base,1.078,z,.274,1.451,.333,0x1c5f74);
    box(base,1.752,z,.286,.045,.341,0x4b8790);
    for(const s of sides){
      rod([base,2.74,z],[board,3.69,z+s*.595],.091,green,'base',true);
      rod([base,2.217,z],[board,3.203,z+s*.409],.084,green,'base',true);
      box(board,3.552,z+s*.902,.096,1.093,.045,white);
      box(board-dir*.047,3.397,z+s*.293,.021,.455,.034,white);
      box(board,3.557+s*.522,z,.081,.044,1.833,white);
      box(board-dir*.047,3.397+s*.217,z,.023,.031,.623,white);
    }
    box(board,3.556,z,.057,1.042,1.808,0xffffff,0,'hoopBoard');
    box(x+dir*.294,3.148,z,.171,.052,.146,orange);
    box(board-dir*.073,3.091,z,.071,.147,.224,orange);
    const pos=(i,y,r)=>[x+r*Math.cos(i*pi/10),y,z+r*Math.sin(i*pi/10)];
    for(let i=0;i<20;i++){
      rod(pos(i,3.15,.226),pos(i+1,3.15,.226),.021,0xd4471d);
      if(i%2===0){
        for(const s of sides)rod(pos(i,3.144,.215),pos(i+s*2.3,2.749,.14),.009,white);
        rod(pos(i,2.794,.148),pos(i+2,2.794,.148),.009,white);
      }
    }
    block(base,z,1.14,1);
  }
  hoop(-1);hoop(1);

  // Outdoor exercise area. Graduated pull-up bars, dip bars and incline
  // benches flank the through route between blocks B5 and B9.
  function post(x,z,h){
    tube(x,ground+h/2,z,.093,h,0x267e83);
    tube(x,.214,z,.18,.225,0x44585e);
    tube(x,h+.063,z,.116,.108,0xf3ac43);
    tube(x,h+.138,z,.098,.042,0x4b555b);
  }
  for(const z of [-140.88,-133.44]){
    const x=379.61;
    for(let i=0;i<5;i++){
      const px=x+i*1.693,h=1.57+Math.min(i,3)*.27;
      post(px,z,h);
      if(i<4)rod([px,h+.06,z],[px+1.693,h+.06,z],.047,0xf6b747);
    }
    block(x+3.386,z,6.994,.19);
  }
  for(const x of [390.26,393.26,396.26])for(const z of [-139.88,-131.82]){
    const h=z<-135?1.313:1.054;
    for(const s of sides){
      for(const j of sides)post(x+s*.314,z+j*.911,h);
      rod([x+s*.314,h+.091,z-1.227],[x+s*.314,h+.091,z+1.227],.047,0xefb452);
    }
    block(x,z,.747,2.505);
  }
  for(const x of [410.1,413.38,416.66]){
    const z=-137.67;
    post(x,z-1.06,.734);post(x,z+1.06,.352);
    for(let k=-2;k<=2;k++){
      rod([x+k*.122,.846,z-1.08],[x+k*.122,.464,z+1.08],.108,0x53949a,'base',true);
    }
    rod([x,.833,z-1],[x,1.122,z-1],.061,steel);
    rod([x-.375,1.127,z-1],[x+.375,1.127,z-1],.085,0xeba634);
    block(x,z,.865,2.35);
  }
  auxiliaryBuildings(B,scene,block);
  return obstacles;
}

// Each roof is the actual cap of a building footprint. The setbacks above
// B1's podium correspond to the stepped wings in research.hust.edu.vn/soict.
function auxiliaryBuildings(B,scene,block){
  const {box,put,sign,tube}=B;
  const solids=[],ash=0xb6b7b2,porcelain=0xf0f0eb;
  const adjacent=[...dorms.map(d=>d[6]),...eastBuildings.map(d=>d[1])];
  const glazing=[0x587180,0x526575,0x788993,0x71808a,0x435661,0x758487];
  let seed=2468;
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const glass=()=>glazing[Math.floor(random()*glazing.length)];
  // Mullions, curtains and transom shadows in a single reusable pane.
  const windowMap=canvas(256,256);
  const sky=windowMap.createLinearGradient(0,0,0,256);
  for(const [v,c] of [[0,'#353a3e'],[.13,'#9ea0a1'],[.37,'#f6f8ff'],[.67,'#cbd5dd'],[1,'#71767a']])
    sky.addColorStop(v,c);
  windowMap.fillStyle=sky;windowMap.fillRect(0,0,256,256);
  for(let i=0;i<2;i++){
    for(let j=0;j<9;j++){
      windowMap.fillStyle='rgba(22,26,33,'+(random()*.24)+')';
      windowMap.fillRect(i*128+j*13,59,7,197);
    }
    windowMap.fillStyle='#40454a';windowMap.fillRect(i*128,0,7,256);
    windowMap.fillStyle='#dddeda';windowMap.fillRect(i*128+2,0,5,256);
  }
  windowMap.fillStyle='#384041';windowMap.fillRect(0,54,256,6);
  windowMap.fillStyle='#e1e3e0';windowMap.fillRect(0,52,256,5);
  B.addMat('eastPane',new T.MeshPhongMaterial({map:texture(windowMap),specular:0x48565d,shininess:25}));

  function shell(outline,lo,hi,wall,roof,decorate){
    const pts=outline.map(([x,z])=>new T.Vector2(x,z));
    if(!T.ShapeUtils.isClockWise(pts))pts.reverse();
    const shape=new T.Shape(pts.map(p=>new T.Vector2(p.x,-p.y)));
    const g=new T.ExtrudeGeometry(shape,{depth:hi-lo,bevelEnabled:false});
    g.rotateX(-pi/2).translate(0,lo,0);
    const {position:p,normal:n,uv}=g.attributes,tint=new T.Color();
    const colors=new Float32Array(p.count*3);
    for(let j=0;j<p.count;j++){
      const top=n.getY(j)>.8,x=p.getX(j),z=p.getZ(j),y=p.getY(j);
      uv.setXY(j,(Math.abs(n.getX(j))>.75?z:x)/5,(top?z:y)/5);
      tint.set(top?roof:wall).multiplyScalar(top?1:.77+.23*Math.min(1,y/5)).toArray(colors,3*j);
    }
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    solids.push(g);
    for(let i=0;i<pts.length;i++){
      const a=pts[i],b=pts[(i+1)%pts.length],len=a.distanceTo(b);
      if(len<.08)continue;
      const x=(a.x+b.x)/2,z=(a.y+b.y)/2,ux=(b.x-a.x)/len,uz=(b.y-a.y)/len;
      const nx=-uz,nz=ux,angle=Math.atan2(nx,nz);
      const point=(u,y,v)=>[x+ux*u+nx*v,y,z+uz*u+nz*v];
      const face=(u,y,v,w,h,d,color,mat)=>box(...point(u,y,v),w,h,d,color,angle,mat);
      const pane=(u,y,v,w,h,color,lit)=>put('plane',...point(u,y,v),w,h,1,color,angle,lit?'glass':'eastPane');
      const label=(text,u,y,v,w,h,bg,fg)=>sign(text,...point(u,y,v),w,h,angle,bg,fg);
      decorate({len,x,z,nx,nz,point,face,pane,label});
    }
  }

  // Two nested arcs, the lower housing the full-height entrance and the
  // smaller running up the central stair tower above it.
  const profile=eastBuildings[0][1];
  const core=[[367.9,56.8],[370.5,54.7],[373.3,53.9],[376.3,54.1],[379.1,55.2],[381.5,57.3]];
  const upper=trim=>[...profile.slice(trim,5),...core,...profile.slice(11,15-trim),...profile.slice(15+trim,25-trim)];
  const storey=3.72;
  function b1(outline,first,last){
    const lo=first*storey,hi=last*storey;
    shell(outline,lo,hi,porcelain,0x9aa09e,({len,x,z,nx,nz,point,face,pane,label})=>{
      const arc=first===0 ? x>363&&x<386.8&&z<52.5 : x>367.9&&x<381.5&&z<57.3;
      const end=nz<0&&(nx<0&&x<362||nx>0&&x>391);
      if(!first)face(0,.43,.045,len,.85,.105,0x808480);
      face(0,hi-.16,.17,len+.04,.32,.49,porcelain);
      if(end){
        // The end elevations are predominantly blank, with just one narrow
        // vertical run of windows and a blue block number near the parapet.
        const u=(x<362?-1:1)*(len*.5-2.18);
        for(let k=first;k<last;k++){
          const y=k*storey+2.08;
          if(k!==4&&k!==7){
            pane(u,y,.063,1.55,2.27,glass(),random()<.12);
            face(u,y+1.196,.09,1.71,.1,.25,ash);
          }
          face(0,k*storey+.48,.027,len,.023,.057,0xa8a9a6);
        }
        if(last===5||last===8)label('B1',u,hi-1.33,.32,2.87,1.97,null,'#203e76');
        return;
      }
      if(arc&&first===0){
        const entry=Math.abs(x-374.5)<5.1;
        const count=Math.max(2,Math.round(len/1.46)),w=(len-.22)/count;
        face(0,10.36,.28,len+.25,.94,.58,porcelain);
        face(0,9.78,.26,len+.15,.09,.57,0x858f93);
        for(let k=0;k<count;k++){
          const u=(k+.5-count/2)*w;
          pane(u,6.78,.048,w-.036,4.39,0x9cabae,k%2===1);
          face(u-w/2,6.78,.08,.07,4.46,.15,porcelain);
          pane(u,1.8,.064,w-.034,3.38,0x2d424c,false);
          face(u-w/2,1.82,.12,.072,3.43,.14,0x69777b);
          if(entry)face(u+w*.32,1.31,.243,.04,.61,.081,ash);
        }
        for(const y of [4.57,5.94,7.51,8.99])face(0,y,.098,len-.16,.081,.184,porcelain);
        face(0,3.71,.25,len+.16,.22,.55,ash);
        return;
      }
      const bays=Math.max(1,Math.round(len/8.9)),span=len/bays;
      for(let j=0;j<bays;j++){
        const u=(j+.5-bays/2)*span,clear=span-(arc?.13:.91);
        if(!arc)face(u-span/2+.06,(hi+lo)/2,.192,.83,hi-lo,.423,porcelain);
        const divisions=Math.max(1,Math.round(clear/1.89)),module=clear/divisions;
        for(let k=first;k<last;k++){
          const y=k*storey+2.182;
          face(u,y+1.018,.192,span,.218,.427,porcelain);
          face(u,y-1.038,.139,span,.231,.311,porcelain);
          for(let col=0;col<divisions;col++){
            const at=u+(col+.5-divisions/2)*module;
            pane(at,y,.05,module-.019,1.917,glass(),random()<.136);
            face(at-module/2,y,.094,.063,1.94,.124,ash);
            if(k<3)face(at,y+.526,.087,module,.043,.073,ash);
          }
        }
      }
    });
  }
  b1(profile,0,3);
  b1(upper(0),3,5);
  b1(upper(1),5,8);
  b1(upper(2),8,10);
  // Bridge the two central facets with a common entrance canopy. Both
  // pillars are outside the mapped shell and need their own collision.
  box(374.62,3.51,46.76,10.74,.284,4.15,0x6c7678);
  box(374.62,3.635,44.67,10.78,.647,.132,0x204361);
  sign('TRƯỜNG CÔNG NGHỆ THÔNG TIN VÀ TRUYỀN THÔNG',374.62,3.635,44.59,10.58,.638,pi,'#204361');
  sign('B1',374.62,10.41,47.45,1.64,1.16,pi,null,'#264775');
  for(const s of sides){
    const x=374.62+s*4.18,z=45.52;
    tube(x,1.738,z,.414,3.33,0xc9cbcc);
    tube(x,.373,z,.548,.564,steel);
    tube(x,3.278,z,.51,.212,steel);
    block(x,z,.549,.549);
    for(let i=0;i<3;i++)box(374.62+s*(.78+i*1.55),3.348,46.15,.678,.051,.236,0xfff5d4,0,'light');
  }
  box(375,38.78,64.17,13.46,3.19,8.6,porcelain);
  box(375,40.49,64.17,14.14,.3,9.26,ash);
  for(let j=-2;j<=2;j++)box(375+j*2.31,38.83,59.82,1.94,1.461,.13,glass());
  tube(380.4,42.41,65.21,.063,4.38,steel);

  // Number of storeys, storey height, frontage direction, wall & roof paint.
  // All heights except B1 are visual estimates, independent of the map data.
  const specs={
    'Cà phê':[1,4.05,1,0,0xd4c1aa,0x766960],
    'B4':[4,3.76,0,1,0xeee7d6,0xa7a7a1],
    'Hội trường B6':[1,6.85,0,1,0xe4d8b6,0xab614a],
    'Nhà sách':[1,4.53,1,0,0xeddec9,0x976354],
    'Trung tâm Phục vụ Tổng hợp':[3,3.56,1,0,0xdcdacf,0x8f918b],
    'Căng tin B5-9':[1,4.58,-1,0,0xe6ddc3,0xa35441]
  };
  for(const [name,outline] of eastBuildings.slice(1)){
    const [levels,fh,dx,dz,wall,roof]=specs[name]||[1,3.78,0,0,0xd5cfc0,0x68808a];
    const H=levels*fh;
    const canteen=name==='Căng tin B5-9',hall=name==='Hội trường B6';
    const shop=name==='Cà phê'||name==='Nhà sách'||canteen;
    const trim=shop?0x386661:hall?0x9a5142:0xbab2a0;
    const faces=[];
    shell(outline,0,H,wall,roof,edge=>{
      const {len,x,z,nx,nz,face}=edge;
      const common=adjacent.some(poly=>poly!==outline&&inside(x+nx*.28,z+nz*.28,poly));
      if(common)return;
      face(0,H+.068,-.095,len,.217,.184,roof);
      face(0,H-.142,.105,len+.05,.176,.395,wall);
      face(0,.325,.039,len,.647,.097,0x817c6e);
      if(len>=2.39)faces.push(edge);
    });
    const rank=e=>(dx*e.nx+dz*e.nz)*e.len;
    faces.sort((a,b)=>rank(b)-rank(a));
    for(const e of faces){
      const {face,pane,label,len,point}=e;
      const main=!!name&&e===faces[0],n=Math.max(1,Math.round(len/3.8)),span=len/n;
      const aw=main?Math.min(len-.44,shop?17:11.54):0;
      for(let j=0;j<n;j++){
        const u=(j+.5-n/2)*span;
        const column=u-span/2+.093;
        face(column,H/2,.105,.246,H-.13,.244,wall);
        if(shop||hall)face(column,.571,.118,.342,.942,.263,trim);
        for(let k=0;k<levels;k++){
          const door=k===0&&main&&Math.abs(u)<span*.92;
          const w=span*(shop?.899:.728),y=k*fh+(door?1.513:hall?2.473:2.017);
          const h=door?2.786:hall?2.81:shop?1.986:1.845;
          pane(u,y,.048,w,h,shop?0x52696b:glass(),!door&&random()<.216);
          face(u,y,.134,.068,h,.137,ash);
          face(u,y+h/2+.045,.18,w+.136,.113,.434,wall);
          if(door){
            face(u,2.435,.107,w,.063,.123,ash);
            for(const s of sides)face(u+s*.106,1.247,.247,.043,.554,.095,0xcaccc7);
            face(u,.143,.23,w+.26,.114,.498,0x9c9d98);
          }else{
            face(u,y-h/2-.068,.139,w+.106,.131,.336,wall);
            if(hall)face(u,y+.403,.11,w,.064,.123,ash);
          }
          if(canteen&&!door){
            face(u,.965,.241,w+.071,.071,.552,0xbfa886);
            for(let i=0;i<3;i++)face(u,2.96-i*.118,.157,w,.061,.231,trim);
            if(main){
              // Stainless service counter and plate stacks behind the ledge.
              for(let i=-1;i<=1;i++){
                tube(...point(u+i*.48,1.068,.239),.268,.124,white);
                tube(...point(u+i*.48,1.138,.239),.285,.021,ash);
              }
              label(u<0?'CƠM SUẤT':'NƯỚC UỐNG',u,2.273,.202,1.54,.335,'#f1e5cf','#78432c');
            }
          }
          if(levels>1&&k>0&&j%3===1){
            face(u+.41,y-1.323,.22,.92,.486,.386,0xc8c8be);
            face(u+.295,y-1.323,.418,.408,.374,.021,0x666d72);
          }
        }
        if(hall)for(let k=0;k<3;k++)face(u,5.45+k*.185,.185,span-.6,.108,.319,0xb6aa95);
      }
      if(!main)continue;
      const sw=Math.min(aw,shop?9.2:11.48),sh=hall?.874:.628;
      const v=shop?1.61:1.12;
      face(0,3.217,v/2,aw,.182,v,trim);
      face(0,3.57,v-.056,sw,sh,.132,trim);
      const title=canteen?'CĂNG TIN B5 – B9':name==='B4'?
        'TRUNG TÂM NGHIÊN CỨU VÀ PHÁT TRIỂN SẢN PHẨM THỰC PHẨM':name.toUpperCase();
      const bg=shop?'#21534b':'#9f222e';
      label(title,0,3.57,v+.032,sw,sh,bg,'#fff3d9');
      if(shop){
        for(let j=0;j<aw/.59-1;j++){
          const u=-aw/2+.38+j*.59;
          face(u,3.151,v+.035,.581,.16,.084,j%2?trim:0xe0c49f);
        }
      }
      for(const s of sides){
        face(s*aw*.33,3.107,.68,.68,.047,.251,0xfff1b7,'light');
        for(const i of [-1,1])face(s*aw*.455+i*.071,2.956,.217,.043,.49,.362,trim);
      }
      if(name==='B4'){
        label('B4',len*.39,H-.68,.34,2.445,1.233,'#194771');
      }
    }
    if(canteen||hall){
      const [cx,cz]=canteen?[428.4,-137.3]:[327,-137];
      const width=canteen?17.8:43.18,depth=canteen?15.59:13;
      const a=canteen?-.012:-.024;
      for(const s of sides){
        const q=new T.Quaternion().setFromEuler(new T.Euler(s*.155,a,0,'YXZ'));
        const shift=s*depth*.25;
        put('box',cx+shift*Math.sin(a),H+.156+depth*.039,cz+shift*Math.cos(a),
          width+.71,.17,depth*.538,roof,q);
      }
      box(cx,H+.264+depth*.078,cz,width+.84,.209,.32,0x8a493a,a);
      if(canteen)for(let j=0;j<3;j++){
        const x=cx+5,z=cz-2+j*1.738;
        tube(x,H+1.046,z,.527,1.94,0x8b979a);
        tube(x,H+2.061,z,.733,.158,0xb8babb);
      }
    }
  }
  const stucco=new T.MeshLambertMaterial({vertexColors:true,map:surface('brushed_concrete')||null});
  stucco.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        float grain=texture2D(map,vMapUv).r;
        diffuseColor.rgb*=clamp(.84+grain*.77,.75,1.11);
      #endif
    `);
  };
  const mesh=new T.Mesh(mergeGeometries(solids),stucco);
  mesh.name='Khu B · B1 và các công trình dịch vụ';
  mesh.castShadow=mesh.receiveShadow=true;
  scene.add(mesh);
  for(const g of solids)g.dispose();
}
