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

// Kenney UI Audio (CC0), normalized into eight 250 ms mono slots.
// Fetch early but create/resume the shared sound context only on input.
function deviceAudio(url){
 let bank,noise,score
 const load=src=>fetch(src).then(response=>{
  if(!response.ok)throw Error('Missing sound samples')
  return response.arrayBuffer()
 }).catch(()=>null)
 const samples=load(url)
 function context(){
  if(document.hidden||!window.AudioContext)return
  let a
  try{a=soundContext??=new AudioContext()}catch{return}
  if(!bank)bank=samples.then(data=>data&&a.decodeAudioData(data)).catch(()=>null)
  if(a.state!=='running')a.resume().catch(()=>{})
  return a
 }
 function noiseBuffer(a){
  if(!noise){
   noise=a.createBuffer(1,a.sampleRate*2,a.sampleRate)
   const data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  return noise
 }
 // The same short envelopes shape filtered air, resonant metal and pitched bubbles.
 function voice(a,bus,delay,length,volume,hz,end,attack,pan=0,air=false,toPan=pan){
  const at=a.currentTime+delay,stop=at+length
  const source=air?a.createBufferSource():a.createOscillator()
  let node=source
  if(air){
   source.buffer=noiseBuffer(a)
   source.loop=true
   node=a.createBiquadFilter()
   node.type='bandpass'
   node.Q.value=.7
   source.connect(node)
  }
  node.frequency.setValueAtTime(hz,at)
  node.frequency.exponentialRampToValueAtTime(end,stop)
  const gain=a.createGain()
  gain.gain.setValueAtTime(0,at)
  gain.gain.linearRampToValueAtTime(volume,at+attack)
  gain.gain.exponentialRampToValueAtTime(.00001,stop)
  node.connect(gain)
  if(a.createStereoPanner){
   const stereo=a.createStereoPanner()
   stereo.pan.setValueAtTime(pan,at)
   stereo.pan.linearRampToValueAtTime(toPan,stop)
   gain.connect(stereo).connect(bus)
  }else gain.connect(bus)
  if(air)source.start(at,Math.random())
  else source.start(at)
  source.stop(stop)
 }
 const keys={
  select:[0,1,.82,1850,.05],start:[0,1,.9,1850,.05],
  on:[2,1,.83,2050,.034],off:[2,1,.83,1850,.03],
  insert:[3,5,.7,2400,.14],eject:[5,3,.9,2900,.13]
 }
 // Soft pressure only, with no second transient on release.
 const contacts={
  pad:[830,.011,.016],a:[740,.013,.018],b:[690,.013,.018],
  l:[1020,.017,.022],r:[1050,.017,.022]
 }
 function hardware(key,up=false){
  if(!preferences.hardware||(up&&!keys[key]))return
  const a=context()
  if(!a)return
  if(!keys[key]){
   const [hz,level,length]=contacts[key]||contacts.pad
   voice(a,a.destination,0,length,level,hz,hz,.004,0,true)
   return
  }
  const [down,release,rate,cutoff,level]=keys[key]
  const power=key==='on'||key==='off'
  const slide=key==='insert'||key==='eject'
  const pitch=rate*(.97+Math.random()*.06)
  const volume=level*(up ? .48:1)*(.94+Math.random()*.12)
  const at=a.currentTime
  const play=(index,delay,amount,speed)=>bank.then(buffer=>{
   if(document.hidden||a.currentTime-at>.18)return
   if(!buffer){
    voice(a,a.destination,delay,.032,amount,cutoff,cutoff,.001,0,true)
    return
   }
   const src=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain()
   src.buffer=buffer
   src.playbackRate.value=speed
   filter.frequency.value=cutoff
   const start=Math.max(a.currentTime,at+delay)
   gain.gain.setValueAtTime(amount,start)
   if(power){
    // Keep only the switch transient, before the plastic shell rings.
    gain.gain.setTargetAtTime(0,start+.005,.003)
   }
   src.connect(filter).connect(gain).connect(a.destination)
   src.start(start,index*.25,power ? .032 : .16)
  })
  if(power){
   voice(a,a.destination,0,.092,.0092,1050,1050,.031,0,true)
   play(down,key==='on' ? .055 : .045,volume,pitch)
   return
  }
  if(slide){
   play(release,0,volume*.42,pitch*.86)
   voice(a,a.destination,0,.115,.032,520,1750,.045,0,true)
  }
  play(up?release:down,slide ? .066:0,volume,up?pitch*1.15:pitch)
 }
 function stop(){
  if(!score)return
  const bus=score
  score=null
  bus.gain.setTargetAtTime(0,bus.context.currentTime,.009)
  setTimeout(()=>bus.disconnect(),80)
 }
 function stage(part,seconds,skip=false){
  // Natural playback shares a bus so the last impact trails under the comet.
  if(part!=='star'||skip)stop()
  if(!preferences.startup)return
  const a=context()
  if(!a)return
  if(!score){
   score=a.createGain()
   score.connect(a.destination)
  }
  const play=(...args)=>voice(a,score,...args)
  if(part==='ocean'){
   // Overlapping swells leave space for the first mechanical click.
   for(let i=0;i<4;i++)play(.1+i*.84,2.8,.061,180+i*60,680,.76,i%2 ? .28:-.28,true)
   for(const [i,hz] of [146.83,220,329.63].entries())play(.52+i*.5,4,.009,hz,hz*1.004,1.1)
   for(let t=.35;t<seconds-.25;t+=.1+Math.random()*.26){
    const f=300+Math.random()*620
    play(t,.09+Math.random()*.11,.006+Math.random()*.008,f,f*1.85,.012,Math.random()-.5)
   }
  }else if(part==='letters'){
   // Match the magnetic pull, contact and latch to the visual hit stops.
   function hit(when,from,pan,weight){
    const time=(when/strikeRate+impactStops.reduce((n,[mark,hold])=>n+(mark<when?hold:0),0))/1000
    const heavy=weight>1,final=when===1510
    if(!final){
     play(time-.18,.19,.06*weight,225,1450,.163,from,true,pan)
     play(time-.085,.09,.046*weight,580,2200,.076,from,true,pan)
    }
    play(time,.048,.19*weight,3100,830,.001,pan,true)
    play(time,.15,.34*weight,heavy?370:680,130,.003,pan,true)
    play(time+.019,.05,.10*weight,1590,940,.001,pan,true)
    if(heavy){
     play(time,final ? .72:.43,.36*weight,148,56,.008,pan,true)
     play(time,final ? .7:.32,.068*weight,final?92:119,41,.004,pan)
    }
    if(final){
     play(time+.072,.07,.24,950,360,.002,-.13,true)
     play(time+.096,.046,.16,2450,680,.001,.13,true)
    }
   }
   studioEntries.forEach(([when,,dx],i)=>hit(when,dx/175,(i-3)*.105,.73+i%3*.065))
   hit(940,-.8,-.24,1.42)
   hit(1320,.8,.24,1.67)
   hit(1510,0,0,1.94)
  }else if(part==='star'){
   play(0,.85,.039,2100,480,.34,-.75,true,.8)
   for(const [i,hz] of [1318.5,1760,2637].entries()){
    play(i*.07,.97,.012/(i+1),hz,hz*.8,.19,-.7,false,.75)
    play(.4+i*.068,.52,.005,hz*1.5,hz*1.498,.005,.28+i*.18)
   }
  }
 }
 return {hardware,stage,stop}
}

const scoreChords=[[38,54,57,61,64],[47,57,62,66,69],[40,55,59,62,66],[45,55,59,61,66],
 [42,57,61,64,68],[47,57,63,66,68],[40,55,59,62,66],[45,55,59,62,64]]

// Boardwalk: eight bars of swung sixteenths at 96 BPM. Render once so
// scrolling, app changes and game frames cannot disturb the groove.
async function renderBoardwalk(){
 const rate=24000,beat=60/96,bar=beat*4
 const ctx=new OfflineAudioContext(2,Math.round(9*bar*rate),rate)
 const air=ctx.createBuffer(1,rate,rate)
 const data=air.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const tone=ctx.createBiquadFilter(),echo=ctx.createDelay(),feedback=ctx.createGain()
 tone.frequency.value=3900
 tone.connect(ctx.destination)
 echo.delayTime.value=.75*beat
 feedback.gain.value=.08
 tone.connect(echo).connect(feedback).connect(tone)
 function note(t,n,len,vol,kind='sine',pan=0,attack=.01){
  const v=ctx.createGain(),o=kind==='noise'?ctx.createBufferSource():ctx.createOscillator()
  let src=o
  if(kind==='noise'){
   o.buffer=air
   src=ctx.createBiquadFilter()
   src.type='highpass';src.frequency.value=n
   o.connect(src)
  }else{
   o.type=kind
   o.frequency.value=440*2**((n-69)/12)
   if(n===38&&kind==='sine'&&len===.19)o.frequency.exponentialRampToValueAtTime(46,t+.09)
  }
  v.gain.setValueAtTime(0,t)
  v.gain.linearRampToValueAtTime(vol,t+attack)
  v.gain.exponentialRampToValueAtTime(.00001,t+len)
  src.connect(v)
  if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;v.connect(p).connect(tone)}
  else v.connect(tone)
  o.start(t);o.stop(t+len+.02)
 }
 function step(t,b,s){
  const [root,...c]=scoreChords[b]
  const choose=(...steps)=>steps.includes(s)
  const keys=(strength,life)=>c.forEach((n,i)=>{
   note(t+i*.013,n,life,strength,'sine',(i-1.5)*.16,.018)
   note(t+i*.013,n+12,.21,strength*.18,'triangle',0,.006)
  })
  if(choose(0,6,11))keys(s===0 ? .102:.072,s===6 ? .66:1.43)
  if(choose(0,7,10,14))note(t,root+(s===10?7:s===7?12:0),.86,s===0 ? .23:.142,'triangle')
  if(choose(0,10))note(t,38,.19,.18)
  if(s%2===0)note(t,4300,.078,s%4 ? .068:.038,'noise',.31,.002)
  if(choose(4,12))note(t,1350,.115,.072,'noise',-.24,.002)
  if(choose(3,9,13)&&b%2===1)note(t,c[s===3?3:s===9?1:2]+12,1.13,.091,'sine',.17)
 }
 // Lead in with the last bar so its notes and echoes carry over the seam.
 for(let i=0;i<9*16;i++){
  const t=(i+(i%2)*.14)*beat/4
  step(t,(Math.floor(i/16)+7)%8,i%16)
 }
 return ctx.startRendering()
}

