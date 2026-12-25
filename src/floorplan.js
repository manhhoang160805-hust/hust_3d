import {canvas} from './kit.js';

// Derive the inset from the collision surfaces so an open door in the model
// is also an opening on the plan. One small cached bitmap per floor.
export function floorPlan(nav,onFloor){
  const panel=document.getElementById('plan'),toggle=document.getElementById('planToggle');
  const c=panel.getContext('2d');
  const cache=new Map();
  const floors={
    c9:[-37,-96,10,9,[[-35.4,-94.8,'C9'],[-29.8,-88.7,'Chiếu nghỉ']]],
    class:[182,-112,61,94,[[237,-103,'109'],[198,-83,'Sân trời'],[199,-48,'Sân trời'],[225,-23,'Sảnh']]],
    c2:[-86,-176,34,56,[[-72,-171,'Sân khấu'],[-72,-142,'C2'],[-72,-128,'Hội thảo'],[-57,-155,'Sảnh']]],
    lobby:[95,31,46,44,[[106,70,'Thang máy'],[118,38,'Lối vào'],[124,56,'Tầng 1']]],
    reading:[97,44,42,44,[[105,68,'Thang máy'],[118,58,'Thông tầng'],[118,81,'411']]]
  };
  const links=document.getElementById('floorLinks');
  let active='';
  function dormPlan(room,f,wide){
    const [x,z]=room.entry;
    return [x-(wide?32:17),z+1.1,wide?64:34,24,[
      [x,z+3,'Tầng '+f],[x,z+17.8,'Thang bộ'],
      [x-7.7,z+13,String(f*100+4)],[x+7.7,z+13,String(f*100+5)]
    ]];
  }
  let open=false,last='',current;
  toggle.onclick=()=>{
    open=!open;
    toggle.setAttribute('aria-expanded',String(open));last='';
    // Rebuild the controls synchronously even if the previous frame was in
    // a different building and the browser is still compiling its shaders.
    if(current)draw(...current);
  };
  function raster(room,f,wide){
    const y=room.story?room.baseY+room.storyHeight*(f-1):.1;
    const [x0,z0,w,h,labels]=room.entry?dormPlan(room,f,wide):floors[room.id];
    const scale=Math.min(356/w,376/h),dx=(400-w*scale)/2,dz=(410-h*scale)/2;
    const x=a=>dx+(a-x0)*scale,z=b=>dz+(b-z0)*scale;
    const map=canvas(400,410);
    for(let i=0;i<w*4;i++)for(let j=0;j<h*4;j++){
      const a=x0+i*.25,b=z0+j*.25;
      const ground=room.sample(a,b,y);
      if(ground==null)continue;
      map.fillStyle=ground===false?'#394752':room.id==='class'&&a<218?'#4b7363':'#98a5a8';
      map.fillRect(x(a),z(b),Math.ceil(.25*scale),Math.ceil(.25*scale));
    }
    map.fillStyle='#fad28d';
    for(const seat of room.seats??[]){
      if(room.story&&Math.abs(y-seat.y)>.3)continue;
      map.fillRect(x(seat.x)-1.5,z(seat.z)-1.5,3,3);
    }
    map.textAlign='center';map.textBaseline='middle';map.font='600 21px Segoe UI';
    for(const [a,b,text] of labels){
      const extent=map.measureText(text).width+18;
      const cx=Math.max(extent/2,Math.min(400-extent/2,x(a)));
      map.fillStyle='#071a28dd';map.beginPath();map.roundRect(cx-extent/2,z(b)-15,extent,30,9);map.fill();
      map.fillStyle='#fff';map.fillText(text,cx,z(b));
    }
    return {x,z,map};
  }
  function draw(walk,p,yaw,upper,anchor){
    current=[walk,p,yaw,upper,anchor];
    const room=walk&&nav.zone(p.x,p.z,upper,anchor);
    const available=!!room;
    toggle.hidden=!available;
    panel.hidden=!available||!open;
    links.hidden=panel.hidden||!room?.story;
    if(panel.hidden)return;
    const f=room.story?.(anchor)??1;
    const wide=room.entry&&Math.abs(p.x-room.entry[0])>15;
    const page=room.id+'-'+f+(wide?'-long':'')+(room.elevator?'-'+(room.elevator.sample(104.2,69.6,upper)!==false):'');
    if(room.story&&active!==page){
      active=page;
      links.replaceChildren();
      for(let i=1;i<=room.floors;i++){
        const b=document.createElement('button');
        b.textContent=i;b.title='Hành lang tầng '+i;
        b.setAttribute('aria-label',b.title);b.setAttribute('aria-current',String(i===f));
        b.onclick=()=>{if(!links.hidden&&links.contains(b))onFloor(room,i)};
        links.append(b);
      }
    }
    const key=[page,Math.round(p.x*10),Math.round(p.z*10),Math.round(yaw*65)].join('.');
    if(last===key)return;last=key;
    if(!cache.has(page))cache.set(page,raster(room,f,wide));
    const {map,x,z}=cache.get(page);
    c.clearRect(0,0,400,410);c.drawImage(map.canvas,0,0);
    c.save();c.translate(x(p.x),z(p.z));c.rotate(-yaw);
    c.beginPath();c.moveTo(0,18);c.lineTo(12,-10);c.lineTo(0,-6);c.lineTo(-12,-10);c.closePath();
    c.fillStyle='#e52736';c.fill();c.lineWidth=3.2;c.strokeStyle='#fff';c.stroke();c.restore();
  }
  return draw;
}
