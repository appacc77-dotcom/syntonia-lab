(()=>{
const d=document, html=d.documentElement, $=s=>d.querySelector(s), base=new URL(import.meta.env.DEV ? '/' : '../', import.meta.url)
const path=f=>new URL(f,base), here=location.pathname.replace(/\/$/,'/index.html')
html.dataset.nav='B'
if(document.referrer && new URL(document.referrer).origin===location.origin &&
   performance.getEntriesByType('navigation')[0]?.type==='navigate'){
 html.dataset.arrival='fade'
 addEventListener('pagehide',()=>delete html.dataset.arrival,{once:true})
}
const items=[
 ['Главная','index.html'],
 ['Метод','method.html'],
 ['Мастера','masters.html'],
 ['Понять себя','quiz.html'],
 ['Пространство практики','practice.html'],
 ['Личная встреча','booking.html'],
 ['Все материалы','library.html'],
 ['Читать книгу','library/book.html']]
const link=(idx)=>{
 const [name,file]=items[idx],url=path(file)
 return '<a data-pic="'+idx+'" href="'+url+'" '+(here===url.pathname?'aria-current="page"':'')+'><span>'+name+'</span></a>'
}
const init=()=>{
 const layer=d.createElement('div')
 layer.id='navlayer';layer.hidden=true
 d.body.append(layer)
 const burger=()=>$('.site-header-burger'), trigger=k=>k==='profile'?$('.site-header-person'):burger()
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
  const big=k==='all',title=big?'Меню':'Личный кабинет'
  const head='<div class="nhead"><span>'+title+'</span><button id="nclose" aria-label="Закрыть меню"></button></div>'
  // в меню нет того, что сейчас видно в шапке; пустая группа не выводится
  const seen=[...d.querySelectorAll('.site-header-nav a')].filter(a=>a.offsetWidth).map(a=>new URL(a.href).pathname.replace(/\/$/,'/index.html'))
  const topic=(name,...ids)=>{const left=ids.filter(i=>!seen.includes(path(items[i][1]).pathname));return left.length?'<div class="topic"><h3>'+name+'</h3>'+left.map(link).join('')+'</div>':''}
  // «Личная встреча» попадает в меню, только когда её кнопки нет в шапке
  const cta=()=>$('.site-header-cta').offsetWidth?'':'<div class="topic ncta">'+link(5)+'</div>'
  const content=k==='profile'?'<p>Личный кабинет пока недоступен. Практики и книга открываются без входа.</p>'+link(4)+link(7):
    topic('О проекте',0,1,2)+topic('Практика',3,4)+topic('Библиотека',6,7)+cta()
  layer.innerHTML='<div class="nshade"></div><nav id="navpanel" aria-label="'+title+'" class="'+(big?'nlarge':'nsmall')+'"><div class="nlinks">'+head+content+'</div></nav>'
  place()
  $('#nclose').onclick=()=>{close(true)}
  $('.nshade').onclick=()=>{close(true)}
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
    e.preventDefault();e.stopPropagation();toggle(btn===burger()?'all':'profile');return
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
 // при смене ширины состав шапки мог измениться
 let wide=innerWidth
 addEventListener('resize',()=>{if(active==='all'&&innerWidth!==wide)close();wide=innerWidth;place()});addEventListener('scroll',place,{passive:true})
 addEventListener('pageshow',()=>{close()})

}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true})
else init()
})()
