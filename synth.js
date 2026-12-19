const voices=[
 ['Triangle','triangle','#77f8c6',[3,2,1,-1,0,2,1,2]],
 ['Sine','sine','#81d9ff',[3,-1,2,0,-1,1,2,1]],
 ['Saw','sawtooth','#ff9486',[3,3,-1,1,2,0,-1,2]]]
const scope=$('#scope').getContext('2d'),pads=[],steps=16,pitches=["C5","B4","A4","G4","F4","E4","D4","C4","B3","A3"],notes=[72,71,69,67,65,64,62,60,59,57].map(m=>440*2**((m-69)/12)),stepMs=60000/104/2
const maxTracks=8,mixer=$('#mixer')
function newTrack(){
 return {voice:0,pattern:Array(steps*notes.length).fill(false),filter:65,volume:80,mute:false,solo:false}
}
const tracks=[newTrack()]
let currentTrack=tracks[0],audio,master,beat=null,col=-1
const bank=document.createElement('div')
bank.className='voices';bank.setAttribute('aria-label','Choose a synth voice');$('#scopebox').after(bank)

function resetPattern(){
 const preset=voices[currentTrack.voice][3]
 currentTrack.filter=65
 currentTrack.pattern=currentTrack.pattern.map((_,j)=>[0,3,5,7][preset[j%preset.length]]===Math.floor(j/steps))
 renderTrack()
}
function renderTrack(){
 const {voice,pattern,filter}=currentTrack
 Array.from(bank.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===voice))
 pads.forEach((b,j)=>{
  b.style.setProperty('--lit',voices[voice][2])
  b.setAttribute('aria-pressed',pattern[j])
 })
 $('#filter').value=filter
 $('#tone').textContent='Filter '+filter+'%'
 if(currentTrack.low)currentTrack.low.frequency.setTargetAtTime(cutoff(currentTrack),audio.currentTime,.02)
 updateTrackInfo()
 drawLights()
}
voices.forEach(([name,wave,color],i)=>{
 const b=document.createElement('button'),c=document.createElement('canvas');c.width=20;c.height=14
 const g=c.getContext('2d');g.fillStyle=color
 for(let x=0;x<20;x++){let f=x/10,v=i===0?1-4*Math.abs(f%1-.5):i===1?Math.sin(f*2*Math.PI):2*(f%1)-1;g.fillRect(x,Math.round(6+v*5),1,2)}
 b.append(c,name);b.title=wave+' wave';b.onclick=()=>{currentTrack.voice=i;renderTrack();if(!beat)note(currentTrack,1)};bank.append(b)
})
function drawLights(){
 const {voice,filter:f}=currentTrack,c=scope,color=voices[voice][2]
 c.clearRect(0,0,360,92)
 for(let i=0;i<steps;i++){
 let a=Math.PI*(2*i/steps-.5),x=47+31*Math.cos(a),y=46+31*Math.sin(a)
 c.fillStyle=col===i?'#fff':currentTrack.pattern.some((on,n)=>on&&n%steps===i)?color:'#393550'
 c.fillRect(x-4,y-4,9,9)}
 c.fillStyle=color
 for(let x=0;x<238;x+=2){let p=x/52+Math.max(0,col)/steps,v=voice===0?1-4*Math.abs(p%1-.5):voice===1?Math.sin(p*6.283):2*(p%1)-1;c.fillRect(105+x,46+v*(12+f*.26),2,6)}
}
function cutoff(track){return 220*2**(track.filter/20)}
function audible(track){return !track.mute&&(track.solo||!tracks.some(t=>t.solo))}
function updateMix(){
 for(const track of tracks){
  if(track.gain)track.gain.gain.setTargetAtTime(audible(track)?track.volume/100:0,audio.currentTime,.008)
 }
 updateTrackInfo()
}
// Claim media playback synchronously inside the first user gesture, before
// creating the context. Leave the title chime on the browser's normal route.
let previousSession,previewEnd,mediaOutput
function requestPlayback(){
 clearTimeout(previewEnd)
 try{
  const session=navigator.audioSession
  if(!session)return false
  if(session.type!=='playback'){
   const previous=session.type
   session.type='playback'
   if(session.type!=='playback')return false
   previousSession=previous
  }
  return true
 }catch{return false}
}
function releasePlayback(){
 clearTimeout(previewEnd)
 mediaOutput?.pause()
 if(previousSession===undefined)return
 try{
  const session=navigator.audioSession
  if(session.type==='playback')session.type=previousSession
 }catch{} // A browser can restrict session changes while backgrounded.
 previousSession=undefined
}
function connectOutput(hasSession){
 // Older iOS browsers route a media element through the media volume control.
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||
  (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 if(!hasSession&&ios&&audio.createMediaStreamDestination){
  try{
   const output=new Audio()
   const stream=audio.createMediaStreamDestination()
   output.srcObject=stream.stream
   if(output.srcObject===stream.stream){
    mediaOutput=output
    master.connect(stream)
    return
   }
  }catch{} // Keep direct Web Audio if media streams aren't available.
 }
 master.connect(audio.destination)
}
function startAudio(){
 const hasSession=requestPlayback()
 if(!audio){
  audio=new AudioContext()
  master=audio.createDynamicsCompressor()
  master.threshold.value=-10
  master.ratio.value=16
  connectOutput(hasSession)
 }
 if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{})
 if(mediaOutput?.paused){
  const output=mediaOutput
  output.play().catch(error=>{
   if(mediaOutput!==output||error.name==='AbortError')return
   output.pause()
   output.srcObject=null
   mediaOutput=null
   master.disconnect()
   master.connect(audio.destination)
  })
 }
}
function note(track,row,time){
 if(!audible(track)||!track.volume)return
 if(time===undefined){
  startAudio()
  previewEnd=setTimeout(releasePlayback,650)
 }
 if(!track.low){
  track.low=audio.createBiquadFilter()
  track.low.frequency.value=cutoff(track)
  track.gain=audio.createGain()
  track.gain.gain.value=track.volume/100
  track.low.connect(track.gain).connect(master)
 }
 const o=audio.createOscillator(),a=audio.createGain(),t=time??audio.currentTime
 o.type=voices[track.voice][1];o.frequency.value=notes[row]
 a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(.065,t+.014);a.gain.exponentialRampToValueAtTime(.0001,t+.45)
 o.connect(a).connect(track.low);o.start(t);o.stop(t+.46)
}
for(let j=0;j<notes.length*steps;j++){
 const b=document.createElement('button'),row=Math.floor(j/steps)
 b.className='pad';b.setAttribute('aria-label',pitches[row]+', step '+(j%steps+1))
 b.title=b.getAttribute('aria-label')
 b.onclick=()=>{
  const on=currentTrack.pattern[j]=!currentTrack.pattern[j]
  b.setAttribute('aria-pressed',on)
  if(on&&!beat)note(currentTrack,row)
  drawLights()
 }
 pads.push(b);$('#pads').append(b)
}
function tick(){
 if(!progress.has('layers')&&tracks.filter(t=>audible(t)&&t.volume&&t.pattern.some(Boolean)).length>=2)earn('layers')
 col=(col+1)%steps
 const time=audio.currentTime
 for(const track of tracks){
  for(let row=0;row<notes.length;row++){
   if(track.pattern[row*steps+col])note(track,row,time)
  }
 }
 pads.forEach((b,j)=>b.classList.toggle('playing',j%steps===col))
 drawLights()
}
function disconnectTrack(track){
 track.low?.disconnect()
 track.gain?.disconnect()
 track.low=track.gain=null
}
function stopBeat(){
 clearInterval(beat);beat=null;col=-1
 tracks.forEach(disconnectTrack)
 releasePlayback()
 pads.forEach(b=>b.classList.remove('playing'))
 $('#play').textContent='Play'
 drawLights()
}
$('#play').onclick=()=>{
 if(beat)return stopBeat()
 startAudio()
 $('#play').textContent='Stop'
 tick();beat=setInterval(tick,stepMs)
}
$('#clear').onclick=()=>{currentTrack.pattern.fill(false);renderTrack()}
$('#reset').onclick=resetPattern
$('#filter').oninput=()=>{currentTrack.filter=+$('#filter').value;renderTrack()}
$('#tone').onclick=()=>{
 currentTrack.filter=({65:90,90:100,100:10,10:35,35:65})[currentTrack.filter]||65
 renderTrack()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBeat()})
