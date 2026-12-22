// Use the same projected switch point and power action as the live shell.
export function powerGuide(rig,power,reduced){
 const guide=document.createElement('div')
 guide.className='powerGuide fine'
 guide.hidden=true
 guide.setAttribute('aria-hidden','true')
 const arrow='<svg width="34" height="16" viewBox="0 0 34 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M33 8H2m6-6L2 8l6 6"/></svg>'
 guide.innerHTML='<i></i><button type="button" tabindex="-1">'+arrow+'<span>Power on</span></button>'
 rig.append(guide)
 const button=guide.querySelector('button')
 button.onclick=()=>{
  if(!guide.hidden&&power.getAttribute('aria-checked')==='false'){
   power.focus({preventScroll:true})
   power.click()
  }
 }
 let active=false,available=false
 function show(state){
  if(active!==state){
   active=state
   guide.classList.toggle('enabled',active)
  }
  guide.hidden=!active||!available
 }
 function position(point,scale,accent,visible){
  const x=(1+point.x)*innerWidth/2,y=(1-point.y)*innerHeight/2
  const right=innerWidth/2-(x-innerWidth/2)*scale
  const room=point.x<0?innerWidth-right:right
  guide.style.left=x+'px'
  guide.style.top=y+'px'
  guide.style.setProperty('--tone',accent)
  guide.style.transform='scale('+1/scale+')'
  guide.classList.toggle('reverse',point.x<0)
  guide.classList.toggle('compact',room<134)
  guide.classList.toggle('tiny',room<61)
  guide.classList.toggle('edge',room<44)
  guide.classList.toggle('quiet',reduced.matches)
  available=visible
  show(active)
 }
 return {show,position}
}
