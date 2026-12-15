// The booklet pauses the world. Read the actual seat/camera only on opening;
// its arc-length inverse is also valid on a moving car and in the aisle.
function islandFoldout(here,shells){
 const sheet=Re('islandMap'),paper=Re('mapPaper'),tabs=[Re('mapA'),Re('mapB')];
 const X=[[[175,16],[210,77],[297,180],[315,235],[331,294],[340,340],[349,386],[408,500]],
          [[561,14],[569.3,75],[601,237],[610,315],[619,393],[637,494]]];
 const Y=[[-37,302],[-12,252],[0,219],[6,191],[16.7,142],[19,125],[26.2,88],[29,66],[35,26]];
 const project=(stops,s)=>{
   const i=stops.findIndex(([at])=>s<=at);
   if(i===0)return stops[0][1];
   if(i<0)return stops.at(-1)[1];
   const [a,x]=stops[i-1],[b,y]=stops[i];
   return mix(x,y,(s-a)/(b-a))
 };
 const destinations=[...Re('mapRoutes').querySelectorAll('button')];
 let fix,goal=null,page=0;
 function itinerary(side,x,y){
   const station=side?'森ノ浜':'凪ノ浦';
   const final=goal==='post'||goal==='overlook'?1:0;
   const onFoot=fix?.mode==='漫步'&&fix.zone===side;
   const path=walkingTrail(side,onFoot?fix:null,side===final?goal:'station');
   const [a,b]=[path[0],path.at(-1)];
   const line=path.map(([s,z])=>x(s)+','+y(z)).join(' ');
   // A point at either curb alone is not a crossing. Require a real
   // stretch of the marked roadway, including a start halfway across.
   const crossing=path.find(([,z],i)=>i>0&&min(z,path[i-1][1])<26.199&&max(z,path[i-1][1])>19.001);
   const road=crossing?'经'+(crossing[0]<STOPS[side].s?'左':'右')+'侧斑马线，':'';
   let tip;
   if(side!==final){
     tip='到'+station+'站，乘电车去'+(final?'森ノ浜':'凪ノ浦')+'，点站名看下车路线。'
   }else{
     tip={door315:'沿街到あおい書店。',bay:'沿花园小径走桥下通道，到白沙海岸。',overlook:'沿街走上双瀑观景台。',post:'到站台左侧，找站牌下的红邮筒。'}[goal]
   }
   const from=onFoot?'':fix?.mode==='小汽车'?'路口下车后，按站台路线：':fix?'下车后，':'从站台出发，';
   const arrived=onFoot&&(goal==='bay'&&fix.z<=-12.5||hypot((fix.s-b[0])*(1-fix.z/RAD),fix.z-b[1])<1.9)&&side===final;
   const guide=arrived?'已经到了，慢慢逛。':from+road+tip;
   const svg=`<g id="mapTrail" stroke-linecap="round" stroke-linejoin="round">
     <polyline points="${line}" fill="none" stroke="#fff5cc" stroke-width="9"/>
     <polyline points="${line}" fill="none" stroke="#d64622" stroke-width="4.7"/>
     <circle cx="${x(a[0])}" cy="${y(a[1])}" r="5" fill="white" stroke="#ce4522" stroke-width="3"/>
     <circle cx="${x(b[0])}" cy="${y(b[1])}" r="9" fill="#ffe188" stroke="#a73720" stroke-width="4"/>
   </g>`;
   return {svg,guide}
 }
 function draw(side){
   page=side;
   for(const button of destinations)button.setAttribute('aria-pressed',String(goal===button.dataset.route));
   tabs.forEach((t,i)=>t.setAttribute('aria-pressed',String(side===i)));
   const far=!!side,x=s=>project(X[side],s),y=z=>project(Y,z);
   const trail=goal?itinerary(side,x,y):null;
   const centre=x(STOPS[side].s),gates=[-9,9].map(delta=>x(STOPS[side].s+delta));
   const routes=walks.edges.filter(e=>e.kind!=='crossing'&&+(e.points[0][0]>500)===side);
   const paths=routes.map(({points})=>'M'+points.map(([s,z])=>[x(s),y(z)]).join('L')).join('')+
     gates.map(cx=>'M'+cx+' 151v43').join('')+'M'+gates[0]+' 194H'+gates[1];
   const name=far?'森ノ浜':'凪ノ浦';
   const label=(x,y,t,col='#164356')=>'<text x="'+x+'" y="'+y+'" fill="'+col+'">'+t+'</text>';
   const icon=(id,u,v,k=1)=>'<use href="#atlas-'+id+'" transform="translate('+u+' '+v+') scale('+k+')"/>';
   const bank=far?'M0 232Q106 248 207 239T515 235':'M0 286Q83 315 164 275T345 241L515 234';
   const trees=(far?[[14,63],[37,80],[131,45],[147,56],[463,51],[413,42],[440,65],[53,157],[72,171],[94,157],[153,185],[130,195],[464,155],[500,151]]:[[14,57],[29,74],[76,70],[160,49],[473,159],[498,162],[31,197],[184,203],[161,194],[204,201]]).map(([u,v],i)=>icon('tree',u,v,.8+i%3*.12)).join('');
   const crossed=gates.map(u=>icon('cross',u,106)).join('');
   const inZone=fix?.zone===side;
   const prints=far?'':shells.stamps();
   const marker=inZone?'<g id="mapMarker" transform="translate('+x(fix.s)+' '+y(fix.z)+')"><circle r="14" fill="#ed463b44"/><circle r="8" fill="#ce3d30" stroke="white" stroke-width="3"/></g>':'';
   paper.setAttribute('aria-label',name+'步行示意图。'+(far?'站牌旁有红邮筒，出站走左侧斑马线，沿路向左到双瀑。':'出站走左侧斑马线可到书店。去海滩则不过街，经花园向左走桥下通道。'));
   paper.innerHTML=`<defs>
    <g id="atlas-tree"><path stroke="#815242" stroke-width="3" d="M0 0v-15"/><path fill="#538f69" d="M-10 -6Q0 -50 10 -6Z"/><path fill="#83b880" d="M-10 -6Q0 -50 0 -6Z"/></g>
    <g id="atlas-house"><rect x="-14" y="-18" width="28" height="18" fill="#fff4d4"/><path d="M-18 -16L-10 -26H10L18 -16Z" fill="#b95538"/><path d="M-9 -5v-7h6v7m6 5v-12h6V0" fill="#267783"/></g>
    <g id="atlas-cross"><rect x="-14" y="-20" width="28" height="40" fill="#67868b"/><path d="M0 -18V18" stroke="#fffbed" stroke-width="21" stroke-dasharray="4 3"/></g>
    <pattern id="atlas-tide" width="46" height="21" patternUnits="userSpaceOnUse"><path d="M0 18q8 -6 16 0t16 0" stroke="#fff" stroke-width="1.5" opacity=".59" fill="none"/></pattern>
   </defs>
   <path fill="#c4dfb9" d="M0 0H512V315H0Z"/>
   <path fill="#dbebbd" d="M0 71Q61 22 153 31T441 58L512 48V211H0Z"/>
   <path d="${bank}V325H0Z" fill="#67bbbd" stroke="#f7dc9b" stroke-width="18"/>
   <path d="${bank}V325H0Z" fill="url(#atlas-tide)" stroke="#fffcdb" stroke-width="4"/>
   ${trees}
   <path d="M0 106H512" stroke="#789596" stroke-width="35"/>
   <path d="M0 106H512" stroke="#fbf0bb" stroke-dasharray="10 9" stroke-width="2"/>
   <path d="M0 219H512" stroke="#335467" stroke-width="10"/>
   <path d="M0 219H512" stroke="#fff9e7" stroke-width="4" stroke-dasharray="10 4"/>
   <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${paths}" stroke="#fff8e5" stroke-width="12"/>
    <path d="${paths}" stroke="#ba6841" stroke-width="3" stroke-dasharray="3 6"/>
   </g>
   ${crossed}
   <g transform="translate(${centre} 204)"><rect x="-81" y="-13" width="162" height="19" rx="6" fill="#f5da99"/><path d="M-75 -6H75" stroke="#a4744b" stroke-width="2"/></g>
   ${far?`
    <path fill="#779688" d="M0 0H140L115 62H24Z"/><path fill="#65bfca" d="M40 0H66L61 58H35ZM86 0H102L116 61H86Z"/>
    <path d="M53 0L48 51M91 0L101 54" stroke="#fff" stroke-width="5"/>
    ${label(76,trail?22:45,'双瀑观景台')}${label(178,43,'沿街步道')}
    ${icon('house',276,60)}${icon('house',335,53)}
    <rect x="275" y="177" width="22" height="25" rx="3" fill="#c74c36"/><path d="M280 185h12" stroke="#fff" stroke-width="3"/>
    ${label(231,192,'红邮筒','#ab4132')}
    ${label(345,trail?161:179,'森ノ浜站')}
   `:`
    <path d="M77 207V239" stroke="#fff4d9" stroke-width="12"/>
    <path d="M64 228V220a13 13 0 0 1 26 0v8" fill="#355164"/>
    <path d="M77 228v34" stroke="#be6b4b" stroke-width="3" stroke-dasharray="4 4"/>
    ${label(127,218,'桥下')}${label(84,282,'白沙海岸')}${label(180,148,'街角花园')}
    ${icon('house',235,59,1.17)}${icon('house',309,47)}${icon('house',376,51)}${icon('house',417,50,.85)}${icon('house',455,65,1.2)}
    ${label(235,24,'あおい書店','#9d4c38')}${label(340,trail?161:179,'凪ノ浦站')}
   `}
   ${label(centre,113,'过街')}${label(far?76:209,111,'环岛公路')}<g transform="translate(418 188)">
    <path d="M16 3L24 -6H35L29 3M43 3L51 -6H62L56 3" fill="none" stroke="#31576a" stroke-width="2"/>
    <rect x="0" y="3" width="72" height="24" rx="4" fill="#fff5d4" stroke="#915337"/>
    <path d="M1 22H71" stroke="#c95435" stroke-width="6"/>
    <path d="M6 12H67" stroke="#31576a" stroke-width="9" stroke-dasharray="9 4"/>
    <circle cx="12" cy="28" r="4" fill="#305965"/><circle cx="60" cy="28" r="4" fill="#305965"/>
   </g>${label(445,257,'海上电车')}
   ${prints||`<g transform="translate(${far?262:272} 267)" stroke="#fff7de" stroke-width="3" fill="none"><path d="M-15 0q9 -8 15 0q8 -8 15 0m11 -14q6 -6 12 0q5 -6 12 0"/></g>`}
   <path d="M170 0V315M342 0V315" stroke="#674835" stroke-width="7" opacity=".044"/>
   <path d="M174 0V315M346 0V315" stroke="#fff" stroke-width="3" opacity=".16"/>
   ${trail?.svg||''}${marker}`;
   if(prints)paper.setAttribute('aria-label',paper.getAttribute('aria-label')+' 海边拾到：'+shells.found.join('、')+'。');
   Re('mapLocation').textContent=!fix?'步行导览 · 游客视角可定位':inZone?'● 你在这里 · '+fix.mode:fix.zone<0?fix.mode+' · 环岛途中':'你在'+(fix.zone?'森ノ浜':'凪ノ浦')+'一带';
   Re('mapGuide').textContent=trail?trail.guide:far?'从站牌旁的红邮筒出发，走左侧斑马线，沿街向左到双瀑。':'出站左转，过街去书店；不过街，沿花园小径穿过桥下就到沙滩。'
 }
 Re('mapOpen').onclick=()=>{
   const active=here();fix=null;
   if(active){
     const {x,z}=active.eye,s=(Math.atan2(x,RAD-z)*RAD+LEN)%LEN;
     fix={s,z:RAD-hypot(x,RAD-z),zone:s>=175&&s<=408?0:s>=561&&s<=637?1:-1,mode:active.mode}
   }
   draw(fix&&fix.zone>=0?fix.zone:goal==='post'||goal==='overlook'?1:0);sheet.showModal()
 };
 for(const button of destinations)button.onclick=()=>{
   const target=button.dataset.route;
   goal=goal===target?null:target;
   const end=goal==='post'||goal==='overlook'?1:0;
   draw(!goal||fix?.zone===page&&fix.mode==='漫步'?page:end)
 };
 tabs.forEach((button,i)=>button.onclick=()=>draw(i));
 Re('mapClose').onclick=()=>sheet.close();
 sheet.onclose=()=>{if(!sheet.open){fix=null;paper.replaceChildren()}}
}