window.addEventListener('message',e=>{if(e.origin==='https://open.spotify.com'&&e.data?.type==='playback_update'&&e.data.payload?.isPaused===false)stopBeat()})

function trackNumber(i){return String(i+1).padStart(2,'0')}
function updateTrackInfo(){
 const [name,,color]=voices[currentTrack.voice]
 const state=currentTrack.mute?'Muted':currentTrack.solo?'Solo':!audible(currentTrack)?'Off':''
 $('#trackCount').textContent='TRACK '+trackNumber(tracks.indexOf(currentTrack))+' / '+trackNumber(tracks.length-1)
 $('#trackVoice').textContent=name+(state?' · '+state:'')
 $('#trackVoice').style.color=color
 $('#prevTrack').disabled=$('#nextTrack').disabled=tracks.length===1
 $('#addTrack').disabled=tracks.length>=maxTracks
 $('#addTrack').title=$('#addTrack').disabled?'Eight tracks maximum':'Add blank track'
}
function switchTrack(delta){
 if(tracks.length===1)return
 const next=(tracks.indexOf(currentTrack)+delta+tracks.length)%tracks.length
 if(!mixer.hidden){
  const pick=mixer.querySelectorAll('.mixRow button:first-child')[next]
  pick.focus({preventScroll:true})
  pick.click()
  return
 }
 currentTrack=tracks[next]
 renderTrack()
}
$('#prevTrack').onclick=()=>switchTrack(-1)
$('#nextTrack').onclick=()=>switchTrack(1)
function hideMixer(){
 mixer.hidden=true
 $('#studio').classList.remove('mixing')
 $('#path').textContent='‹ SOUND LAB'
 $('#studio').scrollTop=0
}
function showEditor(target){
 hideMixer()
 renderTrack()
 const top=[...document.querySelectorAll('#scopebox button')].filter(b=>!b.disabled)
 const grid=Array.from({length:notes.length},(_,i)=>pads.slice(i*steps,(i+1)*steps))
 const groups=[top,[...bank.children],...grid,[...$('#controls').children]]
 bind(groups,groups.flat().indexOf(target||bank.children[currentTrack.voice]))
}
function addTrack(copy){
 if(tracks.length>=maxTracks)return
 const track=newTrack()
 if(copy){
  const {voice,pattern,filter,volume}=currentTrack
  Object.assign(track,{voice,pattern:pattern.slice(),filter,volume})
 }
 tracks.push(track)
 currentTrack=track
 showEditor()
}
$('#addTrack').onclick=()=>addTrack(false)
$('#mix').onclick=showMixer
function showMixer(){
 mixer.hidden=false
 $('#studio').classList.add('mixing')
 $('#path').textContent='‹ TRACK MIXER'
 mixer.replaceChildren()
 const groups=[]
 const list=document.createElement('div')
 list.id='mixList'
 mixer.append(list)
 function action(parent,label,fn){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn;parent.append(b)
  return b
 }
 const picks=[]
 const actions=document.createElement('div')
 actions.className='mixActions'
 const edit=action(actions,'Edit',()=>showEditor())
 const duplicate=action(actions,'Duplicate',()=>addTrack(true))
 duplicate.disabled=tracks.length>=maxTracks
 const remove=action(actions,'Delete',()=>{
  if(remove.textContent==='Delete'){remove.textContent='Confirm?';return}
  const i=tracks.indexOf(currentTrack)
  disconnectTrack(currentTrack)
  tracks.splice(i,1)
  currentTrack=tracks[Math.min(i,tracks.length-1)]
  updateMix();showMixer()
 })
 remove.disabled=tracks.length===1
 remove.onblur=()=>remove.textContent='Delete'
 function select(track){
  currentTrack=track
  remove.textContent='Delete'
  $('#scaleLabel').textContent='Track '+trackNumber(tracks.indexOf(track))
  picks.forEach((b,i)=>b.setAttribute('aria-pressed',tracks[i]===track))
 }
 tracks.forEach((track,i)=>{
  const row=document.createElement('div'),[name,,color]=voices[track.voice]
  row.className='mixRow'
  row.style.setProperty('--ink',color)
  const label=trackNumber(i)+' '+name
  picks.push(action(row,label,()=>select(track)))
  function volume(delta){
   track.volume=Math.max(0,Math.min(100,track.volume+delta))
   level.textContent=track.volume+'%'
   updateMix()
  }
  const down=action(row,'−',()=>volume(-10))
  down.setAttribute('aria-label','Lower volume '+label)
  const level=document.createElement('output')
  row.append(level)
  const up=action(row,'+',()=>volume(10))
  up.setAttribute('aria-label','Raise volume '+label)
  level.setAttribute('aria-label','Volume '+label)
  level.textContent=track.volume+'%'
  for(const key of ['mute','solo']){
   const b=action(row,key==='mute'?'Mute':'Solo',()=>{
    track[key]=!track[key]
    b.setAttribute('aria-pressed',track[key])
    updateMix()
   })
   b.setAttribute('aria-label',key+' '+label)
   b.setAttribute('aria-pressed',track[key])
  }
  list.append(row)
  groups.push([...row.querySelectorAll('button')])
 })
 select(currentTrack)
 mixer.append(actions)
 groups.push([edit,duplicate,remove].filter(b=>!b.disabled))
 bind(groups,groups.flat().indexOf(picks[tracks.indexOf(currentTrack)]))
}
resetPattern()
