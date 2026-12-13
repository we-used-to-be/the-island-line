// The Island Line • An island day. The world clock, doors, wave and light
// advance together. One physical flight, including both door crossings.
const FILM_DURATION=144;
const filmSchedule=[[31.8,118.38],
 [38.5,128.1],[44,136],[47,142],[51,151.36],[54,158.2],[57,166],[60,174.14],[63,181.37],
 [68.7,190.29],[70.9,192.46],[73.3,195.56],[75,197.26],[76.3,198.5],[79.3,202],[83,214.8],
 [86,218],[88,220],[90.5,223],[95,227.5],[95.5,228],[96.7,230],[98.5,236],[101.5,246.6],[104,257.2],[106,261.5],[108,264.8],[110,268.4],
 [116,278.6],[122.5,292.3],[126,301],[132,313.1],[134.5,318.26],[136,320.4],[137.6,322],[144,328.4]];
function filmHermite(rows,t){
 let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),q=rows[i-1],r=rows[i+2];
 const out=[],slope=(u,v)=>u*v<=0?0:2*u*v/(u+v);
 for(let j=1;j<a.length;j++){
  const d=(b[j]-a[j])/h,l=q?slope(d,(a[j]-q[j])/(a[0]-q[0])):d,m=r?slope(d,(r[j]-b[j])/(r[0]-b[0])):d;
  out.push(a[j]+(b[j]-a[j])*u*u*(3-2*u)+h*u*(1-u)*(l*(1-u)-m*u))
 }
 return out
}

// The film clock is independent of the six ordinary cameras. Integrating
// smoothstep speed curves gives a continuous physical velocity and zero
// acceleration at the joins. The train at the foot of the beacon is at 1x.
function filmClock(t){
  if(t>=38.5)return filmHermite(filmSchedule,t)[0];
  const integral=(u,span,start,end)=>{
    const f=u/span;
    return u*(start+(end-start)*f*f*(1-.5*f))
  };
  if(t<9)return 88.4+integral(t,9,1+2*5.16/9,1);
  if(t<=13)return t+93.56;
  // Settle into slow motion before the whale comes up; one continuous
  // pace throughout the rise and splash, not a rush as the whale arrives.
  const glide=2.675/6.5;
  if(t<17)return 106.56+integral(t-13,4,1,glide);
  if(t<=19)return 108.56+glide*(t-15);
  if(t<24)return 108.56+4*glide+integral(t-19,5,glide,.64);
  if(t<=30)return 112.835+.64*(t-24);
  // Match both the time and tangent of the original beach journey.
  const a=(128.1-118.38)/(38.5-31.8),b=(136-128.1)/(44-38.5),exit=2*a*b/(a+b);
  const crest=(2*(128.1-116.675)-6*.64-2.5*exit)/8.5;
  if(t<=36)return 116.675+integral(t-30,6,.64,crest);
  return 116.675+3*(.64+crest)+integral(t-36,2.5,crest,exit);
}
// A short symmetric shutter on the camera curves, not on the 3D image.
// This damps fast pans across the lighthouse and the bend at the beach.
function filmLens(rows,t){
  const shot=filmHermite(rows,t);
  const radius=1.25*band(t,10.9,13.4,18.9,20.6)+2.38*band(t,28.7,32.4,43.4,47.4);
  if(!radius)return shot;
  const smooth=shot.map(v=>v*10);
  for(let i=1;i<=9;i++){
    const left=filmHermite(rows,t-i*radius/10),right=filmHermite(rows,t+i*radius/10);
    for(let j=0;j<6;j++)smooth[j]+=(10-i)*(left[j]+right[j]);
  }
  return smooth.map(v=>v*.01)
}

