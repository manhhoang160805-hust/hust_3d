import * as THREE from 'three';

// One possession on the west five-a-side court. Coordinates are measured
// from its centre spot. The same players switch roles when attacks reverse.
const X=388, Z=-85, ground=.1, radius=.113;
const {sin,cos,PI,hypot,atan2,abs,min,max}=Math;
const {smoothstep:smooth,clamp,lerp:mix}=THREE.MathUtils;
const times=[0,2,4.4,6.7,9.2,11.4,13.5,14.6,16.3,21];
const duration=times.at(-1),shot=13.5,contact=14.08,line=14.17;
// Keeper, left and right wings, striker, centre back. The final shape is
// the other side's starting formation, reflected across the halfway line.
const tracks=[
  [[0,-18.5],[.7,-17.3],[1,-16.8],[.1,-16.6],[.6,-16.5],[0,-16.2],[-.7,-16],[-.8,-16.2],[-.4,-16.7],[0,-18.5]],
  [[-8,-11],[-9,-8],[-9,-1],[-9,4],[-8,7],[-6,10],[-3,12],[-2,13],[-3,11],[-7,-3]],
  [[7,-8],[7,-6],[7,-3],[9,1],[9,7],[8,10],[7,12],[6,12],[6,10],[7,-4]],
  [[-1,-1],[-1.8,1],[-1,3],[1,4],[2,7],[3,9],[2,12],[2,13],[3,11],[1,-1]],
  [[.4,-10],[-1,-8],[-3,-5],[-3,-1],[-2,2],[-1,3],[-1,3],[0,3],[0,2],[1,-10]],
  [[0,18.5],[-.5,18.3],[-.8,18.1],[.2,18.3],[1,18.1],[.8,18],[0,18.4],[0,18.45],[0,18.5],[0,18.5]],
  [[-7,3],[-7,1],[-7,2],[-7,5],[-5.8,7],[-6,8],[-5,11.5],[-4,13],[-5,13],[-8,11]],
  [[7,4],[6,4],[6,3],[7,4],[7,8],[7,11.9],[6,13],[5,13],[5,11],[7,8]],
  [[1,1],[-2,-2],[-5,-4],[-4,0],[-2,4],[0,5],[1,5],[1,4],[1,3],[-1,1]],
  [[1,10],[0,8],[-2,8],[0,8],[2,10],[2,11],[.3,13],[0,14],[-.7,13],[.4,10]]
];
// Each touch starts a pass or a dribble. Loft is the height above the
// rolling ball, in metres. The final shot is aimed separately at the net.
const touches=[
  [0,0,.63],[1.22,1,0],[3.76,1,.13],[4.45,4,0],[5.72,4,1.37],
  [6.87,2,0],[9.73,2,.12],[10.41,3,0],[11.68,3,.23],[12.47,1,0],[shot,1,0]
];
const outcomes=[1,0,1,1,0,1,0,0,1,1];
const totals=[0,0];
for(let i=0;i<outcomes.length;i++)totals[i%2]+=outcomes[i];

function coordinate(track,t,axis) {
  let i=0;
  while(i<times.length-2 && times[i+1]<t)++i;
  const h=times[i+1]-times[i],u=clamp((t-times[i])/h,0,1);
  const v=track[i][axis],w=track[i+1][axis];
  const a=i===0?0:(w-track[i-1][axis])*h/(times[i+1]-times[i-1]);
  const b=i===track.length-2?0:(track[i+2][axis]-v)*h/(times[i+2]-times[i]);
  return mix(v,w,u*u*(3-2*u))+u*(1-u)*(a*(1-u)-b*u);
}
const x=(id,t)=>coordinate(tracks[id],t,0);
const z=(id,t)=>coordinate(tracks[id],t,1);
function turn(from,to,p){
  return from+atan2(sin(to-from),cos(to-from))*p;
}
function movement(id,t){
  return atan2(x(id,t+.13)-x(id,t-.13),z(id,t+.13)-z(id,t-.13));
}
function heading(id,t,aim){
  let yaw=movement(id,t);
  if(id%5===0)yaw=id===0?0:PI;
  for(let j=0;j<touches.length;j++){
    const [time,index]=touches[j];
    if(index!==id || abs(time-t)>.54)continue;
    const next=touches[j+1];
    if(next && next[1]===id)continue;
    const tx=next ? x(next[1],next[0]) : aim;
    const tz=next ? z(next[1],next[0]) : 19.36;
    const target=atan2(tx-x(index,time),tz-z(index,time));
    yaw=turn(yaw,target,1-smooth(abs(t-time),.075,.54));
  }
  return yaw;
}

