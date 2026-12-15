// In both vehicles the camera is attached to the same transform as the body,
// and the instrument faces, console and windshield are true scale geometry.
function dial(b,x,y,z,r,col){
 const d=(u,v,a)=>[x+u,y+r*cos(a)*v,z+r*sin(a)*v];
 b.rod([x+.017,y,z],[x,y,z],r,col,28);
 b.rod([x-.001,y,z],[x-.007,y,z],r*.859,0x172930,28);
 for(let j=0;j<=12;j++){
    const angle=(j-6)*.352;
    b.rod(d(-.009,.62,angle),d(-.009,.775,angle),r*.029,j>10?0xff7666:0xffefca,4,r*.032,true,Hs)
 }
 if(z!==0)b.rod(d(-.011,0,0),d(-.011,.581,1.32*sin(z*12.+.46)),r*.042,0xf87a49,6,.002,true,Hs)
}
function drivingDesk(b,o){
 const desk=0x445d5f,brass=0xc0a873;
 b.box(o+7.302,5.84,0,.69,1.005,2.336,desk);
 b.box(o+7.35,6.336,0,.74,.069,2.338,0x264749);
 b.box(o+7.59,6.43,0,.229,.19,1.025,desk);
 b.box(o+7.596,6.538,0,.254,.033,1.081,0x27393c);
 for(let j=-2;j<3;j++)dial(b,o+7.46,6.446,.187*j,j===0?.101:.079,brass);
 for(const q of [-1,1]){
   const z=q*.481;
   b.rod([o+7.374,6.36,z],[o+7.374,6.417,z],.1,0x182526,16);
   b.rod([o+7.374,6.418,z],[o+7.299,6.522,z],.024,brass,8);
   b.rod([o+7.299,6.527,z-.067],[o+7.299,6.527,z+.067],.039,q<0?0x311a10:0x762815,12)
 }
 for(let k=0;k<9;k++)b.box(o+7.313,6.389,(k-4)*.065,.042,.041,.037,[0x181f24,0xe2b36b,0xbe5536][k%3]);
 b.box(o+7.828,7.205,0,.121,.077,2.345,desk);
}
function cockpit(b,van){
 const coal=0x20313a,warm=0xb98b65,grey=0x809294,base=van?1.121:0,dy=van?.165:0;
 b.box(.849+base*.65,.911,0,.573,.117,1.563,coal);
 b.box(.805+base*.65,.981,0,.353,.039,1.362,0x394754);
 for(const k of [-1,1]){
   b.box(-.42+base,1.036,k*.382,.135,.473,.489,warm);
   b.box(-.42+base,1.36,k*.382,.133,.198,.285,0x735448)
 }
 if(van)return;
 b.box(.767,1,.154,.173,.162,.519,coal);
 for(const sign of [-1,1])dial(b,.667,1.028,.147+sign*.088,.07,grey);
 b.box(.731,1.027,-.315,.123,.14,.252,coal);
 b.box(.668,1.027,-.315,.009,.111,.204,0x4e869d);
 for(let j=0;j<4;j++)b.box(.66,1.004+.017*j,-.321,.008,.006,.143-.016*j,j===3?0xffb666:0xbde3e0,Hs);
 const p=(a,r)=>[.463-.22*r*cos(a),.938+r*cos(a),.161+r*sin(a)];
 for(let k=0;k<40;k++)b.rod(p(k*TAU/40,.152),p((k+1)*TAU/40,.152),.0185,0x172430,9,.0185,false);
 for(const a of [PI,1.43,-1.43])b.rod(p(0,0),p(a,.151),.023,grey,6);
 b.rod([.495,.938,.161],[.421,.938,.161],.062,coal,16);
 b.rod([.421,.938,.161],[.418,.938,.161],.022,grey,12);
 for(const q of [-1,1])b.rod([.611,1.467,q*.6],[1.157,.925,q*.69],.036,coal,8);
}
function mooring(scene){
 const b=new El(),stern=0x174159,deck=0xbb865a,ivory=0xfff9e5,metal=0x9fbdc3;
 // Loft a chine and raised bow, then lay a planked deck on the sheer.
 const hull=[[-3.5,.96,.94],[-2.64,1.12,.96],[-.35,1.21,1.03],[1.28,1.06,1.15],[2.37,.773,1.29],[3.57,.046,1.502]];
 const at=(i,j,q)=>{
   const [x,w,h]=hull[i],[r,d]=[[.36,-.39],[.82,.21],[.947,.29],[.977,.69],[1,.76],[1,1]][j];
   return [x+(i===5?(d-1)*.456:0),h*d,q*r*w]
 };
 for(let i=1;i<hull.length;i++){
   for(const q of [-1,1]){
     for(let j=1;j<=5;j++)b.quad(at(i-1,j-1,q),at(i-1,j,q),at(i,j,q),at(i,j-1,q),[0,stern,0x338993,ivory,stern,ivory][j]);
     const a=at(i-1,5,q),d=at(i,5,q),c=a.slice(),e=d.slice();c[1]+=.36;e[1]+=.36;
     b.rod(a,c,.019,metal);b.rod(c,e,.026,metal);
     if(i===5)b.rod(d,e,.021,metal)
   }
   b.quad(at(i-1,5,-1),at(i-1,5,1),at(i,5,1),at(i,5,-1),i<3?deck:ivory)
 }
 for(let j=1;j<=5;j++)b.quad(at(0,j,-1),at(0,j,1),at(0,j-1,1),at(0,j-1,-1),j===4?stern:ivory);
 b.box(-3.618,.57,0,.38,.093,1.72,deck);
 b.box(.014,1.208,0,2.54,.417,1.759,ivory);
 for(const q of [-1,1]){
   const f=q*.865;
   b.quad([-1.234,1.405,f],[1.31,1.413,f],[.728,2.061,f*.836],[-.978,2.063,f*.836],0x1c4b66);
   for(const x of [-1.234,.019,1.3])b.rod([x,1.409,f],[x*.691,2.081,f*.836],.041,ivory);
   for(let j=0;j<3;j++)b.rod([-1.77+j*.81,.869,1.173*q],[-1.77+j*.81,.869,1.223*q],.084,stern,12)
 }
 b.quad([1.308,1.403,-.865],[1.308,1.403,.865],[.73,2.054,.726],[.73,2.054,-.726],0x326382);
 b.rod([1.308,1.41,0],[.73,2.054,0],.037,metal);
 b.box(-.145,2.087,0,2.203,.115,1.687,ivory);
 b.box(-.67,2.235,0,.433,.18,.273,metal);
 b.rod([-.721,2.21,0],[-.8,2.961,0],.023,metal);
 b.rod([-.792,2.934,0],[-.792,3.072,0],.069,ivory,9,.063,true,bulbs);
 b.box(-2.617,1.126,0,.57,.276,1.46,ivory);
 b.box(-2.849,1.395,0,.164,.343,1.464,0x2e6b7b);
 const vessel=b.finish(scene,'Mistral • cabin cruiser');
 vessel.position.set(-8.72,0,-24.43);
 for(const q of [-1,1])b.rod([-8.72+q*2.51,.976,-25.38],[-8.88+q*2.72,1.342,-26.41],.024,0x805c45);
 b.finish(scene,'Mooring lines');
 return t=>{
   vessel.position.y=.042*sin(1.322*t)+.023*cos(2.1*t);
   vessel.rotation.set(.027*sin(t*1.35),0,.012*sin(1.81*t+.6))
 }
}
// The stream profile is shared with the terrain cut. Ordered from the
// roadside plunge pool uphill to the forest headwater, in arc coordinates.
const river=[
 [-22,548,-.38,5.18],[-17,548.12,-.065,4.48],[-14,548.48,.045,3.31],
 [-10,549.51,.118,2.59],[-5,550,.21,2.22],[2,550.19,.318,2.16],
 [4.2,550.82,.393,2.21],[8,552.91,.502,2.47],[12.5,554.8,.652,2.28],
 [17,554.4,.856,2.06],[19,554.4,.924,2.02],[26.2,554.4,1.099,2.02],
 [27.1,554.4,1.156,2.02],[28.9,555,3.24,1.89],
 [31,555,3.62,1.68],[34,556,4.08,6.74],[38,557,4.09,9.65],[41,559,4.17,6.94],[42,559,4.56,4.67],[43,559,8.03,4.27],[44.5,558,13.88,3.7],[46,557,14.82,4.74],[50,553,15.37,5.79],[53,552,15.43,4.74],[54,552,15.85,4.2],[55.6,552,24.68,3.64],[57,552,26.48,4.68],[59,555,26.84,5.69],[68,560,28.53,4.87],[77,555,30.08,5.61],[88,560,34.32,6.41],[96,559,37.52,2.54]];
