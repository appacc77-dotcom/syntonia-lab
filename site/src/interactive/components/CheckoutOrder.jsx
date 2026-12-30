import { useEffect, useLayoutEffect, useState } from 'react'
import { CODES } from '../content/quizCodes.js'
import { OFFER } from '../content/quizOffer.js'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Заказ из адреса: ?code=pain&offer=quiz. Без offer цена обычная, без кода остаётся «Код Боли», как в макете. */
function useOrder() {
  const [order, setOrder] = useState({ id: 'pain', offer: false })
  // адрес известен только в браузере, в готовом HTML заказ по умолчанию
  useIsoLayoutEffect(() => {
    const query = new URLSearchParams(window.location.search)
    const id = query.get('code')
    if (Object.hasOwn(CODES, id)) setOrder({ id, offer: query.get('offer') === 'quiz' })
  }, [])
  return order
}

export function OrderName() {
  const code = CODES[useOrder().id]
  return `${code.name}. ${code.subtitle}`
}

export function OrderPrice() {
  if (!useOrder().offer) return `${OFFER.full} USD`
  return (
    <>
      {OFFER.price} USD <s className="order-full" aria-label={`Обычная цена ${OFFER.full}`}>{OFFER.full}</s>
      <span className="order-note">{OFFER.note}</span>
    </>
  )
}
