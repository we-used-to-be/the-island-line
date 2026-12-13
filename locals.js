// Six original islanders. Every mesh is one vertex-colour skin: the head,
// paws, feet and carried prop have seven rigid joints with no extra draws.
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
   return {state,pose(g){
     const age=(g+offset)/period,u=age%1,ratio=band(u,.025,.301,.523,.808);
     const s=mix(home[0],end[0],ratio),z=mix(home[1],end[1],ratio);
     const y=k===4?3.986:ground(s,z)+.003;
     const walk=length?band(u,.035,.091,.242,.298)+band(u,.535,.588,.752,.806):0;
     const gesture=k===4?band(u,.16,.311,.589,.71):k<2?band(u,.12,.22,.47,.62):0;
     const stride=(u<.5?ratio:2-ratio)*length*PI/.344;
     const sway=sin(stride)*walk,rock=sin(stride*2-.74)*walk;
     const turn=k===2?-PI:PI,near=k===2?-1.34:1.33;
     const yaw=length?travel+near*ss(u,.298,.38)+(turn-near)*ss(u,.435,.53)-turn*ss(u,.808,.994):look+.069*sin(3.2*g+k);
     const bob=.018*rock+.009*sin(g*2.34+k),swing=.136*sin(g*3.61+k);
     skinMesh.position.copy(point(s,y,z));skinMesh.rotation.y=yaw-s/RAD;skinMesh.scale.setScalar(size);
     shadow.position.copy(skinMesh.position);shadow.position.y+=.012;shadow.rotation.set(k===5?-.091:0,-s/RAD,0,'YXZ');
     Object.assign(state,{s,z,y,yaw,action:walk>.1?'stroll':gesture>.25?k===4?'photograph':'chat':'look',walk,gesture});
     transform(0,0,.36,0,0,0,.018*sway,bob);
     transform(1,0,.849,0,k===4?-.32*gesture:-.047*sin(g*2.82+k),swing*.87,gesture*.069*sin(g*4+k),bob+.007*sin(g*4.8+k));
     for(let j=0;j<2;j++){
       const q=2*j-1,arm=k===4?1.09+gesture*1.36:j===k?.08+gesture*(1.31+.27*sin(g*7)):.12;
       transform(2+j,q*.215,.753,0,-arm-.43*q*sway,0,q*(.053+.104*walk+gesture*(k===4?-.264:.39)),bob,k===4?.195*gesture:0);
       transform(4+j,q*.115,.396,0,.375*q*sway,0,0,walk*.074*max(0,-q*cos(stride))-.345*(1-cos(.375*q*sway))+.047*sin(.375*q*sway))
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
     skinMesh.visible=d<104*104;shadow.visible=d<39*39;
     state.visible=skinMesh.visible;state.world=skinMesh.position.toArray()
   }}
 }
 const townsfolk=roster.map(resident);
 return {tick(g){for(const o of townsfolk)o.pose(g)},finish(camera){for(const o of townsfolk)o.finish(camera)},state:townsfolk.map(o=>o.state)}
}