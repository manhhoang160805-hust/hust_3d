import {parcels,area} from './site-boundaries.js';
import {dorms,eastRoads,eastBuildings,courts} from './dorm-data.js';
import {blocks,lake,grass,roads} from './map-data.js';
import {canvas} from './kit.js';
import {places} from './world.js';
export const $=id=>document.getElementById(id);
const icons={
  badge:'M4 3h16v18l-8-5-8 5zM12 6v6M9 9h6',
  camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  save:'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5',
  room:'M3 21h18M5 21V4l10-2v19M15 5h4v16M11 12h.7',
  sun:'<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.45 1.45m11.1 11.1L19 19M5 19l1.45-1.45m11.1-11.1L19 5"/>',
  moon:'<path d="M20.8 14.3A9 9 0 119.7 3.2a7.8 7.8 0 0011.1 11.1Z"/>',
  expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  collapse:'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 114.4 1.7c-.9.9-2 1.3-2 2.8M12 16.7v.2"/>',
  down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',
  plus:'M5 12h14m-7-7v14',minus:'M5 12h14',x:'M6 6l12 12M18 6 6 18',
  walk:'<circle cx="14" cy="4.1" r="1.65"/><path d="M5 13l1.7-4L12 7l3 4 4 1m-7-5-2 7 5 3 1 5m-6-8-1 4-4 3"/>',
  focus:'<circle cx="12" cy="12" r="7.4"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  mouse:'<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v3"/>',
  sync:'M20 10a8 8 0 1 0-.5 6M20 4v6h-6',
  play:'<path fill="currentColor" d="M5 4.5Q5 2 7 3l13 8q1.5 1 0 2L7 21q-2 1-2-1.5z"/>',
  pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2V5m6-2v16m6-14v16',
  corner:'M8 16 19 5m-9 0h9v9',
  eye:'<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>'
};
export function icon(k){
  return '<svg aria-hidden="true" viewBox="0 0 24 24">'+(icons[k][0]==='<'?icons[k]:'<path d="'+icons[k]+'"/>')+'</svg>';
}
export function button(id,k,label){$(id).innerHTML='<i>'+icon(k)+'</i>'+label}
document.querySelectorAll('[data-i]').forEach(n=>n.innerHTML=icon(n.dataset.i));

