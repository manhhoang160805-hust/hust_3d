import {blocks,lake} from './map-data.js';
import {inside} from './kit.js';
import {c1Floor} from './levels.js';

// Floors that share x,z are sampled separately. Ground-floor entries replace
// the coarse exterior building footprints, including their ramps and steps.
export function navigation(world){
  const {rooms,treeTrunks}=world;
  const byId=Object.fromEntries(rooms.map(r=>[r.id,r]));
  const groundRooms=rooms.filter(r=>r.id!=='reading');
  const trunks=treeTrunks.concat([[-8.8,-238.4],[29.3,-236.8],[-17,-233.5],[39,-234],
    [-135,-21.8],[-136,.12],[-112,-22],[-111,2.6],[-104,-17.32],[-104,2.12],
    [4,88],[69.6,93],[4,119],[.3,-146],[25.9,-148],[.2,-131],[26.1,-133]]);
  const landmarks=[
    {id:'class',key:'G',title:'Giảng đường 109',detail:'C7 · Tầng 1',index:5,spot:byId.class.spawn},
    {id:'hall',key:'J',title:'Hành lang và sân trời',detail:'C7 · Tầng 1',index:5,spot:byId.class.hall},
    {id:'lobby',key:'L',title:'Sảnh thông tầng',detail:'Thư viện · Tầng 1',index:1,spot:byId.lobby.spawn},
    {id:'reading',key:'P',title:'Phòng đọc 411',detail:'Thư viện · Tầng 4',index:1,spot:byId.reading.spawn},
    {id:'c2',key:'T',title:'Hội trường C2',detail:'Khu C · Tầng 1',index:4,spot:byId.c2.spawn},
    {id:'meeting',key:'B',title:'Phòng hội thảo',detail:'C2 · Tầng 1',index:4,spot:[-63.3,-127.58,-82,-127.58,-.05]},
    {id:'c1',key:'C',title:'Sảnh nhà C1',detail:'Đại Cồ Việt · Tầng 1',index:0,spot:[12.08,-234,10.4,-218,.012]}
  ];
  function zone(x,z,upper=false){
    if(upper)return byId.reading;
    return groundRooms.find(room=>room.sample(x,z)!=null);
  }
  function sample(x,z,upper=false){
    const room=zone(x,z,upper);
    if(room){
      const y=room.sample(x,z);
      if(typeof y!=='number')return false;
      for(const person of room.people){
        if(!person.seated && (x-person.x)**2+(z-person.z)**2<.44**2)return false;
      }
      return y;
    }
    if(x< -152||x>265||z< -281||z>142||inside(x,z,lake))return false;
    if(Math.hypot(x-13,z+137)<8.4)return false;
    if(Math.abs(x+121)<.82&&Math.abs(z+11)>2.82&&z>-35.8&&z<5.6)return false;
    if(Math.abs(x+118.64)<2&&Math.abs(z+2.24)<2.2)return false;
    const d=Math.abs(x-11),q=-222-z;
    if(d>7.1&&d<41.5&&z>-270.3&&z<-256.1)return false;
    if(Math.abs(d-2.4)<.58&&[-8.65,-3.3,2.53,10.21].some(a=>Math.abs(q-a)<.58))return false;
    if(x>-72&&x<94&&q>-9.65&&q<11.53)return d<6.3 ? .1+c1Floor(x,z) : false;
    if(q>11.53&&q<19.98&&d<13.4)return d<6.6||q>13.35&&d<12.3 ? .1+c1Floor(x,z) : false;
    if(z<-230&&d<6.6)return .1+c1Floor(x,z);
    if(x>79&&x<157&&z>35&&z<89)return false;
    if(x>98&&x<138&&z>31&&z<36)return false;
    if(Math.abs(x-118)<4&&Math.abs(z-17)<1.1)return false;
    if(trunks.some(([a,b])=>(x-a)**2+(z-b)**2<.527**2))return false;
    if(blocks.some(([n,a,b,w,h,,poly])=>n!=='C1'&&Math.abs(x-a)<w*.5+2&&Math.abs(z-b)<h*.5+2&&inside(x,z,poly)))return false;
    return .1+c1Floor(x,z);
  }
  function location(x,z,upper){
    const room=zone(x,z,upper);
    if(room===byId.class){
      if(x>231.65&&z<-92.8)return landmarks[0];
      return landmarks[1];
    }
    if(room===byId.c2&&x< -60.42&&z> -133.65)return landmarks[5];
    if(room)return landmarks.find(item=>item.id===room.id);
    if(Math.abs(x-11)<7&&z> -235&&z< -209)return landmarks[6];
    return null;
  }
  function interaction(x,z,upper){
    const room=zone(x,z,upper);
    if(!room)return null;
    if(room.lift&&Math.hypot(room.lift[0]-x,room.lift[1]-z)<2.65){
      return {label:upper?'Xuống sảnh tầng 1':'Lên phòng đọc tầng 4',destination:upper?'lobby':'reading'};
    }
    let nearest=1.46,seat;
    for(const item of room.seats??[]){
      const d=Math.hypot(x-item.x,z-item.z);
      if(d<nearest){nearest=d;seat=item}
    }
    return seat?{label:'Ngồi xuống',seat}:null;
  }
  return {byId,landmarks,sample,location,interaction,zone};
}
