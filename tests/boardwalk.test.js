const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const game=fs.readFileSync(require.resolve('../game.js'),'utf8')
const synth=fs.readFileSync(require.resolve('../synth.js'),'utf8')

test('Boardwalk follows the app and actual Spotify playback, ignoring stale player events',()=>{
 const env={page:'home',preferences:{bgm:true},document:{hidden:false},resting:false,activePlayer:null,
  scenery:()=>'Sunset',lake:{sync(scene){env.scene=scene}},
  bgm:{sync(playing,reset){env.playing=playing;env.reset=reset}}}
 vm.runInNewContext(game.slice(game.indexOf('function syncBoardwalk()'),game.indexOf('// The direct portfolio link')),env)
 for(const page of ['home','work','detail','settings','about','contact','quick','music','record','studio','ready','boot','off']){
  env.page=page
  env.syncBoardwalk()
  assert.equal(env.playing,!['studio','ready','boot','off'].includes(page),page)
  assert.equal(env.scene,page==='ready'?'Sunset':null)
  assert.equal(env.reset,['ready','boot','off'].includes(page),page)
 }
 env.page='record'
 const player=env.activePlayer={}
 env.trackPlayback(player,false)
 assert.equal(env.playing,false)
 env.trackPlayback({},true)
 assert.equal(env.playing,false)
 env.trackPlayback(player,true)
 assert.equal(env.playing,true)
 for(const [object,key] of [[env,'resting'],[env.document,'hidden'],[env.preferences,'bgm']]){
  object[key]=!object[key]
  env.syncBoardwalk()
  assert.equal(env.playing,false)
  object[key]=!object[key]
 }
})
test('one looping source, user activation, mid-loop resume and fresh power cycle',async()=>{
 const positions=[]
 const a={currentTime:0,state:'running',createGain:()=>({gain:{setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(){}},connect(){}}),
  createBufferSource:()=>({connect:node=>node,start:(t,offset)=>positions.push(offset),stop(){}})}
 const env={window:{AudioContext:true,OfflineAudioContext:true},soundContext:a,document:{hidden:false},renderBoardwalk:async()=>({duration:22.5})}
 const loop=vm.runInNewContext(synth.slice(synth.indexOf('function boardwalk()'))+'\nboardwalk()',env)
 loop.sync(true)
 assert.deepEqual(positions,[])
 loop.unlock()
 await new Promise(resolve=>setImmediate(resolve))
 loop.sync(true)
 a.currentTime=27
 loop.sync(false)
 a.currentTime=32
 loop.sync(true)
 loop.sync(false,true)
 loop.sync(true)
 assert.deepEqual(positions,[2.5,9.5,2.5])
})

test('Lakeside uses one scheduler, follows scenery and hands off the current chord',()=>{
 const timers=new Set()
 const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(){}}
 const node=()=>({gain:param,frequency:param,Q:{},connect:n=>n,disconnect(){},start(){},stop(){}})
 const a={currentTime:0,sampleRate:100,resume:async()=>{},createGain:node,createConvolver:node,
  createBiquadFilter:node,createBufferSource:node,createOscillator:node,createBuffer:()=>({getChannelData:()=>new Float32Array(10)})}
 const env={window:{AudioContext:true},soundContext:a,setInterval(fn){timers.add(fn);return fn},
  clearInterval:fn=>timers.delete(fn),setTimeout:fn=>fn()}
 const lake=vm.runInNewContext(synth.slice(synth.indexOf('const scoreChords'))+'\nlakeside()',env)
 lake.sync('Day')
 const [first]=timers
 a.currentTime=1
 first()
 lake.sync('Day')
 assert.deepEqual([...timers],[first])
 lake.sync('Night')
 assert.equal(timers.size,1)
 assert.ok(!timers.has(first))
 lake.puff()
 a.currentTime=11
 assert.equal(lake.sync(null,true),2)
 assert.equal(timers.size,0)
 assert.equal(lake.sync(null),undefined)
})
