import {Vector3} from 'three'
import {palette,sample,shotsFor} from './reveal.mjs'
import {build,finishes} from './model.mjs'
import {createScene} from './scene.mjs'

const canvas=document.querySelector('canvas')
canvas.addEventListener('webglcontextlost',()=>location.replace('handheld.html'))

let direct=location.hash==='#portfolio'
const finishKey='pocketwave.finish'
let saved=''
try{saved=localStorage.getItem(finishKey)}catch{}
const requested=new URLSearchParams(location.search).get('finish')||saved
const preset=finishes.findIndex(([name])=>name.toLowerCase()===requested)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let savedMotion=false
try{savedMotion=JSON.parse(localStorage.getItem('pocketwave.preferences'))?.reduced===true}catch{}
const reduced={get matches(){return savedMotion||motion.matches}}
// Keep the picker usable before the LCD takes over controller input.
function navigatePicker(){
 const buttons=[...document.querySelectorAll('#palette button,#portfolio')]
 let last=''
 function move(step){
  const current=buttons.indexOf(document.activeElement)
  buttons[current<0?0:(current+step+buttons.length)%buttons.length].focus()
 }
 function key(event){
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   event.preventDefault()
   move(event.key==='ArrowLeft'?-1:1)
  }
 }
 function poll(){
  if(!buttons[0].isConnected||buttons[0].closest('[inert]')){
   window.removeEventListener('keydown',key)
   return
  }
  const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping==='standard')
  if(pad&&!document.hidden){
   const action=pad.buttons[0].pressed?'select':
    pad.buttons[14].pressed||pad.axes[0]<-.6?'left':
    pad.buttons[15].pressed||pad.axes[0]>.6?'right':''
   if(action&&action!==last){
    if(action==='select')buttons[Math.max(0,buttons.indexOf(document.activeElement))].click()
    else move(action==='left'?-1:1)
   }
   last=action
  }
  requestAnimationFrame(poll)
 }
 window.addEventListener('keydown',key)
 requestAnimationFrame(poll)
}
let color=preset>=0?preset:direct?0:await new Promise(resolve=>{
 document.querySelector('#portfolio').onclick=()=>{
  direct=true
  document.documentElement.dataset.direct='1'
  resolve(0)
 }
 palette(async (index,name,button)=>{
  const picker=document.querySelector('main')
  if(picker.inert)return
  picker.inert=true
  if(!reduced.matches){
   button.querySelector('i').animate([
    {transform:'scale(1)'},{transform:'scale(.88)',offset:.22},{transform:'scale(1.22)'}
   ],{duration:480,easing:'ease-out',fill:'forwards'})
   await picker.animate([{opacity:1},{opacity:0}],{
    delay:100,duration:420,easing:'ease-in-out',fill:'forwards'
   }).finished
  }
  remember(index)
  resolve(index)
 })
 navigatePicker()
})
function remember(index){
 try{localStorage.setItem(finishKey,finishes[index][0].toLowerCase())}catch{}
}
document.body.replaceChildren(canvas)
document.body.style.setProperty('--light',finishes[color][1])
const {scene,camera,renderer,bounce}=createScene(canvas)
const portrait=matchMedia('(max-aspect-ratio: 11/10)')
const models=new Map()
let model,raf,distance,shots
let mounted=false
let showcasing=!direct&&preset<0&&!reduced.matches
window.addEventListener('resize',resize)
resize()
if(showcasing)await showcase()

