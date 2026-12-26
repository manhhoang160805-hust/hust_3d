import * as T from 'three';

// One linear colour buffer, one depth texture. Mip levels approximate the
// wide and narrow lobes of the glare filter. All sampling is in scene units.
export function photographicLens(renderer){
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  const target=new T.WebGLRenderTarget(8,8,{
    type:hdr?T.HalfFloatType:T.UnsignedByteType,
    depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType),
    minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,
    // Touch phones use a smaller buffer with no multisample depth resolve.
    samples:renderer.capabilities.maxSamples>=4&&!matchMedia('(pointer:coarse) and (max-width:760px)').matches ? 4 : 0
  });
  const size=new T.Vector2(),scale=new T.Vector2(),toSun=new T.Vector3();
  const fx=new T.ShaderMaterial({
    uniforms:{frame:{value:target.texture},depthMap:{value:target.depthTexture},
      pixels:{value:size},focal:{value:scale},range:{value:new T.Vector2()},sunPos:{value:toSun},
      warmth:{value:0},night:{value:0},probes:{value:14},altitude:{value:0}},
    depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 coord;
    uniform sampler2D frame,depthMap;
    uniform vec2 pixels,focal,range;
    uniform vec3 sunPos;
    uniform float warmth,night,altitude;
    uniform int probes;
    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
    vec3 pointAt(vec2 uv){
      float z=texture2D(depthMap,uv).x;
      float d=range.x*range.y/(range.y-z*(range.y-range.x));
      return vec3((uv*2.-1.)/focal,-1.)*d;
    }
    float visibility(vec3 p,vec3 n,float r){
      float sum=0.;
      float angle=hash(gl_FragCoord.xy)*6.2831853;
      vec2 v=vec2(cos(angle),sin(angle));
      float radius=clamp(-r*focal.y*.5*pixels.y/p.z,2.,70.);
      for(int i=0;i<probes;i++){
        v=mat2(-.73737,.67549,-.67549,-.73737)*v;
        vec2 st=coord+v*(1.6+radius*(float(i)+.1)/float(probes))/pixels;
        vec3 delta=pointAt(st)-p;
        float d2=dot(delta,delta);
        float cosD=dot(delta,n)*inversesqrt(.00008+d2);
        sum+=max(.0,cosD-.095)*clamp(1.-d2/(r*r),0.,1.);
      }
      return clamp(1.-sum*(3.5/float(probes)),.35,1.);
    }
    vec3 shoulder(vec3 c){
      c=max(vec3(.0),c);
      vec3 t=max(vec3(0.),c-.6);
      return min(c,vec3(.6))+.42*(1.-exp(-t/.42));
    }
    void main(){
      vec2 uv=coord;
      vec3 col=texture2D(frame,uv).rgb;
      vec3 p=pointAt(uv);
      vec3 n=normalize(cross(dFdx(p),dFdy(p)));
      float ao=1.;
      if(-p.z<180.){
        float r=clamp(-p.z*.034,.4,3.3);
        ao=visibility(p,n,r);
        col*=mix(vec3(.86,.92,1.)*ao,vec3(1.),.1+.9*smoothstep(95.,180.,-p.z));
      }
      vec3 mid=textureLod(frame,uv,2.35).rgb;
      vec3 wide=textureLod(frame,uv,5.35).rgb;
      vec3 halo=textureLod(frame,uv,6.35).rgb;
      vec3 glare=max(mid-.8,0.)*.12+max(wide-.53,0.)*.24+max(halo-.46,0.)*.18;
      col+=glare+night*.13*(wide+mid);
      float fog=1.-exp(-max(0.,-p.z-3.)*.006);
      vec2 axis=(coord-sunPos.xy)*vec2(pixels.x/pixels.y,1.);
      float facing=exp(-dot(axis,axis)*3.)*sunPos.z;
      col+=vec3(1.,.635,.29)*facing*(.048+.68*fog)*(.3+warmth);
      // Only scatter light from visible sky, broken up by tree crowns and beams.
      if(-p.z>3. && sunPos.z>.38 && warmth>.14 && altitude<.1 && abs(sunPos.x-.5)<.87){
        vec2 ray=(sunPos.xy-uv)*.051;
        float jitter=hash(gl_FragCoord.xy);
        float shafts=0.;
        for(int i=0;i<15;i++){
          vec2 sampleAt=uv+ray*(float(i)+jitter);
          if(any(lessThan(sampleAt,vec2(0.)))||any(greaterThan(sampleAt,vec2(1.))))break;
          shafts+=step(.999995,texture2D(depthMap,sampleAt).x);
        }
        col+=vec3(1.,.67,.34)*shafts*warmth*.014*facing*smoothstep(3.,16.,-p.z);
      }
      col*=1.-.22*altitude;
      float y=dot(col,vec3(.2126,.7152,.0722));
      col=mix(vec3(y),col,.89+.065*night);
      col*=mix(vec3(.98,1.,1.045),vec3(1.053,1.016,.93),smoothstep(.07,.74,y));
      col*=vec3(1.+.08*warmth,1.,1.-.07*warmth);
      vec2 edge=(coord-.5)*vec2(1.,.91);
      col*=1.055-.39*dot(edge,edge);
      col=shoulder(col);
      col=pow(max(col,vec3(.0)),vec3(1.065));
      col=col*.99+vec3(.005,.006,.009);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(hash(gl_FragCoord.xy)-.5)*.009;
    }`
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),fx);
  quad.frustumCulled=false;
  const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const forward=new T.Vector3();
  return (scene,cam,dir,night,covered=false,lowCost=false)=>{
    renderer.getDrawingBufferSize(size);
    if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y);
    scale.set(cam.projectionMatrix.elements[0],cam.projectionMatrix.elements[5]);
    const u=fx.uniforms;
    u.range.value.set(cam.near,cam.far);
    u.probes.value=lowCost?8:14;
    cam.getWorldDirection(forward);
    const facing=covered?0:Math.max(0,dir.dot(forward));
    toSun.copy(dir).multiplyScalar(100).add(cam.position).project(cam);
    toSun.set(toSun.x*.5+.5,toSun.y*.5+.5,facing*(1-night));
    u.warmth.value=covered?0:(1-night)*(1-T.MathUtils.smoothstep(dir.y,.04,.76));
    u.night.value=night;
    u.altitude.value=T.MathUtils.smoothstep(cam.position.y,24,250);
    renderer.setRenderTarget(target);
    renderer.render(scene,cam);
    renderer.setRenderTarget(null);
    renderer.render(quad,ortho);
  };
}
