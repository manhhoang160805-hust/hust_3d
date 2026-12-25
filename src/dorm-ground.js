import {dorms,eastBuildings,eastRoads} from './dorm-data.js';

export const streetLights=[[307,-7.4],[329,-7.4],[360,-13],[363,-57],[370,-98],[363,-133],[373,-145],[431,-126],[451,-51],[484,-51],[411,-144],[480,-59],[443,-44]];
export const floodlights=[[375,-105.7],[401.4,-105.3],[427.5,-104.8],[375,-65.8],[401.4,-65.7],[428,-65.1]];

// Bake lamp falloff in ground coordinates. Red is the street circuit, green
// is the separately timed sports lighting. No per-lamp shadow maps needed.
export function lampMask(g){
  g.fillStyle='black';g.fillRect(0,0,512,512);
  g.scale(512/320,512/384);g.translate(-292,260);
  g.globalCompositeOperation='lighter';
  function pool(x,z,r,channel){
    const f=g.createRadialGradient(x,z,0,x,z,r);
    f.addColorStop(0,channel);f.addColorStop(.42,channel+'6b');f.addColorStop(1,channel+'00');
    g.fillStyle=f;g.fillRect(x-r,z-r,2*r,2*r);
  }
  for(const [x,z] of streetLights)pool(x,z+1.46,8,'#ff0000');
  for(const [x,z] of [[326,-171],[404,-122],[468,-43],[296,-3],[441,-55],[365,-5]])pool(x,z,10,'#ff0000');
  for(const [x,z] of floodlights)pool(x,z+(z<-90?10:-10),23,'#00ff00');
  pool(332,-92,21,'#00ff00');
}

// The two texture tiles share the same metre grid across the street.
export function paintEast(g){
  const white='#faf4da';
  const rect=(x,z,w,d,c)=>{g.fillStyle=c;g.fillRect(x-w/2,z-d/2,w,d)};
  function line(p,c,w=.16,close=false){
    g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i]);
    if(close)g.closePath();
    g.lineWidth=w;g.strokeStyle=c;g.stroke();
  }
  function circle(x,z,r,start=0,end=2*Math.PI){
    g.beginPath();g.arc(x,z,r,start,end);g.strokeStyle=white;g.lineWidth=.16;g.stroke();
  }
  rect(430,-68,390,389,'#92a962');
  rect(400,-61,245,278,'#c2bcad');
  for(const [x,z,w,d] of [[324,-49,45,23],[315,-9,47,7],[384,-32,16,31],[447,-18,17,6],
    [470,-47,53,6],[485,-125,62,48],[459,-86,26,11],[317,-177,67,9],[327,67,36,17],
    [368,26,23,9],[378,-53,20,7],[402,-55,24,7],[305,-95,10,20],[500,29,52,35]]){
    rect(x,z,w+.6,d+.6,'#eee3d3');rect(x,z,w,d,'#8ea055');
  }
  g.lineJoin='round';g.lineCap='round';
  for(const pad of [.85,0])for(const [w,p] of eastRoads){
    if(w>3)line(p,pad?'#ded5c2':w===14?'#727772':'#888985',w+pad);
  }
  g.setLineDash([2,4]);
  for(const [w,p] of eastRoads)if(w===14)line(p,'#ece3b1',.22);
  g.setLineDash([]);
  for(const [w,p] of eastRoads)if(w<3)line(p,'#d4c6b0',w);
  for(const [x,z,w,d] of [[468,-46,5,13],[404,-132,6,27],[404,-125,60,2.7],[468,-42.3,57,4.8],[379,-144,19,6],[456,-47,2.5,13],[487,-47,2.5,13]]){
    rect(x,z,w,d,'#cdb39b');
    for(let a=-w/2;a<w/2;a+=1.2)rect(x+a,z,.064,d,'#ab9480');
    for(let a=-d/2;a<d/2;a+=1.2)rect(x,z+a,w,.064,'#ab9480');
  }
  for(const p of [...dorms.map(r=>r[6]),...eastBuildings.map(r=>r[1])]){
    for(let k=7;k>0;k--)line(p,'#37251212',k*.8,true);
    g.fillStyle='#817c6e';g.fill();
  }
  for(const [x,z,w,d] of [[326,-176.9,59,7.7],[478,-155.8,40,7.5],[320,29.4,42,13]]){
    rect(x,z,w,d,'#8e908a');
    for(let a=-w/2+.3;a<w/2;a+=1.095)rect(x+a,z,.08,d,'#bcbcac');
    for(const s of [-1,1])rect(x,z+s*d*.5,w,.13,white);
  }
  rect(326,-175.3,6.5,13.5,'#c3b7a4');
  rect(397,-135.5,43,15,'#af9078');rect(404,-135,5.9,15.6,'#cdb59d');
  for(const [x,z] of [[388,-85],[415,-84]]){
    rect(x,z,26.77,40.8,'#527441');
    for(let k=0;k<10;k++)rect(x,z-17.55+k*3.9,25.6,3.91,k%2?'#639151':'#759d58');
    const W=12.55,D=19.36;
    for(const s of [-1,1]){
      rect(x+s*W,z,.16,D*2,white);rect(x,z+s*D,25.2,.16,white);
      line([[x-6,z+D*s],[x-6,z+14*s],[x+6,z+14*s],[x+6,z+D*s]],white);
      rect(x,z+15.2*s,.25,.25,white);
    }
    rect(x,z,W*2,.15,white);circle(x,z,3.4);
  }
  g.save();g.translate(332,-92);
  rect(0,0,30.7,17.8,'#b47158');rect(0,0,28,16,'#578c8c');
  for(const s of [-1,1]){
    rect(s*11.1,0,5.8,4.9,'#be7255');
    rect(0,s*8,28,.14,white);rect(s*14,0,.14,16,white);
    line([[s*14,-2.45],[s*8.2,-2.45],[s*8.2,2.45],[s*14,2.45]],white);
    circle(s*8.2,0,1.8);
    circle(s*12.5,0,6.72,(s>0?.5:-.5)*Math.PI,(s>0?1.5:.5)*Math.PI);
  }
  rect(0,0,.15,16,white);circle(0,0,1.8);g.restore();
}
