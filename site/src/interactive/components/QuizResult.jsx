import { useEffect, useRef } from 'react'
import { CODES, quizResult } from '../content/quizCodes.js'
import formConfig from '../../../data/form-config.json'

/** Итог теста: код состояния, что он значит и следующий шаг. Размеры и цвета: .quiz-result в polish.css. */
export function QuizResult({ answers, onRestart }) {
  const heading = useRef(null)
  const [first, second] = quizResult(answers)
  const code = CODES[first]

  // на телефоне последний вопрос прокручен вниз: показываем итог с начала и переводим к нему фокус
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [])

  // способ выдачи практики не выбран: пока кнопка открывает письмо с названием кода
  const gift = `mailto:${formConfig.fallbackEmail}?subject=${encodeURIComponent(`Практика в подарок: ${code.name}`)}`
    + `&body=${encodeURIComponent(`Здравствуйте! Мой результат теста: ${code.name}. Хочу получить практику в подарок.`)}`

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
          <div className="quiz-result-actions">
            <a className="quiz-result-gift" href={gift}>Получить практику в подарок</a>
            <button type="button" className="quiz-result-restart" onClick={onRestart}>Пройти заново</button>
          </div>
          <p className="quiz-result-note">Тест помогает заметить своё состояние. Это не диагноз.</p>
        </div>
      </div>
    </div>
  )
}
