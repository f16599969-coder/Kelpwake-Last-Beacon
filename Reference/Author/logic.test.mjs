import test from 'node:test'
import assert from 'node:assert/strict'
import {Dive,play,pilot} from './model.mjs'
const fresh=()=>{const d=new Dive();d.start();return d}
const repeat=(d,k,S={})=>{for(let j=0;j<k;j++)d.run(S)}
function alone(){let d=fresh();d.rays.forEach(r=>r.hp=0);d.delay=500;return d}
function place(d,i,x,y,k=0,hp=2){d.rays[i]={x,y,k,hp,flash:0,stun:0}}
test('R01 | idle title, two entrants, correct first formation and clean reset',()=>{
 let d=new Dive();repeat(d,95,{fire:true});assert.equal(d.phase,0)
 d.run({enter:true});assert.deepEqual([d.phase,d.wave,d.queue,d.remaining,d.flux,d.hull,d.base],[1,1,2,8,300,5,5])
 assert.equal(d.rays.filter(r=>r.hp>0).length,2)
 repeat(d,600)
 assert.equal(d.phase,3)
 d.run({enter:true});let clean=new Dive();clean.run({enter:true})
 assert.deepEqual(d,clean)
})
test('R02 | normalized diagonal, all four walls and recharge only on displacement',()=>{
 let d=alone();d.flux=0;d.run({mx:1,my:-1})
 assert.ok(Math.abs(5-Math.hypot(d.x-640,d.y-485))<1e-9);assert.ok(Math.abs(5-d.flux)<1e-9)
 repeat(d,150,{mx:1,my:1});assert.equal(d.y,613)
 repeat(d,20,{mx:1});assert.equal(d.x,1209)
 d.flux=0;repeat(d,10,{mx:1,my:1});assert.equal(d.flux,0)
 repeat(d,240,{mx:-1});repeat(d,104,{my:-1})
 assert.deepEqual([d.x,d.y,d.flux],[71,118,300])
})
test('R03 | arrows override auto-aim, shots never curve, cooldown is 15 steps',()=>{
 const d=fresh();d.run({hx:-1,fire:true})
 assert.deepEqual([d.ax,d.ay,d.shots,d.flux,d.slots[0].x],[ -1,0,1,250,606.5 ])
 repeat(d,14,{hy:1});assert.equal(d.shots,1);assert.equal(d.slots[0].y,485)
 d.run({hy:1});assert.equal(d.shots,2);assert.equal(d.slots[1].vy,12.5)
})
test('R03 | a parked gun has six shots, each new shot needs 50 units',()=>{
 const d=alone();repeat(d,100,{hx:1});assert.deepEqual([d.shots,d.flux],[6,0])
 repeat(d,9,{hx:-1,mx:1});assert.equal(d.shots,6);d.run({hx:-1,mx:1});assert.equal(d.shots,7)
})
test('R04 | nearest living target wins, equal distances break by slot',()=>{
 let d=alone();place(d,0,730,485);place(d,1,550,485);d.run({fire:true});assert.equal(d.ax,1)
 d.rays[0].hp=0;d.run();assert.ok(d.ax<0)
})
test('R04 | a single bolt cannot damage two overlapping enemies',()=>{
 let d=alone();place(d,0,697,485);place(d,1,697,485)
 d.run({hx:1});assert.equal(d.hits,1);assert.deepEqual(d.rays.slice(0,2).map(r=>r.hp),[1,2]);assert.equal(d.slots[0].ttl,0)
})
test('R05 | pulse includes radius 210, excludes the next unit and has a three-second lock',()=>{
 const d=alone();place(d,0,850,485);place(d,1,851,485)
 d.run({pulse:true});assert.equal(d.score,100);assert.equal(d.rays[1].hp,2);assert.equal(d.cd,180)
 repeat(d,179,{pulse:true});assert.equal(d.pulses,1);d.run({pulse:true});assert.equal(d.pulses,2)
})
test('R05 | armored ray survives one pulse and is pushed away',()=>{
 const d=alone();place(d,0,640,550,2,5);d.run({pulse:true})
 assert.equal(d.rays[0].hp,3);assert.equal(d.rays[0].stun,29);assert.ok(d.rays[0].y>550)
})
test('R06 | same-tick collisions consume rays but cost one hull point',()=>{
 const d=alone();place(d,0,640,485,1);place(d,1,642,485);d.run()
 assert.deepEqual([d.hull,d.ram,d.score,d.grace],[4,2,0,48])
 place(d,2,640,485);d.run();assert.equal(d.hull,4)
 repeat(d,46);place(d,3,640,485);d.run();assert.equal(d.hull,3)
})
test('R06 | beacon impacts do not give points, purple rays pass through it',()=>{
 const d=alone();place(d,0,640,365,1,3);place(d,1,640,365,2,5);d.run()
 assert.deepEqual([d.base,d.breach,d.rays[0].hp,d.score],[4,1,3,0])
})
test('R06 | a lethal hit beats simultaneous completion',()=>{
 const d=alone();d.hull=1;d.remaining=1;d.wave=3;place(d,1,640,485);d.run()
 assert.deepEqual([d.phase,d.hull,d.score],[3,0,0])
})
test('R07 | pause freezes movement, shots, pulse and the simulation clock',()=>{
 let d=fresh();d.run({mx:1,fire:true,pulse:true});d.run({pause:true});assert.equal(d.phase,2)
 const snap=d.snapshot();repeat(d,130,{mx:-1,fire:true,pulse:true});assert.deepEqual(d.snapshot(),snap)
 d.run({pause:true});assert.equal(d.phase,1);assert.equal(d.step,2)
})
test('R07 | 100-step intermission, one score bonus, 8/12/16 spawns',()=>{
 let d=alone();d.remaining=0;d.run();assert.deepEqual([d.score,d.inter],[200,100])
 repeat(d,99);assert.deepEqual([d.wave,d.score],[1,200])
 d.run();assert.deepEqual([d.wave,d.score,d.remaining],[2,200,12]);d.wave=3;d.formation();assert.equal(d.remaining,16)
})
test('R08 | no input loses and holding auto-fire is insufficient',()=>{
 const a=play('idle'),b=play('hold')
 assert.deepEqual([a.finish.step,a.finish.phase,a.finish.base],[472,3,0])
 assert.deepEqual([b.finish.step,b.finish.phase,b.finish.shots],[521,3,6])
})
test('R08 | pulse changes the result on the same circuit',()=>{
 const a=play('orbit'),b=play('sweep')
 assert.deepEqual(a.clears,[393,1016,1762])
 assert.deepEqual([a.finish.phase,a.finish.score,a.finish.step,a.finish.hull,a.finish.base],[4,6000,1862,4,3])
 assert.equal(b.finish.phase,3)
})
test('R08 | terminal state is locked, then Enter starts the first wave',()=>{
 let d=new Dive();for(let i=1;i<=1862;i++)d.run(pilot(i,'orbit'))
 const end=d.snapshot();repeat(d,77,{pulse:true,fire:true,mx:1})
 assert.deepEqual(d.snapshot(),end);d.run({enter:true});assert.equal(d.phase,1);assert.equal(d.score,0)
})
test('R08 | 64 seeded traces conserve enemies and bound all pools',()=>{
 let z=346
 const next=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z}
 for(let n=0;n<64;n++){
   let d=fresh()
   for(let t=0;t<2400&&d.phase===1;t++){
     d.run({mx:next()%3-1,my:next()%3-1,fire:next()%5>0,pulse:next()%13===1})
     assert.ok(d.x>=71&&d.x<=1209&&d.y>=118&&d.y<=613&&d.flux>=0&&d.flux<=300)
     assert.equal(d.rays.length,6);assert.equal(d.slots.length,9)
     assert.equal(d.remaining,4+d.wave*4-d.queue+d.rays.filter(r=>r.hp>0).length)
     assert.equal(d.ram+d.kills+d.breach+d.remaining,[0,8,20,36][d.wave])
   }
 }
})

