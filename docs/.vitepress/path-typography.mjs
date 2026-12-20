import abilities from './abilities.json' with { type: 'json' }

// Path number is independent of translated titles. Only alter presentation.
const hues = [273,226,46,325,207,75,248,12,183,286,26,303,87,22,340,355,151,262,62,350,136,195]
export function pathTypography(md) {
  md.core.ruler.after('inline', 'path-typography', ({ tokens, env }) => {
    const file = env.relativePath?.match(/(?:^|\/)(chapter-10-(\d\d)\.md)$/)
    if (!file || !hues[+file[2]-1]) return
    let entries, prefixes = []
    for (let i = 0; i < tokens.length; i++) {
      const block = tokens[i], line = tokens[i+1]
      if (line?.type !== 'inline') continue
      if (block.tag === 'h2') {
        entries = abilities[file[1]+':'+line.content.match(/^(\d)\./)?.[1]]
        prefixes = Object.keys(entries ?? {}).filter(key => key.startsWith('@'))
        block.attrJoin('class','path-rank')
      }
      if (!['h2','h3','p'].includes(block.tag)) continue
      const parts = line.children
      const dash = line.content.startsWith('— **') && parts[0]?.content === '— '
      const strong = dash || (parts[0]?.type === 'text' && !parts[0].content) ? parts[1] : parts[0]
      const label = line.content.match(/^(?:— )?(?:\*\*([^*]+)\*\*|([^:\n]{2,60}):)/)
      const title = (block.tag === 'h3' ? line.content : label?.[1] || label?.[2])?.replace(/[.:：]$/, '')
      // @ distinguishes repeated labels by their opening words, including unheaded prose.
      const key = prefixes.find(prefix => line.content.startsWith(prefix.slice(1))) ?? title
      const id = block.level === 0 && Object.hasOwn(entries ?? {}, key) && entries[key]
      if (block.tag === 'p' && !id && strong?.type !== 'strong_open') continue
      block.attrSet('style','--path-hue:'+hues[+file[2]-1])
      if (strong?.type === 'strong_open') strong.attrJoin('class','path-label')
      if (!id) continue
      if (dash && strong.type === 'strong_open') {
        const prefix = parts.shift()
        parts.splice(1, 0, prefix)
      }
      if (key.startsWith('@') && strong?.type !== 'strong_open') {
        block.attrJoin('class','path-prose')
      } else if (block.tag === 'p' && !label?.[1]) {
        const first = parts[0]
        if (first.type !== 'text' || !first.content.startsWith(title+':')) continue
        const open = new first.constructor('strong_open','strong',1)
        open.attrSet('class','path-label')
        const text = new first.constructor('text','',0)
        text.content = title+':'
        first.content = first.content.slice(text.content.length)
        parts.unshift(open,text,new first.constructor('strong_close','strong',-1))
      }
      block.attrJoin('class','path-ability')
      block.attrSet('data-ability',id)
    }
  })
}
