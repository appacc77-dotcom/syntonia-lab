// Пакеты: страницы пакетов и страница оплаты (checkout-confirm.html?code=<ключ>).
// Цены и названия меняются здесь. На карточках «Практик» они повторены в generated/pages/practice/Section06.jsx.
// Ключи не должны совпадать с quizCodes.js и deepPractices.js.
import { DEEP } from './deepPractices.js'

const deep = (id, text, art) => ({ id, name: DEEP[id], text, art, time: '52 минуты' })

export const PACKAGES = {
  'full-life': {
    name: 'Жить в\u00a0полную силу',
    lead: '7 глубоких практик для более живого контакта с собой.',
    count: '7 практик',
    price: '240 $',
    full: '314 $',
    order: { price: '$240', full: '$314' },
    art: 'bg-[url(/assets/img-cover-package.jpg)]',
    question: 'Хочешь пройти все 7 практик в своём ритме?',
    items: [
      deep('rift', 'Когда кажется, что сил больше нет. Как найти опору и выйти из тупика.', 'bg-[url(/assets/img-cover-rift.jpg)]'),
      deep('more', 'Снять внутренние ограничения и открыть поток возможностей.', 'bg-[url(/assets/img-cover-more.jpg)]'),
      deep('closeness', 'Увидеть и отпустить, что мешает быть рядом и быть собой.', 'bg-[url(/assets/img-cover-closeness.jpg)]'),
      deep('stand', 'Научиться опираться на себя и сохранять устойчивость.', 'bg-[url(/assets/img-cover-stand.jpg)]'),
      deep('body', 'Понять сигналы тела и восстановить диалог с собой.', 'bg-[url(/assets/img-cover-body.jpg)]'),
      deep('higher', 'Практика соединения с источником поддержки и смысла.', 'bg-[url(/assets/img-cover-higher.jpg)]'),
      deep('joy', 'Найти то, что вдохновляет, и позволить себе жить в этом.', 'bg-[url(/assets/img-cover-joy.jpg)]'),
    ],
  },
}