function streamBed(z){
 let i=1;while(i<river.length-1&&z>river[i][0])i++;
 const [a,x,y,w]=river[i-1],[b,X,Y,W]=river[i],k=clamp((z-a)/(b-a),0,1);
 return {x:mix(x,X,k),y:mix(y,Y,k),w:mix(w,W,k)}
}
function cascade(scene){
 riverCrossing(scene);
 const rock=new El(),rng=_l(1598),chunks=[0x40555a,0x536864,0x5c7271,0x465952,0x59755b,0x315a57];
 for(let j=0;j<118;j++){
   const z=32+rng()*49,bed=streamBed(z),q=j%2?1:-1,s=bed.x+q*(bed.w*(.92+rng()*.48));
   const high=ground(s,z),h=max(.491,high-bed.y+1.42);
   const width=.92+rng()*1.46;
   // The lookout sits just above the water. Keep the shore rocks below
   // eye level only where the pier faces the plunge pool.
   const size=h+rng()*1.34;
   const ridge=q>0&&z<38.6?min(size,1.02+.39*sin(j)):size;
   blob(rock,s,bed.y-.19,z,width*1.52,ridge,width,chunks[j%chunks.length],6)
 }
 for(const [x,y,z,h] of [[-6,4,42,11],[5.9,4,43,12],[-7,15,55,11],[5.8,15,54,12]]){
   const bed=streamBed(z);
   for(let j=0;j<6;j++)blob(rock,bed.x+x+(rng()-.5)*3.28,y+h*.361,z+1.5+rng()*2.2,2.4,h*(.61+rng()*.22),3.47,chunks[(j+2)%chunks.length],7)
 }
 bend(rock.finish(scene,'Twin falls • spillway'),0);
 const time={value:0};
 const mat=new he({side:ge,uniforms:{time},vertexShader:`
    varying vec2 st; varying float chute;attribute float speed;
    void main(){st=uv;chute=speed;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
    varying vec2 st; varying float chute;uniform float time,night,sunset;
    void main(){
      float x=st.x,y=st.y;
      float swirl=sin(x*43.+y*4.+1.8*time)*.25+sin(y*7.+time)*.14;
      float stream=sin(x*42.+swirl+1.34*sin(39.*x+y*.223+time))+.62*sin(x*121.-.26*swirl)+.33*sin(x*242.);
      float rush=.52+.27*stream+.18*sin(11.*y+3.*stream+time*11.);
      float ring=sin(y*4.+1.4*stream+.35*sin(45.*x)+time*3.3);
      vec3 pool=mix(vec3(.082,.432,.48),vec3(.321,.779,.794),.49+.17*ring+.14*stream);
      pool+=vec3(.32,.24,.15)*smoothstep(.48,.91,ring)*.41;
      vec3 water=mix(vec3(.24,.673,.787),vec3(.937,.994,1.),clamp(.19+rush,.06,1.));
      vec3 c=mix(pool,water,chute);
      if(y<31.){
         float shore=abs(x-.5)*2.;
         float rapid=sin(5.6*y+time*5.4+stream*1.04+swirl*2.);
         vec3 channel=mix(vec3(.047,.405,.431),vec3(.386,.817,.714),
                 .25+.41*shore+.11*stream+.038*rapid);
         float delta=1.-smoothstep(-13.8,-6.1,y+.56*stream);
         float inlet=1.-smoothstep(-8.,1.,y);
         float wind=sin(16.84*x+2.13*y+1.2*time)+.62*sin(x*19.83-5.27*y+.81*time);
         float fleck=sin(10.*y+time*3.71+4.*sin(x*18.71+1.31*y-time*2.09)+inlet*(1.37*wind+.54*stream));
         float cuts=1.-inlet*smoothstep(-.3,1.5,wind+.34*sin(28.*x+time*.89));
         vec3 tide=vec3(.346,.828,.732)+vec3(.025,.055,.048)*fleck+.039*swirl;
         tide+=smoothstep(.87,1.,fleck)*smoothstep(.39,.92,stream)*.15*cuts;
         channel=mix(channel,tide,delta);
         float tip=smoothstep(.62,.99,shore)*smoothstep(.11,.89,rapid+.39*stream);
         float spume=smoothstep(25.9,26.9,y)*(1.-smoothstep(27.05,27.56,y));
         channel=mix(channel,vec3(.862,.988,.921),.59*tip*cuts+.37*spume*smoothstep(-.25,.86,stream+rapid));
         c=mix(channel,c,max(chute,smoothstep(29.,31.,y)));
         float bridge=max(smoothstep(18.48,20.,y)*(1.-smoothstep(25.09,26.74,y)),
                          smoothstep(-2.93,-.76,y)*(1.-smoothstep(1.4,2.91,y)));
         c*=1.-.48*bridge;
      }
      vec3 evening=mix(vec3(.25,.197,.331),vec3(.895,.687,.641),.36*c.r+.39*c.g+.18*c.b);
      c=mix(c,evening,sunset);
      gl_FragColor=sRGBTransferEOTF(vec4(c*mix(vec3(1.),vec3(.25,.43,.6),night),1.));
      #include <colorspace_fragment>
    }`});
 const pos=[],uv=[],ids=[],speed=[];
 for(let j=0;j<=472;j++){
   const z=-22+.25*j,bed=streamBed(z);
   for(let i=0;i<=28;i++){
      const u=i/28,q=(u-.5)*2,fall=max(band(z,26.9,27.4,28.89,29.74),band(z,40,41.25,45.32,46.14),band(z,51.68,53.39,56.72,57.9));
      const x=bed.x+q*bed.w*1.138;
      const y=bed.y+mix(.008,.048,ss(z,29,31))*sin(z*2+i)+fall*mix(.019,.152,ss(z,29,31))*sin(i*6.74);
      pos.push(...point(x,y,z).toArray());uv.push(u,z);speed.push(fall);
      const k=speed.length-1;
      if(j*i)ids.push(k-30,k-1,k,k-30,k,k-29)
   }
 }
 const geo=Gs(pos,ids);geo.setAttribute('uv',new pe(uv,2));geo.setAttribute('speed',new pe(speed,1));
 const water=new le(geo,mat);water.name='Twin falls • stream';scene.add(water);
 const foam=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xd8f9ff}),146);
 const tmp=new THREE.Object3D();foam.frustumCulled=false;scene.add(foam);
 // A shallow, curved fan above the lower plunge pool. Its ends disappear
 // into the spray. Fixed world geometry gives the pier and passing drone
 // different silhouettes and lets real rocks mask the sunlit droplets.
 const arc=new THREE.PlaneGeometry(1,1,40,1),strip=arc.attributes.position,uvs=arc.attributes.uv;
 const hub=point(558.46,5.84,39.72);
 for(let i=0;i<strip.count;i++){
   const t=.08+uvs.getX(i)*(PI-.16),r=3.69+1.61*(uvs.getY(i)-.5);
   const p=point(558.46+1.84*r*cos(t),4.29+.91*r*sin(t),39.72+.82*cos(t*2)+.21*sin(t));
   strip.setXYZ(i,p.x-hub.x,p.y-hub.y,p.z-hub.z)
 }
 const strength={value:0};
 const tint=new he({side:ge,transparent:true,depthWrite:false,uniforms:{time,strength},
  vertexShader:`
   varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
   varying vec2 st;
   uniform float time,strength;
   void main(){
     float u=st.x,v=st.y;
     float drift=sin(u*31.+.9*time+.82*sin(u*16.+1.3*time));
     float veil=.72+.16*drift+.14*sin(13.*u-.63*time+v*1.9)+.07*cos(67.*u+time-v*2.);
     float haze=smoothstep(.01,.23,u)*(1.-smoothstep(.76,.98,u))*veil;
     float f=(v-.5)*1.74+.5;
     vec3 hue=mix(vec3(.67,.47,1.),vec3(.30,.76,1.),smoothstep(.04,.27,f));
     hue=mix(hue,vec3(.39,1.,.67),smoothstep(.25,.5,f));
     hue=mix(hue,vec3(1.,.9,.38),smoothstep(.47,.70,f));
     hue=mix(hue,vec3(1.,.47,.35),smoothstep(.68,.93,f));
     float edge=1.-smoothstep(.155,.5,abs(v-.5));
     float band=smoothstep(.15,.79,edge);
     gl_FragColor=vec4(mix(vec3(.91,.97,1.),hue,band),strength*haze*edge);
   }`});
 tint.forceSinglePass=true;
 const bow=new THREE.Mesh(arc,tint);bow.position.copy(hub);bow.name='Twin falls • spray bow';bow.visible=false;scene.add(bow);
 const fall=t=>{
   time.value=t;
   foam.material.color.set(0xd8f9ff).lerp(Eg(0xffba96),sunsetUniform.value);
   for(let i=0;i<146;i++){
     const u=(t*(1.23+.39*sin(i))+i*.371)%1,upper=i%2===0;
     tmp.position.copy(point((upper?552:559)+3.36*sin(i*1.36)+.28*sin(i+u*3.),(upper?15.35:4.13)+sin(u*PI)*(.75+.47*cos(i)),(upper?53.77:41.95)-2.73*u));
     tmp.scale.setScalar(.059+.39*sin(i*24.2)**2*(1-u));tmp.updateMatrix();foam.setMatrixAt(i,tmp.matrix)
   }
   foam.instanceMatrix.needsUpdate=true
 }
 fall.mist=(camera,rain,screening)=>{
   const d=camera.position.distanceTo(hub);
   strength.value=screening?0:.72*band(d,2.6,6.2,23,42)*(1-ss(rain,.05,.63))*
     (1-ss(nightUniform.value+.91*sunsetUniform.value,.08,.73));
   bow.visible=strength.value>.002
 };
 return fall
}

