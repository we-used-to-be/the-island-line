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
 b.box(x,y+1.42,front+.11,1.42,2.84,.22,wood);b.box(x,y+1.92,front+.227,1.14,1.41,.057,0xffffff,glowWindows[1]);
 b.box(x,y+1.92,front+.268,.064,1.45,.052,wood);b.box(x,y+1.23,front+.26,1.18,.119,.075,wood);
 b.box(x,y+.323,front+.541,2.35,.663,1.15,0xb4a287);b.box(x,y+.22,front+1.13,2.73,.464,.51,stone);
 if(kit<3){
  for(let l=0;l<13;l++){
   const k=x+(l-6)*.31,shade=l%2?trim:0xfff7e2;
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
 b.quad([x-1.28,y+3.24,front+.511],[x+1.28,y+3.24,front+.511],[x+1.28,y+3.88,front+.511],[x-1.28,y+3.88,front+.511],0xffffff,chalk[kit]);
 for(const side of [-1,1]){
   const xx=x+side*1.27;
   b.rod([xx,y+2.48,front+.86],[xx,y+2.79,front+.86],.031,wood);
   b.rod([xx,y+2.09,front+.86],[xx,y+2.48,front+.86],.153,0xffdba3,7,.168,true,bulbs);
   if(z<0)lampSpecs.push([s+xx,y+2.25,front+1.04,1.59])
 }
 lightPool(s,z>0?rear-1.1:front+1.1,2.89)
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
