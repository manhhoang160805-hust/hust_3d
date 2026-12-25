import {c1Floor} from './levels.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {buildWorld,places} from './world.js';
import {blocks,lake} from './map-data.js';
import {inside,loadSurfaces} from './kit.js';
import {$,button,icon,maps,clock} from './ui.js';

const vec=(...a)=>new T.Vector3(...a);
const clamp=T.MathUtils.clamp;
async function start(){
  const stage=$('stage');
  const renderer=new T.WebGLRenderer({canvas:stage,antialias:false,powerPreference:'high-performance'});
  await loadSurfaces();
  const camera=new T.PerspectiveCamera(53,1,.18,1400);
  const world=buildWorld(renderer);
  const controls=new OrbitControls(camera,stage);
  controls.enableDamping=true;controls.dampingFactor=.12;
  controls.minDistance=2.1;controls.maxDistance=552;
  controls.rotateSpeed=.47;controls.zoomSpeed=.88;
  controls.screenSpacePanning=false;controls.maxPolarAngle=Math.PI*.59;
  let index=0,flight=null,walk=false,touring=false,tourAge=0,moving=null,yaw=0,pitch=0;
  let ratio=1,lastFrame=0,slow=0,frames=0,elapsed=0,walkPhase=0;
  const keys=new Set();
  const clockTick=clock(),updateMap=maps(visit);
  const cards=places.map(([name,short],i)=>{
    const node=document.createElement('button');node.title=name+' ('+(i+1)+')';
    node.innerHTML='<img draggable="false" alt="" src="'+previews[i]+'"><span>'+short+'</span>';
    node.onclick=()=>visit(i);
    $('cards').append(node);
    return node;
  });
  function destinations(show=false){
    $('destinations').setAttribute('aria-expanded',String(show));
    document.body.classList.toggle('places-open',show);
    if(show)cards[index].scrollIntoView({block:'nearest',inline:'nearest'});
  }
  $('destinations').onclick=()=>destinations(!document.body.classList.contains('places-open'));
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('footer'))destinations();
  });
  function updateSelection(){
    destinations();
    $('current').textContent=('0'+(index+1)).slice(-2);
    $('name').textContent=places[index][0];
    $('zone').textContent=places[index][2].toLocaleUpperCase('vi');
    cards.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    cards[index].scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
  }
  function fov(i){
    const base=i===1?63:i===6?58:i===0?55:53;
    return base+clamp((1.3-camera.aspect)*20,0,20);
  }
  function resize(){
    camera.aspect=innerWidth/innerHeight;
    camera.fov=walk?68:fov(index);camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2650000/(innerWidth*innerHeight)))*ratio);
    renderer.setSize(innerWidth,innerHeight,false);
  }
  window.addEventListener('resize',resize);resize();
  function mode(state){
    walk=state;moving=null;keys.clear();
    document.body.classList.toggle('walking',state);
    button('walk',state?'x':'walk',state?'Thoát đi bộ':'Đi bộ');
    controls.enabled=!state&&!flight;
    camera.fov=state?68:fov(index);camera.updateProjectionMatrix();
  }
  function tour(state){
    touring=state;tourAge=0;
    button('tour',state?'pause':'play',state?'Dừng lại':'Tham quan');
  }
  function visit(i,keep=false,immediate=false){
    if(!keep)tour(false);
    if(walk)mode(false);
    const pos=vec(...places[i][3]),target=vec(...places[i][4]);
    const distance=pos.distanceTo(camera.position);
    const duration=immediate||matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.min(2.9,.65+.0056*distance);
    index=i;updateSelection();tourAge=0;
    controls.enabled=false;controls.enableDamping=false;controls.update();controls.enableDamping=true;
    flight={from:camera.position.clone(),to:pos,begin:controls.target.clone(),end:target,
      f0:camera.fov,age:0,duration,lift:distance<40?0:Math.min(134,30+distance*.26)};
    if(!duration)fly(0);
  }
  function fly(dt){
    const f=flight;
    const p=f.duration?Math.min(1,(f.age+=dt)/f.duration):1;
    const t=p*p*(3-2*p);
    camera.position.lerpVectors(f.from,f.to,t);
    camera.position.y+=f.lift*Math.sin(t*Math.PI);
    controls.target.lerpVectors(f.begin,f.end,t);
    camera.lookAt(controls.target);
    camera.fov=T.MathUtils.lerp(f.f0,fov(index),t);
    camera.updateProjectionMatrix();
    if(p===1){flight=null;controls.enabled=true;controls.update()}
  }
  function cancel(){
    if(touring)tour(false);
    if(!walk&&flight){flight=null;controls.enabled=true;controls.update()}
  }
  controls.addEventListener('start',cancel);
  stage.addEventListener('wheel',cancel,{capture:true});
  const walkSpots=[
    [11,-269,11,-222],[112,6,119,49],[71.8,95,7,83],[-96.5,-10.16,-122,-11],
    [13,-114,13,-165],[171,-6,207,-56],[18,-193,13,-130]
  ];
  function toggleWalk(entry=false){
    if(walk&&!entry){visit(index,false,true);return}
    cancel();destinations();mode(true);
    if(entry){index=0;updateSelection()}
    const [x,z,a,b]=entry?[12.08,-234,10.4,-218]:walkSpots[index];
    camera.position.set(x,1.76,z);yaw=Math.atan2(a-x,b-z);pitch=entry?.012:index===3?.086:.045;
    walking(0);
  }
  function feasible(x,z){
    if(x< -152||x>265||z< -281||z>142||inside(x,z,lake))return false;
    if(Math.hypot(x-13,z+137)<8.4)return false;
    if(Math.abs(x+121)<.82&&Math.abs(z+11)>2.82&&z>-35.8&&z<5.6)return false;
    if(Math.abs(x+118.64)<2&&Math.abs(z+2.24)<2.2)return false;
    const d=Math.abs(x-11),q=-222-z;
    if(Math.hypot(x+8.8,z+238.4)<.92||Math.hypot(x-29.3,z+236.8)<.91)return false;
    if(d>7.1&&d<41.5&&z>-270.3&&z<-256.1)return false;
    if(Math.abs(d-2.4)<.58&&[-8.65,-3.3,2.53,10.21].some(a=>Math.abs(q-a)<.58))return false;
    if(x>-72&&x<94&&q>-9.65&&q<11.53)return d<6.3;
    if(q>11.53&&q<19.98&&d<13.4)return d<6.6||q>13.35&&d<12.3;
    if(z<-230&&d<6.6)return true;
    if(x>79&&x<157&&z>35&&z<89)return false;
    if(x>98&&x<138&&z>31&&z<36)return false;
    if(Math.abs(x-118)<4&&Math.abs(z-17)<1.1)return false;
    return !blocks.some(([n,a,b,w,d,,poly])=>n!=='C1'&&Math.abs(x-a)<w*.5+2&&Math.abs(z-b)<d*.5+2&&inside(x,z,poly));
  }
  const eye=(x,z)=>1.76+c1Floor(x,z);
  function passage(){
    const u=clamp(tourAge/27,0,1);
    const k=u-Math.sin(Math.PI*2*u)*.58/(2*Math.PI);
    const mix=T.MathUtils.smoothstep;
    const z=-273+k*80;
    const x=12.6-1.07*mix(k,0,.38)+1.38*mix(k,.72,1);
    const p=camera.position;
    p.set(x,eye(x,z)+.46*(1-mix(k,0,.19)),z);
    const dist=42-31*mix(k,0,.31)+18*mix(k,.82,1);
    const dy=.1162*(1-mix(k,.09,.39))+.096*mix(k,.21,.35)*(1-mix(k,.42,.5))-.055*mix(k,.56,.7);
    controls.target.set(x-dist*(.0476*(1-mix(k,.13,.32))+.09*Math.sin(k*9)*mix(k,.32,.58)),p.y+dist*dy,z+dist);
    camera.fov=T.MathUtils.lerp(fov(0),67,mix(k,0,.34));camera.updateProjectionMatrix();
  }
  function walking(dt){
    const down=(a,b)=>+(keys.has(a)||keys.has(b));
    const forward=down('KeyW','ArrowUp')-down('KeyS','ArrowDown');
    const right=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
    const d=dt*(down('ShiftLeft','ShiftRight')?7.3:2.7)/Math.max(1,Math.hypot(forward,right));
    const c=Math.cos(yaw),s=Math.sin(yaw),p=camera.position;
    const x=p.x+(forward*s-right*c)*d,z=p.z+(forward*c+right*s)*d;
    if(feasible(x,p.z))p.x=x;
    if(feasible(p.x,z))p.z=z;
    const walkingNow=forward||right;
    walkPhase+=d*4;
    p.y=eye(p.x,p.z)+(walkingNow?.038*Math.sin(walkPhase):0);
    controls.target.set(p.x+s*8,p.y+Math.tan(pitch)*8,p.z+c*8);
    camera.lookAt(controls.target);
  }
  stage.addEventListener('pointerdown',e=>{
    cancel();
    if(!walk)return;
    stage.setPointerCapture(e.pointerId);moving={x:e.clientX,y:e.clientY,id:e.pointerId};
  },{capture:true});
  stage.addEventListener('pointermove',e=>{
    if(!moving||moving.id!==e.pointerId)return;
    yaw+=(e.clientX-moving.x)*.005;pitch=clamp(pitch+(e.clientY-moving.y)*.004,-1.31,1.31);
    moving.x=e.clientX;moving.y=e.clientY;
  });
  stage.onlostpointercapture=()=>moving=null;
  document.querySelectorAll('[data-key]').forEach(n=>{
    n.onpointerdown=e=>{e.preventDefault();n.setPointerCapture(e.pointerId);keys.add(n.dataset.key)};
    n.onlostpointercapture=()=>keys.delete(n.dataset.key);
  });
  function zoom(k){
    cancel();const v=camera.position.clone().sub(controls.target);
    camera.position.copy(controls.target).add(v.multiplyScalar(k));
    controls.update();
  }
  $('plus').onclick=()=>zoom(.79);$('minus').onclick=()=>zoom(1.27);
  $('walk').onclick=()=>toggleWalk();
  $('tour').onclick=()=>{
    if(touring){tour(false);return}
    tour(true);visit(index,true);
  };
  $('home').onclick=()=>visit(index);
  $('unhide').onclick=()=>document.body.classList.remove('clean');
  $('guide').onclick=()=>{$('guidebox').showModal();tour(false)};
  $('mini').onclick=$('mapOpen').onclick=()=>{$('mapbox').showModal();tour(false)};
  document.querySelectorAll('dialog').forEach(d=>{
    d.querySelector('.close').onclick=()=>d.close();
    d.onclick=e=>{if(e.target===d)d.close()};
  });
  $('screen').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{document.body.classList.toggle('clean')}
  };
  document.onfullscreenchange=()=>{
    const full=!!document.fullscreenElement;
    $('screen').innerHTML='<i>'+icon(full?'collapse':'expand')+'</i>';
    $('screen').title=full?'Thoát toàn màn hình':'Toàn màn hình';
  };
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.target.type==='range'&&e.code.startsWith('Arrow'))return;
    if(walk&&/^(Key[WASD]|Arrow|Shift)/.test(e.code)){keys.add(e.code);e.preventDefault()}
    if(e.repeat)return;
    switch(e.code){
      case 'KeyC':toggleWalk(true);break;
      case 'KeyH':document.body.classList.toggle('clean');break;
      case 'KeyR':visit(index);break;
      case 'KeyM':$('mini').click();break;
      case 'KeyF':$('screen').click();break;
      case 'Escape':
        destinations();document.body.classList.remove('clean');
        if(walk)toggleWalk();else cancel();break;
      default:if(/^Digit[1-7]$/.test(e.code))visit(Number(e.code[5])-1);
    }
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>keys.clear());
  visit(0,false,true);
  function frame(now){
    const realDt=lastFrame?Math.min(.55,(now-lastFrame)/1000):0;
    const dt=Math.min(.105,realDt);
    lastFrame=now;elapsed+=Math.min(realDt,.14);
    if(flight)fly(realDt);
    else if(walk)walking(dt);
    else{
      if(touring){
        tourAge+=realDt;
        if(tourAge>=(index===0?27:7.6))visit((index+1)%places.length,true);
        else if(index===0)passage();
        else{
          const p=places[index][3],v=vec(...p).sub(controls.target);
          v.applyAxisAngle(vec(0,1,0),Math.sin(tourAge*.414)*(index===1?.036:.125));
          camera.position.copy(controls.target).addScaledVector(v,1-.065*Math.sin(tourAge*.414));
        }
      }
      controls.update();
      controls.target.x=clamp(controls.target.x,-155,275);controls.target.z=clamp(controls.target.z,-285,152);
      controls.target.y=clamp(controls.target.y,.6,68);camera.position.y=Math.max(1.53,camera.position.y);
      camera.lookAt(controls.target);
    }
    world.render(elapsed,clockTick(realDt),camera,controls.target);
    updateMap(camera,index,walk);
    if(frames===0)$('loading').hidden=true;
    if(frames++>15&&realDt>.049&&ratio>.68)slow++;
    else slow=Math.max(0,slow-1);
    if(slow>25){ratio=Math.max(.68,ratio*.81);slow=0;resize()}
    requestAnimationFrame(frame);
  }
  // Let the browser compile material variants in parallel on supported GPUs.
  if(renderer.extensions.has('KHR_parallel_shader_compile')){
    await renderer.compileAsync(world.scene,camera);
  }
  requestAnimationFrame(frame);
}
function failed(event){
  if(!$('loading').hidden){
    $('loading').textContent='Không thể mở cảnh 3D. Hãy bật WebGL 2 trong Chrome hoặc Edge. '+event.message;
  }
}
window.addEventListener('error',failed);
$('loading').style.backgroundImage='linear-gradient(#14213099,#142130e8),url('+previews[0]+')';
requestAnimationFrame(()=>requestAnimationFrame(()=>start().catch(failed)));