test('R02/R03 | strafe and fire recharge only once per diagonal movement',()=>{
 const s=play('strafe').timeline.find(r=>r.step===120)
 assert.deepEqual([s.flux,s.shots,s.x,s.y],[50,7,711,414])
})
test('R06/R08 | parking near the beacon can destroy the ship first',()=>{
 const s=play('shield').finish
 assert.deepEqual([s.phase,s.wave,s.hull,s.base,s.step,s.shots],[3,2,0,1,771,0])
})
test('R02/R03 | ten free diagonal steps buy exactly one shot at 35 starting points',()=>{
 for(const x of [71,100,220,300,550,640,1209])for(const y of [118,140,375,485,604]){
   const d=fresh();d.flux=0;d.x=x;d.y=y
   const direction={fire:true,mx:x>650?-1:1,my:y>485?-1:1}
   repeat(d,9,direction)
   assert.deepEqual([d.flux,d.shots],[45,0])
   d.run(direction)
   assert.deepEqual([d.flux,d.shots,d.fire],[0,1,15])
 }
 const low=fresh();low.flux=49.999;low.run({fire:true})
 assert.deepEqual([low.flux,low.shots],[49.999,0])
})
test('R02 | a diagonal sliding along a wall earns only the free axis distance',()=>{
 let d=fresh();d.x=71;d.flux=0;d.run({mx:-1,my:-1})
 assert.equal(d.x,71);assert.ok(Math.abs(d.flux-5/Math.sqrt(2))<1e-9)
})
test('R08 | a less exact pilot can clear the course over 90 variations',()=>{
 let wins=0
 for(let turn=44;turn<=48;turn++)for(let shift=5;shift<=175;shift+=10){
   const d=new Dive()
   for(let frame=1;frame<=3200;frame++){
     const k=Math.floor((frame-1)/turn)%4
     d.run({enter:frame===1,mx:[-1,0,1,0][k],my:[0,-1,0,1][k],fire:true,pulse:frame%Math.max(180,4*turn)===shift})
     if(d.phase>=3)break
   }
   if(d.phase===4)wins++
 }
 assert.equal(wins,90)
})
