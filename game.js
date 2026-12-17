const apps=[['Projects','work'],['Sound Lab','studio'],['Music','music'],['Games','games'],['About','about'],['Contact / CV','contact']]
const aboutPages=[
 ['Designer, developer & musician','<p>I grew up playing Mario Party with my family on the Nintendo 64. Today I design interfaces for vacation rental teams, build small games and turn movement into music with microcontrollers.</p><small>CHANDLER, ARIZONA</small>'],
 ['Experience','<p><b>GenZAI</b> · Frontend developer & UI/UX designer since July 2026</p><p><b>IDIA</b> · Digital navigator since 2024</p>'],
 ['Education','<p>Arizona State University</p><p>BA in Media Arts and Sciences, 2024</p><p>Sound design and music production.</p>'],
 ['Skills & tools','<p><b>Design</b> · UI/UX and prototyping in Figma</p><p><b>Games</b> · HTML, Godot and PICO-8</p><p><b>Music</b> · Ableton Live, Logic Pro and FL Studio</p>']
]
let quickOrigin=null,aboutPage=0
function turnAbout(delta,action=index){
 aboutPage=(aboutPage+delta+aboutPages.length)%aboutPages.length
 change('about',action)
 view.scrollTop=0
}
function launch(i){
 menuPos=i;fromDetail=false;aboutLink=false;quickOrigin=null;project=0;aboutPage=0
 change(apps[i][1])
}
function quickMenu(){
 if(page==='quick')return
 quickOrigin=page==='ready'?null:[page,index]
 change('quick')
}
function icon(c,i){
 const g=c.getContext('2d'),dark='#171329',cream='#fff4d6',mint='#79ffd6',coral='#ff878e',gold='#ffd26b',blue='#89bcff',violet='#ae90ff'
 const box=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)}
 const ring=(x,y,r,k)=>{for(let t=-r;t<=r;t++){let a=Math.floor(Math.sqrt(r*r-t*t));box(x-a,y+t,a*2+1,1,k)}}
 if(i===0){
 box(2,5,28,18,'#a75143');box(3,3,11,4,gold);box(3,5,26,16,gold);box(6,7,20,9,cream);box(1,11,30,10,'#f89351');box(1,11,30,2,gold);box(3,21,26,2,'#e4724a');box(6,15,8,2,cream)
 }else if(i===1){
 box(1,4,30,19,'#65549c');box(2,3,28,18,violet);box(4,5,15,7,dark)
 for(let j=0;j<13;j++)box(5+j,8+Math.round(2*Math.sin(j)),1,1,mint)
 for(let j=0;j<3;j++)ring(22+j*3,8,1,[gold,coral,mint][j])
 for(let j=0;j<8;j++)box(4+3*j,14,2,6,cream)
 for(let j of [1,2,4,5,6])box(3+j*3,14,2,3,dark)
 }else if(i===2){
 ring(14,13,12,dark);ring(14,13,11,'#695a9f');ring(14,13,10,'#292348');ring(14,13,7,'#43396e');ring(14,13,5,coral);ring(14,13,1,cream)
 box(24,1,6,3,mint);box(24,3,2,9,mint);ring(22,12,3,mint);box(7,6,3,1,cream)
 }else if(i===3){
 for(let j=0;j<16;j++)box(4-Math.floor(j/5),5+j,24+Math.floor(j/5)*2,1,j<13?coral:'#bf546e')
 box(2,19,7,3,coral);box(23,19,7,3,coral);box(10,17,12,6,dark);box(5,10,9,3,dark);box(8,7,3,9,dark);ring(21,13,2,gold);ring(26,9,2,mint)
 }else if(i===4){
 box(15,3,2,5,cream);ring(16,3,2,mint);box(4,7,24,15,blue);box(2,11,28,8,blue);box(6,9,20,10,dark);box(10,12,3,4,mint);box(19,12,3,4,mint);box(8,22,5,2,violet);box(19,22,5,2,violet)
 }else{
 box(2,5,28,17,'#74c2bb');box(2,4,28,16,mint)
 for(let j=0;j<12;j++){box(2+j,5+Math.floor(j*.7),2,2,dark);box(28-j,5+Math.floor(j*.7),2,2,dark)}
 ring(15,14,3,cream);ring(18,14,3,cream);box(15,15,4,3,cream);box(16,18,2,1,cream)
 }}


