import abilities from './abilities.json' with { type: 'json' }

// Path number is independent of translated titles. Only alter presentation.
export function pathTypography(md) {
  md.core.ruler.after('inline', 'path-typography', ({ tokens, env }) => {
    const file = env.relativePath?.match(/(?:^|\/)(chapter-10-(\d\d)\.md)$/)
    if (!file || +file[2] < 1 || +file[2] > 22) return
    let entries, prefixes = []
    const ancestors = []
    for (let i = 0; i < tokens.length; i++) {
      const block = tokens[i], line = tokens[i+1]
      // A multi-paragraph option owns its examples, conditions and sublists.
      if (block.type === 'ordered_list_open' && block.level === 0) {
        let count = 0, paragraphs = 0
        for (let j = i + 1; j < tokens.length && tokens[j].level > 0; j++) {
          if (tokens[j].level === 1 && tokens[j].type === 'list_item_open') count++
          if (tokens[j].level === 2 && tokens[j].type === 'paragraph_open') paragraphs++
        }
        if (count > 1 && paragraphs > count) block.attrJoin('class','path-options path-'+file[2])
      }
      if (block.type === 'list_item_close') ancestors.length = Math.min(ancestors.length, (block.level+1)/2)
      if (line?.type !== 'inline') continue
      if (block.tag === 'h1') block.attrJoin('class','path-title path-'+file[2])
      if (block.tag === 'h2') {
        ancestors.length = 0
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
      const match = Object.hasOwn(entries ?? {}, key) && entries[key]
      // A named choice can have its own ID inside the parent's Markdown list.
      const depth = match ? match.split('-ability-')[1].split('-').length - 1 : 0
      const parent = depth ? match.slice(0, match.lastIndexOf('-')) : undefined
      const id = (block.level === depth * 2 || (depth === 1 && block.level === 0))
        && (!depth || ancestors[depth - 1] === parent) && match
      if (id) {
        ancestors.length = depth
        ancestors.push(id)
        if (parent) block.attrSet('data-ability-parent', parent)
      }
      if (block.tag === 'p' && !id && strong?.type !== 'strong_open') continue
      block.attrJoin('class','path-'+file[2])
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
      block.attrJoin('class', depth ? 'path-subability' : 'path-ability')
      block.attrSet('data-ability',id)
    }
  })
}
