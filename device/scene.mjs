import * as T from 'three'
import {softboxes} from './model.mjs'
export function createScene(canvas){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,140)
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 softboxes(renderer,scene)
 scene.add(new T.HemisphereLight(0xfffaff,0xac91ef,1.26))
 function key(x,y,z,color,intensity){
  const light=new T.DirectionalLight(color,intensity)
  light.position.set(x,y,z);scene.add(light)
 }
 key(-4,6,5,0xfff4ee,1.85)
 const bounce=new T.PointLight(0xffeeff,8,8,2)
 bounce.position.set(-4.8,3.5,2.8);scene.add(bounce)
 const kicker=new T.PointLight(0xc3c7ff,7,8,2)
 kicker.position.set(5.6,-3.2,2.4);scene.add(kicker)
 key(3,2,-4,0xb5ceff,2.8)
 key(5,-2,2,0xe4ccff,.82)
 return {scene,camera,renderer,bounce}
}
