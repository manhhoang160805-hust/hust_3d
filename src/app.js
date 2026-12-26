import {journeys} from './journeys.js';
import {eventsAt,around} from './experiences.js';
import {floorPlan} from './floorplan.js';
import {navigation} from './navigation.js';
import {c1Floor} from './levels.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {buildWorld,places} from './world.js';
import {loadSurfaces} from './kit.js';
import {$,button,icon,maps,clock} from './ui.js';

const vec=(...a)=>new T.Vector3(...a);
const clamp=T.MathUtils.clamp;
async function start(){
  const stage=$('stage');
  const renderer=new T.WebGLRenderer({canvas:stage,antialias:false,powerPreference:'high-performance'});
  await loadSurfaces();
  const camera=new T.PerspectiveCamera(53,1,.18,1400);
  const world=buildWorld(renderer);
  const nav=navigation(world);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const plan=floorPlan(nav,(room,floor,spot=room.hall)=>enter(spot,false,room.baseY+room.storyHeight*(floor-1)));
  let eyeLevel=1.62;
  $('steady').checked=reduced.matches;
  $('eyeLevel').oninput=e=>{
    eyeLevel=Number(e.target.value)/100;
    $('levelValue').textContent=eyeLevel.toFixed(2).replace('.',',')+' m';
  };
  const velocity=new T.Vector2();
  let upper=false,seat=null,action=null,standing=null,heading='',anchor=0;
  // Keep the same apparent scale on the longest edge when a phone rotates.
  const firstFov=()=>2*Math.atan(Math.tan(Number($('viewAngle').value)*Math.PI/360)/Math.max(1,camera.aspect))*180/Math.PI;
  $('viewAngle').oninput=e=>{
    $('angleValue').textContent=e.target.value+'°';
    if(walk){camera.fov=firstFov();camera.updateProjectionMatrix()}
  };
  const controls=new OrbitControls(camera,stage);
  controls.enableDamping=true;controls.dampingFactor=.12;
  controls.minDistance=2.1;controls.maxDistance=552;
  controls.rotateSpeed=.47;controls.zoomSpeed=.88;
  controls.screenSpacePanning=false;controls.maxPolarAngle=Math.PI*.59;
  let index=0,flight=null,walk=false,touring=false,tourAge=0,moving=null,yaw=0,pitch=0;
  let ratio=1,lastFrame=0,slow=0,fast=0,frames=0,elapsed=0,walkPhase=0;
  const keys=new Set();
  const clockTick=clock();
  let hour=clockTick(0),events=eventsAt(hour);
  const guide=journeys(world,routeImages,(point,v)=>{
    if(v!==null){
      hour=clockTick.set(v);events=eventsAt(hour);
      world.arena.reset();
      world.arena.setActive(events.arena);nav.byId.c2.ceremony(events.graduation,elapsed);
    }
    index=point.index;
    const spot=camera.aspect<.79&&point.portrait?point.portrait:point.spot;
    enter(spot,point.upper,point.floor,true);
  },()=>{tour(false);keys.clear();velocity.set(0,0);destinations()});
  const updateMap=maps(visit,go,guide);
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
    camera.fov=walk?firstFov():fov(index);camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2650000/(innerWidth*innerHeight)))*ratio);
    renderer.setSize(innerWidth,innerHeight,false);
  }
  window.addEventListener('resize',resize);resize();
  function mode(state){
    walk=state;moving=null;keys.clear();
    document.body.classList.toggle('walking',state);
    button('walk',state?'x':'walk',state?'Thoát đi bộ':'Đi bộ');
    controls.enabled=!state&&!flight;
    seat=null;upper=false;heading='';velocity.set(0,0);anchor=0;action=null;
    $('interact').hidden=true;$('rideStatus').hidden=true;
    document.body.classList.remove('seated');
    camera.near=state ? .065 : .18;
    camera.fov=state?firstFov():fov(index);camera.updateProjectionMatrix();
  }
  function tour(state){
    touring=state;tourAge=0;
    button('tour',state?'pause':'play',state?'Dừng lại':'Tham quan');
  }
  function visit(i,keep=false,immediate=false){
    guide.close();
    if(!keep)tour(false);
    if(walk){mode(false);immediate=true}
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
    [11,-269,11,-222],[114.95,30.65,114.95,52,.06],[71.8,95,7,83],[-96.5,-10.16,-122,-11],
    [13,-114,13,-165],[225.38,-9.1,225.4,-35,.078],[18,-193,13,-130],[468,-52.1,468,-40,.21]
  ];
  function enter(spot,high=false,startY=.1,onRoute=false){
    if(!onRoute)guide.close();
    cancel();destinations();mode(true);upper=high;
    const [x,z,a,b,tilt=.012]=spot;
    const height=nav.sample(x,z,upper,startY);
    if(height===false)console.warn('Góc nhìn bị chặn',x,z);
    anchor=height===false ? .1 : height;
    camera.position.set(x,anchor+eyeLevel,z);
    yaw=Math.atan2(a-x,b-z);pitch=tilt;
    updateSelection();walking(0);plan(true,camera.position,yaw,upper,anchor);
  }
  const doorways=[
    ['C1',0,[11,-248,11,-221,.084]],
    ['C2',4,[-47,-155,-71.9,-155,.09]],
    ['C7',5,walkSpots[5]],
    ['Thư viện',1,walkSpots[1]],
    ['B6',7,[326,-179.5,326,-169.1,.19]],['B8',7,nav.byId.b8.entry],['B10',7,walkSpots[7]],['B9',7,[404,-130,404,-119.5,.19]]
  ];
  for(const [name,id,spot] of doorways){
    const b=document.createElement('button');
    b.innerText=name;
    b.onclick=()=>{$('inside').close();index=id;enter(spot)};
    $('doorways').append(b);
  }
  function toggleWalk(){
    if(walk){visit(index,false,true);return}
    enter(walkSpots[index]);
  }
  function go(id){
    const item=nav.landmarks.find(m=>m.id===id);
    if(id==='sport'){index=7;enter([367,-60,383,-85,.062]);return}
    if(!item)return;
    if($('inside').open)$('inside').close();
    index=item.index;
    enter(item.spot,id==='reading');
    if(!reduced.matches)stage.animate([{opacity:.16},{opacity:1}],{duration:270});
  }
  for(const [i,item] of nav.landmarks.entries()){
    const el=document.createElement('button');
    el.id='enter-'+item.id;el.type='button';
    const photo=interiors[i];
    el.innerHTML='<img alt="" src="'+photo+'"><span><small>'+item.detail+'</small>'+item.title+'</span><kbd>'+item.key+'</kbd>';
    el.onclick=()=>go(item.id);
    if(item.id==='b8')$('roomList').prepend(el);
    else $('roomList').append(el);
  }
  $('rooms').onclick=()=>{tour(false);destinations();keys.clear();velocity.set(0,0);$('inside').showModal()};
  function interact(){
    if(!walk)return;
    if(seat){
      const {x,z,rotation,tilt}=standing;
      camera.position.set(x,anchor+eyeLevel,z);yaw=rotation;pitch=tilt;
      seat=null;
    }else if(action?.seat){
      standing={x:camera.position.x,z:camera.position.z,rotation:yaw,tilt:pitch};
      seat=action.seat;
      camera.position.set(seat.x,seat.y+1.18+(eyeLevel-1.62)*.47,seat.z);
      yaw=seat.yaw;pitch=nav.location(seat.x,seat.z,upper,anchor)?.id==='c2'?.085:-.047;
    }else if(action?.activate){action.activate();roomInfo();return}
    else return
    if(!$('steady').checked)stage.animate([{opacity:.63},{opacity:1}],{duration:190});
    document.body.classList.toggle('seated',!!seat);
    velocity.set(0,0);keys.clear();walking(0);
  }
  $('interact').onclick=interact;
  function roomInfo(){
    const {x,z}=camera.position;
    const location=nav.location(x,z,upper,anchor);
    const status=nav.byId.lobby.elevator.status(x,z,upper);
    const badge=$('rideStatus');
    badge.hidden=!status||!!nav.byId.lobby.elevator.rider(x,z);
    if(badge.textContent!==status)badge.textContent=status;
    const outdoors=location?null:around(x,z,events,world);
    const byHall=Math.abs(x+51)<12&&Math.abs(z+155)<15;
    const label=outdoors?.[0]||(location?.id==='c2'&&events.graduation?'Lễ tốt nghiệp':location?.title)||(byHall?'Lối vào Hội trường C2':places[index][0]);
    const zone=(outdoors?.[1]||location?.detail||places[index][2]).toLocaleUpperCase('vi');
    if(label!==heading||$('zone').textContent!==zone){
      heading=label;
      $('name').textContent=label;
      $('zone').textContent=zone;
    }
    action=seat?{label:'Đứng lên'}:guide.action(x,z,events)||nav.interaction(x,z,upper,anchor,yaw);
    $('interact').hidden=!action;
    if(action&&$('verb').textContent!==action.label)$('verb').textContent=action.label;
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
    const c=Math.cos(yaw),s=Math.sin(yaw),p=camera.position;
    const ride=nav.byId.lobby.elevator.rider(p.x,p.z);
    if(ride){
      anchor=ride.y;upper=ride.upper;
      p.y=anchor+eyeLevel;
    }
    if(seat)p.y=seat.y+1.18+(eyeLevel-1.62)*.47;
    if(!seat && dt>0){
      const speed=(down('ShiftLeft','ShiftRight')?3.44:1.52)/Math.max(1,Math.hypot(forward,right));
      velocity.x=T.MathUtils.damp(velocity.x,(forward*s-right*c)*speed,15,dt);
      velocity.y=T.MathUtils.damp(velocity.y,(forward*c+right*s)*speed,15,dt);
      const oldX=p.x,oldZ=p.z;
      const steps=Math.max(1,Math.ceil(velocity.length()*dt/.075));
      for(let i=0;i<steps&&velocity.lengthSq()>.00001;i++){
        for(const axis of ['x','z']){
          const step=dt*(axis==='x'?velocity.x:velocity.y)/steps;
          const floor=nav.sample(p.x+(axis==='x'?step:0),p.z+(axis==='z'?step:0),upper,anchor);
          if(floor!==false&&Math.abs(floor-anchor)<.275){
            p[axis]+=step;anchor=floor;
          }
        }
      }
      const distance=Math.hypot(p.x-oldX,p.z-oldZ);
      walkPhase+=distance*4.58;
      const bob=$('steady').checked?0:Math.min(1,distance/(dt*1.34))*.025*Math.sin(walkPhase*2);
      p.y=T.MathUtils.damp(p.y,anchor+eyeLevel+bob,21,dt);
    }
    controls.target.set(p.x+s*8,p.y+Math.tan(pitch)*8,p.z+c*8);
    camera.lookAt(controls.target);roomInfo();
  }
  stage.addEventListener('pointerdown',e=>{
    cancel();
    if(!walk)return;
    stage.setPointerCapture(e.pointerId);moving={x:e.clientX,y:e.clientY,id:e.pointerId};
  },{capture:true});
  stage.addEventListener('pointermove',e=>{
    if(!moving||moving.id!==e.pointerId)return;
    const sensitivity=firstFov()*Math.PI/(180*Math.max(340,innerHeight))*(e.pointerType==='touch'?2.95:1.82);
    yaw+=(e.clientX-moving.x)*sensitivity;
    pitch=clamp(pitch+(e.clientY-moving.y)*sensitivity,-1.31,1.31);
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
  $('storyHelp').onclick=()=>{$('agenda').close();$('guide').click()};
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
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if($('inside').open&&!e.repeat){
      const item=nav.landmarks.find(m=>'Key'+m.key===e.code);
      if(item){go(item.id);return}
      if(e.code==='KeyI'){$('inside').close();return}
    }
    if(document.querySelector('dialog[open]'))return;
    if(e.target.type==='range'&&e.code.startsWith('Arrow'))return;
    if(walk&&/^(Key[WASD]|Arrow|Shift)/.test(e.code)){keys.add(e.code);e.preventDefault()}
    if(e.repeat)return;
    switch(e.code){
      case 'Space':if(!e.target.closest('button,input')){e.preventDefault();guide.open()}break;
      case 'KeyX':guide.capture();break;
      case 'BracketLeft':guide.move(-1);break;
      case 'BracketRight':guide.move(1);break;
      case 'KeyN':if(!$('planToggle').hidden)$('planToggle').click();break;
      case 'KeyI':$('rooms').click();break;
      case 'KeyE':interact();break;
      case 'KeyH':document.body.classList.toggle('clean');break;
      case 'KeyR':visit(index);break;
      case 'KeyM':$('mini').click();break;
      case 'KeyF':$('screen').click();break;
      case 'Escape':
        destinations();document.body.classList.remove('clean');
        if(seat)interact();else if(walk)toggleWalk();else cancel();break;
      default:{
        const item=nav.landmarks.find(m=>'Key'+m.key===e.code);
        if(item)go(item.id);
        else if(/^Digit[1-8]$/.test(e.code))visit(Number(e.code[5])-1);
      }
    }
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>{keys.clear();velocity.set(0,0)});
  visit(0,false,true);
  function frame(now){
    // The opaque panels use a static backdrop. While one is open, avoid
    // rendering the full campus behind it or advancing timed interactions.
    if(frames>0&&document.querySelector('dialog[open]')){
      if($('mapbox').open)updateMap(camera,index,walk);
      lastFrame=now;keys.clear();requestAnimationFrame(frame);return;
    }
    const realDt=lastFrame?Math.min(.55,(now-lastFrame)/1000):0;
    const dt=Math.min(.105,realDt);
    lastFrame=now;elapsed+=Math.min(realDt,.14);
    const previous=events;
    hour=clockTick(realDt);events=eventsAt(hour);
    if(walk&&previous.arena!==events.arena){
      world.arena.setActive(events.arena);
      const p=camera.position;
      if(world.arena.blocked(p.x,p.z))enter(world.arena.spot,false,.1,true);
    }
    if(previous.graduation!==events.graduation){
      const p=camera.position,room=nav.byId.c2;
      room.ceremony(events.graduation,elapsed);
      if(walk&&events.graduation&&Math.hypot(p.x+68.2,p.z+169.8)<2&&room.sample(p.x,p.z)===false)enter(room.diplomaSpot,false,.1,true);
    }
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
      controls.target.x=clamp(controls.target.x,-155,518);controls.target.z=clamp(controls.target.z,-285,152);
      controls.target.y=clamp(controls.target.y,.6,68);camera.position.y=Math.max(1.53,camera.position.y);
      camera.lookAt(controls.target);
    }
    world.render(elapsed,hour,camera,controls.target,events,ratio<=.82);
    guide.after(stage,hour,upper,camera.position);
    if($('mapbox').open||document.body.classList.contains('places-open'))updateMap(camera,index,walk);
    plan(walk,camera.position,yaw,upper,anchor);
    if(frames===0)$('loading').hidden=true;
    // React to sustained frame times, not a single shader compilation.
    // Restore detail after moving from a heavy outdoor view into a room.
    if(frames++>15&&!document.hidden){
      slow=realDt>.048&&ratio>.68 ? slow+1 : Math.max(0,slow-1);
      fast=realDt<.022&&ratio<1 ? fast+1 : 0;
      if(slow>24||fast>140){
        ratio=slow>24?Math.max(.68,ratio*.81):Math.min(1,ratio*1.13);
        slow=fast=0;resize();
      }
    }
    requestAnimationFrame(frame);
  }
  // Let the first render compile only visible materials for the actual HDR
  // target. Compiling every room against the screen generated unused variants.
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
