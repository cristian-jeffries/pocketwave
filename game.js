const apps=[['Projects','work'],['Sound Lab','studio'],['Music','music'],['Settings','settings'],['About','about'],['Contact / CV','contact']]
const aboutPages=[
 ['Profile',`<div class="identity"><canvas width="32" height="26" aria-hidden="true"></canvas>
  <div><h1>Cristian Jeffries</h1><small>Chandler, Arizona</small></div></div>
  <p>I’m a designer, developer, and musician driven by curiosity and a love for people. I enjoy solving problems in unexpected ways and building things that leave others more capable than before.</p>`],
 ['Work',`<div class="timeline">
  <section><small>July 2026 – present</small><h2>Desata PMS</h2><p>Frontend developer & UI/UX designer</p></section>
  <section><small>2024 – present</small><h2>IDIA</h2><p>Digital navigator</p></section></div>`],
 ['Education',`<div class="degree"><small>Class of 2024</small><h1>Arizona State University</h1>
  <p>BA in Media Arts and Sciences</p><p>Sound design and music production</p></div>`],
 ['Skills',`<div class="tools">${[['Design','Prototyping in Claude Design and Figma'],['Games','HTML, Godot and PICO-8'],['Music','Ableton Live, Logic Pro and FL Studio']].map(([label,body])=>
  '<div><canvas width="32" height="26" aria-hidden="true"></canvas><p><b>'+label+'</b>'+body+'</p></div>').join('')}</div>`]
]
let quickOrigin=null,aboutPage=0
function turnAbout(delta){
 const before=$('.categoryLine').getBoundingClientRect()
 aboutPage=(aboutPage+delta+aboutPages.length)%aboutPages.length
 showAbout()
 animateCategory(before,Math.sign(delta),$('.bio'))
}
function showAbout(){
 view.innerHTML='<nav aria-label="About pages"></nav><div class="bio" aria-live="polite">'+aboutPages[aboutPage][1]+'</div>'
 categoryButtons(aboutPages.map(([name])=>name),aboutPage,i=>turnAbout(i-aboutPage))
 view.querySelectorAll('.tools canvas').forEach((c,i)=>icon(c,[3,0,1][i]))
 const contact=button('Contact / CV',()=>{menuPos=5;change('contact');aboutLink=true})
 contact.className='profileLink'
 view.append(contact)
 bind([[contact]])
 $('.bio').scrollTop=0
 draw()
}
const email='cristianjeffries@icloud.com'
function showContact(start){
 view.innerHTML=`<div class="address"><h1>Cristian Jeffries</h1><small>Chandler, Arizona</small></div>
 <div class="contactGrid"></div><div class="destination"><p aria-live="polite"></p>
 <button type="button" aria-live="polite">Select · Copy email</button></div>`
 const grid=$('.contactGrid')
 const links=[button('Email me',null,'mailto:'+email),button('Download résumé',null,'Cristian_Jeffries_Resume.pdf')]
 links.forEach((link,i)=>{
  link.className='tile'
  link.setAttribute('aria-label',link.textContent)
  link.innerHTML='<canvas width="32" height="30" aria-hidden="true"></canvas>'+(i?'Résumé':'Email')
 })
 grid.append(...links)
 addCursor(grid)
 $('.destination button').onclick=copyEmail
 bind([links],start??0)
}
async function copyEmail(){
 const hint=$('.destination button')
 clearTimeout(hint.timer)
 try{await navigator.clipboard.writeText(email);hint.textContent='Email copied'}
 catch{hint.textContent='Select the address to copy it';focusOn(0)}
 hint.timer=setTimeout(()=>hint.textContent='Select · Copy email',2200)
}
// Public Spotify album IDs and unmodified artwork. No API credentials or audio files.
const records=[
 ['idk if i can make it',2025,'3e6hJ7GMbdgGN497dwzX1R','8a56a61c02257826863edd8c',[
  ["idk if i can make it", 233, "1CbMWGCoRFGFr6ucYtBrMK"]
 ]],
 ['Supervision',2024,'1fGky8fvMoBnADhi5euCHZ','a6708c79fb6bef12af7ddfaf',[
  ["Supervision", 220, "1wUSZil2cc9J2xBAA7OE6Q"]
 ]],
 ['Strawberry',2023,'1CgHofxrT6aMDBpxnYW3ZS','7921fd990b045720b89f6553',[
  ["Strawberry", 163, "4ZxdERAcjbeMzOqTxjuT4K"]
 ]],
 ['Yeah',2023,'7AyQwdZQoWkIqrgOeflUuJ','f61f8288622735024315912f',[
  ["Lost Souls", 177, "04DnIMlILjkoVmmHlUoSLE"],
  ["No Going Back", 256, "0PJG5CmKLDk8BJmkU3kQz2"],
  ["Nobody", 322, "0h38MoUw35X9qp4ydH4Pwy"]
 ]],
 ['Low Rider',2023,'3RnBUibhGmwrn3wKHgARVi','fe841cf3eefe7292802ade5d',[
  ["Low Rider", 231, "76DNZrKOBjClE4oJtTRw3M"]
 ]],
 ['Motion',2023,'4ulyUXZwNkqzgpTR4ZXF1v','3455c3eb958c1aaa94ae8219',[
  ["New Day (intro)", 102, "0zUU4v6R7lCg5PkfoOjs9F"],
  ["Danger", 132, "16oe4WXBTMijKKuWB1eipu"],
  ["i hear u", 161, "4rbKp5Vj6aMOgu9JiC3kbe"],
  ["Hate Me", 96, "49cOGP09YX305DpxhLbFrQ"],
  ["RaceV2", 182, "5yUK8IsRSED1TXnCAJeIz4"],
  ["Munsta", 131, "15G7Svx2n0mSP0EHHJVYky"],
  ["Dota & Theta", 139, "5nsV6oVviTHPJ21SOSdXcX"],
  ["Silent Mood (pt. 1)", 227, "2tbkAiWqWRxsHBjLiLvcYa"],
  ["Pray (pt. 2)", 135, "5Ip75RTbro2Os1py8CHJxC"],
  ["Walk", 133, "3bkNVlHcHvg6k9vNU5Bulz"],
  ["Metronome", 239, "3NPUbYwBUTQGBDp4Hv7ifY"],
  ["Lowlight (outro)", 150, "2eCUf4LHJD7fdXVDM4w5fO"]
 ],'Album'],
 ['Crystalline',2022,'3gdvGlBQUhzRaPj0SLPDgL','b963d37447de22a2872cb1b0',[
  ["Crystalline", 253, "6GQJxdzy5B6pHbpuQ7Nh9c"]
 ]],
 ['Nevermind',2022,'54KH0q5lBTutiB1oo2OUjf','26564cbe45b8b794ea40ad4e',[
  ["Nevermind", 123, "4EfCItIrZnqvyRxSboC4Wf"],
  ["Time Flies", 272, "4bRs9yPeb5wXL3DCN4n6ma"]
 ]],
 ['Oceans',2022,'5ozHofK3pfSe1qnelrZEkK','8e2ecb33aaea202c65d90ddd',[
  ["Oceans", 156, "0WFU67gaPV80Yl5Sms1Sae"]
 ]],
 ['When We Fall',2021,'3erRKztRST5JImVsr9WQtI','d3cc40034414710b6010cc6a',[
  ["When We Fall", 165, "5uWLTKtDVic7w8a48QR8jq"]
 ]]
].map(([name,year,id,image,tracks,type='Single'])=>({
 name,year,id,image,tracks,count:tracks.length,type,url:'https://open.spotify.com/album/'+id
}))
const musicFilters=['All','Albums','Singles']
function newMusicLibrary(){
 return {category:0,grid:false,positions:musicFilters.map(()=>({selection:0,grid:null}))}
}
let musicLibrary=newMusicLibrary()
function musicList(){
 const filter=musicFilters[musicLibrary.category]
 return filter==='All'?records:records.filter(record=>record.type+'s'===filter)
}
function musicPosition(){return musicLibrary.positions[musicLibrary.category]}
function changeMusicCategory(i){
 const before=$('.categoryLine').getBoundingClientRect()
 saveGridPosition()
 const direction=Math.sign(i-musicLibrary.category)
 musicLibrary.category=(i+musicFilters.length)%musicFilters.length
 renderLibrary()
 animateCategory(before,direction,$('.shelf'))
}
function addCover(record,cover){
 const img=new Image()
 img.alt=''
 img.onerror=()=>{
  const fallback=document.createElement('canvas')
  fallback.width=86;fallback.height=94
  drawRecord(fallback,0)
  img.replaceWith(fallback)
 }
 img.src='https://i.scdn.co/image/ab67616d00001e02'+record.image
 cover.append(img)
}
let spotifyAPI,activePlayer
function loadSpotify(){
 if(!spotifyAPI)spotifyAPI=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  window.onSpotifyIframeApiReady=resolve
  script.onerror=()=>{spotifyAPI=null;reject(new Error('Spotify could not load'))}
  script.src='https://open.spotify.com/embed/iframe-api/v1'
  document.head.append(script)
 })
 return spotifyAPI
}
function closePlayer(){
 const previous=activePlayer
 activePlayer=null
 if(!previous)return
 clearTimeout(previous.timeout)
 previous.controller?.destroy()
}
const playerHeight=232
function fitPlayer(){
 const box=view.querySelector('.spotifyFrame'),frame=box?.querySelector('iframe')
 if(!frame||!box.clientWidth||!activePlayer)return
 // Allow room for the full artwork and controls inside Spotify’s track embed.
 const scale=Math.min(1,box.clientHeight/playerHeight)
 frame.title=rows[activePlayer.track][0].title+' on Spotify'
 frame.style.width=box.clientWidth/scale+'px'
 frame.style.height=playerHeight+'px'
 frame.style.transform='scale('+scale+')'
}
window.addEventListener('resize',fitPlayer)
function currentRecord(){return musicList()[musicPosition().selection]}
function updateTrackHints(){
 const list=view.querySelector('.trackList')
 if(!list)return
 list.parentElement.classList.toggle('moreAbove',list.scrollTop>1)
 list.parentElement.classList.toggle('moreBelow',list.scrollTop+list.clientHeight<list.scrollHeight-1)
}
function focusTrack(track){
 const list=track.parentElement
 const marker=list.firstElementChild
 marker.style.transform='translateY('+index*100+'%)'
 if(track.offsetTop<list.scrollTop)list.scrollTop=track.offsetTop
 else if(track.offsetTop+track.offsetHeight>list.scrollTop+list.clientHeight)
  list.scrollTop=track.offsetTop+track.offsetHeight-list.clientHeight
 updateTrackHints()
}
window.addEventListener('resize',()=>{
 if(page==='record')focusTrack(rows[index][0])
})
function showRecord(start){
 const record=currentRecord()
 view.innerHTML=`<div class="sleeve"><span class="cover"></span><div><h1></h1>
 <p>Cristian Jeffries</p><small></small><a target="_blank" rel="noopener">Open Spotify ↗</a></div></div>
 <div class="trackPanel"><div class="trackList"><span class="trackMarker" aria-hidden="true"></span></div></div>
 <div class="spotifyFrame"></div>`
 addCover(record,$('.sleeve .cover'))
 $('.sleeve h1').textContent=record.name
 $('.sleeve small').textContent=record.year+' · '+record.count+(record.count===1?' track':' tracks')
 $('.sleeve a').href=record.url
 const list=$('.trackList')
 list.onscroll=updateTrackHints
 const tracks=record.tracks.map(([name,seconds],i)=>{
  const row=button('',()=>{focusOn(i);activateTrack(i)})
  row.className='song'
  const time=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  row.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span><span></span><i aria-hidden="true"><b></b><b></b><b></b></i><span>'+time+'</span>'
  row.children[1].textContent=name
  row.title=name
  list.append(row)
  return [row]
 })
 bind(tracks,start??0)
 mountTrack(index,false)
}
function activateTrack(i){
 const state=activePlayer
 if(!state||state.track!==i)return mountTrack(i,true)
 if(state.ready)state.controller.togglePlay()
 else if(!state.failed)state.requested=true
 else $('.spotifyFrame iframe')?.focus()
}
function mountTrack(i,requested){
 closePlayer()
 const [name,,id]=currentRecord().tracks[i]
 const box=$('.spotifyFrame')
 box.replaceChildren(document.createElement('div'))
 const state=activePlayer={track:i,requested}
 syncBoardwalk()
 const selected=rows[i][0]
 for(const [row] of rows){
  row.classList.remove('playing','loading')
  row.removeAttribute('aria-current')
 }
 selected.classList.add('loading')
 selected.setAttribute('aria-current','true')
 function fallback(){
  if(activePlayer!==state||state.ready||state.failed)return
  state.failed=true
  state.controller?.destroy()
  state.controller=null
  const frame=document.createElement('iframe')
  frame.title=name+' on Spotify'
  frame.allow='encrypted-media; autoplay'
  frame.src='https://open.spotify.com/embed/track/'+id
  box.replaceChildren(frame)
  selected.classList.remove('loading')
  $('[data-key="select"]').title='Use the Spotify player'
  fitPlayer()
 }
 state.timeout=setTimeout(fallback,9000)
 loadSpotify().then(api=>{
  if(activePlayer!==state||state.failed)return
  api.createController(box.firstChild,{uri:'spotify:track:'+id,width:'100%',height:playerHeight},controller=>{
   if(activePlayer!==state||state.failed){controller.destroy();return}
   state.controller=controller
   fitPlayer()
   controller.addListener('ready',()=>{
    if(activePlayer!==state||state.failed||state.ready)return
    clearTimeout(state.timeout)
    state.ready=true
    selected.classList.remove('loading')
    $('[data-key="select"]').title='Play / pause (V)'
    fitPlayer()
    if(state.requested)controller.play()
   })
   controller.addListener('playback_update',event=>{
    if(activePlayer!==state||!state.ready)return
    trackPlayback(state,event.data.isPaused)
    selected.classList.toggle('playing',state.playing&&!event.data.isBuffering)
   })
  })
 }).catch(fallback)
}
function launch(i){
 menuPos=i;fromDetail=false;aboutLink=false;quickOrigin=null;project=0;aboutPage=0
 if(i===0){filterIndex=0;catalog=projects;project=categoryPositions[0].selection}
 change(apps[i][1])
}
function quickMenu(){
 if(page==='quick')return
 quickOrigin=page==='ready'?null:{page,index,mixing:page==='studio'&&!mixer.hidden}
 change('quick')
}
function icon(c,i,slider=22){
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
 for(const [y,x,color] of [[5,10,coral],[13,slider,mint],[21,14,gold]]){
  box(2,y-1,28,3,'#63578e');box(2,y-1,28,1,'#a89bd4')
  box(x-4,y-3,8,7,dark);box(x-3,y-3,6,6,color);box(x-2,y-3,4,1,cream)
 }
 }else if(i===4){
 box(15,3,2,5,cream);ring(16,3,2,mint);box(4,7,24,15,blue);box(2,11,28,8,blue);box(6,9,20,10,dark);box(10,12,3,4,mint);box(19,12,3,4,mint);box(8,22,5,2,violet);box(19,22,5,2,violet)
 }else{
 box(2,5,28,17,'#74c2bb');box(2,4,28,16,mint)
 for(let j=0;j<12;j++){box(2+j,5+Math.floor(j*.7),2,2,dark);box(28-j,5+Math.floor(j*.7),2,2,dark)}
 ring(15,14,3,cream);ring(18,14,3,cream);box(15,15,4,3,cream);box(16,18,2,1,cream)
 }}


