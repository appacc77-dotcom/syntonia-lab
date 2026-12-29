import { useState } from 'react'
import { useHref } from '../links.jsx'

const TEXT = "text-text-secondary font-['Golos_Text'] text-[10px] font-normal leading-[15px]"
const BOX = 'consent-box w-full max-w-[12px] min-h-[12px] rounded-[2.4px] bg-text-on-image'
const LINK = 'consent-link'

/** Согласия и кнопка оплаты. Первая отметка обязательна: до неё кнопка неактивна. */
export function CheckoutConsent() {
  const href = useHref()
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState(false)

  const pay = (event) => {
    if (agreed) return
    setError(true)
    event.currentTarget.closest('main').querySelector('#consent-terms').focus()
  }

  return (
    <>
      <div className="self-stretch min-h-[76px] w-full max-w-[456px] flex flex-col gap-space-s items-start relative" data-node="10655">
        <div className="self-stretch min-h-[30px] w-full max-w-[456px] flex flex-row gap-1 items-center relative" data-node="10656">
          <input id="consent-terms" type="checkbox" required className={BOX} data-node="10657" checked={agreed}
            aria-invalid={error || undefined} aria-describedby={error ? 'consent-error' : undefined}
            onChange={(event) => { setAgreed(event.target.checked); setError(false) }} />
          <p className={`flex-1 w-full max-w-[440px] ${TEXT}`} data-node="10658">
            <label htmlFor="consent-terms">
              Мне исполнилось 18 лет. Принимаю <a className={LINK} href={href('/legal-terms.html')}>Условия использования и продажи</a> и подтверждаю ознакомление с <a className={LINK} href={href('/legal-refund.html')}>Политикой возвратов</a>.
            </label>
          </p>
        </div>
        {error ? <p id="consent-error" className={`consent-error ${TEXT}`} role="alert">Отметьте согласие, чтобы перейти к оплате</p> : null}
        <div className="self-stretch min-h-[15px] w-full max-w-[456px] flex flex-row gap-1 items-center relative" data-node="10659">
          <input id="consent-news" type="checkbox" className={BOX} data-node="10660" />
          <p className={`flex-1 w-full max-w-[440px] ${TEXT} [white-space:nowrap]`} data-node="10661">
            <label htmlFor="consent-news">Хочу получать новости и предложения Syntonia по email</label>
          </p>
        </div>
        <p className={`flex-1 w-full max-w-[440px] h-[15px] ${TEXT} [white-space:nowrap]`} data-node="10662">
          Как мы обрабатываем данные — в <a className={LINK} href={href('/legal-privacy.html')}>Политике конфиденциальности</a>.
        </p>
      </div>
      {/* Stripe не подключён: data-note показывает сообщение вместо перехода (site-links.js) */}
      <button type="button" className={`consent-pay self-stretch min-h-[61px] w-full max-w-[456px] flex flex-row gap-space-s py-space-m px-space-l justify-center items-center rounded-(--radius-s) relative ${agreed ? 'cursor-pointer [background:url(/assets/img-dcecf0bcc4.png)_center_/_cover]' : 'bg-[#A9A48C]'}`}
        data-node="10663" aria-disabled={!agreed} data-note={agreed ? 'Оплата появится после подключения Stripe' : undefined} onClick={pay}>
        <span className="text-text-on-image font-['Golos_Text'] text-[17px] font-normal leading-[29px] [white-space:nowrap] tracking-[0.03em]" data-node="10664">Перейти к оплате</span>
      </button>
    </>
  )
}
