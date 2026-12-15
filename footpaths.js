// A low-cost atlas for paths on the ground plus geometry where elevation
// matters (bridge passage, lookout, civic seating and the beach landing).
const walks=(()=>{
 const nodes={},edges=[],segments=[];
 const node=(id,s,z,name)=>nodes[id]={s,z,name};
 const link=(a,b,width,via=[],kind='trail')=>{
   const pair=k=>[nodes[k].s,nodes[k].z],points=[pair(a),...via,pair(b)];
   edges.push({a,b,width,points,kind});
   if(kind==='crossing')return;
   for(let i=1;i<points.length;i++)segments.push([...points[i-1],...points[i],width/2])
 };
 for(const s of [331,349,601,619]){
   const name=s<500?'凪ノ浦':'森ノ浜';
   node('stairs'+s,s,15.18,name+'站阶');node('gate'+s,s,16.69,name+'站前');
   node('curb'+s,s,19,name+'斑马线');node('street'+s,s,26.2,name+'内侧路口');
   node('landing'+s,s,29.13,name+'街口');
   link('stairs'+s,'gate'+s,3.04);link('gate'+s,'curb'+s,2.88);
   link('curb'+s,'street'+s,3.13,[],'crossing');
   link('street'+s,'landing'+s,2.63)
 }
 link('gate331','gate349',2.82);
 link('landing331','landing349',2.33,[[335,29.8],[340,30.3],[345,29.8]]);
 // The front promenade lies on the same side of the road as the shops.
 // No one needs to step out into traffic to reach the next door.
 for(const [gate,stores] of [[331,[315,305,295,285,275,265]],[349,[375,385,395,405]]]){
   let prev='landing'+gate;
   for(const s of stores){
     const at='porch'+s;
     node(at,s,28.05,'沿街步道');node('door'+s,s,29.57,'商店门廊');
     link(prev,at,2.05,prev==='landing'+gate?[[gate+Math.sign(s-gate)*5.6,28.36]]:[]);
     link(at,'door'+s,2.02);
     prev=at;
   }
 }
 node('garden',297,12.7,'街角花园');
 node('approach',210,13.5,'海滩入口');
 link('gate331','garden',2.36,[[328,16.42],[323,14.33],[318,13.67],[307,13.93],[302,13.32]]);
 link('garden','approach',2.09,[[287,11.75],[271,12.7],[263,12.5],[252,10.08],[246,9.65],[236,10.1],[221,13.3]]);
 node('arch',210,0,'桥下通道');node('bay',210,-13.59,'白沙海岸');
 link('approach','arch',2.82,[],'stairs');link('arch','bay',2.72,[],'ramp');
 link('landing601','landing619',2.15,[[610,29.42]]);
 node('overlook',569.3,31.02,'双瀑观景台');
 link('landing601','overlook',2.21,[[594,29.77],[587,29.75],[581,29.21],[576,29.42],[572,30.3]]);
 const clear=(s,z,r)=>{
   for(const [u,v,x,y,w] of segments){
     const scale=1-z/RAD,dx=(x-u)*scale,dz=y-v,ax=(s-u)*scale,az=z-v;
     const t=clamp((ax*dx+az*dz)/(dx*dx+dz*dz),0,1);
     if((ax-dx*t)**2+(az-dz*t)**2<(w+r)**2)return false
   }
   return true
 };
 function paint(){
   brush.save();brush.globalCompositeOperation='lighten';brush.lineCap=brush.lineJoin='round';
   for(const [i,col] of [[.28,'#009400'],[0,'#00eb00'],[-.46,'#00fb00']]){
     for(const {points,width,kind} of edges){
       if(kind!=='trail')continue;
       brush.beginPath();
       for(let j=1;j<points.length;j++){
         const [s0,z0]=points[j-1],[s1,z1]=points[j],n=Math.ceil(hypot(s1-s0,z1-z0)*1.65);
         for(let k=0;k<=n;k++){
          const pos=point(mix(s0,s1,k/n),0,mix(z0,z1,k/n));brush.lineTo(pos.x,pos.z)
         }
       }
       brush.lineWidth=width+i;brush.strokeStyle=col;brush.stroke()
     }
   }
   for(const [s,z,r] of [[331,29.34,1.52],[349,29.34,1.52],[340,31.49,4.18],[297,11.22,3.01],[210,13.56,1.93],[569.3,30.04,2.06]]){
      const a=point(s,0,z);brush.fillStyle='#00ee00';brush.beginPath();brush.arc(a.x,a.z,r,0,TAU);brush.fill()
   }
   brush.restore()
 }
 return {nodes,edges,clear,paint}
})();
const subway={bed:.612,start:2.86,end:12.92,height:4.46,count:23,width:3.13};
function cutShore(s,z,h){
 // Grade the shop entries to just beneath the first stone tread, and
 // keep the lookout's mountain-side rim below its wooden platform.
 if(s>254&&s<417&&z>26.1&&z<48)
   h=mix(h,min(h,3.277),band(s,254,261,410,417)*band(z,26.1,27.55,37.5,48));
 if(s>562&&s<577&&z>27&&z<37)
   h=mix(h,min(h,3.694),band(s,562,565,574,577)*band(z,27,31,34.5,37));
 if(abs(s-210)>4.6||z< -16||z>14.65)return h;
 const {bed,start,end,height}=subway;
 const y=bed+(height-bed)*clamp((z-start)/(end-start),0,1)+.699*clamp((-z-2.95)/9,0,1);
 const f=(1-ss(abs(s-210),2.27,4.55))*band(z,-16,-13.6,12.6,14.65);
 return mix(h,min(h,y-.242),f)
}
function walkingPlaces(scene){
 walks.paint();
 pathSigns(scene);
 const b=new ArcBuilder(),blue=0x246268,wood=0xa96541,cap=0xead7ba,metal=0x2e6666;
 function bench(x,y,z,width){
   for(let k=0;k<4;k++)b.box(x,y+.45,z+(k-1.5)*.147,width,.078,.139,wood);
   for(let k=0;k<3;k++)b.box(x,y+.63+.135*k,z+.27,width,.105,.066,wood);
   for(const sign of [-1,1]){
     b.box(x+sign*(width/2-.26),y+.225,z,.112,.49,.48,blue);
     b.box(x+sign*(width/2-.26),y+.63,z+.3,.064,.66,.063,blue)
   }
 }
 // Shops open into a small square across the two striped crossings.
 bench(0,ground(340,33.16),33.16,4.86);
 for(const j of [-1,1]){
    for(const z of [30.79,33.85])b.box(3.7*j,4.65,z,.146,3.14,.156,blue);
    b.box(0,6.24,32.3+j*1.5,8.07,.21,.13,blue)
 }
 for(let j=-7;j<=7;j++)b.box(.54*j,6.39,32.3,.53,.088,3.73,j%2?0xfad08c:0xfff6d8);
 brush.save();brush.globalCompositeOperation='lighten';shade(340,32,3.25);brush.restore();bend(b.finish(scene,'Station market • awning'),340);
 bench(0,3.18,10.13,3.53);shade(297,10.22,1.5);
 for(const j of [-1,1]){
    b.box(j*2.32,3.39,10.4,.82,.58,1.03,cap);
    shrub(297+j*2.32,3.65,10.4,.6,.64,true)
 }
 bend(b.finish(scene,'Promenade • garden'),297);
 // Open landing set on the near edge of the plunge pool; no path crosses water.
 const high=3.982;
 for(let i=-9;i<=9;i++)b.box(0,high-.091,31.13+i*.235,6.74,.185,.224,i%2?0xc88754:0xcd945e);
 for(const sign of [-1,1]){
   b.box(0,3.46,31.13+sign*1.84,6.35,.93,.174,wood);
   for(const x of [-3.21,3.21])b.box(x,3.25,31.13+sign*1.82,.24,1.37,.27,metal)
 }
 for(const x of [-3.21,-1.08,1.08,3.21])b.box(x,high+.44,33.16,.105,1.06,.105,blue);
 for(const y of [high+.54,high+.97]){
  b.box(0,y,33.16,6.67,.089,.091,metal);
  b.box(-3.21,y,31.18,.095,.09,4.08,metal)
 }
 for(const z of [29.19,31.17])b.box(-3.21,high+.48,z,.109,.97,.109,blue);
 for(let j=0;j<3;j++) b.box(3.62+j*.43,3.49-.083*j,30.18,.45,.685-.165*j,2.11,j%2?cap:0xebc38f);
 bend(b.finish(scene,'Twin falls • viewing pier'),569.3);
 // A dry stair cuts down through the bank, between bridge piers 200/220.
 const {bed,start,end,height,count,width}=subway,step=(end-start)/count,h=(height-bed)/count;
 for(let j=0;j<count;j++){
    const z=start+step*(j+.5),y=bed+h*(j+1);
    b.box(0,y-.24,z,width,.48,step+.018,j%3?0xd9c5aa:0xe6d7b9);
    b.box(0,y+.002,z-step*.37,width-.24,.011,.046,0xffefc2)
 }
 b.box(0,height-.24,13.24,width,.48,.655,cap);
 for(const q of [-1,1]){
   const x=q*(width/2+.02);
   for(let j=0;j<count;j++)b.box(x,bed+h*(j+.5)-.18,start+step*(j+.5),.265,.99,step+.02,0xb69c80);
   for(const j of [0,4,8,12,16,20,23])b.box(x,bed+j*h+.44,start+step*j,.052,1.024,.052,metal);
   b.rod([x,bed+.94,start],[x,height+.94,end],.049,metal,7);
   b.box(x,1.625,0,.23,2.482,5.84,0xc5b79f);
   b.box(x,1.14,0,.26,.17,5.85,blue);b.box(x,2.7,0,.265,.129,5.85,blue);
 }
 for(let j=0;j<14;j++)b.box(0,bed-.21,start*(1-(j+.5)/7),width,.42,start/7+.0003,j%2?0xac927a:0xa78d76);
 // Short timber beach walk, gently climbing towards the sand.
 const ramp=z=>bed+.699*clamp((-z-2.95)/9,0,1);
 for(let j=0;j<47;j++){
    const z=-start-.244*(j+.5),y=ramp(z),w=j>36?4.2:width;
    b.box(0,y-.225,z,w,.45,.244,j%2?0xba875a:0xc4915e)
 }
 for(const q of [-1,1]){
   const x=q*1.456;
   for(let j=0;j<=6;j++)b.box(x,ramp(-2.89-j*1.51)+.386,-2.89-j*1.51,.071,.94,.071,blue);
   b.rod([x,bed+.856,-2.89],[x,1.311+.856,-11.95],.046,blue,6)
 }
 bend(b.finish(scene,'Beach passage • stairs and railings'),210);
}