const lcd=$('#lcd'),view=$('#view'),studio=$('#studio'),app=$('#app'),sky=$('#sky')
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)')
const themeColors={
 Classic:['#7effcf','#211d3b','#121125','#302b52'],
 Coral:['#ffac9f','#412238','#1b1128','#542c45'],
 Solar:['#ffda7e','#392434','#190f1b','#532e34'],
 Silver:['#dce6ff','#282d3d','#0e111a','#383f52'],
 Glacier:['#99eaff','#183557','#0c1129','#22456a']
}
const styles={
 theme:['Classic','Shell',...Object.keys(themeColors).slice(1)],
 scenery:['Auto','Dawn','Day','Sunset','Night'],
 sounds:['Glass','Arcade','Off']
}
function theme(){
 const matched={Original:'Coral',Crimson:'Solar',Graphite:'Silver',Glacier:'Glacier'}
 const name=preferences.theme==='Shell'?matched[window.pocketwaveShell?.name]||'Coral':preferences.theme
 const values=themeColors[name]
 for(const [i,key] of ['mint','shade','deep','surface'].entries())lcd.style.setProperty('--'+key,values[i])
 lcd.style.setProperty('--pet',values[0])
 lcd.dataset.theme=name
 const finish=view.querySelector('[data-finish]')
 if(finish)finish.textContent=window.pocketwaveShell.name
}
function scenery(){
 return preferences.scenery==='Auto'?skyPeriod(new Date().getHours()):preferences.scenery
}
function landscapePreview(){
 const c=$('.landscapePreview canvas')
 if(!c)return
 paint(c,'hero',0,-1,scenery())
 $('.landscapePreview small').textContent=scenery()
}
const milestones=[
 ['boot','First light','Switch on Pocketwave.',3],
 ['project','Curious mind','Open a project.',0],
 ['space','Launch day','Load SpaceDorito.',null],
 ['layers','In the mix','Play two tracks with notes in Sound Lab.',1],
 ['record','Crate digger','Open a release in Music.',2],
 ['explorer','Explorer','Visit all six apps.',4]
]
const journalKey='pocketwave.achievements'
const progress=new Set()
try{
 const saved=JSON.parse(localStorage.getItem(journalKey))
 if(Array.isArray(saved))for(const id of saved)progress.add(id)
}catch{}
function earn(id){
 if(progress.has(id))return
 progress.add(id)
 if(apps.every(([,key])=>progress.has('app-'+key)))progress.add('explorer')
 try{localStorage.setItem(journalKey,JSON.stringify([...progress]))}catch{}
}
function showAwards(start){
 const count=milestones.filter(([id])=>progress.has(id)).length
 view.innerHTML='<div class="badges"></div><div class="badgeInfo" aria-live="polite"></div>'
 const grid=$('.badges')
 const items=milestones.map(([id,name,goal,art],i)=>{
  const unlocked=progress.has(id)
  const b=button(name,()=>focusOn(i))
  b.className='badge'+(unlocked?' earned':'')
  b.setAttribute('aria-label',name+' · '+(unlocked?'Unlocked':'Locked')+' · '+goal)
  b.innerHTML='<canvas width="32" height="26" aria-hidden="true"></canvas><b>'+name+'</b>'
  if(id==='space'||id==='boot'){
   const g=b.firstChild.getContext('2d')
   const pixels=id==='space'?
    ['.....a.....','....aba....','....aba....','...abbba...','...accca...','..aabbbaa..','.abbbbbbaaa','aaabbbaaaaa','...a...a...','....ddd....','.....d.....']:
    ['.....d.....','..b..d..b..','...b...b...','...........','....ddd....','...ddddd...','..ddddddd..','aadddddddaa','ccccccccccc','..aaaaaaa..','....ccc....']
   pixels.forEach((line,y)=>[...line].forEach((ch,x)=>{
    if(ch==='.')return
    g.fillStyle=({a:'#b096ff',b:'#f9f1ff',c:'#72ffd9',d:'#ffb765'})[ch]
    g.fillRect(5+x*2,2+y*2,2,2)
   }))
  }else icon(b.firstChild,art)
  grid.append(b)
  return b
 })
 $('#path').textContent='‹ ACHIEVEMENTS  '+count+'/'+items.length
 bind([items.slice(0,3),items.slice(3)],start??0)
}
let soundContext,lastCue=-Infinity
function cue(name){
 if(preferences.sounds==='Off'||!window.AudioContext||document.hidden)return
 const notes={move:[740],ok:[660,990],back:[660,440]}[name]
 const now=performance.now()
 if(!notes||now-lastCue<45)return
 lastCue=now
 try{
  const a=soundContext??=new AudioContext()
  if(a.state!=='running')a.resume().catch(()=>{})
  const arcade=preferences.sounds==='Arcade'
  notes.forEach((hz,i)=>{
   const o=a.createOscillator(),v=a.createGain(),t=a.currentTime+i*.055
   const length=name==='move' ? .055 : arcade ? .09 : .15
   o.type=arcade?'square':'sine'
   o.frequency.setValueAtTime(hz,t)
   o.frequency.exponentialRampToValueAtTime(hz*1.03,t+length)
   v.gain.setValueAtTime(.0001,t)
   v.gain.linearRampToValueAtTime((arcade ? .009 : .036)*(name==='move' ? .55 : 1),t+.005)
   v.gain.exponentialRampToValueAtTime(.0001,t+length)
   o.connect(v).connect(a.destination)
   o.start(t);o.stop(t+length+.01)
  })
 }catch{}
}

const preferences={theme:'Classic',scenery:'Auto',sounds:'Glass',bgm:true,hardware:true,startup:true,chime:true,haptics:true,reduced:false,idle:1}
const delays=[1,2,5,0]
const settingsKey='pocketwave.preferences'
try{
 const saved=JSON.parse(localStorage.getItem(settingsKey))
 for(const [key,values] of Object.entries(styles))if(values.includes(saved?.[key]))preferences[key]=saved[key]
 for(const key of ['hardware','startup','bgm'])if(typeof saved?.[key]==='boolean')preferences[key]=saved[key]
 if(typeof saved?.chime==='boolean')preferences.chime=saved.chime
 if(typeof saved?.haptics==='boolean')preferences.haptics=saved.haptics
 if(typeof saved?.reduced==='boolean')preferences.reduced=saved.reduced
 if(delays.includes(saved?.idle))preferences.idle=saved.idle
}catch{} // Settings still work for this visit if storage is unavailable.
theme()
const still={get matches(){return preferences.reduced||systemMotion.matches}}
document.documentElement.classList.toggle('reduceMotion',still.matches)

