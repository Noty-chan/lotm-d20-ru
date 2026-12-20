import fs from 'node:fs'
import {createMarkdownRenderer} from 'vitepress'
import {pathTypography} from '../docs/.vitepress/path-typography.mjs'
let a=await createMarkdownRenderer(process.cwd()),ids=[]
let before={}
for(let f of fs.readdirSync('docs/book'))if(/^chapter-10-\d\d.md$/.test(f))before[f]=a.render(fs.readFileSync('docs/book/'+f,'utf8'),{relativePath:'book/'+f})
const b=a.use(pathTypography)
for(let f of fs.readdirSync('docs/book').filter(f=>/^chapter-10-\d\d.md$/.test(f))){
 let s=fs.readFileSync('docs/book/'+f,'utf8'),html=b.render(s,{relativePath:'book/'+f})
 const plain=h=>h.replace(/<[^>]+>/g,'')
 if(plain(before[f])!==plain(html))throw Error(f)
 ids.push(...html.matchAll(/data-ability="([^"]+)"/g))
}
const expected=Object.values(JSON.parse(fs.readFileSync('docs/.vitepress/abilities.json','utf8'))).flatMap(Object.values)
const actual=ids.map(m=>m[1])
if(Object.keys(before).length!==22 || new Set(actual).size!==actual.length || actual.sort().join()!==expected.sort().join())throw Error('Проверьте границы способностей')
console.log('Текст сохранён во всех 22 путях. Уникальных способностей:',actual.length)