// A second extent fits the non-contiguous grounds southeast of the walkable
// model. Keep the scale and the marker in this map's own metre grid.
const siteScale=1.24;
const fullPoint=(x,z)=>[(x+184)*siteScale,(z+326)*siteScale];
function siteMap(){
  const c=canvas(1440,960);
  c.fillStyle='#182e39';c.fillRect(0,0,1440,960);
  c.save();c.scale(siteScale,siteScale);c.translate(184,326);
  function shape(poly,fill,stroke,width=1.8){
    c.beginPath();
    poly.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  for(let x=-100;x<930;x+=100)shape([[x,-326],[x,455]],null,'#233f49',1);
  for(let z=-300;z<460;z+=100)shape([[-184,z],[980,z]],null,'#233f49',1);
  for(const [points,w] of [[[[-166,164],[-166,-297],[283,-297]],19],[[[276,-293],[275,156]],16]]){
    shape(points,null,'#38505c',w);
  }
  const groups=['Giảng đường C, D và hồ','Khu B','Thể thao','Các khu khác'];
  const colors=['#70d0b2','#fac17e','#8ebaff','#c3a5e8'],sums=[0,0,0,0];
  parcels.forEach(({poly},i)=>{
    const k=i<1?0:i<4?1:i<6?2:3;
    sums[k]+=area(poly);
    shape(poly,colors[k]+'46',colors[k],2);
  });
  for(const b of blocks)shape(b[6],'#a7c8c2');
  for(const b of dorms)shape(b[6],'#efd2ae');
  for(const [,poly] of eastBuildings)shape(poly,'#998776');
  for(const [,poly] of courts)shape(poly,'#508871');
  shape(lake,'#4d9dc1');
  c.restore();
  const ha=n=>(n/10000).toLocaleString('vi-VN',{maximumFractionDigits:2})+' ha';
  const text=(name,x,y,color='#eff5f6',font='600 26px Segoe UI')=>{
    c.fillStyle=color;c.font=font;c.fillText(name,x,y);
  };
  const label=(name,x,z)=>{
    const [u,v]=fullPoint(x,z);
    c.font='600 24px Segoe UI';
    const w=c.measureText(name).width;
    c.fillStyle='#10232ef5';c.beginPath();c.roundRect(u-w/2-13,v-21,w+26,42,11);c.fill();
    text(name,u-w/2,v+8,'#fff',c.font);
  };
  label('C1',9,-225);label('Hồ Tiền',31,88);label('B8',320,-26);
  label('B10',472,-36);label('C7',216,-73);label('Thư viện',118,55);
  label('Sân vận động',517,308);label('Nhà thi đấu',381,215);
  text('KHUÔN VIÊN',1045,103,'#87afa9','700 24px Segoe UI');
  text(ha(sums.reduce((a,b)=>a+b)),1045,175,'#fff','700 56px Segoe UI');
  groups.forEach((name,i)=>{
    const y=250+i*115;
    c.fillStyle=colors[i];c.fillRect(1045,y-18,18,18);
    text(name,1078,y);text(ha(sums[i]),1078,y+44,colors[i],'700 32px Segoe UI');
  });
  c.fillStyle='#d5e3eb';c.fillRect(66,863,100*siteScale,5);
  for(const i of [0,1])c.fillRect(66+100*i*siteScale-2,850,4,18);
  text('100 m',213,872);
  text('Diện tích ước tính theo 11 đường bao',65,758);
  text('© OpenStreetMap contributors',65,799,'#9cb8c2');
  return c.canvas;
}

export function maps(visit,go,guide){
  const c=canvas(1440,960),mini=$('smallMap').getContext('2d'),big=$('bigMap').getContext('2d');
  const toMap=(x,z)=>[(x+184)*2,(z+316)*2];
  c.scale(2,2);c.translate(184,316);c.fillStyle='#223742';c.fillRect(-184,-316,720,480);
  function draw(points,color,width=0){
    c.beginPath();points.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));
    if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
  }
  for(const {poly} of parcels)draw(poly,'#2f4b50');
  for(const p of grass)draw(p,'#34544d');
  for(const p of roads)draw(p,'#4a626b',4.1);
  for(const [,, , , , ,p] of blocks)draw(p,'#92a8ad');
  for(const [width,p] of eastRoads)draw(p,'#4a626b',width);
  for(const [,p] of courts)draw(p,'#36705a');
  for(const [,p] of eastBuildings)draw(p,'#698690');
  for(const [name,,,,,,p] of dorms)draw(p,['B6','B8','B9','B10'].includes(name)?'#ffd399':'#9eb7c0');
  draw([[275.6,-300],[275.6,170]],'#526a73',16);
  draw(lake,'#408eac');
  draw([[-166,170],[-166,-300],[292,-300]],'#526a73',19);
  draw([[-166,170],[-166,-300],[292,-300]],'#233745',1);
  for(const {poly} of parcels)draw([...poly,poly[0]],'#87c7a7',1);
  c.save();
  c.fillStyle='#142834';c.fillRect(363,109,155,38);
  c.font='600 11px Segoe UI';c.fillStyle='#ddede9';c.fillText('Khuôn viên ≈ 26 ha',375,124);
  draw([[375,132],[375,137],[425,137],[425,132]],'#d3eae2',1.7);
  c.fillText('50 m',433,140);c.restore();
  c.textAlign='center';c.textBaseline='middle';c.font='600 8px Segoe UI';
  c.fillStyle='#d2deda';c.fillText('Đ Ạ I    C Ồ    V I Ệ T',32,-300);
  c.save();c.translate(-166,-155);c.rotate(-Math.PI/2);c.fillText('G I Ả I    P H Ó N G',0,0);c.restore();
  c.font='bold 9px Segoe UI';c.fillStyle='#253541';
  for(const [name,x,z,w,d] of blocks)if(name&&name.length<5&&w>20&&d>10)c.fillText(name,x,z);
  for(const [name,x,z] of dorms)c.fillText(name,x,z);
  c.save();c.translate(275,-81);c.rotate(-Math.PI/2);c.fillStyle='#e1ebe6';c.fillText('TRẦN ĐẠI NGHĨA',0,0);c.restore();
  c.fillText('C1',11,-223);c.fillText('TV',118,63);
  c.fillStyle='white';c.fillText('B',260,-266);draw([[260,-257],[253,-239],[260,-244],[267,-239]],'#fff');
  const pins=places.map((p,i)=>{
    const [x,y]=toMap(...p[5]),b=document.createElement('button');
    b.className='mapPin';b.dataset.num=i+1;b.style.left=x/14.4+'%';b.style.top=y/9.6+'%';
    b.textContent=p[1];b.title=p[0];b.onclick=()=>{$('mapbox').close();visit(i)};
    $('mapWrap').append(b);return b;
  });
  for(const id of ['b8','b6','b9','b10','sport']){
    const b=document.createElement('button');
    b.textContent=id==='sport'?'Sân bóng':'Vào '+id.toUpperCase();
    b.onclick=()=>{$('mapbox').close();go(id)};
    $('mapRooms').append(b);
  }
  let last='',full=false,overview;
  const toggle=$('siteToggle');
  toggle.onclick=()=>{
    full=!full;
    if(full)overview??=siteMap();
    toggle.setAttribute('aria-pressed',String(full));
    toggle.textContent=full?'Bản đồ 3D':'Xem 26 ha';
    pins.forEach(b=>b.hidden=full);
    $('mapHelp').textContent=full?'Sơ đồ gồm cả các khu ở phía đông nam ngoài vùng đi bộ.':'Chọn một điểm để đến đó. Nét đứt nối các chặng theo thứ tự tham quan.';
    last='';
  };
  return (cam,i,walk)=>{
    const x=cam.position.x,z=cam.position.z;
    const angle=Math.atan2(-cam.matrixWorld.elements[8],cam.matrixWorld.elements[10]);
    const key=[Math.round(x),Math.round(z),Math.round(angle*32),i,walk,guide.mapId].join('.');
    if(last===key)return;last=key;
    const [px,pz]=toMap(...(walk?[x,z]:places[i][5]));
    big.drawImage(full?overview:c.canvas,0,0);guide.trace(big,full?fullPoint:toMap);
    pins.forEach((n,j)=>n.classList.toggle('active',i===j));
    const cx=Math.min(1168,Math.max(272,px)),cy=Math.min(785,Math.max(176,pz));
    mini.drawImage(c.canvas,cx-272,cy-176,544,352,0,0,480,312);
    mini.save();mini.translate((px-cx)*480/544+240,(pz-cy)*312/352+156);mini.rotate(angle);
    drawMarker(mini);mini.restore();
    if(walk){big.save();big.translate(...(full?fullPoint(x,z):[px,pz]));big.rotate(angle);drawMarker(big);big.restore()}
  };
}
function drawMarker(ctx){
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,80,-2.08,-1.06);ctx.closePath();ctx.fillStyle='#ff476c77';ctx.fill();
  ctx.beginPath();ctx.arc(0,0,14,0,2*Math.PI);ctx.fillStyle='#f22640';ctx.fill();
  ctx.lineWidth=5;ctx.strokeStyle='#fff';ctx.stroke();
}

