// Local island climate. The weather clock is a function of the journey, not
// the number of frames rendered. Manual changes ease in separately from this
// clock, so a paused photographer can still compose a different sky.
function islandWeather({scene,refresh,getSky,setSky}){
  const panel=document.getElementById('settingsPanel');
  const oldCycle=document.getElementById('cycle').closest('.option');
  const oldDisplay=oldCycle.style.display;
  const seed=(getSky().seed??271828)>>>0;
  const weatherNames={auto:'自动',clear:'晴天',rain:'下雨'};
  const skyNames={auto:'自动',day:'白天',sunset:'夕阳',night:'夜晚'};
  const modeKey='island.weather.choice.v1';
  const qa=new URLSearchParams(location.search).has('qa');
  let mode='auto',rain=0,fade=null,suspended=false,redraw=0;
  if(!qa)try{
    const saved=localStorage.getItem(modeKey);
    if(Object.prototype.hasOwnProperty.call(weatherNames,saved))mode=saved;
  }catch{}
  // Keep the existing shortcut and source of truth for the day/night cycle.
  // The two segmented rows use the same mobile layout as other settings.
  oldCycle.style.display='none';
  const controls=document.createElement('div');
  controls.id='islandClimate';
  function row(title,field,choices){
    const option=document.createElement('div');
    option.className='option';
    const label=document.createElement('span');
    label.textContent=title;
    const group=document.createElement('div');
    group.setAttribute('role','group');
    group.setAttribute('aria-label',title);
    option.append(label,group);
    controls.append(option);
    return Object.entries(choices).map(([key,text])=>{
      const button=document.createElement('button');
      button.type='button';
      button.dataset[field]=key;
      button.textContent=text;
      button.onclick=()=>{
        if(field==='sky')setSky(key);
        else if(key!==mode){
          fade={rain,start:performance.now()};
          mode=key;
          if(!qa)try{localStorage.setItem(modeKey,mode)}catch{}
        }
        syncControls();refresh();
      };
      group.append(button);
      return button;
    })
  }
  const skyButtons=row('环岛时光','sky',skyNames);
  const weatherButtons=row('海岛天气','weather',weatherNames);
  panel.querySelector('.heading').after(controls);
  let skyChoice,weatherChoice;
  function syncControls(){
    const sky=getSky().mode;
    if(skyChoice!==sky){
      skyChoice=sky;
      for(const b of skyButtons)b.setAttribute('aria-pressed',String(b.dataset.sky===sky))
    }
    if(weatherChoice!==mode){
      weatherChoice=mode;
      for(const b of weatherButtons)b.setAttribute('aria-pressed',String(b.dataset.weather===mode))
    }
  }
  syncControls();

  // Each long, variable interval has one passing front. Daylight and the
  // 110-second rail loop are independent. The first ride opens in clear sun.
  function unit(i){
    let n=Math.imul(i^seed^0xb741e8af,0x9e3779b1);
    n=Math.imul(n^(n>>>16),0x7feb352d);
    n=Math.imul(n^(n>>>15),0x846ca68b);
    return ((n^(n>>>16))>>>0)/4294967296
  }
  const start=i=>151*i+36*(unit(i)-unit(0));
  function front(g){
    let i=Math.floor(g/151);
    if(g<start(i))i--;else if(g>=start(i+1))i++;
    const a=start(i),period=start(i+1)-a;
    const t=(g-a)/period;
    const from=.25+.15*unit(331+7*i),to=.74+.19*unit(227+7*i);
    const amount=band(t,from,from+.103,to-.12,to);
    return {i,period,rain:amount}
  }

  // A single world-locked instanced sheet of billboards. Each instance is
  // recycled outside the camera volume, not regenerated on the CPU. The
  // streak direction projects into view space, including when panning.
  function precipitation(){
    const geometry=new THREE.InstancedBufferGeometry();
    geometry.setIndex([0,1,2,2,1,3]);
    geometry.setAttribute('position',new THREE.Float32BufferAttribute([
      -1,-1,0, 1,-1,0, -1,1,0, 1,1,0
    ],3));
    const seeds=new Float32Array(4*13500);
    for(let k=0;k<seeds.length;k++)seeds[k]=unit(k+7793);
    geometry.setAttribute('grain',new THREE.InstancedBufferAttribute(seeds,4));
    const uniforms={
      epoch:{value:0},weight:{value:0},clearance:{value:0},
      tone:{value:new THREE.Color()},rail:{value:new THREE.Vector4()},
      roof:{value:new THREE.Vector4()}
    };
    const material=new THREE.ShaderMaterial({
      transparent:true,depthTest:true,depthWrite:false,uniforms,
      vertexShader:`
        attribute vec4 grain;
        uniform float epoch,weight,clearance;
        uniform vec4 rail,roof;
        varying float alpha;
        varying vec2 uvDrop;
        // xy = centre, zw = forward. Project on the local carriage axes.
        vec2 relativeTo(vec3 p,vec4 frame){
          vec2 d=p.xz-frame.xy;
          return vec2(dot(d,frame.zw),dot(d,vec2(-frame.w,frame.z)));
        }
        void main(){
          vec3 box=vec3(38.,23.,38.);
          float phase=grain.z*86.;
          float speed=13.+3.*grain.z;
          vec3 velocity=vec3(2.1,-speed,-.31);
          vec3 wind=vec3(sin(epoch*.77+phase),0.,cos(epoch*.52+phase))*.1;
          vec3 q=grain.xyz*box+velocity*epoch+wind;
          vec3 delta=mod(q-cameraPosition+box*.5,box)-box*.5;
          vec3 world=cameraPosition+delta;
          vec4 eye=viewMatrix*vec4(world,1.);
          float dist=length(delta);
          float vis=smoothstep(clearance,clearance+1.6,dist)*(1.-smoothstep(12.,18.8,dist));
          vis*=1.-smoothstep(9.3,11.45,abs(delta.y));
          vec2 cart=abs(relativeTo(world,rail));
          vec2 deck=relativeTo(world,roof);
          float z=deck.y-.0041*deck.x*deck.x;
          bool underTrain=world.y<7.92&&cart.x<16.45&&cart.y<2.21;
          bool underRoof=world.y<8.74&&z>2.64&&z<9.14&&
            (abs(deck.x-14.35)<6.1||abs(deck.x+13.4)<6.1);
          if(eye.z>-.25||world.y<.03||underTrain||underRoof||vis<.001){
            gl_Position=vec4(3.,3.,3.,1.);alpha=0.;uvDrop=vec2(0.);
            return;
          }
          vec3 course=mat3(viewMatrix)*velocity;
          vec2 dir=course.xy-course.z/eye.z*eye.xy;
          dir=dir/max(.001,length(dir));
          float width=.009+.0015*dist;
          float len=.13+.115*grain.y;
          eye.xy+=dir*position.y*len+vec2(dir.y,-dir.x)*position.x*width;
          gl_Position=projectionMatrix*eye;
          uvDrop=position.xy;
          alpha=vis*weight*.43*(.58+.42*grain.x);
        }
      `,
      fragmentShader:`
        uniform vec3 tone;
        varying float alpha;
        varying vec2 uvDrop;
        void main(){
          float edge=1.-smoothstep(.12,1.,dot(uvDrop,uvDrop));
          gl_FragColor=vec4(tone,alpha*edge);
          #include <colorspace_fragment>
        }
      `
    });
    const drops=new THREE.Mesh(geometry,material);
    drops.name='Island precipitation';
    drops.frustumCulled=false;drops.renderOrder=180;drops.visible=false;
    // The world-space streaks are the whole weather pass. Leave the sky,
    // buildings and carriage interior untouched between individual drops.
    scene.add(drops);
    return {drops,uniforms}
  }

  function frame(out,s){
    const angle=s/RAD,x=sin(angle),z=cos(angle);
    return out.set(RAD*x,RAD*(1-z),z,x)
  }
  const roofs=STOPS.map(station=>frame(new THREE.Vector4(),station.s));
  const distance2=(p,f)=>(p.x-f.x)**2+(p.z-f.y)**2;
  const daylight=new THREE.Color(0xdceefe),moon=new THREE.Color(0x99bce6);
  let visuals=null,count=0,inside=false,forecast=null,parkedAt=0,disposed=false;
  function hide(){
    count=0;
    if(visuals)visuals.drops.visible=false
  }
  function update({g,now=performance.now(),camera,film,paused,quality,night=0,view,sheltered=false}){
    if(disposed)return;
    syncControls();
    if(film){
      if(!suspended){parkedAt=now;suspended=true;hide()}
      return
    }
    if(suspended){
      // Preserve only progress made before parking. A selection made
      // inside a postcard starts on resume, not after a second wait.
      if(fade)fade.start=now-max(0,parkedAt-fade.start);
      suspended=false
    }
    forecast=front(g);
    inside=sheltered||view===1||view===4||view===5;
    rain=mode==='auto'?forecast.rain:Number(mode==='rain');
    if(fade){
      const f=ss(now-fade.start,0,1300);
      if(f<1){
        rain=mix(fade.rain,rain,f);
        // Request just enough frames while paused; the host clears its dirty
        // flag after rendering, so invalidating synchronously here won't work.
        if(paused&&!redraw)redraw=requestAnimationFrame(()=>{redraw=0;refresh()})
      }else fade=null
    }
    if(rain<.001){hide();return}
    if(!visuals)visuals=precipitation();
    const {drops,uniforms}=visuals,p=camera.position;
    count=quality==='high'?13500:quality==='speed'?3500:8200;
    drops.geometry.instanceCount=count;
    uniforms.epoch.value=g;
    uniforms.weight.value=rain;
    uniforms.clearance.value=inside?(view===5?3.3:2):.8;
    frame(uniforms.rail.value,timeline(g).d);
    uniforms.roof.value.copy(distance2(p,roofs[0])<distance2(p,roofs[1])?roofs[0]:roofs[1]);
    uniforms.tone.value.copy(daylight).lerp(moon,night*.64);
    drops.visible=true
  }
  function clear(){
    if(disposed)return;
    disposed=true;hide();rain=0;
    if(redraw)cancelAnimationFrame(redraw);
    if(visuals){
      const obj=visuals.drops;
      scene.remove(obj);obj.geometry.dispose();obj.material.dispose()
    }
    visuals=null;
    oldCycle.style.display=oldDisplay;
    controls.remove()
  }
  return {update,clear,get state(){
    const r=suspended?0:rain;
    return {mode,kind:r<.001?'clear':'rain',rain:r,
      count,sheltered:inside,suspended,period:forecast?.period,index:forecast?.i}
  }}
}