let reelCache;
function islandLens(aspect){
 const p=ss(1.46-aspect,0,.91),tall=max(.325,aspect);
 const rows=[];
 // Rail mileage, elevation and distance inland. World bearings are unwrapped
 // before interpolation so that crossing the meridian never flips the lens.
 function put(t,E,D,fov){
  let yaw=Math.atan2(D.x-E.x,E.z-D.z);
  if(rows.length){
    const before=rows[rows.length-1][4];
    yaw=before+Math.atan2(sin(yaw-before),cos(yaw-before))
  }
  rows.push([t,E.x,E.y,E.z,yaw,Math.atan2(D.y-E.y,hypot(D.x-E.x,D.z-E.z)),fov])
 }
 const world=(t,e,a,f)=>put(t,new V3(...e),new V3(...a),f);
 const coast=(t,e,a,f)=>put(t,point(...e),point(...a),f);
 // A lower flight picks up the lanes before descending past the trees.
 const thin=1-ss(aspect,.3334,.462);
 world(0,[-43+43*p,136+16*p,351+73*p+45*thin],[0,4,170-35*p],56+36*p+12*thin);
 world(2.3,[-45+25*p,119+23*p,294+63*p+33*thin],[-5,5,130],55+32*p+8*thin);
 world(5.5,[-51-.7*p,81+12*p,170+25*p],[-22,7,52],53+26*p);
 // At the trestle the lens stays well back from the beacon. Travel
 // right alongside the rails before crossing back over the moving train.
 world(8.3,[-65-3*p,48+6*p,83+14*p],[-20,7.2,-21],49+22*p);
 world(10.5,[-61-2*p,28,38+5*p],[-8,7.35,-40],48+23*p);
 world(12.20,[-48-1*p,17.7+.9*p,20+2*p],[-7.4,6.1,-41],44+25*p);
 world(13,[-42.9,14.1,11.7+2.8*p],[-2.1,6.0,-43],43+26*p);
 // Start our turn above the railway, not out at the lighthouse.
 world(13.91,[-36.8,11.93,-.1+2*p],[.4,5.97,-27.7],47+29*p);
 world(14.95,[-29.4,10.75,-14.9],[2.7,6.65,-11.8],53+27*p);
 world(15.87,[-22.2,10.34,-22.53-3.4*p],[-1.3,6.17,-4.5],56+36*p);
 world(16.92,[-14.5,10.03,-26.5-4.7*p],[-3,6.01,1.32],54+38*p);
 world(18.24,[-8.55,10.27,-26.55-4.74*p],[.8,6.07,1.21],52+41*p);
 world(20.04,[-2.16,11.23,-24.6-4*p],[7.25,6.18,1],52+40*p);
 world(20.88,[.62,13.40,-18.3-4*p],[12.55,6.28,1.09],54+40*p);
 world(21.85,[2.29,15.6,-7.3],[17.69,6.8,1.94],54+35*p);
 world(22.68,[4.46,15.92,3.5+2*p+3.85*thin],[21.26,6.75,2.1],54+35*p+3*ss(.58-aspect,0,.12));
 world(23.6,[8.94-1.2*thin,14.65+3.1*thin,17+4*p+8.2*thin],[25.57,6.86,1.71],51+35*p+7*ss(.58-aspect,0,.12));
 // A single positive, increasing arc speed through the breach. Instead of
 // freezing the camera to let the tail surface, start slightly further aft.
 const trainView=max(45,2*Math.atan((.641+.065*ss(aspect,.80,1.33))/tall)*180/PI);
 for(const [time,s,y,z,focus,level,extra] of [
  [25,15.55,12.7,27.1,-1.5,7.2,0],
  [26.31,21.16,11.8,27.3,-3.5,7.8,0],
  [27.86,28.8,10.75,27.2,-5.3,8.95,0],
  [29.48,38.1,12.02,25.65,-6.35,8.25,2],
  [30.62,46.6,13.44,23.84,-7.58,6.55,4],
  [31.62,56.6,14.03,20.5,-5.55,6.6,5],
  [32.83,71,16.42,15.45-2.7*thin,3.1,6.21,5]]){
    const {d}=timeline(filmClock(time));
    // The 1:3 pullback puts foliage directly between the camera and the
    // water. Rise above the canopy, easing back down by the beach.
    const lift=thin*(time<32?8.5:4.75);
    coast(time,[s,y+2.3*p+lift,z+3.2*p+10.8*thin],[d+focus+1.1*thin,level,-1.5],
      min(113,trainView+extra*(1-.38*p)-ss(time,30.62,33.42)*(12*p+3*thin)))
 }
 // Across the tracks, pull out over the surf. Keep the island behind
 // the kite; the same flight then eases back towards the beach steps.
 coast(34.28,[91,18.96+3*p,6.5+9.1*thin],[122.5,7.57,-8],51+36*p+7*thin);
 coast(35.72,[113,20.56+3*p,-9.5+5.5*thin],[148,8.3,-14],53+30*p+6*thin);
 coast(37.32,[137,21.37+4*p,-34.3+2.2*thin],[174+7*p,9.5,-11.6-6*p],53+27*p);
 coast(38.88,[157,21.86+4*p,-52-3*p],[185+3*p,9.65,-14.2-5*p],50+26*p);
 coast(40.3,[174,22.3+3*p,-60-4*p],[189,9.8,-14.3-4*p],47+24*p);
 coast(41.97,[191,22.76+2*p,-59.2-4*p],[192-2*p,9.45,-14-2*p],47+23*p);
 coast(43.55,[201,23.24+1*p,-49.1-4*p],[203,7.25,-5],48+22*p);
 coast(45.25,[207,23.2,-33-4*p],[218,4,2],49+19*p);
 coast(47.48,[214,18.9,-9],[233+8*p,5.1,20.2],50+18*p);
 coast(49.2,[192,10.8,11.76],[206,4.6,23.54],49+20*p);
 // Pull the camera back along the same ray for tall screens. Keep both cars
 // in the bend without changing the wide shot, the lane clocks or their timing.
 const curveEye=point(165.2,9.87+1.4*p,13.45-1.2*p),curveAim=point(172,4.47,22.59);
 const retreat=.77*p+.45*(1-ss(aspect,.3334,.462));
 curveEye.addScaledVector(curveEye.clone().sub(curveAim),retreat);
 put(51,curveEye,curveAim,49+26*p);
 coast(52.5,[181,7.28,18.95],[201.3,4.54,20.7],44+17*p);
 coast(54.5,[241,21,27],[278,5,12],46+18*p);
 coast(56.7,[326,37+4*p,42],[370,5,4],51+17*p);
 coast(58.9,[404,45+7*p,22],[461,6,6],50+17*p);
 coast(61.05,[488,44,-34],[538,9,28],47+20*p);
 coast(63,[542,24.3+3*p,-46-4*p],[554,11,29],46+15*p);
 coast(65.4,[561,21.8,-33],[576,10,17],49+19*p);
 coast(67.5,[578,22.4,-12.7],[602.4,7.18,2.5],51+20*p);
 coast(69.4,[596-2*p,16.4+2*p,9.73+1.9*p],[608.34,6.37,1.66],50+22*p);
 // Board through the rear doorway after the passenger has stepped clear.
 const a0=8/RAD,chord=RAD*(1-cos(5.576/RAD));
 const cabinRows=[];
 const windowKey=(time,x,y,z,heading,tilt,f)=>{
    const t=time,{d}=timeline(filmHermite(filmSchedule,t)[0]);
    cabinRows.push([t,x,y,z+chord,heading]);
    const eye=new V3(x,y,z+chord).applyAxisAngle(new V3(0,1,0),-(d+8)/RAD).add(point(d+8));
    let a=heading+(d+8)/RAD;
    put(t,eye,eye.clone().add(new V3(sin(a)*cos(tilt),sin(tilt),-cos(a)*cos(tilt))),f)
 };
 windowKey(72.25,-5.57,9.44+.23*p,7.7,.12,-.276,62+12*p);
 windowKey(73.35,-5.48,8.51+.23*p,6.78,.125,-.06,65+11*p);
 windowKey(73.85,-5.48,7.68+.15*p,5.43,.142,-.031,66+11*p);
 windowKey(75,-5.48,6.608,1.52,.227,.017,66+9*p);

 windowKey(76.79,-5.38,6.576,.164,.57,.02,65+8*p);
 windowKey(78.66,-1.68,6.54,.083,.457,.011,63+10*p);
 windowKey(80,-.541,6.55,.12,.35,.009,62+10*p);
 windowKey(83,-.38,6.55,.12,.346,.021,62+10*p);
 windowKey(84.40,-.31,6.53,.105,.285,.022,62+10*p);
 windowKey(86,-.3+.11*p,6.53,.12,.29+.075*p,.03,62+11*p+2*thin);
 windowKey(87.48,-.222+.075*p,6.53,.10,.236+.049*p,.018,62.8+11*p+5*thin);
 windowKey(88.52,-.113+.01*p,6.508,-.022,.183+.032*p,-.018,64.53+12*p+7*thin);
 // Use the real second lap: a breath by the window at normal speed, then
 // resume the accelerated ride only after the last fluke has dropped.
 // The seated camera's forward lean and tilt match the regular sea seat.
 for(const time of [89.91,90.5,91.2,91.87,92.55,93.45,94.15,94.85,95.4]){
   const t=filmHermite(filmSchedule,time)[0]-220,lean=ss(t,-.65,3.4),track=ss(t,2.68,4.93);
   const x=mix(-.19,-.28,p)+.61*lean;
   const heading=mix(.281-.082*t+.026*p,-.346-.199*(t-5.05)-.09*p,track),crest=ss(t,3,4.8)*(1-ss(t,5.85,7.49));
   windowKey(time,x,6.55-.097*lean,.14-.875*lean,heading,-.092*lean+.22*crest,64+10*p+(8+5*p+17*thin)*lean)
 }
 // Turn back across the carriage and leave at the next open platform.
 windowKey(96.7,-.12,6.471,-.05,-1.14,.026,65+12*p+10*thin);
 windowKey(98.76,-.46,6.57,.16,-1.84,.024,67+12*p);
 windowKey(101.50,-1.52,6.59,.02,-2.46,.011,64+14*p);
 windowKey(103.48,-2.06,6.55,.75,-2.86,.01,61+14*p);
 windowKey(104.44,-2.19,6.55,.742,-2.92,.01,62+13*p);
 windowKey(106,-3.21,6.602,.235,-3.02,.021,64+11*p);
 windowKey(107.20,-5.35,6.624,.18,-3.14,.061,65+12*p);
 windowKey(108.05,-5.48,6.62,1.56,-3.14,.087,66+10*p);
 windowKey(109.16,-5.48,6.84,5.29,-3.39,.082,63+9*p);
 // The market lights, then high across the ridge to the western channel.
 coast(110.4,[344,9.1,12.8],[359,6,23+1.1*p],53+19*p);
 coast(112.7,[353,8.43,19.95],[371,6.2,23.07+1.6*p],52+19*p);
 coast(115.6,[372,7.45+1*p,20.94],[392,6.5,23.2+.46*p+.65*thin],53+32*p+15*thin);
 coast(118.5+.5*p,[394,7.44+.8*p,20.74],[411,6.21,22.6+.32*p+1.15*thin],54+32*p+18*thin);
 coast(121.5,[414,16.41,20.42],[445,6.89,11.87+10.5*p],49+21*p);
 coast(125,[485,52+10*p,14],[570,9,15],51+16*p);
 coast(128.5,[542,70+14*p,9],[617,10,6],46+22*p);
 coast(131.5,[589,51,-4],[660,8,2],45+22*p);
 world(134,[-108-8*p,26,93],[-92+15*p,12,7],44+23*p);
 // A broad bank holds the line in front of us as the tail lights
 // slip away. The bearing, not the train, guides this final descent.
 const close=(t,x,y,z,dx,dy,f)=>world(t,[x,y,z],[x+mix(dx,43.1,p),y+dy,z-77],f+20*p);
 close(136,-94.4-3*p,17.6,69.8,19,-8.54,45.2);
 close(138,-87.8-2*p,15.5,61.4,23,-6.83,44.3);
 close(140,-84.3-1*p,14.6,56.4,21,-5.01,43.6);
 close(142,-79.8-.7*p,14.3,46.2,18,-2.54,42.6);
 close(144,-75.3-.3*p,14.1,37.5,16,.28,42);
 return {rows,cabinRows,aspect}
}
function filmPose(t,aspect){
 t=clamp(t,0,FILM_DURATION);
 if(!reelCache||reelCache.aspect!==aspect)reelCache=islandLens(aspect);
 const {rows,cabinRows}=reelCache;
 const g=filmClock(t),{d}=timeline(g);
 let [x,y,z,a,tilt,fov]=filmLens(rows,t);
 let eye=new V3(x,y,z);
 // Keep the sky-whale's tail inside the safe area on unusually narrow phones.
 fov+=1.35*(1-ss(aspect,.3334,.36))*ss(t,134,139);
 // Keep the eye rigid in coach space after departure.
 if(t>=78&&t<=109){
   const u=d+8,[X,Y,Z,h]=filmHermite(cabinRows,t);
   const v=new V3(X,Y,Z).applyAxisAngle(new V3(0,1,0),-u/RAD).add(point(u));
   const blend=band(t,78,79,107.5,109);
   eye.lerp(v,blend);
   a+=Math.atan2(sin(h+u/RAD-a),cos(h+u/RAD-a))*blend
 }
 const aim=eye.clone().addScaledVector(new V3(sin(a)*cos(tilt),sin(tilt),-cos(a)*cos(tilt)),9);

 const phase=t<10?'island':t<24?'cape':t<32?'whale':t<41?'kite':t<48?'shore':t<54?'drive':t<60?'ridge':t<68?'falls':t<75?'arrival':t<96?'window':t<108?'blue-hour':t<123?'town':t<135?'channel':'stars';
 const night=ss(t,95.35,107.7),dusk=(.548*(1-ss(t,4,18))+ss(t,57,82))*(1-night);
 const near=.1+2*ss(y,40,123)*(1-ss(t,6,9));
 // Keep the constellation at full brightness while the train runs at 10 m/s.
 const heldStars=ss(t,133.5,136.15);
 return {time:t,near,heldStars,duration:FILM_DURATION,g,eye,aim,fov,dusk,night,phase,doorX:eye.clone().sub(point(d+8)).applyAxisAngle(new V3(0,1,0),(d+8)/RAD).x}
}
