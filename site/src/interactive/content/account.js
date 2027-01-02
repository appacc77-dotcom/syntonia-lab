// Пример данных личного кабинета. Вход, покупки и хранение ещё не подключены: имя, даты и суммы вымышленные.
// Когда появится сервер, страницы pages/account/** получают этот же объект из ответа, вид не меняется.
import { FREE } from './freePractices.js'
import { PACKAGES } from './packages.js'
import { giftFor } from './quizGift.js'

const BOUGHT = 'доступ до 20 ноября 2027'
const FOREVER = 'доступ без срока'
const FULL = Object.fromEntries([...PACKAGES.codes.items, ...PACKAGES['full-life'].items].map((item) => [item.id, item]))

/** Страница купленной практики: practice-detail.html?id=<ключ>. */
export const PAID = FULL
export const isCode = (id) => PACKAGES.codes.items.some((item) => item.id === id)

const paid = (id, tag, group, access = BOUGHT) => ({ ...FULL[id], tag, group, access, to: `/practice-detail.html?id=${id}` })
const free = (id, tag = 'Бесплатная практика', item = FREE[id]) => ({ id, name: item.name, text: item.subtitle, time: item.time, art: item.art, tag, group: 'free', access: FOREVER, to: `/practice-${id}.html` })
const LIFE = 'Коллекция «Жить в полную силу»'
const giftId = Object.keys(FREE).find((id) => FREE[id] === giftFor('pain'))

export const ACCOUNT = {
  user: { name: 'Анна', surname: 'Петрова', email: 'anna@example.com', phone: '+7 900 000-00-00' },
  listening: { ...FULL.pain, done: 18 * 60 + 20, total: 52 * 60, label: 'Прослушано 18:20 из 52:00', to: '/practice-detail.html?id=pain' },
  book: { name: 'Коды построения реальности. 7\u00a0состояний жизни', place: 'Глава 3 · Код Страха', done: 3, total: 21, to: '/library/book.html' },
  quiz: { date: '20 ноября 2026', name: 'Код Боли', text: 'Сейчас твою реальность во многом строит код Боли.', past: [['20 ноября 2026', 'Код Боли'], ['18 октября 2026', 'Код Страха']] },
  collections: {
    'full-life': { access: 'доступ до 20 ноября 2027', done: 2, current: '18:20 из 52:00' },
    codes: { access: 'доступ до 3 марта 2028', done: 3, current: '12:40 из 52:00' },
  },
  practices: [
    paid('pain', 'Код состояния · куплено', 'single'),
    free(giftId, 'Подарок за тест · Код Боли'),
    paid('rift', LIFE, 'pack'),
    paid('more', LIFE, 'pack'),
    free('evening'),
    paid('closeness', LIFE, 'pack'),
    paid('stand', LIFE, 'pack'),
    free('anxiety'),
    free('release'),
    paid('body', LIFE, 'pack'),
  ],
  starter: [free('evening'), free('anxiety'), free('release')],
  history: [
    { date: '22 ноября 2026', name: 'Программа 3 встречи', note: 'встречи · счёт за программу', sum: '$650', group: 'meeting', status: 'ожидает оплаты' },
    { date: '20 ноября 2026', name: 'Код Боли. Возвращение к себе', note: 'практика · доступ до 20 ноября 2027', sum: '$39', group: 'practice', status: 'оплачено' },
    { date: '20 ноября 2026', name: 'Жить в полную силу', note: 'коллекция · 7 практик · доступ до 20 ноября 2027', sum: '$240', group: 'practice', status: 'оплачено' },
    { date: '18 ноября 2026', name: 'Индивидуальная мастер-сессия', note: 'встреча · 25 ноября, 15:00 · 2 часа', sum: '$230', group: 'meeting', status: 'оплачено' },
    { date: '20 октября 2026', name: 'Точка входа', note: 'встреча · 30 октября, 12:00 · 30 минут', sum: '$50', group: 'meeting', status: 'возврат' },
  ],
}
