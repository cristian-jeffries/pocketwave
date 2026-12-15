const voices=[
 ['Triangle','triangle','#77f8c6',[3,2,1,-1,0,2,1,2]],
 ['Sine','sine','#81d9ff',[3,-1,2,0,-1,1,2,1]],
 ['Saw','sawtooth','#ff9486',[3,3,-1,1,2,0,-1,2]]]
const scope=$('#scope').getContext('2d'),pads=[],steps=16,pitches=["C5","B4","A4","G4","F4","E4","D4","C4","B3","A3"],notes=[72,71,69,67,65,64,62,60,59,57].map(m=>440*2**((m-69)/12)),stepMs=60000/104/2
let voice=0,audio,low,beat=null,col=-1,step=0
const bank=document.createElement('div')
bank.className='voices';bank.setAttribute('aria-label','Choose a synth voice');$('#scopebox').after(bank)
function choose(i,preview=true,loadNotes=false){
 voice=i;let [name,wave,color,pattern]=voices[i]
 ;[...bank.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 pads.forEach((b,j)=>{b.style.setProperty('--lit',color);if(loadNotes)b.setAttribute('aria-pressed',[0,3,5,7][pattern[j%pattern.length]]===Math.floor(j/steps))})
 if(preview&&!beat)note(1)
 drawLights()
}
voices.forEach(([name,wave,color],i)=>{
 const b=document.createElement('button'),c=document.createElement('canvas');c.width=20;c.height=14
 const g=c.getContext('2d');g.fillStyle=color
 for(let x=0;x<20;x++){let f=x/10,v=i===0?1-4*Math.abs(f%1-.5):i===1?Math.sin(f*2*Math.PI):2*(f%1)-1;g.fillRect(x,Math.round(6+v*5),1,2)}
 b.append(c,name);b.title=wave+' wave';b.onclick=()=>choose(i);bank.append(b)
})
function drawLights(){
 let c=scope,color=voices[voice][2],f=+$('#filter').value
 c.clearRect(0,0,360,92)
 for(let i=0;i<steps;i++){
 let a=Math.PI*(2*i/steps-.5),x=47+31*Math.cos(a),y=46+31*Math.sin(a)
 c.fillStyle=col===i?'#fff':pads.some((b,n)=>n%steps===i&&b.getAttribute('aria-pressed')==='true')?color:'#393550'
 c.fillRect(x-4,y-4,9,9)}
 c.font='bold 12px monospace';c.fillStyle=color;c.fillText(voices[voice][1].toUpperCase()+'  /  '+Math.round(cutoff())+' Hz',105,23)
 for(let x=0;x<238;x+=2){let p=x/52+Math.max(0,col)/steps,v=voice===0?1-4*Math.abs(p%1-.5):voice===1?Math.sin(p*6.283):2*(p%1)-1;c.fillRect(105+x,55+v*(8+f*.14),2,3)}
}
function cutoff(){return 220*2**(+$('#filter').value/20)}
function note(row){
 
 if(!audio){audio=new AudioContext();low=audio.createBiquadFilter();low.type='lowpass';low.connect(audio.destination)}
 audio.resume();low.frequency.setTargetAtTime(cutoff(),audio.currentTime,.01)
 let o=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime
 o.type=voices[voice][1];o.frequency.value=notes[row];a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(.065,t+.014);a.gain.exponentialRampToValueAtTime(.0001,t+.45)
 o.connect(a).connect(low);o.start();o.stop(t+.46)
}
for(let j=0;j<notes.length*steps;j++){
 let b=document.createElement('button'),row=Math.floor(j/steps);b.className='pad';b.setAttribute('aria-label',pitches[row]+', step '+(j%steps+1))
 b.title=b.getAttribute('aria-label')
 b.onclick=()=>{let on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);if(on&&!beat)note(row);drawLights()}
 pads.push(b);$('#pads').append(b)
}
function tick(){
 col=step++%steps
 pads.forEach((b,j)=>{let active=j%steps===col;b.classList.toggle('playing',active);if(active&&b.getAttribute('aria-pressed')==='true')note(Math.floor(j/steps))})
 drawLights()
}
function stopBeat(){clearInterval(beat);beat=null;col=-1;step=0;pads.forEach(b=>b.classList.remove('playing'));$('#play').textContent='Play';drawLights()}
$('#play').onclick=()=>{if(beat)return stopBeat();;$('#play').textContent='Stop';tick();beat=setInterval(tick,stepMs)}
$('#clear').onclick=()=>{stopBeat();pads.forEach(b=>b.setAttribute('aria-pressed',false));drawLights()}
$('#reset').onclick=()=>{stopBeat();$('#filter').value=65;choose(voice,false,true)}
$('#filter').oninput=()=>{if(low)low.frequency.setTargetAtTime(cutoff(),audio.currentTime,.02);drawLights()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBeat()})
window.addEventListener('message',e=>{if(e.origin==='https://open.spotify.com'&&e.data?.type==='playback_update'&&e.data.payload?.isPaused===false){stopBeat();}})
choose(0,false,true)
