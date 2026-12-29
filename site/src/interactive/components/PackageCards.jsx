import { useEffect, useRef, useState } from 'react'

// Карточки пакетов на «Практиках»: список практик раскрывается по строке «7 практик».
// Первое состояние для всех карточек. true — список открыт.
const START = [false, false, false]

/** Открытые карточки и общая высота шапок: цены соседних карточек стоят на одной линии,
    а открытая карточка растёт одна и не тянет за собой соседние. */
export function usePackageCards() {
  const row = useRef(null)
  const [open, setOpen] = useState(START)
  const toggle = (index) => setOpen((list) => list.map((value, i) => (i === index ? !value : value)))

  useEffect(() => {
    const cards = [...row.current.children]
    const align = () => {
      const heads = cards.map((card) => {
        const head = card.firstElementChild
        const last = head.lastElementChild
        return last.offsetTop + last.offsetHeight - head.firstElementChild.offsetTop
      })
      cards.forEach((card, i) => {
        const height = Math.max(...heads.filter((_, j) => cards[j].offsetTop === card.offsetTop))
        card.style.setProperty('--package-head', `${height}px`)
      })
    }
    align()
    const observer = new ResizeObserver(align)
    observer.observe(row.current)
    cards.forEach((card) => observer.observe(card.firstElementChild.lastElementChild))
    return () => observer.disconnect()
  }, [])

  const bind = (index) => ({ open: open[index], onToggle: () => toggle(index), panel: `package-${index + 1}-list` })
  return { row, bind }
}

export function PackageToggle({ open, onToggle, panel, children, ...rest }) {
  return (
    <button type="button" className="package-toggle" aria-expanded={open} aria-controls={panel} onClick={onToggle} {...rest}>
      {children}
    </button>
  )
}

export function PackagePanel({ open, panel, children }) {
  return (
    <div id={panel} className="package-panel" data-open={open} inert={!open}>
      <div className="package-panel-inner">{children}</div>
    </div>
  )
}
