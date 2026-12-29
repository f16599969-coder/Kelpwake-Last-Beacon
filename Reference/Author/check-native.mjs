// Numeric evidence only. This checker accepts either a fresh engine log or archived KW records.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Dive,pilot,play} from './model.mjs'
const [kind,file,out]=process.argv.slice(2)
assert.ok(['audit','keys','show','probe','rate30','rate120'].includes(kind)&&file,'Use a suite name and log path')
const watching=['show','rate30','rate120'].includes(kind)
const log=readFileSync(file,'utf8').replace(/^\uFEFF/,'')
assert.doesNotMatch(log,/LogScript: Warning:|LogBlueprint: Error:|Log\w+: (?:Fatal|Error):|Accessed None|Blueprint Runtime Error|Fatal error:|Ensure condition failed:/i)
const lines=log.split(/\r?\n/).filter(x=>x.includes('KW/')).map(x=>x.slice(x.indexOf('KW/')).trim())
assert.equal(lines[0],'KW/BOOT')
assert.equal(lines.at(-1),'KW/'+(watching?'SHOW':kind.toUpperCase())+'/DONE')
const fields=['page','step','phase','wave','hull','base','score','shots','remaining','cd','x','y','flux']
const long=[...fields,'fire','grace','delay','inter','queue',...['hp','stun','flash','ttl'].flatMap(k=>Array.from({length:k==='ttl'?9:6},(_,i)=>k+i))]
const modes=['idle','hold','orbit','sweep','manual','strafe','shield']
const cases=[],muted=[],records=[],ticks=[],clocks=[]
const numbers=(line,n)=>{
 const parts=line.split('|').slice(1)
 assert.equal(parts.length,n,'wrong field count in '+line)
 for(const part of parts)assert.match(part,/^\d+$/)
 return parts.map(Number)
}
for(const row of lines.slice(1,-1)){
 if(row.startsWith('KW/TICK|'))ticks.push(numbers(row,long.length))
 else if(row.startsWith('KW/CASE|'))cases.push(numbers(row,row.split('|').length-1))
 else if(row.startsWith('KW/CLOCK|'))clocks.push(numbers(row,3))
 else if(row.startsWith('KW/MUTE/'))muted.push(row)
 else {
   assert.ok(row.startsWith('KW/DATA|'),'unexpected record '+row)
   records.push(Object.fromEntries(numbers(row,fields.length).map((v,i)=>[fields[i],v])))
 }
}
assert.deepEqual(muted,kind==='keys'?['KW/MUTE/ON','KW/MUTE/OFF']:[])
let oi=0
function matchTick(page,d){
 const expected=[page,d.step,d.phase,d.wave,d.hull,d.base,d.score,d.shots,d.remaining,d.cd,
   Math.round(d.x),Math.round(d.y),Math.round(d.flux),d.fire,d.grace,d.delay,d.inter,d.queue,
   ...d.rays.map(r=>r.hp),...d.rays.map(r=>r.stun),...d.rays.map(r=>r.flash),...d.slots.map(o=>o.ttl)]
 const got=ticks[oi++]
 assert.ok(got,'missing tick '+oi)
 for(let j=0;j<long.length;j++)if(got[j]!==expected[j])
   assert.equal(got[j],expected[j],kind+' row '+oi+' page '+page+' step '+d.step+' field '+long[j])
}
function runRoute(page){
 const d=new Dive()
 for(let frame=1;frame<=3200;frame++){
   d.run(pilot(frame,modes[page]))
   matchTick(page,d)
   if(d.phase>=3)return
 }
 assert.fail('route never finished')
}
if(watching){
 const fps=kind==='show'?60:Number(kind.slice(4))
 assert.equal(clocks.length,1,'missing or duplicate timing record')
 const [[frames,micros,steps]]=clocks
 assert.equal(steps,1862)
 assert.ok(Math.abs(micros-1e6/fps)<=1,'incorrect engine delta')
 assert.ok(Math.abs(frames-steps*fps/60)<=1,'incorrect simulation cadence')
 runRoute(2)
 console.log('PASS | '+fps+' Hz fixed engine delta | '+frames+' frames | '+micros+' us/frame | '+steps+' steps')
}else assert.equal(clocks.length,0)
if(kind==='audit'){
 // Isolated native tests call gameplay functions on deliberately arranged slots after all seven runs.
 const diag=Math.SQRT1_2, norm=Math.hypot(210,120)
 assert.deepEqual(cases,[
   [1,71,118,45,0], [2,76,0,1,15,90],                         // clamped and away from edge
   [3,1,200,0],                                                // encoded lock index + 1 and direction
   [4,0,Math.round(diag*1000),Math.round(diag*1000),1,Math.round(diag*1250)],
   [5,1,Math.round(diag*1250),Math.round(diag*1250),89],       // heading changes, bolt stays straight
   [6,3,2,30,0,180,300],                                       // inclusive radius 210 and just outside
   [7,29,Math.round((850+1.2*210/norm)*100),Math.round((485+1.2*120/norm)*100)],
   [8,1,2,0], [9,4,5,0,39], [10,39,0,0],                       // overlap, armor, lifetime and bounds
   [11,4,5,48,6,0,0,0], [12,5,4,0,0,3], [13,3,0,0,0,0],       // simultaneous hits and fatal tie
   [14,5,1,0], [15,4,48,0],                                    // last grace step and first vulnerable step
   [16,2,17,0], [17,3,0,2],                                    // destruction reserves the slot
   [18,1,1,200,40], [19,2,0,200,0,2,1,12,2],                  // one bonus, no heal, old bolt cleared
   [20,1,0,15], [21,0,49999,0]                                  // exact diagonal threshold, true shortfall
 ])
 console.log('PASS | '+cases.length+' native boundary cases | helm, aim, pulse, hits, grace, slot reuse, wave transition')
}else assert.equal(cases.length,0)
if(kind==='probe'){
 // Controller injection at rendered frames, two-frame UE key latency in the fixed 60 Hz run.
 // These predictions do not read the engine's shot count, health, pulse timer or step number.
 const demo=new Dive()
 for(let step=1;step<=4;step++)demo.run(pilot(step,'orbit'))
 matchTick(509,demo)
 assert.deepEqual(records,[{page:2,...play('orbit').timeline[0]}])
 const d=new Dive()
 const selected=new Set([19,32,177,211,220,228,234,263,546,590,600,611])
 for(let frame=1;frame<=611;frame++){
   d.run({enter:frame===13||frame===600,pulse:frame===26||frame===233})
   if(selected.has(frame))matchTick(500+frame,d)
 }
 assert.equal(ticks.length,13)
 assert.equal(ticks[4][9],0)
 assert.equal(ticks[7][9],179)
 assert.equal(ticks[9][2],3)
 assert.equal(ticks[11][1],1)
 console.log('PASS | 13 input checkpoints | V, Enter takeover, held Left Shift, new Right Shift, frozen loss, Enter restart')
}else if(kind==='audit'){
 const modes=['idle','hold','orbit','sweep','manual','strafe','shield']
 let i=0
 modes.forEach((m,page)=>{
   runRoute(page)
   const {timeline}=play(m)
   for(const s of timeline)assert.deepStrictEqual(records[i++],{page,...s},m+' at step '+s.step)
   const r=records[i-1]
   assert.ok([3,4].includes(r.phase))
   console.log(m+' | step '+r.step+' | '+(r.phase===4?'WIN':r.hull?'BEACON LOST':'HULL LOST')+
    ' | score '+r.score+' | shots '+r.shots+' | hull '+r.hull+' | beacon '+r.base)
 })
 assert.equal(i,records.length)
 console.log('PASS | all '+records.length+' native checkpoints matched the independent model | '+modes.length+' runs')
}else if(watching){
 const {timeline}=play('orbit')
 assert.deepEqual(records,timeline.map(s=>({page:2,...s})))
 console.log('PASS | live demo reached the winning state via '+timeline.length+' checkpoints')
}else{
 assert.deepEqual(records.map(r=>r.page),[110,119,126,131,136,139,144,150,158,183,185,198,211])
 const [menu,first,gun,blast,stop,held,frozen,back,released,manual,atRest,diagonal,down]=records
 assert.equal(menu.phase,0)
 assert.deepEqual([first.phase,first.wave,first.x,first.y,first.hull,first.base,first.shots],[1,1,640,485,5,5,0])
 assert.ok(gun.shots>0&&gun.x>first.x&&gun.y===first.y,'D and Space')
 assert.ok(blast.cd>0&&blast.cd<=180,'Shift pulse')
 assert.equal(stop.phase,2)
 for(const stopped of [held,frozen])assert.deepEqual({...stopped,page:stop.page},stop,'paused state must not progress even when keys are held')
 assert.ok(back.phase===1&&back.step>stop.step&&back.cd<stop.cd,'resume')
 assert.ok(released.x>back.x&&released.y===485,'resume movement')
 assert.ok(manual.x===released.x&&manual.shots>released.shots,'Up arrow fires independently')
 assert.deepEqual([atRest.x,atRest.y,atRest.shots],[manual.x,manual.y,manual.shots],'manual release')
 assert.ok(diagonal.x<atRest.x&&diagonal.y<atRest.y&&Math.abs(atRest.x-diagonal.x-(atRest.y-diagonal.y))<=1,'W+A')
 assert.ok(down.x===diagonal.x&&down.y>diagonal.y,'S')
 console.log('PASS | '+records.length+' controller checkpoints | Enter, WASD, Space, Shift, hold P, resume P, manual Up, release, M on/off')
}
assert.equal(ticks.length,oi,'unexpected extra ticks')
if(oi>0)console.log('PASS | '+oi+' native rows x '+long.length+' integer fields | '+(oi*long.length)+' values matched')
if(out)writeFileSync(out,lines.join('\n')+'\n',{flag:'wx'})
