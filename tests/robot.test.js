// Run with node --test tests/robot.test.js. No browser or dependencies needed.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const drawRobot=vm.runInNewContext(fs.readFileSync(require.resolve('../art.js'),'utf8')+'\ndrawRobot')

// Original seated artwork, before the dandelion animation.
const original=`
......kkk..........
.....kmkk..........
......kk...........
.......k...........
....kkkkkkkkkkk....
...kbbbbbbbbbbbk...
..kbkkkkkkkkkkkbk..
.kbkwwwwwwwwwwwkbk.
.kbkwcccccccccckbk.
kkbkwcddddddddckbkk
kmkkwcddddddddckkmk
kmkkwcdmdddmddckkmk
kmkkwcdmdddmddckkmk
kbkkwcddddddddckkbk
.kkkwcccccccccskkk.
...kwwwwsssssssk...
....kkkkkkkkkkk....
.....kwwwwsssk.....
....kwkwcccsskk....
....kwkwcmcsskwk...
....kskwcccssksk...
..kkkkksssssskkk...
.kwwskwwskbbbk.....
.kssskssskbbbk.....
.kkkkkkkkkkkkk.....`.trim().split('\n')
const palette={k:'#11132e',w:'#ffe4b4',c:'#d7c4d7',s:'#8676ac',d:'#202042',b:'#524984',m:'#69ffce'}
function pose(t,time){
 const pixels=new Map(),hands=[]
 function box(x,y,w,h,color){
  const id=Object.keys(palette).find(k=>palette[k]===color)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)pixels.set((y+j)*540+x+i,id||'?')
 }
 function sprite(x,y,map,colors,k){
  if(map==='kwk/ksk/kkk')hands.push([x,y])
  map.split('/').forEach((row,j)=>[...row].forEach((c,i)=>{
   if(colors[c])box(x+i*k,y+j*k,k,k,colors[c])
  }))
 }
 drawRobot(t,time,{sprite,box,dot(){},mint:palette.m})
 return {hands,pixel:(x,y)=>pixels.get(y*540+x)||'.'}
}
test('resting pose matches every original pixel at 2x scale',()=>{
 const {pixel}=pose(0,-1)
 for(let y=0;y<50;y++)for(let x=0;x<38;x++){
  assert.equal(pixel(412+x,144+y),original[y>>1][x>>1],`x=${x}, y=${y}`)
 }
})
test('hands retain their shape and feet stay planted across the cycle',()=>{
 for(let frame=-40;frame<=90;frame++){
  const {hands,pixel}=pose(frame/10+4,frame/10)
  assert.equal(hands.length,2)
  const [[left,top],[right,y]]=hands
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
   assert.equal(pixel(left+i,top+j),pixel(right+i,y+j),`hand at frame ${frame}`)
  }
  for(let j=44;j<50;j++)for(let i=0;i<26;i++){
   assert.equal(pixel(414+i,144+j),original[j>>1][1+(i>>1)])
  }
 }
})
test('only the eyes move while idle',()=>{
 const rest=pose(0,-1)
 for(let frame=1;frame<=60;frame++){
  const {pixel}=pose(frame/10,10+frame/10)
  for(let y=144;y<194;y++)for(let x=412;x<450;x++){
   if(y>=166&&y<170&&x>=424&&x<438)continue
   assert.equal(pixel(x,y),rest.pixel(x,y),`idle frame ${frame} at ${x},${y}`)
  }
 }
})
