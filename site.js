const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const paths = {
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  calendar:'M4 5h16q1 0 1 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 1-2M3 10h18M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  direction:'M21 3 3 11l8 2 2 8z',
  mouse:'M5 9a7 7 0 1 1 14 0v6a7 7 0 1 1-14 0zM12 7v4',
  right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',
  bars:'M2 6h20M2 12h20M2 18h20',close:'M5 5l14 14M5 19 19 5',
  phone:'M7 3H4q-2 0-1 4 2 11 14 14 4 1 4-1v-4l-5-2-2 2q-4-2-6-6l2-2z',
  chat:'M3.6 17A10 10 0 1 1 7 20.6L2 22zM8 7q-2 1 0 5t7 5q2 0 2-2l-3-1-1 1-4-4 1-1z',
  bag:'M5 7h14l2 14H3zM9 10V6a3 3 0 0 1 6 0v4'
}
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'
all('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const address='Jungle Train Mandi, 9-34 Lalitha Nagar, Megha Theatre Lane, Metro Pillar No. 1539, Dilsukhnagar, Hyderabad'
all('.map').forEach(link=>{
  link.href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(address)
  link.target='_blank'
  link.rel='noopener'
})

// Each curved frond grows out from the edge of the page.
function frond(angle,scale){
  let leaves=''
  for(let i=1;i<19;i++){
    const x=i*12, y=x*x/660, size=66*Math.sin(i/20*Math.PI)**.65
    for(const side of [-1,1]){
      const h=size*side, w=35-i*.7
      leaves+='<path transform="translate('+x+' '+y+') rotate('+i*2+')" d="M0 0Q'+w/2+' '+h*.42+' '+w+' '+h+' Q5 '+h*.6+' 0 0"/>'
    }
  }
  return '<g transform="rotate('+angle+') scale('+scale+')"><path d="M0 0Q115 38 230 80Q115 36 0 5"/>'+leaves+'</g>'
}
all('.palm').forEach(el=>el.innerHTML='<svg viewBox="0 0 340 320" fill="currentColor">'+frond(-16,1.3)+frond(14,.82)+frond(49,1.12)+'</svg>')

let slide=0
const photos=all('.scene img')
function changeSlide(delta){
  slide=(slide+delta+photos.length)%photos.length
  photos.forEach((el,i)=>el.classList.toggle('shown',slide===i))
  $('.count').textContent='0'+(slide+1)
  $('.meter').style.setProperty('--slide',(slide+1)*100/3+'%')
  $('.route svg').style.left=[8,41,70][slide]+'%'
}
$('.back').onclick=()=>changeSlide(-1)
$('.next').onclick=()=>changeSlide(1)

const gallery=[
  ['coach','Coach S-1'],['feast','Arabian Mandi'],['lights','Under the canopy'],['lollipop','Chicken Lollipop'],
  ['chicken','Chicken Mandi'],['corridor','Along the platform'],['banquet','Mandi Platter'],['snake','A jungle welcome']
]
const menu={
  Mandi:[1,4,6],
  Starters:'Chilli Chicken|Chicken 65|Pepper Chicken|Dragon Chicken|Lemon Chicken|Chicken Majestic|Chicken Lollipop|Chicken Drumstick|Chicken Manchurian|Chilli Fish|Chilli Prawns|Apollo Fish|Prawns Manchurian|Mutton Black Pepper|Mutton Ghee Roast|Garlic Chicken|Crispy Fish|Crispy Prawns',
  Extras:'Mayonnaise|Soup|Special Soup|Mandi Rice|Paneer|Chicken Fry|Chicken Juicy|Mutton Fry|Mutton Juicy|Mutton Ghee Roast|Al Faham|Broasted Chicken|BBQ Chicken|Fish Fry|Prawns Fry',
  Desserts:'Kaddu Ki Kheer|Double Ka Meetha|Gulab Jamun|Apricot Delight|Fruit Salad',
  Drinks:'Goli Soda (Orange, Lemon, Blue Berry)|Water Bottle|Cool Drink'
}
const photo=i=>'<img loading="lazy" src="assets/'+gallery[i][0]+'.png" alt="'+gallery[i][1]+'">'
$('.grid').innerHTML=gallery.map((item,i)=>'<button data-photo="'+i+'">'+photo(i)+'</button>').join('')
function category(name){
  all('.tabs button').forEach(btn=>{
    btn.classList.toggle('selected',btn.textContent===name)
    btn.setAttribute('aria-pressed',btn.textContent===name)
  })
  $('#dishes').innerHTML=name==='Mandi'?menu.Mandi.map(i=>'<button class="card" data-photo="'+i+'"><div>'+photo(i)+'</div><h3>'+gallery[i][1]+icon('right')+'</h3></button>').join(''):
    '<div class="list">'+menu[name].split('|').map(item=>'<span>'+item+'</span>').join('')+'</div>'
}
Object.keys(menu).forEach(name=>{
  const btn=document.createElement('button')
  btn.textContent=name
  btn.onclick=()=>category(name)
  $('.tabs').append(btn)
})
category('Mandi')

const dialog=$('dialog')
const content=$('.content')
let current,album
function showPhoto(step){
  current=(current+step+album.length)%album.length
  const i=album[current]
  content.innerHTML=photo(i)+'<div class="caption"><span aria-live="polite">'+gallery[i][1]+'</span><button class="circle prevPhoto" aria-label="Previous photo">'+icon('left')+'</button><button class="circle nextPhoto" aria-label="Next photo">'+icon('right')+'</button></div>'
  $('.prevPhoto').onclick=()=>showPhoto(-1)
  $('.nextPhoto').onclick=()=>showPhoto(1)
  if(!dialog.open) dialog.showModal()
  else $(step===1?'.nextPhoto':'.prevPhoto').focus()
}
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-photo]')
  if(!target)return
  album=target.closest('#menu')?menu.Mandi:gallery.map((_,i)=>i)
  current=album.indexOf(+target.dataset.photo)
  showPhoto(0)
})
dialog.onkeydown=e=>{
  if(!$('.caption'))return
  if(e.key==='ArrowLeft')showPhoto(-1)
  if(e.key==='ArrowRight')showPhoto(1)
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const messages={
  reserve:['Reserve a table','Call Jungle Train Mandi in Dilsukhnagar with your preferred date, time and party size. The restaurant will confirm availability by phone.'],
  order:['Order by phone','Call the Dilsukhnagar restaurant to check availability, prices and ordering options.'],
  share:['Share on WhatsApp',address+' · +91 99080 07271']
}
all('[data-action]').forEach(btn=>btn.onclick=()=>{
  const action=btn.dataset.action,[title,body]=messages[action]
  const link=action==='share'?
    '<a class="btn gold" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(body)+'">Share location '+icon('chat')+'</a>':
    '<a class="btn gold" href="tel:+919908007271">'+icon('phone')+'+91 99080 07271</a>'
  content.innerHTML='<div class="message"><div class="kicker">Jungle Train Mandi</div><h2>'+title+'</h2><p>'+body+'</p>'+link+'</div>'
  dialog.showModal()
})
function toggleNav(open){
  $('nav').classList.toggle('open',open)
  $('.toggle').setAttribute('aria-expanded',open)
  $('.toggle').innerHTML=icon(open?'close':'bars')
}
$('.toggle').onclick=()=>toggleNav(!$('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.composedPath().includes($('.toggle'))&&$('nav').classList.contains('open'))toggleNav(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleNav(false)})
const links=all('nav a'), windows=$('.window'), home=$('#home')
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
function scrollEffects(){
  const height=document.documentElement.scrollHeight-innerHeight
  const y=Math.max(0,scrollY)
  document.documentElement.style.setProperty('--scroll',100*y/height+'%')
  document.body.classList.toggle('scrolled',$('.actions').getBoundingClientRect().bottom<90)
  let active=links.filter(link=>$(link.hash).getBoundingClientRect().top<innerHeight*.38).pop()
  if(y>=height-2)active=links.at(-1)
  links.forEach(link=>link.classList.toggle('active',link===active))
  if(!reduce.matches){
    home.style.setProperty('--shift',y*.14+'px')
    $('.route svg').style.left=Math.min(80,[8,41,70][slide]+y*.08)+'%'
    const offset=windows.getBoundingClientRect().top-innerHeight*.3
    $('.window img').style.transform='translateY('+Math.max(-6,Math.min(6,-offset/90))+'%)'
  }
}
window.addEventListener('scroll',scrollEffects,{passive:true})
window.addEventListener('resize',scrollEffects)
window.addEventListener('load',scrollEffects)
scrollEffects()
