// Small articulated characters. Each joint batches its curves into one smooth mesh.
const pawShadow=(()=>{
 const c=document.createElement('canvas');c.width=c.height=64;
 const g=c.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32);
 grad.addColorStop(0,'#fff');grad.addColorStop(.52,'#ffffffa6');grad.addColorStop(1,'#ffffff00');
 g.fillStyle=grad;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)
})();
const chalk=['喫茶  凪','潮風堂','あおい書店','港  BAKERY'].map((name,j)=>{
 const m=Sh(g=>{
  g.fillStyle=['#186859','#983c2d','#115376','#634a3b'][j];
  g.fillRect(0,0,512,128);g.strokeStyle=g.fillStyle='#fff0b7';g.lineWidth=5;g.strokeRect(8,8,496,112);
  g.font='bold 66px sans-serif';g.textAlign='center';g.fillText(name,256,88)
 });m.side=ge;return m
});
const deco=_l(51114);
function house(b,x,y,z,w,H,c,s){
 const d=w*.82,front=z+d/2,rear=z-d/2,planned=max(2,Math.round(H/2.87));
 // Near the stop the seafront is a row of low shopfronts, with two-storey houses on the quay.
 const floors=z<0&&abs(s-340)<33?min(planned,z< -18?2:1):planned,h=floors*2.68+.44;
 const wall=pick([0xffead1,0xffdfa1,0xe1f3e9,0xfff6eb,0xe6b988]),trim=pick([0x266866,0xb35038,0x3a768e]),wood=0x75483a,stone=0xe5d8bd;
 const kit=(deco()*4)|0,roof=kit===0?0x3e575f:c;
 const aoi=s===315&&z>0&&kit===2,shop=z>0?arcadeTypes[s]:undefined;
 b.box(x,y+h/2,z,w,h,d,wall);
 b.box(x,y+.47,z,w+.15,.94,d+.14,0x85796a);
 b.box(x,y+h-.31,z,w+.23,.21,d+.25,wood);
 b.box(x,y+h+1.67,z,w+.91,.23,.36,0x713c2c);
 for(const q of [-1,1]){
  const end=z+q*(d/2+.46),a=x+q*w*.5;
  b.quad([x-w/2-.44,y+h,end],[x+w/2+.44,y+h,end],[x+w/2+.44,y+h+1.71,z],[x-w/2-.44,y+h+1.71,z],roof);
  b.box(x,y+h-.066,end,w+.89,.192,.22,roof);
  b.box(x,y+h-.218,end,w+.81,.146,.143,stone);
  b.box(a,y+h*.5,front,.18,h,.196,wood);
  b.quad([a,y+h,z-d/2],[a,y+h+1.71,z],[a,y+h,z+d/2],[a,y+h,z],wall);
  b.rod([a+.11*q,y+h-.15,end],[a+.11*q,y+h+1.65,z],.095,wood,5);
  b.rod([a+.11*q,y+h-.15,z-(end-z)],[a+.11*q,y+h+1.65,z],.095,wood,5);
  for(let j=-5;j<=5;j++){
   const v=x+j*w*.10;
   b.rod([v,y+h+.01,end],[v,y+h+1.733,z],.046,roof,5,.042,false);
   if(q>0)b.box(v,y+h-.26,front+.23,.095,.154,.464,wood);
  }
  for(let k=0;k<planned;k++){
   // Preserve the original seeded palette of every subsequent building.
   if(k>=floors){
    for(let j=0;j<3;j++)if(deco()>=.44)deco();
    deco();deco();continue
   }
   const yy=y+k*2.68+1.67;
   for(let j=-1;j<=1;j++){
    if(j===0&&k===0&&q>0)continue;
    const xx=x+j*w*.311,t=z+q*d/2;
    const win=glowWindows[deco()<.44?3:Math.floor(deco()*3)];
    if((aoi||shop!==undefined)&&q>0&&k===0)continue; // Always consume the seeded window choice first.
    b.box(xx,yy,t+.055*q,1.57,1.65,.127,wood);
    b.box(xx,yy,t+.119*q,1.36,1.43,.025,0xffffff,win);
    b.box(xx,yy,t+.144*q,.081,1.42,.043,stone);
    b.box(xx,yy+.322,t+.149*q,1.46,.065,.049,stone);
    if(q>0){
      if(k!==1||j!==0)b.box(xx,yy-.837,t+.214,1.86,.129,.43,stone);
      if(k>0&&kit===0)for(const side of [-1,1])b.box(xx+side*.886,yy,t+.117,.224,1.6,.162,trim);
      if(k>0&&j===1)for(const r of [-.5,0,.5]){
       b.box(xx+r,yy-.676,t+.25,.45,.21,.27,0xb35538);
       blob(b,xx+r,yy-.493,t+.25,.29,.19,.24,0x449459,5)
      }
    }
   }
   for(const r of [-1,1]){
     const zz=z+d*.234*r;
     b.box(a,yy,zz,.18,1.51,1.36,wood);
     b.box(a+.098*q,yy,zz,.034,1.26,1.13,0xffffff,glowWindows[deco()<.58?3:1]);
     b.box(a+.127*q,yy,zz,.047,1.29,.071,stone)
   }
  }
 }
 b.box(x-w*.23,y+h+1,z+.67,.74,2.13,.81,0xf2dabe);
 b.box(x-w*.23,y+h+2.1,z+.67,.849,.155,.88,wood);
 b.box(x,y+1.42,front+.11,1.42,2.84,.22,wood);
 if(aoi)aoiWindow(b,x,y,front,w);
 else b.box(x,y+1.92,front+.227,1.14,1.41,.057,0xffffff,glowWindows[1]);
 b.box(x,y+1.92,front+.268,.064,1.45,.052,wood);b.box(x,y+1.23,front+.26,1.18,.119,.075,wood);
 b.box(x,y+.323,front+.541,2.35,.663,1.15,0xb4a287);b.box(x,y+.22,front+1.13,2.73,.464,.51,stone);
 if(kit<3){
  for(let l=0;l<13;l++){
   const k=x+(l-6)*.31,shade=l%2?(arcadeColors[shop]??trim):0xfff7e2;
   b.quad([k-.155,y+3.15,front],[k+.155,y+3.15,front],[k+.155,y+2.696,front+1.39],[k-.155,y+2.696,front+1.39],shade);
   b.box(k,y+2.61,front+1.39,.31,.2,.05,shade)
  }
 }else b.box(x,y+2.823,front+.642,w*.83,.18,1.59,trim);
 if(floors>=3&&kit!==2){
  b.box(x,y+3.16,front+.625,w*.87,.182,1.45,wood);
  b.box(x,y+4.04,front+1.31,w*.875,.087,.084,wood);
  for(let j=-8;j<=8;j++)b.box(x+w*j*.053,y+3.62,front+1.31,.051,.80,.058,0x474643)
 }
 b.box(x,y+3.56,front+.43,2.69,.72,.11,wood);
 if(shop!==undefined)shopWindow(b,x,y,front,w,shop);
 else b.quad([x-1.28,y+3.24,front+.511],[x+1.28,y+3.24,front+.511],[x+1.28,y+3.88,front+.511],[x-1.28,y+3.88,front+.511],0xffffff,chalk[kit]);
 for(const side of [-1,1]){
   const xx=x+side*1.27;
   b.rod([xx,y+2.48,front+.86],[xx,y+2.79,front+.86],.031,wood);
   b.rod([xx,y+2.09,front+.86],[xx,y+2.48,front+.86],.153,0xffdba3,7,.168,true,bulbs);
   if(z<0)lampSpecs.push([s+xx,y+2.25,front+1.04,1.59])
 }
 lightPool(s,z>0?rear-1.1:front+1.1,2.89)
}

