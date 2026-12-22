;(()=>{
 const root=document.documentElement
 const theme=document.querySelector('meta[name="theme-color"]')
 let pageColor=theme.content
 function syncTheme(){
  theme.content=root.classList.contains('unlit')?'#080911':pageColor
  root.style.setProperty('--page-color',pageColor)
 }
 window.setPageColor=color=>{
  pageColor=color
  syncTheme()
 }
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
 syncTheme()
 let leaving=false
 function reveal(){
  if(!root.classList.contains('unlit'))return
  root.classList.add('light-up')
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   root.classList.remove('unlit')
   syncTheme()
  }))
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
  syncTheme()
  const next=new URL(link.href)
  next.hash='lights'
  setTimeout(()=>location.assign(next),365)
 })
 // Keep the fallback accessible if graphics initialization fails.
 if(arriving)setTimeout(reveal,4200)
})()
