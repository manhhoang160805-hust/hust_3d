import * as THREE from 'three';
import { c1Floor } from './levels.js';
import { eastRoads } from './dorm-data.js';
import { buildMatch } from './football.js';

// The local frame of each student faces +Z. All dimensions below are metres,
// before applying the individual height and build of the student.
const { PI, sin, cos, abs, min, max, atan2 } = Math;
const TAU = 2 * PI;
const clip = THREE.MathUtils.clamp;
const smooth = THREE.MathUtils.smoothstep;
const sides = [-1, 1];
const red = 0xc71328;
// Block numerals follow the curve of the upper back. Each stroke joins the
// existing instanced box batch so a pair of teams costs no extra materials.
const numberStrokes = [
  [0,.384,.094,.018],[.046,.344,.02,.084],[.046,.265,.02,.084],
  [0,.224,.094,.018],[-.046,.265,.02,.084],[-.046,.344,.02,.084],[0,.304,.094,.018]
];
const jersey = [[1,2],[0,1,2],[0,1,2,3,4,5,6],[0,1,2,3,5,6],[1,2,5,6]];

// Two scales of contact occlusion. A broad soft patch under the body remains
// visible in shade, and a tighter, darker footprint moves with each shoe.
function shadowGeometry() {
  const pos = [0, 0, 0], color = [1, 1, 1, .94], idx = [];
  const segments = 12;
  for (const [radius,opacity] of [[.33,.736],[.65,.216],[1,0]]) {
    const start = pos.length/3;
    for (let i = 0; i < segments; i++) {
      const theta = i * TAU / segments;
      pos.push(cos(theta)*radius, 0, sin(theta)*radius);
      color.push(1, 1, 1, opacity);
      const a = start + i, b = start + (i+1)%segments;
      if (start === 1) idx.push(0,b,a);
      else idx.push(a-segments,b,a, a-segments,b-segments,b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 4));
  geometry.setIndex(idx);
  return geometry;
}

// Horizontal sections are [height, half width, half depth, fore/aft offset,
// ambient occlusion]. Keep the UV seam down the back, away from the face.
function loft(profile, steps, shape, focus = 0) {
  const p = [], uv = [], color = [], indices = [];
  const stride = steps + 1, bottom = profile[0][0], top = profile.at(-1)[0];
  for (let i = 0; i < profile.length; ++i) {
    const [y, w, d, mid = 0, value = 1] = profile[i];
    for (let j = 0; j <= steps; ++j) {
      const angle = TAU * (j / steps - .5);
      const a = angle - focus * sin(angle);
      const v = (y - bottom) / (top - bottom);
      const point = {x: sin(a) * w, y, z: cos(a) * d + mid, shade: value};
      if (shape) shape(point, a, v, i);
      p.push(point.x, point.y, point.z);
      uv.push(.5 + a / TAU, v);
      color.push(point.shade, point.shade, point.shade);
      if (i && j) {
        const l = i * stride + j - 1, b = l - stride;
        indices.push(b, b + 1, l, l, b + 1, l + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  const normals = g.attributes.normal, n = new THREE.Vector3();
  for (let i = 0; i < profile.length; ++i) {
    const left = stride * i, right = left + steps;
    n.fromBufferAttribute(normals, left).add(new THREE.Vector3().fromBufferAttribute(normals, right)).normalize();
    normals.setXYZ(left, n.x, n.y, n.z);
    normals.setXYZ(right, n.x, n.y, n.z);
  }
  return g;
}

function painted(w, h, draw) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  let seed = 87543;
  draw(ctx, () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function faceGeometry(soft = false) {
  // The bridge, alae, eye sockets, lips, cheekbones and chin are continuous
  // with the skull. Concentrate vertices around the facial midline.
  const rows = [
    [-110, 1, 1, 46, .58], [-107, 19, 22, 43, .75], [-101, 29, 35, 35, .95],
    [-94, 39, 45, 28], [-85, 49, 55, 19], [-77, 55, 61, 14],
    [-70, 59, 67, 10], [-65, 62, 73, 6], [-62, 63, 75, 5], [-59, 64, 77, 4],
    [-53, 65, 80, 1], [-47, 66, 83, -2], [-42, 67, 84, -4], [-38, 68, 85, -5],
    [-35, 69, 86, -6], [-32, 70, 87, -7], [-26, 71, 88, -8], [-19, 72, 89, -9],
    [-10, 72, 90, -10], [-5, 72, 91, -11], [0, 72, 92, -12], [6, 73, 92, -12],
    [13, 74, 93, -12], [23, 74, 92, -12], [35, 73, 90, -12],
    [51, 70, 85, -12], [66, 64, 76, -11], [82, 53, 62, -12],
    [93, 41, 46, -12], [101, 25, 31, -11], [105, .5, 1, -11]
  ].map(([y,w,d,z,ao]) => [y/1000,w/1000,d/1000,z/1000,ao]);
  const gaussian = (x, y) => Math.exp(-x*x - y*y);
  return loft(rows, 50, (point, a) => {
    if (abs(a) > 1.49) return;
    const x = abs(point.x) * 1000, y = point.y * 1000;
    point.x *= 1+(soft ? -.046 : .093)*gaussian(0,(y+74)/28);
    point.shade *= 1-.088*gaussian((x-32)/18,y/8)-.09*gaussian((x-11)/6,(y+39)/4);
    point.z += .001 * (
      13 * gaussian(x/8, (y+18)/24) + (soft?12:16) * gaussian(x/10, (y+33)/8) +
      7 * gaussian((x-11)/5, (y+36)/6) - 2 * gaussian((x-29)/16,y/10) +
      3 * gaussian((x-37)/16,(y+19)/12) + 2.5 * gaussian((x-29)/23,(y-11)/7) +
      1.1 * gaussian(x/20,(y+61)/5) + 1.6 * gaussian(x/18,(y+67)/4) +
      3.5 * gaussian(x/16,(y+93)/8));
  }, .67);
}

function portrait(shut,soft) {
  // Coordinates are expressed in millimetres at the surface of the head.
  return painted(1024, 512, (g, random) => {
    g.fillStyle = '#f4bf9c'; g.fillRect(0,0,1024,512);
    g.setTransform(1024 / (TAU * 74), 0, 0, 512 / 215, 512, 105 * 512 / 215);
    function oval(x,y,w,h,c) {
      g.fillStyle = c; g.beginPath(); g.ellipse(x,y,w,h,0,0,TAU); g.fill();
    }
    function blend(x,y,w,h,c) {
      g.save(); g.translate(x,y); g.scale(w,h);
      const gradient = g.createRadialGradient(0,0,0,0,0,1);
      gradient.addColorStop(0,c); gradient.addColorStop(1,'rgba(155,58,40,0)');
      oval(0,0,1,1,gradient); g.restore();
    }
    for (const s of sides) {
      g.save(); g.scale(s,1);
      blend(48,25,33,20,soft?'#c4483957':'#b8463430');
      blend(32,0,28,19,'#5c2c2668');
      blend(43,10,19,5,'#ffefd532');
      blend(24,9,13,4,'#b5605128');
      blend(56,-40,44,19,'#a44f3c31');
      blend(42,70,14,21,'#b75b4126');
      blend(11,37,10,7,'#8b453c9c');
      oval(8.5,38.5,3.2,1.5,'#6a362d');
      g.beginPath(); g.moveTo(15,-11);
      g.quadraticCurveTo(35,soft?-23:-19,53,-11);
      g.quadraticCurveTo(38,-16,16,-7);
      g.fillStyle = soft?'#3e241fa8':'#36251bde'; g.fill();
      g.lineWidth = .44;
      for (let i = 0; i < 85; ++i) {
        const x = 15 + random()*36;
        const y = -8 - sin((x-13)/40*PI)*4.4 - random()*3;
        g.beginPath(); g.moveTo(x,y);
        g.lineTo(x+2+random()*2,y-(1-x/32)*5);
        g.strokeStyle = '#291c1b8a'; g.stroke();
      }
      g.beginPath(); g.moveTo(17,1.8);
      const lid = shut ? 5 : soft ? -8.8 : -7.6;
      g.quadraticCurveTo(30,lid,47,-2.5);
      if (!shut) {
        g.quadraticCurveTo(34,7.7,17,1.8);
        g.fillStyle = '#f6e8d9'; g.fill();
        g.save(); g.clip();
        oval(31,.3,6,6,'#28191a');
        oval(31,.3,4.7,4.7,soft?'#593226':'#40281c');
        oval(31,.3,3.5,3.5,'#181416');
        oval(31-s*2,-1.8,1.2,1.2,'#fff5d6');
        g.restore();
        g.beginPath(); g.moveTo(17,1.8); g.quadraticCurveTo(30,lid,47,-2.5);
      }
      g.strokeStyle = '#2c1a1a'; g.lineWidth = 1.55; g.stroke();
      g.beginPath(); g.moveTo(20,-2); g.quadraticCurveTo(34,-11,47,-4);
      g.strokeStyle = '#995f51'; g.lineWidth = .85; g.stroke();
      if (!shut) {
        g.strokeStyle = '#452122b0'; g.lineWidth = .4;
        for(let i=0;i<11;i++){
          const u=.45+.05*i,x=17+26*u+4*u*u;
          const y=1.8*(1-u)**2+2*u*(1-u)*lid-2.5*u*u;
          g.beginPath();g.moveTo(x,y);g.lineTo(x+u*2.3,y-.5-random()*1.7);g.stroke();
        }
      }
      g.restore();
    }
    blend(0,65,30,15,'#c3625b85');
    g.beginPath(); g.moveTo(-23,60);
    g.quadraticCurveTo(-14,60,-6,56); g.lineTo(0,58); g.lineTo(6,56);
    g.quadraticCurveTo(14,60,23,60);
    g.quadraticCurveTo(0,soft?81:77,-23,60); g.fillStyle = soft?'#b45b55':'#c17a67'; g.fill();
    g.beginPath(); g.moveTo(-23,60); g.quadraticCurveTo(0,65,23,60);
    g.strokeStyle = '#793c35'; g.lineWidth = 1.5; g.stroke();
    blend(0,67,13,2,'#ffa297aa');
    blend(0,26,6,12,'#ffdcc75d');
    blend(0,44,7,6,'#85492c47');
    blend(0,76,17,3,'#a345352a');
    for (let i = 0; i < 2200; i++) oval(random()*170-85,random()*140-45,.25,.25,'#8e332f29');
  });
}

function hairstyle(long, part = 1) {
  const rows = Array.from({length: 13}, (_, i) => [i/12,1,1]);
  function hairline(a) {
    const side = abs(a), nape = smooth(side,1.13,2.35);
    const fringe = long ? .05 + .014*cos(a*3.7) + .006*sin(4*a) :
      part > 0 ? .038 - .011*sin(4*a+.4) - .006*cos(a*5) : .057 + .008*sin(4*a-.5);
    return fringe * (1-smooth(side,.61,1.27))
      - .016*smooth(side,.85,1.2) - nape*.052 + .002*sin(23*a) + .003*sin(7*a);
  }
  return loft(rows, 78, (p, a, u) => {
    const phi = Math.asin(clip(hairline(a)/.117,-.96,.96));
    const latitude = phi + (PI*.5 - phi) * u;
    const lift = sin(PI * u);
    const lock = sin(a*20 + u*4) + sin(a*35+u*8)*.45;
    const linePart = Math.exp(-((a-.32*part+u*.2)**2)/.004);
    const r = cos(latitude) * (1 + .009*lock + .066*lift-.036*linePart);
    p.x = .0802 * r * sin(a) + .007*lift*part;
    p.y = .117 * sin(latitude) + .0015*lock*(1-u) + .005*lift + (part<0 ? .007*u : 0);
    p.z = .105*r*cos(a) - .012 + .007*lift;
    if (u === 0) { p.x *= .87; p.z = (p.z+.012)*.74-.012; }
    else if (u < .25) {
      const amount = (1-4*u)**2;
      p.y -= amount*.018*(.62+.38*cos(19*a));
      p.x += .009*part*amount*cos(a);
      p.z += .005*amount*cos(a);
    }
    p.shade = .57 + lift*.49 + .094*lock - .12*linePart;
  });
}

function hairTexture() {
  return painted(512,256,(g,rng) => {
    g.fillStyle = '#aeaaa9'; g.fillRect(0,0,512,256);
    for (let i=0; i<1700; i++) {
      const x = rng()*576-32;
      g.beginPath(); g.moveTo(x-11,260);
      g.bezierCurveTo(x-12,167,x+25,97,x+17,-4);
      g.lineWidth = .45+rng()*2;
      g.strokeStyle = rng()>.5 ? '#ffffff36' : '#20171349';
      g.stroke();
    }
  });
}

function clothTexture(uniform) {
  return painted(768,384,(g,rng) => {
    const base = uniform ? '#ba1028' : '#f6f6f5';
    g.fillStyle = base; g.fillRect(0,0,768,384);
    if (uniform) {
      g.fillStyle = '#fff8eb'; g.font = '900 33px Arial';
      g.textAlign = 'center';
      g.fillText('HUST',384,123);
      for (const x of [0,768]) {
        g.font = '900 38px Arial'; g.fillText('HUST',x,113);
        g.font = 'bold 10px Arial'; g.fillText('BÁCH KHOA HÀ NỘI',x,130);
      }
    }
    for (let i=0;i<55000;i++) {
      g.fillStyle = rng()<.5 ? '#1b151110' : '#fffafa0f';
      g.fillRect(rng()*768,rng()*384,1,2);
    }
    for (const j of [72,96,237,293,318,332,353]) {
      const x = rng()*500+120;
      for (let k=0;k<2;k++) {
        g.beginPath(); g.moveTo(x-140,j+3*k);
        g.quadraticCurveTo(x+38,j-32+3*k,x+107,j+3*k);
        g.strokeStyle = k ? '#ffffff0c' : '#58200c12'; g.lineWidth = 3; g.stroke();
      }
    }
    g.fillStyle = '#1c171020'; g.fillRect(0,369,768,2);
  });
}

function fabricFold(p,a,v) {
  const wrinkle = cos(14*a + 5*v) + .56 * sin(22*a - 8*v);
  const pull = sin(18*v + 3*a);
  p.z += cos(a)*(.003*wrinkle + .0028*pull);
  p.x += sin(a)*(.003*wrinkle + .0028*pull);
  p.shade *= .946 + .046*wrinkle + .028*pull;
}

function shoulderBagStrap(tag=false) {
  // Model the strap around the shoulder instead of leaving floating boxes.
  const strip = tag ? [[.244,0,.152],[.293,.016,.151],[.35,.031,.148],
    [.404,.048,.14],[.453,.063,.122],[.49,.072,.1],[.513,.075,.073],
    [.533,.073,.041],[.54,.069,.014],[.539,.066,-.034],[.504,.065,-.063]]
    : [[.155,.158,-.035],[.201,.162,.048],[.231,.155,.096],[.326,.137,.124],
    [.414,.124,.124],[.479,.12,.1],[.510,.115,.064],
    [.535,.11,.01],[.526,.109,-.054],[.466,.112,-.116]];
  const half = tag ? .006 : .019;
  const xyz = [], idx = [];
  for (let i = 0; i < strip.length; ++i) {
    const [y,x,z] = strip[i];
    xyz.push(x-half,y,z,x+half,y,z);
    if (i) {
      const k = i*2;
      idx.push(k-2,k-1,k, k,k-1,k+1);
    }
  }
  const n = xyz.length / 3;
  for (let i = 0; i < n; ++i) xyz.push(-xyz[3*i],xyz[3*i+1],xyz[3*i+2]);
  const count = idx.length;
  for (let i = 0; i < count; i += 3) idx.push(idx[i]+n,idx[i+2]+n,idx[i+1]+n);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function tailoring(batch) {
  const cloth = new THREE.MeshLambertMaterial({map:clothTexture(false), vertexColors:true});
  const cotton = new THREE.MeshLambertMaterial({map:clothTexture(true), vertexColors:true});
  const hair = new THREE.MeshPhongMaterial({map:hairTexture(), vertexColors:true, shininess:14, specular:0x191717});
  const dermis = new THREE.MeshPhongMaterial({vertexColors:true, shininess:17, specular:0x120b07});
  const skinMesh = (profile, n=12) => batch(loft(profile,n), 2, dermis);
  const seam = (profile, n=14) => batch(loft(profile,n,fabricFold), 2, cloth);
  const shape = (profile, n=14) => batch(loft(profile,n), 2, cloth);
  const face = [false,true].flatMap(soft => {
    const skull=faceGeometry(soft);
    return [false,true].map(shut => batch(skull,1,
      new THREE.MeshPhongMaterial({vertexColors:true,map:portrait(shut,soft),shininess:19,specular:0x160e09})));
  });
  // Keep warm diffuse bounce on the skin under blue skylight. Scaling the
  // ambient term lets the fill fall naturally as the campus gets dark.
  for (const material of [dermis, ...face.map(mesh=>mesh.material)]) {
    material.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', `
        #include <lights_fragment_end>
        reflectedLight.indirectDiffuse *= vec3(1.21, 1.17, 1.145);
      `);
    };
  }
  const shortCut = batch(hairstyle(false),1,hair);
  const swept = batch(hairstyle(false,-1),1,hair);
  const longCut = batch(hairstyle(true),1,hair);
  const locks = batch(loft([
    [-.305,.01,.007,-.071,.53],[-.267,.059,.028,-.075,.72],
    [-.218,.090,.054,-.084],[-.159,.102,.06,-.074],[-.097,.095,.06,-.061],
    [-.045,.084,.07,-.055],[.011,.079,.078,-.042],[.06,.058,.065,-.038],
    [.105,.008,.008,-.02]
  ],24,(p,a,u) => {
    p.x += .0038*sin(a*13+u*8);
    p.y += .018 * (1-u)*sin(6*a);
    p.z -= .035*max(0,cos(a))*sin(u*PI);
  }),1,hair);
  const tail = batch(loft([[-.308,.009,.006,-.134,.47],[-.247,.029,.02,-.159],
    [-.16,.037,.028,-.174],[-.065,.036,.037,-.162],
    [.008,.042,.041,-.143],[.04,.024,.021,-.114],[.049,.005,.007,-.102]],
    18,(p,a,u)=>{ p.z+=.003*sin(14*a+u*5); p.x+=.006*sin(5*u); }),1,hair);
  const neck = skinMesh([[.49,.078,.069,-.006,.67],[.532,.07,.061,-.005,.9],
    [.56,.061,.053,-.004],[.602,.052,.05,.005,.89],[.645,.056,.055,.006,.74],
    [.667,.056,.064,.009,.55]],16);
  const shirtShape = loft([
    [.016,.135,.097,.002,.51],[.029,.179,.115,.002,.7],[.037,.18,.116,.002],
    [.045,.179,.115,.002,.9],[.056,.181,.117,.003],[.077,.175,.116,.004],
    [.099,.177,.118,.006,.82],[.122,.171,.116,.005],[.146,.173,.117,.005],
    [.171,.164,.114,.004,.87],[.199,.165,.115,.005],[.242,.167,.119,.005],
    [.278,.176,.126,.003],[.348,.183,.13,.003],[.383,.184,.127,.002],
    [.417,.19,.119,0],[.455,.197,.102,-.003],[.478,.186,.092,-.006],
    [.495,.16,.084,-.007],[.514,.122,.079,-.006],[.532,.087,.072,-.005,.86],
    [.539,.075,.067,-.004,.66],[.542,.052,.05,-.003,.45]
  ],30,(p,a,v)=>{
    fabricFold(p,a,v);
    const side=sin(a), waist=sin(v*PI);
    const hem = (1-v)**5;
    p.x *= 1+.102*abs(cos(a))*waist+.054*hem;
    p.z *= 1+.098*abs(side)+.169*hem;
    p.y += .01*sin(a*3+2*v)*(1-v) + .006*waist*sin(7*a + 18*v)
      - .022*max(cos(a),0)*smooth(v,.84,1) - .023*(1-v)**3;
  });
  const shirt = batch(shirtShape,1,cloth);
  const uniform = batch(shirtShape,1,cotton);
  const collar = batch(loft([
    [.521,.078,.075,-.004,.88],[.526,.081,.075,-.004],
    [.539,.075,.071,-.004],[.542,.067,.063,-.004,.75],[.542,.052,.047,-.003,.43]
  ],28,(p,a)=>{p.y-=.024*max(0,cos(a));}),1,cloth);
  const sleeve = seam([[-.172,.043,.046,0,.35],[-.171,.067,.071,0,.59],[-.166,.074,.082],[-.159,.075,.081,0,.83],
    [-.152,.075,.083],[-.098,.077,.084],[-.039,.079,.091],[-.007,.076,.089],
    [.017,.068,.075],[.034,.056,.062],[.049,.028,.039],[.052,.004,.006]],18);
  const jacketArm = seam([[-.346,.001,.001],[-.334,.035,.041],[-.314,.053,.057],
    [-.291,.054,.062],[-.269,.057,.06,0,.81],[-.258,.058,.066],[-.231,.056,.066],
    [-.205,.062,.074],[-.171,.063,.073],[-.123,.069,.078],[-.07,.075,.082],
    [-.024,.078,.087],[.013,.073,.074],[.037,.051,.057],[.056,.008,.009]],16);
  const jacketCuff = seam([[-.245,.038,.044,0,.78],[-.223,.048,.052],[-.208,.048,.054],
    [-.186,.054,.061],[-.163,.051,.056,.001,.83],[-.148,.058,.063],[-.11,.057,.063,.001],
    [-.071,.06,.066],[-.04,.058,.062],[-.012,.059,.065],[.021,.053,.055],[.047,.017,.019]],14);
  const bicep = skinMesh([[-.328,.014,.012],[-.317,.03,.033],[-.298,.038,.039,-.004],
    [-.271,.041,.045,-.001],[-.24,.043,.048,.003],[-.188,.055,.057,.007],
    [-.152,.057,.06,.003,.83],[-.094,.056,.057,.002,.48]]);
  const forearm = skinMesh([[-.268,.027,.032,0,.91],[-.248,.029,.034],
    [-.215,.029,.035],[-.164,.033,.039],[-.102,.041,.046,.002],[-.061,.046,.049,.003],
    [-.017,.041,.043],[.014,.036,.04],[.024,.022,.022]]);
  const hand = skinMesh([[-.349,.011,.028,0,.82],[-.333,.019,.036],
    [-.313,.021,.042],[-.286,.023,.043,.003],[-.259,.022,.034],[-.244,.027,.032]]);
  const hips = shape([[-.064,.062,.047,-.023,.66],[-.032,.126,.089,-.021,.81],
    [-.006,.164,.112,-.016],[.048,.165,.113,-.007,.72],[.098,.15,.101,-.005,.44]]);
  const thigh = seam([[-.492,.001,.001],[-.482,.031,.036],[-.464,.055,.059],[-.441,.062,.069,.004],
    [-.419,.065,.075,.004,.83],[-.391,.063,.074,.002],[-.35,.067,.076,.002],
    [-.31,.067,.077,.003],[-.26,.073,.083,.006],[-.18,.078,.092,.009],
    [-.12,.084,.099,.005],[-.082,.086,.101,-.004],[-.031,.09,.107,-.01,.85],
    [.016,.086,.106,-.015,.72],[.064,.061,.077,-.014,.52]],16);
  const shin = seam([[-.427,.049,.058,0,.53],[-.421,.057,.062],[-.406,.056,.06,0,.87],
    [-.394,.059,.064,0,.8],[-.375,.054,.063],[-.351,.055,.065,-.002,.82],
    [-.329,.053,.06,-.002],[-.271,.054,.061,-.005],[-.18,.06,.072,-.008],
    [-.119,.064,.078,-.009],[-.088,.063,.074,-.005],[-.047,.062,.069,-.004,.86],
    [-.025,.063,.075],[.001,.064,.072],[.031,.055,.059],[.048,.039,.045],[.061,.001,.001]],16);
  const toe = shape([[-.071,.052,.123,.052,.69],[-.062,.055,.129,.052],[-.051,.055,.129,.052],
    [-.04,.053,.121,.048],[-.03,.049,.103,.034],[-.009,.046,.082,.02],
    [.019,.043,.066,.009],[.035,.038,.049,-.009,.76]],18);
  const sole = shape([[-.092,.049,.122,.053,.51],[-.089,.055,.128,.054,.83],
    [-.083,.057,.133,.052],[-.063,.058,.134,.052],[-.059,.055,.129,.052,.77]],18);
  const webbing = new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
  const strap = batch(shoulderBagStrap(),1,webbing);
  const ribbon = batch(shoulderBagStrap(true),1,webbing);
  const bag = batch(loft([[.05,.061,.032,-.168,.5],[.063,.129,.076,-.177],
    [.084,.149,.09,-.173],[.225,.161,.102,-.164],[.376,.152,.093,-.163],
    [.436,.14,.091,-.155],[.486,.099,.065,-.149],[.502,.054,.043,-.138],[.505,.002,.003,-.137]],
    18,(p,a)=>{p.x*=1+.32*abs(cos(a));p.z-=.028*abs(sin(a))*max(0,-cos(a));}),1,cloth);
  return { face, shortCut, longCut, swept, tail, locks, neck, shirt, uniform, collar, sleeve, ribbon,
    bicep, forearm, hand, jacketArm, jacketCuff, hips, thigh, shin, toe, sole, strap, bag };
}

function studySurface(laptop) {
  // Small procedural desk textures. +Z is the far edge of the notebook.
  return painted(512,320,(g,rng)=>{
    if (laptop) {
      g.fillStyle='#252d3f'; g.fillRect(0,0,512,320);
      g.fillStyle='#303c52'; g.fillRect(0,0,512,22); g.fillRect(0,22,93,298);
      g.fillStyle='#8ca2af'; g.fillRect(18,8,53,5);
      for(let i=0;i<12;i++) {
        g.fillStyle=i===3?'#78accf':'#556d8a';g.fillRect(11,38+12*i,30+rng()*32,5);
      }
      const ink=['#8bbaed','#91c387','#dacaa4','#c292bb','#c8ced4'];
      for(let i=0;i<22;i++) {
        let x=126+Math.floor(4*rng())*11;
        g.fillStyle='#697592'; g.fillRect(102,39+12*i,9,4);
        for(let j=0;j<6&&x<424;j++) {
          const w=11+rng()*45;
          g.fillStyle=ink[Math.floor(rng()*ink.length)];g.fillRect(x,39+12*i,w,5);
          x+=w+6;
        }
      }
      return;
    }
    g.fillStyle='#f9f3e6';g.fillRect(0,0,512,320);
    for(const x of [0,256]) {
      g.fillStyle='#ced8dd';
      for(let i=0;i<15;i++)g.fillRect(x+18,44+i*18,220,1.5);
      g.fillStyle='#485f86'; g.fillRect(x+25,21,56,5);
      let n=x?6:12;
      for(let j=0;j<n;j++) {
        let u=24;
        while(u<201) {
          const w=9+rng()*25;
          g.beginPath();g.moveTo(x+u,41+j*18);
          for(let i=0;i<w;i+=2)g.lineTo(u+x+i,42+j*18-rng()*8);
          g.lineWidth=1.3;g.strokeStyle='#304878';g.stroke();
          u+=w+4;
        }
      }
    }
    g.fillStyle='#ae9c89';g.fillRect(254,0,4,320);
    for(let i=0;i<10;i++)g.fillRect(246,12+i*32,20,4);
  });
}

// A small pool of transforms is shared between all rigs. Local axes stay
// independent at the shoulders, elbows, hips, knees, neck and ankles.
// A continuous V-shaped stole follows the chest over both shoulders and
// widens across the back of the robe. Its gold braid shares the same UVs.
function stoleGeometry() {
  const vertices=[],colors=[],indices=[];
  const profile=[
    [.268,0,.162,.021],[.293,.015,.161,.035],[.399,.076,.148,.043],
    [.465,.105,.106,.046],[.513,.12,.059,.052],[.538,.12,.004,.049],
    [.515,.12,-.053,.055],[.46,.111,-.109,.071],[.39,.08,-.138,.087],
    [.311,.02,-.146,.045],[.283,0,-.148,.009]
  ];
  for(const s of sides) {
    for(let i=0;i<profile.length;i++) {
      const [y,x,z,w]=profile[i], k=vertices.length/3;
      for(const f of [-1,-.82,-.82,1]){
        vertices.push(s*(x+w*f),y,z);
      }
      colors.push(1,.72,.23,1,.72,.23,.55,.005,.026,.55,.005,.026);
      if(i)for(const j of [k,k+2])indices.push(j-4,j-3,j,j-3,j+1,j);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function makeRig(group, count, studyCount, graduateCount) {
  const fabric = new THREE.MeshLambertMaterial();
  const batches = [], colors = new Map();
  const euler = new THREE.Euler(), scale = new THREE.Vector3();
  const piece = new THREE.Matrix4();
  let fixture = 0;
  function batch(geometry, capacity, material = fabric, cast = true, baseCount=count) {
    const slots = max(1, baseCount) * capacity;
    const lit = material.isMeshLambertMaterial || material.isMeshPhongMaterial || false;
    if (lit) {
      // Distinct instance lists can reuse the same vertex and index buffers.
      // The single-byte lighting class belongs to this list, not its shape.
      const shape = new THREE.BufferGeometry();
      shape.index = geometry.index;
      for (const [key, attr] of Object.entries(geometry.attributes)) shape.setAttribute(key,attr);
      shape.setAttribute('roomLight',new THREE.InstancedBufferAttribute(new Uint8Array(slots),1)
        .setUsage(THREE.DynamicDrawUsage));
      geometry = shape;
    }
    const mesh = new THREE.InstancedMesh(geometry, material, slots);
    mesh.frustumCulled = false; // Individual students are culled before packing.
    mesh.castShadow = cast;
    mesh.receiveShadow = lit;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(mesh);
    batches.push(mesh);
    return mesh;
  }
  const softPatch = shadowGeometry();
  function contact(capacity,opacity) {
    return batch(softPatch, capacity, new THREE.MeshBasicMaterial({
      vertexColors:true, transparent:true, depthWrite:false, opacity,
      polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1
    }),false);
  }
  const underBody = contact(1,.568), underFoot = contact(2,.857);
  const form = tailoring(batch);
  // At the closest LOD both hands use 16 simple finger sections, plus
  // at most four ear details. Rounded parts also include keeper gloves.
  const rounded = batch(new THREE.SphereGeometry(1, 10, 7), 12);
  const simple = batch(new THREE.SphereGeometry(1, 6, 4), 22);
  const box = batch(new THREE.BoxGeometry(), 44);
  const limb = batch(new THREE.CylinderGeometry(1, .77, 1, 8), 20);
  const torso = batch(new THREE.LatheGeometry([
    [ .157, -.026 ], [ .175, -.018 ], [ .166, .021 ], [ .155, .097 ],
    [ .184, .282 ], [ .176, .370 ], [ .151, .408 ], [ .069, .446 ], [0, .447]
  ].map(([x, y]) => new THREE.Vector2(x, y)), 12), 1);
  const coarse = batch(new THREE.CylinderGeometry(1, .83, 1, 5), 15);
  const robe = batch(loft([
    [-.533,.297,.245,.014,.65],[-.508,.295,.248,.014],[-.156,.243,.182,.005],
    [-.005,.206,.151,.002],[.214,.194,.136],[.379,.205,.137],[.463,.221,.108],
    [.505,.17,.083],[.528,.091,.052],[.536,.057,.048]
  ],24,(p,a,v)=>{
    const fold=1+.046*(1-v)*sin(10*a+v);
    p.z*=fold;p.x*=fold;p.shade*=.87+.1*sin(10*a+v-.8);
  }),1,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),true,graduateCount);
  const stole=batch(stoleGeometry(),1,
    new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),true,graduateCount);
  const desk = studyCount && batch(new THREE.BoxGeometry(), 5, fabric, true, studyCount);
  const page = studyCount && batch(new THREE.PlaneGeometry(),1,
    new THREE.MeshLambertMaterial({map:studySurface(false)}),false,studyCount);
  const display = studyCount && batch(new THREE.PlaneGeometry(),1,
    new THREE.MeshBasicMaterial({map:studySurface(true)}),false,studyCount);
  const keys = studyCount && batch(new THREE.PlaneGeometry(),1,new THREE.MeshLambertMaterial({
    map:painted(512,192,g=>{
      g.fillStyle='#171a20'; g.fillRect(0,0,512,192);
      for(let j=0;j<5;j++)for(let i=0;i<14;i++) {
        if(j===4 && i>3 && i<10) continue;
        const wide=j===4 && i===3;
        g.fillStyle='#474c55';g.fillRect(6+i*36,5+j*37,wide?248:32,32);
        g.fillStyle='#bac4cd';g.fillRect(17+i*36,15+j*37,7,4);
      }
    })
  }),false,studyCount);
  function pose(out, parent, x, y, z, rx = 0, ry = 0, rz = 0) {
    out.makeRotationFromEuler(euler.set(rx, ry, rz, 'YXZ'));
    out.setPosition(x, y, z);
    if (parent) out.premultiply(parent);
    return out;
  }
  function put(mesh, parent, color, x, y, z, w, h, d, rx, ry, rz) {
    const index = mesh.count++;
    if (!rx && !ry && !rz) {
      // Most pieces inherit their bone's orientation. Scale its basis
      // directly and transform just the local origin into the packed slot.
      const a=parent.elements,b=mesh.instanceMatrix.array,i=index*16;
      b[i]=a[0]*w;b[i+1]=a[1]*w;b[i+2]=a[2]*w;b[i+3]=0;
      b[i+4]=a[4]*h;b[i+5]=a[5]*h;b[i+6]=a[6]*h;b[i+7]=0;
      b[i+8]=a[8]*d;b[i+9]=a[9]*d;b[i+10]=a[10]*d;b[i+11]=0;
      b[i+12]=a[0]*x+a[4]*y+a[8]*z+a[12];
      b[i+13]=a[1]*x+a[5]*y+a[9]*z+a[13];
      b[i+14]=a[2]*x+a[6]*y+a[10]*z+a[14];b[i+15]=1;
    } else {
      pose(piece, parent, x, y, z, rx, ry, rz).scale(scale.set(w, h, d));
      mesh.setMatrixAt(index, piece);
    }
    const lighting = mesh.geometry.attributes.roomLight;
    if (lighting) lighting.array[index] = fixture;
    let tint=colors.get(color);
    if (!tint) colors.set(color,tint=new THREE.Color(color));
    mesh.setColorAt(index,tint);
  }
  const [root, chest, head, upper, lower, foot, hand, furniture, screen, local, wrist, pen] =
    Array.from({ length: 12 }, () => new THREE.Matrix4());
  const [shoulder, elbowPos, wristPos, span, pole, axis, downAxis] =
    Array.from({length:7},()=>new THREE.Vector3());
  const swivel = new THREE.Quaternion();
  downAxis.set(0,-1,0);
  function alignArm(out, start, end) {
    axis.subVectors(end,start).normalize();
    swivel.setFromUnitVectors(downAxis,axis);
    out.makeRotationFromQuaternion(swivel).setPosition(start).premultiply(root);
  }
  function deskItems(a) {
    if (a.laptop) {
      put(desk, furniture, 0x92989f,0,.767,.471,.319,.014,.218);
      put(keys,furniture,0xffffff,0,.776,.488,.285,.11,1,-PI*.5,PI);
      put(desk, furniture, 0x707780,0,.775,.39,.099,.003,.049);
      pose(screen, furniture,0,.781,.568,.126);
      put(desk,screen,0x32353b,0,.1,0,.322,.198,.011);
      put(desk,screen,0x595c63,0,.1,.005,.315,.191,.003);
      put(display,screen,0xffffff,0,.102,-.006,.304,.18,1,0,PI);
    } else {
      put(desk,furniture,0x414d66,0,.764,.471,.338,.008,.221);
      put(desk,furniture,0xf4e9db,0,.77,.471,.332,.006,.216);
      put(page,furniture,0xffffff,0,.774,.471,.332,.216,1,-PI*.5,PI);
    }
  }
  function solveElbow(a,s) {
    shoulder.set(.171*s*a.build,.435,0).applyMatrix4(local);
    span.subVectors(wristPos,shoulder);
    const d=span.length();
    span.normalize();
    pole.set(s*.52,-1,-.31);
    pole.addScaledVector(span,-span.dot(pole)).normalize();
    const along = (.296**2-.253**2+d*d)/(2*d);
    const bend = Math.sqrt(max(0,.296**2-along*along));
    elbowPos.copy(shoulder).addScaledVector(span,along).addScaledVector(pole,bend);
    alignArm(upper,shoulder,elbowPos);
    alignArm(lower,elbowPos,wristPos);
  }
  function seatedArm(a,s,time,rest,writing) {
    // Solve shoulder -> elbow -> wrist in the chair frame. Independent hand
    // targets keep the stylus tip and the typing fingers at table height.
    const typing = a.laptop, studying = a.study, writingHand = studying && !typing && s === -1;
    const stroke = writing*(.019*sin(time*3.15)+.004*sin(time*16));
    const tap = typing ? .0045*sin(20*time+2*s) : 0;
    const z = studying ? (typing ? .352+.014*sin(time*2.4+s) : writingHand ? .37+.005*sin(17*time) : .358) : .253+.022*rest*s;
    const x = studying ? (typing ? .089*s+.01*sin(time*1.6) : writingHand ? -.097+stroke : .135) : .112*s;
    const height = studying ? a.deskHeight+(typing ? .048+tap : writingHand ? .066+.009*(1-writing) : .039) : a.seatHeight+.192*a.size;
    wristPos.set(x,height,z).multiplyScalar(1/a.size);
    solveElbow(a,s);
    pose(wrist, root, wristPos.x, wristPos.y, wristPos.z,
      -PI*.5 + (writingHand ? .225 : .039), -s * (studying ? .174 : .39));
    // The original hand mesh starts 25 cm below the elbow pivot.
    pose(hand,wrist,0,.252,0,0,(writingHand ? .67 : 1.51)*-s);
    if (writingHand) {
      pose(pen,furniture,x+.071,.775+.007*(1-writing),z+.119,-.315,0,.429);
      put(desk,pen,0x29436f,0,.074,0,.008,.132,.008);
      put(desk,pen,0x96999f,0,.006,0,.005,.012,.005);
    }
  }
  function receiveDiploma(a,s) {
    const p=a.reach, q=(1-p)*a.size;
    // The diploma is held in fixed metre coordinates by two students of
    // potentially different heights. Resolve both wrists independently.
    wristPos.set(s*(.265*q+.128*p),.85*q+1.156*p,.08*q+(.368-.071*a.size)*p)
      .multiplyScalar(1/a.size);
    solveElbow(a,s);
    pose(wrist,root,wristPos.x,wristPos.y,wristPos.z,-.18-1.39*p);
    pose(hand,wrist,0,.252,0,0,s*(1.57*p-.16*(1-p)));
  }
  function draw(a, t, distance) {
    fixture = a.dorm ? 2 : a.indoor ? 1 : 0;
    const seated=a.seated, grad=a.graduate, player=a.player, reach=a.reach;
    const close = distance < 9, near = distance < (a.stage ? 22 : a.indoor ? 9.5 : 16), far = distance > 105;
    const sphere = near ? rounded : simple;
    const tube = far ? coarse : limb;
    const time = t + a.seed, cycle = a.cycle, walk = a.walk, idle = 1 - walk;
    const phaseAngle = cycle * TAU;
    const wave = cos(phaseAngle - .22) * walk;
    const breath = sin(2.28 * time) * .003;
    const rest = sin(a.seed * .82);
    const dx = sin(a.yaw), dz = cos(a.yaw);
    const rise = a.indoor || player ? 0 : c1Floor(a.x+dx*.36,a.z+dz*.36) - c1Floor(a.x-dx*.36,a.z-dz*.36);
    const climbing = smooth(abs(rise),.015,.224);
    const dive=a.save||0, sprint=a.run||0, kick=a.kick||0, guard=a.guard||0;
    const hip = seated ? a.seatHeight/a.size+.092 : player ?
      .926 - .06*walk - .044*sprint*cos(2*phaseAngle-.4) - .11*guard - .29*abs(dive) :
      .947 - walk * (.034 + .033 * cos(2 * phaseAngle - .39)) + idle * breath - .072*climbing;
    const lean = (.025*rest + sin(time * 1.15) * .012) * idle - sin(phaseAngle) * .024 * walk+.24*dive;
    const { skin, hair, pants, shoes, pack, build, long } = a;
    const top = grad ? a.teacher ? 0x802236 : 0x142951 : a.top;
    const trim = grad ? a.teacher ? 0xf1bc4d : 0xb82430 : a.trim;
    const armWidth = (1+build)*.5;
    const writing = a.study ? 1-smooth(sin(.53*time),.61,.92) : 0;
    const pitch = seated ? .036 + breath + .023*rest + writing*(a.laptop ? .084 : .177) :
      .044 * walk + (pack ? .037 : .006) + breath + max(0,rise)*.211 + .144*sprint+.18*guard;
    pose(root, null, a.x, .104+a.floor, a.z, 0, a.yaw);
    if (a.study) { pose(furniture,root,0,a.deskHeight-.76,0);deskItems(a); }
    root.scale(scale.set(a.size, a.size, a.size));
    put(underBody, root,0x181218, lean,.011,.017,.64,1,.755-.432*climbing);
    pose(local, null, lean, hip, 0, pitch, -.097 * wave + .091*rest*idle, -lean-.71*dive);
    chest.multiplyMatrices(root,local);
    if (grad) {
      if (seated) {
        put(torso,chest,top,0,.068,0,build*1.055,1.04,.72);
        put(sphere,chest,top,0,-.007,.094,.191*build,.111,.241);
      } else {
        put(robe,chest,top,0,0,0,build,1,1,-.04*walk,.047*wave);
      }
      put(tube,chest,skin,0,.559,.012,.057,.151,.058);
      put(stole,chest,0xffffff,0,.005,0,build,1,1);
      if(a.teacher)for(const s of sides) {
        put(box,chest,trim,s*.057,.389,.145,.045,.25,.022,-.12,0,-s*.45);
        put(box,chest,trim,s*.02,-.103,.181,.034,.756,.019,-.127);
      }
    } else if (far) {
      put(coarse, chest, top, 0, .273, 0, .212 * build, .506, .14);
    } else if (!near) {
      put(torso, chest, top, 0, .067, 0, build, 1.04, .677);
      put(sphere, chest, pants, 0, .013, 0, .168 * build, .1, .117);
      put(tube, chest, skin, 0, .565, .012, .056, .143, .056);
    } else {
      put(form.hips, chest, pants, 0, 0, 0, build, 1, 1);
      put(form.neck, chest, skin, 0, 0, 0, armWidth*.882, 1, .898);
      put(top === red ? form.uniform : form.shirt, chest, top === red ? 0xffffff : top, 0,0,0,build,1,1);
      put(form.collar, chest, a.trim, 0,.002,0,armWidth*1.01,1,1.046);
      if (a.jacket) {
        put(box, chest, 0x57565b, 0, .154, .13, .012, .243, .008, -.02);
        put(box, chest, 0x57565b, 0, .329, .137, .012, .126, .007, .02);
        put(box, chest, 0x57565b, 0, .451, .107, .012, .15, .012, -.544);
        put(box, chest, 0xaca99d, 0, .422, .142, .01, .026, .004);
      }
      if (a.badge) {
        put(form.ribbon, chest, 0xab1c32,0,0,0,1,1,1);
        put(box, chest, 0x65636a, 0,.244,.152,.015,.022,.007);
        put(box, chest, 0xf2ede0, 0,.19,.158,.071,.096,.006,-.135);
        put(box, chest, 0xb91d31, 0,.226,.157,.071,.018,.006,-.135);
        put(box, chest, 0x617989, -.012,.196,.162,.026,.033,.006,-.135);
        put(box, chest, 0x77858a, 0,.168,.165,.054,.005,.005,-.135);
        put(box, chest, 0x77858a, 0,.16,.166,.054,.003,.005,-.135);
      }
    }

    if(player && distance<31) {
      for(const k of jersey[a.number]) {
        const [x,y,w,h]=numberStrokes[k];
        put(box,chest,a.trim,x,y,-.137+.075*abs(x),w,h,.008,0,-x*3);
      }
    }
    const talk = a.social && !a.stage && sin(time * 1.05) > .1;
    const look = player ? a.look-pitch : reach ? .252*reach : seated ? -.022 + .03*sin(time*1.53) + writing*(a.laptop ? .325 : .533) :
      (talk ? .067 : .017) * sin(time * 4.45) + (a.phone ? .366 : .014) - .5 * pitch;
    const glance = player ? a.glance : a.stage ? .048*sin(time*1.24) : seated ? .057*sin(time*.83)+.096*sin(time*.46)*(1-writing) :
      .064 * wave + .254*sin(time*.91)*idle + .063*sin(time*.82);
    pose(head, chest, 0, .683+breath, .024, look, glance, .024*rest-.012*wave);
    if (near) {
      const blink = Number(sin(1.58*time + .65*sin(1.1*time)) > .995);
      const faceWidth = (long ? .96 : 1.015) + .04*rest;
      put(form.face[blink+(long?2:0)], head, a.faceTint, 0,0,0,faceWidth,1,1);
      put(long ? form.longCut : a.part<0 ? form.swept : form.shortCut, head, hair, 0,-.001,-.002,faceWidth,1,1);
      if (a.ponytail) {
        put(form.tail, head, hair, 0,-.005,0,1,.91+.1*rest,1,-.04*wave,.074*wave,.052*wave);
        put(rounded, head, a.trim, 0,.033,-.117,.033,.012,.026,.452);
      } else if (long) {
        put(form.locks, head, hair, 0,0,-.017,faceWidth,.869+.14*rest,1,.086,.045*wave);
      }
      for (const s of sides) {
        put(rounded, head, skin, s*.072*faceWidth, -.011, -.01, .012,.029,.016, .151,0,-.132*s);
        if (close) {
          put(simple, head, 0xb97059, s*(.072*faceWidth+.009),-.009,-.011,.004,.016,.01);
          if (long && a.part === 1) put(simple, head, 0xe3bd7c, s*(.072*faceWidth+.006),-.032,-.007,.004,.004,.004);
        }
        if (a.glasses) {
          put(box, head, 0x322b2b, .036*s,.009,.085,.057,.0033,.004,0,.148*s);
          put(box, head, 0x473b3b, .036*s,-.019,.085,.047,.002,.003,0,.148*s);
          put(box, head, 0x42383b, .062*s,-.005,.081,.0028,.03,.003,0,0,-s*.18);
          put(box, head, 0x42383b, .01*s,-.005,.089,.0028,.03,.003,0,0,s*.17);
          put(box, head, 0x313138, .07*s,.008,.031,.004,.004,.101,0,-.13*s);
        }
      }
      if (a.glasses) put(box, head,0x473b3b,0,.003,.094,.018,.003,.002);
    } else {
      put(simple, head, skin, 0, -.013, .003, .078, .105, .092);
      put(simple, head, hair, 0, .038, -.019, .088, .087, .112, -.238);
      if (long) put(simple, head, hair, 0, -.079, -.088, .088, .172, .054, .184);
    }
    if (grad) {
      // Mortarboard, crown, central button and a loose braided tassel.
      const cap=a.teacher ? top : 0x101933, gold=0xf5bf4b;
      put(tube,head,cap,0,.094,-.009,.108,.092,.126,-.074);
      put(box,head,cap,0,.144,-.009,.284,.015,.284,0,PI/4);
      put(sphere,head,gold,0,.152,-.009,.012,.008,.012);
      put(box,head,gold,.069,.155,.016,.152,.004,.005,0,-.35);
      const sway=.142*sin(2.4*time)+.203*wave;
      put(tube,head,gold,.138,.086,.04,.003,.144,.003,sway);
      put(tube,head,a.teacher ? gold : 0x9c1836,.138,-.025,.04-.105*sin(sway),.011,.078,.011,sway*.6);
    }
    if (pack) {
      if (near) {
        put(form.bag, chest, pack, 0,0,0,1,1,1);
        put(form.strap, chest, pack, 0,0,0,build,1,1);
        put(rounded, chest, pack, 0,.185,-.257,.144,.111,.048);
        put(box, chest, 0xc1a389, 0,.344,-.266,.056,.034,.006);
        put(box, chest, 0x191a1e, 0,.232,-.302,.173,.005,.005);
        put(box, chest, 0xb4a591, .056,.222,-.305,.007,.033,.005);
        for (const s of sides) {
          put(box, chest,0x1a1c22,s*.144*build,.293,.116,.041,.023,.012,.248,0,s*.104);
        }
      } else {
        put(simple, chest, pack, 0, .28, -.174, .16, .238, .105, -.04);
        if (!far) for (const s of sides) {
          put(box, chest,pack,.128*s*build,.382,.094,.036,.268,.02,-.048,0,s*.066);
        }
      }
    }
    for (const s of sides) {
      const offset = (.082 * build + .021*idle + .062*guard + .085*abs(dive))*s;
      // Heel strike, flat stance and toe off, followed by a free swing.
      // Solve both leg segments from the ankle target each frame.
      const phase = (cycle + (s === 1 ? .5 : 0)) % 1;
      const planted=.58-.18*sprint;
      const swing = clip((phase-planted)/(1-planted),0,1);
      const lift = sin(PI*swing);
      const stride = a.stride * walk;
      const strike = s===-1 ? kick : 0;
      const step = stride*(phase <= planted ? planted*.5-phase : -planted*.5*cos(swing*PI)) + (.048+.036*rest)*s*idle;
      const z = seated ? .338+.062*s*rest :
        step*(1-abs(strike)) + (strike<0 ? .421 : .35)*strike;
      const toeOff = .435 * smooth(phase,.44,.684) * (1-smooth(phase,.684,.877));
      const heel = .152*(1-smooth(phase,0,.12)+smooth(phase,.88,1));
      const angleFoot = walk*(toeOff-heel)*(1-abs(strike)) + max(0,-strike)*.65;
      const x = offset + lean*.42;
      // Find the tread under this foot, independently of the pelvis and
      // the other foot. The height is converted back to the rig's scale.
      const fx = a.x + a.size*(x*dz+(z+.04)*dx);
      const fz = a.z + a.size*((z+.04)*dz-x*dx);
      const tread = a.indoor || player ? 0 : (c1Floor(fx,fz)-a.floor)/a.size;
      const ankle = tread + .092 + (.073+.091*climbing+.124*sprint)*walk*lift*(1-abs(strike))
        + .119*max(0,-strike)+.062*max(0,strike)
        + .151*max(0,angleFoot) - .067*min(0,angleFoot);
      const down = hip - ankle;
      const legReach = Math.sqrt(down*down+z*z);
      const bend = Math.acos(min(1, legReach/.862));
      const angle = -atan2(z, down);
      const thigh = angle-bend, shin = angle+bend;
      const length = max(.431,legReach*.5);
      const knee = hip-length*cos(thigh), kneeZ = -length*sin(thigh);
      pose(upper, root, x, hip, 0, thigh);
      pose(lower, root, x, knee, kneeZ, shin);
      if (length > .431) {
        upper.scale(scale.set(1,length/.431,1));
        lower.scale(scale.set(1,length/.431,1));
      }
      const footYaw = (.085+.096*idle)*s;
      const footZ = kneeZ-length*sin(shin);
      pose(foot, root, x, ankle, footZ, angleFoot, footYaw);
      if (distance < 56) {
        const weight = 1 - .69*smooth(ankle-tread,.093,.21);
        put(underFoot, root,0x120f15,x,.014+tread,footZ+.052+.131*angleFoot,
          .187*weight,1,.347*weight,0,footYaw);
      }
      if (player) {
        // Futsal shorts, knee, calf, team socks and low-cut boots.
        put(tube,upper,pants,0,-.122,0,.096*build,.339,.105);
        if(near)put(box,upper,a.trim,s*.085*build,-.132,0,.013,.284,.028,0,0,s*.056);
        put(tube,upper,skin,0,-.355,0,.066,.186,.069);
        put(sphere,lower,skin,0,-.004,.005,.059,.061,.067);
        put(tube,lower,skin,0,-.074,0,.055,.147,.06);
        put(tube,lower,a.socks,0,-.272,0,.057,.326,.059);
        put(tube,lower,a.trim,0,-.123,0,.059,.019,.061);
        if(near){
          put(form.toe,foot,shoes,0,0,0,1,1,1);
          put(form.sole,foot,0x252d37,0,0,0,1,1,1);
          put(box,foot,0xeeeeee,s*.051,-.037,.051,.006,.022,.078,.31);
        }else put(simple,foot,shoes,0,-.033,.045,.058,.054,.131,.096);
      } else if (near) {
        const leg = armWidth*(a.jacket ? 1.056 : 1);
        put(form.thigh,upper,grad ? top : pants,0,0,0,leg,1,leg);
        put(form.shin,lower,pants,0,0,0,leg,1,leg);
        put(form.toe,foot,shoes,0,0,0,1,1,1);
        put(form.sole,foot,a.teacher ? 0x1c1716 : 0xe1ddd2,0,0,0,1,1,1);
        if (close && !a.teacher) {
          for (let i=0;i<4;i++) put(box, foot,0xeae6da,0,.026-i*.008,.055+i*.014,.059,.006,.006,.474,.12*s);
          put(box,foot,0xbdc4be,.051*s,-.037,.045,.004,.014,.064,-.319,.014*s);
        }
      } else {
        put(tube, upper, grad ? top : pants,0,-.195,0,.085*build,.501,.096);
        put(tube, lower, pants,0,-.201,0,.064*build,.449,.073);
        put(simple, foot, shoes,0,-.033,.045,.058,.054,.131,.096);
      }

      // Arms counter-rotate against the stride, with an inward bend at the
      // elbow while checking a phone or talking to another student.
      const phone = a.phone && s === -1;
      const gesture = a.social && !a.stage && s===1 ? smooth(sin(time*1.05),-.12,.66) : 0;
      const swingArm = cos(phaseAngle-.405)*walk;
      const arm = player ? .31-.23*guard-.69*s*swingArm : phone ? -.403 : .102-(.34+.038*rest)*s*swingArm+.053*sin(time*1.9)*idle-.314*gesture;
      const elbow = player ? -.53-.65*sprint+.43*abs(dive) : phone ? -1.938 : -.241-.203*max(0,s*swingArm)-gesture*(1.245+.24*sin(time*5.2));
      const sleeve = grad || a.jacket ? top : skin;
      const spread = player ? .21+.46*guard+.72*abs(kick)+.98*abs(dive)+2.12*a.celebrate : .129+.124*gesture;
      if (seated) seatedArm(a,s,time,rest,writing);
      else if(reach)receiveDiploma(a,s);
      else {
        pose(upper,chest,.171*s*build,.435,0,arm,0,s*spread);
        pose(lower,upper,0,-.296,0,elbow,-s*(phone ? .56 : .133),-.099*s);
      }
      if(grad){
        put(tube,lower,trim,0,-.201,0,.084,.046,.087);
        put(tube,lower,0xe0af49,0,-.228,0,.081,.009,.084);
      }
      if(a.keeper)put(sphere,lower,0xe5f144,0,-.318,0,.061,.113,.066);
      if (near) {
        if (grad || a.jacket) {
          const width = armWidth*(grad ? 1.23 : 1);
          put(form.jacketArm,upper,top,0,0,0,width,1,width);
          put(form.jacketCuff,lower,top,0,0,0,grad ? 1.43 : width,1,grad ? 1.43 : width);
        } else {
          put(form.sleeve, upper,top,0,0,0,armWidth,1,armWidth);
          const radius = armWidth*.96;
          put(form.bicep, upper,sleeve,0,0,0,radius,1,radius);
          put(form.forearm, lower,sleeve,0,0,0,radius,1,radius);
          put(limb,upper,a.trim,0,-.158,0,.075*armWidth,.009,.083*armWidth);
        }
        if (!grad && (a.jacket || a.watch && s===1)) {
          put(limb,lower,a.watch && s===1 ? 0x222435 : top,0,-.233,0,.045,.037,.05);
          if (a.watch && s===1) put(rounded,lower,0x313643,.039,-.234,0,.009,.022,.022);
        }
        if (!seated && !reach) pose(hand,lower,0,0,0,0,phone ? .808 : -.158*s);
        put(form.hand,hand,skin,0,0,0,.965,1,1);
        put(rounded,hand,skin,-.019*s,-.302,.036,.013,.036,.014,-.237,-s*.27,-s*.302);
        for (let j=0;j<4;j++) {
          const h = .038-.005*abs(j-2);
          const zf = -.024+.0175*j;
          const curled = a.study && !a.laptop && s === -1;
          const tap = a.laptop ? .127*sin(time*17+3*j+s) : 0;
          put(simple,hand,skin,-s*(curled ? .015 : .005),-.337-h*.54,zf,
            .0095,h,.01,.073,0,-s*((curled ? .55 : .28)+tap));
          if (close) put(simple,hand,skin,-s*(curled ? .04 : .019),-.334-h*(curled ? 1.23 : 1.52),
            zf+.002,.009,.017,.009,.109,0,-s*(curled ? 1.27 : .757));
        }
        if (phone) {
          put(box,lower,0x1c2231,.04,-.345,.014,.079,.152,.014,-.214);
          put(box,lower,0x80b8cb,.04,-.346,.023,.071,.136,.005,-.214);
        }
      } else {
        put(tube,upper,top,0,-.062,0,.076,.211,.081);
        put(tube,upper,sleeve,0,-.224,0,grad?.083:.054,.17,grad?.088:.058);
        put(tube,lower,sleeve,0,-.124,0,grad?.076:.049,.266,grad?.08:.05);
        if (!far) {
          put(simple,upper,top,0,.019,0,.073,.054,.075);
          put(simple,lower,skin,0,-.303,.01,.029,.074,.04);
        }
      }
    }
  }
  function upload(attr,count) {
    if(!attr)return;
    attr.clearUpdateRanges();
    attr.addUpdateRange(0,count*attr.itemSize);
    attr.needsUpdate=true;
  }
  return {
    reset() { for (const mesh of batches) mesh.count = 0; },
    draw,
    commit() {
      for (const mesh of batches) {
        mesh.visible = mesh.count > 0;
        if (!mesh.visible) continue;
        // Upload only the visible prefix, including when transitioning LODs.
        upload(mesh.instanceMatrix,mesh.count);
        upload(mesh.instanceColor,mesh.count);
        upload(mesh.geometry.attributes.roomLight,mesh.count);
      }
    }
  };
}

function pathFrom(points) {
  const path = [];
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1];
    const dx = points[i][0] - x, dz = points[i][1] - z;
    const size = Math.hypot(dx, dz);
    if (size < .001) continue;
    path.push({ x, z, dx: dx / size, dz: dz / size, at: length });
    length += size;
  }
  function sample(dist, point) {
    let i = path.length - 1;
    while (i && path[i].at > dist) --i;
    const span = path[i];
    point.set(span.x + span.dx * (dist - span.at), span.z + span.dz * (dist - span.at));
  }
  return { sample, length };
}

const start = new THREE.Vector2(), end = new THREE.Vector2(), center = new THREE.Vector2();
function locate(a, t) {
  const { path, speed, offset, seed } = a;
  if (!path) return;
  const span = path.length;
  const distance = t * speed + offset;
  const u = distance % (2 * span), d = min(u, 2 * span - u);
  const sign = u < span ? 1 : -1;
  const radius = min(.96, span * .25);
  // A half circle links both lanes at either end without teleporting or
  // rotating in place. Its arc length determines the duration of the turn.
  const curve = min(span * .5, max(.42, a.lane * PI * .5));
  const turn = min(1, min(d, span - d) / curve);
  const eased = curve * (1 - 2 / PI * cos(turn * PI * .5));
  const onPath = turn === 1 ? d : d < span * .5 ? eased : span - eased;
  path.sample(onPath - radius, start);
  path.sample(onPath + radius, end);
  path.sample(onPath, center);
  const heading = atan2(end.x - start.x, end.y - start.y);
  a.yaw = heading + (sign > 0 ? 0 : PI) + (d < span * .5 ? -1 : 1) * sign * (1 - turn) * PI * .5;
  const lane = -a.lane * sign * sin(turn * PI * .5) + .056 * sin(seed + t * 1.63);
  a.x = (start.x + 2 * center.x + end.x) * .25 + cos(heading) * lane;
  a.z = (start.y + 2 * center.y + end.y) * .25 - sin(heading) * lane;
  a.walk = .76 + .24 * turn;
  a.cycle = (distance / (a.stride * a.size) + seed) % 1;
}

// In the C1 forecourt, the pedestrian paths share a narrow strip with the
// lamp posts and bins in plaza.js and bollards and drains in courtyard.js.
// Ease around each fixture before reaching it, then rejoin the walking lane.
function clearForecourt(a) {
  if (a.z < -256 || a.z > -241 || a.x < -61 || a.x > 83) return;
  if (a.crossesSteps) return;
  if (a.z > -245) a.z=min(a.z,-242.52);
  const side = abs(a.x-11);
  if (side < 4.9) return;
  const approach = smooth(side,4.9,6.8);
  if (a.z > -256 && a.z < -251) {
    const lampGap = min(abs(side-23),abs(side-37),abs(side-56),abs(side-70));
    const binGap = abs(side-15);
    const lampLimit = -254.8 + 1.485*(1-smooth(lampGap,.56,2.93));
    const binLimit = -254.8 + .68*(1-smooth(binGap,.46,1.84));
    const bollardGap = abs(side - (9.5+6.5*clip(Math.round((side-9.5)/6.5),0,5)));
    const postLimit = -252.045 - .56*(1-smooth(bollardGap,.43,1.67));
    a.z += (clip(a.z, max(lampLimit,binLimit),postLimit)-a.z)*approach;
  } else if (a.z > -245 && a.z < -241.15) {
    a.z += (clip(a.z,-243.33,-242.52)-a.z)*approach;
  }
}

// Follow the actual lane bends from the east campus survey. Joining the
// paths by their shared OSM vertices preserves the narrow links between the
// gates, dormitory courts and the pavement of phố Tạ Quang Bửu.
function dormWalks(){
  const road = i => eastRoads[i][1];
  const main = road(6), west = road(1).slice(4).reverse();
  const east = road(19), junction = road(18);
  return [
    // Cổng Trần Đại Nghĩa to the inner gate, through to the B5/B6 junction.
    [11,2.56,[[280.3,-3.58],...west.slice(1),...main.slice(1,6)]],
    // Sidewalk to the south of B8, bending around the service centre.
    [9,1.62,[...junction,...east.slice(1,10)]],
    // Through the narrow path west of the sports fields.
    [7,1.44,[...road(24),...road(25).slice(1)]],
    // Cross campus behind B7bis and continue towards the football pitches.
    [6,1.41,[...road(27),...road(22).slice().reverse()]],
    // East side of the basketball court to the B5 gallery.
    [7,1.31,road(23).slice().reverse().slice(0,-1)],
    // Eastern footway to B10 via the main entrance pavement.
    [9,1.53,[...east.slice(6,17).reverse(),[434.5,-55.3],
      ...road(4).slice(1,-1).reverse(),[468,-55.1],[468,-43.4]]],
    // Căng tin B5–9 to the end of the central lane.
    [6,1.39,[...road(11).slice().reverse(),main.at(-1)]],
    // Reach the B9 steps down the open strip between the exercise stations.
    [5,1.56,[main[5],road(11)[1],[403,-147.95],[404,-146.75],[404,-124.16]]]
  ].map(([count,width,points])=>({count,width,points}));
}

function clearDormEdges(a) {
  // The south touchline of the football courts is slightly skewed. The
  // usable strip between the fence and the south-side shelter narrows to
  // about a metre along the route to B10, so stay centred there.
  if (a.x > 373 && a.x < 428 && a.z > -66 && a.z < -61) {
    const k=clip((a.x-373.4)/53.9,0,1);
    a.z=max(a.z,-64.785+1.096*k);
  }
  // Keep to the centre of the two narrow portals at the dorm entrance.
  if (abs(a.x-296.4)<3 && abs(a.z+3.4)<2.5) {
    a.z-=.49*(a.z+3.4)*(1-smooth(abs(a.x-296.4),.45,3));
  }
  if (abs(a.z+13.2)<3 && abs(a.x-364.8)<2.5) {
    a.x-=.49*(a.x-364.8)*(1-smooth(abs(a.z+13.2),.45,3));
  }
}

// Occupant anchors are in world metres. y is the finished floor and yaw 0
// faces +Z. Seated readers need a 45 cm seat and a 76 cm high table, centred
// 47 cm in front of the chair. Their props are attached to the table frame.
export function buildPeople(routes = [], groups = [], occupants = []) {
  const group = new THREE.Group();
  group.name = 'Sinh viên Bách khoa';
  let state = 32761;
  const rand = () => ((state = Math.imul(1664525, state) + 1013904223 >>> 0) / 4294967296);
  const pick = items => items[Math.floor(rand() * items.length)];
  const people = [];
  function person() {
    const long = rand() < .39;
    const size = (long ? .892 : .936) + .1 * rand();
    const top = pick([red, red, red, 0xf6f4ed, 0xf9f4ef, 0x132d49, 0x273e60, 0x242831,
      0xa8cde4, 0x6d897b, 0xe8b7a6, 0xe7cc83, 0x9baacf, 0x594569]);
    const a = {
      x: 0, z: 0, yaw: 0, cycle: 0, stride: 0, walk: 0, size, long, top,
      seed: rand() * 103, threshold: rand(), ponytail: long && rand() < .37, part: pick(sides),
      build: (long ? .864 : .929) + .18 * rand(),
      skin: pick([0xe4a47d, 0xf0ba92, 0xd49771, 0xc58965, 0xf2c7a7, 0xe2b191]),
      hair: pick([0x171518, 0x252121, 0x282124, 0x382924, 0x15161b, 0x462f29]),
      pants: pick([0x233951, 0x3d5269, 0x47688b, 0x7294b6, 0x23232b, 0x32303b, 0xa79579, 0x28292c]),
      shoes: pick([0xf0ece6, 0xe5e0d8, 0x2b292b, 0x16213a, 0x913b38]),
      pack: rand() < .78 ? pick([0x1f252d, 0x131821, 0x6a4941, 0x2c394d, 0xb3643c, 0x475148, 0x962330]) : null,
      trim: top === red || rand() < .35 ? 0xefe8d8 : top,
      jacket: top !== red && rand() < .41, badge: top !== red && rand() < .42,
      glasses: rand() < .32, watch: rand() < .35, phone: rand() < .14
    };
    // Facial albedo shares the complexion of the body and hands.
    a.faceTint = new THREE.Color(a.skin);
    a.faceTint.r /= .905;
    a.faceTint.g /= .521;
    a.faceTint.b /= .332;
    people.push(a);
    return a;
  }
  function addWalkers({points,count,width=2},east=false) {
    const path = pathFrom(points);
    if (path.length < .5) return;
    // Reject entire routes before computing individual strides and turns.
    // Allow for lane offsets, endpoint sampling and the avoidance margin.
    path.bounds=new THREE.Box3();
    for(const [x,z] of points)path.bounds.expandByPoint(new THREE.Vector3(x,1.4,z));
    path.bounds.expandByScalar(2.2+.96+4.9);
    path.first=people.length;
    const crossesSteps=points.some(([x,z])=>abs(x-11)<7.5 && z>-242)
      && points.some(([x,z])=>abs(x-11)<7.5 && z<=-242);
    const offset = rand();
    for (let i = 0; i < count; i++) {
      const a = person();
      a.path = path;
      a.east = east;
      a.crossesSteps = crossesSteps;
      a.lane = min(2.2, max(0, width * .5 - .33)) * (.23 + rand() * .72);
      a.stride = 1.19 + rand() * .128;
      a.speed = a.stride * a.size * (.91 + .19 * rand());
      a.offset = path.length * 2 * (offset + (i + .33 * rand()) / count);
    }
    path.end=people.length;
  }
  for (const route of routes) addWalkers(route);
  for (const [x, z] of groups) {
    const number = pick([2, 2, 3, 3, 4]), heading = rand() * TAU;
    const radius = .38 + number * .108, threshold = rand();
    for (let i = 0; i < number; i++) {
      const a = person();
      a.social = true;
      a.phone = false;
      a.threshold = threshold;
      a.yaw = heading + TAU * i / number;
      a.x = x - radius * sin(a.yaw);
      a.z = z - radius * cos(a.yaw);
    }
  }
  if (occupants.some(a=>!a.event && a.x>290)) {
    // Reserve an independent random sequence for the dormitory extension.
    const saved=state;
    state=861777;
    for(const path of dormWalks()) addWalkers(path,true);
    state=saved;
  }
  const outdoorCount = people.length;
  let studyCount = 0, graduateCount = 0;
  // Keep the seeded appearance of permanent occupants independent of
  // temporary groups appended inside individual rooms.
  for (const anchor of [...occupants.filter(a=>!a.event),...occupants.filter(a=>a.event)]) {
    const a = person();
    a.anchor=anchor;
    a.event=anchor.event;
    a.stage=anchor.stage;
    a.teacher=anchor.teacher;
    a.ceremonial=a.event==='graduation' || anchor.seated && !anchor.study &&
      abs(anchor.x+71.9)<13 && abs(anchor.z+155)<22;
    if(a.ceremonial) ++graduateCount;
    a.indoor = !a.event || a.stage || anchor.seated || anchor.indoor===true;
    a.dorm = a.indoor && anchor.x > 290;
    a.x = anchor.x;
    a.z = anchor.z;
    a.yaw = anchor.yaw ?? 0;
    a.floor = (anchor.y ?? .1)-.1;
    a.seated = Boolean(anchor.seated);
    a.seatHeight = anchor.seatHeight ?? .45;
    a.deskHeight = anchor.deskHeight ?? .76;
    a.study = a.seated && Boolean(anchor.study);
    a.social = !a.seated;
    a.phone = false;
    a.pack = null;
    if (a.stage) {
      a.size = .947 + .064*rand();
      a.stride = 1.13;
      if(a.teacher){a.pants=0x222530;a.shoes=0x211c18;}
    }
    if (a.study) {
      ++studyCount;
      a.laptop = (studyCount%3)===1 || (studyCount%3)===0 && rand()>.68;
    }
    if(a.seated) {
      a.size = .94 + .074*rand();
      a.badge = false;
      a.top = pick([red,0xf8f6eb,0x263851,0xe5e4de,red,0x657574,0x403747,0x3c4858]);
      a.jacket = a.top!==red && a.top!==0xf8f6eb && rand()<.6;
      a.trim = a.top===red ? 0xece7dc : a.top;
      a.pants = pick([0x1c2841,0x222730,0x27364c,0x273345,0x27262b]);
    }
  }
  const crowdEnd=people.length;
  const players=Array.from({length:10},()=>person());
  // Fixed anchors can only appear within 42 m of the camera. Reserve
  // enough space for the densest 84 m span, plus every mobile actor.
  const anchorRange=42;
  const fixed=occupants.filter(a=>!a.stage).map(a=>a.x).sort((a,b)=>a-b);
  let maxFixed=0;
  for(let i=0,j=0;i<fixed.length;i++){
    while(fixed[i]-fixed[j]>2*anchorRange)j++;
    maxFixed=max(maxFixed,i-j+1);
  }
  const rig = makeRig(group, people.length-fixed.length+maxFixed,studyCount,graduateCount);
  // Include ceiling bounce on people inside while preserving night lighting
  // on the street. The entire campus shares one draw pool for each part.
  for(const mat of new Set(group.children.map(o=>o.material))){
    if(!mat.isMeshLambertMaterial&&!mat.isMeshPhongMaterial)continue;
    const old=mat.onBeforeCompile;
    const cache=mat.customProgramCacheKey();
    mat.onBeforeCompile=(shader,renderer)=>{
      old.call(mat,shader,renderer);
      shader.vertexShader='attribute float roomLight; varying float fixture;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        fixture=roomLight;
        #include <project_vertex>
      `);
      shader.fragmentShader='varying float fixture;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        float facing=max(0.,dot(normal,mat3(viewMatrix)*normalize(vec3(.25,1.,.32))));
        float dorm=step(1.5,fixture);
        vec3 lampTint=mix(vec3(1.04,.97,.87),vec3(1.01,.956,.895),dorm);
        vec3 bounced=diffuseColor.rgb*lampTint*mix(.49+.44*facing,.39+.29*facing,dorm);
        outgoingLight=mix(outgoingLight,(.64-.16*dorm)*outgoingLight+bounced,min(1.,fixture));
        #include <opaque_fragment>
      `);
    };
    mat.customProgramCacheKey=()=>cache+'-room-light';
  }
  const match=buildMatch(group,players,shadowGeometry(),red);
  const sphere = new THREE.Sphere(new THREE.Vector3(), 1.46);
  const frustum = new THREE.Frustum(), view = new THREE.Matrix4();
  const active = [],columns=new Map(),usedColumns=[];
  function update(t, night, camera, hr = 12, events={}) {
    const busy = smooth(hr, 5.4, 7.4) * (1 - smooth(hr, 17.1, 22.6));
    const density = .15 + .85 * busy;
    // Evening footfall lasts longer next to the dorms and sports fields.
    const residents = .14 + .86*smooth(hr,5.5,7.5)*(1-smooth(hr,20.2,23.7));
    camera.updateWorldMatrix(true,false);
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    // Include neighbours outside the frame for the avoidance calculation.
    sphere.radius=4.9;
    active.length = 0;
    for (let i=0;i<outdoorCount;i++) {
      const a = people[i];
      if(a.path && i===a.path.first && !frustum.intersectsBox(a.path.bounds)){
        i=a.path.end-1;
        continue;
      }
      if (a.threshold > (a.east ? residents : density)) continue;
      locate(a, t);
      sphere.center.set(a.x,1.4,a.z);
      if (!frustum.intersectsSphere(sphere)) continue;
      active.push(a);
    }
    // For larger crowds only compare neighbours in the same 4 m strip.
    // Include each actor in both strips when near a boundary. Insertion
    // order is retained for stable accumulation of the avoidance offsets.
    const partition=active.length>24;
    if(partition){
      for(const list of usedColumns)list.length=0;
      usedColumns.length=0;
      for(const a of active){
        const end=Math.floor((a.x+1.8)*.25);
        for(let i=Math.floor((a.x-1.8)*.25);i<=end;i++){
          let list=columns.get(i);
          if(!list)columns.set(i,list=[]);
          if(!list.length)usedColumns.push(list);
          list.push(a);
        }
      }
    }
    // Anticipate encounters and sidestep in each walker's local frame.
    for (const a of active) {
      if (!a.path) continue;
      let side = 0;
      const dx = sin(a.yaw), dz = cos(a.yaw);
      const neighbours=partition?columns.get(Math.floor(a.x*.25)):active;
      for (const b of neighbours) {
        if (a === b) continue;
        const x = b.x - a.x, z = b.z - a.z;
        if (abs(x) > 1.8 || abs(z) > 1.8) continue;
        const ahead = x * dx + z * dz, lateral = x * dz - z * dx;
        if (abs(lateral) >= .84 || ahead < -.84 || ahead > 1.65) continue;
        const factor = (1 - smooth(abs(lateral), .12, .84)) * (1 - smooth(abs(ahead), .1, ahead < 0 ? .84 : 1.65));
        side += (lateral < -.055 ? 1 : -1) * factor * (b.path ? .385 : .64);
      }
      const limit = a.east ? .28 : .67;
      const target = clip(side, -limit, limit);
      const dt = t - (a.time ?? t);
      a.dodge = dt <= 0 || dt > .5 ? target : THREE.MathUtils.damp(a.dodge, target, 6, dt);
      a.time = t;
    }
    sphere.radius=1.46;
    rig.reset();
    for (const a of active) {
      if (a.path) {
        a.x += cos(a.yaw) * a.dodge;
        a.z -= sin(a.yaw) * a.dodge;
        if(a.east)clearDormEdges(a);
        else {
          clearForecourt(a);
          // Leave the mobile sculpture and the graduating group space for
          // photos, and rejoin the main path south of the plaza.
          if(abs(a.z+260)<6&&a.x>4.8&&a.x<13.4){
            const u=1-smooth(abs(a.z+260),1.35,6);
            const border=events.graduation?11.1:9.15;
            a.x+=(a.x<7.36?min(a.x,5.45)-a.x:max(border,a.x)-a.x)*u;
          }
        }
      }
      a.floor = c1Floor(a.x,a.z);
      sphere.center.set(a.x, .96+a.floor, a.z);
      if (!frustum.intersectsSphere(sphere)) continue;
      rig.draw(a, t, camera.position.distanceTo(sphere.center));
    }
    // Indoor poses are independent of the outdoor crowd solver. Keep the
    // visible readers in place while the user changes the simulated hour.
    for (let i=outdoorCount;i<crowdEnd;i++) {
      const a=people[i];
      if(a.event && (!events[a.event] || a.anchor.active===false)) continue;
      a.graduate = a.ceremonial && events.graduation;
      if(a.stage) {
        const ref=a.anchor;
        a.x=ref.x; a.z=ref.z; a.floor=ref.y-.1; a.yaw=ref.yaw;
        a.reach=ref.reach||0;
        a.walk=ref.walk||0;
        a.cycle=ref.cycle||0;
      }
      if (a.dorm && abs(camera.position.y-(a.floor+1.775))>1.98) continue;
      sphere.center.set(a.x, a.floor + (a.seated ? .87 : .96), a.z);
      const squared=camera.position.distanceToSquared(sphere.center);
      if (squared > (a.dorm ? 225 : a.graduate || a.event ? anchorRange**2 : 784) || !frustum.intersectsSphere(sphere)) continue;
      rig.draw(a,t,Math.sqrt(squared));
    }
    const inRange=camera.position.distanceToSquared(match.center)<150*150;
    match.update(t,events.match,inRange);
    if(events.match && inRange)for(const a of players) {
      sphere.center.set(a.x,.96,a.z);
      if(frustum.intersectsSphere(sphere))rig.draw(a,t,camera.position.distanceTo(sphere.center));
    }
    rig.commit();
  }
  return { group, update, score:match.score };
}
