import {powerGuide} from './power-guide.mjs'
import {Vector3} from 'three'
import {palette,sample} from './reveal.mjs'
import {build,finishes} from './model.mjs'
import {createScene} from './scene.mjs'

const el=s=>document.querySelector(s)
const rig=el('#rig'),hint=el('#hint'),bg=el('#backdrop')
const canvas=el('#view')
canvas.addEventListener('webglcontextlost',()=>location.replace('handheld.html'+(direct?'#portfolio':'')))

let direct=location.hash==='#portfolio'
const finishKey='pocketwave.finish'
let saved=''
try{saved=localStorage.getItem(finishKey)}catch{}
const requested=location.hash==='#enter'?'':saved
let preset=finishes.findIndex(([name])=>name.toLowerCase()===requested)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let savedMotion=false
try{savedMotion=JSON.parse(localStorage.getItem('pocketwave.preferences'))?.reduced===true}catch{}
const reduced={get matches(){return savedMotion||motion.matches}}
const showroom=document.body.hasAttribute('data-showroom')
const portrait=matchMedia('(max-aspect-ratio: 11/10)')
const models=new Map()
let model,raf,distance,mounted=false,restScale=.96
let color=Math.max(0,preset),showcasing=true,pick=false
let scene,camera,renderer,room,inspectionFrame,renderWalk
let backdrop,stopShowroomAudio
function stage(name){
 if(document.body.dataset.stage===name)return
 if(name==='play')stopShowroomAudio?.()
 document.body.dataset.stage=name
 // Match the upper edge of the backdrop after each view's power dimming.
 const powered=showroom?'#484950':'#444445'
 const darkRoom=showroom&&['opening','pick','seal','return'].includes(name)
 window.setPageColor(name==='play'?powered:darkRoom?'#101013':'#fcfcff')
 hint.textContent=''
 document.body.classList.toggle('still',reduced.matches)
}
function remember(index){
 try{localStorage.setItem(finishKey,finishes[index][0].toLowerCase())}catch{}
}


