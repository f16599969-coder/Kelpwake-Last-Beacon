// Optional, local scoring for a DIFFERENT agent's observed play. No automated inference from a screenshot.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const sheet=readFileSync(fileURLToPath(new URL('./Evidence/scorecard.md',import.meta.url)),'utf8')
const tests=sheet.split(/\r?\n/).filter(row=>row.startsWith('| R0')).map(row=>{
  const [,key,description]=row.split('|').map(x=>x.trim())
  return {key,description}
})
const gates=['liveControl','replayAfterResult','wonByPlaying','cleanLaunch','lostHull','lostBeacon']
assert.equal(tests.length,20)
assert.equal(new Set(tests.map(t=>t.key)).size,20)
const template=Object.fromEntries([...tests,...gates.map(key=>({key,description:key}))].map(t=>[t.key,{criterion:t.description,pass:false,evidence:''}]))
function score(data){
 assert.deepEqual(Object.keys(data).sort(),Object.keys(template).sort(),'use the exact checklist keys')
 for(const [key,item] of Object.entries(data)){
   assert.equal(typeof item.pass,'boolean',key+' needs true or false')
   assert.equal(typeof item.evidence,'string',key+' needs a record field')
   assert.equal(item.criterion,template[key].criterion,key+' criterion changed')
   if(item.pass)assert.ok(item.evidence.trim(),key+' requires supporting evidence')
 }
 const failed=tests.filter(t=>!data[t.key].pass).map(t=>t.key)
 const points=100-5*failed.length
 const missing=gates.filter(key=>!data[key].pass)
 return {points,failed,missing,proficient:points>=85&&gates.slice(0,3).every(k=>data[k].pass),
   allPlayConditions:points===100&&!missing.length}
}
const mode=process.argv[2]
if(mode==='--blank'){
 process.stdout.write(JSON.stringify(template,null,2)+'\n')
}else if(mode==='--self-test'){
 assert.equal(score(template).points,0)
 const mock=structuredClone(template)
 for(const item of Object.values(mock)){item.pass=true;item.evidence='synthetic test fixture'}
 assert.equal(score(mock).allPlayConditions,true)
 mock.lostHull.pass=false
 assert.equal(score(mock).allPlayConditions,false)
 for(let i=0;i<3;i++)mock[tests[i].key].pass=false
 assert.equal(score(mock).points,85)
 assert.equal(score(mock).proficient,true)
 mock.wonByPlaying.pass=false
 assert.equal(score(mock).proficient,false)
 mock.wonByPlaying.pass=true
 mock[tests[3].key].pass=false
 assert.equal(score(mock).proficient,false)
 mock.liveControl.evidence=' '
 assert.throws(()=>score(mock),/requires supporting evidence/)
 console.log('PASS | scorer self-test | 20 checks, six gates, threshold and missing evidence | synthetic only')
}else if(mode){
 const data=JSON.parse(readFileSync(mode,'utf8').replace(/^\uFEFF/,''))
 console.log(JSON.stringify(score(data),null,2))
}else{
 console.log('node score.mjs --blank | --self-test | <completed-scorecard.json>')
}
