const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const art=fs.readFileSync(require.resolve('../art.js'),'utf8')
const game=fs.readFileSync(require.resolve('../game.js'),'utf8')

test('auto scenery uses local hours and wraps through midnight',()=>{
 const period=vm.runInNewContext(art+'\nskyPeriod')
 assert.deepEqual([0,4,5,9,10,16,17,19,20,23].map(period),
  ['Night','Night','Dawn','Dawn','Day','Day','Sunset','Sunset','Night','Night'])
})
test('achievements persist, unlock Explorer after all six apps and survive blocked storage',()=>{
 let data=null
 const storage={getItem:()=>data,setItem:(key,value)=>{data=value}}
 const script=game.split('\n')[0]+'\n'+game.slice(game.indexOf('const milestones='),game.indexOf('function showAwards('))+'\n;({apps,earn,progress})'
 const read=localStorage=>vm.runInNewContext(script,{localStorage})
 const {apps,earn,progress}=read(storage)
 for(const [,id] of apps.slice(0,-1))earn('app-'+id)
 assert.equal(progress.has('explorer'),false)
 earn('app-'+apps.at(-1)[1])
 assert.ok(read(storage).progress.has('explorer'))
 const visit=read({})
 visit.earn('space')
 assert.ok(visit.progress.has('space'))
})
test('silent system cues do not create an audio context',()=>{
 let created=0
 const cue=vm.runInNewContext(game.slice(game.indexOf('let soundContext'),game.indexOf('const preferences='))+'\ncue',
  {preferences:{sounds:'Off'},window:{AudioContext:true},document:{hidden:false},performance:{now:()=>100},AudioContext:class{constructor(){created++}}})
 cue('on')
 assert.equal(created,0)
})
