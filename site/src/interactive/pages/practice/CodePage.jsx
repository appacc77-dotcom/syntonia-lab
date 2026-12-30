import { PACKAGES } from '../../content/packages.js'
import { CODES } from '../../content/quizCodes.js'
import { OFFER } from '../../content/quizOffer.js'
import { BackLink, Cover, PpButton, PracticeShell } from './PracticeShell.jsx'

/** Страница платной практики. Пока одна: тексты «Что меняется» в макете есть только для Кода Боли. */
const DETAILS = {
  pain: {
    lead: 'Мягкое принятие боли и путь к целостности.',
    quote: 'Боль порождает новую боль — пока остаётся тем, из чего ты смотришь на жизнь.',
    title: 'Что меняется, когда боль исцеляется глубинно?',
    gives: [
      ['Тяжесть отпускает', 'Боль перестаёт управлять твоими реакциями и решениями.'],
      ['Узел распускается', 'Сценарий, который повторялся годами, теряет над тобой силу.'],
      ['Место для нового', 'Для других реакций, других отношений, другого ощущения себя.'],
      ['Возвращается опора', 'Контакт с собой и чувство внутренней целостности.'],
    ],
  },
}

function CodePage({ id }) {
  const code = CODES[id]
  const item = DETAILS[id]
  return (
    <PracticeShell>
      <div className="pp-in">
        <BackLink to="/practice.html#codes" />
        <div className="pp-hero">
          <Cover art="bg-[url(/assets/img-cover-pain.jpg)]" />
          <div className="pp-info">
            <p className="pp-label">Код состояния · 52&nbsp;минуты</p>
            <h1>{code.name}</h1>
            <p className="pp-subtitle">{code.subtitle}</p>
            <p className="pp-lead">{item.lead}</p>
            <div className="pp-buy">
              <p className="pp-price">{OFFER.full}</p>
              <PpButton to={`/checkout-confirm.html?code=${id}`}>Купить практику</PpButton>
            </div>
          </div>
        </div>
        <p className="pp-quote">{item.quote}</p>
        <section className="pp-gives pp-gives-4">
          <h2>{item.title}</h2>
          <ol>
            {item.gives.map(([title, text], index) => (
              <li key={title}><span className="pp-number" aria-hidden="true">0{index + 1}</span><h3>{title}</h3><p>{text}</p></li>
            ))}
          </ol>
        </section>
      </div>
      <section className="pp-sand">
        <div className="pp-in">
          <h2>Эта практика есть в пакетах</h2>
          <div className="pp-deeper">
            {['codes', 'space'].map((key) => (
              <div key={key}>
                <h3>{PACKAGES[key].name}</h3>
                <p>{PACKAGES[key].count} · доступ на 12&nbsp;месяцев<br /><span className="pp-price">{PACKAGES[key].price} <small>вместо <s>{PACKAGES[key].full}</s></small></span></p>
                <PpButton to={`/package-${key}.html`}>Открыть пакет</PpButton>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PracticeShell>
  )
}

export const PracticePainPage = () => <CodePage id="pain" />
