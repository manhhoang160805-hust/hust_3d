import {eastBuildings} from './dorm-data.js';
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
  // Test only the obstacles that overlap the walker’s 12 m cell. Exact
  // footprint, trunk radius and furniture checks are preserved at cell edges.
  const cells=new Map(),cell=x=>Math.floor(x/12);
  function insert(x,z,w,d,check){
    for(let i=cell(x-w);i<=cell(x+w);i++)for(let j=cell(z-d);j<=cell(z+d);j++){
      const k=i*128+j;
      if(!cells.has(k))cells.set(k,[]);
      cells.get(k).push(check);
    }
  }
  for(const [a,b] of trunks)insert(a,b,.527,.527,(x,z)=>(x-a)**2+(z-b)**2<.527**2);
  for(const [a,b,w,d] of world.obstacles??[]){
    const hw=w*.5+.23,hd=d*.5+.23;
    insert(a,b,hw,hd,(x,z)=>Math.abs(x-a)<hw&&Math.abs(z-b)<hd);
  }
  for(const p of [...eastBuildings.map(d=>d[1]),...blocks.filter(b=>b[0]!=='C1').map(b=>b[6])]){
    const xx=p.map(v=>v[0]),zz=p.map(v=>v[1]);
    const left=Math.min(...xx),top=Math.min(...zz);
    const w=(Math.max(...xx)-left)/2,d=(Math.max(...zz)-top)/2;
    insert(left+w,top+d,w,d,(x,z)=>inside(x,z,p));
  }
  const landmarks=[
    {id:'class',key:'G',title:'Giảng đường 109',detail:'C7 · Tầng 1',index:5,spot:byId.class.spawn},
    {id:'hall',key:'J',title:'Hành lang và sân trời',detail:'C7 · Tầng 1',index:5,spot:byId.class.hall},
    {id:'lobby',key:'L',title:'Sảnh thông tầng',detail:'Thư viện · Tầng 1',index:1,spot:byId.lobby.spawn},
    {id:'reading',key:'P',title:'Phòng đọc 411',detail:'Thư viện · Tầng 4',index:1,spot:byId.reading.spawn},
    {id:'c2',key:'T',title:'Hội trường C2',detail:'Khu C · Tầng 1',index:4,spot:byId.c2.spawn},
    {id:'meeting',key:'B',title:'Phòng hội thảo',detail:'C2 · Tầng 1',index:4,spot:[-63.3,-127.58,-82,-127.58,-.05]},
    {id:'c1',key:'C',title:'Sảnh nhà C1',detail:'Đại Cồ Việt · Tầng 1',index:0,spot:[12.08,-234,10.4,-218,.012]},
    {id:'lift',key:'V',title:'Thang máy',detail:'Thư viện · Tầng 1 ⇄ 4',index:1,spot:[106.7,69.6,103,69.6,-.02]},
    {id:'b10',key:'K',title:'Phòng 12 chỗ',detail:'Ký túc xá B10',index:7,spot:byId.b10.spawn},
    {id:'b9',key:'O',title:'Phòng 8 chỗ',detail:'Ký túc xá B9',index:7,spot:byId.b9.spawn},
    {id:'b6',key:'Y',title:'Phòng 8 chỗ',detail:'Ký túc xá B6',index:7,spot:byId.b6.spawn},
    {id:'stair',key:'U',title:'Cầu thang',detail:'B10 · Tầng 1',index:7,spot:byId.b10.stair},
    {id:'b8',key:'Q',title:'Phòng B8 · 36 m²',detail:'3 giường tầng · 8 tủ',index:7,spot:byId.b8.spawn}
  ];
  function zone(x,z,upper=false,anchor=.1){
    if(upper)return byId.reading;
    return groundRooms.find(room=>room.sample(x,z,anchor)!=null);
  }
  function sample(x,z,upper=false,anchor=.1){
    const room=zone(x,z,upper,anchor);
    if(room){
      const y=room.sample(x,z,anchor);
      if(typeof y!=='number')return false;
      for(const person of room.people){
        if((!person.event||person.active)&&!person.seated && Math.abs((person.y??y)-y)<1.1 && (x-person.x)**2+(z-person.z)**2<.44**2)return false;
      }
      return y;
    }
    if(x< -152||x>519||x>265&&(z< -201||z>74)||z< -281||z>142||inside(x,z,lake))return false;
    if(Math.hypot(x-13,z+137)<8.4)return false;
    if(Math.abs(x+121)<.82&&Math.abs(z+11)>2.82&&z>-35.8&&z<5.6)return false;
    if(Math.abs(x+118.64)<2&&Math.abs(z+2.24)<2.2)return false;
    const d=Math.abs(x-11),q=-222-z;
    if(d>7.1&&d<41.5&&z>-270.3&&z<-256.1)return false;
    if(Math.abs(d-2.4)<.58&&[-8.65,-3.3,2.53,10.21].some(a=>Math.abs(q-a)<.58))return false;
    if(x>-72&&x<94&&q>-9.65&&q<11.53)return d<6.3 ? .1+c1Floor(x,z) : false;
    if(q>11.53&&q<19.98&&d<13.4)return d<6.6||q>13.35&&d<12.3 ? .1+c1Floor(x,z) : false;
    if(z<-230&&z>-258&&d<6.6)return .1+c1Floor(x,z);
    if(x>79&&x<157&&z>35&&z<89)return false;
    if(x>98&&x<138&&z>31&&z<36)return false;
    if(Math.abs(x-118)<4&&Math.abs(z-17)<1.1)return false;
    if(world.boundary?.blocked(x,z)||world.arena?.blocked(x,z))return false;
    const nearby=cells.get(cell(x)*128+cell(z));
    if(nearby)for(const blocked of nearby)if(blocked(x,z))return false;
    return .1+c1Floor(x,z);
  }
  function location(x,z,upper=false,anchor=.1){
    const room=zone(x,z,upper,anchor);
    if(room?.elevator){
      const status=room.elevator.status(x,z,upper);
      if(status||room.elevator.interaction(x,z,upper)){
        const detail=room.elevator.rider(x,z)&&status?status:'Thư viện · Tầng '+(upper?4:1);
        return {...landmarks[7],detail};
      }
    }
    if(room===byId.class){
      if(x>231.65&&z<-92.8)return landmarks[0];
      return landmarks[1];
    }
    if(room===byId.c2&&x< -60.42&&z> -133.65)return landmarks[5];
    if(room?.id==='c9')return {id:'c9',title:room.detail(x,z,anchor),detail:'Nhà C9'};
    if(room?.story){
      const item=landmarks.find(m=>m.id===room.id);
      return {...item,title:room.detail(x,z,anchor),detail:'Ký túc xá · '+room.id.toUpperCase()};
    }
    if(room)return landmarks.find(item=>item.id===room.id);
    if(Math.abs(x-11)<7&&z> -235&&z< -209)return landmarks[6];
    return null;
  }
  function interaction(x,z,upper=false,anchor=.1,yaw){
    const room=zone(x,z,upper,anchor);
    if(!room){
      const robot=world.arena?.interaction(x,z);
      if(robot)return robot;
      const bench=world.benches?.find(s=>Math.hypot(s.x-x,s.z-z)<1.55);
      return bench?{label:'Ngồi ghế đá',seat:bench}:null;
    }
    const local=room.interaction?.(x,z,yaw,anchor);
    if(local)return local;
    const lift=room.elevator?.interaction(x,z,upper);
    if(lift)return lift;
    let nearest=room.id==='b8'?.98:1.46,seat;
    for(const item of room.seats??[]){
      if(room.story&&Math.abs(item.y-anchor)>.32)continue;
      const d=Math.hypot(x-item.x,z-item.z);
      if(d<nearest){nearest=d;seat=item}
    }
    return seat?{label:'Ngồi xuống',seat}:null;
  }
  return {byId,landmarks,sample,location,interaction,zone};
}
