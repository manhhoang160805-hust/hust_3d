// Same geometry in landmarks.teaching and in the walker. X increases to
// the east. The south flight climbs away from C9, the north one returns.
export const c9={east:-36.5,z:-91.8,base:.39,height:4.1,landing:1.91,run:4.16};

export function redStairs(){
  const {east,z,base,height,landing,run}=c9;
  const near=east+landing,far=near+run;
  const story=y=>Math.min(4,Math.max(1,1+Math.round((y-base)/height)));
  function sample(a,b,y=.1){
    const dz=b-z,s=Math.abs(dz),level=story(y)-1;
    if(a<east||a>far+2.05||dz< -2.42||dz>3.09)return null;
    if(dz>=1.91&&a>east+.35&&a<near-.29&&level===0){
      return Math.min(base,.1+.29*Math.max(0,(3.09-dz)/.93));
    }
    if(s>1.97)return dz>2.41?null:false;
    if(a<east+.34||a>far+1.58)return false;
    if(a<near-.08)return base+height*level;
    if(a<=far+.20&&s<.38)return false;
    const u=Math.max(0,Math.min(1,(a-near)/run));
    const f=a>=far?.5:dz>0?u*.5:1-u*.5;
    const start=Math.round((y-base)/height-f);
    return start>=0&&start<3?base+height*(start+f):false;
  }
  return {id:'c9',name:'Cầu thang đỏ C9',storyHeight:height,baseY:base,floors:4,
    story,sample,seats:[],people:[],hall:[east+1.02,z+1.22,far+2,z+1.22,-.025],
    detail:(a,b,y)=>'Cầu thang đỏ · Tầng '+story(y)};
}
