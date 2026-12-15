// Six original islanders. Every mesh is one vertex-colour skin: the head,
// paws, feet and carried prop have seven rigid joints with no extra draws.
const localGreetings=new WeakMap();
function islanders(scene){
 const roster=[
  ['Mugi','凉亭',[338.73,31.3],[338.73,31.3],1.32,7.8,.61,.96],
  ['Kuri','凉亭',[341,31.74],[341,31.74],-1.85,9.12,4.12,1.05],
  ['Natsu','店前',[311.03,28.37],[315,28.37],0,15.6,3.85,1.04],
  ['Yuzu','街角花园',[294.95,12.22],[298.72,12.16],PI,16.91,6.1,.91],
  ['Mori','观瀑台',[569,31.33],[569,31.33],-.72,11.2,2.7,1.02],
  ['Umi','白沙海岸',[209.26,-16.4],[212.15,-15.78],PI,13.7,9.1,.89]
 ];
 const shadowMat=new THREE.MeshBasicMaterial({map:(()=>{
   const c=document.createElement('canvas');c.width=c.height=48;
   const g=c.getContext('2d'),grad=g.createRadialGradient(24,24,0,24,24,24);
   grad.addColorStop(0,'#221524ce');grad.addColorStop(.5,'#18263687');grad.addColorStop(1,'#21313800');
   g.fillStyle=grad;g.fillRect(0,0,48,48);return new THREE.CanvasTexture(c)
 })(),transparent:true,depthWrite:false,opacity:.7,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const shadowGeo=new THREE.PlaneGeometry(.96,.72);shadowGeo.rotateX(-PI/2);
 const red=0xe34932,ink=0x311f22,cream=0xfff0d4,sea=0x216174;
 const coat=[0x30868c,0xe46b36,0x367b98,0xec5e5f,0xeeb442,0x2284ad];
 const fur=[0xb37245,0x90543e,0xe66f33,0xf6d395,0xb5a8a4,0x203752];
 const dark=[0x844733,0x492b2e,0x5c342b,0xa16b49,0x625563,0x142a45];
 // The original three travellers keep their slots. Kuri and Mori take turns
 // using the spare forward seat, through the open front door after the exchange.
 // All coordinates on land are (rail arc, inland offset). We walk the marked
 // paths, not a chord between the shop, the lookout and the station.
 const periodOfTrips=5*LAP,door=5.48,seat=4.03;
 const crossings=new Map();
 const turnTo=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t;
 function waitPoint(side){
   const s=STOPS[side].s+8,x=point(s,0,RAD*(1-cos(5.576/RAD)));
   return polar(x.add(new V3(door,0,4.45).applyAxisAngle(new V3(0,1,0),-s/RAD)))
 }
 function trail(side,points,look){
   const gate=STOPS[side].s+9,mark=waitPoint(side);
   const curb=points.length+1;
   points.push([gate,29.13],[gate,26.5],[gate,18.7],[gate,15.43],
     [gate,11.31],[gate,9.25],[gate+4.72,9.25],[gate+4.72,8.1],
     [gate+5.52,7.71],mark);
   let length=0;
   const legs=points.slice(1).map(([x,y],i)=>{
     const [s,z]=points[i],a=length,dx=(x-s)*(1-(z+y)*.5/RAD),dz=y-z;
     length+=hypot(dx,dz);
     return {s,z,x,y,a,b:length,angle:Math.atan2(dx,dz)}
   });
   return {side,gate,legs,look,length,cross:legs[curb]}
 }
 const market=trail(0,[[341,31.74],[341,30.2],[345,29.8]],-1.85);
 const village=trail(0,[[336,29.83],[340,30.3],[345,29.8]],1.04);
 const forest=trail(1,[[610,30.28],[612,29.4]],PI);
 const falls=trail(1,[[569,31.33],[572,30.3],[576,29.42],[581,29.21],
   [587,29.75],[594,29.77],[601,29.13],[610,29.42]],-.72);
 const journeys=[
   [1,market,forest,0],[4,falls,village,1],[1,forest,market,2],[4,village,falls,4]
 ].map(([k,from,to,lap])=>{
   const start=lap*LAP+STOPS[from.side].arrival;
   const end=(lap+from.side)*LAP+STOPS[to.side].arrival;
   return {k,from,to,start,end}
 });
 // Use the lane's own arc clock to predict when both cars will be clear.
 // Cache two crossing distances per lane, not a second traffic simulation.
 function crossingArc(lane,gate){
   if(!crossings.has(lane)){
     const map=new Map();let prev=lanePoint(0,lane),d=0;
     for(let i=1;i<=619;i++){
       const p=lanePoint(i,lane);d+=prev.distanceTo(p);prev=p;
       if(i===349||i===619)map.set(i,d)
     }
     crossings.set(lane,map)
   }
   return crossings.get(lane).get(gate)
 }
 function crossingDelay(path,arrival,reverse,speed,g,cars){
   const curb=reverse?path.cross.y:path.cross.z;
   for(let hold=0;hold<=8;hold+=.25){
     if(cars.every(({arc,lane,length,speed:v})=>{
       const when=arrival+hold+abs(driveZ(path.gate)+lane-curb)/speed;
       const dx=arc-Math.sign(lane)*v*(when-g)-crossingArc(lane,path.gate);
       return abs(dx-length*Math.round(dx/length))>3.2+v*1.15
     }))return hold
   }
   return 8
 }
 function onFoot(path,t,reverse,g,cars){
   const {legs,length,cross,side,look}=path;
   const speed=1.6,clock=t+(reverse?-10:11+length/speed);
   const curb=(reverse?length-cross.b:cross.a)/speed;
   const delay=clock<curb-.19||clock>8+length/speed?0:crossingDelay(path,g-clock+curb,reverse,speed,g,cars);
   const wait=clock>=curb&&clock<curb+delay;
   const run=clock-clamp(clock-curb,0,delay),u=clamp(run*speed,0,length);
   const d=reverse?length-u:u;
   const i=legs.findIndex(e=>d<=e.b),leg=legs[i];
   const f=(d-leg.a)/(leg.b-leg.a),s=mix(leg.s,leg.x,f),z=mix(leg.z,leg.y,f);
   const floor=ground(s,z)+.003;
   const y=z<11.31?5.309:z<15.43?mix(5.309,ground(s,15.43)+.003,(z-11.31)/4.12):
     s>=566&&s<=574?mix(3.986,floor,ss(s,572.4,574)):
     mix(floor,driveY(s)+.018,band(z,18.7,19,26.2,26.5));
   let facing=leg.angle;
   if(i>0)facing=turnTo(legs[i-1].angle,facing,.5+.5*ss(d-leg.a,0,.48));
   if(i+1<legs.length)facing=turnTo(facing,legs[i+1].angle,.5*ss(d-leg.b,-.48,0));
   const watch=delay?band(clock,curb-.19,curb,curb+delay,curb+delay+.19):0;
   const walk=ss(u,0,.4)*ss(length-u,0,.4)*(1-watch);
   const angleAtDoor=(s-STOPS[side].s-8)/RAD;
   const start=reverse?angleAtDoor:look,end=reverse?look:PI+angleAtDoor;
   const angle=turnTo(start,facing+Number(reverse)*PI,ss(clock,reverse?0:-.55,reverse?.34:0));
   const yaw=turnTo(angle,end,ss(run-length/speed,0,.55))+.4*watch*sin(g*3.1);
   const action=wait?'check-traffic':walk?'walk':d===length?'platform':'visit';
   return {s,z,y,yaw,walk,action,distance:u,stop:STOPS[side].id}
 }
 // Use the moving carriage basis through the threshold. The last step meets
 // the exact same world point as the stationary end of the platform path.
 function byTrain(t,exit,coach){
   const aisle=exit?ss(t,6.27,7.35):1-ss(t,6.1,7.46);
   const through=exit?ss(t,7,10):1-ss(t,3.46,6.48);
   const sit=exit?1-ss(t,5.7,6.49):ss(t,7.37,8.4);
   const x=mix(seat,door,aisle),z=.141+through*4.309+sit*.8;
   const yaw=exit?PI-PI*.5*(ss(t,5.81,6.61)+ss(t,7.03,7.56)):
     PI+PI*.5*band(t,5.82,6.6,7.18,7.97);
   const walk=exit?band(t,6.22,6.62,9.6,10):band(t,3.46,3.86,7.08,7.61);
   const deck=ss(z,1.77,2.35),floor=mix(5.332,5.309,deck);
   const world=new V3(x,floor+.14*sit,z).applyMatrix4(coach.matrixWorld);
   world.y-=coach.position.y*deck;
   const [s,inland]=polar(world);
   return {s,z:inland,y:world.y,world,yaw:yaw+coach.rotation.y+s/RAD,
     walk,distance:abs(aisle+through-Number(!exit)*2)*2.87,sit,
     action:sit===1?'ride':exit?'alight':'board',coachX:x,coachZ:z}
 }
 function commute(k,g,traffic,coach){
   if(k!==1&&k!==4)return null;
   const t=g%periodOfTrips;
   for(const route of journeys){
     if(route.k!==k)continue;
     const {from,to,start,end}=route;
     // Anchor on the walk to the platform, not global lap zero: the
     // photographer is still walking home after the five-lap wrap.
     const leave=start-12-from.length/1.6;
     const at=t<leave?t+periodOfTrips:t;
     if(at>end+19+to.length/1.6)continue;
     if(at<=start+3.46)return onFoot(from,at-start,false,g,traffic);
     if(at>=end+10)return onFoot(to,at-end,true,g,traffic);
     const exit=at>end;
     return byTrain(at-(exit?end:start),exit,coach)
   }
   const away=k===1?t>=81&&t<301:t>=257&&t<477;
   if(!away)return null;
   const destination=k===1?forest:village;
   return onFoot(destination,-100,false,g,traffic)
 }
 function resident([id,zone,home,end,look,period,offset,size],k){
   const t=new Tailor(),joints=[],skin=fur[k],trim=coat[k],deep=dark[k],hat=k===0||k===3||k===4;
   let slot=0;
   function ball(x,y,z,rx,ry,rz,color,rot=0,n=8,m=5){
     t.surface(n,m,(u,v)=>{
       const a=TAU*(u-.5),b=PI*(v-.5),X=rx*cos(b)*sin(a),Y=ry*sin(b);
       return [x+X*cos(rot)-Y*sin(rot),y+Y*cos(rot)+X*sin(rot),z+rz*cos(a)*cos(b),color]
     })
   }
   function mark(i){while(joints.length<t.p.length/3)joints.push(slot);slot=i}
   ball(0,.581,0,.258,.289,.226,trim,0,14,9);
   ball(0,.404,-.019,.202,.129,.184,0x2c505e);
   ball(0,.801,.034,.26,.051,.223,k===4?0x297079:cream);
   const sash=k===0||k===5?red:k===1?sea:0xffc438;
   ball(0,.756,.199,.078,.089,.067,sash);
   t.stroke([[-.11,.696,.21],[0,.632,.225],[.12,.704,.21]],.014,cream,5,5);
   if(k===2||k===3){
     ball(0,.513,.199,.179,.145,.055,cream);
     ball(.014,.496,.263,.089,.043,.011,trim);
     for(const q of [-1,1])t.stroke([[q*.154,.779,.127],[q*.103,.651,.207],[q*.122,.554,.219]],.021,cream,5,5)
   }
   if(k===1||k===4){
     ball(0,.607,-.221,.196,.212,.124,0x88472e);
     ball(0,.674,-.308,.201,.082,.051,0xcb844b);
     ball(0,.618,-.347,.029,.029,.018,0xffcc4b);
     for(const q of [-1,1])t.stroke([[q*.119,.72,-.19],[q*.171,.809,0],[q*.172,.63,.162],[q*.185,.451,.055]],.028,0xa6613a,7,5)
   }
   mark(1);
   ball(0,1.088,.008,.329,.302,.293,skin,0,18,12);
   ball(0,1.009,.158,.286,.178,.158,cream,0,14,8);
   for(const q of [-1,1]){
      if(k===2){
        t.surface(10,6,(u,v)=>{
         const p=(1-v)**.76;
         return [q*(.203+.057*v)+.122*p*sin(u*TAU),1.227+.296*v,.136*p*cos(u*TAU),skin]
        });
        ball(q*.226,1.352,.073,.045,.099,.021,0xffb288,-q*.15)
      }else if(k!==5){
        ball(q*.25,1.286,0,.111,.125,.088,skin);
        ball(q*.262,1.29,.067,.068,.076,.033,deep)
      }
      if(k===1||k===5)ball(q*.139,1.089,.247,.141,.128,.054,k===1?deep:cream,-q*.33);
      else if(k===4)ball(q*.142,1.099,.243,.119,.103,.052,deep,-q*.1);
      const front=k===1||k===4||k===5?.306:.286;
      ball(q*.13,1.105,front,.036,.048,.025,ink,0,9,7);
      ball(q*.13-.008,1.122,front+.021,.011,.013,.008,0xffffff);
      ball(q*.18,1.019,.281,.042,.022,.015,0xf0a286);
      if(k!==5){
        ball(q*.046,1.009,.308,.074,.056,.035,cream);
        t.stroke([[0,1.011,.344],[q*.029,.989,.34],[q*.054,.995,.337]],.006,ink,6,4)
      }
   }
   ball(0,1.041,.341,k===5?.103:.043,k===5?.053:.032,k===5?.075:.032,k===5?0xffac22:ink);
   if(hat||k===5){
     const c=k===5?red:k===4?0x315f64:0xf8cd76;
     ball(0,1.316,.009,hat?.402:.274,.046,hat?.388:.248,c,0,17,6);
     ball(0,1.384,0,.245,.122,.225,c,0,14,7);
     ball(0,1.365,0,.26,.043,.24,k===3?red:k===0?sea:cream,0,15,5)
   }
   for(let i=0;i<2;i++){
      const q=2*i-1;
      mark(2+i);
      ball(q*.256,.637,.034,.091,.157,.098,trim,q*.14);
      ball(q*.277,.478,.044,.075,.119,.074,skin,q*.04);
      ball(q*.276,.406,.064,.08,.093,.086,cream);
      mark(4+i);
      ball(q*.117,.281,0,.096,.171,.099,0x394452);
      ball(q*.117,.182,0,.087,.081,.088,skin);
      ball(q*.117,.099,.035,.108,.09,.164,sash);
      ball(q*.117,.042,.047,.109,.042,.169,cream)
   }
   if(k===4){
     mark(6);
     ball(0,.586,.34,.215,.128,.079,0x24343e);
     ball(0,.586,.411,.108,.108,.061,0xb3cacc);
     ball(0,.586,.45,.089,.088,.036,0x14263b);
     ball(-.021,.604,.481,.029,.03,.009,0x70d0ed);
     ball(-.124,.7,.322,.044,.03,.044,red);
     for(const q of [-1,1])t.stroke([[q*.176,.563,.359],[q*.161,.56,.291],[q*.104,.695,.193]],.012,ink,6,4)
   }
   mark(0);
   const matrices=Array.from({length:7},()=>new THREE.Matrix4());
   const cloth=new THREE.MeshLambertMaterial({vertexColors:true,side:ge});
   cloth.onBeforeCompile=shader=>{
      shader.uniforms.frames={value:matrices};
      shader.vertexShader='attribute float groupId; uniform mat4 frames[7];\n'+shader.vertexShader
       .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n mat4 localFrame=frames[int(groupId)];objectNormal=mat3(localFrame)*objectNormal;')
       .replace('#include <begin_vertex>','#include <begin_vertex>\n transformed=(localFrame*vec4(transformed,1.)).xyz;');
   };
   const skinMesh=t.mount(scene,0,0,0,cloth);
   skinMesh.castShadow=false;skinMesh.name='Island resident • '+id;
   const geo=skinMesh.geometry;geo.setAttribute('groupId',new THREE.Float32BufferAttribute(joints,1));
   geo.computeBoundingSphere();geo.boundingSphere.radius+=.32;
   const shadow=new THREE.Mesh(shadowGeo,shadowMat);shadow.name='Resident footprint • '+id;scene.add(shadow);
   const pivot=new THREE.Matrix4(),R=new THREE.Matrix4(),angles=new THREE.Euler(),state={id,zone,home,end,period};
   function transform(n,x,y,z,a,b,c,dy=0,dz=0){
      matrices[n].makeTranslation(x,y+dy,z+dz).multiply(R.makeRotationFromEuler(angles.set(a,b,c))).multiply(pivot.makeTranslation(-x,-y,-z))
   }
   const length=hypot((end[0]-home[0])*(1-home[1]/RAD),end[1]-home[1]),travel=Math.atan2((end[0]-home[0])*(1-home[1]/RAD),end[1]-home[1]);
   return {state,pose(g,clock,coach,film,night,dusk){
     const age=(g+offset)/period,u=age%1,ratio=band(u,.025,.301,.523,.808);
     let s=mix(home[0],end[0],ratio),z=mix(home[1],end[1],ratio);
     let y=k===4?3.986:ground(s,z)+.003;
     let walk=length?band(u,.035,.091,.242,.298)+band(u,.535,.588,.752,.806):0;
     let gesture=k===4?band(u,.16,.311,.589,.71):k<2?band(u,.12,.22,.47,.62):0;
     let stride=(u<.5?ratio:2-ratio)*length*PI/.344;
     const turn=k===2?-PI:PI,near=k===2?-1.34:1.33;
     let yaw=length?travel+near*ss(u,.298,.38)+(turn-near)*ss(u,.435,.53)-turn*ss(u,.808,.994):look+.069*sin(3.2*g+k);
     const event=!film&&coach?commute(k,g,clock.traffic,coach):null;
     let sit=0,head=0,lift=0,activity;
     if(!film){
       // Dusk and night come from the active sky, including manual overrides.
       // The underlying clock continues even when a traveller is off camera.
       const evening=clamp(night+dusk,0,1);
       const wave=band(u,.11,.24,.42,.65);
       if(event){
         ({s,z,y,yaw,walk,action:activity}=event);
         sit=event.sit||0;stride=event.distance*PI/.344;
         const waiting=activity==='platform'||activity==='visit';
         gesture=k===4&&(waiting||sit===1)?band(u,.15,.31,.57,.72):0;
         lift=k===1&&waiting?wave:0;
         if(sit)head=-.16*night*wave;
         if(activity==='visit'&&k===4&&gesture>.24)activity='photograph';
         if(activity==='platform'&&lift>.2)activity='greet'
       }else if(k===0){
         const home=band(g%periodOfTrips,401,416,546,550)+1-ss(g%periodOfTrips,0,4);
         const chat=home*(1-night);
         yaw=turnTo(PI-.38,look,chat)+sin(g*.69)*.09;
         gesture=wave*chat;
         lift=(1-chat)*wave;
         head=-evening*.33;
         activity=chat>.5?'chat':night>.45?'stargaze':dusk>.45?'watch-sunset':'wave'
       }else if(k===1){
         gesture*=1-night;head=.22*night*wave;
         activity=night>.5?'rest':'chat'
       }else if(k===2){
         const bow=band(u,.342,.397,.432,.506);
         head=.45*bow;lift=band(u,.83,.87,.91,.99)*(1-night);
         activity=walk>.1?'shop-stroll':bow>.12?'bow':night>.45?'close-shop':'welcome'
       }else if(k===3){
         const tend=band(u,.32,.39,.445,.51);
         head=.57*tend*(1-night)-.29*night;
         lift=(1-night)*tend*.62;
         activity=walk>.1?'garden-walk':night>.45?'stargaze':'tend-flowers'
       }else if(k===4){
         gesture*=1-.66*night;head=-.23*night;
         activity=gesture>.25?'photograph':night>.45?'moon-watch':'watch-falls'
       }else{
         const greet=band(clock.t,15,18.8,23.7,27);
         yaw=turnTo(yaw,.18,greet);
         lift=greet;head=-.2*(evening+greet);
         activity=greet>.15?'wave-train':walk>.1?'shore-walk':night>.45?'stargaze':'watch-tide'
       }
     }
     // A reply is only a gesture. The walk clock, footfall, collision and
     // train schedules never pause. Turn once towards the original greeting,
     // not towards an ever-moving camera (which could spin a passing animal).
     const answer=!film&&localGreetings.get(state);
     let glance=0;
     if(answer){
       const t=g-answer.start,weight=band(t,0,.39,1.3,2.04);
       if(weight>0){
         const turn=answer.turn*weight;
         glance=clamp(turn*.43,-.69,.69);
         yaw+=(turn-glance)*(1-.81*walk);
         const nod=band(t,.15,.51,.55,.87);
         head=mix(head,k===2?.44*nod:k===3?.25*nod-.1:-.13,weight);
         lift=mix(lift,(k===2?.3:k===3?.8:1)*band(t,.18,.54,1.18,1.63),weight);
         activity='reply'
       }
     }
     const sway=sin(stride)*walk,rock=sin(stride*2-.74)*walk;
     const bob=.018*rock+.009*sin(g*2.34+k),swing=.136*sin(g*3.61+k);
     skinMesh.position.copy(event?.world||point(s,y,z));skinMesh.rotation.y=yaw-s/RAD;skinMesh.scale.setScalar(size);
     shadow.position.copy(skinMesh.position);shadow.position.y+=.012;
     shadow.rotation.set(k===5?-.091:0,-s/RAD,0,'YXZ');
     const action=activity||(walk>.1?'stroll':gesture>.25?k===4?'photograph':'chat':'look');
     Object.assign(state,{s,z,y,yaw,action,walk,gesture,sit,coachX:event?.coachX,coachZ:event?.coachZ,stop:event?.stop});
     transform(0,0,.36,0,0,0,.018*sway,bob);
     transform(1,0,.849,0,head+(k===4?-.32*gesture:-.047*sin(g*2.82+k)),swing*.87+glance,gesture*.069*sin(g*4+k),bob+.007*sin(g*4.8+k));
     for(let j=0;j<2;j++){
       const q=2*j-1,arm=k===4?1.09+gesture*1.36:j===k?.08+gesture*(1.31+.27*sin(g*7)):.12;
       const salute=j===1?lift:0,carrying=k===4&&!film;
       transform(2+j,q*.215,.753,0,-arm-(carrying?0:.43*q*sway)-salute*(1.91+.29*sin(g*6)),0,
         q*(.053+.104*(carrying?0:walk)+gesture*(k===4?-.264:.39)+.32*salute),bob,k===4?.195*gesture:0);
       transform(4+j,q*.115,.396,0,.375*q*sway-1.39*sit,0,0,walk*.074*max(0,-q*cos(stride))-.345*(1-cos(.375*q*sway))+.047*sin(.375*q*sway))
     }
     if(k===4){
       // Derive the lens centre from the palms, including intermediate poses.
       const a=1.09+gesture*1.36,c=.053-.264*gesture;
       const reach=.347*cos(c)-.061*sin(c);
       const handY=.753-reach*cos(a)+.064*sin(a);
       const handZ=.195*gesture+reach*sin(a)+.064*cos(a);
       transform(6,0,.586,.34,-.18*gesture,0,0,handY-.586+bob+.022,handZ-.34+.013)
     }
   },finish(camera){
     const d=skinMesh.position.distanceToSquared(camera.position);
     skinMesh.visible=d<104*104;shadow.visible=d<39*39&&state.sit<.1;
     state.visible=skinMesh.visible;state.world=skinMesh.position.toArray()
   }}
 }
 const townsfolk=roster.map(resident);
 return {tick(g,clock,coach,film=false,night=nightUniform.value,dusk=sunsetUniform.value){
   if(!film&&coach)coach.updateWorldMatrix(true,false);
   for(const o of townsfolk)o.pose(g,clock||timeline(g),coach,film,night,dusk)
 },finish(camera){for(const o of townsfolk)o.finish(camera)},state:townsfolk.map(o=>o.state)}
}