// One station shop, modelled before the street's half-turn. Three shallow
// layers use a single small opaque atlas. No extra lighting or shared RNG.
function aoiWindow(b,x,y,front,w){
 const atlas=Sh(g=>{
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()};
   const wave=(x,y,r,c)=>{
     g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.moveTo(x-r,y);
     g.quadraticCurveTo(x-r/2,y-8,x,y);g.quadraticCurveTo(x+r/2,y+8,x+r,y);g.stroke()
   };
   // Interior and brass-lit transom.
   const pool=g.createRadialGradient(129,65,11,129,78,180);
   pool.addColorStop(0,'#ffedb3');pool.addColorStop(.57,'#ffb660');pool.addColorStop(1,'#9c5253');
   rect(0,0,256,256,pool);
   for(let k=0;k<8;k++)rect(k*38,0,2,256,'#a74b3b42');
   rect(0,0,256,13,'#39204477');rect(0,13,256,6,'#fff3bc');
   for(let i=0;i<3;i++)wave(128,41+8*i,37,'#fff6d8');
   // Two bookcases, different palettes. Padded texel gutters prevent edge bleed.
   const tints=['#26797e','#ecaa56','#d65337','#4d4763','#f7dec1','#a84640','#386385'];
   for(let r=0;r<2;r++){
     const top=256*r;
     rect(256,top,256,256,'#723a3c');
     for(let row=0;row<3;row++){
       const base=top+82+row*83;
       rect(256,base-80,256,79,'#ac5b41');
       rect(256,base-79,256,16,'#39204470');
       let i=0;
       for(let u=263;u<488;i++){
         const d=12+(i*23+row*5)%16,h=43+(row*9+i*13+r*11)%29;
         rect(u,base-h,d,h,tints[(i*5+r*8+row*3)%7]);
         rect(u,base-h,3,h,'#ffe9a959');rect(u+d-2,base-h,2,h,'#3d253959');
         rect(u+3,base-h+6,d-6,i%4?2:9,'#ffe4a7');
         rect(u+2,base-9,d-4,2,'#ffe4a7');u+=d+2
       }
       rect(256,base-1,256,4,'#f8ae6d')
     }
   }
   // A rack of souvenir prints: summer lighthouse and moonlit waves.
   rect(0,256,256,256,'#faf0cd');
   for(let j=0;j<2;j++){
     const u=j*128;
     rect(u+11,267,106,213,j?'#364569':'#6dc9c9');
     disk(u+81,317,21,j?'#ffe6b5':'#ff9a54');
     rect(u+11,397,106,83,j?'#19637d':'#27778a');
     if(!j){
       rect(41,338,23,65,'#fff8db');rect(41,354,23,15,'#b9402d');
       rect(37,330,31,10,'#964145');rect(44,315,17,15,'#ffeeba')
     }
     for(let i=0;i<4;i++)wave(u+64,419+i*13,48,'#ffefc1')
   }
 },512,512);
 atlas.transparent=false;atlas.depthWrite=true;atlas.side=ge;
 atlas.onBeforeCompile=shader=>{
   shader.uniforms.night=nightUniform;shader.uniforms.sunset=sunsetUniform;
   shader.fragmentShader='uniform float night,sunset;\n'+shader.fragmentShader.replace(
     '#include <map_fragment>',
     '#include <map_fragment>\n diffuseColor.rgb*=mix(vec3(.59,.64,.8),vec3(1.,.83,.68),min(1.,night+.79*sunset));'
   )
 };
 // Atlas rectangles in canvas pixels, projected onto real facets.
 function panel(cx,cy,cz,width,height,u,v,du,dv){
   const l=cx-width/2,r=cx+width/2,bottom=cy-height/2,top=cy+height/2;
   b.quad([l,bottom,cz],[r,bottom,cz],[r,top,cz],[l,top,cz],0xffffff,atlas);
   const uv=b.map.get(atlas).u;
   const x0=u/512,x1=(u+du)/512,y0=1-(v+dv)/512,y1=1-v/512;
   uv.splice(uv.length-8,8,x0,y0,x1,y0,x1,y1,x0,y1)
 }
 const trim=0x35456b,brass=0xd68f4d;
 for(const j of [-1,1]){
   const a=x+j*w*.311;
   b.box(a,y+1.67,front+.097,1.63,1.66,.176,trim);
   panel(a,y+1.67,front+.197,1.44,1.49,4,4,248,248);
   panel(a,y+1.47,front+.223,1.39,1.05,261,j===1?259:3,246,249);
   for(let k=0;k<4;k++)b.box(a,y+.945+k*.35,front+.261,1.52,.046,.124,0x8d5443);
   for(const side of [-1,1])b.box(a+side*.73,y+1.67,front+.244,.072,1.53,.136,trim);
   b.box(a,y+2.039,front+.238,1.47,.042,.108,brass);
   b.box(a,y+.833,front+.263,1.86,.136,.56,trim);
   for(let k=0;k<2;k++){
     const at=a+j*(.48-k*.326);
     b.box(at,y+1.09,front+.391,.308,.374,.064,trim);
     panel(at,y+1.09,front+.43,.293,.36,(j<0?k:1-k)*128+3,259,122,250)
   }
   b.box(a+j*.318,y+.946,front+.454,.678,.039,.03,brass);
   for(const h of [2.095,2.47])
     b.rod([x+j*1.27,y+h-.023,front+.86],[x+j*1.27,y+h+.023,front+.86],.176,trim,8);
 }
 panel(x,y+1.92,front+.258,1.14,1.41,4,4,248,248);
 for(const h of [1.34,1.64])b.box(x+.51,y+h,front+.313,.06,.052,.09,brass);
 b.box(x+.51,y+1.49,front+.356,.059,.35,.051,brass);
 b.box(x,y+2.56,front+.147,5.74,.09,.25,trim)
}

