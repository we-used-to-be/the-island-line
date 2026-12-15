  var Re = (i) => document.getElementById(i), hn = Re("world"), Tl = Re("ui"), Rl = Re("error"), wl = [...document.querySelectorAll("nav button")], { clamp: Ve, lerp: ni, degToRad: Fg } = Ze, _i = B, qs = new URLSearchParams(location.search), wh = qs.has("at"), Ah = qs.has("qa"), Eh, Th;
  // Some touch browsers re-hit-test synthetic clicks *after* pointerup.
  // Do not let the gesture that revealed the toolbar press a hidden button.
  let waking=false;
  window.addEventListener('pointerdown',e=>{
    waking=e.target===hn&&document.body.matches('.idle.resting.touring:not(.adjusting,.cinema,.screening)')
  },true);
  window.addEventListener('click',e=>{
    if(waking&&e.detail>0){e.preventDefault();e.stopImmediatePropagation()}
    waking=false
  },true);
  window.addEventListener('keydown',()=>{waking=false},true);
  function Ch() {
    wh || (document.body.classList.remove("idle"), clearTimeout(Th), Th = setTimeout(() => document.body.classList.add("idle"), 4800));
  }
  for (let i of ["pointerdown", "pointermove", "keydown", "wheel"]) window.addEventListener(i, Ch, { passive: true });
  function Xs(i) {
    Re("toast").textContent = i, Re("toast").classList.add("show"), clearTimeout(Eh), Eh = setTimeout(() => Re("toast").classList.remove("show"), 2400);
  }
  function Il(i) {
    Rl.hidden = false, Rl.textContent = i, document.body.classList.add("loading");
  }
  function Cl(i, t, e, n) {
    let s = Re(i);
    s.setAttribute("aria-pressed", t), s.title = e + " · " + n, s.setAttribute("aria-label", e);
  }
  function Og() {
    let i = window.AudioContext || window.webkitAudioContext;
    if (!i) throw Error("AudioContext unavailable");
    let t = new i(), e = t.createGain();
    e.gain.value = 0, e.connect(t.destination);
    let n = 12.5, s = t.createBuffer(2, Math.round(n * t.sampleRate), t.sampleRate);
    const percussion=t.createBuffer(2,s.length,t.sampleRate),level=t.createGain();level.connect(e);
    for (let a = 0; a < 2; a++) {
      let o = s.getChannelData(a),tap=percussion.getChannelData(a), c = 0, l = 0, u = 0;
      for (let d = 0; d < o.length; d++) {
        let h = d / t.sampleRate, f = h / n * 2 * Math.PI, g = Math.random() * 2 - 1;
        c += (g - c) * 0.019, l += (g - l) * 0.044, u += (g - u) * 0.18;
        let v = 0.48 + 0.23 * Math.sin(f * 2 + a * 0.15) + 0.16 * Math.sin(f * 3 + 0.9), p = (h + a * 3e-3) % 1.25, m = (y, S) => y < 0 ? 0 : Math.exp(-y * 27) * (1 - Math.exp(-y * 620)) * (0.22 * Math.sin(y * S) + 0.6 * l);
        o[d] = (0.44 * c + 0.26 * u) * v + 0.42 * c;tap[d]=0.46 * (m(p, 495) + 0.78 * m(p - 0.187, 540));
      }
    }
    let r = t.createBufferSource(),clack=t.createBufferSource();clack.buffer=percussion;clack.loop=true;clack.connect(level);clack.start();
    const cue=seasideAudio(t,e),mixIn=islandSound(t,e,level,clack);return r.buffer = s, r.loop = true, r.connect(mixIn.sea), r.start(), { cue,ac: t, listen:mixIn.listen,volume(a) {
      e.gain.setTargetAtTime(a, t.currentTime, 0.16);
    } };
  }
  function Bg() {
    let i = hn.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
    if (!i) {
      Il("这个窗口未启用 WebGL 2。请用新版 Chrome、Edge 或 Safari 打开，并开启图形加速。");
      return;
    }
    let t = document.createElement("canvas");
    t.width = t.height = 128;
    let e = t.getContext("2d"), n = e.createImageData(128, 128), s = 613;
    for (let Q = 0; Q < n.data.length; Q += 4) {
      s = Math.imul(s, 1664525) + 1013904223 >>> 0;
      let it = s >>> 24;
      n.data.set([it, it, it, 255], Q);
    }
    e.putImageData(n, 0, 0), Re("grain").style.backgroundImage = "url(" + t.toDataURL() + ")";
    let r = new Ha({ canvas: hn, context: i, antialias: true });
    r.outputColorSpace = ve, r.toneMapping = Je, r.shadowMap.enabled = true, r.shadowMap.type = fi, r.setClearColor(10673658);
    let a = new ys(), o = new De(42, 1, 0.1, 1600), c = new Is(15661567, 12772843, 1.96), l = new Qi(16775403, 2.25);
    l.position.set(-0.48, 0.63, -0.61).normalize().multiplyScalar(76), l.castShadow = true;
    const touchDisplay=matchMedia('(pointer:coarse)'),maxTexture=i.getParameter(i.MAX_TEXTURE_SIZE);
    let u = l.shadow;
    u.mapSize.setScalar(Math.min(maxTexture,touchDisplay.matches?1024:1536)), Object.assign(u.camera, { left: -40, right: 40, top: 29, bottom: -29, near: 10, far: 143 }), u.camera.updateProjectionMatrix(), u.bias = -18e-5, u.normalBias = 0.022, u.radius = 1.65;
    let d = new Qi(16776178, 0.74);
    d.position.set(-0.25, 0.27, 1), a.add(c, l, l.target, d), Ba.onLoad = () => {
      b = true;
    };
    let route = makeIsland(a), g = Ve(Number(qs.get("at")) || 0, 0, 1e5), v = 0, p = wh, m, y = false, S = false, b = true, w = 0, T = 0, I = 1, _ = new _i(), A = g, W = 1, C = 0, N = 1, U = new _i(), z = new _i(), G = new _i(), k = new _i(), F = new _i(), j = new _i(0, 1, 0), K = new Ls(), st = /* @__PURE__ */ new Map(), ht = /* @__PURE__ */ new Set();
    const light=nightRig(a,route.train,c,l,d);
    let islandSeat=Ah&&qs.get('seat')==='island',postcard=false;
    let targetNight=Number(qs.has('night')),phase=targetNight,initial=phase,fromTime=-2000;
    let targetDusk=Number(qs.has('sunset')&&!targetNight),dusk=targetDusk,previous=dusk;
    let shiftLight=false,cycle=(qs.has('cycle')||!Ah)&&!targetNight&&!targetDusk;
    // Seed only once. Independent of train position, deterministic when seeking.
    // Jitter shared cycle boundaries instead of resetting the light every lap.
    const skySeed=(Ah?(qs.has('seed')?Number(qs.get('seed')):271828):crypto.getRandomValues(new Uint32Array(1))[0])>>>0;
    function dayOffset(i){
      let a=Math.imul(i^skySeed,0x9e3779b1);
      a=Math.imul(a^(a>>>16),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b);
      return ((a^(a>>>16))>>>0)/4294967296*17.5
    }
    const dayStart=i=>177.5*i+dayOffset(i)-dayOffset(0);
    function skyClock(g){
      let index=Math.floor(g/177.5);
      if(g<dayStart(index))index--;else if(g>=dayStart(index+1))index++;
      const elapsed=g-dayStart(index),period=dayStart(index+1)-dayStart(index);
      return {seed:skySeed,index,period,elapsed,fraction:elapsed/period}
    }
    function skyAt(g,visit=false){
      // Fixed light in the six paused postcard compositions only.
      if(visit){
        const t=g%LAP;
        const night=band(t,64,80,103,109.94);
        return [night,band(t,38,55,64,80)+band(t,103,106,106.4,109.97)*(1-night)*.85]
      }
      const f=skyClock(g).fraction;
      const night=band(f,.54,.68,.81,.975);
      const rose=band(f,.81,.91,.922,1)*(1-night)*.86;
      return [night,band(f,.298,.505,.54,.68)+rose]
    }
    if(cycle){[phase,dusk]=skyAt(g);initial=phase;previous=dusk}
    function lampUI(){
      Re('cycle').setAttribute('aria-pressed',String(cycle));
      Re('cycle').textContent=cycle?'自然流转 ✓':'开启流转';

      Cl('night',!cycle&&!!targetNight,cycle?'固定夜晚':targetNight?'切换白天':'切换夜晚','N');
      Cl('sunset',!cycle&&!!targetDusk,cycle?'固定夕阳':targetDusk?'切换白天':'切换夕阳','L');
      document.body.classList.toggle('dark',cycle?phase>.5:!!targetNight);document.body.classList.toggle('sunlit',cycle?dusk>.5:!!targetDusk)
    }
    lampUI();
    function skyMode(n,s,auto=false){
      cycle=auto;shiftLight=true;
      initial=phase;previous=dusk;targetNight=n;targetDusk=s;fromTime=performance.now();b=true;lampUI()
    }
    Re('cycle').onclick=()=>skyMode(0,0,!cycle);
    Re('night').onclick=()=>skyMode(cycle?1:1-targetNight,0);
    Re('sunset').onclick=()=>skyMode(0,cycle?1:1-targetDusk);
// Autonomous world-space camera. The train is only consulted at launch and on reset.
function pilotController(){
 const eye=new V3(),dir=new V3(),stick=Re('stick'),nub=Re('nub');
 // Mode 2: left stick is yaw/throttle; right stick is right/forward.
 let yaw=0,pitch=0;
 const rotation=bindPad(stick,nub),translation=bindPad(Re("lookStick"),Re("lookNub"));
 const mode=()=>v===3;
 let easy=false;
 const rise=holdKey('rise'),sink=holdKey('sink');
 function holdKey(id){
    const el=Re(id);
    const key={id:null,reset(){
      const last=key.id;
      key.id=null;el.classList.remove('pressed');
      if(last!==null&&el.hasPointerCapture(last))el.releasePointerCapture(last)
    }};
    el.onpointerdown=e=>{
      if(!mode()||!easy||key.id!==null)return;
      e.preventDefault();key.id=e.pointerId;el.setPointerCapture(key.id);el.classList.add('pressed')
    };
    for(const name of ['pointerup','pointercancel','lostpointercapture'])
      el.addEventListener(name,e=>{if(e.pointerId===key.id)key.reset()});
    return key
 }
 const padLabel=()=>easy?'左杆移动 · 滑动画面转向和俯仰 · 按住升降':'左杆升降转向 · 右杆移动 · 竖滑俯仰';
 function change(){
   if(easy!==(config.pilot==='easy'))clear();
   easy=config.pilot==='easy';
   Re('flight').classList.toggle('easy',easy);
   Re('pilotName').textContent=easy?'简易':'熟练';
   Re('pilotTip').textContent=padLabel();
   const label=easy?'简易 · 切换为熟练':'熟练 · 切换为简易';
   Re('pilotSwap').title=label;Re('pilotSwap').setAttribute('aria-label',label);
   stick.setAttribute('aria-label',easy?'左杆：前后、平移':'左杆：升降、转向');
 }
 const swap=Re('pilotSwap');
 let armed=null;
 swap.onpointerdown=e=>{
    if(e.pointerType==='touch'&&armed===null){
       e.preventDefault();armed=e.pointerId;swap.setPointerCapture(armed)
    }
 };
 swap.onpointercancel=swap.onlostpointercapture=e=>{if(e.pointerId===armed)armed=null};
 swap.onpointerup=e=>{
    if(e.pointerId!==armed)return;
    armed=null;
    const r=swap.getBoundingClientRect();
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)swap.click()
 };
 swap.onclick=e=>{
   if(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)return;
   if(!mode())return;
   document.querySelector(easy?'[data-pilot=mode2]':'[data-pilot=easy]').click();
   Xs(padLabel());Ch()
 };
 const inputs=()=>easy?[rotation.x,rotation.y,0,Number(rise.id!==null)-Number(sink.id!==null),0]:
                        [translation.x,translation.y,rotation.x,rotation.y,0];
 function clear(){
    translation.reset();rotation.reset();rise.reset();sink.reset();visitor.clear();
    ht.clear();
    for(const id of st.keys())if(hn.hasPointerCapture(id))hn.releasePointerCapture(id);
    st.clear()
 }
 function floor(q){
   const [s,z]=polar(q);
   // Conservative terrain envelope, including rail wires, cliff crowns and village rooftops.
   let base=max(1.52,ground(s,z)+1.92,mix(driveY(s)+3.23,1.52,ss(abs(z-driveZ(s)),3.58,7.7)));
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])base=max(base,ground(s+a*1.56,z+b*1.56)+1.48);
   const zone=(a,b,c,d,u=0)=>band(s,a-u,b,c,d+u);
   const city=zone(244,258,411,426), forest=zone(441,455,663,678);
   base=max(base,12.04*(1-ss(abs(z),2.94,13)),20*city*band(z,-42,-30,-4,7),
        18*city*band(z,16,24,36,49),13*max(zone(303,317,363,377),zone(578,587,633,643))*band(z,-2,1,9,16),
        (ground(s,z)+5.86)*zone(520,535,579,594)*band(z,24,30,94,104),
        7*(1-ss(hypot(q.x+5,q.z+24.5),5.5,10)),8*(1-ss(hypot((q.x+5)*.71,q.z+46),13.5,23)),
        24*forest*band(z,-31,-17,-4,4),19*(1-ss(hypot(q.x+5,q.z+46),5.1,14)));
   return base
 }
 function guard(){
   const dx=eye.x,dz=eye.z-RAD,rad=hypot(dx,dz);
   if(rad>414){eye.x=dx*414/rad;eye.z=RAD+dz*414/rad}
   eye.y=clamp(eye.y,floor(eye),620);
   Re('height').textContent=Math.round(eye.y)+' m'
 }
 function launch(){
   clear();const s=timeline(g).d,aspect=ss(1.46-innerWidth/innerHeight,0,.91);
   eye.copy(point(s-22,23+aspect*6,17+6*aspect));guard();
   dir.subVectors(point(s+2,4,-4),eye).normalize();
   yaw=Math.atan2(dir.x,-dir.z);pitch=Math.asin(dir.y)
 }
 function move(dx,dz,alt,dt=.04){
   const heading=yaw+w;
   const x=eye.x,z=eye.z,px=cos(heading)*dx+sin(heading)*dz,pz=sin(heading)*dx-cos(heading)*dz;
   const ceiling=eye.y+max(0,alt)+dt*10.5;
   eye.x=x+px;eye.z=z+pz;eye.y+=alt;
   if(floor(eye)>ceiling){
     // Approach a cliff instead of teleporting upward over the obstruction.
     let lo=0,hi=1;
     for(let i=0;i<10;i++){
       const f=(lo+hi)*.5;eye.x=x+px*f;eye.z=z+pz*f;
       if(floor(eye)>ceiling)hi=f;else lo=f
     }
     eye.x=x+px*lo;eye.z=z+pz*lo;eye.y=ceiling
   }
   guard();b=true
 }
 function tick(dt){
   const axis=(k,j)=>Number(ht.has(k))-Number(ht.has(j));
   const [roll,forward,turn,lift]=inputs();
   const strafe=axis('KeyD','KeyA')+roll,go=axis('KeyW','KeyS')+forward;
   const climb=clamp(axis('KeyE','KeyQ')+lift,-1,1);
   const dx=axis('ArrowRight','ArrowLeft')+turn,dy=axis('ArrowUp','ArrowDown');
   if(dx||dy){w+=dx*dt*1.36;T=clamp(T+dy*dt*1.14,-1.528-pitch,1.43-pitch);b=true}
   if(!strafe&&!go&&!climb)return;
   const speed=(ht.has('ShiftLeft')||ht.has('ShiftRight')?2.64:1)*dt*(15.4+min(39,eye.y*.31));
   const length=max(1,hypot(strafe,go));
   Tt(strafe*speed/length,go*speed/length,climb*speed*.81,dt)
 }
 function shoot(){
   const a=yaw+w,h=pitch+T;
   U.copy(eye);z.set(sin(a)*cos(h),sin(h),-cos(a)*cos(h)).multiplyScalar(10).add(U);
   o.position.copy(U);o.lookAt(z);o.fov=clamp((62+9*C)*I,24,88);
   o.updateProjectionMatrix();o.updateMatrixWorld()
 }
 function bindPad(el,thumb){
   const pad={x:0,y:0,id:null,reset(){
     const last=pad.id;pad.id=null;pad.x=pad.y=0;
     thumb.style.transform='translate(0,0)';
     if(last!==null&&el.hasPointerCapture(last))el.releasePointerCapture(last)
   }};
   function move(e){
     if(e.pointerId!==pad.id)return;
     const rect=el.getBoundingClientRect(),radius=rect.width*.36;
     const u=(e.clientX-rect.left-rect.width*.5)/radius,v=(e.clientY-rect.top-rect.height*.5)/radius;
     const mag=hypot(u,v),norm=max(1,mag),soft=clamp((mag-.052)/.948,0,1);
     const ratio=soft*(.295+.705*soft)/max(.000001,mag);
     pad.x=u*ratio;pad.y=-v*ratio;
     thumb.style.transform='translate('+u*radius/norm+'px,'+v*radius/norm+'px)'
   }
   el.onpointerdown=e=>{
     if(!mode()||pad.id!==null)return;
     e.preventDefault();pad.id=e.pointerId;el.setPointerCapture(pad.id);move(e)
   };
   el.onpointermove=move;
   for(const name of ['pointerup','pointercancel','lostpointercapture'])
    el.addEventListener(name,e=>{if(e.pointerId===pad.id)pad.reset()});
   return pad
 }
 Re('home').onclick=()=>{if(mode())J(3,false)};
 return {snapshot:()=>({pos:eye.clone(),yaw,pitch}),restore(f){eye.copy(f.pos);yaw=f.yaw;pitch=f.pitch;guard()},launch,clear,tick,shoot,move,eye,get inputs(){return inputs()},get easy(){return easy},padLabel,change,get heading(){return yaw+w},get pitch(){return pitch+T},get floor(){return floor(eye)}}
}
function touristAction(){
  if(v!==6||film||!panel.hidden||book.visible||album.open||Tl.inert)return;
  const result=visitor.action(g,w);
  if(result){
    if(result==='move')Qt();else b=true;
    drone.clear();Jt();
    if(result==='move'&&!visitor.busy&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      hn.animate?.([{opacity:.35},{opacity:1}],{duration:290,easing:'ease-out'})
  }
}
postbox(a);
const mail=railwayPost({
  qa:Ah,photos:(...args)=>book.letterPhotos(...args),visiting:()=>!!returning||!!film,toast:Xs,before:beforeBook,after:afterBook,busy:Jt,
  deliver:(...args)=>deliver(...args)
});
const shells=beachKeepsakes(a,route.shore);
const fares=ticketDesk({
  qa:Ah,away:()=>!!returning||!!film,deliver:(...args)=>deliver(...args),
  scene:()=>({g,rain:weather.state.rain,night:phase,dusk})
});
const visitor=islandVisitor(route,touristAction,mail,()=>!!returning,()=>p,shells,fares);
const drone=pilotController();
const shopRain=buildShopRain(a);
let weather;
function prepareWeather(){
  weather=islandWeather({
    scene:a,refresh:()=>{b=true},
    getSky:()=>({mode:cycle?'auto':targetNight?'night':targetDusk?'sunset':'day',seed:skySeed}),
    setSky:mode=>skyMode(+(mode==='night'),+(mode==='sunset'),mode==='auto')
  })
}
const meteor=buildMeteor(a);
function draw(dt){
  commitSize();Nt();
  const resting=v===6&&!film&&!returning&&visitor.resting;
  if(resting!==document.body.classList.contains('resting'))document.body.classList.toggle('resting',resting);
  light(phase,g,route.center,dusk);route.finish(o);
  weather.update({g,dt,now:performance.now(),camera:o,film:!!film||postcard,paused:p,quality:config.quality,night:phase,view:v,sheltered:v===6&&visitor.sheltered,hidden:Tl.inert});
  route.mist(o,weather.state.rain,!!film||postcard||!!returning);
  const roaming=v===6&&!film&&!postcard&&!returning;
  route.shore.steps(g,roaming?visitor.state:null,weather.state.rain);
  shells.update(g,o,roaming);
  shopRain.update({g,dt,rain:weather.state.rain,night:phase,dusk,quality:config.quality,film:!!film,postcard:postcard||!!returning,camera:o});
  meteor({g,camera:o,night:phase,rain:weather.state.rain,film:!!film,postcard:postcard||!!returning});
  r.render(a,o)
}
    const gear=Re('settings'),panel=Re('settingsPanel'),display=Re('fpsValue'),meter=Re('rateNote');
    const config={quality:'auto',cap:60,meter:'off',pilot:'easy',scale:'100',shadow:'on',meadow:'normal',surface:'natural'};
    const storeKey='beyond.the.blue.display.v6';
    const valid={meter:['off','on'],pilot:['easy','mode2'],quality:['auto','speed','high'],cap:['0','30','60'],scale:['75','85','100'],shadow:['on','off'],meadow:['near','normal','far'],surface:['plain','natural','fine']};
    let seeking=false,history=[],fps=0,lastPaint=-Infinity,nextDue=0,lastTune=0;
    function status(now=performance.now()){
      if(config.meter==='on'){
        const label=p?'0':history.length<2?'—':fps<10?fps.toFixed(1):String(Math.round(fps));
        if(display.textContent!==label)display.textContent=label
      }
      lastPaint=now;
      if(panel.hidden)return;
      meter.textContent=p?'旅程已暂停':history.length<2?'正在采样':config.quality==='auto'?'自动调节分辨率':'渲染分辨率';
      Re('mapSize').textContent=config.shadow==='on'?'阴影 '+u.mapSize.x+' × '+u.mapSize.y:'阴影已关闭';
      Re('resolution').textContent=hn.width+' × '+hn.height;
    }
    function resetStats(){
      fps=0;history=[];nextDue=0;lastPaint=-Infinity;status()
    }
    function record(now){
      if(p||document.hidden)return;
      history.push(now);
      while(history.length>2&&history[1]<now-1100)history.shift();
      if(history.length>1)fps=(history.length-1)*1000/max(.01,now-history[0]);
      if(now-lastPaint>=240)status(now)
    }
    function showPanel(open,focus=false){
      panel.hidden=!open;gear.setAttribute('aria-expanded',String(open));
      document.body.classList.toggle('adjusting',open);
      if(open){drone.clear();status();if(focus)Re('closeSettings').focus({preventScroll:true})}
      else if(focus)gear.focus({preventScroll:true});
      Ch()
    }
    function setOptions(key){
      if(!key||key==='pilot')drone.change();
      route.landscape(config);
      if(key==='scale')ct();
      for(const button of panel.querySelectorAll('[data-pilot],[data-quality],[data-scale],[data-shadow],[data-cap],[data-meadow],[data-surface]')){
        const [field]=Object.keys(button.dataset);
        button.setAttribute('aria-pressed',String(button.dataset[field]===String(config[field])));
      }
      if(!key||key==='quality'){
        N=config.quality==='speed'?.68:1;
        Ft=0;lastTune=qt;ct()
      }
      r.shadowMap.enabled=l.castShadow=config.shadow==='on';r.shadowMap.needsUpdate=true;
      b=true;resetStats()
    }
    function rememberOptions(){
      if(!Ah)try{localStorage.setItem(storeKey,JSON.stringify(config))}catch{}
    }
    function meterState(){
      const visible=config.meter==='on';
      Re('fpsToggle').setAttribute('aria-pressed',String(visible));
      Re('fpsOverlay').hidden=!visible;
      status()
    }
    function initOptions(){
      if(!Ah)try{
        const val=JSON.parse(localStorage.getItem(storeKey));
        if(val)for(const key in valid)if(valid[key].includes(String(val[key])))config[key]=key==='cap'?+val[key]:String(val[key]);
      }catch{}
      Re('fpsToggle').onclick=()=>{
        config.meter=config.meter==='on'?'off':'on';meterState();rememberOptions()
      };
      meterState();
      gear.onclick=e=>showPanel(panel.hidden,e.detail===0);
      Re('closeSettings').onclick=()=>showPanel(false,true);
      panel.addEventListener('click',e=>{
        const chosen=e.target.closest('[data-pilot],[data-quality],[data-scale],[data-shadow],[data-cap],[data-meadow],[data-surface]');
        if(!chosen)return;
        const [key]=Object.keys(chosen.dataset),val=chosen.dataset[key];
        if(!valid[key]?.includes(val)||String(config[key])===val)return;
        config[key]=key==='cap'?+val:val;
        setOptions(key);
        rememberOptions()
      });
      setOptions()
    }



    let sizeDirty=true;
    function ct(){sizeDirty=true;b=true}
    const frameBudget={};
    const touchHelp=hn.getAttribute('aria-label');
    function syncInput(){
      drone.clear();
      hn.setAttribute('aria-label',touchDisplay.matches?touchHelp:
        touchHelp.replace(/无人机简易模式[^。]+。/,'无人机用 WASD 移动，Q 和 E 升降，Shift 加速，R 复位。'));
      ct()
    }
    touchDisplay.addEventListener?.('change',syncInput);syncInput();
    function commitSize(){
      if(!sizeDirty)return;sizeDirty=false;
      W = innerWidth / innerHeight, C = Ze.smoothstep(1.46 - W, 0, 0.91), o.aspect = W;
      // Budget the backing buffer, not CSS layout. Keep the old DPR ceiling
      // on coarse pointers; speed's N=.68 is applied once, before its cap.
      const coarse=touchDisplay.matches,dpr=devicePixelRatio||1,scale=Number(config.scale)/100;
      const maxPixels=coarse||config.quality==='high'?3250000:config.quality==='auto'?1750000:920000;
      const shadowSize=Math.min(maxTexture,coarse||config.quality==='speed'?1024:
          config.quality==='high'?2048:N<.9?1024:1536);
      if(u.mapSize.x!==shadowSize){
        if(u.map){u.map.dispose();u.map=null}
        u.mapSize.setScalar(shadowSize);u.needsUpdate=true;r.shadowMap.needsUpdate=true;
      }
      const area=innerWidth*innerHeight,base=Math.min(dpr,2,Math.sqrt(3250000/area));
      const Q=(config.quality==='auto'?Math.min(base,Math.sqrt(maxPixels/area))*N:
         Math.min(base*N,Math.sqrt(maxPixels/area)))*scale;
      Object.assign(frameBudget,{dpr,coarse,maxPixels,scale,shadowSize,adaptive:N,ratio:Q});
      r.setPixelRatio(Q), r.setSize(innerWidth, innerHeight, false), b = true;status();
    }
    let inspection=null;
    // The reel borrows the scene, never a second renderer or a hidden tab.
    // Keep natural journey time, view, postcard and sky fades parked in place.
    let film=null;
    const filmHUD=Re('filmHUD'),openFilm=Re('filmOpen');
    const mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
    Re('filmLength').textContent=mmss(FILM_DURATION);
    function filmButtons(){
      if(!film)return;
      const play=Re('filmPause');
      play.setAttribute('aria-pressed',String(p));
      play.setAttribute('aria-label',p?'继续宣传片':'暂停宣传片');
      Re('filmSound').setAttribute('aria-pressed',String(y));
      Re('filmSound').setAttribute('aria-label',y?'静音':'开启环境声');
      filmHUD.classList.toggle('still',p);
      const label=mmss(film.time)+' / '+mmss(FILM_DURATION);
      if(Re('filmTime').textContent!==label)Re('filmTime').textContent=label
    }
    function ripple(){
      const el=Re('filmVeil');
      el.getAnimations().forEach(a=>a.cancel());
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
        el.animate([{opacity:1},{opacity:.95,offset:.14},{opacity:0}],{duration:850,easing:'ease-out'})
    }
    // Single source for the simulation clock, lighting and camera. Playback,
    // an exact-frame seek and the photo pass can share this deterministic pose.
    function shotAt(aspect){
      if(film.poseAt!==film.time||film.aspect!==aspect){
        film.pose=filmPose(film.time,aspect);
        film.poseAt=film.time;film.aspect=aspect
      }
      const pose=film.pose;
      g=pose.g;dusk=pose.dusk;phase=pose.night||0;
      return pose
    }
    function seekFilm(t=0,playing=false,clean=true){
      if(t===null){endFilm(false);return}
      if(mail.open||album.open||book.visible||!Number.isFinite(t))return;
      if(!film){
        drone.clear();if(!panel.hidden)showPanel(false);
        visitor.cancel(false);
        film={start:performance.now(),ride:{g,p,v,phase,dusk,N,Ft,lastTune,qt,y,frameStyle,hidden:Tl.inert},time:0};
        document.body.classList.add('screening');
        Tl.inert=true;document.activeElement?.blur?.();
        if(!clean)ripple()
      }
      m?.cue.anchor(g,null,true);
      film.time=clamp(t,0,FILM_DURATION);film.clean=clean;
      filmHUD.hidden=clean;
      p=!playing;v=2;shotAt(innerWidth/innerHeight);
      filmButtons();Vt=0;seeking=true;b=true;resetStats();Jt();Ch()
    }
    function endFilm(fade=true){
      if(!film||album.open)return;
      m?.cue.anchor(g,null,true);
      const {start,ride}=film;
      film=null;filmHUD.hidden=true;
      document.body.classList.remove('screening');
      drone.clear();({g,p,v,phase,dusk,N,Ft,y,frameStyle}=ride);
      lastTune=qt-(ride.qt-ride.lastTune);Tl.inert=ride.hidden;
      Cl('audio',y,y?'关闭环境声':'开启环境声','M');
      fromTime+=performance.now()-start;Vt=0;seeking=true;b=true;
      ct();lampUI();resetStats();Jt();Ch();
      if(fade)ripple()
    }
    function filmToggle(){
      if(!film)return;
      if(p&&film.time>=FILM_DURATION)return seekFilm(0,true,false);
      p=!p;Vt=0;resetStats();Jt();filmButtons();Ch()
    }
    openFilm.onclick=()=>seekFilm(0,true,false);
    Re('filmPause').onclick=filmToggle;
    Re('filmEnd').onclick=()=>endFilm();
    Re('filmSound').onclick=async()=>{await Re('audio').onclick();filmButtons()};
    Re('filmTake').onclick=()=>Re('photo').click();
    Re('filmAgain').onclick=()=>seekFilm(0,true,false);
    function filmKeys(e){
      if(e.ctrlKey||e.altKey||e.metaKey)return;
      if(!film){
        if(e.code!=='KeyV')return;
        if(!e.repeat)openFilm.click()
      }else{
        
        if(!e.repeat){
          if(e.code==='Escape'||e.code==='KeyV')endFilm();
          else if(e.code==='Space')filmToggle();
          else if(e.code==='KeyM')Re('filmSound').click();
          else if(e.code==='KeyH'){film.clean=!film.clean;filmHUD.hidden=film.clean}
          else if(e.code==='KeyP')Re('photo').click();
          else if(e.code==='KeyF')Re('full').click();
          else if(e.code==='KeyR')Re('filmAgain').click();
          else if(e.code==='Enter'&&filmHUD.contains(e.target))e.target.click()
        }
      }
      e.preventDefault()
    }

    function Nt(){
      const pose=film&&shotAt(W);
      nightUniform.value=phase;sunsetUniform.value=dusk;route.animate(g,pose?.heldStars,!!film,visitor.crossing(),postcard,v===6&&!film&&!returning?visitor.kite(g):0);
      if(!film&&visitor.serviceCar()&&v===6){
        Qt();drone.clear();Jt();Re('toast').classList.remove('show');
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
          hn.animate?.([{opacity:.25},{opacity:1}],{duration:310,easing:'ease-out'})
      }
      if(v===6&&!film&&visitor.accept(g,w)){Qt();drone.clear()}
      const depthNear=pose?.near??.1;
      if(o.near!==depthNear){o.near=depthNear;o.updateProjectionMatrix()}
      if(!film)route.longLens(o,0);
      if(film){
        U.copy(pose.eye);z.copy(pose.aim);route.longLens(o,ss(U.y,39,130));
        o.position.copy(U);o.lookAt(z);o.fov=pose.fov;
        o.updateProjectionMatrix();o.updateMatrixWorld();route.flightHeight(U.y)
      }else if(inspection){
        U.fromArray(inspection.eye);z.fromArray(inspection.aim);
        o.position.copy(U);o.lookAt(z);o.fov=inspection.fov;
        o.updateProjectionMatrix();o.updateMatrixWorld();route.flightHeight(U.y)
      }else if(v===6){
        const gaze=visitor.watch(g,w,T);if(gaze)[w,T]=gaze;
        visitor.shoot(o,U,z,g,w,T,I,C);
        if(visitor.car!==null)route.camera(o,U,z,5,g,A,C,W,w,T,I,_,false,postcard,visitor.car);
        route.flightHeight(U.y)
      }else if(v===3){drone.shoot();route.flightHeight(U.y)}else route.camera(o,U,z,v,g,A,C,W,w,T,I,_,islandSeat,postcard);
      if(y){
        const live=!p&&!document.hidden&&!returning&&!film&&!postcard&&!mail.open&&!album.open&&!book.visible;
        m.listen(U,route,g,v,visitor,!!film,postcard,live);
        m.cue(g,!p&&!document.hidden,U,route.traffic())
      }
      l.target.position.copy(!film&&v===6?U:route.center);
      l.position.set(-.48,.63,-.61).normalize().multiplyScalar(76).add(l.target.position);
      l.target.updateMatrixWorld();
    }
    function Jt() {
      const on=y&&!p&&!mail.open&&!album.open&&!book.visible&&!document.hidden;
      m?.cue.anchor(g,route.traffic(),!on);
      m?.volume(on ? v === 1||v===4 ? 0.68 : (v===5||v===6&&visitor.car!==null) ? .26 : .47 : 0);
    }

    const album=Re('album'),frameSwitch=Re('photoFrame'),save=Re('photoSave'),print=Re('print');
    const card=document.createElement('canvas'),deliver=imageDelivery();
    const photoFrames=['白边相框','无框原片','胶片相框'];
    let photoBlob='',ticket=0,place='',moment='',frameStyle=0,startedAt=0;
    function discard(){
      Re('saveHint').textContent='';deliver(save,null);ticket++;if(photoBlob)URL.revokeObjectURL(photoBlob);photoBlob='';
      save.removeAttribute('href');save.setAttribute('aria-disabled','true')
    }

    function filmEdge(c,width,height,left,top,foot,k){
      const W=width+left*2,H=height+top+foot,x=left,y=top+height;
      // Negative strip with two rows of daylight sprocket holes. All ink
      // stays on the stock; no filtering, scaling or cropping the image.
      c.fillStyle='#141a1c';c.fillRect(0,0,W,H);
      c.fillStyle='#242a2b';c.fillRect(0,1,W,k*.012);c.fillRect(0,H-k*.012-1,W,k*.012);
      c.strokeStyle='#564439';c.lineWidth=Math.max(1,k*.002);
      c.strokeRect(x-k*.009,top-k*.009,width+k*.018,height+k*.018);
      const count=Math.max(5,Math.floor(width/(k*.122)));
      const spacing=width/count,ww=Math.min(spacing*.48,k*.061),hh=k*.029;
      c.fillStyle='#e4cab3';c.beginPath();
      for(let i=0;i<count;i++){
        const slot=x+(i+.5)*spacing-ww/2;
        c.roundRect(slot,top*.24,ww,hh,k*.007);
        c.roundRect(slot,H-foot*.30,ww,hh,k*.007)
      }
      c.fill();
      c.textBaseline='middle';
      c.textAlign='left';c.fillStyle='#efc98e';
      c.font='600 '+Math.max(9,k*.034)+'px Georgia,serif';
      c.fillText('THE ISLAND LINE',x,y+foot*.24,width*.44);
      c.fillStyle='#9af1e2';
      c.font='600 '+Math.max(8,k*.023)+'px ui-monospace,monospace';
      const serial=moment.replace(/\D/g,'').padStart(5,'0');
      c.fillText('FILM  /  '+serial,x,y+foot*.48,width*.41);
      c.textAlign='right';
      c.fillStyle='#f4e9d4';c.font='500 '+Math.max(8,k*.032)+'px "Noto Sans CJK SC",sans-serif';
      c.fillText(place,x+width,y+foot*.24,width*.50);
      c.fillStyle='#c4a890';c.font=Math.max(8,k*.022)+'px ui-monospace,monospace';
      c.fillText(moment,x+width,y+foot*.48,width*.49)
    }
    function preview(){
      discard();const check=ticket;
      const style=frameStyle,width=card.width,height=card.height,k=min(width,height);
      const ed=Math.ceil(k*[.039,0,.054][style]),top=style===2?Math.ceil(.082*k):ed;
      const foot=Math.ceil(k*[.131,0,.158][style]);
      print.width=width+2*ed;print.height=height+top+foot;
      const c=print.getContext('2d',{alpha:false});
      if(style===0){
        c.fillStyle='#fff9eb';c.fillRect(0,0,print.width,print.height);
        const y=height+ed+foot*.55;
        c.fillStyle='#863f33';c.beginPath();c.arc(ed+.024*k,y,.021*k,0,TAU);c.fill();
        c.fillStyle='#fff9eb';c.fillRect(ed,y,.053*k,.006*k);c.fillRect(ed,y+.011*k,.053*k,.003*k);
        c.textBaseline='middle';c.fillStyle='#18495b';c.font='italic '+k*.053+'px Georgia,serif';
        c.fillText('The Island Line',ed+.072*k,y,width*.51);
        c.textAlign='right';c.font='500 '+k*.032+'px "Noto Sans CJK SC",sans-serif';
        c.fillText(place,ed+width,y-.017*k,width*.375);
        c.fillStyle='#9e6956';c.font=k*.023+'px Georgia,serif';
        c.fillText(moment,ed+width,y+.024*k,width*.37)
      }else if(style===2)filmEdge(c,width,height,ed,top,foot,k);
      c.drawImage(card,ed,top);
      frameSwitch.setAttribute('aria-pressed',String(style!==1));
      frameSwitch.textContent=photoFrames[style];
      frameSwitch.setAttribute('aria-label','当前：'+photoFrames[style]+'，切换至'+photoFrames[(style+1)%photoFrames.length]);
      save.textContent='正在冲印';
      print.toBlob(blob=>{
        if(ticket!==check||!album.open)return;
        if(!blob){save.textContent='生成失败';return}
        photoBlob=URL.createObjectURL(blob);save.href=photoBlob;
        save.download='The-Island-Line-'+(film?'海岛一日-':'')+moment.replace(/[^0-9]/g,'')+['-Postcard','','-Film-Frame'][style]+'.png';
        save.removeAttribute('aria-disabled');save.textContent='保存照片';deliver(save,blob,s=>Re('saveHint').textContent=s)
      },'image/png')
    }
    Re('photo').onclick=()=>{
      if(mail.open||album.open||book.visible)return;
      if(!panel.hidden)showPanel(false);
      drone.clear();startedAt=performance.now();
      // Submit and copy during this same task, before the compositing step
      // discards the WebGL backbuffer. DOM controls never enter the print.
      draw(0);
      card.width=hn.width;card.height=hn.height;
      card.getContext('2d',{alpha:false}).drawImage(hn,0,0);
      const sky=weather.state.kind;
      const disp=sky==='rain'?'阵雨':phase>.5?'星夜':dusk>.5?'夕照':'晴昼';
      const {d:km,station}=timeline(g);
      place=(v===3?'沿线 · ':'')+book.place()+' · '+disp;
      moment='LAP '+String(Math.floor(g/110)+1).padStart(2,'0')+'   /   '+String(Math.floor(g/60)).padStart(2,'0')+':'+String(Math.floor(g%60)).padStart(2,'0')+'.'+Math.floor(g*10+1e-7)%10;
      if(film){
        place='海岛一日 · '+disp;
        moment='FILM   /   '+mmss(film.time);
        Re('photoClose').textContent='返回短片'
      }else book.captured(card,place,moment);
      album.showModal();preview();Jt()
    };
    frameSwitch.onclick=()=>{frameStyle=(frameStyle+1)%photoFrames.length;preview()};
    Re('photoClose').onclick=()=>{if(book.canLeave())album.close()};
    album.oncancel=e=>{if(!book.canLeave())e.preventDefault()};
    album.addEventListener('close',()=>{
      if(album.open)return;
      book.hide();discard();print.width=card.width=1;print.height=card.height=1;
      if(!film&&!book.visible)fromTime+=performance.now()-startedAt;
      Vt=0;b=true;drone.clear();resetStats();Jt();Ch()
    });
        let returning=null,archiveAt=0;
    function beforeBook(){
      nt(false);
      if(!panel.hidden)showPanel(false);
      drone.clear();archiveAt=performance.now()
    }
    function afterBook(){
      fromTime+=performance.now()-archiveAt;
      Vt=0;b=true;drone.clear();resetStats();Jt();Ch()
    }
    function takeTrip(t,view){
      if(!returning)returning={g,p,v,w,T,I,islandSeat,pan:_.clone(),A,flight:drone.snapshot(),tourist:visitor.snapshot(),shiftLight,cycle,targetDusk,targetNight,phase,dusk,initial,previous,elapsed:archiveAt-fromTime};
      postcard=false;g=t;A=g;if(cycle){[phase,dusk]=skyAt(t,true);initial=phase;previous=dusk;shiftLight=false;fromTime=-2000;lampUI()}J(view,false);postcard=true;et(true);Vt=0;b=true
    }
    function finishTrip(){
      if(!returning)return;
      const keep=returning;returning=null;g=keep.g;A=keep.A;
      islandSeat=keep.islandSeat;J(keep.v,false);w=keep.w;T=keep.T;I=keep.I;_.copy(keep.pan);
      drone.restore(keep.flight);visitor.restore(keep.tourist);
      ({shiftLight,cycle,targetDusk,targetNight,phase,dusk,initial,previous}=keep);
      fromTime=performance.now()-keep.elapsed;lampUI();
      et(keep.p);Vt=0;b=true
    }
    islandFoldout(()=>v===6&&!returning&&!film?{
      eye:o.position,mode:visitor.car!==null?'小汽车':visitor.aboard?'电车':visitor.busy?'车门旁':'漫步'
    }:null,shells);
    const book=journeyBook({
      deliver,time:()=>v===6&&!film?visitor.photoTime(g):g,visiting:()=>!!returning,hidden:()=>Tl.inert,before:beforeBook,busy:Jt,after:afterBook,go:takeTrip,resume:finishTrip,
      open(image,row){
        drone.clear();startedAt=performance.now();
        card.width=image.width;card.height=image.height;card.getContext('2d',{alpha:false}).drawImage(image,0,0);
        place=row.place;moment=row.moment;
        Re('replace').hidden=true;Re('collection').hidden=true;Re('photoClose').textContent='返回相册';Re('registered').textContent='手帖 · '+place.split(' · ')[0];
        album.showModal();preview();Jt()
      }
    });
    Re('collection').onclick=()=>{if(!book.manage?.()){album.close();book.open()}};
function Qt() {
      w = T = 0, _.set(0, 0, 0), I = 1, b = true;
    }
    function seatLabel(){
      const btn=Re('seatSwap');btn.hidden=v!==1;
      btn.textContent=islandSeat?'↔　换到海侧':'↔　换到岛侧';
      btn.title=(islandSeat?'面向岛内':'面向大海')+' · B 换边坐'
    }
    Re('seatSwap').onclick=()=>{
      if(v!==1)return;
      islandSeat=!islandSeat;Qt();seatLabel();drone.clear()
    };
    function leavePostcard(){
      if(!postcard)return;
      postcard=false;
      if(cycle&&returning)skyMode(0,0,true)
    }
    function J(Q, it = true) {
      leavePostcard();
      visitor.cancel();
      if(!panel.hidden)showPanel(false);drone.clear();v=Q;Qt();document.body.classList.toggle("flying",v===3);
      document.body.classList.toggle('touring',v===6);
      if(v===6&&visitor.enter(g,false)&&innerWidth<innerHeight)w=.27;
      seatLabel();if(v===3)drone.launch();
       v === 2 && it && (A = 0), document.activeElement.matches("button") && document.activeElement !== wl[Q] && document.activeElement.blur(), wl.forEach((wt, ut) => wt.setAttribute("aria-pressed", ut === Q)), Jt(), it && v === 3 ? Xs(matchMedia("(pointer:coarse)").matches ? drone.padLabel() : "WASD 飞行 · 拖动转向 · Q 降 E 升 · Shift 加速 · R 复位") : it && v === 1 ? Xs("拖动环顾 · 缩放远眺") : Re("toast").classList.remove("show");
      if(it&&v===6&&visitor.car===null)Xs(touchDisplay.matches?'左杆漫步 · 推出外圈快走 · 拖动环顾':'WASD 漫步 · E 互动 · 斑马线旁可搭车 · R 回站')
    }
    function et(Q) {
      if(!Q)leavePostcard();
      p = Q, resetStats(), Cl("pause", p, Q ? "继续旅程" : "暂停旅程", "空格"), Jt(), b = true;
    }
    function nt(Q) {
      if(Q){drone.clear();showPanel(false)}document.body.classList.toggle("cinema", Q), Tl.inert = Q;
    }
    function Ut(Q, it) {
      let wt = 2.4 / Math.max(320, innerHeight);
      if(v===6&&visitor.busy)return;
      if(v===6&&visitor.car===null){if(Q||it)visitor.releaseLook();w+=Q*wt;T=clamp(T-it*wt,-1.16,1.14);b=true;return}
      if(v===3){w+=Q*wt*.81;T=clamp(T-it*wt*.79,-1.528-(drone.pitch-T),1.43-(drone.pitch-T));b=true;return}
      (Q || it) && (w -= Q * wt, T += (v === 1 || v>=4 ? it : -it) * wt, v === 1 || v>=4 ? (w = Ve(w, -3.14159, 3.14159), T = Ve(T, -0.7, 0.65)) : (w = Ve(w, -0.88, 0.85), T = Ve(T, -0.8, 0.15)), b = true);
    }
    function At(Q) {
      if(v===6)visitor.releaseLook();
      I = Ve(I * Q, v === 3 ? 0.36 : v === 1 ? 0.42 : 0.56, v === 3 ? 1.39 : 1.75), b = true;
    }
    function Tt(Q, it, wt, dt) {
      if(v!==3 || !(Q||it||wt))return;
      drone.move(Q,it,wt,dt);_.copy(drone.eye);b=true;
    }
    function se(Q,elapsed) {
      if(visitor.busy){visitor.step(Q,ht,w,elapsed);b=true;return}
      if(v===6&&visitor.car===null){
        const turn=ht.has('ArrowRight')-ht.has('ArrowLeft'),tilt=ht.has('ArrowUp')-ht.has('ArrowDown');
        if(turn||tilt){w+=turn*Q*1.78;T=clamp(T+tilt*Q*1.18,-1.16,1.14);b=true}
        if(visitor.step(Q,ht,w,elapsed))b=true;
        return
      }
      if(v!==6&&!p)visitor.leaveRoad(Q);
      if(v===3){drone.tick(Q);return}
      if (!ht.size || ![...ht].some((ut) => ut.startsWith("Arrow") || /^Key[WASDQE]$/.test(ut))) return;
      let it = Q * (ht.has("ShiftLeft") ? 85 : 32), wt = (ut, E) => Number(ht.has(ut)) - Number(ht.has(E));
      Tt(wt("KeyD", "KeyA") * it, wt("KeyW", "KeyS") * it, wt("KeyE", "KeyQ") * it), Ut(wt("ArrowLeft", "ArrowRight") * Q * 260, wt("ArrowDown", "ArrowUp") * Q * 180);
    }
    wl.forEach((Q, it) => Q.onclick = () => J(it)), Re("pause").onclick = () => et(!p), Re("audio").onclick = async () => {
      try {
        m ?? (m = Og()), await m.ac.resume(), y = !y, Jt(), Cl("audio", y, y ? "关闭环境声" : "开启环境声", "M"), y && p && Xs("继续旅程时响起环境声");
      } catch {
        Xs("此浏览器不支持环境声");
      }
    }, Re("hide").onclick = () => nt(true);
    let Wt = document.documentElement;
    Wt.requestFullscreen || (Re("full").hidden = true), Re("full").onclick = async () => {
      try {
        await (document.fullscreenElement ? document.exitFullscreen() : Wt.requestFullscreen());
      } catch {
        Xs("请在浏览器菜单中选择全屏");
      }
    }, document.addEventListener("fullscreenchange", () => Cl("full", !!document.fullscreenElement, document.fullscreenElement ? "退出全屏" : "全屏", "F")), window.addEventListener("keydown", (Q) => {
      if(mail.open||album.open||book.visible)return;
      if(film||Q.code==='KeyV'){filmKeys(Q);return}
      if(Q.target===openFilm&&(Q.code==='Space'||Q.code==='Enter'))return;
      if(!Q.repeat&&Q.code==='KeyJ'&&!Q.ctrlKey&&!Q.altKey&&!Q.metaKey){Q.preventDefault();nt(false);book.open();return}
      if([Re('walkAction'),Re('pilotSwap'),Re('folio'),Re('resumeRide'),Re('seatSwap')].includes(Q.target)&&Q.code==='Space')return;
      if((Q.target===Re('photo')||Q.target===Re('sunset'))&&Q.code==='Space')return;
      if(!panel.hidden&&Q.code==='Escape'){Q.preventDefault();showPanel(false,true);return}
      if(((Q.target instanceof Node&&panel.contains(Q.target))||Q.target===gear)&&['Space','Enter'].includes(Q.code))return;
      if(!panel.hidden&&/^(Arrow|Key[WASDQER])/.test(Q.code))return;
      if(v===6&&!Q.repeat&&!Q.ctrlKey&&!Q.metaKey&&!Q.altKey){
        if(Q.code==='KeyE'){touristAction();return}
        if(Q.code==='KeyR'&&!visitor.aboard&&visitor.car===null&&!visitor.busy){drone.clear();visitor.enter(g,true);Qt();if(innerWidth<innerHeight)w=.27;return}
      }
      Q.ctrlKey || Q.metaKey || Q.altKey || ((Q.code === "Space" || Q.code.startsWith("Arrow")) && Q.preventDefault(), ht.add(Q.code), !Q.repeat && (/^Digit[1-7]$/.test(Q.code) ? J(Number(Q.code.at(-1)) - 1) : Q.code === "Space" ? et(!p) : Q.code === "KeyB" && v===1 ? Re("seatSwap").click() : Q.code === "KeyH" ? nt(!Tl.inert) : Q.code === "KeyR" ? J(v) : Q.code === "KeyF" && !Re("full").hidden ? Re("full").click() : Q.code === "KeyC" ? Re("cycle").click() : Q.code === "KeyL" ? Re("sunset").click() : Q.code === "KeyP" ? Re("photo").click() : Q.code === "KeyN" ? Re("night").click() : Q.code === "KeyM" ? Re("audio").click() : Q.code === "Escape" ? nt(false) : Q.code === "Equal" ? At(0.9) : Q.code === "Minus" && At(1.1)));
    }), window.addEventListener("keyup", (Q) => ht.delete(Q.code)), window.addEventListener("blur", () => {
      drone.clear();
    }), hn.oncontextmenu = (Q) => Q.preventDefault(), hn.addEventListener("wheel", (Q) => {
      Q.preventDefault(); if(film)return;At(Math.exp(Ve(Q.deltaY * (Q.deltaMode ? 0.02 : 1e-3), -0.35, 0.35)));
    }, { passive: false }), hn.addEventListener("pointerdown", (Q) => {
      if(film){if(film.clean){film.clean=false;filmHUD.hidden=false}return}
      if(!panel.hidden){showPanel(false);return}
      if (hn.setPointerCapture(Q.pointerId), st.set(Q.pointerId, { x: Q.clientX, y: Q.clientY, moved: 0, right: Q.button === 2 }), st.size > 1) for (let it of st.values()) it.moved = 100;
    }), hn.addEventListener("pointermove", (Q) => {
      let it = st.get(Q.pointerId);
      if (!it) return;
      let wt = Q.clientX - it.x, ut = Q.clientY - it.y;
      if (it.moved += Math.abs(wt) + Math.abs(ut), st.size === 2) {
        let E = [...st.values()].find((X) => X !== it), x = Math.hypot(it.x - E.x, it.y - E.y), L = Math.hypot(Q.clientX - E.x, Q.clientY - E.y);
        Math.min(x, L) > 5 && At(x / L), Tt(-wt * 0.02 * I, ut * 0.02 * I, 0);
      } else st.size === 1 && (it.right && v === 3 ? Tt(-wt * 0.045 * I, ut * 0.045 * I, 0) : Ut(v===3&&!drone.easy&&Q.pointerType==='touch'?0:wt, ut));
      it.x = Q.clientX, it.y = Q.clientY;
    }), hn.addEventListener("pointerup", (Q) => {
      let it = st.get(Q.pointerId);
      it && it.moved < 8 && Tl.inert && nt(false), st.delete(Q.pointerId);
    });
    for (let Q of ["pointercancel", "lostpointercapture"]) hn.addEventListener(Q, (it) => st.delete(it.pointerId));
    window.addEventListener("resize", ()=>{drone.clear();ct()});
    window.addEventListener("orientationchange",drone.clear);
    let Vt = 0, qt = 0, Ft = 0, ae = false;
    document.addEventListener("visibilitychange", () => {
      drone.clear();resetStats();Vt = 0, Jt();
    }), hn.addEventListener("webglcontextlost", (Q) => {
      Q.preventDefault(), ae = true, Il("画面暂时中断，正在恢复…");
    }), hn.addEventListener("webglcontextrestored", () => {
      ae = false, b = true, Vt = 0, Rl.hidden = true, document.body.classList.remove("loading");
    }), initOptions(), prepareWeather(), J(Ve(parseInt(qs.get("view"), 10) || 1, 1, 7) - 1, false), et(p), nt(qs.has("clean")), Ah && (window.blue = { channel:river,streamAt:streamBed,paths:{nodes:walks.nodes,edges:walks.edges,bridge:subway},
    seekFilm,filmPose,inspect(eye,aim,fov=44){inspection=eye?{eye:[...eye],aim:[...aim],fov}:null;b=true;nextDue=0},
    get state() {
      return { t: g, cycle,sky:{...skyClock(g),postcard:cycle&&postcard},journal:book.info,souvenirTicket:fares.data,shells:shells.found,mail:mail.state,night:phase,sunset:dusk, ...route.info(),weather:weather.state,...(v===6?{cameraMode:'visitor',visitor:visitor.state}:{}),film:film?{active:true,time:film.time,phase:film.pose.phase,duration:FILM_DURATION,g,doorX:film.pose.doorX}:{active:false},...(film?{cameraMode:'film'}:{}),seat:islandSeat?"island":"sea", ...(v===3?{cameraMode:"flight"}:{}),view: v, frames: qt, paused: p, audio: y,soundEvents:m?.cue.history||[], flight:v===3?{mode:config.pilot,heading:drone.heading,tilt:drone.pitch,groundLimit:drone.floor,inputs:drone.inputs}:null, yaw: w, pitch: T, zoom: I, pan: _.toArray(), eye: U.toArray(), aim: z.toArray(), fov: o.fov, draws: r.info.render.calls, triangles: r.info.render.triangles, quality: N, display:{...frameBudget,actualShadow:config.shadow==='on'?u.map?.width||0:0}, meadow:{...route.meadow}, settings:{...config},fps,pixels:[hn.width,hn.height] };
    }, scene: a, camera: o, renderer: r, seek(Q) {
      if(film)endFilm(false);postcard=false;et(true), A = g = Q, b = true,seeking=true;
    } });
    if(Ah&&qs.has('film'))seekFilm(Number(qs.get('film')));
    function R(Q) {
      requestAnimationFrame(R);
      if(ae||document.hidden||mail.open||book.visible||album.open){Vt=0;nextDue=0;return}
      const interval=config.cap?1000/config.cap:0;
      // Skip the GPU pass, not the journey time; keep cadence on 90/120/144 Hz displays.
      if(interval&&Q+.55<nextDue&&!seeking)return;
      seeking=false;nextDue=interval?(nextDue||Q)+interval:0;
      if(interval&&nextDue<=Q+.55)nextDue=Q+interval;
      const wasFilm=!!film,it=Vt?max(0,(Q-Vt)*.001):0;
      Vt=Q;
      if(film){
        if(!p){
          film.time=min(FILM_DURATION,film.time+it);
          if(film.time>=FILM_DURATION)endFilm()
        }
        if(film&&Math.floor(film.time)!==Math.floor(film.time-it))filmButtons()
      }else{
      se(min(.1,it),it);
      if(!p){g+=it;A+=it}
      if(!p||b||shiftLight||(!cycle&&(phase!==targetNight||dusk!==targetDusk))){
        const [n,e]=cycle?skyAt(g,postcard):[targetNight,targetDusk],alpha=ss(Q-fromTime,0,940);
        shiftLight=alpha<1;const before=phase>.5,glow=dusk>.5;
        if(phase!==n||dusk!==e){
          phase=mix(initial,n,alpha);dusk=mix(previous,e,alpha);b=true;
          if(cycle&&(before!==(phase>.5)||glow!==(dusk>.5)))lampUI()
        }
      }
      }
      if(p&&!b)return;if(!film)book.tick(p||wasFilm?0:it);
      draw(it);
      qt++;b=false;record(performance.now());
      if(!S){S=true;document.body.classList.remove("loading");Ch();Vt=0}
      if(!p&&!Ah&&config.quality==='auto'&&qt-lastTune>(touchDisplay.matches?24:8)){
        const target=max(.042,interval*.00132);
        if(touchDisplay.matches){
          Ft=it>target?min(Ft+1,29):it>0&&it<target*.86?max(Ft-1,-138):0;
          if(Ft>=28&&N>.68||Ft<=-135&&N<1){
            N=clamp(Ft>0?N*.83:N/.83,.68,1);lastTune=qt;Ft=0;ct()
          }
        }else{
          // A hybrid device may bring a fractional tier from coarse mode.
          const tier=N<.755?.68:N<.915?.83:1;
          if(tier!==N){
            N=tier;Ft=0;lastTune=qt;ct()
          }else{
            // Do not bank smooth frames against a future overload. Retain
            // the longer recovery window and the original resize cooldown.
            if(it>target)Ft=N>.68?max(0,Ft)+1:min(0,Ft+1);
            else if(it>0&&it<target*.86)Ft=max(N===1?0:-135,Ft-1);
            else Ft=0;
            if(Ft>=12||Ft<=-135){
              N=Ft>0?(N===1?.83:.68):(N===.68?.83:1);
              lastTune=qt;Ft=0;ct()
            }
          }
        }
      }
    }
    requestAnimationFrame(R);
  }
  try {
    Bg();
  } catch (i) {
    Il("画面初始化失败，请使用支持 WebGL 2 的新版浏览器。"), console.error(i);
  }
