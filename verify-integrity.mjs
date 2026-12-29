// Verify an extracted archive, before opening the editor or regenerating any assets.
import {readFileSync,lstatSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const base=fileURLToPath(new URL('.',import.meta.url))
const seen=new Set()
for(const line of readFileSync(join(base,'SHA256SUMS.txt'),'utf8').trimEnd().split(/\r?\n/)){
  const m=/^([0-9a-f]{64})  ([A-Za-z0-9._/-]+)$/.exec(line)
  assert.ok(m,'Unexpected manifest syntax')
  const [,digest,path]=m
  const names=path.split('/')
  assert.ok(!seen.has(path)&&names.every(n=>n!==''&&n!=='.'&&n!=='..'),'Duplicate or unsafe name')
  seen.add(path)
  let file=base
  for(const part of names){
    file=join(file,part)
    assert.ok(!lstatSync(file).isSymbolicLink(),'Unexpected symbolic link')
  }
  assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),digest,path)
}
assert.ok(seen.has('Starter/Kelpwake.uproject')&&seen.has('Reference/Kelpwake.uproject'))
console.log('PASS | '+seen.size+' original files match SHA256SUMS.txt')
