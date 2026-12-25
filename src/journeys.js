import {$,icon} from './ui.js';
import {experiences,timeLabel} from './experiences.js';

export function journeys(world,images,arrive,clearKeys){
  const {routes,byId}=experiences(world);
  const stamps=new Set();
  const bar=$('routeBar'),agenda=$('agenda'),gallery=$('souvenir');
  let snapshot=0,route=null,step=0,earned=false,photoPending=false,uri=null;
  let mapId=0;
  $('stampCount').textContent='0 / '+Object.keys(byId).length+' điểm đã ghé';
  const mark=id=>{
    stamps.add(id);
    const b=$('stop-'+id);b.classList.add('visited');
    $('stampCount').textContent=stamps.size+' / '+Object.keys(byId).length+' điểm đã ghé';
  };
  const update=()=>{
    mapId++;
    bar.hidden=!route;
    $('mapJourney').replaceChildren();
    if(!route)return;
    route.ids.forEach((id,i)=>{
      const entry=document.createElement('button');
      entry.textContent=(i+1)+'. '+byId[id].name;
      entry.setAttribute('aria-current',String(i===step));
      entry.onclick=()=>{$('mapbox').close();jump(route,i,false)};
      $('mapJourney').append(entry);
    });
    const last=step===route.ids.length-1;
    $('routeBack').disabled=!step;
    $('routeCount').textContent=(step+1)+' / '+route.ids.length+'  ·  '+(last?'ĐÃ ĐẾN':'TIẾP THEO');
    $('nextPlace').textContent=last?'Xem hành trình':byId[route.ids[step+1]].name;
  };
  function close(){route=null;update()}
  function jump(item,n=0,reset=true){
    if(agenda.open)agenda.close();
    route=item;step=n;
    const id=item.ids[n],point=byId[id];
    mark(id);update();
    arrive(point,reset?item.time:null);
  }
  function open(){
    clearKeys();agenda.showModal();agenda.scrollTop=0;
  }
  function move(delta){
    if(!route)return;
    const i=step+delta;
    if(i===route.ids.length){open();return}
    if(i>=0)jump(route,i,false);
  }
  $('stories').onclick=open;
  $('routeNext').onclick=()=>move(1);
  $('routeBack').onclick=()=>move(-1);
  $('routeEnd').onclick=close;
  for(const [k,item] of routes.entries()){
    const b=document.createElement('button');
    b.id='journey-'+item.key;
    b.innerHTML='<img alt="" draggable="false" src="'+images[k]+'"><time>'+timeLabel(item.time)+'</time><span><b>'+item.name+'</b><small>'+item.description+'</small></span><i>'+icon('corner')+'</i>';
    b.onclick=()=>jump(item);$('routeList').append(b);
    for(const [i,id] of item.ids.entries()){
      const single=document.createElement('button');
      single.id='stop-'+id;single.textContent=byId[id].name;
      single.onclick=()=>jump(item,i);$('stops').append(single);
    }
  }
  // Copy the drawing buffer immediately after rendering and before the
  // browser clears it. Only a requested photo allocates a second canvas.
  function capture(){clearKeys();photoPending=true}
  $('photo').onclick=capture;
  gallery.onclose=()=>{if(uri)URL.revokeObjectURL(uri);uri=null;snapshot++;$('postcard').width=1;$('postcard').height=1};
  function after(stage,hour,upper,p){
    if(route&&upper&&route.ids[step]==='lift'&&p.x>104.72){
      step++;mark('reading');update();
    }
    if(!photoPending)return;
    photoPending=false;
    const c=$('postcard'),shot=++snapshot;
    const w=c.width=stage.width,h=c.height=stage.height,g=c.getContext('2d');
    g.drawImage(stage,0,0);
    const bottom=g.createLinearGradient(0,h*.73,0,h);
    bottom.addColorStop(0,'#06171f00');bottom.addColorStop(1,'#081323df');
    g.fillStyle=bottom;g.fillRect(0,0,w,h);
    const unit=Math.min(w,h)/780;
    g.save();g.translate(38*unit,h-41*unit);g.scale(unit,unit);
    g.fillStyle='#e5293d';g.fillRect(0,-55,6,58);
    const label=$('name').textContent;
    const tag=earned&&label==='I ♥ BK'?'NGÀY TỐT NGHIỆP':'BÁCH KHOA HÀ NỘI';
    g.font='600 17px Segoe UI';g.fillStyle='#fff0cd';g.fillText(tag+'    /    '+timeLabel(hour),22,-38);
    g.font='bold 31px Segoe UI';g.fillStyle='#ffffff';g.fillText(label,21,1,625);g.restore();
    $('photoTitle').textContent=label+' · '+timeLabel(hour);
    const a=$('savePhoto');a.download='Bach-khoa-'+timeLabel(hour).replace(':','h')+'.jpg';
    a.removeAttribute('href');
    if(!gallery.open&&!document.querySelector('dialog[open]'))gallery.showModal();
    c.toBlob(blob=>{
      if(shot!==snapshot||!gallery.open)return;
      if(!blob){a.href=c.toDataURL('image/jpeg',.95);return}
      if(uri)URL.revokeObjectURL(uri);
      a.href=uri=URL.createObjectURL(blob);

    },'image/jpeg',.95);
  }
  const c2=world.rooms.find(r=>r.id==='c2');
  function action(x,z,events){
    if(events.graduation&&Math.hypot(x-7.36,z+259.64)<8.6)return {label:'Chụp ảnh tốt nghiệp',activate:capture};
    if(!events.graduation)return null;
    const receive=c2.eventAction(x,z);
    if(!receive)return null;
    return {label:receive.label,activate(){
      receive.activate();earned=true;mark('diploma');
      if(route?.key==='hall'){step=1;update()}
    }};
  }
  function trace(ctx,toMap){
    if(!route)return;
    const stops=route.ids.map(id=>toMap(...byId[id].spot));
    ctx.save();
    ctx.beginPath();stops.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.setLineDash([11,10]);ctx.lineWidth=5;ctx.strokeStyle='#ffd190';ctx.stroke();ctx.setLineDash([]);
    stops.forEach(([x,y],i)=>{
      ctx.beginPath();ctx.arc(x,y,i===step?15:10,0,Math.PI*2);
      ctx.fillStyle=i===step?'#ee3552':'#ffbf72';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();
    });
    ctx.restore();
  }
  return {open,close,after,move,action,capture,trace,get mapId(){return mapId}};
}
