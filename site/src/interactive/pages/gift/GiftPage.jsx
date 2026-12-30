import { useEffect, useLayoutEffect, useState } from 'react'
import { AudioPlayer } from '../../components/AudioPlayer.jsx'
import { SiteFooter } from '../../components/SiteFooter.jsx'
import { SiteHeader } from '../../components/SiteHeader.jsx'
import { CODES } from '../../content/quizCodes.js'
import { useHref } from '../../links.jsx'
import audio from '../../../../data/gift-audio.json'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
const STEPS = ['Найди место, где тебя не потревожат.', 'Надень наушники и сядь удобно.', 'Слушай до конца, не оценивая себя.']

/** Подарок после теста: gift.html?code=pain. Записи: data/gift-audio.json. Вид: .gift в polish.css. */
export function GiftPage() {
  const href = useHref()
  const [id, setId] = useState(null)
  // код известен только в браузере, в готовом HTML страница без него
  useIsoLayoutEffect(() => {
    const value = new URLSearchParams(window.location.search).get('code')
    if (Object.hasOwn(CODES, value)) setId(value)
  }, [])
  const code = id ? CODES[id] : null
  const file = id ? audio[id] || audio.all : null
  return (
    <main id="main" className="gift-page relative w-full flex flex-col items-start bg-bg-page">
      <SiteHeader />
      <div className="gift">
        <div className="gift-top">
          <p className="gift-label">твой подарок</p>
          <h1>Практика для тебя</h1>
          <p className="gift-lead">{code
            ? 'Она подобрана по результату теста. Слушай, когда будет удобно.'
            : 'Она подбирается по результату теста. Ответь на девять вопросов, и практика откроется здесь.'}</p>
        </div>
        {code ? (
          <>
            <div className="gift-card">
              <div className={`gift-art ${code.art}`} data-in="" aria-hidden="true"></div>
              <div className="gift-body">
                <div>
                  <h2>{code.name}</h2>
                  <p className="gift-subtitle">{code.subtitle}</p>
                </div>
                <AudioPlayer key={id} src={file ? href(`/${file}`) : null} title={`Практика в подарок: ${code.name}`} />
                <ol>{STEPS.map((text) => <li key={text}>{text}</li>)}</ol>
              </div>
            </div>
            <div className="gift-next">
              <div>
                <h2>Полная практика «{code.name.replace(' ', '\u00a0')}»</h2>
                <p>52 минуты, $39</p>
              </div>
              <a className="gift-button" href={href('/practice.html#codes')}>Посмотреть практику</a>
            </div>
            <a className="gift-back" href={href('/quiz.html#result')}>Вернуться к результату теста</a>
          </>
        ) : <a className="gift-button" href={href('/quiz.html')}>Пройти тест</a>}
      </div>
      <SiteFooter />
    </main>
  )
}