const lcd=$('#lcd'),view=$('#view'),studio=$('#studio'),app=$('#app'),sky=$('#sky')
let page='off',index=0,rows=[],menuPos=0,project=0,lastTime=0,still=matchMedia('(prefers-reduced-motion: reduce)')
const captions=['Browse projects','Make a loop','Original music','Explore games','Meet Cristian','Email or résumé']
let crossing=false,resting=false,idle,transitionID=0,oldIcon=-1
let cursorSlide
function cursorPosition(){
 const c=$('#cursor')
 if(!c||page!=='home')return
 const before=c.style.length&&!still.matches?c.getBoundingClientRect():null
 cursorSlide?.cancel()
 // Grid lines follow resizing automatically, including an orientation change.
 function cell(cols){
  return (Math.floor(index/cols)+1)+' / '+(index%cols+1)+' / span 1 / span 1'
 }
 c.style.setProperty('--wide-cell',cell(3))
 c.style.setProperty('--tall-cell',cell(2))
 if(!before)return
 const after=c.getBoundingClientRect()
 const x=before.left-after.left,y=before.top-after.top
 if(x||y)cursorSlide=c.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'none'}],
   {duration:140,easing:'cubic-bezier(.22,.72,.25,1)'})
}
function animateIcon(t){
 let c=rows.flat()[index]?.firstChild
 if(!c)return
 const g=c.getContext('2d'),phase=t*3
 g.clearRect(0,0,32,26);icon(c,index)
 function sq(x,y,w,h,a){g.fillStyle=a;g.fillRect(Math.round(x),Math.round(y),w,h)}
 const dark='#171329',mint='#79ffd6',white='#fff4d6'
 if(index===0){let h=Math.round(2+2*Math.sin(phase));sq(6,7-h,20,4+h,white);sq(8,8-h,11,1,'#9171cc')}
 if(index===1){sq(4,5,15,7,dark);for(let a=0;a<13;a++)sq(5+a,8+2*Math.sin(a+phase*2),1,1,mint);sq(4+3*(Math.floor(t*4)%8),16,2,4,mint)}
 if(index===2){sq(7,6,3,1,'#292348');for(let a=0;a<3;a++)sq(14+9*Math.cos(phase+a*.12),13+9*Math.sin(phase+a*.12),1,1,white)}
 if(index===3){const on=Math.sin(phase*1.6)>0;sq(on?20:25,on?12:8,3,3,white);sq(6,11,2,1,mint)}
 if(index===4){if(t%2.7<.23)sq(8,11,15,4,dark);sq(15,2,3,3,Math.sin(phase)>0?white:mint)}
 if(index===5){const h=2+Math.round(2*Math.sin(phase));sq(14,2,4,h,'#ff94aa');sq(13,1,2,2,'#ff94aa');sq(17,1,2,2,'#ff94aa')}
}
const resumePrompt=$('#rest')
let waking=false
const idleFades=[]
function fadeIdle(layer,from,to,duration,delay=0){
 const animation=layer.animate([{opacity:from},{opacity:to}],{duration,delay,easing:'ease-in-out',fill:'both'})
 idleFades.push(animation)
 return animation
}
function cancelIdleFades(){
 for(const animation of idleFades){
  animation.onfinish=null
  animation.cancel()
 }
 idleFades.length=0
}
function resetIdle(){
 clearTimeout(idle)
 if(page==='home'&&!still.matches&&!resting&&!document.hidden)idle=setTimeout(()=>{
  if(page!=='home'||crossing||document.hidden)return
  resting=true
  app.inert=true
  sky.hidden=false
  resumePrompt.hidden=false
  startSunset()
  fadeIdle(app,1,0,1250).onfinish=()=>{app.hidden=true}
  fadeIdle(resumePrompt,0,1,450,800)
 },60000)
}
function finishWake(){
 if(!resting)return
 cancelIdleFades()
 resting=false
 waking=false
 resumePrompt.hidden=true
 sky.hidden=true
 app.hidden=false
 app.inert=false
 resetIdle()
}
function wakeMenu(){
 if(!resting)return
 if(waking||still.matches)return finishWake()
 waking=true
 // Reverse a partial fade from the current frame without flashing the full sunset.
 const menuOpacity=app.hidden?0:Number(getComputedStyle(app).opacity)
 const promptOpacity=getComputedStyle(resumePrompt).opacity
 cancelIdleFades()
 app.hidden=false
 fadeIdle(resumePrompt,promptOpacity,0,100)
 const menu=fadeIdle(app,menuOpacity,1,300,50)
 if(menuOpacity>0){
  menu.onfinish=finishWake
  return
 }
 rows.flat().forEach((tile,i)=>fadeIdle(tile,0,1,175,150+i*25))
 fadeIdle($('#cursor'),0,1,200,300).onfinish=finishWake
}
function finishIntro(){
 lcd.classList.remove('confirming')
 if(crossing){$('#launch').hidden=true;$('#launch').inert=false}
 crossing=false;transitionID++;lcd.classList.remove('intro');$('#pixels').hidden=true
}
function dissolve(){
 if(still.matches||!sky.width)return
 const canvas=$('#pixels'),g=canvas.getContext('2d'),sample=document.createElement('canvas'),sm=sample.getContext('2d')
 crossing=true;let id=++transitionID
 canvas.width=sky.width;canvas.height=sky.height;g.imageSmoothingEnabled=false
 canvas.hidden=false;$('#launch').inert=true;lcd.classList.add('intro')
 const start=performance.now()
 function step(now){
  if(!crossing||id!==transitionID)return
  const ms=now-start
  if(ms>1090||still.matches){finishIntro();return}
  if(ms<700){
   const block=[1,2,4,7,12,18][Math.max(0,Math.min(5,Math.floor((ms-75)/68)))]
   sample.width=Math.ceil(canvas.width/block);sample.height=Math.ceil(canvas.height/block)
   sm.drawImage(sky,0,0,sample.width,sample.height)
   g.drawImage(sample,0,0,canvas.width,canvas.height)
   if(ms>380){
    for(let x=0;x<canvas.width;x+=18)for(let y=0;y<canvas.height;y+=18){
     const threshold=(x/canvas.width*.45+((x*17+y*31+x*y)%127)/127*.55)
     if((ms-380)/310>=threshold)g.clearRect(x,y,18,18)
    }
   }
  }else g.clearRect(0,0,canvas.width,canvas.height)
  requestAnimationFrame(step)
 }
 step(start)
}
function titleScreen(){
 clearScene()
 finishIntro();clearTimeout(idle);quickOrigin=null;menuPos=0;fromDetail=false;aboutLink=false
 page='ready';rows=[];app.hidden=true;view.replaceChildren();sky.hidden=false;$('#launch').hidden=false;startSunset()
}
let sceneToken=0
function clearScene(){
 sceneToken++
 $('#sectionPixels').hidden=true
 for(const layer of [app,view,studio])for(const a of layer.getAnimations?.()||[])a.cancel()
}
function pixelReveal(bounds,returning){
 const cover=$('#sectionPixels'),ctx=cover.getContext('2d'),rect=lcd.getBoundingClientRect()
 if(!rect.width||!rect.height)return
 const x=bounds?(bounds.left+bounds.width/2-rect.left)/rect.width:.5
 const y=bounds?(bounds.top+bounds.height/2-rect.top)/rect.height:.5
 const unit=Math.max(7,Math.round(Math.min(rect.width,rect.height)/25))
 const w=cover.width=Math.ceil(rect.width/unit),h=cover.height=Math.ceil(rect.height/unit)
 const reach=Math.hypot(Math.max(x,1-x)*w,Math.max(y,1-y)*h)
 const cells=[]
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const d=Math.hypot(i+.5-x*w,j+.5-y*h)/reach
  const jitter=((i*31+j*17+i*j*11)%101)/101
  cells.push([i,j,(returning?1-d:d)*.86+.13*jitter])
 }
 const token=sceneToken,begin=performance.now(),duration=returning?210:285
 cover.hidden=false
 function sweep(now){
  if(token!==sceneToken)return
  const t=Math.max(0,(now-begin)/duration)
  if(t>=1||still.matches){cover.hidden=true;return}
  ctx.clearRect(0,0,w,h)
  const edge=1-(1-t)**1.35
  for(const [i,j,d] of cells){
   if(d<=edge)continue
   ctx.fillStyle=d-edge<.044?'#60868f':d-edge<.12?'#383455':(i+j)%2?'#1e1b36':'#211e3b'
   ctx.fillRect(i,j,1,1)
  }
  requestAnimationFrame(sweep)
 }
 sweep(begin)
}
function enterScene(prev,next,oldBounds){
 resetIdle()
 if(still.matches)return
 if(prev==='ready'&&next==='home'){dissolve();return}
 const timing={duration:190,easing:'cubic-bezier(.2,.8,.24,1)'}
 if(next==='quick'||prev==='quick'){app.animate([{opacity:.4,transform:'translateY(10%)'},{opacity:1,transform:'none'}],timing);return}
 if(next==='home'&&prev!=='home'){
  const tile=rows.flat()[index]
  pixelReveal(tile.getBoundingClientRect(),true)
  tile.animate([{scale:'.94'},{scale:'1'}],{...timing,delay:140})
  return
 }
 if(next==='detail'||prev==='detail'&&['work','games'].includes(next)){
  const dx=next==='detail'?'6%':'-6%'
  view.animate([{opacity:.25,transform:'translateX('+dx+')'},{opacity:1,transform:'none'}],timing);return
 }
 if(apps.some(([,target])=>target===next)&&prev!==next){
  pixelReveal(oldBounds,false)
  const layer=next==='studio'?studio:view
  layer.animate([{opacity:.5,transform:'scale(.975)'},{opacity:1,transform:'scale(1)'}],timing)
 }
}
function confirmSound(){
 if(!window.AudioContext)return
 try{
 const a=new AudioContext()
 for(const [delay,hz] of [[0,523.25],[.065,783.99]]){
 const o=a.createOscillator(),v=a.createGain(),t=a.currentTime+delay
 o.type='triangle';o.frequency.value=hz;v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.04,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+.16)
 o.connect(v).connect(a.destination);o.start(t);o.stop(t+.17)
 }
 setTimeout(()=>a.close(),450)
 }catch{}
}


