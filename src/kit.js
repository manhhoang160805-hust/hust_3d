import * as T from 'three';

let seed=2345125;
export function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export const pick=a=>a[Math.floor(rnd()*a.length)], tau=Math.PI*2;
export function canvas(w,h=w){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');
}
export function texture(ctx) {
  const m=new T.CanvasTexture(ctx.canvas);
  m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m;
}
export function inside(x,z,p){
  let result=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    let [a,b]=p[i],[c,d]=p[j];
    if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a) result=!result;
  }
  return result;
}
export function batch(scene){
  const base=new T.MeshLambertMaterial(),light=base.clone(),glass=base.clone();
  const mats={base,light,glass};
  const objects={},dummy=new T.Object3D(),up=new T.Vector3(0,1,0);
  const geo={box:new T.BoxGeometry(),tube:new T.CylinderGeometry(.5,.5,1,10),ball:new T.IcosahedronGeometry(.5,0),leaf:new T.IcosahedronGeometry(.5,1),plane:new T.PlaneGeometry()};
  // Curved patches avoid the straight silhouette of a plane seen edge on.
  geo.crown=new T.PlaneGeometry(1,1,3,3);
  const verts=geo.crown.attributes.position;
  for(let i=0;i<verts.count;i++){
    const x=verts.getX(i),y=verts.getY(i);
    verts.setZ(i,.115-.74*(x*x+y*y));
  }
  geo.crown.computeVertexNormals();
  function put(type,x,y,z,w,h,d,c,rotation=0,mat='base'){
    if(!Number.isFinite(x+y+z+w+h+d))throw new RangeError('Invalid geometry '+type+' at '+[x,y,z]);
    const region=mat==='base'&&type!=='leaf'||mat==='canopy'
      ? '-'+Math.floor((x+24)/145)+'-'+Math.floor((z+36)/145) : '';
    const key=type+'-'+mat+region;
    const bucket=objects[key]??={ge:geo[type],mat:mats[mat],items:[]};
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
    if(typeof rotation==='number')dummy.rotation.set(0,rotation,0);
    else dummy.quaternion.copy(rotation);
    dummy.updateMatrix();bucket.items.push([dummy.matrix.clone(),new T.Color(c)]);
  }
  function box(...args){put('box',...args)}
  function tube(x,y,z,d,h,c,mat){put('tube',x,y,z,d,h,d,c,0,mat)}
  function rod(a,b,d,c,mat='base',square=false){
    const start=new T.Vector3(...a),delta=new T.Vector3(...b).sub(start);
    const length=delta.length();start.addScaledVector(delta,.5);
    put(square?'box':'tube',...start.toArray(),d,length,d,c,new T.Quaternion().setFromUnitVectors(up,delta.normalize()),mat);
  }
  function addMat(name,mat){mats[name]=mat}
  function sign(text,x,y,z,w,h,rotation=0,bg='#a3222c',fg='#fffbea',font='bold 72px Arial'){
    const ctx=canvas(Math.round(128*w/h),128);
    if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,ctx.canvas.width,128)}
    ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=fg;ctx.fillText(text,ctx.canvas.width/2,69,ctx.canvas.width*.93);
    const m=new T.Mesh(geo.plane,new T.MeshBasicMaterial({map:texture(ctx),transparent:!bg,alphaTest:.2}));
    m.position.set(x,y,z);m.rotation.y=rotation;m.scale.set(w,h,1);scene.add(m);
  }
  function finish(){
    for(const [key,{ge,mat,items}] of Object.entries(objects)){
      const mesh=new T.InstancedMesh(ge,mat,items.length);
      items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
      mesh.castShadow=!mat.transparent && !key.includes('glass') && !key.includes('light');
      mesh.receiveShadow=!mat.transparent;scene.add(mesh);
      delete objects[key];
    }
    return night=>{
      light.emissive.setRGB(1,.62,.24).multiplyScalar(night*1.5);
      glass.emissive.setRGB(.78,.45,.18).multiplyScalar(night*.88);
    };
  }
  return {put,box,tube,rod,sign,finish,addMat};
}
export const groundY=.1;
const textures={};
export async function loadSurfaces(){
  const loader=new T.TextureLoader();
  await Promise.all(Object.entries(surfaceMaps).map(async ([key,url])=>{
    const tex=await loader.loadAsync(url);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.anisotropy=4;tex.name=key;textures[key]=tex;
  }));
}
export function surface(key){return textures[key]}
