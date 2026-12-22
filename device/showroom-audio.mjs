export function galleryAudio(){
 let ctx,bus,air,bed,bank,finished=false
 let prefs={}
 try{prefs=JSON.parse(localStorage.getItem('pocketwave.preferences'))||{}}catch{}
 const raw=fetch('hardware.wav').then(r=>r.arrayBuffer()).catch(()=>null)
 const hardware=prefs.hardware!==false,startup=prefs.startup!==false
 function start(){
  if(finished||(!hardware&&!startup)||document.hidden||!window.AudioContext)return
  try{
   if(!ctx){
    ctx=new AudioContext({latencyHint:'interactive'})
    bus=ctx.createGain();bus.gain.value=.64;bus.connect(ctx.destination)
    air=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
    const data=air.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    raw.then(b=>b&&ctx.decodeAudioData(b)).then(b=>bank=b).catch(()=>{})
    if(startup){
     const decay=ctx.createBuffer(2,Math.floor(ctx.sampleRate*3.8),ctx.sampleRate)
     for(let c=0;c<2;c++){
      const v=decay.getChannelData(c)
      for(let j=0;j<v.length;j++)v[j]=(Math.random()*2-1)*(1-j/v.length)**3
     }
     const space=ctx.createConvolver(),wet=ctx.createGain()
     space.buffer=decay;wet.gain.value=.29;bus.connect(space).connect(wet).connect(ctx.destination)
     for(const f of [55,82.41,164.95]){
      const tone=ctx.createOscillator(),volume=ctx.createGain()
      tone.frequency.value=f;volume.gain.value=0
      volume.gain.setTargetAtTime(.011*55/f,ctx.currentTime,.43)
      tone.connect(volume).connect(bus);tone.start()
     }
     bed=ctx.createBufferSource();bed.buffer=air;bed.loop=true
     const eq=ctx.createBiquadFilter();eq.frequency.value=430
     const g=ctx.createGain();g.gain.setValueAtTime(0,ctx.currentTime)
     g.gain.linearRampToValueAtTime(.019,ctx.currentTime+.45)
     bed.connect(eq).connect(g).connect(bus);bed.start()
    }
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }catch{finished=true}
 }
 function voice(hz,end,vol,len,attack,noise=false,delay=0){
  if(!ctx||finished||document.hidden)return
  const t=ctx.currentTime+delay,g=ctx.createGain()
  const o=noise?ctx.createBufferSource():ctx.createOscillator()
  let src=o
  if(noise){
   o.buffer=air;o.loop=true
   src=ctx.createBiquadFilter();src.type='bandpass';src.Q.value=.78
   o.connect(src)
  }
  src.frequency.setValueAtTime(hz,t);src.frequency.exponentialRampToValueAtTime(end,t+len)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack)
  g.gain.setValueAtTime(vol*.82,t+Math.max(attack,len*.64))
  g.gain.linearRampToValueAtTime(0,t+len)
  src.connect(g).connect(bus)
  o.start(t,noise?Math.random()*2:0);o.stop(t+len+.01)
 }
 function click(index,vol){
  if(!hardware||!ctx||finished||document.hidden)return
  if(!bank){voice(1140,540,.06,.036,.003,true);return}
  const o=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter()
  filter.frequency.value=1800
  o.buffer=bank;o.playbackRate.value=.83;g.gain.value=vol
  o.connect(filter).connect(g).connect(bus);o.start(ctx.currentTime,index*.25,.20)
 }
 function drive(length,level=.048){
  if(!hardware)return
  voice(183,310,level*.57,length,.062,true)
  voice(820,410,level*.115,length,.035,true)
  voice(79,98,level*.13,length,.077)
  voice(164,193,level*.038,length,.092)
 }
 function lock(){
  if(!hardware)return
  click(3,.034);voice(310,155,.048,.076,.007,true)
 }
 function chime(){
  if(!startup)return
  for(const [freq,level,delay] of [[440,.012,0],[660,.007,.085],[880,.004,.13]]){
   voice(freq,freq,level*.79,.74,.052,false,delay)
  }
 }
 function sequence(list){
  let i=0
  return t=>{
   if(skipHidden()){while(i<list.length&&list[i][0]<=t)i++;return}
   while(i<list.length&&list[i][0]<=t){
    const [at,fn]=list[i++];if(t-at<.035)fn()
   }
  }
 }
 const skipHidden=()=>document.hidden||finished
 // Contact times follow retract(), deploy(), and the normalized lift path.
 const revealKeys=duration=>sequence([
  [.16,()=>drive(.45*duration,.032)],[.612,lock],[.63,()=>drive(.35*duration,.026)],[.995,lock]
 ])
 const deploy=revealKeys(1.643)
 const seal=sequence([
  [.127,()=>click(1,.034)],[.115,()=>drive(.36,.035)],[.312,()=>drive(.37,.035)],[.518,lock],
  [.54,()=>drive(.384,.035)],[.72,()=>drive(.384,.035)],[.975,lock]
 ].sort((a,b)=>a[0]-b[0]))
 function travel(reverse,seconds){
  const cues=[]
  function motion(a,b,level,stop){
   const at=reverse?1-b:a,end=reverse?1-a:b
   cues.push([at,()=>drive((b-a)*seconds,level)])
   if(stop)cues.push([end,lock])
  }
  motion(0,.168/1.53,.043,true)
  motion(.105/1.53,.62/1.53,.027,false)
  motion(.62/1.53,.787/1.53,.043,true)
  motion(.524+.295*.07,.524+.295*.85,.023,true)
  if(!reverse)cues.push([.62/1.53,chime])
  return sequence(cues.sort((a,b)=>a[0]-b[0]))
 }
 const back=travel(true,4.6),keys=revealKeys(1.14)
 const rise=travel(false,6.6)
 function stop(){
  document.removeEventListener('visibilitychange',visibility)
  window.removeEventListener('pagehide',stop)
  if(finished)return
  finished=true
  if(!ctx)return
  bus.gain.setTargetAtTime(0,ctx.currentTime,.055)
  setTimeout(()=>ctx.close().catch(()=>{}),330)
 }
 function visibility(){
  if(!ctx||finished)return
  if(document.hidden)ctx.suspend().catch(()=>{})
  else ctx.resume().catch(()=>{})
 }
 document.addEventListener('visibilitychange',visibility)
 window.addEventListener('pagehide',stop,{once:true})
 return {start,back,keys,deploy,seal,rise,stop,press(){start();click(0,.064)},release(){click(1,.034)}}
}
