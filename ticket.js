// Only a completed journey on foot through the doors earns one paper ticket.
// Store tiny drawing instructions, never the PNG, photos or identifying data.
function ticketDesk(api){
 const key='island-line:ticket:v1'+(api.qa?':qa':'');
 const open=Re('fareOpen'),panel=Re('fare'),canvas=Re('farePaper'),save=Re('fareSave');
 const skies=['晴昼','夕照','星夜','阵雨'];
 const station=i=>STOPS[i].label.replace(/ /g,'');
 let kept=null,outbound=null,transient=false,serial=0,url='';
 const valid=row=>row?.v===1&&[0,1].includes(row.from)&&[0,1].includes(row.to)&&
   Number.isSafeInteger(row.depart)&&row.depart>=0&&Number.isSafeInteger(row.elapsed)&&
   row.elapsed>=1&&[0,1,2,3].includes(row.sky)&&Number.isSafeInteger(row.hops)&&row.hops>=1;
 try{
   const data=JSON.parse(localStorage.getItem(key));
   if(valid(data))kept=data
 }catch{}
 open.hidden=!kept;
 function mark(stop){
   if(api.away())return null;
   const {g,rain,night,dusk}=api.scene(),i=STOPS.indexOf(stop);
   return {i,g,visit:timeline(g).visit,sky:rain>.44?3:night>.5?2:dusk>.5?1:0}
 }
 function cross(event,aboard){
   if(!event||api.away())return;
   if(aboard){outbound=event;return}
   const origin=outbound;outbound=null;
   // A visit advances only after travelling; re-entering the same platform
   // during a single stop is not a round trip.
   if(!origin||event.visit<=origin.visit||event.g<=origin.g)return;
   kept={v:1,from:origin.i,to:event.i,depart:Math.floor(origin.g),elapsed:Math.round(event.g-origin.g),
     sky:origin.sky,hops:event.visit-origin.visit};
   try{localStorage.setItem(key,JSON.stringify(kept));transient=false}catch{transient=true}
   open.hidden=false;
   Xs(transient?'纪念车票 · 仅在本次旅途中保留':'纪念车票 · 已夹入手帖')
 }
 function print(){
   const {from,to,depart,elapsed,sky,hops}=kept;
   const dark='#153d48',warm='#b34c36',paper='#fff2ce',sea=['#328486','#995c4c','#203754','#486975'][sky];
   const route=station(from)+' → '+station(to);
   const mmss=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
   const ride=hops===1?'单程':from===to?'环岛 '+hops/2+' 周':'途经 '+(hops-1)+' 站';
   canvas.width=1440;canvas.height=620;
   canvas.setAttribute('aria-label',route+' · '+ride+' · '+skies[sky]+' · 乘车 '+mmss(elapsed));
   const c=canvas.getContext('2d');
   const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
   const disk=(x,y,r,color=dark)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
   const type=(text,x,y,n,color,w=1000,font='serif')=>{
     c.fillStyle=color;c.font='bold '+n+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y,w)
   };
   box(0,0,1440,620,paper);
   for(let x=0;x<1440;x+=19)for(let y=0;y<620;y+=19)disk(x+(y%2)*9,y,1.7,'#132b3016');
   box(26,22,1388,82,sea);box(26,512,1388,86,sea);
   type('海　岛　电　铁',218,65,42,paper);
   type('T H E   I S L A N D   L I N E',797,65,30,paper);
   type('乘 車 券',1238,65,42,paper);
   for(const [i,x] of [[from,249],[to,836]]){
     type(station(i),x,267,118,dark,420);
     type(STOPS[i].latin,x,370,32,sea,390)
   }
   box(457,270,158,9,warm);
   c.fillStyle=warm;c.beginPath();c.moveTo(590,243);c.lineTo(647,274);c.lineTo(590,305);c.fill();
   type(ride,540,181,35,warm,172);
   type(skies[sky]+' 上车　 ·　 旅程 '+mmss(depart)+'　 ·　 乘车 '+mmss(elapsed),555,455,35,dark,900);
   type('夏 日 环 岛　 /　 纪 念 留 存',364,558,36,paper);
   type('Nº '+String(depart).padStart(6,'0')+(from?'B':'A'),1229,557,39,paper,277,'monospace');
   // A little real punch-out, a detachable stub and a rubber-ink scene.
   for(let y=8;y<620;y+=19)box(1072,y,4,9,'#927446');
   c.save();c.translate(1248,317);c.rotate(-.15);c.strokeStyle=warm;
   for(const radius of [145,133]){
     c.lineWidth=radius>140?7:2;c.beginPath();c.arc(0,0,radius,0,TAU);c.stroke()
   }
   type('乗 車 記 念',0,-76,29,warm);
   box(-84,-26,168,60,warm);
   for(let i=0;i<6;i++)box(-76+i*26,-18,21,27,paper);
   for(const x of [-58,58])disk(x,35,11,warm);
   box(-98,43,196,5,warm);type('海　島',0,85,35,warm);c.restore();
   c.globalCompositeOperation='destination-out';
   for(let x=18;x<1440;x+=27){disk(x,0,9);disk(x,620,9)}
   disk(1074,0,22);disk(1074,620,22);disk(1421,311,29);disk(37,319,23)
 }
 function clear(){
   serial++;api.deliver(save,null);save.hidden=true;save.removeAttribute('href');
   if(url)URL.revokeObjectURL(url);url=''
 }
 open.onclick=()=>{
   if(!kept)return;
   clear();const current=serial;
   const explain=txt=>Re('fareStatus').textContent=txt;
   explain(transient?'仅在本次旅途中保留，请及时另存。':'手帖保留最近一张车票。');
   print();panel.showModal();
   canvas.toBlob(blob=>{
     if(current!==serial||!panel.open)return;
     if(!blob){explain('车票导出失败，请重新打开再试。');return}
     save.href=url=URL.createObjectURL(blob);
     api.deliver(save,blob,explain);save.hidden=false
   },'image/png')
 };
 Re('fareClose').onclick=()=>panel.close();
 panel.onclose=()=>{if(panel.open)return;clear();canvas.width=canvas.height=1};
 return {mark,cross,get data(){return kept&&{...kept}}}
}
