// Original hand-shaped characters; dimensions are metres in coach-local coordinates.
// All curved components belonging to the same joint share one vertex-coloured skin.
const satin=new THREE.MeshPhongMaterial({vertexColors:true,side:ge,shininess:13,specular:0x140d0d});
const obsidian=new THREE.MeshPhongMaterial({vertexColors:true,side:ge,shininess:57,specular:0x656660});
// A passenger patch is a closed grid in the first axis and a strip in
// the other. Preserve both ends and parity: sampling the mirrored half
// explicitly also prevents uneven vertex choices at half-integer steps.
function riderGrid(n,ratio,minSteps){
 const count=min(n,max(minSteps,Math.round(n*ratio)));
 const steps=min(n,count+((n-count)&1)),samples=[];
 for(let i=0;i<=steps;i++)samples.push(i*2<=steps?Math.round(i*n/steps):n-samples[steps-i]);
 return samples
}
function riderFaces(indices,base,n,m,ratio){
 const cols=riderGrid(n,ratio,6),rows=riderGrid(m,ratio,4);
 for(let j=1;j<rows.length;j++)for(let k=1;k<cols.length;k++){
   const a=base+rows[j-1]*(n+1),b=base+rows[j]*(n+1),u=cols[k-1],v=cols[k];
   indices.push(a+u,a+v,b+v,a+u,b+v,b+u)
 }
}
class Tailor{
 constructor(parts=null){this.p=[];this.c=[];this.i=[];this.parts=parts;if(parts)this.reduced=[[],[]]}
 surface(n,m,fn){
  const base=this.p.length/3;
  if(this.parts){
    riderFaces(this.reduced[0],base,n,m,.56);
    riderFaces(this.reduced[1],base,n,m,.34)
  }
  for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){
   const [x,y,z,tone,gain=1]=fn(k/n,j/m),C=typeof tone==='number'?Eg(tone):tone;
   this.p.push(x,y,z);this.c.push(C.r*gain,C.g*gain,C.b*gain);
   if(j*k){let id=base+j*(n+1)+k;this.i.push(id-n-2,id-n-1,id,id-n-2,id,id-1)}
  }
  return this
 }
 puff(x,y,z,a,b,d,c,rot=0){
  return this.surface(14,9,(u,v)=>{
    const t=(u-.5)*TAU,p=(v-.5)*PI,X=a*sin(t)*cos(p),Y=b*sin(p);
    return [x+X*cos(rot)-Y*sin(rot),y+Y*cos(rot)+X*sin(rot),z+cos(t)*cos(p)*d,c]
  })
 }
 stroke(ctrl,rad,col,seg=14,rings=7){
  const path=new THREE.CatmullRomCurve3(ctrl.map(p=>new V3(...p))),F=path.computeFrenetFrames(seg,false),A=path.getSpacedPoints(seg);
  return this.surface(rings,seg,(u,v)=>{
   const j=Math.round(v*seg),r=typeof rad==='number'?rad:rad(v),q=A[j].clone().addScaledVector(F.normals[j],r*cos(TAU*u)).addScaledVector(F.binormals[j],r*sin(TAU*u));
   return [...q.toArray(),typeof col==='number'?col:col(v)]
  })
 }
 mount(parent,x=0,y=0,z=0,mat=satin){
  const g=Gs(this.p,this.i,this.c);g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,mat);mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);
  if(this.parts){
    const levels=[g];
    for(const indices of this.reduced){
      // Reuse the exact attributes, including the bending sleeve's normals.
      // Its pose always recomputes those on the full-resolution grid.
      const level=new THREE.BufferGeometry();
      for(const key in g.attributes)level.setAttribute(key,g.attributes[key]);
      levels.push(level.setIndex(indices))
    }
    this.parts.push({mesh,levels});this.reduced=[[],[]]
  }
  this.p=[];this.c=[];this.i=[];return mesh
 }
}
function pet(scene,k){
 const rabbit=k===0,cat=k===1,dog=k===2;
 const fur=[0xfff6e5,0x383749,0xe38535][k],cream=0xfff1d5,accent=[0xe84834,0x17958a,0x3160a8][k],fold=[0x972021,0x095960,0x132e72][k],nose=cat?0xbd6e63:dog?0x241a24:0xea8a87;
 const body=new THREE.Group(),chest=new THREE.Group();body.name=['Rabbit','Cat','Shiba'][k];scene.add(body);body.add(chest);
 const parts=[],t=new Tailor(parts),ears=[],arms=[],feet=[],eyes=[],ink=0x351e24;
 const bell=(x,r)=>exp(-(x*x)/(r*r)),W=dog?.366:.355,H=rabbit?.308:.303,D=.303;
 function shape(th,y){
  const l=y/H,r=sqrt(max(0,1-l*l)),xx=sin(th)*r*W*(1+.086*bell(y+.088,.107)-.035*l),x=abs(xx),face=max(0,cos(th));
  let z=D*cos(th)*r;
  z+=face*(.052*bell(x-.181,.125)*bell(y+.078,.097)+.032*bell(x,.079)*bell(y,.152));
  z+=face*(dog?.101:cat?.054:.056)*bell(x,.153)*bell(y+.097,.118);
  z-=face*.026*bell(x-.144,.073)*bell(y-.009,.075);
  return [xx,y,z]
 }
 function surface(x,y,extra=0){
   const l=y/H,rad=max(.001,sqrt(max(0,1-l*l))*W*(1+.086*bell(y+.088,.107)-.035*l));
   const p=shape(Math.asin(clamp(x/rad,-1,1)),y);p[2]+=extra;return p
 }
 // Push extra samples into the muzzle instead of tessellating the hidden back of the skull.
 const face=t.surface(cat?98:84,cat?56:46,(u,v)=>{
  const lon=(u-.5)*TAU,lat=PI*(v-.5);
  const a=lon-(rabbit?.08:.49)*sin(lon);
  const y=H*sin(lat-(rabbit?.05:.218)*sin(2*lat)-.146*cos(lat)),p=shape(a,y),x=abs(p[0]),ang=abs(a);
  const creamTop=dog?-.093+.055*bell(x,.082)+.057*bell(x-.247,.099):-.103+.072*bell(x,.133)+.037*bell(x-.21,.067);
  const pattern=(1-ss(y,creamTop-.018,creamTop+.018))*(1-ss(ang,1.1,1.65));
  let c=Eg(fur).clone().lerp(Eg(cream),pattern);
  if(cat){
   const stripe=.35*ss(y,.093+.047*bell(x-.08,.046),.24)*(1-ss(ang,.85,1.8));
   c.lerp(Eg(0x0b0b22),stripe*(.5+.5*cos(22*a)));c.lerp(Eg(cream),.95*(1-ss(ang,.028,.134))*bell(y+.063,.088))
  }
  if(dog)c.lerp(Eg(cream),(.98-ss(x,.014,.034))*bell(y+.015,.137)*(1-ss(ang,.34,.7)));
  const blush=bell(x-.208,.051)*bell(y+.065,.04)*(1-ss(ang,1.23,1.42));
  c.lerp(Eg(0xff8b84),blush*(rabbit?.66:.34));
  const ao=1-.15*bell(x-.148,.078)*bell(y-.014,.064)*max(0,cos(a))-.11*ss(-y,.16,.31);
  return [...p,c,ao]
 });
 const head=t.mount(chest,0,.866,.031);
 const center=new V3();let detail=0;
 body.userData.riderDetail=(camera,focalPixels)=>{
   center.setFromMatrixPosition(head.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
   // Protect nearby seats / station portraits even on a tiny framebuffer.
   // Bound the head's angular diameter, allowing for depth and perspective.
   const depth=abs(center.z)-.52;
   const width=depth>0?.76*focalPixels/depth:Infinity;
   const next=depth<13||width>40?0:width>20?1:2;
   if(next===detail)return;
   detail=next;
   for(const part of parts)part.mesh.geometry=part.levels[next]
 };
 for(const q of [-1,1]){
  const coords=surface(.145*q,.009);
  t.puff(0,0,0,.052,.066,.024,0x301a23);
  t.puff(0,-.005,.011,.042,.055,.018,cat?0x4caaa2:dog?0x91553c:0x994e36);
  t.puff(0,.003,.017,.035,.047,.017,0x201321);
  t.puff(-.012,.026,.033,.011,.012,.006,0xfff7f1);
  t.puff(.017,-.019,.03,.0045,.005,.0035,0xf8daac);
  t.stroke([[-q*.05,.019,-.001],[-q*.026,.058,.007],[q*.014,.068,.005],[q*.045,.046,.002],[q*.061,.041,-.003]],v=>.001+.008*sin(PI*v),0x2a191e,10,6);
  const eye=t.mount(head,...coords,obsidian);eye.rotation.y=q*.368;eyes.push(eye)
 }
 for(const q of [-1,1]){
  t.stroke([surface(.091*q,.101,.002),surface(.136*q,.124,.006),surface(.168*q,.126,.006),surface(.195*q,.115,.004)],v=>.002+(dog?.023:.009)*sin(PI*v),dog?cream:rabbit?0xc17a57:0x79768c);
  if(cat)for(let j=0;j<3;j++)t.stroke([surface(.099*q,-.087-.012*j,.006),[q*.245,-.096-j*.021,.309],[q*(.399-j*.013),-.079-j*.055,.283]],v=>.0038-.0028*v,0xe6dbb9,8,4);
  t.stroke([surface(0,-.092,.007),surface(0,-.122,.004),surface(.029*q,-.14,.005),surface(.056*q,-.139,.006),surface(.085*q,-.119,.003)],v=>.0058*(1-v*.6),ink,13,6);
  if(!rabbit)for(let j=0;j<3;j++)t.puff(...surface(q*(.062+j*.014),-.096+(j%2)*.012,.002),.0033,.0031,.0026,dog?0x84523a:0x6e585e)
 }
 const nz=surface(0,-.075,.001)[2];
 t.surface(18,10,(u,v)=>{
   const r=sin(PI*v),s=(dog?.048:.034)*r*(.59+.69*v);
   return [s*sin(TAU*u),-.076-(dog?.032:.023)*cos(PI*v),nz+.026*r*cos(TAU*u),nose]
 });
 t.puff(-.011,-.063,nz+.023,.008,.004,.003,dog?0xb9aab2:0xffbba8);
 t.mount(head);
 for(const q of [-1,1]){
  const length=rabbit?.473:cat?.314:.286;
  t.surface(28,20,(u,v)=>{
    const a=TAU*(u-.5),f=cos(a),s=sin(a);
    const w=rabbit?.098*Math.pow(sin(PI*v),.54):.16*Math.pow(1-v,.64)*ss(v,0,.167)+.009*sin(v*PI);
    const d=rabbit?.079*Math.pow(sin(PI*v),.57):.742*w;
    const ridge=ss(v,.183,.32)*(1-ss(v,.79,.958))*ss(f,.27,.79);
    const c=Eg(fur).clone().lerp(Eg(rabbit?0xf3958b:dog?0x99502d:0xe49089),ridge);
    return [q*(rabbit?.036*v:.077*v*v)+s*w,v*length,f*d+.016*sin(PI*v)-.053*ridge-.032*v*v,c,1-.14*ridge]
  });
  const ear=t.mount(head,q*(rabbit?.139:.197),rabbit?.17:.116,rabbit?.004:-.024);ears.push(ear)
 }
 // Pear-shaped torso, integrated bib and a woven scarf with two rolled hems.
 t.surface(32,22,(u,v)=>{
   const a=TAU*(u-.5),r=Math.pow(sin(PI*v),.71)*(.26+.039*cos(PI*v));
   return [r*sin(a),.113+.585*v,.844*r*cos(a),Eg(fur).clone().lerp(Eg(cream),1-ss(abs(a),.63+.23*v,.79+.2*v)),.79+.20*sin(v*PI)]
 });
 t.surface(48,17,(u,v)=>{
  const a=TAU*(u-.5),r=.226+.012*cos(10*v+.485*sin(a*3))+.029*sin(PI*v)+.007*cos(8*a+v);
  return [sin(a)*r,.521+.119*v+.025*sin(a*2.01)-.024*cos(a),cos(a)*r*.91,Eg(fold).clone().lerp(Eg(accent),.36+.6*(.5+.5*cos(10*v+.49*sin(a*3))))]
 });
 for(let l=0;l<2;l++)t.surface(8,13,(u,v)=>{
  const width=(.045+.016*sin(PI*v))*(u-.5)*2;
  return [.081+v*(l?.072:-.088)+width,.558-v*(l?.153:.186)-abs(width)*.36,.261+.028*sin(PI*v)-.009*v+.017*l+.008*cos(8*u),accent,.66+.22*sin(7*u)+.09*v]
 });
 t.puff(.078,.538,.234,.073,.061,.048,accent,-.31);
 t.puff(.073,.511,.293,.025,.031,.016,0xf9bc47);
 if(cat){
  for(const q of [-1,1])t.stroke([[q*.163,.331,-.199],[q*.212,.404,.079],[q*.167,.531,.145],[q*.144,.586,-.148]],.026,0xae502a,16);
  t.surface(36,22,(u,v)=>{
    const a=TAU*(u-.5),r=Math.pow(sin(v*PI),.29),pow=x=>Math.sign(x)*Math.pow(abs(x),.61);
    return [.206*r*pow(sin(a)),.248+v*.324,-.227+.091*r*pow(cos(a)),v>.61?0xcd7541:0x9f4524]
  });
  t.puff(0,.424,-.319,.064,.032,.011,0x6c321e);t.puff(0,.423,-.331,.019,.019,.009,0xffd46a)
 }
 t.mount(chest);
 for(const q of [-1,1]){
  t.surface(20,17,(u,v)=>{
   const r=.087*Math.pow(sin(v*PI),.55)*(1+.25*ss(v,.58,.84)),a=u*TAU;
   return [r*sin(a)+q*.033*sin(PI*v),.046-.341*v,r*cos(a)+v*v*.091,Eg(fur).clone().lerp(Eg(cream),ss(v,.56,.69))]
  });
  const arm=t.mount(chest,.222*q,.528,.012);
  if(q>0){
    const geom=arm.geometry,p=geom.attributes.position;
    const rest=p.array.slice();
    let last=0;
    // Soft joint weights keep the sleeve closed as the forearm rotates.
    arm.userData.bend=(angle)=>{
      if(angle===last)return;last=angle;
      for(let n=0;n<p.count;n++){
        const x=rest[3*n]-.033,y=rest[3*n+1]+.101;
        const a=angle*ss(-y,-.043,.089);
        p.setXY(n,.033+x*cos(a)-y*sin(a),-.101+y*cos(a)+x*sin(a))
      }
      p.needsUpdate=true;geom.computeVertexNormals()
    }
  }
  arms.push(arm);if(q<0)body.userData.paw=arm;
  // A rounded forward toe, flat sole, narrow heel, and ankle sharing the same rings.
  const arch=[[0,.067,.093,.072],[.008,.097,.13,.077],[.029,.114,.151,.084],[.061,.118,.153,.087],[.088,.116,.144,.083],[.121,.103,.117,.061],[.145,.096,.092,.036],[.185,.097,.088,.012],[.249,.086,.079,.003],[.278,.059,.047,0],[.29,0,0,0]];
  t.surface(26,arch.length-1,(u,v)=>{
   const a=TAU*u,[y,rx,rz,z]=arch[Math.round(v*(arch.length-1))];
   const groove=.008*exp(-((abs(sin(a))-.333)**2)/.006)*ss(cos(a),.65,.88)*bell(y-.068,.045);
   return [rx*sin(a),y,z+rz*cos(a)-groove,Eg(cream).clone().lerp(Eg(fur),ss(y,.093,.194)),.91+.09*ss(y,.003,.03)-24*groove]
  });
  for(const q of [-1,1])t.stroke([[.037*q,.038,.225],[.039*q,.062,.231],[.037*q,.091,.216]],v=>.0027*sin(v*PI),0xcb8d70,6,4);
  feet.push(t.mount(body,.119*q,0,0))
 }
 if(rabbit)t.puff(0,.015,-.062,.104,.112,.116,cream);
 else t.stroke(cat?[[0,0,0],[.116,-.025,-.123],[.25,.056,-.2],[.312,.174,-.224],[.287,.293,-.231],[.228,.317,-.214]]:[[0,0,0],[.188,.003,-.074],[.267,.162,-.105],[.176,.272,-.098],[.049,.247,-.087],[.028,.141,-.072],[.114,.113,-.094]],
  v=>(cat?.045:.086)*(1-.26*v)*(1-ss(v,.936,1)),v=>Eg(fur).clone().lerp(Eg(cream),ss(v,.717,.735)),36,11);
 const tail=t.mount(chest,0,cat?.238:.281,-.171);
 const shade=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:0x241627,map:pawShadow,transparent:true,opacity:.47,depthWrite:false}));
 shade.rotation.x=-PI/2;shade.scale.set(.438,.316,1);body.add(shade);
 // Small props travel with each character. The open pages face the reader; the
 // coloured covers and spine are visible to the camera from the opposite side.
 const propAnchor=new THREE.Group();chest.add(propAnchor);
 // Batch the covers, pages, spine and fittings per rigid prop.
 const props=new Map();
 function volume(label,x,y,z,dx,dy,dz,col,rot=0){
   if(!props.has(label))props.set(label,new El());
   const b=props.get(label);b.box(x,y,z,dx,dy,dz,col);
   if(rot){
     const p=b.map.get(Ws).v;
     for(let i=p.length-72;i<p.length;i+=3){
       const a=p[i]-x,h=p[i+2]-z;
       p[i]=x+a*cos(rot)+h*sin(rot);p[i+2]=z+h*cos(rot)-a*sin(rot)
     }
   }
 }
 const book=new THREE.Group(),phone=new THREE.Group();book.name='Travel journal';phone.name='Pocket phone';
 propAnchor.add(book,phone);
 for(const q of [-1,1]){
  const cover=[0x4785a0,0xcb744d,0x247d75][k];
  volume(book,q*.105,0,-.023,.216,.237,.032,0xffefcb,q*.39);
  volume(book,q*.106,0,-.002,.227,.249,.012,cover,q*.39);
  volume(book,q*.106,.037,.006,.118,.051,.006,0xfadd88,q*.39);
  volume(book,q*.105,-.069,.004,.152,.012,.006,0xffd798,q*.39)
 }
 volume(book,0,0,.032,.031,.252,.022,0x643641);
 volume(book,.036,-.096,.013,.021,.121,.006,0xc73d39);
 volume(phone,0,.008,.008,.146,.226,.034,0x1a4858);
 volume(phone,0,.008,-.013,.128,.19,.011,0x63d8fb);
 volume(phone,.044,.091,.03,.028,.035,.012,0x062629);
 volume(phone,-.015,.006,.03,.053,.031,.009,0xf6ce88);
 for(const [label,b] of props)b.finish(label,label.name);
 body.userData.pose=(t,stage,floor)=>{
   const {choice,wave,walk,distance,sit}=stage;
   const phase=distance/.392*PI+k,swing=sin(phase)*walk;
   const interest=stage.prop*(choice<2?1:0),watch=stage.prop*(choice===2?1:0);
   const blink=(t*1.06+.86*k)%3.48;
   for(const e of eyes)e.scale.y=1-.943*band(blink,1.21,1.31,1.35,1.44);
   head.rotation.y=.096*sin(3.1*t+k)+.414*watch*sin(1.74*t+k)+.49*wave;
   head.rotation.z=.05*sin(2.22*t+k)-.026*swing-.112*wave;
   head.position.y=.882+.008*sin(4.18*t+k);
   head.rotation.x=.122*interest-.16*wave-.047*watch;
   chest.position.y=.005*sin(4.13*t+k)+.024*walk*sin(phase)**2;chest.position.x=.034*swing;
   chest.rotation.z=-.041*swing;chest.rotation.y=.082*cos(phase)*walk;
   book.visible=choice===0&&interest>.015;phone.visible=choice===1&&interest>.015;
   propAnchor.scale.setScalar(max(.01,interest));propAnchor.position.set(0,.421+.007*sin(t*2.71+k),.346);
   propAnchor.rotation.set(.22+.069*sin(2*t+k),.043*sin(1.35*t+k),.044*sin(1.71*t));
   for(let j=0;j<2;j++){
    const q=2*j-1,u=q*sin(phase)*walk;
    ears[j].rotation.z=-q*(rabbit?.129:.049)+.042*sin(t*4+j)+.047*walk*cos(phase-.67);
    ears[j].rotation.x=.059*sin(t*3+j)+.064*walk*sin(phase-.83);
    const cycle=(phase/PI+j)%2,step=cycle<1?2*ss(cycle,0,1)-1:3-2*cycle;
    const lift=cycle<1?sin(PI*cycle)*walk:0;
    const foot=feet[j];foot.position.z=.196*step*walk+.311*sit;
    foot.rotation.x=.17*lift*cos(PI*cycle)-sit*(.755+.079*sin(t*3.+k+j*PI));
    foot.position.y=.062*lift+.208*max(0,sin(foot.rotation.x))+.041*sit;
    arms[j].rotation.order='ZXY';
    arms[j].rotation.x=.437*step*walk-1.026*interest;
    arms[j].rotation.z=q*(.092+.075*walk)-q*interest*(choice===0?.24:.74);
    if(j===1){
      const age=(stage.tau??0)+4.14;
      arms[j].position.y=.528+.022*wave;
      arms[j].rotation.z+=wave*1.895;
      arms[j].rotation.x-=wave*.264;
      arms[j].userData.bend(wave*(.883+.376*sin(age*10.24+k*.34)))
    }
    arms[j].position.x=q*(.222-interest*(choice===0?.041:.106));
   }
   tail.rotation.z=(cat?.31:1)*(.18*sin(t*4.1)+walk*.29*cos(phase-.82));
   tail.rotation.x=sit*.47;
   shade.position.y=floor+.006;shade.material.opacity=.47*(1-.72*sit);
 };
 return body
}

