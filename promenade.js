// Coastal loop. The train kilometrage s is only a map coordinate; the two
// cars each integrate their own 3D lane and run on actual metres travelled.
function driveZ(s){
 return 22.6+3.89*exp(23*(cos((s-20)/RAD)-1))
}
function driveY(s){
 const a=s/RAD;
 return 3.63+.35*sin(2*a+.142)+.21*cos(3*a-.24)+.11*sin(6*a)-.51*exp(19*(cos((s-20)/RAD)-1))
}
function lanePoint(s,offset=0,lift=0){return point(s,driveY(s)+lift,driveZ(s)+offset)}
const tailGlass=new THREE.MeshLambertMaterial({color:0xc5282b,emissive:0xff200e,emissiveIntensity:0});
const taxiBay={half:1.32,start:16.65,middle:22.6,end:29.15};
function ringRoad(scene,cars){
 const paint=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 paint.onBeforeCompile=shader=>{
   shader.uniforms.night=nightUniform;
   shader.uniforms.van={value:cars[0].beam};shader.uniforms.sedan={value:cars[1].beam};
   shader.vertexShader='varying vec3 onRoad;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n onRoad=position;');
   shader.fragmentShader=`varying vec3 onRoad;
    uniform float night;
    uniform vec4 van,sedan;
    vec3 lamp(vec4 car){
      vec2 p=onRoad.xz-car.xy;
      float x=dot(p,car.zw),z=dot(p,vec2(-car.w,car.z));
      float spread=max(.05,.432+x*.165);
      float br=exp(-pow(abs(abs(z)-.58)/spread,2.))*smoothstep(1.88,3.08,x)*(1.-smoothstep(3.,9.7,x));
      float tail=exp(-3.*abs(x+2.27)-6.*abs(abs(z)-.56));
      return vec3(.61,.428,.193)*br+vec3(.47,.026,.013)*tail;
    }
    `+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     totalEmissiveRadiance+=night*(lamp(van)+lamp(sedan));`);
 };
 const b=new El(),size=960;
 function strip(s,e,z1,z2,col,h=0){
   const v=(s,z)=>lanePoint(s,z,h).toArray();
   b.quad(v(s,z1),v(s,z2),v(e,z2),v(e,z1),col,paint)
 }
 // Thin curb paint, not a screen overlay. Trace the same terrain as the
 // walking atlas, stopping just shy of the opposite lane's colour.
 for(const gate of [331,349,601,619]){
   const {half,start,middle,end}=taxiBay;
   function mark(x,y,u,v,col){
     const p=(s,z)=>point(s,mix(ground(s,z),driveY(s)+.02,band(z,18.7,19,26.2,26.5))+.026,z).toArray();
     b.quad(p(x,y),p(x,v),p(u,v),p(u,y),col,paint)
   }
   for(const [lo,hi,col] of [[start,middle-.02,0x39b49e],[middle+.02,end,0xf68a6d]]){
     for(const x of [gate-half,gate+half-.075])
       for(let k=0;k<22;k++)mark(x,mix(lo,hi,k/22),x+.075,mix(lo,hi,(k+1)/22),col);
     for(const z of [lo,hi-.065])
       for(let k=0;k<9;k++)mark(gate-half+2*half*k/9,z,gate-half+2*half*(k+1)/9,z+.065,col)
   }
 }
 for(let k=0;k<size;k++){
   const s=LEN*k/size,e=LEN*(k+1)/size;
   strip(s,e,-3.35,3.35,0x58626b);
   for(const sign of [-1,1]){
     strip(s,e,sign*3.35,sign*3.6,0xaea89b,-.012);
     strip(s,e,sign*3.16,sign*3.27,0xf3ead0,.012)
   }
   const crossing=[331,349,601,619].some(x=>abs(s-x)<1.98);
   if(crossing){
     for(let i=-4;i<=4;i++)strip(s,e,i*.641-.188,i*.641+.188,0xe6e1cd,.013)
   }else if(k%9<4&&k<size-6)strip(s,e,-.064,.064,0xffdda0,.012);
   if(k%120===119){
      const group=b.finish(scene,'Shore drive');group.children[0].receiveShadow=true
   }
 }
}
function bodywork(scene,van){
 const white=0xfff5d7,green=0x26a68b,red=0xf05d49,black=0x253644,tyre=0x232533,silver=0xb3c5c8;
 const color=van?green:red,top=van?white:0xff7755,glass=0x224554,glint=0x486b7b;
 const glazing=new THREE.MeshPhongMaterial({color:0x3183a3,side:ge,transparent:true,depthWrite:false,opacity:.12,specular:0x87ecfb,shininess:61});
 glazing.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(length(vViewPosition)>2.53){
       diffuseColor.a=.575;
       outgoingLight+=vec3(.011,.029,.045);
    }else diffuseColor.a=.058;
    #include <opaque_fragment>`)
 };
 const b=new El(),half=van?2.08:2.156,w=van?.882:.864;
 const body=new THREE.Group();body.name=van?'Seafoam • van':'Coral • sedan';scene.add(body);
 // Rounded rings, glass and solid posts follow the same tapered cabin loft.
 function ring(x0,x1,y,w,r){
   const pts=[];
   for(let j=0;j<4;j++)for(let i=0;i<=4;i++){
     const a=(j+i/4)*PI/2;
     pts.push([(j===1||j===2?x0+r:x1-r)+r*cos(a),y,(j<=1?w-r:-w+r)+r*sin(a)])
   }
   return pts
 }
 let prev=null;
 function loft(x0,x1,y,w,r,c,windows=false){
   const q=ring(x0,x1,y,w,r);
   if(prev)for(let i=0;i<q.length;i++){
    const j=(i+1)%q.length;
    if(windows&&[4,9,14,19].includes(i)){
       b.quad(prev[i],q[i],q[j],prev[j],0xffffff,glazing);continue
    }
    b.quad(prev[i],q[i],q[j],prev[j],windows?([4,14].includes(i)?glass:[9,19].includes(i)?glint:c):c)
   }
   prev=q
 }
 loft(-half+.075,half-.06,.244,w-.077,.223,black);
 loft(-half,half,.405,w,.264,van?0x227a72:0xb3312d);
 loft(-half,half,.75,w,.255,color);
 loft(-half+.052,half-.065,.845,w-.019,.225,color);
 b.quad([-half+.105,.846,-w+.14],[-half+.105,.846,w-.14],[half-.118,.846,w-.14],[half-.118,.846,-w+.14],color);
 const a=van?-2.015:-1.55,d=van?1.941:1.216,r=van?2.012:1.62;
 loft(a,d,.902,w-.041,.169,top);
 loft(a+.055,d-.06,.921,w-.059,.121,top);
 loft(a+(van?.11:.566),d-(van?.325:.606),r-.156,w-.155,.107,top,true);
 loft(a+(van?.16:.604),d-(van?.39:.678),r-.081,w-.197,.157,top);
 loft(a+(van?.21:.659),d-(van?.434:.718),r,w-.268,.20,top);
 for(let i=0;i<prev.length;i++){
   const m=[(a+d)*.5,r+.023,0];b.quad(m,prev[(i+1)%prev.length],prev[i],m,top)
 }
 for(const sign of [-1,1]){
   const z=sign*w;
   for(const x of (van?[-.846,.57]:[-.115])){
      b.rod([x,.92,z*.938],[x,r-.118,z*.824],.059,top);
      b.box(x,.653,z,.018,.395,.016,black);
      b.box(x+.215,.812,z,.189,.039,.036,silver)
   }
   b.box(-.61,.79,z,.191,.043,.039,silver);
   b.box(0,.372,z,3.56,.071,.041,van?white:0x713740);
   const mirror=van?1.689:.913;
   b.rod([mirror,.934,z*.92],[mirror,1.04,z*1.093],.033,black);
   b.box(mirror,1.073,z*1.117,.133,.117,.201,top);
   b.box(mirror-.07,1.073,z*1.117,.009,.091,.167,silver);
   const lx=half+.012;
   if(van){
    b.rod([lx-.053,.62,sign*.561],[lx+.016,.62,sign*.561],.147,white,18);
    b.rod([lx+.017,.62,sign*.561],[lx+.029,.62,sign*.561],.104,white,18,.105,true,bulbs);
    b.box(-lx,.617,sign*.59,.039,.305,.195,red,tailGlass)
   }else{
    b.box(lx,.674,sign*.511,.055,.139,.364,white,bulbs);
    b.box(-lx,.654,sign*.486,.041,.124,.403,red,tailGlass)
   }
   b.box(half+.019,.505,.655*sign,.032,.052,.099,0xffae23);
   b.box(half*sign,.364,0,.12,.131,1.479,van?white:silver);
   b.box(sign*(half+.071),.411,0,.036,.16,.355,0xffdc72);
   for(let j=0;j<4;j++)b.box(sign*(half+.092),.409,(j-1.5)*.062,.008,.049,.036,black)
 }
 for(let i=0;i<3;i++)b.box(half+.007,.539+i*.062,0,.025,.037,.559,black);
 if(van){
    for(const x of [-1.1,.745])b.box(x,r+.117,0,.088,.123,1.386,black);
    b.belt(-.26,r+.157,0,2.911,.104,.545,.269,0xffb04c,6,true);
    b.box(-.26,r+.271,0,2.799,.021,.063,white);
    for(const x of [-1.1,.745])b.box(x,r+.218,0,.063,.129,.551,0x345058)
 }else b.box(-1.86,.919,0,.213,.084,1.363,top);
 cockpit(b,van);
 const shell=b.finish(body,'Paintwork');
 for(const m of shell.children)m.castShadow=!m.material.transparent;
 const wheelR=van?.337:.311,wheelbase=van?2.64:2.736,axles=[];
 for(const x of [-wheelbase/2,wheelbase/2]){
   for(const sign of [-1,1]){
     const v=(z,y=0,u=0)=>[u,y,z*sign];
     b.rod(v(w-.197),v(w+.037),wheelR,tyre,24);
     b.rod(v(w+.039),v(w+.043),wheelR*.664,silver,18);
     b.rod(v(w+.043),v(w+.046),wheelR*.509,black,18);
     for(let i=0;i<5;i++){
       const a=TAU*i/5;
       b.rod(v(w+.05),v(w+.05,.168*cos(a),.168*sin(a)),.027,white,5)
     }
     b.rod(v(w+.069),v(w+.072),.061,van?green:silver,14)
   }
   const axle=b.finish(body,'Wheel axle');axle.position.set(x,wheelR,0);axles.push(axle)
 }
 const shade=new THREE.Mesh(new THREE.PlaneGeometry(5.1,2.56),new THREE.MeshBasicMaterial({color:0x172332,map:pawShadow,transparent:true,depthWrite:false,opacity:.78}));
 shade.rotation.x=-PI/2;shade.position.y=.038;body.add(shade);
 const gain=1.076;
 body.scale.setScalar(gain);
 return {body,axles,wheelR:wheelR*gain,wheelbase:wheelbase*gain,beam:new THREE.Vector4(),name:body.name}
}
function driveLane(scene,van){
 const obj=bodywork(scene,van),{body,axles,wheelR,beam}=obj;
 const lane=van?-1.633:1.633,sign=van?1:-1,speed=van?11.2:8.6;
 const n=LEN*4,dist=new Float64Array(n+1),path=s=>lanePoint(s,lane);
 let prev=path(0);
 for(let i=1;i<=n;i++){
   const p=path(i/4);dist[i]=dist[i-1]+prev.distanceTo(p);prev=p
 }
 const length=dist[n],anchor=dist[420*4],heading=new V3(),up=new V3(),side=new V3(),M=new THREE.Matrix4();
 function locationAt(g){
   const arc=((anchor+sign*speed*(g-57.8))%length+length)%length;
   let lo=0,hi=n;
   while(hi-lo>1){const mid=(lo+hi)>>1;if(dist[mid]<=arc)lo=mid;else hi=mid}
   return {arc,s:(lo+(arc-dist[lo])/(dist[hi]-dist[lo]))/4};
 }
 function motion(g){
   const {arc,s}=locationAt(g);
   const approach=locationAt(g+1.25).s;
   body.position.copy(path(s));
   heading.subVectors(path(s+.08),path(s-.08)).multiplyScalar(sign).normalize();
   side.set(-heading.z,0,heading.x).normalize();up.crossVectors(side,heading);
   body.quaternion.setFromRotationMatrix(M.makeBasis(heading,up,side));
   beam.set(body.position.x,body.position.z,heading.x,heading.z);
   const spin=-g*speed/wheelR;
   for(const axle of axles)axle.rotation.z=spin%TAU;
   return {name:obj.name,world:body.position.toArray(),heading:heading.toArray(),s,speed,arc,length,lane,spin,approach}
 }
 // Visitors can pause on a crossing. Keep independent travelled distance
 // for each driver, but leave the island timetable on its original clock.
 const forecast=g=>({...locationAt(g),lane,length,speed});
 // Every car has one independent, optional curb stop. Distances are lane
 // metres to the centre of the car, not timetable seconds or rail s-values.
 let last=null,late=0,pace=1,booking=null;
 const standOff=4.5;
 function request(gate){
   if(booking||last===null)return false;
   const origin=locationAt(last-late).arc;
   const braking=(pace*speed)**2/10+1.15;
   for(const mark of [331,349,601,619]){
     if(gate!==undefined&&mark!==gate)continue;
     // Measure the next forward stop, never reverse or brake sharply
     // for a late hail; a nearby alternative crossing can still win.
     let distance=(sign*(dist[mark*4]-origin)-standOff+2*length)%length;
     // A car already yielding at this zebra can be hailed in place.
     if(gate===mark&&pace===0&&min(distance,length-distance)<.001)distance=0;
     else if(distance<braking)distance+=length;
     if(!booking||distance<booking.distance)booking={gate:mark,distance}
   }
   return !!booking
 }
 function stop(){
   if(!booking)return null;
   const {gate,distance}=booking,ready=distance===0&&pace===0;
   return {gate,distance,ready,eta:ready?0:Math.ceil(distance/speed+min(speed/10,sqrt(distance/3)))}
 }
 function advance(g,gate,locals,skip){
   if(skip)return motion(g);
   if(last===null||g<last){last=g;late=0;pace=1;booking=null}
   const dt=g-last;
   if(dt>0&&(gate||late>0||booking)){
     const startTime=last-late,origin=locationAt(startTime).arc;
     let room=booking?.distance??Infinity;
     function reserve(s){
       const range=sign*(dist[s*4]-origin);
       // Car length <5.1 m; leave room for the whole zebra, not its centre.
       room=min(room,max(0,(range<0?range+length:range)-standOff))
     }
     if(gate)reserve(gate);
     // A delayed driver yields even when normally out of the islanders' way.
     for(const pet of locals){
       if(pet.z<17||pet.z>28.2)continue;
       for(const s of [349,619])if(abs(pet.s-s)<1.4)reserve(s)
     }
     // Bound the braking step even through a very slow frame. Only the
     // distance actually travelled advances a reservation past an earlier
     // pedestrian crossing; a red light is never a boarding signal.
     let remaining=dt;
     for(let i=0;remaining>1e-9&&i<100;i++){
       const step=i===99||room<=1e-8?remaining:min(remaining,.05);
       const recover=1+min(.2,late*.42);
       const next=min(recover,pace+step*.75);
       // Follow the tangent of v²=2ad through the last braking step.
       const braking=sqrt(10*room),end=max(0,braking-5*step);
       const safe=end===0?room:(braking+end)*step*.5;
       const spent=min(step*(pace+next)*.5,safe/speed,step+late);
       pace=min(next,sqrt(10*max(0,room-speed*spent))/speed);
       late=max(0,late+step-spent);
       room=max(0,room-speed*spent);
       if(booking){
         booking.distance=max(0,booking.distance-speed*spent);
         if(booking.distance<1e-7)booking.distance=0
       }
       if(room<1e-7)pace=0;
       remaining-=step
     }
     if(late<.0001&&!booking){late=0;pace=1}
   }
   last=g;
   const car=motion(g-late);
   if(late||booking){
     car.speed=speed*pace;
     car.approach=locationAt(g-late+1.25*pace).s
   }
   return car
 }
 return {...obj,forecast,advance,request,stop,release(){booking=null},
   snapshot:()=>({last,late,pace,booking:booking&&{...booking}}),
   restore(v){({last,late,pace}=v);booking=v.booking?{...v.booking}:null}}
}
function traffic(scene){
 const cars=[driveLane(scene,true),driveLane(scene,false)];
 ringRoad(scene,cars);
 const advance=(g,gate,locals,skip)=>cars.map(c=>c.advance(g,gate,locals,skip));
 advance.sedan=cars[1].body;
 advance.van=cars[0].body;
 advance.request=(i,gate)=>cars[i]?.request(gate)??false;
 advance.stop=i=>cars[i]?.stop()??null;
 advance.release=i=>cars[i]?.release();
 advance.forecast=g=>cars.map(c=>c.forecast(g));
 advance.snapshot=()=>cars.map(c=>c.snapshot());
 advance.restore=values=>cars.forEach((c,i)=>c.restore(values[i]));
 return advance
}
