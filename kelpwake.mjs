// Standalone launcher and black-box checks. Uses Node built-ins only.
import {spawnSync} from 'node:child_process'
import {readFileSync,existsSync,mkdirSync,mkdtempSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('.',import.meta.url))
const R=join(root,'Reference'),S=join(root,'Starter')
const [task='help',engine,...flags]=process.argv.slice(2)
const capture=flags.includes('--capture')
const dir=engine||process.env.UE59_ROOT
function run(cmd,args,cwd,limit){
 // Editor-only run. Do not probe packaging toolchains from this child process.
 const childEnv=cmd===process.execPath?process.env:{...process.env,UE_SKIP_UBT_SDK_SETUP:'1'}
 const p=spawnSync(cmd,args,{cwd,env:childEnv,windowsHide:true,stdio:'inherit',...(limit?{timeout:limit}:{})})
 if(p.error)throw p.error
 if(p.status!==0)throw Error('Child process failed, exit code '+p.status)
}
const js=(args)=>run(process.execPath,args,R,90000)
function checks(){
 js(['--test','--test-reporter=spec','Author/logic.test.mjs'])
}
if(task==='proof'){
 checks()
 const starter=readFileSync(join(root,'Evidence','starter.txt'),'utf8').trim().split(/\r?\n/)
 assert.deepEqual(starter,['KW/STARTER/BOOT','KW/STARTER/DONE'])
 console.log('PASS | archived Chart Room boot markers')
 for(const name of ['audit','keys','probe','show','rate30','rate120'])js(['Author/check-native.mjs',name,join(root,'Evidence',name+'.txt')])
 console.log('Archived records agree with the model. No new engine run in proof mode.')
 process.exit(0)
}
if(!['play','demo','starter','test'].includes(task)||!dir){
 console.log('node kelpwake.mjs play|demo|starter|test "<UE_5.9 folder>" [--capture] [--show]')
 console.log('node kelpwake.mjs proof')
 process.exit(task==='help'?0:2)
}
const ue=resolve(dir,'Engine')
const v=JSON.parse(readFileSync(join(ue,'Build','Build.version'),'utf8').replace(/^\uFEFF/,''))
assert.ok(v.MajorVersion===5&&v.MinorVersion===9,'This project targets Unreal Engine 5.9')
console.log('UE '+[v.MajorVersion,v.MinorVersion,v.PatchVersion].join('.')+' CL '+v.Changelist+' | '+process.platform+' '+process.arch+' | Node '+process.version)
const exe=join(ue,'Binaries','Win64',task==='test'?'UnrealEditor-Cmd.exe':'UnrealEditor.exe')
assert.ok(existsSync(exe),'Expected a local Windows Unreal Editor 5.9 installation')
const basic=['-game','-windowed','-NoSplash','-NoP4','-NoAnalytics','-NoLiveCoding','-culture=en','-NoScreenMessages','-d3d12']
const project=base=>join(base,'Kelpwake.uproject')
if(task!=='test'){
 const cwd=task==='starter'?S:R
 run(exe,[project(cwd),...basic,'-ResX=1280','-ResY=720',...(task==='demo'?['-KelpDemo']:[])],cwd)
 process.exit(0)
}
checks()
const saved=join(R,'Saved','QA')
mkdirSync(saved,{recursive:true})
const home=mkdtempSync(join(saved,'run-'))
const cache=resolve(process.env.KELP_DDC||join(tmpdir(),'KelpwakeDDC59'))
assert.ok(cache.length<115,'Use a short absolute path for the KELP_DDC environment variable')
const silent=['-RenderOffscreen','-ForceRes','-Unattended','-NoSound','-UseFixedTimeStep','-FPS=60','-NoTrace','-NoTraceServer','-NoStartupMovies','-NoCompile','-NoCompileEditor','-NoAssetRegistryCache','-NoLogTimes','-corelimit=5','-NoSourceControl','-NoRemoteControl','-NoCrashDialog','-NoVSync','-NoHMD','-NoXGE','-NoSteam','-norhithread','-NoZenAutoLaunch','-DDC=(InstalledEnginePak,Local)','-LocalDataCachePath='+cache,'-ExecCmds=t.MaxFPS 30']
const suites=[['starter',S,1152,648,'-KelpCapture'],['keys',R,1024,768,'-KelpKeys'],['probe',R,1280,720,'-KelpProbe'],['audit',R,1280,720,'-KelpAudit -KelpDeep']]
if(flags.includes('--show'))for(const name of ['show','rate30','rate120'])suites.push([name,R,1280,720,'-KelpDemo -KelpRate'])
for(const [name,base,w,h,opt] of suites){
 const file=join(home,name+'.log')
 const fps={rate30:30,rate120:120}[name]||60
 console.log('Run '+name+' | '+w+'x'+h+' | '+opt+' | fixed '+fps+' Hz')
 const args=[project(base),...basic,...silent,'-ResX='+w,'-ResY='+h,'-abslog='+file,...opt.split(' ')]
 args[args.indexOf('-FPS=60')]='-FPS='+fps
 if(name==='show'){
   args[args.indexOf('-NoSound')]='-DeterministicAudio'
   args.push('-LogCmds=LogAudioMixer Verbose')
 }else if(capture&&['probe','audit','keys'].includes(name))args.push('-KelpCapture')
 run(exe,args,base,480000)
 if(name==='starter'){
   const log=readFileSync(file,'utf8')
   assert.doesNotMatch(log,/LogScript: Warning:|Log\w+: (?:Fatal|Error):|Accessed None|Blueprint Runtime Error|Ensure condition failed:/i)
   const lines=log.split(/\r?\n/).filter(row=>row.includes('KW/')).map(row=>row.slice(row.indexOf('KW/')).trim())
   assert.deepEqual(lines,['KW/STARTER/BOOT','KW/STARTER/DONE'])
   writeFileSync(join(home,'starter.txt'),lines.join('\n')+'\n',{flag:'wx'})
   console.log('PASS | starter loaded through its configured GameMode')
 }else js(['Author/check-native.mjs',name,file,join(home,name+'.txt')])
 if(name==='show'){
   const log=readFileSync(file,'utf8')
   assert.match(log,/Initializing audio mixer using platform API: 'NonRealtime'/)
   const sounds=['Jet','Ping','Burst','Hull','Relay','Rise']
   const lines=log.split(/\r?\n/).map(l=>l.match(/Initializing mixer source voice: (S_\w+)\s*$/)?.[1]).filter(x=>x)
   const counts=sounds.map(s=>[s,lines.filter(n=>n==='S_'+s).length])
   assert.ok(counts.every(([,n])=>n>0),'One or more mixer voices never started')
   console.log('PASS | offline UE mixer | '+counts.map(([k,n])=>k+' '+n).join(' | '))
 }
}
console.log('PASS | both projects launched | fresh traces in the latest Reference/Saved/QA/run-* folder')
