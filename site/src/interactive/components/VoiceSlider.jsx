import { useRef, useState } from 'react'
import { hrefFor, useRoute } from '../links.jsx'

const CARD_WIDTH = 672
const GAP = 48
const STEP = CARD_WIDTH + GAP

export function VoiceSlider({ items }) {
  const route = useRoute()
  const asset = (path) => hrefFor(route, path)
  // Позиция ленты: 0…count. На месте count стоит копия первого отзыва, поэтому
  // переход с последнего на первый идёт вперёд, без перемотки всей ленты.
  const [position, setPosition] = useState(0)
  const touch = useRef(null)
  const track = useRef(null)
  const count = items.length
  const index = position % count
  const slides = [...items, ...items.slice(0, 3)]
  // Незаметно переставляем ленту на целый круг: картинка та же, анимации нет.
  const shift = (turns) => {
    const el = track.current
    const x = new DOMMatrix(getComputedStyle(el).transform).m41
    el.style.transition = 'none'
    el.style.transform = `translateX(calc(${x}px + var(--voice-step, ${STEP}px) * ${turns * count}))`
    el.getBoundingClientRect()
    el.style.transition = ''
  }
  const step = (by) => {
    let next = position + by
    if (next > count) { shift(1); next = 1 }
    if (next < 0) { shift(-1); next = count - 1 }
    setPosition(next)
  }
  const open = (i) => {
    if (position === count && i < count / 2) shift(1)
    setPosition(i)
  }
  const settle = (event) => {
    if (event.target !== track.current || event.propertyName !== 'transform' || position !== count) return
    shift(1)
    setPosition(0)
  }
  const card = (item, key, copy) => (
    <article key={key} aria-hidden={copy || undefined} className="voice-card min-h-[482px] w-[672px] shrink-0 flex flex-col gap-6 p-space-2xl items-start rounded-(--radius-l) bg-bg-glass-light relative [overflow:hidden]">
      <div className="self-stretch min-h-[343px] w-full max-w-[576px] flex flex-col gap-6 items-start relative">
        <div className="min-w-[166px] min-h-[47px] flex flex-col gap-space-xs items-start relative">
          <p className="text-accent-muted font-['Golos_Text'] text-[15px] font-medium leading-[23px] tracking-[0.16em] uppercase">{item.label}</p>
          <p className="text-text-secondary font-['Golos_Text'] text-[13px] font-normal leading-[20px]">{item.source}</p>
        </div>
        <img src={asset('/icons/vec/quote-mark.svg')} alt="" aria-hidden="true" className="w-[18.44px] h-6 block" />
        <p className="self-stretch w-full max-w-[576px] text-text-primary font-['Lora'] text-[20px] font-normal italic leading-[28px]">{item.quote}</p>
      </div>
      <p className="text-text-deep font-['Golos_Text'] text-[14px] font-normal leading-[19px]">{item.author}</p>
      <div className="absolute [inset:0] rounded-[inherit] [pointer-events:none] shadow-[inset_0_0_0_1px_#FFFFFF]" />
    </article>
  )
  return (
    <div className="w-[1392px] max-w-full flex flex-col gap-12 items-start" role="region" aria-roledescription="carousel" aria-label="Голоса">
      <div
        className="w-[1392px] max-w-full overflow-hidden"
        onTouchStart={(event) => { const point = event.touches[0]; touch.current = point ? { x: point.clientX, y: point.clientY } : null }}
        onTouchEnd={(event) => {
          const from = touch.current
          const point = event.changedTouches[0]
          touch.current = null
          if (!from || !point) return
          const dx = point.clientX - from.x
          // Вертикальная прокрутка страницы не листает отзывы.
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(point.clientY - from.y)) step(dx < 0 ? 1 : -1)
        }}
        onKeyDown={(event) => { if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1) } if (event.key === 'ArrowRight') { event.preventDefault(); step(1) } }}
        tabIndex={0}
      >
        <div ref={track} onTransitionEnd={settle} className="voice-track flex gap-12 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ transform: `translateX(calc(var(--voice-step, ${STEP}px) * -${position}))` }}>
          {slides.map((item, i) => card(item, `${item.author}-${i}`, i >= count))}
        </div>
      </div>
      <div className="voice-controls w-full flex flex-row items-center justify-between gap-8">
        <div className="flex flex-row gap-1 items-center" role="tablist" aria-label="Слайды отзывов">
          {items.map((item, i) => (
            <button key={item.author + i} type="button" role="tab" aria-selected={i === index} aria-label={`Отзыв ${i + 1}`} onClick={() => open(i)} className="w-[21px] h-[15px] cursor-pointer transition-opacity hover:opacity-80">
              <img src={asset(i === index ? '/icons/vec/dot-leaf-active.svg' : '/icons/vec/dot-leaf-idle.svg')} alt="" aria-hidden="true" className="w-[21px] h-[15px] block" />
            </button>
          ))}
        </div>
        <div className="flex flex-row gap-4 items-center">
          <button type="button" onClick={() => step(-1)} aria-label="Предыдущий отзыв" className="relative w-12 h-12 block cursor-pointer transition-opacity hover:opacity-80">
            <img src={asset('/icons/vec/voice-arrow-prev.svg')} alt="" aria-hidden="true" className="absolute block w-[49px] h-[49px] max-w-none left-[-0.215px] top-[-0.15px]" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Следующий отзыв" className="relative w-12 h-12 block cursor-pointer transition-opacity hover:opacity-80">
            <img src={asset('/icons/vec/voice-arrow-next.svg')} alt="" aria-hidden="true" className="absolute block w-[49px] h-[49px] max-w-none left-[-0.215px] top-[-0.15px]" />
          </button>
        </div>
      </div>
    </div>
  )
}
