const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const synth=fs.readFileSync(require.resolve('../synth.js'),'utf8')
const game=fs.readFileSync(require.resolve('../game.js'),'utf8')
test('each hardware sample has a separate quarter-second mono PCM slot',()=>{
 const bank=fs.readFileSync(require.resolve('../hardware.wav'))
 assert.equal(bank.readUInt16LE(22),1)
 assert.equal(bank.readUInt32LE(24),24000)
 assert.equal(bank.readUInt16LE(34),16)
 assert.equal(bank.length,44+8*12000)
 for(let i=44;i<bank.length;i+=12000)assert.ok(bank.subarray(i,i+12000).some(Boolean))
})
test('disabled startup and hardware stay silent even with interface tones enabled',()=>{
 let creations=0
 class AudioContext{constructor(){creations++;throw Error('unavailable')}}
 const env={document:{hidden:false},preferences:{hardware:false,startup:false,sounds:'Glass'},
  fetch:async()=>({ok:false}),window:{AudioContext},AudioContext,soundContext:null}
 const fx=vm.runInNewContext(synth.slice(synth.indexOf('function deviceAudio('))+"\ndeviceAudio('hardware.wav')",env)
 fx.hardware('on')
 fx.stage('ocean',3.4)
 assert.equal(creations,0)
 env.preferences.hardware=true
 fx.hardware('on')
 assert.equal(creations,1)
})
test('one click per physical down and release even when held',()=>{
 const calls=[]
 const env={effects:{hardware:(...args)=>calls.push(args)},controls:[],window:{addEventListener(){}},document:{addEventListener(){}}}
 vm.runInNewContext(game.slice(game.indexOf('const pressedKeys='),game.indexOf('function glow(')),env)
 env.depress(1,'left');env.depress(1,'left');env.lift(1);env.lift(1)
 assert.deepEqual(calls,[['left'],['left',true]])
})
