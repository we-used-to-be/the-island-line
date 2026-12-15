// Island-only souvenir: a single small versioned record, no account, network,
// gallery slot or address. The illustration is redrawn on demand.
function railwayPost(api){
 const key='island-line:letter:v1'+(api.qa?':qa':'');
 const panel=Re('postOffice'),canvas=Re('postImage'),status=Re('postText'),save=Re('postSave');
 const pocket=Re('postPocket'),ok=Re('postOK'),picker=Re('postPicker'),choices=[...picker.querySelectorAll('button')];
 const editor=Re('postEditor'),input=Re('postNote'),counter=Re('postCount');
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
 // Bound both grapheme count and work for pasted combining-mark sequences.
 function caption(value){
   const line=typeof value==='string'?value.slice(0,512).replace(/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]/g,''):'';
   let string='',count=0;
   for(const part of segmenter?segmenter.segment(line):line){
     const unit=segmenter?part.segment:part;
     if(count===16||string.length+unit.length>192||/^[\ud800-\udfff]$/.test(unit))break;
     string+=unit;count++
   }
   return {string,count}
 }
 let note='',draft='',composing=false,debounce;
 const shot=id=>typeof id==='string'&&/^shot:[0-5]:[a-z0-9-]{1,96}$/.test(id);
 let volatileRef=null,missing=false,originalReady=false;
 let design=null,stage='empty',sessionOnly=false,boarded=false;
 try{
   const data=JSON.parse(localStorage.getItem(key));
   if(((data?.version===1&&Number.isInteger(data.design)&&data.design>=0&&data.design<3)||
      (data?.version===2&&shot(data.design)))&&
      ['picked','arrived','stamped'].includes(data.stage)){design=data.design;stage=data.stage;note=caption(data.note).string}
 }catch{sessionOnly=true}
 const updatePocket=()=>{pocket.hidden=design===null};
 function keep(next,id=design){
   design=id;stage=next;boarded=false;persist()
 }
 function persist(){
   if(volatileRef===design){sessionOnly=true;return updatePocket()}
   try{localStorage.setItem(key,JSON.stringify({version:shot(design)?2:1,design,stage,note}));sessionOnly=false}
   catch{sessionOnly=true}
   updatePocket()
 }
 let view,selected,confirming=false,url='',serial=0;
 function discard(){
   clearTimeout(debounce);serial++;api.deliver(save,null);
   if(url)URL.revokeObjectURL(url);
   url='';save.hidden=true;save.removeAttribute('href')
 }
 const say=text=>{status.textContent=text+(sessionOnly?' 当前仅本次有效。':'')};
 async function render(){
   const changing=selected!==design,shop=view==='shop',stamp=view==='station'&&stage==='arrived';
   const sealed=!changing&&stage==='stamped';
   discard();editor.hidden=true;picker.hidden=!shop&&!missing;ok.hidden=false;ok.disabled=true;
   Re('pickShot').hidden=!shop;canvas.hidden=true;originalReady=false;
   const request=serial,source=shot(selected),label=source?'手帖':choices[selected].textContent;
   for(const [i,item] of choices.entries())item.setAttribute('aria-pressed',String(i===3?source:selected===i));
   Re('postTitle').textContent=shop?'あおい書店':view==='station'?'森ノ浜站':'口袋里的明信片';
   if(source){
     say('正在读取手帖原照…');
     const data=await api.photos(selected);
     if(request!==serial||!panel.open)return;
     if(!data?.image){
       if(!changing){missing=true;picker.hidden=false}
       say('原照暂不可读，可能已移除。可重试或换回插画，保留原进度。');
       ok.disabled=false;ok.textContent='重试';return
     }
     if(data.volatile)volatileRef=selected;
     if(!changing)missing=false;
     paint(data.image)
   }else paint();
   function paint(photo){
     canvas.hidden=false;
     canvas.width=1800;canvas.height=1170;
     canvas.setAttribute('aria-label',label+(sealed?' · 已盖森ノ浜纪念戳':''));
     const ctx=canvas.getContext('2d');
     paintLetter(ctx,source?0:selected,sealed,photo);
     editor.hidden=false;
     input.value=changing&&!missing?draft:note;
     counter.textContent=caption(input.value).count+'/16';
     drawCaption(ctx,input.value,selected)
   }
   originalReady=true;ok.disabled=false;
   ok.textContent=changing&&missing?confirming?'确认换封面':'更换封面':stamp?'盖上纪念戳':changing?confirming?'确认换卡':design===null?'带上这张':'换一张':'继续旅程';
   const lines={picked:'从凪ノ浦站乘电车，在森ノ浜下车，找站牌下的红色邮筒。',arrived:'走到森ノ浜站的红色邮筒旁，盖一枚纪念邮戳。',stamped:'森ノ浜的邮戳盖好了。保存到本机，或在设置里随时回看。'};
   say(confirming&&missing?'仅更换不可用的封面，保留旅程和邮戳。':changing&&missing?'可换回插画，保留原进度。':confirming?'会替换旧卡、留言和邮戳，请先保存。选回原卡或关闭即可取消。':
     changing&&source?volatileRef===selected?'这张照片只在本次打开有效，请在离开前保存。':'卡面使用本机原照。请保留手帖中的照片，搭电车去森ノ浜盖戳。':
     changing?'挑一张，从凪ノ浦搭上电车，再去森ノ浜站盖戳。':
     stamp?'旅程到站。盖上森ノ浜的纪念邮戳，给自己留张明信片。':lines[stage]);
   if(sealed){ok.hidden=true;prepare(label)}
 }
 function prepare(label){
   const token=serial;
   canvas.toBlob(blob=>{
     if(!panel.open||token!==serial)return;
     if(!blob){say('生成图片失败，请重新打开明信片。');return}
     url=URL.createObjectURL(blob);save.href=url;save.download='The-Island-Line-'+label+'-森ノ浜.png';
     save.removeAttribute('aria-disabled');api.deliver(save,blob,say);save.hidden=false
   },'image/png')
 }
 function write(){
   if(composing||!panel.open||editor.hidden)return;
   const {string,count}=caption(input.value);
   if(input.value!==string)input.value=string;
   counter.textContent=count+'/16';
   if(selected!==design&&!missing)draft=string;
   else if(note!==string){
     note=string;persist();
     if(sessionOnly)say('留言仅本次有效，请在离开前保存明信片。')
   }
   drawCaption(canvas.getContext('2d'),string,selected);
   // Invalidate any older Blob immediately, even during a fast succession
   // of edits. Re-encode only the final sealed artwork after a short pause.
   if(selected===design&&stage==='stamped'){
     discard();save.hidden=false;save.setAttribute('aria-disabled','true');
     debounce=setTimeout(()=>prepare(shot(selected)?'手帖':choices[selected].textContent),180)
   }
 }
 input.oncompositionstart=()=>{composing=true};
 input.oncompositionend=()=>{composing=false;write()};
 input.oninput=e=>{if(!e.isComposing)write()};
 input.onkeydown=e=>{
   e.stopPropagation();
   if(e.key==='Enter'&&!composing&&!e.isComposing){e.preventDefault();input.blur()}
 };
 Re('postClear').onclick=()=>{composing=false;input.value='';write()};
 function show(place){
   if(panel.open||api.visiting())return;
   draft='';composing=false;missing=false;view=place;selected=design??0;confirming=false;ok.hidden=false;
   api.before();panel.showModal();api.busy();render()
 }
 updatePocket();
 Re('postOpen').onclick=()=>show('pocket');
 Re('postClose').onclick=()=>panel.close();
 panel.addEventListener('close',()=>{if(!panel.open){discard();canvas.width=canvas.height=1;api.after()}});
 function renderSheet(rows,page){
   const id=++pageVersion,first=page*6;
   shots.replaceChildren();
   Re('postExplain').textContent=rows.length?'照片仅在本机使用。删除原照后需换卡面。':'手帖里还没有可用的照片。先去小岛上拍一张吧。';
   Re('postPages').hidden=rows.length<=6;
   Re('postPage').textContent=page+1+' / '+Math.ceil(rows.length/6);
   Re('postPrev').disabled=page===0;
   Re('postNext').disabled=first+6>=rows.length;
   Re('postPrev').onclick=()=>renderSheet(rows,page-1);
   Re('postNext').onclick=()=>renderSheet(rows,page+1);
   for(const [idx,item] of rows.slice(first,first+6).entries()){
     const tile=document.createElement('button');
     tile.disabled=true;tile.textContent='读取中…';tile.title=item.moment;
     tile.setAttribute('aria-pressed',String(item.key===selected));shots.append(tile);
     api.photos(item.key,true).then(record=>{
       if(pageVersion!==id||!sheet.open)return;
       if(!record?.image){tile.textContent='照片不可读';return}
       const photo=record.image;
       photo.alt='';tile.replaceChildren(photo,item.name+' · '+(first+idx+1));
       tile.disabled=false;
       tile.onclick=()=>{
         selected=item.key;confirming=false;sheet.close();render()
       }
     })
   }
 }
 let pageVersion=0;
 const sheet=Re('postPhotos'),shots=Re('postShots');
 Re('postPhotoClose').onclick=()=>sheet.close();
 sheet.onclose=()=>{
   if(sheet.open)return;
   pageVersion++;shots.replaceChildren();
   Re('postPrev').onclick=Re('postNext').onclick=null
 };
 Re('pickShot').onclick=async()=>{
   const id=++pageVersion;
   shots.replaceChildren();Re('postPages').hidden=true;Re('postExplain').textContent='正在读取本机手帖…';
   sheet.showModal();
   const rows=await api.photos();
   if(sheet.open&&id===pageVersion)renderSheet(rows,Math.max(0,Math.floor(rows.findIndex(r=>r.key===selected)/6)))
 };
 for(const [i,item] of choices.slice(0,3).entries())item.onclick=()=>{selected=i;confirming=false;ok.hidden=false;render()};
 ok.onclick=()=>{
   if(!originalReady){render();return}
   if(missing&&design!==selected){
     if(!confirming){confirming=true;render();return}
     keep(stage,selected);missing=false;confirming=false;render();return
   }
   if(view==='station'&&stage==='arrived'){
     keep('stamped');render();
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
       canvas.animate([{transform:'scale(1.025)'},{transform:'scale(.98)'},{transform:'none'}],{duration:385,easing:'ease-out'});
     return
   }
   if(view==='shop'&&design!==selected){
     if(design!==null&&!confirming){confirming=true;render();return}
     note=draft;keep('picked',selected);panel.close();api.toast(sessionOnly?'已收好 · 当前仅本次有效':'已收好 · 从凪ノ浦搭电车去森ノ浜');return
   }
   panel.close()
 };
 function prompt(s,z){
   if(api.visiting())return;
   if(hypot(s-315,z-29.57)<2.16)return ['あおい書店',design===null?'挑明信片':'看明信片',()=>show('shop')];
   if(hypot(s-606.52,z-4.64)<2.18){
     if(stage==='empty')return ['到凪ノ浦书店挑张明信片'];
     return ['森ノ浜邮筒',stage==='arrived'?'盖邮戳':'看明信片',()=>show('station')]
   }
   if(s>300&&s<358&&z>=26.2){
     if(stage==='empty')return ['沿街到书店 · '+Math.ceil(hypot(s-315,z-29.57))+'m'];
     if(stage==='picked')return ['从斑马线返回凪ノ浦站乘电车']
   }
 }
 return {
   get open(){return panel.open},
   get state(){return {stage,design,aboard:boarded,volatile:sessionOnly}},
   prompt,
   hint(s,z){
     if(api.visiting())return;
     if(stage==='arrived'&&abs(s-610)<22&&z<11.3)
       return '红邮筒 · '+(s>606.52?'往车尾':'往车头')+' '+Math.ceil(hypot(s-606.52,z-4.64))+'m';
     if(stage!=='empty')return;
     if(s>318&&s<358&&z<19)return '凪ノ浦 · 过街去书店挑明信片'
   },
   transfer(id,aboard){
     if(api.visiting()||stage!=='picked')return;
     if(!aboard&&id==='B'&&boarded){keep('arrived');api.toast('到站了 · 去车尾方向的红邮筒盖戳')}
     boarded=aboard&&id==='A'
   }
 }
}

