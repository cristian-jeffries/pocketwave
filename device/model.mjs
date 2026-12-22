import * as T from 'three'

// Name, shell, A, B, lettering, control plastic, optional arrow light
export const finishes=[
 ['Original','#8d52eb','#ff837f','#ff5f79','#792844','#382b50','#78ffd2'],
 ['Crimson','#ca262f','#ffcf66','#efa336','#843916','#481e29'],
 ['Graphite','#414054','#b5b7c5','#898b9c','#313044','#292b32','#d5d8e4'],
 ['Glacier','#247fe8','#fbfaff','#cedff7','#315286','#192e50']
]
function texture(w,h,paint){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 return tex
}
export function softboxes(renderer,scene){
 const map=texture(1024,512,(g,w,h)=>{
  g.fillStyle='#151329';g.fillRect(0,0,w,h)
  for(const [x,y,a,b,c] of [[20,75,230,120,'#fffaff'],[468,30,90,250,'#b1c6ff'],[740,120,240,24,'#efedff'],[270,280,300,17,'#a695eb'],[620,350,60,90,'#ffd1df']]){
   g.shadowBlur=32;g.shadowColor=g.fillStyle=c;g.fillRect(x,y,a,b)
  }
 })
 const pm=new T.PMREMGenerator(renderer)
 scene.environment=pm.fromEquirectangular(map).texture
 pm.dispose();map.dispose()
}
function rounded(w,h,r){
 const x=w/2,y=h/2,s=new T.Shape()
 s.moveTo(-x+r,-y)
 s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0)
 s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2)
 s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI)
 s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5)
 return s
}
function plastic(color,roughness=.33,metalness=.05,options={}){
 return new T.MeshStandardMaterial({color,roughness,metalness,...options})
}
function mesh(group,geometry,material,x,y,z){
 const m=new T.Mesh(geometry,material)
 m.position.set(x,y,z);group.add(m);return m
}
function mold(group,shape,depth,b,mat,x,y,z){
 const geo=new T.ExtrudeGeometry(shape,{depth:depth-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:5,curveSegments:10})
 geo.translate(0,0,b-depth/2)
 return mesh(group,geo,mat,x,y,z)
}
function slab(group,w,h,r,d,b,mat,x,y,z){
 return mold(group,rounded(w-b*2,h-b*2,Math.max(.001,r-b)),d,b,mat,x,y,z)
}
function disc(group,r,d,mat,x,y,z){
 return mesh(group,new T.CylinderGeometry(r,r,d,40).rotateX(Math.PI/2),mat,x,y,z)
}
function print(group,w,h,x,y,z,map){
 const label=mesh(group,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}),x,y,z)
 label.renderOrder=3
 return label
}
function text(group,label,w,h,x,y,z,color='#e6e0f2',font='bold 78px monospace'){
 const map=texture(Math.ceil(w/h*100),100,(g,W,H)=>{
  g.fillStyle=color;g.textBaseline='middle';g.textAlign='center';g.font=font;g.fillText(label,W/2,H*.54,W)
 })
 return print(group,w,h,x,y,z,map)
}
function traces(portrait){
 return texture(1800,900,(g,w,h)=>{
  g.fillStyle='#392b52';g.fillRect(0,0,w,h)
  for(let side=0;side<2;side++){
   g.save()
   if(side){g.translate(w,0);g.scale(-1,1)}
   for(let i=0;i<20;i++){
    const k=i*11
    g.strokeStyle=i%5?'#71688a':'#9387aa';g.lineWidth=i%3?3:6
    g.beginPath();g.moveTo(45+k,0);g.lineTo(45+k,182+k*.4)
    g.lineTo(175+k,312+k*.4);g.lineTo(175+k,570-k*.3)
    g.lineTo(88+k,657-k*.3);g.lineTo(88+k,740+k*.35);g.lineTo(195+k,847+k*.35);g.stroke()
    g.fillStyle='#baa9b9'
    g.fillRect(80+k,728+k*.35,15,18)
    for(let j=0;j<4;j++){
     g.beginPath();g.arc(270+k*2,72+j*230+i%4*7,5,0,Math.PI*2);g.fill()
    }
   }
   for(let n=0;n<6;n++){
    const x=125+n%3*248,y=155+Math.floor(n/3)*480
    g.fillStyle='#181629';g.fillRect(x-36,y-36,72,72)
    for(let i=-3;i<=3;i++){
     g.fillStyle='#aba3be';g.fillRect(x-43,y+i*9,10,5);g.fillRect(x+33,y+i*9,10,5)
    }
   }
   if(portrait){
    // Bend the traces around the lower control wells.
    g.strokeStyle='#ab9fbe';g.lineWidth=3
    for(let n=0;n<4;n++){
     const x=676+n*24,y=854-n*11
     g.beginPath();g.moveTo(x,590);g.lineTo(x,745)
     g.lineTo(x-99,796);g.lineTo(x-99,y);g.lineTo(215,y);g.stroke()
     g.fillStyle='#b6a4ce';g.fillRect(204,y-3,18,6)
    }
   }
   g.restore()
  }
 })
}
function cross(size){
 const path=new T.Shape(),a=size*.18,b=size*.5,r=.036
 const points=[[-a,b],[a,b],[a,a],[b,a],[b,-a],[a,-a],[a,-b],[-a,-b],[-a,-a],[-b,-a],[-b,a],[-a,a]]
 const near=(p,q)=>p.map((v,i)=>v+Math.sign(q[i]-v)*r)
 path.moveTo(...near(points[0],points[11]))
 points.forEach((p,i)=>{
  path.lineTo(...near(p,points[(i+11)%12]))
  path.quadraticCurveTo(...p,...near(p,points[(i+1)%12]))
 })
 return path
}
export function build(portrait=false){
 const [w,h,r]=portrait?[6,9,.54]:[9.99,5.04,.654]
 const device=new T.Group(),back=new T.Group()
 const targets={},parts={},arrows={}
 function moving(parent,start){
  const group=new T.Group()
  group.add(...parent.children.slice(start))
  parent.add(group)
  return group
 }
 device.add(back);back.rotation.y=Math.PI
 const dark=plastic('#13101f',.44),key=plastic('#393448',.36),edge=plastic('#17142b',.45)
 const controls=key.clone()
 const steel=plastic('#928ba3',.32,.68),seam=plastic('#291745',.34)
 const resin=plastic('#8d52eb',.23,.08,{transparent:true,opacity:.78,depthWrite:false})
 const rim=plastic('#9861f6',.22,.18),door=plastic('#7647c1',.33,.1)
 const board=traces(portrait)
 slab(device,w-.05,h-.05,r-.014,.1,.036,seam,0,0,0)
 for(const g of [device,back]){
  const shell=slab(g,w,h,r,.34,.126,resin,0,0,.208)
  shell.renderOrder=1
  if(g===device){
   // Keep the translucent resin intact, then depth-test the shoulder ink
   // against its actual curved surface after the other transparent details.
   const mask=new T.MeshBasicMaterial({transparent:true,colorWrite:false,depthWrite:true})
   mesh(g,shell.geometry,mask,0,0,.208).renderOrder=5
  }
  // Raised lip around the outside of the injection-molded shell.
  const lip=rounded(w-.18,h-.18,r-.089)
  lip.holes.push(rounded(w-.23,h-.23,r-.114))
  mold(g,lip,.018,.006,rim,0,0,.378)
  slab(g,w-.03,h-.03,r-.007,.061,.024,rim,0,0,.072)
  slab(g,w-.23,h-.23,r-.091,.16,.05,door,0,0,.188)
  const pcb=mesh(g,new T.ShapeGeometry(rounded(w-.31,h-.31,r-.104)),plastic('#ffffff',.6,0,{map:board}),0,0,.275)
  const uv=pcb.geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/(w-.31)+.5,uv.getY(i)/(h-.31)+.5)
  if(portrait&&g===device)continue
  const screwX=portrait?2.56:4.34
  for(const x of [-screwX,screwX])for(const y of portrait?[3.98,-4.06]:[1.91,-2.11]){
   disc(g,.102,.016,seam,x,y,.379)
   disc(g,.066,.02,steel,x,y,.39)
   for(const a of [.55,2.12])slab(g,.099,.017,.007,.006,.002,dark,x,y,.401).rotation.z=a
  }
 }
 // Low-profile card reader between the shoulders, flush with the shell seam.
 const reader=new T.Group()
 device.add(reader)
 reader.position.y=h/2
 reader.rotation.x=-Math.PI/2
 slab(reader,1.58,.36,.105,.065,.02,seam,0,0,0)
 slab(reader,1.53,.315,.09,.045,.014,steel,0,0,.022)
 slab(reader,1.46,.264,.075,.04,.012,key,0,0,.03)
 slab(reader,1.34,.164,.043,.014,.005,new T.MeshBasicMaterial({color:'#060511'}),0,0,.048)
 const chip=new T.Group()
 device.add(chip)
 chip.visible=false
 const graphite=plastic('#222337',.34),gold=plastic('#eabc62',.29,.65)
 slab(chip,1.24,1.29,.084,.113,.024,graphite,0,0,0)
 slab(chip,1.15,1.11,.067,.017,.006,dark,0,-.036,.054)
 slab(chip,.72,.036,.016,.016,.006,steel,0,.572,.054)
 for(let i=-4;i<=4;i++){
  slab(chip,.076,.29,.012,.01,.004,gold,i*.122,-.42,-.057)
 }
 let artwork
 function labelCard(image){
  if(artwork||!image?.naturalWidth)return
  const map=texture(512,496,(g,w,h)=>{
   g.fillStyle='#100d21';g.fillRect(0,0,w,h)
   g.imageSmoothingEnabled=false
   const size=Math.min(image.naturalWidth,image.naturalHeight)
   g.drawImage(image,(image.naturalWidth-size)/2,(image.naturalHeight-size)/2,size,size*.76,0,63,w,h-123)
   g.fillStyle='#ff716c';g.fillRect(0,0,w,63)
   g.fillStyle='#211731';g.font='900 italic 40px Arial';g.fillText('POCKETWAVE',18,46)
   g.font='bold 30px monospace';g.fillText('01',452,43)
   g.fillStyle='#100d21';g.fillRect(0,h-60,w,60)
   g.fillStyle='#83ffdb';g.font='bold 34px monospace';g.fillText('SPACEDORITO',18,h-20)
   g.beginPath();g.moveTo(441,h-41);g.lineTo(483,h-41);g.lineTo(462,h-15);g.fill()
  })
  artwork=print(chip,1.105,1.065,0,-.036,.064,map)
 }
 // Screen surround, recessed glass and printed model mark.
 const [bw,bh,by]=portrait?[5.56,6.2,1.075]:[7.31,4.59,.025]
 const [gw,gh,gy]=portrait?[5.18,5.52,1.198]:[6.82,4.015,.092]
 slab(device,bw+.08,bh+.1,.32,.068,.029,seam,0,by,.389)
 slab(device,bw,bh,.28,.125,.055,key,0,by,.418)
 slab(device,bw-.09,bh-.1,.249,.06,.023,plastic('#211e30'),0,by,.461)
 slab(device,gw+.12,gh+.125,.155,.04,.018,dark,0,gy,.5)
 const glassMap=texture(1280,760,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,w,h)
  ;['#29263e','#110f1e','#0b0a14','#171629'].forEach((c,i)=>grad.addColorStop([0,.34,.64,1][i],c))
  g.fillStyle=grad;g.fillRect(0,0,w,h)
  const sheen=g.createLinearGradient(0,0,640,300)
  sheen.addColorStop(0,'#adaadc20');sheen.addColorStop(.61,'#8888ce0b');sheen.addColorStop(.62,'#8888ce00')
  g.fillStyle=sheen;g.fillRect(0,0,w,h)
 })
 const glass=mesh(device,new T.ShapeGeometry(rounded(gw,gh,.096)),plastic('#ffffff',.135,.18,{map:glassMap}),0,gy,.524)
 const uv=glass.geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/gw+.5,uv.getY(i)/gh+.5)
 const brand=texture(980,90,g=>{
  g.font='italic 900 72px Arial';g.fillStyle='#d2cce5';g.fillText('POCKET',4,70)
  g.fillStyle='#78ffd2';g.fillText('WAVE',319,70)
  g.font='bold 59px monospace';g.fillStyle='#a6a1b8';g.fillText('CJ-01',600,67)
 })
 print(device,portrait?2.04:1.79,portrait ? .19 : .165,.17,portrait?-1.793:-2.108,.494,brand)
 for(const side of [-1,1]){
  const x=side*(portrait?1.76:3.62)
  const top=h/2,start=device.children.length
  slab(device,1.68,.49,.19,.51,.085,controls,x,top-.054,-.014)
  text(device,side<0?'L':'R',.26,.222,x,top+.076,.244).renderOrder=6
  for(let i=0;i<15;i++){
   const dx=(i-7)*.092
   if(Math.abs(dx)<.18)continue
   slab(device,.031,.18,.014,.023,.009,edge,x+dx,top+.073,.243)
   slab(device,.034,.026,.01,.31,.008,edge,x+dx,top+.191,-.01)
  }
  const name=side<0?'l':'r'
  parts[name]=moving(device,start)
  targets[name]=[x,top+.08,.244,1.7,.52]
 }
 // D-pad with recessed seat and dished center.
 const pad=new T.Group()
 device.add(pad)
 const padSize=portrait?1.68:.89
 pad.position.set(portrait?-1.57:-4.30,portrait?-3.25:0,.391)
 pad.scale.set(padSize,padSize,1)
 mold(pad,cross(1.16),.045,.018,seam,0,0,0)
 // Extend the rocker below the fixed seat, including at full diagonal tilt.
 // Keep the top at .135 so the arrows, thumb well and pivot stay aligned.
 const face=.135,depth=.21
 mold(pad,cross(1.035),depth,.032,controls,0,0,face-depth/2)
 // A shallow thumb well with a shaded rim.
 const dip=texture(128,128,g=>{
  const grad=g.createRadialGradient(64,94,8,64,64,63)
  grad.addColorStop(0,'#ffffff09');grad.addColorStop(.95,'#00000055');grad.addColorStop(1,'#ffffff48')
  g.fillStyle=grad;g.beginPath();g.arc(64,64,63,0,Math.PI*2);g.fill()
 })
 print(pad,.248,.248,0,0,.137,dip)
 const arrow=new T.Shape()
 arrow.moveTo(-.06,-.039);arrow.lineTo(0,.06);arrow.lineTo(.06,-.039)
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2
  const name=['up','left','down','right'][i],dx=-.374*Math.sin(a),dy=.374*Math.cos(a)
  arrows[name]=plastic('#c1bcd1')
  mesh(pad,new T.ShapeGeometry(arrow),arrows[name],dx,dy,.137).rotation.z=a
  targets[name]=[pad.position.x+dx*padSize,pad.position.y+dy*padSize,.528,.48*padSize,.48*padSize]

 }
 const rocker=moving(pad,1)
 const caps=[]
 for(const sign of [-1,1]){
  const capMount=new T.Group()
  device.add(capMount)
  if(portrait){
   capMount.position.set(1.56+sign*.53,-3.25+sign*.247,0)
   capMount.scale.set(1.84,1.84,1)
  }else capMount.position.set(4.30+sign*.258,sign*.164,0)
  disc(capMount,.28,.055,seam,0,0,.387)
  disc(capMount,.252,.05,dark,0,0,.408)
  const cap=plastic('#ff7777',.29,.06)
  slab(capMount,.434,.434,.217,.13,.046,cap,0,0,.479)
  const ink=text(capMount,sign===1?'A':'B',.219,.235,0,0,.546,'white','900 81px Arial')
  caps.push([cap,ink.material])
  const name=sign===1?'a':'b',size=.56*capMount.scale.x
  parts[name]=moving(capMount,2)
  targets[name]=[capMount.position.x,capMount.position.y,.546,size,size]
  const sys=new T.Group()
  device.add(sys)
  if(portrait){
   sys.position.set(0,-3.25-sign*.272,0)
   sys.scale.set(1.24,1.24,1)
  }else sys.position.set(-4.33+sign*.29,-1.63,0)
  slab(sys,.38,.135,.067,.035,.012,seam,0,0,.383)
  const button=sign===1?'start':'select'
  targets[button]=[sys.position.x,sys.position.y-.06,.45,.54,.46]
  parts[button]=slab(sys,.34,.103,.051,.068,.023,controls,0,0,.423)
  text(sys,sign===1?'START':'SELECT',.53,.125,0,-.174,.393)
 }
 if(!portrait)for(let i=-2;i<=2;i++){
  const x=4.315+i*.142
  slab(device,.081,.436,.04,.022,.008,rim,x,-1.66,.383).rotation.z=-.26
  slab(device,.055,.416,.027,.021,.007,dark,x,-1.65,.391).rotation.z=-.26
 }
 const power=new T.Group()
 device.add(power)
 power.position.set(w/2,h*.206,0)
 slab(power,.154,.51,.044,.251,.039,key,.028,0,.05)
 for(let i=-3;i<=3;i++)slab(power,.018,.02,.008,.162,.005,steel,.107,i*.053,.05)
 const slider=moving(power,0)
 targets.power=[w/2,h*.206+.1,.18,.56,1]
 const led=new T.MeshBasicMaterial({color:0xff3338})
 slab(power,.123,.155,.049,.18,.027,dark,.008,.427,.15)
 const lens=mesh(power,new T.SphereGeometry(.062,16,12),led,.049,.427,.19)
 lens.scale.y=1.07
 const glowMap=texture(96,96,g=>{
  const grad=g.createRadialGradient(48,48,0,48,48,48)
  grad.addColorStop(0,'#ff333a');grad.addColorStop(.35,'#ff102255');grad.addColorStop(1,'#ff002200')
  g.fillStyle=grad;g.fillRect(0,0,96,96)
 })
 const glow=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 glow.position.set(.062,.43,.238);glow.scale.setScalar(.42);glow.renderOrder=4;power.add(glow)
 function pulse(amount){
  led.color.setRGB(.32+.68*amount,.008+amount*.04,.01+amount*.04)
  glow.material.opacity=amount
 }
 // Rear battery hatch, latch, ventilation and maker plate.
 const hatch=new T.Group()
 back.add(hatch)
 if(portrait)hatch.position.y=-1.94
 slab(hatch,4.99,2.15,.21,.053,.018,seam,0,-1.032,.39)
 slab(hatch,4.917,2.07,.182,.075,.031,door,0,-1.032,.416)
 slab(hatch,.8,.189,.06,.024,.008,seam,0,-.14,.46)
 slab(hatch,.682,.125,.044,.04,.01,key,0,-.14,.479)
 for(let i=-2;i<=2;i++)slab(hatch,.018,.085,.008,.01,.004,steel,i*.068,-.14,.502)
 for(let i=0;i<3;i++)slab(hatch,.73,.026,.013,.023,.008,rim,0,-.434-i*.069,.457)
 for(const side of [-1,1]){
  for(let i=0;i<8;i++)slab(back,.76,.061,.03,.031,.012,dark,side*(portrait?1.94:3.37),(portrait?-.98:-1.44)+i*.128,.386)
  for(let i=0;i<3;i++)disc(back,.073,.041,steel,side*(portrait?2.65:2.73),portrait?2.4-i*2:1.65-i*1.59,.395)
 }
 text(back,'POCKETWAVE',3.68,.52,0,portrait?2.61:1.285,.4,'#ece3ff','italic 900 82px Arial')
 text(back,'CJ STUDIOS   /   MODEL CJ-01',3.1,.18,0,portrait?2.155:.83,.4,'#e8dafc')
 const tag=texture(1000,310,(g,w,h)=>{
  g.fillStyle='#201e30';g.fillRect(0,0,w,h)
  g.fillStyle='#ebe8fa';g.font='bold 64px Arial';g.fillText('CJ STUDIOS',38,88)
  g.font='bold 36px monospace';g.fillText('POCKETWAVE     CJ-01',520,85)
  g.fillRect(38,117,917,3);g.font='29px monospace'
  g.fillText('HANDHELD SYSTEM',38,178);g.fillText('DESIGNED IN ARIZONA',38,222)
  g.fillStyle='#84ffda';g.fillText('SERIAL  CJ01-0001',38,265)
  g.fillStyle='#dedcea'
  for(let x=522;x<950;x+=8)g.fillRect(x,157,(x*7%13)%6+1,101)
 })
 print(hatch,3.02,.936,0,-1.29,.456,tag)
 function finish(i){
  const [,body,a,b,ink,plasticColor,arrowLight=a]=finishes[i]
  controls.color.set(plasticColor)
  edge.color.copy(controls.color).multiplyScalar(.22)
  for(const arrow of Object.values(arrows)){
   arrow.emissive.set(arrowLight)
   arrow.emissiveIntensity=0
  }
  resin.color.set(body)
  rim.color.set(body).lerp(new T.Color('white'),.13)
  door.color.set(body).multiplyScalar(.68)
  seam.color.set(body).multiplyScalar(.16)
  caps.forEach(([m,l],j)=>{m.color.set(j?a:b);m.metalness=i===1 ? .36 : .06;l.color.set(ink)})
 }
 finish(0)
 function actuate(held,on){
  slider.position.y=on ? .1 : 0
  for(const [name,part] of Object.entries(parts)){
   const pressed=held.has(name)
   if(name==='l'||name==='r')part.position.y=pressed?-.042:0
   else if(name==='start'||name==='select')part.position.z=pressed ? .401 : .423
   else part.position.z=pressed?-.046:0
  }
  for(const [name,mat] of Object.entries(arrows)){
   const pressed=held.has(name)
   mat.color.set(pressed?'#000000':'#c1bcd1')
   mat.emissiveIntensity=pressed?1:0
  }
  rocker.rotation.x=.09*(held.has('down')-held.has('up'))
  rocker.rotation.y=.09*(held.has('right')-held.has('left'))
 }
 return {device,chip,labelCard,finish,pulse,actuate,targets,display:[0,gy,.524,gw,gh],w,h}
}
