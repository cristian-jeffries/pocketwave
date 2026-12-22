import * as T from 'three'
import {finishes} from './model.mjs'
const pi=Math.PI
const smooth=t=>t*t*(3-2*t)
const clamp=t=>Math.min(1,Math.max(0,t))
function image(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d');draw(g,w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
function surface(){
 return image(768,768,(g,w,h)=>{
  g.fillStyle='#f5f4f1';g.fillRect(0,0,w,h)
  for(let i=0;i<6;i++){
   const c=document.createElement('canvas'),n=6*2**i
   c.width=n;c.height=n
   const a=c.getContext('2d'),d=a.createImageData(n,c.height)
   for(let j=0;j<d.data.length;j+=4){
    d.data[j]=d.data[j+1]=d.data[j+2]=Math.random()*255;d.data[j+3]=255
   }
   a.putImageData(d,0,0);g.globalAlpha=.036
   g.drawImage(c,0,0,w,h)
  }
  g.globalAlpha=1
  for(let i=0;i<36000;i++){
   g.fillStyle=Math.random()>.52?'#5039201a':'#ffffff28'
   g.fillRect(Math.random()*w,Math.random()*h,1,1)
  }
 })
}
export function interior(renderer,scene){
 const hall=new T.Group();scene.add(hall)
 const color=c=>new T.MeshBasicMaterial({color:c})
 const grain=surface()
 const stone=(c,map=grain)=>new T.MeshStandardMaterial({map,color:c,roughness:.66})
 const limestone=image(1024,1024,(g,w,h)=>{
  g.drawImage(grain.image,0,0,w,h)
  for(let i=0;i<14500;i++){
   const x=Math.random()*w,y=Math.random()*h
   g.fillStyle=i%4?'#916f5018':'#4735212b'
   g.fillRect(x,y,.6+Math.random()*2.5,.6+Math.random()*.9)
   g.fillStyle='#ffffff42';g.fillRect(x,y+1,1.5,.7)
  }
 })
 const white=stone(0xffffff,grain),dark=stone(0x333537)
 white.map=null;white.color.set(0xdde0e6);white.bumpMap=limestone;white.bumpScale=.00015;white.roughness=.73
 const alloy=new T.MeshStandardMaterial({color:0xd3d0ca,metalness:.72,roughness:.29})
 const cache=new Map()
 function mesh(geom,m,x,y,z,parent=hall){
  const o=new T.Mesh(geom,m);parent.add(o);o.position.set(x,y,z);return o
 }
 function box(w,h,d,m,x,y,z,r=0,parent){
  const key=[w,h,d,r].join()
  if(!cache.has(key))cache.set(key,new T.BoxGeometry(w,h,d))
  return mesh(cache.get(key),m,x,y,z,parent)
 }
 const plane=(w,h,m,x,y,z)=>mesh(new T.PlaneGeometry(w,h),m,x,y,z)
 const floor=(w,d,m,x,y,z)=>{const o=plane(w,d,m,x,y,z);o.rotation.x=-pi/2;return o}
 const shadowMap=image(256,256,g=>{
  const grad=g.createRadialGradient(128,128,0,128,128,128)
  for(const [s,c] of [[0,'#14101aff'],[.4,'#161320aa'],[.7,'#2a211b33'],[1,'#271e1700']])grad.addColorStop(s,c)
  g.fillStyle=grad;g.fillRect(0,0,256,256)
 })
 function shadow(w,d,y,z,opacity){
  const o=floor(w,d,new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity,depthWrite:false}),0,y,z)
  o.renderOrder=5;return o
 }
 const wakeLevel={value:1}
 const led={value:new T.Color(1,1,1)}
 const pedestalLight={value:new T.Color(1,1,1)},front={value:-2},hue={value:new T.Color(1,1,1)},shade={value:0}
 function wave(i,t){
  front.value=-.6+21*t
   hue.value.set(finishes[i][1]);led.value.set(finishes[i][2])
   const progress=smooth(clamp((front.value+.10)/1.22))
   pedestalLight.value.setRGB(1,1,1).lerp(led.value,progress)
 }
 const aperture={value:0},lowering={value:0}
 const shaftMask=`
   uniform float aperture;
   bool inShaft(vec2 point){
    vec2 q=abs(point)-vec2(.38,.315);
    return aperture>.009 && length(max(q,0.))<.04 && abs(point.x)<.42*aperture;
   }
 `
 const plaster=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{front,hue,shade,led,aperture,wake:wakeLevel},
  vertexShader:'varying vec3 p,n;void main(){p=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:`
  uniform float wake;
  uniform vec3 led;
  `+shaftMask+`
  varying vec3 p,n;
  uniform float front,shade;
  uniform vec3 hue;
  void main(){
   if(n.y<-.5)discard;
   float y=max(0.,p.y);
   float r=length(p.xz)+y*.83;
   float d=front-r;
   float on=smoothstep(-.55,.55,d);
   float pulse=exp(-d*d*2.);
   float dx=max(0.,5.4-abs(p.x)), dz=max(0.,13.-abs(p.z));
   float margin=min(dx,dz);
   float corner=exp(-(dx+dz)*1.12);
   float top=max(0.,5.5-y);
   float foot=exp(-y*1.24);
   float upper=exp(-top*1.07);
   float a=.52+.19*abs(n.z)+.12*y/5.5+.068*cos(p.z*.33)-.14*corner;
   float wash=.94*foot+.81*upper;
   float dist=min(top,y);
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
   if(abs(n.y)>.5){
    dist=margin;
    if(y>2.){
     a=.74-.09*corner;
     wash=.76*exp(-margin*.87);
    }else{
     float radius=length(p.xz);
     a=.52+.095*exp(-radius*.36)+.065*cos(p.x*.74)-.13*exp(-radius*radius*1.3)+grain*.032;
     wash=.95*exp(-margin*.92)+.42*exp(-radius*radius*.91);
    }
   }
   float lip=1.-smoothstep(.028,.068,dist);
   float halo=exp(-dist*5.);
   vec3 lamp=mix(vec3(1.),led,on);
   vec3 c=vec3(.943,.966,1.)*a*(1.-.83*shade);
   // Soft shell pigment on the plaster, with less color on the ceiling.
   vec3 pigment=mix(vec3(.943,.966,1.),hue,.39);
   c=mix(c,pigment*a*(1.-.83*shade),on*(abs(n.y)>.5?.40:1.));
   c*=1.-on*.49*wash;
   c+=lamp*(wash*.51+halo*.27+.095*pulse)*(1.-shade*.24);
   c=mix(c,lamp*1.19+.034,lip);
   c+=grain*.007;
   float litArea=smoothstep(0.,.58,wake-.39*(1.-clamp(y/5.5,0.,1.)));
   gl_FragColor=vec4(c*mix(.006,1.,litArea),1.);
   #include <colorspace_fragment>
  }`})
  box(10.8,5.5,26,plaster,0,2.75,0)
 const mirror=new T.Mesh(new T.PlaneGeometry(10.8,26),new T.ShaderMaterial())
  mirror.rotation.x=-pi/2;mirror.position.y=.001
  const mat=mirror.material
  Object.assign(mat.uniforms,{front,hue,led,shade,aperture,lowering,wake:wakeLevel})
  mat.transparent=false;mat.depthWrite=true
  mat.vertexShader=`varying vec3 world;
   void main(){
    world=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`
  mat.fragmentShader=shaftMask+`
   uniform float lowering,wake;
   uniform vec3 led;

   varying vec3 world;

   uniform float front,shade;
   uniform vec3 hue;
   void main(){
    vec2 p=world.xz;
    if(inShaft(p)) discard;
    float r=length(p);
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
    float border=max(0.,min(5.4-abs(p.x),13.-abs(p.y)));
    float glow=exp(-border*.78);
    float gap=length(max(abs(p)-vec2(.39,.33),0.));float pool=mix(exp(-gap*3.8),.66*exp(-r*r*.87),lowering);
    float on=smoothstep(-.65,.65,front-r);
    vec3 tint=mix(vec3(1.),hue*1.35+.02,on);
    vec3 floorColor=vec3(.93,.965,1.)*(.57+.05*cos(p.x*.78)-.24*pool+grain*.068)*(1.-.81*shade);
    floorColor*=1.-.43*on*(glow+pool);
    floorColor=mix(floorColor,hue*(.67-.31*shade),.14*on);
    vec3 edgeLight=mix(vec3(1.),led,on);
    floorColor+=edgeLight*.55*glow+mix(edgeLight,tint,lowering)*.49*pool;
    floorColor+=tint*.12*exp(-pow(abs(front-r),2.));
    gl_FragColor=vec4(floorColor*mix(.006,1.,smoothstep(.34,1.,wake))+vec3(.085,.093,.11)*exp(-gap*3.2)*(1.-wake),1.);
    #include <colorspace_fragment>
   }`
 hall.add(mirror)
 const hemi=new T.HemisphereLight(0xfffaff,0xeef5ff,1.52)
 const key=new T.DirectionalLight(0xffffff,1.45);key.position.set(-4,6,3)
 const rim=new T.DirectionalLight(0xe3efff,.58);rim.position.set(3,2,-4)
 scene.add(hemi,key,rim)
 const env=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType})
 const probe=new T.CubeCamera(.01,100,env);probe.position.set(0,1.31,0)
 probe.update(renderer,scene)
 const pm=new T.PMREMGenerator(renderer)
 scene.environment=pm.fromCubemap(env.texture).texture
 pm.dispose();env.dispose()
 scene.environmentIntensity=.42
 const sceneryCount=hall.children.length
 const top=1.139,zc=.175
 const deck=new T.Group();hall.add(deck);deck.position.y=top
 const rounded=(x,y,w,h,r)=>{
  const path=new T.Shape()
  path.moveTo(x+r,y);path.lineTo(x+w-r,y);path.quadraticCurveTo(x+w,y,x+w,y+r)
  path.lineTo(x+w,y+h-r);path.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
  path.lineTo(x+r,y+h);path.quadraticCurveTo(x,y+h,x,y+h-r)
  path.lineTo(x,y+r);path.quadraticCurveTo(x,y,x+r,y);return path
 }
 // Match the wordmark to the vertical face of the slab. Recesses catch light at their bottom edge.
 const sign=image(1600,192,(g,w,h)=>{
  g.fillStyle='white';g.fillRect(0,0,w,h)
  g.fillStyle='#222';g.textAlign='center';g.textBaseline='middle'
  g.font='bold italic 143px Arial';g.letterSpacing='13px';g.fillText('POCKETWAVE',w/2,h*.54)
 })
 sign.colorSpace=T.NoColorSpace
 const inset=image(1600,192,(g,w,h)=>{
  const m=sign.image.getContext('2d').getImageData(0,0,w,h).data
  const d=g.createImageData(w,h)
  for(let j=0;j<m.length;j+=4){
   const v=1-m[j]/255,edge=((m[j-4*(5*w+3)]??255)-(m[j+4*(5*w+3)]??255))/255
   const c=edge<-.1?255:45
   d.data[j]=c;d.data[j+1]=c*.96;d.data[j+2]=c*.89
   d.data[j+3]=Math.min(212,105*v+124*Math.abs(edge))
  }
  g.putImageData(d,0,0)
 })
 const mark=new T.MeshStandardMaterial({map:inset,transparent:true,roughness:.81,depthWrite:false,bumpMap:sign,bumpScale:.0006})
 const badge=plane(.146,.0175,mark,0,top-.057,.31115)
 const lamps=[-.124,0,.124].map(x=>{
  const lamp=new T.PointLight(0xffffff,0,.37,2)
  lamp.position.set(x,top-.034,-.039);scene.add(lamp);return lamp
 })
 const opening=color(0x333137)
 const spot=new T.SpotLight(0xfffaf3,0,2.2,.41,.91)
 spot.position.set(-.24,2.12,.36);spot.target.position.set(0,1.23,0);scene.add(spot,spot.target)
 const warm=new T.Color(0xfff6e7)
 function setExposure(dim,level){
  hemi.intensity=1.52*level-1.34*dim
  key.intensity=1.45*level-1.32*dim
  rim.intensity=.58*level-.37*dim
  scene.environmentIntensity=.42*level-.33*dim
 }
 function lighting(i,dim,lit){
  const tint=new T.Color(finishes[i][2]).lerp(warm,.23)
  shade.value=dim
  setExposure(dim,1)
  spot.intensity=1.86*dim
  for(const lamp of lamps){
   lamp.color.copy(tint);lamp.intensity=.0018*lit
  }
  opening.color.copy(tint).multiplyScalar(.035+1.25*lit)
 }
 const mechanism=new T.Group();deck.add(mechanism)
 const bore=.027
 const face=new T.Group();mechanism.add(face)
 face.position.z=zc
 const touch=[],caps=[],rings=[],shutters=[]
 // The buttons and moving covers share real openings in the sloping stone.
 function cutStone(shape,thickness,bevel,material,x,y,z){
  const geo=new T.ExtrudeGeometry(shape,{depth:thickness,curveSegments:48,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3})
  geo.rotateX(-pi/2);geo.translate(0,-thickness-bevel,0)
  const {position:p,normal:n,uv}=geo.attributes
  for(let i=0;i<p.count;i++){
   const u=p.getX(i)+x,v=p.getZ(i)+z
   uv.setXY(i,.5+u/.33,.5-(Math.abs(n.getY(i))>.55?v:p.getY(i))/.33)
  }
  return mesh(geo,material,x,y,z,face)
 }
 const ceramic=white.clone()
 {
  // Fixed fine grain so the finish stays registered as the shutters move.
  const glaze=image(512,512,(g,w,h)=>{
   let seed=9201
   const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   const pixels=g.createImageData(w,h)
   for(let j=0;j<pixels.data.length;j+=4){
    const v=128+85*(rand()+rand()-1)
    pixels.data[j]=pixels.data[j+1]=pixels.data[j+2]=v
    pixels.data[j+3]=255
   }
   g.putImageData(pixels,0,0)
  })
  glaze.colorSpace=T.NoColorSpace
  glaze.wrapS=glaze.wrapT=T.RepeatWrapping
  glaze.repeat.setScalar(.83)
  ceramic.map=image(512,512,(g,w,h)=>{
   g.fillStyle='white';g.fillRect(0,0,w,h)
   g.globalAlpha=.115;g.drawImage(glaze.image,0,0)
  })
  ceramic.map.colorSpace=T.NoColorSpace
  ceramic.map.wrapS=ceramic.map.wrapT=T.RepeatWrapping
  ceramic.map.repeat.copy(glaze.repeat)
  ceramic.color.multiplyScalar(1.048)
  ceramic.bumpMap=glaze;ceramic.bumpScale=.000036
  ceramic.roughnessMap=glaze;ceramic.roughness=.95
 }
 const halves=[]
 let positionDoors
 {
  const slope=pi/9
  deck.rotation.x=slope
  // The base has a level foot and a mitred upper edge, beneath two sliding doors.
  function body(y0,y1,w0,w1,mat,lowTilt,highTilt,hollow=false){
   const outline=rounded(-.345,-.311,.69,.622,.035)
   if(hollow)outline.holes.push(rounded(-.218,-.195,.436,.39,.022))
   const geo=new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false,curveSegments:12})
   geo.rotateX(-pi/2)
   const pos=geo.attributes.position
   for(let i=0;i<pos.count;i++){
    const upper=pos.getY(i)>.5
    const scale=upper?w1:w0
    const z=pos.getZ(i)*scale*Math.cos(slope)
    pos.setXYZ(i,pos.getX(i)*scale,(upper?y1:y0)-z*(upper?highTilt:lowTilt),z)
   }
   geo.computeVertexNormals()
   const {uv,normal}=geo.attributes
   for(let i=0;i<pos.count;i++){
    const u=Math.abs(normal.getZ(i))>.7?pos.getX(i):pos.getZ(i)
    uv.setXY(i,u/.33,pos.getY(i)/.33)
   }
   return mesh(geo,mat,0,0,0)
  }
  const pitch=Math.tan(slope)
  const trim=new T.MeshStandardMaterial({color:0x858b99,roughness:.51})
  const porcelain=ceramic.clone()
  porcelain.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 p=(inverse(viewMatrix)*vec4(-vViewPosition,1.)).xyz;
    float h=p.y+1.38*lowering;
    float dist=1.079-h-p.z*.364;
    outgoingLight*=.89-.27*exp(-max(0.,h-.046)*14.);
    outgoingLight+=edgeColor*(.32*exp(-max(0.,dist)*19.)+.27*exp(-max(0.,h-.05)*16.));
    #include <opaque_fragment>`)
   shader.uniforms.lowering=lowering;shader.uniforms.edgeColor=pedestalLight
   shader.fragmentShader='uniform float lowering;uniform vec3 edgeColor;\n'+shader.fragmentShader
  }
  const band=new T.MeshBasicMaterial()
  band.color=pedestalLight.value
  body(0,.022,1.166,1.166,trim,0,0)
  body(.022,.044,1.163,1.163,band,0,0)
  body(.044,top-.061,1.19,.985,porcelain,0,pitch,true)
  body(top-.061,top-.047,.968,.968,band,pitch,pitch,true)
  body(top-.047,top-.038,.983,.983,trim,pitch,pitch,true)
  box(.475,.008,.42,opening,0,.70,0)
  badge.position.set(0,.941,.302)
  badge.rotation.x=-.058
  // Render one continuous casting until the two leaves actually separate.
  const surface=()=>rounded(-.345,zc-.311,.69,.622,.008)
  const sockets=surface()
  for(let i=0;i<4;i++){
   const hole=new T.Path()
   hole.absarc((i-1.5)*.067,0,bore,0,2*pi,true)
   sockets.holes.push(hole)
  }
  const controls=cutStone(sockets,.032,.00024,ceramic,0,0,0)
  const sealed=cutStone(surface(),.032,.00024,ceramic,0,0,0)
  const doors=[-1,1].map(dir=>{
   const group=new T.Group();face.add(group);halves.push(group)
   const shape=rounded(dir<0?-.345:0,zc-.311,.345,.622,.008)
   return cutStone(shape,.032,.00024,ceramic,0,0,0)
  })
  positionDoors=(gap,withKeys=false)=>{
   controls.visible=withKeys
   sealed.visible=!withKeys&&gap<=0
   halves.forEach((keys,i)=>{
    keys.visible=withKeys
    doors[i].visible=gap>0
    doors[i].position.x=(i?1:-1)*.197*gap
   })
  }
 }
 const shadowInk=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:.73})
 const liner=stone(0x6e6760)
 liner.side=T.BackSide
 function shutter(x){
  const leaves=[-1,1].map(sign=>{
   const half=new T.Shape()
   half.absarc(0,0,.0259,sign===1?0:pi,sign===1?pi:2*pi,false)
   half.closePath()
   const leaf=cutStone(half,.0033,.00042,ceramic,x,0,0)
   return (amount,flush)=>{
    leaf.visible=amount>0
    leaf.position.z=-sign*.027*(1-amount)
    leaf.position.y=-.0051*(1-flush)-.00015
    leaf.scale.z=.48+.52*amount
   }
  })
  return (amount,flush)=>leaves.forEach(draw=>draw(amount,flush))
 }
 for(const [i,[name,c,a]] of finishes.entries()){
  const before=face.children.length
  const x=(i-1.5)*.067,z=0
  mesh(new T.CylinderGeometry(.0269,.0269,.038,80,1,true),liner,x,-.028,z,face)
  const spot=mesh(new T.PlaneGeometry(.081,.084),shadowInk,x+.002,.00077,z+.003,face)
  spot.rotation.x=-pi/2
  const bezel=mesh(new T.CylinderGeometry(.026,.027,.004,80),alloy,x,.001,z,face)
  const bed=mesh(new T.CylinderGeometry(.0245,.0245,.004,80),dark,x,.0015,z,face)
  const ring=mesh(new T.TorusGeometry(.0254,.0008,12,96),new T.MeshStandardMaterial({color:0xc7c1b9,metalness:.67,roughness:.31}),x,.0032,z,face)
  ring.rotation.x=-pi/2;rings.push(ring)
  const cap=new T.Group();cap.position.set(x,0,z);face.add(cap);caps.push(cap)
  const profile=[[0,-.012],[.022,-.012],[.0225,.009],[.0222,.0104],[.0213,.0118],[.020,.0127],[.018,.0133],[.014,.014],[.009,.0145],[.004,.0148],[0,.0149]]
  const enamel=new T.MeshPhysicalMaterial({color:c,roughness:.36,metalness:.03,clearcoat:.65,clearcoatRoughness:.20,envMapIntensity:1.15})
  mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),96),enamel,0,0,0,cap)
  const bead=mesh(new T.TorusGeometry(.0224,.00073,12,96),new T.MeshStandardMaterial({color:a,roughness:.3}),0,.006,0,cap)
  bead.rotation.x=-pi/2
  const close=shutter(x)
  spot.material=shadowInk.clone()
  shutters.push((sink,cover,flush)=>{
   const travel=.030*sink
   bezel.position.y=(-.008)-travel
   ring.position.y=(.0003)-travel
   bed.position.y=(-.006)-travel
   spot.material.opacity=(.23)*(1-sink)
   enamel.color.set(c).multiplyScalar(1-.74*sink)
   enamel.envMapIntensity=1.15*(1-.86*sink)
   close(cover,flush)
  })
  const hit=mesh(new T.CylinderGeometry(.033,.033,.028,48),new T.MeshBasicMaterial({visible:false}),x,.006,z,face)
  hit.userData.index=i;touch.push(hit)
  for(const o of face.children.slice(before))halves[i<2?0:1].add(o)
 }
 const puff=shadow(.49,.19,top+.001,-.012,0)
 {
  deck.add(puff);puff.position.y=.001
  puff.scale.set(1.2,1.43,1)
  puff.material.map=image(256,256,g=>{
   const grad=g.createRadialGradient(128,128,0,128,128,128)
   for(let i=0;i<=32;i++){
    const r=i/32
    grad.addColorStop(r,'rgba(29,32,56,'+Math.max(0,Math.exp(-5*r*r)-.007)+')')
   }
   g.fillStyle=grad;g.fillRect(0,0,256,256)
  })
 }
 function push(choice,amount){
  // The socket stays fixed while the key travels along the wedge normal.
  caps[choice].position.y=-.010-.007*amount
  caps[choice].children[0].material.roughness=.36+.04*amount
 }
 function retract(choice,t,held=0,deploy=false){
  const during=(a,b)=>smooth(clamp((t-a)/(b-a)))
  const pressed=held+(1-held)*during(0,.042)-1.035*during(.057,.127)+.035*during(.127,.166)
  caps.forEach((cap,i)=>{
   const selected=deploy||i===choice
   const delay=selected?0:.012*(Math.abs(i-choice)-1)
   const sink=selected?(deploy?clamp((t-.74)/.26):during(.54,.70)):during(.115+delay,.265+delay)
   const cover=selected?(deploy?smooth(clamp((t-.86)/.14)):during(.72,.88)):during(.312+delay,.447+delay)
   push(i,selected?pressed:0)
   cap.position.y-=sink*.030
   shutters[i](sink,cover,selected?(deploy?during(.98,1):during(.89,.975)):during(.48,.518))
  })
   positionDoors(0,t<1)
 }
 function emerge(t,shade){
   positionDoors(t)
   puff.material.opacity=shade*.54*(1-t)
 }
 function wake(value,standLight=value,dim=0){
  wakeLevel.value=value
  const intensity=.018+.982*standLight
  setExposure(dim,intensity)
  if(front.value<0)pedestalLight.value.setScalar(intensity)
 }
 function paint(choice,mode){
  rings.forEach((o,i)=>{
   const focus=i===choice&&mode==='select'
   o.material.emissive.set(focus?0xaaaaaa:0)
   o.material.emissiveIntensity=.33
  })
  retract(choice,mode==='sleep'?1:0)
  puff.material.opacity=mode==='sleep'?(.28):0
 }
 function deploy(t){
  const u=1-clamp((t-.16)/.84)
  retract(0,.74+.26*u,0,true)
 }
 const stand=new T.Group()
 {
  for(const part of hall.children.slice(sceneryCount))stand.add(part)
  hall.add(stand)
  const shaft=color(0x343549)
  box(.88,.04,.79,shaft,0,-1.42,0)
  for(const side of [-1,1]){
   box(.03,1.43,.76,shaft,.435*side,-.715,0)
   box(.88,1.43,.03,shaft,0,-.715,.37*side)
  }
 }
 function descend(t){
  lowering.value=smooth(clamp((t-.07)/.78))
  aperture.value=smooth(clamp(t/.07))-smooth(clamp((t-.80)/.20))
  stand.position.y=-1.38*lowering.value
  stand.visible=t<.85
  puff.material.opacity=.28*(1-smooth(clamp(t/.45)))
 }
 return {wake,descend,hall,touch,paint,puff,retract,emerge,push,deploy,lighting,wave}
}
