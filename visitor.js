// Tourist camera: an eye position on the existing walk atlas, never a fourth pet.
// Stations and paths are in rail coordinates (s increases along the train, z inland).
function islandVisitor(route,act,mail,away,paused,shells,fares) {
  const pad=Re('walkPad'),dot=Re('walkDot'),button=Re('walkAction'),hint=Re('walkHint');
  const coach=route.train.cars[1].body,shore=route.shore,door=5.48;
  // Keep the middle platform seats free for the three regular travellers.
  // Widths match platformAt and walkingPlaces; y is the surface of the seat.
  const benches=[...STOPS.map(({s})=>[s-14,6.38,5.77,4]),[297,10.13,3.67,3.53],[340,33.16,ground(340,33.16)+.49,4.86]];
  const crossings=walks.edges.filter(e=>e.kind==='crossing').map(e=>e.points[0][0]);
  const columns=[-18.99,-14,-9.02,9.54,16.55,20.06];
  let s,z,seat=null,aboard=false,px=0,py=0,held=null;
  let extended=false,boost=0;
  function stride(amount){
    if(!!amount!==!!boost)pad.classList.toggle('brisk',amount>0);
    boost=amount
  }
  function clear(){
    held=null;px=py=0;extended=false;stride(0);dot.style.transform='';
  }
  function steer(e){
    if(e.pointerId!==held)return;
    const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
    const reach=r.width*.32,radius=hypot(dx,dy),l=max(reach,radius);
    // Full normal throw still leaves a deliberate margin to the outer ring.
    // Require four extra pixels going out, but drop back at the rim itself.
    extended=radius>r.width*.5+(extended?0:4);
    if(!extended)stride(0);
    px=dx/l;py=dy/l;
    dot.style.transform='translate('+px*reach+'px,'+py*reach+'px)'
  }
  pad.onpointerdown=e=>{
    if(held!==null)return;
    held=e.pointerId;pad.setPointerCapture(held);steer(e);
  };
  pad.onpointermove=steer;
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===held)clear()};
  button.onclick=act;
  const station=x=>STOPS[+(x>470)];
  const name=stop=>stop.label.replace(/ /g,'')+'站';
  let heading=0,cx=0,cz=0,passage=null,pending=null;
  const nearRoad=(x,y)=>crossings.find(a=>abs(a-x)<1.32&&y>19&&y<26.2);
  function crossing(){return !inCar()&&!aboard&&!passage&&!seat&&nearRoad(s,z)}
  const blocked=a=>route.traffic()?.some(car=>abs(car.s-a)<6.05&&
      (car.speed>.05||abs(car.s-a)<5.21));
  // The tourist carries one request at most. Drivers own braking and stop
  // geometry; only a stationary car can change who is on the pavement.
  let cab=null;
  const inCar=()=>!!cab&&cab.phase!=='hailing';
  function unhail(){
    if(cab?.phase!=='hailing')return;
    route.drivers.release(cab.i);
    cab=null
  }
  // The four crossing centres are arc-length coordinates. Each pickup zone
  // includes the pavement AND the adjoining half of the zebra crossing.
  function bay(){
    if(z<taxiBay.start||z>taxiBay.end)return;
    const gate=crossings.find(a=>abs(s-a)<=taxiBay.half);
    if(gate)return {gate,i:+(z>=taxiBay.middle)}
  }
  function carPrompt(){
    const type=i=>i?'珊瑚小车':'薄荷面包车';
    if(away()&&cab)return ['回到旅程继续搭车'];
    if(away())return;
    if(cab){
      const {i,phase}=cab;
      if(phase==='hailing'){
        const spot=route.drivers.stop(i);
        if(spot?.ready)return [type(i)+' · 已停稳','上车',()=>{
          if(!route.drivers.stop(i)?.ready)return;
          route.drivers.release(i);cab.phase='onboard'
        }];
        return [paused()?'已招手 · 继续旅程等车':type(i)+(spot?.eta?' · 约 '+spot.eta+' 秒':' · 即将停靠'),'取消',unhail]
      }
      if(phase==='stopping')return [paused()?'继续旅程到站':'下个可停路口下车','取消',()=>{
        route.drivers.release(i);cab.phase='onboard'
      }];
      return [type(i),'预约下车',()=>{
        if(route.drivers.request(i))cab.phase='stopping'
      }]
    }
    const spot=bay();if(!spot)return;
    const {i,gate}=spot;
    return [type(i)+(blocked(gate)&&!crossing()?' · 暂缓过街':''),'招手',()=>{
      if(route.drivers.request(i,gate))cab={i,gate,phase:'hailing'}
    }]
  }
  function serviceCar(){
    if(!cab||cab.phase==='onboard'||away())return false;
    const {i,phase}=cab,stop=route.drivers.stop(i);
    // A timeline reset can drop a request. Never strand a passenger.
    if(!stop){
      if(phase==='hailing')cab=null;
      else cab.phase='onboard';
      return false
    }
    if(phase==='hailing'||!stop.ready)return false;
    route.drivers.release(i);
    // Step onto the correct pavement, not onto the opposite traffic lane.
    // Offset a little from the regular commuters' centre line.
    cab=null;s=stop.gate+.71;z=i?27.02:18.16;
    // Look across the crossing, just toward the car as it pulls away.
    heading=s/RAD+(i?0:PI)+.6;
    return true
  }
  function enter(g,reset){
    if(reset){unhail();goodbye();line=null}
    if(s===undefined||reset){
      const t=timeline(g).t;
      const stop=s===undefined?STOPS[+(t>STOPS[0].arrival+9&&t<=STOPS[1].arrival+9)]:station(s);
      s=stop.s+1.48;z=5.25;heading=s/RAD;seat=null;aboard=false;pending=null;
      return true
    }
  }
  // Anonymous eye, but not a ghost: observe the moving residents in the
  // visitor's own coordinate frame. A visitor who is already too close can
  // always back away rather than being trapped by a moving obstruction.
  const neighbors=[],local=new V3();
  function occupants(){
    neighbors.length=0;
    const add=(x,y,r)=>neighbors.push([x,y,r]);
    for(const p of route.locals){
      if(aboard){if(p.coachX!=null)add(p.coachX,p.coachZ,.46)}
      else if(abs(p.s-s)<6&&abs(p.z-z)<6)add(p.s,p.z,.51)
    }
    for(const p of route.travellers()){
      local.fromArray(p.world);
      if(aboard){
        coach.worldToLocal(local);
        if(abs(local.x)<8&&abs(local.z)<2)add(local.x,local.z,.43)
      }else{
        const [x,y]=polar(local);
        if(abs(x-s)<6&&abs(y-z)<6)add(x,y,.55)
      }
    }
  }
  function free(x,y){
    const scale=aboard?1:1-y/RAD;
    for(const [a,b,r] of neighbors){
      const d=((x-a)*scale)**2+(y-b)**2;
      if(d<r*r&&d<=(((aboard?cx:s)-a)*scale)**2+((aboard?cz:z)-b)**2)return false
    }
    return true
  }
  function onPath(x,y) {
    if(y<=-12.5)return shore.contains(x,y);
    const dx=x-station(x).s;
    if(abs(dx)<21.58&&y>2.76&&y<10.83){
      if(abs(dx+14)<2.34&&abs(y-6.4)<.72||abs(dx-8)<1.75&&abs(y-5.79)<.76)return false;
      if(x>500&&dx> -19.9&&dx< -6.1&&abs(y-8.14)<.58)return false;
      if(x<500&&(abs(dx-12.95)<.79&&abs(y-6.96)<.55||
         (abs(dx-9.91)<.91||abs(dx-5.77)<.91)&&abs(y-6.46)<.7))return false;
      if((abs(dx-18.44)<.44||abs(dx+3.48)<.44)&&abs(y-4.64)<.44)return false;
      if((abs(y-3.44)<.46||abs(y-7.53)<.46)&&columns.some(k=>abs(dx-k)<.46))return false;
      return true
    }
    if(abs(abs(dx)-9)<1.87&&y>=10.83&&y<=15.4)return true;
    if(y>19&&y<26.2){
      const gate=nearRoad(x,y);
      return gate&&(gate===crossing()||!blocked(gate))
    }
    return walkGround(x,y,dx)
  }
  function height(){
    if(z<=-12.5)return shore.height(s,z);
    const dx=s-station(s).s;
    if(abs(dx)<21.6&&z<11.31)return 5.307;
    if(abs(abs(dx)-9)<2&&z<15.43)return mix(5.307,ground(s,15.43),clamp((z-11.31)/4.12,0,1));
    // The wider lawn can approach the top landing from either side.
    // Ease over the last 16 cm of the terrain cut, even on a diagonal.
    if(abs(s-210)<2.49&&z>13.2&&z<14.45){
      const edge=max((abs(s-210)-1.47)/1.02,(z-13.5)/.95);
      return mix(subway.height,ground(s,z),ss(edge,0,1))
    }
    if(abs(s-210)<1.47&&z<=13.5){
      const {start,end,bed,height}=subway;
      return bed+(height-bed)*clamp((z-start)/(end-start),0,1)+.699*clamp((-z-2.95)/9,0,1)
    }
    const floor=ground(s,z);
    if(s>566&&s<574&&z>=28.9)return mix(floor,3.982,1-ss(s,572.4,574));
    return mix(floor,driveY(s)+.018,band(z,18.7,19,26.2,26.5))
  }
  function aisle(x,y){
    // Passenger compartment only: never cross the cab, bellows, poles
    // or bench edges. There is a little more standing room by each door.
    return abs(x)<6.18&&abs(y)<(abs(x)>4.92?.59:.49)
  }
  function place(x,y){
    if(!(aboard?aisle(x,y):onPath(x,y))||!free(x,y))return false;
    if(aboard){cx=x;cz=y}else{s=x;z=y}
    return true
  }
  function canJog(right,go,yaw){
    if(cab||pending||aboard||bay()||crossing())return false;
    const dx=abs(s-station(s).s);
    if((abs(dx-9)<2.3&&z>10.4&&z<16)||
       (abs(s-210)<2.25&&z>-13.1&&z<14.6))return false;
    const angle=heading+yaw-s/RAD,reach=.55/max(1,hypot(right,go));
    const ahead=s+(cos(angle)*right+sin(angle)*go)*reach/(1-z/RAD);
    const across=z+(sin(angle)*right-cos(angle)*go)*reach;
    // Slow before obstructions instead of sliding quickly along their edges.
    return onPath(ahead,across)&&free(ahead,across)
  }
  function step(dt,keys,yaw,elapsed){
    if(passage){
      passage.time+=elapsed;
      if(passage.time>=passage.duration)finishPassage();
      return true
    }
    if(seat||inCar())return false;
    const right=px+keys.has('KeyD')-keys.has('KeyA'),go=-py+keys.has('KeyW')-keys.has('KeyS');
    if(!right&&!go){stride(0);return false}
    stride(extended&&canJog(right,go,yaw)?min(1,boost+dt*3.5):0);
    pending=null;
    const speed=aboard?2.25:keys.has('ShiftLeft')||keys.has('ShiftRight')?5.8:3.1+2.7*boost;
    const distance=dt*speed/max(1,hypot(right,go)),count=max(1,Math.ceil(distance*hypot(right,go)/.1));
    // Heading is fixed in world space ashore and cabin space aboard.
    // Project the movement, not the gaze, onto the local tangent each step.
    for(let i=0;i<count;i++){
      const angle=heading+yaw-(aboard?0:s/RAD);
      const ds=(cos(angle)*right+sin(angle)*go)*distance/(aboard?1:1-z/RAD)/count;
      const dz=(sin(angle)*right-cos(angle)*go)*distance/count;
      const x=aboard?cx:s,y=aboard?cz:z;
      if(!place(x+ds,y+dz)&&!place(x+ds,y))place(x,y+dz);
      if(cab){const area=bay();if(area?.gate!==cab.gate||area.i!==cab.i)unhail()}
    }
    return true
  }
  // A reserved seat remains unavailable even if its owner is walking
  // towards it. Choose the actual tap-side of a bench, not a centre hotspot.
  function couch(){
    if(abs(cx)<.83||abs(cx)>4.76)return;
    const sign=Math.sign(cx);
    const options=[];
    for(const side of [-1,1]){
      const lo=sign>0&&side<0?2.85:1.41;
      const hi=sign>0&&side>0?3.17:4.28;
      const x=clamp(abs(cx),lo,hi)*sign,y=side*.956;
      if(!free(x,y))continue;
      const dist=hypot(cx-x,cz-y);
      if(dist<1.44)options.push({x,z:y,y:5.73,dist,bearing:side===1?0:PI})
    }
    return options.sort((a,b)=>a.dist-b.dist)[0]
  }
  function rest(spot){
    seat=spot;heading=spot.bearing;
  }
  function stand(yaw){
    heading+=yaw;
    if(aboard){
      // Give way to anyone walking through the selected stretch of aisle.
      const dir=Math.sign(seat.z);
      for(const dx of [0,.45,-.45,.9,-.9])
        if(place(seat.x+dx,.27*dir)||place(seat.x+dx,-.24*dir)){seat=null;return}
    }else if(seat.stand){
      const {s:x,z:y}=seat.stand;
      if(!place(x,y))return
    }
    seat=null
  }

  // Both moving doors are in the Aoi coach. The landing is defined in
  // the same rigid frame as its door, not as an offset along the curved rail.
  function startPassage(st,x,yaw){
    pending=null;
    const dir=Math.sign(x),wayOut=aboard;
    const floor=point(s,0,z);coach.worldToLocal(floor);
    const start=wayOut?[cx,cz]:[floor.x,floor.z];
    const end=wayOut?[x+dir*.94,3.81]:[x+dir*.43,-.20];
    const angle=heading+yaw+(wayOut?0:coach.rotation.y);
    const look=wayOut?PI:-dir*PI/2;
    const target=angle+Math.atan2(sin(look-angle),cos(look-angle));
    passage={st,x,wayOut,start,end,angle,target,time:0,duration:1.56,fare:fares.mark(st)}
  }
  function finishPassage(){
    const {st,wayOut,end,target,fare}=passage;
    aboard=!wayOut;
    if(aboard){[cx,cz]=end;heading=target}
    else{
      const arc=st.s+8;
      const q=point(arc,0,RAD*(1-cos(5.576/RAD)));
      q.add(new V3(end[0],0,end[1]).applyAxisAngle(new V3(0,1,0),-arc/RAD));
      [s,z]=polar(q);heading=arc/RAD+target
    }
    passage=null;mail.transfer(st.id,aboard);fares.cross(fare,aboard)
  }
  function threshold(eye){
    const {start,end,x,angle,target,time,duration}=passage,u=time/duration;
    const y=mix(start[1],end[1],ss(u,0,1)),outside=ss(y,1.85,3.42);
    const onLand=aboard?end:start,inTrain=aboard?start:end;
    const tx=x+(onLand[0]-x)*ss(y,1.96,onLand[1])+(inTrain[0]-x)*(1-ss(y,inTrain[1],1.14));
    eye.set(tx,mix(6.89,6.887,outside),y);
    return mix(angle,target,ss(u,0,1))
  }
  function doorway(g,st,x){
    const {tau,door:open,speed,side}=timeline(g);
    if(STOPS[side]!==st||open!==1||speed!==0||tau>7.41)return false;
    // Let the regulars clear both tracks. Kuri/Mori use only the front
    // opening; board after them or finish before their exit begins.
    if(x<0)return tau>=4.99;
    const other=route.locals.find(p=>p.coachX!=null);
    if(!other)return tau>=5.07;
    if(other.action==='board')return tau>=6.95;
    return tau>=5.04&&tau<=5.66
  }
  function waitAt(g,st,x){
    if(doorway(g,st,x))return [name(st),aboard?'下车':'上车',yaw=>startPassage(st,x,yaw)];
    const {tau,side,visit}=timeline(g);
    if(st!==STOPS[side]||tau< -6||tau>7.41)return;
    if(x>0&&tau>5.66&&route.locals.some(p=>p.action==='alight'||p.action==='ride'))return ['请走后门'];
    return [name(st),aboard?'等候下车':'等候上车',()=>{pending={st,x,visit}}]
  }
  function ready(g){
    if(!pending)return false;
    const {st,x,visit}=pending,now=timeline(g);
    if(now.visit!==visit||now.tau>7.41){pending=null;return false}
    return doorway(g,st,x)
  }
  // Conversations are brief local interactions, not a new mode or quest.
  // Never pre-empt a seat, vehicle, crossing, letter or scheduled performance.
  const islanders={
    Yuzu:['柚子','去白沙海岸？走桥下呀。'],
    Umi:['小海','躺着听浪声，最舒服啦。'],
    Natsu:['小夏','书店有明信片，去森ノ浜盖戳吧。']
  };
  let greeting=null;
  function goodbye(){
    if(greeting)localGreetings.delete(greeting.who);
    greeting=null
  }
  function neighbor(g,yaw){
    if(away())return;
    if(greeting){
      const age=g-greeting.start;
      if(age<0||age>=5.6)goodbye();
      else{
        if(age<4.1&&hypot((s-greeting.s)*(1-z/RAD),z-greeting.z)<2.84)
          return [greeting.line];
        return
      }
    }
    const look=heading+yaw-s/RAD;
    for(const who of route.locals){
      const name=islanders[who.id];
      if(!name||abs(who.s-s)>3.1||abs(who.z-z)>2.26)continue;
      const u=(who.s-s)*(1-z/RAD),v=who.z-z,d=hypot(u,v);
      if(d>2.26)continue;
      const front=u*sin(look)-v*cos(look);
      if(front<.74*d){
        const dir=front<-.58*d?'身后':u*cos(look)+v*sin(look)>0?'右边':'左边';
        return [name[0]+'在'+dir+' · 转身打个招呼']
      }
      if(paused())return [name[0]+' · 继续后打招呼'];
      return [name[0],'打招呼',()=>{
        const a=Math.atan2(-u,-v)-who.yaw;
        greeting={who,s,z,start:g,turn:Math.atan2(sin(a),cos(a)),line:name[0]+'：'+name[1]};
        localGreetings.set(who,greeting)
      },'stay']
    }
  }
  // The hand line belongs only to a real visit. E eases the eye up once;
  // looking around takes control back without cancelling the kite itself.
  let line=null;
  const poleRange=()=>hypot((s-185)*(1-z/RAD),z+21);
  function span(g){
    if(!line)return 0;
    return mix(line.start,+line.out,ss(g-line.at,0,line.out?2.7:2.05))
  }
  function reel(g,out){
    const start=span(g);
    line={at:g,start,out,rest:line?.rest,manual:line?.manual??matchMedia('(prefers-reduced-motion: reduce)').matches}
  }
  function playKite(g){
    if(away()||poleRange()>2.3)return;
    if(paused())return ['飞鱼风筝 · 继续旅程后可牵线'];
    return ['飞鱼风筝',line?.out?'收线':'放线',()=>reel(g,!line?.out),'stay']
  }
  function kite(g){
    if(!line)return 0;
    if(g<line.at||seat||aboard||inCar()||paused()&&poleRange()>2.3){line=null;return 0}
    if(line.out&&poleRange()>2.3)reel(g,false);
    if(!line.out&&g-line.at>2.05){line=null;return 0}
    return span(g)
  }
  function watch(g,yaw,pitch){
    if(!line||line.manual||line.done)return;
    if(!line.from){
      const eye=point(s,height()+1.58,z),target=point(191,18.2,-35.5).sub(eye);
      const [u,v]=line.out?[Math.atan2(target.x,-target.z)-heading,Math.atan2(target.y,hypot(target.x,target.z))+.09]:(line.rest||[yaw,pitch]);
      line.rest??=[yaw,pitch];
      line.from=[yaw,pitch];line.to=[yaw+Math.atan2(sin(u-yaw),cos(u-yaw)),v]
    }
    const phase=ss(g-line.at,0,line.out?1.39:1.04);
    line.done=phase>=1;
    return [mix(line.from[0],line.to[0],phase),mix(line.from[1],line.to[1],phase)]
  }
  function prompt(g,yaw){
    if(passage)return [passage.wayOut?'正在下车':'正在上车'];
    if(pending)return [aboard?'等候下车':'等候上车','取消',()=>{pending=null}];
    if(seat)return [seat.stand?'听海':'坐看风景','起身',stand];
    const {side,tau,t}=timeline(g),stop=station(s),dx=s-stop.s;
    const wait=st=>Math.ceil((st.arrival+5.1-t+LAP)%LAP);
    if(aboard){
      const x=Math.sign(cx)*door;
      const entry=abs(cx-x)<1.06&&(x<0||cx>5.09)&&waitAt(g,STOPS[side],x);
      if(entry)return entry;
      const spot=couch();
      if(spot)return [spot.z>0?'岛侧长椅':'海侧长椅','坐下',()=>rest(spot)];
      if(tau>=0&&tau<10)return [tau>7.41?'即将关门':abs(cx)>5.09?'请稍候 · 礼让乘客':'靠近前后门下车'];
      const next=wait(STOPS[0])<wait(STOPS[1])?STOPS[0]:STOPS[1];
      return ['下一站 · '+name(next)+'　'+wait(next)+' 秒']
    }
    if(cab)return carPrompt();
    if(z<=-12.5)for(const chair of shore.chairs){
      const d=hypot(s-chair.stand.s,z-chair.stand.z);
      if(d<1.32&&free(chair.stand.s,chair.stand.z))
        return ['海边躺椅','躺下',()=>rest({...chair,x:chair.s,bearing:chair.yaw+PI/2})]
    }
    if(z<=-12.5&&!away()){
      const flight=playKite(g);if(flight)return flight;
      const souvenir=shells.prompt(s,z);if(souvenir)return souvenir
    }
    for(const [a,y,h,width] of benches){
      const x=clamp(s,a-width*.5+.3,a+width*.5-.3);
      if(hypot(x-s,y-z)<2.08&&free(x,y))return ['长椅','坐下',()=>rest({x,z:y,y:h,bearing:x/RAD})]
    }
    const lift=carPrompt();if(lift)return lift;
    for(const x of crossings){
      if(abs(s-x)>1.63||z<17.5||z>27.7)continue;
      if(!crossing()&&blocked(x))return ['等车通过 · 暂停时请先继续'];
      return ['斑马线 · 直行过街']
    }
    const post=mail.prompt(s,z);if(post?.[1])return post;
    const chat=neighbor(g,yaw);if(chat)return chat;
    if(post)return post;
    const x=dx<8?-door:door;
    if(abs(dx-8-x)<1.9&&z<5.64){
      const entry=waitAt(g,stop,x);
      if(entry)return entry;
      if(stop===STOPS[side]&&tau>=0&&tau<10)return [tau>7.41?'即将关门':'请稍候 · 礼让乘客'];
      return [name(stop)+' · '+wait(stop)+' 秒后可上车']
    }
    const guide=mail.hint(s,z);if(guide)return [guide];
    if(abs(dx)<22&&z<11.3)return [name(stop)+' · 长椅 '+Math.round(abs(dx+14))+'m　车门 '+Math.round(abs(dx-8-x))+'m'];
    if(s<244)return [z<0?'白沙海岸 · 靠近躺椅休息，留意沙上的微光':'沿阶梯下到海边'];
    if(s<310&&z<19)return ['街角花园 · 沿小径去海边'];
    if(s>500&&z>26)return [s<574?'双瀑观景台':'沿步道去双瀑谷'];
    return [z>26?'沿街漫步':'站前 · 走斑马线过街']
  }
  function shoot(camera,eye,aim,g,yaw,pitch,zoom,portrait){
    occupants();
    // Lean to the free side of the aisle for approaching passengers.
    // This never rotates the gaze or moves a seated visitor.
    if(aboard&&!seat&&!passage){
      // The sea-side passenger turns through the aisle near this cushion.
      // Ease clear lengthwise before it happens, rather than snapping from
      // one side of the passenger to the other as they stand up or sit.
      const {tau}=timeline(g);
      const room=.52*(band(tau,-5.76,-5.12,-4.1,-3.6)+band(tau,7.16,7.82,8.56,9.13));
      if(abs(cx-1.96)<room)cx=1.96+Math.sign(cx-1.96||1)*room;
      for(const [x,y] of neighbors){
        if(abs(cx-x)>1.18||y>1.08)continue;
        if(y<-.68){
          cz=max(cz,y+.46*(1-ss(abs(cx-x),.34,.52)));
          continue
        }
        const amount=ss(y,-.68,-.09)*(1-ss(abs(cx-x),.47,1.18));
        cz=min(cz,mix(.59,max(-.48,y-.49),amount))
      }
    }
    const [label,action]=prompt(g,yaw);
    if(hint.textContent!==label)hint.textContent=label;
    button.hidden=!action;pad.hidden=!!seat||!!passage||inCar();
    if(action&&button.textContent!==action)button.textContent=action;
    if(inCar())return;
    let angle=heading+yaw;
    if(passage)angle=threshold(eye);
    else if(aboard)eye.set(seat?.x??cx,seat?6.55:6.89,seat?.z??cz);
    else if(seat)eye.copy(point(seat.x,seat.y+(seat.stand?.67:.82),seat.z));
    else eye.copy(point(s,height()+1.58,z));
    const tilt=pitch+(seat?.stand?.09:aboard?-.035:-.09);
    aim.set(eye.x+sin(angle),eye.y+Math.tan(tilt),eye.z-cos(angle));
    if(aboard||passage){coach.localToWorld(eye);coach.localToWorld(aim)}
    camera.position.copy(eye);camera.lookAt(aim);
    camera.fov=clamp((61+15*portrait)*zoom,33,92);
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }
  function action(g,yaw){
    const [,,run,pose]=prompt(g,yaw);if(!run)return false;
    if(pose==='stay'){run();return 'wait'}
    const waiting=!!pending||!!cab,wasInCar=inCar();
    clear();run(yaw);
    if(!wasInCar&&inCar())return 'move';
    if(mail.open||cab)return 'wait';
    return waiting||pending?'wait':'move'
  }
  return {enter,step,shoot,action,clear,crossing,
    serviceCar,kite,watch,releaseLook(){if(line)line.manual=true},
    get car(){return inCar()?cab.i:null},
    cancel(change=true){goodbye();pending=null;if(change){unhail();line=null}},
    accept(g,yaw){
      if(!ready(g))return false;
      startPassage(pending.st,pending.x,yaw);
      return true
    },
    // Finish leaving the road on foot if the user changes views mid-crossing.
    // No unattended visitor can hold up both cars for the rest of the trip.
    leaveRoad(dt){
      if(!crossing())return;
      z=clamp(z+Math.sign(z-22.6||1)*dt*3.1,18.95,26.25)
    },
    snapshot:()=>({s,z,cx,cz,heading,seat,aboard,line:line&&{...line},cab:cab&&{...cab},passage:passage&&{...passage},cars:route.drivers.snapshot()}),
    restore(saved){
      clear();({s,z,cx,cz,heading,seat,aboard,line,cab,passage}=saved);
      route.drivers.restore(saved.cars)
    },
    photoTime:g=>aboard||inCar()?g:s<250?18:s<470?37:s<594?72:81,
    get sheltered(){
      const dx=(seat?seat.x:s)-station(s).s;
      return !!(inCar()||passage||aboard||(seat&&!seat.stand&&seat.x!==297)||(z>2.81&&z<8.85&&(abs(dx+14)<6||abs(dx-15)<6))||
        abs(s-210)<1.5&&abs(z)<2.85)
    },
    get resting(){return !!seat&&!passage},
    get aboard(){return aboard},
    get busy(){return !!passage},
    get state(){return {s,z,cx,cz,heading,flying:!!line?.out,bay:!aboard&&!inCar()?bay():null,car:cab&&{...cab,ready:!!route.drivers.stop(cab.i)?.ready},mode:inCar()?'car':passage?passage.wayOut?'alighting':'boarding':aboard?'riding':seat?'sitting':'walking',
      crossing:crossing(),waiting:!!pending,seat,sheltered:this.sheltered,action:button.hidden?null:button.textContent}}
  }
}