if(!showroom){
 // Keep the picker usable before the LCD takes over controller input.
 function navigatePicker(){
  const buttons=[...document.querySelectorAll('#palette button,#portfolio,#show')]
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
 color=preset>=0?preset:direct?0:await new Promise(resolve=>{
  document.querySelector('#portfolio').onclick=()=>{
   direct=true
   document.documentElement.dataset.direct='1'
   resolve(0)
  }
  palette(async (index,name,button)=>{
   const picker=document.querySelector('main')
   if(picker.inert)return
   button.classList.add('pressed')
   picker.inert=true;document.body.dataset.stage='select'
   if(!reduced.matches){
    await picker.animate([{opacity:1},{opacity:0}],{
     delay:110,duration:240,easing:'ease-in-out',fill:'forwards'
    }).finished
   }
   history.replaceState(null,'',location.pathname+location.search)
   remember(index)
   resolve(index)
  })
  for(const b of document.querySelectorAll('#palette button')){
   b.removeAttribute('title')
   for(const event of ['pointerenter','focus'])b.addEventListener(event,()=>{if(!b.closest('[inert]'))document.body.style.setProperty('--light',b.style.getPropertyValue('--shell'))})
  }
  navigatePicker()
  window.illuminate()
 })
 el('main').remove()
 el('#again').onclick=async e=>{
  e.preventDefault()
  if(document.body.inert)return
  document.body.inert=true
  if(!reduced.matches){
   const timing={duration:340,easing:'cubic-bezier(.4,0,.3,1)',fill:'forwards'}
   for(const part of [bg,hint,el('nav')])part.animate([{opacity:1},{opacity:0}],timing)
   await rig.animate([{opacity:1,scale:1},{opacity:0,scale:.86}],timing).finished
  }
  history.replaceState(null,'',location.pathname+location.search+'#refinish')
  location.reload()
 }
 document.body.style.setProperty('--light',finishes[color][1])
  ;({scene,camera,renderer}=createScene(canvas))
  showcasing=!direct&&preset<0&&!reduced.matches
 // Project the three physical shell axes onto a softly blurred ground plane.
 backdrop=function(){
  const {device,w,h}=model
  device.updateMatrixWorld()
  const m=device.matrixWorld.elements
  const px=restScale*innerHeight/(2*Math.tan(camera.fov*Math.PI/360)*(camera.position.z-.49))
  let xx=.32,zz=.38,xz=0
  for(const [axis,len] of [[0,w],[4,h],[8,1.02]]){
   const x=(m[axis]+.11*m[axis+1])*len
   const z=(m[axis+2]-.08*m[axis+1])*len
   xx+=x*x;zz+=z*z;xz+=x*z
  }
  const width=Math.sqrt(xx)
  const depth=Math.sqrt(zz)
  const lift=Math.abs(m[9])
  const bottom=(h/2+.1)*px
  const css=bg.style
  css.setProperty('--shadow-width',Math.min(innerWidth*.94,px*(width*.75+w*.19))+'px')
  css.setProperty('--shadow-depth',Math.min(innerHeight*.22,px*(.58+depth*.133))+'px')
  css.setProperty('--shadow-angle',Math.atan2(.115*xz,xx+3)+'rad')
  css.setProperty('--shadow-x',(innerWidth/2+px*(device.position.x-.058*h*m[4]+.032*xz/width))+'px')
  css.setProperty('--shadow-y',Math.min(innerHeight*.969,innerHeight/2+bottom*(1-.19*lift)+innerHeight*.012)+'px')
  css.setProperty('--shadow-opacity',String(.86-.22*lift))
 }
 window.addEventListener('resize',resize)
 resize()
 const skip=el('#advance')
 if(showcasing){
  stage('lift')
  skip.hidden=false
  await new Promise(resolve=>{
   let start,id
   const done=()=>{cancelAnimationFrame(id);resolve()}
   skip.onclick=done
   function tick(now){
    start??=now
    const t=Math.min(1,(now-start)/2050)
    if(t===1||reduced.matches)return done()
    const u=t*t*(3-2*t), arrival=1-(1-t)**3
    model.device.rotation.set(.27*(1-u),-1.19*(1-u),-.065*(1-u),'YXZ')
    model.device.position.set(.4*(1-arrival),-.1-.76*(1-arrival),0)
    camera.position.z=distance/(.56+.44*arrival)
    canvas.style.opacity=String(Math.min(1,t*6))
    backdrop();model.pulse(0);renderer.render(scene,camera)
    id=requestAnimationFrame(tick)
   }
   id=requestAnimationFrame(tick)
  })
 }
 skip.remove()
 canvas.style.opacity=1
 showcasing=false
 resize()
 rig.style.transition='none'
 stage('rest')
 rig.style.transform='';bg.style.filter=''
 requestAnimationFrame(()=>requestAnimationFrame(()=>{rig.style.transition='';bg.style.transition=''}))
 camera.position.z=distance
 model.device.rotation.set(0,0,0);model.device.position.set(0,-.1,0)
 renderer.render(scene,camera)
}else{
 const [T,{interior},{galleryAudio}]=await Promise.all([
  import('three'),import('./space.mjs'),import('./showroom-audio.mjs')
 ])
 let sound=galleryAudio()
 stopShowroomAudio=()=>sound.stop()
 let wide=0
 const view=el('#angle')
 view.onclick=async()=>{
  if(!pick||view.disabled)return
  sound.start()
  view.disabled=true
  const start=wide
  await animate(890,t=>{if(pick){wide=lerp(start,1-start,ease(t));renderWalk()}})
  view.textContent=wide?'Close up':'Room view'
  view.disabled=false
 }
 const advance=el('#advance'),choices=el('#choices')
 el('#again').onclick=e=>{e.preventDefault();location.hash='enter';location.reload()}
 scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,140)
 const eye=new T.PerspectiveCamera(55,1,.018,130)
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 room=interior(renderer,scene)
 let lift=0,skip=false
 const ease=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.min(1,Math.max(0,t))
 function configure(u=0){
  const a=innerWidth/innerHeight
  const tall=portrait.matches
  eye.aspect=a
  eye.fov=Math.max(lerp(37,45,u),2*Math.atan(lerp(.250,.271,u)/a)*180/Math.PI)
  eye.position.set((tall?.145:.241)*(1-u),lerp(1.47,1.317,u),lerp(.892,tall?.69:.53,u))
  eye.lookAt(0,lerp(1.083,1.297,u)+.035*Math.sin(u*Math.PI),lerp(.165,0,u))
  if(wide){
   eye.fov=lerp(eye.fov,Math.max(61,Math.min(83,54/a)),wide)
   eye.position.lerp(new T.Vector3(.23,1.64,2.94),wide)
   eye.lookAt(0,lerp(lerp(1.083,1.297,u),1.23,wide),lerp(.165*(1-u),0,wide))
  }
  if(u>0){
   eye.fov=lerp(Math.max(61,Math.min(83,54/a)),Math.max(54,2*Math.atan(.455/a)*180/Math.PI),u)
   eye.position.set(.23*(1-u),1.64+.12*u,2.94+.61*u)
   eye.lookAt(0,1.23-.16*u,0)
  }
  eye.updateProjectionMatrix();eye.updateMatrixWorld()
 }
 renderWalk=function(){
  configure()
  model.device.visible=false
  renderer.render(scene,eye)
 }
 function approach(point,amount){
  const end=portrait.matches?.56:.427
  return point.lerp(eye.position,1-Math.pow(end/3.55,amount))
 }
 backdrop=function(){
  room.hall.visible=false
  bg.style.opacity=0
  document.body.style.setProperty('--shade',.85)
  const {scale,raise}=inspectionFrame()
  rig.style.setProperty('--scale',scale)
  rig.style.setProperty('--raise',raise*innerHeight+'px')
 }
 inspectionFrame=function(){
  // Use the same framing for the last reveal frame and switch tracking.
  const pixels=innerHeight/(2*Math.tan(camera.fov*Math.PI/360)*(distance-.49))
  const scale=Math.min(.94,(innerWidth-24)/(pixels*(model.w+.1)),
    (innerHeight-(innerHeight<510?52:78))/(pixels*(model.h+.22)))
  return {scale:Math.max(.48,scale),raise:-.026}
 }
 // Blend in camera space, matching the CSS scale and vertical offset of the live LCD.
 const handoffCamera=camera.clone()
 function renderApproach(d,t){
  const pos=d.position.clone().applyMatrix4(eye.matrixWorldInverse)
  const rotation=eye.quaternion.clone().invert().multiply(d.quaternion)
  const {scale,raise}=inspectionFrame()
  const projection=handoffCamera.projectionMatrix
  projection.copy(eye.projectionMatrix)
  const m=projection.elements
  const magnification=scale/Math.tan(camera.fov*Math.PI/360)
  const endHeight=magnification/distance
  const startHeight=.03*m[5]/-pos.z
  const height=lerp(startHeight,endHeight,t)
  const targetY=lerp(pos.y*m[5]/-pos.z,-2*raise-.1*endHeight,t)
  const targetX=pos.x*m[0]/-pos.z*(1-t)
  d.visible=false
  renderer.render(scene,eye)
  if(bg.width!==canvas.width||bg.height!==canvas.height){bg.width=canvas.width;bg.height=canvas.height}
  bg.getContext('2d').drawImage(canvas,0,0)
  bg.style.opacity=1-t
  document.body.style.setProperty('--shade',.85*t)
  d.visible=true
  room.hall.visible=false
  const zoom=lerp(m[5],magnification,t)
  m[5]=zoom;m[0]=zoom/eye.aspect
  m[9]=2*raise*t
  handoffCamera.projectionMatrixInverse.copy(projection).invert()
  handoffCamera.position.z=distance
  d.position.set(targetX*eye.aspect/height,(targetY+m[9])/height,distance-zoom/height)
  d.quaternion.copy(rotation).slerp(new T.Quaternion(),t)
  d.scale.setScalar(1)
  renderer.clear()
  renderer.render(scene,handoffCamera)
  renderer.autoClear=true
  room.hall.visible=true
 }
 function animate(ms,cb){
  return new Promise(resolve=>{
   let start
   function step(now){
    start??=now
    const t=skip||direct||reduced.matches?1:clamp((now-start)/ms)
    cb(t,now)
    if(t<1)requestAnimationFrame(step)
    else resolve()
   }
   requestAnimationFrame(step)
  })
 }
 function choose(i){
  color=i;model.finish(i);room.paint(i,'select')
  renderWalk()
 }
 let heldDepth=0
 async function select(){
  stage('pick');advance.hidden=true
  choices.hidden=false
  const ray=new T.Raycaster()
  function over(e){
   ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),eye)
   const hit=ray.intersectObjects(room.touch,false)[0]
   return hit?.object.userData.index??-1
  }
  return new Promise(resolve=>{
   let pointer,downAt,pressFrame
   window.addEventListener('pointerdown',sound.room,true)
   window.addEventListener('keydown',sound.room,true)
   function clear(){
    window.removeEventListener('pointerdown',sound.room,true)
    window.removeEventListener('keydown',sound.room,true)
    cancelAnimationFrame(pressFrame)
    cancelAnimationFrame(pollFrame)
    pointer=undefined
    canvas.onpointerdown=canvas.onpointerup=canvas.onpointermove=null
    canvas.onpointercancel=canvas.onlostpointercapture=null
    window.removeEventListener('blur',cancel)
    window.removeEventListener('keydown',key)
   }
   function cancel(){
    if(pointer===undefined)return
    pointer=undefined
    sound.release()
    cancelAnimationFrame(pressFrame)
    heldDepth=0
    choose(color)
   }
   function done(i){
    if(!pick)return
    if(pointer===undefined)sound.start()

    clear()
    if(i!==color)choose(i)
    remember(i)
    history.replaceState(null,'',location.pathname+location.search)
    pick=false;choices.hidden=true;canvas.style.cursor=''
    resolve()
   }
   function key(e){
    if(pointer!==undefined)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();choose((color+(e.key==='ArrowLeft'?3:1))%4)}
    if(e.key==='Enter'&&document.activeElement===document.body)done(color)
   }
   let pollFrame,lastAction=''
   function poll(){
    if(!pick)return
    const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping==='standard')
    if(pad&&!document.hidden){
     const action=pad.buttons[0].pressed?'select':
      pad.buttons[14].pressed||pad.axes[0]<-.6?'left':
      pad.buttons[15].pressed||pad.axes[0]>.6?'right':''
     if(action&&action!==lastAction){
      if(action==='select')return done(color)
      choose((color+(action==='left'?3:1))%4)
     }
     lastAction=action
    }
    pollFrame=requestAnimationFrame(poll)
   }
   pick=true
   pollFrame=requestAnimationFrame(poll)
   canvas.onpointermove=e=>{
    if(pointer!==undefined||e.pointerType!=='mouse')return
    const i=over(e);canvas.style.cursor=i>=0?'pointer':'default'
    if(i>=0&&i!==color)choose(i)
   }
   canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||pointer!==undefined)return
    const i=over(e)
    if(i<0)return
    sound.start()
    canvas.setPointerCapture(e.pointerId)
    pointer=e.pointerId;downAt=performance.now()
    if(color!==i)choose(i)
    function depress(now){
     heldDepth=reduced.matches?1:1-Math.pow(1-clamp((now-downAt)/78),2)
     if(heldDepth===1)sound.press()
     room.push(i,heldDepth)
     renderWalk()
     if(heldDepth<1)pressFrame=requestAnimationFrame(depress)
    }
    pressFrame=requestAnimationFrame(depress)
   }
   canvas.onpointerup=e=>{
    if(e.pointerId!==pointer)return
    if(over(e)===color)done(color)
    else cancel()
   }
   canvas.onlostpointercapture=canvas.onpointercancel=cancel
   window.addEventListener('blur',cancel)
   window.addEventListener('keydown',key)
   choices.replaceChildren()
   for(const [i,f] of finishes.entries()){
    const b=document.createElement('button');b.textContent=f[0];b.onfocus=()=>choose(i);b.onclick=()=>done(i);choices.append(b)
   }
   el('#portfolio').onclick=()=>{direct=true;document.documentElement.dataset.direct="1";pick=false;choices.hidden=true;clear();resolve()}
   renderWalk()
  })
 }
 room.wake(0,.76)
 room.paint(color,'idle')
 stage('pick')
 window.addEventListener('resize',resize)
 resize()
 advance.onclick=()=>{skip=true;sound.stop()}
 el('#portfolio').onclick=()=>{direct=true;document.documentElement.dataset.direct="1";sound.stop()}
 if(preset<0&&!direct){
  stage('opening')
  const darkEntry=document.documentElement.classList.contains('unlit')&&!reduced.matches
  wide=reduced.matches?0:1
  room.wake(0,darkEntry?0:.76)
  renderWalk()
  window.illuminate()
  if(!reduced.matches){
   advance.hidden=false
   window.addEventListener('pointerdown',sound.room,{once:true})
   window.addEventListener('keydown',sound.room,{once:true})
   await animate(3100,t=>{
    if(darkEntry)room.wake(0,.76*ease(clamp(t/.49)))
    wide=1-ease(clamp((t-.32)/.68));const p=clamp((t-.47)/.53);room.deploy(p);sound.deploy(p);renderWalk()
   })
   window.removeEventListener('pointerdown',sound.room)
   window.removeEventListener('keydown',sound.room)
  }
  if(skip){skip=false;sound=galleryAudio()}
  if(!direct){room.deploy(1);await select()}
 }
 function liftFrame(t,returning=false){
   room.hall.visible=true
   bg.style.opacity=0
   document.body.style.setProperty('--shade',0)
   const elapsed=t
   t=Math.min(1,t*1.53)
   const phase=(a,b)=>ease(clamp((t-a)/(b-a)))
   // Slow pre-turn from inside the pedestal, then a full spin once clear.
   const up=phase(.105,.62)
   const rising=clamp((elapsed-.075)/.335)
   const spin=clamp((elapsed-.41)/.59)
   const yaw=-1.12*(1-rising*rising*(2-rising))+
     2*Math.PI*ease(spin)+(1.12*.59/.335)*spin*(1-spin)**2
   const gate=phase(0,.168)-phase(.62,.787)

   wide=1;room.lighting(color,.56*(1-phase(.67,1)),phase(.012,.13)*(1-phase(.49,.65)))
   room.emerge(gate,phase(.43,.63)*.52)
   {
    room.descend(clamp((elapsed-.524)/.295))
    // Fade the contact shadow with the shell before the doors meet.
    if(returning)room.puff.material.opacity*=ease(up)
    lift=ease(clamp((elapsed-.38)/.62))
   }
   configure(lift)
   const d=model.device
   d.visible=true;d.scale.setScalar(.03)
   const start=1.018-(model.h/2+.27)*.03
   d.position.set(0,lerp(start,1.346,up),0)
   approach(d.position,ease(clamp((elapsed-.51)/.49)))
   d.rotation.set(eye.rotation.x*(ease(clamp((elapsed-.65)/.35))),yaw,0,'YXZ')
   model.pulse(0)
   if(elapsed>.74)renderApproach(d,ease(clamp((elapsed-.74)/.26)))
   else renderer.render(scene,eye)

 }
 async function present(){
  choices.hidden=true
  el('#portfolio').hidden=true
  skip=false
  document.body.style.setProperty('--light',finishes[color][1])
  if(preset<0&&!direct&&!reduced.matches){
   sound.reveal(color)
   stage('seal');advance.hidden=false;const initial=wide
   let contacted=heldDepth===1
   await animate(2400,t=>{
    if(!contacted&&t>=.042){sound.press();contacted=true}
    wide=lerp(initial,1,ease(clamp((t-.39)/.61)))
    const light=clamp((t-.17)/.83)
    room.wake(ease(light)*.79,.76+.24*light)
    room.wave(color,.36*light)
    room.retract(color,t,heldDepth);sound.seal(t);renderWalk()
   })
   await animate(1280,t=>{
    room.wake(.79+.21*ease(t),1)
    room.wave(color,.36+t*.64);room.lighting(color,.56*ease(t),0);renderWalk()
   })
   stage('lift');advance.hidden=false
   await animate(6600,t=>{if(!skip)sound.rise(t);liftFrame(t)})
  }

  if(skip||direct||preset>=0||reduced.matches)sound.stop()
  else sound.settle()
  skip=false;room.wake(1)
  wide=0;room.wave(color,1);room.lighting(color,0,0)
  room.paint(color,'sleep');room.descend(1)
  showcasing=false
  model.device.visible=true
  model.device.scale.setScalar(1)
  resize()
  document.body.style.setProperty('--light',finishes[color][1])
  advance.hidden=true
  rig.style.transition='none'
  stage('rest')
  rig.style.transform='';bg.style.filter=''
  requestAnimationFrame(()=>requestAnimationFrame(()=>{rig.style.transition='';bg.style.transition=''}))
  camera.position.z=distance
  model.device.rotation.set(0,0,0);model.device.position.set(0,-.1,0)
  renderer.render(scene,camera)

 }
 await present()
 const change=el('#return')
 change.onclick=async()=>{
  if(showcasing||!off()||aligning||change.disabled)return
  change.disabled=true
  sound.stop()
  sound=galleryAudio()
  sound.start()
  frame.inert=true
  frame.blur()
  if(yaw||tilt)await new Promise(resolve=>align(resolve))
  showcasing=true
  mounted=false
  cancelAnimationFrame(raf);raf=0
  frame.style.visibility='hidden'
  guide.show(false)
  stage('return')
  advance.textContent='Skip return';advance.hidden=false
  rig.style.transition='none'
  room.hall.visible=true
  direct=false;preset=-1;skip=false
  if(!reduced.matches){
   sound.returning(color)
   await animate(4600,t=>{sound.back(t);liftFrame(1-t,true)})
  }
  model.device.visible=false
  room.descend(0);room.emerge(0,0)
  wide=1
  await animate(1850,t=>{
   wide=1-ease(clamp((t-.14)/.86))
   const light=1-ease(clamp(t/.87))
   // Continue from the last lift frame's exposure as the room goes dark.
   const dim=.56*light
   room.lighting(color,dim,0)
   room.wake(light,.76+.24*light,dim)
   room.wave(color,light)
   const p=clamp((t-.384)/.616)
   room.deploy(p)
   if(!reduced.matches)sound.keys(p)
   renderWalk()
  })
  if(skip)sound=galleryAudio()
  sound.room()
  skip=false;advance.hidden=true;advance.textContent='Skip reveal'
  room.paint(color,'idle')
  heldDepth=0
  view.textContent='Room view'
  el('#portfolio').hidden=false
  history.replaceState(null,'',location.pathname+location.search+'#enter')
  await select()
  await present()
  mounted=true
  frame.inert=false
  frame.style.visibility='visible'
  directOpening=direct
  resize();invalidate()
  change.disabled=false
  frame.contentWindow.focus()
  if(direct)frame.contentWindow.setPower(true,true)
  directOpening=false
 }
}

