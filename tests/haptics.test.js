const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const source=fs.readFileSync(require.resolve('../game.js'),'utf8')
function setup(){
 const pulses=[]
 const env={
  preferences:{haptics:true},document:{hidden:false},
  navigator:{vibrate:ms=>pulses.push(ms)}
 }
 vm.runInNewContext(source.slice(source.indexOf('function haptic('),source.indexOf('power.onclick=')),env)
 return {...env,pulses}
}
test('navigation, confirmation and power have distinct short pulses',()=>{
 const {haptic,pulses}=setup()
 for(const key of ['up','a','power'])haptic(key)
 assert.deepEqual(pulses,[8,14,24])
})
test('gamepad presses use only the controller motor and respect the toggle',()=>{
 const {haptic,pulses,preferences,document}=setup()
 const calls=[]
 const pad={vibrationActuator:{playEffect:(type,params)=>calls.push([type,params.duration])}}
 haptic('a',pad)
 preferences.haptics=false
 haptic('power',pad)
 haptic('a')
 preferences.haptics=true
 document.hidden=true
 haptic('right',pad)
 haptic('up')
 assert.deepEqual(calls,[['dual-rumble',42]])
 assert.deepEqual(pulses,[])
})
test('unsupported or blocked vibration never interrupts input',()=>{
 const {haptic,navigator,pulses}=setup()
 haptic('a',{})
 haptic('a',{vibrationActuator:{playEffect:()=>Promise.reject(new Error('unsupported'))}})
 delete navigator.vibrate
 haptic('up')
 navigator.vibrate=()=>{throw new Error('blocked')}
 haptic('a')
 assert.deepEqual(pulses,[])
})
