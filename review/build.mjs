// Собрать отдельный предпросмотр без модификации корня GitHub Pages.
import {cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {resolve, dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
const dir=dirname(fileURLToPath(import.meta.url)), base=resolve(dir,'..')
const out=resolve(base,'site/dist/review')
mkdirSync(out,{recursive:true})
for(const name of ['assets','library','icons','fonts','book','social']){
 cpSync(resolve(base,name),resolve(out,name),{recursive:true})
}
for(const name of ['compare.css','compare.js'])cpSync(resolve(dir,name),resolve(out,name))
for(const sub of ['','library']){
 const rel=sub?'..':'.'
 for(const name of readdirSync(resolve(base,sub)).filter(f=>f.endsWith('.html'))){
  const html=readFileSync(resolve(base,sub,name),'utf8')
  writeFileSync(resolve(out,sub,name),html.replace('</head>',`<link rel="stylesheet" href="${rel}/compare.css"><script src="${rel}/compare.js"></script></head>`).replaceAll('включить localStorage','включить local storage'))
 }
}
for(const file of readdirSync(resolve(out,'assets')).filter(f=>/^main-.*\.js$/.test(f))){
 const path=resolve(out,'assets',file)
 const src=readFileSync(path,'utf8').replaceAll('localStorage.getItem','previewMemory.get').replaceAll('localStorage.setItem','previewMemory.set').replaceAll('включить localStorage','включить local storage')
 writeFileSync(path,'const previewMemory = new Map();\n'+src)
}
