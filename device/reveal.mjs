import {finishes} from './model.mjs'

export function sample(keys,t){
 let i=1
 while(i<keys.length-1&&keys[i][0]<t)i++
 const a=keys[i-1],b=keys[i],u=(t-a[0])/(b[0]-a[0])
 const f=u*u*(3-2*u)
 return b.slice(1).map((v,k)=>a[k+1]+(v-a[k+1])*f)
}

export function shotsFor(portrait,distance){
 const pi=Math.PI
 const near=Math.max(1.65,Math.min(3.2,distance/9))
 const shots=portrait
  ? [[0,-.48,.25,near,1.34,2.98],[.23,.36,.18,near*.9,-1.43,2.66]]
  : [[0,-.55,.38,near,3.4,-.58],[.24,.32,.24,near*.83,-3.25,.18]]
 return [...shots,
 [.54,pi-.27,-.19,1.08,0,0],[.68,pi+.32,.09,1,0,0],[.90,pi*2-.31,.19,.99,0,0],[1,pi*2,0,1,0,0]]
}

export function palette(select){
 finishes.forEach(([name,shell,accent],i)=>{
  const button=document.createElement('button')
  button.style.setProperty('--shell',shell);button.style.setProperty('--accent',accent)
  button.title=name;button.setAttribute('aria-label',name)
  button.innerHTML='<i></i>'+name
  button.onclick=()=>{
   document.body.style.setProperty('--light',shell)
   select(i,name,button)
  }
  document.querySelector('#palette').append(button)
 })
}