// The red postbox wraps the existing signpost and fits inside its collision box.
function postbox(scene){
 const b=new ArcBuilder(),red=0xd8533c,shade=0x823c32,ivory=0xffedbb;
 b.box(0,6.31,4.64,.643,.913,.47,red);
 b.box(0,6.79,4.64,.72,.079,.542,shade);
 b.box(0,6.851,4.64,.64,.06,.48,red);
 b.box(0,5.86,4.64,.674,.084,.49,shade);
 for(const dir of [-1,1]){
   const z=4.64+dir*.243;
   b.box(0,6.54,z,.428,.081,.026,0x263c48);
   b.box(0,6.61,z,.52,.048,.128,shade);
   b.box(0,6.31,z,.26,.038,.023,ivory);
   b.box(0,6.229,z,.26,.038,.023,ivory);
   b.box(0,6.15,z,.04,.176,.019,ivory)
 }
 bend(b.finish(scene,'Morinohama • post'),606.52)
}

// Three lithograph-style scenes; all measurements are in 1200 x 780 art units.
function paintLetter(c,id,stamped,photo){
 c.scale(1.5,1.5);
 const ink='#13485b',cream='#fff9e9',red='#bb432d';
 const palettes=[['#167eaa','#bdebd9','#219eae','#07536a','#ffdf6c'],['#bd6674','#ffca84','#b06769','#47365c','#fff2ae'],['#102e56','#447b99','#21506f','#0b2444','#f4eecc']];
 const [sky,glow,sea,shadow,sun]=palettes[id];
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const circ=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
 const fill=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d))};
 const line=(d,color,w=2)=>{c.lineWidth=w;c.strokeStyle=color;c.stroke(new Path2D(d))};
 const text=(t,x,y,font,color,align='left')=>{c.textAlign=align;c.fillStyle=color;c.font=font;c.fillText(t,x,y)};
 const skyWash=c.createLinearGradient(0,0,0,600);
 skyWash.addColorStop(0,sky);skyWash.addColorStop(.6,glow);skyWash.addColorStop(.61,sea);skyWash.addColorStop(1,shadow);
 box(0,0,1200,780,cream);
 c.save();c.beginPath();c.rect(27,27,1146,560);c.clip();
 box(27,27,1146,560,skyWash);
 if(id===2){
   for(let n=0;n<190;n++)circ(34+(n*1619)%1138,29+(n*n*11+n*43)%296,.65+n%4*.47,'#fffaddbe');
   // The train's final constellation, drawn with individual points of light.
   const stars=[[334,178],[389,151],[503,147],[582,180],[653,175],[682,142],[675,191],[708,224],[649,213],[564,241],[455,252],[370,235],[316,204],[334,178]];
   line('M'+stars.join('L'),'#ffe9a0ab',2);
   for(const [x,y] of stars){circ(x,y,11,'#fff1b028');circ(x,y,4,'#ffeea8')}
   circ(368,193,4,cream);circ(433,117,5,cream);circ(396,95,3,cream);circ(456,76,4,cream)
 }else{
   for(const [x,y,r] of [[95,235,82],[161,228,115],[238,258,59],[291,284,43],[527,309,24],[580,303,33],[637,321,15],[885,289,76],[969,219,118],[1090,226,178],[1170,151,107]]){
     circ(x,y,r,'#fff4d7');box(x-r,y,2*r,362-y,'#fff4d7')
   }
   for(const x of [377,454,487])line('M'+x+' '+(119+x%42)+' q15 -5 24 5 q7 -13 21 -12',shadow,3)
 }
 const sunX=[700,438,918][id];
 circ(sunX,[189,282,136][id],id===2?42:68,sun);
 fill('M10 377 L10 307 Q108 258 167 311 Q254 270 380 362 L595 364 Q689 305 768 344 Q868 307 914 325 Q1049 222 1190 248 V383Z',shadow+'a1');
 box(27,374,1146,4,glow);
 for(let i=0;i<150;i++){
   const y=385+(i*109%183),x=i*337%1166;
   box(x,y,8+i*37%63,1+i%3,id===2?'#88b9bf55':'#fffad174');
   if(i<62)box(sunX+sin(i*18)*(34+i*.82)-22,385+i*3,17+i*39%59,2.8,sun+'ac')
 }
 if(id===1){
   // A lighthouse and the pilot boat under the setting sun.
   fill('M652 410 Q738 351 772 361 L875 337 Q978 383 1179 299 V433Z',shadow);
   fill('M785 358 L804 214 H843 L865 357 Z',cream);
   fill('M793 302 L801 259 H849 L856 304 Z M795 206 L824 180 L852 206Z',red);
   box(791,205,67,12,shadow);box(802,216,43,22,sun);box(785,237,78,9,shadow);
   line('M825 196V152M800 206V244M848 206V244',shadow,5);
   fill('M836 216 L1175 147 V210 L836 230Z','#ffe79161');
   fill('M226 447 H369 L352 470 H259Z',cream);box(273,426,64,21,cream);
   line('M287 407V437H329',shadow,7);line('M248 476H371',sun,3)
 }else{
   fill('M738 408 Q782 368 840 360 L922 364 L1001 322 L1175 343 V422Z',shadow);
   for(const x of [842,904,968,1042,1100]){
     const y=x>935?331:356;
     box(x,y,49,32,cream);fill('M'+(x-7)+' '+y+'l32 -22l32 22Z',id===2?shadow:red);
     for(const j of [7,28])box(x+j,y+8,12,16,id===2?sun:shadow)
   }
 }
 // A narrow viaduct, with space behind its arches for the setting light.
 c.save();c.translate(-31,id===1?565:493);c.rotate(id===1?-.03:.034);
 for(let i=0;i<9;i++){
   const x=170*i;
   box(x,5,23,143,shadow);
   line('M'+(x+11)+' 71 q0 -62 61 -62 h48 q61 0 61 62',shadow,16)
 }
 box(0,0,1250,22,shadow);box(0,-5,1260,5,cream);
 c.translate(id===1?595:127,-109);
 for(let j=0;j<3;j++){
   const x=j*177;
   box(x+9,93,145,11,shadow);box(x+4,0,164,12,shadow);
   box(x,10,171,83,id===2?'#9cc7c4':'#fff1c3');
   box(x,72,171,19,id===1?'#427c78':'#ce5537');
   for(let k=0;k<6;k++)box(x+6+k*27,21,21,39,id===2?'#ffe397':'#245067');
   box(x+4,65,164,4,shadow);
   for(const k of [24,140])circ(x+k,94,10,shadow);
   if(j===1)line('M225 0 l30 -22 l31 22 M210 -23 h90',shadow,4)
 }
 circ(525,63,6,sun);
 c.restore();c.restore();
 if(photo){
   // Keep the full photo, including phone portraits. Narrow images sit in
   // a taped print over the railway scene instead of losing their horizon.
   const fit=min(1124/photo.width,534/photo.height);
   const w=photo.width*fit,h=photo.height*fit,x=w<620?810-w/2:600-w/2,y=307-h/2;
   c.save();c.shadowBlur=16;c.shadowOffsetY=5;c.shadowColor='#102c455c';
   box(x-8,y-8,w+16,h+16,cream);c.restore();
   c.imageSmoothingQuality='high';c.drawImage(photo,x,y,w,h);
   if(w<900){
     c.save();c.translate(x+w/2,y);c.rotate(-.051);
     box(-68,-12,136,26,'#fff1bcbb');c.restore()
   }
 }
 text('The Island Line',45,674,'italic 54px Georgia,serif',ink);
 text('N A G I N O U R A     /     M O R I N O H A M A',49,729,'17px Georgia,serif',ink);

 text(photo?'あおい書店  ·  手帖留影':'あおい書店  ·  海岛纪念明信片      0'+(id+1),465,723,'19px sans-serif','#596f70');
 c.save();c.translate(1028,617);c.rotate(-.15);
 if(stamped){
   c.globalAlpha=.94;circ(0,0,118,cream);
   for(const radius of [115,107])line('M'+(-radius)+' 0a'+radius+' '+radius+' 0 1 0 '+(2*radius)+' 0a'+radius+' '+radius+' 0 1 0 '+(-2*radius)+' 0',red,radius===115?5:2);
   text('森ノ浜',0,-40,'bold 32px "Songti SC",serif',red,'center');
   text('MORINOHAMA',0,52,'bold 18px Georgia,serif',red,'center');
   text('ISLAND  POST',0,76,'13px Georgia,serif',red,'center');
   line('M-99 -24 H99 M-99 29 H99 M-77 13 L-46 -10 L-22 10 L8 -17 L57 13 M-77 17 Q-51 11 -27 17 T22 17 T72 17',red,4);
   circ(51,-6,10,red)
 }else{
   c.setLineDash([6,6]);c.lineWidth=2;c.strokeStyle='#8f9c94';c.strokeRect(-67,-18,134,117);
   text('纪念戳',0,50,'22px serif','#687f7e','center')
 }
 c.restore()
}

// Captions share the lower margin with the stamp. Repaint just that strip;
// never reload a photograph or redraw the rest of the card while typing.
function drawCaption(c,note,design){
 const original=typeof design==='string'?'这一刻，留在海岛。':
   ['海风带来了第一班电车。','太阳下山了，海还亮着。','今晚，鲸鱼游到了天上。'][design];
 c.save();c.setTransform(1.5,0,0,1.5,0,0);
 c.beginPath();c.rect(451,605,450,92);c.clip();
 c.fillStyle='#fff9e9';c.fillRect(450,604,452,94);
 c.fillStyle='#13485b';c.font='27px "Songti SC",serif';c.textAlign='left';
 c.fillText(note.trim()||original,465,667,423);c.restore()
}