function boardwalk(){
 let track,source,level,offset=0,started=0,wanted=false,unlocked=false
 function play(){
  if(!wanted||source||!soundContext||!track||document.hidden)return
  const a=soundContext
  source=a.createBufferSource()
  source.buffer=track
  source.loop=true
  source.loopStart=2.5
  source.loopEnd=track.duration
  level=a.createGain()
  source.connect(level).connect(a.destination)
  started=a.currentTime
  level.gain.setValueAtTime(0,started)
  level.gain.linearRampToValueAtTime(.1,started+.45)
  source.start(started,source.loopStart+offset)
 }
 let rendering
 function sync(allow,reset=false,chord){
  if(chord!=null)offset=chord*2.5
  wanted=allow
  if(reset)offset=0
  if(!allow){
   if(!source)return
   const now=soundContext.currentTime
   if(!reset)offset=(offset+now-started)%(source.loopEnd-source.loopStart)
   const fade=reset||document.hidden?0:.045
   if(fade){
    level.gain.cancelScheduledValues(now)
    level.gain.setTargetAtTime(0,now,.009)
   }
   source.stop(now+fade)
   source=null
   return
  }
  if(!unlocked||!window.AudioContext||!window.OfflineAudioContext)return
  try{
   const a=soundContext??=new AudioContext()
   if(a.state!=='running')a.resume().catch(()=>{})
   if(track)play()
   else rendering??=renderBoardwalk().then(buffer=>{track=buffer;play()}).catch(()=>{rendering=null})
  }catch{} // A blocked audio device must not interrupt navigation.
 }
 function unlock(){
  unlocked=true
  if(wanted)sync(true)
 }
 return {sync,unlock}
}

