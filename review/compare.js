(()=>{
 const root=document.documentElement,base=new URL('.',document.currentScript.src)
 const mode=new URL(location.href).searchParams.get('blend')==='plain'?'plain':'still'
 root.dataset.blend=mode
 function target(file,v){
  const u=new URL(file,base);u.searchParams.set('blend',v);return u
 }
 document.addEventListener('DOMContentLoaded',()=>{
   const aside=document.createElement('aside')
   aside.id='softlab'
   aside.innerHTML='<button data-type="plain">Исходное</button><button data-type="still">Без повтора</button><button id="repeat">Перейти</button>'
   aside.querySelector('[data-type="'+mode+'"]').setAttribute('aria-pressed','true')
   document.body.append(aside)
   aside.onclick=e=>{
     if(!e.target.closest('button'))return
     const next=e.target.dataset.type||mode
     root.dataset.blend=next
     location.assign(target(location.pathname.endsWith('method.html')?'index.html':'method.html',next))
   }
 })
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href]');if(!a)return
   const u=new URL(a.href)
   if(u.origin===location.origin&&u.pathname!==location.pathname)a.href=target(a.href,mode)
 },true)
})()