// Walkable ground is not the painted path. Use contiguous patches of dry
// terrain; keep narrow portals only where actual rails, steps or walls stand.
// Coordinates are arc length along the track, then metres inland.
function walkGround(s,z,dx){
 const gate=abs(abs(dx)-9);
 if(z<=19){
   // Either station forecourt. The sloping stairs and their side rails
   // occupy z=11.31..15.32; enter them only through the foot of each stair.
   if(abs(dx)<12.8&&z>15.4)return z<=18.69||gate<1.52;
   // Handrails at ±1.46 on the timber walk, ±1.58 up the subway stairs.
   if(abs(s-210)<1.22&&z<=13.5)return true;
   if(s<208.78||s>329||z>18.69)return false;
   if(s<214.6)return z>=13.23&&z<15.91;
   // Hedge rows either side of the lawn and benches at z=16.7.
   if(s<293.6)return z>=8.21&&z<15.91;
   if(s<300.4)return z>11.25&&z<15.91||abs(s-297)<1.72&&z>10.94&&z<13;
   if(s<317.5)return z>=8.21&&z<15.91;
   // Go around the retaining wall and do not cut through a stair rail.
   return z>11.81&&(s<328.16||z>15.4)
 }
 if(z<26.2||z<26.51&&gate>=1.52)return false;
 if(s>263.3&&s<406.7){
   // Shop stairs begin at 29.515. Keep the covered market open between
   // its two front posts, not through the posts or the bench at the back.
   if(s>321&&s<369)return z<30.18||abs(dx)<3.05&&z<32.49;
   return z<29.72
 }
 // Stop short of the forest or the pool. The timber pier is connected
 // by its three stone steps rather than the whole edge of the platform.
 if(s>573.96&&s<621.8)return z<31.36;
 if(s>=572.4&&s<=573.96)return z>29.54&&z<30.82;
 return s>566.8&&s<572.4&&z>29.41&&z<32.64
}

