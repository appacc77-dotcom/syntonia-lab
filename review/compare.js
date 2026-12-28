(()=>{
 const d=document,root=d.documentElement,$=s=>d.querySelector(s),url=new URL(location.href),base=new URL('.',d.currentScript.src)
 const controls=[
   ['Меню','Как сейчас','Боковое','Панорама'],
   ['Шапка','Как сейчас','Закрепить','По движению'],
   ['Переход','Без эффекта','Растворение','Через свет']
 ]
 const get=(key,max,def)=>{const v=url.searchParams.get(key);return v!==null&&/^\d$/.test(v)&&+v<=max?+v:def}
 let tab=get('tab',2,0)
 const state=[get('menu',2,1),get('head',2,2),get('fade',2,1)]
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 function params(u){
   ;['menu','head','fade','tab'].forEach((key,i)=>u.searchParams.set(key,i===3?tab:state[i]))
   return u
 }
 function apply(){
   root.dataset.menu=state[0];root.dataset.head=state[1];root.dataset.fade=state[2]
 }
 apply()
 if(url.searchParams.has('fade')&&state[2]&&!reduced.matches)root.classList.add('arrive')
 const strip=()=>root.classList.remove('arrive')
 addEventListener('pageshow',()=>setTimeout(strip,620))
 addEventListener('pagehide',strip)
 const save=()=>history.replaceState(history.state,'',params(new URL(location.href)))
 const open=()=>root.dataset.open==='all'
 const close=()=>$('#nclose')?.click()
 const show=()=>{if(!open()){close();$('.site-header-burger')?.click()}}
 function group(){
   const links=$('.nlarge .nlinks')
   if(!links||state[0]===0||links.querySelector('.topic'))return
   const entries=[...links.querySelectorAll('a')]
   const sets=state[0]===1?[['О проекте',0,1,2],['Практика',3,4],['Библиотека',6,7],['Встреча',5]]:[['Знакомство',0,1,2],['Практика',3,4,5],['Чтение',6,7]]
   for(const [name,...ids] of sets){
    const block=d.createElement('div');block.className='topic'
    const label=d.createElement('h3');label.textContent=name;block.append(label)
    for(const id of ids){
     const el=entries.find(a=>+a.dataset.pic===id)
     if(id===6&&state[0]===1)el.firstElementChild.textContent='Все материалы'
     if(id===7&&state[0]===2)el.firstElementChild.textContent='Читать книгу'
     block.append(el)
    }
    links.append(block)
   }
 }
 let prev=scrollY,dir=0,sum=0
 function track(){
   const y=Math.max(0,scrollY),delta=y-prev;prev=y
   if(state[1]!==2||root.dataset.open||y<130){root.classList.remove('away');sum=0;return}
   if(!delta)return
   if(Math.sign(delta)!==dir)sum=0
   dir=Math.sign(delta);sum+=Math.abs(delta)
   if(dir>0&&sum>=86&&y>240)root.classList.add('away')
   if(dir<0&&sum>=38)root.classList.remove('away')
 }
 addEventListener('scroll',track,{passive:true})
 function init(){
  const native=d.createElement('style')
  native.textContent='@view-transition {navigation: none;}'
  d.head.append(native)
  const bar=d.createElement('aside');bar.id='compare';bar.ariaLabel='Сравнение навигации'
  d.body.append(bar)
  const key=(label,action,v,on)=>'<button type="button" data-'+action+'="'+v+'" aria-pressed="'+on+'">'+label+'</button>'
  function draw(){
    const names=controls[tab]
    bar.innerHTML='<div class="tabs">'+controls.map(([name],i)=>key(name,'tab',i,tab===i)).join('')+'</div><div class="choices">'+names.slice(1).map((name,i)=>key('<b>'+'ABC'[i]+'</b><span>'+name+'</span>','pick',i,state[tab]===i)).join('')+'</div><button type="button" id="testnav">'+[open()?'Закрыть':'Открыть',scrollY>260?'Наверх':'Прокрутить','Перейти'][tab]+'</button><button type="button" id="hidebar" aria-label="Свернуть или показать сравнение">'+(bar.classList.contains('folded')?'Варианты':'−')+'</button>'
    root.style.setProperty('--bar',bar.classList.contains('folded')?'0px':bar.offsetHeight+'px')
  }
  const move=()=>{
    close()
    const file=location.pathname.split('/').pop()
    const to=new URL(file==='method.html'?'index.html':'method.html',base)
    location.assign(params(to))
  }
  function go(){
    if(tab===0)open()?close():show()
    if(tab===1){close();scrollTo({top:scrollY>260?0:Math.min(740,innerHeight*.82),behavior:reduced.matches?'instant':'smooth'})}
    if(tab===2)move()
  }
  bar.onclick=e=>{
   const btn=e.target.closest('button');if(!btn)return
   if(btn.id==='hidebar'){bar.classList.toggle('folded');draw();return}
   if(btn.id==='testnav'){go();return}
   if(btn.hasAttribute('data-tab')){
    tab=+btn.dataset.tab
    if(tab===0)show();else close()
   }else{
    state[tab]=+btn.dataset.pick;apply()
    if(tab===0){close();show()}
    if(tab===1){close();root.classList.remove('away');sum=0}
    if(tab===2){save();draw();move();return}
   }
   group();save();draw()
  }
  const watch=new MutationObserver(()=>{group();draw()})
  watch.observe(root,{attributes:true,attributeFilter:['data-open']})
  addEventListener('resize',draw)
  addEventListener('scroll',()=>{if(tab===1&&$('#testnav'))$('#testnav').textContent=scrollY>260?'Наверх':'Прокрутить'},{passive:true})
  d.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');if(!a||a.getAttribute('href').startsWith('#'))return
    const u=new URL(a.href)
    if(u.origin===location.origin&&u.pathname!==location.pathname)a.href=params(u).href
  },true)
  draw()
  if(!url.searchParams.has('menu')&&!location.hash){
   const first=()=>{show();group();save();draw()}
   first()
   const cancel=()=>{pending=false}
   let pending=true
   addEventListener('pointerdown',cancel,{once:true})
   addEventListener('keydown',cancel,{once:true})
   addEventListener('pageshow',()=>requestAnimationFrame(()=>{if(pending&&!open())first()}),{once:true})
  }
 }
 d.addEventListener('DOMContentLoaded',init,{once:true})
})()