// Shared five-bit letters for the splash and title prompt.
const glyph={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',
 F:'1f10101e101010',I:'1f04040404041f',J:'0702020202120c',L:'1010101010101f',
 N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',R:'1e11111e141211',
 S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',
 Y:'11110a04040404',' ':'00000000000000'
}
function letters(ctx,text,x,y,size,advance,weight=0){
 for(const ch of text){
  glyph[ch].match(/../g).forEach((row,j)=>{
   const bits=parseInt(row,16)
   for(let i=0;i<5;i++)if(bits&(16>>i))ctx.fillRect(x+i*size,y+j*size,size+weight,size)
  })
  x+=advance
 }
}
function titleCaption(selector,advance){
 const canvas=$(selector),text=canvas.textContent
 canvas.width=(text.length-1)*advance+5
 canvas.height=8
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#241632'
 letters(ctx,text,0,1,1,advance)
 ctx.fillStyle='#fff0cd'
 letters(ctx,text,0,0,1,advance)
}
titleCaption('#prompt',7)
let flowerStart=Infinity,nextFlower=Infinity
function startSunset(){
 flowerStart=Infinity
 nextFlower=performance.now()/1000+3
 draw()
}
function draw(t=performance.now()/1000){
 if(page==='off')return
 if(resting||page==='boot'||page==='ready'){
  if(t>=nextFlower){
   flowerStart=t
   nextFlower=t+15+Math.random()*15
  }
  paint(sky,'hero',still.matches?0:t,still.matches||page==='boot'?-1:t-flowerStart)
 }else if(page==='home')animateIcon(t)
 const pic=view.querySelector('canvas[data-art]')
 if(pic)paint(pic,pic.dataset.art,t)
}
function frame(t){if(!document.hidden&&t-lastTime>90){draw(t/1000);lastTime=t}if(!still.matches)requestAnimationFrame(frame)}
still.onchange=()=>{
 if(lcd.classList.contains('confirming')&&page==='ready')home()
 finishIntro();finishWake();resetIdle()
 if(still.matches)draw();else requestAnimationFrame(frame)
}
frame(0);draw()
// Contact time, travel time, starting offsets and spin for each letter.
// Center first, then interleave side strikes with the heavier initials.
const studioSprites=new Map()
const studioEntries=[
 [1040,250,-106,-29,-.32], // S
 [740,295,-128,-72,-.75],  // T
 [510,280,-82,143,.58],    // U
 [365,365,18,-238,.45],    // D
 [630,290,78,-223,-.65],   // I
 [865,315,64,143,-.55],    // O
 [1140,225,104,-12,.31]    // S
]
function drawStudioLogo(ctx,t){
 const colors=['#ff849b','#ffb060','#ffe581','#7ff5bc','#68dafa','#aaa0ff','#f995da']
 const initials=[
  [0x3e,0x7f,0x63,0x60,0x60,0x63,0x7f,0x3e],
  [0x7f,0x7f,0x06,0x06,0x06,0x66,0x7e,0x3c]
 ]
 ctx.clearRect(0,0,240,320)
 // Impulse followed by a much weaker recoil. Both decay to exact rest.
 function kick(age,span=160){
  if(age<=0||age>=span)return 0
  const u=age/span
  return 1.65*Math.sin(2*Math.PI*u)*(1-u)**3
 }
 // Keep some launch speed, then accelerate into the strike.
 function travel(u){
  return .3*u+.7*u*u
 }
 function pose(rows,size,x,y,angle,color,depth){
  // Rotate a single rasterized letter so adjoining pixels never show seams.
  let sprite=studioSprites.get(color)
  if(!sprite){
   sprite=document.createElement('canvas')
   const columns=size===10?7:5
   sprite.width=columns*size
   sprite.height=rows.length*size+depth
   block(sprite.getContext('2d'),rows,columns,size,color,depth)
   studioSprites.set(color,sprite)
  }
  const cx=sprite.width/2,cy=rows.length*size/2
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.translate(Math.round(x)+cx,Math.round(y)+cy)
  ctx.rotate(angle)
  ctx.drawImage(sprite,-cx,-cy)
  ctx.restore()
 }
 function block(ctx,rows,width,size,color,depth){
  // Draw the whole extrusion behind the face so adjacent pixels share an edge.
  const filled=(r,c)=>rows[r]&(1<<(width-c-1))
  for(const face of [false,true]){
   rows.forEach((bits,r)=>{
    for(let c=0;c<width;c++){
     if(!filled(r,c))continue
     const left=c*size,top=r*size
     ctx.fillStyle=color
     ctx.fillRect(left,top+(face?0:depth),size,size)
     if(!face){
      ctx.fillStyle='#210e49a6'
      ctx.fillRect(left,top+depth,size,size)
     }else{
      ctx.fillStyle='#ffffff88'
      if(!filled(r-1,c))ctx.fillRect(left,top,size,size===10?3:1)
      if(c===0||!filled(r,c-1))ctx.fillRect(left,top,1,size)
      if(!filled(r+1,c)){
       ctx.fillStyle='#4a175943'
       ctx.fillRect(left,top+size-1,size,1)
      }
     }
    }
   })
  }
 }
 function sparks(x,y,age,count){
  if(age<0||age>=160)return
  ctx.save()
  for(let i=0;i<count;i++){
   const u=age/(115+(i*31)%46)
   if(u>=1)continue
   const vx=(i%2?1:-1)*(9+(i*7)%10),vy=13+(i*11)%19
   ctx.globalAlpha=.74*(1-u)
   ctx.fillStyle=i%2?'#ffae62':'#fff5ba'
   ctx.fillRect(Math.round(x+vx*u),Math.round(y-vy*u+22*u*u),1,1)
  }
  ctx.restore()
 }
 const cHit=kick(t-940,205),collision=kick(t-1320,195),slam=kick(t-1510,195)
 // The C initially lands one notch too far right. J drives both left,
 // then the pair drops the last few pixels onto the base.
 const slide=Math.max(0,Math.min(1,(t-1320)/82))
 const offset=13*(1-slide)**2-4*kick(t-1402)
 const hop=Math.max(0,Math.min(1,(t-1320)/190))
 const lift=4*(1-hop)+4*hop*(1-hop)*9
 const seat=4*(1-Math.max(0,Math.min(1,(t-1510)/130)))
 for(const [i,[hit,duration,dx,dy,spin]] of studioEntries.entries()){
  const age=t-hit
  if(age < -duration)continue
  const u=Math.min(1,1+age/duration)
  const rows=glyph['STUDIOS'[i]].match(/../g).map(hex=>parseInt(hex,16))
  const progress=travel(u)
  // Close the six-pixel gap at contact, then recoil into the final spacing.
  const contact=Math.sign(3-i)*6*progress*Math.max(0,1-Math.max(0,age)/105)**2
  let shove=0
  for(const [j,[when]] of studioEntries.entries()){
   const distance=Math.abs(i-j)
   if(when<=hit||distance>2)continue
   // Only seated neighbors take a hit. One more block feels a faint tap.
   const impulse=distance===1?7*kick(t-when,120):1.3*kick(t-when-25,100)
   shove+=Math.sign(i-j)*impulse
  }
  // The offset C lands over T/U/D. The final pair straddles the D.
  const firstHit=kick(t-940,150)*[0,4,7,3,0,0,0][i]
  const shock=kick(t-1510,165)*[1,6,5,0,5,6,1][i]
  const x=50+21*i+dx*(1-progress)+contact+shove
  const y=195+dy*(1-progress)-duration*.22*u*(1-u)
   +Math.sign(dy)*kick(age,120)*5+shock+firstHit
  const tilt=Math.abs(shove)>1?shove*.018:0
  pose(rows,3,x,y,spin*(1-progress)+tilt,colors[i],3)
  sparks(58+21*i,215,age,2)
 }
 function drawInitial(i){
  const age=t-(i?1320:940),duration=i?285:365
  if(age < -duration)return
  const u=Math.min(1,1+age/duration)
  const remaining=1-travel(u)
  const dx=i?137:-150,dy=i?-50:-192
  const x=47+76*i+offset+dx*remaining+(i?6*collision-6*(1-slide):7*cHit)
  const y=105+seat-lift+dy*remaining-(i?46:160)*u*(1-u)+6*slam-(i?3*collision:9*cHit)
  const angle=(i ? .27 : -.44)*remaining+(i ? .05 : -.04)*collision+.06*(i?0:cHit)
  pose(initials[i],10,x,y,angle,i?'#ff9c72':'#65f6cf',6)
  if(i){
   sparks(117+offset,114,age,4)
   for(const px of [77,163])sparks(px,192,t-1510,3)
  }else sparks(85,194,age,3)
 }
 // Layer the entire trail between C and J so it disappears under the J.
 drawInitial(0)
 drawStudioStar(ctx,(t-starStart)/720)
 drawInitial(1)
}

