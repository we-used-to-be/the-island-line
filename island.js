// World rail. All distances are arc lengths. Local z is inward.
const LEN=760,RAD=LEN/(2*Math.PI),PI=Math.PI,TAU=2*PI,V3=THREE.Vector3;
const {sin,cos,exp,abs,max,min,sqrt,hypot}=Math;
const {clamp,smoothstep:ss,lerp:mix}=THREE.MathUtils;
const rnd=_l(210813), pick=a=>a[Math.floor(rnd()*a.length)];
const wrapD=s=>(s%LEN+LEN)%LEN;
function point(s,y=0,z=0){const a=s/RAD;return new V3((RAD-z)*sin(a),y,RAD-(RAD-z)*cos(a))}
function polar(v){return [wrapD(Math.atan2(v.x,RAD-v.z)*RAD),RAD-hypot(v.x,RAD-v.z)]}
function band(s,a,b,c,d){return ss(s,a,b)*(1-ss(s,c,d))}
function coast(s){
 const a=s/RAD,u=wrapD(s);
 return 12.8+4.2*sin(a*7+.2)+1.7*sin(a*11)-43*band(u,72,130,402,452)-28*band(u,424,493,632,700);
}
function ground(s,z){
 const x=wrapD(s),u=z-coast(s),a=s/RAD;
 if(u<0)return -.38;
 const beach=band(x,84,120,246,279), town=band(x,230,272,398,439);
 const level=4.75+.27*sin(a*13+.16*z)+.17*sin(a*31-z*.32);
 const peak=(26+10*cos(4*a)+6*sin(6*a)+3*sin(a*12)) * ss(z,29,89)*(1-ss(z,93,120))+27*ss(z,74,120);
 const tropic=band(x,426,494,620,686);
 const grass=mix(level,3.36,town+tropic*.9)*(1-exp(-.36*u))-.115;
 const natural=mix(grass,.105+.087*u+.12*sin(x*.23+z*.65)-.15*exp(-u),beach*(1-ss(u,20,34)) )+peak;
 const shaped=mix(min(natural,3.48),natural,ss(abs(z),3.45,7.1));
 let y=mix(driveY(s)-.063,shaped,ss(abs(z-driveZ(s)),3.68,6.66));
 if(x>515&&x<600&&z>29&&z<99){
   const k=streamBed(z),a=abs(x-k.x),edge=a/k.w;
   const bed=k.y-.69-3.43*max(band(z,39,40.6,45,46.73),band(z,51,53.83,56.24,58))+ss(edge,.74,1.63)*(2.68+1.3*sin(z*.37+x*.51));
   y=mix(y,bed,(1-ss(edge,1.22,2.44))*band(z,29,31,90,98))
 }
 if(x>530&&x<574&&z<31){
   const bed=streamBed(z),k=abs(x-bed.x)/bed.w;
   const floor=bed.y-.59;
   const inner=x>bed.x,delta=abs(x-bed.x);
   const span=max(band(z,-18,-11,-4,1.9),band(z,1.4,5,14,18.83));
   const shoal=span*(inner?.9+.12*sin(.81*z):.22+.076*sin(z));
   const culvert=band(z,16.33,18.54,26.72,28.51);
   // On the inside of each bend leave a narrow shelf, then rise slowly;
   // on the outside retain the steeper boulder bank. Recess both abutments.
   const rise=ss(delta,.84*bed.w,1.65*bed.w+3.22*shoal)*max(.15,y-floor);
   const shelf=ss(k,.83,1.155)*.77+ss(delta,1.27*bed.w,1.86*bed.w+2.99*shoal)*max(0,y-floor-.77);
   const bank=mix(rise,shelf,min(1,shoal*1.43));
   const low=floor+mix(bank,ss(delta,2.78,3.95)*max(0,y-floor),culvert);
   y=mix(y,low,(1-ss(delta,1.75*bed.w+3.46*shoal,2.*bed.w+4.27*shoal))*(1-ss(z,29,31)))
 }
 return cutShore(x,z,y);

}
function bend(group,s){
 group.traverse(m=>{
  if(!m.isMesh)return;const geo=m.geometry, p=geo.attributes.position;
  for(let k=0;k<p.count;k++){const v=point(s+p.getX(k),p.getY(k),p.getZ(k));p.setXYZ(k,v.x,v.y,v.z)}
  geo.computeVertexNormals();geo.computeBoundingSphere();
 });return group;
}
class ArcBuilder extends El{
 box(x,y,z,w,h,d,...args){
   const count=Math.ceil(w/2);
   for(let k=0;k<count;k++)super.box(x-w/2+w*(k+.5)/count,y,z,w/count,h,d,...args)
 }
}
function railway(scene){
 const b=new ArcBuilder(),mark=Cg();
 for(let k=0;k<38;k++){
  Ig(b);if(!(k%2))Pg(b);
  const part=bend(b.finish(scene,'Rail • '+k),k*20);part.children[0].receiveShadow=true;
 }
 Lg(b);const lighthouse=b.finish(scene,'Cape light');lighthouse.position.set(-5,0,-46);
 const carriages=[],panels=[];
 for(const off of [-8,8]){
  const cb=new El();Rg(cb,off,mark);
  if(off>0){Ng(cb);drivingDesk(cb,off)}
  const body=cb.finish(scene,off>0?'Aoi':'Nagi');
  for(const m of body.children){m.geometry.translate(-off,0,0);m.castShadow=m.material===Ws}
  if(off>0){
    cb.rod([-.011,0,0],[-.011,.058,0],.004,0xf87a49,6,.002,true,Hs);
    const needle=cb.finish(body,'Speed indicator');needle.position.set(7.46,6.446,0);body.userData.needle=needle;
    Ug(cb);const straps=cb.finish(body,'Hanging rings');straps.position.set(0,7.415,-.88);body.userData.straps=straps;
    for(const u of [-5.48,5.48])for(const sign of [-1,1]){
     coachLeaf(cb,0,0,1,sign);
     const m=cb.finish(body,'Sliding doors');panels.push({m,sign,u})
    }
  }
  carriages.push({body,off})
 }
 for(let k=-3;k<=3;k++)b.box(k*.055,6.23,0,.05,2.52,2.37,k%2?jt:ti);
 const bellows=b.finish(scene,'Flexible connector');
 return {cars:carriages,move(t,d,door,speed){
  for(const {body,off} of carriages){
   const rear=point(d+off-5.576),front=point(d+off+5.576);
   body.position.lerpVectors(rear,front,.5);body.rotation.y=-Math.atan2(front.z-rear.z,front.x-rear.x);
   body.position.y=.004*sin(t*12);
   if(off>0){body.userData.straps.rotation.z=.021*sin(t*3.5);body.userData.needle.rotation.x=1.99-speed*.241}
  }
  for(const {m,sign,u} of panels)m.position.set(u+sign*(.343+.713*door),0,1.425+ss(door,0,.14)*.079);
  bellows.position.copy(point(d,0,-.14));bellows.rotation.y=-d/RAD
 }}
}
// One small, tiling material. Seeded in isolation: changing the grass never
// changes the tree or house layout. Store scuffs and tapered blades together.
function makeSward(){
 const w=384,c=document.createElement("canvas");c.width=c.height=w;
 const g=c.getContext("2d"),rng=_l(81377);
 g.fillStyle="#808080";g.fillRect(0,0,w,w);
 function wrap(x,y,draw){
   for(const i of x<24?[0,w]:x>w-24?[0,-w]:[0])for(const j of y<24?[0,w]:y>w-24?[0,-w]:[0]){
     g.save();g.translate(x+i,y+j);draw();g.restore()
   }
 }
 for(let k=0;k<890;k++){
   const x=w*rng(),y=w*rng(),a=rng()*6.28,t=rng()*8+3,u=rng()*3+1.5;
   g.fillStyle=k%3?'#3d444e38':'#dbe2864d';
   wrap(x,y,()=>{g.beginPath();g.ellipse(0,0,t,u,a,0,TAU);g.fill()})
 }
 for(let k=0;k<2170;k++){
    const x=rng()*w,y=rng()*w,angle=sin(.0491*y+.5*cos(.03272*x))*.62+rng()*.91-.8;
    for(let j=-1;j<=1;j++){
      const a=angle+j*.41,h=3+rng()*9,d=.88+rng()*1.45;
      g.fillStyle=(k+j)%3?'#3c4542b8':'#ececb5dd';
      wrap(x,y,()=>{g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-d,-.47*h,d*.7,-h);g.lineTo(d*.88,-1);g.fill()})
    }
 }
 const map=new THREE.CanvasTexture(c);
 map.wrapS=map.wrapT=THREE.RepeatWrapping;map.minFilter=THREE.LinearMipmapLinearFilter;
 return map
}
function makeTerrain(scene,uni){
 uni.sward={value:makeSward()};
 const soil=new he({uniforms:uni,side:ge,vertexShader:vl,fragmentShader:Ml+`
 uniform sampler2D sward;
 uniform float soilQuality;
 void main(){
   vec2 p=P.xz;
   float a=noise2(p/11.);
   float b=noise2(p/4.);
   float c=noise2(p/53.);
   float ar=mod(atan(p.x,120.957757-p.y)*120.957757+760.,760.);
   float z=120.957757-length(p-vec2(0.,120.957757));
   float beach=smoothstep(82.,117.,ar)*(1.-smoothstep(245.,278.,ar));
   float forest=smoothstep(411.,463.,ar)*(1.-smoothstep(640.,702.,ar));
   float r=length(cameraPosition-P);
   vec3 stone=mix(vec3(.09,.31,.36),vec3(.68,.73,.61),a*.46+b*.37+c*.17);
   float g=smoothstep(.22,.8,c*.68+b*.23+a*.31);
   vec3 hill=mix(vec3(.109,.414,.31),vec3(.775,.865,.246),g*g);
   hill=mix(hill,vec3(.038,.363,.297),forest*.57+smoothstep(6.,23.,P.y)*.35);
   vec3 rgb=mix(stone,hill,smoothstep(1.42,3.31,P.y+2.*(a-.5)));
   vec3 sand=mix(vec3(.922,.719,.508),vec3(1.,.967,.79),.5*a+.32*b+.3*c);
   rgb=mix(rgb,sand,beach*(1.-smoothstep(-10.,1.,z+a*4.)));
   rgb*=1.-.32*(1.-smoothstep(1.,3.4,abs(z+.3)));
   vec2 uv=(p-vec2(0.,120.957757))/360.+.5;
   vec3 imprint=texture2D(cover,uv).rgb;
   vec3 norm=normalize(cross(dFdx(P),dFdy(P)));
   // World-space grass on level ground only. Let mips and the distance
   // envelope absorb subpixel blades before the distant hills shimmer.
   float turf=smoothstep(1.9,3.49,P.y)*smoothstep(.42,.87,abs(norm.y));
   turf*=1.-beach*(1.-smoothstep(-7.,1.,z));
   turf*=smoothstep(2.6,5.4,abs(z))*(1.-imprint.g);
   if(soilQuality>.5){
     vec2 q=p+vec2(.46*a,.52*b);
     vec3 tuftTex=texture2D(sward,q*.0643).rgb-.485;
     float d=tuftTex.r*.35+(tuftTex.g-tuftTex.b)*.38;
     vec3 wash=vec3(.108,.073,-.028)*d;
     if(soilQuality>1.5){
       vec2 crossUV=mat2(.84,.542,-.542,.84)*q;
       vec3 fine=texture2D(sward,crossUV*.196).rgb-.485;
       d+=fine.r*.56+.22*(fine.r-fine.b);
       wash+=vec3(.056,.078,.016)*fine.g;
     }
     float edge=1.-smoothstep(soilQuality>1.5?31.:18.,soilQuality>1.5?76.:52.,r);
     rgb+=(rgb*d+wash)*turf*edge;
   }
   if(ar>534.&&ar<572.&&z < 28.5){
     float center=548.3+2.*smoothstep(-16.,-4.,z)+4.21*smoothstep(2.,13.,z);
     float edge=1.-smoothstep(3.64,7.6,abs(ar-center)+.69*(a-b));
     float silt=edge*(1.-smoothstep(1.23,3.47,P.y+.42*b))*smoothstep(-16.,-12.,z);
     rgb=mix(rgb,mix(vec3(.268,.491,.428),vec3(.938,.852,.612),.41+.28*b+.12*a),silt*.85);
   }
   float shade=dot(norm,normalize(mix(sun,moon,night)*(1.-sunset)+west*sunset));
   rgb*=.78+.29*max(0.,shade);
   rgb=mix(rgb,vec3(.94,.852,.652),imprint.g*.74);
   rgb*=1.-mix(vec3(.42,.335,.288),vec3(.63,.55,.51),forest)*imprint.r;
   vec3 noct=rgb*vec3(.165,.268,.434)+vec3(.016,.019,.059);
   noct+=vec3(.64,.387,.126)*imprint.b;
   vec3 dusk=rgb*vec3(.95,.655,.619)+vec3(.104,.022,.105);
   dusk+=vec3(.355,.155,.048)*imprint.b;
   rgb=rgb*(1.-night-sunset)+noct*night+dusk*sunset;
   float fogDistance=r*(1.-.88*overview);
   rgb=mix(rgb,mix(mix(vec3(.731,.912,1.),vec3(.133,.235,.395),night),vec3(.94,.597,.49),sunset),1.-exp(-fogDistance*fogDistance*.000032));
 `+Sl});
 const pos=[],inds=[];
 const sections=640,count=65;
 // Add detail only along the narrow channel. Stitch each ring to the
 // next one; extra samples at the banks never create T-junctions.
 let prev=[];
 for(let k=0;k<=sections;k++){
   const slices=(k>449&&k<482)?3:1;
   for(let n=1;n<=slices;n++){
     const s=LEN*(k-1+n/slices)/sections;
     const bounds=[driveZ(s)-3.679,driveZ(s),driveZ(s)+3.679];
     for(let l=0;l<=count;l++)bounds.push(coast(s)-.35+(RAD-coast(s)+.35)*(l/count)**1.51);
     if(s>534&&s<571)for(let z=coast(s)+.26;z<32;z+=.46)bounds.push(z);
     bounds.sort((a,b)=>a-b);
     const next=bounds.map(z=>{
       const i=pos.length/3;pos.push(...point(s,ground(s,z),z).toArray());return {i,z}
     });
     if(prev.length){
        if(prev.length===next.length){
          for(let j=1;j<next.length;j++)inds.push(next[j-1].i,prev[j].i,next[j].i,prev[j].i,prev[j-1].i,next[j-1].i)
        }else{
          let p=0,q=0;
          while(p+1<prev.length||q+1<next.length){
            if(q+1===next.length||(p+1<prev.length&&prev[p+1].z<next[q+1].z)){
               inds.push(prev[p+1].i,prev[p].i,next[q].i);p++
            }else{
               inds.push(next[q].i,prev[p].i,next[q+1].i);q++
            }
          }
        }
     }
     prev=next
   }
 }
 const earth=new le(Gs(pos,inds),soil);earth.name='Island terrain';scene.add(earth);
 return meadow(scene,uni);
}
function blob(b,x,y,z,sx,sy,sz,c,n=8){
 const levels=[[-1,.08],[-.37,.86],[.26,1],[.79,.65],[1,.06]];
 const row=(k,j)=>[x+sx*levels[k][1]*cos(j*TAU/n),y+sy*levels[k][0],z+sz*levels[k][1]*sin(j*TAU/n)];
 for(let l=0;l<4;l++)for(let j=0;j<n;j++)b.quad(row(l,j),row(l+1,j),row(l+1,j+1),row(l,j+1),c)
}
function palm(b,x,y,z,h){
 const lean=1.28*cos(x);
 for(let k=0;k<14;k++){const a=k/14,t=a<.53?a*.33/.53:.33+.67*(a-.53)/.47;const r=.198-a*.092;b.rod([x+lean*t,y+h*a,z],[x+lean*t,y+h*a+.054,z],r,0x714c2e,7,r*.975,false)} b.rod([x,y,z],[x+lean*.33,y+h*.53,z],.19,0x997045,7,.14);
 b.rod([x+lean*.33,y+h*.53,z],[x+lean,y+h,z],.14,0xc39454,7,.09);
 for(let k=0;k<12;k++){
  const a=k*2.39,rad=2.35+.97*rnd(),drop=k%2?1.23+.22*sin(k*6+x):.27+.46*sin(x+k);
  const v=(f,u)=>[x+lean+cos(a)*rad*f+u*sin(a),y+h+sin(PI*f)*(.91+.27*sin(k+x))-f*f*drop-abs(u)*.67,z+sin(a)*rad*f-u*cos(a)];
  const c=pick([0x3a9259,0x90be47,0x53ab56,0x136e55]);
  for(let j=0;j<6;j++)for(const side of [-1,1]){
   const f=j/6,g=f+1/6;
   if(side>0)b.rod(v(f,0),v(g,0),.024*(1-.63*f),0xadb458,4,.024*(1-.63*g),false);
   for(let k=0;k<3;k++){
    const l=f+k/18,r=l+1/18;
    const a=.11+.028*sin(123*l+x),width=side*(.358+.061*cos(29*l+x));
    b.quad(v(l,0),v(r,0),v(min(1,r+a*.81),sin(r*PI)*width),v(min(1,l+a),sin(l*PI)*width),side<0?c:Eg(c).clone().multiplyScalar(.722).getHex())
   }
  }
 }
}
function shore(scene){
 const b=new El(),layout=[];
 beachLayouts.set(scene,layout);
 for(let k=0;k<15;k++){
  const s=117+k*9;
  for(let j=0;j<(k%4===0 ? 0:k%3===0?1:2);j++){
   const x=1+j*4+rnd(),z=coast(s+x)+3.25+rnd()*9,y=ground(s+x,z);
   shade(s+x,z,1.54);shade(s+x+.87,z+.77,1.67);
   const c=pick([0xe05251,0x22a4bd,0xf6aa38,0xeb7243,0x10a59a]);b.rod([x,y,z],[x,y+2.72,z],.043,0x94573e);
   for(let a=0;a<14;a++){
    const v=(i,r,h)=>[x+r*cos(TAU*i/14),y+h,z+r*sin(TAU*i/14)],tint=a%2?0xfff3d6:c;
    b.quad(v(a,0,2.74),v(a,.9,2.51),v(a+1,.9,2.51),v(a+1,0,2.74),tint);
    b.quad(v(a,.9,2.51),v(a,1.55,2.03),v(a+1,1.55,2.03),v(a+1,.9,2.51),tint);
   }
   if(s+x>177&&s+x<237.5)setLounger(layout,b,s,x,z,c);
   else b.box(x+.22,y+.08,z+.37,.74,.05,1.93,c);
   const board=ground(s+x+1.86,z);
   blob(b,x+1.86,board+1.15,z,.38,1.24,.11,0xffe595);
   b.box(x+1.86,board+1.21,z+.11,.098,2.13,.042,c);
  }
  if(k%2===0){
    const dx=s===207?-1.88:0;
    shade(s+dx,-8,3.7);palm(b,dx,ground(s+dx,-8),-8,5.8+rnd()*3)
  }
  for(let l=0;l<4;l++)blob(b,rnd()*6,.04,coast(s)-2-rnd()*2,.7+rnd(),.35+rnd(),.76,0x596e70);
  bend(b.finish(scene,'Sunshade beach'),s);
 }
}
function harbor(scene){
 const b=new El();
 for(let s=265;s<=405;s+=10){
  for(let k=0;k<2;k++){
   const z=-10.2-k*12-rnd()*2.6;shade(s,z,6);
   if(s>327&&s<346&&k===0)continue;
   house(b,0,2.69,z,7+rnd()*2,4+rnd()*5+k*2,pick([0xc75a3c,0xd85032,0xf68a43,0xa63e37]),s);
  }
  if(s<320||s>370){
   // A half-turn about the shop centre before folding the street onto
   // the rail arc keeps the winding, lettering, lanterns and doors together.
   const start=new Map([...b.map.values()].map(m=>[m,m.v.length])),z=33.36;
   house(b,0,2.95,z,6,5+rnd()*5,0xc75444,s);
   for(const m of b.map.values())for(let i=start.get(m)||0;i<m.v.length;i+=3){
     m.v[i]=-m.v[i];m.v[i+2]=2*z-m.v[i+2]
   }
  }
  canopy(s+4.8,3.22,-9.7,4.65+natureRand()*2.13,false);
  if(s<320||s>365){
   const z=4.8;
   b.rod([0,3,z],[0,8.5,z],.075,0x2b515a);
   b.rod([0,8.5,z],[0,8.5,z-.83],.081,0x2b515a);
   b.rod([0,8.15,z-.8],[0,8.36,z-.8],.19,0xfff3d9,8,.23,true,bulbs);
   lampSpecs.push([s,8.09,z-.8,3.6]);lightPool(s,z-.8,4.22)
   b.box(0,3.87,z,10,.095,.13,0xafa486);
   for(let j=-4;j<=5;j++)b.box(j,3.54,z,.063,.88,.06,0xbba78c)
  }
  bend(b.finish(scene,'Minato • roofline'),s)
 }
}
function grove(scene){
 const b=new El();
 for(let s=455;s<=660;s+=7){
  for(let k=0;k<10;k++){
   const x=rnd()*7,z=k<3?-6-rnd()*10:32.25+rnd()*25.75,y=ground(s+x,z),h=5+rnd()*13;
   if(y<0||(s>=495&&s<580&&k<3)||(k>=3&&abs(s+x-556)<19))continue;
   if(k>=3&&!walks.clear(s+x,z,2.75)){seedling();seedling();continue}
   const foot=1-(k<3?.61*band(s+x,578,589,631,642):0);shade(s+x,z,4.53*foot);shade(s+x,z,1.89*foot);
   if(k<3){if(k!==2||s%2===0){
      // A windswept, low coastal copse behind the forest stop. No per-view toggles.
      const opening=band(s+x,578,589,631,642),low=2.58+min(.165*abs(z),2.55)+.04*h;
      const treeHeight=mix(h*1.014,min(h,low),opening);
      canopy(s+x,y,z,treeHeight,seedling()<.31)
    }}
   else thicket(b,x,y,z,h,2.51+seedling()*1.12,seedling()<.41)
  }
  for(let i=0;i<14;i++){
    const x=rnd()*7,z=5.1+rnd()*7.9,y=ground(s+x,z);
    if(s+x>585&&s+x<635||abs(s+x-streamBed(z).x)<streamBed(z).w*1.87+1.75){
     if(i===0&&s%3===0){rnd();for(let leaf=0;leaf<12;leaf++)rnd()}
     else if(i%2)seedling();
     else{rnd();rnd();rnd();if(i%4===0){natureRand();natureRand()}}
     continue
    }
    if(i===0&&s%3===0){palm(b,x,y,z,3.15+rnd()*.75);shade(s+x,z,2.86)}
    else if(i%2)fern(b,x,y,z,1.02+seedling()*.88);
    else{
     const r=.48+rnd(),ht=.5+rnd()*.41;rnd();
     if(i%4===0)shrub(s+x,y,z,.68*r+.32,ht,i%8===0)
    }
    shade(s+x,z,1.1)
  }
  bend(b.finish(scene,'Rainforest'),s)
 }
}
const imprint=document.createElement('canvas');imprint.width=imprint.height=1536;
const brush=imprint.getContext('2d');brush.fillStyle='black';brush.fillRect(0,0,1536,1536);
brush.translate(768,768);brush.scale(1536/360,1536/360);brush.translate(0,-RAD);
function shade(s,z,r){
 const v=point(s,0,z),grad=brush.createRadialGradient(v.x,v.z,0,v.x,v.z,r);
 grad.addColorStop(0,'#ff0000');grad.addColorStop(.5,'#c70000a5');grad.addColorStop(1,'#ca000000');
 brush.fillStyle=grad;brush.fillRect(v.x-r,v.z-r,r*2,r*2)
}
function heart(scene){
 walkingPlaces(scene);
 const b=new El(),rng=_l(341);
 for(let chunk=0;chunk<30;chunk++){
  for(let j=0;j<53;j++){
   const s=(chunk+rng())*LEN/30,z=23+rng()*67;
   if(z<32&&s>240&&s<410)continue;
   const x=rng()*3,h=ground(s,z),u=point(s,h,z);
   if(h<1||z<38||abs(s-streamBed(z).x)<streamBed(z).w+9||!walks.clear(s,z,3.4))continue;
   const r=1.35+rng()*2.57,sz=3.2+rng()*6;
   if(j%5===0)thicket(b,u.x,u.y,u.z,sz*1.23,r,true);
   else {
    const rise=rng();rnd();
    if(j%2===0)thicket(b,u.x,u.y,u.z,sz+r*rise,r,false)
   }
   shade(s,z,r*1.25);
  }
  b.finish(scene,'Island ridge');
 }
}

function streets(scene){
 const b=new El(),rng=_l(22886);
 for(let s=229;s<437;s+=8){
  if(abs(s-340)<26)continue;
  for(const off of [6.12,17.42]){
   if(off>10&&s>280&&s<319)continue;
   for(let k=0;k<7;k++){
    let x=k+1,z=off+rng()*.53,y=ground(s+x,z);
    const h=.49+.19*rng();
    rnd();for(let c=0;c<5;c++){rng();rng();rnd()}
    if(!walks.clear(s+x,z,.97))continue;
    if(k%2===0||natureRand()<.37)shrub(s+x,y,z,.67+.35*natureRand(),h+.28*natureRand(),k%3!==0);
    shade(s+x,z,1.22)
   }
  }
  if(s%3===0){
   let z=16.7,y=ground(s+4,z);
   b.box(4,y+.43,z,2.85,.15,.51,0xb86b42);
   b.box(4,y+.84,z+.21,2.85,.42,.11,0xa36239);
   for(const side of [-1,1])b.box(4+side*1.1,y+.23,z,.146,.63,.38,0x27414c)
  }
  bend(b.finish(scene,'Coastal promenade'),s)
 }
}
