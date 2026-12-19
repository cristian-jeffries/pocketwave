const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const source=require('node:fs').readFileSync(require.resolve('../synth.js'),'utf8')

function setup(navigator,deny=false){
 const calls=[]
 class AudioContext{
  constructor(){calls.push(navigator.audioSession?.type);this.state='suspended';this.destination='direct'}
  createDynamicsCompressor(){return {threshold:{},ratio:{},connect:node=>calls.push(node),disconnect:()=>calls.push('disconnect')}}
  createMediaStreamDestination(){return {stream:{}}}
  resume(){calls.push('resume');this.state='running';return Promise.resolve()}
 }
 class Audio{
  paused=true
  play(){calls.push('play');this.paused=false;return deny?Promise.reject(new Error('denied')):Promise.resolve()}
  pause(){calls.push('pause');this.paused=true}
 }
 const env={AudioContext,Audio,navigator,clearTimeout,calls}
 vm.runInNewContext('let audio,master;'+source.slice(source.indexOf('let previousSession'),source.indexOf('function note(')),env)
 return env
}
test('Sound Lab selects playback before creating audio and restores it on stop',()=>{
 const session={type:'auto'}
 const {startAudio,releasePlayback,calls}=setup({audioSession:session,userAgent:'iPhone'})
 startAudio()
 startAudio()
 assert.deepEqual(calls,['playback','direct','resume'])
 releasePlayback()
 assert.equal(session.type,'auto')
 startAudio()
 assert.equal(session.type,'playback')
 session.type='ambient'
 releasePlayback()
 assert.equal(session.type,'ambient')
})
test('iOS media fallback uses one route, pauses and restarts',()=>{
 const {startAudio,releasePlayback,calls}=setup({platform:'MacIntel',maxTouchPoints:5})
 startAudio()
 releasePlayback()
 startAudio()
 assert.equal(calls.includes('direct'),false)
 assert.deepEqual(calls.slice(2),['resume','play','pause','play'])
})
test('blocked media playback falls back to the direct output',async()=>{
 const {startAudio,calls}=setup({userAgent:'iPhone'},true)
 startAudio()
 await new Promise(resolve=>setImmediate(resolve))
 assert.deepEqual(calls.slice(-2),['disconnect','direct'])
})
test('unsupported session controls keep ordinary Web Audio',()=>{
 const {startAudio,calls}=setup({})
 startAudio()
 assert.deepEqual(calls,[undefined,'direct','resume'])
})
