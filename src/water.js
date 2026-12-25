import * as T from 'three';
import { batch } from './kit.js';

const waterY = .13;

// Periodic height field. Store its two derivatives for the moving ripples
// and its height for slower variations of the water's colour.
function windMap() {
  const n = 256, height = new Float32Array(n*n);
  const pixel = (x, y) => (y & 255)*n + (x & 255);
  let seed = 2704;
  const rnd = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296;
  const mix = (a,b,w) => a + (b-a)*w;
  const smooth = t => t*t*(3-2*t);
  for (let size = 4; size <= 128; size *= 2) {
    const grid = Float32Array.from({length:size*size}, rnd);
    const sample = (x, y) => grid[(y%size)*size + x%size];
    const amp = Math.pow(4/size,.72);
    for (let y=0; y<n; y++) {
      const v = y*size/n, j = Math.floor(v), b = smooth(v-j);
      for (let x=0; x<n; x++) {
        const u = x*size/n, i = Math.floor(u), a = smooth(u-i);
        const row1 = mix(sample(i,j),sample(i+1,j),a);
        const row2 = mix(sample(i,j+1),sample(i+1,j+1),a);
        height[pixel(x,y)] += (mix(row1,row2,b)-.5)*amp;
      }
    }
  }
  const pixels = new Uint8ClampedArray(n*n*4);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const i = pixel(x,y);
    pixels[4*i] = 128 + 1130*(height[pixel(x+1,y)]-height[pixel(x-1,y)]);
    pixels[4*i+1] = 128 + 1130*(height[pixel(x,y+1)]-height[pixel(x,y-1)]);
    pixels[4*i+2] = 128 + 148*height[i];
    pixels[4*i+3] = 255;
  }
  const map = new T.DataTexture(new Uint8Array(pixels.buffer),n,n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.generateMipmaps = true;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.needsUpdate = true;
  return map;
}

// Distance to the nearest bank in the first five metres. Sampling a small
// texture avoids repeating the polygon-edge loop for every fragment.
function shoreMap(points, bounds) {
  const n = 128, data = new Uint8Array(n*n);
  for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
    const x = bounds.min.x + (i+.5)/n*(bounds.max.x-bounds.min.x);
    const z = bounds.min.z + (j+.5)/n*(bounds.max.z-bounds.min.z);
    let dist2 = 25;
    for(let k=0;k<points.length;k++) {
      const a = points[k], b = points[(k+1)%points.length];
      const dx = b[0]-a[0], dz = b[1]-a[1];
      const t = T.MathUtils.clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz || 1),0,1);
      dist2 = Math.min(dist2,(x-a[0]-t*dx)**2+(z-a[1]-t*dz)**2);
    }
    data[j*n+i] = Math.round(51*Math.sqrt(dist2));
  }
  const map = new T.DataTexture(data,n,n,T.RedFormat);
  map.minFilter = map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

function stonework(scene, lake) {
  const {box, tube, finish} = batch(scene);
  const steel = 0x344342;
  const cap = [0xbcb6a7,0xb1b1a9,0xc2beb4,0xb5b0a4];
  lake.forEach(([x,z], i) => {
    const [x1,z1] = lake[(i+1)%lake.length];
    const dx = x1-x, dz = z1-z, length = Math.hypot(dx,dz);
    if(length < .01) return;
    const a = Math.atan2(-dz,dx), u = x+dx/2, v = z+dz/2;
    box(u,.188,v,length+.11,.26,.51,0x787e78,a);
    const count = Math.ceil(length/1.12);
    for(let k=0; k<count; k++) {
      const t = (k+.5)/count;
      box(x+dx*t,.339,z+dz*t,length/count-.018,.089,.57,cap[(i+k)%4],a);
    }
    for(const y of [.62,.91,1.24]) {
      const d = y>1 ? .055 : .028;
      box(u,y,v,length+.035,d,d,steel,a);
    }
    const posts = Math.ceil(length/2.35);
    for(let k=0; k<posts; k++) {
      const px=x+dx*k/posts, pz=z+dz*k/posts;
      tube(px,.807,pz,.081,.91,steel);
      tube(px,1.267,pz,.105,.046,0x758380);
      tube(px,.404,pz,.153,.107,steel);
    }
  });
  finish();
}

