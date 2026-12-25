import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { sin, cos, PI, floor } = Math;
const tau = 2 * PI, pair = [-1, 1], white = 0xffffff;
const dark = 0x20232b, rubber = 0x24232a, metal = 0xb6baba, glass = 0x314355;

// Meshes are baked once in the vehicle's local frame, facing +Z. Moving
// instances can share the same geometry, with separate tints for the paint.
function model() {
  const parts = [];
  const up = new T.Vector3(0, 1, 0);
  function part(g, color, x, y, z, w, h, d, rx = 0, rz = 0) {
    g.scale(w, h, d);
    if (rx instanceof T.Quaternion) g.applyQuaternion(rx);
    else g.rotateX(rx).rotateZ(rz);
    g.translate(x, y, z);
    const c = new T.Color(color), arr = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < arr.length; i += 3) c.toArray(arr, i);
    g.setAttribute('color', new T.BufferAttribute(arr, 3));
    parts.push(g);
  }
  function box(...args) { part(new T.BoxGeometry(), ...args); }
  function ball(...args) { part(new T.SphereGeometry(.5, 6, 4), ...args); }
  function axle(...args) { part(new T.CylinderGeometry(.5, .5, 1, 9), ...args, 0, PI / 2); }
  function line(c, a, b, w, d = w) {
    const v = new T.Vector3(...a), dir = new T.Vector3(...b).sub(v);
    v.addScaledVector(dir, .5);
    box(c, v.x, v.y, v.z, w, dir.length(), d, new T.Quaternion().setFromUnitVectors(up, dir.normalize()));
  }
  function finish() {
    const geometry = mergeGeometries(parts);
    for (const g of parts) g.dispose();
    return geometry;
  }
  return { box, ball, axle, line, finish };
}

function scooter() {
  const st = model(), paint = model(), rider = model(), shirt = model(), lamps = model();
  for (const s of pair) {
    st.axle(rubber, 0, .26, .606 * s, .52, .104, .52);
    st.axle(0x899098, 0, .26, .606 * s, .336, .112, .336);
    st.axle(dark, 0, .26, .606 * s, .23, .121, .23);
    st.line(metal, [.077 * s, .26, .61], [.077 * s, .64, .48], .031);
    st.line(dark, [.22 * s, 1, .361], [.308 * s, 1.176, .38], .016);
    st.box(dark, .315 * s, 1.174, .383, .115, .066, .034);
  }
  st.box(dark, 0, .267, .015, .372, .092, .677);
  st.box(0x56565d, 0, .39, -.374, .294, .274, .494);
  st.box(0x6e7172, .158, .273, -.572, .124, .113, .515, .11);
  st.ball(0x2e2c30, 0, .747, -.397, .444, .159, .876, .064);
  st.box(dark, 0, 1, .34, .654, .045, .057);
  st.box(0xe9e2d9, 0, .474, -.823, .196, .157, .02, .194);
  paint.ball(white, 0, .567, -.41, .502, .474, .921);
  paint.ball(white, 0, .57, .393, .45, .809, .235, -.09);
  paint.ball(white, 0, .5, .602, .221, .128, .456);
  paint.box(white, 0, .98, .389, .384, .153, .186, -.15);
  lamps.box(0xffebbc, 0, .984, .478, .228, .107, .032, -.15);
  lamps.box(0xff2820, 0, .658, -.831, .242, .081, .038);
  const skin = 0xdea17b, pants = 0x29354a;
  for (const s of pair) {
    const knee = [s * .185, .707, .157];
    rider.line(pants, [.1 * s, .883, -.221], knee, .153, .177);
    rider.line(pants, knee, [.154 * s, .387, .024], .108, .115);
    rider.box(0xe7e1d6, .15 * s, .368, .102, .11, .094, .232);
    const elbow = [.222 * s, 1.047, .069];
    shirt.line(white, [.179 * s, 1.281, -.114], elbow, .115, .122);
    shirt.line(white, elbow, [.26 * s, 1.022, .299], .086, .084);
    rider.box(skin, .255 * s, 1.024, .332, .084, .089, .111);
  }
  shirt.ball(white, 0, 1.098, -.164, .473, .56, .325, .196);
  rider.ball(0x222b39, 0, 1.078, -.36, .334, .448, .209, .214);
  rider.box(skin, 0, 1.39, -.105, .104, .209, .109);
  rider.ball(skin, 0, 1.507, -.062, .179, .235, .197);
  rider.ball(0xe9efeb, 0, 1.475, .014, .16, .112, .101);
  shirt.ball(white, 0, 1.578, -.072, .244, .226, .274);
  rider.box(dark, 0, 1.536, .054, .212, .047, .091);
  return { frame: st.finish(), body: paint.finish(), rider: rider.finish(), jacket: shirt.finish(), lamps: lamps.finish() };
}

