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
 return {contains,height,chairs,steps:sandSteps(scene,contains)}
}

// Stamp the real terrain triangles, not a floating horizontal card. Retain
// the beach subset before the terrain visibility pass reorders its indices.
function sandSteps(scene,contains){
 const earth=scene.getObjectByName('Island terrain').geometry;
 const points=earth.attributes.position,indices=earth.index.array,sand=[];
 for(let i=0;i<indices.length;i+=3){
   const a=indices[i],b=indices[i+1],c=indices[i+2];
   if(points.getX(a)<RAD-4)continue;
   const [s,z]=polar({x:points.getX(a),z:points.getZ(a)});
   if(s<174||s>241||z> -9)continue;
   const ax=points.getX(a),az=points.getZ(a),bx=points.getX(b),bz=points.getZ(b),cx=points.getX(c),cz=points.getZ(c);
   sand.push([min(ax,bx,cx),min(az,bz,cz),max(ax,bx,cx),max(az,bz,cz),[a,b,c]])
 }
 const canvas=document.createElement('canvas');canvas.width=96;canvas.height=160;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#2b170c';ctx.shadowBlur=4;ctx.shadowColor='#271307';
 ctx.beginPath();ctx.moveTo(18,60);
 ctx.bezierCurveTo(2,27,88,26,79,65);
 ctx.bezierCurveTo(72,96,77,135,59,144);
 ctx.bezierCurveTo(39,155,18,134,31,107);
 ctx.bezierCurveTo(40,89,27,79,18,60);ctx.fill();
 for(const [x,y,r] of [[24,20,10],[44,17,7.8],[60,20,6.5],[73,26,5.5],[82,35,4.4]]){
   ctx.beginPath();ctx.ellipse(x,y,r,1.12*r,0,0,TAU);ctx.fill()
 }
 const map=new THREE.CanvasTexture(canvas);
 // The clear border also masks UVs beyond the small footprint rectangle.
 map.generateMipmaps=false;map.minFilter=THREE.LinearFilter;map.colorSpace=THREE.SRGBColorSpace;
 const material=new THREE.MeshBasicMaterial({map,vertexColors:true,transparent:true,
    side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 material.forceSinglePass=true;
 const capacity=20,per=36,geom=new THREE.BufferGeometry(),prints=[];
 function buffer(name,n){
   const attr=new THREE.BufferAttribute(new Float32Array(capacity*per*n),n);
   attr.setUsage(THREE.DynamicDrawUsage);geom.setAttribute(name,attr);return attr
 }
 const xyz=buffer('position',3),uv=buffer('uv',2),rgba=buffer('color',4);
 geom.setIndex(new THREE.BufferAttribute(new Uint16Array(capacity*per),1).setUsage(THREE.DynamicDrawUsage));
 const mesh=new THREE.Mesh(geom,material);
 mesh.name='Sand • footsteps';mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
 let slot=0,side=1,age=0,last=null,lastTime=-1;
 function plant(x,z,dx,dz){
   side=-side;
   x-=side*.102*dz;z+=side*.102*dx;
   const [s,inland]=polar({x,z});
   if(!contains(s,inland)||inland> -12.84||abs(s-210)<2.45&&inland> -14.74)return;
   const start=slot*per;
   let end=start;
   for(const [x0,z0,x1,z1,face] of sand){
     if(x<x0-.23||z<z0-.23||x>x1+.23||z>z1+.23)continue;
     for(const k of face){
       const u=points.getX(k)-x,v=points.getZ(k)-z;
       xyz.setXYZ(end,points.getX(k),points.getY(k)+.001,points.getZ(k));
       uv.setXY(end,.5+side*(v*dx-u*dz)/.218,.5+(u*dx+v*dz)/.37);
       end++
     }
     if(end===start+per)break
   }
   prints[slot]={start,end,born:age};slot=(slot+1)%capacity;
   xyz.needsUpdate=uv.needsUpdate=true
 }
 return (g,visitor,rain=0)=>{
   if(!visitor||visitor.z> -12.5||g<lastTime||g-lastTime>1){
     mesh.visible=false;last=null;prints.length=0;lastTime=g;return
   }
   age+=(g-lastTime)*(1+rain*2.6);lastTime=g;
   if(visitor.mode!=='walking')last=null;
   else{
     const pos=point(visitor.s,0,visitor.z);
     if(!last||pos.distanceToSquared(last)>1.55)last=pos;
     const distance=last.distanceTo(pos);
     if(distance>=.59){
       const dx=(pos.x-last.x)/distance,dz=(pos.z-last.z)/distance;
       last.x+=dx*.59;last.z+=dz*.59;
       plant(last.x,last.z,dx,dz)
     }
   }
   let count=0;
   for(const mark of prints){
     if(!mark)continue;
     const t=age-mark.born;
     if(t>=10)continue;
     const alpha=.38*(1-ss(t,2.1,10))*(1-.55*rain);
     for(let k=mark.start;k<mark.end;k++){
       rgba.setXYZW(k,1,1,1,alpha);geom.index.array[count++]=k
     }
   }
   mesh.visible=count>0;
   if(count){geom.setDrawRange(0,count);geom.index.needsUpdate=rgba.needsUpdate=true}
 }
}
