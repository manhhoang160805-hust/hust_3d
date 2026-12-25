import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {parcels,area} from '../src/site-boundaries.js';
import {c1Floor} from '../src/levels.js';
import {blocks,grass,roads,paths,lake} from '../src/map-data.js';

const local=path=>new URL('../'+path,import.meta.url);
const read=path=>readFileSync(local(path),'utf8');

test('Ranh trường theo đơn vị mét, không tính các phố giữa hai khu',()=>{
  assert.equal(parcels.length,11);
  assert.equal(new Set(parcels.map(p=>p.id)).size,11);
  const m2=parcels.map(({poly})=>area(poly));
  assert.equal(area([[0,0],[0,7.5],[4.8,7.5],[4.8,0]]),36);
  assert.ok(m2.every(a=>Number.isFinite(a)&&a>0));
  assert.equal(Math.round(m2.reduce((a,b)=>a+b)*100),26106301);
  assert.equal(Math.round(m2[0]),145247);
  assert.equal(Math.round((m2[1]+m2[2])/100),502);
});

test('Mặt bằng và đường đi đều có tọa độ hữu hạn',()=>{
  assert.equal(blocks.length,43);
  const outlines=blocks.map(block=>block[6]);
  for(const p of [lake,...outlines,...grass,...roads,...paths]){
    assert.ok(p.length>=2);
    assert.ok(p.every(([x,z])=>Number.isFinite(x)&&Number.isFinite(z)));
  }
  assert.ok(outlines.every(p=>p.length>=3));
});

test('Hai vế thang, chiếu nghỉ và sàn sảnh C1 nối liền nhau',()=>{
  for(const [z,h] of [[-243,0],[-239,.923],[-233,1.66],[-222,1.66],[-213,1.66],[-209,0]]){
    assert.equal(c1Floor(11,z),h);
  }
  for(const x of [7.1,11,15.1]){
    let old=0;
    for(let i=0;i<=3600;i++){
      const height=c1Floor(x,-244+i/100);
      assert.ok(height>=0&&height<=1.660001);
      assert.ok(Math.abs(height-old)<.0051);
      old=height;
    }
  }
});

test('Tệp ngoại tuyến nhúng đủ vật liệu, ảnh và mã',()=>{
  const html=read('index.html');
  assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+href=|\/\* (application|previews|surface maps) \*\//i);
  assert.match(html,/WebGL/);
  for(const folder of ['assets','assets/materials','assets/rooms','assets/stories']){
    const files=readdirSync(local(folder)).filter(f=>f.endsWith('.jpg'));
    assert.equal(files.length,folder==='assets/rooms'?13:folder==='assets/stories'?4:8);
    for(const file of files){
      const path=folder+'/'+file;
      assert.ok(html.includes('data:image/jpeg;base64,'+readFileSync(local(path)).toString('base64')),path);
    }
  }
  for(const [,path] of read('README.md').matchAll(/\]\(([^)]+\.jpg)\)/g)){
    assert.ok(readFileSync(local(path)).length>1000,path);
  }
});
