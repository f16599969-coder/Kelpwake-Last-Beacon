// Optional offline play companion. The evaluator runs the native Blueprints separately.
const by=id=>document.getElementById(id)
const sea=by('sea'),g=sea.getContext('2d',{alpha:false})
const go=by('go'),watch=by('watch'),pulse=by('pulse'),sound=by('sound'),tip=by('tip')
const art={},voices={},held=new Set(),fingers=new Map()
const digit=(n,x,y,w=17,h=22.1)=>{
 const a=art.Digits,b=a.width/10
 g.drawImage(a,Math.floor(n%10)*b,0,b,a.height,x,y,w,h)
}
function score(n,x,y){
 for(let i=0;i<5;i++){digit(n,x-20*i,y,22,28.6);n=Math.floor(n/10)}
}
function stamp(id,x,y,w,h,angle=0,opacity=1){
 g.save()
 g.globalAlpha=Math.min(1,Math.max(0,opacity))
 g.translate(x,y)
 if(angle)g.rotate(angle)
 g.drawImage(art[id],-w/2,-h/2,w,h)
 g.restore()
}
const plate=name=>g.drawImage(art[name],0,0,1280,720)
function strip(name,part,x,y,w,h){
 const img=art[name]
 g.drawImage(img,0,part*img.height/2,img.width,img.height/2,x,y,w,h)
}
function bar(x,y,w,h,amber=false){
 if(w>0){g.fillStyle=amber?'#ffb547':'#60f2cd';g.fillRect(x,y,w,h)}
}
let d=new Dive(),frameTime=0,last=0,extra=0,clock=0,show=false,muted=false
let dx=0,dy=0,manual=false,px=640,py=485,hullHit=0,baseHit=0,glow=0
let tap=false,ready=false,ctx=null,demoFrames=0,latestText='',lastDraw=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let touch=matchMedia('(pointer: coarse)').matches
function audioOn(){
 if(!ready||muted||!window.AudioContext)return
 if(!ctx){
   try{
     ctx=new AudioContext()
     for(const [name,b64] of Object.entries(bundle.wav)){
       const bytes=Uint8Array.from(atob(b64),ch=>ch.charCodeAt(0))
       ctx.decodeAudioData(bytes.buffer).then(buf=>{voices[name]=buf}).catch(()=>{})
     }
   }catch{ctx=null}
 }
 if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{})
}
function playCue(name,vol,pitch=1){
 if(muted||!ctx||!voices[name]||ctx.state!=='running')return
 const src=ctx.createBufferSource(),amp=ctx.createGain()
 src.buffer=voices[name];src.playbackRate.value=pitch;src.connect(amp)
 amp.gain.value=vol;amp.connect(ctx.destination);src.start()
}
function arena(){
 plate('Reef')
 for(let n=0;n<16;n++){
   const size=5+n%5*4.9,rise=(51*n+clock*(21+n%6*5))%600
   stamp('Bubble',46+n*457%1171+12*Math.sin(n+clock),662-rise,size,size,0,.54)
 }
 stamp('Ping',640,365,131,131,clock*.297,.38)
 stamp('Core',640,365,129,129)
 let target=null,min=Infinity
 if(!manual)for(const r of d.rays){
   const dist=(r.x-d.x)**2+(r.y-d.y)**2
   if(r.hp&&dist<min){min=dist;target=r}
 }
 d.rays.forEach((r,i)=>{
   if(r.hp>0){
     const angle=Math.atan2((r.k===1?d.y:365)-r.y,(r.k===1?d.x:640)-r.x)
     const s=[92,100,120][r.k]
     stamp(['Scout','Gale','Armor'][r.k],r.x,r.y,s,s,angle)
     if(r.stun)stamp('Stun',r.x,r.y-40,42,28)
     if(r===target)stamp('Lock',r.x,r.y,164,164,clock*2.217)
     for(let h=0;h<r.hp;h++)bar(r.x-r.hp*3.75+h*7.5,r.y+37,5.2,3,true)
     if(r.flash)stamp('Flash',r.x,r.y,103,103,0,r.flash*.19)
   }else if(r.flash){
     const size=162-r.flash*6
     stamp('Burst',r.x,r.y,size,size,i*17*tau,r.flash*.0588)
   }
 })
 const yaw=Math.atan2(d.ay,d.ax)
 if(dx||dy)stamp('Wash',d.x,d.y,119,119,yaw,.78+.21*Math.sin(36*clock))
 stamp('Skiff',d.x,d.y,108,108,yaw,d.grace&&d.grace%10<4 ? .55 : 1)
 if(d.grace)stamp('Shield',d.x,d.y,117,117,clock*1.257,.95)
 if(d.fire>11)stamp('Flash',d.x+d.ax*34,d.y+d.ay*34,45,45,yaw,.94)
 if(d.cd>154){
   const size=495-15*(d.cd-155)
   stamp('Ping',px,py,size,size,clock*.96,.038*(d.cd-154))
 }
 for(const b of d.slots)if(b.ttl)stamp('Bolt',b.x,b.y,64,32,Math.atan2(b.vy,b.vx))
 if(glow)stamp('Damage',640,360,1280,720,0,.047*glow)
 if(d.inter&&d.phase===1)stamp(d.wave===3?'Safe':d.inter>47?'Clear':'Incoming',640,170,282,43)
}
function hud(){
 plate('HUD')
 for(let i=0;i<d.hull;i++)bar(111+22*i,25,17,20,true)
 for(let i=0;i<d.base;i++)bar(368+20*i,25,15,20)
 if(hullHit)strip('Warning',0,40,79,196,41)
 if(baseHit)strip('Warning',1,271,79,196,41)
 strip('Coil',d.cd?1:0,204,675,111,24)
 bar(204,701,111*(1-d.cd/180),5)
 for(let i=0;i<6;i++)bar(420+25*i,683,.42*clamp(d.flux-50*i,0,50),16,d.flux<50*(1+i))
 digit(Math.floor(d.flux/50),582,679)
 digit(Math.floor(d.remaining/10),773,23);digit(d.remaining%10,789,23)
 stamp('Wave'+d.wave,625,35,111,29.6)
 if(d.flux<50&&!d.inter)stamp('Charge',640,620,282,43)
 score(d.score,1017,20)
 if(d.phase===2)plate('Pause')
 else if(d.phase>=3){
   plate(d.phase===4?'Won':d.hull?'Lost':'HullLost')
   score(d.score,710,383)
 }
 if(show)stamp('Demo',640,103,246,32)
 if(muted)stamp('Muted',1105,34,64,26)
}
function fingerIndicators(){
 for(const t of fingers.values()){
   g.save()
   g.strokeStyle=t.side==='move'?'#7bf7deaa':'#ffc452bb'
   g.fillStyle='#061c2c77';g.lineWidth=3
   g.beginPath();g.arc(t.x,t.y,50,0,Math.PI*2);g.fill();g.stroke()
   g.fillStyle=g.strokeStyle;g.beginPath();g.arc(t.x+t.mx*25,t.y+t.my*25,15,0,2*Math.PI);g.fill()
   g.restore()
 }
}
function paint(){
 if(!d.phase){
   plate('Title')
   stamp('Flash',1134,276,100,100,-12*tau,.22+.16*Math.sin(2.3*clock))
   if(muted)stamp('Muted',1168,596,64,26)
 }else{arena();hud();if(d.phase===1&&!show)fingerIndicators()}
}
function status(){
 const s=d.phase===0?'Three waves':d.phase===4?'Light restored':d.phase===3?(d.hull?'Beacon lost':'Hull lost'):d.phase===2?'Paused':show?'Demo in progress':'Wave '+d.wave+' of 3'
 const stats=d.phase>=3?' · '+d.score.toLocaleString('en-US')+' pts':''
 const text=s+stats
 if(latestText!==text){by('report').textContent=text;latestText=text}
 go.textContent=show?'Take over':!d.phase?'Start dive':d.phase>=3?'Replay':d.phase===2?'Resume':'Pause'
 go.classList.toggle('primary',show||d.phase!==1)
 watch.hidden=d.phase===1||d.phase===2
 sound.textContent=muted?'Unmute':'Mute'
 sound.setAttribute('aria-pressed',String(muted))
 pulse.hidden=d.phase!==1||show
 pulse.disabled=d.cd>0
 pulse.textContent=d.cd?'Pulse '+(d.cd/60).toFixed(1)+'s':'Pulse'
 tip.textContent=show?'A live route. Start a fresh dive to take the helm.':
  !d.phase?(touch?'Turn sideways for more room. Drag to steer and fire.':'Keep moving to recharge. Protect your hull and the beacon.'):
  d.phase===4?'All three waves cleared. Try to save every hull and beacon point.':
  d.phase===3?(d.hull?'Circle the beacon. Save a pulse for enemies closing in.':'Stay clear of the purple pursuers. They follow your skiff.'):
  d.phase===2?'The reef is on hold. Resume when ready.':
  touch?'Drag left side to move and fire. Drag right side to aim. Tap Pulse.':
  'WASD to charge · Space auto-fires · Arrows aim · Shift pulses'
}
function resetInput(){held.clear();fingers.clear();tap=false;extra=0;last=0}
function scout(demo=false){
 if(!ready)return
 audioOn()
 resetInput()
 show=demo;demoFrames=0
 d=new Dive();d.start()
 hullHit=baseHit=glow=0;dx=dy=0;manual=false;px=d.x;py=d.y
 sea.focus({preventScroll:true})
 paint();status()
}
function togglePause(){
 if(show||![1,2].includes(d.phase))return
 d.phase=3-d.phase;resetInput();paint();status()
 if(d.phase===1)sea.focus({preventScroll:true})
}
function activate(){
 if(!ready)return
 audioOn()
 if(show||!d.phase||d.phase>=3)scout(false)
 else togglePause()
}
function toggleAudio(){muted=!muted;if(!muted)audioOn();if(ready){paint();status()}}
function deploy(){if(!show&&d.phase===1&&!d.cd)tap=true}
const down=code=>held.has(code)?1:0
function human(){
 let mx=down('KeyD')-down('KeyA'),my=down('KeyS')-down('KeyW')
 let hx=down('ArrowRight')-down('ArrowLeft'),hy=down('ArrowDown')-down('ArrowUp')
 for(const t of fingers.values()){
   if(t.side==='move'){mx=t.mx;my=t.my}
   else{hx=t.mx;hy=t.my}
 }
 const pulse=tap
 tap=false
 return {mx,my,hx,hy,fire:held.has('Space')||fingers.size>0,pulse}
}
function advance(){
 if(d.phase!==1)return
 const input=show?pilot(++demoFrames,'orbit'):human()
 dx=input.mx||0;dy=input.my||0;manual=!!(input.hx||input.hy)
 const {shots,kills,pulses,hull,base,clears}=d,cleared=clears.length
 d.run(input)
 if(hullHit)hullHit--
 if(baseHit)baseHit--
 if(glow)glow--
 if(d.pulses>pulses){px=d.x;py=d.y;playCue('Ping',.72)}
 if(d.shots>shots)playCue('Jet',.56,.952+.022*(shots%5))
 if(d.kills>kills)playCue('Burst',.67)
 if(d.hull<hull){playCue('Hull',.82);hullHit=41;glow=20}
 if(d.base<base){playCue('Relay',.84);baseHit=42;glow=16}
 if(d.clears.length>cleared)playCue('Rise',.79)
 if(d.phase>=3){show=false;fingers.clear();held.clear()}
 if(d.phase>=3||d.wave!==frameTime||d.step%6===0||d.cd===180||d.cd===0&&pulse.disabled){
   frameTime=d.wave
   status()
 }
}
function tick(t){
 const delta=last?Math.max(0,Math.min(.1,(t-last)/1000)):0
 last=t
 if(!document.hidden){
   if(!reduced&&d.phase!==2)clock+=delta
   if(d.phase===1){
     extra+=delta
     while(extra>=1/60&&d.phase===1){extra-=1/60;advance()}
     paint()
   }else if(!d.phase&&!reduced&&t-lastDraw>40){paint();lastDraw=t}
 }
 requestAnimationFrame(tick)
}
function focusLost(){
 resetInput()
 if(d.phase===1&&!show)togglePause()
}
window.addEventListener('blur',focusLost)
document.addEventListener('visibilitychange',()=>{if(document.hidden)focusLost();last=0})
go.addEventListener('click',activate)
watch.addEventListener('click',()=>scout(true))
sound.addEventListener('click',()=>{toggleAudio();sea.focus({preventScroll:true})})
pulse.addEventListener('pointerdown',e=>{e.preventDefault();deploy()})
pulse.addEventListener('click',e=>{if(e.detail===0)deploy()})
const keys=new Set(['Enter','KeyV','KeyP','KeyM','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space','ShiftLeft','ShiftRight'])
window.addEventListener('keydown',e=>{
 if(!ready||e.ctrlKey||e.metaKey||e.altKey||!keys.has(e.code))return
 if(e.target instanceof HTMLButtonElement&&['Enter','Space'].includes(e.code))return
 e.preventDefault()
 if(e.repeat||held.has(e.code))return
 if(e.code==='Enter'){
   if(show||!d.phase||d.phase>=3)scout()
   return
 }
 if(e.code==='KeyV'){if(!d.phase||d.phase>=3)scout(true);return}
 if(e.code==='KeyM'){toggleAudio();return}
 if(e.code==='KeyP'){togglePause();return}
 if(e.code.startsWith('Shift')&&!held.has('ShiftLeft')&&!held.has('ShiftRight'))deploy()
 held.add(e.code)
})
window.addEventListener('keyup',e=>held.delete(e.code))
const point=e=>{
 const b=sea.getBoundingClientRect()
 return {x:(e.clientX-b.left)*1280/b.width,y:(e.clientY-b.top)*720/b.height}
}
function hit(x,y){
 if(!d.phase){
   if(y>=485&&y<=568&&x>60&&x<378)return 'start'
   if(y>=485&&y<=568&&x>380&&x<620)return 'watch'
 }else if(show)return 'start'
 else if(d.phase>=3&&x>445&&x<826&&y>393&&y<500)return 'start'
 else if(d.phase===2||d.phase===1&&x>1120&&y<75)return 'pause'
 else if(d.phase===1&&x<340&&y>660)return 'pulse'
 return ''
}
sea.addEventListener('pointerdown',e=>{
 if(!ready||e.button!==0)return
 e.preventDefault()
 audioOn()
 sea.focus({preventScroll:true})
 if(e.pointerType==='touch'&&!touch){touch=true;status()}
 const {x,y}=point(e),action=hit(x,y)
 if(action==='start')return scout()
 if(action==='watch')return scout(true)
 if(action==='pause')return togglePause()
 if(action==='pulse')return deploy()
 if(d.phase!==1)return
 sea.setPointerCapture(e.pointerId)
 fingers.set(e.pointerId,{x,y,side:x<730?'move':'aim',mx:0,my:0})
})
sea.addEventListener('pointermove',e=>{
 const {x,y}=point(e),f=fingers.get(e.pointerId)
 sea.style.cursor=hit(x,y)?'pointer':'default'
 if(!f)return
 const vx=x-f.x,vy=y-f.y,len=Math.hypot(vx,vy)
 f.mx=len>11&&Math.abs(vx/len)>.382?Math.sign(vx):0
 f.my=len>11&&Math.abs(vy/len)>.382?Math.sign(vy):0
})
for(const name of ['pointerup','pointercancel','lostpointercapture'])sea.addEventListener(name,e=>fingers.delete(e.pointerId))
sea.addEventListener('contextmenu',e=>e.preventDefault())
Promise.all(Object.entries(bundle.png).map(async([k,base64])=>{
 const img=new Image()
 img.src='data:image/png;base64,'+base64
 await img.decode()
 art[k]=img
})).then(()=>{
 ready=true
 by('msg').hidden=true
 paint();status()
 requestAnimationFrame(tick)
}).catch(()=>{by('msg').textContent='The art could not be loaded. Open the complete file in a current desktop browser.'})