function drawStudioStar(ctx,flight){
 if(flight<=0||flight>=1)return
 // Cross the initials diagonally, then drop faster as the star clears the J.
 const arc=u=>Math.round(85+91*u+34*u**4)
 const x=Math.round(20+200*flight),y=arc(flight)
 const brightness=Math.min(1,flight*8,(1-flight)*6)
 ctx.save()
 ctx.fillStyle='#fff'
 for(let i=48;i>0;i--){
  const u=flight-i/200
  if(u<0)continue
  ctx.globalAlpha=brightness*(1-i/49)
  ctx.fillRect(x-i,arc(u),1,i>20?1:2)
 }
 ctx.globalAlpha=brightness
 ctx.fillStyle='#21143599'
 ctx.fillRect(x-6,y-1,13,3)
 ctx.fillRect(x-1,y-6,3,13)
 ctx.fillRect(x-3,y-3,7,7)
 ctx.fillStyle='#ffcf75'
 ctx.fillRect(x-5,y,11,1)
 ctx.fillRect(x,y-5,1,11)
 ctx.fillStyle='#fffce8'
 ctx.fillRect(x-2,y-1,5,3)
 ctx.fillRect(x-1,y-2,3,5)
 ctx.restore()
}

function ready(){
 if(page!=='boot')return
 clearTimeout(bootTimer)
 page='ready'
 $('#launch').classList.remove('starting','warming')
 $('#boot').hidden=true
 const logo=$('#studioLogo')
 if(logo)logo.hidden=true
 $('#title').hidden=false
 startSunset()
}
const starStart=1850
let requestStar=false
function studioIntro(drawLoader){
 if(page!=='boot')return
 const logo=$('#studioLogo'),ctx=logo?.getContext('2d'),loader=$('#boot')
 if(!ctx)return ready()
 const fadeOut=still.matches?0:220,blackHold=250
 let start=performance.now()
 function frame(now){
  if(page!=='boot')return
  if(requestStar){
   // Advance only. More presses cannot restart the star or skip its fade.
   start=Math.min(start,now-fadeOut-blackHold-starStart)
   requestStar=false
  }
  const elapsed=now-start
  const t=elapsed-fadeOut-blackHold
  const fadeStart=(still.matches?0:1780)+1450
  if(t<0){
   if(elapsed<fadeOut){
    drawLoader(now)
    loader.style.opacity=1-elapsed/fadeOut
   }else loader.hidden=true
   introFrame=requestAnimationFrame(frame)
   return
  }
  loader.hidden=true
  logo.hidden=false
  if(t>=fadeStart+(still.matches?0:350))return ready()
  try{
   drawStudioLogo(ctx,still.matches?1780:t)
  }catch(error){
   console.error('CJ Studios intro skipped',error)
   return ready()
  }
  logo.style.opacity=Math.min(1,(fadeStart+350-t)/350)
  introFrame=requestAnimationFrame(frame)
 }
 frame(start)
}
const power=$('#power'),controls=document.querySelectorAll('[data-key]')
let bootTimer,introFrame,shutdownFade
function resetDisplay(){
 if(shutdownFade){
  shutdownFade.onfinish=null
  shutdownFade.cancel()
  shutdownFade=null
 }
 lcd.classList.remove('powerDown')
 clearScene()
 finishIntro()
 finishWake()
 hideMixer()
 app.hidden=true
 view.replaceChildren()
 sky.hidden=false
 $('#launch').hidden=false
 $('#launch').classList.remove('warming')
 $('#launch').classList.add('starting')
 $('#title').hidden=$('#studioLogo').hidden=$('#boot').hidden=true
 $('#boot').style.opacity=''
 requestStar=false
}
// Sample the actual letter shapes once per boot. Each crest hits the walls
// of the strokes at its own height, including the inside edges of the W.
function planSplashes(ctx,bottom,depth){
 const {width,height}=ctx.canvas
 const mask=ctx.getImageData(0,0,width,height).data
 const impacts=[]
 // Stagger individual contacts so the two letters never heave in unison.
 for(let i=0;i<10;i++){
  const time=.10+(i+Math.random()*.8)*.068
  const row=Math.round(bottom-depth*time/.86)
  const inside=x=>mask[4*(row*width+x)+3]>128
  const edges=[]
  for(let x=1;x<width-1;x++){
   if(!inside(x))continue
   for(const side of [-1,1]){
    if(!inside(x+side)&&inside(x-side*5))edges.push({x,side})
   }
  }
  if(edges.length)impacts.push({...edges[Math.floor(Math.random()*edges.length)],
   time,strength:3+Math.random()*3,spread:3+Math.random()*2})
 }
 return impacts
}
function drawWaterLogo(ctx,progress,waterPlan,solid){
 const {width,height}=ctx.canvas
 ctx.clearRect(0,0,width,height)
 ctx.save()
 ctx.font='900 100px monospace'
 ctx.letterSpacing='-10px'
 const text=ctx.measureText('PW')
 const x=Math.round((width+text.actualBoundingBoxLeft-text.actualBoundingBoxRight)/2)
 const y=Math.round((height+text.actualBoundingBoxAscent-text.actualBoundingBoxDescent)/2)
 ctx.fillStyle='#28364a'
 ctx.fillText('PW',x,y)
 ctx.globalCompositeOperation='source-atop'
 const settle=Math.min(1,Math.max(0,(progress-.86)/.14))
 const bottom=y+text.actualBoundingBoxDescent+5
 const depth=text.actualBoundingBoxAscent+text.actualBoundingBoxDescent+10
 if(!waterPlan.impacts)waterPlan.impacts=planSplashes(ctx,bottom,depth)
 const active=waterPlan.impacts.filter(hit=>progress>hit.time-.08&&progress<hit.time+.12)
 const rise=Math.min(1,progress/.86)
 const level=bottom-depth*rise
 const motion=Math.min(1,progress*14,(1-rise)*7)
 function surface(px){
  const phase=progress*14+waterPlan.phase
  let ripple=2.6*Math.sin(px*.094-phase)+1.2*Math.sin(px*.21+phase*.87)
  for(const hit of active){
   const age=progress-hit.time
   const distance=hit.x-px
   const crest=Math.sin(Math.PI*(age+.08)/.20)**2
   const spread=hit.spread+Math.max(0,age)*22
   ripple-=hit.strength*crest*Math.exp(-((distance/spread)**2))
  }
  return level+motion*ripple
 }
 const water=ctx.createLinearGradient(0,level,0,height)
 water.addColorStop(0,'#7effcf')
 water.addColorStop(1,'#21bcb9')
 for(let i=0;i<width;i+=2){
  const top=surface(i)
  ctx.fillStyle=water
  ctx.fillRect(i,top,2,height)
  ctx.fillStyle='#d5fff0'
  ctx.fillRect(i,top,2,3)
 }
 // Droplets arc away from the impact and fall back into the rising water.
 for(const hit of active){
  for(let j=0;j<2;j++){
   const u=(progress-hit.time+.018-j*.019)/.115
   if(u<0||u>1)continue
   const px=hit.x-hit.side*(2+u*(6+j*5))
   const py=level-hit.strength*.65-4*u*(1-u)*(8-j*3)+u*9
   ctx.fillStyle=j===0?'#edfffc':'#82ffdf'
   ctx.fillRect(Math.round(px),Math.round(py),j===1?2:3,3)
  }
 }
 ctx.fillStyle='#c0ffed'
 for(const [bx,offset] of [[10,0],[34,.4],[58,.16],[79,.65],[99,.24]]){
  const by=Math.round(height-((progress*1.55+offset)%1)*height)
  if(by>surface(x+bx)+5)ctx.fillRect(Math.round(x+bx),by,4,4)
 }
 ctx.globalAlpha=solid
 ctx.fillStyle='#7effcf'
 ctx.fillRect(0,0,width,height)
 ctx.globalAlpha=1-settle
 ctx.strokeStyle='#6cbaa9'
 ctx.lineWidth=3
 ctx.strokeText('PW',x,y)
 ctx.restore()
}
function startLoader(){
 const duration=2200+Math.floor(Math.random()*501)
 const fadeAt=duration+(still.matches?400:650)
 const waterPlan={phase:Math.random()*Math.PI*2}
 const ctx=$('#waterLogo').getContext('2d'),start=performance.now()
 $('#launch').classList.remove('warming')
 $('#boot').hidden=false
 // The water level stops at the top, but the bubbles keep their own motion.
 function drawLoader(now){
  const elapsed=Math.max(0,now-start)
  const progress=still.matches?1:elapsed/duration
  // Blend for 200ms, leaving a brief solid frame before the fade.
  const solid=still.matches?1:Math.min(1,Math.max(0,(elapsed-fadeAt+300)/200))
  drawWaterLogo(ctx,progress,waterPlan,solid)
 }
 function fill(now){
  if(page!=='boot')return
  drawLoader(now)
  if(!still.matches)introFrame=requestAnimationFrame(fill)
 }
 fill(start)
 bootTimer=setTimeout(()=>{
  cancelAnimationFrame(introFrame)
  studioIntro(drawLoader)
 },fadeAt)
}
function setPower(on){
 const fade=!on&&page!=='off'&&!still.matches
 clearTimeout(bootTimer)
 cancelAnimationFrame(introFrame)
 clearTimeout(idle)
 if(page==='studio')stopBeat()
 page=on?'boot':'off'
 quickOrigin=null;fromDetail=false;aboutLink=false;menuPos=project=index=0;rows=[]
 // Keep the last picture until the LCD fades, but stop playback and input now.
 if(fade){
  view.querySelector('iframe')?.remove()
  transitionID++
  sceneToken++
  for(const animation of lcd.getAnimations({subtree:true}))animation.pause()
  lcd.classList.add('powerDown')
  shutdownFade=$('#display').animate([
   {opacity:1,filter:'none',offset:0},
   {opacity:1,filter:'grayscale(1) brightness(1.12)',offset:.1},
   {opacity:.52,filter:'grayscale(1)',offset:.34},
   {opacity:0,filter:'grayscale(1)',offset:1}
  ],{duration:1500,easing:'ease-out',fill:'forwards'})
  shutdownFade.onfinish=resetDisplay
 }else resetDisplay()
 controls.forEach(b=>{
  clearTimeout(b.delay);clearInterval(b.loop);clearTimeout(b.timer)
  b.classList.remove('hit')
  b.disabled=!on
 })
 $('.shoulder.l').setAttribute('aria-label','Previous section')
 $('.shoulder.r').setAttribute('aria-label','Next section')
 power.setAttribute('aria-checked',on)
 lcd.inert=!on
 $('.device').classList.toggle('off',!on)
 if(on){
  power.blur()
  $('#launch').classList.add('warming')
  bootTimer=setTimeout(startLoader,1000)
 }
}
power.onclick=()=>setPower(page==='off')
function focusOn(i){
 const items=rows.flat()
 if(!items.length)return
 index=(i+items.length)%items.length;if(page==='home'){
 menuPos=index;$('#help').textContent=captions[index]
 if(oldIcon!==index&&items[oldIcon]){const c=items[oldIcon].firstChild;c.getContext('2d').clearRect(0,0,32,26);icon(c,oldIcon)}
 oldIcon=index;cursorPosition();resetIdle()
 }
 items.forEach((b,j)=>b.classList.toggle('on',j===index))
 const b=items[index],panel=b.closest('#mixList')||(page==='studio'?studio:view)
 if(page==='studio'&&!mixer.hidden){
  const remove=mixer.querySelector('.mixActions button:last-child')
  if(b!==remove)remove.textContent='Delete'
 }
 if(page==='studio'&&mixer.hidden)$('#scaleLabel').textContent=b.classList?.contains?.('pad')?b.getAttribute('aria-label'):'C major · 104 BPM'
 const box=b.getBoundingClientRect(),bounds=panel.getBoundingClientRect()
 if(box.top<bounds.top)panel.scrollTop-=bounds.top-box.top+5
 else if(box.bottom>bounds.bottom)panel.scrollTop+=box.bottom-bounds.bottom+5
}
function bind(grouped,start=0){
 rows=grouped
 rows.flat().forEach((b,i)=>{b.onfocus=()=>focusOn(i);b.onpointermove=e=>{if(e.pointerType==='mouse'&&i!==index)focusOn(i)}})
 focusOn(start)
}
function button(label,action,href){
 const b=document.createElement(href?'a':'button');b.className='choice';b.textContent=label
 if(href){b.href=href;if(href.endsWith('.pdf'))b.download='Cristian_Jeffries_Resume.pdf';else if(href.startsWith('https')){b.target='_blank';b.rel='noopener'}}
 if(action)b.onclick=action
 return b
}
function actions(list,start=0){
 const panel=document.createElement('div');panel.className='actions';view.append(panel)
 let items=list.map(a=>button(...a));panel.append(...items);bind(items.map(b=>[b]),start)
}
function change(next,start=null){
 clearScene()
 const prev=page,oldBounds=prev==='home'?rows.flat()[index]?.getBoundingClientRect():null
 if(crossing)finishIntro()
 sky.hidden=true
 if(page==='studio'&&next!=='studio'){stopBeat();hideMixer()}
 page=next;rows=[];index=0
 const browsingGames=next==='games'||(next==='detail'&&catalog!==projects)
 const [destination,hint]={
  home:['app','Apps'],work:['project','Browse projects'],games:['game','Browse games'],
  detail:browsingGames?['game','Browse games']:['project','Browse projects'],
  quick:['shortcut','Select shortcut'],studio:['track','Tracks　Start · Play/Stop'],
  about:['page','Change page'],contact:['contact option','Select option'],music:[null,null]
 }[next]
 for(const shoulder of document.querySelectorAll('.shoulder')){
  shoulder.disabled=!destination
  const direction=shoulder.dataset.key==='l'?'Previous':'Next'
  shoulder.setAttribute('aria-label',destination?direction+' '+destination:direction+' unavailable')
 }
 app.hidden=false;app.className=next;view.hidden=next==='studio';studio.hidden=!view.hidden
 view.replaceChildren();view.scrollTop=0;studio.scrollTop=0
 $('#path').textContent=({home:'CRISTIAN JEFFRIES',games:'‹ GAMES',quick:'‹ QUICK ACCESS',work:'‹ PROJECTS',detail:(browsingGames?'‹ GAMES / ':'‹ PROJECTS / ')+(project+1)+' OF '+catalog.length,studio:'‹ SOUND LAB',about:'‹ ABOUT ME / '+(aboutPage+1)+' OF '+aboutPages.length,music:'‹ MUSIC',contact:'‹ CONTACT'})[next]
 $('#legend').innerHTML=next==='home'?'<b>L/R</b> Apps　<b>A</b> Open　<b>Start</b> Menu':'<b>A</b> Select　<b>B</b> Back'
 if(next!=='home')$('#help').textContent=hint?'L/R · '+hint:'D-pad · Move'
 if(next==='home'){
 view.innerHTML='<div class="launchgrid"><div aria-hidden="true" id="cursor"></div></div>'
 const items=apps.map(([label,target],i)=>{
 const b=button('',()=>launch(i));b.className='tile';b.innerHTML='<canvas width="32" height="26" aria-hidden="true"></canvas><span>'+label+'</span>'
 b.style.setProperty("--order",i);icon(b.firstChild,i);$('.launchgrid').append(b);return b})
 bind([items.slice(0,3),items.slice(3)],start??menuPos)
 }else if(next==='quick'){
 view.innerHTML='<h1>Quick access</h1><p>UI/UX designer, frontend developer & musician</p><div class="list"></div>'
 const links=[['Selected projects',()=>launch(0)],['Download résumé',null,'Cristian_Jeffries_Resume.pdf'],['Email Cristian',null,'mailto:cristianjeffries@icloud.com'],['All apps',home],['Return to title',titleScreen]]
 bind(links.map(a=>{const b=button(...a);$('.list').append(b);return [b]}),start??0)
 }else if(next==='work'||next==='games'){
 catalog=next==='games'?projects.filter(p=>['pool','fish','space','rpg'].includes(p[0])):projects
 project=Math.min(project,catalog.length-1)
 view.innerHTML='<div class="two"><div class="list"></div><div class="copy"><div class="projectArt"></div><small id="kit"></small><p id="brief"></p></div></div>'
 const names=['GenZAI','Pool cleaner','Divine Decisions','Circuit Playground','Chill Fishing','SpaceDorito']
 const items=catalog.map((p,i)=>{const b=button(names[projects.indexOf(p)],()=>{project=i;change('detail')});$('.list').append(b);return [b]})
 bind(items,project);preview()
 items.flat().forEach((b,i)=>{b.onpointerenter=e=>{if(e.pointerType==='mouse'){focusOn(i);preview()}};b.onfocus=()=>{focusOn(i);preview()}})
 }else if(next==='detail'){
 const [kind,cat,name,tools,short,story,slot,links=[]]=catalog[project]
 view.innerHTML='<div class="projectIntro"><div><small>'+tools+'</small><h1>'+name+'</h1></div><div class="projectArt"></div></div><p>'+story+'</p>'+(slot?'<div class="muted">In progress · '+slot+'</div>':'')
 showProjectArt(kind)
 actions([...links.map(([title,url])=>[title,null,url]),[kind==='synth'?'Play synth':'Next project',()=>{if(kind==='synth'){change('studio');fromDetail=true}else{project=(project+1)%catalog.length;change('detail')}}]])
  if(start!==null)focusOn(start)
 }else if(next==='studio'){
 showEditor($('#play'))
 }else if(next==='about'){
 const [heading,body]=aboutPages[aboutPage]
 view.innerHTML='<h1>'+heading+'</h1>'+body
 actions([['Contact / CV',()=>{menuPos=5;change('contact');aboutLink=true}],['Next page',()=>turnAbout(1,1)]],start??0)
 }else if(next==='music'){
 view.innerHTML='<h1>Original music</h1><p>I layer live recordings with synthesizers and MIDI automation in Ableton Live, Logic Pro and FL Studio.</p><iframe title="Cristian Jeffries on Spotify" src="https://open.spotify.com/embed/artist/4JG2vKvW954ZKQTuuh29s2" allow="encrypted-media; autoplay"></iframe>'
 actions([['Listen on Spotify',null,'https://open.spotify.com/artist/4JG2vKvW954ZKQTuuh29s2']])
 }else if(next==='contact'){
 view.innerHTML='<h1>Get in touch</h1><p>Cristian Jeffries · Chandler, Arizona</p><p>cristianjeffries@icloud.com</p>'
 actions([['Email me',null,'mailto:cristianjeffries@icloud.com'],['Download résumé',null,'Cristian_Jeffries_Resume.pdf']],start??0)
 }
 if(['detail','music','about','contact'].includes(page)&&start===null)view.scrollTop=0
 enterScene(prev,next,oldBounds)
 // Keep the title mounted through its exit so its entrance cannot restart.
 if(!crossing)$('#launch').hidden=true
 draw()
}
function showProjectArt(kind){
 const image=$('#gameShots').content.querySelector('[data-game="'+kind+'"]')
 const art=image?image.cloneNode():document.createElement('canvas')
 if(!image)art.dataset.art=kind
 $('.projectArt').replaceChildren(art)
}
function preview(){project=index;let p=catalog[index];showProjectArt(p[0]);$('#kit').textContent=p[3];$('#brief').textContent=p[4];draw()}
let catalog=projects,fromDetail=false,aboutLink=false
function home(){quickOrigin=null;fromDetail=false;aboutLink=false;change('home',menuPos)}
function back(){
 if(page==='detail')change(catalog===projects?'work':'games')
 else if(page==='studio'&&!mixer.hidden)showEditor($('#mix'))
 else if(page==='studio'&&fromDetail){fromDetail=false;change('detail',4)}
 else if(page==='contact'&&aboutLink){aboutLink=false;menuPos=4;change('about')}
 else if(page==='home'){return}
 else if(page==='quick'&&quickOrigin){const prev=quickOrigin;quickOrigin=null;change(...prev)}
 else home()
}
function move(key){
 const delta=['left','up'].includes(key)?-1:1
 if(['detail','music','about','contact'].includes(page)&&view.scrollHeight>view.clientHeight+3){
 if(key==='up'&&view.scrollTop>1){view.scrollTop-=view.clientHeight*.65;return}
 if(key==='down'&&view.scrollTop+view.clientHeight<view.scrollHeight-2){view.scrollTop+=view.clientHeight*.65;return}
 }
 if(page==='home'){const cols=matchMedia('(max-aspect-ratio:11/10)').matches?2:3;focusOn(key==='up'||key==='down'?(index+cols*delta+6)%6:Math.floor(index/cols)*cols+(index%cols+delta+cols)%cols);menuPos=index}
 else if(page==='studio'){
 let r=rows.findIndex(row=>row.includes(rows.flat()[index])),c=rows[r].indexOf(rows.flat()[index])
 if(key==='left'||key==='right')c=(c+delta+rows[r].length)%rows[r].length
 else{const frac=(c+.5)/rows[r].length;r=(r+delta+rows.length)%rows.length;c=Math.floor(frac*rows[r].length)}
 focusOn(rows.flat().indexOf(rows[r][c]))
 }else{focusOn(index+delta);if(page==='work'||page==='games')preview()}
}
$('#path').onclick=()=>page==='home'?quickMenu():back()
$('#title').onclick=()=>control('a')
$('#title strong').addEventListener('animationend',event=>{
 if(event.animationName==='confirmPrompt'&&page==='ready'&&lcd.classList.contains('confirming'))home()
})
function control(k){
 if(page==='off')return
 if(resting){wakeMenu();return}
 if(crossing){finishIntro();return}
 resetIdle()
 if(!$('#sectionPixels').hidden)clearScene()
 if(page==='boot'){
  if((k==='a'||k==='b')&&!still.matches&&!$('#studioLogo').hidden)requestStar=true
  return
 }
 if(page==='ready'){
  if(lcd.classList.contains('confirming')){home();finishIntro();return}
  if(k==='start'||k==='home'){quickMenu();return}
  confirmSound()
  if(still.matches)home()
  else lcd.classList.add('confirming')
  return
 }
 if(k==='l'||k==='r'){const d=k==='l'?-1:1
 if(page==='music')return
 if(page==='detail'){project=(project+d+catalog.length)%catalog.length;change('detail')}
 else if(page==='studio')switchTrack(d)
 else if(page==='about')turnAbout(d)
 else{
  if(view.contains(document.activeElement))document.activeElement.blur()
  focusOn(index+d)
  if(page==='work'||page==='games')preview()
 }
 return}
 if(k==='start'&&page!=='studio'){if(page==='quick')back();else quickMenu();return}
 if(k==='home'){home();return}
 if(k==='b'){back();return}
 if(k==='start'&&page==='studio'){$('#play').click();return}
 if(k==='start'||k==='a'){rows.flat()[index]?.click();return}
 move(k)
}
function glow(b){clearTimeout(b.timer);b.classList.add('hit');b.timer=setTimeout(()=>b.classList.remove('hit'),165)}
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=ev=>{clearTimeout(b.timer);b.classList.add('hit');b.setPointerCapture?.(ev.pointerId)
 b.bootPress=page==='boot'
 if(b.bootPress){control(b.dataset.key);return}
 if(['left','right','up','down'].includes(b.dataset.key)){b.repeat=false;b.delay=setTimeout(()=>{b.repeat=true;control(b.dataset.key);b.loop=setInterval(()=>control(b.dataset.key),125)},350)}}
 b.onlostpointercapture=b.onpointerup=()=>{clearTimeout(b.delay);clearInterval(b.loop);b.classList.remove('hit')}
 b.onpointercancel=b.onpointerup;b.onpointerleave=()=>b.classList.remove('hit')
 b.onclick=ev=>{if(b.bootPress&&ev.detail)return;if(b.repeat&&ev.detail){b.repeat=false;return}if(!ev.detail||!['home','start'].includes(b.dataset.key))glow(b);control(b.dataset.key)}
}
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.key==='Tab'||e.key==='Shift')return
 if(e.key.toLowerCase()==='p'){
  e.preventDefault()
  if(!e.repeat)power.click()
  return
 }
 if(page==='off'||(e.target===power&&['Enter',' '].includes(e.key)))return
 const k=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'a',' ':'a',a:'a',b:'b',Escape:'b',Backspace:'b',Home:'home',q:'l',e:'r',s:'start'})[e.key]
 if(page==='boot'&&!k)return
 if(!k&&page!=='ready'&&!crossing&&!resting)return
 if(e.target.matches('iframe'))return
 if(['Enter',' '].includes(e.key)&&e.target.matches('button:focus-visible,a:focus-visible')&&!e.repeat&&page!=='ready')return
 e.preventDefault();if(e.repeat&&(page==='boot'||page==='ready'||!e.key.startsWith('Arrow')))return
 if(e.key.startsWith('Arrow'))document.activeElement?.blur()
 const btn=document.querySelector('[data-key="'+(k||'a')+'"]');glow(btn);control(k||'a')
})

// Standard controller layout. Read edges so holding a button never opens multiple screens.
let held=new Set()
function controller(){
 const device=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.mapping==='standard')
 if(!device)return
 let current=new Set()
 for(let [key,num] of Object.entries({a:0,b:1,l:4,r:5,home:8,start:9,up:12,down:13,left:14,right:15})){
 if(device.buttons[num]?.pressed)current.add(key)
 }
 if(Math.abs(device.axes[0])>.6)current.add(device.axes[0]>0?'right':'left')
 if(Math.abs(device.axes[1])>.6)current.add(device.axes[1]>0?'down':'up')
 if(!document.hidden&&page==='off'&&current.has('start')&&!held.has('start'))power.click()
 else if(page!=='off'&&!document.hidden)for(let key of current)if(!held.has(key)){
 glow(document.querySelector('[data-key="'+key+'"]'));control(key);break
 }
 held=current;requestAnimationFrame(controller)
}
window.addEventListener('gamepadconnected',controller)

resumePrompt.onclick=wakeMenu
$('#pixels').onclick=finishIntro
document.addEventListener('pointermove',()=>{if(page==='home'&&!resting)resetIdle()},{passive:true})
document.addEventListener('visibilitychange',resetIdle)
setPower(false)
