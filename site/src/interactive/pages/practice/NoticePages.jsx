import { useEffect, useState } from 'react'
import { OrderKind, OrderName, OrderPrice } from '../../components/CheckoutOrder.jsx'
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
