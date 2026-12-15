// Six moments, driven only by the shared route clock. No imported media.
function starChart(){
 const map=document.createElement('canvas');map.width=1024;map.height=416;
 const c=map.getContext('2d');
 const paths=[
 [[79,227],[125,176],[217,131],[335,118],[438,121],[501,96],[544,117],[648,125],[732,150],[814,149],[879,110],[925,104],[968,123],[926,153],[897,168],[937,213],[907,242],[865,212],[828,177],[745,187],[608,249],[533,271],[497,317],[443,355],[421,359],[432,310],[454,271],[343,276],[214,267],[126,247],[79,227]],
 [[432,310],[533,271],[563,226]],[[79,227],[198,229],[295,246],[382,250]],[[217,131],[206,87],[157,68]],[[206,87],[235,46],[269,38]]];
 c.lineCap='round';c.strokeStyle='#b5efff8a';c.lineWidth=2.18;
 paths.forEach(line=>{c.beginPath();c.moveTo(...line[0]);for(let j=1;j<line.length;j++){const [x,y]=line[j],[u,v]=line[j-1];c.quadraticCurveTo((x+u)/2+(v-y)*.043,(y+v)/2+(x-u)*.043,x,y)}c.stroke()});
 const put=(x,y,k)=>{
   const aura=c.createRadialGradient(x,y,0,x,y,7*k);
   aura.addColorStop(0,'#ffffef');aura.addColorStop(.14,'#d5fcff');aura.addColorStop(.29,'#a8e7ff74');aura.addColorStop(1,'#62b6ff00');
   c.fillStyle=aura;c.fillRect(x-7*k,y-7*k,14*k,14*k);
   if(k>3){c.fillStyle='#fffbf4c9';c.fillRect(x-3*k,y-.84,6*k,1.68);c.fillRect(x-.84,y-3*k,1.68,6*k)}
 };
 paths.forEach((line,n)=>line.forEach(([x,y],i)=>put(x,y,n===0&&i%4===1?3.87:n===0?1.6+.58*sin(17*i):1.66)));
 put(265,195,3.52);
 const tex=new THREE.CanvasTexture(map);tex.flipY=false;return tex
}
function summerVillage(b,woodland,arc){
 const line=0x365560;
 if(woodland){
   for(const x of [-18,-15.45,-12.9,-10.35,10.33,12.71,15.14,17.49,19.98]){
     const z=3.12,y=7.649-.079*cos(x*6);
     b.rod([x,8.43,z],[x,y+.304,z],.015,line);
     for(let i=-5;i<5;i++){
       const r=j=>.263*sqrt(1-(j/6)**2);
       b.rod([x,y+.063*i,z],[x,y+.063*(i+1),z],r(i),0xffdfa9,12,r(i+1),false,glowWindows[x<0?0:1]);
       if(i%2===0)b.rod([x,y+.063*i,z],[x,y+.063*i+.011,z],r(i)+.012,0xb85a38,12,r(i)+.012,false)
     }
     for(const k of [-1,1])b.rod([x,y+.307*k,z],[x,y+.365*k,z],.175,line,10,.162);
     b.rod([x,y-.33,z],[x,y-.541,z],.021,0xc84c32,6,.035);
     lampSpecs.push([arc+x,y,z-.24,2.5])
   }
 }else{
   // Enamel station clock facing the waiting seat.
   const x=12.95,z=6.96;
   b.rod([x,8.47,z],[x,7.506,z],.04,line);
   b.rod([x,7.163,z+.062],[x,7.163,z-.062],.406,line,36);
   b.rod([x,7.163,z-.069],[x,7.163,z-.081],.365,0xfffbed,36);
   const h=(a,r)=>[x+sin(a)*r,7.163+cos(a)*r,z-.094];
   for(let i=0;i<12;i++)b.rod(h(i*PI/6,.288),h(i*PI/6,.332),.013,line,5);
   b.rod(h(0,0),h(PI/2,.222),.021,line);b.rod(h(0,0),h(PI*.84,.302),.013,line);
   b.rod([x,7.163,z-.111],[x,7.163,z-.139],.046,0xa93b2a,9);
   for(const [x,z] of [[9.91,6.38],[5.77,6.54]]){
     b.box(x,5.53,z,1.06,.4,.58,0x98522e);
     b.box(x,5.74,z,1.13,.083,.611,0xca8452);
     for(let i=0;i<14;i++){
       const X=x+(i%7-3)*.147,Z=z+(i<7?.134:-.14),Y=5.921+.196*sin(i*7.74)**2;
       blob(b,X,Y-.12,Z,.167,.176,.122,i%2?0x468041:0x6b9637,5);
       blob(b,X,Y+.046,Z,.098,.087,.099,[0xe94b37,0xffbc37,0xfff9d3][i%3],6)
     }
   }
   // Striped shop bunting running above the flowers, behind the waving arm.
   for(let i=0;i<8;i++){
     const x=9.59+i*.81,y=u=>8.169-.32*sin((i+u)*PI/8);
     b.rod([x,y(0),7.29],[x+.81,y(1),7.29],.013,line,5);
     b.quad([x+.07,y(.08),7.29],[x+.408,y(.5)-.522,7.21],[x+.409,y(.5)-.522,7.21],[x+.74,y(.91),7.29],[0xe85635,0xf6b535,0x128b9c,0xfffbe3][i%4])
   }
 }
}
function summerScenes(scene){
 const b=new El(),rng=_l(92448);
 // The cotton kite is a continuously deformed loft with twin silk streamers.
 const rose=0xe64a30,sun=0xffb341,rice=0xfff4cf,ink=0x133f55;
 const verts=[[0,.04],[.57,.66],[1.19,.89],[2.23,.935],[3.18,.79],[4.42,.52],[5.26,.245],[5.76,.156],[6.48,.654],[6.91,.93]];
 const side=(n,j)=>{
   const [x,r]=verts[n],a=j*PI/8;
   return [x,r*cos(a),.62*r*sin(a)]
 };
 for(let i=1;i<verts.length;i++)for(let j=1;j<=16;j++){
   const col=i===1||i===4||i===8?rice:i===7||i===9?rose:i===6?sun:i===5?j%2?0xf56d20:0xff9845:rose;
   b.quad(side(i-1,j-1),side(i-1,j),side(i,j),side(i,j-1),col)
 }
 for(const k of [-1,1]){
   for(const [r,c,d] of [[.316,rice,.58],[.213,ink,.615],[.068,rice,.635]])
     b.rod([1.31,.05,k*(d-.19)],[1.31,.05,k*d],r,c,18,r,true);
   for(let j=0;j<22;j++){
     const ribbon=(a,u)=>[6.8+.188*a,k*(.785-.011*a)+u*.097,0];
     b.quad(ribbon(j,-1),ribbon(j+1,-1),ribbon(j+1,1),ribbon(j,1),k>0?rose:sun)
   }
 }
 b.quad([3.1,.7,0],[3.53,1.512,0],[4.47,.44,0],[3.61,.477,0],rose);
 const kite=b.finish(scene,'Koi • summer winds');
 const geom=kite.children[0].geometry,att=geom.attributes.position,rest=att.array.slice();
 geom.boundingSphere.radius+=3;
 const tether=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:17},()=>new V3())),new THREE.LineBasicMaterial({color:0x6a695a,transparent:true,opacity:.63}));
 tether.frustumCulled=false;tether.name='Kite • tether';scene.add(tether);
 const anchor=point(185,ground(185,-21)+1.4,-21);
 const rod=new El();rod.rod(anchor.toArray(),point(185,anchor.y-1.8,-21).toArray(),.037,0x8c7043,7,.056);rod.finish(scene,'Wind post');
 const delta=new V3();
 const tex=document.createElement('canvas');tex.width=tex.height=96;
 const ctx=tex.getContext('2d'),glow=ctx.createRadialGradient(48,48,0,48,48,48);
 for(const [p,c] of [[0,'#fff'],[.09,'#fffbe3'],[.24,'#ffe37594'],[.5,'#ffe58729'],[1,'#ffffcf00']])glow.addColorStop(p,c);
 ctx.fillStyle=glow;ctx.fillRect(0,0,96,96);
 const fireMap=new THREE.CanvasTexture(tex);
 const particles=(n,tint,size,mode)=>{
   const verts=[],seed=[];
   for(let i=0;i<n;i++){
     const pos=mode===0?point(609+rng()*25,5.55+rng()*2.6,3.97+rng()*5.5):
      point(556+(rng()-.5)*14,4.15+rng()*2.35+12*(i%2),40.1+12*(i%2)+rng()*1.4);
     verts.push(...pos.toArray());seed.push(i*15.451)
   }
   const g=new THREE.BufferGeometry();g.setAttribute('position',new pe(verts,3));g.setAttribute('seed',new pe(seed,1));
   const m=new he({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{flake:{value:fireMap},uSec:{value:0},tint:{value:new THREE.Color(tint)},size:{value:size},fire:{value:1-mode}},
    vertexShader:`
      uniform float size,uSec,fire;attribute float seed;varying float power;
      void main(){
       float x=uSec+seed;
       vec3 p=position+vec3(.47*sin(.97*x),.3*cos(1.214*x),.32*sin(.853*x));
       vec4 v=modelViewMatrix*vec4(p,1.);
       gl_Position=projectionMatrix*v;
       gl_PointSize=clamp(size/max(.2,-v.z),1.,80.);
       power=(.12+.88*pow(.5+.5*sin(1.761*x),3.))*smoothstep(.9,2.7,-v.z)*(1.-smoothstep(45.,94.,-v.z));
      }`,
    fragmentShader:`
      uniform sampler2D flake;uniform float fire,night,sunset;uniform vec3 tint;varying float power;
      void main(){
       float lum=mix(.16*(1.-.6*night),night,fire);
       gl_FragColor=vec4(tint,texture2D(flake,gl_PointCoord).a*power*lum);
      }`});
   m.uniforms.night=nightUniform;m.uniforms.sunset=sunsetUniform;
   const mesh=new THREE.Points(g,m);scene.add(mesh);mesh.name=mode===0?'Fireflies':'Falls veil';return mesh
 };