function showcase(){
 const approach=1550,hold=250,tour=5300
 const skip=document.createElement('button')
 skip.id='skip'
 skip.textContent='Skip'
 document.body.append(skip)
 return new Promise(resolve=>{
  let start,id
  function finish(){
   cancelAnimationFrame(id)
   skip.remove()
   canvas.style.opacity='1'
   showcasing=false
   camera.position.z=distance
   model.device.rotation.set(0,0,0)
   model.device.position.set(0,-.1,0)
   model.pulse(.5)
   renderer.render(scene,camera)
   resolve()
  }
  function animate(now){
   start??=now
   const elapsed=now-start
   const t=Math.max(0,Math.min(1,(elapsed-approach-hold)/tour))
   if(t===1||reduced.matches)return finish()
   let [yaw,tilt,zoom,x,y]=sample(shots,t)
   if(elapsed<approach){
    const u=elapsed/approach
    // Accelerate directly into the opening shot and brake without overshooting.
    const dive=u*u*u*(4-3*u)
    zoom=.13+(zoom-.13)*dive
    yaw*=dive
    tilt*=dive
    x*=dive
    y*=dive
    canvas.style.opacity=String(Math.min(1,elapsed/220))
   }else canvas.style.opacity='1'
   model.device.rotation.set(tilt,yaw,0,'YXZ')
   model.device.position.set(x,y-.1,0)
   camera.position.z=distance/zoom
   model.pulse(0)
   renderer.render(scene,camera)
   id=requestAnimationFrame(animate)
  }
  skip.onclick=finish
  id=requestAnimationFrame(animate)
 })
}

// Keep the portfolio in its own document so its media queries, canvas drawing,
// input handling and accessible controls all run at the actual viewport size.
const frame=document.createElement('iframe')
frame.title='Pocketwave CJ-01'
frame.style.visibility='hidden'
frame.src='handheld.html'
await new Promise(resolve=>{
 frame.onload=resolve
 document.body.append(frame)
})
const doc=frame.contentDocument
const lcd=doc.querySelector('#lcd'),power=doc.querySelector('#power')
if(!lcd||!power)throw new Error('Handheld failed to load')
const controls={power}
for(const button of doc.querySelectorAll('[data-key]'))controls[button.dataset.key]=button
const style=doc.createElement('style')
style.textContent=`
 body{background:transparent}
 body .device{position:fixed;inset:0;width:100%;height:100%;display:block}
 .device main,.device .rail,.device .system,.device .dpad,.device .ab,.device .bezel{
  display:contents!important;visibility:hidden
 }
 .device.off{cursor:grab;touch-action:none;user-select:none}
 .device.off.dragging{cursor:grabbing}
 .device.off.inspecting #lcd{visibility:hidden}
 .device.off.inspecting [data-key]{pointer-events:none!important}
 .device #lcd{visibility:visible;box-shadow:none;inset:auto}
 .device :is(#power,[data-key]){
  all:unset!important;position:absolute!important;visibility:visible!important;
  -webkit-tap-highlight-color:transparent!important;
  color:transparent!important;cursor:pointer!important;touch-action:none!important;
  z-index:10!important;user-select:none!important
 }
 .device :is(#power,[data-key]):focus-visible{outline:2px solid #78ffd2!important;border-radius:8px!important}
 .device :is(#power,[data-key]):disabled{cursor:default!important}
 .device :is(#power,[data-key])::before,.device :is(#power,[data-key])::after,#power>*{display:none!important}
`
doc.head.append(style)

