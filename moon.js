const sunsetUniform={value:0},evening=new V3(.556,.137,-.82).normalize();
const nightUniform={value:0},moonDirection=new V3(.922,.149,-.344).normalize(),lampSpecs=[];
const glowWindows=[0xffb96b,0xffde9b,0xff8e52,0x7fb7c4].map(x=>new THREE.MeshLambertMaterial({color:0x345669,emissive:x,emissiveIntensity:0,side:ge}));
const bulbs=new THREE.MeshLambertMaterial({color:0xffebbc,emissive:0xffdac0,emissiveIntensity:0});
function lightPool(s,z,r){
 const v=point(s,0,z),grad=brush.createRadialGradient(v.x,v.z,0,v.x,v.z,r);
 grad.addColorStop(0,'#0000ff');grad.addColorStop(.53,'#0000ff88');grad.addColorStop(1,'#0000ff00');
 brush.save();brush.globalCompositeOperation='lighter';brush.fillStyle=grad;brush.fillRect(v.x-r,v.z-r,r*2,r*2);brush.restore()
}
function nightRig(scene,train,ambient,key,fill){
 const table=[[ambient.color,0xb1cdef],[ambient.groundColor,0x8293b8],[key.color,0xa2cbff],[fill.color,0x8294f0],[scene.fog.color,0x223c65]].map(([ref,dest])=>[ref,ref.clone(),new THREE.Color(dest)]);
 const warm=[0xe9b0b5,0xb395a6,0xff9956,0xffc2a0,0xe7947b].map(c=>new THREE.Color(c));
 const local=[],glows=[];
 const lamp=(parent,p,tone,strength,range)=>{
   const light=new THREE.PointLight(tone,0,range,1.75);light.position.copy(p);parent.add(light);local.push([light,strength])
 };
 const disc=document.createElement('canvas');disc.width=disc.height=96;
 const ctx=disc.getContext('2d'),rad=ctx.createRadialGradient(48,48,0,48,48,48);
 for(const [a,c] of [[0,'#fff'],[.05,'#fffef9fa'],[.14,'#fff5db80'],[.35,'#ffb06a35'],[.68,'#ffa56612'],[1,'#ffa05000']])rad.addColorStop(a,c);
 ctx.fillStyle=rad;ctx.fillRect(0,0,96,96);
 const map=new THREE.CanvasTexture(disc);
 function glow(parent,position,size,hue=0xffcf86,intensity=.94){
  const mat=new THREE.SpriteMaterial({map,color:hue,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending,opacity:0});
  const spr=new THREE.Sprite(mat);spr.position.copy(position);spr.scale.setScalar(size);spr.renderOrder=3;parent.add(spr);glows.push([spr,intensity]);return spr;
 }
 const tower=glow(scene,new V3(-3.79,11.96,-45.55),12,0xffdfab,1.5);
 for(const [s,y,z,width] of lampSpecs)glow(scene,point(s,y,z),width);
 const coach=train.cars[1].body;
 lamp(coach,new V3(0,7.24,0),0xffe2a9,3.5,3.5);
 lamp(coach,new V3(-5.24,7.22,0),0xffce8c,3.05,3.46);
 lamp(coach,new V3(5.24,7.22,0),0xffce8c,3.05,3.46);
 lamp(scene,point(342.55,8.36,4.7),0xffd292,16,6.4);
 lamp(scene,point(348,8.21,4.8),0xffd292,12,6.1);
 lamp(scene,point(612.55,8.36,4.7),0xffd292,16,6.4);
 lamp(scene,point(618,8.21,4.8),0xffd292,12,6.1);
 lamp(scene,point(624,8.21,4.77),0xffbe76,11,6.4);
 lamp(scene,point(354,8.21,4.77),0xffbe76,11,6.4);
 const head=new THREE.SpotLight(0xffde99,0,23,.345,.62,1.7);
 head.position.set(7.977,5.67,0);head.target.position.set(21,3.95,1.3);coach.add(head,head.target);local.push([head,68]);
 for(const side of [-1,1]){
  glow(coach,new V3(8.01,5.674,.968*side),2.78,0xffe2ae);
  glow(train.cars[0].body,new V3(-8.01,5.674,.968*side),1.8,0xff4430);
 }
 const flat=new Set();
 scene.traverse(m=>{
   if(!m.isMesh)return;
   const mat=m.material;
   if(mat.isShaderMaterial){mat.uniforms.night=nightUniform;mat.uniforms.sunset=sunsetUniform}
   if(mat.isMeshBasicMaterial&&mat!==Hs&&!mat.map&&!mat.transparent)flat.add(mat);
 });
 const unlit=[...flat].map(m=>[m,m.color.clone()]);
 const sunlight=new V3(-.48,.63,-.61).normalize();
 return (n,t,center,e=0)=>{
  nightUniform.value=n;sunsetUniform.value=e;const lampGain=n+.32*e;
  table.forEach(([ref,day,night],i)=>ref.copy(day).lerp(night,n).lerp(warm[i],e));
  key.position.copy(sunlight).lerp(moonDirection,n).lerp(evening,e).normalize().multiplyScalar(76).add(center);
  key.intensity=mix(2.25+.09*sin(t*.27),.98,n)+e*.48;
  ambient.intensity=mix(1.96,.66,n)-.42*e;fill.intensity=mix(.74,.27,n)-.161*e;
  for(const [light,v] of local){light.visible=lampGain>.001;light.intensity=v*lampGain}
  for(const [item,amount] of glows){item.visible=lampGain>.003;item.material.opacity=lampGain*amount}
  tower.material.opacity*=.78+.62*Math.pow(max(0,sin(t*.98)),12);
  for(const [m,base] of unlit)m.color.copy(base).multiplyScalar(1-.77*n).lerp(Eg(0xffc9ac),e*.43);
  glowWindows.forEach((m,j)=>m.emissiveIntensity=lampGain*[.92,.61,.53,.08][j]);tailGlass.emissiveIntensity=lampGain*1.91;bulbs.emissiveIntensity=lampGain*1.4;
  scene.fog.density*=1-.28*n;
 }
}

