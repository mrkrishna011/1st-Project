function buildWorld(){
const T=THREE, PI=Math.PI, tau=2*PI, V=(...a)=>new T.Vector3(...a)
let seed=1789
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.035,95)
scene.fog=new T.FogExp2(0xc5ae72,.019)
const group=(p,x=0,y=0,z=0)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
const train=group(scene),world=group(scene),cabin=group(train),feast=group(cabin,0,1.77,-15.7)
const paint=(w,h,draw)=>{
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const env=paint(512,256,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h)
 ;['#353927','#ffefce','#87a4af','#313a2d','#131916','#322917'].forEach((v,i)=>g.addColorStop(i/5,v))
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<140;i++){c.fillStyle=rand()>.18?'#071c16aa':'#fff7cc';c.fillRect(rand()*w,50+rand()*60,rand()*14,50+rand()*50)}
})
env.mapping=T.EquirectangularReflectionMapping;scene.environment=env
function grain(wood){
 const t=paint(512,512,(c,w,h)=>{
 c.fillStyle=wood?'#ab7042':'#d6d1c6';c.fillRect(0,0,w,h)
 for(let i=0;i<20000;i++){
  c.fillStyle=rand()>.5?'#260e0345':'#fff4ca36'
  c.fillRect(rand()*w,rand()*h,wood?rand()*130:rand()*5,rand()*2)
 }
 })
 t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
const aged=grain(false),oak=grain(true)
const material=(color,metalness=0,roughness=.74,map=null)=>new T.MeshStandardMaterial({color,metalness,roughness,map})
const flat=(color,map)=>new T.MeshBasicMaterial({color,map:map||null})
const brass=material(0xf6b652,.72,.27),bright=material(0xffde8a,.5,.24),blue=material(0x1259a7,.46,.26,aged),navy=material(0x062b51,.44,.31),black=material(0x161d20,.65,.4),iron=material(0x474840,.68,.3,aged),red=material(0xa72b19,.28,.41),wood=material(0x965934,.06,.45,oak),trim=material(0xeab675,.16,.39,oak),leather=material(0x155544,.08,.34,aged),green=material(0x446d26),leaf=material(0x789834),amber=flat(0xffc16a),lamp=flat(0xfff5c5)
const sphere=new T.SphereGeometry(1,24,15),tiny=new T.IcosahedronGeometry(1,0),cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,32),ring=new T.TorusGeometry(1,.035,8,48)
const object=new T.Object3D(),batches=new Map()
function mesh(p,geo,m,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
 const k=p.id+'-'+geo.id+'-'+m.id
 if(!batches.has(k))batches.set(k,{p,geo,m,matrices:[]})
 object.position.set(x,y,z);object.rotation.set(rx,ry,rz);object.scale.set(w,h,d);object.updateMatrix()
 batches.get(k).matrices.push(object.matrix.clone())
}
const box=(p,m,...a)=>mesh(p,cube,m,...a),ball=(p,m,...a)=>mesh(p,sphere,m,...a),dot=(p,m,...a)=>mesh(p,tiny,m,...a)
const cyl=(p,m,x,y,z,r,h,axis=0)=>mesh(p,cylinder,m,x,y,z,r,h,r,axis===1?PI/2:0,0,axis===2?PI/2:0)
const rim=(p,m,x,y,z,r,side=false)=>mesh(p,ring,m,x,y,z,r,r,r,0,side?PI/2:0)
function flush(){
 for(const {p,geo,m,matrices} of batches.values()){
  const inst=new T.InstancedMesh(geo,m,matrices.length)
  matrices.forEach((mat,i)=>inst.setMatrixAt(i,mat))
  inst.castShadow=inst.receiveShadow=!m.isMeshBasicMaterial&&geo!==tiny
  p.add(inst)
 }
 batches.clear()
}
function sign(p,text,x,y,z,w,h,bg='#092a2d'){
 const t=paint(768,192,(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=c.fillStyle='#ffd48a';c.lineWidth=8;c.strokeRect(6,6,W-12,H-12)
 c.font='bold '+Math.min(142,1080/text.length)+'px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(text,W/2,H*.52,W-38)
 })
 box(p,flat(0xffffff,t),x,y,z,w,h,.04)
}
const haloTex=paint(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 ;['#fff','#ffdf9a9c','#ffae4c42','#ffb33012','#ffa23200'].forEach((v,i)=>g.addColorStop([0,.12,.32,.58,1][i],v))
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
function sprite(p,mat,x,y,z,w,h=w){
 const s=new T.Sprite(mat);s.position.set(x,y,z);s.scale.set(w,h,1);p.add(s);return s
}
const glowMat=new T.SpriteMaterial({map:haloTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
const glow=(p,...a)=>sprite(p,glowMat,...a)
const steamTex=paint(256,256,c=>{
 for(let i=0;i<90;i++){
  const a=rand()*tau,r=rand()*79,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r
  const g=c.createRadialGradient(x,y,0,x,y,45)
  g.addColorStop(0,'#ffffff39');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(x-45,y-45,90,90)
 }
})
const clouds=[]
function vapor(p,x,y,z,size,n){
 for(let i=0;i<n;i++){
 const mat=new T.SpriteMaterial({map:steamTex,opacity:.2,transparent:true,depthWrite:false,color:0xfff3db})
 const s=sprite(p,mat,x,y,z,size)
 clouds.push({s,x,y,z,size,phase:i/n})
 }
}
// Rails, joint plates and sleepers
for(let i=-8;i<58;i++){
 box(world,wood,0,-.15,-i*.76,3.25,.19,.31)
 for(const side of [-1,1])box(world,iron,side*.84,-.035,-i*.76,.34,.08,.27)
}
for(const side of [-1,1]){
 box(world,iron,side*.84,.04,-19,.095,.14,52)
 box(world,bright,side*.84,.1,-19,.119,.026,52)
}
const ballast=[0x312921,0x524b3b,0x2e3027,0x746858].map(c=>material(c))
for(let i=0;i<2900;i++)dot(world,ballast[i%4],(rand()-.5)*4,-.24,rand()*16-10,.035+rand()*.15,.08+rand()*.09,.13,rand(),rand(),rand())
box(world,black,0,-.31,-15,3.8,.13,48)
// Boiler and cast-iron smokebox
box(train,black,0,1.15,-4.6,2.55,.48,9)
cyl(train,blue,0,2.49,-3.56,1.06,5.65,1)
cyl(train,navy,0,2.49,-.63,1.09,1.3,1)
for(let z=-5.9;z<0;z+=.83)cyl(train,brass,0,2.49,z,1.102,.064,1)
for(let [m,r,z] of [[brass,1.11,.04],[black,1.055,.1],[navy,.95,.15],[black,.84,.19]])cyl(train,m,0,2.49,z,r,.11,1)
rim(train,bright,0,2.49,.24,.91)
for(let i=0;i<32;i++)dot(train,brass,Math.sin(i*PI/16),2.49+Math.cos(i*PI/16),.191,.035,.035,.04)
cyl(train,brass,0,2.38,.29,.41,.16,1)
cyl(train,navy,0,2.38,.38,.36,.05,1)
sign(train,'JTM',0,2.38,.42,.63,.25)
for(const y of [1.73,2.05,2.76])box(train,iron,-.63,y,.26,.33,.065,.1)
for(let [y,r,h,m] of [[3.48,.44,.28,black],[3.69,.35,.34,navy],[3.95,.39,.32,black],[4.13,.48,.12,brass],[4.23,.49,.1,black]])cyl(train,m,0,y,-.87,r,h)
for(let z of [-2.7,-4.55]){
 cyl(train,brass,0,3.56,z,.4,.56);ball(train,brass,0,3.84,z,.396,.26,.396)
 cyl(train,navy,0,3.52,z,.47,.1)
}
function headlight(x,y,z,r){
 cyl(train,black,x,y,z,r*1.35,.45,1);cyl(train,brass,x,y,z+.23,r*1.18,.12,1)
 cyl(train,lamp,x,y,z+.303,r,.04,1);glow(train,x,y,z+.41,r*11)
}
headlight(0,3.46,.36,.265)
box(train,red,0,1.04,.29,3,.36,.37)
box(train,brass,0,1.24,.29,3.04,.05,.4)
for(let i=-6;i<=6;i++){
 box(train,black,i*.19,.61,.65,.087,.9,.1,-.64)
 dot(train,brass,i*.19,1.02,.49,.034,.034,.03)
}
box(train,iron,0,.27,.93,2.62,.12,.12)
const axles=[]
for(const s of [-1,1]){
 const x=s*1.14
 headlight(x,1.53,.21,.134)
 cyl(train,black,x,.98,.63,.18,.4,1);cyl(train,iron,x,.98,.84,.22,.09,1)
 box(train,blue,x,1.42,-4.23,.57,.18,8.33)
 for(let y of [1.69,2.62])cyl(train,brass,x,y,-3.2,.044,6.16,1)
 for(let z=-.36;z>-6;z-=.71)cyl(train,iron,x,2.52,z,.037,.24)
 for(let z of [-.75,-2.34,-4,-5.66,-7.7,-9.6,-17,-24,-28]){
  const r=z===-.75?.45:z< -8?.54:.716
  cyl(train,black,s*.96,r+.11,z,r,.37,2)
  cyl(train,iron,s*1.16,r+.11,z,r*.92,.08,2)
  cyl(train,navy,s*1.21,r+.11,z,r*.82,.08,2)
  rim(train,brass,s*1.26,r+.11,z,r*.76,true)
  const axle=group(train,s*1.27,r+.11,z)
  axles.push({axle,r})
  for(let i=0;i<10;i++)box(axle,iron,0,0,0,.075,.067,r*1.5,PI*i/10)
  cyl(train,brass,s*1.33,r+.11,z,.16,.135,2)
 }
 box(train,iron,s*1.4,.7,-4,.11,.135,5)
 for(let z of [-2.34,-4,-5.66])cyl(train,red,s*1.49,.7,z,.11,.08,2)
}
box(train,blue,0,2.48,-7.35,2.95,2.45,2.62)
box(train,navy,0,3.92,-7.35,3.5,.29,3.45)
box(train,brass,0,3.77,-7.35,3.52,.063,3.46)
for(let s of [-1,1]){
 box(train,brass,s*1.49,2.96,-7.35,.04,1.19,1.76)
 box(train,amber,s*1.52,2.96,-7.35,.04,1.035,1.58)
 box(train,black,s*1.55,2.96,-7.35,.04,1.12,.069)
 box(train,amber,s*.87,3.12,-6,.78,.85,.045)
}
vapor(train,0,4.28,-.85,2.25,14)
vapor(train,1.25,.5,-1.25,1.55,10)
vapor(train,-1.2,.51,-.65,1.6,9)
vapor(world,2,.17,-7,5.4,8)
// Interior construction
const foliage=group(scene),snake=group(cabin,1,2.6,-21),birds=group(scene)
const cream=material(0xedd9a9),velvet=material(0x19395c,.08,.65,aged)
// Folded, tapered leaves. The central ridge catches the hanging lights.
const blade=new T.BufferGeometry(),vertices=[]
for(let k=0;k<8;k++){
 const segment=(i,s)=>{
  const u=i/8
  return [s*Math.pow(Math.sin(PI*u),.68),.48*Math.sin(u*PI)-u*u*.35-.16*Math.abs(s),u]
 }
 for(let side of [-1,1]){
  const a=segment(k,0),b=segment(k,side),c=segment(k+1,0),d=segment(k+1,side)
  vertices.push(...a,...b,...c,...c,...b,...d)
 }
}
blade.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
blade.computeVertexNormals()
const fronds=[0x385b19,0x496a1d,0x729839,0x153f25].map(c=>{
 const m=material(c,.08,.54,aged);m.side=T.DoubleSide;return m
})
const breeze=group(world)
function fern(parent,x,y,z,length,count){
 for(let i=0;i<count;i++){
  const a=i*2.4
  mesh(parent,blade,fronds[i%4],x,y,z,length*(.055+rand()*.075),length*.65,length*(.53+rand()*.56),-rand()*.88,a,rand()-.5)
 }
}
for(let i=0;i<40;i++)fern(breeze,(i%2?1:-1)*(1.95+rand()*.71),-.19,rand()*11-6,.33+.55*rand(),16)
for(let i=0;i<10;i++){
 fern(cabin,1.51,1.4,-19-i,.65,12)
 fern(cabin,-.94,1.29,-19-i,.34,9)
}
const trunk=material(0x3c2917,0,.95,oak)
const point=(p,x,y,z,intensity,range)=>{
 const l=new T.PointLight(0xffb569,intensity,range);l.position.set(x,y,z);p.add(l);return l
}
box(cabin,navy,0,1.03,-19.1,3.64,.44,20.9)
for(let i=-7;i<=7;i++)box(cabin,i%3?wood:trim,i*.24,1.252,-19.1,.237,.05,20.85)
box(cabin,navy,0,4.5,-19,3.86,.22,21)
box(cabin,trim,0,4.36,-19,3.65,.08,20.92)
box(cabin,wood,0,2.8,-8.62,3.6,3.1,.1)
const bulbs=[]
function lantern(p,x,y,z){
 cyl(p,black,x,y+.28,z,.019,.6)
 cyl(p,brass,x,y,z,.193,.065)
 cyl(p,brass,x,y-.37,z,.16,.042)
 ball(p,lamp,x,y-.18,z,.132,.192,.132)
 for(let k=0;k<5;k++)cyl(p,brass,x+.144*Math.sin(k*tau/5),y-.17,z+.144*Math.cos(k*tau/5),.013,.35)
 bulbs.push(glow(p,x,y-.17,z,1.6))
}
function vine(p,x,y,z,len){
 cyl(p,green,x,y-len/2,z,.008,len)
 for(let i=0;i<len*16;i++){
  const side=i%2?-1:1
  dot(p,i%3?green:leaf,x+.07*side,y-i/16,z+.055*Math.sin(i),.061,.124,.025,rand()-.5,rand()-.5,side*.95)
 }
}
for(const side of [-1,1]){
 const x=side*1.8
 for(const yy of [4.28,4.06,1.39])box(cabin,brass,x,yy,-19.1,.25,.044,20.8)
 box(cabin,blue,x,4.14,-19.1,.19,.51,20.8)
 box(cabin,wood,x*.935,4.13,-19.1,.12,.43,20.8)
 box(cabin,brass,x*.919,3.91,-19.1,.145,.049,20.81)
 for(let i=0;i<10;i++){
  const z=-9.65-2.08*i
  const door=side===1&&i===0
  if(!door){
    box(cabin,blue,x,1.79,z,.18,1.1,2.08)
    box(cabin,wood,x*.94,1.79,z,.088,1.07,2.07)
    box(cabin,brass,x*.937,2.28,z,.25,.052,2.08)
    box(cabin,trim,x*.935,2.225,z,.3,.077,2.08)
    box(cabin,brass,x*1.057,2.09,z,.04,.055,2.08)
    box(cabin,cream,x*1.057,2.25,z,.04,.15,2.08)
    box(cabin,brass,x*.968,3.45,z,.035,.03,1.99)
  }
  box(cabin,blue,x,3.06,z-.94,.23,1.73,.24)
  box(cabin,trim,x*.936,2.79,z-.94,.16,2.97,.29)
  for(let a of [-1,1])box(cabin,brass,x*.887,3.09,z-.94+a*.118,.02,1.74,.031)
  if(i>0){
   for(let j=0;j<4;j++)cyl(cabin,velvet,x*.896,3.08,z-.82+j*.06,.058,1.6)
   box(cabin,brass,x*.89,2.99,z-.73,.159,.067,.32)
  }
  if(i>4){
   for(let j=0;j<7;j++)vine(cabin,x*.8,4.31,z-.9+j*.27,.3+rand()*.62)
   if(side===-1){
    box(cabin,navy,-1.1,3.02,z,.12,2.37,1.97)
    box(cabin,cream,-1.028,3.09,z,.036,1.01,1.97)
    box(cabin,brass,-.993,3.05,z,.05,.84,1.13)
    box(cabin,velvet,-.96,3.05,z,.05,.75,1.03)
    box(cabin,blue,-1.1,1.69,z,.116,.83,1.97)
   }
  }
 }
 for(const z of [-11.5,-13.5,-16.75,-18.3]){
   box(cabin,leather,side*1.19,1.58,z,.85,.27,1.15)
   box(cabin,wood,side*1.19,1.419,z,.81,.26,1.12)
   const end=z< -15?-1:1
   box(cabin,leather,side*1.19,1.99,z+end*.52,.85,.97,.21)
   cyl(cabin,brass,side*1.19,2.49,z+end*.52,.029,.84,2)
   for(let k=0;k<7;k++)ball(cabin,leather,side*(.83+k*.12),2.054,z+end*.458,.084,.43,.085)
 }
 for(let z of [-12.5,-17.6]){
  box(cabin,trim,side*1.25,1.95,z,.86,.08,.72)
  cyl(cabin,brass,side*1.25,1.6,z,.045,.68)
  cyl(cabin,cream,side*1.25,2,z,.28,.024)
 }
}
for(let i=0;i<10;i++){
 let z=-9.7-i*2.08
 box(cabin,wood,0,4.27,z,3.6,.11,.12)
 box(cabin,brass,0,4.19,z,3.5,.022,.068)
 for(let s of [-1,1]){
  box(cabin,trim,1.46*s,4.05,z,.1,.77,.12,0,0,.87*s)
  box(cabin,brass,s*.65,4.28,z,.05,.05,2.1)
 }
 if(i>4){
 for(let j=0;j<125;j++)mesh(cabin,blade,fronds[j%4],rand()*3.5-1.75,4.25-rand()*.19,z-rand()*2,.106,.2,.36,rand()*.97,rand()*tau,rand())
 }
 lantern(cabin,0,3.98,z)
}
const warm=point(cabin,.35,3.64,-14.92,7,5)
point(cabin,0,3.54,-11.4,4,4.5)
point(cabin,.48,3.69,-21.14,6,5)
point(cabin,0,3.71,-26,4,6)
sign(cabin,'S-1',-.69,3.46,-22.69,.55,.27)
for(let s of [-1,1]){
 box(cabin,wood,s*1.34,2.8,-29.36,.92,3.1,.12)
 box(cabin,brass,s*.89,2.8,-29.36,.06,3.1,.2)
}
box(cabin,trim,0,4,-29.36,1.74,.69,.15)
sign(cabin,'EXIT',0,3.97,-29.25,.74,.26)
// Serpent curls around a timber column at the edge of the aisle.
cyl(cabin,trunk,1.03,2.83,-21,.175,3)
const scales=[0xcb501a,0xe08a29,0x983a14].map(v=>material(v,.17,.46,aged))
for(let i=0;i<90;i++){
 const t=i/89,a=t*PI*3.5
 ball(cabin,scales[Math.floor(i/5)%3],1.03+Math.cos(a)*.27,1.42+2.04*t,-21+Math.sin(a)*.27,.04+.093*t,.05+.08*t,.04+.093*t)
}
snake.position.set(1.03,3.46,-21.27)
for(let i=0;i<=20;i++)ball(snake,scales[Math.floor(i/5)%3],-.036*i,-.00095*i*i,.035*i,.115,.12,.13)
ball(snake,scales[1],-.77,-.4,.8,.19,.134,.28)
ball(snake,cream,-.77,-.476,.82,.17,.059,.246)
for(let s of [-1,1]){
 ball(snake,black,-.77+s*.125,-.36,.953,.038,.04,.036)
 dot(snake,lamp,-.77+s*.12,-.352,.985,.012,.012,.01)
}
// Two layers of moving trees, vines and birds outside the coach.
const layers=[foliage,group(scene)]
for(const [l,grove] of layers.entries()){
 for(let i=0;i<48;i++){
  let s=i%2?1:-1,x=s*(3.8+rand()*3+l*4),z=1-i*.97
  cyl(grove,trunk,x,3.2,z,.088+rand()*.22,9)
  for(let j=0;j<28;j++){
    const a=rand()*tau,d=rand()*1.6
    mesh(grove,blade,fronds[j%4],x+Math.sin(a)*d,j<14?rand()*2.43:4+rand()*3,z+Math.cos(a)*d,.17,.36,.84,rand()-.5,a,rand())
  }
 }
}
const wings=[]
for(let i=0;i<3;i++){
 let b=group(birds,i*1.2,i*.33,-i*.9)
 ball(b,black,0,0,0,.13,.13,.34);ball(b,amber,0,.04,.34,.06,.05,.18)
 for(let s of [-1,1]){
  const wing=group(b);wings.push({wing,s})
  ball(wing,black,.39*s,0,0,.46,.055,.21)
 }
}
// Brass platform lamps and destination board.
const station=group(scene,0,0,-35)
box(station,wood,0,1.19,0,8,.1,13)
for(let j=0;j<5;j++){
 for(let s of [-1,1]){
  const x=s*2.4,z=4-j*2.7
  cyl(station,black,x,2.65,z,.062,2.88)
  cyl(station,brass,x,1.61,z,.112,.73)
  lantern(station,x,4,z)
  fern(station,x,1.26,z,.95,35)
  fern(station,x,1.26,z-1,.77,28)
 }
}
const board=group(station,0,0,-1.26)
sign(board,'DILSUKHNAGAR',0,3,0,3.56,.7)
for(let s of [-1,1])cyl(board,black,s*1.49,2.27,-.06,.048,2.13)
vapor(station,0,1.27,-2.5,3.9,8)
// Platter details
const steel=material(0xcecebb,.88,.21),rice=material(0xeeb965),yoghurt=material(0xfff0da),sauce=material(0x883115,.08,.24),onion=material(0xaf4a66)
cyl(cabin,wood,0,1.68,-15.7,1.2,.12)
cyl(cabin,brass,0,1.635,-15.7,1.21,.041)
cyl(cabin,black,0,1.42,-15.7,.16,.48)
cyl(feast,steel,0,.042,0,.897,.103)
mesh(feast,ring,bright,0,.105,0,.89,.89,.89,PI/2)
ball(feast,rice,0,.085,0,.846,.125,.846)
const basmati=[0xf5d088,0xffe5b6,0xffebb9,0xe9a94e,0xc99149].map(c=>material(c))
for(let i=0;i<6200;i++){
 const a=rand()*tau,r=Math.sqrt(rand())*.833
 dot(feast,basmati[Math.floor(rand()*5)],Math.cos(a)*r,.092+.124*Math.sqrt(1-(r/.849)**2)+rand()*.022,Math.sin(a)*r,.006,.005,.022,rand()-.5,rand()*PI,rand()-.5)
}
const spiceMap=paint(256,256,(c,w,h)=>{
 c.fillStyle='#b1390a';c.fillRect(0,0,w,h)
 for(let i=0;i<7500;i++){
   c.fillStyle=['#260d0788','#fb8e2844','#ffab4533','#39120244'][i%4]
   c.fillRect(rand()*w,rand()*h,rand()*7,rand()*6)
 }
})
const roast=material(0xcbac70,.06,.32,spiceMap)
roast.bumpMap=spiceMap;roast.bumpScale=.004
const meat=new T.SphereGeometry(1,64,38)
const pos=meat.attributes.position
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
 const warp=1+.055*Math.sin(8*x+4*y)*Math.cos(z*10)+.044*Math.sin(z*9+y*7)+.015*Math.cos(x*26+z*17)
 pos.setXYZ(i,x*warp*(1-z*.18),y*warp,z*warp)
}
meat.computeVertexNormals()
const contact=new T.MeshBasicMaterial({map:haloTex,color:0x341302,transparent:true,depthWrite:false,opacity:.93})
const plane=new T.PlaneGeometry()
mesh(feast,plane,contact,0,.238,0,1.64,1.4,1,-PI/2)
const char=material(0x4b1907),bone=material(0xffdfb3)
function chicken(x,z,a){
 const leg=group(feast,x,.293,z);leg.rotation.y=a
 mesh(leg,meat,roast,0,0,0,.177,.139,.218)
 mesh(leg,meat,roast,0,0,.157,.097,.086,.17,-.22)
 mesh(leg,plane,contact,0,-.052,0,.78,.96,1,-PI/2)
 ball(leg,bone,0,.026,.307,.034,.035,.082)
 for(let s of [-1,1])ball(leg,bone,s*.019,.03,.37,.031,.033,.033)
 for(let i=0;i<96;i++){
  const phi=rand()*tau,r=rand()*.91
  dot(leg,i%4?roast:char,.17*r*Math.cos(phi),.134*Math.sqrt(1-r*r),.21*r*Math.sin(phi),.009+rand()*.016,.009,.017,0,rand(),rand())
 }
 for(let j=-1;j<2;j++)ball(leg,char,0,.135-Math.abs(j)*.011,j*.075,.069,.007,.009,0,-.27)
}
chicken(-.135,.14,-1.54);chicken(.19,-.046,1.63);chicken(-.18,-.209,-2.61)
function bowl(x,z,fill){
 cyl(feast,steel,x,.25,z,.138,.13);cyl(feast,fill,x,.312,z,.128,.009)
 mesh(feast,ring,bright,x,.32,z,.135,.135,.135,PI/2)
}
bowl(-.615,-.19,sauce);bowl(.494,.363,yoghurt)
for(let i=0;i<16;i++){
 const a=.25+PI*Math.floor(i/8)+.125*(i%8),x=.628*Math.sin(a),z=.628*Math.cos(a)
 cyl(feast,green,x,.202+i%8*.006,z,.103,.031)
 cyl(feast,cream,x,.22+i%8*.006,z,.091,.006)
}
for(let j=0;j<9;j++)mesh(feast,ring,j%2?onion:yoghurt,.13*Math.sin(j),.273+j*.008,-.49+.046*Math.cos(j),.11,.11,.11,1.43,.16,j)
for(let i=0;i<270;i++){
 const a=rand()*tau,r=rand()*.56
 dot(feast,i%2?green:leaf,Math.sin(a)*r,.248+rand()*.012,Math.cos(a)*r,.013,.006,.024,0,rand()*PI)
}
vapor(feast,-.13,.46,0,.53,12)
vapor(feast,.225,.43,-.15,.46,10)
// Volumetric light integrates a tapered beam through a cone in local space.
function shaft(p,x,y,z,r,h,tilt){
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec3 pos; varying vec3 eye;
    void main(){pos=position;eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 pos; varying vec3 eye;
    void main(){vec3 ray=normalize(pos-eye);float light=0.;
    for(int i=0;i<14;i++){vec3 p=pos+ray*float(i)*.13;float h=.5-p.y;
    float depth=1.-smoothstep(.05,1.,length(p.xz)/max(.05,h));
    light+=depth*smoothstep(0.,.09,h)*(1.-smoothstep(.1,1.,h));}
    gl_FragColor=vec4(1.,.72,.31,.032*light);}`
 })
 const cone=new T.Mesh(new T.ConeGeometry(1,1,32),mat)
 cone.position.set(x,y,z);cone.scale.set(r,h,r);cone.rotation.z=tilt;p.add(cone)
}
shaft(world,2.9,3.68,-4,1.6,10,.78)
for(let z of [-12.7,-16.2,-22.8])shaft(cabin,.71,2.34,z,.8,4.1,.86)
flush()
// Hit-test against the platter in its own rotating frame, without testing thousands of grains.
const ray=new T.Raycaster(),pointer=new T.Vector2()
let startPoint
$('.drag').addEventListener('pointerdown',e=>{startPoint=[e.clientX,e.clientY]})
$('.drag').addEventListener('pointerup',e=>{
 if(!startPoint||Math.hypot(e.clientX-startPoint[0],e.clientY-startPoint[1])>6)return
 pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
 ray.setFromCamera(pointer,camera)
 const hit=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-2.02),V())
 if(!hit)return
 feast.worldToLocal(hit)
 if(Math.hypot(hit.x,hit.z)>.92)return
 album=menu.Mandi
 picture(Math.hypot(hit.x,hit.z)<.46?1:0)
})
const hemi=new T.HemisphereLight(0xfff9ee,0x84694a,1.02)
const sun=new T.DirectionalLight(0xffd793,3.2)
sun.position.set(6,10,-3)
sun.castShadow=true
sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:28})
sun.shadow.bias=-.00045;sun.shadow.normalBias=.018
const fill=new T.DirectionalLight(0xffefd4,1.12)
fill.position.set(-5,5,7)
scene.add(hemi,sun,fill)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const flies=[]
for(let i=0;i<72;i++){
 const x=rand()*16-8,y=rand()*6+.1,z=rand()*14-9
 const s=glow(world,x,y,z,.098+rand()*.098)
 flies.push({s,x,y,z})
}
let phone=false,dpr=1
function resize(){
 phone=innerWidth<=760&&innerHeight>innerWidth
 dpr=Math.min(devicePixelRatio,phone?1.6:1.25,Math.sqrt(2300000/(innerWidth*innerHeight)))
 renderer.setPixelRatio(dpr);renderer.setSize(innerWidth,innerHeight,false)
 camera.aspect=innerWidth/innerHeight
 const scale=phone?Math.min(.86,camera.aspect*1.56):Math.min(.94,camera.aspect*.55)
 board.scale.set(scale,Math.max(.59,scale),1)
 board.position.z=phone?-1.92:-1.26
 board.position.y=phone?3.12-3*board.scale.y:0
 renderer.shadowMap.enabled=!phone
}
resize();addEventListener('resize',resize)
canvas.addEventListener('webglcontextlost',fallback)
const smooth=x=>x*x*(3-2*x)
const blend=(a,b,t)=>a+(b-a)*t
let time=0,last=0,fps=0,frames=0,zoom=0,px=0,py=0
function render(ms){
 if(canvas.hidden)return
 requestAnimationFrame(render)
 if(document.hidden||modal.open){last=ms;return}
 if(ms-last< (phone?30:15))return
 const dt=Math.min(.07,(ms-last)/1000)
 last=ms
 time+=reduced?0:dt
 if(frames===0)fps=ms
 if(++frames===50){
   if(ms-fps>2400&&dpr>.8){dpr*=.8;renderer.setPixelRatio(dpr);renderer.shadowMap.enabled=false}
   frames=0;fps=ms
 }
 const p=state.progress
 train.position.z=reduced?0:-5*Math.pow(Math.max(0,1-time/4),3)*Math.max(0,1-4*p)
 for(const {axle,r} of axles)axle.rotation.x=train.position.z/r
 px+= (state.pan-px)*.045;py+=(state.tilt-py)*.045
 zoom+=(state.zoom-zoom)*.08
 const narrow=innerWidth/innerHeight<1.32
 // time, position, gaze, FOV, horizontal and vertical lens shifts
 const path=[
 [0,4.7,1.96,phone?12:8,0,2.13,0,phone?52:46,phone?0:narrow?.165:.178,phone?-.195:0],
 [.23,5.3,2.25,-3,0,2.36,-6,57,0,0],
 [.49,3.4,2.6,-9.52,0,2.7,-9.68,65,0,0],
 [.68,.4,2.69,-9.6,-.47,2.58,-11,70,0,0],
 [1,0,2.78,-10.12,.05,2.57,-16,phone?79:64,phone?0:.12,phone?-.14:0],
 [1.5,.38,2.63,-12,0,2.06,-15.7,65,0,0],
 [2,.18,3.34,-14.42,0,1.91,-15.7,(phone?97:narrow?73:58)-zoom*4,phone?0:.17,phone?-.19:-.04],
 [2.32,-.39,3.15,-16.48,0,2.1,-19,66,0,0],
 [3,0,2.62,-18.93,0,2.58,-24.8,phone?89:70,phone?0:.09,phone?-.16:0],
 [3.56,0,2.64,-25,0,2.56,-31,69,0,0],
 [4,0,2.28,-31.8,0,2.27,-38,60,phone?0:.215,phone?-.11:0]]
 const idx=Math.max(1,path.findIndex(k=>k[0]>=p)),a=path[idx-1],b=path[idx],f=(p-a[0])/(b[0]-a[0])
 const [,x,y,z,tx,ty,tz,fov,h,v]=a.map((q,i)=>blend(q,b[i],blend(f,smooth(f),.45)))
 camera.position.set(x+px*.15,y+py*.07,z)
 camera.lookAt(tx,ty,tz)
 camera.fov=fov;camera.updateProjectionMatrix()
 camera.projectionMatrix.elements[8]=-2*h
 camera.projectionMatrix.elements[9]=2*v
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 state.speed*=Math.exp(-dt*2.4)
 if(drag===null)state.angle+=state.speed*dt
 feast.rotation.y=state.angle
 for(const {s,x,y,z,size,phase} of clouds){
 const k=(time*(size<1?.51:.31)+phase)%1
 s.position.set(x+.12*Math.sin(k*8+phase*2),y+k*size*.96,z-k*k*size*1.4)
 s.scale.setScalar(size*(.29+1.34*k))
 s.material.opacity=Math.sin(PI*k)*(size>3?.12:size<1?.13:.28);s.material.rotation=k*2+phase*5
 }
 for(const {s,x,y,z} of flies){
 s.position.set(x+Math.sin(time*.57+z)*.4,y+.25*Math.sin(x+time),z)
 s.scale.setScalar(.12+.08*Math.sin(x+time*2))
 }
 // Movement inside
 const travelling=p>.49&&p<3.8
 breeze.rotation.z=Math.sin(time*1.3)*.011
 layers.forEach((g,i)=>{
  g.visible=travelling
  g.position.z=((time*(i?1.45:3.3))%18)
  g.rotation.z=.009*Math.sin(time*.9)
 })
 birds.visible=travelling
 birds.position.set(3.15,3.08+Math.sin(time)*.14,-22+time*2%14)
 for(let {wing,s} of wings)wing.rotation.z=s*Math.sin(time*7)*.53
 snake.rotation.y=.13*Math.sin(time*1.55)
 snake.rotation.x=.043*Math.cos(time*1.92)
 const close=Math.max(0,1-Math.abs(p-2)*2)
 warm.intensity=5.3-2.5*close+.25*Math.sin(time*2.1)
 sun.intensity=3.2-2.65*close
 hemi.intensity=1.04-.35*close
 fill.intensity=1.12-.54*close
 station.visible=p>3.1
 world.visible=p<.65
 cabin.visible=p<3.96
 feast.visible=p> .59&&p<2.45
 sun.target.position.set(0,1,Math.min(0,z-4))
 sun.position.set(6,10,sun.target.position.z-3)
 sun.target.updateMatrixWorld()
 scene.fog.density=travelling?.035:.014
 renderer.render(scene,camera)
}
requestAnimationFrame(render)
}