const shell=doc.querySelector('.device')
let drag,aligning=false,pendingPower,yaw=0,tilt=0
const off=()=>power.getAttribute('aria-checked')==='false'
const wrap=angle=>Math.atan2(Math.sin(angle),Math.cos(angle))
function pose(){
 const {device,w,h,targets}=model
 device.rotation.set(tilt,yaw,0,'YXZ')
 const inspecting=!!(yaw||tilt)
 shell.classList.toggle('inspecting',inspecting)
 device.updateMatrixWorld()
 // Fit the rotated shell in the view frustum, including the raised shoulders.
 camera.position.z=distance
 if(inspecting){
  const slope=Math.tan(camera.fov*Math.PI/360)
  for(const x of [-w/2,w/2])for(const y of [-h/2,h/2+.2])for(const z of [-.48,.54]){
   const point=new Vector3(x,y,z).applyMatrix4(device.matrixWorld)
   const extent=Math.max(Math.abs(point.x)/camera.aspect,Math.abs(point.y))
   camera.position.z=Math.max(camera.position.z,point.z+extent/(.98*slope))
  }
 }
 camera.updateMatrixWorld()
 // Project the switch endpoints so the hit area follows its angle and depth.
 const [x,y,z,,height]=targets.power
 const project=offset=>new Vector3(x,y+offset,z).applyMatrix4(device.matrixWorld).project(camera)
 const top=project(height/2),bottom=project(-height/2)
 const targetWidth=Math.max(40,Math.abs(top.x-bottom.x)*innerWidth/2+24)
 const targetHeight=Math.max(44,Math.abs(top.y-bottom.y)*innerHeight/2)
 const rect={
  left:(2+top.x+bottom.x)*innerWidth/4-targetWidth/2,
  top:(2-top.y-bottom.y)*innerHeight/4-targetHeight/2,
  width:targetWidth,height:targetHeight
 }
 for(const [key,value] of Object.entries(rect))power.style.setProperty(key,value+'px','important')
 // Don't turn an occluded switch into a hidden target on the face of the LCD.
 power.style.setProperty('pointer-events',Math.sin(yaw)>.28?'none':'auto','important')
 invalidate()
}
function align(done){
 if(aligning){if(done)pendingPower=done;return true}
 drag=null
 shell.classList.remove('dragging')
 if(!yaw&&!tilt)return false
 aligning=true
 pendingPower=done
 const start=performance.now(),fromYaw=yaw,fromTilt=tilt
 const duration=360+180*Math.abs(yaw)/Math.PI
 function step(now){
  const t=reduced.matches?1:Math.min(1,Math.max(0,(now-start)/duration))
  const remaining=1-t*t*(3-2*t)
  yaw=fromYaw*remaining
  tilt=fromTilt*remaining
  pose()
  if(t<1)requestAnimationFrame(step)
  else{
   aligning=false
   const boot=pendingPower
   pendingPower=null
   boot?.()
  }
 }
 requestAnimationFrame(step)
 return true
}
// Frame the top edge in model space so the card follows the slot in either orientation.
function animateCard(action,image,click,done){
 const eject=action==='eject'
 const start=performance.now()
 let id,clicked=false
 const turns=[[0,0],[100,0],[690,1],[1320,1],[1950,0]]
 // Press the seated chip inward, release the spring, then lift it clear.
 const track=eject
  ? [[0,-.5,0,0],[600,-.5,0,0],[700,-.59,0,0],[868,.78,0,0],
     [952,.69,0,0],[1070,1.13,0,0],[1450,5.4,-.42,.26]]
  : [[0,5.4,-.42,.26],[500,5.4,-.42,.26],[880,1.13,0,0],
  [978,1.13,0,0],[1190,-.55,0,0],[1260,-.5,0,0]]
 function finish(){
  cancelAnimationFrame(id)
  for(const item of models.values())item.chip.visible=false
  model.device.position.set(0,-.1,0)
  pose()
  cancelAnimationFrame(raf)
  draw()
  frame.style.opacity='1'
  done()
 }
 function step(now){
  const t=Math.max(0,now-start)
  if(t>=1950||reduced.matches){finish();return}
  const [turn]=sample(turns,t)
  const [rise,drift,angle]=sample(track,Math.min(t,track.at(-1)[0]))
  const {device,chip,h}=model
  model.labelCard(image)
  device.rotation.set(.59*turn,-.4*turn,-.065*turn,'YXZ')
  const center=new Vector3(0,h/2+.54,0).applyQuaternion(device.quaternion)
  device.position.set(0,-.1,0).lerp(center.negate(),turn)
  const close=Math.max(3.8,3.85/camera.aspect)/(2*Math.tan(camera.fov*Math.PI/360))
  camera.position.z=distance+(close-distance)*turn
  chip.visible=eject?t<1450:t>500
  chip.position.set(drift,h/2+rise,0)
  chip.rotation.set(0,angle,angle)
  if(!clicked&&t>=(eject?700:1190)){clicked=true;click()}
  invalidate()
  id=requestAnimationFrame(step)
 }
 frame.style.opacity='0'
 id=requestAnimationFrame(step)
 return finish
}
frame.contentWindow.pocketwaveShell={
 animateCard,
 set reduced(value){savedMotion=value;invalidate()},
 get name(){return finishes[color][0]},
 cycle(delta){
  color=(color+delta+finishes.length)%finishes.length
  remember(color)
  model.finish(color)
  document.body.style.setProperty('--light',finishes[color][1])
  invalidate()
 },
 align
}
shell.addEventListener('pointerdown',e=>{
 if(!off()||aligning||drag||!e.isPrimary||e.button!==0||power.contains(e.target)||e.target.closest('[data-key]')||lcd.classList.contains('powerDown'))return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,tilt}
 shell.setPointerCapture(e.pointerId)
 shell.classList.add('dragging')
})
shell.addEventListener('pointermove',e=>{
 if(drag?.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<4)return
 drag.moved=true
 yaw=wrap(drag.yaw+dx*2*Math.PI/innerWidth)
 tilt=Math.max(-1.35,Math.min(1.35,drag.tilt+dy*Math.PI/innerHeight))
 pose()
})
shell.addEventListener('pointerup',e=>{
 if(drag?.id===e.pointerId&&!drag.moved)align()
})
shell.addEventListener('lostpointercapture',e=>{
 if(drag?.id!==e.pointerId)return
 drag=null
 shell.classList.remove('dragging')
})
function draw(now=performance.now()){
 raf=0
 const held=new Set(Object.keys(controls).filter(k=>controls[k].classList.contains('hit')))
 const on=power.getAttribute('aria-checked')==='true'
 model.actuate(held,on)
 const pulse=!on&&!reduced.matches
 model.pulse(pulse ? .5+.5*Math.sin(now*.0024) : 1)
 renderer.render(scene,camera)
 if(pulse&&!document.hidden)invalidate()
}
function invalidate(){
 if(!raf)raf=requestAnimationFrame(draw)
}
function resize(){
 if(model)scene.remove(model.device)
 const tall=portrait.matches
 if(!models.has(tall))models.set(tall,build(tall))
 model=models.get(tall)
 model.finish(color)
 scene.add(model.device)
 const {w,h,device}=model
 const width=innerWidth,height=innerHeight
 renderer.setSize(width,height,false)
 camera.aspect=width/height
 const focal=height/2/Math.tan(camera.fov*Math.PI/360)
 const available=tall?width*.94:Math.min(width*.93,height*1.7,1460)
 camera.position.z=.49+focal/Math.min(available/w,height*.96/(h+.22))
 distance=camera.position.z
 camera.far=Math.max(140,distance/.13+10)
 camera.updateProjectionMatrix()
 device.position.set(0,-.1,0)
 device.rotation.set(0,0,0)
 if(showcasing){
  // Pull back for the turn, then settle at the exact playable scale.
  shots=shotsFor(tall,distance)
  for(const shot of shots.slice(2,-1))shot[3]*=.82
  return
 }
 if(!mounted)return
 // Project each front-facing plane at its own depth, in CSS pixels.
 function place(node,[x,y,z,w,h]){
  const scale=focal/(camera.position.z-z)
  const rect={left:width/2+(x-w/2)*scale,top:height/2-(y+device.position.y+h/2)*scale,width:w*scale,height:h*scale}
  for(const [name,value] of Object.entries(rect))node.style.setProperty(name,value+'px','important')
  if(node===lcd)node.style.borderRadius=.096*scale+'px'
 }
 place(lcd,model.display)
 for(const [key,target] of Object.entries(model.targets))if(key!=='power')place(controls[key],target)
 pose()
}
const observer=new MutationObserver(invalidate)
for(const node of Object.values(controls))observer.observe(node,{attributes:true,attributeFilter:['class','aria-checked']})
doc.addEventListener('pointermove',event=>{
 if(event.pointerType!=='mouse'||reduced.matches)return
 bounce.position.set(-4.8+2*(event.clientX/innerWidth-.5),3.5-2*(event.clientY/innerHeight-.5),2.8)
 invalidate()
})
document.addEventListener('visibilitychange',invalidate)
frame.contentWindow.theme()
mounted=true
resize()
frame.style.opacity='1'
frame.style.visibility='visible'
frame.contentWindow.focus()
if(direct)frame.contentWindow.setPower(true,true)
