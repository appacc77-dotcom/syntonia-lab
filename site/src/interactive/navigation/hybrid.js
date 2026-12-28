(()=>{
const d=document, html=d.documentElement, $=s=>d.querySelector(s), base=new URL(import.meta.env.DEV ? '/' : '../', import.meta.url)
const path=f=>new URL(f,base), here=location.pathname.replace(/\/$/,'/index.html')
html.dataset.nav='B'
const motion=d.createElement('style')
d.head.append(motion)
function motionMode(){
 motion.textContent=!matchMedia('(prefers-reduced-motion:reduce)').matches?'@view-transition { navigation: auto; }':''
}
motionMode()
const items=[
 ['Главная','index.html','assets/img-815aa456cd-d.webp'],
 ['Метод','method.html','assets/img-0d49458ee5-d.webp'],
 ['Мастера','masters.html','assets/img-962882f8c4-d.webp'],
 ['Понять себя','quiz.html','assets/img-815aa456cd-d.webp'],
 ['Пространство практики','practice.html','assets/img-ccc7781894-d.webp'],
 ['Личная встреча','booking.html','assets/img-acb8703354-d.webp'],
 ['Все материалы','library.html','assets/img-8abb88a1df-d.webp'],
 ['Читать книгу','library/book.html','assets/img-acb8703354-d.webp']]
const link=(idx,large=false)=>{
 const [name,file]=items[idx],url=path(file)
 return '<a data-pic="'+idx+'" href="'+url+'" '+(here===url.pathname?'aria-current="page"':'')+'><span>'+(large&&idx===6?'Библиотека':name)+'</span></a>'
}
const init=()=>{
 const layer=d.createElement('div')
 layer.id='navlayer';layer.hidden=true
 d.body.append(layer)
 const burger=()=>$('.site-header-burger'), trigger=k=>k==='about'?$('.site-header-nav button'):k==='profile'?$('.site-header-person'):burger()
 let active='',source
 function close(focus=false){
   if(source){source.setAttribute('aria-expanded','false');source.removeAttribute('aria-controls')}
   layer.hidden=true;layer.replaceChildren();html.removeAttribute('data-open');active=''
   if(focus)source?.focus({preventScroll:true})
 }
 function place(){
   if(!active)return
   const box=$('.site-header').getBoundingClientRect(),mobile=innerWidth<=640
   layer.style.setProperty('--top',Math.max(8,box.bottom+8)+'px')
   layer.style.setProperty('--edge',(mobile?10:Math.max(16,box.left+8))+'px')
 }
 function show(k){
  close()
  active=k;source=trigger(k)
  if(!source)return close()
  source.setAttribute('aria-expanded','true');source.setAttribute('aria-controls','navpanel')
  html.dataset.open=k;layer.hidden=false
  const big=k==='all',title={about:'О проекте',all:'Меню',profile:'Личный кабинет'}[k]
  const head='<div class="nhead"><span>'+title+'</span><button id="nclose" aria-label="Закрыть меню"></button></div>'
  const list=k==='about'?[0,1,2]:[0,1,2,3,4,6,7,5]
  const content=k==='profile'?'<p>Личный кабинет пока недоступен. Практики и книга открываются без входа.</p>'+link(4)+link(7):
  list.map(i=>link(i,big)).join('')
  layer.innerHTML='<div class="nshade"></div><nav id="navpanel" aria-label="'+title+'" class="'+(big?'nlarge':'nsmall')+'">'+(big?'<div class="nphoto" aria-hidden="true"><img src="'+path('assets/img-0d49458ee5-d.webp')+'" alt=""><span>Syntonia</span></div>':'')+'<div class="nlinks">'+head+content+'</div></nav>'
  place()
  $('#nclose').onclick=()=>{close(true)}
  $('.nshade').onclick=()=>{close(true)}
  layer.onpointerover=layer.onfocusin=null
  if(big){
    let prev='assets/img-0d49458ee5-d.webp'
    function pic(e){
     const a=e.target.closest('[data-pic]');if(!a||innerWidth<761)return
     const id=items[a.dataset.pic][2];if(id===prev)return
     prev=id;const im=new Image();im.alt='';im.src=path(id)
     im.decode().then(()=>{if(prev!==id||!$('.nphoto'))return;const box=$('.nphoto');box.append(im);setTimeout(()=>{if(box.lastElementChild===im)box.querySelectorAll('img').forEach(x=>{if(x!==im)x.remove()})},480)}).catch(()=>{})
    }
    layer.onpointerover=layer.onfocusin=pic
  }
  $('#nclose').focus({preventScroll:true})
 }
 function toggle(k){if(active===k){close(true)}else show(k)}
 d.addEventListener('keydown',e=>{
  if(!active)return
  if(e.key==='Escape'){e.preventDefault();close(true)}
  if(e.key==='Tab'||['ArrowDown','ArrowUp'].includes(e.key)){
    const controls=[...d.querySelectorAll('#navpanel button,#navpanel a')].filter(el=>el.offsetWidth)
    const delta=e.shiftKey||e.key==='ArrowUp'?-1:1
    e.preventDefault();controls[(controls.indexOf(d.activeElement)+delta+controls.length)%controls.length].focus()
  }
 })
 d.addEventListener('click',e=>{
  if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  const btn=e.target.closest('.site-header button')
  if(btn){
    e.preventDefault();e.stopPropagation();toggle(btn===burger()?'all':btn===trigger('profile')?'profile':'about');return
  }
  const a=e.target.closest('a[href]');if(!a)return
  const u=new URL(a.href);if(u.origin!==location.origin)return
  const text=a.innerText.trim().toLowerCase()
  {
   if(text==='вопросы и ответы'){u.pathname=path('index.html').pathname;u.hash='faq'}
   if(text==='выбрать точку входа')u.hash='request'
   if(text==='как это работает')u.pathname=path('method.html').pathname
   if(text==='читать выпуск'||['telegram','instagram','youtube'].includes(text)){
    e.preventDefault();e.stopPropagation();note(text==='читать выпуск'?'Выпуск готовится к публикации':'Адрес пока не указан');return
   }
   if(u.pathname.replace(/\/$/,'/index.html')===here&&(!u.hash||['#faq','#voices','#formats','#request'].includes(u.hash))){
    e.preventDefault();e.stopPropagation();close()
    const el=u.hash==='#request'?$('form'):u.hash?d.getElementById(u.hash.slice(1)):null
    if(u.hash!==location.hash)history.pushState(null,'',u.hash||location.pathname)
    if(el){el.scrollIntoView({behavior:calm()?'instant':'smooth'});el.querySelector('input')?.focus({preventScroll:true})}
    else scrollTo({top:0,behavior:calm()?'instant':'smooth'})
    return
   }
   if(active){close()}
  }
  if(u.pathname!==location.pathname||!u.hash){a.href=u.href}
 },true)
 const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
 function note(t){$('#nnotice')?.remove();const el=d.createElement('div');el.id='nnotice';el.role='status';el.textContent=t;d.body.append(el);setTimeout(()=>el.remove(),2600)}
 d.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();note('Рабочая версия: данные не отправлены')},true)
 addEventListener('resize',place);addEventListener('scroll',place,{passive:true})
 addEventListener('pageshow',()=>{close()})

}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true})
else init()
})()
