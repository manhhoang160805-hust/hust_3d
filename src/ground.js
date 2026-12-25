import {paintEast,lampMask} from './dorm-ground.js';
import * as T from 'three';
import {blocks,grass,paths,roads} from './map-data.js';
import {canvas,texture,rnd,tau,surface} from './kit.js';

export function ground(scene){
  const scale=matchMedia('(pointer:coarse) and (max-width:900px)').matches?5:8;
  const g=canvas(512*scale);
  g.scale(scale,scale);g.translate(220,328);
  function paving(colors,unit,grid=4) {
    const c=canvas(unit*grid);
    c.fillStyle=colors[0];c.fillRect(0,0,c.canvas.width,c.canvas.height);
    for(let x=0;x<grid;x++)for(let z=0;z<grid;z++){
      c.fillStyle=colors[1+Math.floor(rnd()*(colors.length-1))];
      c.fillRect(x*unit+.28,z*unit+.28,unit-.56,unit-.56);
    }
    return g.createPattern(c.canvas,'repeat');
  }
  const brick=paving(['#a69080','#cbb39e','#c7ac98','#d1b9a1','#caaf96'],5,16);
  const slab=paving(['#9e968e','#c1bcad','#c7c2b6','#c0baa9','#c4bfb2'],8,12);
  function poly(p,color,outline,width=.35,closed=true){
    if(p.length<2)return;
    g.beginPath();g.moveTo(...p[0]);p.slice(1).forEach(q=>g.lineTo(...q));if(closed)g.closePath();
    if(color){g.fillStyle=color;g.fill()}
    if(outline){g.lineWidth=width;g.strokeStyle=outline;g.stroke()}
  }
  const line=(p,c,w)=>poly(p,null,c,w,false);
  function rect(x,z,w,d,c){
    g.fillStyle=c;g.fillRect(x-w/2,z-d/2,w,d);
  }
  function tiled(x,z,w,d,pat){
    g.save();g.scale(1/scale,1/scale);rect(x*scale,z*scale,w*scale,d*scale,pat);g.restore();
  }
  function street(p,width){
    line(p,'#999b91',width+1.5);line(p,'#d9d5c3',width+.55);line(p,'#777a77',width);
  }
  g.lineJoin='round';g.lineCap='round';
  rect(36,-72,512,512,'#8aa456');
  for(let i=0;i<28000;i++)rect(rnd()*512-220,rnd()*512-328,1+rnd()*8,1+rnd()*6,rnd()>.5?'#3e672307':'#e8dd8a0b');
  tiled(33,-71,365,421,slab);
  tiled(228,-20,105,304,slab);
  tiled(11,-255,115,50,brick);
  tiled(118,24,86,38,brick);
  tiled(13,-138,65,125,brick);
  tiled(-118,-155,55,79,slab);
  for(const p of grass)poly(p,'#94ae5b','#ebe0c5',.48);
  rect(-86,-45,98,40,'#929389');
  for(const p of paths)line(p,'#c2b7a5',2.2);
  const rr=roads.filter(p=>p[0][1]>-241||Math.abs(p[0][0]-10)>57);
  for(const p of rr)line(p,'#ddd5be',6.3);
  for(const p of rr)line(p,'#868889',5.6);
  street([[-200,-300],[300,-300]],26);
  street([[-166,-300],[-166,189]],26);
  const east=canvas(320*scale,384*scale);
  east.scale(scale,scale);east.translate(-292,260);
  paintEast(east);
  g.save();g.beginPath();g.rect(266,-260,26,384);g.clip();paintEast(g);g.restore();
  street([[275.6,-300],[275.6,189]],16);
  line([[275.6,-297],[275.6,184]],'#ddd293',.21);
  for(let x=268;x<283.5;x+=1.07)rect(x,-10,.55,4,'#dedaca');
  for(const [a,b] of [[[-225,-300],[292,-300]],[[-166,-305],[-166,188]]]){
    line([a,b],'#d6b66d',.35);
    g.setLineDash([3,4]);
    for(const k of [-6,6])line([a,b].map(([x,z])=>[x+(a[0]===b[0]?k:0),z+(a[1]===b[1]?k:0)]),'#e8e3d6',.23);
    g.setLineDash([]);
  }
  for(let x=-177;x<-153;x+=1.1)rect(x,-281, .6,4,'#dedaca');
  for(let z=-312;z<-287;z+=1.1)rect(-141,z,4,.6,'#dedaca');
  // Paved approach, kerbs and zebra crossing in front of the relocated arch.
  street([[-133,-10.4],[-121,-10.4],[-111,-10.4],[-86,-10.4]],7.8);
  for(const side of [-1,1]){
    for(const x of [-111,-108,-105,-102,-99,-96]){
      rect(x,-10.4+side*3.8,2.72,.10,'#c1c1b9');
    }
  }
  for(let z=-15.6;z<-.5;z+=1.1)rect(-134,z,3,.58,'#ebe6d6');
  // Trục giữa nhà C1, hàng hoa và sân lát ô.
  tiled(11,-251,91,40,brick);
  for(const s of [-1,1]){
    const cx=11+s*24;
    rect(cx,-263,34,14.4,'#dfcfb1');
    rect(cx,-263,33.5,13.8,'#87a648');
    rect(cx,-262.9,31,11,'#94b35c');
    for(const dx of [5.7,6.3])rect(11+s*dx,-263,.25,23,'#79695d');
    for(let i=0;i<4;i++)rect(11+s*(10+i*6),-250,.18,9,'#a09186');
    rect(11+s*60,-245,29,12,'#7c994f');
    rect(118+s*25,19,26.5,12.4,'#d7c8a7');
    rect(118+s*25,19,25.8,11.8,'#7f9a4c');
  }
  tiled(11,-274,14,10,brick);
  rect(11,-271,14,.3,'#a29276');
  // Vehicular lane at the foot of C1. The middle crossing stays clear.
  const forecourt=[[-77,-237],[-47,-245],[-34,-247.6],[58,-247.6],[88,-244],[112,-237]];
  street(forecourt,7.15);
  for(const side of [-1,1]){
    rect(11+side*43,-236.9,58,12.6,'#799047');
    rect(11+side*34,-243.5,39,.32,'#c5baa7');
    rect(11+side*35,-251.6,44,.32,'#c5baa7');
    for(const pos of [10,25,40]){
      const x=11+side*pos,z=-247.6-side*1.68;
      poly([[x-1.5*side,z-.106],[x+.23*side,z-.106],[x+.23*side,z-.48],[x+1.5*side,z],[x+.23*side,z+.48],[x+.23*side,z+.106],[x-1.5*side,z+.106]],'#dddacc');
    }
  }
  for(const z of [-85,-190])rect(13,z,59,1,'#bfa591');
  for(const z of [-160,-114])rect(13,z,59,3.5,'#d5c2a9');
  rect(13,-137,4.6,110,'#d5c2a9');
  g.beginPath();g.arc(13,-137,13,0,tau);g.fillStyle='#d1c1aa';g.fill();
  for(const [x,z,w,d] of [[-37,-16,137,3],[13,-3,50,1.1],[67,-19,30,4],[100,-13,64,10],[133,-13,57,10],[-10,2,90,3.2],[-101,-154,5,62]])rect(x,z,w,d,'#859d52');
  // Bóng tiếp xúc trên mặt lát sân và dưới vòm cây.
  for (const [name,x,z,w,d] of blocks){
    if(name==='C1'||name==='C7')continue;
    for(let i=0;i<8;i++)rect(x,z,w+i*1.4,d+i*1.4,'rgba(50,39,27,'+(.067-i*.008)+')');
  }
  for(let i=0;i<8;i++)rect(11,-222,164+i*1.2,18+i,'#3528170d');
  function shade(x,z,r,opacity=.5){
    const ctx=x>292?east:g;
    const gradient=ctx.createRadialGradient(x,z,0,x,z,r);
    gradient.addColorStop(0,'rgba(15,22,12,'+opacity+')');
    gradient.addColorStop(.5,'rgba(24,28,17,'+(opacity*.52)+')');
    gradient.addColorStop(1,'rgba(29,40,28,0)');
    ctx.fillStyle=gradient;ctx.fillRect(x-r,z-r,r*2,r*2);
  }
  const noise=canvas(512);
  const data=noise.createImageData(512,512);
  for(let i=0;i<data.data.length;i+=4){
    const c=rnd()*48+102;data.data.set([c,c,c,255],i);
  }
  noise.putImageData(data,0,0);
  const grain=new T.CanvasTexture(noise.canvas);grain.wrapS=grain.wrapT=T.RepeatWrapping;
  const mask=canvas(512);lampMask(mask);
  const nightMask=new T.CanvasTexture(mask.canvas),lights=new T.Vector2();
  function tile(ctx,X,Z,W,D){
    const material=new T.MeshPhongMaterial({map:texture(ctx),specular:'#373331',shininess:19});
    material.onBeforeCompile=s=>{
      s.uniforms.spillMap={value:nightMask};s.uniforms.circuits={value:lights};
      s.uniforms.siteBox={value:new T.Vector4(X,Z,W,D)};
      s.uniforms.grain={value:grain};
      for(const [key,id] of Object.entries({grassMap:'leafy_grass',roadMap:'asphalt_03',tileMap:'concrete_pavement',tileN:'concrete_pavement_nor',brickMap:'square_concrete_pavers',brickN:'square_concrete_pavers_nor'}))s.uniforms[key]={value:surface(id)};
      s.fragmentShader='uniform vec4 siteBox; uniform vec2 circuits; uniform sampler2D spillMap,grain,grassMap,roadMap,tileMap,tileN,brickMap,brickN;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec2 site=siteBox.xy+vec2(vMapUv.x,1.-vMapUv.y)*siteBox.zw;
       vec2 local=(site-vec2(292.,-260.))/vec2(320.,384.);
       vec2 pools=texture2D(spillMap,vec2(local.x,1.-local.y)).rg*circuits;
       vec3 base=diffuseColor.rgb;
       float lawn=smoothstep(.009,.054,base.g-base.r);
       float tar=(1.-smoothstep(.012,.055,abs(base.r-base.b)))*(1.-smoothstep(.26,.36,base.g));
       float court=smoothstep(.08,.16,base.r-base.b);
       float weather=texture2D(grain,site*.00032).r-.5;
       float micro=texture2D(grain,site*.09).r-.5;
       vec3 g=texture2D(grassMap,site*.294).rgb;
       vec3 a=texture2D(roadMap,site*.31).rgb;
       vec3 paving=texture2D(tileMap,site/3.6).rgb;
       vec3 brick=texture2D(brickMap,site/2.7).rgb;
       vec2 bump=mix(texture2D(tileN,site/3.6).rg,texture2D(brickN,site/2.7).rg,court)*2.-1.;
       vec3 result=base*mix(paving*1.92,brick*2.09,court)*.94;
       result=mix(result,base*(a*vec3(2.6,2.96,3.29)),tar);
       result=mix(result,base*vec3(1.21,1.32,1.35)*g*g*1.92,lawn);
       diffuseColor.rgb=result*(.98+micro*.52+weather*(.67+lawn*1.55));
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(normal+mat3(viewMatrix)*vec3(bump.x,0.,-bump.y)*.78*(1.-max(tar,lawn)));
        specularStrength*=.53*(1.-lawn);
      `).replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        totalEmissiveRadiance+=diffuseColor.rgb*(vec3(1.05,.69,.32)*pools.x+vec3(.71,.92,1.06)*pools.y);
      `);
    };
    const plane=new T.Mesh(new T.PlaneGeometry(W,D),material);
    plane.rotation.x=-Math.PI/2;plane.position.set(X+W*.5,.1,Z+D*.5);plane.receiveShadow=true;scene.add(plane);
  }
  tile(g,-220,-328,512,512);
  tile(east,292,-260,320,384);
  const surround=new T.Mesh(new T.PlaneGeometry(2400,2400),new T.MeshLambertMaterial({color:'#8b9972'}));
  surround.rotation.x=-Math.PI/2;surround.receiveShadow=true;scene.add(surround);
  return {shade,canvas:g.canvas,lights};
}
