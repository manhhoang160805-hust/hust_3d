import * as THREE from 'three';

// Thư viện Tạ Quang Bửu. Local +Z faces the forecourt. Dimensions are
// estimates from the published area (37,000 m²) and facade / roof photographs.
export function buildLibrary() {
  const group = new THREE.Group();
  group.name = 'Thư viện Tạ Quang Bửu';
  const pi = Math.PI, signs = [-1, 1];
  const white = 0xe9edf2, stone = 0xcfd7e0, seam = 0xa3a9b0;
  const blue = 0x174ea8, navy = 0x103c88, trim = 0xb8c5cc, shade = 0x3a444e;
  const plaster = new THREE.MeshLambertMaterial();
  const granite = new THREE.MeshPhongMaterial({ specular: 0x525352, shininess: 42 });
  const alloy = new THREE.MeshPhongMaterial({ specular: 0x7f8794, shininess: 42 });
  const lamp = new THREE.MeshLambertMaterial({ emissive: 0xffe8bc });
  const lacquer = new THREE.MeshPhongMaterial({ color:0xea0716, emissive: 0xb20312, specular: 0xb84c53 });
  const cube = new THREE.BoxGeometry();
  const drum = new THREE.CylinderGeometry(1, 1, 1, 16);
  const instances = new Map();
  const transform = new THREE.Object3D();
  let seed = 1956;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;

  function add(shape, mat, rgb, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) {
    if (!instances.has(shape)) instances.set(shape, new Map());
    const batch = instances.get(shape);
    if (!batch.has(mat)) batch.set(mat, []);
    transform.position.set(x, y, z);
    transform.rotation.set(rx, ry, rz, 'YXZ');
    transform.scale.set(w, h, d);
    transform.updateMatrix();
    batch.get(mat).push([transform.matrix.clone(), new THREE.Color(rgb)]);
  }
  const box = (c,x,y,z,w,h,d,ry=0,m=plaster) => add(cube,m,c,x,y,z,w,h,d,ry);
  const post = (c,x,y,z,r,h) => add(drum,alloy,c,x,y,z,r,h,r);
  function texture(w, h, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext('2d'), w, h);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }
  function plate(map, x, y, z, w, h) {
    const mat = new THREE.MeshLambertMaterial({map, emissiveMap: map,
      emissive: 0xffffff, emissiveIntensity: 0.15, alphaTest: 0.32});
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mat;
  }

  // Grain, water stains below ledges, and the darker sheltered zone behind
  // the portico are evaluated in metres, continuously across all the bays.
  const grain = new THREE.DataTexture(Uint8Array.from({length:256*256},()=>random()*256),
    256,256,THREE.RedFormat);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.generateMipmaps = true;
  grain.minFilter = THREE.LinearMipmapLinearFilter;
  grain.magFilter = THREE.LinearFilter;
  grain.needsUpdate = true;
  function finishStone(mat, polished) {
    mat.customProgramCacheKey = () => polished ? 'tqb-granite' : 'tqb-plaster';
    mat.onBeforeCompile = shader => {
      shader.uniforms.weather = {value:grain};
      const varying = 'varying vec3 tqPosition; varying vec2 tqSurface;\n';
      shader.vertexShader = varying + shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        tqPosition = (instanceMatrix * vec4(position, 1.)).xyz;
        vec3 face = abs(normalize(mat3(instanceMatrix)*normal));
        tqSurface = face.y > .7 ? tqPosition.xz : vec2(face.x > .7 ? tqPosition.z : tqPosition.x, tqPosition.y);
      `);
      shader.fragmentShader = varying + 'uniform sampler2D weather;\n' + shader.fragmentShader
        .replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 p = tqPosition;
          float grain = texture2D(weather,tqSurface*.39).r-.5;
          float patchiness = texture2D(weather,tqSurface*.012).r-.5;
          ${polished ? `
            float flecks = texture2D(weather,tqSurface*.21).r-.5;
            float joint = abs(fract(tqSurface.x/1.04+.5)-.5);
            float joints = 1.-smoothstep(.003,.003+fwidth(joint),joint);
            diffuseColor.rgb *= .98 + .44*grain + .31*flecks + .065*patchiness - .29*joints;
            diffuseColor.rgb *= mix(.52,1.,smoothstep(17.4,27.2,p.z));
          ` : `
            float runs = texture2D(weather,tqSurface*vec2(.068,.0015)).r;
            float runoff = texture2D(weather,tqSurface*vec2(.019,.0028)).r;
            float waterline = 1.-smoothstep(.05,1.7,mod(41.55-p.y,3.8));
            float stain = pow(runs,4.) * (.11+.28*waterline) * runoff;
            float patina = .98 + grain*.18 + patchiness*.073 + (runoff-.5)*.043;
            diffuseColor.rgb *= vec3(patina) - stain*vec3(.91,.96,1.);
            // Ambient light falls off under the covered entrance, behind the
            // upper columns and under the horizontal shading fins.
            float porch = (1.-smoothstep(17.4,28.,p.z))*smoothstep(16.,17.5,p.z)
              *(1.-smoothstep(15.,20.,abs(p.x)))*(1.-smoothstep(7.95,8.2,p.y));
            float gallery = smoothstep(34.0,34.9,p.y)*(1.-smoothstep(40.65,41.,p.y))
              *(1.-smoothstep(19.,22.5,p.z))*smoothstep(16.,18.,p.z)
              *(1.-smoothstep(13.9,14.6,abs(p.x)));
            diffuseColor.rgb *= 1.-.61*porch-.28*gallery;
            diffuseColor.rgb *= mix(.65,1.,smoothstep(.0,1.3,p.y));
          `}
        `);
    };
  }
  finishStone(plaster,false);
  finishStone(granite,true);

  // A hand-built cylindrical environment for the glazing. Sampling this
  // instead of drawing the scene a second time keeps all 600+ panes batched.
  const skyline = texture(2048,512,(ctx,w,h) => {
    const grad = ctx.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#7597bc');
    grad.addColorStop(.36,'#b9d7ec');
    grad.addColorStop(.54,'#f0efea');
    grad.addColorStop(.6,'#777b74');
    grad.addColorStop(1,'#504f4f');
    ctx.fillStyle=grad;
    ctx.fillRect(0,0,w,h);
    for(let i=0;i<420;i++){
      const x=random()*w,y=60+random()*163;
      ctx.fillStyle='rgba(255,250,240,.095)';
      ctx.beginPath();
      ctx.ellipse(x,y,11+random()*88,2+random()*13,0,0,2*pi);
      ctx.fill();
    }
    for(let x=-20;x<w;){
      const width=43+random()*123, y=224+random()*52;
      ctx.fillStyle=random()<.5?'#a4aca9':'#999993';
      ctx.fillRect(x,y,width,320-y);
      ctx.fillStyle='#5b6468';
      ctx.fillRect(x-3,y-2,width+6,3);
      for(let k=x+4;k<x+width-5;k+=9) for(let j=y+5;j<300;j+=10) {
        ctx.fillStyle=random()<.4?'#5a666f':'#455059';
        ctx.fillRect(k,j,6,6);
      }
      x+=width+7;
    }
    for(let i=0;i<73;i++){
      const x=random()*w,y=232+random()*60,r=17+random()*19;
      ctx.fillStyle='#4a4b43';
      ctx.fillRect(x-2,y,5,326-y);
      for(let j=0;j<175;j++){
        const angle=random()*2*pi, radius=Math.sqrt(random())*r;
        ctx.fillStyle=random()<.53?'#364537':'#526349';
        ctx.beginPath();
        ctx.arc(x+radius*Math.cos(angle),y+radius*Math.sin(angle),1+random()*4,0,2*pi);
        ctx.fill();
      }
    }
  });
  skyline.wrapS = THREE.RepeatWrapping;
  const darkness = {value:0};
  const glassMap = texture(192,256,(ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#5c6065');
    g.addColorStop(.08, '#bebfc4');
    g.addColorStop(.28, '#c0c5d1');
    g.addColorStop(.33, '#889198');
    g.addColorStop(.37, '#e3e7ec');
    g.addColorStop(.82, '#cecac2');
    g.addColorStop(.95, '#a19d99');
    g.addColorStop(1, '#595d63');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x++) {
      ctx.fillStyle = 'rgba(26,28,31,' + (.085+.08*Math.cos(x*.54)+random()*.09) + ')';
      ctx.fillRect(x, 88, 1, h);
    }
    ctx.fillStyle='#ffffff6b';
    ctx.fillRect(12,31,98,5);
    ctx.fillStyle='#24252966';
    ctx.fillRect(0,h-24,66,24);
    ctx.fillStyle = '#0e141b28';
    ctx.fillRect(0, 0, 4, h);
    ctx.fillRect(w - 4, 0, 4, h);
  });
  function glazing(color) {
    const glass = new THREE.MeshPhongMaterial({map:glassMap, emissiveMap:glassMap,
      specular:0x8597aa, shininess:70, emissive: color, emissiveIntensity:0});
    glass.onBeforeCompile = shader => {
      shader.uniforms.skyline = {value:skyline};
      shader.uniforms.darkness = darkness;
      shader.vertexShader = 'varying vec3 tqPane;\n' + shader.vertexShader
        .replace('#include <begin_vertex>',`
          #include <begin_vertex>
          tqPane = instanceMatrix[3].xyz;
        `);
      shader.fragmentShader = 'varying vec3 tqPane; uniform sampler2D skyline; uniform float darkness;\n' +
        shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 eye = normalize(vViewPosition);
          vec3 dir = inverseTransformDirection(reflect(-eye,normal), viewMatrix);
          float warp = rand(tqPane.xy + tqPane.z) - .5;
          float azimuth = atan(dir.z,dir.x)*RECIPROCAL_PI2;
          float elevation = clamp(dir.y*.48 + .408 + tqPane.y*.0031, .01,.99);
          vec2 look = vec2(azimuth,elevation) + (vMapUv-.5)*.003 + warp*vec2(.006,.017);
          vec3 reflected = texture2D(skyline,look).rgb;
          float fresnel = pow(1.-max(0.,dot(eye,normal)), 3.);
          float shade = 1.-.59*step(25.9,tqPane.z);
          float curtain = smoothstep(.025,.08,abs(vMapUv.x-.4+warp));
          outgoingLight *= (.87+.24*warp) * mix(.47,1.,curtain);
          outgoingLight += reflected * (.078+.39*fresnel) * (1.-.91*darkness) * shade;
          #include <opaque_fragment>
        `);
    };
    return glass;
  }
  const dim = glazing(0x243954), warm = glazing(0xffd898), cool = glazing(0xc9e6ff);
  const tints = [0x293847,0x978778,0x8c93a4,0x273340,0x1b3147,0x99816d,0x607181];
  // The column cladding reflects a broad vertical band of sky and the dark
  // ceiling of the portico, in addition to the sun's specular highlight.
  const cladding = alloy.clone();
  cladding.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 R = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float specBand = pow(1.-abs(R.x*.89+R.z*.37),6.);
      outgoingLight *= .71 + .51*specBand + .18*R.y;
      #include <opaque_fragment>
    `);
  };
  function windows(x, y, z, w, h, n, a = 0, transom = true) {
    const c = Math.cos(a), s = Math.sin(a);
    const glass = random() < .47 ? dim : random() < .62 ? warm : cool;
    const step = w / n;
    function panel(color, u, v, depth, pw, ph, pd, mat) {
      box(color, x + u*c + depth*s, y + v, z - u*s + depth*c, pw, ph, pd, a, mat);
    }
    panel(0x18212b, 0, 0, -.025, w + .12, h + .12, .07);
    for (let i = 0; i < n; i++) {
      const tint = tints[Math.floor(random() * tints.length)];
      panel(tint, -w/2 + step*(i + .5), 0, .035, step - .035, h, .05, glass);
    }
    for (let i = 0; i <= n; i++) {
      panel(trim, -w/2 + step*i, 0, .085, .06, h, .07, alloy);
    }
    if (transom) panel(trim, 0, h*.18, .075, w, .06, .065, alloy);
    panel(0x747d85,0,h/2-.035,.106,w,.066,.13,alloy);
    panel(stone, 0, -h/2 - .075, .156, w + .16, .09, .42);
    if(h<2.3) {
      panel(0x69727b,0,h/2+.06,.14,w+.16,.08,.29);
      for(const side of signs) panel(0xd2d6d9,side*(w/2+.086),0,.117,.078,h+.16,.28);
    }
  }

  // Twin reading-room wings, recessed stairwells and roof terraces.
  // The main volume is hollow through the atrium. Leave both entrance
  // portals and the reading room's rear windows open to the actual campus.
  box(stone,0,31.4,-3.7,52.8,21.2,42.2);
  for (const s of signs) box(stone,s*23.1,10.4,-3.7,6.6,20.8,42.2);
  // Thin spandrel above the two doors, plus their outer jambs.
  box(stone,0,14.22,17.26,39.6,13.16,.27);
  for (const s of signs) box(stone,s*14.6,3.82,17.26,10.4,7.64,.27);
  box(stone,0,7.04,-24.68,39.6,14.08,.24);
  box(stone,0,18.58,-24.68,39.6,4.44,.24);
  box(shade, 0, .65, -3.7, 53, 1.3, 42.4);
  for (const s of signs) {
    const x = s * 32.1;
    box(white, x, 15.4, -5.2, 11.8, 30.8, 39.2);
    box(shade, x, .56, -5.2, 11.92, 1.12, 39.32);
    box(white, s*23.45, 21.15, -2.86, 6.32, 42.3, 44.58);
    box(stone, x, 31.48, -5.2, 9.8, 1.5, 37.8);
    box(white, x, 32.39, -5.2, 12.16, .31, 40.8);
    box(0xb78879, x, 32.565, -5.2, 11.38, .06, 40.1);
    for (const z of [-25.32,14.92]) box(stone, x, 32.81, z, 12.16,.66,.24);
    box(stone, s*38.05,32.8,-5.2,.24,.64,40.4);
    box(0xbbc1c5, s*26.48, 21.2, 19.5, .085, 42, .17);
    for (let i = 0; i < 8; i++) {
      const y = 2.98 + 3.65*i;
      windows(s*33.45, y, 14.43, 6.4, 2.03, 5);
      windows(s*28.84, y, 14.43, .94, 2.03, 1);
      windows(x, y, -24.85, 9.76, 2.03, 8, pi);
      for (let k = 0; k < 5; k++) {
        windows(s*38.04, y, -20.82 + 7.75*k, 6.77, 2.03, 6, s*pi/2);
      }
      box(seam, x, y + 1.57, 14.406, 11.77,.038,.03);
      box(seam, s*38.005, y + 1.57, -5.2, .03,.038,39.2);
      box(seam, s*23.45, y+1.57, 19.435, 6.25,.038,.038);
      windows(s*26.66, y, 16.7, 4.02, 3.51, 3, s*pi/2);
    }
    windows(x, 31.52, 13.74, 9.3, 1.14, 8);
    for (let k = 0; k < 5; k++) windows(s*37.04, 31.52, -20.2 + 7.5*k, 6.9, 1.14, 6, s*pi/2);
    for (const z of [-24.72,-11.6,1.5,14.36]) box(stone, s*38.09,15.6,z,.28,30.1,.34);
    for (let j = 0; j < 3; j++) {
      const z = -21 + j*2.52;
      box(shade, x, 32.78, z, 3.3,.34,1.75);
      add(drum,alloy,0xbec7ca,x,33.66,z,.84,2.7,.84,0,0,pi/2);
      for (const l of signs) add(drum,alloy,0x778999,x+l*.88,33.66,z,.87,.1,.87,0,0,pi/2);
    }
    box(white,x,33.69,-8,7.1,2.2,7.8);
    box(stone,x,34.89,-8,7.6,.23,8.3);
    box(0x946d5b,x,35.025,-8,7.22,.054,8.04);
    windows(x, 33.67, -4.06, 6.1,1.47,6);
    for (let i=0; i<9; i++) {
      const y = i*3.88 + 3.56;
      if(i!==3) for (let k=0; k<3; k++) windows(s*(3.46 + k*6.61),y,-24.85,5.79,2.2,5,pi);
      windows(s*23.57,y,-25.2,4.35,3.37,3,pi);
    }
    windows(s*10.12,38.6,-24.86,18.7,3.45,16,pi);
    for(let k=0;k<5;k++) windows(s*26.67,37.55,-20.3+k*8.4,6.8,3.92,5,s*pi/2);
  }

  // The library has a shallow convex front. Each bay is a chord of the arc.
  const front = x => 22.6 - .0066*x*x;
  for (const s of signs) {
    for (let i = 0; i < 6; i++) {
      const x0 = i*3.53, x1 = x0 + 3.53;
      const x = s*(x0 + x1)/2, z = (front(x0)+front(x1))/2;
      const a = s*Math.atan2(front(x0) - front(x1), 3.53);
      const w = 3.53 / Math.cos(a);
      const course = (c,y,h,d,offset) => box(c,x+offset*Math.sin(a),y,z+offset*Math.cos(a),w+.052,h,d,a);
      // Tangent strips join the straight structure behind them.
      course(white,21.3,26.8,5.55,-3.125);
      course(stone,34.58,.22,1.09,-.35);
      if (i < 4) {
        course(white,11.81,7.82,.4,-.2);
        for(let j=0;j<5;j++) {
          const y = 16.91+3.8*j;
          const u = i===0 ? -.115*s : 0;
          const paneWidth = i===0 ? w-.26 : w-.49;
          windows(x+u*Math.cos(a)-.24*Math.sin(a),y,z-u*Math.sin(a)-.24*Math.cos(a),paneWidth,2.07,3,a);
          course(white,y+1.89,1.53,.41,-.205);
          for(const side of signs) {
            if(i===0 && side!==s) continue;
            const edge = side*(w*.5-.093);
            box(white,x+edge*Math.cos(a)-.21*Math.sin(a),y,z-edge*Math.sin(a)-.21*Math.cos(a),
              .207,2.29,.42,a);
          }
        }
      } else {
        course(white,21.3,26.8,.43,-.215);
        for(let j=0;j<7;j++) course(0xbdc2c1, 9.92+j*3.8, .03,.04,.01);
        course(white,37.67,6.01,5.84,-2.92);
        course(0xbdc2c1,37.9,.035,.04,.01);
      }
      course(white,41.07,.94,5.74,-2.87);
      course(navy,41.67,.27,.58,-.08);
      course(blue,41.92,.25,.72,-.04);
    }
  }
  box(0x9da5ac,0,37.73,18.38,29.18,6.12,2.09);
  windows(0,37.67,19.49,28.4,4.85,28);
  box(trim,0,36.35,19.64,28.4,.075,.075);
  for (let k=-3; k<=3; k++) {
    const x = 3.72*k, z = front(x)-1.14;
    const r = Math.abs(k) === 2 ? .52 : .423;
    add(drum,cladding,0xb5c3cd,x,37.66,z,r,6.11,r);
    for(let i=0;i<6;i++) post(0x86939c,x,35.21+i,z,r+.017,.034);
  }
  for(const x of [-12.71,-10.1,-8.85,-4.69,3.1,8.89]) {
    box(0xbec2bd,x,35.68,19.912,.93,.72,.55);
    add(drum,alloy,0x49515a,x-.1,35.68,20.21,.248,.084,.248,0,pi/2);
    for(let j=-2;j<=2;j++) box(trim,x-.1,35.68+j*.081,20.26,.49,.026,.019);
    box(0x7b7d81,x,35.29,19.95,1.04,.086,.83);
  }

  // Green sheet-metal roof over the auditorium, parapets and aerials.
  box(0x966e5e,0,42.05,-3.55,40.77,.13,41.7);
  box(white,0,44.13,-5,34.2,4.22,30.5);
  box(0x256056,0,46.35,-5,34.76,.29,31.05);
  for (let i=-18;i<=18;i++) box(0x38756a,i*.933,46.53,-5,.062,.081,31.05);
  for (const s of signs) {
    box(stone,s*17.39,46.62,-5,.18,.66,31.3);
    box(white,s*23.4,42.39,-3.8,6.4,.21,42);
    box(0x92766b,s*23.4,42.51,-3.8,5.92,.07,41.54);
    box(stone,s*26.43,42.84,-3.12,.19,.86,43.8);
    box(white,s*23.4,43.18,13.3,6.17,1.5,9.7);
    box(0x929496,s*23.4,43.99,13.3,5.8,.14,9.2);
    for (let i=0;i<5;i++) {
      const z = -18+i*5.06;
      box(stone,s*19.02,42.68,z,1.52,1.2,2);
      post(shade,s*19.02,43.32,z,.57,.12);
    }
  }
  for (const x of [-24.61,-21.68,-18.2]) {
    post(trim,x,45.21,14.6,.063,5.98);
    for (const s of signs) {
      box(trim,x+s*.52,46.48,14.6,.29,2.06,.21,s*.32,alloy);
      box(shade,x+s*.26,45.85,14.6,.53,.065,.067);
    }
  }

  // Portico and lower colonnade. Nine granite treads lead to the entry.
  box(0x969390,0,.727,22.2,43.3,1.454,9.8,0,granite);
  for(let i=0;i<9;i++) {
    const h = (9-i)*.159, z = 27.255+i*.325;
    box(0x555059,0,h/2,z,43.28+i*.1,h,.33,0,granite);
    box(0xabaaa7,0,h-.015,z+.01,43.34+i*.1,.04,.357,0,granite);
    box(0xc2beb6,0,h-.011,z+.191,43.34+i*.1,.023,.014);
    for(let k=0;k<3;k++) box(0x65656a,0,h+.006,z+.14-k*.035,43.28+i*.1,.005,.014);
  }
  for (const s of signs) {
    box(white,s*15.22,4.68,19.5,11.75,6.48,4.44);
    box(shade,s*15.22,1.62,21.77,11.77,.36,.15);
    for (const x of [8.62,17.53]) for (const z of [22.5,25.54]) {
      const r = x < 10 ? .75 : .51;
      add(drum,cladding,0xb6c1cc,s*x,4.65,z,r,6.47,r);
      for(let k=0;k<5;k++) post(0x929da4,s*x,2.25+k*1.25,z,r+.012,.028);
      for(let k=0;k<6;k++){
        const angle = pi*k/3;
        box(0x82888e,s*x+(r-.014)*Math.sin(angle),4.65,z+(r-.014)*Math.cos(angle),
          .021,6.4,.047,angle,alloy);
      }
      post(0x858a8e,s*x,1.518,z,r+.02,.128);
      post(trim,s*x,7.56,z,r+.08,.34);
      post(trim,s*x,7.83,z,r+.19,.22);
    }
  }
  for (const x of [-9.4,-7.9,-6.4,-5.1,-1.03,0,1.03,5.1,6.4,7.9,9.4]) {
    box(trim,x,4.66,17.56,.085,6.43,.15,0,alloy);
  }
  for(const y of [5.36,6.72,7.68])box(trim,0,y,17.56,19,.086,.15,0,alloy);
  for(const z of [19.1,20.65,22.2,23.75,25.3,26.85]) box(0x767c86,0,1.455,z,43.3,.008,.017);
  box(0x222933,0,7.786,22.14,17.19,.069,9.3);
  for(let i=-4;i<=4;i++) for(let j=0;j<5;j++) {
    box(0x7b8284,i*1.9,7.72,18.51+j*1.846,1.877,.113,1.828);
  }
  for (const s of signs) {
    const x = s*3.05;
    box(navy,x,5.38,17.88,4.21,.53,.64);
    box(0x2e3234,x,1.47,18.91,3.78,.033,1.58,0,granite);
    for(let k=0;k<14;k++) box(0x484840,x,1.49,18.21+.108*k,3.71,.013,.033);
    for (const l of signs) {
      box(navy,x+l*1.92,3.3,17.88,.38,3.69,.65);
    }
    box(white,x,4.99,18.23,3.46,.21,.077,0,lamp);
  }
  box(stone,0,8.69,22.02,35.52,1.62,9.78);
  for (let x=-6;x<=6;x+=3) for (const z of [19.71,22.47,25.12]) {
    box(0x41454b,x,7.641,z,.74,.059,.74);
    box(white,x,7.601,z,.56,.041,.56,0,lamp);
  }
  box(white,0,13.43,23.84,35.4,7.89,4.29);
  windows(0,12.44,26.04,34.4,5.68,44,0,false);
  for (const s of signs) {
    const x = s*10.4;
    box(white,x,8.81,26.87,14.87,1.47,.22);
    box(white,x,16.48,26.43,14.87,2.28,.98);
    box(navy,x,17.51,26.48,15.13,.25,1.3);
    box(blue,x,17.77,26.52,15.41,.27,1.49);
    for(let j=0;j<8;j++) {
      const y = 9.61+j*.817;
      box(0x7d858c,x,y,26.55,15.23,.099,1.29);
      box(0xc6cdd2,x,y+.034,27.22,15.24,.079,.086);
      box(0x63676b,x,y-.027,27.198,15.23,.029,.049);
      for(let k=-3;k<=3;k++) box(0x959699,x+k*1.96,y-.059,26.77,.03,.037,.84,0,alloy);
    }
  }
  for(let i=0;i<5;i++) box(blue,0,15.65+i*.26,26.25,3.46+i*.16,.126,.62);
  for(let i=0;i<8;i++) box(trim,0,9.61+i*.817,26.25,5.86,.089,.29);
  const name = plate(texture(1536,256,(ctx) => {
    ctx.shadowColor = '#3c260a';
    ctx.shadowOffsetX = 5;
    ctx.shadowOffsetY = 7;
    ctx.shadowBlur = 5;
    const gold = ctx.createLinearGradient(0,0,0,225);
    gold.addColorStop(0,'#bc7e10');
    gold.addColorStop(.47,'#ffc448');
    gold.addColorStop(1,'#d8941c');
    ctx.fillStyle = gold;
    ctx.font = 'bold 90px Arial';
    ctx.fillText('THƯ VIỆN',15,92);
    ctx.font = 'bold 144px Arial';
    ctx.fillText('TẠ QUANG BỬU',12,220);
  }),10.91,16.45,26.96,9.87,1.77);

  // The clock is driven by the same civil time as the sky.
  const cy = 12.42;
  const rim = new THREE.CylinderGeometry(1,1,1,80);
  add(rim,alloy,navy,0,cy,26.83,2.248,.54,2.248,0,pi/2);
  add(rim,alloy,blue,0,cy,27.118,2.231,.142,2.231,0,pi/2);
  const dial = plate(texture(1024,1024,(ctx) => {
    ctx.scale(2,2);
    ctx.translate(256,256);
    const face=ctx.createRadialGradient(0,0,140,0,0,243);
    face.addColorStop(0,'#fffcf0');
    face.addColorStop(.82,'#f6f4e8');
    face.addColorStop(1,'#afb7ba');
    ctx.fillStyle = face;
    ctx.beginPath(); ctx.arc(0,0,243,0,2*pi); ctx.fill();
    ctx.fillStyle = '#141b28';
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineCap='square';
    ctx.lineJoin='round';
    ctx.lineWidth=12;
    // The squared, open numerals are drawn with strokes, independent of
    // installed fonts. Their counters follow the old analogue clock.
    function numeral(x,y,commands) {
      ctx.save();
      ctx.translate(x,y);
      ctx.beginPath();
      for(const cmd of commands) {
        if(cmd.length===2)ctx.lineTo(...cmd);
        else ctx.quadraticCurveTo(...cmd);
      }
      ctx.stroke();
      ctx.restore();
    }
    numeral(-39,-197,[[-14,-20],[8,-31],[8,31]]);
    numeral(21,-197,[[-26,-30],[20,-30],[30,-30,30,-15],[30,-6,18,-2],[-15,9],[-30,14,-30,30],[30,30]]);
    numeral(192,0,[[-34,-32],[19,-32],[34,-32,34,-18],[34,0,20,0],[-16,0],[19,0],
      [34,0,34,15],[34,32,20,32],[-34,32]]);
    const six = [[29,-31],[-20,-31],[-34,-31,-34,-17],[-34,17],[-34,31,-20,31],
      [20,31],[34,31,34,15],[34,-1,20,-1],[-34,-1]];
    numeral(0,192,six);
    numeral(-192,0,six.map(c=>c.map(v=>-v)));
    ctx.fillStyle = '#ad7d32';
    ctx.font = 'bold 13px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('ĐẠI HỌC BÁCH KHOA HÀ NỘI',0,94);
    ctx.fillStyle = '#141b28';
    for(let i=1;i<=12;i++) {
      const theta = i*pi/6;
      const u = Math.sin(theta), v = -Math.cos(theta);
      if(i%3!==0) { ctx.beginPath(); ctx.arc(u*211,v*211,10,0,2*pi); ctx.fill(); }
    }
  }),0,cy,27.208,4.48,4.48);
  function hand(length, width, z) {
    const path = new THREE.Shape();
    path.moveTo(-width*.5,-.175);
    path.lineTo(width*.5,-.175);
    path.lineTo(width*.37,length*.79);
    path.lineTo(0,length*.916);
    path.lineTo(-width*.37,length*.79);
    path.closePath();
    const geom = new THREE.ExtrudeGeometry(path,{depth:.029,bevelEnabled:false});
    const obj = new THREE.Mesh(geom,new THREE.MeshBasicMaterial({color:0x081222}));
    obj.position.set(0,cy,z);
    group.add(obj);
    return obj;
  }
  const hours = hand(1.48,.159,27.24), minutes = hand(2.11,.113,27.31);
  add(drum,alloy,navy,0,cy,27.42,.11,.19,.11,0,pi/2);
  add(drum,alloy,0xba964b,0,cy,27.524,.043,.022,.043,0,pi/2);

  // Freestanding red letter sculpture on the library forecourt.
  const logoZ = 45;
  box(0x212124,0,.218,logoZ,7.82,.436,.97,0,granite);
  box(0x141418,0,.04,logoZ,7.95,.08,1.05);
  box(0x343434,0,.431,logoZ,7.86,.038,.993);
  const slogan = plate(texture(1024,96,(ctx) => {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#faf8e8';
    ctx.font = 'bold 72px Arial';
    ctx.fillText('ONE LOVE. ONE FUTURE.',512,73);
  }),0,.238,logoZ+.501,3.73,.34);
  function letter(x,commands) {
    const path=new THREE.Shape();
    path.moveTo(x+commands[0][0],commands[0][1]);
    for(const [a,b,c,d] of commands.slice(1)){
      if(c===undefined) path.lineTo(x+a,b);
      else path.quadraticCurveTo(x+a,b,x+c,d);
    }
    path.closePath();
    return path;
  }
  const glyphs = [
    letter(-3.73,[[0,0],[.41,0],[.41,.595],[1.39,.595],[1.39,0],[1.8,0],[1.8,1.59],
      [1.39,1.59],[1.39,.98],[.41,.98],[.41,1.59],[0,1.59]]),
    letter(-1.83,[[0,1.59],[0,.48],[0,0,.51,0],[1.27,0],[1.78,0,1.78,.48],
      [1.78,1.59],[1.37,1.59],[1.37,.55],[1.37,.37,1.19,.37],[.59,.37],
      [.41,.37,.41,.55],[.41,1.59]]),
    letter(.05,[[1.68,1.59],[.51,1.59],[0,1.59,0,1.10],[0,.61,.51,.61],[1.18,.61],
      [1.32,.61,1.32,.49],[1.32,.37,1.18,.37],[0,.37],[0,0],[1.22,0],[1.75,0,1.75,.49],
      [1.75,.98,1.22,.98],[.57,.98],[.42,.98,.42,1.10],[.42,1.22,.57,1.22],[1.68,1.22]]),
    letter(1.83,[[0,1.59],[1.87,1.59],[1.87,1.22],[1.15,1.22],[1.15,0],[.73,0],[.73,1.22],[0,1.22]])
  ];
  const letters = new THREE.Mesh(new THREE.ExtrudeGeometry(glyphs,{
    depth:.38,bevelSegments:3,bevelThickness:.014,bevelSize:.013,curveSegments:10
  }),lacquer);
  letters.position.set(0,.458,logoZ-.19);
  letters.castShadow = letters.receiveShadow = true;
  group.add(letters);

  for (const [geometry,batches] of instances) {
    for (const [material,items] of batches) {
      const mesh = new THREE.InstancedMesh(geometry,material,items.length);
      items.forEach(([matrix,color],i) => {
        mesh.setMatrixAt(i,matrix);
        mesh.setColorAt(i,color);
      });
      mesh.castShadow = material === plaster || material === alloy || material === cladding || material === granite;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
  }
  function update(t, night, hour = (Date.now()/3600000 + 7) % 24) {
    hours.rotation.z = -hour*pi/6;
    minutes.rotation.z = -(hour%1)*2*pi;
    darkness.value = night;
    warm.emissiveIntensity = .86*night;
    cool.emissiveIntensity = .46*night;
    dim.emissiveIntensity = .12*night;
    lamp.emissiveIntensity = .33 + night;
    lacquer.emissiveIntensity = .18 + .78*night;
    dial.emissiveIntensity = .19 + .62*night;
    name.emissiveIntensity = .13 + .76*night;
    slogan.emissiveIntensity = .22 + .47*night;
  }
  update(0,0);
  return {group, update, width:76, depth:52, height:47};
}
