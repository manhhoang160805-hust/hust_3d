// The scenes share a simulated day. These are viewing windows, not HUST's
// timetable or match results. Location data also feeds the map and captions.
export const program={
  graduation:[8,11.5],arena:[9,12.5],match:[16.5,20.5]
};
export function eventsAt(hour){
  const on=([from,to])=>hour>=from&&hour<to;
  return {graduation:on(program.graduation),arena:on(program.arena),match:on(program.match)};
}

export function experiences(world){
  const find=id=>world.rooms.find(r=>r.id===id);
  const c2=find('c2');
  function stop(id,name,zone,index,spot,extra={}){
    return {id,name,zone,index,spot,...extra};
  }
  const points=[
    stop('gate','Cổng Parabol','Giải Phóng',3,[-137,-11,-121,-11,.098]),
    stop('lane','Đường Tình Yêu','Gần sân C9',3,[-89,-15.42,-50,-12,.011]),
    stop('red','Cầu thang đỏ C9','Nhà C9',4,[-27.45,-80.85,-32.4,-91.8,.337]),
    stop('climb','Chiếu nghỉ tầng 4','Nhà C9',4,[-35.31,-90.47,-29,-90.47,-.1],{floor:12.69}),
    stop('pond','Hoa súng Hồ Tiền','Khu D',2,[16.03,137.49,47,87,-.069]),
    stop('hall','Lễ tốt nghiệp','Hội trường C2',4,c2.eventSpot),
    stop('diploma','Nhận bằng lưu niệm','Sân khấu C2',4,c2.diplomaSpot),
    stop('heart','I ♥ BK','Quảng trường C1',0,world.memories.spot,{portrait:[8.68,-267.58,8.68,-259.64,.149]}),
    stop('robots','HUST Robot Arena','Sân thư viện',1,world.arena.spot,{portrait:[118,4.67,118,10.8,-.027]}),
    stop('atrium','Sảnh thông tầng','Thư viện',1,find('lobby').spawn),
    stop('lift','Thang máy','Thư viện',1,[106.7,69.6,103,69.6,-.02]),
    stop('reading','Phòng đọc 411','Thư viện',1,find('reading').spawn,{upper:true}),
    stop('game','Bóng đá sinh viên','Sân ký túc xá',7,[375.4,-89,388,-82.2,-.065]),
    stop('home','Phòng ở B10','Ký túc xá',7,find('b10').spawn),
    stop('compact','Phòng ở B8','Ký túc xá · 36 m²',7,find('b8').spawn)
  ];
  const byId=Object.fromEntries(points.map(p=>[p.id,p]));
  const routes=[
    {name:'Những góc thân quen',time:7.25,key:'gate',ids:['gate','lane','red','climb','pond'],description:'Parabol · Đường Tình Yêu · C9 · Hồ Tiền'},
    {name:'Ngày tốt nghiệp',time:8.5,key:'hall',event:'graduation',ids:['hall','diploma','heart'],description:'Dự lễ ở C2 · Nhận bằng · Chụp ảnh ở C1'},
    {name:'HUST Robot Arena',time:10.25,key:'robots',event:'arena',ids:['robots','atrium','lift','reading'],description:'Đấu trường robot · Thư viện Tạ Quang Bửu'},
    {name:'Chiều ở ký túc xá',time:17.25,key:'game',event:'match',ids:['game','home','compact'],description:'Xem bóng đá · Ghé B10 và B8'}
  ];
  return {routes,points,byId};
}

export function timeLabel(hour){
  const m=Math.round(hour*60)%1440;
  return [Math.floor(m/60),m%60].map(v=>String(v).padStart(2,'0')).join(':');
}

// Walking freely into a landmark should reveal the same action as selecting
// its card. The spectator at C2 is handled by the interior seat logic.
export function around(x,z,events,world){
  const near=(a,b,r)=>Math.hypot(a-x,b-z)<r;
  if(near(118,10.8,8.7)&&events.arena)return ['HUST Robot Arena','Sân thư viện'];
  if(near(7.36,-259.64,8.4))return ['I ♥ BK','Quảng trường C1'];
  if(x>-107&&x< -42&&z> -20&&z<4)return ['Đường Tình Yêu','Gần sân C9'];
  if(near(-121,-11,20))return ['Cổng Parabol','Giải Phóng'];
  if(near(-33,-92,15))return ['Cầu thang đỏ C9','Nhà C9'];
  if(near(38,100,49))return ['Hồ Tiền','Khu D'];
  if(x>363&&x<430&&z>-106&&z< -62){
    return events.match?['Bóng đá sinh viên','Áo đỏ  '+world.score()+'  Áo trắng']:['Sân bóng đá','Ký túc xá'];
  }
  if(x>274&&z<38)return ['Khu ký túc xá','Trần Đại Nghĩa'];
  return null;
}
