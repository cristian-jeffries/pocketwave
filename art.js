// Reuse the same terrain and random sequence across every time of day.
function skyPeriod(hour){
 return hour<5||hour>=20?'Night':hour<10?'Dawn':hour<17?'Day':'Sunset'
}
const landscapes={
 Dawn:{sky:['#423f80','#9684cb','#ffad97','#ffdfaa','#f6cc9b','#ca91ae','#473076'],ridge:['#bc7894','#715e9a','#433c71'],lake:['#ffbf9a','#9783cd','#343871'],light:'#fff1ce',glint:'#fff1cfa8',cloud:'#ffede04a',stars:.3,y:103},
 Day:{sky:['#22588e','#438fd2','#7acbe8','#c6f7ef','#ffe89d','#619ec4','#473076'],ridge:['#759abd','#436f98','#2a496d'],lake:['#a7e6ec','#418ec0','#224573'],light:'#fffad7',glint:'#faffff9c',cloud:'#f1ffff66',stars:0,y:68},
 Sunset:{sky:['#191841','#59448e','#d57296','#ffa16e','#ffe595','#bd7192','#473076'],ridge:['#ad597e','#66457c','#392f62'],lake:['#eb8998','#845caa','#283266'],light:'#fff3b2',glint:'#ffda92ae',cloud:'#ffb1b431',stars:1,y:106},
 Night:{sky:['#070c26','#121d47','#253468','#493e81','#695697','#334278','#171637'],ridge:['#3e3b70','#2a2b55','#1e2045'],lake:['#575897','#2a3973','#141833'],light:'#d5efff',glint:'#a3daf9a0',cloud:'#a4bcff18',stars:1,y:74}
}
const sceneryLayers=new WeakMap()
function paint(c,kind,t=0,flowerTime=-1,period='Sunset'){
const hero=kind==='hero',W=hero?540:192,H=hero?232:108
if(c.width!==W)c.width=W
if(c.height!==H)c.height=H
let g=c.getContext('2d')
let seed=45,R=()=> (seed=seed*16807%2147483647)/2147483647
// Replay stationary layers in paint order, including the random sequence
// position used by the next moving layer. Drop the cache with its canvas.
function layer(name,render){
 let cache=sceneryLayers.get(c)
 if(!cache||cache.kind!==kind||cache.period!==period){
  cache={kind,period}
  sceneryLayers.set(c,cache)
 }
 if(!cache[name]){
  const canvas=document.createElement('canvas'),target=g
  canvas.width=W;canvas.height=H
  g=canvas.getContext('2d')
  render()
  g=target
  cache[name]={canvas,seed}
 }
 g.drawImage(cache[name].canvas,0,0)
 seed=cache[name].seed
}
function box(x,y,w,h,a){g.fillStyle=a;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function dot(x,y,r,a){for(let i=-r;i<=r;i++){let m=Math.round(Math.sqrt(r*r-i*i));box(x-m,y+i,m*2+1,1,a)}}
function grad(...colors){let f=g.createLinearGradient(0,0,0,H);colors.forEach((a,i)=>f.addColorStop(i/(colors.length-1),a));box(0,0,W,H,f)}
function sprite(x,y,map,colors,k=1){map.split('/').forEach((s,j)=>[...s].forEach((t,i)=>{if(colors[t])box(x+i*k,y+j*k,k,k,colors[t])}))}
function pine(x,y,h,a){box(x,y-h,1,h,a);for(let i=2;i<h*.92;i++){let m=Math.floor((.4+i%Math.max(3,Math.floor(h/5))/h*3)*i*.25+R()*1.6);box(x-m,y-h+i,2*m+1,1,a)}}
function spark(x,y,a){box(x-1,y,3,1,a);box(x,y-1,1,3,a)}
const ink='#10132d',mint='#69ffce',cream='#fff3c7'
if(hero||kind==='rpg'||kind==='fish'){
const scene=landscapes[hero?period:'Sunset']
const sun=hero?388:110,level=hero?148:68
layer('sky',()=>{
grad(...scene.sky)
g.globalAlpha=scene.stars
for(let i=0;i<W*.42;i++){let x=R()*W,y=R()*H*.4;if(R()<.1)spark(x,y,cream);else box(x,y,1,1,'#ffdfe5aa')}
})
for(let i=0;i<42;i++){let x=R()*W,y=(.18+R()*.39)*H;for(let j=0;j<6;j++)box((x+R()*32+t*.85+W*2)% (W+60)-60,y+R()*4,R()*33+2,1+R()*1.3,scene.cloud)}
let rad=hero?(period==='Night'?19:30):15
layer('terrain',()=>{
dot(sun,hero?scene.y:level-rad-12,rad,scene.light)
if(hero&&period==='Night'){
 for(const [x,y,r] of [[-8,5,4],[4,-9,3],[8,6,2],[-6,-4,2]])dot(sun+x,scene.y+y,r,'#b9d4f4')
}
if(!hero||period==='Sunset')for(let j=0;j<4;j++)box(sun-rad,level-14-j*4,rad*2,j<2?2:1,'#ffab80')
for(let i=0;i<3;i++){
let a=scene.ridge[i],v=0
for(let x=0;x<W;x++){v=v*.94+(R()-.5)*2.1
let h=(Math.abs(x-sun)/W*46+5+Math.abs(Math.sin(x*.039+i*2))*16+Math.abs(Math.sin(x*.091+i))*6)*(hero?1.65:.8)*(1-i*.29)+v
box(x,level-h,1,h+1,a);if(i==2&&R()<.5)pine(x,level-h+2,2+R()*6,a)
}}
let water=g.createLinearGradient(0,level,0,H);scene.lake.forEach((color,i)=>water.addColorStop([0,.35,1][i],color));box(0,level,W,H-level,water)
for(let i=0;i<W*2;i++)box(R()*W,level+R()*(H-level),R()*11+1,1,R()<.5?'#ffcec344':'#33276244')
})
for(let i=0;i<135;i++){let y=R()*(H-level);box(2*Math.sin(t*2+y)+sun+(R()-.5)*(rad+y*.7)-5,level+y,2+R()*11,1,scene.glint)}
layer('trees',()=>{
for(let x=0;x<W;x++){let side=Math.max(0,Math.abs(x-sun)-(hero?66:34));let h=Math.min(100,side*.42)*(.6+.24*Math.sin(x*.05));if(side){box(x,level-h,1,h+side*.19+1,'#222041');if(R()<.41)pine(x,level-h+1,4+R()*Math.min(side*.6,42),'#222041')}}
})
for(let i=0;i<6;i++){let x=sun-55+R()*37+Math.sin(t*.19)*19,y=level*.45+R()*23+Math.cos(t*.5+i)*3;box(x,y,2,1,ink);box(x+2,y+1,1,1,ink);box(x+3,y,2,1,ink)}
if(hero){
layer('shore',()=>{
for(let x=0;x<W;x++){let y=Math.min(236,201+(432-x)*.61,195+4*Math.sin(x*.055)+Math.max(0,411-x)*.75);if(x<330)y=149+(x-210)*.68+6*Math.sin(x*.09);box(x,y,1,240,ink);box(x,y-R()*3,1,4,'#302044');if(x>407&&R()<.4)box(x,y-R()*4,1,2,'#97507b')}
for(let [x,y,h] of [[525,202,151],[497,200,102],[481,200,64],[274,208,55],[293,214,34],[249,190,110]])pine(x,y,h,ink)
for(let i=0;i<55;i++){let x=453+R()*87,y=188+R()*32;box(x,y,1,6,'#372859');if(R()<.6)box(x,y,2,2,R()<.4?'#ffc178':'#ed769f')}
})
for(let i=0;i<18;i++){let a=i*42.1;spark(388+Math.sin(a)*31+Math.sin(t*.44+i)*5,162+18*Math.cos(a+t*.27), 'rgba(255,239,145,'+(.35+.35*Math.sin(t*1.4+i))+')')}
drawRobot(t,flowerTime,{box,dot,sprite,mint})
}else if(kind==='rpg'){for(let j=0;j<5;j++){let x=60+j*9,y=[39,47,27,42,36][j];box(x,y,8,67-y,ink);for(let a=0;a<10;a++)box(x+a*.44,y-10+a,a*.85,1,ink);box(x+4,y+4,1,3,Math.sin(t*2+j)>0?cream:"#ff995c");box(x+4,y+10,1,3,cream)}for(let x=0;x<192;x++)box(x,65+Math.abs(x-82)*.35+R()*3,1,65,ink)}
else{box(70,80,42,4,ink);box(74,84,33,3,ink);dot(88,68,4,ink);box(85,72,7,9,ink);for(let j=0;j<36;j++)box(89+j,76-j*.7,2,1,ink);box(125,51,1,38,cream);for(let k=0;k<3;k++){let w=(t*5+k*5)%15;box(125-w,88+w*.38,w*2,1,"#ffdca89a")}}
}else if(kind==='pool'){
layer('pool',()=>{
grad('#086392','#0edccf','#67eddb')
for(let x=0;x<W;x++)for(let y=0;y<H;y++){let t=Math.sin(x*.23+y*.1)+Math.cos(y*.48+Math.sin(x*.2))+Math.sin(x*.1-y*.26);if(t>1.68)box(x,y,1,1,'#c8fff877');if((x+Math.floor(y*.6))%28==0||y%17==0)box(x,y,1,1,'#08398024')}
for(let i=0;i<12;i++){let x=R()*W,y=R()*H;if(Math.abs(x-95)>33)sprite(x,y,'...a/..aa/.aab/abb./b...',{a:'#ffdb53',b:'#b75b31'},2)}
})
g.save?.();g.translate?.(Math.round(15*Math.sin(t)),Math.round(4*Math.sin(t*2)));dot(97,62,25,'#00659288');dot(95,54,24,ink);dot(95,53,22,'#789cc0');dot(95,49,20,'#ffffe7');dot(95,49,14,'#eb7160');box(82,44,26,12,ink);box(87,47,4,6,mint);box(99,47,4,6,mint);for(let j=0;j<14;j++){let x=65+R()*60,y=76+R()*28;dot(x,y,2,'#edffff');dot(x,y,1,'#23cfd5')}g.restore?.()
}else if(kind==='synth'){
layer('instrument',()=>{
grad('#281648','#954677','#502373');for(let i=0;i<14;i++){let a=i/2.23;for(let j=0;j<62;j++)box(96+Math.cos(a)*j*2,54+Math.sin(a)*j,2,2,'#ff9dad')}
dot(96,54,43,ink);dot(96,54,40,'#9d81c4');dot(96,54,39,'#302454')
})
for(let i=0;i<16;i++){let a=i*Math.PI/8,x=96+Math.cos(a)*33,y=54+Math.sin(a)*33;dot(x,y,4,'#100e2a');dot(x,y,3,'hsl('+i*23+Math.floor(t*75)+' 100% 71%)');box(x-1,y-1,2,2,'white')}
box(85,43,22,22,ink);for(let x=0;x<W;x++)box(x,54+Math.sin(x*.36-t*6)*Math.sin(x*.066+t*2)*14,1,3,mint)
}else if(kind==='space'){
grad('#100d31','#4e2366');for(let i=0;i<120;i++)box(R()*W,R()*H,1,1,cream)
for(let i=0;i<9;i++)sprite(18+i*18,13+i%2*12,'a...a/.aaa./a.a.a/aaaaa/.a.a.',{a:i%2?mint:'#ff688e'},2)
box(95+Math.sin(t)*19,54-(t*56)%55,2,7,mint);sprite(80+Math.sin(t)*19,54,'.....a...../....aaa..../....aba..../.c.aabaa.c./.caabbbaac./aaabbbbbaaa/..a.c.c.a../....c.c....',{a:cream,b:'#34d8d6',c:'#ff6967'},3)
}else{
grad('#302770','#7571cf');box(24,16,144,76,ink);box(28,20,136,68,'#eceaff');box(28,20,25,68,'#373453');for(let i=0;i<6;i++){box(59,30+i*9,100,1,'#c7c4e1');box(64+R()*48,32+i*9,20+R()*26,6,[mint,'#ff9568','#8379f2'][i%3])}box(96+32*Math.sin(t),23,1,62,'#eb4a61')
}
}

// Seconds since the sprout appeared. Negative time is the resting pose.
function drawRobot(t,time,{box,dot,sprite,mint}){
 const colors={k:'#11132e',w:'#ffe4b4',c:'#d7c4d7',s:'#8676ac',d:'#202042',b:'#524984',m:mint}
 function ease(start,end){
  const u=Math.max(0,Math.min(1,(time-start)/(end-start)))
  return u*u*(3-2*u)
 }
 function line(x,y,X,Y,width,color){
  const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y))
  for(let i=0;i<=n;i++)box(Math.round(x+(X-x)*i/n),Math.round(y+(Y-y)*i/n),width,width,color)
 }
 const grow=ease(0,1.8),notice=ease(1.3,2)-ease(8,9)
 const reach=ease(2.1,2.9)-ease(7.2,8.1),lift=ease(3.8,4.7)-ease(6.4,7.2)
 const blow=ease(5,5.45)-ease(5.9,6.4),watch=ease(5.9,6.8)-ease(8,9)
 sprite(414,186,'.kkkkkssssssk/kwwskwwskbbbk/kssskssskbbbk/kkkkkkkkkkkkk',colors,2)
 sprite(422,178,'kwwwwsssk/.kwcccssk/.kwcmcssk/.kwcccssk',colors,2)
 // Both hands use the original three-by-three sprite, including during the reach.
 const hand='kwk/ksk/kkk'
 sprite(420,182,hand,colors,2)
 sprite(420,180,'kwk',colors,2)
 const handX=438+Math.round(3*reach),handY=182-Math.round(2*reach+3*lift)
 box(438,180,4,2,colors.k)
 if(handX>438){
  box(438,179,handX-438,5,colors.k)
  box(439,180,handX-439,2,colors.s)
 }
 const dx=Math.round(2*notice+2*blow),dy=Math.round(2*(notice-lift-watch)+blow)
 sprite(412+dx,152+dy,'....kkkkkkkkkkk..../...kbbbbbbbbbbbk.../..kbkkkkkkkkkkkbk../.kbkwwwwwwwwwwwkbk./.kbkwcccccccccckbk./kkbkwcddddddddckbkk/kmkkwcddddddddckkmk/kmkkwcddddddddckkmk/kmkkwcddddddddckkmk/kbkkwcddddddddckkbk/.kkkwcccccccccskkk./...kwwwwsssssssk.../....kkkkkkkkkkk....',colors,2)
 sprite(412+dx+Math.round(blow*2),144+dy,'......kkk........../.....kmkk........../......kk.........../.......k...........',colors,2)
 const closed=t%5.2>5||(time>5.25&&time<6)
 const gaze=Math.round(3*notice+Math.sin(t*.85)*(1-notice))
 for(const x of [426,434]){
  const y=166+dy+Math.round(notice-lift-3*watch)
  if(closed)box(x+dx+gaze-1,y+2,4,1,mint)
  else box(x+dx+gaze,y,2,4,mint)
 }

 // Let the flower drift the last few pixels into the waiting hand.
 const pull=ease(3,3.8),drop=ease(6.8,7.6)
 const x=Math.round(455-5*pull+14*drop),y=Math.round(196-17*grow-3*pull-8*lift+21*drop)
 if(grow>0&&drop<1){
  const baseX=Math.round(455-13*pull+6*drop),baseY=Math.round(196-6*pull-5*lift+8*drop)
  line(x,y,baseX,baseY,2,'#485547')
  line(x,y,baseX,baseY,1,'#bed883')
  dot(x,y,1,'#ffc178')
 }
 sprite(handX,handY,hand,colors,2)
 if(time<.8||time>9)return
 const bloom=ease(.8,1.9)
 // Each tuft leaves from its place on the flower and fades on its own arc.
 for(let i=0;i<10;i++){
  const angle=i*2.4,radius=(i<4?2:4)*bloom
  const u=Math.max(0,(time-5.35-i*.055)/(2.2+(i%4)*.3))
  if(u>=1)continue
  const wind=1-(1-u)**2
  const px=(u?450:x)+Math.cos(angle)*radius+(12+i%5*4)*wind+3*Math.sin(7*u+i)*u
  const py=(u?168:y)+Math.sin(angle)*radius-(16+i*3)*u-6*Math.sin(Math.PI*u)
  const white='rgba(255,248,213,'+bloom*Math.min(1,(1-u)*2.5)+')'
  box(px,py,2,2,white)
  if(u)box(px-1,py+2,1,2,white)
 }
}

