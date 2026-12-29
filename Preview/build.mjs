// Rebuild the optional, single-file, network-free companion. Engine assets stay in their own projects.
import {readFileSync,writeFileSync,readdirSync,mkdirSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const root=fileURLToPath(new URL('../',import.meta.url))
const source=f=>readFileSync(join(root,f),'utf8').replace(/\r\n/g,'\n').trimEnd()
const pack={}
for(const [dir,ext] of [['SourceArt','png'],['SourceFX','wav']]){
 const p=join(root,'Reference',dir)
 const data={}
 for(const f of readdirSync(p).sort()){
   if(!f.endsWith('.'+ext)||f==='T_Starter.png')continue
   assert.match(f,/^[ST]_[A-Za-z0-9]+\.(png|wav)$/)
   data[f.slice(2,-4)]=readFileSync(join(p,f)).toString('base64')
 }
 pack[ext]=data
}
assert.deepEqual(Object.values(pack).map(d=>Object.keys(d).length),[34,6])
const model=source('Reference/Author/model.mjs').replace(/^export /gm,'')
const view=source('Preview/play.js')
const html=source('Preview/shell.html')
 .replace('/* AUDIO_AND_ART */',()=>JSON.stringify(pack))
 .replace('/* MODEL */',()=>model)
 .replace('/* VIEW */',()=>view)+'\n'
const filename=join(root,'docs','index.html')
if(process.argv.includes('--check')){
 assert.ok(existsSync(filename)&&source('docs/index.html')===html.trimEnd(),'preview differs from source')
}else{
 mkdirSync(join(root,'docs'),{recursive:true})
 writeFileSync(filename,html,'utf8')
}
console.log('PASS | companion | 34 PNG + 6 WAV | '+Buffer.byteLength(html)+' bytes | SHA256 '+createHash('sha256').update(html).digest('hex'))
