import * as T from 'three';
import {batch,canvas,texture} from './kit.js';

// Passenger lift at the west end of the library atrium. Shaft coordinates
// stay fixed in world space. The car, its two leaves and all interior trim
// move together. Each landing has its own independent pair of safety doors.
const center=69.6, gate=104.24, carDoor=104.034;
const half=.746, slide=.775;
const silver=0xbac2c3, dark=0x293339, edge=0x626f72, pale=0xf2efdc, ink=0x252d30;
const cabinLimit=103.664;
const halfPI=Math.PI/2;
const smooth=v=>v*v*(3-2*v);

export function buildLibraryLift(root,story){
  const base=story[0], top=story[3], shaft=new T.Group(), car=new T.Group();
  shaft.name='Thang máy thư viện';
  car.name='Cabin • Tầng 1 ↔ Tầng 4';
  root.add(shaft);
  shaft.add(car);
  shaft.position.z=center;
  car.position.y=base;
  const lower=new T.Group(), upper=new T.Group();
  lower.position.y=base; upper.position.y=top;
  shaft.add(lower,upper);
  const landings=[lower,upper];

  // A small brushed-metal texture plus direction-dependent reflection bands
  // keeps the steel legible when the player turns inside the enclosed car.
  const metal=canvas(256);
  metal.fillStyle='#d8dcdf';metal.fillRect(0,0,256,256);
  let seed=1971;
  const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(let i=0;i<800;i++){
    metal.fillStyle=rnd()>.48?'#ffffff24':'#141e2912';
    metal.fillRect(rnd()*268-42,rnd()*256,12+124*rnd(),.65);
  }
  const satin=new T.MeshPhongMaterial({map:texture(metal),shininess:72,specular:0x8995a1});
  satin.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 sight=normalize(vViewPosition);
      vec3 ray=inverseTransformDirection(reflect(-sight,normal),viewMatrix);
      float t=ray.z*.87+ray.x*.61+ray.y*.09;
      float broad=pow(max(0.,1.-abs(t-.35)),3.);
      float slim=pow(max(0.,1.-abs(t+.16)),18.);
      float strip=pow(max(0.,1.-abs(t-.71)),24.);
      float glint=pow(1.-abs(dot(normal,sight)),3.);
      vec3 tint=mix(vec3(1.06,.99,.9),vec3(.83,.95,1.1),smoothstep(-.78,.62,t));
      float env=.47+.31*ray.y+.39*broad+.34*slim+.35*strip;
      outgoingLight=outgoingLight*.38+diffuseColor.rgb*tint*env+.11*glint;
      #include <opaque_fragment>
    `);
  };
  const timber=canvas(512,256);
  timber.fillStyle='#cc9564';timber.fillRect(0,0,512,256);
  for(let k=0;k<600;k++){
    const x=rnd()*512;
    timber.strokeStyle=rnd()>.45?'#f4debb3d':'#441e0d35';
    timber.beginPath();timber.moveTo(x,0);timber.bezierCurveTo(x-7*rnd(),94,x+7*rnd(),182,x,256);timber.stroke();
  }
  const timberMap=texture(timber);
  const wood=new T.MeshLambertMaterial({map:timberMap,emissive:0x4d2e1e,emissiveMap:timberMap});
  const lining=new T.MeshLambertMaterial();
  lining.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight=outgoingLight*.46+diffuseColor.rgb*.48;
      #include <opaque_fragment>
    `);
  };
  const glow=new T.MeshBasicMaterial();
  function parts(group){
    const B=batch(group);
    B.addMat('steel',satin);B.addMat('shell',lining);B.addMat('wood',wood);B.addMat('glow',glow);
    return {
      box:(x,y,z,w,h,d,c,m='shell')=>B.box(x,y,z,w,h,d,c,0,m),
      rod:(a,b,d,c,m='steel')=>B.rod(a,b,d,c,m),
      done:B.finish
    };
  }
  function screen(group,map,x,y,z,w,h,a=halfPI){
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    mesh.position.set(x,y,z);mesh.rotation.y=a;group.add(mesh);
    return mesh;
  }
  const readout=canvas(384,144), digits=texture(readout);
  const display=canvas(768,624), info=texture(display);
  const buttons=canvas(384,1024), panel=texture(buttons);
  const landingButtons=[];
  let lastSign='', lastProgress=-1;
  function text(c,str,x,y,size,color='#fff9ec',bold=false){
    c.fillStyle=color;c.font=(bold?'bold ':'')+size+'px Arial';
    c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y);
  }
  const nameplate=canvas(1024,192);
  nameplate.fillStyle='#163858';nameplate.fillRect(0,0,1024,192);
  text(nameplate,'THANG MÁY',512,73,86,'#fffbee',true);
  text(nameplate,'THƯ VIỆN TẠ QUANG BỬU',512,149,36,'#d7e4ef');
  const nameMap=texture(nameplate);
  const staticParts=parts(shaft);
  const {box}=staticParts;
  const height=story[4]-base;
  box(101.798,base+height/2,0,.207,height,4.263,dark);
  for(const s of [-1,1]){
    box(102.965,base+height/2,s*1.862,2.754,height,.51,0xae9984);
    box(102.931,base+height/2,s*2.135,2.83,height,.06,0xc9c4b8);
    box(104.376,base+height/2,s*1.484,.162,height,1.312,0xe8ddca,'wood');
    for(const z of [.96,1.786,2.092])box(104.466,base+height/2,s*z,.016,height,.016,0x78604c);
    box(104.393,base+height/2,s*2.154,.185,height,.079,0x9da9aa,'steel');
  }
  for(let k=0;k<4;k++){
    const y=story[k];
    box(104.375,y+3.084,0,.16,1.493,1.666,0xe8ddca,'wood');
    if(k===1||k===2){
      box(104.359,y+1.176,0,.19,2.35,1.68,0xcdbca7,'wood');
      continue;
    }
    for(const s of [-1,1]){
      box(104.384,y+1.202,s*.809,.211,2.404,.13,silver,'steel');
      box(104.475,y+1.174,s*.881,.037,2.35,.024,dark);
      box(104.381,y+.095,s*1.497,.178,.185,1.27,edge,'steel');
      box(104.197,y+1.176,s*1.594,.192,2.352,.053,dark);
    }
    box(104.386,y+2.386,0,.223,.146,1.738,silver,'steel');
    box(104.314,y+.009,0,.421,.016,1.61,edge,'steel');
    for(let i=0;i<6;i++)box(104.137+i*.06,y+.018,0,.02,.012,1.558,silver,'steel');
    box(104.467,y+2.666,0,.065,.258,.669,dark);
    screen(shaft,digits,104.505,y+2.666,0,.624,.216);
    screen(shaft,nameMap,104.474,y+3.141,0,1.853,.346);
    // Call button and tactile direction arrow.
    box(104.476,y+1.212,1.214,.049,.532,.242,silver,'steel');
    box(104.506,y+1.248,1.214,.026,.408,.16,ink);
    const call=canvas(160,408);
    call.fillStyle='#1e2425';call.fillRect(0,0,160,408);
    text(call,k===0?'1':'4',80,69,72,'#fae8c4',true);
    text(call,k===0?'▲':'▼',80,179,62,'#d2d4d3',true);
    screen(shaft,texture(call),104.521,y+1.248,1.214,.16,.408);
    const plaque=canvas(384,768);
    plaque.fillStyle='#ece8d8';plaque.fillRect(0,0,384,768);
    plaque.fillStyle='#153b56';plaque.fillRect(0,0,384,365);
    text(plaque,'TẦNG',192,62,46,'#e7cf9b',true);
    text(plaque,k===0?'1':'4',192,228,240,'#fffaf0',true);
    text(plaque,k===0?'Sảnh chính':'Phòng đọc',192,431,49,'#182f43',true);
    text(plaque,k===0?'111':'411',192,543,64,'#944838',true);
    text(plaque,k===0?'Giáo trình':'Khoa học',192,639,41,'#364955');
    text(plaque,k===0?'Tham khảo':'Q – S',192,703,41,'#364955');
    box(104.477,y+1.644,-1.377,.075,1.327,.688,edge,'steel');
    screen(shaft,texture(plaque),104.52,y+1.644,-1.377,.635,1.27);
    const button=new T.Mesh(new T.CylinderGeometry(.05,.05,.02,28),new T.MeshBasicMaterial({color:0xbfc5bf}));
    button.rotation.z=-halfPI;button.position.set(104.542,y+1.116,1.214);
    landingButtons.push(button);shaft.add(button);
    staticParts.rod([104.552,y+1.116,1.214],[104.565,y+1.116,1.214],.082,silver);
  }
  staticParts.done();

  // Only the landing directly opposite the car opens. A separate interior
  // pair seals the car until its floor aligns with the landing threshold.
  function doors(parent,x){
    return [-1,1].map(side=>{
      const leaf=new T.Group();parent.add(leaf);
      const partsOfDoor=parts(leaf);
      partsOfDoor.box(x,1.153,0,.075,2.298,half+.002,side<0?0xc5c9c8:0xbcc4c7,'steel');
      partsOfDoor.box(x,1.153,-side*(half*.5-.006),.082,2.301,.012,0x292f30);
      partsOfDoor.box(x,.068,0,.081,.095,half,edge,'steel');
      partsOfDoor.done();
      return leaf;
    });
  }
  const landingDoors=landings.map(g=>doors(g,gate));
  const inner=doors(car,carDoor);
  function separate(pair,open){
    const offset=half*.5+slide*open;
    pair[0].position.z=-offset;pair[1].position.z=offset;
  }
  const fit=parts(car), cab=fit.box;
  cab(103.022,-.059,0,2.216,.155,2.495,0x222e35);
  cab(103.023,.018,0,2.131,.021,2.38,0xc2b3a0);
  for(const s of [-1,1]){
    cab(103,.031,s*.944,1.73,.008,.062,ink);
    cab(103+s*.832,.031,0,.062,.008,1.891,ink);
    cab(103,.031,s*.878,1.583,.009,.012,0xb9965c);
    cab(103+s*.782,.031,0,.012,.009,1.746,0xb9965c);
    cab(103,1.223,s*1.198,2.15,2.465,.085,edge);
    for(let j=0;j<3;j++){
      const x=102.316+j*.67;
      cab(x,1.21,s*1.141,.655,2.355,.053,j===1?0xd2d6cf:0xbfc6c4,'steel');
    }
    cab(103,.122,s*1.116,2.095,.194,.067,0x4b5052,'steel');
    cab(103,2.258,s*1.098,2.095,.054,.078,pale,'glow');
    cab(103,.926,s*1.104,2.095,.094,.047,dark);
    fit.rod([102.19,.912,s*1.028],[103.802,.912,s*1.028],.043,silver);
    for(const px of [102.19,103.802])fit.rod([px,.912,s*1.028],[px,.912,s*1.119],.041,edge);
    cab(103.942,1.151,s*.959,.079,2.321,.432,silver,'steel');
    cab(103.894,1.151,s*.747,.037,2.321,.042,dark);
    cab(103.913,1.157,s*1.161,.079,2.322,.043,ink);
  }
  cab(101.981,1.224,0,.098,2.448,2.377,0x4f5252);
  for(let j=-1;j<=1;j++){
    cab(102.041,1.206,j*.745,.04,2.338,.73,0xbfc6c6,'steel');
    cab(102.08,.504,j*.745,.044,.718,.728,0x976546,'wood');
  }
  cab(102.074,.109,0,.07,.184,2.31,edge,'steel');
  fit.rod([102.164,.912,-.96],[102.164,.912,.96],.043,silver);
  for(const z of [-.935,.935])fit.rod([102.071,.912,z],[102.163,.912,z],.043,edge);
  cab(102.083,1.654,0,.071,.801,.982,dark);
  screen(car,info,102.123,1.655,0,.932,.758);
  cab(103.944,2.372,0,.092,.16,2.32,edge,'steel');
  screen(car,digits,103.89,2.375,0,.36,.131,-halfPI);
  // Ceiling diffuser and trim. The ventilation slots are recessed.
  cab(103,2.487,0,2.22,.084,2.47,edge);
  for(let i=-1;i<=1;i++){
    cab(103,2.442,i*.693,1.885,.046,.663,0xaaaead,'steel');
    cab(103,2.41,i*.693,1.564,.023,.496,0xfbf9ee,'glow');
  }
  for(let i=-15;i<=15;i++)cab(102.063,2.282,i*.049,.012,.096,.016,ink);
  // Both floor selections and their actual lights share one dynamic map.
  cab(103.878,1.364,-.963,.04,1.117,.293,0x4c545b,'steel');
  screen(car,panel,103.852,1.371,-.963,.267,1.041,-halfPI);
  cab(103.38,1.369,-1.088,.33,1.063,.049,edge,'steel');
  screen(car,panel,103.38,1.376,-1.055,.302,1.044,0);
  fit.done();

  const state={phase:'idle',floor:0,target:0,y:base,elapsed:0,open:0};
  const levels=[base,top];
  function paint(){
    const p=(state.y-base)/(top-base), number=1+Math.round(p*3);
    const target=state.target*3+1;
    const arrow=state.phase==='travel'?(state.target?'▲':'▼'):'';
    const prefix=arrow?arrow+' ':'';
    const key=[number,target,state.phase].join('.');
    const changed=key!==lastSign;
    if(changed){
      lastSign=key;
      readout.fillStyle='#101920';readout.fillRect(0,0,384,144);
      text(readout,prefix+number,192,77,113,'#ffb149',true);digits.needsUpdate=true;
      buttons.fillStyle='#283135';buttons.fillRect(0,0,384,1024);
      text(buttons,'TẦNG',192,71,52,'#f0e6d2',true);
      for(let i=0;i<8;i++)for(let j=0;j<4;j++){
        buttons.fillStyle='#111819';buttons.beginPath();buttons.arc(105+i*25,146+j*16,5,0,2*Math.PI);buttons.fill();
      }
      for(const [floor,v] of [[4,376],[1,655]]){
        const active=floor===target;
        buttons.fillStyle=active?'#f7b359':'#121e22';buttons.beginPath();buttons.arc(192,v,110,0,2*Math.PI);buttons.fill();
        buttons.fillStyle=active?'#564122':'#b4bcbc';buttons.beginPath();buttons.arc(192,v,95,0,2*Math.PI);buttons.fill();
        text(buttons,''+floor,192,v+4,122,active?'#ffde90':'#283133',true);
      }
      text(buttons,'◀│▶    ▶│◀',192,902,45,'#e6e5db');
      panel.needsUpdate=true;
      landingButtons.forEach((b,i)=>b.material.color.set(i===state.target&&state.phase!=='idle'?0xffb54d:0xcbd3d3));
    }
    const progress=Math.round(p*120);
    if(progress===lastProgress&&!changed)return;
    lastProgress=progress;
    display.fillStyle='#0b1e2f';display.fillRect(0,0,768,624);
    display.fillStyle='#193348';display.fillRect(0,0,768,99);
    text(display,'THƯ VIỆN TẠ QUANG BỬU',384,52,41,'#eee7d5',true);
    text(display,prefix+number,384,235,210,'#ffcf73',true);
    display.fillStyle='#334d5e';display.fillRect(83,359,602,7);
    display.fillStyle='#f9c15a';display.fillRect(83,359,602*p,7);
    for(let i=0;i<4;i++){
      display.beginPath();display.arc(83+i*602/3,362,i===number-1?14:9,0,2*Math.PI);
      display.fillStyle=i<=number-1?'#ffcb6f':'#8093a1';display.fill();
      text(display,String(i+1),83+i*602/3,408,35,i===number-1?'#ffcb6f':'#bdc8cc',true);
    }
    text(display,target===1?'Tầng 1   ·   Sảnh chính':'Tầng 4   ·   Phòng đọc 411',384,493,38,'#faf6eb',true);
    text(display,state.phase==='travel'?'Thang đang di chuyển':state.phase==='closing'?'Cửa đang đóng':
      state.phase==='opening'?'Cửa đang mở':'Cửa ra ở phía sau bạn',384,565,30,'#adcad7');
    info.needsUpdate=true;
  }
  function transition(phase){state.phase=phase;state.elapsed=0;}
  function call(floor){
    if(state.phase!=='idle'&&state.phase!=='open')return;
    state.target=floor;
    if(state.floor===floor){
      if(state.phase==='idle')transition('opening');
    }else transition(state.open>0?'closing':'travel');
    paint();
  }
  function inside(x,z){return x>=102.41&&x<=cabinLimit&&Math.abs(z-center)<=.772;}
  function rider(x,z){
    if(!inside(x,z))return null;
    return {y:state.y+.029,upper:state.floor===1};
  }
  function near(x,z){
    return Math.abs(z-center)<2.43&&x>=101.55&&x<=106.91;
  }
  function interaction(x,z,isUpper){
    if(!near(x,z))return null;
    const here=+isUpper;
    if(inside(x,z)){
      if(state.phase!=='open'&&state.phase!=='idle')return null;
      return {label:here?'Xuống sảnh tầng 1':'Lên phòng đọc tầng 4',activate:()=>call(1-here)};
    }
    if(x<104.38||state.phase==='travel'||state.phase==='closing'||state.phase==='opening')return null;
    if(state.phase==='open'&&state.floor===here)return null;
    return {label:'Gọi thang máy',activate:()=>call(here)};
  }
  function status(x,z,isUpper){
    if(!near(x,z))return '';
    const riding=inside(x,z),here=+isUpper;
    if(state.phase==='travel')return (state.target?'Đang lên':'Đang xuống')+' · Tầng '+(1+Math.round(3*(state.y-base)/(top-base)));
    if(state.phase==='closing')return 'Đang đóng cửa';
    if(state.phase==='opening')return 'Đang mở cửa';
    if(state.phase==='open'&&state.floor===here){
      if(riding)return here?'Đã đến tầng 4':'Đã đến tầng 1';
      return 'Mời vào thang máy';
    }
    return '';
  }
  // The active landing replaces the old solid shaft collider. Doorway
  // clearance follows both sliding leaves. A closed car cannot be exited.
  function sample(x,z,isUpper){
    const d=Math.abs(z-center);
    if(d>2.399||x>104.727||x<101.46)return null;
    const onLevel=state.floor===+isUpper;
    if(inside(x,z)&&onLevel)return state.y+.029;
    if(onLevel&&state.phase==='open'&&x>cabinLimit&&d<.522)return state.y+.022;
    return false;
  }
  let last=-1;
  function update(t,camera){
    const dt=last<0?0:Math.max(0,t-last);
    last=t;
    const p=camera.position;
    const oldY=state.y;
    const onBoard=inside(p.x,p.z)&&Math.abs(p.y-state.y-1.63)<.75;
    const obstructed=p.x>cabinLimit&&p.x<104.8&&Math.abs(p.z-center)<.85&&Math.abs(p.y-state.y-1.63)<.9;
    state.elapsed+=dt;
    if(state.phase==='opening'){
      const amount=Math.min(1,state.elapsed/1.08);
      state.open=smooth(amount);
      if(amount===1)transition('open');
    }else if(state.phase==='open'){
      if(onBoard||obstructed||Math.hypot(p.x-105.7,p.z-center)<2.21)state.elapsed=0;
      if(state.elapsed>5.1)transition('closing');
    }else if(state.phase==='closing'){
      if(obstructed){
        state.target=state.floor;
        transition('opening');state.elapsed=1.08*state.open;
      }else{
        const amount=Math.min(1,state.elapsed/1.08);
        state.open=1-smooth(amount);
        if(amount===1)transition(state.target===state.floor?'idle':'travel');
      }
    }else if(state.phase==='travel'){
      // Constant cruise with symmetric acceleration and deceleration zones.
      const u=Math.min(1,state.elapsed/5.8),r=.23;
      const distance=u<r?u*u/(2*r):u>1-r?1-r-(1-u)**2/(2*r):u-r*.5;
      state.y=T.MathUtils.lerp(levels[state.floor],levels[state.target],distance/(1-r));
      if(u===1){
        state.floor=state.target;state.y=levels[state.floor];transition('opening');
      }
    }
    car.position.y=state.y;
    // No moving detail is visible behind the two closed landing leaves.
    // Keep it culled for the rest of the campus, even from the foyer.
    car.visible=onBoard||state.open>.0001;
    if(onBoard&&state.y!==oldY){
      // walking() sampled the previous tick. Apply the same-frame vertical
      // displacement to avoid a one-frame camera lag at low frame rates.
      p.y+=state.y-oldY;camera.updateMatrixWorld();
    }
    separate(inner,state.open);
    landingDoors.forEach((pair,i)=>separate(pair,i===state.floor?state.open:0));
    paint();
  }
  paint();
  return {interaction,rider,sample,status,update};
}