// Small cartridge illustrations. Draw at native pixel resolution.
function drawContact(c,i,selected){
 const g=c.getContext('2d')
 const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 const ink='#19172e',paper='#fff1d5',mint='#78ffd2',blue='#8eb1ff'
 const lift=selected?4:0
 g.clearRect(0,0,32,30)
 if(!i){
  box(2,11,28,17,'#418b95')
  for(let j=0;j<10;j++)box(15-j,2+j,2+j*2,1,selected?'#4db6ae':'transparent')
  box(5,11-lift*2,22,15,paper)
  box(12,14-lift*2,3,3,'#ff8198');box(17,14-lift*2,3,3,'#ff8198')
  for(let j=0;j<4;j++)box(12+j,16+j-lift*2,8-j*2,1,'#ff8198')
  for(let j=0;j<14;j++){
   const y=10+Math.floor(j*.67)
   box(2+j,y,1,26-y,mint);box(29-j,y,1,26-y,mint)
   if(!selected){
    box(2+j,10,1,y-8,ink);box(29-j,10,1,y-8,ink)
    box(2+j,10,1,y-10,mint);box(29-j,10,1,y-10,mint)
   }
  }
 }else{
  box(5,8,22,21,'#69559e');box(5,7,22,20,blue)
  box(7,6-lift,18,17+lift,paper)
  box(9,8-lift,5,5,'#ed879a');box(16,9-lift,7,1,ink);box(16,11-lift,5,1,ink)
  for(let j=15-lift;j<22;j+=3)box(9,j,j>=19?10:14,1,'#8279a3')
 }
}
function drawRecord(c,t){
 const g=c.getContext('2d')
 const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 g.clearRect(0,0,86,94)
 const phase=t*1.4
 for(let y=-38;y<=38;y++){
  const w=Math.floor(Math.sqrt(38*38-y*y))
  box(42-w,43+y,2*w+1,1,'#0d0c21')
  box(42-w,40+y,2*w+1,1,'#8a75bf')
 }
 for(let y=-37;y<=37;y++){
  for(let x=-37;x<=37;x++){
   const r=Math.round(Math.hypot(x,y))
   if(r>37)continue
   const angle=Math.atan2(y,x)
   const light=Math.cos(2*angle+1+.18*Math.sin(phase))
   let color=light>.94?'#60558f':light>.77?'#433b70':'#241f43'
   if(r%4===0||r>35)color='#15132e'
   if(r<15)color='#101027'
   if(r<13){
    color=y<0?'#f4869e':'#955aa1'
    if(x*x+(y+3)**2<34)color='#ffdb89'
    if(y>=Math.round(2+2*Math.cos(.4*x)))color='#563e82'
    if(y>=Math.round(6+2*Math.sin(.32*x)))color='#302658'
    if(r<=2)color='#fff2d7'
   }
   if(r===33&&Math.cos(angle-phase)>.987)color='#c8b6ff'
   box(42+x,40+y,1,1,color)
  }
 }
 // Decorative meter, independent of Spotify's playback state.
 for(let j=0;j<17;j++){
  const height=Math.round(2+1.2*Math.sin(j*1.4+t*4)+.8*Math.cos(t*3-j))
  for(let k=0;k<=height;k++)box(9+j*4,92-2*k,3,1,k===4?'#ffac91':'#78ffd2')
 }
}
