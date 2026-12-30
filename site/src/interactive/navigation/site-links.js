/* Поведение ссылок рабочей версии: якоря, подписи вместо несуществующих адресов, формы без отправки,
   растворение при переходе. Меню и шапка здесь не участвуют — они в MenuPanel.jsx и SiteHeader.jsx. */
(()=>{
const d=document, html=d.documentElement, $=s=>d.querySelector(s), base=new URL(import.meta.env.DEV ? '/' : '../', import.meta.url)
const path=f=>new URL(f,base), here=location.pathname.replace(/\/$/,'/index.html')
if(document.referrer && new URL(document.referrer).origin===location.origin &&
   performance.getEntriesByType('navigation')[0]?.type==='navigate'){
 html.dataset.arrival='fade'
 addEventListener('pagehide',()=>delete html.dataset.arrival,{once:true})
}
const init=()=>{
 const closeMenu=()=>d.dispatchEvent(new Event('site-menu:close'))
 d.addEventListener('click',e=>{
  if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  const stub=e.target.closest('[data-note]');if(stub){note(stub.dataset.note);return}
  const a=e.target.closest('a[href]');if(!a)return
  const u=new URL(a.href);if(u.origin!==location.origin)return
  const text=a.innerText.trim().toLowerCase()
  {
   // запись: возвращает к первой карточке и выбирает её
   const entry=text==='выбрать точку входа'&&$('[data-node="8244"]')
   if(entry){
    e.preventDefault();e.stopPropagation();entry.click()
    entry.scrollIntoView({behavior:calm()?'instant':'smooth'});entry.focus({preventScroll:true})
    return
   }
   if(text==='как это работает')u.pathname=path('method.html').pathname
   if(text==='задать вопрос')u.pathname=path('question.html').pathname
   if(text==='читать выпуск'){e.preventDefault();e.stopPropagation();note('Выпуск готовится к публикации');return}
   if(u.pathname.replace(/\/$/,'/index.html')===here&&(!u.hash||['#faq','#voices','#formats','#request'].includes(u.hash))){
    e.preventDefault();e.stopPropagation();closeMenu()
    const el=u.hash==='#request'?$('form'):u.hash?d.getElementById(u.hash.slice(1)):null
    if(u.hash!==location.hash)history.pushState(null,'',u.hash||location.pathname)
    if(el){el.scrollIntoView({behavior:calm()?'instant':'smooth'});el.querySelector('input')?.focus({preventScroll:true})}
    else scrollTo({top:0,behavior:calm()?'instant':'smooth'})
    return
   }
   closeMenu()
  }
  if(u.pathname!==location.pathname||!u.hash){a.href=u.href}
 },true)
 const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
 function note(t){$('#nnotice')?.remove();const el=d.createElement('div');el.id='nnotice';el.role='status';el.textContent=t;d.body.append(el);setTimeout(()=>el.remove(),2600)}
 // форма записи проверяет поля сама (BookingForm.jsx) и в рабочей версии тоже ничего не отправляет
 d.addEventListener('submit',e=>{if(e.target.dataset.m3Form)return;e.preventDefault();e.stopPropagation();note('Рабочая версия: данные не отправлены')},true)
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true})
else init()
})()
