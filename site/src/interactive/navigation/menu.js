/**
 * Меню сайта — единственный список. Из него собираются и ряд пунктов в шапке, и панель бургера.
 *
 * id      короткое имя пункта
 * href    адрес страницы
 * label   название в панели
 * short   название в шапке, если оно отличается
 * group   группа в панели
 * header  true — пункт стоит в шапке; порядок в шапке = порядок в списке
 *
 * После любой правки: npm run header:fit (пересчитает ширины), затем npm run deploy.
 * Подробно: docs/HEADER.md
 */
export const MENU = [
  // «Главная» только в панели: в шапке на неё ведёт логотип.
  { id: 'home', href: '/', label: 'Главная', group: 'О проекте' },
  { id: 'method', href: '/method.html', label: 'Метод', group: 'О проекте', header: true },
  { id: 'masters', href: '/masters.html', label: 'Мастера', group: 'О проекте', header: true },
  { id: 'quiz', href: '/quiz.html', label: 'Понять себя', group: 'Практика', header: true },
  { id: 'practice', href: '/practice.html', label: 'Пространство практики', short: 'Практика', group: 'Практика', header: true },
  { id: 'library', href: '/library.html', label: 'Все материалы', short: 'Библиотека', group: 'Библиотека', header: true },
  { id: 'book', href: '/library/book.html', label: 'Читать книгу', group: 'Библиотека' },
]

/**
 * Сколько первых пунктов держатся в шапке вместе. Пункты после них уходят в бургер по одному с конца;
 * когда перестают помещаться и эти, уходят все сразу. Сейчас граница — «Понять себя».
 */
export const KEEP_TOGETHER = 3

/** Кнопка-призыв: стоит в шапке, на узком экране переезжает вниз панели. */
export const CTA = { href: '/booking.html', label: 'Личная встреча' }

/** Ссылки в панели личного кабинета, пока он не работает. */
export const ACCOUNT_LINKS = ['practice', 'book']

export const HEADER_ITEMS = MENU.filter((item) => item.header)
