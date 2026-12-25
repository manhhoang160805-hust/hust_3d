import * as T from 'three';
import {batch,inside,tau} from './kit.js';
import {lake} from './map-data.js';

// Water lilies close towards evening. All petals and pads of one type
// share geometry, with only a wind/opening uniform changing each frame.
export function lakeGarden(scene,shade){
  let seed=1956;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const root=new T.Group(),water=new T.Group(),trees=new T.Group();
  root.name='Hồ Tiền · Hoa súng và liễu';scene.add(root);root.add(water,trees);
  const time={value:0},bloom={value:.5},m=new T.Object3D();
  const mesh=(verts,idx)=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    g.setIndex(idx);g.computeVertexNormals();return g;
  };
  function instances(geo,items,group,wind){
    const mat=new T.MeshLambertMaterial({side:T.DoubleSide});
    mat.customProgramCacheKey=()=>wind;
    mat.onBeforeCompile=s=>{
      s.uniforms.wind=time;s.uniforms.bloom=bloom;
      s.vertexShader='uniform float wind,bloom;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nfloat phase=instanceMatrix[3].x+instanceMatrix[3].z;\n'+wind);
    };
    const b=new T.InstancedMesh(geo,mat,items.length);
    items.forEach(([mt,c],i)=>{b.setMatrixAt(i,mt);b.setColorAt(i,new T.Color(c))});
    b.receiveShadow=true;group.add(b);
  }
  function part(to,x,y,z,w,h,d,angle,color,roll=0){
    m.position.set(x,y,z);m.rotation.set(0,angle,roll,'YXZ');m.scale.set(w,h,d);m.updateMatrix();
    to.push([m.matrix.clone(),color]);
  }
  const pads=[],flowers=[],hearts=[],leaves=[];
  const ring=[0,0,0],idx=[];
  for(let k=0;k<=18;k++){
    const a=k*(tau-.37)/18;
    ring.push(Math.cos(a),.03+Math.sin(a*5)*.034,Math.sin(a));
    if(k)idx.push(0,k+1,k);
  }
  for(const [x,z,r,count] of [[16.4,126.2,10.5,240],[29,134,7,100],[52,134,6,85],[63,113,5,79],
     [63,97,6,118],[11,87,5,73],[18,66,6,80],[54,70,5.5,73],[9.6,111,5,80]]){
    for(let i=0;i<count;i++){
      const phi=rand()*tau,rad=rand()**.62*r;
      const a=x+Math.cos(phi)*rad,b=z+Math.sin(phi)*rad;
      if(!inside(a,b,lake))continue;
      const size=.14+rand()*.19;
      part(pads,a,.153+rand()*.014,b,size,.13,size*.927,rand()*tau,[0x477548,0x779845,0x466939,0x85a149][i%4]);
      if(i%5)continue;
      const X=a+.13,Z=b+.16,Y=.211+rand()*.12;
      const color=i%3===0?0xffb4d5:i%3===1?0xff80b0:0xf8daec;
      for(let j=0;j<13;j++){
        const q=j<8?.164:.114;
        part(flowers,X,Y,Z,q,q,q,j*2.399,j<8?color:0xffcade);
      }
      part(hearts,X,Y+.071,Z,.096,.082,.096,0,0xffba2d);
    }
  }
  const bob='transformed.y+=.007*sin(wind*1.9+phase);';
  instances(mesh(ring,idx),pads,water,bob);
  instances(new T.IcosahedronGeometry(.5),hearts,water,bob);
  instances(mesh([0,0,0,-.28,.19,.49,0,.13,.55,.28,.19,.49,0,.62,1],
    [0,1,2,0,2,3,1,4,2,2,4,3]),flowers,water,bob+
    'transformed.y+=position.z*(1.-bloom)*.63;transformed.z*=.23+.77*bloom;');
  const B=batch(trees),trunks=[];
  for(const [x,z,dx,dz] of [[10,135,1,-1],[3,104,1,.3],[65.35,133,-1,-.9],[70.5,105,-1,0],[29,57.3,0,1]]){
    trunks.push([x,z]);shade(x,z,3.6,.54);
    const top=[x+.83*dx,3.96,z+.83*dz];
    B.rod([x,.11,z],[x+.19*dx,1.17,z+.19*dz],.4,0xe1d9b7);
    B.rod([x+.19*dx,1.11,z+.19*dz],top,.32,0x624c37);
    for(let k=0;k<14;k++){
      const angle=2.4*k,rad=1.1+rand()*2.86;
      const u=x+dx+Math.cos(angle)*rad,v=z+dz+Math.sin(angle)*rad,h=6.1+rand()*2.65;
      const elbow=[u*.54+top[0]*.46,h-.25,v*.54+top[2]*.46];
      B.rod(top,elbow,.137,0x5e503b);
      B.rod(elbow,[u,h,v],.073,0x675638);
      for(let j=0;j<14;j++){
        const theta=rand()*tau,L=1.54+rand()*(h-3.32);
        const a=u+Math.sin(theta)*rand()*.92,b=v+Math.cos(theta)*rand()*.92;
        const y=h-.125+rand()*.36;
        part(leaves,a,y,b,.6+rand()*.52,L,.51,theta,[0x5b8432,0x789635,0x729241,0x95ab4a][j%4],.066*(rand()-.5));
      }
    }
  }
  const pts=[],indices=[];
  for(let i=0;i<19;i++){
    const y=-i/19,sign=i%2===0?1:-1,x=.45*Math.sin(-y*2.44),k=pts.length/3;
    pts.push(x,y,0,x+sign*.102,y-.047,.06,x+sign*.089,y-.108,.042,x+sign*.024,y-.04,-.04);
    indices.push(k,k+1,k+2,k,k+2,k+3);
    if(i)indices.push(k-4,k-1,k);
  }
  instances(mesh(pts,indices),leaves,trees,'transformed.x+=.18*position.y*sin(wind*1.28+phase+.9*position.y);');
  B.finish();
  return {trunks,update(t,hour,p){
    const d=(p.x-37)**2+(p.z-99)**2;
    trees.visible=d<216**2;water.visible=d<118**2;
    time.value=t;
    bloom.value=T.MathUtils.smoothstep(hour,5,8)*(1-T.MathUtils.smoothstep(hour,15.5,19));
  }};
}
