import * as T from 'three';
import {canvas,texture,tau,surface} from './kit.js';
export function courtyard(scene,B,shade){
  let s=37;
  const r=()=>((s=(s*1664525+1013904223)>>>0)/4294967296);
  const {put,box,tube,rod,addMat}=B;
  const flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
  const tr=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
  const cast='#383938',edge='#8e8677',ivory='#e9e0c8';
  const concrete=surface('brushed_concrete');
  addMat('stone',new T.MeshPhongMaterial({map:concrete,shininess:9,specular:'#242124'}));
  addMat('metal',new T.MeshPhongMaterial({shininess:47,specular:'#988975'}));
  // Bed of individually shaded leaves and small clusters of five-petal flowers.
  const ctx=canvas(256);
  function leaflet(x,y,a,size,hue){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(size,size);
    for(const sign of [-1,1]){
      ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(.4,.29*sign,.6,.32*sign,1,0);ctx.closePath();
      ctx.fillStyle=sign===1?hue+'d9':hue;ctx.fill();
    }
    ctx.restore()
  }
  for(let i=0;i<19;i++){
    const X=16+r()*224,Y=30+r()*210;
    ctx.strokeStyle='#5e7735';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(127,251);ctx.lineTo(X,Y);ctx.stroke();
    for(let j=0;j<42;j++){
      const t=r(),x=127+(X-127)*t,y=251+(Y-251)*t;
      const a=-Math.PI*r();
      leaflet(x,y,a,19+r()*32,['#243618','#557128','#7b973d','#425222','#9ea943'][Math.floor(r()*5)]);
    }
  }
  function vegetation(name){
    const copy=canvas(256);copy.drawImage(ctx.canvas,0,0);
    const m=new T.MeshLambertMaterial({map:texture(copy),alphaTest:.32,side:T.DoubleSide});
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      normal=normalize(normal*.41+mat3(viewMatrix)*vec3(.0,1.,.0));`);
    };
    addMat(name,m);
  }
  vegetation('shrub');
  for(let i=0;i<23;i++){
    const x=r()*206+27,y=17+126*r();
    for(let n=0;n<7;n++){
      const a=n*2.4,dx=x+Math.cos(a)*r()*21,dy=y+Math.sin(a)*r()*17;
      ctx.fillStyle=['#ce3233','#e53539','#b91b2b','#f65754','#fd755d'][Math.floor(r()*5)];
      for(let k=0;k<5;k++){
        const t=k*tau/5;
        ctx.beginPath();ctx.ellipse(dx+Math.cos(t)*4,dy+Math.sin(t)*4,5,3,t,0,tau);ctx.fill();
      }
      ctx.beginPath();ctx.arc(dx,dy,1.7,0,tau);ctx.fillStyle='#ffb646';ctx.fill();
    }
  }
  vegetation('flowers');
  function hedge(x,z,length,turn=false,bloom=true){
    box(x,.177,z,turn?1.18:length,.175,turn?length:1.18,'#e0d6c1',0,'stone');
    box(x,.259,z,turn?1:length-.12,.05,turn?length-.12:1,'#544433');
    for(let j=0;j<length*2;j++){
      const f=j/2-length/2+.26,px=x+(turn?0:f),pz=z+(turn?f:0);
      put('ball',px,.39,pz,.69,.48,.62,'#32431d',f);
      for(let i=0;i<6;i++){
        const a=tau*i/6+r()*.38;
        const h=.41+r()*.34;
        put('plane',px+.28*Math.cos(a),.25+h*.45,pz+.28*Math.sin(a),.82,h,1,
          new T.Color().setScalar(.73+r()*.52),tr((r()-.5)*1.3,a+r(),(r()-.5)*.64),bloom&&r()>.39?'flowers':'shrub');
      }
    }
  }
  // The old square is bordered by strips of kerb, grates and rainwater drains.
  for(const side of [-1,1]){
    for(const z of [-243.75,-251.48]){
      for(let i=0;i<34;i++){
        const x=11+side*(7.6+i*1.42);
        box(x,.154,z,1.397,.144,.264,ivory,0,'stone');
        if(i%8===1){
          const zz=z+(z<-245?.38:-.38);
          box(x,.13,zz,.99,.04,.408,'#312f2c');
          for(let k=0;k<15;k++)box(x-.46+k*.065,.163,zz,.037,.036,.4,'#696560',0,'metal');
        }
      }
    }
    for(let i=0;i<6;i++){
      const x=11+side*(9.5+i*6.5);
      for(const [y,d,h,c] of [[.16,.27,.13,cast],[.51,.13,.7,cast],[.72,.14,.073,'#ead8a3'],[.87,.161,.085,cast]]){
        tube(x,y,-252,d,h,c,'metal');
      }
    }
    for(const z of [-239.8,-255,-269]){
      const x=11+side*(z===-239.8?22:17);
      tube(x,.132,z,.78,.048,'#535353','metal');
      tube(x,.162,z,.68,.017,'#74716b','metal');
      for(let j=-4;j<5;j++)box(x,.176,z+j*.061,.59-Math.abs(j)*.054,.008,.035,cast);
    }
    // Timber/steel arrival bins. Labels face the path.
    for(const [x,z] of [[11+side*15,-255],[118+side*18,25.3],[13+side*8,-118],[-128,2]]){
      if(x===-128&&side>0)continue;
      shade(x,z,1.2,.48);
      tube(x,.51,z,.58,.88,cast,'metal');tube(x,1.02,z,.64,.09,'#252e29','metal');
      tube(x,1.063,z,.37,.012,'#161917');
      for(let i=0;i<20;i++){
        const theta=i*tau/20;
        box(x+Math.sin(theta)*.291,.53,z+Math.cos(theta)*.291,.076,.74,.031,i%3?'#805439':'#684732',theta);
      }
    }
  }
  // Fallen leaves sit slightly above the paving. Instances share one tiny folded mesh.
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([0,0,-.5,-.21,.028,-.17,-.24,.043,.19,0,.11,.5,.2,.047,.24,.18,.038,-.19,0,-.02,0],3));
  geo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);geo.computeVertexNormals();
  const foliage=new T.InstancedMesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide}),3390);
  const dummy=new T.Object3D();
  for(let i=0;i<foliage.count;i++){
    const side=i%2?1:-1;
    const a=r()*tau;
    const dist=2+r()*14;
    let x=i<1200?11+side*(17+Math.cos(a)*dist):11+side*(6-r()**2*5.8);
    let z=i<1200?-238+Math.sin(a)*dist:-256-r()*14;
    if(i>=1860){
      const k=Math.floor((i-1860)/255);
      const [cx,cz]=[[-112,-18],[-112,-3],[-101,-17],[13,-180],[89,26],[144,26]][k];
      x=cx+Math.sin(a)*dist*.87;z=cz+Math.cos(a)*dist*.61;
    }
    const scale=.07+r()*.11;
    dummy.position.set(x,.124+r()*.005,z);dummy.rotation.y=r()*tau;dummy.scale.setScalar(scale);dummy.updateMatrix();
    foliage.setMatrixAt(i,dummy.matrix);
    foliage.setColorAt(i,new T.Color(['#b0712f','#784524','#d79939','#ab6b27','#dfad46','#746637'][Math.floor(r()*6)]));
  }
  foliage.receiveShadow=true;scene.add(foliage);
  return hedge;
}