const softwareVersion=new URL(document.currentScript.src).searchParams.get('v')
const audioVersion=softwareVersion?'?v='+softwareVersion:''
const effects=deviceAudio('hardware.wav'+audioVersion)
document.addEventListener('visibilitychange',()=>{if(document.hidden)effects.stop()})
function settingsIcon(kind){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=16
 canvas.setAttribute('aria-hidden','true')
 const ctx=canvas.getContext('2d')
 const sprites={
  award:['...aaaaaaaaa...','.a.aabbbbbaa.a.','.aa.aaaaaaa.aa.','..aaaaaaaaaaa..','....aaaaaaa....','.....aaaaa.....','.......a.......','......aaa......','....aaaaaaa....'],
  finish:['.....aaaaa.....','...aaaaaaaaa...','..aabbaaabbaa..','.aaabbaaaabbaa.','.aaaaaaaaaaaaa.','.aabbaaaabaaaa.','.aabbaaaaaaaaa.','.aaaaaa........','..aaaaaa.......','...aaaaaaa.....','.....aaaa......'],
  chime:['......aa.......','.....aaa....b..','....aaaa.b...b.','.aaaaaaa..b..b.','.aaaaaaa..b...b','.aaaaaaa..b...b','.aaaaaaa..b...b','.aaaaaaa..b..b.','....aaaa.b...b.','.....aaa....b..','......aa.......'],
  haptics:['.....aaaaa.....','.....a...a.....','..a..a...a..a..','.a...a...a...a.','a..a.a.b.a.a..a','.a...a...a...a.','..a..a...a..a..','.....a...a.....','.....aaaaa.....'],
  motion:['.......aa......','........aa.....','..bbbb...aa....','..........aa...','bbbbb......aa..','............aa.','bbbbb......aa..','..........aa...','..bbbb...aa....','........aa.....','.......aa......'],
  sleep:['....aaaa....b..','...aaa.....bbb.','..aaa.......b..','.aaaa..........','.aaaa....b.....','.aaaa...bbb....','.aaaaa...b.....','..aaaaa......a.','...aaaaaaaaaa..','....aaaaaaaa...','......aaaa.....'],
  controls:['..aaaaaaaaaaa..','.aaaaaaaaaaaaa.','.aaa.aaaaaaaaa.','aaa...aaaaabaaa','aaaa.aaaabaaaaa','aaaaaaaaaaaaaaa','aaaaa.....aaaaa','aaa.........aaa'],
  info:['.....aaaaa.....','...aaaaaaaaa...','..aaa.....aaa..','.aaa...b...aaa.','.aa.........aa.','.aa...bb....aa.','.aa....b....aa.','.aa....b....aa.','.aa...bbb...aa.','.aaa.......aaa.','..aaa.....aaa..','...aaaaaaaaa...','.....aaaaa.....']
 }
 const colors={award:'#ffcf76',finish:'#c5a2ff',chime:'#ff999d',haptics:'#ffa7dc',motion:'#7effcf',sleep:'#ffcf76',controls:'#a99bff',info:'#7dcaff'}
 const pattern=sprites[kind]
 pattern.forEach((row,y)=>[...row].forEach((pixel,x)=>{
  if(pixel==='.')return
  ctx.fillStyle=pixel==='a'?colors[kind]:'#fff0da'
  ctx.fillRect(x,y+Math.floor((16-pattern.length)/2),1,1)
 }))
 return canvas
}
function showSettings(start){
 const list=document.createElement('div')
 list.className='settingsList'
 view.append(list)
 function row(kind,label,action){
  const b=button(label,action)
  b.className='setting'
  b.prepend(settingsIcon(kind))
  list.append(b)
  return b
 }
 function preference(kind,label,value,update){
  const b=row(kind,label,event=>{
   const bounds=output.getBoundingClientRect()
   const previous=event.detail&&event.clientX>=bounds.left&&event.clientX<bounds.left+bounds.width/2
   b.adjust(previous?-1:1)
  })
  b.adjust=delta=>{
   const previous=still.matches
   update(delta)
   output.textContent=value()
   try{localStorage.setItem(settingsKey,JSON.stringify(preferences))}catch{}
   if(previous!==still.matches)motionChanged()
  }
  const output=document.createElement('span')
  output.textContent=value()
  if(label==='Color')output.dataset.finish=''
  output.setAttribute('aria-live','polite')
  b.append(output)
 }
 if(page==='custom'){
  list.classList.add('customList')
  list.innerHTML='<div class="landscapePreview"><canvas aria-hidden="true"></canvas><small></small></div>'
  landscapePreview()
  for(const [key,label,kind] of [['scenery','Scenery','sleep'],['theme','Theme','finish'],['sounds','Interface','chime']]){
   const choices=styles[key]
   preference(kind,label,()=>preferences[key],delta=>{
    preferences[key]=choices[(choices.indexOf(preferences[key])+delta+choices.length)%choices.length]
    if(key==='theme')theme()
    if(key==='scenery')landscapePreview()
    if(key==='sounds')cue('ok')
   })
  }
  preference('chime','Menu music',()=>preferences.bgm?'On':'Off',()=>{
   preferences.bgm=!preferences.bgm
   syncBoardwalk()
  })
  preference('haptics','Hardware',()=>preferences.hardware?'On':'Off',()=>{
   preferences.hardware=!preferences.hardware
   if(preferences.hardware)effects.hardware('a')
  })
  preference('chime','Startup',()=>preferences.startup?'On':'Off',()=>{preferences.startup=!preferences.startup})
  bind(Array.from(list.querySelectorAll('button'),b=>[b]),start??0)
  return
 }
 preference('chime','Title chime',()=>preferences.chime?'On':'Off',()=>{
  preferences.chime=!preferences.chime
  if(preferences.chime)confirmSound()
 })
 preference('haptics','Haptics',()=>preferences.haptics?'On':'Off',()=>{preferences.haptics=!preferences.haptics})
 preference('motion','Motion',()=>preferences.reduced?'Reduced':'System',()=>{preferences.reduced=!preferences.reduced})
 preference('sleep','Screensaver',()=>preferences.idle?preferences.idle+' min':'Off',delta=>{
  preferences.idle=delays[(delays.indexOf(preferences.idle)+delta+delays.length)%delays.length]
 })
 const shell=window.pocketwaveShell
 if(shell){
  list.classList.add('withFinish')
  preference('finish','Color',()=>shell.name,delta=>{shell.cycle(delta);theme()})
 }
 row('finish','Customize',()=>change('custom'))
 if(shell)row('finish','Showroom',()=>shell.openShowroom())
 row('award','Awards',()=>change('awards'))
 row('controls','Controls',()=>change('controls'))
 row('info','System info',()=>change('info'))
 bind(Array.from(list.children,b=>[b]),start??0)
}
function showSystemInfo(){
 view.innerHTML='<div class="deviceInfo"><canvas width="86" height="48" aria-hidden="true"></canvas><div><small>POCKETWAVE</small><h1>CJ-01</h1><p></p></div></div>'
 $('.deviceInfo p').textContent=softwareVersion?'Version '+softwareVersion:'Local preview'
 const g=$('.deviceInfo canvas').getContext('2d')
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 // A pocket-size version of the shell with the actual sunset on its display.
 rect(6,1,16,4,'#786b91');rect(64,1,16,4,'#786b91')
 rect(2,7,82,36,'#603696');rect(6,4,74,42,'#603696')
 rect(2,8,82,30,'#9a72ec');rect(5,5,76,36,'#9a72ec')
 rect(7,4,72,2,'#ceb3ff');rect(17,7,52,32,'#242038')
 const scene=document.createElement('canvas')
 paint(scene,'hero',0,-1,scenery())
 g.drawImage(scene,19,9,48,26)
 rect(38,36,10,1,'#7effcf')
 rect(5,21,10,4,'#302745');rect(8,18,4,10,'#302745')
 rect(71,24,5,5,'#fd718b');rect(77,19,5,5,'#ff9b93')
 rect(84,11,2,3,'#ff6268')
 actions([['Patch notes',()=>{releaseIndex=0;change('notes')}]])
}
let releases=[],releaseIndex=0
async function showPatchNotes(){
 const status=document.createElement('p')
 status.textContent='Loading patch notes…'
 view.append(status)
 try{
  if(!releases.length){
   const url='CHANGELOG.md'+(softwareVersion?'?v='+softwareVersion:'')
   const response=await fetch(url,{cache:'no-cache'})
   if(!response.ok)throw new Error('Changelog unavailable')
   const notes=parsePatchNotes(await response.text())
   if(softwareVersion&&notes[0].version!==softwareVersion)throw new Error('Release mismatch')
   releases=notes
  }
 }catch{
  if(page!=='notes'||!status.isConnected)return
  status.textContent='Couldn’t load the patch notes.'
  actions([['Try again',()=>change('notes')],['GitHub Releases ↗',null,'https://github.com/cristian-jeffries/pocketwave/releases']])
  return
 }
 if(page!=='notes'||!status.isConnected)return
 view.innerHTML='<nav class="releaseBar" aria-label="Patch versions"><button aria-label="Previous patch">‹</button><strong></strong><span></span><button aria-label="Next patch">›</button></nav><div class="reader"><div class="notesText" tabindex="0" role="region" aria-label="Release notes"></div></div>'
 const [prev,next]=view.querySelectorAll('.releaseBar button')
 prev.onclick=()=>turnPatch(-1)
 next.onclick=()=>turnPatch(1)
 $('.notesText').onscroll=updateReaderHints
 turnPatch(0)
}
function updateReaderHints(){
 const text=$('.notesText')
 if(!text)return
 text.parentElement.classList.toggle('moreAbove',text.scrollTop>1)
 text.parentElement.classList.toggle('moreBelow',text.scrollTop+text.clientHeight<text.scrollHeight-1)
}
window.addEventListener('resize',updateReaderHints)
function turnPatch(delta){
 const text=$('.notesText')
 if(!text)return
 releaseIndex=(releaseIndex+delta+releases.length)%releases.length
 const note=releases[releaseIndex]
 $('.releaseBar strong').textContent='v'+note.version
 $('.releaseBar span').textContent=note.date
 contentHint=note.version+' · '+note.title
 $('#help').textContent=contentHint
 text.replaceChildren()
 function add(parent,tag,label){
  const el=document.createElement(tag)
  el.textContent=label
  parent.append(el)
  return el
 }
 add(text,'h1',note.title)
 add(text,'p',note.summary)
 for(const section of note.sections){
  add(text,'h2',section.name)
  const list=add(text,'ul','')
  for(const bullet of section.bullets)add(list,'li',bullet)
 }
 text.scrollTop=0
 updateReaderHints()
 text.getAnimations().forEach(animation=>animation.cancel())
 if(delta&&!still.matches)text.animate([{opacity:.25,transform:'translateX('+delta*5+'%)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'})
}
function showControls(){
 const guide=document.createElement('dl')
 guide.className='controlGuide'
 for(const [key,action] of [
  ['D-pad · Arrows','Move · Up to tabs and header'],['A · Enter','Open or select'],['B · Esc','Go back'],
  ['L/R · Q/E','Browse within a screen'],['Start · S','Quick Access'],
  ['Select · V','View, play/stop or copy email'],['Home key','Return to launcher'],['P','Power on or off']
 ]){
  const dt=document.createElement('dt'),dd=document.createElement('dd')
  dt.textContent=key;dd.textContent=action
  guide.append(dt,dd)
 }
 view.append(guide)
}

let page='off',index=0,rows=[],menuPos=0,project=0
const captions=['Browse projects','Make a loop','Original music','Device preferences','Meet Cristian','Email or résumé']
let crossing=false,resting=false,idle,transitionID=0,oldIcon=-1
const bgm=boardwalk(),lake=lakeside()
function syncBoardwalk(){
 const reset=page==='off'||page==='ready'||page==='boot'
 const audible=preferences.bgm&&!document.hidden&&!resting
 const playMenu=!reset&&audible&&page!=='studio'&&!activePlayer?.playing
 const chord=lake.sync(audible&&page==='ready'?scenery():null,playMenu)
 bgm.sync(playMenu,reset,playMenu?chord:undefined)
}
function trackPlayback(state,paused){
 if(!state||state!==activePlayer||typeof paused!=='boolean')return
 state.playing=!paused
 syncBoardwalk()
}
// The direct portfolio link waits for input, even with BGM enabled.
for(const name of ['pointerdown','keydown','click'])document.addEventListener(name,bgm.unlock,true)
document.addEventListener('visibilitychange',syncBoardwalk)
window.addEventListener('pagehide',()=>{lake.sync(null);bgm.sync(false)})
window.addEventListener('pageshow',syncBoardwalk)
window.addEventListener('message',event=>{
 if(event.origin!=='https://open.spotify.com'||event.data?.type!=='playback_update'||!activePlayer)return
 if(event.source===$('.spotifyFrame iframe')?.contentWindow)trackPlayback(activePlayer,event.data.payload?.isPaused)
})
let cursorSlide
function addCursor(grid){
 const c=document.createElement('div')
 c.id='cursor'
 c.setAttribute('aria-hidden','true')
 grid.append(c)
}
function cursorPosition(previous){
 const c=$('#cursor')
 if(!c)return
 const before=c.style.length&&!still.matches?(previous||c.getBoundingClientRect()):null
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
 g.clearRect(0,0,32,26);icon(c,index,22+Math.round(5*Math.sin(phase)))
 function sq(x,y,w,h,a){g.fillStyle=a;g.fillRect(Math.round(x),Math.round(y),w,h)}
 const dark='#171329',mint='#79ffd6',white='#fff4d6'
 if(index===0){let h=Math.round(2+2*Math.sin(phase));sq(6,7-h,20,4+h,white);sq(8,8-h,11,1,'#9171cc')}
 if(index===1){sq(4,5,15,7,dark);for(let a=0;a<13;a++)sq(5+a,8+2*Math.sin(a+phase*2),1,1,mint);sq(4+3*(Math.floor(t*4)%8),16,2,4,mint)}
 if(index===2){sq(7,6,3,1,'#292348');for(let a=0;a<3;a++)sq(14+9*Math.cos(phase+a*.12),13+9*Math.sin(phase+a*.12),1,1,white)}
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
 if(page==='home'&&preferences.idle&&!resting&&!document.hidden)idle=setTimeout(()=>{
  if(page!=='home'||crossing||document.hidden)return
  resting=true
  syncBoardwalk()
  app.inert=true
  sky.hidden=false
  resumePrompt.hidden=false
  startSunset()
  if(still.matches){app.hidden=true;draw();return}
  fadeIdle(app,1,0,1250).onfinish=()=>{app.hidden=true}
  fadeIdle(resumePrompt,0,1,450,800)
 },preferences.idle*60000)
}
function finishWake(){
 if(!resting)return
 cancelIdleFades()
 resting=false
 syncBoardwalk()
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
 page='ready';syncBoardwalk();rows=[];app.hidden=true;view.replaceChildren();sky.hidden=false;$('#launch').hidden=false;startSunset()
}
let stopReturn
// Keep the original artwork above the scrolling rack until it reaches its slot.
function returnCartridge(art,start){
 const entry=rows[index][0]
 const slot=gridMode?entry.querySelector('.cover'):entry
 const end=slot.getBoundingClientRect(),bounds=app.getBoundingClientRect()
 if(!start.width||!end.width||start.bottom<=view.getBoundingClientRect().top)return
 const box=rect=>({
  left:rect.left-bounds.left+'px',top:rect.top-bounds.top+'px',
  width:rect.width+'px',height:rect.height+'px'
 })
 // Match the destination's frame and crop before swapping the two layers.
 const frame=getComputedStyle(slot)
 const shadow=getComputedStyle(slot,gridMode?null:'::before').boxShadow
 const cover=entry.querySelector('.cover')
 const face=art.querySelector('.projectArt')
 const inset=getComputedStyle(gridMode?cover.firstElementChild:cover)
 art.style.boxShadow=getComputedStyle(art,'::before').boxShadow
 art.classList.add('returning')
 art.classList.toggle('toGrid',gridMode)
 art.setAttribute('aria-hidden','true')
 app.append(art)
 const timing={duration:235,easing:'cubic-bezier(.22,.72,.25,1)',fill:'forwards'}
 const flight=art.animate([box(start),{
  ...box(end),padding:frame.padding,borderRadius:frame.borderRadius,
  boxShadow:shadow,filter:'none'
 }],timing)
 face.animate([{borderRadius:inset.borderRadius,boxShadow:'none'}],timing)
 // Keep one cartridge fully opaque throughout, even on an interrupted return.
 slot.classList.add('awaitingReturn')
 const cursor=$('#cursor')?.animate([{opacity:0},{opacity:1}],{delay:155,duration:80,fill:'backwards'})
 stopReturn=()=>{
  flight.onfinish=null
  flight.cancel()
  slot.classList.remove('awaitingReturn')
  art.remove()
  cursor?.cancel()
  stopReturn=null
 }
 flight.onfinish=stopReturn
}
window.addEventListener('resize',()=>stopReturn?.())
function clearScene(){
 stopReturn?.()
 stopPull?.()
 for(const layer of [app,view,studio])for(const a of layer.getAnimations?.()||[])a.cancel()
}
// Isolate the outgoing screen so its IDs and controls never affect the live app.
const priorScreen=$('#priorScreen'),snapshot=priorScreen.attachShadow({mode:'open'})
snapshot.append($('link[rel="stylesheet"]').cloneNode())
let stopPull
function captureSection(){
 const copy=app.cloneNode(true)
 copy.querySelector(page==='studio'?'#view':'#studio').remove()
 copy.querySelectorAll('iframe').forEach(frame=>frame.remove())
 const region=page==='studio'?studio:view
 const sources=region.querySelectorAll('canvas')
 copy.querySelectorAll('canvas').forEach((canvas,i)=>{
  if(canvas.width&&canvas.height)canvas.getContext('2d').drawImage(sources[i],0,0)
 })
 snapshot.append(copy)
 for(const selector of ['#view','#studio','.rack','.bio','.trackList','.notesText','#mixList']){
  const el=app.querySelector(selector)
  if(el?.scrollTop&&copy.querySelector(selector))copy.querySelector(selector).scrollTop=el.scrollTop
 }
 return copy
}
function pinchAndPull(copy,opening){
 const menu=opening?copy:app,section=opening?app:copy
 const tile=menu.querySelector('.tile.on'),cursor=menu.querySelector('#cursor')
 const rect=tile.getBoundingClientRect(),screen=menu.getBoundingClientRect()
 const edges=[rect.top-screen.top,screen.right-rect.right,screen.bottom-rect.bottom,rect.left-screen.left]
 const inset=pad=>edges.map(edge=>edge+pad+'px').join(' ')
 const grip=inset(rect.height*.045)
 const gap=parseFloat(getComputedStyle(cursor,'::before').top)||-4
 const panel=$('#pullPanel'),corners=$('#pullCorners')
 priorScreen.classList.toggle('closing',!opening)
 app.classList.toggle('pullOpen',opening)
 app.inert=true
 const timing={duration:opening?280:210,fill:'both',direction:opening?'normal':'reverse'}
 const animations=[]
 function run(el,frames){animations.push(el.animate(frames,timing))}
 const beats=[{offset:0,easing:'cubic-bezier(.22,.85,.35,1)'},{offset:.16},
  {offset:.22,easing:'cubic-bezier(.55,.02,.18,1)'},{offset:.9,easing:'ease-out'},{offset:1}]
 const outline=[inset(gap),grip,grip,'1px','-4px']
 const body=[inset(0),grip,grip,'0px','0px']
 run(cursor,[{opacity:0},{opacity:0}])
 run(corners,beats.map((beat,i)=>({...beat,inset:outline[i],opacity:i===4?0:1})))
 run(panel,beats.map((beat,i)=>({...beat,inset:body[i],borderRadius:i<3?'2cqh':'0px',opacity:[0,0,1,1,0][i]})))
 run(tile,[{transform:'none',offset:0,easing:beats[0].easing},{transform:'scale(.91)',offset:.16},{transform:'scale(.91)',offset:1}])
 run(menu,[{opacity:1},{opacity:1,offset:.2},{opacity:.35,offset:.54},{opacity:0,offset:.9},{opacity:0}])
 run(section,beats.map((beat,i)=>({...beat,clipPath:'inset('+body[i]+')',opacity:i<3?0:1})))
 stopPull=()=>{
  animations[0].onfinish=null
  animations.forEach(animation=>animation.cancel())
  copy.remove()
  app.classList.remove('pullOpen')
  app.inert=false
  stopPull=null
 }
 animations[0].onfinish=stopPull
}
window.addEventListener('resize',()=>stopPull?.())
function enterScene(prev,next,oldBounds,projectDirection,returningArt){
 resetIdle()
 if(still.matches)return
 if(prev==='ready'&&next==='home'){dissolve();return}
 const timing={duration:190,easing:'cubic-bezier(.2,.8,.24,1)'}
 if(next==='quick'||prev==='quick'){app.animate([{opacity:.4,transform:'translateY(10%)'},{opacity:1,transform:'none'}],timing);return}
 if(prev==='work'&&next==='detail'&&oldBounds?.width){
  const art=$('.cartridge'),end=art.getBoundingClientRect()
  const x=oldBounds.left-end.left+(oldBounds.width-end.width)/2
  const y=oldBounds.top-end.top+(oldBounds.height-end.height)/2
  const scale=Math.min(oldBounds.width/end.width,oldBounds.height/end.height)
  art.animate([{transform:'translate('+x+'px,'+y+'px) scale('+scale+')'},{transform:'none'}],{...timing,duration:285})
  for(const part of view.querySelectorAll('.projectMeta,.projectCopy')){
   part.animate([{opacity:0,transform:'translateY(1.5cqh)'},{opacity:1,transform:'none'}],{...timing,delay:90,fill:'backwards'})
  }
  return
 }
 if(returningArt){
  returnCartridge(returningArt,oldBounds)
  return
 }
 if(next==='detail'){
  const dx=projectDirection>0?'6%':'-6%'
  view.animate([{opacity:.25,transform:'translateX('+dx+')'},{opacity:1,transform:'none'}],timing);return
 }
 if(apps.some(([,target])=>target===next)&&prev!==next){
  const layer=next==='studio'?studio:view
  layer.animate([{opacity:.5,transform:'scale(.975)'},{opacity:1,transform:'scale(1)'}],timing)
 }
}
function confirmSound(){
 if(!preferences.chime||!window.AudioContext)return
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
let breezeAt=Infinity,flowerStart=Infinity,nextFlower=Infinity
function startSunset(){
 flowerStart=breezeAt=Infinity
 nextFlower=performance.now()/1000+3
 draw()
}
function draw(t=performance.now()/1000){
 if(page==='off')return
 if(resting||page==='ready'){
  if(t>=nextFlower){
   flowerStart=t
   breezeAt=t+5.35
   nextFlower=t+15+Math.random()*15
  }
  if(!still.matches&&t>=breezeAt){breezeAt=Infinity;lake.puff()}
  paint(sky,'hero',still.matches?0:t,still.matches?-1:t-flowerStart,scenery())
 }else if(page==='home')animateIcon(t)

 else if(page==='about'&&$('.identity canvas')){
  const c=$('.identity canvas')
  icon(c,4)
  if(!still.matches&&t%3.7<.19){
   const g=c.getContext('2d')
   g.fillStyle='#171329';g.fillRect(9,12,14,3)
  }
 }else if(page==='work'||page==='detail'){
  const pic=view.querySelector(page==='work'?'.entry.on canvas':'canvas[data-art]')
  if(pic)paint(pic,pic.dataset.art,t)
 }
}
let motionFrame
// Use the browser's presentation clock. Pixel motion is measured in seconds, not frames.
function frame(now){
 if(still.matches)return
 if(!document.hidden&&!cartridge&&(resting||page==='ready'||page==='home'||page==='work'||page==='detail'||page==='about')){
  draw(now/1000)
 }
 motionFrame=requestAnimationFrame(frame)
}
systemMotion.onchange=motionChanged
// Refresh the clock even when reduced motion has stopped the animation loop.
setInterval(()=>{
 if(document.hidden||preferences.scenery!=='Auto')return
 if(page==='custom')landscapePreview()
 if(page==='ready')syncBoardwalk()
 if(still.matches&&(resting||page==='ready'))draw()
},60000)
function motionChanged(){
 if(window.pocketwaveShell)window.pocketwaveShell.reduced=preferences.reduced
 stopPull?.()
 cancelAnimationFrame(motionFrame)
 document.documentElement.classList.toggle('reduceMotion',still.matches)
 if(lcd.classList.contains('confirming')&&page==='ready')home()
 finishIntro();finishWake();resetIdle()
 if(still.matches)draw();else motionFrame=requestAnimationFrame(frame)
}
if(!still.matches)motionFrame=requestAnimationFrame(frame)
// Contact time, travel time, starting offsets and spin for each letter.
// Center first, then interleave side strikes with the heavier initials.
const studioSprites=new Map()
// D lands alone, U/I and T/O arrive in pairs, then the two bookends.
const studioEntries=[
 [1010,245,-116,-14,-.32], // S
 [805,365,-128,-105,-.75], // T
 [535,305,-82,143,.58],    // U
 [305,305,18,-238,.45],    // D
 [610,245,56,-223,-.65],   // I
 [865,285,97,143,-.55],    // O
 [1210,330,117,-43,.31]    // S
]
// Hold briefly on the three heavy contacts.
const strikeRate=1.05
const impactStops=[[940,38],[1320,55],[1510,48]]
const studioSettled=1780/strikeRate+impactStops.reduce((sum,[,hold])=>sum+hold,0)
function drawStudioLogo(ctx,elapsed){
 let t=elapsed*strikeRate
 for(const [hit,hold] of impactStops){
  if(t<=hit)break
  t=Math.max(hit,t-hold*strikeRate)
 }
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
  return .22*u+.78*u**3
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
 const offset=22*(1-slide)**2-8*kick(t-1402)
 const hop=Math.max(0,Math.min(1,(t-1320)/190))
 const lift=4*(1-hop)+4*hop*(1-hop)*15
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
   const impulse=distance===1?11*kick(t-when,145):1.7*kick(t-when-25,100)
   shove+=Math.sign(i-j)*impulse
  }
  // The offset C lands over T/U/D. The final pair straddles the D.
  const firstHit=kick(t-940,150)*[0,7,12,5,0,0,0][i]
  const shock=kick(t-1510,165)*[2,10,9,0,9,10,2][i]
  const x=50+21*i+dx*(1-progress)+contact+shove
  const y=195+dy*(1-progress)-duration*.22*u*(1-u)
   +Math.sign(dy)*kick(age,135)*8+shock+firstHit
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
  const x=47+76*i+offset+dx*remaining+(i?10*collision-6*(1-slide):11*cHit)
  const y=105+seat-lift+dy*remaining-(i?46:160)*u*(1-u)+10*slam-(i?5*collision:13*cHit)
  const angle=(i ? .27 : -.44)*remaining+(i ? .05 : -.04)*collision+.06*(i?0:cHit)
  pose(initials[i],10,x,y,angle,i?'#ff9c72':'#65f6cf',6)
  if(i){
   sparks(117+offset,114,age,4)
   for(const px of [77,163])sparks(px,192,t-1510,3)
  }else sparks(85,194,age,3)
 }
 // Layer the entire trail between C and J so it disappears under the J.
 drawInitial(0)
 drawStudioStar(ctx,(elapsed-starStart)/720)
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
 effects.stop()
 clearTimeout(bootTimer)
 page='ready'
 syncBoardwalk()
 $('#launch').classList.remove('starting','warming')
 $('#boot').hidden=true
 const logo=$('#studioLogo')
 if(logo)logo.hidden=true
 $('#title').hidden=false
 startSunset()
}
const starStart=studioSettled+70
let requestStar=false
function studioIntro(drawLoader){
 if(page!=='boot')return
 const logo=$('#studioLogo'),ctx=logo?.getContext('2d'),loader=$('#boot')
 if(!ctx)return ready()
 const fadeOut=still.matches?0:220,blackHold=250
 let start=performance.now(),part=''
 function frame(now){
  if(page!=='boot')return
  const skipping=requestStar
  if(requestStar){
   // Advance only. More presses cannot restart the star or skip its fade.
   start=Math.min(start,now-fadeOut-blackHold-starStart)
   requestStar=false
  }
  const elapsed=now-start
  const t=elapsed-fadeOut-blackHold
  const fadeStart=(still.matches?0:studioSettled)+1450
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
  if(!still.matches){
   const next=t>=starStart?'star':'letters'
   if(next!==part){part=next;effects.stage(part,0,skipping)}
  }
  if(t>=fadeStart+(still.matches?0:350))return ready()
  try{
   drawStudioLogo(ctx,still.matches?studioSettled:t)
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
 setNavTarget(null)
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
// Fixed desktop silhouette in the 128 × 96 face canvas. The P and W
// overlap, so both outer paths wind clockwise and the P counter runs back.
const pwShape=new Path2D(
 'M13 11 H36 Q61.3 11 61.3 34 Q61.3 56.5 35 56.5 H28 V84 H13 Z '+
 'M28 23 V44 H35 Q46 44 46 33.5 Q46 23 35 23 Z '+
 'M55.1 11 H68.1 L73.2 61 L79.3 29 H91.35 L98.7 61 L102.5 11 H115.8 L107.25 84 H93.4 L85.3 46.4 L77.8 84 H64 Z'
)
function drawWaterLogo(ctx,progress,waterPlan,solid){
 const {width,height}=ctx.canvas
 ctx.clearRect(0,0,width,height)
 ctx.save()
 ctx.fillStyle='#28364a'
 ctx.fill(pwShape)
 ctx.globalCompositeOperation='source-atop'
 const settle=Math.min(1,Math.max(0,(progress-.86)/.14))
 const top=11,bottom=84+5,depth=bottom-top+5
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
 for(const [bx,offset] of [[19,0],[43,.4],[67,.16],[88,.65],[108,.24]]){
  const by=Math.round(height-((progress*1.55+offset)%1)*height)
  if(by>surface(bx)+5)ctx.fillRect(bx,by,4,4)
 }
 ctx.globalAlpha=solid
 ctx.fillStyle='#7effcf'
 ctx.fillRect(0,0,width,height)
 ctx.globalAlpha=1-settle
 ctx.strokeStyle='#6cbaa9'
 ctx.lineWidth=3
 ctx.stroke(pwShape)
 ctx.restore()
}
// Paint the filled face separately so the sidewalls stay dark as the water rises.
function floatLogo(ctx,face,{time,rays,w,h}){
 const x=2.8*Math.sin(time*1.65),y=4.3*Math.sin(time*2.2-.8)
 const depth=5+2*Math.sin(time*1.45)
 const scale=h*.4/ctx.canvas.width
 ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
 ctx.save()
 ctx.translate(ctx.canvas.width/2+x,ctx.canvas.height/2+y)
 ctx.rotate(.039*Math.sin(time*1.8))
 ctx.transform(1,.018*Math.cos(time*1.45),-.035*Math.sin(time*1.45),1,0,0)
 ctx.imageSmoothingEnabled=false
 for(let i=9;i>0;i--)ctx.drawImage(face,-64+i*depth/9,-48+i)
 ctx.globalCompositeOperation='source-atop'
 const side=ctx.createLinearGradient(0,-35,0,44)
 side.addColorStop(0,'#349698')
 side.addColorStop(.7,'#17546a')
 side.addColorStop(1,'#0a334c')
 ctx.fillStyle=side
 ctx.fillRect(-80,-60,160,120)
 ctx.globalCompositeOperation='source-over'
 ctx.drawImage(face,-64,-48)
 ctx.globalCompositeOperation='source-atop'
 const bevel=ctx.createLinearGradient(0,-36,0,36)
 bevel.addColorStop(0,'#bfffff55')
 bevel.addColorStop(.45,'#77faff00')
 bevel.addColorStop(1,'#07385a33')
 ctx.fillStyle=bevel
 ctx.fillRect(-64,-48,128,96)
 ctx.restore()
 // Project the ocean's actual light shafts onto the moving silhouette.
 ctx.save()
 ctx.globalCompositeOperation='source-atop'
 ctx.translate(ctx.canvas.width/2,ctx.canvas.height/2)
 ctx.scale(1/scale,1/scale)
 ctx.translate(-w/2,-h/2)
 ctx.fillStyle='#d3fff83d'
 ctx.fill(rays)
 ctx.restore()
}
// A single pixel layer runs from the first LCD pulse through the PW fade.
function lightScreen(){
 const duration=2200+Math.floor(Math.random()*501)
 effects.stage('ocean',1+duration/1000)
 const ocean=$('#ocean'),ctx=ocean.getContext('2d'),start=performance.now()
 const bubbles=Array.from({length:52},(_,i)=>({
  x:Math.random(),y:Math.random(),speed:9+Math.random()*17,r:i%9===0?3:i%4===0?2:1
 }))
 $('#launch').classList.add('warming')
 $('#boot').hidden=false
 function drawOcean(now,age){
  const h=180,w=Math.round(h*lcd.clientWidth/(lcd.clientHeight||1))
  if(ocean.width!==w||ocean.height!==h){ocean.width=w;ocean.height=h}
  ctx.clearRect(0,0,w,h)
  const time=still.matches?0:(now-start)/1000
  const light=ctx.createLinearGradient(0,0,0,h*.8)
  light.addColorStop(0,'#8affee30')
  light.addColorStop(1,'#75eaff00')
  const rays=new Path2D()
  for(let i=0;i<12;i++){
   const x=w*(i+.45)/12+7*Math.sin(i*5+time*.6)
   const drift=(x-w*.58)*.55-28+6*Math.cos(time+i)
   const width=3+(i*13)%23
   rays.moveTo(x,0);rays.lineTo(x+width,0)
   rays.lineTo(x+drift+width*2,h);rays.lineTo(x+drift,h)
   rays.closePath()
  }
  ctx.fillStyle=light
  ctx.fill(rays)
  const wave=still.matches?0:Math.min(1,age/950)
  const radius=16+125*(1-(1-wave)**2)
  if(wave>0&&wave<1){
   for(const gap of [0,7]){
    ctx.strokeStyle='rgba(131,255,239,'+(1-wave)*(gap ? .16 : .42)+')'
    ctx.beginPath();ctx.arc(w/2,h/2,radius-gap,0,Math.PI*2);ctx.stroke()
   }
  }
  for(const b of bubbles){
   const x=b.x*w+3*Math.sin(time*2+b.y*28),y=h-((b.y*h+time*b.speed)%h)
   const dx=x-w/2,dy=y-h/2,d=Math.hypot(dx,dy)
   const push=wave>0?10*(1-wave)*Math.exp(-(((d-radius)/19)**2))/Math.max(d,1):0
   const px=Math.round(x+dx*push),py=Math.round(y+dy*push),r=b.r
   ctx.globalAlpha=Math.min(1,Math.abs(dx)/(w*.24)+Math.abs(dy)/70)*(.14+r*.13)
   ctx.fillStyle='#8deeea'
   if(r>1){
    ctx.strokeStyle='#65cfdc'
    ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.stroke()
    ctx.fillRect(px-r+1,py-r+1,2,1)
   }else ctx.fillRect(px,py,1,1)
  }
  ctx.globalAlpha=1
  return {time,rays,w,h}
 }
 function warm(now){
  drawOcean(now,0)
  if(!still.matches)introFrame=requestAnimationFrame(warm)
 }
 warm(start)
 bootTimer=setTimeout(()=>{
  cancelAnimationFrame(introFrame)
  startLoader(drawOcean,duration)
 },1000)
}
function startLoader(drawOcean,duration){
 const fadeAt=duration+(still.matches?400:650)
 const waterPlan={phase:Math.random()*Math.PI*2}
 const face=document.createElement('canvas')
 face.width=128;face.height=96
 const faceCtx=face.getContext('2d')
 const ctx=$('#waterLogo').getContext('2d'),start=performance.now()
 $('#launch').classList.remove('warming')
 $('#boot').hidden=false
 // The water level stops at the top, but the bubbles keep their own motion.
 function drawLoader(now){
  const elapsed=Math.max(0,now-start)
  const scene=drawOcean(now,elapsed)
  const progress=still.matches?1:elapsed/duration
  // Blend for 200ms, leaving a brief solid frame before the fade.
  const solid=still.matches?1:Math.min(1,Math.max(0,(elapsed-fadeAt+300)/200))
  drawWaterLogo(faceCtx,progress,waterPlan,solid)
  floatLogo(ctx,face,scene)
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
function setPower(on,direct=false){
 if(!on){effects.stop();cartridge?.exit()}
 if(on&&window.pocketwaveShell?.align(()=>setPower(true)))return
 const fade=!on&&page!=='off'&&!still.matches
 clearTimeout(bootTimer)
 cancelAnimationFrame(introFrame)
 clearTimeout(idle)
 if(page==='studio')stopBeat()
 if(!on){
  closePlayer()
  musicLibrary=newMusicLibrary()
  gridMode=true
  filterIndex=0
  categoryPositions=initialPositions()
 }
 page=on?'boot':'off'
 syncBoardwalk()
 quickOrigin=null;fromDetail=false;aboutLink=false;menuPos=project=index=0;rows=[]
 // Keep the last picture until the LCD fades, but stop playback and input now.
 if(fade){
  view.querySelector('iframe')?.remove()
  transitionID++
  stopPull?.()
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
  b.tabIndex=on?0:-1
 })
 $('.shoulder.l').setAttribute('aria-label','Previous section')
 $('.shoulder.r').setAttribute('aria-label','Next section')
 power.setAttribute('aria-checked',on)
 lcd.inert=!on
 $('.device').classList.toggle('off',!on)
 if(on){
  if(!direct)earn('boot')
  power.blur()
  if(direct){
   page='home'
   home()
  }else lightScreen()
 }
}
// Route one short pulse to the device that supplied the input.
function haptic(key,device){
 if(!preferences.haptics||document.hidden)return
 const powerPress=key==='power'
 const confirm=key==='a'||key==='b'||key==='start'||key==='select'
 try{
  if(device){
   const motor=device.vibrationActuator
   if(!motor?.playEffect)return
   motor.playEffect('dual-rumble',{
    duration:powerPress?65:confirm?42:28,
    strongMagnitude:powerPress ? .24:0,weakMagnitude:powerPress ? .5 : confirm ? .35 : .2
   })?.catch(()=>{})
  }else navigator.vibrate?.(powerPress?24:confirm?14:8)
 }catch{} // Vibration can be blocked by browser or device settings.
}
power.onclick=()=>{effects.hardware(page==='off'?'on':'off');setPower(page==='off');haptic('power')}
app.addEventListener('click',event=>{
 // Controller activation calls click() too. Only direct taps need a pulse here.
 if(event.isTrusted&&event.target.closest('button,a')){
  haptic('a')
  if(!cartridge&&!['studio','record'].includes(page))cue(event.target.closest('#path')?'back':'ok')
 }
})
function focusOn(i,followRow=false){
 stopReturn?.()
 setNavTarget(null)
 const items=rows.flat()
 if(!items.length)return
 index=(i+items.length)%items.length;if(page==='home'){
 menuPos=index;$('#help').textContent=captions[index]
 if(oldIcon!==index&&items[oldIcon]){const c=items[oldIcon].firstChild;c.getContext('2d').clearRect(0,0,32,26);icon(c,oldIcon)}
 oldIcon=index;cursorPosition();resetIdle()
 }
 items.forEach((b,j)=>b.classList.toggle('on',j===index))
 if(page==='awards'){
  const [id,,goal]=milestones[index]
  $('.badgeInfo').textContent=(progress.has(id)?'Unlocked · ':'Locked · ')+goal
  return
 }
 if(page==='record'){focusTrack(items[index]);return}
 if(page==='contact'){
  view.querySelectorAll('.contactGrid canvas').forEach((c,i)=>drawContact(c,i,index===i))
  cursorPosition()
  $('.destination p').textContent=index?'Download résumé · PDF':email
 }
 if(page==='work'||page==='music'){selectEntry(items,followRow);return}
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
 rows.flat().forEach((b,i)=>{b.onfocus=()=>focusOn(i);b.onpointermove=e=>{if(e.pointerType==='mouse'&&(i!==index||navTarget))focusOn(i)}})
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
function browseProject(delta){
 if(!catalog[project+delta])return
 project+=delta
 change('detail',null,delta)
}
function updateDetailHint(){
 if(page==='detail')app.classList.toggle('moreBelow',view.scrollTop+view.clientHeight<view.scrollHeight-4)
}
view.addEventListener('scroll',updateDetailHint,{passive:true})
new ResizeObserver(updateDetailHint).observe(view)
// Run the published cartridge in its own window. Only its canvas is visible.
// Keep Projects mounted underneath so exiting preserves scroll and selection.
let cartridge=null
const cartBits={left:1,right:2,up:4,down:8,a:16,b:32}
const cartKeys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',
 KeyA:'a',KeyZ:'a',Enter:'a',Space:'a',KeyB:'b',KeyX:'b',KeyS:'start',Escape:'start',Backspace:'start',Home:'home'}
function playSpaceDorito(url){
 if(cartridge)return
 const stage=document.createElement('section')
 stage.id='arcade'
 stage.setAttribute('aria-label','SpaceDorito')
 stage.innerHTML='<div class="cartStatus" role="status">Loading SpaceDorito…</div><button class="cartPause" aria-label="Pause game" title="Pause (Start)">Ⅱ</button><div class="cartMenu" hidden></div>'
 const status=stage.querySelector('.cartStatus'),pause=stage.querySelector('.cartPause'),menu=stage.querySelector('.cartMenu')
 const origin=rows.flat()[index]
 const host=window.pocketwaveShell?parent.document:document
 const inputs=new Map(),timers=new Map()
 let frame,cart,audio,timeout,selected=0,ready=false,failed=false,fullscreen=false
 const listeners=new AbortController()
 const options={signal:listeners.signal}
 app.inert=true
 stage.tabIndex=-1
 $('#display').append(stage)
 stage.focus({preventScroll:true})
 for(const b of controls){
  clearTimeout(b.timer)
  clearTimeout(b.delay)
  clearInterval(b.loop)
  b.classList.remove('hit')
 }
 function update(){
  let mask=0
  for(const input of inputs.values())mask|=input.mask
  if(cart)cart.pico8_buttons[0]=mask
  for(const b of controls)if(cartBits[b.dataset.key])b.classList.toggle('hit',!!(mask&cartBits[b.dataset.key]))
 }
 function clear(){
  for(const id of timers.values())clearTimeout(id)
  timers.clear();inputs.clear();update()
 }
 function release(source){
  const input=inputs.get(source)
  if(!input||timers.has(source))return
  // A quick tap must span at least one 30 Hz game frame.
  const delay=Math.max(0,48-(performance.now()-input.time))
  timers.set(source,setTimeout(()=>{
   inputs.delete(source);timers.delete(source);update()
  },delay))
 }
 function choose(i){
  const items=menu.querySelectorAll('button,a')
  selected=(i+items.length)%items.length
  items.forEach((item,n)=>item.classList.toggle('on',selected===n))
  if(document.activeElement!==items[selected])items[selected].focus({preventScroll:true})
 }
 function press(key,source,device){
  if(inputs.has(source)&&!timers.has(source))return
  if(key==='home'){exit(home);return}
  if(key==='start'){toggle();return}
  if(!cartBits[key])return
  if(!menu.hidden){
   if(key==='a')menu.querySelector('.on')?.click()
   else if(key==='b')failed?exit():toggle()
   else choose(selected+(['up','left'].includes(key)?-1:1))
   return
  }
  if(!ready)return
  if(audio?.state==='suspended')audio.resume().catch(()=>{})
  clearTimeout(timers.get(source));timers.delete(source)
  inputs.set(source,{mask:cartBits[key],time:performance.now()})
  if(key==='a'||key==='b')haptic(key,device)
  update()
 }
 let cancelInsertion
 function dispose(){
  cancelInsertion?.()
  cancelInsertion=null
  clearTimeout(timeout)
  clear()
  frame?.remove()
  cart=null
  audio?.close().catch(()=>{})
  audio=null
 }
 function exit(after,immediate=false){
  listeners.abort()
  dispose()
  if(fullscreen&&host.fullscreenElement)host.exitFullscreen().catch(()=>{})
  function restore(){
   stage.remove()
   app.inert=false
   cartridge=null
   if(origin?.isConnected)origin.focus({preventScroll:true})
   after?.()
  }
  if(immediate||failed||still.matches||!window.pocketwaveShell?.animateCard){restore();return}
  stage.inert=true
  cartridge.press=()=>{}
  const finish=window.pocketwaveShell.animateCard('eject',$('.projectIntro .cartridge img'),()=>effects.hardware('eject'),restore)
  // Power-off can interrupt the camera move without navigating to Home.
  cartridge.exit=()=>{after=null;finish()}
 }
 function toggle(){
  if(failed){exit();return}
  if(menu.hidden)showMenu()
  else{
   menu.hidden=true
   pause.hidden=false
   cart?.Module.pico8SetPaused?.(false)
   audio?.resume().catch(()=>{})
   stage.focus({preventScroll:true})
  }
 }
 function showMenu(){
  cancelInsertion?.()
  clear()
  cart?.Module.pico8SetPaused?.(true)
  audio?.suspend().catch(()=>{})
  pause.hidden=true
  menu.hidden=false
  menu.replaceChildren()
  const title=document.createElement('strong')
  title.textContent=failed?'Game unavailable':'Paused'
  menu.append(title)
  function item(label,action,href){
   const b=button(label,action,href)
   menu.append(b)
   const i=menu.children.length-2
   b.onfocus=()=>choose(i)
   b.onpointerenter=e=>{if(e.pointerType==='mouse')choose(i)}
  }
  if(!failed)item('Resume',toggle)
  item(failed?'Retry':'Restart',load)
  if(!failed&&host.fullscreenEnabled){
   item(host.fullscreenElement?'Exit fullscreen':'Fullscreen',async()=>{
    try{
     if(host.fullscreenElement)await host.exitFullscreen()
     else{await host.documentElement.requestFullscreen();fullscreen=true}
     if(stage.isConnected)showMenu()
    }catch{}
   })
  }
  if(failed)item('Open standalone ↗',null,url)
  item('Exit game',()=>exit())
  choose(0)
 }
 function load(){
  dispose()
  stage.focus({preventScroll:true})
  ready=failed=false
  status.hidden=false
  status.textContent='Loading SpaceDorito…'
  menu.hidden=true
  pause.hidden=false
  frame=document.createElement('iframe')
  frame.title='SpaceDorito game'
  frame.tabIndex=-1
  stage.prepend(frame)
  cart=frame.contentWindow
  const doc=frame.contentDocument
  doc.body.innerHTML='<style>body{margin:0;background:black;overflow:hidden}canvas{width:100%!important;height:100%!important;display:block;image-rendering:pixelated}</style><canvas id="canvas"></canvas><textarea id="codo_textarea" hidden></textarea>'
  cart.Module={canvas:doc.querySelector('canvas')}
  cart.pico8_buttons=Array(8).fill(0)
  cart.pico8_state={}
  if(window.AudioContext){
   try{audio=new AudioContext();cart.pico8_audio_context=audio}catch{}
  }
  const script=doc.createElement('script')
  script.src=new URL('spacedorito.js',url).href
  script.crossOrigin='anonymous'
  // Pin the reviewed PICO-8 export. A replacement build needs a new digest.
  script.integrity='sha384-wxfpfAIu+0kDa1w0P+I61uae/sijQkv4pSsjLeiZ6WLE8P2Sz+rShtzASiQ07k6h'
  const current=frame
  let inserted=still.matches
  const sleeve=$('.projectIntro .cartridge')?.cloneNode(true)
  if(!inserted&&window.pocketwaveShell?.animateCard){
   status.textContent=''
   cancelInsertion=window.pocketwaveShell.animateCard('insert',$('.projectIntro .cartridge img'),()=>effects.hardware('insert'),()=>{
    inserted=true
    if(cart.pico8_state.frame_number===undefined)status.textContent='Loading SpaceDorito…'
    cancelInsertion=null
   })
  }else if(!inserted&&sleeve){
   const slot=document.createElement('div')
   slot.className='cartSlot'
   slot.setAttribute('aria-hidden','true')
   slot.append(sleeve)
   status.replaceChildren(slot)
   const insertion=sleeve.animate([
    {transform:'translateY(-190%)',offset:0},
    {transform:'translateY(0)',offset:.43},
    {transform:'translateY(0)',offset:.59},
    {transform:'translateY(88%)',offset:.89},
    {transform:'translateY(94%)'}
   ],{duration:850,easing:'cubic-bezier(.32,.05,.64,1)',fill:'both'})
   insertion.onfinish=()=>{
    if(!current.isConnected)return
    if(menu.hidden)effects.hardware('insert')
    inserted=true
    status.textContent='Loading SpaceDorito…'
   }
  }else inserted=true
  function fail(){
   if(!current.isConnected)return
   failed=true;status.hidden=true
   dispose();showMenu()
  }
  timeout=setTimeout(fail,15000)
  script.onerror=fail
  script.onload=function waitForCart(){
   if(!current.isConnected)return
   if(!inserted||cart.pico8_state.frame_number===undefined){requestAnimationFrame(waitForCart);return}
   clearTimeout(timeout)
   status.hidden=true
   ready=true
   earn('space')
   if(!menu.hidden)cart.Module.pico8SetPaused(true)
  }
  doc.body.append(script)
 }
 pause.onclick=toggle
 stage.addEventListener('click',e=>{
  if(e.target===stage&&menu.hidden){press('a','tap');release('tap')}
 })
 window.addEventListener('blur',()=>{if(menu.hidden)showMenu()},options)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&menu.hidden)showMenu()},options)
 document.addEventListener('keyup',e=>release(e.code),options)
 // Pointer capture keeps each finger independent. Let the D-pad thumb slide
 // across the center or hold two adjacent directions while another finger fires.
 const directions=['left','right','up','down'].map(key=>document.querySelector('[data-key="'+key+'"]'))
 for(const pad of directions)pad.addEventListener('pointermove',e=>{
  const input=inputs.get(e.pointerId)
  if(!input||timers.has(e.pointerId))return
  const [left,right,up,down]=directions.map(b=>b.getBoundingClientRect())
  const dx=(e.clientX-(left.left+right.right)/2)/(right.left-left.left)
  const dy=(e.clientY-(up.top+down.bottom)/2)/(down.top-up.top)
  const distance=Math.hypot(dx,dy)
  let mask=0
  if(distance>.15&&distance<1.2){
   if(Math.abs(dx)>distance*.4)mask|=dx<0?1:2
   if(Math.abs(dy)>distance*.4)mask|=dy<0?4:8
  }
  if(input.mask!==mask){input.mask=mask;update()}
 },options)
 cartridge={press,release,exit:()=>exit(null,true),menu}
 load()
}

function detailActions(kind,links,start){
 const primary=links.map(([title,url])=>kind==='space'?button(title,()=>playSpaceDorito(url)):button(title,null,url))
 if(kind==='synth')primary.push(button('Play synth',()=>{change('studio');fromDetail=true}))
 if(!primary.length&&catalog.length===1)primary.push(button('Back to projects',back))
 if(primary.length){
  const panel=document.createElement('div')
  panel.className='actions'
  panel.append(...primary)
  if(kind==='space'||kind==='fish')panel.classList.add('playGame')
  if(kind==='synth')view.append(panel)
  else $('.projectCopy').append(panel)
 }
 bind(primary.map(b=>[b]),start??0)
}
function change(next,start=null,projectDirection=1,restore={}){
 setNavTarget(null)
 if(page==='record')closePlayer()
 if(page==='work'||page==='music')saveGridPosition()
 clearScene()
 const prev=page
 const opening=prev==='home'&&apps.some(([,target])=>target===next)
 const closing=next==='home'&&!['home','ready','quick'].includes(prev)
 if(opening&&index!==menuPos)focusOn(menuPos)
 const copy=!still.matches&&(opening||closing)?captureSection():null
 const returningArt=prev==='detail'&&next==='work'?$('.cartridge'):null
 const source=prev==='work'&&next==='detail'?rows[project]?.[0]:returningArt
 const oldBounds=(prev==='work'&&gridMode?source?.querySelector('.cover'):source)?.getBoundingClientRect()
 if(crossing)finishIntro()
 sky.hidden=true
 if(page==='studio'&&next!=='studio'){stopBeat();hideMixer()}
 page=next;rows=[];index=0
 syncBoardwalk()
 if(apps.some(([,key])=>key===next))earn('app-'+next)
 if(next==='detail')earn('project')
 if(next==='record')earn('record')
 const [destination,hint]={
  home:['app','Browse apps'],work:['category','Category'],settings:['setting','Options'],custom:['setting','Options'],awards:['badge','Browse'],controls:[null,null],info:[null,null],notes:['patch','Patches'],
  detail:catalog.length===1?[null,null]:['project','Browse'],
  quick:['shortcut','Select shortcut'],studio:['track','Tracks'],
  about:['page','Change page'],contact:['contact option','Browse'],music:['category','Category'],record:next==='record'&&currentRecord().count>1?['track','Track']:[null,null]
 }[next]
 for(const shoulder of document.querySelectorAll('.shoulder')){
  const left=shoulder.dataset.key==='l'
  shoulder.disabled=!destination||(next==='detail'&&!catalog[project+(left?-1:1)])
  const direction=left?'Previous':'Next'
  shoulder.setAttribute('aria-label',shoulder.disabled?direction+' unavailable':direction+' '+destination)
 }
 app.hidden=false;app.className=next;view.hidden=next==='studio';studio.hidden=!view.hidden
 view.replaceChildren();view.scrollTop=0;studio.scrollTop=0
 $('#path').textContent=({home:'Menu',settings:'‹ SETTINGS',custom:'‹ CUSTOMIZE',awards:'‹ ACHIEVEMENTS',controls:'‹ CONTROLS',info:'‹ SYSTEM INFORMATION',notes:'‹ PATCH NOTES',quick:'‹ QUICK ACCESS',work:'‹ PROJECTS',detail:'‹ PROJECTS / '+(project+1)+' OF '+catalog.length,studio:'‹ SOUND LAB',about:'‹ ABOUT',music:'‹ MUSIC',record:'‹ MUSIC',contact:'‹ CONTACT / CV'})[next]
 $('[data-key="select"]').title=next==='music'?'Switch music view (V)':next==='record'?'Play / pause (V)':next==='work'?'Switch project view (V)':next==='studio'?'Play / stop (V)':next==='contact'?'Copy email (V)':'Select (V)'
 $('#path').title=next==='home'?'Quick Access':'Back'
 $('#shoulderHint').hidden=!hint
 $('#shoulderHint span').textContent=hint||''
 if(next!=='home')$('#help').textContent=''
 if(next==='home'){
 view.innerHTML='<div class="launchgrid"></div>'
 addCursor($('.launchgrid'))
 const items=apps.map(([label,target],i)=>{
 const b=button('',()=>launch(i));b.className='tile';b.innerHTML='<canvas width="32" height="26" aria-hidden="true"></canvas><span>'+label+'</span>'
 b.style.setProperty("--order",i);icon(b.firstChild,i);$('.launchgrid').append(b);return b})
 bind([items.slice(0,3),items.slice(3)],start??menuPos)
 }else if(next==='quick'){
 view.innerHTML='<h1>Quick access</h1><p>UI/UX designer, frontend developer & musician</p><div class="list"></div>'
 const links=[['Selected projects',()=>launch(0)],['Download résumé',null,'Cristian_Jeffries_Resume.pdf'],['Email Cristian',null,'mailto:cristianjeffries@icloud.com'],['All apps',home],['Return to title',titleScreen]]
 bind(links.map(a=>{const b=button(...a);$('.list').append(b);return [b]}),start??0)
 }else if(next==='work'||next==='music'){
 renderLibrary()
 }else if(next==='awards'){
 showAwards(start)
 }else if(next==='settings'||next==='custom'){
 showSettings(start)
 }else if(next==='notes'){
 showPatchNotes()
 }else if(next==='info'){
 showSystemInfo()
 }else if(next==='controls'){
 showControls()
 }else if(next==='detail'){
 categoryPositions[filterIndex].selection=project
 const [kind,cat,name,tools,short,story,slot,links=[]]=catalog[project]
 const category=kind==='rpg'?'Game audio':kind==='ui'?'UI/UX · Development':cat
 view.innerHTML=`<div class="projectIntro">
  <div class="cartridge"><div class="cover projectArt"></div></div>
  <div class="projectMeta"><h1>${name}</h1><small>${category}</small><p>${tools}</p></div>
 </div>
 <div class="projectCopy">
  <section><h2>Overview</h2><p>${short}</p></section>
  <section><h2>My role</h2><p>${story}</p></section>
  ${slot?'<p class="muted">In progress · '+slot+'</p>':''}
 </div>`
 showProjectArt(kind)
 detailActions(kind,links,start)
 }else if(next==='studio'){
 if(restore.mixing)showMixer()
 else showEditor($('#play'))
 if(start!==null)focusOn(start)
 }else if(next==='about'){
 showAbout()
 }else if(next==='record'){
 showRecord(start)
 }else if(next==='contact'){
 showContact(start)
 }
 if(['detail','music','about','contact','controls','info'].includes(page)&&start===null)view.scrollTop=0
 updateDetailHint()
 if(copy){resetIdle();pinchAndPull(copy,opening)}
 else enterScene(prev,next,oldBounds,projectDirection,returningArt)
 // Keep the title mounted through its exit so its entrance cannot restart.
 if(!crossing)$('#launch').hidden=true
 draw()
}
const filters=['All','Games','Design','Audio','Hardware']
function initialPositions(){
 return filters.map(()=>({selection:0,grid:null}))
}
let categoryPositions=initialPositions()
function saveGridPosition(){
 const rack=view.querySelector('.grid .rack')
 if(!rack)return
 const range=rack.scrollHeight-rack.clientHeight
 // A rapid category change should restore the destination, not a half-finished slide.
 const position=page==='music'?musicPosition():categoryPositions[filterIndex]
 position.grid=rack.stopSlide?null:{
  selection:index,columns:libraryColumns(),fraction:range>0?rack.scrollTop/range:0
 }
}
let gridMode=true,filterIndex=0
function toggleLayout(){
 saveGridPosition()
 if(page==='music')musicLibrary.grid=!musicLibrary.grid
 else gridMode=!gridMode
 renderLibrary()
}
$('#layoutToggle').onclick=toggleLayout
function inCategory([kind,category],filter){
 if(filter==='All')return true
 if(filter==='Games')return category==='Games'||kind==='rpg'
 if(filter==='Audio')return category==='Audio'||kind==='synth'
 return filter==='Design'?category==='UI/UX':category===filter
}
function filterProjects(i){
 const next=(i+filters.length)%filters.length
 if(next===filterIndex)return
 const direction=Math.sign(i-filterIndex)
 const before=$('.categoryLine').getBoundingClientRect()
 saveGridPosition()
 filterIndex=next
 catalog=projects.filter(p=>inCategory(p,filters[filterIndex]))
 project=categoryPositions[filterIndex].selection
 renderLibrary()
 animateCategory(before,direction,$('.shelf'))
}
function animateCategory(before,direction,content){
 if(still.matches)return
 // Start at the underline's current position, even during rapid shoulder presses.
 const line=$('.categoryLine'),after=line.getBoundingClientRect()
 const timing={duration:220,easing:'cubic-bezier(.22,.72,.25,1)'}
 line.animate([
  {transform:'translateX('+(before.left-after.left)+'px) scaleX('+before.width/after.width+')'},
  {transform:'none'}
 ],timing)
 content.animate([
  {opacity:0,transform:'translateX('+direction*7+'%)'},
  {opacity:1,transform:'none'}
 ],timing)
}
function libraryColumns(){
 return Number(getComputedStyle($('.rack')).getPropertyValue('--columns'))
}
function gridMove(key,delta){
 const length=rows.length
 const columns=libraryColumns()
 const start=index-index%columns
 if(key==='up'||key==='down'){
  const count=Math.ceil(length/columns)
  const row=(start/columns+delta+count)%count
  return Math.min(row*columns+index%columns,length-1)
 }
 const width=Math.min(columns,length-start)
 // Projects page by category at either edge, including a short last row.
 if(page==='work'&&(index+delta<start||index+delta>=start+width))return null
 return start+(index-start+delta+width)%width
}
function updateGridHints(){
 const rack=view.querySelector('.grid .rack')
 if(!rack)return
 const end=rack.scrollHeight-rack.clientHeight
 rack.parentElement.classList.toggle('moreAbove',end>1&&rack.scrollTop>1)
 rack.parentElement.classList.toggle('moreBelow',end>1&&rack.scrollTop<end-1)
}
window.addEventListener('resize',()=>{
 if(page!=='work'&&page!=='music')return
 const rack=view.querySelector('.grid .rack')
 if(!rack)return
 rack.stopSlide?.()
 selectEntry(rows.flat(),true)
 updateGridHints()
})
function categoryButtons(names,active,select){
 const nav=view.querySelector('nav')
 names.forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=name
  b.setAttribute('aria-pressed',i===active)
  if(i===active){
   const line=document.createElement('span')
   line.className='categoryLine'
   b.append(line)
  }
  b.onclick=()=>{
   const keyboard=b.matches(':focus-visible')&&!navTarget
   if(i!==active)select(i)
   if(keyboard)view.querySelector('nav').children[i].focus()
  }
  nav.append(b)
 })
}
function renderLibrary(){
 const music=page==='music'
 const grid=music?musicLibrary.grid:gridMode
 const entries=music?musicList():catalog
 const position=music?musicPosition():categoryPositions[filterIndex]
 const toggle=$('#layoutToggle')
 toggle.title=grid?'Switch to carousel':'Switch to grid'
 toggle.setAttribute('aria-label',toggle.title)
 toggle.title+=' (Select / V)'
 toggle.classList.toggle('showCarousel',grid)
 view.innerHTML='<nav aria-label="Project categories"></nav><div class="shelf"></div>'
 const shelf=$('.shelf')
 shelf.classList.add(grid?'grid':'carousel')
 if(music){
  view.querySelector('nav').setAttribute('aria-label','Music categories')
  categoryButtons(musicFilters,musicLibrary.category,changeMusicCategory)
 }else categoryButtons(filters,filterIndex,filterProjects)
 const rack=document.createElement('div')
 rack.className='rack'
 shelf.append(rack)
 if(!grid){
  const info=document.createElement('div')
  info.className='libraryInfo'
  info.innerHTML='<strong></strong><small></small><p></p>'
  shelf.append(info)
 }
 const items=entries.map((entry,i)=>{
  const kind=music?null:entry[0],name=music?entry.name:entry[2]
  const b=document.createElement('button')
  b.className='entry'
  b.setAttribute('aria-label',name)
  const cover=document.createElement('span')
  cover.className='cover'
  if(music)addCover(entry,cover)
  else showProjectArt(kind,cover)
  b.append(cover)
  if(grid&&music){
   const label=document.createElement('span')
   label.textContent=name;label.title=name
   b.append(label)
  }else if(grid)b.append(({pool:'Pool Cleaner',synth:'Instrument'})[kind]||name)
  b.onclick=()=>{
   if(!grid&&i!==index){focusOn(i);return}
   if(music){musicPosition().selection=i;change('record')}
   else{project=i;change('detail')}
  }
  b.onfocus=()=>{if(grid||b.matches(':focus-visible'))focusOn(i)}
  b.onpointermove=e=>{if(grid&&e.pointerType==='mouse'&&(index!==i||navTarget))focusOn(i)}
  rack.append(b)
  return [b]
 })
 if(grid)addCursor(rack)
 else{
  let x
  rack.ontouchstart=e=>{x=e.touches[0].clientX}
  rack.ontouchend=e=>{
   const dx=e.changedTouches[0].clientX-x
   if(Math.abs(dx)>28){e.preventDefault();focusOn(index-Math.sign(dx))}
  }
 }
 rows=items
 focusOn(music?position.selection:project,grid)
 if(grid){
  const saved=position.grid
  if(saved?.selection===index&&saved.columns===libraryColumns()){
   rack.scrollTop=saved.fraction*(rack.scrollHeight-rack.clientHeight)
  }
  rack.onscroll=updateGridHints
  rack.onwheel=rack.ontouchstart=()=>{stopReturn?.();rack.stopSlide?.()}
  updateGridHints()
 }
}
// Move the selected row to the top until the last row is fully visible.
// Compensate for scrolling separately from the cursor's own slide between cells.
function followLibraryRow(tile){
 const rack=tile.parentElement,c=$('#cursor')
 const before=c.style.length?c.getBoundingClientRect():null,start=rack.scrollTop
 rack.stopSlide?.()
 const target=tile.offsetTop
 rack.scrollTop=target
 const end=rack.scrollTop
 cursorPosition(before)
 if(!before||still.matches||Math.abs(end-start)<1)return
 const begin=performance.now()
 let frameId
 rack.style.scrollSnapType='none'
 rack.stopSlide=()=>{
  cancelAnimationFrame(frameId)
  c.style.translate=''
  rack.style.scrollSnapType=''
  rack.stopSlide=null
 }
 function slide(now){
  if(!rack.isConnected)return
  const t=Math.max(0,Math.min(1,(now-begin)/210))
  rack.scrollTop=end+(start-end)*(1-t)**3
  c.style.translate='0 '+(rack.scrollTop-end)+'px'
  if(t<1)frameId=requestAnimationFrame(slide)
  else rack.stopSlide()
 }
 slide(begin)
}
function selectEntry(items,followRow=false){
 const music=page==='music'
 const record=music?musicList()[index]:null
 if(music)musicPosition().selection=index
 else{project=index;categoryPositions[filterIndex].selection=index}
 const name=music?record.name:catalog[index][2]
 if(!(music?musicLibrary.grid:gridMode)){
  items.forEach((button,i)=>{
   let step=i-index
   if(step>items.length/2)step-=items.length
   if(step< -items.length/2)step+=items.length
   button.style.setProperty('--step',step)
   button.style.visibility=Math.abs(step)>1?'hidden':'visible'
   button.tabIndex=step===0?0:-1
  })
  $('.libraryInfo strong').textContent=name
  $('.libraryInfo small').textContent=music?record.type+' · '+record.year+' · '+record.count+(record.count===1?' track':' tracks'):catalog[index][3]
  $('.libraryInfo p').textContent=music?'Cristian Jeffries · Spotify':catalog[index][4]
 }else if(followRow){
  followLibraryRow(items[index])
 }else{
  const tile=items[index],rack=tile.parentElement
  const box=tile.getBoundingClientRect(),bounds=rack.getBoundingClientRect()
  if(box.top<bounds.top-1)rack.scrollTop+=box.top-bounds.top
  else if(box.bottom>bounds.bottom+1)rack.scrollTop+=box.bottom-bounds.bottom
  cursorPosition()
 }
 $('#help').textContent=name+', '+(index+1)+' of '+items.length
 draw()
}
function showProjectArt(kind,target=$('.projectArt')){
 const image=$('#gameShots').content.querySelector('[data-game="'+kind+'"]')
 const art=image?image.cloneNode():document.createElement('canvas')
 if(!image)art.dataset.art=kind
 target.replaceChildren(art)
 if(!image&&page==='work')paint(art,kind,0)
}
let catalog=projects,fromDetail=false,aboutLink=false
function home(){quickOrigin=null;fromDetail=false;aboutLink=false;change('home',menuPos)}
function back(){
 if(page==='record')change('music')
 else if(page==='detail')change('work')
 else if(['custom','awards','controls','info'].includes(page)){
  const sections=window.pocketwaveShell?['custom','showroom','awards','controls','info']:['custom','awards','controls','info']
  change('settings',(window.pocketwaveShell?5:4)+sections.indexOf(page))
 }
 else if(page==='notes')change('info')
 else if(page==='studio'&&!mixer.hidden)showEditor($('#mix'))
 else if(page==='studio'&&fromDetail){fromDetail=false;change('detail',4)}
 else if(page==='contact'&&aboutLink){aboutLink=false;menuPos=4;change('about')}
 else if(page==='home'){return}
 else if(page==='quick'&&quickOrigin){const prev=quickOrigin;quickOrigin=null;change(prev.page,prev.index,1,prev)}
 else home()
}
// Keep the content index intact while the D-pad visits surrounding controls.
let navTarget=null,contentHint=''
function setNavTarget(button){
 if(navTarget===button)return
 const help=$('#help')
 if(!navTarget)contentHint=help.textContent
 navTarget?.classList.remove('padTarget')
 navTarget=button
 app.classList.toggle('inNavigation',!!button)
 button?.classList.add('padTarget')
 help.textContent=button?(button.getAttribute('aria-label')||button.title||button.textContent):contentHint
}
function navRows(){
 const header=[$('#path')]
 if(page==='work'||page==='music')header.push($('#layoutToggle'))
 const tabs=[...view.querySelectorAll('nav button,.sleeve a')]
 return tabs.length?[header,tabs]:[header]
}
function moveNavigation(key,delta){
 const copy=page==='contact'&&$('.destination button')
 if(copy&&navTarget===copy){
  if(key==='up')setNavTarget(null)
  return true
 }
 if(copy&&!navTarget&&key==='down'){setNavTarget(copy);return true}
 if(!navTarget){
  if(key!=='up')return false
  if(page==='home'){
   if(index>=(matchMedia('(max-aspect-ratio:11/10)').matches?2:3))return false
  }else if(page==='work'||page==='music'){
   if((page==='work'?gridMode:musicLibrary.grid)&&index>=libraryColumns())return false
  }else if(page==='about'&&$('.bio').scrollTop>1)return false
  else if(page==='notes'&&$('.notesText')?.scrollTop>1)return false
  else if(['detail','info','controls','contact'].includes(page)&&view.scrollTop>1)return false
  else if(rows.length&&index>=rows[0].length)return false
 }
 const groups=navRows()
 const current=navTarget?groups.findIndex(group=>group.includes(navTarget)):groups.length
 if(current<0){setNavTarget(null);return false}
 if(key==='left'||key==='right'){
  const group=groups[current]
  setNavTarget(group[(group.indexOf(navTarget)+delta+group.length)%group.length])
 }else{
  if(current===0&&delta<0)return true
  const group=groups[current+delta]
  setNavTarget(group?.find(b=>b.getAttribute('aria-pressed')==='true')||group?.[0]||null)
 }
 return true
}
function move(key){
 const delta=['left','up'].includes(key)?-1:1
 if(moveNavigation(key,delta))return
 if(page==='notes'&&$('.notesText')){
  const text=$('.notesText')
  if(key==='left'||key==='right')turnPatch(delta)
  else text.scrollTop+=delta*text.clientHeight*.7
  return
 }
 if(page==='about'){
  const bio=$('.bio')
  if(key==='left'||key==='right')turnAbout(delta)
  else bio.scrollTop+=delta*bio.clientHeight*.65
  return
 }
 if(['detail','music','contact','controls','info'].includes(page)&&view.scrollHeight>view.clientHeight+3){
 if(key==='up'&&view.scrollTop>1){view.scrollTop-=view.clientHeight*.65;return}
 if(key==='down'&&view.scrollTop+view.clientHeight<view.scrollHeight-2){view.scrollTop+=view.clientHeight*.65;return}
 }
 if(page==='home'){const cols=matchMedia('(max-aspect-ratio:11/10)').matches?2:3;focusOn(key==='up'||key==='down'?(index+cols*delta+6)%6:Math.floor(index/cols)*cols+(index%cols+delta+cols)%cols);menuPos=index}
 else if(page==='awards'){
  focusOn(key==='up'||key==='down'?(index+3)%6:Math.floor(index/3)*3+(index%3+delta+3)%3)
 }
 else if(page==='settings'||page==='custom'){
  const selected=rows.flat()[index]
  if(key==='left'||key==='right'){
   if(selected.adjust)selected.adjust(delta)
   else focusOn(index+((rows.length-index)%2?-1:1))
  }else if(!selected.adjust){
   const target=index+2*delta
   focusOn(target>=rows.length?0:Math.max(rows.length-5,target))
  }
  else focusOn(index+delta)
 }
 else if(page==='work'||page==='music'){
  const grid=page==='music'?musicLibrary.grid:gridMode
  const target=grid?gridMove(key,delta):index+delta
  if(target===null)filterProjects(filterIndex+delta)
  else focusOn(target,grid)
 }
 else if(page==='studio'){
 let r=rows.findIndex(row=>row.includes(rows.flat()[index])),c=rows[r].indexOf(rows.flat()[index])
 if(key==='left'||key==='right')c=(c+delta+rows[r].length)%rows[r].length
 else{const frac=(c+.5)/rows[r].length;r=(r+delta+rows.length)%rows.length;c=Math.floor(frac*rows[r].length)}
 focusOn(rows.flat().indexOf(rows[r][c]))
 }else{focusOn(index+delta)}
}
app.addEventListener('pointerdown',()=>setNavTarget(null))
app.addEventListener('focusin',e=>{
 if(e.target.matches('header button,nav button,.sleeve a,.destination button')&&e.target.matches(':focus-visible'))setNavTarget(e.target)
})
$('#path').onclick=()=>page==='home'?quickMenu():back()
$('#title').onclick=()=>control('a')
$('#title strong').addEventListener('animationend',event=>{
 if(event.animationName==='confirmPrompt'&&page==='ready'&&lcd.classList.contains('confirming'))home()
})
function control(k,device){
 if(stopPull||page==='off')return
 const feedback=page!=='boot'||(!still.matches&&!$('#studioLogo').hidden&&(k==='a'||k==='b'))
 const before=page
 handleControl(k)
 if(feedback&&!['boot','ready','studio','record'].includes(before)&&!cartridge)cue(k==='b'?'back':['a','start'].includes(k)?'ok':'move')
 if(feedback)haptic(k,device)
}
function handleControl(k){
 stopReturn?.()
 if(resting){wakeMenu();return}
 if(crossing){finishIntro();return}
 resetIdle()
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
 if(navTarget&&k==='a'){
  const target=navTarget
  const tab=target.closest('nav')
  target.click()
  if(tab&&!target.isConnected)setNavTarget(view.querySelector('nav [aria-pressed=true]'))
  else if(target===$('#layoutToggle'))setNavTarget(target)
  return
 }
 if(k==='l'||k==='r'){
 setNavTarget(null)
 const d=k==='l'?-1:1
 if(page==='record'){
  if(rows.length>1){
   focusOn(activePlayer.track+d)
   activateTrack(index)
  }
  return
 }
 if(page==='controls'||page==='info'||(page==='detail'&&catalog.length===1))return
 if(page==='notes')turnPatch(d)
 else if(page==='detail')browseProject(d)
 else if(page==='music')changeMusicCategory(musicLibrary.category+d)
 else if(page==='work')filterProjects(filterIndex+d)
 else if(page==='studio')switchTrack(d)
 else if(page==='about')turnAbout(d)
 else{
  if(view.contains(document.activeElement))document.activeElement.blur()
  focusOn(index+d)

 }
 return}
 if(k==='start'){if(page==='quick')back();else quickMenu();return}
 if(k==='home'){home();return}
 if(k==='b'||(page==='controls'&&k==='a')){back();return}
 if(k==='select'){
  if(page==='work'||page==='music')toggleLayout()
  else if(page==='record'&&activePlayer)activateTrack(activePlayer.track)
  else if(page==='contact')copyEmail()
  else if(page==='studio')$('#play').click()
  return
 }
 if(k==='a'){
  const action=rows.flat()[index]
  if(page==='detail'&&view.contains(action)){
   const box=action.getBoundingClientRect(),bounds=view.getBoundingClientRect()
   if(box.top<bounds.top-1||box.bottom>bounds.bottom+1){focusOn(index);return}
  }
  action?.click()
  return
 }
 move(k)
}
// Track physical edges separately from navigation repeats and synthetic clicks.
const pressedKeys=new Map()
const controlsByKey=Object.fromEntries(Array.from(controls,b=>[b.dataset.key,b]))
function depress(id,key){
 if(!key||key==='home'||pressedKeys.has(id))return
 pressedKeys.set(id,key)
 effects.hardware(key)
}
function lift(id){
 const key=pressedKeys.get(id)
 if(!key)return
 pressedKeys.delete(id)
 effects.hardware(key,true)
}
window.addEventListener('blur',()=>pressedKeys.clear())
document.addEventListener('keyup',e=>lift(e.code))
function glow(b){clearTimeout(b.timer);b.classList.add('hit');b.timer=setTimeout(()=>b.classList.remove('hit'),165)}
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=ev=>{depress(ev.pointerId,b.dataset.key);clearTimeout(b.timer);b.classList.add('hit');b.setPointerCapture?.(ev.pointerId)
 if(page==='off'){b.skipClick=true;return}
 if(cartridge){
  b.skipClick=true
  b.repeat=false
  cartridge.press(b.dataset.key,ev.pointerId)
  return
 }
 b.skipClick=page==='boot'||!!stopPull
 if(b.skipClick){control(b.dataset.key);return}
 if(['left','right','up','down'].includes(b.dataset.key)){b.repeat=false;b.delay=setTimeout(()=>{b.repeat=true;control(b.dataset.key);b.loop=setInterval(()=>control(b.dataset.key),125)},350)}}
 b.onlostpointercapture=b.onpointerup=ev=>{lift(ev.pointerId);cartridge?.release(ev.pointerId);clearTimeout(b.delay);clearInterval(b.loop);b.classList.remove('hit')}
 b.onpointercancel=b.onpointerup;b.onpointerleave=()=>b.classList.remove('hit')
 b.onclick=ev=>{if(b.skipClick&&ev.detail)return;if(cartridge){
  cartridge.press(b.dataset.key,'click');cartridge?.release('click');return
 }if(b.repeat&&ev.detail){b.repeat=false;return}if(!ev.detail||!['select','start'].includes(b.dataset.key))glow(b);control(b.dataset.key)}
}
document.addEventListener('keydown',e=>{
 if(e.key==='Tab')setNavTarget(null)
 if(e.metaKey||e.ctrlKey||e.altKey||e.key==='Tab'||e.key==='Shift')return
 if(e.key.toLowerCase()==='p'){
  e.preventDefault()
  if(!e.repeat)power.click()
  return
 }
 if(e.target===power&&['Enter',' '].includes(e.key))return
 const physical=cartridge?cartKeys[e.code]:({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'a',Space:'a',KeyA:'a',KeyB:'b',Escape:'b',Backspace:'b',KeyS:'start',KeyQ:'l',KeyE:'r',KeyV:'select'})[e.code]
 if(!e.repeat)depress(e.code,physical)
 if(page==='off'){
  if(physical&&controlsByKey[physical]){e.preventDefault();glow(controlsByKey[physical])}
  return
 }
 if(cartridge){
  if(cartridge.menu.contains(e.target)&&['Enter',' '].includes(e.key))return
  if(e.target.matches('button:focus-visible')&&e.key==='Enter'&&!e.repeat)return
  const key=cartKeys[e.code]
  if(!key)return
  if(e.target.matches('button')&&cartridge.menu.hidden)e.target.blur()
  e.preventDefault()
  if(!e.repeat)cartridge.press(key,e.code)
  return
 }
 const k=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'a',' ':'a',a:'a',b:'b',Escape:'b',Backspace:'b',Home:'home',v:'select',V:'select',q:'l',e:'r',s:'start'})[e.key]
 if(page==='boot'&&!k)return
 if(!k&&page!=='ready'&&!crossing&&!resting)return
 if(e.target.matches('iframe'))return
 if(['Enter',' '].includes(e.key)&&e.target.matches('button:focus-visible,a:focus-visible')&&!e.repeat&&page!=='ready')return
 e.preventDefault();if(e.repeat&&(page==='boot'||page==='ready'||!e.key.startsWith('Arrow')))return
 if(e.key.startsWith('Arrow'))document.activeElement?.blur()
 const btn=document.querySelector('[data-key="'+(k||'a')+'"]');if(btn)glow(btn);control(k||'a')
})

