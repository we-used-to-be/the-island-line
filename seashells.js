// A handful of keepsakes, not an objective. One local flag per find means
// another tab can never overwrite discoveries merely by saving its own.
function beachKeepsakes(scene,shore){
 const specs=[
  {id:'fan',name:'珊瑚扇',s:207.2,z:-18.1,fill:'#ec785d',
   shape:'<path d="M-6 14Q-26 -5 -17 -10Q-14 -15 -9 -14Q0 -21 9 -14Q16 -15 19 -7Q21 -1 6 14Z"/><path d="M0 12L-15 -7M0 12L-8 -12M0 12V-15M0 12L8 -12M0 12L15 -7" stroke="#ffd5ae"/>'},
  {id:'spiral',name:'潮声螺',s:182.2,z:-17.6,fill:'#42a0a6',
   shape:'<path d="M-19 11Q-19 -13 -3 -16C18 -19 24 8 11 15Q-1 17 -9 12Z"/><path d="M-14 9Q-13 -15 3 -11Q16 -7 10 6Q4 14 -4 8Q-10 1 -3 -4Q4 -7 4 2" fill="none" stroke="#f1f4cb" stroke-width="3"/>'},
  {id:'pearl',name:'月白贝',s:224.5,z:-16.4,fill:'#fff4d1',
   shape:'<ellipse rx="19" ry="14" transform="rotate(-25)"/><path d="M-17 5Q-9 -12 10 -13M-12 11Q-7 -7 16 -8M-4 13Q-1 1 18 -3" fill="none" stroke="#c39489"/>'}
 ];
 const key=shell=>'island.tide.v1.'+shell.id;
 function read(shell){
   try{if(localStorage.getItem(key(shell))==='1')shell.found=true}catch{}
 }
 for(const [i,item] of specs.entries()){
   read(item);
   const {s,z}=item,b=new El(),color=[0xe56044,0x258c9c,0xffedc9][i];
   if(i===0){
     // Scalloped lip, fluted ribs radiating from the hinge.
     const rib=(j,r)=>[sin(j*.122)*r,.054+r*(j%2?.12:.21),.109-cos(j*.122)*r];
     for(let j=-9;j<9;j++){
       const tip=j=>rib(j,.324-(j%2?.019:0)),left=tip(j),right=tip(j+1);
       b.quad(rib(j,.044),left,right,rib(j+1,.044),j%2?color:0xffb389);
       b.quad(left,[left[0],-.045,left[2]],[right[0],-.045,right[2]],right,color)
     }
     blob(b,0,.035,.09,.102,.06,.071,0xe87756);
   }else if(i===1){
     blob(b,0,.047,0,.21,.11,.181,color,14);
     const p=j=>[.0045*j*cos(j*.275),.157-.000043*j*j,.00398*j*sin(j*.275)];
     for(let j=0;j<43;j++)b.rod(p(j),p(j+1),.015,0xc2f9da,4,.015,false)
   }else{
     blob(b,0,.041,0,.23,.092,.161,color,16);
     for(const u of [-.12,-.045,.034,.105]){
       const arc=j=>[u+.024*cos(PI*j/8),.046+.093*sqrt(1-(u/.24)**2)*sin(PI*j/8),.157*cos(PI*j/8)];
       for(let j=0;j<8;j++)b.rod(arc(j),arc(j+1),.012,0xd3a799,4,.012,false)
     }
   }
   blob(b,0,.002,-.009,.213,.016,.155,0xa57952);
   const model=b.finish(scene,'Beach • '+item.name),spark=new El();
   model.position.copy(point(s,shore.height(s,z),z));model.rotation.y=-s/RAD+.53*i;
   for(const j of [-1,1])for(const k of [-1,1])
     spark.quad([0,0,0],[j*.105,0,0],[j*.022,k*.023,0],[0,k*.168,0],0xfffbd5,Hs);
   item.glint=spark.finish(scene,'Sea glint');
   item.glint.position.copy(model.position);item.glint.position.y+=.43;
   item.model=model
 }
 function update(g,camera,roaming){
   for(let i=0;i<specs.length;i++){
     const item=specs[i],d=camera.position.distanceToSquared(item.model.position);
     item.model.visible=!item.found&&d<34*34;
     item.glint.visible=roaming&&item.model.visible&&d<23*23;
     if(!item.glint.visible)continue;
     item.glint.quaternion.copy(camera.quaternion);
     item.glint.scale.setScalar((.6+min(1.3,sqrt(d)*.086))*(.65+.35*sin(i+3*g)))
   }
 }
 function prompt(s,z){
   for(const item of specs){
     if(item.found)continue;
     const d=hypot((item.s-s)*(1-z/RAD),item.z-z);
     if(d<1.97)return [item.name,'拾起',()=>{
       read(item);if(item.found)return;
       item.found=true;
       let saved=false;
       try{localStorage.setItem(key(item),'1');saved=true}catch{}
       Xs(item.name+' · '+(saved?'已夹入手帖岛图':'仅在本次旅途中保留'))
     },'stay']
   }
 }
 function stamps(){
   const found=specs.filter(item=>item.found);
   return found.map(({name,shape,fill},i)=>'<g class="shellPrint" transform="translate('+
     (281+76*(i-(found.length-1)/2))+' 261)"><g stroke="#795548" stroke-width="1.8" fill="'+fill+'">'+shape+
     '</g><text y="38" fill="#164356">'+name+'</text></g>').join('')
 }
 return {update,prompt,stamps,get found(){return specs.filter(item=>item.found).map(item=>item.name)}}
}