function car() {
  const st = model(), paint = model(), lamps = model();
  // Narrower roof than sill, with a raked windscreen and rear hatch.
  const pane = new T.BoxGeometry();
  const pos = pane.attributes.position;
  for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 0) {
    pos.setX(i, pos.getX(i) * .841);
    pos.setZ(i, pos.getZ(i) * .643 - .061);
  }
  pane.computeVertexNormals();
  pane.scale(1.689, .648, 2.892).translate(0, 1.14, -.182);
  const color = new T.Color(glass);
  const tint = new Float32Array(pos.count * 3);
  for (let i = 0; i < tint.length; i += 3) color.toArray(tint, i);
  pane.setAttribute('color', new T.BufferAttribute(tint, 3));
  st.box(dark, 0, .382, 0, 1.715, .286, 4.114);
  paint.box(white, 0, .681, 0, 1.785, .544, 4.165);
  paint.box(white, 0, 1.461, -.355, 1.461, .082, 1.894);
  st.box(dark, 0, .617, 2.1, 1.01, .291, .082);
  for (const s of pair) {
    st.box(0xe4dfd0, 0, .577, 2.146 * s, .417, .148, .028);
    st.box(dark, .945 * s, 1.045, .717, .215, .11, .166);
    st.box(0x151922, .78 * s, 1.161, -.156, .062, .637, .108, 0, s * .201);
    paint.line(white, [.718 * s, 1.453, .563], [.834 * s, .947, 1.143], .066);
    paint.line(white, [.718 * s, 1.453, -1.29], [.834 * s, .947, -1.521], .134);
    st.box(metal, 0, .397, 2.081 * s, 1.658, .083, .072);
    lamps.box(0xffedcb, .65 * s, .793, 2.094, .411, .15, .05);
    lamps.box(0xff2e23, .657 * s, .771, -2.093, .408, .17, .055);
    for (const end of pair) {
      st.axle(rubber, .846 * s, .309, 1.311 * end, .618, .215, .618);
      st.axle(metal, .937 * s, .309, 1.311 * end, .395, .049, .395);
      st.box(metal, .894 * s, .873, .642 * end - .417, .022, .029, .175);
    }
  }
  return { frame: mergeGeometries([st.finish(), pane]), body: paint.finish(), lamps: lamps.finish() };
}

// Ambient occlusion and light spill use vertex opacity, with no per-vehicle
// point lights or separate textures.
function halo(beam) {
  const g = new T.CircleGeometry(1, 12).rotateX(-PI / 2);
  const p = g.attributes.position;
  const rgba = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    if (beam) {
      p.setX(i, p.getX(i) * (1 + .55 * p.getZ(i)));
      if (!i) p.setZ(i, -.5);
    }
    rgba.set([1, 1, 1, i ? 0 : 1], i * 4);
  }
  g.setAttribute('color', new T.BufferAttribute(rgba, 4));
  return g;
}

// Both Giải Phóng lane pairs turn onto Đại Cồ Việt along concentric
// quarter circles. The returning lanes never cross the westbound stream.
function place(m, road, s, lateral) {
  const r = road.radius;
  let x, z, yaw;
  if (road.dir === 0) {
    x = 500 - s; z = road.z; yaw = -PI / 2;
  } else if (road.dir === 1) {
    const u = s - 212, angle = T.MathUtils.clamp(u / r, 0, PI / 2);
    x = -188 + r * sin(angle) + Math.min(u, 0);
    z = -278 - r * cos(angle) + Math.max(0, u - PI / 2 * r);
    yaw = PI / 2 - angle;
  } else {
    const u = s - 698, angle = T.MathUtils.clamp(u / r, 0, PI / 2);
    x = -144 - r * cos(angle) + Math.max(0, u - PI / 2 * r);
    z = -278 - r * sin(angle) - Math.min(u, 0);
    yaw = PI - angle;
  }
  m.makeRotationY(yaw).setPosition(x + lateral * cos(yaw), .1, z - lateral * sin(yaw));
}