const vertexShader = `
  #include <fog_pars_vertex>
  uniform mat4 mirrorVP;
  varying vec3 world;
  varying vec4 projected;
  void main() {
    world = (modelMatrix * vec4(position,1.0)).xyz;
    projected = mirrorVP * vec4(world,1.0);
    vec4 mvPosition = viewMatrix * vec4(world,1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const fragmentShader = `
  #include <fog_pars_fragment>
  uniform sampler2D mirror, wind, shore;
  uniform vec3 sun, sky;
  uniform vec4 bounds;
  uniform float t, night, useMirror;
  varying vec3 world;
  varying vec4 projected;
  void main() {
    vec2 p = world.xz;
    vec2 uv = (p - bounds.xy) / bounds.zw;
    float depth = texture2D(shore, uv).r;
    vec3 eye = cameraPosition - world;
    float dist = length(eye);
    vec3 viewDir = eye / max(dist, .001);
    vec3 a = texture2D(wind, p*vec2(.069,.118) + t*vec2(.009,.022)).rgb - .5;
    vec3 b = texture2D(wind, mat2(.83,-.56,.56,.83)*p*.162 + t*vec2(-.019,.031)).rgb - .5;
    float swell = texture2D(wind, p*.026 + t*.003).b - .5;
    float edge = smoothstep(.0, .42, depth);
    vec2 slope = (a.rg + b.rg*.68) * mix(.23,1.,edge);
    slope.y += .073*sin(p.y*3.7 + p.x*.82 + 1.8*t + a.b*3.);
    vec3 N = normalize(vec3(slope.x*.13, 1.0, slope.y*.15));
    float facing = clamp(dot(viewDir,N),0.,1.);
    float fresnel = .22 + .67*pow(1.-facing,3.2);
    vec2 screen = .5 + .5*projected.xy / max(.001,projected.w);
    screen += slope*vec2(.014,.043)*mix(1.,.55,smoothstep(20.,180.,dist));
    vec2 margin = smoothstep(vec2(.0),vec2(.055),min(screen,1.-screen));
    vec3 reflection = texture2D(mirror, clamp(screen,.002,.998)).rgb;
    reflection = mix(sky*.82, reflection, useMirror*margin.x*margin.y*step(.0,projected.w));
    vec3 body = mix(vec3(.042,.114,.089),vec3(.022,.153,.125),depth);
    body *= (1.+swell*.39+a.b*.12+slope.y*.18) * mix(1.,.096,night);
    vec3 color = mix(body,reflection*vec3(.81,.94,.91),fresnel);
    float shine = max(dot(reflect(-viewDir,N),sun),0.);
    float spec = pow(shine,72.)*.21 + pow(shine,940.)*1.56;
    color += vec3(1.,.87,.58)*spec*(1.-night)*smoothstep(-.02,.09,sun.y);
    color *= mix(.47,1.,edge);
    gl_FragColor = vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

// Mirror the eye, forward vector and up vector. Replace the near clip plane
// with the water plane so the paving below the lake cannot hide the skyline.
export function reflectCamera(source, camera, waterY = .13) {
  const dir = source.getWorldDirection(new T.Vector3());
  camera.position.setFromMatrixPosition(source.matrixWorld);
  camera.position.y = 2*waterY-camera.position.y;
  camera.up.setFromMatrixColumn(source.matrixWorld,1).normalize();
  camera.up.y *= -1;
  dir.y *= -1;
  camera.lookAt(dir.add(camera.position));
  camera.updateMatrixWorld();
  camera.near = source.near;
  camera.far = source.far;
  camera.projectionMatrix.copy(source.projectionMatrix);
  const plane = new T.Plane(new T.Vector3(0,1,0),-waterY).applyMatrix4(camera.matrixWorldInverse);
  const clip = new T.Vector4(...plane.normal.toArray(),plane.constant);
  const q = new T.Vector4(Math.sign(clip.x),Math.sign(clip.y),1,1)
    .applyMatrix4(source.projectionMatrixInverse);
  clip.multiplyScalar(2/clip.dot(q));
  const e = camera.projectionMatrix.elements;
  e[2] = clip.x;
  e[6] = clip.y;
  e[10] = clip.z+1;
  e[14] = clip.w;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}

export function buildWater(scene, lake) {
  stonework(scene,lake);
  const shape = new T.Shape(lake.map(([x,z]) => new T.Vector2(x,-z)));
  const geom = new T.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,waterY,0);
  geom.computeBoundingBox();
  const bounds = geom.boundingBox;
  const rt = new T.WebGLRenderTarget(512,512);
  const camera = new T.PerspectiveCamera(), vp = new T.Matrix4(), frustum = new T.Frustum();
  const u = {
    ...T.UniformsUtils.clone(T.UniformsLib.fog),
    mirror: {value:rt.texture}, mirrorVP:{value:new T.Matrix4()},
    shore:{value:shoreMap(lake,bounds)}, wind:{value:windMap()},
    bounds:{value:new T.Vector4(bounds.min.x,bounds.min.z,
      bounds.max.x-bounds.min.x,bounds.max.z-bounds.min.z)},
    sun:{value:new T.Vector3(0,1,0)}, sky:{value:new T.Color()},
    night:{value:0}, t:{value:0}, useMirror:{value:0}
  };
  const surface = new T.Mesh(geom, new T.ShaderMaterial({
    uniforms:u, vertexShader, fragmentShader, fog:true,
    polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-2
  }));
  surface.name = 'Hồ Tiền';
  scene.add(surface);
  let lastFrame = -Infinity;
  return function update(t,night,eye,renderer,sunDir,skyColor) {
    u.t.value = t;
    u.night.value = night;
    u.sun.value.copy(sunDir);
    u.sky.value.copy(skyColor);
    eye.updateMatrixWorld();
    const distance = bounds.distanceToPoint(eye.position);
    const visible = distance < 230 && eye.position.y > waterY &&
      frustum.setFromProjectionMatrix(vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
        .intersectsBox(bounds);
    if (!visible) {
      u.useMirror.value = 0;
      lastFrame = -Infinity;
      return;
    }
    u.useMirror.value = 1-T.MathUtils.smoothstep(distance,172,230);
    const now = performance.now();
    if (now-lastFrame < 100) return;
    lastFrame = now;
    reflectCamera(eye,camera);
    u.mirrorVP.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const previous = renderer.getRenderTarget(), shadows = renderer.shadowMap;
    const auto = shadows.autoUpdate, pending = shadows.needsUpdate, xr = renderer.xr.enabled;
    surface.visible = false;
    try {
      renderer.xr.enabled = shadows.autoUpdate = shadows.needsUpdate = false;
      renderer.setRenderTarget(rt);
      if (!renderer.autoClear) renderer.clear();
      renderer.render(scene,camera);
    } finally {
      renderer.setRenderTarget(previous);
      shadows.autoUpdate = auto;
      shadows.needsUpdate = pending;
      renderer.xr.enabled = xr;
      surface.visible = true;
    }
  };
}