// Short timber wayposts on the verge, outside the walkable ground. Local
// +x is the reader's right. At the station wall that is increasing s;
// opposite the passage and the forest crossing it is decreasing s.
function pathSigns(scene){
 const sea='#146378',garden='#23634f',rail='#86412b';
 const signs=[
   [325.78,11.54,1,[['街角花园',-1,garden],['白沙海岸',-1,sea],['过街·あおい書店',1,rail]]],
   [212.13,16.43,-1,[['白沙海岸',1,sea],['街角花园',-1,garden],['凪ノ浦站',-1,rail]]],
   [598.92,31.96,-1,[['双瀑观景台',1,sea],['森ノ浜站',-1,rail]]]
 ];
 const rows=signs.flatMap(p=>p[3]);
 const ink=Sh(c=>{
   c.textBaseline='middle';c.textAlign='center';c.lineCap=c.lineJoin='round';
   rows.forEach(([label,dir,color],i)=>{
     c.save();c.translate(256,64+i*128);
     c.fillStyle=color;c.fillRect(-256,-64,512,128);
     c.strokeStyle=c.fillStyle='#ffedc1';c.lineWidth=3;c.strokeRect(-245,-54,490,108);
     c.font='bold 77px sans-serif';c.fillText(label,-44*dir,4,363);
     c.scale(dir,1);c.lineWidth=11;c.beginPath();c.moveTo(157,0);c.lineTo(222,0);
     c.moveTo(195,-26);c.lineTo(222,0);c.lineTo(195,26);c.stroke();c.restore()
   })
 },512,128*rows.length);
 ink.transparent=false;ink.depthWrite=true;
 let row=0;
 for(const [s,z,facing,labels] of signs){
   const post=new THREE.LOD(),b=new El(),wood=0x865235;
   const top=labels.length===3?2.27:1.98;
   for(const x of [-.86,.86]){
     b.box(x,(top-.21)/2,0,.123,top+.21,.103,wood);
     b.box(x,.184,0,.162,.51,.145,0x365953)
   }
   b.box(0,top,0,2.35,.092,.27,wood);
   b.box(0,top+.063,0,2.39,.059,.286,0x2a615e);
   labels.forEach((_,i)=>{
     const h=top-.33-i*.547;
     b.box(0,h,.095,2.24,.516,.082,wood);
     b.quad([-1.09,h-.23,.139],[1.09,h-.23,.139],[1.09,h+.23,.139],[-1.09,h+.23,.139],0xffffff,ink);
     const uv=b.map.get(ink).u;
     for(let j=uv.length-7;j<uv.length;j+=2)uv[j]=1-(row+(uv[j]? .03:.97))/rows.length;
     row++
   });
   post.position.copy(point(s,ground(s,z),z));
   post.rotation.y=(facing<0?PI:0)-s/RAD;
   post.addLevel(b.finish(post,'Waypost • '+s),0);
   post.addLevel(new THREE.Group(),58,.1);
   scene.add(post)
 }
}
