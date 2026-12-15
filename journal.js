// A generated Blob is ready *before* the user gesture. Sending a request to
// the browser is not evidence that the file reached an album or disk.
function imageDelivery(){
 const panel=Re('delivery'),photo=Re('saveImage'),status=Re('saveStatus'),exit=Re('leaveFull'),retry=Re('fileLink');
 let active=null;
 const full=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
 const sync=()=>{exit.hidden=!full()};
 document.addEventListener('fullscreenchange',sync);
 document.addEventListener('webkitfullscreenchange',sync);
 const asked='已请求下载。若未见文件，可长按图片保存。';
 function fallback(item,msg){
   active=item;status.textContent=msg;
   photo.src=item.u;retry.href=item.u;retry.download=item.name;sync();
   if(!panel.open)panel.showModal()
 }
 exit.onclick=()=>{
   const current=active={...active};
   const blocked=()=>{if(current===active)status.textContent='请从浏览器菜单退出全屏，再点下载或长按图片。'};
   try{
     const method=document.exitFullscreen||document.webkitExitFullscreen;
     if(!method)return blocked();
     Promise.resolve(method.call(document)).then(()=>{
       if(current!==active)return;sync();
       status.textContent=full()?'请从浏览器菜单退出全屏，再点下载。':'照片仍在，请点下载或长按图片保存。'
     },blocked)
   }catch{blocked()}
 };
 retry.onclick=e=>{
    if(!active||!e.isTrusted){e.preventDefault();status.textContent='请亲自点下载，或长按上图保存。';return}
    active={...active};status.textContent=asked
 };
 Re('deliveryBack').onclick=()=>panel.close();
 panel.addEventListener('close',()=>{if(panel.open)return;active=null;photo.removeAttribute('src');retry.removeAttribute('href')});
 return (a,blob,say)=>{
   if(!blob){a.onclick=null;return}
   const prepared={u:a.href,name:a.download,file:null};
   try{prepared.file=new File([blob],prepared.name,{type:'image/png'})}catch{}
   a.onclick=e=>{
     const item={...prepared};
     if(a.getAttribute('aria-disabled')==='true'||!a.href){e.preventDefault();return}
     if(!e.isTrusted||navigator.userActivation?.isActive===false){
       e.preventDefault();fallback(item,'请直接点下载，或长按图片保存。');return
     }
     if(!matchMedia('(pointer:coarse)').matches&&!full()){
       say('已请求下载，请在浏览器下载记录中确认。');return
     }
     const data={files:[item.file]};
     let share=false;
     try{share=!!(item.file&&navigator.share&&navigator.canShare?.(data))}catch{}
     if(!share){
       // Preserve normal download on non-fullscreen phones without file sharing.
       if(full())e.preventDefault();
       fallback(item,full()?'全屏可能拦截下载。可长按图片，或退出全屏再下载。':asked);return
     }
     e.preventDefault();
     const failed=err=>{
       if(active!==item||!panel.open)return;
       status.textContent=err?.name==='AbortError'?'已取消分享。仍可长按图片或下载。':'分享未开启。可长按图片或尝试下载。'
     };
     try{
       const promise=navigator.share(data);
       fallback(item,'请在系统菜单中选择保存。未弹出时，可长按图片或下载。');
       Promise.resolve(promise).then(()=>{
         if(active===item&&panel.open)status.textContent='请在相册或文件中确认。若没有，可长按图片或下载。'
       },failed)
     }catch(err){fallback(item,'分享未开启。可长按图片或尝试下载。');failed(err)}
   }
 }
}
// The six place tags belong to the railway timetable, never to a detected subject.
function journeyBook(api){
 const locations=[
  ['鲸跃海峡',5.4,0,'M8 36q8-4 16-1 5-7 19-7c12 0 17 10 31 5l11-10-1 6 8 4-9 3c-20 13-59 16-65 5z M24 39l3 0m8-17q-1-11-11-10m11 10q2-9 8-9M9 52l12-1 9 1 15-1m10 1 8-1 18 0'],
  ['白沙海岸',18,0,'M18 30q7-20 32-16 19 4 26 24zM50 14Q37 15 34 32M50 14q13 6 9 21M46 34l-5 18M13 52h44m8-4h21m-15 4h13M76 11a5 5 0 1 0 .01 0'],
  ['凪ノ浦站',33.23,2,'M25 45V20q0-8 7-8h36q7 0 7 8v25zM25 30h50M50 12v18M18 50h64M36 46l-7 9m35-9 7 9M33 37h5m24 0h5M42 7h16'],
  ['港湾公路',57.8,0,'M19 41v-7l9-2 7-10h23l11 9 10 2v8h-8m-10 0H39m-10 0H19M32 31h32M46 22v9M34 36a5 5 0 1 0 .1 0M66 36a5 5 0 1 0 .1 0M6 50h88M8 24h12m-5-5h9M70 14q3-1 7 3 4-6 10-3'],
  ['双瀑谷',72,0,'M6 36l21-27 11 14 15-13 12 13 8-9 21 22M16 36h21l3-10h19l5 10h17M42 29l-5 17m12-17-2 18m9-18 5 17M25 49q7-5 14 0 6-3 11 0 6-4 11 0 7-5 13 0M35 54h29'],
  ['森海归航',102.6,0,'M28 46l4-20h13l4 20M29 26h19l-8-7-11 7M38 19v-5M13 51l17-4 21 3 17-3 14 3M14 56h69M53 31l11-9 7 4 12-17M64 17v10m-5-5h10M83 5v8m-4-4h8']
 ];
 const shelf=Re('journal'),folio=Re('folio'),steps=Re('stops'),back=Re('resumeRide'),poster=Re('poster');
 const stored=new Map(),urls=new Map(),seen=new Set();
 let db=null,pending=true,sessionOnly=false,stamp=false,travel=0,now=-1,timer,serial=0,showing=null,completion=false,loaded=false;
 const two=n=>String(n).padStart(2,'0');
 const slot=g=>{const t=g%110;return t<12||t>=106.5?0:t<26?1:t<52?2:t<64?3:t<76?4:5};
 const chapter=()=>slot(api.time());
 const count=()=>stored.size;
 const tickLabel=()=>{
   Re('ticketText').textContent=completion?'一周纪念 · 翻开手帖':travel<6&&chapter()===0?'海峡鲸跃 · 随时回访':locations[chapter()][0];
   Re('ticketHead').textContent=completion?'环岛一周':'夏日手帖　/　按相机留影';
   Re('markCount').textContent=count()+'/6';
   back.hidden=!api.visiting();
 };
 function invite(){
   clearTimeout(timer);tickLabel();
   if(!api.visiting()){
    folio.classList.add('inviting');
    timer=setTimeout(()=>{folio.classList.remove('inviting');completion=false;tickLabel()},completion?6000:travel<6?3050:3900)
   }
 }
 const limit=5,heads=new Map(),blocked=new Set();
 const roll=Re('roll'),drop=Re('removeShot'),pick=Re('makeCover'),inspect=Re('inspectShot');
 const message=Re('rollMessage'),selection=Re('selectedShot'),proofs=Re('proofs');
 const meta=n=>'section:15:'+n;
 const photoKey=(n,id)=>id==='legacy'?n:meta(n)+':'+id;
 const empty=()=>({rows:[],cover:null});
 const list=n=>heads.get(n)?.rows||[];
 let gallery=null,ingest=Promise.resolve(),lastPrint=null;
 function install(n,head){
   heads.set(n,head);
   const current=head.rows.find(x=>x.id===head.cover)||head.rows[0];
   if(stored.get(n)?.id!==current?.id)lastPrint=null;
   if(current)stored.set(n,current);else stored.delete(n)
 }
 const lightRow=(n,row,id)=>({index:n,id,place:typeof row.place==='string'?row.place.slice(0,120):locations[n][0],moment:typeof row.moment==='string'?row.moment.slice(0,80):'明信片'});
 function parse(n,index,old){
   if(index===undefined){
     if(old===undefined)return empty();
     if(old?.index!==n||!(old.raw instanceof Blob))return null;
     return {rows:[lightRow(n,old,'legacy')],cover:'legacy'}
   }
   if(index?.version!==1||!Array.isArray(index.rows)||index.rows.length>limit||
       index.rows.some(r=>!r||r.index!==n||typeof r.id!=='string'||!/^[a-z0-9-]{1,96}$/.test(r.id))||
       new Set(index.rows.map(r=>r.id)).size!==index.rows.length)return null;
   const rows=index.rows.map(r=>lightRow(n,r,r.id));
   return {rows,cover:rows.some(r=>r.id===index.cover)?index.cover:(rows[0]?.id||null)}
 }
 // V14 kept each original at a numeric key. A virtual legacy id references
 // that very object. No version upgrade, duplicate full-size PNG or bulk write.
 function readHead(store,n,next){
   const get=store.get(meta(n));
   get.onsuccess=()=>{
     if(get.result!==undefined){
       const parsed=parse(n,get.result);
       if(parsed)return next(parsed);
       // Never overwrite an unreadable index. Keep the old numeric key accessible for export.
       blocked.add(n);
       if(store.transaction.mode!=='readonly')return next(null)
     }
     const old=store.get(n);old.onsuccess=()=>next(parse(n,undefined,old.result))
   }
 }
 function fetchRow(row){
   if(!row||row.raw)return Promise.resolve(row);
   return new Promise(done=>{
     if(!db)return done(null);
     try{
       const r=db.transaction('memories').objectStore('memories').get(photoKey(row.index,row.id));
       r.onerror=()=>done(null);
       r.onsuccess=()=>{
         const a=r.result;
         done(a?.raw instanceof Blob&&a.index===row.index?{...row,raw:a.raw,thumb:a.thumb instanceof Blob?a.thumb:a.raw}:null)
       }
     }catch{done(null)}
   })
 }
 function note(){
   const countShots=[...heads.values()].reduce((s,a)=>s+a.rows.length,0);
   Re('kept').textContent=pending?'正在读取本地照片':blocked.size?'部分记录异常，请先备份可用照片':sessionOnly?'仅本次可用，关闭前请另存':hasTemp()?'有照片未写入本地，关闭前请另存':'保存在当前浏览器，请另存备份';
   Re('total').textContent=count()+' / 6 段  ·  '+countShots+' / 30 张';
   Re('firstLap').hidden=!stamp;
   Re('journeyNote').textContent=(count()===6?'六段风景都收齐了。':'')+'每段可存 5 张，点照片挑选海报封面。'
 }
 const hasTemp=()=>[...heads.values()].some(s=>s.rows.some(r=>r.raw));
 function fail(){
   sessionOnly=true;note();
   if(showing?.n!=null&&Re('album').open)Re('registered').textContent='存储不可用，关闭前请另存'
 }
 function put(key,value){
   if(!db||sessionOnly)return;
   try{
     const tx=db.transaction('memories','readwrite');
     tx.objectStore('memories').put(value,key)
   }catch{}
 }
 const ready=new Promise(done=>{
   let ended=false,timeout;
   const finish=ok=>{
     if(ended)return;
     ended=true;clearTimeout(timeout);document.removeEventListener('visibilitychange',arm);
     pending=false;
     if(!ok){db?.close();db=null;fail()}
     tickLabel();note();if(shelf.open)display();done()
   };
   function arm(){
     clearTimeout(timeout);
     if(!document.hidden&&!ended)timeout=setTimeout(()=>finish(false),12000)
   }
   requestAnimationFrame(()=>requestAnimationFrame(arm));document.addEventListener('visibilitychange',arm);
   try{
     const req=indexedDB.open('beyond-blue-v8',1);
     req.onerror=req.onblocked=()=>finish(false);
     req.onupgradeneeded=()=>req.result.createObjectStore('memories');
     req.onsuccess=()=>{
       if(ended){req.result.close();return}
       db=req.result;arm();db.onversionchange=()=>{db?.close();db=null;fail()};
       try{
         const tx=db.transaction('memories','readonly'),read=tx.objectStore('memories'),state=[];
         const lap=read.get('lap');
         for(let i=0;i<locations.length;i++)readHead(read,i,head=>{arm();state[i]=head});
         tx.oncomplete=()=>{
           if(ended)return;stamp=!!lap.result;
           state.forEach((h,i)=>h?install(i,h):blocked.add(i));
           finish(true)
         };
         tx.onabort=()=>finish(false)
       }catch{finish(false)}
     }
   }catch{finish(false)}
 });
 function enqueue(work){
   const task=ingest.then(()=>ready).then(work);
   ingest=task.catch(()=>{});
   return task
 }
 function changed(n){
   note();tickLabel();
   if(shelf.open)display();
   if(gallery&&gallery.n===n&&!gallery.busy)renderRoll();
   if(!roll.open)afterManage()
 }
 function temporary(n,row){
   const rows=list(n);
   if(rows.some(x=>x.id===row.id))return 'conflict';
   if(rows.length>=limit)return 'full';
   install(n,{rows:[...rows,row],cover:stored.get(n)?.id||row.id});
   changed(n);return 'temp'
 }
 function alter(n,action,row){
   const local=list(n).find(x=>x.id===row.id);
   if(action!=='add'&&local?.raw){
     const rows=action==='remove'?list(n).filter(r=>r!==local):list(n);
     const cover=action==='cover'?row.id:stored.get(n)?.id;
     install(n,{rows,cover:rows.some(x=>x.id===cover)?cover:rows[0]?.id});
     changed(n);return action==='cover'?'temp':'ok'
   }
   if(!db||sessionOnly||blocked.has(n))return action==='add'?temporary(n,row):'error';
   return new Promise(done=>{
     // Every mutation checks the most recent committed section inside the
     // SAME transaction that writes its index and changes any image keys.
     let tx,next,result='ok',settled=false;
     const finish=ok=>{
       if(settled)return;settled=true;
       if(!ok){done(action==='add'?temporary(n,row):'error');return}
       if(next){install(n,next);changed(n)}
       done(result)
     };
     try{
       tx=db.transaction('memories','readwrite');const store=tx.objectStore('memories');
       tx.onabort=()=>finish(false);tx.oncomplete=()=>finish(true);
       readHead(store,n,head=>{
         if(!head){blocked.add(n);result='error';return}
         const mem=list(n).filter(x=>x.raw),rows=head.rows;
         if(rows.length+mem.length>limit){result='conflict';return}
         const refresh=()=>{
           // A session-only cover remains selected when an unrelated original is removed.
           // Its id must never enter the persistent index.
           const chosen=stored.get(n);
           const keep=action!=='cover'&&chosen?.raw&&mem.some(x=>x.id===chosen.id);
           next={rows:rows.concat(mem),cover:keep?chosen.id:head.cover}
         };
         if(action==='add'){
           if(rows.length+mem.length>=limit){refresh();result='full';return}
           store.add(row,photoKey(n,row.id));
           rows.push(lightRow(n,row,row.id));if(!head.cover)head.cover=row.id
         }else{
           const at=rows.findIndex(x=>x.id===row.id);
           if(at<0){refresh();result='conflict';return}
           if(action==='remove'){
             // Removing a V14 reference must never erase a newer V14 numeric record.
             if(row.id!=='legacy')store.delete(photoKey(n,row.id));
             rows.splice(at,1);
             if(head.cover===row.id)head.cover=rows[0]?.id||null
           }else head.cover=row.id
         }
         store.put({version:1,rows,cover:head.cover},meta(n));refresh()
       })
     }catch{if(tx){try{tx.abort()}catch{}}finish(false)}
   })
 }
 function tick(dt){
   const n=chapter();
   if(now!==n){
     now=n;tickLabel();
     if(!api.visiting()&&!api.hidden()){
       seen.add(n);if(travel>7.99)invite()
     }
   }
   if(dt>0&&!api.visiting()){
     const past=travel;travel+=dt;
     if(past<2.8&&travel>=2.8&&!api.hidden())invite();
     if(!stamp&&travel>=110&&!pending){
       stamp=true;lastPrint=null;put('lap',true);completion=true;invite()
     }
   }
 }
 function reset(){
   folio.classList.remove('inviting');completion=false;
   clearTimeout(timer);now=-1;tick(0);
   if(!back.hidden)folio.classList.remove('inviting')
 }
 const blob=(c,fmt='image/png',q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('encode')),fmt,q));
 const asImage=async b=>{
    const img=new Image(),u=URL.createObjectURL(b);
    try{img.src=u;await img.decode();return img}finally{URL.revokeObjectURL(u)}
 };
 function captured(canvas,place,moment){
   const n=chapter(),status=Re('registered'),btn=Re('replace'),link=Re('collection');
   const job={n,place,moment};showing=job;link.disabled=true;btn.hidden=true;btn.disabled=false;btn.classList.remove('confirm');
   status.textContent='正在收录…';link.hidden=false;link.textContent='查看手帖';
   Re('photoClose').textContent=api.visiting()?'继续取景':'返回旅程';
   const th=document.createElement('canvas'),scale=400/Math.max(canvas.width,canvas.height);
   th.width=Math.max(1,Math.round(canvas.width*scale));th.height=Math.max(1,Math.round(canvas.height*scale));
   th.getContext('2d').drawImage(canvas,0,0,th.width,th.height);
   const id=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
   const encoded=Promise.all([blob(canvas),blob(th,'image/jpeg',.88).catch(()=>null)]).then(([raw,thumb])=>({id,index:n,place,moment,raw,thumb})).catch(()=>null);
   const accept=async()=>{
     const row=await encoded;
     const result=row?await alter(n,'add',row):'error';
     if(showing!==job)return;
     link.disabled=false;btn.hidden=true;btn.onclick=null;Re('photoClose').textContent=api.visiting()?'继续取景':'返回旅程';
     job.full=result==='full';
     if(job.full){
       status.textContent='本段已满 5 张，当前未收录';
       link.textContent='管理本段';btn.textContent='收录此张';
       btn.onclick=()=>{if(!job.full||link.disabled||showing!==job)return;job.full=false;job.warned=false;btn.hidden=true;link.disabled=true;status.textContent='正在收录…';enqueue(accept)};
     }else{
       link.textContent='查看手帖';
       status.textContent=result==='ok'?locations[n][0]+' · 已收录 '+list(n).length+'/5':result==='temp'?'仅本次保留，请另存':result==='conflict'?'相册已变化，未收录，请另存':'未能收录，请另存'
     }
   };
   enqueue(accept)
 }
 // Keep a single contact sheet in memory only while the book is open.
 // Edits repaint the blank margin, never re-decode the six raw PNGs.
 const letter=Re('letter'),erase=Re('eraseLetter'),counter=Re('letterCount');
 let stock=null,revision=0,timerPrint=0,composing=false;
 const segments=globalThis.Intl?.Segmenter?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
 function updateLetter(){
   const raw=letter.value.replace(/[\r\n\u2028\u2029]/g,'');
   const chars=segments?Array.from(segments.segment(raw),x=>x.segment):Array.from(raw);
   if(!composing&&(chars.length>28||letter.value!==raw))letter.value=chars.slice(0,28).join('');
   erase.hidden=letter.value.length===0;
   counter.textContent=Math.min(28,chars.length)+'/28';counter.hidden=!erase.hidden;
   revise(165)
 }
 letter.addEventListener('compositionstart',()=>{composing=true;invalidate()});
 letter.addEventListener('compositionend',()=>{composing=false;updateLetter()});
 letter.oninput=updateLetter;
 letter.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)letter.blur()};
 erase.onclick=()=>{letter.value='';composing=false;updateLetter()};
 function invalidate(){
   ++revision;clearTimeout(timerPrint);
   const u=urls.get('poster');if(u){URL.revokeObjectURL(u);urls.delete('poster')}
   api.deliver(poster,null);poster.removeAttribute('href');poster.setAttribute('aria-disabled','true');
   poster.textContent='生成海报中…'
 }
 // Retain only the last completed PNG in this tab. Do not retain decoded
 // photos, a full-size canvas or an object URL after closing the journal.
 let printKey=null;
 function signature(covers){
   // New captures have immutable, per-section IDs. Legacy numeric slots
   // can be overwritten by older versions, so don't cache those or failures.
   if(blocked.size||covers.size!==count())return null;
   const signature=[];
   for(const i of locations.keys()){
     const row=covers.get(i);
     if(row?.id==='legacy')return null;
     signature.push(row?[row.id,row.moment,row.raw.size,row.raw.type]:null)
   }
   return JSON.stringify([stamp,count(),signature])
 }
 function linkPoster(data){
   const u=URL.createObjectURL(data);urls.set('poster',u);
   poster.href=u;poster.textContent='保存旅行海报';poster.removeAttribute('aria-disabled');
   api.deliver(poster,data,s=>Re('kept').textContent=s)
 }
 function revise(delay=0){
   invalidate();
   if(composing)return;
   const i=revision,j=serial,tag=letter.value.trim();
   const cached=lastPrint&&lastPrint.key===printKey?lastPrint:null;
   if(cached?.tag===tag){linkPoster(cached.data);return}
   if(!stock&&!cached)return;
   const current=()=>shelf.open&&i===revision&&j===serial&&tag===letter.value.trim();
   timerPrint=setTimeout(async()=>{
     if(!current())return;
     try{
       // The first edit after a cache hit needs only the finished print.
       // Further edits use its canvas until this opening ends.
       if(!stock){
         const image=await asImage(cached.data);
         if(!current())return;
         stock=printCanvas();
         stock.getContext('2d').drawImage(image,0,0)
       }
       const c=stock.getContext('2d');
       c.fillStyle='#fff9ea';c.fillRect(61,1209,1070,99);
       c.save();c.textAlign='left';c.fillStyle='#153f52';c.font='30px sans-serif';
       c.fillText(tag||'寄自夏天的六张明信片',74,1272,1032);c.restore();
       const data=await blob(stock);
       if(!current())return;
       if(printKey)lastPrint={key:printKey,tag,data};
       linkPoster(data)
     }catch{
       if(!current())return;
       lastPrint=null;
       if(!stock)display();
       else poster.textContent='海报生成失败'
     }
   },delay)
 }

 function release(){
   serial++;invalidate();stock=null;printKey=null;composing=false;
   for(const u of urls.values())URL.revokeObjectURL(u);
   urls.clear();poster.removeAttribute('href');poster.setAttribute('aria-disabled','true')
 }
 function printCanvas(){
   const page=document.createElement('canvas');page.width=1800;page.height=1336;
   page.getContext('2d',{alpha:false});return page
 }
 async function posterImage(ver,covers){
   const key=signature(covers);
   if(lastPrint&&lastPrint.key===key){printKey=key;revise();return}
   lastPrint=null;
   let complete=true;
   poster.textContent='生成海报中…';
   const page=printCanvas(),c=page.getContext('2d');c.fillStyle='#fff9ea';c.fillRect(0,0,1800,1336);
   const ink='#153f52',red='#b14d3a';
   const txt=(s,x,y,size,color=ink,family='sans-serif')=>{c.font=size+'px '+family;c.fillStyle=color;c.fillText(s,x,y)};
   for(let x=-25;x<1800;x+=68){
     c.fillStyle=(x+25)%136===0?ink:red;c.beginPath();c.moveTo(x,18);c.lineTo(x+14,0);c.lineTo(x+55,0);c.lineTo(x+41,18);c.fill()
   }
   txt('SUMMER  RAIL     /     THE  ISLAND  LINE',74,88,23,red,'Georgia,serif');
   txt('夏日环岛手帖',72,171,63);txt('The Island Line',516,168,44,ink,'Georgia,serif');
   if(stamp){
     // A postmark, not a timer. Its ink is laid over the margin only.
     c.save();c.translate(1316,121);c.rotate(-.142);c.globalAlpha=.88;
     c.lineCap='round';c.strokeStyle=red;c.fillStyle=red;c.textAlign='center';
     for(const [r,w] of [[87,3.7],[79,1.8]]){
       c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=w;c.stroke()
     }
     c.font='600 27px sans-serif';c.fillText('环岛一周',0,26);
     c.font='14px Georgia,serif';c.fillText('I S L A N D',0,57);
     c.fill(new Path2D('M-8 -8 Q-7 -25 -25 -27 C-44 -30 -44 -45 -53 -53 C-25 -53 -12 -51 0 -36 C13 -51 28 -53 53 -53 C42 -40 46 -32 25 -27 Q7 -23 8 -8 Q-1 -13 -8 -8 Z'));
     c.lineWidth=2.6;
     for(const y of [-16,-8]){
       c.beginPath();c.moveTo(-54,y);for(let x=-54;x<54;x+=27)c.bezierCurveTo(x+8,y-7,x+19,y+7,x+27,y);c.stroke()
     }
     for(let j=-1;j<=1;j++){
       c.beginPath();c.moveTo(-192,j*16);c.bezierCurveTo(-168,14+j*16,-147,-16+j*16,-126,j*16);c.quadraticCurveTo(-112,8+16*j,-98,j*16);c.stroke()
     }
     c.restore()
   }
   c.textAlign='right';txt(stamp?'海岛线  ·  纪念邮戳':'向着更远的地方',1723,112,30,red);

   txt(count()+'   /   6     POSTCARDS',1723,164,24,ink,'Georgia,serif');c.textAlign='left';
   for(const [i,[title,t,cam,d]] of locations.entries()){
     const x=74+i%3*562,y=236+Math.floor(i/3)*477,w=528,h=349,row=covers.get(i);
     c.fillStyle=['#d8eae3','#f7e7cf','#e3e7f1'][i%3];c.fillRect(x,y,w,h);
     let img;
     if(row){
       try{img=await asImage(row.raw)}catch{complete=false;if(ver===serial)Re('kept').textContent='封面读取失败，请更换照片'}
       if(ver!==serial)return
     }
     if(img){
       const s=Math.min(w/img.width,h/img.height),iw=img.width*s,ih=img.height*s;
       c.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih)
     }else{
       c.save();c.translate(x+118,y+85);c.scale(2.92,2.92);c.strokeStyle='#567c87';c.stroke(new Path2D(d));c.restore()
     }
     txt(two(i+1),x,y+h+48,30,red,'Georgia,serif');txt(title,x+62,y+h+48,31);
     c.textAlign='right';txt(row?row.moment.split('/').at(-1).trim():'再会',x+w,y+h+48,23,ink,'Georgia,serif');c.textAlign='left'
   }
   c.strokeStyle='#92a8a9';c.setLineDash([8,10]);c.beginPath();c.moveTo(74,1193);c.lineTo(1725,1193);c.stroke();
   c.textAlign='right';txt('THE  ISLAND  LINE    •    01  —  06',1725,1272,23,red,'Georgia,serif');
   if(ver===serial&&shelf.open){stock=page;printKey=complete?key:null;revise(0)}
 }
 function refreshSelection(item){
   const i=gallery.n,rows=list(i),row=rows.find(r=>r.id===item);
   if(!row)return;
   const pic=gallery.loaded.get(item),url=gallery.full.get(item);
   gallery.id=item;
   drop.classList.remove('confirm');drop.textContent='移除';
   drop.disabled=gallery.busy;
   pick.disabled=gallery.busy||!pic||stored.get(i)?.id===item;
   pick.textContent=stored.get(i)?.id===item?'当前封面':'设为封面';
   inspect.hidden=gallery.manage;inspect.disabled=!pic||gallery.busy;
   Re('caption').textContent=(row.raw?'本次 · ':'')+(row.place.split(' · ').at(-1));
   Re('savedTime').textContent=row.moment.replace(/\s+/g,' ');
   const damaged=Re('damaged');
   selection.hidden=damaged.hidden=true;
   selection.removeAttribute('src');
   if(url){
     selection.hidden=false;
     selection.onerror=()=>{
       if(!gallery||gallery.id!==item||selection.src!==url)return;
       selection.hidden=true;damaged.hidden=false;pick.disabled=inspect.disabled=true
     };
     selection.src=url
   }else damaged.hidden=false;
   for(const b of proofs.children)b.setAttribute('aria-pressed',String(b.dataset.id===item));
   message.textContent=row.raw?'此照片仅本次保留，请另存。':gallery.manage?'移除一张后，返回预览收录刚拍的照片。':''
 }
 function recycle(){
   if(!gallery)return;
   selection.removeAttribute('src');selection.onerror=null;
   for(const u of gallery.links)URL.revokeObjectURL(u);
   gallery.links=[];gallery.loaded.clear();gallery.full.clear();proofs.replaceChildren()
 }
 async function renderRoll(){
   const state=gallery,n=state.n,rows=list(n);
   const gen=++state.generation;
   recycle();
   if(!rows.length){roll.close();return}
   Re('sectionNumber').textContent='ROLL   '+two(n+1)+'     /     '+rows.length+' 张 · 上限 5 张';
   Re('sectionTitle').textContent=locations[n][0];
   drop.disabled=pick.disabled=inspect.disabled=true;
   message.textContent='载入中…';
   const items=await Promise.all(rows.map(fetchRow));
   if(gallery!==state||state.generation!==gen||!roll.open)return;
   const make=b=>{const u=URL.createObjectURL(b);state.links.push(u);return u};
   for(const [j,row] of rows.entries()){
     const b=document.createElement('button'),file=items[j],cover=stored.get(n)?.id===row.id;
     b.dataset.id=row.id;b.setAttribute('aria-label','照片 '+(j+1)+(cover?' · 封面':''));
     if(file){
       state.loaded.set(row.id,file);
       state.full.set(row.id,make(file.raw));
       const img=new Image();img.alt='';img.src=make(file.thumb||file.raw);
       img.onerror=()=>{img.onerror=null;img.src=state.full.get(row.id)||''};
       b.append(img)
     }else b.textContent='损坏';
     if(cover){const mark=document.createElement('b');mark.textContent='封面';b.append(mark)}
     b.onclick=()=>{if(!state.busy)refreshSelection(row.id)};
     proofs.append(b)
   }
   refreshSelection(rows.some(r=>r.id===state.id)?state.id:stored.get(n)?.id)
 }
 function showRoll(n,manage=false){
   if(!list(n).length||roll.open)return;
   gallery={n,manage,id:stored.get(n).id,busy:false,generation:0,links:[],loaded:new Map(),full:new Map()};
   roll.showModal();renderRoll()
 }
 Re('rollClose').onclick=()=>roll.close();
 roll.onclose=()=>{
   if(roll.open)return;
   recycle();gallery=null;afterManage()
 };
 function afterManage(){
   if(showing?.full&&Re('album').open){
     const space=list(showing.n).length<limit;
     Re('replace').hidden=!space;
     Re('registered').textContent=space?'已腾出位置，当前未收录':'本段已满 5 张，当前未收录';
     Re('collection').textContent=space?'查看手帖':'管理本段'
   }
 };
 async function edit(action){
   const state=gallery,row=state&&list(state.n).find(r=>r.id===state.id);
   if(!row||state.busy)return;
   if(action==='remove'&&!drop.classList.contains('confirm')){
     drop.classList.add('confirm');drop.textContent='确认移除';
     message.textContent=row.id==='legacy'?'只从此相册移除，不删除旧版原照。':'只移除选中照片，不能撤销。';return
   }
   state.busy=true;drop.disabled=pick.disabled=inspect.disabled=true;
   const result=await enqueue(()=>alter(state.n,action,row));
   if(gallery!==state||!roll.open)return;
   state.busy=false;
   await renderRoll();
   if(gallery!==state||!roll.open)return;
   message.textContent=result==='ok'?(action==='remove'?'已移除这张照片':'海报封面已更新'):result==='temp'?'仅在本次使用此封面':result==='conflict'?'此相册已变更，请重新选择':'更新失败，原照片已保留'
 }
 drop.onclick=()=>edit('remove');pick.onclick=()=>edit('cover');
 inspect.onclick=async()=>{
   const state=gallery,row=state?.loaded.get(state.id);
   if(!row||state.busy||state.manage)return;
   try{
     const image=await asImage(row.raw);
     if(state===gallery&&state.id===row.id&&roll.open&&!state.busy)api.open(image,row)
   }catch{message.textContent='无法读取原图'}
 };
 function display(){
   release();note();const top=steps.scrollTop;steps.replaceChildren();const ver=serial;
   const covers=new Map(),loads=[];
   for(const [i,[title,t,cam,d]] of locations.entries()){
     const tile=document.createElement('article'),row=stored.get(i),n=chapter();
     tile.className='tile'+(n===i?' now':'');tile.dataset.stop=i;
     const state=row?list(i).length+' 张':n===i?'此刻':i===(n+1)%6?'下一站':seen.has(i)||i<n?'已路过':'沿线';
     const visit=()=>{shelf.close();api.go(t,cam);reset()};
     tile.innerHTML='<button class="shot"><span class="picture"><svg viewBox="0 0 100 64" aria-hidden="true"><path d="'+d+'"/></svg></span><span class="tag"><span><em>'+two(i+1)+'</em>'+title+'</span><small>'+state+'</small></span></button><button class="visit">回访　↗</button>';
     tile.querySelector('.visit').onclick=visit;
     const shot=tile.querySelector('.shot');shot.onclick=row?()=>showRoll(i):visit;
     if(row)loads.push(fetchRow(row).then(file=>{
       if(ver!==serial||!shelf.open)return;
       const missing=()=>{tile.querySelector('small').textContent='待修复'};
       if(!file)return missing();
       covers.set(i,file);
       const img=new Image();urls.set(i,URL.createObjectURL(file.thumb||file.raw));img.src=urls.get(i);img.alt=title;
       img.onerror=()=>{if(ver===serial)missing()};
       tile.querySelector('.picture').replaceChildren(img)
     }));
     steps.append(tile)
   }
   steps.scrollTop=top;
   if(!pending)Promise.all(loads).then(()=>{if(ver===serial&&shelf.open)return posterImage(ver,covers)}).catch(()=>{if(ver===serial)poster.textContent='海报生成失败'})
 }
 function open(){
    if(shelf.open)return;
    api.before();folio.classList.remove('inviting');completion=false;clearTimeout(timer);
    shelf.showModal();api.busy();display()
 }
 shelf.onclose=()=>{if(shelf.open)return;release();steps.replaceChildren();api.after()};
 shelf.onclick=e=>{if(e.target===shelf)shelf.close()};
 Re('journalClose').onclick=()=>shelf.close();folio.onclick=open;
 back.onclick=()=>{api.resume();reset()};
 // Postcards borrow the book's own light index. Never persist a photo URL,
 // duplicate an original or substitute a different cover when a roll changes.
 const ref=row=>'shot:'+row.index+':'+row.id;
 async function letterPhotos(key,thumb=false){
   await ready;await ingest;
   const rows=locations.flatMap((entry,n)=>list(n));
   if(!key)return rows.map(row=>({key:ref(row),name:locations[row.index][0],moment:row.moment}));
   const row=rows.find(r=>ref(r)===key),file=await fetchRow(row);
   if(!file)return null;
   const decode=b=>/^image\/(png|jpeg|webp)$/i.test(b?.type)?asImage(b).catch(()=>null):null;
   const image=thumb&&file.thumb&&file.thumb!==file.raw?await decode(file.thumb):null;
   return {image:image||await decode(file.raw),volatile:!!row.raw}
 }
 return {letterPhotos,place:()=>locations[chapter()][0],open,tick,reset,captured,manage(){if(!showing?.full||list(showing.n).length<limit)return false;showRoll(showing.n,true);return true},canLeave(){
   if(!showing||!Re('collection').disabled||showing.warned)return true;
   showing.warned=true;Re('photoClose').textContent='确认关闭';
   Re('registered').textContent='仍在处理，关闭可能无法保留';return false
 },hide(){showing=null;Re('collection').disabled=false},get visible(){return shelf.open},get info(){return {slot:chapter(),count:count(),sizes:locations.map((_,i)=>list(i).length),volatile:hasTemp(),stamp,travel,sessionOnly,pending,visit:api.visiting()}}}
}