// Keep the portfolio in its own document so its media queries, canvas drawing,
// input handling and accessible controls all run at the actual viewport size.
const frame=document.createElement('iframe')
frame.title='Pocketwave CJ-01'
frame.style.visibility='hidden'
frame.src='handheld.html'
await new Promise(resolve=>{
 frame.onload=resolve
 rig.append(frame)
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
const guide=powerGuide(rig,power,reduced)
function updateGuide(){
 guide.show(!showcasing&&off()&&!aligning&&!drag&&!directOpening)
}
let directOpening=direct
function pose(){
 const {device,w,h,targets}=model
 device.rotation.set(tilt,yaw,0,'YXZ')
 const inspecting=!!(yaw||tilt)
 shell.classList.toggle('inspecting',inspecting)
 device.updateMatrixWorld()
 if(showroom){
  const footprint=Math.abs(Math.cos(yaw))+.13*Math.abs(Math.sin(yaw))
  const scale=inspectionFrame().scale
  const pixels=innerHeight/(2*Math.tan(camera.fov*Math.PI/360)*(distance-.49))*scale
  document.body.style.setProperty('--floor',Math.min(innerHeight*.94,innerHeight*.474+pixels*(h/2+.1)+15)+'px')
  document.body.style.setProperty('--foot',pixels*w*footprint+'px')
 }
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
 if(!showroom)backdrop()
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
 const switchPoint=new Vector3(w/2+.085,h*.206,.055).applyMatrix4(device.matrixWorld).project(camera)
 if(showroom)restScale=inspectionFrame().scale
 guide.position(switchPoint,restScale,finishes[color][2],Math.sin(yaw)<=.28)
 updateGuide()
 // Don't turn an occluded switch into a hidden target on the face of the LCD.
 power.style.setProperty('pointer-events',Math.sin(yaw)>.28?'none':'auto','important')
 invalidate()
}
function align(done){
 if(aligning){if(done)pendingPower=done;return true}
 drag=null
 shell.classList.remove('dragging');updateGuide()
 if(!yaw&&!tilt)return false
 aligning=true;updateGuide()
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
   boot?.();updateGuide()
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
 openShowroom(){
  const target=new URL('showroom.html',location.href)
  target.hash='lights'
  if(showroom){
   frame.contentWindow.setPower(false)
   el('#return').click()
  }
  else{
   const tab=window.open(target,'pocketwave-showroom')
   if(!tab)location.assign(target)
  }
 },
 set reduced(value){savedMotion=value;document.body.classList.toggle('still',reduced.matches);invalidate()},
 get name(){return finishes[color][0]},
 cycle(delta){
  color=(color+delta+finishes.length)%finishes.length
  remember(color)
  applyColor()
 },
 align
}
function applyColor(){
  if(showroom){room.wave(color,1);room.paint(color,'sleep')}
  backdrop()
  model.finish(color)
  document.body.style.setProperty('--light',finishes[color][1])
  invalidate()
}
// A finish picked in the optional showroom also updates the open portfolio.
window.addEventListener('storage',event=>{
 if(event.key!==finishKey||showcasing)return
 const index=finishes.findIndex(([name])=>name.toLowerCase()===event.newValue)
 if(index<0||index===color)return
 color=index
 applyColor()
 frame.contentWindow.theme()
})
shell.addEventListener('pointerdown',e=>{
 if(!off()||aligning||drag||!e.isPrimary||e.button!==0||power.contains(e.target)||e.target.closest('[data-key]')||lcd.classList.contains('powerDown'))return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,tilt}
 shell.setPointerCapture(e.pointerId)
 shell.classList.add('dragging');updateGuide()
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
 shell.classList.remove('dragging');updateGuide()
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
 if(!showcasing&&!raf)raf=requestAnimationFrame(draw)
}
function resize(){
 if(model)scene.remove(model.device)
 const tall=portrait.matches
 if(!models.has(tall))models.set(tall,build(tall))
 model=models.get(tall)
 if(!showcasing){model.device.scale.setScalar(1);model.device.visible=true}
 model.finish(color)
 scene.add(model.device)
 const {w,h,device}=model
 const width=innerWidth,height=innerHeight
 if(canvas.width!==Math.floor(width*renderer.getPixelRatio())||canvas.height!==Math.floor(height*renderer.getPixelRatio()))renderer.setSize(width,height,false)
 camera.aspect=width/height
 const focal=height/2/Math.tan(camera.fov*Math.PI/360)
 const available=tall?width*.94:Math.min(width*.93,height*1.7,1460)
 const pixels=Math.min(available/w,height*.96/(h+.22))
 camera.position.z=.49+focal/pixels
 if(!showroom){
  restScale=Math.min(.96,(width-46)/(pixels*(w+.09)))
  rig.style.setProperty("--idle-size",restScale)
  const bottom=height/2+pixels*(h/2+.1)*restScale

  document.body.classList.toggle('tight',height-bottom<height*.03+51)
  document.body.classList.toggle('corner',height-bottom<32)
 }
 distance=camera.position.z
 if(!showcasing)backdrop()
 camera.far=Math.max(140,distance/.13+10)
 camera.updateProjectionMatrix()
 device.position.set(0,-.1,0)
 device.rotation.set(0,0,0)
 if(showcasing){if(pick)renderWalk();return}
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
const observer=new frame.contentWindow.MutationObserver(()=>{if(showcasing)return;stage(off()?'rest':'play');updateGuide();invalidate()})
for(const node of doc.querySelectorAll('#power,[data-key]'))observer.observe(node,{attributes:true,attributeFilter:['class','aria-checked']})
document.addEventListener('visibilitychange',invalidate)
frame.contentWindow.theme()
mounted=true
stage(off()?'rest':'play')
resize()
frame.style.opacity='1'
frame.style.visibility='visible'
frame.contentWindow.focus()
if(direct)frame.contentWindow.setPower(true,true)
directOpening=false
