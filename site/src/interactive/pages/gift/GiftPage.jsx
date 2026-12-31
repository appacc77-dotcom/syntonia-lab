import { useEffect, useLayoutEffect, useState } from 'react'
import { AudioPlayer } from '../../components/AudioPlayer.jsx'
import { SiteFooter } from '../../components/SiteFooter.jsx'
import { SiteHeader } from '../../components/SiteHeader.jsx'
import { CODES } from '../../content/quizCodes.js'
import { giftFor } from '../../content/quizGift.js'
import { OFFER, offerHref } from '../../content/quizOffer.js'
import { useHref } from '../../links.jsx'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
const STEPS = ['Найди место, где тебя не потревожат.', 'Надень наушники и сядь удобно.', 'Слушай до конца, не оценивая себя.']

/** Подарок после теста: gift.html?code=pain. Подбор: content/quizGift.js, записи: content/freePractices.js. Вид: .gift в polish.css. */
export function GiftPage() {
  const href = useHref()
  const [id, setId] = useState(null)
  // код известен только в браузере, в готовом HTML страница без него
  useIsoLayoutEffect(() => {
    const value = new URLSearchParams(window.location.search).get('code')
    if (Object.hasOwn(CODES, value)) setId(value)
  }, [])
  const code = id ? CODES[id] : null
  const gift = id ? giftFor(id) : null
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
              <div className={`gift-art ${gift.art}`} data-in="" aria-hidden="true"></div>
              <div className="gift-body">
                <div>
                  <h2>{gift.name}</h2>
                  <p className="gift-subtitle">{gift.subtitle}, {gift.time}</p>
                </div>
                <AudioPlayer key={id} src={gift.audio ? href(`/${gift.audio}`) : null} title={`Практика в подарок: ${gift.name}`} />
                <ol>{STEPS.map((text) => <li key={text}>{text}</li>)}</ol>
              </div>
            </div>
            <div className="gift-next">
              <div>
                <h2>Практика твоего кода: «{code.name.replace(' ', '\u00a0')}»</h2>
                <p>52 минуты, <strong>{OFFER.price}</strong> <s aria-label={`Обычная цена ${OFFER.full}`}>{OFFER.full}</s>, {OFFER.note}</p>
              </div>
              <a className="gift-button" href={href(offerHref(id))}>Купить практику</a>
            </div>
            <a className="gift-back" href={href('/quiz.html#result')}>Вернуться к результату теста</a>
          </>
        ) : <a className="gift-button" href={href('/quiz.html')}>Пройти тест</a>}
      </div>
      <SiteFooter />
    </main>
  )
}
