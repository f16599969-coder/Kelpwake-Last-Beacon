// Kelpwake. Original vector artwork. All distances use logical canvas units.
// Run npm ci in Author, then node paint.cjs. No source images or font files.
const {createCanvas,Path2D}=require('@napi-rs/canvas'), fs=require('fs'), path=require('path')
const dir=path.resolve(__dirname,'../SourceArt'),PI=Math.PI,TAU=2*PI
let C,g,seed=8075
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const rnd=(a,b)=>a+(b-a)*random()
const pick=a=>a[Math.floor(a.length*random())]
function begin(w,h,d=1){C=createCanvas(w*d,h*d);g=C.getContext('2d');g.scale(d,d);g.lineJoin='round';g.lineCap='round';seed=8075}
function out(name){let data=C.toBuffer('image/png');fs.writeFileSync(path.join(dir,'T_'+name+'.png'),data)}
function push(x=0,y=0,angle=0,scale=1,sy=scale){g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,sy)}
function pop(){g.restore()}
function tint(a){g.globalAlpha*=a}
function pathfill(p,c,s,w=1){let v=typeof p==='string'?new Path2D(p):p;if(c){g.fillStyle=c;g.fill(v)}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(v)}}
function poly(ps,c,s,w=1,close=true){let p=new Path2D();for(let i=0;i<ps.length;i+=2)i?p.lineTo(ps[i],ps[i+1]):p.moveTo(ps[i],ps[i+1]);if(close)p.closePath();pathfill(p,c,s,w)}
const line=(x,y,X,Y,s,w=1)=>poly([x,y,X,Y],null,s,w,false)
function oval(x,y,w,h,c,s,t=1){let p=new Path2D();p.ellipse(x,y,w,h,0,0,TAU);pathfill(p,c,s,t)}
function arc(x,y,r,a,b,s,w=1){let p=new Path2D();p.arc(x,y,r,a,b);pathfill(p,null,s,w)}
function rect(x,y,w,h,c,r=0,s,t=1){let p=new Path2D();p.roundRect(x,y,w,h,r);pathfill(p,c,s,t)}
function grad(x,y,X,Y,...colors){let a=g.createLinearGradient(x,y,X,Y);colors.forEach((s,i)=>a.addColorStop(i/(colors.length-1),s));return a}
function mist(x,y,w,h,c,k=1){
 push(x,y,0,w,h);let m=g.createRadialGradient(0,0,0,0,0,1);m.addColorStop(0,c);m.addColorStop(1,c.slice(0,7)+'00');tint(k);oval(0,0,1,1,m);pop()
}
const SNOW='#edfff1',CY='#6ff4ec',GOLD='#ffb63e',RED='#ff6640',INK='#06192b',SEA='#125163'
function spark(x,y,r,c){push(x,y);poly([0,-r,.14*r,-.17*r,.77*r,0,.14*r,.16*r,0,r,-.14*r,.17*r,-.77*r,0,-.14*r,-.16*r],c);pop()}
// Compact, hand-drafted six by eight instrument alphabet. Each pair is a pen vertex.
const abc={
 A:'081320304358 1545',B:'08004051534404 044455574808',C:'5140100107184857',
 D:'08003051573808',E:'50000858 0444',F:'500008 0444',G:'51401001071848575434',
 H:'0008 5058 0454',I:'0050 2028 0858',J:'105057480817',K:'0008 500458',L:'000858',
 M:'080023335058',N:'08005850',O:'104051574818070110',P:'08004051534404',Q:'104051574818070110 3558',
 R:'08004051534404 2458',S:'514010010314445557481807',T:'0050 2028',U:'000718485750',V:'0017283850',
 W:'00081825384850',X:'0058 5008',Y:'00243550 2428',Z:'00500858',
 0:'104051574818070110 1642',1:'012028 0848',2:'0110405153070858',3:'004051534414 4455574808',
 4:'4048 40050555',5:'5000034355574808',6:'5040100107184857554404',7:'005018',8:'104051534414030110 1444555748180714',
 9:'54040301104051574808', '-':'0454','+':'0454 2127','/':'5008', '>':'015408', '<':'510458', '?':'01104051532426 2828', ':':'1313 1717','.':'2828','|':'2028','!':'2025 2828'
}
function label(s,x,y,h,c=SNOW,spacing=.95,weight=.143,align='left'){
 push(x,y,0,h/8)
 if(align==='center')g.translate(-(s.length-1)*spacing*4-2.5,0)
 if(align==='right')g.translate(-(s.length-1)*spacing*8-5,0)
 for(let ch of s.toUpperCase()){
  for(let seq of (abc[ch]||'').split(' ')){
   if(seq.length<4)continue
   let pts=Array.from(seq,Number)
   poly(pts,null,c,weight*8,false)
   if(seq.slice(0,2)===seq.slice(-2)&&seq.length===4)oval(pts[0],pts[1],weight*4,weight*4,c)
  }
  g.translate(spacing*8,0)
 }
 pop()
}
function chip(s,x,y,w,h=28,c='#134556',stroke='#487782',fg=SNOW,lh=12){
 rect(x,y,w,h,c,6,stroke,1.2);label(s,x+w/2,y+(h-lh)/2,lh,fg,.95,.14,'center')
}
function fish(x,y,s,r,c){
 push(x,y,r,s)
 pathfill('M-11 0 Q0 -7 12 0 Q2 7 -11 0 L-17 4 L-16 -4Z',c);pop()
}
function reef(x,y,s,ang,layer){
 push(x,y,ang,s)
 let a=layer===0?['#124556','#154c59','#15515e','#195663']:layer===1?['#05273b','#072637','#123b50','#23717a']:['#05192c','#042235','#13404d','#306569']
 const L=10+Math.floor(rnd(0,6)),pts=[]
 for(let i=0;i<L;i++){let an=i*TAU/L,z=rnd(39,66);pts.push([Math.cos(an)*z,Math.sin(an)*z*.74])}
 poly(pts.flat(),a[0])
 for(let i=0;i<L;i++){
  let [x,y]=pts[i],[X,Y]=pts[(i+1)%L]
  poly([x,y,X,Y,X*.62+5,Y*.64+3,x*.62+5,y*.64+3],y<-20?a[3]:x>18?a[1]:a[2])
 }
 poly(pts.map(([x,y])=>[x*.66+5,y*.64+3]).flat(),a[1])
 if(layer>0){
  for(let i=0;i<24;i++){let X=rnd(-31,31),Y=rnd(-22,19),R=rnd(.6,3.3);oval(X,Y,R,R*.76,a[0],a[2],.6)}
  for(let i=0;i<5;i++){let a1=rnd(0,TAU),rr=rnd(18,40),x=Math.cos(a1)*rr,y=Math.sin(a1)*rr*.6,r=rnd(1,2);oval(x,y,r*2,r*1.5,'#123849');oval(x-1,y-1,r*.9,r*.55,'#40b7aa')}
 }
 pop()
}
function frond(x,y,s,a,bright=false){
 push(x,y,a,s)
 let curl=rnd(-.34,.34),lastX=0
 for(let i=0;i<11;i++){
  let t=i/10,cx=Math.sin(t*5)*5+curl*i*i,cy=-i*10
  if(i)line(lastX,cy+10,cx,cy,bright?'#148586':'#063e51',2.7)
  lastX=cx
  for(let side of [-1,1]){
   push(cx,cy,rnd(-.12,.12)+curl*t*1.5,side*(1-.53*t),1-.53*t)
   let color=bright?grad(0,0,20,-15,'#086575','#24bcad'):grad(0,0,21,-15,'#042838','#0e6370')
   pathfill('M0 0 Q10 0 19 -16 Q20 -19 24 -17 Q16 -7 14 -3 Q6 3 0 2Z',color)
   pop()
  }
 }
 pop()
}
function coral(x,y,a,s,c){
 push(x,y,a,s)
 function fork(n,L,w){
  pathfill('M0 0 Q-4 '+(-L*.55)+' 0 '+(-L),null,c,w)
  if(n===0){oval(0,-L,w*.75,w*.75,'#ffc887');return}
  for(let k of [-1,1]){
   push(0,-L*rnd(.58,1),k*rnd(.24,.81));fork(n-1,L*rnd(.65,.84),w*.7);pop()
  }
 }
 fork(4,18,4.8);pop()
}
function sea(title=false){
 rect(0,0,1280,720,grad(240,0,780,720,'#103b55','#0c5065','#082d4b','#041b34'))
 mist(696,294,730,463,'#0e9c9a',.47)
 mist(992,60,560,389,'#18c6b1',.27)
 for(let i=0;i<290;i++){
  let x=rnd(-30,1340),y=rnd(-30,730),s=rnd(19,146)
  push(x,y,rnd(-.75,-.2));tint(rnd(.011,.065))
  oval(0,0,s,s*rnd(.17,.55),pick(['#001432','#19b3ab','#00152c']));pop()
 }
 // Survey contours and the wake of the current.
 for(let i=0;i<16;i++){
  let pts=[]
  for(let j=-80;j<1390;j+=5){let y=410+Math.sin(j*.006+i*.13)*146+Math.sin(j*.013)*34+i*13
   pts.push(j,y)}
  poly(pts,null,i%4===0?'#61e7d91c':'#5edec70d',1,false)
 }
 for(let x=48;x<1280;x+=74)for(let y=62;y<680;y+=74){
  line(x-2,y,x+2,y,'#76f5df37',.85);line(x,y-2,x,y+2,'#76f5df37',.85)
 }
 for(let i=0;i<80;i++){let x=rnd(0,1280),y=pick([rnd(0,75),rnd(663,735)])
  reef(x,y,rnd(.55,2.2),rnd(-.6,.6),0)}
 for(let i=0;i<37;i++)reef(pick([rnd(-55,6),rnd(1275,1340)]),rnd(0,750),rnd(.45,1.6),rnd(-.6,.6),0)
 for(let i=0;i<9;i++){
  let x=rnd(20,1650)
  poly([x,-1,x+rnd(18,130),-1,x-370,654,x-620,654],grad(0,0,0,654,'#7ae7d113','#79f1c900'))
 }
 for(let i=0;i<1400;i++){
  let x=rnd(0,1280),y=rnd(0,720),a=rnd(.08,.44)
  push(x,y);tint(a);oval(0,0,rnd(.2,1.8),rnd(.3,1),pick(['#0e3952','#73ddc7','#c5ffdc']));pop()
 }
 for(let center of [[248,198],[968,561],[1014,208],[314,533]]){
   let [x,y]=center,a=rnd(0,TAU)
   for(let i=0;i<7;i++)fish(x+rnd(-60,60),y+rnd(-26,26),rnd(.32,.86),a+rnd(-.3,.3),'#042b4260')
 }
 for(let side of [0,1,2,3]){
  let long=side%2?720:1280
  push([0,1280,1280,0][side],[0,0,720,720][side],side*PI/2)
  for(let x=-14;x<long+20;x+=rnd(34,82)){
   let k=side%2?.64:1
   let v=k*(.75+.24*Math.cos(x*.019)+.18*Math.sin(x*.025))
   reef(x,-12,v*1.28,rnd(-.65,.6),1)
   if(random()<.79)frond(x,-8,v*rnd(.28,.66),PI+rnd(-.9,.9),random()<.73)
   if(random()<.29)coral(x,1,PI+rnd(-.9,.9),v*rnd(.4,.86),pick(['#cf6656','#e7944a','#29aa9e']))
   reef(x+18,-14,v*.75,rnd(-.4,.5),2)
  }
  pop()
 }
 for(let i=0;i<16;i++){
  let x=pick([rnd(-2,115),rnd(1165,1282)])
  frond(x,733,rnd(.8,2.24),rnd(-.63,.63),random()<.56)
  if(i%2)coral(x,702,rnd(-.44,.44),rnd(1.1,2.7),pick(['#bf534f','#ec884d','#197475']))
 }
 for(let i=0;i<52;i++){
  let x=rnd(0,1280),y=rnd(0,720),r=rnd(1.2,4.5)
  oval(x,y,r,r,null,'#b7ffff3e',.82);arc(x,y,r*.76,3.43,4.9,'#b7ffff61',.76)
 }
 if(!title){
  for(let r of [90,155,235]){
   arc(640,365,r,0,TAU,'#71ecdc19',1)
   for(let i=0;i<32;i++){push(640,365,i*PI/16);line(r-3,0,r+3,0,'#95ffdd28',.75);pop()}
  }
  for(let a of [0,PI/2,PI,-PI/2]){
   push(640,365,a)
   for(let j of [-1,1]){line(30*j,0,64*j,0,'#89ffe817',.9);line(105*j,0,141*j,0,'#89ffe80d',.8)}
   pop()
  }
  rect(26,73,1228,584,null,30,'#77d5ce48',1.1)
 }
}

