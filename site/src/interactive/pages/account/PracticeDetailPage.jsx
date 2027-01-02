import { AudioPlayer } from '../../components/AudioPlayer.jsx'
import { PAID, isCode } from '../../content/account.js'
import { TEST_AUDIO } from '../../content/testAudio.js'
import { useHref } from '../../links.jsx'
import { BackLink, Cover, PpButton, PracticeShell } from '../practice/PracticeShell.jsx'
import { DemoNote, useParam } from './AccountShell.jsx'

const STEPS = [
  ['Подготовь пространство', 'Найди спокойное место, где тебя никто не побеспокоит.', 'Лучше всего слушать в наушниках.'],
  ['Будь с собой', 'Ты можешь остановиться в любой момент и вернуться позже.', 'Эта практика — пространство для тебя, и важно, чтобы тебе было в нём комфортно.'],
  ['Дай себе время', 'Дай себе время почувствовать изменения.', 'Запиши, что изменилось в твоём состоянии.'],
]
// Тот же текст, что в блоке «С заботой о тебе» на «Практиках».
const CARE = [
  'Перед началом оцени своё состояние по шкале 0–10. Если напряжение выше 6 из 10, отложи практику или сделай её с поддержкой.',
  'Поставь мягкий таймер на 10–15 минут, держи рядом воду и плед.',
  'Сообщи близкому, что ты в практике, или договорись о «якоре поддержки».',
  'Если в процессе становится хуже, остановись, открой глаза, сделай три длинных выдоха и сделай паузу.',
  'Если у тебя есть диагнозы, влияющие на психику, выраженная тревога или депрессия, частые флэшбэки или ты принимаешь психотропные препараты, выполняй практики только с поддержкой специалиста.',
]
const MEETINGS = [
  ['30 минут', 'Точка входа', 'Короткая встреча для прояснения запроса и понимания направления.', '$50'],
  ['2 часа', 'Индивидуальная мастер-сессия', 'Глубокая индивидуальная работа с одним запросом или конкретной темой.', '$230'],
]

/** Купленная практика в кабинете: practice-detail.html?id=<ключ кода или глубокой практики>. */
export function PracticeDetailPage() {
  const href = useHref()
  const id = useParam('id', Object.keys(PAID), 'pain')
  const item = PAID[id]
  const [name, ...rest] = item.name.split('. ')
  return (
    <PracticeShell className="cab">
      <div className="pp-in">
        <BackLink to="/account-practices.html">Мои практики</BackLink>
        <DemoNote />
        <div className="pp-hero">
          <Cover art={item.art} />
          <div className="pp-info">
            <p className="pp-label">{isCode(id) ? 'Код состояния' : 'Глубокая практика'} · {item.time}</p>
            <h1>{name}</h1>
            {rest.length ? <p className="pp-subtitle">{rest.join('. ')}</p> : null}
            <p className="pp-lead">{item.text}</p>
            <p className="pp-note">Практика целиком · доступ до 20 ноября 2027</p>
            <AudioPlayer key={id} src={href(`/${TEST_AUDIO}`)} title={`Практика: ${item.name}`} />
          </div>
        </div>
        <section className="pp-gives">
          <h2 className="sr-only">Как слушать</h2>
          <ol>{STEPS.map(([title, ...text], index) => <li key={title}><span className="pp-number" aria-hidden="true">0{index + 1}</span><h3>{title}</h3>{text.map((line) => <p key={line}>{line}</p>)}</li>)}</ol>
        </section>
        <section className="cab-care">
          <h2>Бережная практика</h2>
          <details className="cab-card"><summary><h3>С заботой о тебе</h3></summary><ul>{CARE.map((line) => <li key={line}>{line}</li>)}</ul></details>
        </section>
      </div>
      <section className="pp-sand">
        <div className="pp-in">
          <h2>Если хочется пойти дальше</h2>
          <div className="pp-deeper">
            {MEETINGS.map(([time, title, text, price]) => <div key={title}><span className="pp-label">{time}</span><h3>{title}</h3><p>{text}</p><div className="cab-price"><span className="pp-price">{price}</span><PpButton to="/booking.html">Подробнее и запись</PpButton></div></div>)}
          </div>
        </div>
      </section>
    </PracticeShell>
  )
}