export function clock(){
  const time=$('time'),mode=$('times');
  let hour=0,live=true,cycle=false,prev='';
  function toggle(open){mode.hidden=!open;$('clock').setAttribute('aria-expanded',String(open))}
  $('clock').onclick=()=>toggle(mode.hidden);
  document.addEventListener('pointerdown',e=>{if(!mode.contains(e.target)&&!$('clock').contains(e.target))toggle(false)});
  document.addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyH')toggle(false)});
  function set(v,real=false,play=false){
    hour=v;live=real;cycle=play;
    button('cycle',cycle?'pause':'play',cycle?'Dừng tua nhanh':'Tua nhanh một ngày');
  }
  time.oninput=()=>set(+time.value/60);
  $('cycle').onclick=()=>set(hour,false,!cycle);
  $('live').onclick=()=>{$('summer').checked=false;set(0,true)};
  $('summer').onchange=()=>set(hour);
  document.querySelectorAll('[data-time]').forEach(el=>el.onclick=()=>set(+el.dataset.time));
  function tick(dt){
    if(live)hour=(Date.now()/3600000+7)%24;
    if(cycle)hour=(hour+dt*.5)%24;
    const mins=Math.round(hour*60)%1440;
    const key=[mins,live,cycle].join('.');
    if(key!==prev){
      prev=key;time.value=mins;
      $('hh').textContent=[Math.floor(mins/60),mins%60].map(n=>('0'+n).slice(-2)).join(':');
      $('status').textContent=live?'Giờ Hà Nội':cycle?'Tua nhanh':'Mô phỏng';
      $('solar').innerHTML=icon(hour>=6&&hour<18?'sun':'moon');
    }
    return hour;
  }
  tick.set=v=>{set(v);toggle(false);return tick(0)};
  return tick;
}
