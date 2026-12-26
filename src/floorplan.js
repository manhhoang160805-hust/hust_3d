import {canvas} from './kit.js';

const ink='#152938',paper='#faf7ed',teal='#8cd6cd',honey='#efc37f';
function title(map,left,right){
  map.fillStyle=ink;map.fillRect(0,0,400,410);
  map.textBaseline='middle';map.textAlign='left';map.font='700 26px "Segoe UI", sans-serif';
  map.fillStyle='#fff';map.fillText(left,16,25,191);
  map.font='600 24px "Segoe UI", sans-serif';map.fillStyle='#b5e3df';map.textAlign='right';
  map.fillText(right,384,26,176);
  map.fillStyle='#344e5a';map.fillRect(16,48,368,2);
}
function b8Room(plan,f,side,mask){
  const {X,Z0,offset,width,depth,cupboards,table,chair}=plan;
  const cx=X+side*offset,number=f*100+(side<0?7:8);
  const map=canvas(400,410),scale=302/depth;
  const u=x=>200+x*scale,v=z=>364+z*scale;
  const x=a=>u(a-cx),z=b=>v(b-Z0);
  const metric=m=>String(m).replace('.',',');
  title(map,'B8 · P. '+number,metric(width)+' × '+metric(depth)+' m');
  // Draw in the same local metre grid as the room kit. Leave the central
  // passage empty so the user's position stays visible between the bunks.
  function rect(color,a,b,w,d,r=0){
    map.fillStyle=color;
    if(!r){map.fillRect(u(a-w/2),v(b-d/2),scale*w,scale*d);return;}
    map.beginPath();map.roundRect(u(a-w/2),v(b-d/2),scale*w,scale*d,r*scale);map.fill();
  }
  function line(color,a,b,c,d,weight=2){
    map.strokeStyle=color;map.lineWidth=weight;map.beginPath();
    map.moveTo(u(a),v(b));map.lineTo(u(c),v(d));map.stroke();
  }
  function label(txt,s,b,tint){
    const y=v(b);
    map.font='600 22px "Segoe UI", sans-serif';map.textAlign='center';
    map.fillStyle=tint;map.fillText(txt,200+s*151,y,84);
    map.fillRect(200+s*100-3,y-9,6,18);
  }
  const half=width*.5;
  rect(paper,0,-depth/2,width,depth);
  for(let i=.6;i<depth;i+=.6)line('#e9e6db',-half,-i,half,-i,1);
  for(let i=-half+.6;i<half-.01;i+=.6)line('#e9e6db',i,-depth,i,0,1);
  const wall='#788c94',edge='#586c74',door=1.08;
  line(wall,-half,-depth,half,-depth,6);
  // The 2.14 m rear window is offset to clear the shower partition.
  line('#e5f6f8',-1.6,-depth,.54,-depth,5);
  line('#579599',-1.6,-depth,.54,-depth,1.5);
  line(edge,-.53,-depth-.075,-.53,-depth+.075,2);
  for(const s of [-1,1]){
    line(wall,half*s,-depth-.06,half*s,.075,6);
    line(wall,half*s,0,s*door/2,0,6);
    // Two outward-opening leaves are parked against the gallery wall.
    line(honey,s*.59,.19,s*1.14,.19,3.4);
    line(edge,s*.56,-.07,s*.56,.195,3);
  }
  map.textAlign='center';map.font='600 22px "Segoe UI", sans-serif';
  map.fillStyle='#f8efe0';map.fillText('Cửa '+metric(door)+' m',200,393);

  const wet='#397675';
  rect('#c0e5de',1.55,-6.17,1.7,2.66);
  for(const b of [-6.17,-4.84])line(wet,.7,b,2.4,b,4);
  // The two folding doors stop at the jambs, not across the openings.
  for(const [a,b] of [[-7.5,-7.271],[-6.409,-5.931],[-5.069,-4.84]])
    line(wet,.748,a,.748,b,4);
  if(mask&1)line('#c84738',.748,-5.931,.748,-5.069,5);
  if(mask&2)line('#c84738',.748,-7.271,.748,-6.409,5);
  line(wet,.75,-7.32,2.31,-6.3,1.8);
  line(wet,2.31,-7.32,.75,-6.3,1.8);
  rect(wet,1.54,-6.83,.28,.28,.14);
  rect(paper,1.54,-6.83,.16,.16,.08);
  rect(wet,2.25,-5.52,.21,.45,.04);
  rect(wet,1.96,-5.52,.56,.45,.22);
  rect(paper,1.96,-5.52,.41,.31,.15);
  rect(wet,1.56,-4.6,.64,.42,.12);
  rect('#e1f2ea',1.56,-4.61,.48,.28,.12);
  label('Tắm',1,-6.84,teal);label('WC',1,-5.5,teal);

  const [a,b,w,d]=cupboards;
  rect('#916840',a,b,w,d,.03);
  for(let i=0;i<4;i++){
    const c=b+d*((i+.5)/4-.5);
    rect(honey,a,c,w-.068,d/4-.052);
    rect('#77532c',a+.129,c,.046,.18);
  }
  label('Tủ 8 ô',-1,b,honey);
  rect('#3a7f9f',...plan.jug,.126);
  rect('#88623e',...table,.05);
  rect(honey,table[0],table[1],table[2]-.095,table[3]-.11,.038);
  rect('#a27746',...chair,.09);
  rect('#e5bc7a',chair[0],chair[1],chair[2]-.093,chair[3]-.093,.06);
  label('Bàn',1,table[1],honey);

  for(const [i,s,b] of [[1,-1,-1.27],[2,-1,-3.48],[3,1,-1.27]]){
    const a=s*1.834;
    rect('#3e5d76',a,b,1.04,2.04,.088);
    rect('#8eb4d0',a,b,.944,1.93,.062);
    rect('#def1fd',a,b+.664,.736,.412,.119);
    rect('#587e9f',a,b+.307,.944,.111);
    rect(edge,a-s*.582,b-.674,.242,.056);
    rect(edge,a-s*.676,b-.674,.052,.512);
    for(const t of [-1,1])rect(edge,a-s*.582,b-.674+t*.225,.242,.048);
    label('Giường '+i,s,b,'#b7ddf8');
  }
  return {x,z,map,label:'B8, phòng '+number+', ba giường tầng, tủ tám ô, bàn học, WC và nhà tắm'};
}