function cycleTrack(m, s) {
  const straight = 155, half = straight + 4 * PI, second = s >= half;
  const u = second ? s - half : s;
  const a = Math.max(0, (u - straight) / 4);
  const sign = second ? -1 : 1;
  const x = second ? 41 - Math.min(u, straight) : -114 + Math.min(u, straight);
  m.makeRotationY(PI / 2 + a + (second ? PI : 0));
  m.setPosition(x + sign * 4 * sin(a), .1, -9 + sign * 4 * cos(a));
}

export function buildTraffic(scene,obstacles=[]) {
  const group = new T.Group();
  group.name = 'Giao thông và bãi xe';
  scene.add(group);
  // Continue the two roads beyond the 512 m campus texture. Road markings
  // share one static mesh with the divider lines in the scooter park.
  const stripes = model();
  function extension(x, z, length, vertical) {
    function rect(color, u, v, y, size, width) {
      if (vertical) stripes.box(color, x + v, y, z + u, width, .007, size);
      else stripes.box(color, x + u, y, z + v, size, .007, width);
    }
    rect(0x777a77, 0, 0, .101, length, 26);
    rect(0xd6b66d, 0, 0, .11, length, .35);
    for (const s of pair) {
      rect(0x999b91, 0, s * 13.375, .1, length, .75);
      for (let i = 2; i < length; i += 7) rect(0xe8e3d6, i - length / 2, s * 6, .11, 3, .235);
    }
  }
  extension(-392, -300, 386, false);
  extension(468, -300, 352, false);
  extension(-166, 383, 398, true);
  for (let row = 0; row < 3; row++) for (let i = 0; i <= 42; i++) {
    stripes.box(0xcec8ac, -115.989 + i * 1.178, .105, -32 - row * 12, .044, .006, 2.13);
  }
  const surface = new T.Mesh(stripes.finish(), new T.MeshLambertMaterial({ vertexColors: true }));
  surface.receiveShadow = true;
  group.add(surface);
  let state = 8552;
  const rand = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  const pick = a => a[floor(rand() * a.length)];
  const paints = [0xb72031, 0x263048, 0xece4d2, 0x202735, 0x426590, 0xa3a7a8, 0xe7e6e0, 0x662c39];
  const outfits = [0x274059, 0xf2e6d7, 0xb51c29, 0x508d72, 0x6f95b3, 0x1d262f, 0xd78d37];
  const roads = [], fleet = [];
  for (const r of [12, 18]) {
    const fast = r === 18;
    roads.push({ dir: 0, z: fast ? -304 : -310, length: 900, fast });
    roads.push({ dir: 1, radius: r, length: 212 + PI / 2 * r + 698, fast });
    roads.push({ dir: 2, radius: r, length: 698 + PI / 2 * r + 644, fast });
  }
  for (const road of roads) {
    road.speed = (road.fast ? 10.45 : 7.84) + rand();
    const n = Math.round(road.length / (road.fast ? 54 : 45));
    for (let i = 0; i < n; i++) {
      const auto = rand() < (road.fast ? .52 : .12);
      const pos = (i + .54 * rand()) * road.length / n;
      const twin = !auto && rand() < .34;
      for (let j = 0; j <= Number(twin); j++) {
        const lane = twin ? (j ? -.91 : .88) : (rand() - .5) * (auto ? .32 : 1.48);
        fleet.push({ road, auto, lane, pos: pos + 3 * j, tint: pick(paints), jacket: pick(outfits), threshold: rand() });
      }
    }
  }
  const shell = new T.MeshLambertMaterial({ vertexColors: true });
  const lights = new T.MeshBasicMaterial({ vertexColors: true });
  const shadow = new T.MeshBasicMaterial({ color: 0x211a20, transparent: true, opacity: .65, depthWrite: false, vertexColors: true });
  const spill = new T.MeshBasicMaterial({ color: 0xffdc9d, transparent: true, depthWrite: false, vertexColors: true, blending: T.AdditiveBlending });
  const m = new T.Matrix4(), copy = new T.Matrix4(), size = new T.Vector3();
  const moving = [], cache = new Map();
  function batch(geo, mat, count, dynamic) {
    const mesh = new T.InstancedMesh(geo, mat, count);
    mesh.receiveShadow = mat === shell;
    mesh.castShadow = mat === shell;
    if (dynamic) {
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.frustumCulled = false;
      moving.push(mesh);
    }
    mesh.count = 0;
    group.add(mesh);
    return (transform, tint = white) => {
      const i = mesh.count++;
      mesh.setMatrixAt(i, transform);
      if (!cache.has(tint)) cache.set(tint, new T.Color(tint));
      mesh.setColorAt(i, cache.get(tint));
    };
  }
  const bike = scooter(), sedan = car();
  const shade = halo(false);
  const park = batch(bike.frame, shell, 126, false);
  const panels = batch(bike.body, shell, 126, false);
  const under = batch(shade, shadow, 126, false);
  for (let row = 0; row < 3; row++) for (let slot = 0; slot < 42; slot++) {
    if (rand() < .095) continue;
    m.makeRotationY((row % 2) * PI + .135 + rand() * .084);
    m.setPosition(-115.4 + slot * 1.178, .1, -32 - row * 12 + .26 * rand());
    park(m); panels(m, pick(paints));
    under(copy.makeTranslation(0, .017, 0).scale(size.set(.655, 1, 1.22)).premultiply(m));
  }
  // Reuse the scooter frame and paint geometry for the east lots. Separate
  // batches keep the instancing bounds local when only one court is in view.
  for(const [x,z,slots,heading] of [[299,-177,19,0],[333,-177,18,0],[461,-156,33,PI],
    [302,26,34,PI],[303,33,29,0],[449,-49,11,PI],[479,-49,16,PI]]){
    const wheel=batch(bike.frame,shell,slots,false), fairing=batch(bike.body,shell,slots,false);
    const contact=batch(shade,shadow,slots,false);
    for(let i=0;i<slots;i++){
      if(rand()<.14)continue;
      const u=x+i*1.095,v=z+.27*rand();
      m.makeRotationY(heading+.09+rand()*.16);
      m.setPosition(u,.1,v);
      wheel(m);fairing(m,pick(paints));
      contact(copy.makeTranslation(0,.017,0).scale(size.set(.67,1,1.24)).premultiply(m));
      obstacles.push([u,v,.78,1.69]);
    }
  }
  const max = fleet.length + 2;
  const lampPool = batch(halo(true), spill, max, true);
  const underside = batch(shade, shadow, max, true);
  function vehicle(geos, auto) {
    const parts = {};
    const capacity = fleet.filter(a => a.auto === auto).length + 2;
    for (const [key, geo] of Object.entries(geos)) parts[key] = batch(geo, key === 'lamps' ? lights : shell, capacity, true);
    return (tint, jacket) => {
      parts.frame(m); parts.body(m, tint); parts.lamps(m);
      if (!auto) { parts.jacket(m, jacket); parts.rider(m); }
      underside(copy.makeTranslation(0, .017, 0).scale(size.set(auto ? 1.585 : .63, 1, auto ? 3.044 : 1.39)).premultiply(m));
      lampPool(copy.makeTranslation(0, .019, auto ? 6.4 : 3.98).scale(size.set(auto ? 1.92 : 1.16, 1, auto ? 4.76 : 3.34)).premultiply(m));
    };
  }
  const carAt = vehicle(sedan, true), scooterAt = vehicle(bike, false);
  const frustum = new T.Frustum(), view = new T.Matrix4(), bounds = new T.Sphere(new T.Vector3(), 10);
  return function update(t, night, hr = 12, camera) {
    if (camera) {
      camera.updateWorldMatrix(true, false);
      frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    }
    const daylight = T.MathUtils.smoothstep(hr, 4.8, 7.2) * (1 - T.MathUtils.smoothstep(hr, 18.7, 23.8));
    const density = .285 + .715 * daylight;
    for (const mesh of moving) mesh.count = 0;
    lights.color.setScalar(.644 + night * 1.135);
    spill.opacity = night * .302;
    for (const v of fleet) {
      if (v.threshold > density) continue;
      const s = (v.pos + t * v.road.speed) % v.road.length;
      place(m, v.road, s, v.lane + (v.auto ? 0 : .114 * sin(s * .16 + v.pos)));
      if (camera) {
        bounds.center.setFromMatrixPosition(m);
        if (!frustum.intersectsSphere(bounds)) continue;
      }
      if (v.auto) carAt(v.tint);
      else scooterAt(v.tint, v.jacket);
    }
    for (let i = 0; i < (hr > 22 || hr < 5 ? 1 : 2); i++) {
      cycleTrack(m, (t * 3.56 + 66 + i * 159) % (310 + 8 * PI));
      scooterAt(i ? 0x294879 : 0xebe5da, i ? 0xd4e1ee : 0xb72031);
    }
    for (const mesh of moving) {
      mesh.visible = mesh.count > 0 && (mesh.material !== spill || night > .02);
      if (mesh.count) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      }
    }
  };
}
