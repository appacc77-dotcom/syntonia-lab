import { useEffect, useState } from 'react'
import { OrderKind, OrderName, OrderPrice } from '../../components/CheckoutOrder.jsx'
import { useHref } from '../../links.jsx'
import { BackLink, PpButton, PracticeShell } from './PracticeShell.jsx'

/** Оплата не прошла: сюда вернёт платёжный сервис, заказ в адресе ?code=… */
export function PaymentFailedPage() {
  // тот же заказ: код и скидка остаются в адресе
  const [query, setQuery] = useState('')
  useEffect(() => setQuery(window.location.search), [])
  return (
    <PracticeShell>
      <div className="pp-in pp-notice">
        <p className="pp-label">Оплата не завершена</p>
        <h1>Оплата не прошла</h1>
        <p className="pp-lead">Окно оплаты было закрыто или банк отклонил платёж. Можно попробовать ещё раз.</p>
        <div className="pp-order">
          <p className="pp-label"><OrderKind /></p>
          <p className="pp-order-name"><OrderName /></p>
          <p className="pp-label">к оплате</p>
          <p className="pp-order-name"><OrderPrice /></p>
        </div>
        <div className="pp-buy">
          <PpButton to={`/checkout-confirm.html${query}`}>Попробовать ещё раз</PpButton>
          <BackLink>Вернуться к практикам</BackLink>
        </div>
        <p className="pp-note">Если деньги списались, а доступ не открылся, напиши нам: <a href="mailto:hello@syntonia.ru">hello@syntonia.ru</a></p>
      </div>
    </PracticeShell>
  )
}

/** Вопрос: письмо или форма. Форма заработает вместе с формой записи. */
export function QuestionPage() {
  const href = useHref()
  const [sent, setSent] = useState(false)
  return (
    <PracticeShell>
      <div className="pp-in pp-notice pp-ask">
        <p className="pp-label">Есть вопрос?</p>
        <h1>Задать вопрос</h1>
        <p className="pp-lead">Выбери, как удобнее: письмом на почту или через форму.</p>
        <div className="pp-order">
          <p className="pp-order-name">Написать на почту</p>
          <p><a href="mailto:hello@syntonia.ru">hello@syntonia.ru</a></p>
        </div>
        <p className="pp-or"><span>или через форму</span></p>
        <form data-m3-form="question" onSubmit={(event) => { event.preventDefault(); setSent(true) }}>
          <label><span className="pp-label">Имя</span><input required name="name" autoComplete="name" placeholder="Твоё имя" /></label>
          <label><span className="pp-label">Email</span><input required type="email" name="email" autoComplete="email" placeholder="Твой email" /></label>
          <label><span className="pp-label">Вопрос</span><textarea required name="question" rows="4" placeholder="Напиши, что хочешь узнать"></textarea></label>
          <label className="pp-agree"><input required type="checkbox" name="agree" /><span>Соглашаюсь с <a href={href('/legal-privacy.html')}>политикой конфиденциальности</a> и <a href={href('/legal-consent.html')}>обработкой персональных данных</a></span></label>
          <button className="pp-button [background:url(/assets/img-dcecf0bcc4-366x66.webp)_center_/_cover]">Отправить вопрос</button>
          <p className="pp-note" role="status">{sent ? 'Форма пока не подключена. Напиши нам на hello@syntonia.ru' : ''}</p>
        </form>
      </div>
    </PracticeShell>
  )
}
