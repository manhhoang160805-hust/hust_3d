import * as T from 'three';
import {surface,canvas,texture,tau} from './kit.js';

// Near-camera deciduous trees. Each fork shares its start point with
// the parent limb. Radius and taper depend on branch order.
export function canopy(scene,shade) {
  let seed=963854;
  const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0);
  const bark=surface('chinese_hackberry_bark');
  const twigs=canvas(256);
  function spray(x,y,angle,l,depth){
    const dx=Math.cos(angle)*l,dy=Math.sin(angle)*l;
    twigs.strokeStyle='#706147';twigs.lineWidth=.6+depth*.58;
    twigs.beginPath();twigs.moveTo(x,y);twigs.lineTo(x+dx,y+dy);twigs.stroke();
    if(depth){
      for(let n=0;n<4;n++){
        const f=.46+random()*.56;
        spray(x+dx*f,y+dy*f,angle+(n%2?-1:1)*(.33+random()*.9),l*(.45+random()*.36),depth-1)
      }
    }else{
      for(let j=0;j<5;j++){
        const f=.24+random()*.9,r=5+random()*8,val=110+Math.floor(random()*145);
        twigs.fillStyle='rgb('+val+','+val+','+(val*.91)+')';
        twigs.beginPath();twigs.ellipse(x+dx*f+random()*11-5,y+dy*f+random()*11-5,r,r*(.33+random()*.26),angle+random()*2-1,0,tau);twigs.fill();
      }
    }
  }
  for(let i=0;i<5;i++)spray(125,218,-2.66+i*.538,68+random()*24,3);
  const mat=new T.MeshLambertMaterial({map:texture(twigs),side:T.DoubleSide,alphaTest:.32});
  const time={value:0};
  mat.onBeforeCompile=s=>{
    s.uniforms.windTime=time;
    s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <project_vertex>',`
     transformed.x+=.026*uv.y*sin(windTime*1.43+instanceMatrix[3].x*2.+instanceMatrix[3].y+uv.y);
     transformed.z+=.035*uv.y*sin(windTime*1.96+instanceMatrix[3].z*3.2);
     #include <project_vertex>
    `);
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      normal=normalize(normal*.56+mat3(viewMatrix)*vec3(.0,1.,.0));
    `);
  };
  const wood=new T.MeshLambertMaterial({map:bark,vertexColors:true});
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const dummy=new T.Object3D();
  const clusters=[];
  function grove(specs){
    const pos=[],normal=[],uv=[],color=[],idx=[],leaves=[];
    function taper(start,end,a,b,n,col){
      const axis=end.clone().sub(start),len=axis.length();
      axis.normalize();
      const right=axis.clone().cross(Math.abs(axis.y)>.94?X:Y).normalize(),forward=axis.clone().cross(right);
      const i0=pos.length/3;
      for(let j=0;j<=n;j++){
        const theta=tau*j/n;
        const dir=right.clone().multiplyScalar(Math.cos(theta)).addScaledVector(forward,Math.sin(theta));
        const f=1+.068*Math.sin(theta*5);
        pos.push(...start.clone().addScaledVector(dir,a*f).toArray(),...end.clone().addScaledVector(dir,b*f).toArray());
        for(let k=0;k<2;k++){
          normal.push(...dir.toArray());color.push(...col);
          uv.push(j/n, (k?len:0)/Math.max(.16,a*tau)+start.y);
        }
        if(j<n){const p=i0+2*j;idx.push(p,p+2,p+1,p+1,p+2,p+3)}
      }
    }
    for(const [x,z,height,palette] of specs){
      const H=height,origin=V(x,.12,z),base=V(x+.01,1.24,z-.04);
      const fork=V(x+random()*.6-.3,.226*H,z+random()*.55-.275);
      const brown=[.68,.58,.49],chalk=[2.04,2.21,2.56];
      taper(origin,base,H*.044,H*.029,13,chalk);taper(base,fork,H*.029,H*.026,12,brown);
      shade(x,z,H*.51,.52);shade(x,z,1.85,.73);
      for(let i=0;i<6;i++){
        const a=tau*i/6;
        taper(origin.clone().add(V(Math.sin(a)*1.35,0,Math.cos(a)*1.35)),origin.clone().add(V(0,.56,0)),.025,.255,6,brown);
      }
      function branch(from,heading,rise,length,thick,order){
        const vector=V(Math.cos(heading)*Math.cos(rise),Math.sin(rise),Math.sin(heading)*Math.cos(rise));
        const end=from.clone().addScaledVector(vector,length);
        const mid=from.clone().lerp(end,.54).add(V((random()-.5)*length*.35,-length*.04,(random()-.5)*length*.35));
        const size=order>2?8:5;
        taper(from,mid,thick,thick*.79,size,brown);taper(mid,end,thick*.83,thick*.57,size,brown);
        if(order>0){
          branch(end,heading+random()*.9-.45,Math.max(.15,rise+random()*.8-.48),length*(.7+random()*.21),thick*.61,order-1);
          branch(order===1?mid:end,heading+(random()>.5?1:-1)*(.74+random()*.95),.14+random()*1.14,length*(.57+random()*.24),thick*.5,order-1);
          if(order===3)branch(mid,heading-1.26,.74+random()*.47,length*.65,thick*.48,order-1);
        }else{
          const tint=new T.Color(palette[Math.floor(random()*palette.length)]);
          tint.multiplyScalar(.55+.66*Math.min(1.,end.y/H));
          for(let j=0;j<7;j++){
            const size=H*(.094+random()*.087);
            const center=end.clone().lerp(mid,random()*.85);
            center.x+=size*(random()-.5)*.89;center.z+=size*(random()-.5)*.89;
            center.y+=size*(random()-.51)*.69;
            dummy.position.copy(center);
            dummy.rotation.set(.15+random()*2.4,tau*random(),tau*random(),'YXZ');
            dummy.scale.set(size*1.1,size,1);dummy.updateMatrix();
            leaves.push([dummy.matrix.clone(),tint.clone().multiplyScalar(.66+random()*.79)]);
          }
        }
      }
      for(let i=0;i<7;i++){
        const top=i>4;
        branch(fork,2.4*i+random()*.8,top?1.25:.57+random()*.48,H*(top?.28:.247),H*(.0135+.004*random()),4);
      }
    }
    const geo=new T.BufferGeometry();
    for(const [key,arr,n] of [['position',pos,3],['normal',normal,3],['color',color,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,n));
    geo.setIndex(idx);
    const tree=new T.Mesh(geo,wood);
    const fol=new T.InstancedMesh(new T.PlaneGeometry(),mat,leaves.length);
    leaves.forEach(([m,c],i)=>{fol.setMatrixAt(i,m);fol.setColorAt(i,c)});
    geo.computeBoundingSphere();
    clusters.push([tree,fol,geo.boundingSphere]);
    for(const mesh of [tree,fol]){mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)}
  }
  const autumn=[0xffbe24,0xff9f18,0xffdc44,0xffd731,0xb5b22e,0xf2a616,0xe1c432];
  const green=[0x627d2b,0x829632,0x627c28,0x405f23,0x64893b,0x909736,0x719635];
  grove([[-8.8,-238.4,12.5,autumn],[29.3,-236.8,12.2,autumn],[-17,-233.5,10.3,green],[39,-234,11,green]]);
  grove([[-9,-263,12.6,green],[31,-263,13.4,green]]);
  grove([[-135,-21.8,14.5,green],[-136,.12,13.4,green],[-112,-22.2,13.5,green],[-111,2.6,14.6,green]]);
  grove([[4,88,10.25,green],[69.6,93,11.5,autumn],[4,119,10.4,green]]);
  grove([[-1,-162,11.9,green],[29,-166,11.6,green]]);
  grove([[.3,-146,11.7,green],[25.9,-148,12.6,green],[.2,-131,11.7,green],[26.1,-133,10.5,green]]);
  grove([[.3,-119.6,11.4,green],[26.2,-119,11.8,green]]);
  grove([[79,9.6,14.2,green],[157,11.8,13.4,green],[71.9,73,12.4,green],[66.5,127,10.8,green]]);
  grove([[3.6,-186,12.9,green],[22.9,-185,12.6,green],[-4.7,-176.5,13,green],[33,-168,14,green]]);
  grove([[-104,-17.32,12.9,green],[-104,2.12,14.5,green]]);
  return (t,p)=>{
    time.value=t;
    for(const [tree,fol,sphere] of clusters){
      // Twigs occupy less than a pixel at the far end of the campus.
      const distance=p.distanceTo(sphere.center)-sphere.radius;
      tree.visible=fol.visible=distance<275+p.y;
      tree.castShadow=fol.castShadow=distance<108||p.y>50;
    }
  };
}
