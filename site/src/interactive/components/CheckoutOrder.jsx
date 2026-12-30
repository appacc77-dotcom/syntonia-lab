import { useEffect, useLayoutEffect, useState } from 'react'
import { DEEP } from '../content/deepPractices.js'
import { PACKAGES } from '../content/packages.js'
import { CODES } from '../content/quizCodes.js'
import { OFFER } from '../content/quizOffer.js'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Заказ из адреса: ?code=pain&offer=quiz или ?code=joy и ?code=full-life (глубокие практики и пакеты, скидки после теста нет). Без offer цена обычная, без кода остаётся «Код Боли», как в макете. */
function useOrder() {
  const [order, setOrder] = useState({ id: 'pain', offer: false })
  // адрес известен только в браузере, в готовом HTML заказ по умолчанию
  useIsoLayoutEffect(() => {
    const query = new URLSearchParams(window.location.search)
    const id = query.get('code')
    if (Object.hasOwn(CODES, id)) setOrder({ id, offer: query.get('offer') === 'quiz' })
    else if (Object.hasOwn(DEEP, id) || Object.hasOwn(PACKAGES, id)) setOrder({ id, offer: false })
  }, [])
  return order
}

export function OrderName() {
  const { id } = useOrder()
  if (DEEP[id]) return DEEP[id]
  if (PACKAGES[id]) return PACKAGES[id].name
  const code = CODES[id]
  return `${code.name}. ${code.subtitle}`
}

export function OrderKind() {
  return PACKAGES[useOrder().id] ? 'пакет' : 'практика'
}

export function OrderPrice() {
  const { id, offer } = useOrder()
  const pack = PACKAGES[id]?.order
  if (pack) return <>{pack.price} USD <s className="order-full" aria-label={`Обычная цена ${pack.full}`}>{pack.full}</s></>
  if (!offer) return `${OFFER.full} USD`
  return (
    <>
      {OFFER.price} USD <s className="order-full" aria-label={`Обычная цена ${OFFER.full}`}>{OFFER.full}</s>
      <span className="order-note">{OFFER.note}</span>
    </>
  )
}
