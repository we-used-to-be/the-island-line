function whale(scene,uni){
 const b=new El(),navy=0x1d3851,cream=0xdce7df,teal=0x365570;
 const profile=[[-8,.12,.3],[-7.2,.32,.55],[-5,.68,.18],[-3,1.25,.12],[0,1.85,0],[2.5,1.93,0],[4.5,1.61,.08],[6,1.22,.14],[7,.67,.16],[7.37,.32,.17],[7.45,.02,.18]];
 const path=new THREE.CatmullRomCurve3(profile.map(p=>new V3(...p)));
 const rows=path.getPoints(50);
 function surface(i,j,d=0){
  const {x,y:r,z:h}=rows[i],a=j*TAU/48;
  return [x,h+(r+d)*cos(a),(r+d)*sin(a)*.93]
 }
 for(let i=1;i<rows.length;i++)for(let j=0;j<48;j++){
  const col=j>=15&&j<33&&i>11?(j%3?cream:0xaccad0):j>=10&&j<38?navy:teal;
  b.quad(surface(i-1,j),surface(i,j),surface(i,j+1),surface(i-1,j+1),col)
 }
 const trunkCount=b.map.get(Ws).v.length/3;
 for(const side of [-1,1]){
  const tail=(u,v)=>{
   const w=(.296+.94*Math.pow(1-u,.65)+.245*sin(u*PI))*(1-.77*u*u*u*u);
   return [-7.73-1.96*u*u+v*w,.41+u*.79+.32*sin(u*PI)+.12*v,side*(u*3.95)]
  };
  for(let k=0;k<20;k++){
    const a=k/20,h=(k+1)/20;
    for(const j of [-1,1])b.quad(tail(a,0),tail(h,0),tail(h,j),tail(a,j),j===1?teal:navy);
    b.rod(tail(a,-1),tail(h,-1),.048,0xa0c3ce,5,.053,false)
  }
  function flipper(u,v){
   const w=1.13*Math.sqrt(1-u)*(.69+.49*sin(PI*u));
   return [1.42-3.8*u+v*w+sin(u*PI)*.68,-.46-.7*u+.2*sin(PI*u)-v*.082,side*(1.34+3.89*u+.12*v*sin(PI*u))]
  }
  for(let j=0;j<16;j++){
   const a=j/16,h=(j+1)/16;
   for(const q of [-1,1])b.quad(flipper(a,0),flipper(h,0),flipper(h,q),flipper(a,q),q===1?cream:0xc2d9e2);
   if(j%2===0)blob(b,...flipper(a,1),.087,.065,.091,cream,5)
  }
  blob(b,3.03,-.15,side*1.687,.224,.174,.152,0x101322,12);
  b.rod([3.07,-.118,side*1.825],[3.07,-.118,side*1.853],.061,0xffffff);
  for(let k=27;k<50;k++)b.rod(surface(k,side*12),surface(k+1,side*12),.045,0x132235,5,.047,false);
  for(let k=15;k<43;k++)for(let j=0;j<4;j++){
    const arc=side*(16+j*2);
    b.rod(surface(k,arc,.011),surface(k+1,arc,.011),.021,0x81a5b1,5,.021,false)
  }
 }
 b.quad([-3,1.1,.01],[-3.8,2.25,0],[-2.8,2,0],[-1.1,1.44,0],navy);
 const fish=b.finish(scene,'Humpback');
 const attr=fish.children[0].geometry.attributes.position,base=attr.array.slice();
 const hide=fish.children[0],normal=hide.geometry.attributes.normal;
 for(let f=0;f<trunkCount;f++){
  const i=Math.floor(f/192)+(f%4===1||f%4===2?1:0),j=Math.floor(f%192/4)+(f%4>=2?1:0);
  const N=new V3(...surface(i,j)).sub(new V3(rows[i].x,rows[i].z,0)).normalize();
  const axis=new V3(...surface(min(i+1,50),j)).sub(new V3(...surface(max(0,i-1),j)));
  N.x=-N.dot(axis)/max(axis.x,.001);N.normalize();
  normal.setXYZ(f,-N.x,-N.y,-N.z)
 }
 hide.material=Ws.clone();
 hide.material.onBeforeCompile=shader=>{
   shader.uniforms.night=nightUniform;
   shader.fragmentShader='uniform float night;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 luna=normalize(mat3(viewMatrix)*vec3(.922,.149,-.344));
     float silver=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.1);
     float key=.34+.66*max(0.,dot(luna,normal));
     outgoingLight+=night*(vec3(.011,.021,.053)+diffuseColor.rgb*.127+vec3(.23,.51,.78)*silver*key);
     #include <opaque_fragment>`)
 };
 const dew=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xc7f8ff}),150);
 dew.frustumCulled=false;scene.add(dew);
 const spray=surfacing(scene,uni,dew),cursor=new THREE.Object3D();
 const drops=Array.from({length:200},()=>[rnd(),rnd(),rnd(),rnd()]);
 return t=>{
  const u=clamp((t-3)/4.6,0,1.09);
  fish.visible=t>3&&t<7.89;
  fish.position.copy(point(42+22*u, -8+21.6*sin(u*PI),-22));
  fish.rotation.set(-1.5*u,-.51,1.12-2.32*u,'YZX');
  dew.visible=fish.visible;
  if(fish.visible){
   fish.rotation.z+=.35*sin(u*PI);
   for(let n=0;n<attr.count;n++){
    const a=ss(-base[n*3],1,10);
    attr.setXYZ(n,base[n*3]+a*.91,base[n*3+1]-a*(2.4+sin(u*6.2)),base[n*3+2]+a*.36)
   }
   attr.needsUpdate=true;
   fish.updateMatrixWorld();
   fish.localToWorld(uni.cetacean.value.set(6.7,.14,0));
   fish.localToWorld(uni.outline.value.set(-6.9,-1.71,.3));
   for(let n=0;n<150;n++){
     const [a,b,c,r]=drops[n],f=(a+t*(.703+.247*r))%1;
     cursor.position.set(-7+12*b-2*f,-1-c-f*1.6,(c-.5)*3.6);
     fish.localToWorld(cursor.position);
     cursor.position.y-=f*f*13;
     cursor.position.x+=f*(.62+.73*b);cursor.position.z+=f*(c-.43)*.66;
     cursor.rotation.set(-.117*f+.11*(c-.5),0,.086+.182*f+.16*(b-.5));
     cursor.scale.set(.021+.047*r,.114+r*.182,.023+.054*r).multiplyScalar(sqrt(sin(PI*f))*(1-.4*f));
     cursor.updateMatrix();dew.setMatrixAt(n,cursor.matrix)
   }
   dew.instanceMatrix.needsUpdate=true;
  }
  if(!fish.visible){uni.cetacean.value.set(0,-99,0);uni.outline.value.copy(uni.cetacean.value)}
  spray(t)
 }
}
function platformAt(scene,stop){
 const {id,s:arc,label,latin}=stop;
 const woodland=id==='B';
 const roof=woodland?0x235957:0x17636c,wood=woodland?0xbd8051:0x975636;
 const b=new ArcBuilder();
 b.box(0,4.04,6.52,44,2.5,9.48,0xc3b29d);b.box(0,5.29,6.52,44,.034,9.48,woodland?0xd3b385:0xe2d3bd);
 b.box(0,5.317,2.18,44,.018,.34,0xffca44);
 for(let x=-22;x<=22;x+=.48)b.box(x,5.332,2.18,.063,.01,.298,0xd19d30);
 for(let x=-22;x<=22;x+=1.46)b.box(x,5.309,6.52,.018,.008,9.47,0x9e8b7e);
 for(const side of [-1,1]){
   const m=side<0?-14:15;
   b.box(m,8.59,5.84,12,.28,6.03,roof);
   if(woodland){
     for(const k of [-1,1]){
       for(let j=0;j<8;j++)b.box(m,9.17-j*.058,5.84+k*(j+.5)*.409,12.26,.129,.439,j%2?0x255f64:0x307471);
     }
     b.box(m,9.27,5.84,12.53,.18,.19,0x194345);
     for(let j=-5;j<=5;j++)b.box(m+j,8.42,5.83,.115,.19,6.19,0xc78854);
   }
   b.box(m,8.49,2.81,12,.13,.18,0xffbd55);
   // Front and rear bents tied by a crossbeam. Keep the waiting path,
   // door thresholds and sightlines clear of every foot.
   for(const z of [3.44,7.53])b.box(m,8.333,z,12.07,.226,.227,wood);
   for(const x of (side<0?[-18.99,-14,-9.02]:[9.54,16.55,20.06])){
     b.box(x,8.216,5.496,.183,.208,5.116,wood);
     for(const z of [3.44,7.53]){
       b.box(x,6.78,z,.174,2.95,.189,wood);
       b.box(x,5.462,z,.283,.311,.294,0x30565c);
       b.box(x,7.824,z,.208,.109,.22,0xf6c87d);
       const k=z<5?1:-1;
       b.rod([x,7.767,z],[x,8.209,z+.718*k],.073,wood,6)
     }
   }
   if(side>0)continue;
   for(let j=0;j<4;j++)b.box(m,5.71,6.1+j*.19,4,.118,.165,0x975636);
   for(let q of [-1,1])b.box(m+q*1.68,5.47,6.43,.20,.53,.49,0x344b59)
 }
 // Slatted waiting seat centred exactly on the coach centreline at rest.
 for(let j=0;j<4;j++)b.box(8,5.644,5.532+j*.141,2.68,.101,.126,wood);
 for(let j=0;j<3;j++)b.box(8,5.839+j*.143,6.113,2.68,.118,.066,wood);
 for(const q of [-1,1]){
   b.box(8+q*1.06,5.49,5.7,.108,.38,.52,0x235659);
   b.box(8+q*1.06,5.844,6.152,.09,.69,.101,0x235659)
 }
 if(woodland){
   for(let k=0;k<57;k++)b.box(-19.53+k*.23,6.59,8.145,.188,2.57,.155,k%3?0xc99667:0xb87547);
   for(let k=0;k<4;k++){
      b.box(-18.2+k*2.63,7.17,8.04,2.21,1.22,.071,0x48746d);
      b.box(-18.2+k*2.63,7.17,7.99,2.09,1.115,.049,0xffdaa9,glowWindows[k%2]);
      b.box(-18.2+k*2.63,7.17,7.94,.06,1.16,.05,wood)
   }
 }
 const sign=Sh(g=>{g.fillStyle='#fffbe1';g.fillRect(0,0,512,128);g.fillStyle='#164d58';g.fillRect(0,95,512,33);g.font='600 67px sans-serif';g.textAlign='center';g.fillText(label,256,76);g.fillStyle='white';g.font='bold 22px sans-serif';g.fillText(latin,256,121)});
 sign.side=THREE.FrontSide;
 for(const x of [-3.48,18.44]){
  b.box(x,6.34,4.64,.083,2.13,.085,0x204859);
  b.box(x,7.675,4.64,2.83,.787,.12,0x15505a);
  for(const side of [-1,1]){
   const z=4.64+side*.078,u=1.37*side;
   b.quad([x-u,7.33,z],[x+u,7.33,z],[x+u,8.02,z],[x-u,8.02,z],0xffffff,sign)
  }
 }
 for(const side of [-1,1]){
  const x=side*9;
  for(let j=0;j<11;j++)b.box(x,4.15-j*.094,11.56+j*.355,4.78,2.26-j*.188,.41,0xb9ae9a);
  for(const k of [-2.27,2.27]){
   const from=[x+k,6.08,11.31],to=[x+k,4.11,15.12];
   b.rod(from,to,.047,0x245563);
   b.rod(from,[x+k,5.1,11.31],.05,0x245563);
   b.rod(to,[x+k,3.3,15.12],.05,0x245563)
  }
 }
 for(let x=-21;x<=21;x+=1.34){
   if(abs(abs(x)-9)<2.72)continue;
   b.box(x,4.17,11.264,.147,2.21,.174,0x8e887b);
   b.box(x,5.16,11.287,1.39,.168,.218,0x948471);
 }
 for(const x of [-19,-14,-9,14,19]){
  b.box(x,8.36,4.62,1.65,.106,.32,0xffdda1,bulbs);
  lampSpecs.push([arc+x,8.24,4.62,2.21])
 }
 b.box(18.44,8.355,4.64,1.21,.175,.396,0x194957);
 b.box(18.44,8.244,4.64,1.08,.101,.31,0xffe3ad,bulbs);
 lampSpecs.push([arc+18.44,8.232,4.827,1.17]);
 for(const x of [-3.48]){
   b.rod([x,8.039,4.64],[x,8.52,4.64],.051,0x24526d);
   b.rod([x,8.09,4.64],[x,8.46,4.64],.163,0xffdb9d,8,.21,true,bulbs);
   b.rod([x,8.46,4.64],[x,8.71,4.64],.334,0x23404c,8,.046);
   lampSpecs.push([arc+x,8.29,4.87,2.91]);
 }
 summerVillage(b,woodland,arc);
 const platform=bend(b.finish(scene,woodland?'Morinohama station':'Naginoura station'),arc);
 platform.children[0].receiveShadow=true;
 const basis=new THREE.Group();
 basis.name=id;basis.position.copy(point(arc+8,0,RAD*(1-cos(5.576/RAD))));
 basis.rotation.y=-(arc+8)/RAD;scene.add(basis);basis.updateWorldMatrix(true,false);
 return basis
}
function station(scene,train){
 const bases=STOPS.map(stop=>platformAt(scene,stop));
 return passengers(scene,train,bases)
}
// One suspended, two-sided board over each platform. It reports the train's
// phase, not permission to board: each door has its own passenger clearance.
function platformBoards(scene,clock){
 for(const [i,stop] of STOPS.entries()){
   const lod=new THREE.LOD(),b=new El(),arc=stop.s+12.45;
   const next=STOPS[1-i].label.replace(/ /g,'');
   const ink=Sh(()=>{},512,128);
   ink.transparent=false;ink.depthWrite=true;ink.side=THREE.FrontSide;
   const frame=0x174955;
   b.box(0,0,0,3.24,.793,.146,frame);
   for(const dir of [-1,1]){
     b.box(dir*1.19,.505,0,.06,.4,.069,frame);
     const z=dir*.079,x=dir*1.574;
     b.quad([-x,-.35,z],[x,-.35,z],[x,.35,z],[-x,.35,z],0xffffff,ink)
   }
   lod.name='Schedule • '+stop.id;
   lod.position.copy(point(arc,7.82,5.48));lod.rotation.y=PI/2-arc/RAD;
   lod.addLevel(b.finish(lod,'Departure board'),0);lod.addLevel(new THREE.Group(),48,.08);
   scene.add(lod);
   // No canvas work for a distant or out-of-frame board. The two faces
   // share one map; upload only on a phase/second change, including seeks.
   let last='';
   ink.onBeforeRender=()=>{
     const since=(clock().t-stop.arrival+LAP)%LAP;
     const status=since<.6?'已到站':since<1.6?'开门中':since<3.42?'先下后上':
       since<7.41?'乘降中':since<9?'即将关门':since<10?'关门中':
       since<11?'即将发车':since<17?'已离站':
       since>=LAP-6?'进站中':Math.ceil(LAP-since)+' 秒到站';
     if(status===last)return;
     lod.userData.status=last=status;
     const c=ink.map.image.getContext('2d');
     c.fillStyle='#103344';c.fillRect(0,0,512,128);
     c.fillStyle=i?'#8de4ba':'#81dcde';c.fillRect(0,0,11,128);
     c.textAlign='center';c.textBaseline='middle';
     c.font='bold 28px sans-serif';c.fillText('下一站',117,28);
     c.fillStyle='#fff8e1';c.font='bold 60px sans-serif';c.fillText(next,117,85,192);
     c.fillStyle='#6e9491';c.fillRect(223,17,2,94);
     c.fillStyle=since>=7.41&&since<11?'#ffac77':'#ffda73';
     c.font='bold 59px sans-serif';c.fillText(status,367,67,253);
     ink.map.needsUpdate=true
   }
 }
}
function makeIsland(scene){
 const uni={apron:{value:0},meadowScale:{value:1},soilQuality:{value:1},shortSky:{value:0},heldStars:{value:0},baleine:{value:starChart()},overview:{value:0},cover:{value:new THREE.CanvasTexture(imprint)},atlas:{value:vg()},sec:{value:0},travel:{value:0}};
 const sky=new le(new Es(1100,40,20),new he({uniforms:uni,vertexShader:vl,fragmentShader:yg,side:Ce,depthWrite:false}));
 sky.renderOrder=101;
 const water=openSea(scene,uni);water.renderOrder=100;
 scene.add(sky,water);scene.fog=new vs(0xbceaff,.0055);
 const cloud=vh(scene),birds=bg(scene),boats=Ag(scene);Sg(scene);
 const launch=mooring(scene),drive=traffic(scene),grass=makeTerrain(scene,uni),train=railway(scene),jump=whale(scene,uni),stop=station(scene,train);
 shore(scene);const shoreWalk=buildShore(scene);harbor(scene);grove(scene);heart(scene);streets(scene);garden.finish(scene);const falls=cascade(scene);uni.cover.value.flipY=false;uni.cover.value.needsUpdate=true;
 const wind=summerScenes(scene),locals=islanders(scene);batchHarbor(scene);sightlines(scene);
 let state;
 platformBoards(scene,()=>state);
 const center=new V3(),yAxis=new V3(0,1,0);
 return {center,train,shore:shoreWalk,mist:falls.mist,locals:locals.state,travellers:()=>state.travellers,drivers:drive,
  meadow:grass.info,
  // Stretch only the far skirt of the existing mesh on the high pass.
  // Keep the near-water sample rate and the original non-film far plane.
  longLens(camera,gain){
    if(uni.apron.value===gain)return;
    uni.apron.value=gain;
    sky.scale.setScalar(1+8.55*gain);
    camera.far=1600+10100*gain;
    camera.updateProjectionMatrix()
  },
  landscape(options){
    uni.meadowScale.value={near:.7,normal:1,far:2.2}[options.meadow];
    uni.soilQuality.value={plain:0,natural:1,fine:2}[options.surface]
  },
  traffic(){return state?.traffic},
  info(){return {...state,locals:locals.state,passenger:scene.getObjectByName("Cat").parent.name,center:center.toArray(),cars:train.cars.map(({body})=>body.position.toArray())}},
  animate(g,heldStars=0,film=false,gate,postcard=false,extension=0){
   uni.heldStars.value=heldStars;
   const {t,d,door}=state=timeline(g);center.copy(point(d,4));state.traffic=drive.forecast(g);
   uni.sec.value=g;uni.travel.value=d;
   wind(g,extension);launch(g);falls(g);train.move(t,d,door,state.speed);
   locals.tick(g,state,train.cars[1].body,film);
   state.traffic=drive(g,gate,locals.state,film||postcard);
   jump(t);stop(g,state);birds(g);boats(g,d)
  },
  flightHeight(h){
    uni.overview.value=ss(h,37,211);scene.fog.density=mix(.0044,.00057,ss(h,18,214))
  },
  camera(cam,eye,aim,v,g,A,p,W,yaw,pitch,zoom,pan,islandSeat=false,postcard=false,rideLane=1){
   state.cameraMode=["trail","cabin","cinema","flight","train","car"][v];state.orbitAngle=null;
   const {d,t,tau}=state,angle=-d/RAD;
   const world=v=>v.applyAxisAngle(yAxis,angle).add(point(d));
   uni.overview.value=0;let fov=42;scene.fog.density=.0055;
   if(v===4||v===5){
    const cab=v===4,car=cab?train.cars[1].body:rideLane===0?drive.van:drive.sedan;
    const h=yaw+(cab?.041:-.045),tilt=pitch-(cab?.111:.102);
    if(cab)eye.set(6.902,6.753,.023);
    else if(rideLane===0)eye.set(1.055,1.443,.134);
    else eye.set(.034,1.253,.134);
    aim.copy(eye).add(new V3(cos(h),Math.tan(tilt),sin(h)));
    car.localToWorld(eye);car.localToWorld(aim);
    fov=clamp((cab?64+20*p:54+17*p)*zoom,32,90);
   }else if(v===1){
    const car=train.cars[1].body;
    if(islandSeat){
     // The opposite bench looks through the carriage, beyond the aisle.
     eye.set(-2.59,6.592+.006*sin(g*5.6),-.74);
     const look=.062+.089*p-yaw;
     aim.set(eye.x+sin(look)*3,eye.y+Math.tan(pitch-.018)*3,eye.z+cos(look)*3);
     car.localToWorld(eye);car.localToWorld(aim);
     fov=clamp((56+9*p)*zoom,32,90)
    }else{
    const sea=band(t,1.7,4.37,6.68,9.4);
    const cape=1-ss(min(t,110-t),.5,4.06);
    const look=yaw+mix(mix(.18,-.34,p)-cape*(.565-.407*p),-.361-.17*(t-5.05)-.055*p,sea);
    eye.set(mix(-.19,-.28,p)+.55*sea+.47*cape,6.55-.257*sea+.006*sin(g*5.6),.14-.61*sea);
    const altitude=pitch+.182*sea;
    aim.set(eye.x+sin(look)*3,eye.y+Math.tan(altitude)*3,eye.z-cos(look)*3);
    const platform=band(tau,-6,-4.25,1.6,3.7);
    eye.z=mix(eye.z,.81,platform);
    car.localToWorld(eye);car.localToWorld(aim);fov=clamp((64+10*p+(8+4*p)*sea)*zoom,32,90)
    }

   }else{
    if(v===0&&!postcard){
      // One chase rig in train space. +X is forward, +Z is the inland side.
      // The orbital interval stays entirely inside the stationary eleven seconds.
      const radius=32.5+2.57*p,baseAngle=PI-.323-.018*p;
      // Expose a little more of the side once, then return along the
      // same arc. The speed is zero at both ends and the turning point.
      const turn=ss(5.5-abs(tau-5.5),0,5.5),orbit=baseAngle+PI/6*turn;
      const passage=band(t,.5,3.2,8.3,11.8);
      state.orbitAngle=orbit;
      state.cameraMode=passage>0?'whale':tau>=0&&tau<=11?'orbit':'trail';
      const x=0,focus=6.46;
      aim.set(x,focus,0);
      eye.set(x+cos(orbit)*radius,17.54+1.97*p,sin(orbit)*radius);
      fov=max(43,2*Math.atan(.585/max(.3,W))*180/PI);
      if(passage>0){
        const xEye=mix(-8.4,-4.5,p),zEye=26.3+18.1*p;
        const a=mix(baseAngle,Math.atan2(zEye,xEye),passage);
        const r=mix(radius,hypot(xEye,zEye),passage);
        eye.set(r*cos(a),mix(eye.y,22.45+10.45*p,passage),r*sin(a));
        aim.lerp(new V3(-2.2+1.52*p,8.8,-4.6),passage);
        fov=mix(fov,max(45,2*Math.atan((.64-.25*p)/max(.3,W))*180/PI),passage)
      }
      world(eye);world(aim)
    }else{
     if(v===0)state.cameraMode='postcard';
     const station=band(tau,-6.1,-1.45,12.,17.3),forest=band(t,58,64,76,82),beach=band(t,10,14,24,28),whale=band(t,.9,3.6,8.8,12.1);
     eye.set(mix(-26,-42,p),10.55+.08*sin(g*.54)+p,mix(23,19,p));
     aim.set(-2-2.4*p,7.4-.6*p,0);
     fov=mix(42,52,p);
     if(v===2){
       const q=t/LAP*TAU;
       eye.set(24*cos(q*2.0)+4,15+4*sin(q*4),22+4*cos(q*3)+p*22);
       aim.set(1,6.4,0);fov=46+9*p
     }
     const tune=(f,x,y,z,tx,ty,tz,fv)=>{
      eye.lerp(new V3(x,y,z),f);aim.lerp(new V3(tx,ty,tz),f);fov=mix(fov,fv,f)
     };
     tune(whale,-12+p*9,15+p*8,27+p*19,0,9,-5,45+p*8);
     tune(beach,-19-p*15,18+p*5,20,0,5.2+2.81*(1-p),-4,46+p*9);
     tune(forest,-20-p*14,11.1,17,0,7.4,0,46+7*p);

     if(v===2){
       const fly=band(t,52.7,56.7,58.4,62.15);
       tune(fly,-25+12*sin(t*.37),34+p*21+7*sin(t*.45),-44-p*15,6,6.3,8,46+p*13);
       eye.y+=10*band(t,58.2,59.8,60.5,62);
       eye.x=mix(eye.x,-25,band(t,58.5,59.8,61.4,63.8));
       const departure=band(t,48,49.85,51.5,54);
       eye.x=mix(eye.x,-.5,departure);
       eye.y+=4.8*departure;
       const sand=band(t,10,14.5,21.2,27);
       tune(sand,31+6*cos(t*.4),12+4*sin(t*.33)+p*9,17+p*22,1,4.5,-4,42+p*12);
       const pursuit=band(t,92,98,105.7,109.7);
       tune(pursuit,34+p*15,7.8+p*8,13+p*15,5,6.2,0,38+p*19);
     }
     // A long lens at the waiting seat, both doors during the exchange, then back to the bench.
     const close=1-band(tau,-2.62,.76,4.31,7.64);
     const nearGate=band(tau,-6.08,-3.05,-1.98,.45);
     const px=8-4.8*nearGate-1.4*close;
     const lookX=8+(3.26+1.7*p)*nearGate;
     if(v===2)tune(station,px,7.7-.58*close,13.91+12.64*p-close*(4.09+8.49*p),lookX,6.06,3.2+1.71*close,40.8+21.1*p+close*2.35);
     // Keep a consistent camera height and bearing throughout the breach.
     if(v===0){
       const town=band(t,23.5,28.6,51,54.8);
       tune(town,-15-22*p,19.3+p*3,24.1-7*p,-1.2-p,6.8,0,43+14*p);
       const valley=band(t,70,75,94,100);
       tune(valley,-16-21*p,19.4+p*3,23.3-6*p,-1.4-p,6.5,0,44+13*p);
     }
     const inlet=v===0?band(t,64.1,69.3,73.42,78.63):band(t,63.4,66.7,68.95,70.9);
     tune(inlet,-11-2*p,18.9+5*p,-23.6-14*p,4-2*p,10.2,12.31,49+8*p);
     eye.y+=9.1*inlet*(1-inlet)*4;
     world(eye);world(aim);
     if(v===0){
       const over=band(t,53.34,56.74,58.55,61.82);
       if(over>0){
         const h=ss(t,55.,60.);
         eye.lerp(point(426+3*h,15.25+7.5*p,36+4*p),over);
         aim.lerp(point(mix(d+1,417.6+2.7*h,over),5.59,15.85),over);
         fov=mix(fov,45.7+14*p,over)
       }
       eye.y+=7.5*band(t,52.9,54.45,55.34,56.85);
     }
     // Anchor the cut-in to the actual platform, not the moving head of the train.
     const wait=band(tau,-12.72,-6.62,-2.02,-.12),after=band(tau,5.82,8.58,11.32,14.84);
     if(v===2&&wait+after>0){
       const arc=STOPS[state.side].s;
       const first=ss(tau,-4.08,1.19),late=1-ss(tau,3.67,7.82);
       const a=wait+after;
       const targetX=8+(wait?5.48*first:-5.48*late);
       const targetZ=5.47-2.27*(wait?first:late)-.63*(wait?ss(tau,-5.13,-4.31):1-ss(tau,7.83,8.56));
       eye.lerp(point(arc+5.51-.38*p-(wait?1.16*first:1.9*late),6.71,3.235),a);
       aim.lerp(point(arc+targetX,6.197,targetZ),a+.77*band(tau,-10.2,-8.6,-7.44,-6.62)*(1-a));
       // Cross above the last tiled roof and the wooden platform canopy.
       eye.y+=(v===2?7*p:0)*band(t,25.05,26,27.56,28.38)+4.4*band(tau,-10.4,-9,-8.2,-7.15);
       fov=mix(fov,37.8+16*p,a)
     }
    }
    const k=new THREE.Spherical().setFromVector3(eye.clone().sub(aim));
    k.theta+=yaw;k.phi=clamp(k.phi+pitch,.08,1.59);k.radius*=zoom;
    aim.add(pan);eye.setFromSpherical(k).add(aim);
    const [s,z]=polar(eye);eye.y=max(eye.y,ground(s,z)+1.29,1.27);
    if(abs(z)<2.9)eye.y=max(eye.y,11.8);
   }
   cam.position.copy(eye);cam.lookAt(aim);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  },
  finish(camera){wind.finish(camera);uni.shortSky.value=1-ss(camera.aspect,.54,1.37);sky.position.copy(camera.position);cloud.update(uni.sec.value,state.d,camera);grass(camera);locals.finish(camera)}
 }
}