// Lakeside plays the same progression at a slower tempo on the robot title.
function lakeside(){
 const tune=[[[1.2,76],[2,73],[3.45,69]],[[.63,71],[2.55,66]],[[1,67],[1.55,71],[3,74]],[[.8,73],[2.35,69]],[[.48,68],[1.42,73],[2.75,76]],[[1.3,75],[1.95,71]],[[.8,74],[2.2,71],[2.9,67]],[[1.7,69],[3.15,64]]]
 let live,wind
 function begin(scene){
  const a=soundContext??=new AudioContext()
  a.resume().catch(()=>{})
  const bus=a.createGain(),reverb=a.createConvolver(),wet=a.createGain()
  const start=a.currentTime,night=scene==='Night',day=scene==='Day'
  const impulse=a.createBuffer(2,Math.floor(a.sampleRate*2.35),a.sampleRate)
  for(let side=0;side<2;side++){
   const channel=impulse.getChannelData(side)
   for(let j=0;j<channel.length;j++)channel[j]=(Math.random()*2-1)*Math.pow(1-j/channel.length,4)
  }
  reverb.buffer=impulse
  wet.gain.value=night?.46:.32
  reverb.connect(wet).connect(bus)
  bus.connect(a.destination)
  bus.gain.setValueAtTime(0,start)
  bus.gain.linearRampToValueAtTime(1,start+1.85)
  if(!wind){
   wind=a.createBuffer(1,a.sampleRate*4,a.sampleRate)
   const ch=wind.getChannelData(0)
   for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1
  }
  function play(t,hz,end,length,level,attack,pan,air=false){
   const o=air?a.createBufferSource():a.createOscillator(),g=a.createGain(),p=a.createStereoPanner?.()??a.createGain()
   let voice=o
   if(air){
    o.buffer=wind;o.loop=true
    voice=a.createBiquadFilter();voice.type='bandpass';voice.Q.value=.48
    o.connect(voice)
   }
   voice.frequency.setValueAtTime(hz,t);voice.frequency.exponentialRampToValueAtTime(end,t+length)
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+attack)
   g.gain.exponentialRampToValueAtTime(.000003,t+length)
   if(p.pan)p.pan.value=pan
   voice.connect(g).connect(p);p.connect(bus);p.connect(reverb)
   if(air)o.start(t,Math.random()*3);else o.start(t)
   o.stop(t+length+.01)
  }
  function key(t,n,vol,pan,life){
   const hz=440*2**((n-69)/12)
   const attack=night?.14:day?.009:.024
   play(t,hz,hz,life,vol,attack,pan)
   play(t,hz*2.003,hz*2.003,life*.58,vol*(night?.1:.23),attack,pan*.6)
   play(t,hz*3.996,hz*3.996,day?.42:.26,vol*(day?.14:.06),.006,pan)
   play(t,hz*.998,hz*.998,life*.95,vol*.24,attack+.01,-pan)
  }
  function bar(i,t){
   const [bass,...notes]=scoreChords[i]
   key(t,bass,.011,0,6.8)
   notes.forEach((n,j)=>key(t+.055*j,n,.0064,(j-1.5)*.23,5.8))
   for(const [delay,n] of tune[i])key(t+delay,n,.0095,.13,3.38)
   if(day)key(t+2.18,notes[1],.006,-.4,1.58)
   if((day||scene==='Dawn')&&[0,3,6].includes(i)){
    const chirp=t+(i===0?2.7:.45)
    for(let j=0;j<3;j++)play(chirp+j*.164,2020+j*145,3210-j*90,.146,.00145,.044,i===3?.62:-.68)
   }
   if(night&&i%2===0)for(let j=0;j<5;j++)play(t+2+j*.105,3890,3950,.082,.00084,.019,.52)
  }
  let next=start+.86,i=0,swell=start
  function plan(){
   if(a.currentTime+.25>=swell){
    play(swell,210,470,6,.022,1.46,-.35,true)
    play(swell+.65,850,350,4.5,.009,1.24,.4,true)
    swell+=2.6+Math.random()*.7
   }
   if(a.currentTime+.2>=next){
    bar(i%8,next)
    next+=4;i++
   }
  }
  plan()
  const timer=setInterval(plan,80)
  live={scene,puff(){play(a.currentTime,520,1770,1.44,.028,.28,-.24,true)},
   end(fade){
    live=null
    clearInterval(timer)
    const now=a.currentTime
    bus.gain.cancelScheduledValues(now)
    bus.gain.setValueAtTime(Math.min(1,(now-start)/1.85),now)
    bus.gain.setTargetAtTime(0,now,fade?.19:.005)
    setTimeout(()=>{bus.disconnect();reverb.disconnect()},fade?1200:60)
    return Math.max(0,Math.floor((now-start-.86)/4))%8
   }}
 }

 function sync(scene,fade=false){
  if(!scene)return live?.end(fade)
  if(live?.scene===scene||!window.AudioContext)return
  live?.end(true)
  try{begin(scene)}catch{} // Keep the title usable with audio disabled.
 }
 return {sync,puff:()=>live?.puff()}
}