// A world-facing meteor, optically at infinity like the night sky. A
// single tapered ribbon exists in a draw only for a short clear-night
// interval. It lives on a different clock from the whale constellation.
function buildMeteor(scene){
 const geom=new THREE.PlaneGeometry(1,1);
 geom.translate(.5,0,0);
 const material=new THREE.ShaderMaterial({
   uniforms:{spark:{value:0}},
   depthWrite:false,transparent:true,side:THREE.DoubleSide,forceSinglePass:true,blending:THREE.AdditiveBlending,
   vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:
     'varying vec2 st;uniform float spark;void main(){'+
     'float x=st.x,y=abs(st.y-.5)*2.;'+
     'float tip=smoothstep(.73,.99,x);'+
     'float taper=mix(.16,.25,smoothstep(.0,.80,x))+.57*tip;'+
     'float profile=(1.-smoothstep(.0,taper,y))*smoothstep(.0,.28,x)*(1.-smoothstep(.94,1.,x));'+
     'float halo=(1.-smoothstep(.0,.92,y))*smoothstep(.14,.74,x)*(1.-smoothstep(.95,1.,x));float silk=profile*(.13+.48*x*x+.45*tip)+.19*halo;'+
     'vec3 color=mix(vec3(.39,.69,.99),vec3(.98,.97,.78),tip*(1.-y));'+
     'gl_FragColor = vec4(color,spark*silk);}'
 });
 const ribbon=new THREE.Mesh(geom,material);
 ribbon.name='Meteor • Luminous Passage';
 ribbon.visible=false;scene.add(ribbon);
 const head=new V3(),base=new V3(),axis=new V3(),up=new V3(),normal=new V3(),basis=new THREE.Matrix4();
 const span=1.46,dist=464;
 function onSky(v,a,h){
   return v.set(sin(a)*cos(h),sin(h),-cos(a)*cos(h)).multiplyScalar(dist)
 }
 return ({g,camera,night,rain,film,postcard})=>{
   ribbon.visible=false;
   if(film||postcard||night<.58||rain>=.10)return;
   const slot=Math.floor(g/89),cycle=slot*89,
     seed=((slot*137+7)%19+19)%19,phaseOffset=19.1+seed*.66;
   let from=cycle+phaseOffset;
   const railTime=((from%110)+110)%110;
   if(railTime>93&&railTime<109)from+=18; // keep clear of the whale's star cue
   const age=g-from;
   if(age<=0||age>=span)return;
   const t=age/span,lon=1.48+seed*.0138,alt=.345-.0042*seed;
   const arc=.36*t,drop=.157*t;
   const trail=min(t,.43+.13*t);
   onSky(head,lon+arc,alt-drop);
   onSky(base,lon+arc-.36*trail,alt-drop+.157*trail);
   axis.subVectors(head,base);
   const length=axis.length();axis.multiplyScalar(1/length);
   normal.copy(base).negate().normalize();
   up.crossVectors(normal,axis).normalize();
   normal.crossVectors(axis,up);
   ribbon.position.copy(base).add(camera.position);
   ribbon.quaternion.setFromRotationMatrix(basis.makeBasis(axis,up,normal));
   const fade=ss(age,0,.19)*(1-ss(age,.97,span));
   ribbon.scale.set(length,2.74+.52*fade,1);
   material.uniforms.spark.value=fade*ss(night,.58,.94)*(1-ss(rain,.008,.10))*.95;
   ribbon.visible=true
 }
}