// Truncate the original icosahedron. Black pentagons share the old
// vertices and cream hexagons occupy the old faces. Spherical normals
// preserve the silhouette in motion without fetching a texture.
function soccerBall(){
  const hull=new THREE.IcosahedronGeometry(1,0);
  const xyz=hull.attributes.position, black=new THREE.Color(0x10182d), white=new THREE.Color(0xfff9ec);
  const position=[],color=[],corners=new Map();
  const vertex=i=>new THREE.Vector3().fromBufferAttribute(xyz,i);
  function face(ring,tint){
    const c=new THREE.Vector3();
    for(const p of ring)c.add(p);
    c.normalize();
    for(let j=0;j<ring.length;j++){
      const u=ring[j],v=ring[(j+1)%ring.length];
      for(const p of [c,u,v]){
        position.push(p.x*radius,p.y*radius,p.z*radius);
        color.push(tint.r,tint.g,tint.b);
      }
    }
  }
  for(let i=0;i<xyz.count;i+=3){
    const tri=[vertex(i),vertex(i+1),vertex(i+2)],ring=[];
    for(let j=0;j<3;j++){
      const a=tri[j],b=tri[(j+1)%3];
      const p=a.clone().lerp(b,1/3).normalize();
      ring.push(p,b.clone().lerp(a,1/3).normalize());
      const k=a.toArray().join();
      if(!corners.has(k))corners.set(k,{a,points:[]});
      corners.get(k).points.push(p);
    }
    face(ring,white);
  }
  for(const {a,points} of corners.values()){
    const u=new THREE.Vector3().crossVectors(a,points[0]).normalize();
    const v=new THREE.Vector3().crossVectors(a,u);
    const angle=p=>atan2(p.dot(v),p.dot(u));
    face(points.sort((p,q)=>angle(p)-angle(q)),black);
  }
  hull.dispose();
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(position.map(v=>v/radius),3));
  const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x202029}));
  mesh.name='Bóng đá';
  mesh.castShadow=true;
  return mesh;
}