// Follow the paths that are actually on the island. Only join platform
// and stair landings here: those are modelled in 3D rather than painted
// by the terrain atlas. In particular the postbox is past a railing.
function walkingTrail(side,location,target){
 const centre=STOPS[side].s,left=centre-9,right=centre+9;
 const platform=[centre,9.41],post=[606.52,5.55];
 const lines=walks.edges.filter(e=>+(e.points[0][0]>500)===side).map(e=>e.points);
 const node=id=>[walks.nodes[id].s,walks.nodes[id].z];
 for(const gate of [left,right])lines.push([[gate,9.41],node('stairs'+gate)]);
 if(side){
   lines.push([[left,9.41],[605.5,9.41],platform,[right,9.41]],
     [[605.5,9.41],[605.5,5.55],post],[node('gate601'),node('gate619')])
 }else lines.push([[left,9.41],platform,[right,9.41]]);
 const end=target==='station'?platform:target==='post'?post:node(target);
 const graph=new Map(),cost=(a,b)=>hypot((a[0]-b[0])*(1-(a[1]+b[1])/(2*RAD)),a[1]-b[1]);
 const link=(a,b)=>{
   if(!graph.has(String(a)))graph.set(String(a),[]);
   graph.get(String(a)).push(b)
 };
 // Start on the nearest path in this section. Never join the red marker to
 // it with a straight line through a building, the tracks or moving cars.
 let start=platform,nearest=Infinity,attach;
 for(const line of lines)for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i];
   link(a,b);link(b,a);
   if(!location)continue;
   const {s}=location,z=abs(location.z-19)<.001?19:abs(location.z-26.2)<.001?26.2:location.z;
   const low=min(a[1],b[1]),high=max(a[1],b[1]);
   if(z>19&&z<26.2?low!==19||high!==26.2:z>=26.2?low<26.2:high>19)continue;
   const scale=1-z/RAD,u=(b[0]-a[0])*scale,v=b[1]-a[1];
   const f=clamp(((s-a[0])*scale*u+(z-a[1])*v)/(u*u+v*v),0,1);
   const point=[mix(a[0],b[0],f),mix(a[1],b[1],f)],d=cost(point,[s,z]);
   if(d<nearest){nearest=d;start=point;attach=[a,b]}
 }
 if(attach)for(const p of attach)link(start,p);
 // Small, fixed graph. Only queried when a page or destination changes.
 const costs=new Map([[String(start),0]]),prev=new Map(),queue=[start];
 for(let i=0;i<queue.length;i++){
   const p=queue[i];
   for(const q of graph.get(String(p))){
     const total=costs.get(String(p))+cost(p,q);
     if(total>=(costs.get(String(q))??Infinity))continue;
     prev.set(String(q),p);costs.set(String(q),total);queue.push(q)
   }
 }
 const path=[];
 for(let p=end;p;p=prev.get(String(p)))path.push(p);
 return path.reverse()
}
