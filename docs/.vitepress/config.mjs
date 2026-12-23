import { pathTypography } from './path-typography.mjs'
import { defineConfig } from 'vitepress'
const chapters = ['Предисловие','Проверки','Характеристики','Навыки и профессии','Стать Потусторонним','Бой','Особые дополнения','Потусторонние предметы','Ритуальная магия']
const paths = ['Шута · Провидец','Ученика','Ошибки · Мародёр','Мечтателя · Зритель','Тирана · Моряк','Солнца · Бард','Читателя','Повешенного · Проситель Секретов','Смерти · Собиратель Трупов','Ночи · Бессонный','Бога Сражений · Воин','Чёрного Императора · Адвокат','Арбитра','Красного Жреца · Охотник','Демонессы · Ассасин','Бездны · Преступник','Мутанта · Заключённый','Жреца Тайн','Совершенного · Эрудит','Луны · Аптекарь','Земли · Земледелец','Судьбы · Монстр']
const baseInput = process.env.READER_BASE || '/'
const base = '/' + baseInput.split('/').filter(Boolean).join('/') + (baseInput.split('/').filter(Boolean).length ? '/' : '')
export default defineConfig({
  lang: 'ru-RU', title: 'Повелитель Тайн — правила', description: 'Рабочий перевод китайской НРИ', base,
  cleanUrls: true, lastUpdated: false, ignoreDeadLinks: false,
  markdown: {
    html: false,
    config(md) {
      pathTypography(md)
      // Preserve standalone legacy links without enabling raw HTML in book text.
      md.core.ruler.after('inline', 'legacy-book-anchors', ({ tokens }) => {
        for (let i = 1; i < tokens.length - 1; i++) {
          const token = tokens[i]
          if (token.type !== 'inline' || tokens[i - 1].type !== 'paragraph_open' ||
              tokens[i + 1].type !== 'paragraph_close') continue
          const match = /^<a id="([а-яёa-z0-9-]+)"><\/a>$/u.exec(token.content)
          if (!match) continue
          tokens[i - 1].hidden = tokens[i + 1].hidden = true
          token.children = [new token.constructor('html_inline', '', 0)]
          token.children[0].content = `<a id="${match[1]}"></a>`
        }
      })
      md.renderer.rules.table_open = () => '<div class="reader-table" role="region" aria-label="Таблица" tabindex="0"><table>\n'
      md.renderer.rules.table_close = () => '</table></div>\n'
    }
  },
  themeConfig: {
    siteTitle: 'Повелитель Тайн',
    search: { provider: 'local', options: { locales: { root: { translations: { button: { buttonText: 'Поиск', buttonAriaLabel: 'Поиск по книге' }, modal: { noResultsText: 'Ничего не найдено', resetButtonTitle: 'Очистить', footer: { selectText: 'выбрать', navigateText: 'перейти', closeText: 'закрыть' } } } } } } },
    nav: [{text:'Главная',link:'/'},{text:'Моё чтение',link:'/reader'},{text:'Начать чтение',link:'/book/chapter-01'}],
    sidebar: [
      {text:'Введение и оглавление',link:'/book/frontmatter'},
      {text:'Уточнения для игры',link:'/book/table-rulings'},
      {text:'История изменений правил',link:'/book/rule-history'},
      {text:'Главы 1–9',collapsed:true,items:chapters.map((text,i)=>({text:`${i+1}. ${text}`,link:`/book/chapter-${String(i+1).padStart(2,'0')}`}))},
      {text:'Пути',collapsed:true,items:paths.map((name,i)=>({text:`Путь ${name}`,link:`/book/chapter-10-${String(i+1).padStart(2,'0')}`}))},
      {text:'Главы 11–15',collapsed:true,items:[{text:'11. Проявление формы мифического существа',link:'/book/chapter-11'},{text:'12. Особые области',link:'/book/chapter-12'},{text:'13. Сверхъестественные существа',link:'/book/chapter-13'},{text:'14. Дневник Скрытого Мудреца',link:'/book/chapter-14'},{text:'15. Смена Последовательности',link:'/book/chapter-15'},{text:'Дополнительные материалы',link:'/book/appendices'}]}
    ],
    outline: { level: [2, 3], label: 'На этой странице' },
    docFooter: { prev: 'Назад', next: 'Далее' }, returnToTopLabel: 'Наверх', sidebarMenuLabel: 'Оглавление', darkModeSwitchLabel: 'Тема'
  }
})