function brass(x,y,r){
 oval(x,y,r,r,'#854630',INK,r*.15);oval(x-.3*r,y-.3*r,.62*r,.62*r,'#ffe19a')
}
function glass(x,y,w,h){
 oval(x,y,w+4,h+4,'#123e53',INK,2)
 oval(x,y,w,h,grad(x-6,y-h,x+7,y+h,'#7dfbeb','#16bbc7','#0e7198','#0a294e'),'#90e5df',1.5)
 push(x,y,0,w,h)
 pathfill('M-.87 -.25 Q-.53 -1.2 .56 -.67 Q-.13 -.76 -.65 -.09Z','#c9fff4')
 pathfill('M-.3 -.37 L0 -.63 L.16 -.55 L-.12 -.25Z','#dbffff74')
 pathfill('M-.93 .15 Q-.55 .72 .36 .55 L.65 .4 Q.36 .86 -.27 .86 Q-.82 .68 -.93 .15Z','#184366')
 pop()
}
function sub(){
 // Points right. Paired dive planes, counter-rotating wash and articulated cockpit.
 mist(-12,6,114,67,'#041123',.86)
 for(let side of [-1,1]){
  push(0,0,0,1,side)
  poly([-60,8,-80,67,-60,71,-21,54,2,34,28,21],grad(-47,24,-41,69,'#187079','#103745','#18465d'),INK,4)
  poly([-63,30,-79,65,-60,68,-36,55,-49,49],grad(-58,35,-73,64,'#ffe28b','#f77727'),INK,2)
  line(-55,44,-67,58,'#ffe898',2)
  rect(-52,21,76,30,'#103548',13,INK,4)
  rect(-67,29,60,11,'#72d6ce',4,INK,2)
  rect(-66,26,10,18,'#315669',4,INK,2)
  rect(-59,24,11,22,'#134150',3,INK,3)
  rect(-46,25,73,21,grad(0,25,0,46,'#feffe0','#cee6d6','#48778a'),9,INK,3.5)
  rect(-14,25,31,21,grad(0,25,0,46,'#ffe178','#fc9b21','#eb5521'),6,INK,2)
  for(let i=0;i<4;i++)line(-38+i*5,31,-36+i*5,39,'#235369',2)
  line(-63,31,-63,38,'#67fff5',3)
  rect(0,35,45,10,'#0e404e',4,INK,2)
  rect(26,32,16,16,'#265668',3,INK,2)
  rect(39,33,10,14,'#2b4a5e',2,INK,2.5)
  line(48,35,48,45,'#ffe2a0',2.5)
  pop()
 }
 rect(-75,-20,72,40,'#186277',11,INK,4)
 for(let i=0;i<4;i++)rect(-64+6*i,-15,3.7,30,'#09324f',1)
 let hull='M-50 -23 C-13 -35 45 -38 69 -17 Q88 0 69 17 C45 38 -13 35 -50 23 Q-67 1 -50 -23Z'
 pathfill(hull,grad(0,-34,0,35,'#ffebb4','#ffb021','#f96b26','#b74121'),INK,4.3)
 pathfill('M-32 -24 Q20 -37 45 -22 Q24 -20 16 -19 Q-32 -23 -43 -5 Q-44 -14 -32 -24','#ffed9e')
 pathfill('M-20 -27 Q-33 0 -20 27 L-6 30 Q-16 0 -6 -30Z','#fdf3cc',INK,1.8)
 for(let i=-1;i<=1;i++)rect(-47,-4+i*9,16,5,INK,2)
 oval(-6,0,9,10,'#174961',INK,2.5)
 oval(-6,0,5,5,GOLD,INK,1.75)
 glass(29,0,27,21)
 for(let s of [-1,1]){brass(-39,18*s,2.5);brass(48,22*s,2.1);brass(4,23*s,2.4)}
 rect(62,-13,19,26,'#235974',8,INK,3)
 oval(76,0,5.5,10,'#fff3be',INK,2);mist(83,0,22,20,'#fff6a1',.74);oval(79,0,2.6,7,'#ffffec')
 line(-53,10,-86,12,INK,3);line(-86,12,-86,23,INK,3);oval(-86,24,4,4,'#fd9363',INK,1.5)
}
function wash(){
 for(let s of [-1,1]){
  push(0,0,0,1,s)
  mist(-66,34,50,26,CY,.62)
  pathfill('M-67 29 L-118 35 L-68 41Z',grad(-66,33,-118,34,'#cfffff','#b6fffe00'))
  for(let i=0;i<8;i++)oval(rnd(-116,-68),rnd(24,46),rnd(1,2.7),rnd(1,2.7),null,'#b7ffebc0',1)
  pop()
 }
}
function ray(type=0){
 let [a,b,c,f]=type===0?['#fff5b1','#ff8666','#d83856','#831948']:type===1?['#ffe6fb','#da88ff','#87337e','#522457']:['#ffee94','#ffc744','#ff643d','#ad264b']
 mist(-4,4,101,81,c,.27)
 for(let s of [-1,1]){
  push(0,0,0,1,s)
  let wing=type===0?'M-53 8 Q-32 29 -59 77 Q0 76 45 16 L29 3Z':type===1?'M-34 12 Q-62 12 -74 64 L-22 53 L-42 92 Q9 92 52 9Z':'M-28 17 Q-19 52 -65 55 L-21 75 L17 61 L53 6Z'
  pathfill(wing,grad(-10,2,-33,90,c,f,INK),INK,4)
  pathfill(type===0?'M-41 27 L-49 68 Q-20 59 22 30Z':'M-25 60 L-5 51 L32 18 L-2 31Z',b)
  pathfill('M-30 23 Q-4 47 27 15 Q5 40 -18 48Z',a)
  pathfill('M-3 22 Q-59 23 -95 9 Q-70 12 -47 2Z',f,INK,2)
  pop()
 }
 pathfill('M-73 -2 Q-3 -52 51 -19 Q91 0 51 19 Q-3 52 -73 -2Z',grad(0,-29,0,30,a,b,c,f),INK,4)
 for(let i=0;i<3;i++)poly([-40+i*12,-2,-23+i*11,-12,-24+i*11,-2,-23+i*11,12],f)
 pathfill('M-1 -22 Q42 -18 59 -3 Q28 1 -1 17 Q15 2 -1 -22Z',INK)
 oval(25,-2,12,11,c);oval(28,-2,7,8,'#fff5ad');mist(26,-2,28,28,a,.5)
 for(let i=0;i<2;i++)brass(45-i*9,12+i*5,2.5)
 if(type===2){
  for(let s of [-1,1]){push(0,0,0,1,s);pathfill('M-36 21 Q4 38 30 20 L54 12 Q38 37 11 44Z',grad(0,18,0,42,'#fbdf9a','#bf544a'),INK,2.8);pop()}
 }
}
function beacon(){
 mist(0,0,124,124,'#2dfcca',.55)
 oval(0,6,77,77,'#042237',INK,3)
 for(let i=0;i<12;i++){
  push(0,0,i*PI/6);arc(0,0,67,-.21,.21,i%3?'#416d72':'#ffc74f',8)
  if(i%3===0){rect(64,-8,19,16,'#25657a',4,INK,3);brass(73,0,4)}
  pop()
 }
 oval(0,0,57,57,grad(0,-60,0,58,'#668586','#1d4b59'),INK,4);oval(0,0,43,43,INK,'#d49748',3)
 for(let i=0;i<6;i++){push(0,0,i*PI/3);arc(0,0,34,-.41,.41,'#53edc1',3);pop()}
 mist(0,0,59,59,'#00e69c',.88)
 poly([-20,0,0,-31,20,0,0,31],'#9effed','#c4ffff',2)
 poly([-20,0,0,31,0,6],'#2caba7');poly([0,6,0,-31,20,0],'#63ecdf')
 spark(0,-3,17,'#fffde4')
}
function heading(){
 const glyph={
  K:'M0 0H24V36L49 0H76L42 47L76 100H46L24 62V100H0Z',
  E:'M0 0H63V20H24V39H56V59H24V80H65V100H0Z',
  L:'M0 0H24V78H61V100H0Z',
  P:'M0 0H53L68 15V50L53 65H24V100H0Z M24 20V46H41L45 42V24L41 20Z',
  W:'M0 0H24L30 62L41 8H60L72 62L79 0H101L85 100H59L50 54L41 100H16Z',
  A:'M0 100L23 0H55L79 100H54L50 80H28L24 100Z M31 60H46L39 23Z'
 }
 for(let [off,col] of [[9,'#041c2b'],[4,'#1d7b82'],[0,grad(0,0,0,100,'#ffffe9','#caeee3')]]){
  push(-off*.25,off)
  for(let c of 'KELPWAKE'){
   let p=new Path2D(glyph[c]);g.fillStyle=col;g.fill(p,'evenodd')
   g.translate(({K:81,E:71,L:67,P:75,W:107,A:85})[c],0)
  }
  pop()
 }
}
function cover(){
 sea(true)
 mist(978,276,504,431,'#5ff0db',.53)
 for(let i=0;i<11;i++){
  let x=rnd(704,1370)
  poly([x,0,x+rnd(4,53),0,x-210,590,x-498,590],grad(0,0,0,520,'#eaffca29','#b2ffd500'))
 }
 for(let i=0;i<21;i++)fish(rnd(797,1193),rnd(86,227),rnd(.18,.98),-.29,'#09384e92')
 for(let [x,y,s,r] of [[967,111,.81,.22],[1152,165,.56,.13],[828,169,.4,.110],[1148,561,.76,-1.96]]){
  push(x,y,r,s);ray(r<0?1:0);pop()
 }
 // The lamp beam drifts through suspended plankton.
 push(920,351,-.34,2.85)
 poly([70,-10,70,10,190,63,192,-62],grad(74,0,197,0,'#fff3b3ca','#f4fead16'))
 for(let j=0;j<30;j++){
  let y=rnd(-48,44)
  pathfill('M-76 '+y+' Q-135 '+(y-rnd(-5,19))+' -190 '+(y-11),null,'#c6ffff55',rnd(.3,1.1))
 }
 wash();sub();pop()
 for(let i=0;i<20;i++){let x=rnd(628,842),y=rnd(396,570),r=rnd(1.2,9);oval(x,y,r,r,null,'#94fff575',1.4);arc(x,y,r*.74,3.42,4.9,'#b7ffff91',1)}
 for(let p of [[703,268,14],[1140,292,11],[972,537,7],[1091,236,8],[799,555,10]])spark(...p,SNOW)
 for(let k=0;k<8;k++)frond(1286-k*10,737,rnd(1,2.3),rnd(-.75,.2),k%3===0)
 coral(1039,727,-.29,2.05,'#e96047');coral(1176,728,.5,3.05,'#e8844a')
 rect(0,0,850,720,grad(0,360,832,317,'#03182aff','#03192cdd','#04152c00'))
 rect(0,550,1280,170,grad(0,544,0,727,'#03213a00','#031625e9'))
 line(72,63,74,63,GOLD,6);line(88,63,164,63,'#76e6d1',1.5)
 label('MIDNIGHT PATROL',183,57,12,'#96e8d7',1.24,.14)
 label('SECTOR 07',1201,57,12,'#ccffed',1.2,.15,'right')
 push(84,181,0,.846,1.055);g.transform(1,0,-.134,1,0,0);heading();pop()
 label('LAST BEACON',75,325,22,GOLD,1.16,.17)
 line(401,334,578,334,'#d0934669',1.6);spark(587,334,7,GOLD)
 label('SAVE THE BEACON.',77,397,15,SNOW,1.04,.145)
 label('MOVE TO CHARGE YOUR GUN.',77,425,15,SNOW,1.04,.145)
 label('SURVIVE THREE WAVES.',77,453,15,SNOW,1.04,.145)
 rect(75,503,291,62,'#06182b',12)
 rect(75,498,291,62,'#ef7936',12)
 rect(75,495,291,59,'#ffc149',12,'#ffeab4',1.4)
 poly([100,514,115,525,100,536],INK)
 label('PRESS ENTER',141,517,16,INK,1,.184)
 chip('V  /  WATCH RUN',397,502,208,46,'#092538','#588f98','#bcf8f4',12)
 rect(0,604,1280,116,grad(0,604,0,718,'#03172900','#031829d0','#03192add'))
 line(75,607,1205,607,'#a4e0de40',1)
 const keys=[['WASD','MOVE'],['ARROWS','AIM / FIRE'],['SPACE','AUTO FIRE'],['SHIFT','PULSE'],['P','PAUSE'],['M','SOUND']]
 let x=74
 for(let [k,v] of keys){
   let w=20+k.length*10;chip(k,x,636,w,29,'#102d40','#67aab0',SNOW,10)
   label(v,x+w+14,645,11,'#bfeae4',1,.14);x+=w+v.length*11+67
 }
}
function hud(){
 rect(0,0,1280,70,grad(0,0,0,70,'#031527ff','#061d30f5'))
 line(0,69,1280,69,'#60bdaa4f',1)
 for(const x of [246,492,693,831])line(x,17,x,52,'#285066',1)
 label('HULL',34,28,13,SNOW);label('BEACON',269,28,13,SNOW)
 label('WAVE',515,28,13,'#a2e9da')
 label('LEFT',713,28,12,'#a2e9da')
 label('SCORE',851,28,13,'#a2e9da')
 for(let k=0;k<5;k++){
  rect(111+22*k,25,17,20,'#214457',3)
  rect(368+20*k,25,15,20,'#214457',3)
 }
 chip('P',1156,23,22,22,'#13374a','#58778e',SNOW,10)
 label('PAUSE',1187,29,10,'#b5cad4',.96,.15)
 rect(0,662,1280,58,'#041a2afb');line(0,662,1280,662,'#53999299',1)
 chip('SHIFT',25,677,78,28,'#16394a','#528ba0',SNOW,11)
 label('PULSE',118,685,12,CY)
 rect(204,701,111,5,'#264459',1)
 line(338,677,338,705,'#285066')
 label('GUN',365,685,12,SNOW)
 for(let i=0;i<6;i++)rect(420+25*i,683,21,16,'#234556',2)
 line(627,677,627,705,'#285066')
 chip('WASD',655,677,65,28,'#113447','#497585',SNOW,11)
 label('CHARGE',735,685,11,'#bcd7d5',.95,.155)
 chip('ARROWS',847,677,89,28,'#113447','#497585',SNOW,11)
 label('AIM / FIRE',950,685,11,'#bcd7d5',.95,.155)
 chip('SPACE',1096,677,71,28,'#113447','#497585',SNOW,11)
 label('AUTO',1183,685,11,'#bcd7d5',.95,.155)
}
function rig(){
 begin(288,124)
 for(let j=0;j<2;j++){
  push(0,62*j)
  let c=j?'#a7c3cf':CY
  rect(4,5,280,51,j?'#113349':'#105451',10,c,2)
  label(j?'CHARGING':'READY',144,19,24,c,1,.175,'center')
  pop()
 }
 out('Coil')
 begin(392,164)
 ;['HULL HIT','BEACON HIT'].forEach((s,j)=>{
  push(0,j*82)
  let c=j?CY:GOLD
  rect(2,3,386,74,'#061d30fb',14,c,3)
  if(j){oval(42,40,22,22,null,c,3);spark(42,40,16,c)}
  else{poly([19,59,42,16,64,59],null,c,3.5);label('!',42,32,17,c,1,.28,'center')}
  label(s,226,28,23,SNOW,.965,.18,'center')
  pop()
 })
 out('Warning')
 begin(200,200)
 oval(100,100,76,76,'#9fffe025','#a8ffeaad',3)
 for(let i=0;i<8;i++){push(100,100,TAU*i/8);arc(0,0,82,-.23,.23,'#beffeb',4.6);pop()}
 out('Shield')
 begin(96,66)
 rect(7,4,82,56,'#112c4bef',24,'#e7fffe',2)
 for(let x of [22,48])poly([x+12,13,x+26,13,x+16,26,x+29,26,x+5,51,x+11,34,x,34],GOLD)
 out('Stun')
}
rig()
function card(title,subTitle,accent){
 rect(0,0,1280,720,'#04182ab6')
 rect(339,193,602,331,'#041926a0',19)
 rect(339,186,602,331,'#082a40',19,'#78cfc9',2)
 rect(340,187,600,327,grad(640,186,640,516,'#123f53','#061a30'),18)
 for(let s of [-1,1]){line(640+s*90,254,640+s*224,254,'#699d9e91',1);spark(640+s*70,254,6,accent)}
 push(640,239,0,.34);beacon();pop()
 label(title,640,298,31,accent,.94,.177,'center')
 label(subTitle,640,361,12,SNOW,.97,.146,'center')
 if(title!=='PAUSED')label('SCORE',563,392,11,accent,1,.15,'center')
 else label('MOVE TO RELOAD   /   M TO MUTE',640,392,11,accent,1,.15,'center')
 chip(title==='PAUSED'?'P  /  RESUME':'ENTER  /  REPLAY',501,422,278,50,accent,accent,INK,13)
}
begin(1280,720);sea();out('Reef')
begin(1280,720);cover();out('Title')
begin(1280,720);hud();out('HUD')
for(let [name,draw] of [['Skiff',sub],['Scout',()=>ray(0)],['Gale',()=>ray(1)],['Armor',()=>ray(2)],['Core',beacon],['Wash',wash]]){
 begin(256,256);push(128,128);draw();pop();out(name)
}
begin(256,256);push(128,128)
for(let i=0;i<16;i++){push(0,0,TAU*i/16);arc(0,0,114,-.14,.14,'#89ffdece',3);arc(0,0,103,-.18,.18,'#79ffc965',1.4);spark(119,0,4,'#c6ffef');pop()}
pop();out('Ping')
begin(144,72);mist(74,36,70,29,'#00ffff',.84);poly([13,36,102,29,130,36,102,43],'#d2fffa');spark(110,36,18,SNOW);out('Bolt')
begin(160,160);mist(80,80,78,78,'#ffae37',.9);push(80,80);for(let i=0;i<14;i++){push(0,0,i*TAU/14);line(0,18,0,rnd(33,75),i%3?'#ffe4ab':'#ff7951',3);pop()}spark(0,0,29,SNOW);pop();out('Burst')
begin(160,160);mist(80,80,78,78,'#ffb248',.95);spark(80,80,33,'#fff4b6');out('Flash')
begin(1280,720);rect(0,0,1280,720,grad(0,0,0,720,'#ff4818b0','#ff663300','#ff461f00','#ff38009f'));out('Damage')
for(let [n,t,s,c] of [['Lost','DIVE LOST','BEACON EXTINGUISHED',GOLD],['HullLost','DIVE LOST','YOUR HULL WAS BREACHED',GOLD],['Won','LIGHT RESTORED','ALL THREE WAVES CLEARED',CY],['Pause','PAUSED','THE CURRENT CAN WAIT',SNOW]]){
 begin(1280,720);card(t,s,c);out(n)
}
for(let i=1;i<=3;i++){
 begin(280,64);label('0'+i+' / 03',140,17,30,GOLD,1,.167,'center');out('Wave'+i)
}
begin(400,52)
for(let i=0;i<10;i++)label(String(i),i*40+20,9,34,SNOW,1,.187,'center')
out('Digits')
begin(100,100);mist(50,50,49,49,'#5edccc',.66);oval(50,50,13,13,null,'#b9fcff',3);arc(50,50,9,3.8,5.3,'#eeffff',3);out('Bubble')
begin(256,256);for(let i=0;i<4;i++){push(128,128,i*PI/2);pathfill('M65 -21L72 0L65 21',null,'#ffe686',4);pop()}out('Lock')
begin(1280,720);label('CHART ROOM',640,319,27,SNOW,1.07,.18,'center');label('STARTER    /    MAKE THE SKIFF MOVE',640,393,12,GOLD,1,.15,'center');out('Starter')
for(let [id,title,ink] of [['Charge','MOVE TO CHARGE',GOLD],['Clear','WAVE CLEARED',CY],['Incoming','RAYS INBOUND',GOLD],['Safe','BEACON SECURED',CY]]){
 begin(564,86);rect(1,1,562,84,'#04172ce6',20,ink,2);spark(45,43,10,ink);spark(519,43,10,ink);label(title,282,31,24,ink,1.12,.17,'center');out(id)
}
begin(128,52);rect(2,2,124,48,'#0b2739fb',12,'#f0ad53',2);label('MUTED',64,18,15,GOLD,1.1,.15,'center');out('Muted')
begin(492,64);chip('DEMO   /   ENTER TO PLAY',1,1,490,62,'#082336ef','#79e4e8','#baf4f9',16);out('Demo')
console.log('Generated',fs.readdirSync(dir).filter(n=>n.endsWith('.png')).length,'original textures')