function b8Hall(room,f,wide){
  const {X,Z,Z0,offset,depth}=room.plan;
  const map=canvas(400,410),span=wide?46:19,scale=368/span;
  const x=a=>200+(a-X)*scale,z=b=>310+(b-Z)*scale;
  title(map,'B8 · Tầng '+f,'Hành lang');
  const y=room.baseY+room.storyHeight*(f-1);
  const step=.16,px=Math.ceil(step*scale);
  // Sample the walkable gallery and stair landings, including their
  // outside limits. The wider view fits both ends of the corridor.
  for(let a=X-span/2;a<X+span/2;a+=step)for(let b=Z0-depth;b<Z;b+=step){
    const ground=room.sample(a,b,y);
    if(ground==null)continue;
    map.fillStyle=ground===false?'#41525e':b>Z0?'#84999e':'#b3c1be';
    map.fillRect(x(a),z(b),px,px);
  }
  function tag(cx,cy,text,tint){
    map.font='700 24px "Segoe UI", sans-serif';
    map.textAlign='center';map.textBaseline='middle';
    const w=map.measureText(text).width+22;
    map.beginPath();map.roundRect(cx-w/2,cy-19,w,38,8);
    map.fillStyle=tint;map.fill();
    map.fillStyle=ink;map.fillText(text,cx,cy);
  }
  const stairs=z(Z0-depth*.69);
  map.fillStyle='#49616c';
  for(let k=0;k<=10;k++)map.fillRect(x(X-1.73),z(Z0-1.18-.456*k),scale*3.46,2);
  map.strokeStyle=teal;map.lineWidth=2.6;
  map.beginPath();map.moveTo(200,112);map.lineTo(200,stairs);map.stroke();
  map.fillStyle=teal;map.beginPath();map.arc(200,stairs,4,0,2*Math.PI);map.fill();
  tag(200,92,'Thang bộ',teal);
  for(const side of [-1,1]){
    const a=x(X+side*offset),b=z(Z0),cx=200+side*101;
    map.strokeStyle=honey;map.beginPath();map.moveTo(a,b-3);
    map.lineTo(a,b-24);map.lineTo(cx,b-57);map.stroke();
    map.fillStyle=honey;map.fillRect(a-.54*scale,b-4,1.08*scale,8);
    tag(cx,b-71,String(f*100+(side<0?7:8)),honey);
  }
  const metres=wide?10:5,left=168-metres*scale/2;
  map.fillStyle='#cae0e5';map.font='600 22px "Segoe UI", sans-serif';map.textAlign='left';
  map.fillRect(left,365,metres*scale,3);
  for(let i=0;i<=metres;i++)map.fillRect(left+i*scale-1,360,2,i%5?7:13);
  map.fillText(metres+' m',left+metres*scale+13,365);
  return {x,z,map,label:'B8, hành lang tầng '+f+', thang bộ và hai cửa phòng'};
}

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
  const links=document.getElementById('floorLinks'),views=document.getElementById('b8Views');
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
    views.hidden=panel.hidden||room?.id!=='b8';
    if(panel.hidden)return;
    const f=room.story?.(anchor)??1;
    const b8=room.id==='b8' && room.plan;
    const side=b8 && Math.abs(p.x-b8.X)>1.96 && p.z<=b8.Z0+.13 ? Math.sign(p.x-b8.X) : 0;
    const wide=b8 ? !side&&Math.abs(p.x-b8.X)>8.5 : room.entry&&Math.abs(p.x-room.entry[0])>15;
    const mask=side?room.doorMask(p.x,f):0;
    const page=room.id+'-'+f+(side?'-room'+side+'/'+mask:wide?'-long':'')+
      (room.elevator?'-'+(room.elevator.sample(104.2,69.6,upper)!==false):'');
    if(room.story&&active!==page){
      active=page;
      links.replaceChildren();
      views.replaceChildren();
      if(b8)for(const [label,spot] of room.viewpoints(side||1)){
        const button=document.createElement('button');
        button.textContent=label;
        button.onclick=()=>{
          if(views.hidden||!views.contains(button))return;
          toggle.click();
          onFloor(room,f,spot);
        };
        views.append(button);
      }
      for(let i=1;i<=room.floors;i++){
        const b=document.createElement('button');
        b.textContent=i;b.title='Hành lang tầng '+i;
        b.setAttribute('aria-label',b.title);b.setAttribute('aria-current',String(i===f));
        b.onclick=()=>{if(!links.hidden&&links.contains(b))onFloor(room,i)};
        links.append(b);
      }
    }
    const precision=side?60:10;
    const key=[page,Math.round(p.x*precision),Math.round(p.z*precision),Math.round(yaw*65)].join('.');
    if(last===key)return;last=key;
    if(!cache.has(page))cache.set(page,b8 ?
      side ? b8Room(b8,f,side,mask) : b8Hall(room,f,wide) : raster(room,f,wide));
    const {map,x,z,label}=cache.get(page);
    const info=label||'Sơ đồ tầng và vị trí đang đứng';
    if(panel.getAttribute('aria-label')!==info)panel.setAttribute('aria-label',info);
    c.clearRect(0,0,400,410);c.drawImage(map.canvas,0,0);
    // The plan projects +X to the right, +Z down. The walk controller's
    // forward vector is (sin(yaw), cos(yaw)), so rotate a down-pointing
    // arrow by -yaw. The exact same frame applies inside both B8 rooms.
    c.save();c.translate(x(p.x),z(p.z));c.rotate(-yaw);
    c.beginPath();c.moveTo(0,18);c.lineTo(12,-11);c.lineTo(0,-6);c.lineTo(-12,-11);c.closePath();
    c.fillStyle='#df1e33';c.fill();c.lineJoin='round';c.lineWidth=3.5;c.strokeStyle='#fff';
    c.stroke();c.restore();
  }
  return draw;
}
