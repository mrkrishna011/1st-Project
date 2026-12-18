const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const icons={
 train:'M4 14V6Q4 2 12 2T20 6V14Q20 18 17 18H7Q4 18 4 14M4 11H20M12 4V11M8 14H9M15 14H16M8 18L5 22M16 18L19 22M6 21H18',
 pin:'M20 10C20 16 12 22 12 22S4 16 4 10A8 8 0 1 1 20 10M15 10A3 3 0 1 1 9 10 3 3 0 1 1 15 10',
 arrow:'M3 12H21M14 5L21 12 14 19',skip:'M5 5L12 12 5 19M13 5L20 12 13 19',
 sound:'M2 10V14M6 7V17M10 3V21M14 6V18M18 9V15M22 11V13',
 mouse:'M5 9a7 7 0 1 1 14 0v6a7 7 0 1 1-14 0zM12 7v4',
 food:'M4 2v6q0 3 4 3t4-3V2M8 2v20M20 22V2q-5 2-5 12h5',
 phone:'M7 3H4q-2 0-1 4 2 11 14 14 4 1 4-1v-4l-5-2-2 2q-4-2-6-6l2-2z',
 ticket:'M2 5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6zM15 5v3m0 3v2m0 3v3',
 photo:'M2 6h5l2-3h6l2 3h5v14H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
}
$$('[data-i]').forEach(i=>i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+icons[i.dataset.i]+'"/></svg>')
const stops=['Arrival','Journey','The Feast','Explore','Destination']
const state={progress:0,stop:-1,angle:0,speed:0,zoom:0,pan:0,tilt:0}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const place='Jungle Train Mandi, 9-34 Lalitha Nagar, Megha Theatre Lane, Metro Pillar No. 1539, Dilsukhnagar, Hyderabad'
const directions='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(place)
const share='https://wa.me/?text='+encodeURIComponent(place+' • +91 99080 07271')
$('.directions').href=directions
$('.directions').target='_blank'
$('nav').innerHTML=stops.map((label,i)=>'<button data-go="'+i+'">'+label+'</button>').join('')
function setStop(n){
 if(n===state.stop)return
 state.stop=n
 document.body.dataset.stop=n
 $$('.chapter').forEach((el,i)=>{el.inert=i!==n;el.classList.toggle('current',i===n)})
 $$('nav button').forEach((el,i)=>{el.classList.toggle('on',i===n);el.setAttribute('aria-current',i===n?'step':'false')})
 $('.step b').textContent='0'+(n+1)
 $('#scroll span').textContent=n===4?'Return to start':'Scroll to travel'
 $('#next').style.rotate=n===4?'180deg':''
 $('#next').setAttribute('aria-label',n===4?'Return to start':'Next stop')
 if(document.body.classList.contains('nogl'))$('.back').style.backgroundImage='url(assets/'+['coach','corridor','feast','snake','lights'][n]+'.png)'
}
const limit=()=>document.documentElement.scrollHeight-innerHeight
let ride
function go(n){
 ride?.kill()
 const end=limit()*n/4
 if(reduced||!window.gsap||Math.abs(n-state.stop)>2){scrollTo(0,end);return}
 const pos={v:scrollY}
 ride=gsap.to(pos,{v:end,duration:1.8,ease:'power2.inOut',onUpdate:()=>scrollTo(0,pos.v)})
}
for(const event of ['wheel','touchstart','pointerdown'])window.addEventListener(event,()=>ride?.kill(),{passive:true})
function sync(){
 state.progress=Math.min(4,Math.max(0,4*scrollY/Math.max(1,limit())))
 $('nav').style.setProperty('--at',25*state.progress+'%')
 setStop(Math.round(state.progress))
}
sync()
if(window.ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger)
 ScrollTrigger.create({trigger:document.body,start:0,end:'max',onUpdate:sync,onRefresh:sync,
 snap:reduced?false:{snapTo:(v,self)=>{
   if(ride?.isActive()||Math.abs(v*4-Math.round(v*4))<.016)return Math.round(v*4)/4
   return (self.direction>0?Math.ceil(v*4):Math.floor(v*4))/4
 },delay:.2,duration:{min:.48,max:1.15},inertia:false}})
}else addEventListener('scroll',sync)
$('#next').onclick=$('#scroll').onclick=()=>go((state.stop+1)%5)
const modal=$('dialog'),inside=$('#inside')
function display(html){
 inside.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
let album=[],index=0
function picture(i){
 index=(i+album.length)%album.length
 const [asset,title]=gallery[album[index]]
 display('<img class="big" src="assets/'+asset+'.png" alt="'+title+'"><div class="caption"><strong id="dialogTitle">'+title+'</strong><button class="arrow" data-step="-1" aria-label="Previous image">←</button><button class="arrow" data-step="1" aria-label="Next image">→</button></div><div class="caption"><button class="skip" data-open="menu">View Menu</button><button class="gold" data-open="order">Order by phone</button></div>')
}
function dishes(name='Mandi'){
 const tabs=Object.keys(menu).map(n=>'<button data-tab="'+n+'" class="'+(name===n?'selected':'')+'">'+n+'</button>').join('')
 const content=name==='Mandi'?'<div class="photos">'+menu.Mandi.map(i=>'<button data-img="'+i+'"><img alt="" src="assets/'+gallery[i][0]+'.png">'+gallery[i][1]+' ↗</button>').join('')+'</div>':'<div class="list">'+menu[name].split('|').map(item=>'<div>'+item+'</div>').join('')+'</div>'
 display('<div class="sheet"><div class="eyebrow">Jungle Train Mandi</div><h3 id="dialogTitle">The <em>menu</em></h3><div class="tabs">'+tabs+'</div>'+content+'<div class="links"><button data-open="order">Order by phone</button><button data-open="pass">Reserve a table</button><button data-img="0">Gallery</button><a target="_blank" href="'+directions+'">Get Directions</a></div></div>')
 $('.links').insertAdjacentHTML('beforeend',document.body.classList.contains('nogl')?'<a href="?mode=3d">Try 3D journey</a>':'<a href="?mode=lite">Photo-only mode</a>')
}
function pass(order){
 display('<div class="sheet pass"><div class="serial">'+(order?'Dining car':'Boarding pass')+' &nbsp; • &nbsp; Jungle Train Mandi</div><h3 id="dialogTitle">'+(order?'Order by phone':'Reserve a table')+'</h3><p>'+ (order?'Call the restaurant to check availability, prices and ordering options.':'Call with your date, time and party size. The restaurant will confirm your reservation by phone.')+'</p><a class="gold" href="tel:+919908007271">Call +91 99080 07271</a><div class="links"><a target="_blank" href="'+directions+'">Get Directions</a><a target="_blank" href="'+share+'">Share on WhatsApp</a><button data-open="menu">Menu</button></div></div>')
 if(order)return
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date())
 $('.pass p').outerHTML='<div class="plan"><label>Visit date<input id="date" type="date" min="'+today+'" value="'+today+'"></label><label>Preferred time<input id="time" type="time"></label><label>Guests<input id="people" type="number" min="1" step="1" value="2"></label></div><p id="summary" aria-live="polite"></p>'
 function update(){
  const count=$('#people').value,date=$('#date').value,time=$('#time').value
  const valid=count&&date&&time&&$$('.plan input').every(el=>el.validity.valid)
  const request=valid?'Table for '+count+' on '+new Date(date+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})+' at '+time+' IST. ':'Choose your preferred date, time and party size. '
  $('#summary').textContent=request+'Call the restaurant to confirm availability.'
  $('.pass a[href*="wa.me"]').href='https://wa.me/?text='+encodeURIComponent('Visit plan • '+request+place+' • +91 99080 07271')
 }
 $('.plan').oninput=update
 update()
 $('.pass .gold').insertAdjacentHTML('afterend','<small>Visit plan only • No booking has been made</small>')
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(e.target===modal||el===$('#close'))return modal.close()
 if(!el)return
 const d=el.dataset
 if(d.go!==undefined)go(+d.go)
 if(d.open==='menu'||d.tab)dishes(d.tab)
 if(['pass','order'].includes(d.open))pass(d.open==='order')
 if(d.img!==undefined){
   album=el.closest('.photos')||el.id==='plateTag'?menu.Mandi:gallery.map((_,i)=>i)
   picture(album.indexOf(+d.img))
 }
 if(d.step)picture(index+Number(d.step))
 if(d.spin!==undefined)state.speed=3
 if(d.zoom)state.zoom=Math.min(3,Math.max(-2,state.zoom+Number(d.zoom)))
})
addEventListener('keydown',e=>{
 if(modal.open){
   if($('.big')&&['ArrowLeft','ArrowRight'].includes(e.key))picture(index+(e.key==='ArrowLeft'?-1:1))
   return
 }
 if(['ArrowLeft','ArrowRight'].includes(e.key))go(Math.min(4,Math.max(0,state.stop+(e.key==='ArrowLeft'?-1:1))))
})
let drag=null
$('.drag').onpointerdown=e=>{drag=e.clientX;e.target.setPointerCapture(e.pointerId);state.speed=0}
$('.drag').onlostpointercapture=()=>drag=null
addEventListener('pointermove',e=>{
 if(drag!==null){const dx=e.clientX-drag;state.angle+=dx*.013;state.speed=dx*.28;drag=e.clientX}
 if(e.pointerType==='mouse'&&!reduced){state.pan=e.clientX/innerWidth-.5;state.tilt=e.clientY/innerHeight-.5}
})
// Locally synthesized wind, birdsong and wheel rhythm. Nothing plays before consent.
let audio
$('#sound').onclick=async()=>{
 if(!audio){
  audio=new AudioContext()
  const buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
  const samples=buf.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain()
  src.buffer=buf;src.loop=true;filter.frequency.value=440;level.gain.value=.095
  src.connect(filter).connect(level).connect(audio.destination);src.start()
  function note(hz,end,vol,len,delay){
    const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
    o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len)
    o.connect(g).connect(audio.destination);o.start(t);o.stop(t+len)
  }
  setInterval(()=>{
    if(audio.state!=='running'||document.hidden)return
    if(Math.random()<.18){const f=1200+Math.random()*680;note(f,f*1.65,.018,.36,0);note(f*1.4,f,.012,.3,.25)}
    if(state.stop>0&&state.stop<4){note(170,45,.1,.16,0);note(130,38,.08,.24,.135)}
  },580)
  await audio.resume()
 }else if(audio.state==='running')await audio.suspend()
 else await audio.resume()
 const on=audio.state==='running'
 $('#sound').setAttribute('aria-pressed',on)
 $('#sound span').textContent=on?'Sound on':'Sound off'
}
function fallback(){
 document.body.classList.add('nogl')
 $('canvas').hidden=true
 state.stop=-1;sync()
}
function load(src){
 return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)})
}
const mode=new URLSearchParams(location.search).get('mode')
if(mode==='lite'||(mode!=='3d'&&navigator.connection?.saveData)||!$('canvas').getContext('webgl2',{alpha:true,antialias:true}))fallback()
else{
 $('.back').style.backgroundImage='url(assets/forest.png)'
 load('vendor/three.js').then(()=>load('world.js')).then(()=>buildWorld()).catch(err=>{console.error(err);fallback()})
}