// Walkable high street. Four trades share a single opaque atlas and the
// existing batched harbor material pass, including their night lighting.
const arcadeTypes={
  265:1,275:0,285:1,295:2,305:3,
  375:2,385:1,395:3,405:0
};
const arcadeColors=[0x1f6456,0x92462a,0x50763e,0x275576];
const arcadeDisplay=Sh(g=>{
 const ink='#2c3c44',gold='#ffb445',paper='#fff2cd';
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const oval=(x,y,w,h,c,a=0)=>{
   g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fillStyle=c;g.fill()
 };
 function bloom(x,y,n){
   for(let i=0;i<6;i++)oval(x+7*cos(i*PI/3),y+7*sin(i*PI/3),5,5,['#ff9355','#ffeaa2','#ff6868'][n%3]);
   oval(x,y,5,5,'#b65026')
 }
 function print(text,y,size){
   g.fillStyle=paper;g.textAlign='center';g.font='bold '+size+'px sans-serif';g.fillText(text,128,y,231)
 }
 for(let kind=0;kind<4;kind++){
   const color='#'+arcadeColors[kind].toString(16);
   g.save();g.translate(kind*256,0);
   rect(0,0,256,640,color);
   print(['喫茶  凪','港  BAKERY','花屋  日和','潮風堂'][kind],563,42);
   print(['ROAST  &  BREW','BREAD  &  ROLLS','FRESH  BLOOMS','SEA  &  GIFTS'][kind],615,25);
   for(let side=0;side<2;side++){
     g.save();g.translate(0,256*side);
     const glow=g.createRadialGradient(126,47,7,126,65,207);
     glow.addColorStop(0,paper);glow.addColorStop(.45,'#ffc376');glow.addColorStop(1,'#743839');
     rect(0,0,256,256,glow);
     for(let i=0;i<=10;i++)rect(25*i,0,2,256,'#64332225');
     // Pendant and reflected light.
     rect(127,0,3,24,ink);oval(128,32,24,13,color);oval(128,38,22,6,'#fff9c6');
     for(let row=0;row<2;row++){
       const y=138+94*row;
       rect(0,y-72,256,72,'#6a342836');
       rect(0,y+2,256,8,'#743a31');rect(0,y,256,3,'#ffd388');
       for(let j=0;j<3;j++){
         const x=48+80*j,n=(side+row+j)%3;
         const tint=[ink,'#be473c','#228578'][n];
         if(kind===0){
           if(row===side){
             rect(x-24,y-56,48,56,tint);rect(x-24,y-51,48,4,paper);
             oval(x,y-25,10,14,'#ffcf76',.6);oval(x,y-25,2,10,ink,.6)
           }else{
             oval(x+23,y-21,13,14,paper);oval(x+23,y-21,8,9,'#c57a46');
             oval(x,y-6,33,6,tint);oval(x,y-25,24,19,paper);rect(x-24,y-34,48,11,paper);
             oval(x,y-33,23,5,'#703c2b');oval(x,y-33,13,3,'#ffddb7')
           }
         }else if(kind===1){
           const angle=n===2?-.25:0;
           oval(x,y-7,39,6,'#543334');
           oval(x,y-23,36,23,'#b95321',angle);oval(x,y-25,34,20,gold,angle);
           for(let k=-1;k<=1;k++)oval(x+k*15,y-33+angle*k*12,3,11,paper,.57);
           if(n===0)for(let k=-2;k<=2;k++)oval(x+k*8,y-18,2,2,'#754128')
         }else if(kind===2){
           for(const sign of [-1,1])oval(x+14*sign,y-39,10,26,'#387352',sign*.92);
           rect(x-19,y-29,38,29,tint);rect(x-22,y-30,44,7,paper);
           for(let k=-1;k<=1;k++)bloom(x+19*k,y-58+abs(k)*13,n)
         }else if(row===side){
           rect(x-18,y-36,36,36,tint);rect(x-9,y-51,18,17,tint);
           rect(x-10,y-56,20,7,paper);rect(x-19,y-26,38,15,paper);oval(x,y-19,6,6,tint)
         }else{
           rect(x-28,y-67,56,67,paper);rect(x-24,y-63,48,59,tint);
           oval(x+7,y-47,9,9,gold);rect(x-24,y-28,48,24,'#337598');
           for(let k=0;k<3;k++)rect(x-21+k*4,y-23+k*6,14,2,paper)
         }
       }
     }
     g.restore()
   }
   g.restore()
 }
},1024,640);
arcadeDisplay.transparent=false;arcadeDisplay.depthWrite=true;
arcadeDisplay.onBeforeCompile=shader=>{
 shader.uniforms.night=nightUniform;shader.uniforms.sunset=sunsetUniform;
 shader.fragmentShader='uniform float night,sunset;\n'+shader.fragmentShader.replace(
   '#include <map_fragment>',
   '#include <map_fragment>\n diffuseColor.rgb*=mix(vec3(.75,.76,.82),vec3(1.,.78,.61),min(1.,night+.88*sunset));'
 )
};
function shopWindow(b,x,y,front,w,kind){
 const paint=arcadeColors[kind],cream=0xffedd0,wood=0x86533d,brass=0xd48946;
 function pane(cx,h,z,width,height,top,span){
   const u=kind*256,l=cx-width/2,r=cx+width/2,base=y+h-height/2,edge=base+height,v=front+z;
   b.quad([l,base,v],[r,base,v],[r,edge,v],[l,edge,v],0xffffff,arcadeDisplay);
   const uv=b.map.get(arcadeDisplay).u,a=(u+5)/1024,c=(u+251)/1024,d=1-(top+span-5)/640,e=1-(top+5)/640;
   uv.splice(uv.length-8,8,a,d,c,d,c,e,a,e)
 }
 pane(x,3.56,.511,2.56,.64,512,64);
 pane(x,2.35,.316,1.13,.27,576,64);
 b.box(x+.45,y+1.58,front+.33,.066,.37,.065,brass);
 for(const sign of [-1,1]){
   const a=x+sign*w*.311;
   b.box(a,y+1.69,front+.104,1.79,1.79,.188,paint);
   pane(a,1.69,.21,1.61,1.64,sign===1?256:0,256);
   b.box(a,y+1.59,front+.239,1.65,.055,.074,wood);
   b.box(a,y+.837,front+.322,1.93,.127,.65,paint);
   b.box(a,y+.776,front+.417,1.88,.044,.42,brass);
   // The shop-specific objects are on a real sill for parallax at walking height.
   for(let j=-1;j<=1;j++){
     const xx=a+j*.51,zz=front+.432,base=y+.898;
     if(kind===0){
       b.rod([xx,base,zz],[xx,base+.026,zz],.191,wood,8);
       b.rod([xx,base+.027,zz],[xx,base+.254,zz],.086,cream,9,.14);
       b.rod([xx,base+.253,zz],[xx,base+.259,zz],.118,0x593424,9);
       b.rod([xx+.099,base+.21,zz],[xx+.193,base+.163,zz],.021,cream,5);
       b.rod([xx+.193,base+.163,zz],[xx+.099,base+.077,zz],.021,cream,5)
     }else if(kind===1){
       b.box(xx,base+.051,zz,.481,.104,.33,wood);
       blob(b,xx,base+.19,zz,.222,.136,.148,0xf59b3c,7);
       for(let k=-1;k<=1;k++)b.rod([xx+k*.096-.044,base+.284,zz+.072],[xx+k*.096+.042,base+.315,zz],.021,cream,4)
     }else if(kind===2){
       b.rod([xx,base,zz],[xx,base+.21,zz],.091,0xbf5636,7,.14);
       blob(b,xx,base+.253,zz,.18,.132,.154,0x417e56,6);
       for(let k=-1;k<=1;k++)blob(b,xx+k*.1,base+.373-.052*abs(k),zz+.045,.073,.079,.079,[0xff6660,0xffb952,cream][1+j],5)
     }else{
       b.box(xx,base+.043,zz,.386,.083,.194,0x774639);
       b.box(xx,base+.274,zz,.037,.396,.033,wood);
       for(const q of [-1,1]){
         const p=[xx+.02*q,base+.118,zz];
         b.quad(p,[xx+.188*q,base+.118,zz],[xx+.02*q,base+(q===1?.45:.36),zz],p,q===1?cream:0xe66146)
       }
     }
   }
 }
}

const seedling=_l(2007);
function fern(b,x,y,z,h){
 for(let k=0;k<9;k++){
   const a=k*2.4,h0=h*(.55+seedling()*.56);
   const at=(f,u)=>[x+h0*(cos(a)*f+sin(a)*u),y+h0*(sin(PI*.81*f)*.58+.17*f-abs(u)*.37),z+h0*(sin(a)*f-cos(a)*u)];
   for(let j=0;j<4;j++){
     const l=j/4,r=(j+1)/4;
     for(const q of [-1,1])b.quad(at(l,0),at(r,0),at(r,sin(r*PI)*q*.114),at(l,sin(l*PI)*q*.112),q>0?0x499544:0x8dc450)
   }
 }
}
