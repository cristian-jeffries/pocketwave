const apps=[['Projects','work'],['Sound Lab','studio'],['Music','music'],['Games','games'],['About','about'],['Contact / CV','contact']]
let quickOrigin=null
function launch(i){
 menuPos=i;fromDetail=false;aboutLink=false;quickOrigin=null;project=0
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
let page='boot',index=0,rows=[],menuPos=0,project=0,lastTime=0,still=matchMedia('(prefers-reduced-motion: reduce)')
const captions=['Browse six projects','Make a 16-step loop','Listen to original tracks','Explore game prototypes','Meet Cristian','Email or get my résumé']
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


// Five-bit rows keep the three title elements on the same pixel grid.
const glyph={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',E:'1f10101e10101f',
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
function titleWord(text,y,shades){
 const ctx=$('#logo').getContext('2d')
 const face=ctx.createLinearGradient(0,y,0,y+21)
 shades.forEach((color,i)=>{
  face.addColorStop(i/shades.length,color)
  face.addColorStop((i+1)/shades.length,color)
 })
 for(const [offset,tint] of [[5,'#211635'],[3,'#69375d'],[2,'#b66164'],[0,face]]){
  ctx.fillStyle=tint
  letters(ctx,text,2,y+offset,3,19,1)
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
titleWord('CRISTIAN',0,['#fffde9','#fff4da','#fff4da','#ffeacb','#ffdfb5'])
titleWord('JEFFRIES',29,['#fff0ac','#ffda89','#ffc477','#ffae70','#ff996e'])
titleCaption('#subtitle',7)
titleCaption('#prompt',7)
let flowerStart=Infinity,nextFlower=Infinity
function startSunset(){
 flowerStart=Infinity
 nextFlower=performance.now()/1000+3
 draw()
}
function draw(t=performance.now()/1000){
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
still.onchange=()=>{finishIntro();finishWake();resetIdle();if(still.matches)draw();else requestAnimationFrame(frame)}
frame(0);draw()
function ready(){if(page!=='boot')return;page='ready';$('#boot').hidden=true;$('#title').hidden=false;startSunset()}
setTimeout(ready,1100)
function focusOn(i){
 const items=rows.flat()
 if(!items.length)return
 index=(i+items.length)%items.length;if(page==='home'){
 menuPos=index;$('#help').textContent=captions[index]
 if(oldIcon!==index&&items[oldIcon]){const c=items[oldIcon].firstChild;c.getContext('2d').clearRect(0,0,32,26);icon(c,oldIcon)}
 oldIcon=index;cursorPosition();resetIdle()
 }
 items.forEach((b,j)=>b.classList.toggle('on',j===index))
 const b=items[index],panel=page==='studio'?studio:view
 if(page==='studio')$('#scaleLabel').textContent=b.classList?.contains?.('pad')?b.getAttribute('aria-label'):'C major'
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
 if(page==='studio'&&next!=='studio')stopBeat()
 page=next;rows=[];index=0
 app.hidden=false;app.className=next;view.hidden=next==='studio';studio.hidden=!view.hidden
 view.replaceChildren();view.scrollTop=0;studio.scrollTop=0
 $('#path').textContent=({home:'CRISTIAN JEFFRIES',games:'‹ GAMES',quick:'‹ QUICK ACCESS',work:'‹ PROJECTS',detail:'‹ PROJECTS / '+(project+1)+' OF '+catalog.length,studio:'‹ STEP SYNTH',about:'‹ ABOUT ME',music:'‹ MUSIC',contact:'‹ CONTACT'})[next]
 $('#help').textContent=next==='studio'?'Start · Play/stop':next==='work'?'◀ ▶ Browse':'D-pad · Move'
 $('#legend').innerHTML=next==='home'?'<b>A</b> Open　<b>Start</b> Menu':'<b>A</b> Select　<b>B</b> Back'
 $('#help').textContent=next==='home'?'L / R · Switch apps':next==='studio'?'Start · Play/stop':next==='detail'?'L / R · Browse':'D-pad · Move'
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
 view.innerHTML='<div class="two"><div class="list"></div><div class="copy"><canvas data-art=""></canvas><small id="kit"></small><p id="brief"></p></div></div>'
 const names=['GenZAI','Pool cleaner','Divine Decisions','Circuit Playground','Fishing game','Space shooter']
 const items=catalog.map((p,i)=>{const b=button(names[projects.indexOf(p)],()=>{project=i;change('detail')});$('.list').append(b);return [b]})
 bind(items,project);preview()
 items.flat().forEach((b,i)=>{b.onpointerenter=e=>{if(e.pointerType==='mouse'){focusOn(i);preview()}};b.onfocus=()=>{focusOn(i);preview()}})
 }else if(next==='detail'){
 const [kind,cat,name,tools,short,story,slot,links=[]]=catalog[project]
 view.innerHTML='<div class="projectIntro"><div><small>'+tools+'</small><h1>'+name+'</h1></div><canvas data-art="'+kind+'"></canvas></div><p>'+story+'</p><div class="muted">In progress · '+slot+'</div>'
 actions([...links.map(([title,url])=>[title,null,url]),[kind==='synth'?'Play synth':'Next project',()=>{if(kind==='synth'){change('studio');fromDetail=true}else{project=(project+1)%catalog.length;change('detail')}}]])
  if(start!==null)focusOn(start)
 }else if(next==='studio'){
 $('#tone').textContent='Filter '+$('#filter').value+'%'
 bind([[...bank.children],...Array.from({length:notes.length},(_,i)=>pads.slice(i*steps,(i+1)*steps)),[...$('#controls').children]],start??(bank.children.length+pads.length))
 }else if(next==='about'){
 view.innerHTML='<h1>Designer, developer & musician</h1><p>I grew up playing Mario Party with my family on the Nintendo 64. Today I design interfaces for vacation rental teams, build small games and turn movement into music with microcontrollers.</p><small>CHANDLER, ARIZONA</small><p><b>GenZAI</b> · Frontend developer & UI/UX designer since July 2026<br><b>IDIA</b> · Digital navigator since 2024</p><p>Arizona State University · BA in Media Arts and Sciences, 2024. Sound design and music production.</p>'
 actions([['Contact / CV',()=>{menuPos=5;change('contact');aboutLink=true}]])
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
function preview(){project=index;let p=catalog[index];$('.copy canvas').dataset.art=p[0];$('#kit').textContent=p[3];$('#brief').textContent=p[4];draw()}
let catalog=projects,fromDetail=false,aboutLink=false
function home(){quickOrigin=null;fromDetail=false;aboutLink=false;change('home',menuPos)}
function back(){
 if(page==='detail')change(catalog===projects?'work':'games')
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
$('#tone').onclick=()=>{let f=$('#filter');f.value=({65:90,90:100,100:10,10:35,35:65})[f.value]||65;f.oninput();$('#tone').textContent='Filter '+f.value+'%'}
$('#reset').addEventListener('click',()=>$('#tone').textContent='Filter 65%')

$('#path').onclick=()=>page==='home'?quickMenu():back()
$('#title').onclick=()=>control('a')
function control(k){
 if(resting){wakeMenu();return}
 if(crossing){finishIntro();return}
 resetIdle()
 if(!$('#sectionPixels').hidden)clearScene()
 if(page==='boot')ready()
 if(page==='ready'){if(k==='start'||k==='home')quickMenu();else {confirmSound();home()}return}
 if(k==='l'||k==='r'){const d=k==='l'?-1:1
 if(page==='detail'){project=(project+d+catalog.length)%catalog.length;change('detail')}
 else if(page==='studio'||page==='work'||page==='games'||page==='about'||page==='music'||page==='contact'||page==='home')launch(((page==='home'?index:menuPos)+d+6)%6)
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
 b.onpointerdown=ev=>{clearTimeout(b.timer);b.classList.add('hit');b.setPointerCapture?.(ev.pointerId);if(['left','right','up','down'].includes(b.dataset.key)){b.repeat=false;b.delay=setTimeout(()=>{b.repeat=true;control(b.dataset.key);b.loop=setInterval(()=>control(b.dataset.key),125)},350)}}
 b.onlostpointercapture=b.onpointerup=()=>{clearTimeout(b.delay);clearInterval(b.loop);b.classList.remove('hit')}
 b.onpointercancel=b.onpointerup;b.onpointerleave=()=>b.classList.remove('hit')
 b.onclick=ev=>{if(b.repeat&&ev.detail){b.repeat=false;return}if(!ev.detail||!['home','start'].includes(b.dataset.key))glow(b);control(b.dataset.key)}
}
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.key==='Tab'||e.key==='Shift')return
 const k=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'a',' ':'a',a:'a',b:'b',Escape:'b',Backspace:'b',Home:'home',q:'l',e:'r',s:'start'})[e.key]
 if(!k&&page!=='ready'&&page!=='boot'&&!crossing&&!resting)return
 if(e.target.matches('iframe'))return
 if(['Enter',' '].includes(e.key)&&e.target.matches('button:focus-visible,a:focus-visible')&&!e.repeat&&page!=='ready')return
 e.preventDefault();if(e.repeat&&!e.key.startsWith('Arrow'))return
 if(e.key.startsWith('Arrow'))document.activeElement?.blur()
 const btn=document.querySelector('[data-key="'+(k||'a')+'"]');glow(btn);control(k||'a')
})
$('#launch').addEventListener('click',e=>{if(page==='boot')control('a')})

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
 if(!document.hidden)for(let key of current)if(!held.has(key)){
 glow(document.querySelector('[data-key="'+key+'"]'));control(key);break
 }
 held=current;requestAnimationFrame(controller)
}
window.addEventListener('gamepadconnected',controller)

resumePrompt.onclick=wakeMenu
$('#pixels').onclick=finishIntro
document.addEventListener('pointermove',()=>{if(page==='home'&&!resting)resetIdle()},{passive:true})
document.addEventListener('visibilitychange',resetIdle)
