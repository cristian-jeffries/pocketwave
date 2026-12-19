const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const source=require('node:fs').readFileSync(require.resolve('../game.js'),'utf8')

function player(){
 const jobs=new Map()
 const cart={pico8_buttons:[0]}
 const env={
  cart,controls:[],inputs:new Map(),timers:new Map(),menu:{hidden:true},ready:true,audio:null,
  performance:{now:()=>0},haptic(){},
  setTimeout(fn,ms){jobs.set(fn,ms);return fn},
  clearTimeout(fn){jobs.delete(fn)}
 }
 const section=source.slice(source.indexOf('function playSpaceDorito('))
 vm.runInNewContext(source.slice(source.indexOf('const cartBits='),source.indexOf('function playSpaceDorito('))+
  section.slice(section.indexOf(' function update()'),section.indexOf(' function dispose()')),env)
 return {...env,mask:()=>cart.pico8_buttons[0],flush(){for(const fn of jobs.keys()){jobs.delete(fn);fn()}}}
}
test('PICO-8 receives simultaneous directions, shoot and boost with independent release',()=>{
 const p=player()
 p.press('left',1);p.press('up','ArrowUp');p.press('a',2);p.press('b','pad-b')
 assert.equal(p.mask(),1|4|16|32)
 p.release(2);p.release('ArrowUp');p.flush()
 assert.equal(p.mask(),1|32)
 p.clear()
 assert.equal(p.mask(),0)
})
test('rapid taps survive a frame and cancelled releases cannot stick or clear a new press',()=>{
 const p=player()
 p.press('right',3);p.release(3);p.release(3)
 assert.equal(p.mask(),2)
 p.press('down',3);p.flush()
 assert.equal(p.mask(),8)
 p.release(3);p.clear();p.press('a',3);p.flush()
 assert.equal(p.mask(),16)
})