export function buildMatch(group,players,patch,red){
  const center=new THREE.Vector3(X,1,Z);
  const ball=soccerBall();
  const shadow=new THREE.Mesh(patch,new THREE.MeshBasicMaterial({
    transparent:true,vertexColors:true,depthWrite:false,color:0x101c14,polygonOffset:true,polygonOffsetFactor:-1
  }));
  ball.visible=shadow.visible=false;
  group.add(ball,shadow);
  for(let i=0;i<players.length;i++){
    const a=players[i],keeper=i%5===0,home=i<5;
    Object.assign(a,{
      player:true,keeper,number:i%5,phone:false,pack:null,glasses:false,watch:false,
      floor:0,jacket:false,badge:false,ponytail:a.long,
      top:keeper?(home?0xf2b51d:0x169c73):home?red:0xfffcf6,
      trim:home?0xf9eeee:0x194994,
      socks:home?red:0xf4f1ea,pants:home?0x191e2b:0x1f4593,
      shoes:[0x1e1c22,0xd0fd35,0xf1f0ec,0xe85528,0x222f53][i%5]
    });
  }
  let started=null,score='0 – 0',lastCount=-1;
  // The match clock is independent of frame rate and camera visibility.
  function tally(possession,t){
    const count=possession+Number(t>=line);
    if(lastCount===count)return;
    lastCount=count;
    const cycles=Math.floor(count/outcomes.length);
    let redGoals=cycles*totals[0],whiteGoals=cycles*totals[1];
    for(let j=0;j<count%outcomes.length;j++) {
      if(j%2)whiteGoals+=outcomes[j];
      else redGoals+=outcomes[j];
    }
    score=redGoals+' – '+whiteGoals;
  }
  const start=new THREE.Vector2(),end=new THREE.Vector2();
  function update(clock,enabled,inRange){
    ball.visible=shadow.visible=!!enabled&&inRange;
    if(!enabled){started=null;lastCount=-1;score='0 – 0';return;}
    if(started===null || clock<started)started=clock;
    const elapsed=clock-started,round=Math.floor(elapsed/duration),t=elapsed-round*duration;
    tally(round,t);
    if(!inRange)return;
    const dir=round%2?-1:1,scored=outcomes[round%outcomes.length];
    const side=round%4===2||round%4===3?-1:1;
    const aim=side*(scored?1.83:1.07);
    const teamIndex=id=>dir===1?id:(id+5)%10;
    const contactPoint=(out,id,time,push=0)=>{
      const yaw=heading(id,time,aim),size=players[teamIndex(id)].size;
      return out.set(x(id,time)+size*((.604+push)*sin(yaw)-dir*.092*cos(yaw)),
        z(id,time)+size*((.604+push)*cos(yaw)+dir*.092*sin(yaw)));
    };
    let bx,bz,height=0,dribble=-1,tap=0;
    if(t<shot){
      let j=0;
      while(t>=touches[j+1][0])++j;
      const [ta,a,loft]=touches[j],[tb,b]=touches[j+1];
      const p=(t-ta)/(tb-ta);
      if(a===b){
        const push=.187*sin(PI*p*Math.round((tb-ta)*1.49))**2;
        dribble=a;
        tap=.84*(1-smooth(push,0,.121));
        contactPoint(start,a,t,push);
        bx=start.x;bz=start.y;height=.16*push;
      }else{
        contactPoint(start,a,ta);contactPoint(end,b,tb);
        const u=p+.075*p*(1-p);
        bx=mix(start.x,end.x,u);bz=mix(start.y,end.y,u);
        height=loft*4*p*(1-p);
      }
    }else{
      contactPoint(start,1,shot);
      const impact=scored?line+.075:contact;
      const p=clamp((t-shot)/(impact-shot),0,1);
      const q=clamp((t-impact)/(scored?1.18:.84),0,1);
      const goalZ=scored?20.12:18.19;
      const goalHeight=scored?1.22:.75;
      const keeper=players[teamIndex(5)];
      const roll=smooth(t,18.5,20.99);
      // The keeper rolls the ball to their kicking foot for the next
      // possession, which reverses the local Z axis and foot offsets.
      const yaw=heading(0,0,aim);
      bx=mix(start.x,aim,p)*(1-q)+roll*keeper.size*(.604*sin(yaw)+dir*.092*cos(yaw));
      bz=mix(mix(start.y,goalZ,p),18.5-keeper.size*mix(.604,.604*cos(yaw)-dir*.092*sin(yaw),roll),q);
      height=goalHeight*p*(1-q)+.53*4*p*(1-p)+.18*abs(sin(2*PI*q))*(1-q);
    }
    ball.position.set(X+bx,ground+radius+height,Z+dir*bz);
    ball.rotation.set(dir*bz/radius,.44*t,-bx/radius);
    shadow.position.set(X+bx,ground+.013,Z+dir*bz);
    shadow.scale.set(.24+height*.13,1,.22+height*.13);
    shadow.material.opacity=.88/(1+height*2);
    for(let id=0;id<10;id++){
      const a=players[teamIndex(id)],xx=x(id,t),zz=z(id,t);
      const speed=hypot(x(id,t+.04)-x(id,t-.04),z(id,t+.04)-z(id,t-.04))/.08;
      const toward=atan2(bx-xx,bz-zz),distance=hypot(bx-xx,bz-zz);
      let kick=id===dribble?tap:0;
      for(let k=0;k<touches.length;k++){
        const [at,owner]=touches[k];
        if(id!==owner)continue;
        const dt=t-at;
        if(dt<-.37||dt>.28)continue;
        const reception=touches[k+1]?.[1]===owner;
        if(reception)kick=.86*(1-smooth(abs(dt),0,.18));
        else if(dt<-.137)kick=-smooth(dt,-.37,-.137);
        else if(dt<0)kick=2*smooth(dt,-.137,0)-1;
        else kick=1-smooth(dt,.065,.28);
      }
      const guard=id===5?smooth(t,8.5,13.5)*(1-smooth(t,14.7,15.6)):0;
      const dive=(scored&&round%3!==1?-side:side)*smooth(t,13.68,14.09)*(1-smooth(t,14.24,15.13));
      const yaw=turn(toward,heading(id,t,aim),a.keeper||kick?1:smooth(speed,.18,1.2));
      a.save=id===5?-dir*dive:0;
      a.guard=guard;
      a.celebrate=id>0&&id<5&&scored?smooth(t,line,line+.37)*(1-smooth(t,15.17,16.05)):0;
      a.kick=kick;
      a.glance=clamp(atan2(sin(toward-yaw),cos(toward-yaw)),-.68,.68)*dir;
      a.look=clamp(atan2(1.41-height,distance),-.34,.52);
      const step=hypot(X+xx-a.x,Z+dir*zz-a.z);
      a.x=X+xx;a.z=Z+dir*zz;
      a.yaw=dir===1?yaw:PI-yaw;
      a.run=smooth(speed,1.15,3.63);
      a.walk=min(1,speed/1.38);
      a.stride=clamp(speed/(1.12+.475*a.run),1.2,2.07);
      // Advance by actual distance to keep the planted leg stationary.
      // A jump in the clock can occur when returning from another venue.
      a.cycle=(step>.95 || !a.lastFrame || elapsed<a.lastFrame ?
        elapsed*1.536+a.seed : a.cycle+step/(a.size*a.stride*max(.2,a.walk)))%1;
      a.lastFrame=elapsed;
    }
  }
  return {center,update,score:()=>score};
}
