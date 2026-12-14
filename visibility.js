// Camera visibility for fixed scenery only. This is not a distance LOD:
// even distant branches remain if they might be visible over the ridge.
// A 2 m grid stores the lowest vertex of every terrain triangle touching
// the cell. Sliding 2^n-square minima let an AABB slice use four reads.
function sightlines(scene){
 const side=128,size=side*side,base=new Float32Array(size).fill(1000);
 const geo=scene.getObjectByName('Island terrain').geometry;
 const pos=geo.attributes.position.array,idx=geo.index.array;
 const ix=x=>Math.floor(x*.5+64),iz=z=>ix(z-RAD);
 for(let i=0;i<idx.length;i+=3){
   const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
   const x0=ix(min(pos[a],pos[b],pos[c])),x1=ix(max(pos[a],pos[b],pos[c]));
   const z0=iz(min(pos[a+2],pos[b+2],pos[c+2])),z1=iz(max(pos[a+2],pos[b+2],pos[c+2]));
   const y=min(pos[a+1],pos[b+1],pos[c+1]);
   for(let j=max(0,z0);j<=min(side-1,z1);j++)for(let k=max(0,x0);k<=min(side-1,x1);k++){
      const s=j*side+k;base[s]=min(base[s],y)
   }
 }
 for(let k=0;k<size;k++)if(base[k]>900)base[k]=-5;
 const grid=[base];
 for(let d=1;d<=32;d*=2){
   const src=grid.at(-1),dst=new Float32Array(size).fill(-5);
   for(let z=0;z<=side-2*d;z++)for(let x=0;x<=side-2*d;x++){
     const j=z*side+x,k=j+d*side;dst[j]=min(src[j],src[k],src[j+d],src[k+d])
   }
   grid.push(dst)
 }
 function blocked(box,eye){
   const {min:lo,max:hi}=box;
   for(let f=.19;f<=.921;f+=.09){
     const h=mix(eye.y,hi.y,f)+.27;if(h>44)continue;
     const a=ix(mix(eye.x,lo.x,f)),b=ix(mix(eye.x,hi.x,f));
     const c=iz(mix(eye.z,lo.z,f)),d=iz(mix(eye.z,hi.z,f));
     if(a<0||c<0||b>=side||d>=side)continue;
     const level=31-Math.clz32(max(b-a,d-c)+1);
     if(level>6)continue;
     // Two overlapping tiles per axis. On a short axis use a single
     // larger square (a superset); out-of-bounds queries stay visible.
     const n=(1<<level)-1,x=max(a,b-n),z=max(c,d-n);
     if(x+n>=side||z+n>=side)continue;
     const map=grid[level];
     if(min(map[c*side+a],map[c*side+x],map[z*side+a],map[z*side+x])>h)return true
   }
   return false
 }
 // Preserve the authored vertices and their normals. Each visible object
 // still costs just one draw. The camera can see across the island, so no
 // distance thresholds or reductions of nearby detail are involved.
 function packets(mesh,water=false){
   const g=mesh.geometry,verts=g.attributes.position,indices=g.index.array; if(Ah&&!water)mesh.userData.auditIndices=indices.slice();
   const tiles=new Map(),v=new V3(),key=new THREE.Vector3();
   const oceanCoord=x=>x*(44+1190*x**6);
   for(let i=0;i<indices.length;i+=3){
     key.fromBufferAttribute(verts,indices[i]);
     const k=water?Math.floor(key.x*8)*32+Math.floor(key.y*8):
       Math.floor(key.x/14)*1024+Math.floor(key.z/14);
     let tile=tiles.get(k);
     if(!tile){tile={box:new THREE.Box3(),faces:[],active:false};tiles.set(k,tile)}
     for(let j=i;j<i+3;j++){
        v.fromBufferAttribute(verts,indices[j]);
        if(water)v.set(oceanCoord(v.x),0,oceanCoord(v.y));
        tile.box.expandByPoint(v);tile.faces.push(indices[j])
     }
   }
   const parts=[...tiles.values()];
   for(const t of parts){
     t.box.expandByScalar(water?.16:.09);
     // Ocean vertex shader: maximum swell is .248 m. Six simultaneous
     // impulses are bounded by .34*sum(strength), well within 2.4 m.
     if(water){t.box.min.y=-1.67;t.box.max.y=2.4}
     t.faces=new indices.constructor(t.faces)
   }
   const shifted=new THREE.Box3(),data=g.index;data.setUsage(THREE.DynamicDrawUsage);
   let fresh=true;
   return eye=>{
      let dirty=fresh;
      for(const t of parts){
        const box=water?shifted.copy(t.box).translate(v.set(eye.x,0,eye.z)):t.box;
        const active=frustum.intersectsBox(box)&&(water||!blocked(box,eye));
        if(t.active!==active){t.active=active;dirty=true}
      }
      if(!dirty)return;
      fresh=false;let used=0;
      for(const t of parts)if(t.active){indices.set(t.faces,used);used+=t.faces.length}
      g.setDrawRange(0,used);
      if(used){data.clearUpdateRanges();data.addUpdateRange(0,used);data.needsUpdate=true}
   }
 }
 // Only reduce paired cards from the pre-thinned shrub template.
 // Whole pairs stay together and keep their original order, UVs and normals.
 // Prioritize outer leaves, mixing in a stable spread of inner leaves.
 const leafLevels=new WeakMap();
 function shrubLevels(g){
   if(leafLevels.has(g))return leafLevels.get(g);
   const levels=[g],idx=g.index.array,p=g.attributes.position;
   const cards=[],v=new V3(),ball=g.boundingSphere;
   for(let j=0;j<idx.length;j+=6){
     let radius=0;
     for(let k=0;k<6;k++)
       radius=max(radius,v.fromBufferAttribute(p,idx[j+k]).distanceTo(ball.center));
     const spread=(j/6*.61803398875)%1;
     cards.push({j,score:radius/ball.radius+.32*spread})
   }
   const order=cards.slice().sort((a,b)=>b.score-a.score);
   order.forEach((card,i)=>card.rank=i/cards.length);
   for(const fraction of [.80,.63,.44]){
     const level=new THREE.BufferGeometry(),faces=[];
     for(const key in g.attributes)level.setAttribute(key,g.attributes[key]);
     for(const {rank,j} of cards)if(rank<fraction)
       for(let k=0;k<6;k++)faces.push(idx[j+k]);
     level.boundingSphere=ball.clone();
     level.boundingBox=g.boundingBox.clone();
     levels.push(level.setIndex(faces))
   }
   leafLevels.set(g,levels);
   return levels
 }
 function cluster(obj){
   const m=obj.instanceMatrix,c=obj.instanceColor,mm=m.array.slice(),cc=c.array.slice();
   if(Ah)obj.userData.auditInstances=mm;
   const tm=new THREE.Matrix4(),g=obj.geometry,tiles=[];
   if(!g.boundingBox)g.computeBoundingBox();
   const levels=obj.name==='Quaternius • Bush_Common_Flowers • Leaves_NormalTree_C.png'
     ?shrubLevels(g):null;
   for(let i=0;i<obj.count;i++){
     tm.fromArray(mm,i*16).premultiply(obj.matrixWorld);
     tiles.push({ball:levels?g.boundingSphere.clone().applyMatrix4(tm):null,box:g.boundingBox.clone().applyMatrix4(tm).expandByScalar(.13),index:i*16,rgb:i*3,active:true})
   }
   m.setUsage(THREE.DynamicDrawUsage);c.setUsage(THREE.DynamicDrawUsage);
   return (eye,view,focalPixels)=>{
     let dirty=false,detail=3;
     for(const t of tiles){
       const active=frustum.intersectsBox(t.box)&&!blocked(t.box,eye);
       // One draw for the whole batch. The largest visible member wins:
       // protect nearby plants and respect zoom/drawing-buffer resolution.
       if(active&&levels&&detail){
         const {center:c,radius:r}=t.ball;
         const near=-(view[2]*c.x+view[6]*c.y+view[10]*c.z+view[14])-r;
         const span=2*r*focalPixels/near;
         detail=min(detail,near<19||span>36?0:span>24?1:span>14?2:3)
       }
       if(t.active!==active){t.active=active;dirty=true}
     }
     if(dirty){
       let used=0;
       for(const t of tiles)if(t.active){
          for(let j=0;j<16;j++)m.array[used*16+j]=mm[t.index+j];
          for(let j=0;j<3;j++)c.array[used*3+j]=cc[t.rgb+j];
          used++
       }
       obj.count=used;
       if(used)m.needsUpdate=c.needsUpdate=true
     }
     if(levels&&obj.count)obj.geometry=levels[detail];
     obj.visible=obj.count>0
   }
 }
 const limitLand=packets(scene.getObjectByName('Island terrain')),limitWater=packets(scene.getObjectByName('Crossing swells'),true);
 const limitRoots=packets(scene.getObjectByName('Woody basal stems').children[0]);
 const list=[],riders=[],matrix=new THREE.Matrix4(),frustum=new THREE.Frustum();
 scene.updateMatrixWorld(true);
 scene.traverse(obj=>{
   if(obj.userData.riderDetail)riders.push(obj.userData.riderDetail);
   if(!obj.isMesh||obj.castShadow||!obj.visible)return;
   if(!/^(Shore drive|Rail •|Rainforest|Island ridge|Minato •|Sunshade beach|Coastal promenade|Quaternius •|Twin falls|Morinohama station|Naginoura station|Cape light)/.test(obj.name))return;
   const box=new THREE.Box3().setFromObject(obj).expandByScalar(.08);
   const pieces=[];
   const mid=box.getCenter(new V3());
   if(box.max.x-box.min.x>10||box.max.z-box.min.z>10)for(let i=0;i<4;i++){
     const sub=box.clone();sub[i&1?'min':'max'].x=mid.x;sub[i&2?'min':'max'].z=mid.z;
     pieces.push(sub)
   }
   const refine=obj.isInstancedMesh?cluster(obj):
       obj.name==='Minato • roofline'&&obj.material===Ws?packets(obj):null;
   list.push({obj,box,pieces,mid,refine})
 });
 scene.onBeforeRender=(renderer,world,camera)=>{
   matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(matrix);
   
   const eye=camera.position;
   // Before either pass: main and shadow use the same passenger silhouette.
   const focalPixels=.5*renderer.domElement.height*camera.projectionMatrix.elements[5];
   for(const select of riders)select(camera,focalPixels);
   limitLand(eye);limitWater(eye);limitRoots(eye);
   for(const {obj,box,pieces,mid,refine} of list){
     obj.visible=frustum.intersectsBox(box)&&!blocked(box,eye);
     if(obj.visible&&pieces.length&&eye.y<26&&eye.distanceToSquared(mid)>78*78)
       obj.visible=pieces.some(b=>frustum.intersectsBox(b)&&!blocked(b,eye));
     if(obj.visible&&refine)refine(eye,camera.matrixWorldInverse.elements,focalPixels)
   }
 }
}
