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
const catalog = JSON.parse(fs.readFileSync('docs/.vitepress/abilities.json','utf8'))
const expected=Object.values(catalog).flatMap(Object.values)
const actual=ids.map(m=>m[1])
if(Object.keys(before).length!==22 || new Set(actual).size!==actual.length || actual.sort().join()!==expected.sort().join())throw Error('Проверьте границы способностей')
console.log('Текст сохранён во всех 22 путях. Уникальных способностей:',actual.length)

const byId = new Map(Object.values(catalog).flatMap(group =>
  Object.entries(group).map(([label, id]) => [id, label])))
// A nested spell retains its group ID as the prefix, e.g. ability-4-1.
for (const [key, group] of Object.entries(catalog)) {
  const local = new Set(Object.values(group))
  for (const id of local) {
    const parent = id.match(/^(.+-ability-\d+)-\d+$/)?.[1]
    if (parent && !local.has(parent)) throw Error('Нет группы в ' + key + ': ' + id)
  }
}
const ledger = new Set()
for (const line of fs.readFileSync('terminology/abilities.tsv','utf8').trimEnd().split(/\r?\n/).slice(1)) {
  const fields = line.split('\t')
  const [id, old, name, volume, chapter, paragraph, zh, note] = fields
  const label = byId.get(id)
  if (!label || ledger.has(id) || fields.length !== 8 || !old || !name || !zh || !note ||
      !/^\d+$/.test(paragraph) || Boolean(volume) !== Boolean(chapter) ||
      (!label.startsWith('@') && label !== name)) throw Error('Проверьте словарь: ' + id)
  ledger.add(id)
}
for (const [key, group] of Object.entries(catalog)) {
  if (!/^chapter-10-0[1-8]\.md:[6-9]$/.test(key)) continue
  for (const id of Object.values(group)) if (!ledger.has(id)) throw Error('Нет источника: ' + id)
}
console.log('Уникальных записей с источником:', ledger.size)
