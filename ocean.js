// World-space swell: the displaced surface and the surface slopes share one function.
const swellField=`
 vec3 swellAt(vec2 p,float sec){
   vec4 a=vec4(dot(p,vec2(.25,.42)),dot(p,vec2(-.8,.286)),dot(p,vec2(.69,1.12)),dot(p,vec2(1.62,-1.08)))+
       vec4(-2.04,2.68,-3.4,-4.31)*sec;
   vec4 amp=vec4(.125,.071,.035,.017);
   vec4 slope=cos(a)*amp;
   return vec3(dot(amp,sin(a)),dot(slope,vec4(.25,-.8,.69,1.62)),dot(slope,vec4(.42,.286,1.12,-1.08)));
 }
 float impact(vec2 p,vec3 center,float t,float strength,out float foam){
   float a=t-center.z;
   foam=0.;
   if(a<=0.||a>5.1)return 0.;
   vec2 q=p-center.xy;
   float r=length(q),age=smoothstep(.0,.21,a)*(1.-smoothstep(.5,5.1,a));
   float f=r-(.72+4.95*a)+.39*sin(q.x*1.34+q.y*.57)+.17*sin(2.17*q.y);
   float crest=exp(-f*f*.83);
   float trailing=exp(-.67*(f+2.83)*(f+2.83));
   float churn=(1.-smoothstep(.55,1.1,r/(1.44+3.64*min(a,2.))))*(1.-smoothstep(.56,3.78,a));
   foam=strength*age*(churn*.91+crest*.85+trailing*.39);
   return .34*strength*age*(crest-.46*trailing);
 }
 vec2 washAt(vec2 p,float epoch){
   float t=mod(epoch,110.);
   if(t<3.0||t>13.||distance(p,vec2(62.,-8.))>41.)return vec2(0.);
   float f,foam=0.,z=0.;
   z+=impact(p,vec3(52.,-11.8,3.10),t,.6,f);foam=max(foam,f);
   z+=impact(p,vec3(51.4,-12.2,4.02),t,.52,f);foam=max(foam,f);
   z+=impact(p,vec3(73.49,-1.91,6.75),t,.62,f);foam=max(foam,f);
   z+=impact(p,vec3(64.20,-7.45,6.83),t,.47,f);foam=max(foam,f);
   z+=impact(p,vec3(70.15,-3.60,6.96),t,1.,f);foam=max(foam,f);
   z+=impact(p,vec3(67.26,-4.25,7.49),t,.91,f);foam=max(foam,f);
   z+=impact(p,vec3(73.51,-.07,7.72),t,.66,f);foam=max(foam,f);
   return vec2(z,foam);
 }
`;
const oceanVertex=`
 uniform float sec,apron;
 varying vec3 P;
`+swellField+`
 void main(){
   vec2 q=position.xy;
   vec2 p=cameraPosition.xz+q*(44.+1190.*pow(abs(q),vec2(6.))+8830.*apron*pow(abs(q),vec2(20.)));
   float r=length(p-cameraPosition.xz);
   float displacement=swellAt(p,sec).x*(1.-smoothstep(35.,134.,r));
   P=vec3(p.x,displacement+washAt(p,sec).x,p.y);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const oceanFragment=Ml+swellField+`
 uniform vec3 cetacean,outline;uniform float apron;
 float boxSDF(vec2 p,vec2 halfExtents,float radius){
   vec2 d=abs(p)-halfExtents+radius;
   return length(max(d,vec2(0.)))+min(max(d.x,d.y),0.)-radius;
 }
 float capsule(vec2 p,vec2 u,vec2 v){
   vec2 d=v-u;return length((p-u)-d*clamp(dot(p-u,d)/max(.01,dot(d,d)),0.,1.));
 }
 void main(){
   vec2 p=P.xz;
   vec3 V=normalize(cameraPosition-P);
   float r=distance(P,cameraPosition),t=sec;
   vec3 swell=swellAt(p,t);
   vec2 adv=vec2(.13,-.47)*t;
   vec4 a=texture2D(atlas,(p+adv+vec2(.9,-.5)*swell.x)/15.73);
   vec4 b=texture2D(atlas,mat2(.75,.53,-.63,.77)*(p-adv*.58)/29.37);
   vec4 c=texture2D(atlas,mat2(.54,-.36,.2,.9)*(p+adv*.32)/7.24);
   vec2 micro=(texture2D(atlas,(p-.3*adv)/3.21).rg-.5)*(1.-smoothstep(16.,72.,r));
   vec2 facets=(a.rg-.5)*.261+(b.rg-.5)*.317+(c.rg-.5)*.2+micro*.16;
   vec2 sl=facets+swell.yz*(1.-smoothstep(48.,238.,r));
   float ripple=dot(sl,vec2(.41,.86));
   vec3 N=normalize(vec3(-sl.x,1.,-sl.y));
   vec3 R=reflect(-V,N);
   vec2 axis=normalize(-V.xz+vec2(1e-6));
   float fresnel=.056+.8*pow(1.-clamp(dot(N,V),0.,1.),3.8);
   float textureFade=1.-smoothstep(125.,400.,r);
   vec2 loc=p-vec2(0.,120.957757);
   float theta=atan(loc.x,-loc.y),station=theta*120.957757;
   float radial=120.957757-length(loc),phase=mod(station+760.,760.);
   float beach=smoothstep(72.,130.,phase)*(1.-smoothstep(402.,452.,phase));
   float jungle=smoothstep(424.,493.,phase)*(1.-smoothstep(632.,700.,phase));
   float shore=12.8+4.2*sin(theta*7.+.2)+1.7*sin(theta*11.)-43.*beach-28.*jungle-radial;
   float island=length((p-vec2(-5.,-46.))*vec2(.754,1.))-11.22;
   float shelfBase=min(shore,island+.18);
   float sand=.73*noise2((p+sl*1.5)/91.)+.27*b.b;
   float depth=1.-smoothstep(1.,74.,shelfBase+24.*(sand-.5)+2.2*swell.x);
   float shoal=1.-smoothstep(0.,26.,shelfBase+6.*(sand-.5));
   vec3 rgb=mix(vec3(.027,.274,.60),vec3(.022,.515,.753),smoothstep(.0,.79,depth));
   rgb=mix(rgb,vec3(.018,.675,.729),smoothstep(.61,1.,depth));
   rgb=mix(rgb,vec3(.356,.815,.72),shoal*(.67+.34*sand));
   rgb+=vec3(.186,.223,.135)*(sand-.52)*(.34+.66*depth);
   float caustic=texture2D(atlas,(p+adv*.24)/9.77+sl*.036).a;
   caustic*=texture2D(atlas,(p-adv*.28)/12.73+sl*.017).a+.38;
   caustic*=depth*depth*(1.-smoothstep(23.,76.,r));
   rgb+=vec3(.18,.145,.073)*caustic;
   vec2 pier=vec2(mod(station+10.,20.)-10.,radial);
   float sdf=boxSDF(pier,vec2(.825,2.45),.19);
   float contact=1.-smoothstep(.0,1.36,sdf);
   float track=mod(station-travel+380.,760.)-380.;
   float line=length(loc-vec2(2.55,3.22))-120.957757;
   float shadow=1.-smoothstep(1.96,2.77,abs(line+ripple*.68));
   float car=length(loc-vec2(4.65,5.98))-120.957757;
   shadow=max(shadow,(1.-smoothstep(1.3,2.7,abs(car+ripple)))*(1.-smoothstep(15.,18.,abs(track))));
   shadow=ramp(shadow*.83+contact*.49);
   rgb*=mix(vec3(1.),vec3(.46,.665,.802),shadow);
   // Broken sky reflection and the narrow silver path share the same projected slope.
   vec2 cloudUv=R.xz/(abs(R.y)+.14)*.084-vec2(t*.00094,0.);
   float clouds=smoothstep(.42,.75,.74*noise2(cloudUv)+.26*noise2(cloudUv*3.));
   vec3 dome=mix(vec3(.30,.71,.96),vec3(.91,.99,1.),clouds);
   rgb+=textureFade*(ripple*vec3(.079,.34,.378)+swell.x*vec3(.009,.102,.128));
   float skyStrength=(.08+.38*fresnel+.18*smoothstep(.099,.32,-ripple))*(1.-shadow*.65);
   rgb=mix(rgb,dome,skyStrength*textureFade);
   float shine=pow(max(0.,dot(axis,normalize(sun.xz))),4.);
   float sparkle=smoothstep(.143,.25,ripple+.152*micro.x+.17*(a.b-.5)+.081*(c.b-.5))*(1.-shadow*.95);
   float solar=pow(max(0.,dot(R,normalize(sun))),248.);
   rgb=mix(rgb,vec3(1.,.998,.939),ramp(sparkle*(.86+.14*shine)+solar*.94)*textureFade);
   vec3 dark=mix(vec3(.013,.065,.162),vec3(.019,.238,.296),depth);
   dark+=vec3(.105,.193,.329)*skyStrength+.039*ripple+.12*caustic;
   dark*=1.-.57*shadow;
   float facing=dot(axis,normalize(moon.xz));
   float beam=exp(-118.*(1.-facing)-5.*abs(V.y-moon.y));
   float silver=smoothstep(.064,.257,ripple+.047*micro.x+.05*swell.x);
   dark+=vec3(.47,.678,.879)*beam*(.14+.91*silver)*(1.-shadow*.75);
   dark+=vec3(.22,.29,.357)*pow(max(0.,dot(R,normalize(moon))),96.)*textureFade;
   vec2 tower=vec2(-3.79,-46.4)-p;
   dark+=vec3(.895,.59,.229)*smoothstep(.994,.9997,dot(axis,normalize(tower)))*(1.-smoothstep(3.,54.,length(tower)))*smoothstep(-.027,.139,ripple);
   float sunsetFacing=max(.0,dot(axis,normalize(west.xz)));
   float path=exp(-69.*(1.-sunsetFacing)-4.65*abs(V.y-west.y));
   float glitter=smoothstep(.024,.173,ripple+.088*micro.x+.077*swell.x);
   vec3 dusk=mix(vec3(.151,.176,.352),vec3(.285,.468,.518),depth);
   dusk+=.155*ripple+vec3(.192,.119,.064)*caustic;
   dusk=mix(dusk,vec3(.927,.41,.35)+vec3(.066,.102,.051)*clouds,.71*skyStrength+.128*sunsetFacing);
   dusk+=vec3(1.,.582,.152)*path*(.18+1.01*glitter);
   dusk+=vec3(.49,.39,.21)*pow(max(0.,dot(R,normalize(west))),88.)*textureFade;
   dusk+=vec3(.72,.43,.31)*sparkle*(.19+.38*sunsetFacing);
   dusk*=1.-.42*shadow;
   rgb=rgb*(1.-night-sunset)+dark*night+dusk*sunset;
   float launch=length((p-vec2(-8.72,-24.43)+ripple*.74)*vec2(.36,.91));
   rgb*=1.-.31*(1.-smoothstep(1.02,1.78,launch));
   rgb+=vec3(.53,.63,.57)*(1.-smoothstep(.08,.21,abs(launch-1.19)))*smoothstep(.38,.65,c.b);
   float vn=dot(V.xz,vec2(-sin(theta),cos(theta)));
   float across=ramp(radial*sign(vn)*3.)*(1.-smoothstep(12.,31.,abs(radial)));
   float ry=abs(radial)*max(.01,V.y)/(abs(vn)+.024)+ripple*3.56+.34*micro.x;
   float rx=track-radial*dot(V.xz,vec2(cos(theta),sin(theta)))/(sign(vn)*max(.025,abs(vn))+.001)+sl.x*2.5;
   float deck=1.-smoothstep(.26,1.05,abs(ry-3.5));
   float coach=(1.-smoothstep(1.32,2.22,abs(ry-6.25)))*(1.-smoothstep(15.,16.4,abs(rx)));
   float glass=smoothstep(.25,.62,abs(sin(rx*1.81)))*(1.-smoothstep(.23,.72,abs(ry-6.34)));
   vec3 paint=mix(vec3(.013,.31,.365),vec3(.705,.866,.794),smoothstep(5.38,5.9,ry));
   paint=mix(paint,vec3(.125,.31,.416),glass);
   float reflectedPane=glass*(.64+.36*smoothstep(.12,.87,c.b+micro.x*.59+sl.x*.61));
   paint=mix(paint,vec3(.046,.114,.16)+vec3(.913,.587,.243)*reflectedPane,night);
   rgb=mix(rgb,mix(vec3(.025,.252,.417),vec3(.021,.053,.116),night),deck*.39*across);
   rgb=mix(rgb,paint,coach*across*(.46+.16*night));
   if(cetacean.y>-7.){
      vec2 disp=sl*2.85;
      vec2 e=p+disp;
      float occl=capsule(e,cetacean.xz,outline.xz);
      vec2 m=V.xz/max(.14,V.y);
      float imageD=capsule(e,cetacean.xz+m*max(.0,cetacean.y),outline.xz+m*max(.0,outline.y));
      rgb*=1.-.24*(1.-smoothstep(.0,3.5,occl))*(1.-smoothstep(1.,10.,abs(outline.y)));
      rgb=mix(rgb,vec3(.044,.181,.28),(.34-.15*night)*(1.-smoothstep(.45,2.3,imageD))*(1.-smoothstep(50.,115.,r)));
   }
   float f=min(sdf,shelfBase);
   float foam=0.;
   if(f<5.){
     float edge=f+.4*(b.b-.5)+ripple*.44+swell.x*.61;
     float lacy=clamp((a.a*.51+c.a*.54+smoothstep(.29,.78,c.b))*.91,0.,1.);
     float line1=1.-smoothstep(.0,.35,abs(edge-.14-.19*sin(2.3*t+p.x+p.y)));
     float line2=smoothstep(.72,.99,cos(edge*5.-t*2.03+.72*a.b))*(1.-smoothstep(.5,3.02,f));
     foam=(.61*line1+.44*line2)*lacy;
   }
   // The mouth displaces the usual continuous coast breaker.
   if(phase>526.&&phase<571.&&radial< -7.){
     float along=max(0.,-radial-12.);
     float bx=abs(phase-548.3+.34*ripple+.087*along);
     float inlet=1.-smoothstep(2.45,4.77,bx);
     foam*=1.-inlet;
     float fan=(1.-smoothstep(.16,1.,bx/(4.21+.41*along)))*(1.-smoothstep(0.,14.5,along));
     vec3 tide=mix(mix(vec3(.271,.804,.743),vec3(.056,.285,.363),night),vec3(.705,.486,.501),sunset);
     rgb=mix(rgb,tide,fan*(.48+.22*caustic+.089*swell.x));
     float plume=(phase-548.3-.18*along)/6.;
     float roll=along+.61*sin(2.16*plume)+.4*(a.b-.5)+.16*sin(t*2.);
     float bands=cos(2.15*roll+3.2*plume*plume-t*1.61);
     float drift=smoothstep(.64,.99,bands)*smoothstep(.22,.71,b.b*.73+.52*c.b);
     float broken=drift*(1.-smoothstep(5.,10.,along+1.92*plume));
     foam=max(foam,fan*(.69*broken+.31*smoothstep(.52,.97,b.b*.55+.52*c.b+.27*sin(radial*1.87+t*2.7))));
   }
   vec2 hit=washAt(p,t);
   float bubbles=smoothstep(.3,.677,.53*a.b+.47*c.b+.28*sl.x);
   float white=hit.y*(.18+.17*c.a+.16*a.a+.76*bubbles);
   float time=mod(t,110.);
   float pool=length((p-vec2(51.64,-12.1))*vec2(.91,1.13));
   float undertow=smoothstep(3.2,4.14,time)*(1.-smoothstep(5.46,6.89,time))*(1.-smoothstep(1.66,5.8,pool));
   rgb*=1.-.25*undertow;
   white=max(white,undertow*(.14+bubbles*.53));
   float beachBreak=0.,beachWave=0.;
   if(phase>110.&&phase<244.&&shore<10.&&shore>0.){
     beachWave=abs(sin(shore*1.264+.947*t+.84*a.b+noise2(p*.043)*1.54));
     beachBreak=(1.-smoothstep(.01,.264,beachWave))*smoothstep(.34,.78,c.b+b.b*.26)*(1.-smoothstep(1.,9.,shore))*.76;
     foam=max(foam,beachBreak);
   }
   if(night>.04){
      float toward=pow(max(0.,dot(axis,normalize(vec2(.157,-1.)))),39.);
      float dots=smoothstep(.734,.855,.53*c.b+.47*a.b+.72*ripple);
      rgb+=night*toward*dots*vec3(.38,.55,.71)*(1.-smoothstep(76.,190.,r));
   }
   foam=max(foam,white);
   rgb=mix(rgb,mix(mix(vec3(.934,1.,1.),vec3(.507,.798,.878),night),vec3(1.,.831,.734),sunset),ramp(foam));
   // Plankton lights up briefly in breaking foam on White Sands, not in still
   // water or everywhere on the coast. The beach-breaker samples already exist.
   if(night>.30 && phase>177. && phase<237. && shore>0. && shore<8.6 && r<96.){
     float coastFade=smoothstep(177.,182.,phase)*(1.-smoothstep(232.,237.,phase));
     float rangeFade=1.-smoothstep(43.,96.,r);
     float dark=smoothstep(.30,.90,night)*coastFade*rangeFade;
     float grains=smoothstep(.42,.75,.61*c.b+.35*a.a+.48*micro.x);
     float colonies=smoothstep(.24,.64,.67*b.b+.33*a.b);
     float wake=(1.-smoothstep(3.,8.6,shore))*colonies;
     float flare=beachBreak*colonies*(.10+1.08*grains);
     float trails=(1.-smoothstep(.08,.55,abs(beachWave-.64)))*wake*grains*grains;
     rgb+=dark*(vec3(.009,.38,1.26)*flare+vec3(.012,.22,.74)*trails);
   }
   // Only the tidal pass under the night constellation. Existing foam and
   // world-space ripples break the light; it never follows the screen.
   if(night>.015 && time>97. && time<107.){
     float echo=smoothstep(97.,100.85,time)*(1.-smoothstep(103.9,107.,time));
     float lane=(1.-smoothstep(94.,148.,abs(station+31.)))*(1.-smoothstep(28.,73.,abs(radial)));
     float spill=echo*night*lane*(1.-smoothstep(88.,191.,r));
     float run=cos(radial*.37+.067*station-1.03*t+1.57*(a.b-.5));
     float bloomArea=smoothstep(.42,.83,.47*a.b+.53*b.b+.094*run+.036*swell.x);
     float flash=smoothstep(.086,.224,ripple+.066*(c.b-.5)+.02*run+.13*caustic);
     float tide=smoothstep(.28,.84,a.a*.51+c.a*.64+caustic*.5);
     float flecks=bloomArea*(flash*.85+.19*tide+.085*max(0.,run))*(1.-.4*shadow);
     float edge=(.52*foam+.092*contact)*(.34+.66*smoothstep(.22,.77,b.b));
     rgb+=spill*(vec3(.067,.53,.65)*flecks+vec3(.04,.33,.49)*edge);
   }
   float mist=smoothstep(88.,445.,r*(1.-.78*overview));
   rgb=mix(rgb,mix(mix(vec3(.275,.644,.871),vec3(.105,.187,.315),night),vec3(.683,.395,.482),sunset),mist*.81);
   rgb=mix(rgb,mix(mix(vec3(.693,.882,.965),vec3(.108,.217,.333),night),vec3(.862,.495,.433),sunset),smoothstep(378.,1000.,r*(1.-.8*overview))*.86);
   if(apron>0.)rgb=mix(rgb,vec3(.78,.941,.987),apron*smoothstep(789.,6220.,r));
`+Sl;
function openSea(scene,uni){
 uni.cetacean={value:new V3(0,-99,0)};uni.outline={value:new V3(0,-99,0)};
 const mat=new THREE.ShaderMaterial({uniforms:uni,vertexShader:oceanVertex,fragmentShader:oceanFragment,side:THREE.DoubleSide});
 const water=new THREE.Mesh(new THREE.PlaneGeometry(2,2,134,134),mat);
 water.name='Crossing swells';water.frustumCulled=false;return water
}

// Surface contacts solved from the deformed hull, not from the rail or camera.
// x, z, contact time, radius, crest height, lifetime, delay spread, drop count.
function surfacing(scene,uni,dew){
 const bursts=[
 [52,-11.8,2.54,1.17,5.1,1.12,.37,87],
 [52,-11.8,3.10,3.4,2.19,1.07,.46,105],
 [51.4,-12.2,4.02,3.71,1.53,.98,.24,77],
 [73.49,-1.91,6.75,4.59,3.74,1.07,.28,116],
 [64.20,-7.45,6.83,3.38,2.28,1.05,.18,74],
 [70.15,-3.60,6.96,7.67,6.42,1.16,.33,352],
 [67.26,-4.25,7.49,6.22,5.02,1.31,.24,208],
 [73.51,-.07,7.72,4.83,3.58,1.03,.21,137]
 ];
 const mist=windMist(scene,uni,bursts),random=_l(46119);
 const specks=[],sheets=[];
 // Keep tint attached to each ballistic trajectory, not to its transient draw slot.
 const sprayMat=new THREE.ShaderMaterial({
   uniforms:{night:nightUniform},
   vertexShader:`
    varying vec3 hue;varying float rim;
    void main(){
     hue=instanceColor;
     vec4 point=modelViewMatrix*instanceMatrix*vec4(position,1.);
     vec3 norm=normalize(mat3(modelViewMatrix*instanceMatrix)*normal);
     rim=1.-abs(dot(norm,normalize(-point.xyz)));
     gl_Position=projectionMatrix*point;
    }`,
   fragmentShader:`
    uniform float night;varying vec3 hue;varying float rim;
    void main(){
      vec3 light=mix(hue,vec3(.041,.272,.513)+hue*vec3(.163,.202,.21)+vec3(.158,.227,.283)*rim,night);
      gl_FragColor=vec4(light,1.);
      #include <colorspace_fragment>
    }`
 });
 const palette=[0xf5ffff,0xe4ffff,0x94e9f6,0xc5efff].map(v=>new THREE.Color(v));
 // Share the cool rim and stable tint with droplets peeling off the rising animal.
 dew.material=sprayMat;dew.name='Beads on the breach';
 for(let j=0;j<dew.count;j++)dew.setColorAt(j,palette[j%4]);
 const spray=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),sprayMat,bursts.reduce((s,p)=>s+p[7],0));
 spray.setColorAt(0,palette[0]);spray.frustumCulled=false;scene.add(spray);spray.name='Airborne spray';
 const cursor=new THREE.Object3D(),up=new V3(0,1,0),speed=new V3();
 for(const [x,z,start,r,h,d,spread,count] of bursts){
   for(let j=0;j<count;j++){
    const a=random()*TAU,k=random(),v=random(),size=.018+.082*Math.pow(random(),2.7);
    const tint=palette[j%4];
    specks.push([x,z,start+spread*random(),r*(.21+1.08*k),h*(.17+.98*v),d*(.6+.78*v),cos(a),sin(a),size,tint]);
    
   }
   if(start<3.)continue;
   const m=new THREE.ShaderMaterial({
    uniforms:{age:{value:0},radius:{value:r},height:{value:h},seed:{value:start===6.96?.41:start===7.49?3.44:start===7.72?1.75:random()*5},atlas:uni.atlas,night:nightUniform},
    vertexShader:`
     uniform float age, radius,height,seed;
     varying vec2 v;varying float lift;
     void main(){
       v=uv;float a=v.x*6.283185307;
       float az=a-seed;
       float fan=smoothstep(-.19,.85,cos(2.*az)+.33*cos(3.*a+seed));
       float lobes=(.67+.17*sin(5.*a+seed)+.13*cos(8.*a-2.*seed)+.05*sin(14.*a+seed))*(.35+.73*fan);
       float t=clamp(age*(.98+.21*sin(a*4.+seed)),0.,1.);
       float pulse=sin(t*3.14159);
       float w=v.y;
       float r=radius*(.135+.77*t+.033*sin(8.*a+seed)+w*w*.236*pulse)*(.817+.2*sin(3.*a+seed));
       float y=-.25+(.3+height*lobes*pulse*.9)*w;
       lift=fan;
       vec3 q=vec3(cos(a)*r+1.66*t*t+.66*w*w,y,sin(a)*r*.57+.98*t+.21*w);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
     }`,
    fragmentShader:`
     uniform float age,seed,night;uniform sampler2D atlas;
     varying vec2 v;varying float lift;
     void main(){
       vec2 st=vec2(4.*v.x+seed,.91*v.y-.16*age);
       vec4 a=texture2D(atlas,st);
       vec4 b=texture2D(atlas,st*vec2(2.,1.23)+age*.13);
       float foam=.53*a.b+.42*b.b+.22*a.a+.29*b.a;
       float perforate=smoothstep(.19,.49,foam-.39*v.y*v.y);
       float alpha=(.14+.86*perforate)*(.41+.56*foam)*smoothstep(.0,.12,age)*(1.-smoothstep(.53,1.,age));
       alpha*=smoothstep(.07,.74,lift)*(1.-smoothstep(.54,.95,v.y+.22*(1.-perforate)));
       alpha*=.89;
       if(alpha<.02)discard;
       vec3 crest=mix(vec3(.16,.686,.812),vec3(.97,1.,1.),smoothstep(.34,.99,foam+.54*v.y));
       vec3 blue=mix(vec3(.094,.411,.621),vec3(.793,.948,1.),smoothstep(.31,1.03,foam+.49*v.y));
       gl_FragColor=sRGBTransferEOTF(vec4(mix(crest,blue,night),clamp(alpha,0.,.95)));
       #include <colorspace_fragment>
     }`,
    transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true
   });
   const crest=new THREE.Mesh(new THREE.PlaneGeometry(1,1,116,9),m);
   crest.frustumCulled=false;crest.position.set(x,0,z);crest.name='Curling sheet';
   scene.add(crest);sheets.push({crest,start,d})
 }
 return time=>{
   mist(time);
   for(const {crest,start,d} of sheets){
     const age=(time-start)/d;crest.visible=age>0&&age<1;crest.material.uniforms.age.value=age
   }
   spray.visible=time>=2.54&&time<10.4;
   if(!spray.visible)return;
   let n=0;
   for(const [x,z,t,r,h,d,c,s,size,tint] of specks){
     const f=(time-t)/d;if(f<=0||f>=1)continue;
     cursor.position.set(x+c*r*(.09+f),4*h*f*(1-f),z+s*r*(.09+f)*.91);
     speed.set(c*r,4*h*(1-2*f),s*r*.91).normalize();
     cursor.quaternion.setFromUnitVectors(up,speed);
     cursor.scale.set(1,1.1+1.25*abs(1-2*f),1).multiplyScalar(size*(.18+.766*sqrt(sin(f*PI))));
     cursor.updateMatrix();spray.setColorAt(n,tint);spray.setMatrixAt(n++,cursor.matrix)
   }
   spray.count=n;spray.instanceMatrix.needsUpdate=true;spray.instanceColor.needsUpdate=true
 }
}


// A low, soft mix of air and mist, with little billows after the thin jets fall.
function windMist(scene,uni,bursts){
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{atlas:uni.atlas,night:nightUniform},
  vertexShader:`
   attribute float spraySeed;varying vec2 v;varying float seed,fade;
   void main(){
    v=uv;seed=spraySeed;
    vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
    c.xy+=position.xy*vec2(instanceMatrix[0][0],instanceMatrix[1][1]);
    fade=instanceMatrix[2][2];
    gl_Position=projectionMatrix*c;
   }`,
  fragmentShader:`
   varying vec2 v;varying float seed,fade;
   uniform float night;uniform sampler2D atlas;
   void main(){
    float n=texture2D(atlas,v*.4+seed).b;
    float radius=distance(v,vec2(.5))+.16*(n-.5);
    float alpha=fade*(1.-smoothstep(.04,.5,radius))*(.43+.62*n);
    gl_FragColor=sRGBTransferEOTF(vec4(mix(vec3(.925,.992,1.),vec3(.51,.774,.895),night),alpha));
    #include <colorspace_fragment>
   }`});
 const cloud=new THREE.InstancedMesh(new THREE.PlaneGeometry(),m,210);
 const seeds=new THREE.InstancedBufferAttribute(new Float32Array(210),1);
 cloud.geometry.setAttribute('spraySeed',seeds);
 cloud.frustumCulled=false;cloud.renderOrder=3;cloud.name='Sea breath';scene.add(cloud);
 const rand=_l(3077),cards=[],obj=new THREE.Object3D();
 for(const [x,z,t,r,h,d] of bursts)for(let j=0;j<24;j++){
    let a=rand()*TAU;cards.push({seed:cards.length*.13239,x,z,t:t+.09+rand()*.31,dh:h*(.12+.61*rand()),r:r*(.22+.55*rand()),d:d*(1.17+.5*rand()),c:cos(a),s:sin(a),scale:.87+rand()*1.55})
 }
 return t=>{
   let count=0;
   for(const b of cards){
    const f=(t-b.t)/b.d;if(f<0||f>1)continue;
    const radius=b.r*(.36+f);
    obj.position.set(b.x+b.c*radius+f*f*1.88,b.dh*(1.68*f-1.51*f*f)+.19,b.z+b.s*radius*.8+.52*f);
    const size=b.scale*(.53+f)*1.87;
    obj.scale.set(size,size*(.84+.63*(1.-f)),.174*sin(f*PI)*(.69+.31*ss(b.r,1.,3.)));
    obj.updateMatrix();seeds.setX(count,b.seed);cloud.setMatrixAt(count++,obj.matrix)
   }
   cloud.count=count;cloud.visible=!!count;seeds.needsUpdate=true;cloud.instanceMatrix.needsUpdate=true
 }
}

