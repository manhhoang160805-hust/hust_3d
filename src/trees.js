import * as T from 'three';
import {blocks,roads,lake} from './map-data.js';
import {rnd,pick,canvas,texture,tau,inside} from './kit.js';

export function leafTexture(){
  const c=canvas(512);
  for(let i=0;i<120;i++){
    const t=rnd()*tau,r=193*Math.sqrt(rnd()),x=256+Math.cos(t)*r,y=258+Math.sin(t)*r*.91;
    for(let j=0;j<47;j++){
      const b=rnd()*tau,xx=x+Math.cos(b)*rnd()*55,yy=y+Math.sin(b)*rnd()*49;
      const v=Math.min(255,Math.floor(186-yy/6+rnd()*121));
      c.fillStyle='rgb('+v+','+v+','+(v*.94)+')';c.beginPath();c.ellipse(xx,yy,5+rnd()*9,3+rnd()*3,b,0,tau);c.fill();
    }
  }
  return texture(c);
}
export function trees(scene,B,shade){
  const {put,rod,tube}=B;
  const mat=new T.MeshLambertMaterial({map:leafTexture(),alphaTest:.37,side:T.DoubleSide});
  const wind={value:0};
  mat.onBeforeCompile=s=>{
    s.uniforms.wind=wind;
    s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`
    vec3 objectNormal = normalize(vec3(normal.x,3.,normal.z));
    `).replace('#include <project_vertex>',`
    transformed.x+=.012*sin(wind*1.7+instanceMatrix[3].x+instanceMatrix[3].z+position.y);
    #include <project_vertex>
    `);
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      if(!gl_FrontFacing) normal=-normal;
      normal=normalize(normal+mat3(viewMatrix)*vec3(0.,1.6,0.));
    `);
  };
  B.addMat('canopy',mat);
  const coords=[], colors=['#568137','#88a53d','#5e8b32','#68953b','#96ab40','#558043','#739b47','#8ea637'];
  const q=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
  function tree(x,z,h=9+rnd()*5,coral=false){
    // Hero trees have individually tapered branches in canopy.js.
    if(z>-22&&z<6&&x>=220&&x<231)return;
    if(z>-22&&z<6&&(x<-115||Math.abs(x+104)<.1) || Math.abs(z+137)<20&&Math.abs(Math.abs(x-13)-13)<.1)return;
    coords.push([x,z]);const rad=h*(.28+.17*rnd()), bark=pick(['#66523e','#574635','#54483d','#68584b']);
    const foliage=new T.Color(coral?pick(['#bc6133','#b59632','#cb7f2d']):pick(colors));
    const dx=(rnd()-.5)*h*.1,dz=(rnd()-.5)*h*.1;
    shade(x,z,rad*1.55,.56);shade(x,z,1,.61);
    tube(x,.83,z,.39*h/10,1.48,'#e4dfc9');
    rod([x,1.55,z],[x+dx,h*.55,z+dz],.36*h/10,bark);
    for(let i=0;i<6;i++){
      const theta=i*2.399+rnd()*.76;
      const R=i===5?.12:rad*(.39+rnd()*.33);
      const tx=x+Math.cos(theta)*R,tz=z+Math.sin(theta)*R;
      const ty=h*(i===5?.93:.58+rnd()*.25),r=rad*(.79+.55*rnd());
      if(i<5) rod([x+dx*.81,h*(.35+i*.04),z+dz*.81],[tx,ty,tz],h*.014,bark);
      const hue=foliage.clone().multiplyScalar(.8+rnd()*.36+(i===5?.16:0));
      put('ball',tx,ty-.05*r,tz,r*.54,r*.43,r*.54,hue.clone().multiplyScalar(.48),theta);
      for(let a=0;a<4;a++){
        const angle=theta+a*1.3;
        put('crown',tx+r*.16*Math.sin(angle),ty+(rnd()-.45)*r*.4,tz+r*.16*Math.cos(angle),r*1.28,r*1.2,r*1.15,hue,q(-.24-rnd()*.8,angle,rnd()*.7-.35),'canopy');
      }
    }
  }
  function palm(x,z,h){
    shade(x,z,2,.6);
    tube(x,h/2,z,.37,h,'#8f8069');
    for(let i=1;i<h;i+=.48)tube(x,i,z,.391,.06,'#b0a08a');
    tube(x,h-.7,z,.42,2,'#758a46');
    for(let j=0;j<14;j++){
      const a=j*2.4, len=2.35+rnd()*1.66,up=.9+rnd()*3.3;
      const pos=t=>[x+Math.cos(a)*len*t,h+up*t-t*t*3.35,z+Math.sin(a)*len*t];
      for(let n=0;n<7;n++)rod(pos(n/7),pos((n+1)/7),.065,'#879443');
      for(let n=0;n<27;n++){
        const t=n/27,l=.25+.38*Math.sin(t*Math.PI);
        for(const dir of [-1,1]){
          const [X,Y,Z]=pos(t);
          const end=pos(t+.14);
          end[0]+=dir*l*Math.sin(a);end[1]-=l*.76;end[2]-=dir*l*Math.cos(a);
          const df=new T.Vector3(...end).sub(new T.Vector3(X,Y,Z));
          put('box',(X+end[0])/2,(Y+end[1])/2,(Z+end[2])/2,.101,df.length(),.043,pick(colors),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),df.normalize()));
        }
      }
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)palm(118+s*(22+4.2*j),33.5,10+rnd()*3.2);
    for(const d of [16,24,33])tree(118+s*d,19+rnd()*2,5.5+rnd()*2);
    for(const d of [33])tree(11+s*d,-264.8,7.8+rnd()*2.5);
    for(const d of [43,55,68,78])tree(11+s*d,-239-rnd()*1.8,9+rnd()*4);
    for(const d of [51,61,82,96,109])tree(11+s*d,-265+rnd()*3,11+rnd()*4);
    for(const d of [12,15,17,19,22,25,28,31,33,35,37]){
      for(const z of [-259.7,-268.7])shade(11+s*d,z,1.35,.39);
    }
    for(const d of [13,27]){
      for(let z=-177;z<=-91;z+=13.6)tree(13+s*d,z+rnd()*2,9+rnd()*5,rnd()<.06);
    }
    for(const z of [-199,-188,-151,-100,-72])tree(13+s*32,z,10+rnd()*3.6);
  }
  for(let x=-123;x<259;x+=9.5){
    for(const z of [-18,2.1]){
      if(z===2.1&&x>69&&x<171||z===-18&&(x>170||x>100&&x<137)||Math.abs(x-3)<3||Math.abs(x+68)<3||x< -112)continue;
      tree(x,z+rnd()*1.2,10.5+rnd()*5);
    }
  }
  for(let z=-234;z<139;z+=9.5){
    if(Math.abs(z+10)>11)tree(-141+rnd()*3,z,10+rnd()*3.5);
    if(z<-17&&z>-191)tree(-28+rnd()*3,z,9+rnd()*5);
  }
  for(let x=-126;x<164;x+=8.6)if(Math.abs(x-11)>14)tree(x,-278+rnd()*2,9+rnd()*6);
  for(const [x,z] of [[65,65],[18,57],[11,60],[30,58],[52,61],[6,78],[5,98],[4,115],[7,134],[18,139],[38,141],[60,140],[68,122],[69,103],[70,85],[66,135]])tree(x,z,7.4+rnd()*3,rnd()<.24);
  for(let i=0;i<1300&&coords.length<430;i++){
    const x=-138+rnd()*398,z=-238+rnd()*373;
    if(x>-30&&x<53&&z<-71 || x>0&&x<168&&z>-15 &&z<147||x<-35&&z<-20&&z>-74||inside(x,z,lake))continue;
    if(blocks.some(([,a,b,w,d])=>Math.abs(x-a)<w*.5+2 && Math.abs(z-b)<d*.5+2))continue;
    if(coords.some(([a,b])=>(a-x)**2+(b-z)**2<52))continue;
    let clear=true;
    for(const p of roads)for(let j=1;j<p.length;j++){
      const [ax,az]=p[j-1],vx=p[j][0]-ax,vz=p[j][1]-az;
      const t=T.MathUtils.clamp(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz),0,1);
      if((ax+t*vx-x)**2+(az+t*vz-z)**2<15)clear=false;
    }
    if(clear)tree(x,z,7+rnd()*7,rnd()<.06);
  }
  return {coords,tree,palm,update(t){wind.value=t}};
}
