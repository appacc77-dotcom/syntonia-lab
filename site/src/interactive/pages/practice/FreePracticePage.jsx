import { AudioPlayer } from '../../components/AudioPlayer.jsx'
import { FREE } from '../../content/freePractices.js'
import { useHref } from '../../links.jsx'
import { BackLink, Cover, PpButton, PracticeShell } from './PracticeShell.jsx'

/** Бесплатная практика: слушать можно сразу, без регистрации. Тексты: content/freePractices.js. */
function FreePracticePage({ id }) {
  const href = useHref()
  const item = FREE[id]
  return (
    <PracticeShell>
      <div className="pp-in">
        <BackLink />
        <div className="pp-hero">
          <Cover art={item.art} />
          <div className="pp-info">
            <p className="pp-label">Бесплатная практика · {item.time}</p>
            <h1>{item.name}</h1>
            <p className="pp-subtitle">{item.subtitle}</p>
            <p className="pp-note">Практика целиком, без регистрации</p>
            <AudioPlayer src={item.audio ? href(`/${item.audio}`) : null} title={`Практика: ${item.name}`} />
          </div>
        </div>
        <section className="pp-gives">
          <h2>Что даёт эта практика</h2>
          <ol>
            {item.gives.map(([title, text], index) => (
              <li key={title}><span className="pp-number" aria-hidden="true">0{index + 1}</span><h3>{title}</h3><p>{text}</p></li>
            ))}
          </ol>
        </section>
      </div>
      <section className="pp-sand">
        <div className="pp-in">
          <h2>Когда захочется пойти глубже</h2>
          <div className="pp-deeper">
            <div><h3>Практики для глубокой работы</h3><p>7 авторских аудиопрактик, каждая&nbsp;$39</p><PpButton to="/practice.html#deep">Смотреть практики</PpButton></div>
            <div><h3>Коды состояний</h3><p>7 кодов, каждый&nbsp;$39</p><PpButton to="/practice.html#codes">Смотреть коды</PpButton></div>
          </div>
        </div>
      </section>
    </PracticeShell>
  )
}

export const PracticeAnxietyPage = () => <FreePracticePage id="anxiety" />
export const PracticeReleasePage = () => <FreePracticePage id="release" />
export const PracticeStrengthPage = () => <FreePracticePage id="strength" />
export const PracticeEveningPage = () => <FreePracticePage id="evening" />
