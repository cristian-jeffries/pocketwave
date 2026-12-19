import {palette,sample,shotsFor} from './reveal.mjs'
import {build,finishes} from './model.mjs'
import {createScene} from './scene.mjs'

const canvas=document.querySelector('canvas')
canvas.addEventListener('webglcontextlost',()=>location.replace('handheld.html'))

const requested=new URLSearchParams(location.search).get('finish')
const preset=finishes.findIndex(([name])=>name.toLowerCase()===requested)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let savedMotion=false
try{savedMotion=JSON.parse(localStorage.getItem('pocketwave.preferences'))?.reduced===true}catch{}
const reduced={get matches(){return savedMotion||motion.matches}}
// Keep the picker usable before the LCD takes over controller input.
function navigatePicker(){
 const buttons=[...document.querySelectorAll('#palette button')]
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
const color=preset>=0?preset:await new Promise(resolve=>{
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
  resolve(index)
 })
 navigatePicker()
})
document.body.replaceChildren(canvas)
document.body.style.setProperty('--light',finishes[color][1])
const {scene,camera,renderer,bounce}=createScene(canvas)
const portrait=matchMedia('(max-aspect-ratio: 11/10)')
const models=new Map()
let model,raf,distance,shots
let mounted=false
let showcasing=!reduced.matches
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
 .device #lcd{visibility:visible;box-shadow:none;inset:auto}
 .device :is(#power,[data-key]){
  all:unset!important;position:absolute!important;visibility:visible!important;
  color:transparent!important;cursor:pointer!important;touch-action:none!important;
  z-index:10!important;user-select:none!important
 }
 .device :is(#power,[data-key]):focus-visible{outline:2px solid #78ffd2!important;border-radius:8px!important}
 .device :is(#power,[data-key]):disabled{cursor:default!important}
 .device :is(#power,[data-key])::before,.device :is(#power,[data-key])::after,#power>*{display:none!important}
`
doc.head.append(style)

function draw(){
 raf=0
 const held=new Set(Object.keys(controls).filter(k=>controls[k].classList.contains('hit')))
 const on=power.getAttribute('aria-checked')==='true'
 model.actuate(held,on)
 model.pulse(on||reduced.matches?1:.5+.5*Math.sin(performance.now()*.0024))
 renderer.render(scene,camera)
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
 for(const [key,target] of Object.entries(model.targets))place(controls[key],target)
 invalidate()
}
const observer=new MutationObserver(invalidate)
for(const node of Object.values(controls))observer.observe(node,{attributes:true,attributeFilter:['class','aria-checked']})
doc.addEventListener('pointermove',event=>{
 if(event.pointerType!=='mouse'||reduced.matches)return
 bounce.position.set(-4.8+2*(event.clientX/innerWidth-.5),3.5-2*(event.clientY/innerHeight-.5),2.8)
 invalidate()
})
setInterval(()=>{
 if(!document.hidden&&!reduced.matches&&power.getAttribute('aria-checked')==='false')invalidate()
},100)
mounted=true
resize()
frame.style.opacity='1'
frame.style.visibility='visible'
frame.contentWindow.focus()
