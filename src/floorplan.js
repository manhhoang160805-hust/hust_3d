import {canvas} from './kit.js';

// Derive the inset from the collision surfaces so an open door in the model
// is also an opening on the plan. One small cached bitmap per floor.
export function floorPlan(nav){
  const panel=document.getElementById('plan'),toggle=document.getElementById('planToggle');
  const c=panel.getContext('2d');
  const cache=new Map();
  const floors={
    class:[182,-112,61,94,[[237,-103,'109'],[198,-83,'Sân trời'],[199,-48,'Sân trời'],[225,-23,'Sảnh']]],
    c2:[-86,-176,34,56,[[-72,-171,'Sân khấu'],[-72,-142,'C2'],[-72,-128,'Hội thảo'],[-57,-155,'Sảnh']]],
    lobby:[95,31,46,44,[[106,70,'Thang máy'],[118,38,'Lối vào'],[124,56,'Tầng 1']]],
    reading:[97,44,42,44,[[105,68,'Thang máy'],[118,58,'Thông tầng'],[118,81,'411']]]
  };
  let open=false,last='';
  toggle.onclick=()=>{open=!open;toggle.setAttribute('aria-expanded',String(open));panel.hidden=!open;last=''};
  function raster(room){
    const [x0,z0,w,h,labels]=floors[room.id];
    const scale=Math.min(356/w,376/h),dx=(400-w*scale)/2,dz=(410-h*scale)/2;
    const x=a=>dx+(a-x0)*scale,z=b=>dz+(b-z0)*scale;
    const map=canvas(400,410);
    for(let i=0;i<w*4;i++)for(let j=0;j<h*4;j++){
      const a=x0+i*.25,b=z0+j*.25;
      const ground=room.sample(a,b);
      if(ground==null)continue;
      map.fillStyle=ground===false?'#394752':room.id==='class'&&a<218?'#4b7363':'#98a5a8';
      map.fillRect(x(a),z(b),Math.ceil(.25*scale),Math.ceil(.25*scale));
    }
    map.fillStyle='#fad28d';
    for(const seat of room.seats??[]){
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
  return (walk,p,yaw,upper)=>{
    const room=walk&&nav.zone(p.x,p.z,upper);
    const available=!!room;
    toggle.hidden=!available;
    panel.hidden=!available||!open;
    if(panel.hidden)return;
    const key=[room.id,Math.round(p.x*10),Math.round(p.z*10),Math.round(yaw*65)].join('.');
    if(last===key)return;last=key;
    if(!cache.has(room.id))cache.set(room.id,raster(room));
    const {map,x,z}=cache.get(room.id);
    c.clearRect(0,0,400,410);c.drawImage(map.canvas,0,0);
    c.save();c.translate(x(p.x),z(p.z));c.rotate(-yaw);
    c.beginPath();c.moveTo(0,18);c.lineTo(12,-10);c.lineTo(0,-6);c.lineTo(-12,-10);c.closePath();
    c.fillStyle='#e52736';c.fill();c.lineWidth=3.2;c.strokeStyle='#fff';c.stroke();c.restore();
  };
}
