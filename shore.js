// Beach furniture lives in the same chunks as the umbrellas, so the seat
// origins and the collision shapes follow their seeded positions exactly.
const beachLayouts=new WeakMap();
function setLounger(layout,b,baseS,x,z,c){
 const offset=x-.86,s=baseS+offset,wood=0xa96a42,linen=0xfff0cf;
 // Level canvas, legs driven into the slope; headrest inland, gaze out to sea.
 const y=ground(s,z)+.43;
 for(const sign of [-1,1]){
   const u=offset+sign*.335;
   for(const dz of [-.81,.57]){
     const foot=ground(baseS+u,z+dz)-.12;
     b.box(u,(y+foot)/2,z+dz,.067,y-foot,.078,wood);
   }
   b.box(u,y-.036,z-.448,.088,.084,1.36,wood);
   b.rod([u,y-.043,z+.19],[u,y+.422,z+.962],.05,wood,5);
   b.box(offset,y-.094,z+sign*.67-.161,.687,.055,.065,wood)
 }
 for(let i=0;i<7;i++){
   const a=offset-.318+i*.636/7,d=a+.636/7,tint=i%2?c:linen;
   const panel=(u,h,v,k)=>b.quad([a,y+h,z+u],[a,y+k,z+v],[d,y+k,z+v],[d,y+h,z+u],tint);
   panel(-1.11,0,.2,0);
   panel(.2,0,.942,.448)
 }
 b.box(offset,y+.39,z+.744,.536,.162,.155,linen);
 b.box(offset,y+.453,z+.737,.427,.04,.179,c);
 shade(s,z,.813);
 layout.push({s,z,y,post:baseS+x})
}
function buildShore(scene){
 const layout=beachLayouts.get(scene);
 const chairs=layout.map(({s,z,y},i)=>({
   id:'beach-'+i,s,z,y,yaw:s/RAD-PI/2,
   stand:{s:s-.9,z,y:ground(s-.9,z)}
 }));
 const deck=1.311;
 function height(s,z){
   // The timber landing ends at -14.328. Smooth the single step down
   // onto sand without changing the preceding ramp or the beach mesh.
   const gap=max(abs(s-210)-1.74,-z-14.05);
   return mix(deck,ground(s,z),ss(gap,0,.81))
 }
 function contains(s,z){
   if(s<177||s>237.5||z> -12.5||z<coast(s)+3.33||ground(s,z)<.295)return false;
   // Don't step through the lip of the stair cut or the end handrail.
   if(z> -13.26&&abs(s-210)>1.22&&abs(s-210)<3.8)return false;
   if(hypot(s-185,z+21)<.69)return false; // koi-kite tether
   for(const chair of layout){
     const d=z-chair.z;
     if(abs(d)>1.43)continue;
     if(abs(s-chair.s)<.565&&d<1.26)return false;
     if(abs(d)<.395&&s>chair.s&&s<chair.post+.34)return false; // pole and narrow gap
     if(abs(s-chair.post-1.86)<.625&&abs(d)<.46)return false // surfboard
   }
   return true
 }
 // A surfboard on the adjacent mat may obstruct the usual stand-up point.
 // Use the head end of the same side instead of spawning inside the board.
 for(const {stand} of chairs){
   if(!contains(stand.s,stand.z)){
     stand.z+=.85;
     stand.y=height(stand.s,stand.z)
   }
 }
 return {contains,height,chairs}
}
