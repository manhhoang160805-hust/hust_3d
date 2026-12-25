import * as THREE from 'three';

// Façade facing Đại Cồ Việt. Local +z points out of the building.
// Proportions are estimated from photographs, in metres.
function painted(width, height, paint) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  paint(c.getContext('2d'), width, height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, d = r * (i % 2 ? 0.382 : 1);
    ctx.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d);
  }
  ctx.closePath();
  ctx.fill();
}

function crest(ctx) {
  // Re-drawn in the proportions of the large plaque over the entrance.
  const red = '#bf1827', gold = '#ffe771';
  ctx.fillStyle = '#faf9f2';
  ctx.fillRect(0, 0, 768, 1024);
  ctx.fillStyle = red;
  ctx.fillRect(0, 0, 314, 812);
  ctx.fillStyle = gold;
  ctx.fillRect(0, 812, 768, 212);
  drawStar(ctx, 157, 112, 70);
  ctx.save();
  ctx.translate(314, 632);
  ctx.lineWidth = 17;
  ctx.strokeStyle = gold;
  ctx.beginPath();
  ctx.arc(0, 0, 148, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(-21, 139, 42, 33);
    ctx.rotate(Math.PI / 4);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(130, 398);
  ctx.lineTo(648, 155);
  ctx.lineTo(386, 465);
  ctx.lineTo(515, 263);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = red;
  ctx.textAlign = 'center';
  ctx.font = '900 104px Arial';
  ctx.fillText('ĐẠI HỌC', 540, 121, 343);
  ctx.font = '900 162px Arial';
  ctx.fillText('BÁCH KHOA', 384, 973, 680);
}

// The window atlas contains four different offices. A separate strip records
// the surrounding tree line, so it can move independently of the curtains.
function windowMaps(random) {
  const rooms = painted(1024, 768, ctx => {
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate((i % 2) * 512, Math.floor(i / 2) * 384);
      ctx.beginPath();
      ctx.rect(0, 0, 512, 384);
      ctx.clip();
      const wall = ctx.createLinearGradient(0, 0, 0, 384);
      wall.addColorStop(0, '#455057');
      wall.addColorStop(0.25, '#a9b0ac');
      wall.addColorStop(0.75, '#696c69');
      wall.addColorStop(1, '#283030');
      ctx.fillStyle = wall;
      ctx.fillRect(0, 0, 512, 384);
      for (let j = 0; j < 3; j++) {
        ctx.fillStyle = '#dee9e7';
        ctx.fillRect(56 + j * 177, 75, 89, 6);
      }
      ctx.fillStyle = '#566263';
      ctx.fillRect(43, 165, 185, 130);
      ctx.fillStyle = '#899390';
      for (let j = 0; j < 18; j++) {
        ctx.fillRect(51 + j * 9.3, 183 + random() * 9, 6, 31);
      }
      ctx.fillStyle = '#313b3b';
      ctx.fillRect(199, 312, 265, 15);
      ctx.fillRect(306, 250, 96, 57);
      ctx.fillRect(350, 300, 8, 23);
      // Each office has a different amount of curtain drawn.
      for (let x = 0; x < 512; x++) {
        if (x > [390, 109, 278, 175][i] && x < [389, 395, 372, 181][i]) continue;
        const fold = 20 * Math.cos(x * 0.16 + Math.sin(x * 0.05) * 3) + 9 * Math.sin(x * 0.33);
        const grey = Math.round(207 + fold + random() * 9);
        ctx.fillStyle = 'rgb(' + (grey - 5) + ',' + grey + ',' + (grey + 2) + ')';
        ctx.fillRect(x, 118, 1, 273);
      }
      ctx.fillStyle = 'rgba(38,46,52,.25)';
      ctx.fillRect(0, 115, 512, 10);
      ctx.restore();
    }
  });
  const reflection = painted(2048, 384, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#94bada');
    sky.addColorStop(0.5, '#e1ecf2');
    sky.addColorStop(1, '#5a6966');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) {
      const x = w * random(), y = 127 + 105 * random();
      ctx.fillStyle = '#405153';
      ctx.fillRect(x, y, 5, 193);
      for (let j = 0; j < 79; j++) {
        const u = (random() - 0.5) * 179, v = (random() - 0.5) * 99;
        const radius = 5 + random() * 17;
        ctx.fillStyle = ['#566c6c', '#4d5e56', '#434e48', '#85967f'][j % 4];
        ctx.beginPath();
        ctx.arc(x + u, y + v + 0.004 * u * u, radius, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
  });
  reflection.wrapS = THREE.RepeatWrapping;
  return {rooms, reflection};
}

// Local metres are consistent across every instance, including separate
// segments of the railings, the balcony slabs and the canopy.
function localShader(material, fragment, uniforms) {
  material.customProgramCacheKey = () => fragment;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    const shared = 'varying vec3 c1Pos, c1Eye, c1Normal;\n';
    shader.vertexShader = shared + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      c1Pos = (instanceMatrix * vec4(transformed, 1.)).xyz;
      c1Eye = (cameraPosition - modelMatrix[3].xyz) * mat3(modelMatrix) - c1Pos;
      c1Normal = normal;
    `);
    shader.fragmentShader = shared + 'uniform sampler2D c1Surface; uniform float c1Night;\n' +
      shader.fragmentShader.replace('#include <map_fragment>', fragment);
  };
}

const glazing = `
  vec3 eye = normalize(c1Eye);
  vec2 slide = vec2(eye.x * sign(c1Pos.z), eye.y) / (0.48 + abs(eye.z));
  vec2 id = mod(floor(vec2(abs(c1Pos.x) / 4.7 - 0.55, (c1Pos.y - 1.6) / 4.2)), 2.);
  vec2 interior = clamp(0.12 + 0.76 * vMapUv - slide * vec2(.105, .17), vec2(.01), vec2(.99));
  vec3 room = texture2D(map, (interior + id) * 0.5).rgb;
  float rim = smoothstep(.0,.065, min(min(vMapUv.x, 1. - vMapUv.x), min(vMapUv.y, 1. - vMapUv.y)));
  vec2 uv = vec2(c1Pos.x / 54. - eye.x * .27, .25 + c1Pos.y * .017 - eye.y * .65);
  vec3 landscape = texture2D(c1Surface, uv).rgb;
  float fresnel = .18 + .52 * pow(1. - abs(eye.z), 2.0);
  diffuseColor.rgb *= mix(room, vec3(.49, .60, .72), fresnel) * (.57 + .53 * rim);
  totalEmissiveRadiance *= (.08 + .92 * room) * (.55 + .45 * rim);
  totalEmissiveRadiance += landscape * fresnel * (.4 + .6 * rim) * (.85 - .80 * c1Night);
`;

// Occlusion from the deep galleries, the undercroft and the cap of the tower.
// The shared grain is projected in metres to keep its size independent of a slab's length.
const limestone = `
  vec3 p = c1Pos;
  vec2 st = abs(c1Normal.y) > .5 ? p.xz : abs(c1Normal.x) > .5 ? p.zy : p.xy;
  float grain = texture2D(c1Surface, st * .67).r;
  float streak = texture2D(c1Surface, st * vec2(.18,.006)).r;
  float shade = .94 + .08 * grain + .04 * streak;
  float z = abs(p.z);
  if (abs(p.x) > 7.16 && z < 9.08 && p.y > 1.5 && p.y < 18.33) {
    float recess = 1. - smoothstep(6.5, 9.08, z);
    float level = mod(p.y - 1.6, 4.2);
    shade *= 1. - recess * (.13 + .33 * smoothstep(2.4,3.98,level));
    shade *= 1. - .20 * (1. - smoothstep(0.,.7,level)) * recess;
  }
  if (abs(p.x) < 7.49 && p.y < 5.57) {
    float entrance = smoothstep(6.1, 11.3, abs(p.z - 1.35));
    float corner = smoothstep(5.8, 7.32, abs(p.x));
    shade *= mix(.45 - .14 * corner, .99, entrance);
  }
  if (p.z > 10.3 && p.y > 5.1 && p.x > -7.5 && p.x < 14.1) {
    shade *= 1. - .21 * smoothstep(18.89,19.59,p.y);
    float streaks = pow(max(0., .74 - streak), 2.) * .63;
    shade -= streaks * (smoothstep(5.2,6.51,p.y) * (1. - smoothstep(6.4,7.12,p.y)) +
      smoothstep(16.,19.7,p.y));
    vec2 pa = abs(p.xy - vec2(10.60, 14.85)) - vec2(2.03, 2.77);
    shade *= .75 + .25 * smoothstep(.0, .22, max(pa.x,pa.y));
  }
  diffuseColor.rgb *= max(shade,.13);
`;

export function buildC1() {
  const group = new THREE.Group();
  group.name = 'C1 · Đại học Bách khoa Hà Nội';
  const width = 165, depth = 18, height = 20;
  const ivory = 0xfafaf7, shell = 0xf3f4f3, plaster = 0xe3e5e2;
  const stone = 0xdbd6c9, edge = 0xc4bfb3, shadow = 0x848787;
  const metal = 0x445458, red = 0x8e3740, step = 0x4a5057;
  const flat = new THREE.MeshLambertMaterial();
  const bulb = new THREE.MeshLambertMaterial({emissive: 0xffdb95});
  const batches = new Map();
  const transform = new THREE.Object3D();
  let seed = 1956;
  function rnd() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const nightLevel = {value: 0};
  const {rooms, reflection} = windowMaps(rnd);
  const grain = painted(256, 256, (ctx, w, h) => {
    const pixels = ctx.createImageData(w, h);
    for (let i = 0; i < w * h * 4; i += 4) {
      const value = Math.floor(256 * rnd());
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
      pixels.data[i + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
  });
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.colorSpace = THREE.NoColorSpace;
  localShader(flat, limestone, {c1Surface: {value: grain}, c1Night: nightLevel});
  const warm = new THREE.MeshPhongMaterial({map: rooms, emissive: 0xffca87});
  const cool = new THREE.MeshPhongMaterial({map: rooms, emissive: 0xffedd1});
  const glass = new THREE.MeshPhongMaterial({map: rooms, shininess: 60, specular: 0x28373d});
  for (const m of [warm, cool, glass]) {
    localShader(m, glazing, {c1Surface: {value: reflection}, c1Night: nightLevel});
  }
  const cube = new THREE.BoxGeometry();
  const pot = new THREE.CylinderGeometry(0.5, 0.35, 1, 8);
  const pipe = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
  const leaves = new THREE.IcosahedronGeometry(0.5, 0);
  function addPart(geometry, x, y, z, w, h, d, color, material, tilt = 0) {
    const key = geometry === cube ? material : geometry;
    if (!batches.has(key)) batches.set(key, {geometry, material, list: []});
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.x = tilt;
    transform.updateMatrix();
    batches.get(key).list.push([transform.matrix.clone(), color]);
  }
  function box(x, y, z, w, h, d, color = shell, material = flat, tilt = 0) {
    addPart(cube, x, y, z, w, h, d, color, material, tilt);
  }
  function shrub(x, y, z, scale) {
    const h = scale * 0.54;
    addPart(pot, x, y + h * 0.5, z, scale * 0.64, h, scale * 0.64, 0xaa654a, flat);
    box(x, y + h + 0.23 * scale, z, 0.07, scale * 0.6, 0.07, 0x5a4231);
    for (let j = 0; j < 8; j++) {
      const a = j * 2.4, radius = scale * (0.34 - j * 0.035);
      addPart(leaves, x + Math.cos(a) * radius, y + h + scale * (0.34 + j * 0.08),
        z + Math.sin(a) * radius, scale * 0.64, scale * 0.51, scale * 0.63,
        [0x44652d, 0x506f35, 0x60873a, 0x6d9036][j >> 1], flat, a);
    }
  }
  function panel(x, y, z, w, h, map, rotation = 0) {
    const mat = new THREE.MeshLambertMaterial({
      map, emissiveMap: map, emissive: 0xfff0cf
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotation;
    group.add(mesh);
    return mat;
  }

  // The two wings leave an open passage across the entire ground floor.
  const span = 4.7, outer = 82.5, halfHall = 7.3, storey = 4.2, base = 1.6;
  const floor = n => base + storey * n;
  for (const side of [-1, 1]) {
    const cx = side * (halfHall + outer) / 2, len = outer - halfHall;
    box(cx, 9.14, 0, len, 18.28, 13.3, plaster);
    box(cx, 0.75, 0, len, 1.5, 17.85, edge);
    box(cx, 0.17, 0, len, 0.34, 18.08, shadow);
    box(side * 82.3, 9.2, 0, 0.4, 18.4, 18.1, ivory);
    for (let f = 0; f < 5; f++) {
      box(cx, floor(f) - 0.16, 0, len, 0.32, 18.08, shell);
      box(cx, floor(f) - 0.36, 0, len, 0.08, 17.98, edge);
    }
    for (let bay = 0; bay < 16; bay++) {
      const x = side * (halfHall + (bay + 0.5) * span);
      const post = x - side * span * 0.5;
      for (const face of [1, -1]) {
        const z = v => face * v;
        box(post, 9.92, z(6.83), 0.32, 16.86, 0.8, shell);
        addPart(pipe, post, 9.85, z(8.89), 0.074, 16.78, 0.074, red, flat);
        if (bay % 5 === 2) {
          addPart(pipe, post + 0.30, 9.78, z(8.82), 0.088, 16.89, 0.088, 0x953732, flat);
          for (let f = 0; f < 4; f++) box(post + 0.30, floor(f) + 3.35, z(8.82), 0.14, 0.07, 0.14, metal);
        }
        for (let f = 0; f < 4; f++) {
          const y = floor(f);
          const back = face < 0;
          if (!back && ((f === 3 && bay > 1 && bay < 7) || (f === 2 && bay % 5 === 4))) {
            shrub(x - 0.82, y, 8.32, 0.64 + rnd() * 0.32);
            if (rnd() > 0.21) shrub(x + 0.97, y, 8.52, 0.42 + rnd() * 0.46);
          }
          box(post, y + 3.85, z(7.84), 0.22, 0.28, 2.3, ivory);
          if (f === 3) box(x, y + 3.72, z(6.67), 4.06, 0.3, 0.06, 0x344348);
          // Windows have recessed spandrels, clerestories and aluminium frames.
          const light = rnd();
          const mat = light < 0.22 ? warm : light < 0.32 ? cool : glass;
          const tint = [0x8ba2a9, 0x9aaeb6, 0x8099a2, 0xb7c2c1, 0xa6bbc1][Math.floor(rnd() * 5)];
          box(x, y + 2.09, z(6.69), 4.02, 2.55, 0.15, metal);
          box(x, y + 2.09, z(6.79), 3.88, 2.39, 0.07, tint, mat);
          box(x, y + 2.54, z(6.86), 3.98, 0.092, 0.11, metal);
          for (const i of [-1, 0, 1]) box(x + i * 0.98, y + 2.09, z(6.85), 0.066, 2.45, 0.11, metal);
          if (!back && bay < 9) {
            for (const i of [-1, 0, 1]) {
              box(x + i * 0.98 + .043, y + 1.69, z(6.916), .022, 1.58, .015, 0xa6b6b2);
            }
            box(x, y + 2.49, z(6.906), 3.97, 0.018, 0.023, 0x9aa7a9);
          }
          box(x, y + 0.79, z(6.77), 4.1, 0.105, 0.4, ivory);
          if (bay % 3 === 2) {
            const dx = x + side * 1.47;
            box(dx, y + 1.3, z(6.95), 1.06, 2.6, 0.12, metal);
            box(dx, y + 1.26, z(7.04), 0.88, 2.36, 0.08, 0x354954);
            box(dx - 0.32, y + 1.03, z(7.13), 0.045, 0.27, 0.06, edge);
          }
          if (!back || bay % 2 === 0) {
            box(x, y + 0.54, z(8.91), 0.055, 1.06, 0.06, red);
          }
        }
      }
    }
    // Continuous lengths avoid a seam at every bay.
    for (const face of [-1, 1]) for (let f = 0; f < 4; f++) {
      box(cx, floor(f) + 1.07, face * 8.93, len, 0.061, 0.072, red);
      for (let k = 1; k < 6; k++) box(cx, floor(f) + k * 0.178, face * 8.91, len, 0.02, 0.022, 0x946a64);
    }
  }
  box(0, 12.04, 0, 14.6, 12.8, 14.0, plaster);
  box(0, 0.79, 0, 14.6, 1.58, 18.08, edge);

  // Nine shallow roof vaults, with raised white seams and a ventilation strip.
  box(0, 18.42, 0, 165.7, 0.2, 18.8, ivory);
  box(0, 18.82, 0, 163, 0.6, 14.2, shadow);
  for (const s of [-1, 1]) {
    box(s * 51.8, 19.14, 0, 60.4, 0.24, 15.4, stone);
    for (let j = 0; j < 13; j++) {
      box(s * (21.6 + j * 4.8), 18.8, 0, 0.24, 0.64, 15.1, ivory);
    }
  }
  for (let i = 0; i < 9; i++) {
    const cx = (i - 4) * 4.8;
    const shape = new THREE.Shape();
    shape.moveTo(-2.4, 0);
    shape.quadraticCurveTo(0, 1.0, 2.4, 0);
    shape.lineTo(2.4, -0.2);
    shape.quadraticCurveTo(0, 0.8, -2.4, -0.2);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {depth: 15.6, bevelEnabled: false, curveSegments: 14});
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({color: 0xdec4ac}));
    mesh.position.set(cx, 19.76, -7.8);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    box(cx - 2.4, 19.15, 0, 0.24, 1.24, 15.3, ivory);
  }
  box(21.6, 19.15, 0, 0.24, 1.24, 15.3, ivory);

  // Perforated screens are actual openings. Stagger the wide slots every row.
  function grille(cx, bottom, z, w, h, detailed) {
    const rows = detailed ? Math.round(h / 0.37) : 8, cols = detailed ? 16 : 10;
    const pitch = w / cols, rise = h / rows;
    box(cx, bottom + h * 0.5, z - 0.46, w, h, 0.15, 0x363e42);
    for (let row = 0; row < rows; row++) {
      const y = bottom + row * rise;
      box(cx, y, z, w, detailed ? 0.074 : 0.18, 0.236, shell);
      for (let i = 0; i <= cols; i++) {
        const x = cx - w / 2 + pitch * i;
        const shift = (row % 2 ? 1 : -1) * (i % 2 ? 1 : -1);
        box(x + shift * pitch * 0.12, y + rise / 2, z, detailed ? 0.081 : 0.17, rise, 0.228, ivory);
        if (detailed && i < cols && shift > 0) {
          box(x + pitch * 0.5, y + rise * 0.51, z, pitch * 0.76, 0.062, 0.221, shell);
        }
      }
    }
  }
  for (const side of [-1, 1]) {
    const x = side * 52;
    for (let f = 0; f < 4; f++) {
      grille(x, floor(f), 9.61, 4.3, 4.2, false);
      box(x, floor(f), 9.66, 4.7, 0.3, 0.42, ivory);
    }
    for (const dx of [-2.25, 2.25]) box(x + dx, 9.35, 8.63, 0.29, 18.7, 2.3, shell);
    box(x, 18.61, 8.57, 4.91, 0.25, 2.68, ivory);
    box(x, 0.79, 9.35, 4.4, 1.58, 0.61, stone);
  }
  for (let bay = -1; bay <= 1; bay++) {
    const x = bay * 4.8;
    // The canopy hides part of the lowest panel. The high slot above the
    // third lintel is visible below the stepped cornice.
    for (const [start, h] of [[6.42, 2.99], [9.91, 3.87], [14.29, 3.83], [18.61, .47]]) {
      grille(x, start, 10.26, 4.41, h, true);
    }
    for (const y of [9.65, 14.03, 18.36]) box(x, y, 10.26, 4.82, 0.54, 0.43, shell);
    // Rear of the passage.
    for (let f = 1; f <= 3; f++) {
      box(x, floor(f) + 2.08, -7.05, 4, 2.7, 0.2, metal);
      box(x, floor(f) + 2.08, -7.2, 3.84, 2.54, 0.11, 0x617f85, f === 2 ? cool : glass);
      box(x, floor(f) + 2.62, -7.3, 3.94, 0.075, 0.12, metal);
      for (let i = -1; i <= 1; i++) box(x + i, floor(f) + 2.08, -7.3, 0.09, 2.64, 0.12, metal);
      box(x, floor(f) - 0.14, -7.9, 4.8, 0.28, 2.47, shell);
      box(x, floor(f) + 1.03, -9, 4.8, 0.08, 0.08, red);
    }
  }
  for (const x of [-7.2, -2.4, 2.4, 7.2]) {
    box(x, 12.74, 10.25, 0.46, 13.78, 0.63, ivory);
    box(x, 12.14, -8.87, 0.19, 12.94, 0.19, shell);
    for (const z of [-8.65, -3.3, 2.53, 10.21]) {
      box(x, 3.59, z, 0.48, 4.0, 0.54, ivory);
      box(x, 1.69, z, 0.5, 0.18, 0.56, step);
    }
    box(x, 5.49, 0.84, 0.51, 0.42, 20, edge);
  }
  box(-7.2, 12.72, 8.6, 0.45, 13.9, 3.8, shell);
  box(10.62, 9.88, 8.54, 6.72, 19.6, 3.92, shell);
  box(0, 19.36, 9.58, 14.7, 0.63, 1.58, shell);
  box(3.26, 19.63, 8.7, 21.8, 0.31, 4.16, edge);
  box(3.26, 19.86, 8.7, 21.98, 0.21, 4.36, ivory);
  box(10.57, 15.0, 10.62, 4.05, 5.53, 0.25, edge);
  const badge = panel(10.57, 15.0, 10.76, 4, 5.48, painted(768, 1024, crest));
  // Raised brass lettering. The curved bevel picks up the moving sun.
  const letter = new THREE.Shape();
  letter.moveTo(.43, .20);
  letter.bezierCurveTo(.39, .76, -.42, .75, -.42, .06);
  letter.lineTo(-.42, -.06);
  letter.bezierCurveTo(-.42, -.75, .39, -.76, .43, -.20);
  letter.lineTo(.20, -.20);
  letter.bezierCurveTo(.19, -.47, -.18, -.47, -.18, -.07);
  letter.lineTo(-.18, .07);
  letter.bezierCurveTo(-.18, .47, .19, .47, .20, .20);
  letter.closePath();
  const one = new THREE.Shape();
  one.moveTo(.56,.4); one.lineTo(.84,.59); one.lineTo(1.03,.59);
  one.lineTo(1.03,-.59); one.lineTo(.79,-.59); one.lineTo(.79,.30);
  one.lineTo(.56,.16); one.closePath();
  const c1 = new THREE.MeshPhongMaterial({color: 0xc28b43, shininess: 35,
    specular: 0xffdf98, emissive: 0xb47937});
  const letters = new THREE.Mesh(new THREE.ExtrudeGeometry([letter,one],
    {depth: .14, bevelSize: .014, bevelThickness: .02, bevelSegments: 2}), c1);
  letters.position.set(11.4, 5.92, 10.52);
  letters.castShadow = letters.receiveShadow = true;
  group.add(letters);

  // Two flights of dark granite steps with a paved landing and planting beds.
  box(0, 5.84, 10.03, 17.55, 1.29, 5.26, shell);
  box(0, 6.5, 10.03, 17.74, 0.1, 5.42, edge);
  box(0, 5.54, -0.63, 14.6, 0.29, 16.1, stone);
  box(0, 1.58, 10.19, 15.15, 0.12, 2.66, edge);
  // Mottled stone, darker joints and softly reflected light from the portals.
  // The small pools under the ceiling lamps fade in after sunset.
  function pavement(interior) {
    const w = interior ? 14.6 : 25.68, d = interior ? 20.55 : 4.72;
    const z = interior ? 1.22 : 15.50;
    const map = painted(interior ? 768 : 1280, interior ? 1024 : 256, (ctx, W, H) => {
      ctx.fillStyle = '#827d78';
      ctx.fillRect(0, 0, W, H);
      const nx = interior ? 24 : 64, nz = interior ? 34 : 12;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const v = Math.floor((interior ? 199 : 173) + rnd() * (interior ? 14 : 21));
        ctx.fillStyle = 'rgb(' + (v + 4) + ',' + v + ',' + (v - 7) + ')';
        ctx.fillRect(i * W / nx, j * H / nz, W / nx - .5, H / nz - .5);
      }
      if (interior) {
        for (const u of [0.011, .335, .665, .989]) {
          ctx.fillStyle = '#635953';
          ctx.fillRect(W * u - 4, 0, 8, H);
          ctx.fillStyle = '#b6a682';
          ctx.fillRect(W * u - 1, 0, 2, H);
        }
        const ambient = ctx.createLinearGradient(0, 0, 0, H);
        ambient.addColorStop(0, 'rgba(23,34,44,.05)');
        ambient.addColorStop(.26, 'rgba(23,34,44,.46)');
        ambient.addColorStop(.53, 'rgba(23,34,44,.63)');
        ambient.addColorStop(.81, 'rgba(23,34,44,.48)');
        ambient.addColorStop(1, 'rgba(23,34,44,.09)');
        ctx.fillStyle = ambient;
        ctx.fillRect(0,0,W,H);
        for (const u of [0.011, .335, .665, .989]) for (const p of [-8.65,-3.3,2.53,10.21]) {
          const y = H * ((p - z) / d + .5);
          const ao = ctx.createRadialGradient(W*u, y, 4, W*u, y, 58);
          ao.addColorStop(0,'rgba(18,13,9,.80)');
          ao.addColorStop(1,'rgba(18,13,9,0)');
          ctx.fillStyle = ao;
          ctx.fillRect(W*u-60, y-60, 120, 120);
        }
      }
    });
    const glow = interior ? painted(384, 512, (ctx, W, H) => {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      for (const x of [-4.8, 0, 4.8]) for (const p of [-6,-1,4,9]) {
        const X = (x / w + .5) * W, Y = ((p - z)/d + .5) * H;
        const g = ctx.createRadialGradient(X, Y, 1, X, Y, 110);
        g.addColorStop(0, '#d7c99a'); g.addColorStop(.48, '#968567'); g.addColorStop(1, '#050402');
        ctx.fillStyle = g;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillRect(X - 110, Y - 110, 220, 220);
      }
    }) : null;
    const material = new THREE.MeshPhongMaterial({
      map, emissiveMap: glow, emissive: glow ? 0xffe5b3 : 0, specular: 0x433c35, shininess: 29
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, interior ? 1.66 : .923, z);
    if(interior)mesh.name='Sàn sảnh C1';
    mesh.receiveShadow = true;
    group.add(mesh);
    return material;
  }
  const hallFloor = pavement(true);
  pavement(false);
  // Suspended acoustic ceiling cassettes and recessed linear lights.
  for (let j = -11; j <= 11; j++) box(j * .6, 5.389, -.63, .016, .019, 16.08, 0x999990);
  for (let i = 0; i < 27; i++) box(0, 5.389, -8.45 + .6 * i, 14.51, .017, .016, 0x999990);
  for (const x of [-4.8, 0, 4.8]) {
    for (const z of [-6, -1, 4, 9]) {
      const y = z === 9 ? 5.15 : 5.36;
      box(x, y, z, 0.67, 0.13, 2.47, shadow);
      box(x, y - .069, z, .57, .03, 2.35, 0x545654);
      for (const dx of [-.15, .15]) box(x + dx, y - .10, z, .14, .042, 2.24, ivory, bulb);
      for (let k = -4; k <= 4; k++) box(x, y - .122, z + k * .25, .61, .028, .022, 0xc7c3b9);
    }
  }
  box(0, 0.458, 14.53, 26.4, 0.916, 6.7, stone);
  for (let i = 0; i < 6; i++) {
    const h = 0.154 * (i + 1);
    box(0, h / 2, 19.8 - i * 0.355, 25.6, h, 0.365, step);
    box(0, h - 0.018, 19.95 - i * 0.355, 25.62, 0.042, 0.086, shadow);
    for (let j = -8; j <= 8; j++) box(j * 1.46, h + .003, 19.8 - i * .355, .009, .007, .34, 0x27292a);
  }
  for (let i = 0; i < 5; i++) {
    const h = 0.922 + 0.147 * (i + 1);
    box(0, h / 2, 13.06 - i * 0.34, 15.86 - i * 0.36, h, 0.36, step);
    box(0, h - 0.017, 13.22 - i * 0.34, 15.89 - i * 0.36, 0.036, 0.071, shadow);
    for (let j = -4; j <= 4; j++) box(j * 1.55, h + .004, 13.06 - i * .34, .011, .009, .344, 0x27292a);
  }
  for (let i = 0; i < 10; i++) {
    const h = 1.6 - 0.16 * i;
    box(0, h / 2, -9.2 - i * 0.33, 14.6, h, 0.36, step);
  }
  const board = painted(1024, 464, ctx => {
    ctx.fillStyle = '#d6d2c6'; ctx.fillRect(0,0,1024,464);
    ctx.fillStyle = '#a71123'; ctx.fillRect(0,0,1024,80);
    ctx.font = 'bold 35px Arial'; ctx.fillStyle = '#fffefa';
    ctx.fillText('BẢNG THÔNG TIN', 34, 53);
    ctx.font = 'bold 21px Arial'; ctx.fillText('ĐẠI HỌC BÁCH KHOA HÀ NỘI', 660, 49);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(31 + i * 247, 117);
      ctx.rotate((rnd() - 0.5) * .045);
      ctx.fillStyle = '#fffffb'; ctx.fillRect(0,0,217,304);
      ctx.fillStyle = '#944439'; ctx.fillRect(96,10,24,7);
      ctx.fillStyle = '#32383c'; ctx.font = 'bold 15px Arial';
      ctx.fillText(['SINH VIÊN', 'ĐÀO TẠO', 'NGHIÊN CỨU', 'SỰ KIỆN'][i], 22, 45);
      for (let j = 0; j < 22; j++) {
        ctx.fillStyle = j % 5 === 0 ? '#57585c' : '#929191';
        ctx.fillRect(20, 63 + j * 10, 104 + rnd() * 72, j % 5 === 0 ? 5 : 3);
      }
      ctx.restore();
    }
  });
  const direction = painted(1024, 220, ctx => {
    ctx.fillStyle = '#982334'; ctx.fillRect(0,0,1024,220);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 62px Arial';
    ctx.fillText('↑   THƯ VIỆN TẠ QUANG BỬU', 36, 91, 945);
    ctx.font = '40px Arial'; ctx.fillText('Ta Quang Buu Library', 122, 163);
  });
  const infoPanels = [];
  for (const s of [-1, 1]) {
    box(s * 7.23, 1.82, -.7, .16, .38, 15.69, 0x413f3b);
    box(s * 7.23, 3.18, 6.22, .18, 1.65, 3.5, 0x504b3d);
    infoPanels.push(panel(s * 7.127, 3.18, 6.22, 3.36, 1.51, board, -s * Math.PI / 2));
    box(s * 4.8, 4.91, -2.94, 3.25, .71, .1, 0x64534b);
    for (const dx of [-1.47, 1.47]) box(s * 4.8 + dx, 5.26, -2.94, .044, .39, .044, metal);
    infoPanels.push(panel(s * 4.8, 4.91, -2.877, 3.19, .66, direction));
    for (const z of [-5, 3]) {
      box(s * 7.23, 3.32, z, 0.16, 3.42, 3.6, metal);
      for (const dz of [-1.28, -0.42, 0.42, 1.28]) {
        box(s * 7.12, 3.32, z + dz, 0.09, 3.18, 0.77, 0x334b55, glass);
      }
      box(s * 7.04, 4.29, z, 0.1, 0.09, 3.6, metal);
      for (const dz of [-0.18, 0.18]) box(s * 7.01, 2.84, z + dz, 0.09, 0.73, 0.06, stone);
    }
    box(s * 13.06, 0.61, 18.92, 0.56, 0.43, 2.62, step, flat, 0.39);
    box(s * 13.06, 0.54, 15.44, 0.56, 1.08, 4.84, step);
    // Timber benches on the two sides of the landing.
    for (const mid of [14.14, 16.31]) {
      for (let i = 0; i < 6; i++) {
        box(s * (11.99 + i * .092), 1.37, mid, .08, .071, 2.05, 0xb18252);
        box(s * (12.51 + i * .011), 1.47 + i * .083, mid, .071, .067, 2.05, 0xb48a5d);
      }
      for (const dz of [-.79, .79]) {
        box(s * 12.48, 1.42, mid + dz, .08, 1, .07, 0x292e30);
        box(s * 12, 1.14, mid + dz, .07, .44, .07, 0x292e30);
        box(s * 12.24, 1.32, mid + dz, .65, .08, .1, 0x292e30);
      }
    }
    box(s * 10.88, 0.97, 11.55, 5.8, 1.38, 3.07, stone);
    box(s * 10.88, 1.66, 11.55, 5.9, 0.13, 3.18, ivory);
    box(s * 10.88, 1.83, 11.55, 5.62, 0.24, 2.91, 0x536826);
    shrub(s * 10.5, 1.77, 11.94, 1.11);
    for (let n = 0; n < 70; n++) {
      box(s * (8.34 + rnd() * 5.09), 1.94, 10.94 + rnd() * 1.88, 0.53, 0.10 + 0.23 * rnd(), 0.56, [0x778f27, 0x8da633, 0x66862e][n % 3]);
    }
  }

  // National flag, fixed at the hoist and deformed in local space.
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.081, 6.17, 12), new THREE.MeshPhongMaterial({color: 0xb3bbc0}));
  pole.position.set(0, 23.03, 9.0);
  group.add(pole);
  const cloth = new THREE.PlaneGeometry(3.3, 2.2, 24, 8);
  cloth.translate(1.65, -1.1, 0);
  const flagMat = new THREE.MeshLambertMaterial({
    side: THREE.DoubleSide,
    map: painted(768, 512, (ctx, w, h) => {
      ctx.fillStyle = '#e70819';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffeb20';
      drawStar(ctx, w / 2, h / 2, 0.3 * h);
    }),
    emissive: 0x420101
  });
  const flag = new THREE.Mesh(cloth, flagMat);
  flag.position.set(0, 25.94, 9.0);
  flag.castShadow = true;
  group.add(flag);
  const pos = cloth.attributes.position, rest = pos.array.slice();
  for (const {geometry, material, list} of batches.values()) {
    const mesh = new THREE.InstancedMesh(geometry, material, list.length);
    const color = new THREE.Color();
    list.forEach(([matrix, tint], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color.set(tint));
    });
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  batches.clear();
  function update(t, night) {
    nightLevel.value = night;
    hallFloor.emissiveIntensity = .072 + .31 * night;
    for (const info of infoPanels) info.emissiveIntensity = .08 + .31 * night;
    warm.emissiveIntensity = 0.78 * night;
    cool.emissiveIntensity = 0.58 * night;
    bulb.emissiveIntensity = 0.43 + 1.25 * night;
    badge.emissiveIntensity = 0.15 + 0.63 * night;
    c1.emissiveIntensity = 0.26 + 0.77 * night;
    for (let i = 0; i < pos.count; i++) {
      const x = rest[3 * i], y = rest[3 * i + 1], u = x / 3.3;
      const phase = x * 2.84 - t * 4.1 + y * 0.64;
      pos.setXYZ(i, x - 0.18 * u * (1 + Math.cos(phase)),
        y + u * (0.1 * Math.sin(phase) - 0.26 + 0.14 * Math.sin(t * 1.33)),
        u * (0.33 * Math.sin(phase) + 0.09 * Math.sin(phase * 2.1) + 0.42 * Math.sin(t)));
    }
    pos.needsUpdate = true;
    cloth.computeVertexNormals();
  }
  update(0, 0);
  return {group, update, width, depth, height};
}
