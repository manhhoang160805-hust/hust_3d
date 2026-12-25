import {leafTexture} from './trees.js';
import * as T from 'three';
import {batch,canvas,texture,tau} from './kit.js';

// First-floor spine, from the D3 gate to the north wing. Adapted to the
// measured OSM envelope using the REV-ECIT 2025 wayfinding plan.
export function buildC7Interior(scene){
  const g=new T.Group();g.name='C7 · Giảng đường và hai sân trời';scene.add(g);
  const {box,rod,tube,put,sign,addMat,finish}=batch(g);
  const X=236.92,Y=.26,front=-92.9,back=-111.38;
  const white=0xedece5,edge=0x999b98,black=0x242728,grey=0x434952,red=0xa92330,blue=0x183f56;
  const obstacles=[],people=[],seats=[],fans=[];
  const solid=(x,z,w,d,pad=.265)=>obstacles.push([x-w/2-pad,z-d/2-pad,x+w/2+pad,z+d/2+pad]);
  let seed=718;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  addMat('foliage',new T.MeshLambertMaterial({map:leafTexture(),side:T.DoubleSide,alphaTest:.42}));
  const angle=(rx,ry,rz)=>new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
  const whitePaint=new T.MeshPhongMaterial({shininess:8,specular:0x161514});
  const bulbs=new T.MeshBasicMaterial({color:new T.Color(2.8,2.72,2.51)});
  const day={value:1};
  // Ceiling fixtures give large soft pools of light. Fade the indirect term
  // at skirtings, in corners and around the dark exposed beams.
  function light(m,scale){
    m.onBeforeCompile=s=>{
      s.uniforms.daylight=day;
      s.vertexShader='varying vec3 site;\n'+s.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        site=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      `);
      s.fragmentShader='varying vec3 site;uniform float daylight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        float edge=smoothstep(.25,.61,site.y)*(1.-.65*smoothstep(3.19,4.2,site.y));
        float windowLight=smoothstep(234.,243.,site.x)+smoothstep(105.,112.,-site.z);
        float lamps=.48+.086*cos((site.z+95.0)*2.1)+.057*cos((site.x-237.)*2.54);
        float bounced=lamps+.11*windowLight*daylight+.21*(1.-daylight);
        outgoingLight+=diffuseColor.rgb*bounced*(.31+.69*edge)*${scale.toFixed(3)};
        #include <opaque_fragment>
      `);
    };
    m.customProgramCacheKey=()=> 'C7-'+scale;
  }
  light(whitePaint,.63);
  const oak=canvas(512,256);
  oak.fillStyle='#e1bd89';oak.fillRect(0,0,512,256);
  for(let i=0;i<580;i++){
    oak.strokeStyle=i%2?'#6a371b16':'#fffff52b';oak.lineWidth=.1+rand()*1.2;
    const v=rand()*256,amp=rand()*3;
    oak.beginPath();
    for(let j=0;j<=64;j++)oak.lineTo(j*8,v+amp*Math.sin(j*.16+v*.2)+rand()*.7);
    oak.stroke();
  }
  const wood=new T.MeshPhongMaterial({map:texture(oak),specular:0x5c513f,shininess:54});
  light(wood,.58);
  addMat('oak',wood);addMat('lit',whitePaint);addMat('on',bulbs);
  addMat('window',new T.MeshPhongMaterial({color:0xb8d6e2,transparent:true,opacity:.11,depthWrite:false,specular:0x999999,shininess:50}));
  const slab=(x,y,z,w,h,d,c=white)=>box(x,y,z,w,h,d,c,0,'lit');
  const board=(x,y,z,w,h,d,c=0xffffff)=>box(x,y,z,w,h,d,c,0,'oak');
  function wall(x,z,w,d,c=white){
    slab(x,2.22,z,w,3.96,d,c);slab(x,.33,z,w+.025,.14,d+.027,0x54524d);
    solid(x,z,w,d);
  }
  function floor(x,z,w,d,room){
    const ctx=canvas(1024);ctx.fillStyle='#a19c91';ctx.fillRect(0,0,1024,1024);
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const l=221+Math.floor(rand()*12);ctx.fillStyle='rgb('+l+','+(l-2)+','+(l-9)+')';
      ctx.fillRect(i*128,j*128,127.3,127.3);
    }
    for(let i=0;i<25000;i++){ctx.fillStyle=i%2?'#7d654912':'#fffffe3a';ctx.fillRect(rand()*1024,rand()*1024,1.3,1.1)}
    const tiles=texture(ctx);tiles.wrapS=tiles.wrapT=T.RepeatWrapping;tiles.repeat.set(w/5.12,d/5.12);
    const mat=new T.MeshPhongMaterial({map:tiles,specular:0x726b5d,shininess:67,emissiveMap:tiles,emissive:0x90918e});
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),mat);
    mesh.name=room?'Sàn C7.109':'Hành lang C7';mesh.rotation.x=-Math.PI/2;mesh.position.set(x,Y,z);
    mesh.receiveShadow=true;g.add(mesh);
    box(x,Y-.103,z,w,.195,d,0xaca89c);
  }
  floor(225.37,-65.3,12.74,92.2,false);
  floor(X,(front+back)/2,10.14,front-back,true);
  slab(236.9,2.14,-56,10.2,4.16,73.8,0xdddcd7);
  slab(225.45,2.1,-106.5,12.9,4.2,9.8);
  slab(225.36,4.1,-60.41,12.72,.19,82.5);
  slab(225.4,2.1,-101.52,12.68,3.8,.18);
  for(let i=0;i<26;i++){
    const z=-21.03-i*3.54;
    if(z<front)continue;
    box(242.02,2.24,z,.11,2.65,2.23,grey);
    box(242.1,2.25,z,.07,2.51,2.1,0x588194);
    box(242.14,1.48,z,.1,.06,2.1,black);
  }
  // Glazed main doors and the two openings to the open-air gardens.
  function portal(x,z,a,w,isEntrance=false){
    const co=Math.cos(a),si=Math.sin(a);
    const piece=(u,y,v,d,h,dep,c=grey,m='base')=>box(x+co*u+si*v,y,z-si*u+co*v,d,h,dep,c,a,m);
    for(const s of [-1,1]){
      const side=w/2-1.73;
      piece(s*(1.73+side*.5),2.18,0,side,3.85,.045,0xffffff,'window');
      for(let j=0;j<=3;j++)piece(s*(1.73+j*side/3),2.18,0,.074,3.84,.118);
      piece(s*(1.73+side/2),1.17,0,side,.078,.1);
      piece(s*(1.73+side/2),1.38,.032,side,.08,.009,red);
      solid(x+co*s*(1.73+side*.5),z-si*s*(1.73+side*.5),Math.abs(co)*side+.09,Math.abs(si)*side+.09);
    }
    piece(0,2.96,0,w,.088,.13);piece(0,3.98,0,w,.12,.17);
    piece(0,3.49,0,3.44,1,.052,0xffffff,'window');
    if(isEntrance){
      piece(0,3.61,3.19,6.7,.61,.16,red);
      sign('C7    •    ĐẠI HỌC BÁCH KHOA HÀ NỘI',x,3.61,z+3.281,6.5,.55,0,'#a92330','#fff');
      piece(0,3.53,1.61,w+.66,.14,3.06,white);
      for(let k=-3;k<=3;k++)piece(k*1.51,3.64,1.64,.07,.21,3.08,white);
      piece(0,.174,.48,w,.165,1);
    }
  }
  portal(225.37,-19.2,0,12.74,true);
  for(const z of [-47.8,-83.1]){
    portal(219,z,-Math.PI/2,15.85);
    slab(201.3,.175,z,35.4,.162,15.76,0xd5cabb);
    for(const s of [-1,1]){
      const zz=z+s*5.22;
      for(const xx of [190.8,209.3]){
        slab(xx,.49,zz,13.39,.48,3.49,0xc9b198);
        slab(xx,.746,zz,13.23,.046,3.26,0x506832);
        for(let j=-1;j<=1;j++){
          const tx=xx+j*4.18;
          rod([tx,.7,zz],[tx+.18,4.7,zz+.14],.167,0x715343);
          for(let k=0;k<3;k++){
            const theta=tau*k/3;
            rod([tx+Math.sin(theta)*.76,.75,zz+Math.cos(theta)*.76],[tx+.06,2.36,zz+.08],.054,0xa5825d);
          }
          for(let k=0;k<18;k++){
            const theta=rand()*tau,q=rand()*1.48;
            const end=[tx+Math.cos(theta)*q,4.68+rand()*2.44,zz+Math.sin(theta)*q];
            rod([tx+.14,3.4,zz+.1],end,.061,0x654531);
            for(let f=0;f<4;f++)put('crown',...end,1.98,1.96,1.62,[0x679446,0x4f7838,0x87a548,0x55853b][k%4],
              angle(-.28-f*.27,theta+f*1.25,.23*f),'foliage');
          }
        }
        for(let j=0;j<184;j++){
          put('crown',xx+rand()*12.87-6.435,.91+rand()*.165,zz+rand()*2.76-1.38,.91,.86,.65,
            [0x6e913b,0x97b746,0x48642b][j%3],angle(-rand()*1.3,j*2.91,0),'foliage');
        }
        solid(xx,zz,13.4,3.51);
      }
    }
  }
  for(const [a,b] of [[-19.2,-39.85],[-55.75,-75.15],[-91.03,-101.5]]){
    wall(219.01,(a+b)/2,.18,a-b);
  }
  // Walnut doors, glazed vision panels, levers, wayfinding plates.
  function door(x,z,label,side,open=false){
    const a=side*Math.PI/2;
    for(const s of [-1,1])slab(x,1.57,z+s*.93,.27,2.62,.094,0x4b372a);
    slab(x,2.87,z,.26,.134,1.94,0x503829);
    if(!open){
      for(const s of [-1,1]){
        board(x,1.56,z+s*.45,.185,2.56,.88,0x9f704b);
        slab(x+.105*side,1.94,z+s*.45,.03,.73,.28,0x473e39);
        box(x+.124*side,1.94,z+s*.45,.02,.675,.22,0x78959d);
        slab(x+.18*side,1.34,z+s*.18,.081,.043,.23,edge);
      }
    }
    sign(label,x+.16*side,2.37,z+1.32,.62,.31,a,'#203947','#ffffff','bold 74px Arial');
  }
  for(const [z,n] of [[-30,'115'],[-44,'WC'],[-53,'113'],[-62,'111'],[-72,'WC'],[-80,'LIFT']])door(231.8,z,n,-1);
  for(const [z,n] of [[-26,'130'],[-35,'128'],[-59,'124'],[-67,'122'],[-72,'120'],[-95.2,'112'],[-99.5,'110']])door(219.12,z,n,1);
  sign('107',225.45,2.26,-101.39,1.11,.42,0,'#203947','#fff');
  for(const z of [-26,-38,-52,-64,-76,-88,-99]){
    for(const x of [220,230.76]){
      slab(x,2.15,z,.74,3.79,.74);
      slab(x,.48,z,.78,.44,.78,0xa89b8e);
      solid(x,z,.78,.78);
    }
  }
  for(const z of [-28,-65,-87]){
    for(const s of [-1,1])tube(225.4+s*1.55,3.72,z,.022,.61,grey);
    sign('←   SÂN TRỜI       |       109    ↑',225.4,3.28,z,3.55,.46,0,'#213944','#faf7ed');
    sign('SẢNH CHÍNH     ↑     MAIN EXIT',225.4,3.28,z-.05,3.55,.46,Math.PI,'#213944','#faf7ed');
  }
  for(let j=0;j<21;j++){
    const z=-21.15-j*3.94;
    for(const x of [222,225.4,228.8]){
      slab(x,4,z,1.11,.052,.45,grey);
      box(x,3.96,z,1.078,.045,.416,white,0,'on');
    }
    slab(225.4,3.97,z+1.91,12.5,.14,.29,white);
    for(const x of [221,229.7])slab(x,Y+.002,z,.091,.003,3.94,grey);
  }
  // Reception by the D3 side and several waiting benches.
  board(222.12,.74,-24.95,4.76,.98,1.07);slab(222.12,1.26,-24.95,4.95,.07,1.24,0x40403b);
  sign('C7     /     LỄ TÂN',222.12,.79,-24.398,2.08,.46,0,'#a62935');
  solid(222.12,-24.95,4.95,1.24);
  for(const z of [-32,-55,-71,-89]){
    for(const x of [221.29,229.4]){
      for(const s of [-1,1])slab(x,.49,z+s*1.18,.62,.45,.13,grey);
      for(let j=-2;j<=2;j++)board(x+j*.137,.728,z,.12,.06,3.21);
      solid(x,z,.71,3.21);
    }
  }
  // Display cases and a wayfinding diagram drawn from the same plan as the walls.
  const plan=canvas(1280,800);
  plan.fillStyle='#fcf7ef';plan.fillRect(0,0,1280,800);
  plan.fillStyle='#a82332';plan.fillRect(0,0,1280,145);
  plan.font='bold 59px Arial';plan.fillStyle='white';plan.fillText('NHÀ C7    /    TẦNG 1',56,92);
  plan.font='500 27px Arial';plan.fillText('SƠ ĐỒ MINH HỌA',984,87);
  for(const [x,label] of [[85,'130'],[515,'122'],[945,'112']]){
    plan.fillStyle='#c2ced2';plan.fillRect(x,204,240,254);
    plan.fillStyle='#334953';plan.font='bold 38px Arial';plan.fillText(label,x+84,366);
    plan.fillStyle='#fff';plan.fillRect(x+108,207,18,255);
    if(x===945)continue;
    plan.fillStyle='#d2dfb3';plan.fillRect(x+254,227,162,209);
    plan.font='bold 24px Arial';plan.fillStyle='#455939';plan.fillText('SÂN TRỜI',x+276,338);
  }
  plan.fillStyle='#dfd4bf';plan.fillRect(85,474,1100,95);
  plan.fillStyle='#253846';plan.font='bold 30px Arial';plan.fillText('LỐI VÀO    →',105,535);
  plan.fillText('GIẢNG ĐƯỜNG  109    →',730,535);
  for(const [i,n] of ['115','113','111','109'].entries()){
    plan.fillStyle=i===3?'#ac2534':'#435564';plan.fillRect(85+i*278,589,265,115);
    plan.fillStyle='#fff';plan.fillText(n,189+i*278,659);
  }
  addMat('diagram',new T.MeshBasicMaterial({map:texture(plan)}));
  for(const z of [-32.8,-65.74,-88]){
    slab(231.73,1.97,z,.118,1.46,2.31,0x51483d);
    put('plane',231.656,1.97,z,2.25,1.4,1,white,-Math.PI/2,'diagram');
  }
  for(const z of [-29,-57.5,-86.5]){
    for(const x of [219.94,230.92]){
      tube(x,.568,z,.57,.61,white,'lit');
      tube(x,.856,z,.625,.092,0xb8b5aa);
      tube(x,.909,z,.533,.025,0x543e25);
      solid(x,z,.64,.64);
      for(let j=0;j<29;j++){
        const a=tau*j/7,h=.28+rand()*.76,r=.13+rand()*.27;
        const end=[x+r*Math.sin(a),.84+h,z+r*Math.cos(a)];
        const v=new T.Vector3(end[0]-x,h,end[2]-z);
        const orientation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
        rod([x,.83,z],end,.012,0x466129);
        put('leaf',...end,.15,.57,.041,[0x597d38,0x95a747,0x63813c][j%3],orientation,'lit');
      }
    }
  }
  for(const [x,z,a] of [[222.42,-25.82,0],[223.26,-23.45,Math.PI],[227.81,-43,1.34],[228.82,-42.91,-1.24],[222.8,-79,.21],[223.06,-77.71,3.02]]){
    people.push({x,y:Y,z,yaw:a,seated:false});
  }
  // Room 109, two doors in the corridor, high north-facing windows and
  // retractable sun blinds. Its back wall opens to the campus, not a backdrop.
  wall(X,front,10.01,.18);wall(231.91,-96.98,.16,2.11);
  wall(231.91,-105.71,.16,11.42);
  wall(231.91,-93.43,.16,1.08);
  slab(231.91,3.55,-96.98,.18,1.37,6.04);
  for(const z of [-94.95,-99.02])door(231.91,z,'109',-1,true);
  wall(241.93,-102.12,.16,18.42);
  for(let j=0;j<3;j++){
    const x=X-3.28+j*3.28;
    slab(x,3.85,back,3.3,.76,.17);slab(x,.68,back,3.3,.9,.17);
    for(const s of [-1,1])slab(x+s*1.4,2.3,back,.54,2.43,.17);
    for(const s of [-1,0,1])box(x+s*1.13,2.27,back,.065,2.43,.13,grey);
    box(x,2.26,back,2.21,2.33,.06,0xffffff,0,'window');
    const h=1.14+j*.29;
    slab(x,3.53-h/2,back+.138,2.33,h,.026,0xc3c4bc);
    slab(x,3.53-h,back+.14,2.35,.04,.045,edge);
  }
  for(let j=0;j<5;j++){
    const z=-94.8-j*3.63;
    box(242.1,2.24,z,.156,2.79,2.42,grey);box(242.22,2.21,z,.1,2.6,2.26,0x73868f);
  }
  // Separate teaching wall, suspended projection screen, chalkboards,
  // document shelf and illustrated lecture slide.
  const slide=canvas(1536,864);
  slide.fillStyle='#f3f5f2';slide.fillRect(0,0,1536,864);
  slide.fillStyle='#a91b2e';slide.fillRect(0,0,1536,112);
  slide.fillStyle='#fff';slide.font='600 36px Arial';slide.fillText('ĐẠI HỌC BÁCH KHOA HÀ NỘI',62,69);
  slide.fillText('GIẢI TÍCH   /   01',1182,69);
  slide.fillStyle='#1a354a';slide.font='bold 72px Arial';slide.fillText('Đạo hàm và tiếp tuyến',69,235);
  slide.font='italic 56px Georgia';slide.fillText('f(x) = x²',77,399);slide.fillText('f ′(x) = 2x',77,500);
  slide.font='39px Arial';slide.fillText('Hệ số góc tại x = 1',77,651);slide.fillText('bằng 2.',77,710);
  slide.strokeStyle='#afbac2';slide.lineWidth=2;
  for(let k=0;k<10;k++){slide.beginPath();slide.moveTo(682+k*78,297);slide.lineTo(682+k*78,785);slide.stroke()}
  for(let k=0;k<7;k++){slide.beginPath();slide.moveTo(682,310+k*78);slide.lineTo(1396,310+k*78);slide.stroke()}
  slide.strokeStyle='#314650';slide.lineWidth=4;slide.beginPath();slide.moveTo(682,700);slide.lineTo(1396,700);slide.moveTo(1018,287);slide.lineTo(1018,790);slide.stroke();
  slide.beginPath();slide.strokeStyle='#006988';slide.lineWidth=10;
  for(let i=-210;i<=210;i++)slide.lineTo(1018+i,700-i*i/119);
  slide.stroke();slide.beginPath();slide.moveTo(1038,779);slide.lineTo(1266,323);slide.strokeStyle='#bb2636';slide.stroke();
  slide.beginPath();slide.arc(1137,581,15,0,tau);slide.fillStyle='#a91b2e';slide.fill();
  const screen=new T.Mesh(new T.PlaneGeometry(3.83,2.155),new T.MeshBasicMaterial({map:texture(slide),color:0xeeeede}));
  screen.position.set(X,2.465,-93.266);screen.rotation.y=Math.PI;g.add(screen);
  slab(X,2.45,-93.21,3.91,2.27,.092,black);
  tube(X,2.49,-93.1,.05,3.2,grey);
  slab(X,3.65,-93.25,4.05,.15,.16);
  for(const s of [-1,1]){
    slab(X+s*3.4,2.01,-93.04,2.44,1.47,.082,0x364d44);
    slab(X+s*3.4,1.26,-93.12,2.47,.044,.17);
    const chalk=canvas(760,460);
    chalk.fillStyle='#25463c';chalk.fillRect(0,0,760,460);
    for(let j=0;j<2800;j++){
      chalk.fillStyle='rgba(200,216,202,'+(rand()*.048)+')';
      chalk.fillRect(rand()*760,rand()*460,rand()*77,1+rand()*6);
    }
    chalk.fillStyle='#d1ddc6';chalk.font='italic 43px Georgia';
    const lines=s>0?['y = f(x)','y − f(a) = f ′(a) (x − a)','a = 1     ⇒     f ′(1) = 2','y = 2x − 1']:['f(x) = x²','f(1+h) = 1 + 2h + h²','[ f(1+h) − f(1) ] / h','     =  2 + h'];
    lines.forEach((line,i)=>chalk.fillText(line,47+rand()*18,78+i*94));
    addMat('math'+s,new T.MeshLambertMaterial({map:texture(chalk),emissive:0x121712}));
    put('plane',X+s*3.4,2.01,-93.091,2.41,1.44,1,0xffffff,Math.PI,'math'+s);
    slab(X+s*3.07,1.31,-93.156,.166,.049,.072,0x4d5851);
    slab(X+s*4.36,3.22,-93.19,.34,.49,.23,black);
    for(let j=0;j<9;j++)slab(X+s*4.36,3.07+j*.033,-93.315,.312,.009,.011,grey);
  }
  board(240,.745,-94.46,1.67,.94,.71);slab(240,1.23,-94.46,1.76,.055,.82,white);
  slab(240,1.55,-94.46,.53,.34,.07,black);solid(240,-94.46,1.76,.82);
  for(const z of [-95.7,-101.7,-107.6]){
    slab(241.76,3.34,z,.214,.314,.284,black);
    slab(241.643,3.34,z,.017,.257,.23,grey);
    slab(241.809, .685,z,.052,.151,.41,0xe2ded1);
    for(const k of [-1,1])slab(241.773,.685,z+k*.092,.012,.043,.035,black);
  }
  people.push({x:235.42,y:Y,z:-94.18,yaw:Math.PI,seated:false});
  // Exposed dark ceiling, ducts, suspended lights, rotating fans and projector.
  box(X,4.15,-102.15,10.1,.16,18.49,0x222631);
  for(const x of [233.31,235.35,238.5,240.61]){
    rod([x,3.95,front],[x,3.95,back],.036,0x962f26);
    for(let j=0;j<6;j++){
      const z=-94.9-j*2.91;
      for(const k of [-.61,.61])tube(x,3.78,z+k,.012,.51,edge);
      slab(x,3.51,z,.158,.11,1.62,grey);
      box(x,3.447,z,.144,.046,1.58,white,0,'on');
    }
  }
  const bladeGeo=new T.BoxGeometry(.126,.034,.72),bladeMat=new T.MeshPhongMaterial({color:white});
  for(let j=0;j<5;j++){
    const z=-96.04-j*3.33;
    box(X,3.96,z,9.81,.24,.25,grey);
    slab(X+1.7,3.8,z-.72,.95,.21,.9);
    for(let k=-4;k<=4;k++)slab(X+1.7,3.69,z-.72+k*.061,.81,.016,.032,grey);
    for(const x of [234.45,239.5]){
      tube(x,3.61,z,.045,.62,white);tube(x,3.32,z,.24,.132,white);
      const fan=new T.Group();fan.position.set(x,3.29,z);g.add(fan);fans.push(fan);
      for(let j=0;j<3;j++){
        const a=tau*j/3,b=new T.Mesh(bladeGeo,bladeMat);
        b.position.set(.4*Math.sin(a),0,.4*Math.cos(a));b.rotation.set(.08,a,0,'YXZ');fan.add(b);
      }
    }
  }
  tube(X,3.73,-98.3,.048,.72,edge);slab(X,3.27,-98.3,.54,.19,.37);
  rod([X,3.25,-98.12],[X,3.25,-98.07],.127,black);
  rod([X,3.25,-98.07],[X,3.25,-98.055],.076,white,'on');
  // Maple tops with square steel tubing, cantilever bases and wire shelves.
  const contact=canvas(128);
  const shade=contact.createRadialGradient(64,64,0,64,64,64);
  shade.addColorStop(0,'#1b1209bb');shade.addColorStop(.6,'#20120655');shade.addColorStop(1,'#1b120900');
  contact.fillStyle=shade;contact.fillRect(0,0,128,128);
  addMat('contact',new T.MeshBasicMaterial({map:texture(contact),transparent:true,depthWrite:false,opacity:.68}));
  const flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
  for(let j=0;j<10;j++){
    const z=-96.74-j*1.366;
    for(const side of [-1,1]){
      const x=X+side*2.29;
      board(x,Y+.738,z,3.31,.044,.55,0xf2e2cc);
      for(const s of [-1,1]){
        const a=x+1.51*s;
        box(a,Y+.37,z,.074,.708,.098,black);
        box(a,Y+.036,z,.081,.047,.535,black);
        box(a,Y+.69,z,.086,.05,.53,black);
      }
      for(const k of [-1,1])box(x,Y+.65,z+.19*k,3.1,.034,.023,black);
      for(let i=-12;i<=12;i++)box(x+i*.121,Y+.646,z,.013,.016,.39,grey);
      solid(x,z-.27,3.31,1.14,.213);
      put('plane',x,Y+.006,z-.23,4.61,1.87,1,white,flat,'contact');
      for(let i=0;i<4;i++){
        const a=x+(i-1.5)*.8275,sz=z-.47;
        board(a,Y+.434,sz,.435,.032,.409);
        board(a,Y+.756,sz-.217,.454,.236,.036);
        for(const k of [-1,1]){
          const leg=a+k*.19;
          rod([leg,Y,sz-.24],[leg,Y+.856,sz-.207],.027,black);
          rod([leg,Y,sz+.235],[leg,Y+.423,sz+.154],.027,black);
          box(leg,Y+.365,sz,.023,.029,.406,black);
        }
        if((j*11+i*5+(side===1?2:0))%7<2&&j!==9)people.push({x:a,y:Y,z:sz,yaw:0,seated:true,study:true});
        else if((side===1&&i===0)||(side===-1&&i===3))seats.push({x:a,y:Y,z:sz,yaw:0});
      }
    }
  }
  // Simple AO decals on the pale corridor tiles under the furniture.
  for(const [x0,z0,x1,z1] of obstacles){
    const w=x1-x0,d=z1-z0;
    if(w>6||d>6||x0>231.6)continue;
    put('plane',(x0+x1)/2,Y+.005,(z0+z1)/2,w+.77,d+.78,1,white,flat,'contact');
  }
  const update=finish();
  // Ceiling and columns only. Fine indoor items use the contact maps.
  g.traverse(m=>{if(m.isMesh&&m.isInstancedMesh&&m.count>300)m.castShadow=false;});
  function sample(x,z){
    if(x<182.2||x>242.2||z<back-.17||z>-18.2)return null;
    const garden= Math.abs(z+47.8)<7.7||Math.abs(z+83.1)<7.7;
    if(x<218.77&&!garden)return null;
    if(x<219.4&&!garden||z<-110.98||x>241.54)return false;
    if(x>231.52&&(z>front-.34||x<232.26&&z< -100))return false;
    if(z< -101.12&&x<232.26)return false;
    if(x<219.38&&garden&&Math.min(Math.abs(z+47.8),Math.abs(z+83.1))>7.44)return false;
    if(obstacles.some(([l,t,r,b])=>x>l&&x<r&&z>t&&z<b))return false;
    return z>-19.2?.1+.16*(-18.2-z):Y;
  }
  return {id:'class',name:'Giảng đường 109',floor:'C7 · Tầng 1',sample,people,seats,
    spawn:[236.92,-109.28,236.92,-94,.006],hall:[225.55,-38.6,214.7,-56.1,.016],
    update(t,night,cam){
      day.value=1-night;update(night);
      for(const fan of fans){fan.visible=cam.position.distanceToSquared(fan.position)<750;fan.rotation.y=t*5.7}
    }};
}
