;(()=>{
 const root=document.documentElement
 const quiet=()=>{
  try{if(JSON.parse(localStorage.getItem('pocketwave.preferences'))?.reduced)return true}catch{}
  return matchMedia('(prefers-reduced-motion: reduce)').matches
 }
 if(location.hash==='#refinish'){
  history.replaceState(null,'',location.pathname+location.search+'#enter')
  if(!quiet())root.classList.add('refinish')
 }
 const arriving=location.hash==='#lights'
 if(arriving){
  history.replaceState(null,'',location.pathname+location.search+'#enter')
  if(!quiet())root.classList.add('unlit')
 }
 let leaving=false
 function reveal(){
  if(!root.classList.contains('unlit'))return
  root.classList.add('light-up')
  requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('unlit')))
 }
 window.illuminate=reveal
 window.addEventListener('pageshow',event=>{
  if(event.persisted){
   leaving=false
   root.classList.remove('leaving')
   reveal()
  }
 })
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[data-crossing]')
  if(!link||event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||quiet())return
  event.preventDefault()
  if(leaving)return
  leaving=true
  root.classList.remove('light-up')
  root.classList.add('leaving','unlit')
  const next=new URL(link.href)
  next.hash='lights'
  setTimeout(()=>location.assign(next),365)
 })
 // Keep the fallback accessible if graphics initialization fails.
 if(arriving)setTimeout(reveal,4200)
})()
