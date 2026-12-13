// One train, two stations, three travellers. Slot order is [A,B,coach].
// Every A/B exchange transposes one platform with the coach, six times per cycle.
const RIDERS=['Rabbit','Cat','Shiba'];
const PLACES=['A','B','coach'];
const ROTATION=[[0,1,2],[2,1,0],[2,0,1],[1,0,2],[1,2,0],[0,2,1]];
const LAP=110;
const STOPS=[{id:'A',s:340,arrival:37,label:'凪 ノ 浦',latin:'N A G I N O U R A'},
             {id:'B',s:610,arrival:81,label:'森 ノ 浜',latin:'M O R I N O H A M A'}];
function timeline(g){
 const lap=Math.floor(g/LAP),t=g-lap*LAP,side=t<65?0:1;
 const stop=STOPS[side],tau=t-stop.arrival;
 const speed=10*clamp(tau<0?-tau/6:(tau-11)/6,0,1);
 const d=tau< -6?stop.s+30+10*tau:tau<0?stop.s-(5/6)*tau*tau:tau<11?stop.s:
   tau<17?stop.s+(5/6)*(tau-11)**2:stop.s+30+10*(tau-17);
 const door=band(tau,.6,1.6,9,10);
 const row=(lap*2+side)%6,exchange=(row+(tau>=2.5?1:0))%6;
 const occupants=Object.fromEntries(PLACES.map((slot,k)=>[slot,RIDERS[ROTATION[exchange][k]]]));
 const phase=tau< -6||tau>=17?'cruise':tau<0?'arriving':tau<.6?'stopped':tau<1.6?'opening':
   tau<3.42?'exchange':tau<8.63?'take-seats':tau<9?'seated':tau<10?'closing':tau<11?'ready':'departing';
 return {journey:g,t,d,speed,door,lap,station:phase==='cruise'?null:stop.id,phase,occupants,side,tau,row,visit:lap*2+side,exchange}
}
function passengers(scene,train,bases){
 const pets=RIDERS.map((_,i)=>pet(scene,i)),coach=train.cars[1].body;
 // Pick one session key, not one random choice per frame. Each booking lasts
 // until the next exchange of its own slot, even over lap and cycle boundaries.
 const key=new URLSearchParams(location.search).has('qa')?0:crypto.getRandomValues(new Uint32Array(1))[0];
 const roles=['book','phone','watch'],cabinSeat=1.96,cabinZ=-.733,bench=5.432;
 function booking(slot,n){
   const visit=slot===2?n:Math.floor((n+1-slot)/2);
   const block=Math.floor(visit/3),step=visit%3;
   const offset=[0,1,2][slot]+((key>>>(slot*5))&7);
   const dir=slot===1?2:1;
   return (offset+dir*(step+block))%3
 }
 const staticSeat=(slot,id,n)=>{
   const cabin=slot===2,choice=booking(slot,n);
   return {frame:cabin?coach:bases[slot],x:cabin?cabinSeat:0,z:cabin?cabinZ:bench,yaw:cabin?0:PI,
    sit:1,wave:0,prop:1,walk:0,distance:0,choice,action:roles[choice]}
 };
 function itinerary(board,clock,k){
   const {side,tau:t,visit}=clock,base=bases[side];
   const early=staticSeat(board?side:2,k,visit),late=staticSeat(board?2:side,k,visit+1);
   if(t<=-6)return early;if(t>=9)return late;
   const u=(lo,hi)=>ss(t,lo,hi);
   const stand=u(-5.12,-4.27),walkIn=u(-4.08,1.19),cross=u(1.62,3.38),walkOut=u(3.67,7.82),sit=u(7.83,8.56);
   const wave=board?band(t,-4.61,-4.12,-2.81,-2.14):0;
   const prop=1-u(-5.91,-5.18)+u(8.48,8.98);
   const moving=(a,b)=>band(t,a,a+.39,b-.39,b);
   let x,z,yaw,distance;
   if(board){
     x=5.48*walkIn+(cabinSeat-5.48)*walkOut;
     z=bench-.61*stand-(bench-.61-2.65)*walkIn-2.34*cross-.34*walkOut+(cabinZ+.03)*sit;
     yaw=PI+.12*wave-1.16*band(t,-3.56,-2.05,.41,1.41)+PI*.5*u(3.13,3.93)+PI*.5*u(7.13,7.95);
     distance=6.03*walkIn+2.34*cross+3.56*walkOut
   }else{
     x=cabinSeat-(cabinSeat+5.48)*walkIn+5.48*walkOut;
     z=cabinZ-(cabinZ+.03)*stand+.34*walkIn+2.34*cross+(bench-.61-2.65)*walkOut+.61*sit;
     yaw=-PI*.5*band(t,-4.3,-3.66,.58,1.57)+1.16*u(3.16,3.94)+(PI-1.16)*u(7.09,7.91);
     distance=(cabinSeat+5.48)*walkIn+2.34*cross+6.03*walkOut
   }
   const choice=t<0?early.choice:late.choice;
   const action=wave>.08?'wave':t< -5.12||t>8.56?roles[choice]:t< -4.27?'rise':t<1.62?'approach':t<3.38?(board?'board':'alight'):t<7.82?'walk-to-seat':'sit';
   return {x,z,yaw,tau:t,sit:1-stand+sit,prop,wave,choice,action,distance,
       walk:moving(-4.08,1.19)+moving(1.62,3.38)+moving(3.67,7.82),
       frame:t<2.5?early.frame:late.frame,transfer:t>=1.62&&t<=3.38}
 }
 const order=[],q=new V3();
 return (g,clock)=>{
   coach.updateWorldMatrix(true,false);
   const {side,row}=clock,manifest=ROTATION[row];
   for(const [slot,id] of manifest.entries()){
     const pet=pets[id];
     const stage=slot===1-side?staticSeat(slot,id,clock.visit):itinerary(slot===side,clock,id);
     const {x,z,yaw,sit,frame,transfer}=stage;
     // Both paths use the actual carriage transform through the threshold. Even when
     // the parent changes, the world pose is continuous across the curved platform.
     const onDeck=ss(z,1.77,2.35);
     const floor=mix(5.332,5.309,onDeck),height=floor+sit*mix(.289,.276,onDeck);
     q.set(x,height,z);
     if(transfer){
       coach.localToWorld(q);q.y-=coach.position.y*onDeck;
       frame.worldToLocal(q)
     }
     if(pet.parent!==frame)frame.add(pet);
     pet.position.copy(q);pet.rotation.set(0,yaw,0);
     pet.userData.pose(g,stage,floor-height);
     order[id]={name:RIDERS[id],parent:frame.name,action:stage.action,slot:PLACES[ROTATION[clock.exchange].indexOf(id)],
       activity:roles[stage.choice],sit,prop:stage.prop,wave:stage.wave,
       world:pet.getWorldPosition(new V3()).toArray()}
   }
   clock.travellers=order
 }
}