// Standard controller layout. Read edges so holding a button never opens multiple screens.
let held=new Set()
function controller(){
 if(window.frameElement?.inert){held.clear();requestAnimationFrame(controller);return}
 const device=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.mapping==='standard')
 if(!device){
  for(const key of held){lift('pad-'+key);cartridge?.release('pad-'+key)}
  held.clear();return
 }
 let current=new Set()
 for(let [key,num] of Object.entries({a:0,b:1,l:4,r:5,select:8,start:9,up:12,down:13,left:14,right:15})){
 if(device.buttons[num]?.pressed)current.add(key)
 }
 if(Math.abs(device.axes[0])>.6)current.add(device.axes[0]>0?'right':'left')
 if(Math.abs(device.axes[1])>.6)current.add(device.axes[1]>0?'down':'up')
 for(const key of held)if(!current.has(key))lift('pad-'+key)
 if(!document.hidden)for(const key of current)if(!held.has(key)){
  bgm.unlock()
  if(page==='off'&&key==='start')effects.hardware('on')
  else depress('pad-'+key,key)
 }
 if(cartridge){
  for(const key of held)if(!current.has(key))cartridge.release('pad-'+key)
  if(!document.hidden)for(const key of current)if(!held.has(key))cartridge?.press(key,'pad-'+key,device)
 }
 else if(!document.hidden&&page==='off'&&current.has('start')&&!held.has('start')){setPower(true);haptic('power',device)}
 else if(page!=='off'&&!document.hidden)for(let key of current)if(!held.has(key)){
 glow(document.querySelector('[data-key="'+key+'"]'));control(key,device);break
 }
 held=current;requestAnimationFrame(controller)
}
window.addEventListener('gamepadconnected',controller)

resumePrompt.onclick=wakeMenu
$('#pixels').onclick=finishIntro
document.addEventListener('pointermove',()=>{if(page==='home'&&!resting)resetIdle()},{passive:true})
document.addEventListener('visibilitychange',resetIdle)
setPower(false)
if(location.hash==='#portfolio')setPower(true,true)
