const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const game=fs.readFileSync(require.resolve('../game.js'),'utf8')
function clock(){
 const samples=[]
 const env={
  still:{matches:false},page:'ready',resting:false,cartridge:null,document:{hidden:false},
  draw:t=>samples.push(t),requestAnimationFrame:fn=>{env.next=fn}
 }
 vm.runInNewContext(game.slice(game.indexOf('let motionFrame'),game.indexOf('systemMotion.onchange')),env)
 return {samples,env}
}
test('LCD draws every offered frame and keeps the same time across refresh rates',()=>{
 for(const hz of [30,60,75,90,120,144,165,240]){
  const {samples,env}=clock()
  env.frame(0)
  for(let i=1;i<=hz;i++)env.next(i*1000/hz)
  assert.equal(samples.length,hz+1)
  assert.equal(samples.at(-1),1)
  env.next(1540)
  assert.equal(samples.at(-1),1.54)
 }
})
test('LCD skips background, static and game frames and stops for reduced motion',()=>{
 const {samples,env}=clock()
 env.document.hidden=true
 env.frame(10)
 env.document.hidden=false
 env.page='boot'
 env.next(20)
 env.page='detail'
 env.cartridge={}
 env.next(30)
 env.cartridge=null
 env.next(40)
 env.still.matches=true
 env.next=null
 env.frame(50)
 assert.equal(env.next,null)
 assert.deepEqual(samples,[.04])
})
