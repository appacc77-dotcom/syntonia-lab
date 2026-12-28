// Собирает предпросмотр вариантов шапки: оболочка с переключателями + копия сайта в site/.
import {cpSync,mkdirSync,rmSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const base=resolve(import.meta.dirname,'..'),out=resolve(process.argv[2]),site=resolve(out,'site')
rmSync(out,{recursive:true,force:true});mkdirSync(site,{recursive:true})
for(const n of ['assets','library','icons','fonts','book','social'])cpSync(resolve(base,n),resolve(site,n),{recursive:true})
// Хостинг предпросмотра изолирует страницы друг от друга, поэтому вариант передаётся сообщением.
const early="<script>document.documentElement.dataset.head=new URLSearchParams(location.search).get('h')||'1';addEventListener('message',e=>{if(e.data&&e.data.head)document.documentElement.dataset.head=e.data.head});parent.postMessage('head-ready','*')</script>"
for(const sub of ['','library'])for(const n of readdirSync(resolve(base,sub)).filter(f=>f.endsWith('.html')))
 writeFileSync(resolve(site,sub,n),readFileSync(resolve(base,sub,n),'utf8').replace('</head>',early+'</head>').replaceAll('localStorage','local storage'))
for(const f of readdirSync(resolve(site,'assets')).filter(f=>/^main-.*\.js$/.test(f))){const p=resolve(site,'assets',f)
 writeFileSync(p,'const previewMemory=new Map();\n'+readFileSync(p,'utf8').replaceAll('localStorage.getItem','previewMemory.get').replaceAll('localStorage.setItem','previewMemory.set').replaceAll('localStorage','local storage'))}
cpSync(resolve(base,'review/index.html'),resolve(out,'index.html'))
