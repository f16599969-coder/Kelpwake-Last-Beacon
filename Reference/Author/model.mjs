// Kelpwake • independent double-precision rule model. Reference implementation runs as UE Blueprints.
// No rendering, no hardware input, no imports from the engine. The optional offline viewer also uses this model.
const sq=x=>x*x, clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const tau=Math.PI/180
export class Dive{
 constructor(){this.phase=0}
 start(){
   Object.assign(this,{phase:1,step:0,score:0,wave:1,hull:5,base:5,x:640,y:485,flux:300,ax:0,ay:-1,
   cd:0,fire:0,grace:0,shots:0,index:0,pulses:0,hits:0,ram:0,breach:0,clears:[],kills:0})
   this.formation()
 }
 formation(){
   this.queue=0;this.remaining=this.wave*4+4;this.delay=this.inter=0
   this.rays=Array.from({length:6},()=>({hp:0,flash:0,stun:0}))
   this.slots=Array.from({length:9},()=>({ttl:0}))
   this.spawn();this.spawn()
 }
 spawn(){
   let slot=this.rays.findIndex(r=>r.hp===0&&!r.flash)
   if(slot===-1)return
   let n=this.queue++,w=this.wave,a=(137.5*n+37*w+5)*tau
   let k=(w===3&&n%3===2)?2:(w>1&&n%3===1)?1:0
   this.rays[slot]={x:640+543*Math.cos(a),y:365+235*Math.sin(a),k,hp:[2,3,5][k],stun:0,flash:0}
   this.delay=71-11*w
 }
 damage(r,amount,points=true){
   if(r.hp<=0)return
   r.hp=Math.max(0,r.hp-amount)
   if(r.hp===0){this.remaining--;r.flash=17;if(points){this.score+=100*(1+r.k);this.kills++}}
   else r.flash=5
 }
 run({mx=0,my=0,hx=0,hy=0,fire=false,pulse=false,pause=false,enter=false}={}){
   if(enter&&(this.phase===0||this.phase>=3))this.start()
   if(pause&&[1,2].includes(this.phase))this.phase=3-this.phase
   if(this.phase!==1)return
   this.step++
   for(let s of ['fire','cd','grace','delay'])if(this[s]>0)this[s]--
   if(!this.delay&&this.queue<4+this.wave*4)this.spawn()
   const oldX=this.x,oldY=this.y
   const len=Math.max(1,Math.hypot(mx,my))
   this.x=clamp(this.x+5*mx/len,71,1209);this.y=clamp(this.y+5*my/len,118,613)
   this.flux=Math.min(300,this.flux+Math.hypot(this.x-oldX,this.y-oldY))
   // Integer charge boundaries should not depend on the last bit of a diagonal displacement.
   if(Math.abs(this.flux-Math.round(this.flux))<1e-8)this.flux=Math.round(this.flux)
   let target=null,best=5000000
   for(let r of this.rays){
     const m=sq(r.x-this.x)+sq(r.y-this.y)
     if(r.hp>0&&m<best){best=m;target=r}
   }
   const manual=hx!==0||hy!==0
   if(manual||target){
     let vx=manual?hx:target.x-this.x,vy=manual?hy:target.y-this.y
     let m=Math.max(.001,Math.hypot(vx,vy));this.ax=vx/m;this.ay=vy/m
   }
   if(pulse&&!this.cd){
     this.pulses++;this.cd=180
     for(let r of this.rays)if(r.hp&&sq(r.x-this.x)+sq(r.y-this.y)<=44100){r.stun=30;this.damage(r,2)}
   }
   if(this.flux>=50&&!this.fire&&(manual||fire)){
     this.flux-=50
     this.fire=15;this.shots++
     this.slots[this.index]={x:this.x+21*this.ax,y:this.y+21*this.ay,vx:this.ax*12.5,vy:this.ay*12.5,ttl:90}
     this.index=(this.index+1)%9
   }
   for(let r of this.rays){
     if(r.flash>0)r.flash--
     if(r.stun>0)r.stun--
     if(!r.hp)continue
     let dx=(r.k===1?this.x:640)-r.x,dy=(r.k===1?this.y:365)-r.y,m=Math.max(.01,Math.hypot(dx,dy))
     let v=r.stun?-1.2:[1.65+0.26*this.wave,2.96,1.7][r.k]
     r.x=clamp(r.x+v*dx/m,59,1221);r.y=clamp(r.y+v*dy/m,107,623)
   }
   for(let o of this.slots){
     if(o.ttl<=0)continue
     o.x+=o.vx;o.y+=o.vy;o.ttl--
     if(o.x<20||o.x>1260||o.y<76||o.y>656){o.ttl=0;continue}
     for(let r of this.rays){
       if(o.ttl>0&&r.hp>0&&sq(r.x-o.x)+sq(r.y-o.y)<=sq(r.k===2?37:27)){
         o.ttl=0;this.hits++;this.damage(r,1);break
       }
     }
   }
   for(let r of this.rays){
     if(!r.hp)continue
     if(sq(r.x-this.x)+sq(r.y-this.y)<=1849){
       if(!this.grace){this.hull=Math.max(0,this.hull-1);this.grace=48}
       this.ram++;this.damage(r,r.hp,false)
     }else if(r.k!==1&&sq(r.x-640)+sq(r.y-365)<=2500){
       this.base=Math.max(0,this.base-1);this.breach++;this.damage(r,r.hp,false)
     }
   }
   if(!this.base||!this.hull)this.phase=3
   else if(!this.remaining){
     if(!this.inter){this.score+=200*this.wave;this.inter=100;this.clears.push(this.step)}
     else if(!--this.inter){if(this.wave===3)this.phase=4;else{this.wave++;this.formation()}}
   }
 }
 snapshot(){
   let {step,phase,wave,hull,base,score,shots,remaining,cd}=this
   return {flux:Math.round(this.flux),step,phase,wave,hull,base,score,shots,remaining,cd,x:Math.round(this.x),y:Math.round(this.y)}
 }
}
export const pilot=(frame,mode)=>{
 let p={enter:frame===1}
 if(mode==='hold')p.fire=true
 if(mode==='manual')p.hx=-1
 if(mode==='strafe'){
   p.hx=-1;p.hy=-1
   if(frame>100&&frame<=135){p.mx=1;p.my=-1}
 }
 if(mode==='shield'){
   const i=Math.floor((frame-15)/8)%4
   p.mx=frame<=14?0:[1,0,-1,0][i]
   p.my=frame<=14?-1:[0,-1,0,1][i]
 }
 if(mode==='orbit'||mode==='sweep'){
   const t=(frame-1)%192
   p.mx=t<48?-1:t>=96&&t<144?1:0
   p.my=t>=48&&t<96?-1:t>=144?1:0
   p.fire=true
   if(mode==='orbit')p.pulse=frame%192===75
 }
 return p
}
export function play(mode){
 const d=new Dive(),timeline=[]
 for(let frame=1;frame<=3200;frame++){
  d.run(pilot(frame,mode))
  if(frame===1||frame===60||frame%120===0||d.phase>=3)timeline.push(d.snapshot())
  if(d.phase>=3)break
 }
 return {mode,finish:d.snapshot(),timeline,clears:d.clears,stats:{ram:d.ram,kills:d.kills,breach:d.breach,hits:d.hits,pulses:d.pulses}}
}