// A short stone box culvert spans the channel. Its top follows the
// existing asphalt camber. It neither fills the stream nor moves the cars.
function riverCrossing(scene){
  const b=new ArcBuilder(),s=554.4,edge=driveZ(s),stone=0x728685,trim=0x9caca5,green=0x236165;
  for(const q of [-1,1]){
    const a=q*3.42;
    b.box(a,1.93,edge,.74,3.29,7.27,stone);
    for(const bank of [-1,1]){
      const inner=edge+bank*3.67;
      for(let j=0;j<7;j++){
        const width=.85+.09*(6-j);
        b.box(a+q*(width-.72)*.5,1.198+.332*j,inner,width,.314,.216,j%2?trim:stone)
      }
    }
  }
  // Short side-by-side lintels, never crossing the road's top surface.
  for(let k=0;k<20;k++){
    const x=-4.75+k*.5,top=driveY(s+x);
    b.box(x,top-.264,edge,.501,.397,7.19,stone);
    for(const q of [-1,1]){
      b.box(x,top-.179,edge+q*3.619,.51,.389,.17,trim);
      b.box(x,top+.062,edge+q*3.465,.51,.187,.209,0xf2dba9);
      b.box(x,top+.78,edge+q*3.459,.507,.073,.067,green);
      if(k%2===0||k===19)b.box(x,top+.405,edge+q*3.459,.07,.802,.084,green)
    }
  }
  bend(b.finish(scene,'Estuary • road crossing'),s);
  const rand=_l(119);
// River polish: sparse rocks along both edges, never down the thalweg.
  for(const [origin,q,num] of [[-12.1,-1,5],[-8.7,1,11],[-4.96,-1,8],[5.7,-1,8],[9.1,1,13],[14.7,-1,10],[17.5,1,5]]){
    for(let i=0;i<num;i++){
      const z=origin+(rand()-.5)*3.7,m=streamBed(z);
      const r=.24+.65*rand(),x=m.x+q*(m.w*(.92+.43*rand())+r*.42);
      blob(b,x,max(m.y,ground(x,z))-.072,z,r,.21+r*.58,r*(.64+rand()*.67),[0x7d9089,0xb8ab8b,0x57716b,0xd5caaa][i%4],6);
    }
  }
  for(const [x0,z0] of [[-1.28,-6.4],[1.62,-11.54],[-1.47,9.18],[1.73,5.04],[1.41,14.93]]){
    for(let j=0;j<27;j++){
      const z=z0+rand()*2.08,m=streamBed(z),x=m.x+m.w*x0+rand()*.68-.34;
      const h=max(ground(x,z),m.y)-.184;
      for(let k=0;k<4;k++){
        const dx=.75*(rand()-.5),dz=rand()-.56,l=.58+rand()*.86;
        const a=[x,h,z],p=[x+dx*.33,h+l*.79,z+dz*.22],q=[x+dx,h+l*.84,z+dz];
        const c=[0x8fba4f,0xb6d158,0x256943,0x589345][k];
        b.quad(a,[a[0]+.061,h,z-.048],[p[0]+.092,p[1],p[2]-.041],p,c);
        b.quad(p,[p[0]+.092,p[1],p[2]-.041],q,q,c)
      }
    }
  }
  for(const q of [-1,1])for(let j=0;j<8;j++){
    const z=27.42+j*.27,m=streamBed(z);
    blob(b,m.x+q*(m.w*1.17+.39),m.y-.11,z,.74,.53,.47,j%2?0x80938a:0x647a78,6)
  }
  bend(b.finish(scene,'Estuary • shingle'),0)
}
