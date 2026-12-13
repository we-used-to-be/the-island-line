// Quaternius · Stylized Nature MegaKit Standard / CC0 1.0.
// Repacked vertex, index, colour, UV and texture data is embedded in grove-data.js.
const natureRand=_l(891123);
const garden=(()=>{
  const atlas={},templates={},patches=new Map(),roots=new El();
  const unpack=s=>Uint8Array.from(atob(s),a=>a.charCodeAt(0));
  for(const [name,uri] of Object.entries(botanicalMaps)){
    const tex=new THREE.TextureLoader().load(uri);
    tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.flipY=false;tex.anisotropy=1;
    const wood=name.startsWith('Bark');
    const mat=new THREE.MeshLambertMaterial({map:tex,side:ge,alphaTest:wood?0:.236,vertexColors:true});
    mat.name=name;
    if(!wood){
      mat.customProgramCacheKey=()=>name;
      mat.alphaToCoverage=true;
      mat.onBeforeCompile=shader=>{
        if(name==='Flowers.png')shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         // The chosen flower is the violet cell in the original five-flower atlas.
         vec2 uv=vMapUv-vec2(.764,.244);
         float radius=length(uv);
         float luma=dot(sampledDiffuseColor.rgb,vec3(.28,.55,.17));
         float vein=smoothstep(.174,.338,luma);
         float tone=(.37+.415*vein)*(.68+.32*smoothstep(.025,.182,radius));
         vec3 outer=vec3(1.,.966,1.01)*tone;
         float pollen=1.-smoothstep(.024,.047,radius);
         diffuseColor.rgb=mix(outer,vec3(.91,.46,.055),pollen);
        `);
        else shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         float green=smoothstep(.008,.409,sampledDiffuseColor.g);
         diffuseColor.rgb=mix(vec3(.029,.081,.056),vec3(.212,.407,.117),green);
        `);
        if(name!=='Flowers.png'){
          shader.uniforms.night=nightUniform;
          shader.fragmentShader='uniform float night;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
            float limb=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
            outgoingLight+=night*vec3(.016,.048,.092)*limb*max(0.,dot(normal,mat3(viewMatrix)*normalize(vec3(.922,.149,-.344))));
            #include <opaque_fragment>`);
        }
        shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
         #include <normal_fragment_begin>
         normal=normalize(normal*.67+mat3(viewMatrix)*vec3(0.,.85,0.));
        `);
      }
    }
    atlas[name]=mat;
  }
  for(const [name,parts] of Object.entries(botanicalSkins))templates[name]=parts.map(([im,encoded,idx])=>{
    const data=unpack(encoded),v=new DataView(data.buffer),p=[],n=[],c=[],uv=[];
    const bark=im.startsWith('Bark'),bush=name.startsWith('Bush'),pine=name.startsWith('Pine');
    for(let i=0;i<data.length;i+=14){
      const get=j=>v.getInt16(i+j,true)/2048;
      const h=get(2);p.push(get(0),h,get(4));n.push(v.getInt8(i+6)/127,v.getInt8(i+7)/127,v.getInt8(i+8)/127);uv.push(get(10),get(12));
      const ao=data[i+9]/255;
      const u=ss(h,bush?0:pine?1.36:2.33,bush?1.24:pine?8.49:6.76);
      if(bark)c.push(.78*ao,.92*ao,1.01*ao);
      else if(im==='Flowers.png'){const hLight=.73+.27*u;c.push(hLight,hLight,hLight)}
      else{
        const off=.5+.5*sin(get(0)*3.25+get(4)*2.6+1.38*h);
        const ao=(bush?.56+.23*ss(u,0,.58):.72)+.22*u+.157*off;
        const exposure=.97+.33*sin(get(0)*1.68+get(4)*1.7+1.86*h)*sin(h*4.13+get(0)*2.41);
        c.push((.18+.99*u)*ao*exposure,(.51+1.04*u)*ao*exposure,(1.07+.28*u)*ao*exposure)
      }
    }
    let indices=Array.from(new Uint16Array(unpack(idx).buffer));
    // Keep the authored pairs of triangles together when thinning individual leaf cards.
    if(im==='Leaves_NormalTree_C.png'){
      const faces=new Map();
      for(let j=0;j<indices.length;j+=3){
        const f=indices.slice(j,j+3),a=Math.floor(Math.min(...f)/4);
        if(!faces.has(a))faces.set(a,[]);faces.get(a).push(...f)
      }
      if([...faces.values()].every(f=>f.length===6))
       indices=Array.from(faces.values()).filter((f,j)=>bush?j%3!==0:j%5!==0).flat()
    }
    const geo=Gs(p,indices,c);
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeBoundingSphere();return [geo,atlas[im]]
  });
  function plant(name,s,y,z,w,h,tone,flower=true){
    const a=point(s,y,z),spin=natureRand()*TAU;
    const matrix=new THREE.Matrix4().makeRotationY(spin).scale(new V3(w,h,w)).setPosition(a);
    const id=name+':'+Math.floor(wrapD(s)/35);
    let set=patches.get(id);if(!set)patches.set(id,set={name,plants:[]});
    set.plants.push({matrix,tone,flower,petals:[0xfdb8e9,0xffedb3,0xceb3ff,0xfff7ef][Math.floor(s/3.41)%4]})
  }
  function finish(scene){
    roots.finish(scene,"Woody basal stems");
    for(const {name,plants} of patches.values()){
      for(const [g,m] of templates[name]){
        const live=m.name==='Flowers.png'?plants.filter(p=>p.flower):plants;if(!live.length)continue;
        const obj=new THREE.InstancedMesh(g,m,live.length);obj.name='Quaternius • '+name+' • '+m.name;
        live.forEach(({matrix,tone,petals},k)=>{obj.setMatrixAt(k,matrix);obj.setColorAt(k,new THREE.Color(m.name.startsWith('Bark')?0xffffff:m.name==='Flowers.png'?petals:tone))});
        obj.computeBoundingSphere();scene.add(obj)
      }
    }
  }
  return {plant,finish,atlas,roots}
})();
function shrub(s,y,z,r,h,flower=false){
 const colors=[0x8de2be,0xcefc8e,0x67ceaa,0xc5ec91,0x84edca];
 shade(s,z,max(.9,1.51*r));shade(s,z,.85*r);
 const base=point(s,y-.17,z),fork=point(s,y+h*.228,z);
 garden.roots.rod(base.toArray(),fork.toArray(),.055,0x5e3927,5,.032,false);
 for(let j=0;j<3;j++){
  const a=2*j+s,tip=point(s+.42*r*cos(a),y+h*(.46+.063*j),z+.448*r*sin(a));
  garden.roots.rod(fork.toArray(),tip.toArray(),.033,0x714e2e,4,.008,false)
 }
 garden.plant('Bush_Common_Flowers',s,y-.061-.11*h,z,r,h*1.06,colors[Math.floor(natureRand()*colors.length)],flower);
}
function canopy(s,y,z,h,pine){
 const f=h/(pine?8.488:6.763),width=min(f*(.83+.22*natureRand()),max(.34,(abs(z)-2.64)/(pine?3.95:2.24)));
 const tint=[0x9be7ca,0xfff3ad,0x87eac2,0xcafe9c,0xd5f9ac][Math.floor(natureRand()*5)];
 garden.plant(pine?'Pine_5':'CommonTree_5',s,y-.046,z,width,f,tint)
}
// Distant trees use the same foliage masks on sparsely branched fans.
function thicket(b,x,y,z,h,r,pine=false){
 const bark=0x64443a,root=[x,y-.36,z],dx=.52*cos(x+z),top=[x+dx,y+h*.914,z];
 const fork=[x+dx*.36,y+h*.43,z+.18];
 b.rod(root,fork,.24,bark,5,.139,false);b.rod(fork,top,.142,bark,5,.043,false);
 const mat=garden.atlas[pine?'Leaf_Pine_C.png':'Leaves_NormalTree_C.png'];
 const tint=[0x9acfba,0xfffaae,0x86e9bd,0xcaefad][Math.floor(natureRand()*4)];
 for(let k=0;k<6;k++){
   const a=k*2.397+x,level=k/6,rad=r*(1-level*.71),u=top[0]+cos(a)*rad*.76,v=y+h*(.54+.457*level),w=z+sin(a)*rad*.76;
   const joint=[u,v,w];b.rod(fork,joint,.105,bark,4,.035,false);
   for(let j=0;j<3;j++){
    const d=a+j*1.4,g=rad*(pine?1.37:1.08);
    const P=(side,up)=>[u+g*(side*cos(d)+up*sin(d)*.23),v+(up-.36)*rad*1.38,w+g*(side*sin(d)-up*cos(d)*.23)];
    b.quad(P(-1,0),P(1,0),P(1,1),P(-1,1),tint,mat)
   }
 }
}
