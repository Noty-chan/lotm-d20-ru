import fs from 'node:fs'
import {createMarkdownRenderer} from 'vitepress'
import {pathTypography} from '../docs/.vitepress/path-typography.mjs'
let a=await createMarkdownRenderer(process.cwd()),ids=[]
let before={}
for(let f of fs.readdirSync('docs/book'))if(/^chapter-10-\d\d.md$/.test(f))before[f]=a.render(fs.readFileSync('docs/book/'+f,'utf8'),{relativePath:'book/'+f})
const b=a.use(pathTypography)
b.core.ruler.push('check-path-lists', ({tokens,env}) => {
  let items, start, options
  for (const token of tokens) {
    if (token.type === 'ordered_list_open' && !token.level) {
      items = 0
      start = token.map[0] + 1
      options = token.attrGet('class')?.includes('path-options')
    }
    if (token.type === 'list_item_open' && token.level === 1) items++
    if (token.type === 'ordered_list_close' && !token.level) {
      if (items === 1) throw Error(env.relativePath+':'+start+' — проверьте разрыв списка')
      if (options) (env.options ??= []).push(items)
    }
  }
})
for(let f of fs.readdirSync('docs/book').filter(f=>/^chapter-10-\d\d.md$/.test(f))){
 let s=fs.readFileSync('docs/book/'+f,'utf8'),env={relativePath:'book/'+f},html=b.render(s,env)
 // DOCX 消散未过24小时 occurs in these 19 paths, not in every spiritual sight.
 if (!['09','20','21'].includes(f.slice(-5,-3))) {
   const limits=s.split('\n').filter(line=>/рассе.*24 часов/.test(line))
   if(limits.length!==1 || !/(?:менее|меньше) 24 часов/.test(limits[0])) throw Error('Порог видимости духов: '+f)
 }
 const groups={'01':[3],'02':[8,2],'03':[3],'04':[2,8,2,9,9,2],'05':[6,10,5,7,7],'06':[2,4,3,6,4],'08':[5],'09':[2],'10':[5,4,4],'11':[5,5,2,2],'12':[2,3,3,4,4,3,3],'13':[3,2,2,2,3],'14':[5,2,2,3,7,2],'15':[2,4,2,3,2,2,2,5,3],'16':[6,4,4,11],'17':[6,2,3,2],'18':[2,6,5,4,5,5],'19':[8,5,3,4,10],'20':[10,7,3,4,4,2,4,10],'21':[2,4,3,5],'22':[3,6,3,2,6]}
 const expectedGroups=groups[f.slice(-5,-3)]
 if(expectedGroups && env.options?.join()!==expectedGroups.join())throw Error('Проверьте вложенные варианты '+f+' (ожидалось '+expectedGroups+', получено '+env.options+')')
 const plain=h=>h.replace(/<[^>]+>/g,'')
 if(plain(before[f])!==plain(html))throw Error(f)
 for (const [tag,id] of html.matchAll(/<p\b[^>]* data-ability="([^"]+)"[^>]*>/g)) {
   const parent = id.match(/^(.+-ability-\d+(?:-\d+)*)-\d+$/)?.[1]
   if (parent && !tag.includes('data-ability-parent="'+parent+'"')) throw Error('Нет связи '+id)
 }
 ids.push(...html.matchAll(/data-ability="([^"]+)"/g))
}
const catalog = JSON.parse(fs.readFileSync('docs/.vitepress/abilities.json','utf8'))
const expected=Object.values(catalog).flatMap(Object.values)
const actual=ids.map(m=>m[1])
if(Object.keys(before).length!==22 || new Set(actual).size!==actual.length || actual.sort().join()!==expected.sort().join())throw Error('Проверьте границы способностей: '+expected.filter(id=>actual.filter(value=>value===id).length!==1).join(', '))
console.log('Текст сохранён во всех 22 путях. Уникальных способностей:',actual.length)

const byId = new Map(Object.values(catalog).flatMap(group =>
  Object.entries(group).map(([label, id]) => [id, label])))
// A nested spell retains its group ID as the prefix, e.g. ability-4-1.
for (const [key, group] of Object.entries(catalog)) {
  const local = new Set(Object.values(group))
  for (const id of local) {
    const parent = id.match(/^(.+-ability-\d+(?:-\d+)*)-\d+$/)?.[1]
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
  for (const id of Object.values(group)) if (!ledger.has(id)) throw Error('Нет источника: ' + id)
}
console.log('Уникальных записей с источником:', ledger.size)
