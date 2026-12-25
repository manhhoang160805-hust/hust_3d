import {courtyard} from './courtyard.js';
import * as T from 'three';
import {canvas,texture,pick,rnd,tau} from './kit.js';

export function plazas(scene,B,shade){
  const {box,tube,rod,put,sign}=B;
  const cream='#e8e3d6', dark='#393d36',copper='#876044';
  const axis=new T.Vector3(1,0,0);
  // Giải Phóng entrance after the 20 m move into campus. The central shell is recessed between two
  // thin white ribs. Distances are estimated from front and rear photographs.
  const arch=new T.QuadraticBezierCurve3(
    new T.Vector3(-121,.04,-15.64),new T.Vector3(-121,16.58,-11),
    new T.Vector3(-121,.04,-6.36));
  const profile=[[-.98,-.19],[-.98,.2],[.98,.2],[.98,-.19],
    [.77,-.19],[.77,-.035],[-.77,-.035],[-.77,-.19]];
  const vertices=[],indices=[],colors=[],segments=104;
  const paint='#f5f4f1',iron='#222925',zinc='#9fa7a7';
  // Sweep each face separately to preserve sharp cross-section edges and
  // continuous normals along the whole parabola, even in a close-up.
  for(let edge=0;edge<profile.length;edge++){
    const start=vertices.length/3;
    const color=new T.Color([paint,'#cccabf',paint,'#eae8e1','#d3d1c9',
      '#d9dbd8','#d3d1c9','#eae8e1'][edge]);
    for(let i=0;i<=segments;i++){
      const point=arch.getPointAt(i/segments),normal=arch.getTangentAt(i/segments).cross(axis);
      for(const [dx,offset] of [profile[edge],profile[(edge+1)%profile.length]]){
        const v=point.clone().addScaledVector(normal,offset);
        vertices.push(v.x+dx,v.y,v.z);
        const dirt=1-.29*Math.exp(-v.y*2.8)-.035*Math.sin(i*4.3)**4;
        colors.push(color.r*dirt,color.g*dirt,color.b*dirt);
      }
      const n=start+i*2;
      if(i<segments)indices.push(n,n+2,n+1,n+1,n+2,n+3);
    }
  }
  const archGeo=new T.BufferGeometry();
  archGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  archGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  archGeo.setIndex(indices);archGeo.computeVertexNormals();
  const shell=new T.Mesh(archGeo,new T.MeshLambertMaterial({vertexColors:true}));
  shell.castShadow=shell.receiveShadow=true;shell.name='Cổng Parabol';scene.add(shell);
  const fromZ=new T.Vector3(0,0,1);
  for(let k=-10;k<=10;k++){
    const u=.5+k*.039,point=arch.getPointAt(u),tan=arch.getTangentAt(u);
    const q=new T.Quaternion().setFromUnitVectors(fromZ,tan);
    const inward=axis.clone().cross(tan);
    if(k%2===0){
      point.addScaledVector(inward,.095);
      put('box',...point.toArray(),1.55,.13,.074,'#eeece6',q);
    }else{
      point.addScaledVector(inward,.069);
      put('tube',...point.toArray(),.335,.082,.335,'#756d64',q);
      point.addScaledVector(inward,.051);
      put('tube',...point.toArray(),.304,.045,.304,'#f9f7e5',q,'light');
    }
  }
  for(const s of [-1,1]){
    const at=d=>-11+s*d;
    shade(-121,at(4.56),1.54,.59);
    // Slender flat canopies carry across the two pedestrian openings.
    box(-121,3.29,at(7.62),1.92,.16,7.84,paint);
    box(-121,3.389,at(7.62),1.94,.04,7.88,'#b7b7a7');
    for(const d of [4.43,8.67,11.25]){
      box(-121,1.67,at(d),1.74,3.23,.29,paint);
      box(-121,.24,at(d),1.77,.37,.32,'#99998c');
      box(-121,3.16,at(d),1.91,.13,.61,'#e1dfd7');
    }
    for(const d of [5.27,7.64,9.92]){
      box(-121,3.196,at(d),1.19,.055,.21,'#f8f7ec',0,'light');
    }
    // Hinged diamond links of the accordion gate, parked open.
    const gx=-121.14;
    for(let j=0;j<=14;j++){
      const d=3.13+j*.274,z=at(d);
      if(d>4.07&&d<4.83)continue;
      for(const dx of [-.19,.19]){
        box(gx+dx,1.025,z,.038,1.77,.042,iron);
        box(gx+dx,1.92,z,.065,.07,.075,zinc);
        if(j!==3&&j!==14){
          for(const h of [.26,1.68]){
            rod([gx+dx,h,z],[gx+dx,1.94-h,at(d+.274)],.027,iron,'base',true);
          }
        }
      }
      box(gx,1.88,z,.42,.057,.048,iron);
      box(gx,.24,z,.41,.082,.072,iron);
      put('ball',gx-.13,.17,z,.1,.15,.15,iron);
    }
    const end=at(3.05);
    box(gx,1.02,end,.5,1.79,.38,zinc);
    box(gx-.257,1.58,end,.035,.48,.39,iron);
    box(gx-.28,1.58,end,.026,.052,.29,'#da783e',0,'light');
    box(gx-.265,.47,end,.04,.12,.28,'#bd2923');
    box(gx,1.97,end,.33,.11,.20,'#aa2422');
    // Wrought iron fencing on a low rendered plinth.
    const limit=s===1?16.2:24.6;
    const len=limit-8.7,mid=at(8.7+len*.5);
    box(-122,.37,mid,.49,.59,len,'#aaa79e');
    box(-122,.72,mid,.58,.14,len,'#dddcd5');
    for(const h of [.89,2.19,2.37])box(-122,h,mid,.095,.065,len,iron);
    for(let d=8.76;d<limit;d+=.156)box(-122,1.61,at(d),.042,1.81,.038,iron);
    for(let d=8.78;d<limit;d+=2.46){
      box(-122,1.34,at(d),.52,2.58,.43,paint);
      box(-122,2.67,at(d),.64,.12,.55,'#d0cebf');
    }
    // Return to the old fence line before reaching the shop to the south.
    const corner=at(limit);
    box(-133,.37,corner,22,.59,.47,'#aaa79e');
    box(-133,.72,corner,22,.14,.55,'#dddcd5');
    for(const h of [.89,2.19,2.37])box(-133,h,corner,22,.064,.086,iron);
    for(let i=1;i<132;i++)box(-144+i/6,1.61,corner,.038,1.81,.042,iron);
    for(let i=1;i<=9;i++){
      const x=-144+i*22/9;
      box(x,1.34,corner,.43,2.58,.52,paint);
      box(x,2.67,corner,.55,.12,.64,'#d0cebf');
    }
  }
  // The guard office is set behind the south canopy. Keep the arch unlettered.
  box(-118.64,1.65,-2.24,3.53,3.19,3.89,'#e9e8df');
  box(-118.64,.31,-2.24,3.59,.47,3.95,'#a6a79f');
  box(-118.64,3.31,-2.24,4.02,.21,4.41,paint);
  box(-118.64,3.445,-2.24,4.06,.083,4.44,'#aaa89f');
  for(const x of [-119.58,-118.59,-117.60]){
    box(x,1.87,-4.21,.965,1.64,.12,'#57696c',0,'glass');
    box(x,2.31,-4.29,1,.074,.064,paint);
    box(x-.47,1.88,-4.28,.083,1.74,.075,paint);
  }
  box(-118.64,1.05,-4.29,3.27,.13,.29,paint);
  for(let j=0;j<4;j++){
    box(-120.44,1.87,-3.58+j*.89,.12,1.57,.81,'#73878a',0,'glass');
  }
  box(-120.52,2.29,-2.24,.07,.074,3.54,paint);
  box(-120.52,1.04,-2.24,.26,.12,3.64,paint);
  // Small lettering on the office and a blue opening-hours board.
  sign('BẢO VỆ',-118.65,2.94,-4.22,1.53,.39,Math.PI,'#274d6c','#fafaf6');
  box(-122.16,1.68,-20.78,.085,1.09,2.47,'#e7dfce');
  sign('ĐẠI HỌC BÁCH KHOA HÀ NỘI',-122.215,1.91,-20.78,2.41,.4,-Math.PI/2,'#9d2030','#fff6dc');
  sign('CỔNG PARABOL',-122.216,1.46,-20.78,2.41,.51,-Math.PI/2,'#efeade','#84212a');
  box(-121.98,1.34,-6.39,.075,.55,1.11,'#eeeeeb');
  sign('GIỜ MỞ CỔNG',-122.03,1.35,-6.39,1.07,.48,-Math.PI/2,'#27446b','#fffdf6','bold 50px Arial');
  sign('C7',181.33,29,-23.8,4,3.3,-Math.PI/2);
  sign('HỘI TRƯỜNG C2',-50.6,5.01,-155,12.4,1.4,Math.PI/2);
  sign('C9',-36.2,14,-96,2.4,1.91,Math.PI/2);
  for(let z=-278;z<140;z+=2.4){
    if(z>-34&&z<5||z>46&&z<55)continue;
    box(-144,.52,z,.45,.84,2.4,'#b1a994');
    box(-144,1.26,z,.5,2.42,.46,cream);
    box(-144,2.13,z,.16,.1,2.4,dark);
    for(let j=0;j<9;j++)box(-144,1.5,z+j*.265,.06,1.5,.068,dark);
  }
  for(let x=-143;x<107;x+=2.6){
    if(x>-42&&x<65)continue;
    box(x,.45,-274,2.6,.75,.52,'#b6a688');box(x,1.22,-274,.5,2.44,.5,'#f3e9d4');
    box(x,2.03,-274,2.6,.12,.11,dark);
    for(let i=0;i<9;i++)box(x+i*.289,1.46,-274,.065,1.38,.08,dark);
  }
  const glow=canvas(128),rad=glow.createRadialGradient(64,64,0,64,64,64);
  for(const [p,c] of [[0,1],[.06,.7],[.2,.32],[.55,.08],[1,0]])rad.addColorStop(p,'rgba(255,193,101,'+c+')');
  glow.fillStyle=rad;glow.fillRect(0,0,128,128);
  const halo=new T.MeshBasicMaterial({map:texture(glow),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  B.addMat('glow',halo);
  const flat=new T.Quaternion().setFromAxisAngle(axis,-Math.PI/2),lights=[];
  function lamp(x,z,twin=false){
    tube(x,.36,z,.32,.58,dark);tube(x,2.32,z,.12,4.32,dark);
    tube(x,4.35,z,.28,.26,dark);
    for(const s of twin?[-1,1]:[0]){
      if(s)rod([x,3.86,z],[x+s*.52,4.54,z],.09,dark);
      const a=x+.52*s;
      put('leaf',a,4.68,z,.5,.55,.5,'#fff4d8',0,'light');
      tube(a,4.94,z,.36,.08,dark);
      lights.push([a,4.65,z]);
    }
    put('plane',x,.155,z,13,13,1,'#ffe3ad',flat,'glow');
  }
  for(const s of [-1,1]){
    for(const z of [-257,-270])lamp(11+s*7.34,z,true);
    for(const d of [23,37,56,70])lamp(11+s*d,-254,true);
    for(let z=-185;z<-81;z+=16)lamp(13+s*8,z,true);
    for(const d of [17,36])lamp(118+s*d,26,true);
    for(const z of [67,83,97,115,128])lamp(s<0?4:70,z);
    for(let x=-127;x<261;x+=22)if(Math.abs(x-118)>7)lamp(x===225&&s<0?216.8:x,s<0?-17:3.05);
  }
  const pts=new T.BufferGeometry().setFromPoints(lights.map(x=>new T.Vector3(...x)));
  const flares=new T.Points(pts,new T.PointsMaterial({map:halo.map,transparent:true,depthWrite:false,size:5.6,blending:T.AdditiveBlending}));
  scene.add(flares);
  function bench(x,z,yaw){
    const a=Math.cos(yaw),b=Math.sin(yaw);
    function board(u,y,v,w,h,d,c){box(x+u*a+v*b,y,z-u*b+v*a,w,h,d,c,yaw)}
    shade(x,z,1.8,.46);
    for(const s of [-1,1]){
      board(s*.8,.15,0,.165,.09,.55,dark);
      board(s*.8,.36,-.16,.083,.43,.08,dark);
      board(s*.8,.36,.17,.083,.43,.08,dark);
      board(s*.8,.54,0,.13,.09,.54,dark);
      board(s*.91,.70,.17,.05,.32,.053,dark);
      board(s*.91,.863,-.014,.066,.056,.424,dark);
      board(s*.91,.766,-.24,.055,.836,.065,dark);
    }
    for(let n=0;n<4;n++)board(0,.61,-.21+n*.141,2.06,.049,.124,n%2?copper:'#795236');
    for(let n=0;n<3;n++)board(0,.8+n*.152,-.22,2.06,.126,.05,n%2?copper:'#855634');
  }
  for(const s of [-1,1]){
    for(const u of [13,19,26,34,43]) bench(11+u*s,-255.5,0);
    for(const v of [-172,-151,-125,-103])bench(13+s*6,v,-s*Math.PI/2);
    for(const u of [18,27,35]) bench(118+u*s,26,0);
    for(const x of [-100,-89,-78,-44,-15,20,32,62,84,104,122,148,187,216])bench(x,s>0?2.2:-16.7,s>0?Math.PI:0);
  }
  const hedge=courtyard(scene,B,shade);
  for(const s of [-1,1]){
    hedge(11+s*7.9,-263,9.2,true);
    hedge(11+s*24,-269.4,33);hedge(11+s*24,-257,32);
    hedge(11+s*54,-240.7,17,false,false);
    hedge(13+s*4.4,-173,22,true,false);hedge(13+s*4.4,-102,22,true,false);
    hedge(118+s*25,13.7,25);
  }
  // The red I ♥ BK landmark stands to the side of the lawn.
  box(-12,.35,-261.8,10,.51,1,'#726758');
  const c=canvas(1024,256);
  c.textAlign='center';c.font='900 241px Arial';c.fillStyle='#d62425';c.fillText('I ♥ BK',512,222,992);
  const logo=new T.Mesh(new T.PlaneGeometry(9.8,2.45),new T.MeshLambertMaterial({map:texture(c),alphaTest:.25,side:T.DoubleSide,emissive:0x3e0909}));
  logo.position.set(-12,1.49,-261.8);logo.rotation.y=Math.PI;scene.add(logo);
  // Central fountain. Separate looping particle streams for parabolic jets.
  for(const [d,h,y,col] of [[16,.28,.22,'#a89982'],[15.2,.34,.43,'#e8dac5'],[14.58,.18,.58,'#548b8a'],[4.8,.73,.7,'#cfc9b7'],[2.6,1.12,1.13,'#9b9080'],[3.7,.21,1.7,cream]]){
    const ring=new T.Mesh(new T.CylinderGeometry(d*.5,d*.5,h,80),new T.MeshPhongMaterial({color:col,shininess:d===14.58?90:8}));
    if(d===14.58)ring.name='Nước đài phun';
    ring.position.set(13,y,-137); ring.receiveShadow=true;ring.castShadow=true;scene.add(ring);
  }
  const jet=new T.BufferGeometry(),spray=new Float32Array(30*30*3);
  jet.setAttribute('position',new T.BufferAttribute(spray,3));
  const drops=new T.Points(jet,new T.PointsMaterial({color:'#e7ffff',size:.132,transparent:true,opacity:.72,depthWrite:false}));
  drops.frustumCulled=false;scene.add(drops);
  return (t,night)=>{
    halo.opacity=.88*night;flares.material.opacity=.88*night;
    drops.material.opacity=.68-night*.34;
    for(let j=0;j<30;j++){
      const theta=tau*j/30;
      for(let k=0;k<30;k++){
        const u=(k/30+t*.67+j*.05)%1,r=j%3?5.7-4*u:1.2*u,a=(j*30+k)*3;
        spray[a]=13+r*Math.sin(theta)+.052*Math.cos(93*u);
        spray[a+2]=-137+r*Math.cos(theta);
        spray[a+1]=j%3?.68+u*1+u*(1-u)*7.9:1.68+u*(1-u)*(12+2.3*Math.sin(t));
      }
    }
    jet.attributes.position.needsUpdate=true;
  };
}
