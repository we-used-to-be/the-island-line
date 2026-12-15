// One opt-in graph, sharing the existing WebAudio master, pauses and cue bus.
// The five mono loops are baked once. A camera cut only moves envelopes.
function islandSound(ac,master,rail,clack){
 const sea=ac.createBiquadFilter(),surf=ac.createGain();
 sea.type='lowpass';sea.Q.value=-3;sea.connect(surf);surf.connect(master);
 surf.gain.value=rail.gain.value=0;
 const hz=16000;
 function layer(seconds,paint){
   const buffer=ac.createBuffer(1,hz*seconds,hz),source=ac.createBufferSource(),bus=ac.createGain();
   paint(buffer.getChannelData(0));
   source.buffer=buffer;source.loop=true;bus.gain.value=0;
   source.connect(bus);bus.connect(master);source.start();
   return {power:bus.gain,rate:source.playbackRate}
 }
 // Slow intake pulse and tyre noise; the rail motor is deliberately softer
 // and smoother than the two road engines. Integer cycles weld both ends.
 function motor(root,seed,electric=false){
   return layer(2,data=>{
     const rand=_l(seed);
     let hum=0,grit=0;
     for(let i=0;i<data.length;i++){
       const t=TAU*i/hz,x=root*t+.14*sin(3*t)+.11*sin(4.5*t);
       hum+=(2*rand()-1-hum)*.065;
       grit+=(2*rand()-1-grit)*.24;
       const body=electric?.034*sin(x)+.016*sin(2*x):.068*sin(x)+.033*sin(2*x+.4)+.016*sin(3*x);
       data[i]=body+min(1,i/240,(data.length-1-i)/240)*(.34*hum+.056*grit)
     }
   })
 }
 const van=motor(90,913),sedan=motor(118,942),traction=motor(146,912,true);
 const falls=layer(5,data=>{
   const rand=_l(1801);
   let low=0,mid=0,rush=0;
   for(let i=0;i<data.length;i++){
     const n=2*rand()-1;
     low+=.063*(n-low);mid+=.42*(n-mid);rush+=.0021*(n-rush);
     data[i]=(.28*low+.142*mid+.021*n)*(.91+1.7*rush)
   }
   // Seam match noise without a periodic silence at the loop boundary.
   const end=data[data.length-1];
   for(let j=0;j<32;j++)data[j]=mix(end,data[j],ss(j,0,32))
 });
 // An original eight-bar waltz for felt keys. Tails wrap into the pickup.
 const keys=layer(24,data=>{
   const bars=[
     [50,57,64,66,69], [49,57,61,64,62], [47,54,62,66,64], [45,54,61,61,0],
     [43,50,59,62,66], [42,50,57,69,71], [40,52,59,67,64], [45,52,61,62,0]
   ];
   function note(at,midi,force){
     const offset=Math.round(at*hz),step=TAU*440*2**((midi-69)/12)/hz;
     const c=2*cos(step),d=2*cos(step*2.004);
     let a=0,b=-sin(step),p=0,q=-sin(step*2.004),decay=force,attack=1;
     for(let j=0;j<2*hz;j++){
       const sample=decay*(1-attack)*(a+2*a*p*.065+p*.19);
       data[(offset+j)%data.length]+=sample;
       const next=c*a-b,hi=d*p-q;
       b=a;a=next;q=p;p=hi;
       attack*=.992;decay*=.99981
     }
   }
   bars.forEach(([bass,fifth,chord,lead,answer],i)=>{
     const at=3*i;
     note(at,bass,.069);note(at+.047,lead,.122);
     note(at+.94,fifth,.058);note(at+1.036,chord,.056);
     if(answer)note(at+(i%2?1.5:2.03),answer,.098);
   })
 });
 // Bookshop, cafes at either end of the street, both actual plunge pools.
 const book=point(315,4.58,30.3),west=point(275,4.58,30.3),east=point(405,4.58,30.3);
 const lower=point(559,4.2,41.95),upper=point(552,15.5,53.77);
 const fade=(d,a,b)=>1-ss(d,a,b);
 const values=new Map();
 let time=-1;
 function ramp(param,value,tau=.145){
   if(values.get(param)===value)return;
   values.set(param,value);param.setTargetAtTime(value,time,tau)
 }

 // A hand-blown glass bell: one small sample, reusing the opt-in master.
 // A crossed gust is required; seeks, muted time and a resumed pause never
 // queue old strikes. 8m roll-off leaves the shop's waltz intact.
 let lastBreeze=NaN,bellBuffer=null,bellGain=null;
 function chime(g,eye,live){
   const previous=lastBreeze;lastBreeze=live?g:NaN;
   if(!live){
     if(bellGain)bellGain.gain.setTargetAtTime(0,ac.currentTime,.020);
     return
   }
   const strike=bellBeat(g);
   if(!(g>previous&&g-previous<.35&&strike>previous))return;
   const level=fade(eye.distanceTo(aoiBell),1.9,8.4);
   if(level<.015)return;
   if(!bellBuffer){
     bellBuffer=ac.createBuffer(1,Math.ceil(hz*.82),hz);
     const data=bellBuffer.getChannelData(0);
     for(let i=0;i<data.length;i++){
       const t=i/hz,body=.47*sin(TAU*1461*t)*exp(-8.3*t)+.22*sin(TAU*2289*t)*exp(-12.5*t)+.1*sin(TAU*3609*t)*exp(-21*t);
       data[i]=(1-exp(-t*490))*(1-ss(t,.71,.82))*body
     }
     bellGain=ac.createGain();bellGain.connect(master);
   }
   const source=ac.createBufferSource();source.buffer=bellBuffer;
   bellGain.gain.setValueAtTime(level*.113,ac.currentTime);
   source.connect(bellGain);source.onended=()=>source.disconnect();
   source.start()
 }
 function listen(eye,route,g,view,visitor,film,postcard,worldLive=false){
   chime(g,worldLive&&!film&&!postcard?eye:null,worldLive&&!film&&!postcard);
   if(ac.currentTime-time<.04)return;
   time=ac.currentTime;
   const walking=view===6&&!film&&!postcard;
   const own=film||postcard?null:walking?visitor.car:view===5?1:null;
   // Find the closest point on either coach, not the gap between them.
   let dist=Infinity,inCoach=false;
   for(const {body} of route.train.cars){
     const a=body.rotation.y,dx=eye.x-body.position.x,dz=eye.z-body.position.z;
     const along=abs(cos(a)*dx-sin(a)*dz),side=abs(sin(a)*dx+cos(a)*dz);
     dist=min(dist,hypot(max(0,along-7.7),side,eye.y-4.6));
     if(along<7.75&&side<1.43&&eye.y>5&&eye.y<7.94)inCoach=true
   }
   const cabin=film?inCoach:view===1||view===4||(walking&&visitor.aboard);
   const enclosed=cabin||own!==null;
   // Terrain uses inward z and the actual irregular coastline. Four gentle
   // shelves instead of a hard radius; flying out over the water stays wet.
   const [s,z]=polar(eye),inland=max(0,z-coast(s));
   const shore=.045+.35*fade(inland,3,14)+.37*fade(inland,14,31)+.235*fade(inland,31,53);
   const seaLevel=shore*(.16+.84*fade(eye.y,6,58));
   ramp(sea.frequency,enclosed?960:min(16600,ac.sampleRate*.46),.089);
   ramp(surf.gain,seaLevel*(enclosed?.238:1),.189);
   const water=min(eye.distanceTo(lower),eye.distanceTo(upper));
   ramp(falls.power,.83*fade(water,7,32)*(enclosed?.19:1),.208);
   const door=min(eye.distanceTo(book),eye.distanceTo(west),eye.distanceTo(east));
   ramp(keys.power,.6*fade(door,2.7,10.6)*(enclosed?.24:1),.24);
   const speed=timeline(g).speed/10,near=cabin?1:fade(dist,4,40)*(enclosed?.26:.81);
   ramp(rail.gain,near*speed,.12);ramp(clack.playbackRate,.29+.71*speed);
   ramp(traction.power,(.031+.205*speed)*near);ramp(traction.rate,.51+.49*speed);
   const cars=route.traffic();
   for(let i=0;i<2;i++){
     const {world,speed}=cars[i],engine=i?sedan:van;
     const range=hypot(eye.x-world[0],eye.y-world[1]-.72,eye.z-world[2]);
     const k=min(speed/(i?8.6:11.2),1.2);
     const gain=own===i?.94:fade(range,2.7,19)*(enclosed?.082:.315);
     ramp(engine.power,gain*(.34+.66*k),.126);
     ramp(engine.rate,.49+.51*k,.135)
   }
 }
 return {sea,listen}
}
