import {finishes} from './model.mjs'

export function sample(keys,t){
 let i=1
 while(i<keys.length-1&&keys[i][0]<t)i++
 const a=keys[i-1],b=keys[i],u=(t-a[0])/(b[0]-a[0])
 const f=u*u*(3-2*u)
 return b.slice(1).map((v,k)=>a[k+1]+(v-a[k+1])*f)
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
