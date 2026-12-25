import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {blocks} from './map-data.js';
import {inside, canvas, texture, surface} from './kit.js';

export function district(B,scene){
  const {box,sign,tube,put,addMat}=B;
  let seed=171005;
  const rnd=()=> (seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296;
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const stone=0xe3dfd1, ivory=0xf0ede5, steel=0x8c9ba1;
  const glass=[0x485e6a,0x40545e,0x687f90,0x344650,0x566b78,0x85837e];
  const shells=[];
  const plaster=new T.MeshLambertMaterial({vertexColors:true,map:surface('brushed_concrete')||null});
  plaster.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        float grain = texture2D(map,vMapUv).r;
        float run = texture2D(map,vMapUv*vec2(1.8,.116)).r;
        diffuseColor.rgb *= clamp(.77+grain*.91+run*.57,.67,1.12);
      #endif
    `);
  };
  const pane=canvas(192,128);
  const light=pane.createLinearGradient(0,0,0,128);
  for(const [v,c] of [[0,'#4a5055'],[.09,'#bed0ea'],[.4,'#e1e9ee'],[.68,'#aab4b9'],[1,'#6d7579']]) light.addColorStop(v,c);
  pane.fillStyle=light;pane.fillRect(0,0,192,128);
  for(let i=0;i<36;i++){
    pane.fillStyle='rgba(27,24,23,'+rnd()*.21+')';
    pane.fillRect(i*5,34,2,94);
  }
  pane.fillStyle='#151f2544';pane.fillRect(0,90,38,38);pane.fillRect(112,75,16,53);
  pane.fillStyle='#fbffff55';pane.fillRect(15,14,55,3);
  addMat('districtPane',new T.MeshPhongMaterial({map:texture(pane),specular:0x54636d,shininess:38}));

  // Orient every boundary clockwise in XZ. An edge's local +Z then always
  // points outside, including along the inside corners of C10b and D2B.
  function block([name,x,z,w,d,n,outline]){
    const modern=n>4||name.includes('Cựu')||name==='HUST Digital Hub';
    const floors=n||(name?4:2),fh=modern?3.87:3.6,H=fh*floors+.6;
    const wall=modern?0xe5e8e6:pick([0xddd9ca,0xe4dec9,0xdfd3b4,0xd9d6c9,0xeadfc6]);
    const accent=modern?0xadb7bb:0xbab3a0;
    const roof=name==='D6'||name.includes('Cựu')?0xb65035:name==='D9'?0x3985ac:
      pick([0xa49a8e,0x80898b,0xa59f91,0x899183,0xad7966]);
    const pts=outline.map(([u,v])=>new T.Vector2(u,v));
    if(!T.ShapeUtils.isClockWise(pts))pts.reverse();
    const shape=new T.Shape(pts.map(p=>new T.Vector2(p.x,-p.y)));
    const geo=new T.ExtrudeGeometry(shape,{depth:H,bevelEnabled:false});
    geo.rotateX(-Math.PI/2);
    const {position,normal,uv}=geo.attributes;
    const colors=new Float32Array(position.count*3),tone=new T.Color();
    for(let i=0;i<position.count;i++){
      const px=position.getX(i),py=position.getY(i),pz=position.getZ(i);
      const top=normal.getY(i)>.8;
      uv.setXY(i,(Math.abs(normal.getX(i))>.7?pz:px)/5, (top?pz:py)/5);
      tone.set(top?roof:wall).multiplyScalar(top?1:.77+.23*py/H).toArray(colors,i*3);
    }
    geo.setAttribute('color',new T.BufferAttribute(colors,3));
    shells.push(geo);

    // Equipment is accepted only if all four corners lie on the roof.
    const fits=(cx,cz,width,depth)=>[-1,1].every(i=>[-1,1].every(j=>
      inside(cx+i*width/2,cz+j*depth/2,outline)));
    if(w>12&&d>9){
      const cx=x+w*.25;
      if(fits(cx,z,6.4,7.5)){
        box(cx,H+1.22,z,5.7,2.45,6.8,wall);
        box(cx,H+2.53,z,6.1,.23,7.2,accent);
        for(const s of [-1,1])box(cx,H+1.47,z+s*3.41,3.2,.8,.08,0x536061);
      }
      for(let j=0;j<Math.min(w/9,6);j++){
        const tx=x-w*.4+j*2.42;
        if(tx>cx-4.4||!fits(tx,z,2.25,2.46))continue;
        box(tx,H+.18,z,1.7,.38,1.87,0x56575a);
        tube(tx,H+1.12,z,1.41,1.57,0xb7c2c6);
        tube(tx,H+1.92,z,1.46,.13,0x738083);
        box(tx,H+2.054,z,.46,.17,.49,0x9da7a8);
      }
    }
    const edges=[];
    for(let i=0;i<pts.length;i++){
      const a=pts[i],b=pts[(i+1)%pts.length],delta=b.clone().sub(a),len=delta.length();
      if(len<.03)continue;
      const mid=a.clone().lerp(b,.5),ux=delta.x/len,uz=delta.y/len;
      const nx=-uz,nz=ux,angle=Math.atan2(nx,nz);
      const mx=mid.x,mz=mid.y;
      const covered=blocks.some(other=>other[6]!==outline&&inside(mx+.29*nx,mz+.29*nz,other[6]));
      function face(u,y,v,width,height,depth,color,mat){
        box(mx+u*ux+v*nx,y,mz+u*uz+v*nz,width,height,depth,color,angle,mat);
      }
      // Keep parapets inboard on common walls. The roof itself is the
      // extrusion's top face, not a second rectangular slab across courtyards.
      face(0,H+.155,-.139,len,.39,.243,stone);
      if(covered)continue;
      face(0,.39,.038,len,.79,.082,0x8a8178);
      face(0,H-.18,.082,len,.29,.34,ivory);
      if(len<2.35)continue;
      edges.push({face,len,angle,mx,mz,nx,nz,ux,uz});
    }
    edges.sort((a,b)=>b.len-a.len);
    for(const [index,{face,len,angle,mx,mz,nx,nz,ux,uz}] of edges.entries()){
      const entrance=index===0&&len>8&&name;
      const count=Math.max(1,Math.floor(len/(modern?3.4:3.66)));
      const wd=(len-.72)/count;
      for(let level=0;level<floors;level++){
        const y=level*fh+2.15,ht=modern?2.2:1.99;
        face(0,y+ht*.5+.19,.143,len,.2,.43,modern?ivory:accent);
        if(level>0)face(0,y-ht*.5-.09,.087,len,.115,.326,stone);
        for(let j=0;j<count;j++){
          const u=wd*(j-count*.5+.5);
          const row=entrance&&Math.abs(u)<2.74&&level===0;
          const ww=wd*(modern?.87:.75);
          const lit=rnd()>.69;
          put('plane',mx+u*ux+.037*nx,row?1.68:y,mz+u*uz+.037*nz,ww,row?3:ht,1,
            pick(glass),angle,lit?'glass':'districtPane');
          face(u,row?1.68:y,.065,.079,row?3:ht,.086,stone);
          if(len>11)face(u,y+.51,.067,ww,.066,.085,stone);
          if(!modern&&j%5===1&&level>0&&len>14){
            face(u+.56,y-1.34,.157,.95,.47,.43,0xc3bfb0);
            face(u+.68,y-1.34,.38,.52,.29,.04,0x737979);
          }
        }
      }
      if(len>10) {
        for(let j=0;j<=count;j+=modern?4:2){
          const u=(j-count*.5)*wd;
          if(!entrance||Math.abs(u)>3.5)face(u,H/2,.11,.32,H,.32,wall);
        }
      }
      if(entrance){
        face(0,3.52,1.29,7.6,.31,2.68,ivory);
        face(0,3.41,2.59,7.6,.075,.15,accent);
        for(const s of [-1,1])face(3.4*s,1.69,2.19,.35,3.37,.35,accent);
        for(let k=0;k<2;k++)face(0,.14+k*.09,1.32-k*.16,7.2,.152,2.77-k*.32,accent);
        if(name.length<=6){
          const u=-len/2+2.46;
          face(u,H-2.64,.25,3,1.84,.5,0x9c212f);
          sign(name,mx+ux*u+nx*.518,H-2.64,mz+uz*u+nz*.518,2.91,1.74,angle);
        }
      }
    }
  }
  for(const row of blocks){
    if(!['C1','C2','C7','C9','Thư viện Tạ Quang Bửu'].includes(row[0]))block(row);
  }
  const walls=new T.Mesh(mergeGeometries(shells),plaster);
  walls.castShadow=walls.receiveShadow=true;
  walls.name='Giảng đường và phòng thí nghiệm';
  scene.add(walls);

  // Distant buildings are illustrative. Repeating window bays in their
  // material saves tens of thousands of individual balcony / glazing meshes.
  const facades=new T.MeshLambertMaterial();
  const night={value:0};
  const ambient=scene.children.find(c=>c.isHemisphereLight);
  facades.onBeforeRender=()=>{
    night.value=1-T.MathUtils.smoothstep(ambient?.intensity??2,.65,1.73);
  };
  facades.onBeforeCompile=shader=>{
    const decl='varying vec2 streetUv; varying float streetSeed; varying float streetSide;\n';
    shader.uniforms.cityNight=night;
    shader.vertexShader=decl+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float width=normal.x==0.?length(instanceMatrix[0].xyz):length(instanceMatrix[2].xyz);
      streetUv=uv*max(vec2(1.),floor(vec2(width/3.36,length(instanceMatrix[1].xyz)/3.52)+.5));
      streetSeed=rand(instanceMatrix[3].xz);
      streetSide=1.-abs(normal.y);
    `);
    shader.fragmentShader=decl+'uniform float cityNight;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        vec2 cell=fract(streetUv);
        vec2 fw=max(fwidth(streetUv),vec2(.002));
        float choice=rand(floor(streetUv)+streetSeed*11.);
        float border=.09+.14*streetSeed;
        vec2 a=smoothstep(vec2(border,.26)-fw,vec2(border,.26)+fw,cell);
        vec2 b=smoothstep(vec2(border,.18)-fw,vec2(border,.18)+fw,1.-cell);
        float inner=a.x*a.y*b.x*b.y*streetSide;
        float bars=smoothstep(.018,.018+fw.x,abs(cell.x-.5));
        vec3 windowTint=vec3(.14,.22,.25)*(.56+choice*.74);
        float lit=step(.74,choice)*cityNight;
        outgoingLight *= mix(1.,.73,streetSide*(1.-smoothstep(.01,.085+fw.y,cell.y)));
        outgoingLight=mix(outgoingLight,outgoingLight*windowTint+vec3(.51,.34,.19)*lit,inner*bars);
        #include <opaque_fragment>
      `);
  };
  addMat('city',facades);
  const shopSigns=['CÀ PHÊ','NHÀ SÁCH','PHỞ HÀ NỘI','IN ẤN','BÁNH MÌ'];
  const awnings=[0xa94838,0x427580,0x2b7569,0x38587f,0xbb793c];
  shopSigns.forEach((label,i)=>{
    const c=canvas(384,56);
    c.fillStyle='#'+awnings[i].toString(16);c.fillRect(0,0,384,56);
    c.font='bold 36px Arial';c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#f9e9c6';c.fillText(label,192,31);
    addMat('shop'+i,new T.MeshLambertMaterial({map:texture(c)}));
  });
  const houses=[0xaeb6b7,0xc6bca8,0xd9ccbb,0xd8c6a8,0xa8bdb5,0xb7b2ad,0xdedac9,0xe4dac9,0xd4bcad];
  const roofs=[0x9d7463,0x537d87,0x926a5f,0x8f9589,0x988e7b,0xa7523b,0x798a90,0x4e7565,0xaaa294];
  function city(x,z,w,d,h,front=null){
    const wall=pick(houses),trim=pick(roofs);
    box(x,h/2,z,w,h,d,wall,0,'city');
    box(x,h,z,w+.16,.35,d+.16,trim);
    if(rnd()>.17){
      const tx=x+w*.12,tz=z-d*.14;
      box(tx,h+1.1,tz,w*.51,2.08,d*.47,wall);
      box(tx,h+2.15,tz,w*.54,.19,d*.5,pick(roofs));
    }
    if(h>32){
      for(const k of [-.44,-.18,.18,.44])box(x+w*k,h/2,z,.55,h,d+.34,wall);
      box(x,h-.76,z,w+.46,.42,d+.58,ivory);
    }
    if(front===null)return;
    const nx=Math.sin(front),nz=Math.cos(front),len=Math.abs(nx)>.5?d:w;
    const depth=(Math.abs(nx)>.5?w:d)*.5;
    const face=(y,delta,W,H,D,color,mat)=>box(x+nx*(depth+delta),y,z+nz*(depth+delta),W,H,D,color,front,mat);
    const k=Math.floor(rnd()*shopSigns.length);
    face(1.47,.071,len-.69,2.67,.15,0x3e5158,rnd()<.29?'glass':'base');
    face(2.95,.51,len,.19,1.19,awnings[k]);
    put('plane',x+nx*(depth+.14),3.44,z+nz*(depth+.14),len-.15,.85,1,0xffffff,front,'shop'+k);
    for(let i=1;i<=Math.min(3,Math.floor(h/3.65)-1);i++){
      face(.43+i*3.58,.38,len-.17,.23,.96,wall);
      face(1.2+i*3.58,.84,len-.22,.118,.115,0x535855);
      for(const side of [-1,1])box(x+nx*(depth+.84)+side*nz*(len/2-.17),.8+i*3.58,
        z+nz*(depth+.84)-side*nx*(len/2-.17),.104,.78,.104,steel);
    }
    if(rnd()<.29){
      const tx=x-w*.32,tz=z+d*.29;
      tube(tx,h+.98,tz,1.28,1.77,0xc4c8c6);
      tube(tx,h+1.88,tz,1.39,.17,0x707e83);
    }
  }
  // Narrow street-facing lots along the three major roads. Skip their
  // junctions, then fill the blocks behind them with lower terraces.
  const pi=Math.PI;
  for(let x=-143;x<279;x+=7.5){
    city(x,-332,6.82+rnd()*.58,19,10+Math.floor(rnd()*5)*3.55,0);
    city(x,167,6.78+rnd()*.63,17,7+Math.floor(rnd()*5)*3.55,pi);
  }
  for(let z=-276;z<175;z+=7.8){
    city(-196,z,21,7.21+rnd()*.44,10+Math.floor(rnd()*5)*3.55,pi/2);
    city(566,z,20,7.17+rnd()*.53,10+Math.floor(rnd()*6)*3.55,-pi/2);
  }
  for(let z=-274;z<165;z+=13.4){
    for(const x of [-245,-221,590,614])city(x,z,20,11+rnd()*1.9,9+rnd()*22);
  }
  for(let x=-250;x<376;x+=11.4){
    for(const z of [-378,-356,192,217,240])city(x,z,9+rnd()*1.77,18,7+rnd()*19);
  }
  // Keep the street fronts outside the NE property line and its pavement.
  for(let z=-272;z<-206;z+=17)for(let x=150;x<281;x+=8.8){
    if(z<.545*(x-160.9)-233&&x<262)city(x,z,8.19,14,10+rnd()*14);
  }
  for(let x=299;x<546;x+=9.2){
    if(x<435||x>470)city(x,-216,8.8,18,9+rnd()*15,0);
    city(x,115,8.8,17,9+rnd()*17,pi);
  }
  // More distant skyline. Stagger towers within disjoint lots.
  for(let z=-520;z<526;z+=44)for(let x=-507;x<630;x+=49){
    if(x>-284&&x<646&&z>-410&&z<280)continue;
    if(rnd()<.155)continue;
    city(x+rnd()*6,z+rnd()*5,24+rnd()*15,21+rnd()*14,13+rnd()**2*68);
  }
}