// Narrow atmospheric ribbons in real space. Occlusion is resolved by terrain depth.
 function ribbon(kind){
   const geom=new THREE.PlaneGeometry(1,1);geom.translate(.5,0,0);
   const mat=new he({transparent:true,side:ge,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{mode:{value:kind},time:{value:0}},vertexShader:`
     varying vec2 st;
     void main(){st=uv;vec3 p=position;p.y*=mix(.056,1.,uv.x);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`
      varying vec2 st;uniform float mode,time,night,sunset;
      void main(){
        float v=abs(st.y-.5)*2.;
        float profile=(1.-smoothstep(.04,.99,v))*(1.-smoothstep(.0,1.,st.x));
        float glow=.24*night;
        if(mode>.5){
          glow=(.078+.105*sunset)*(1.-night)*(.68+.28*cos(24.*st.y+sin(.4*time))+.12*cos(55.*st.y));
          profile*=smoothstep(.005,.32,st.x);
        }
        gl_FragColor=vec4(1.,.83,.529,glow*profile);
      }`});
   mat.forceSinglePass=true;
   const obj=new THREE.Mesh(geom,mat);scene.add(obj);return obj
 }
 const cape=ribbon(0),fallray=ribbon(1);
 cape.scale.set(48,8.4,1);cape.position.set(-3.79,11.96,-45.55);cape.name='Fresnel • sea lane';
 fallray.scale.set(36,16,1);fallray.position.copy(point(570,28,40));fallray.name='Dawn • falls';
 fallray.rotation.set(0,-556/RAD,PI+.855,'YXZ');

 const bugs=particles(52,0xfdee89,144,0),mist=particles(97,0xffe9cf,2960,1);
 // Update poses on the journey clock, then deform only the pieces the
 // current camera may see. Edge frames use the original geometry math.
 const cone=new THREE.Frustum(),clip=new THREE.Matrix4();
 const balloon=new THREE.Sphere(),lineBounds=new THREE.Box3();
 let pendingTime=0,pendingReach=0,meshTime=NaN,meshReach=NaN,lineTime=NaN,lineReach=NaN;
 function bendKite(t,extension){
   for(let i=0;i<att.count;i++){
     const x=rest[3*i],f=ss(x,1.5,8);
     att.setXYZ(i,x,rest[3*i+1]+f*(1+.43*extension)*(.651*sin(x*1.5-t*5.31)-.17*max(0,x-6.94)),rest[3*i+2]+f*(.43+extension*.39)*sin(1.3*x-5.17*t))
   }
   att.needsUpdate=true;geom.computeVertexNormals();
 }
 function bendString(t,extension){
   const p=tether.geometry.attributes.position;
   for(let i=0;i<=16;i++){
     delta.lerpVectors(anchor,kite.position,i/16);const sag=sin(i*PI/16);
     delta.y-=(1.05+.61*extension)*sag;delta.z+=extension*sag*.67*sin(2.3*t-i*.11);
     p.setXYZ(i,delta.x,delta.y,delta.z)
   }
   p.needsUpdate=true
 }
 function wind(g,extension=0){
   pendingTime=g;pendingReach=extension;
   const n=nightUniform.value,t=g;
   bugs.material.uniforms.uSec.value=mist.material.uniforms.uSec.value=g;
   bugs.visible=n>.01;cape.visible=n>.01;
   cape.rotation.set(0,PI+.79*(g-102.7),-.041,'YXZ');
   fallray.material.uniforms.time.value=g;fallray.visible=n<.95;
   kite.position.copy(point(188+1.34*sin(t*1.051),15.4+.689*sin(1.453*t)+extension*(2.8+.63*sin(t*2.01)),-25.1-extension*(10.4+.85*cos(t*1.51))));
   kite.rotation.set(.05*sin(t),-188/RAD+.091*sin(t),.21+sin(1.24*t)*.105-.34*extension);
 }
 wind.finish=camera=>{
   clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   cone.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth);
   // An enlarged rest sphere bounds the extended, swaying tail.
   balloon.radius=geom.boundingSphere.radius+.2;
   balloon.center.copy(geom.boundingSphere.center).applyQuaternion(kite.quaternion).add(kite.position);
   kite.visible=cone.intersectsSphere(balloon);
   // The line remains eligible when either endpoint is off screen.
   lineBounds.min.copy(anchor).min(kite.position);
   lineBounds.max.copy(anchor).max(kite.position);
   lineBounds.expandByScalar(.12);
   lineBounds.min.y-=1.05+.61*abs(pendingReach);
   lineBounds.min.z-=.67*abs(pendingReach);lineBounds.max.z+=.67*abs(pendingReach);
   tether.visible=cone.intersectsBox(lineBounds);
   if(kite.visible&&(meshTime!==pendingTime||meshReach!==pendingReach)){
     bendKite(pendingTime,pendingReach);meshTime=pendingTime;meshReach=pendingReach
   }
   if(tether.visible&&(lineTime!==pendingTime||lineReach!==pendingReach)){
     bendString(pendingTime,pendingReach);lineTime=pendingTime;lineReach=pendingReach
   }
 };
 return wind
}
function seasideAudio(ac,parent){
 let last=NaN,rel=NaN,bus=ac.createGain(),hold=0;
 bus.connect(parent);
 const history=[];
 // Two stereo layers synthesized at opt-in: the slow pressure front and
 // short, bright breaking foam. One shared buffer for all four contacts.
 const surge=ac.createBuffer(2,Math.ceil(ac.sampleRate*2.43),ac.sampleRate);
 for(let k=0;k<2;k++){
   const data=surge.getChannelData(k);let low=0,mid=0,sub=0,grain=0;
   const rand=_l(71173+19*k);
   for(let i=0;i<data.length;i++){
     const t=i/ac.sampleRate,w=2*rand()-1;
     sub+=min(.9,295/ac.sampleRate)*(w-sub);low+=min(.9,2400/ac.sampleRate)*(w-low);
     mid+=min(.9,12300/ac.sampleRate)*(w-mid);grain+=min(.9,32/ac.sampleRate)*(w-grain);
     const pulse=.87+.13*sin(15*t+k)+1.68*grain;
     const thud=(1-exp(-67*t))*exp(-6.7*t);
     const foam=(1-exp(-15*t))*exp(-2.44*t)*pulse;
     data[i]=clamp(thud*(2.24*sub+1.19*low+.155*sin(2*PI*(45*t+3.1*(1-exp(-17*t)))))+
                      foam*(.81*low+.174*(mid-low)+.057*w),-.91,.91)*(1-ss(t,2.21,2.43))
   }
 }
 function splash(gain,rate,delay){
   const burst=ac.createBufferSource(),power=ac.createGain();
   burst.buffer=surge;burst.playbackRate.value=rate;
   power.gain.value=gain;burst.connect(power);power.connect(bus);
   burst.onended=()=>{burst.disconnect();power.disconnect()};
   burst.start(ac.currentTime+delay)
 }
 function split(){ // Do not resume the middle of a previous cue after a pause.
   if(hold<=ac.currentTime)return;
   const old=bus;old.gain.setTargetAtTime(0,ac.currentTime,.023);
   bus=ac.createGain();bus.connect(parent);hold=0;
   setTimeout(()=>old.disconnect(),340)
 }
 function log(type,at,volume,distance,delay=0){
   if(!Ah)return;
   history.push({type,at,volume,distance,when:ac.currentTime+delay});if(history.length>40)history.shift()
 }

 function note(low,high,duration,gain,wave='sine',delay=0){
  const at=ac.currentTime+delay,osc=ac.createOscillator(),env=ac.createGain();
  osc.type=wave;osc.frequency.setValueAtTime(low,at);osc.frequency.exponentialRampToValueAtTime(high,at+duration*.6);
  env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(gain,at+.027);env.gain.exponentialRampToValueAtTime(.0001,at+duration);
  hold=max(hold,at+duration);osc.connect(env);env.connect(bus);osc.onended=()=>{osc.disconnect();env.disconnect()};osc.start(at);osc.stop(at+duration+.06)
 }
 // Evaluate both real arc-length tables 1.25 s ahead. The threshold
 // follows every encounter, including those across a train-lap boundary.
 const relative=c=>wrapD(c[0].approach-c[1].approach+LEN/2)-LEN/2;
 // A pair of platform speakers per stop. Use the closer one, never a
 // summed pair; this keeps the old melody at its original level on board.
 const speakers=STOPS.map(({s,arrival},i)=>({
   points:[point(s-9,7.66,4.62),point(s+9,7.66,4.62)],
   at:arrival+(i?.52:.43),chime:i?[659.25,493.88,587.33]:[587.33,739.99,880],
   closing:arrival+7.88
 }));
 const cue=(g,active,eye,cars)=>{
   const gap=relative(cars);
   if(active&&g>last&&g-last<2.1){
     const hit=t=>Math.floor((g-t)/LAP)!==Math.floor((last-t)/LAP);
     for(const {points,at,chime,closing} of speakers){
       // The visitor boarding window ends at +7.41 s. The doors start
       // sliding at +9 s. Discard stale cues following a stalled frame.
       const arriving=hit(at),t=arriving?at:closing;
       if(!arriving&&!hit(closing))continue;
       const when=Math.floor((g-t)/LAP)*LAP+t;
       if(g-when>(arriving?.88:.53))continue;
       const distance=min(eye.distanceTo(points[0]),eye.distanceTo(points[1]));
       const level=1-ss(distance,10,arriving?46:33);
       if(level<.01)continue;
       if(arriving){
         chime.forEach((f,i)=>{
           note(f,f,1.15,.112*level,'sine',i*.235);
           note(f*2.012,f*2,.52,.023*level,'sine',i*.235)
         });
         log('arrival',when,.112*level,distance)
       }else{
         // A short, soft descending pair rather than a second tune.
         note(987.77,987.77,.221,.056*level);
         note(739.99,739.99,.291,.05*level,'sine',.245);
         log('doors-closing',when,.056*level,distance)
       }
     }
     let start=null;
     for(const [type,t,x,z,volume,rate] of [
      ['splash-nose',6.75,73.49,-1.91,.44,1.21],
      ['splash-body',6.96,70.15,-3.60,.89,.946],
      ['splash-tail',7.49,67.26,-4.25,.67,1.046],
      ['splash-tip',7.72,73.51,-.07,.36,1.37]
     ]){
       if(!hit(t))continue;
       const distance=hypot(eye.x-x,eye.y,eye.z-z),gain=volume*(1-ss(distance,27,178));
       if(gain<.004)continue;
       const delay=start===null?0:t-start;start??=t;
       hold=max(hold,ac.currentTime+delay+2.43/rate);
       splash(gain,rate,delay);log(type,Math.floor((g-t)/LAP)*LAP+t,gain,distance,delay)
     }
     // Continuous signed lane difference on the closed road. Reject the
     // opposite-side seam, seeks, resumption and backwards motion.
     if(rel<0&&gap>=0&&gap-rel<110){
       const at=mix(last,g,-rel/(gap-rel)),source=new V3(...cars[0].world);
       const distance=eye.distanceTo(source),gain=.098*(1-ss(distance,8,100));
       if(gain>.0005){
         note(392,384,.423,gain,'sine');note(493.88,484,.41,gain*.69,'sine',.006);
         note(782,767,.319,gain*.14,'sine',.018);
         log("horn",at,gain,distance)
       }
     }
     if(hit(16.71)||hit(103.31)){
       note(1184,1520,.29,.041);note(1490,871,.69,.037,'sine',.146);
       note(1261,960,.54,.023,'triangle',.886)
     }
   }
   rel=gap;last=g
 };
 cue.anchor=(g,cars,muted)=>{last=g;rel=cars?relative(cars):NaN;if(muted)split()};
 cue.history=history;return cue
}
