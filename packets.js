// Shared emission per vertex avoids four separate draws per harbor building.
const streetPanes=(()=>{
 const mat=glowWindows[0].clone();
 mat.emissive.setHex(0);mat.name='Harbor panes';
 mat.onBeforeCompile=shader=>{
   shader.uniforms.night=nightUniform;shader.uniforms.sunset=sunsetUniform;
   shader.vertexShader='attribute vec3 paneColor; varying vec3 pane;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pane=paneColor;');
   shader.fragmentShader='uniform float night,sunset; varying vec3 pane;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance=pane*(night+.32*sunset);')
 };
 return mat
})();
function batchHarbor(scene){
 const rows=scene.children.filter(g=>g.name==='Minato • roofline');
 for(let j=0;j<rows.length;j+=3){
  const table=new Map();
  for(const entry of rows.slice(j,j+3)){
    for(const mesh of entry.children){
      const src=mesh.material,key=glowWindows.includes(src)?streetPanes:src;
      if(key===Ws)continue;
      if(!table.has(key))table.set(key,[]);
      table.get(key).push(mesh)
    }
  }
  for(const [mat,set] of table){
    if(set.length<2)continue;
    const g=new THREE.BufferGeometry(),ids=[];let count=0;
    for(const m of set){for(const i of m.geometry.index.array)ids.push(i+count);count+=m.geometry.attributes.position.count}
    g.setIndex(ids);
    for(const [attr,dim] of [['position',3],['normal',3],['color',3],['uv',2],['paneColor',3]]){
      if(attr==='paneColor'&&mat!==streetPanes)continue;
      const a=new Float32Array(dim*count);let k=0;
      for(const m of set){
        const geom=m.geometry;
        if(attr==='paneColor'){
          const tint=m.material.emissive.clone().multiplyScalar([.92,.61,.53,.08][glowWindows.indexOf(m.material)]);
          for(let i=0;i<geom.attributes.position.count;i++)tint.toArray(a,k+i*3)
        }else a.set(geom.attributes[attr].array,k);
        k+=dim*geom.attributes.position.count
      }
      g.setAttribute(attr,new THREE.BufferAttribute(a,dim))
    }
    g.computeBoundingSphere();
    const merged=new THREE.Mesh(g,mat);merged.name='Minato • panes and lettering';
    for(const old of set){old.removeFromParent();old.geometry.dispose()}
    rows[j].add(merged)
  }
 }
}
