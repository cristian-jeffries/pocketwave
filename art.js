function paint(c,kind,t=0,scroll=0,look=0){
const hero=kind==='hero',W=c.width=hero?540:192,H=c.height=hero?232:108,g=c.getContext('2d')
let seed=45,R=()=> (seed=seed*16807%2147483647)/2147483647
function box(x,y,w,h,a){g.fillStyle=a;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function dot(x,y,r,a){for(let i=-r;i<=r;i++){let m=Math.round(Math.sqrt(r*r-i*i));box(x-m,y+i,m*2+1,1,a)}}
function grad(...colors){let f=g.createLinearGradient(0,0,0,H);colors.forEach((a,i)=>f.addColorStop(i/(colors.length-1),a));box(0,0,W,H,f)}
function sprite(x,y,map,colors,k=1){map.split('/').forEach((s,j)=>[...s].forEach((t,i)=>{if(colors[t])box(x+i*k,y+j*k,k,k,colors[t])}))}
function pine(x,y,h,a){box(x,y-h,1,h,a);for(let i=2;i<h*.92;i++){let m=Math.floor((.4+i%Math.max(3,Math.floor(h/5))/h*3)*i*.25+R()*1.6);box(x-m,y-h+i,2*m+1,1,a)}}
function spark(x,y,a){box(x-1,y,3,1,a);box(x,y-1,1,3,a)}
const ink='#10132d',mint='#69ffce',cream='#fff3c7'
if(hero||kind==='rpg'||kind==='fish'){
grad('#191841','#59448e','#d57296','#ffa16e','#ffe595','#bd7192','#473076')
let sun=hero?388:110,level=hero?148:68
for(let i=0;i<W*.42;i++){let x=R()*W,y=R()*H*.4;if(R()<.1)spark(x,y,cream);else box(x,y,1,1,'#ffdfe5aa')}
for(let i=0;i<42;i++){let x=R()*W,y=(.18+R()*.39)*H;for(let j=0;j<6;j++)box((x+R()*32+t*.85+W*2+look*2)% (W+60)-60,y+R()*4,R()*33+2,1+R()*1.3,'#ffb1b431')}
let rad=hero?30:15;dot(sun,level-rad-12+scroll*10,rad,'#fff3b2')
for(let j=0;j<4;j++)box(sun-rad,level-14-j*4,rad*2,j<2?2:1,'#ffab80')
for(let i=0;i<3;i++){
let a=['#ad597e','#66457c','#392f62'][i],v=0
for(let x=0;x<W;x++){v=v*.94+(R()-.5)*2.1
let h=(Math.abs(x-sun)/W*46+5+Math.abs(Math.sin(x*.039+i*2))*16+Math.abs(Math.sin(x*.091+i))*6)*(hero?1.65:.8)*(1-i*.29)+v
box(x,level-h,1,h+1,a);if(i==2&&R()<.5)pine(x,level-h+2,2+R()*6,a)
}}
let water=g.createLinearGradient(0,level,0,H);water.addColorStop(0,'#eb8998');water.addColorStop(.35,'#845caa');water.addColorStop(1,'#283266');box(0,level,W,H-level,water)
for(let i=0;i<W*2;i++)box(R()*W,level+R()*(H-level),R()*11+1,1,R()<.5?'#ffcec344':'#33276244')
for(let i=0;i<135;i++){let y=R()*(H-level);box(2*Math.sin(t*2+y)+sun+(R()-.5)*(rad+y*.7)-5,level+y,2+R()*11,1,'#ffda92ae')}
for(let x=0;x<W;x++){let side=Math.max(0,Math.abs(x-sun)-(hero?66:34));let h=Math.min(100,side*.42)*(.6+.24*Math.sin(x*.05));if(side){box(x,level-h,1,h+side*.19+1,'#222041');if(R()<.41)pine(x,level-h+1,4+R()*Math.min(side*.6,42),'#222041')}}
for(let i=0;i<6;i++){let x=sun-55+R()*37+Math.sin(t*.19)*19,y=level*.45+R()*23+Math.cos(t*.5+i)*3;box(x,y,2,1,ink);box(x+2,y+1,1,1,ink);box(x+3,y,2,1,ink)}
if(hero){
for(let x=0;x<W;x++){let y=Math.min(236,201+(432-x)*.61,195+4*Math.sin(x*.055)+Math.max(0,411-x)*.75);if(x<330)y=149+(x-210)*.68+6*Math.sin(x*.09);box(x,y,1,240,ink);box(x,y-R()*3,1,4,'#302044');if(x>407&&R()<.4)box(x,y-R()*4,1,2,'#97507b')}
for(let [x,y,h] of [[525,202,151],[497,200,102],[481,200,64],[274,208,55],[293,214,34],[249,190,110]])pine(x,y,h,ink)
for(let i=0;i<55;i++){let x=453+R()*87,y=188+R()*32;box(x,y,1,6,'#372859');if(R()<.6)box(x,y,2,2,R()<.4?'#ffc178':'#ed769f')}
for(let i=0;i<18;i++){let a=i*42.1;spark(388+Math.sin(a)*31+Math.sin(t*.44+i)*5,162+18*Math.cos(a+t*.27), 'rgba(255,239,145,'+(.35+.35*Math.sin(t*1.4+i))+')')}
sprite(412,144+Math.round(Math.sin(t*2)),'......kkk.......... /.....kmkk.......... /......kk........... /.......k........... /....kkkkkkkkkkk.... /...kbbbbbbbbbbbk... /..kbkkkkkkkkkkkbk.. /.kbkwwwwwwwwwwwkbk. /.kbkwcccccccccckbk. /kkbkwcddddddddckbkk/kmkkwcddddddddckkmk/kmkkwcdmdddmddckkmk/kmkkwcdmdddmddckkmk/kbkkwcddddddddckkbk/.kkkwcccccccccskkk. /...kwwwwsssssssk... /....kkkkkkkkkkk.... /.....kwwwwsssk..... /....kwkwcccsskk.... /....kwkwcmcsskwk... /....kskwcccssksk... /..kkkkksssssskkk... /.kwwskwwskbbbk..... /.kssskssskbbbk..... /.kkkkkkkkkkkkk.....',{k:'#11132e',w:'#ffe4b4',c:'#d7c4d7',s:'#8676ac',d:'#202042',b:'#524984',m:t%5.2>5?"#202042":mint},2)
}else if(kind==='rpg'){for(let j=0;j<5;j++){let x=60+j*9,y=[39,47,27,42,36][j];box(x,y,8,67-y,ink);for(let a=0;a<10;a++)box(x+a*.44,y-10+a,a*.85,1,ink);box(x+4,y+4,1,3,Math.sin(t*2+j)>0?cream:"#ff995c");box(x+4,y+10,1,3,cream)}for(let x=0;x<192;x++)box(x,65+Math.abs(x-82)*.35+R()*3,1,65,ink)}
else{box(70,80,42,4,ink);box(74,84,33,3,ink);dot(88,68,4,ink);box(85,72,7,9,ink);for(let j=0;j<36;j++)box(89+j,76-j*.7,2,1,ink);box(125,51,1,38,cream);for(let k=0;k<3;k++){let w=(t*5+k*5)%15;box(125-w,88+w*.38,w*2,1,"#ffdca89a")}}
}else if(kind==='pool'){
grad('#086392','#0edccf','#67eddb')
for(let x=0;x<W;x++)for(let y=0;y<H;y++){let t=Math.sin(x*.23+y*.1)+Math.cos(y*.48+Math.sin(x*.2))+Math.sin(x*.1-y*.26);if(t>1.68)box(x,y,1,1,'#c8fff877');if((x+Math.floor(y*.6))%28==0||y%17==0)box(x,y,1,1,'#08398024')}
for(let i=0;i<12;i++){let x=R()*W,y=R()*H;if(Math.abs(x-95)>33)sprite(x,y,'...a/..aa/.aab/abb./b...',{a:'#ffdb53',b:'#b75b31'},2)}
g.save?.();g.translate?.(Math.round(15*Math.sin(t)),Math.round(4*Math.sin(t*2)));dot(97,62,25,'#00659288');dot(95,54,24,ink);dot(95,53,22,'#789cc0');dot(95,49,20,'#ffffe7');dot(95,49,14,'#eb7160');box(82,44,26,12,ink);box(87,47,4,6,mint);box(99,47,4,6,mint);for(let j=0;j<14;j++){let x=65+R()*60,y=76+R()*28;dot(x,y,2,'#edffff');dot(x,y,1,'#23cfd5')}g.restore?.()
}else if(kind==='synth'){
grad('#281648','#954677','#502373');for(let i=0;i<14;i++){let a=i/2.23;for(let j=0;j<62;j++)box(96+Math.cos(a)*j*2,54+Math.sin(a)*j,2,2,'#ff9dad')}
dot(96,54,43,ink);dot(96,54,40,'#9d81c4');dot(96,54,39,'#302454')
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
