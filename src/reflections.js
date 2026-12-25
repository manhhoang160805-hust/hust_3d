import * as T from 'three';
import {reflectCamera} from './water.js';
import {surface} from './kit.js';

// The floor and fountain share a small reflection buffer. Only the closest
// surface is updated, with a clipped virtual camera kept above its plane.
export function localReflections(renderer,scene,floor,basin){
  const rt=new T.WebGLRenderTarget(512,384,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const camera=new T.PerspectiveCamera();
  const vp=new T.Matrix4(),t={value:0};
  const areas=[
    [floor,11,-223,1.76,27],
    [basin,13,-137,.67,43],
    [scene.getObjectByName('Sàn C7.109'),236.9,-102,.26,13]
  ];
  const on=[];
  areas.forEach(([surfaceMesh],i)=>{
    const m=surfaceMesh.material;
    const active=on[i]={value:0};
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{reflection:{value:rt.texture},strength:active,mirrorVP:{value:vp},
        mirrorTime:t,ripples:{value:surface('concrete_pavement_nor')}});
      shader.vertexShader='varying vec3 worldPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        worldPoint=(modelMatrix*vec4(position,1.)).xyz;
      `);
      shader.fragmentShader='uniform float strength,mirrorTime;uniform mat4 mirrorVP;uniform sampler2D reflection,ripples;varying vec3 worldPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(strength>0.001){
          vec4 clip=mirrorVP*vec4(worldPoint,1.);
          vec2 uv=.5+.5*clip.xy/max(.01,clip.w);
          vec3 eyeDir=normalize(cameraPosition-worldPoint);
          float grazing=1.-abs(eyeDir.y);
          ${i!==1?`
            vec2 wobble=texture2D(ripples,worldPoint.xz*.41).xy-.5;
            vec3 reflected=textureLod(reflection,uv+wobble*.015,2.6-grazing*.7).rgb;
            float f=.06+.23*pow(grazing,3.);
            outgoingLight=mix(outgoingLight,reflected,strength*f);
          `:`
            vec2 p=worldPoint.xz-vec2(13.,-137.);
            float radius=length(p);
            float band=sin(radius*26.+mirrorTime*5.)*exp(-abs(radius-5.7)*.75);
            vec2 wobble=texture2D(ripples,p*.16+mirrorTime*vec2(.025,-.041)).xy+
              texture2D(ripples,p*.21+mirrorTime*vec2(.018,.037)).yx-1.;
            wobble.y+=.083*band;
            vec3 reflected=textureLod(reflection,uv+wobble*vec2(.063,.18),.7).rgb;
            vec3 light=vec3(.04,.16,.18)*(1.+.38*band)*length(outgoingLight);
            outgoingLight=mix(outgoingLight,light+reflected*(.4+.48*grazing),strength);
          `}
        }
        #include <opaque_fragment>
      `);
    };
    m.customProgramCacheKey=()=> 'campus-mirror-'+i;
  });
  let last=-1;
  return (time,eye)=>{
    t.value=time;
    on.forEach(u=>u.value=0);
    for(let i=0;i<areas.length;i++){
      const [,x,z,y,r]=areas[i],p=eye.position;
      const d=Math.hypot(x-p.x,z-p.z,p.y-y);
      if(d>r||p.y<y+.06)continue;
      on[i].value=1-T.MathUtils.smoothstep(d,r*.64,r);
      if(time-last<.042)return;
      last=time;
      reflectCamera(eye,camera,y);
      vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      const pending=renderer.shadowMap.needsUpdate;
      const old=renderer.getRenderTarget();
      for(const [mesh] of areas)mesh.visible=false;
      renderer.shadowMap.needsUpdate=false;
      on[i].value=0;
      try{
        renderer.setRenderTarget(rt);
        renderer.render(scene,camera);
      }finally{
        for(const [mesh] of areas)mesh.visible=true;
        renderer.setRenderTarget(old);
        renderer.shadowMap.needsUpdate=pending;
        on[i].value=1-T.MathUtils.smoothstep(d,r*.64,r);
      }
      return;
    }
  };
}
