import * as T from 'three';
import {canvas,rnd,tau} from './kit.js';

export function daylight(scene,renderer){
  const hemi=new T.HemisphereLight(0xfffaff,0xffe8c6,1.8),sun=new T.DirectionalLight(0xfff2cd,2.35);
  const fill=new T.DirectionalLight(0xddeaff,.73);
  fill.position.set(50,34,-100);
  scene.add(hemi,sun,sun.target,fill);
  sun.castShadow=true;
  const shadow=sun.shadow;
  shadow.mapSize.set(2048,2048);
  shadow.normalBias=.04;shadow.bias=-.00007;shadow.radius=2;
  Object.assign(shadow.camera,{near:4,far:830});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  const dir=new T.Vector3(),zenith=new T.Color(),horizon=new T.Color();
  scene.fog=new T.FogExp2(0xd8e6ef,.0026);
  const noise=canvas(256),pixels=noise.getImageData(0,0,256,256);
  for(let i=0;i<pixels.data.length;i+=4){
    const n=Math.floor(rnd()*256);
    pixels.data.set([n,n,n,255],i);
  }
  noise.putImageData(pixels,0,0);
  const tex=new T.CanvasTexture(noise.canvas);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  const uniforms={topC:{value:zenith},edge:{value:horizon},sun:{value:dir},night:{value:0},time:{value:0},grain:{value:tex}};
  const sky=new T.Mesh(new T.SphereGeometry(1050,40,25),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`
    varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position.z=gl_Position.w*.9999999;}
    `,
    fragmentShader:`
    uniform vec3 topC,edge,sun;
    uniform float time,night;
    uniform sampler2D grain;
    varying vec3 ray;
    float noise(vec2 p){
      vec2 f=fract(p);f=f*f*(3.-2.*f);
      return texture2D(grain,(floor(p)+f+.5)/256.).r;
    }
    void main(){
      vec3 d=normalize(ray);
      float elev=max(.0,d.y);
      vec3 sky=mix(edge,topC,pow(smoothstep(-.035,.71,elev),.48));
      float sunCos=clamp(dot(d,sun),0.,1.);
      vec3 warm=mix(vec3(1.,.45,.16),vec3(1.,.9,.7),smoothstep(0.,.45,sun.y));
      sky+=warm*(pow(sunCos,9.)*.33+pow(sunCos,95.)*.72+smoothstep(.9998,.99997,sunCos)*6.)*(1.-night);
      vec2 p=d.xz/(.12+elev)*2.5+vec2(time*.012,0.);
      float f=.465*noise(p)+.241*noise(p*2.07)+.156*noise(p*4.31)+.083*noise(p*8.75)+.052*noise(p*18.)+.03*noise(p*39.);
      float c=smoothstep(.49,.76,f)*smoothstep(0.,.32,elev);
      sky=mix(sky,mix(vec3(1.,.989,.96),edge,.25+.31*night),c*(.72-.705*night));
      float stars=step(.995,texture2D(grain,(floor(d.xz/(.12+elev)*235.)+.5)/256.).r);
      sky+=night*night*stars*.65*smoothstep(.05,.52,d.y);
      gl_FragColor=vec4(sky,1.);
      #include <colorspace_fragment>
    }`
  }));
  // The sky is opaque with depth writes disabled. Fill only uncovered
  // pixels once opaque walls and tree silhouettes have written depth.
  sky.frustumCulled=false;sky.renderOrder=10000;scene.add(sky);
  const summer=document.getElementById('summer');
  const c=new T.Color(),last=new T.Vector3(0,-350,0);
  let previous=-10,radius=0,lastShadow=-1;
  function update(t,hour,camera,focus){
    const day=(Date.now()+7*3600000)/86400000;
    const decl=summer.checked ? .409 : .409*Math.sin(tau*(day/365.2422-.219));
    const lat=21.005*Math.PI/180,ha=(hour-11.944)*tau/24;
    dir.set(-Math.cos(decl)*Math.sin(ha),
      Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(ha),
      Math.sin(lat)*Math.cos(decl)*Math.cos(ha)-Math.cos(lat)*Math.sin(decl)).normalize();
    const n=1-T.MathUtils.smoothstep(dir.y,-.19,.115),dusk=1-T.MathUtils.smoothstep(dir.y,-.02,.42);
    uniforms.night.value=n;uniforms.time.value=t;
    zenith.set('#669fd3').lerp(c.set('#91a4bd'),dusk).lerp(c.set('#091637'),n);
    horizon.set('#f7f0df').lerp(c.set('#ffc187'),dusk).lerp(c.set('#404f72'),n);
    scene.fog.color.copy(horizon);
    scene.fog.density=(.0035+n*.00082+dusk*.00053)/(1+Math.min(2.31,camera.position.y/105));
    hemi.intensity=(1.69-.27*dusk)*(1-.56*n);
    hemi.color.set('#e4eeff').lerp(c.set('#9bafff'),n);
    hemi.groundColor.set('#e3c9aa').lerp(c.set('#938a9e'),n);
    sun.color.set('#fff3de').lerp(c.set('#ffb564'),dusk).lerp(c.set('#9dbfff'),n);
    sun.intensity=(4.65-.44*dir.y)*(1-n)*T.MathUtils.smoothstep(dir.y,-.025,.123)+n*.37;
    fill.intensity=1.04-.16*dusk-.46*n;
    fill.color.set('#fff1df').lerp(c.set('#ffd5ad'),dusk).lerp(c.set('#becbff'),n);
    const requested=camera.position.y>75?274:camera.position.y>32?160:camera.position.y<4&&camera.position.distanceTo(focus)<28?41:81;
    // Refresh directional shadows with the pedestrians and wind, without
    // re-rendering a 2048 px shadow atlas at the full display refresh rate.
    if(Math.abs(previous-hour)>.025||last.distanceTo(focus)>requested*.25||radius!==requested||t-lastShadow>(camera.far<500 ? .30 : .081)){
      lastShadow=t;
      radius=requested;last.copy(focus);previous=hour;
      sun.target.position.set(focus.x,0,focus.z);
      sun.position.copy(dir);sun.position.y=Math.max(.21,Math.abs(dir.y));sun.position.normalize().multiplyScalar(387).add(sun.target.position);
      Object.assign(shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius});
      shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;
    }
    return n;
  }
  return {update,dir,horizon};
}
