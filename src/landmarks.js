import {c9} from './red-stairs.js';
import {batch} from './kit.js';
import {blocks} from './map-data.js';

// HUST blocks in the same metre grid as map-data.js. Fine details such as
// window reveals and handrails share instanced meshes across the three sites.
export function buildLandmarks(scene) {
  const {box, rod, tube, finish} = batch(scene);
  const where = id => blocks.find(row => row[0] === id);
  const white = 0xf7f6ee, concrete = 0xe3dfd3, trim = 0xc8c7bc;
  const red = 0xc3322a, frame = 0x2a393f, roof = 0xb6b6aa;
  const glass = [0x57747d, 0x66808c, 0x465762, 0x7b9197, 0x3b555e];
  let seed = 604;
  function rand() {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  }
  // Make the same façade detail usable on an east/west or north/south wall.
  const wall = (x, z, dx, dz) => (u, y, v, w, h, d, color, mat = 'base') =>
    box(x + u * dz + dx * v, y, z - u * dx + dz * v,
      dz ? w : d, h, dz ? d : w, color, 0, mat);
  function pane(front, u, y, w, h, setback = 0) {
    front(u, y, setback + 0.025, w + 0.15, h + 0.15, 0.07, frame);
    front(u, y, setback + 0.08, w, h, 0.055,
      glass[Math.floor(rand() * glass.length)], rand() < 0.29 ? 'glass' : 'base');
  }

  // C7. Eight storeys, two recessed courts, tall two-storey glazing and a
  // mechanical penthouse. Dimensions follow the E-shaped outline on the map.
  function modern() {
    const [, , , , , , poly] = where('C7');
    const east = Math.max(...poly.map(([x]) => x)), core = 219;
    const north = -111.4, south = -19.2;
    const mid = (north + south) / 2;
    const wings = [[183.2, north, -91], [183.2, -75.2, -56.2], [182.1, -39.4, south]];
    const paint = 0xf4f6f5;
    // The ground floor of the east spine is a traversable interior.
    function windows(front, length, count, openFrom=Infinity) {
      const pitch = length / count;
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) * pitch - length / 2;
        const wide = pitch * 0.59;
        const open=(i+.5)*pitch>openFrom;
        pane(front,u,open?6.05:4.15,wide,open?3:6.8);
        front(u, 4.27, 0.16, wide, 0.21, 0.19, frame);
        front(u - pitch / 2 + 0.25,open?6.12:4.18,0.21,0.38,open?4.06:7.94,0.48,concrete);
        for (let f = 0; f < 6; f++) {
          const y = 10.28 + 3.89 * f;
          pane(front, u, y, wide, 2.12);
          front(u, y - 0.54, 0.125, wide, 0.082, 0.09, frame);
          front(u, y - 1.18, 0.12, wide + 0.31, 0.105, 0.29, trim);
        }
      }
      front(0, 8.07, 0.19, length, 0.27, 0.48, concrete);
      front(0, 32.3, 0.01, length, 0.2, 0.3, white);
    }
    box((core + east) / 2, 18.16, mid, east - core, 27.92, south - north, paint);
    box((core + east) / 2, 32.14, mid, east - core - 0.5, 0.07, south - north - 0.5, roof);
    windows(wall(east, mid, 1, 0), south - north, 26,0);
    for (const z of [-83.1, -47.8]) windows(wall(core, z, -1, 0), 15.8, 4,0);
    for (const [west, a, b] of wings) {
      const z = (a + b) / 2, x = (west + core) / 2, d = b - a, w = core - west;
      box(x, 16.06, z, w, 32.12, d, paint);
      box(x, 32.14, z, w - 0.28, 0.07, d - 0.55, 0xd8d7cc);
      box(x, 32.35, z, w, 0.34, 0.18, trim);
      for (const [faceZ, normal] of [[a, -1], [b, 1]]) {
        const end = faceZ === north || faceZ === south ? east : core;
        if(faceZ===north){
          windows(wall((west+end)/2,faceZ,0,normal),end-west,17,0);
          for(let k=0;k<10;k++)pane(wall(west,north,0,-1),-1.8-3.56*k,2.08,2.25,2.85);
        }else windows(wall((west + end) / 2, faceZ, 0, normal), end - west, end === east ? 17 : 10,core-west);
        box((west + end) / 2, 32.4, faceZ - normal * 0.13, end - west, 0.6, 0.28, paint);
      }
      windows(wall(west, z - 4.5, -1, 0), 10.05, 3);
      box(west, 16.18, z + 0.83, 0.29, 32.36, 1.15, 0x778186);
      box(west - 0.24, 16.18, z + 5.54, 0.55, 32.36, 8.18, paint);
      for (let f = 1; f < 8; f++) box(west - 0.1, 0.24 + f * 3.97, z + 0.87, 0.81, 0.24, 1.22, white);
      box(west + 2.07, 32.79, z + 5.5, 4.27, 1.32, 8.22, paint);
      box(west + 2.07, 33.49, z + 5.5, 3.98, 0.1, 7.92, 0xa97057);
      for (let i = 1; i <= 5; i++) box(west + i * 5.84, 32.19, z, 0.05, 0.04, d - 0.59, roof);
    }
    for (const z of [-91.8, -38.8]) {
      box(230.4, 34.31, z, 20.4, 4.4, 26, paint);
      box(230.4, 36.57, z, 19.7, 0.13, 25.37, trim);
      for (let i = -3; i <= 3; i++) {
        pane(wall(220.2, z, -1, 0), i * 3.08, 34.01, 1.8, 1);
      }
      for (let i = 0; i < 11; i++) {
        const x = 222.2 + i * 1.64;
        box(x, 37.25, z - 4.8, 1.5, 1.28, 1.86, concrete);
        tube(x, 37.95, z - 4.8, 1.13, 0.19, 0x596869);
      }
      for (const x of [223.8, 229.5, 235.2]) {
        rod([x - 2.2, 37.42, z + 3.5], [x + 2.2, 37.42, z + 3.5], 1.66, 0x91a5a9);
      }
    }
  }

  // C9's east gable, two long teaching façades and open return stair.
  function teaching() {
    const [, , , , , , poly] = where('C9');
    const east = Math.max(...poly.map(([x]) => x)), west = -109.5;
    const z = c9.z, x = (east + west) / 2, w = east - west;
    const floor = f => c9.base+c9.height*f;
    box(x, 8.32, z, w, 16.64, 9.68, concrete);
    box(east - 0.24, 8.42, z, 0.48, 16.84, 12.84, white);
    box(-118.25, 8.41, -91.5, 17.5, 16.82, 21.6, white);
    box(-118.25, 16.91, -91.5, 17.9, 0.18, 22, roof);
    box(x, 16.81, z, w + 0.92, 0.35, 13.52, white);
    box(x, 17.03, z, w, 0.12, 12.63, roof);
    for (const s of [-1, 1]) {
      const front = wall(x, z + 4.84 * s, 0, s);
      const block = wall(-118.25, -91.5 + s * 10.8, 0, s);
      for (let f = 0; f < 4; f++) {
        const y = floor(f);
        front(0, y - 0.15, 0.8, w, 0.31, 1.66, white);
        front(0, y + 1.05, 1.56, w, 0.078, 0.086, red);
        for (let j = 1; j < 5; j++) front(0, y + j * 0.2, 1.56, w, 0.027, 0.04, 0xa35142);
        for (let i = -1; i <= 1; i++) {
          pane(block, i * 4.4, y + 2.06, 3.62, 2.39);
          block(i * 4.4, y + 2.06, 0.14, 0.12, 2.39, 0.12, trim);
        }
        for (let i = 0; i < 16; i++) {
          const u = (i - 7.5) * w / 16;
          pane(front, u, y + 2.07, 3.62, 2.32);
          front(u, y + 2.07, 0.13, 0.082, 2.34, 0.09, frame);
          front(u, y + 2.67, 0.13, 3.68, 0.07, 0.09, frame);
          front(u, y + 0.92, 0.1, 3.92, 0.12, 0.41, white);
          front(u - 2.2, y + 2.03, 1.5, 0.18, 4.1, 0.19, white);
          front(u, y + 0.55, 1.55, 0.054, 1.1, 0.055, red);
        }
      }
    }
    for (let f = 0; f < 4; f++) {
      const side = wall(-127, -91.5, -1, 0);
      for (let k = -2; k <= 2; k++) pane(side, k * 3.9, floor(f) + 2.02, 2.72, 2.19);
    }
    const flight = c9.run, near = east + c9.landing, far = near + flight;
    const gable = wall(east, z, 1, 0);
    for(let j=0;j<2;j++){
      const y=.096+j*.145;
      box(east+.96,y+.073,z+2.83-.37*j,1.86,.145,.43,trim);
      box(east+.96,y+.15,z+3-.37*j,1.86,.015,.053,red);
    }
    for (const a of [near, far]) box(a, 8.44, z, 0.53, 16.88, 0.54, white);
    box(east + 4, 16.83, z, 8.31, 0.28, 5.45, white);
    // Each half landing has a separate flight with treads, stringer and five
    // intermediate guard wires. The rail follows the actual incline.
    function rail(a, b, posts) {
      for (let k = 1; k <= 6; k++) {
        const rise = k * 0.18;
        rod([a[0], a[1] + rise, a[2]], [b[0], b[1] + rise, b[2]],
          k === 6 ? 0.08 : 0.031, red, 'base', true);
      }
      for (let k = 0; k <= posts; k++) {
        const f = k / posts;
        box(a[0] + (b[0] - a[0]) * f, a[1] + 0.54 + (b[1] - a[1]) * f,
          a[2] + (b[2] - a[2]) * f, 0.054, 1.12, 0.06, red);
      }
    }
    for (let f = 0; f < 4; f++) {
      const y = floor(f);
      gable(0, y + 1.6, 0.07, 3.65, 3.2, 0.18, frame);
      for (let i = -1.5; i <= 1.5; i++) {
        gable(i * 0.88, y + 1.33, 0.19, 0.82, 2.64, 0.12, f ? trim : 0xc99e61);
      }
      box(east + 0.96, y - 0.13, z, 1.93, 0.26, 4.5, white);
      for (const s of (f?[-1,1]:[-1])) rail([east, y, z + s * 2.2], [near, y, z + s * 2.2], 2);
      if (f === 3) break;
      const half = y + 2.05;
      box(far + 0.94, half - 0.13, z, 1.89, 0.26, 4.5, white);
      rail([far + 1.85, half, z - 2.2], [far + 1.85, half, z + 2.2], 4);
      for (const s of [-1, 1]) {
        const a = s > 0 ? near : far, b = s > 0 ? far : near;
        const h = s > 0 ? y : half;
        rail([far, half, z + s * 2.2], [far + 1.85, half, z + s * 2.2], 2);
        for (const dz of [0.14, 2.2]) rail([a, h, z + s * dz], [b, h + 2.05, z + s * dz], 4);
        for (let i = 0; i < 13; i++) {
          const u = (i + 0.5) / 13;
          box(a + (b - a) * u, h + u * 2.05 - 0.11, z + s * 1.13, 0.326, 0.38, 2.20, white);
        }
      }
    }
  }

  // C2 assembly hall. Model the entrance on the east and the long wall
  // overlooking Trần Đại Nghĩa square on the west. Roof and bays are estimates.
  function auditorium() {
    const [, x, z, width, length] = where('C2');
    box(x, 0.51, z, width, 1.02, length, trim);
    // Hollow enclosure. The central east opening leads all the way through
    // the foyer into the cross aisle in c2-interior.js.
    box(x - 15.78, 5.31, z, .24, 9.41, 72, concrete);
    box(x + 15.78, 7.28, z, .24, 5.39, 72, concrete);
    for (const s of [-1, 1]) {
      box(x, 5.31, z + s * 35.88, 31.39, 9.41, .24, concrete);
      box(x + 15.78, 2.79, z + s * 28.45, .24, 3.73, 15.1, concrete);
      box(x + 15.78, 1.32, z + s * 12.54, .24, .6, 16.72, concrete);
    }
    box(x, 10.12, z, width + 0.69, 0.47, length + 0.29, white);
    box(x, 10.36, z, width, 0.08, length - 0.6, roof);
    box(x - 0.8, 11.75, z + 0.8, 25.3, 3.1, 47.8, white);
    box(x - 0.8, 13.35, z + 0.8, 25.78, 0.24, 48.1, trim);
    for (let i = -8; i <= 8; i++) box(x - 0.8, 13.52, z + 0.8 + i * 2.83, 25.8, 0.12, 0.12, roof);
    for (const s of [-1, 1]) {
      const long = wall(x + s * 15.9, z, s, 0);
      const short = wall(x, z + s * 36, 0, s);
      long(0, 5.11, 0.95, 72.5, 0.38, 2.15, white);
      for (let i = -8; i <= 8; i++) {
        const u = i * 4.18;
        if (s === 1 && i === 0) long(u, 7.48, 1.37, .39, 5.03, .58, white);
        else long(u, 5.26, 1.37, 0.39, 9.68, 0.58, white);
        long(u, 9.69, 0.79, 0.4, 0.33, 1.71, concrete);
        if (i === 8) continue;
        const center = u + 2.09;
        pane(long, center, 7.36, 3.53, 3.13);
        const openGallery = s === 1 && Math.abs(center) < 20.9;
        if (!openGallery) pane(long, center, 2.91, 3.49, 3.56);
        for (const y of [2.9, 7.36]) {
          if (openGallery && Math.abs(center) < 4.18 && y < 5) continue;
          long(center, y, 0.15, 0.09, 3.54, 0.11, trim);
          long(center, y + 0.93, 0.15, 3.58, 0.09, 0.11, trim);
        }
        long(center, 4.77, 1.12, 1.21, 0.08, 0.31, white, 'light');
      }
      for (let j = -3; j <= 3; j++) {
        const u = j * 4.18;
        pane(short, u, 3.03, 3.33, 3.5);
        pane(short, u, 7.26, 3.33, 2.89);
        short(u, 7.26, 0.14, 0.12, 3.03, 0.15, white);
        short(u, 3.03, 0.14, 0.12, 3.65, 0.15, white);
        short(u + 2.09, 5.22, 0.27, 0.41, 9.64, 0.7, white);
      }
      for (let i = 0; i < 6; i++) {
        long(0, 0.55 - i * 0.075, 2.3 + i * 0.36, 25.9 + 0.57 * i, 0.95 - i * 0.15, 0.38, 0x777970);
      }
      long(0, 0.57, 1.85, 26.0, 0.9, 0.72, trim);
      long(0, 4.93, 2.12, 25.4, 0.53, 4.39, white);
      long(0, 5.27, 4.29, 25.54, 0.22, 0.17, trim);
      for (let i = -3; i <= 3; i++) {
        if (s === 1 && i === 0) continue;
        long(i * 4.16, 2.67, 3.43, 0.41, 4.45, 0.41, white);
      }
    }
  }
  modern();
  teaching();
  auditorium();
  const updateLights = finish();
  return (_seconds, night) => updateLights(night);
}
