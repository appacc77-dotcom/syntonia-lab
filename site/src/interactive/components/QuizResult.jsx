import { useEffect, useRef } from 'react'
import { CODES, quizResult } from '../content/quizCodes.js'
import { useHref } from '../links.jsx'

// Практика по коду после теста: половина обычной цены.
const OFFER = { price: '$19.50', full: '$39' }

/** Итог теста: код состояния, что он значит и следующий шаг. Размеры и цвета: .quiz-result в polish.css. */
export function QuizResult({ answers, onRestart }) {
  const href = useHref()
  const heading = useRef(null)
  const [first, second] = quizResult(answers)
  const code = CODES[first]

  // на телефоне последний вопрос прокручен вниз: показываем итог с начала и переводим к нему фокус
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="quiz-result">
      <h1 ref={heading} tabIndex={-1} className="quiz-result-label">Твой текущий код</h1>
      <div className="quiz-result-card">
        {/* data-in: картинка появляется по действию, отложенная загрузка ей не нужна */}
        <div className={`quiz-result-art ${code.art}`} data-in="" aria-hidden="true"></div>
        <div className="quiz-result-body">
          <div>
            <h2 className="quiz-result-name">{code.name}</h2>
            <p className="quiz-result-subtitle">{code.subtitle}</p>
          </div>
          {code.text.map((text) => <p key={text} className="quiz-result-text">{text}</p>)}
          {second ? <p className="quiz-result-second">Рядом звучит: {CODES[second].name}</p> : null}
          <div className="quiz-offer">
            <p className="quiz-offer-label">Твоя практика</p>
            <h3>«{code.name.replace(' ', '\u00a0')}. {code.subtitle}»</h3>
            <p className="quiz-offer-meta">52 минуты, доступ 12 месяцев</p>
            <p className="quiz-offer-price"><strong>{OFFER.price}</strong> <s aria-label={`Обычная цена ${OFFER.full}`}>{OFFER.full}</s> <span>скидка 50% после теста</span></p>
            <a className="quiz-result-gift" href={href(`/checkout-confirm.html?code=${first}`)}>Купить практику</a>
          </div>
          <button type="button" className="quiz-result-restart" onClick={onRestart}>Пройти заново</button>
          <p className="quiz-result-note">Тест помогает заметить своё состояние. Это не диагноз.</p>
        </div>
      </div>
    </div>
  )
}
