
// The east end of Aoi's awning, just inside the drip on that corner.
// These coordinates also bind the wind chime's acoustic source.
const aoiBell=point(316.62,5.44,29.49);
function bellBeat(g){
 const start=Math.floor(g/39)*39,t=g-start;
 return start+(t>=32.2?32.2:t>=18.7?18.7:t>=6.4?6.4:-6.8)
}
function buildAoiBell(scene){
 const mount=new THREE.Group();scene.add(mount);mount.position.copy(aoiBell);
 mount.rotation.y=-316.62/RAD;mount.name='Aoi • summer wind chime';
 const swing=new THREE.Group();mount.add(swing);
 const glass=new THREE.Mesh(new THREE.LatheGeometry([
   [.005,-.105],[.054,-.120],[.091,-.148],[.123,-.194],[.141,-.258],
   [.145,-.301],[.150,-.308],[.135,-.314]
 ].map(([x,y])=>new THREE.Vector2(x,y)),18),new THREE.MeshPhongMaterial({
   color:0x77cdc5,specular:0xc6fcf1,shininess:85,
   side:THREE.DoubleSide,transparent:true,opacity:.55,depthWrite:false,forceSinglePass:true
 }));
 glass.renderOrder=3;swing.add(glass);
 const b=new El();
 b.rod([0,0,0],[0,-.136,0],.006,0x7b4544,6);
 b.rod([0,-.171,0],[0,-.426,0],.004,0xb67546,5);
 b.rod([0,-.300,0],[0,-.335,0],.035,0xffce82,10,.018);
 const rim=(t,r,y)=>[r*cos(t),y,r*sin(t)];
 for(let i=0;i<18;i++){
   const l=i*TAU/18,h=(i+1)*TAU/18;
   b.quad(rim(l,.145,-.309),rim(h,.145,-.309),rim(h,.146,-.299),rim(l,.146,-.299),
     i%3===0?0x94e0d3:0x497b79)
 }
 // A single pale jade brush stroke and a soft reflection make the thin
 // shell legible against the shade without resorting to a point light.
 b.rod([-.075,-.152,-.054],[-.110,-.210,-.073],.005,0xceffec,6,.008);
 b.rod([-.11,-.210,-.073],[-.123,-.262,-.073],.008,0xb7efd9,6,.004);
 const paper=-.387;
 b.box(0,paper-.143,0,.137,.286,.008,0xf5dfae);
 b.box(0,paper-.014,0,.137,.028,.010,0x538b86);
 b.box(0,paper-.264,0,.137,.044,.010,0x6da6a0);
 // Brush strokes spell 夏, then a hand-drawn breeze and a cinnabar seal.
 const strokes=[
  [[-.041,.045],[.041,.045]],[[.001,.045],[-.011,.035]],
  [[-.026,.033],[.022,.033],[.022,-.009],[-.026,-.009],[-.026,.033]],
  [[-.025,.018],[.022,.018]],[[-.025,.005],[.022,.005]],
  [[-.012,-.01],[-.031,-.030]], [[-.019,-.020],[.024,-.020],[.004,-.043],[-.035,-.051]],
  [[-.020,-.024],[.008,-.042],[.037,-.050]]
 ];
 for(const z of [-.005,.005]){
   const front=z<0?1:-1;
   for(const stroke of strokes)
     for(let i=1;i<stroke.length;i++){
       const at=n=>[stroke[n][0]*front,paper-.100+stroke[n][1],z];
       b.rod(at(i-1),at(i),.003,0x2b443f,3)
     }
   b.box(.027*front,paper-.185,z,.015,.017,.002,0xa85351)
 }
 b.finish(swing,'Aoi • cord, rim and summer wish');
 mount.visible=false;
 return (g,on)=>{
   if(mount.visible!==on)mount.visible=on;
   if(!on)return;
   const a=g+.22-bellBeat(g+.22),gust=ss(a,0,.20)*exp(-a*1.48)*sin(a*10.4+.2);
   swing.rotation.z=.065*sin(g*1.08)+.22*gust;
   swing.rotation.x=.075*sin(g*.83+.98)-.16*gust;
 }
}
// The blue awning at s=315 faces out to sea. Its hem is at z=29.51,
// y=5.46; use a local metric frame rather than stretching across the island.
// This pass is independent of the sky, camera lens, RNG and the travel clock.
function buildShopRain(scene){
 const windBell=buildAoiBell(scene);
 const center=point(315,3.28,28.17),axis=new V3(cos(315/RAD),0,sin(315/RAD));
 const uniforms={
   time:{value:0},wet:{value:0},light:{value:0},simple:{value:false},viewer:{value:0}
 };
 let mesh,groundCount;
 function build(){
   // Keep just the original pavement faces under the two pools. Their slope
   // follows the actual triangulation, including the approach to the road.
   const land=scene.getObjectByName('Island terrain').geometry;
   const pos=land.attributes.position.array,indices=land.index.array;
   const vertices=[],marks=[],faces=[];
   const local=(i)=>{
     const x=pos[i]-center.x,z=pos[i+2]-center.z;
     return [x*axis.x+z*axis.z,z*axis.x-x*axis.z]
   };
   for(let j=0;j<indices.length;j+=3){
     const i=3*indices[j];
     if(abs(pos[i]-center.x)>8||abs(pos[i+2]-center.z)>8)continue;
     const a=3*indices[j+1],b=3*indices[j+2],uv=[local(i),local(a),local(b)];
     if(uv.every(p=>p[0]<-3.2)||uv.every(p=>p[0]>3.2)||
        uv.every(p=>p[1]<-1.55)||uv.every(p=>p[1]>1.62))continue;
     for(const [k,offset] of [i,a,b].entries()){
       faces.push(vertices.length/3);
       vertices.push(pos[offset],pos[offset+1]+.006,pos[offset+2]);
       marks.push(...uv[k],0)
     }
   }
   groundCount=faces.length;
   for(const side of [-1,1]){
     const tip=point(315+side*1.944,5.45,29.474),n=vertices.length/3;
     for(const y of [-1,1])for(const x of [-1,1]){
       vertices.push(tip.x,tip.y,tip.z);
       marks.push(x,y,side)
     }
     faces.push(n,n+1,n+2,n+2,n+1,n+3)
   }
   const geometry=Gs(vertices,faces);
   geometry.setAttribute('mark',new THREE.Float32BufferAttribute(marks,3));
   // Gravity, impact and the little ring at each corner use the same clock.
   const clock=`
     uniform float time,wet,light,viewer;
     varying vec3 patchCoord;
     float phaseAt(float side){
       return mod(time+(side>0.?.53:.06),side>0.?1.18:.99);
     }`;
   const material=new THREE.ShaderMaterial({
     uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
     vertexShader:clock+`
       attribute vec3 mark;
       void main(){
         patchCoord=mark;
         vec4 mv=modelViewMatrix*vec4(position,1.);
         if(mark.z!=0.){
           float t=phaseAt(mark.z);
           float f=min(t/.661,1.);
           mv.xyz-=modelViewMatrix[1].xyz*(f*f*2.17);
           mv.xy+=mark.xy*vec2(.015+.004*f,.018+.07*f*f);
           patchCoord.z*=1.-smoothstep(.62,.67,t);
           if(t>=.67){gl_Position=vec4(2.,2.,2.,1.);return;}
         }
         gl_Position=projectionMatrix*mv;
       }`,
     fragmentShader:clock+`
       uniform bool simple;
       float ring(float r,float age){
         float t=clamp(age*2.02,0.,1.);
         float w=max(.012,.70*fwidth(r));
         return (1.-smoothstep(.002,w+.004,abs(r-.22*t-.02)))*
                (1.-t)*smoothstep(0.,.033,age);
       }
       void main(){
         vec2 p=patchCoord.xy;
         if(patchCoord.z!=0.){
           float strength=1.-smoothstep(.08,1.,dot(p,p));
           gl_FragColor=vec4(1.,.94,.77,wet*strength*.86*abs(patchCoord.z));
         }else{
           if(abs(p.x)>3.2||abs(p.y)>1.6)discard;
           float side=p.x<0.?-1.:1.;
           vec2 m=vec2(abs(p.x)-1.26,p.y-.135*p.x);
           float shape=length(m*vec2(.65,.87));
           shape=min(shape,length((p-vec2(side*1.45,1.25))*vec2(1.87,1.95)));
           float edge=.075*sin(7.*p.x+3.*p.y)+.057*cos(13.*p.y-2.*p.x);
           float pool=(1.-smoothstep(.76,1.,shape+edge))*
             (1.-smoothstep(1.24,1.54,abs(p.y)));
           if(pool<.004)discard;
           // Irregular, short-lived ripples, no texture or extra render target.
           vec2 tile=p*(simple?1.21:2.06);
           vec2 cell=floor(tile);
           float seed=fract(dot(cell,vec2(.7141,.3917)));
           float t=fract(time*(.62+seed*.39)+seed*7.3);
           float wave=ring(length(fract(tile)-.5+.176*vec2(seed-.5,fract(seed*9.)-.5)),t);
           if(!simple){
             float age=phaseAt(side)-.66;
             wave+=ring(length(p-vec2(side*1.47,1.316)),age);
           }
           // Broad glints with uneven breaks, not two synchronized bands.
           float a=sin(18.13*p.y+2.37*p.x-time*2.1);
           float b=sin(41.3*p.y+6.9*p.x+time*3.41+2.4*a);
           float chop=sin(76.*p.y-5.91*p.x-time*4.82+1.25*b);
           float line=.44*a+.33*b+.23*chop;
           float flicker=smoothstep(-.42,.86,line);
           float stripe=abs(p.x-side*.96-clamp(viewer-side*.96,-2.,2.)*
             clamp(.23-.17*p.y,0.,.46)+.121*line+.159*wave);
           float trail=1.-smoothstep(.025,.15+.10*flicker,stripe);
           float halo=1.-smoothstep(.1,1.,stripe);
           float shine=(trail*(.28+.47*flicker)+.27*halo)*(1.-.61*wave)*
             smoothstep(.105,.66,abs(p.x))*(1.-smoothstep(.52,1.41,abs(p.y-.2)));
           vec3 base=mix(vec3(.54,.72,.79),vec3(.103,.18,.28),light);
           vec3 amber=mix(vec3(.98,.57,.275),vec3(1.,.93,.71),trail*flicker);
           vec3 color=mix(base,amber,min(1.,shine*(.12+.90*light)));
           color+=wave*vec3(.47,.59,.66);
           gl_FragColor=sRGBTransferEOTF(vec4(color,wet*pool*(.50+.41*shine+.09*wave)));
         }
         #include <colorspace_fragment>
       }`
   });
   mesh=new THREE.Mesh(geometry,material);
   mesh.name='Aoi • rain under the awning';
   mesh.renderOrder=2;
   scene.add(mesh)
 }
 function update({g,rain,night,dusk,quality,film,postcard,camera}){
   const p=camera.position;
   windBell(g,!film&&!postcard&&p.distanceToSquared(aoiBell)<23*23);
   const wet=film||postcard||rain<.001?0:sqrt(rain)*(1-ss(p.distanceToSquared(center),12*12,21*21));
   if(wet<.001){if(mesh)mesh.visible=false;return}
   if(!mesh)build();
   mesh.visible=true;
   const simple=quality==='speed';
   mesh.geometry.setDrawRange(0,groundCount+(simple?0:12));
   uniforms.time.value=g;
   uniforms.wet.value=wet;
   uniforms.light.value=min(1,night+.68*dusk);
   uniforms.simple.value=simple;
   uniforms.viewer.value=(p.x-center.x)*axis.x+(p.z-center.z)*axis.z
 }
 return {update}
}
