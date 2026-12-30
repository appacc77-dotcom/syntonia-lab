// Пакеты: страницы пакетов и страница оплаты (checkout-confirm.html?code=<ключ>).
// Цены и названия меняются здесь. На карточках «Практик» они повторены в generated/pages/practice/Section06.jsx.
// Ключи не должны совпадать с quizCodes.js и deepPractices.js.
import { DEEP } from './deepPractices.js'
import { CODES } from './quizCodes.js'

const deep = (id, text, art) => ({ id, name: DEEP[id], text, art, time: '52 минуты' })

const code = (id, text) => ({ id, name: `${CODES[id].name}. ${CODES[id].subtitle}`, text, art: COVERS[id], time: '52 минуты' })
const COVERS = {
  warm: 'bg-[url(/assets/img-cover-warm.jpg)]',
  pain: 'bg-[url(/assets/img-cover-pain.jpg)]',
  fear: 'bg-[url(/assets/img-cover-fear.jpg)]',
  anger: 'bg-[url(/assets/img-cover-anger.jpg)]',
  indig: 'bg-[url(/assets/img-cover-indig.jpg)]',
  pride: 'bg-[url(/assets/img-cover-pride.jpg)]',
  lost: 'bg-[url(/assets/img-cover-lost.jpg)]',
}

const CODE_ITEMS = [
  code('warm', 'Внутреннее тепло как источник силы.'),
  code('pain', 'Мягкое принятие боли и путь к целостности.'),
  code('fear', 'Освободиться от страха и вернуть движение.'),
  code('anger', 'Энергия гнева — в созидание и ясность.'),
  code('indig', 'Отпустить внутренний спор и освободиться от прошлого.'),
  code('pride', 'Смягчить внутреннюю дистанцию и вернуть живой контакт.'),
  code('lost', 'Собрать внимание и увидеть следующий шаг.'),
]

const DEEP_ITEMS = [
  deep('rift', 'Когда кажется, что сил больше нет. Как найти опору и выйти из тупика.', 'bg-[url(/assets/img-cover-rift.jpg)]'),
  deep('more', 'Снять внутренние ограничения и открыть поток возможностей.', 'bg-[url(/assets/img-cover-more.jpg)]'),
  deep('closeness', 'Увидеть и отпустить, что мешает быть рядом и быть собой.', 'bg-[url(/assets/img-cover-closeness.jpg)]'),
  deep('stand', 'Научиться опираться на себя и сохранять устойчивость.', 'bg-[url(/assets/img-cover-stand.jpg)]'),
  deep('body', 'Понять сигналы тела и восстановить диалог с собой.', 'bg-[url(/assets/img-cover-body.jpg)]'),
  deep('higher', 'Практика соединения с источником поддержки и смысла.', 'bg-[url(/assets/img-cover-higher.jpg)]'),
  deep('joy', 'Найти то, что вдохновляет, и позволить себе жить в этом.', 'bg-[url(/assets/img-cover-joy.jpg)]'),
]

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
    items: DEEP_ITEMS,
  },
  codes: {
    name: 'Коды построения реальности',
    lead: '7 глубоких состояний для внутренней работы и изменений.',
    count: '7 практик',
    price: '160 $',
    full: '214 $',
    order: { price: '$160', full: '$214' },
    art: 'bg-[url(/assets/img-cover-package.jpg)]',
    question: 'Хочешь пройти все 7 кодов в своём ритме?',
    items: CODE_ITEMS,
  },
  space: {
    name: 'Пространство практик Syntonia',
    lead: 'Все платные практики и ещё одна, которая есть только в этом пакете.',
    count: '15 практик',
    price: '360 $',
    full: '460 $',
    order: { price: '$360', full: '$460' },
    art: 'bg-[url(/assets/img-cover-package.jpg)]',
    dark: true,
    exclusive: { name: 'Войти в своё желаемое будущее', text: 'Увидеть своё желаемое будущее ясно и почувствовать его, а не только представить.', art: 'bg-[url(/assets/img-cover-future.jpg)]' },
    question: 'Хочешь всё пространство практик и путь в своё желаемое будущее?',
    groups: [['Коды построения реальности', CODE_ITEMS], ['Жить в полную силу', DEEP_ITEMS]],
  },
}
