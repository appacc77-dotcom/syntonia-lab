// Эффекты всех страниц: слой поверх разметки из Figma. Блоки, тексты и порядок не меняются.
// Какие узлы оживают, решает effects.css; здесь — только то, чего CSS не умеет.
import { useEffect, useRef, useState } from 'react'
import { useRoute } from '../links.jsx'
import { useSoftPairs } from './useSoftPairs.js'
import './effects.css'
import './scroll-text.css'
import './converge.css'

const HEROES = [953, 2694, 3200, 5009, 5951, 8231, 9024].map((id) => `[data-node="${id}"]`).join(',')

/** Свет первого экрана плавно догоняет курсор. */
function useHeroLight(root) {
  useEffect(() => {
    const hero = root.current?.querySelector(HEROES)
    if (!hero || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    let frame = 0
    const now = { x: 72, y: 45 }
    const goal = { ...now }
    const tick = () => {
      now.x += (goal.x - now.x) * 0.07
      now.y += (goal.y - now.y) * 0.07
      hero.style.setProperty('--lx', `${now.x.toFixed(2)}%`)
      hero.style.setProperty('--ly', `${now.y.toFixed(2)}%`)
      frame = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.1 ? requestAnimationFrame(tick) : 0
    }
    const aim = (x, y) => { goal.x = x; goal.y = y; if (!frame) frame = requestAnimationFrame(tick) }
    const onMove = (e) => {
      const r = hero.getBoundingClientRect()
      aim(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100)
    }
    const onLeave = () => aim(72, 45)
    hero.addEventListener('pointermove', onMove)
    hero.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      hero.removeEventListener('pointermove', onMove)
      hero.removeEventListener('pointerleave', onLeave)
    }
  }, [root])
}

/** Бесконечные циклы (дыхание света, качание теней) идут только в поле зрения. */
const LOOPS = [HEROES, ...[1107, 1184, 5671].map((id) => `[data-node="${id}"]`)].join(',')
function useLoopsInView(root) {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const nodes = [...root.current.querySelectorAll(LOOPS)]
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) entry.target.toggleAttribute('data-fx-away', !entry.isIntersecting)
    })
    for (const node of nodes) observer.observe(node)
    return () => {
      observer.disconnect()
      for (const node of nodes) node.removeAttribute('data-fx-away')
    }
  }, [root])
}

function useHeaderHidden(root) {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let last = window.scrollY, direction = 0, distance = 0
    const usePointer = () => { document.documentElement.dataset.pointerScroll = 'true' }
    const useKeys = () => {
      delete document.documentElement.dataset.pointerScroll
      if (document.activeElement?.closest('.site-header')) setHidden(false)
    }
    const onScroll = () => {
      const y = Math.max(0, window.scrollY)
      const delta = y - last
      last = y
      if (y < 130 || document.documentElement.dataset.open) {
        setHidden(false)
        distance = 0
        return
      }
      if (!delta) return
      if (Math.sign(delta) !== direction) distance = 0
      direction = Math.sign(delta)
      distance += Math.abs(delta)
      if (direction > 0 && y > 240 && distance >= 86) setHidden(true)
      if (direction < 0 && distance >= 38) setHidden(false)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', usePointer, { passive: true })
    window.addEventListener('touchmove', usePointer, { passive: true })
    window.addEventListener('keydown', useKeys, true)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', usePointer)
      window.removeEventListener('touchmove', usePointer)
      window.removeEventListener('keydown', useKeys, true)
    }
  }, [root])
  return hidden
}

/** Помечает ссылку при первом наведении: у кнопки бежит блик по фону, у текста — по буквам.
    Подвал, вкладки, раскрывающиеся списки и карточки выбора не трогаем. */
function useLinkTouch(root) {
  useEffect(() => {
    const node = root.current
    const onOver = (e) => {
      let link = e.target.closest?.('a, button, [role="button"]')
      if (!link || link.disabled || link.dataset.fxLink || link.closest('footer')) return
      const isLink = link.tagName === 'A'
      const inHeader = link.closest('.site-header')
      if (!isLink && !inHeader && link.type !== 'submit' && (link.offsetWidth > 300 || link.matches('[role="tab"], [aria-expanded]'))) return
      const logo = link.matches('.site-header-logo') || link.getAttribute('aria-label')?.startsWith('Syntonia')
      const filled = (el) => {
        const s = getComputedStyle(el)
        return s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none' || s.outlineStyle === 'solid' || parseFloat(s.borderTopWidth) > 0
      }
      // у «Отправить заявку» фон лежит на обёртке
      if (link.type === 'submit' && !filled(link) && filled(link.parentElement)) link = link.parentElement
      const plate = !logo && link.offsetWidth > 60 && filled(link) && getComputedStyle(link).position === 'relative'
      if (isLink && !logo && link.lastElementChild?.offsetWidth <= 24) link.lastElementChild.dataset.fxArrow = ''
      link.dataset.fxLink = plate ? 'plate' : 'text'
    }
    node.addEventListener('pointerover', onOver)
    return () => node.removeEventListener('pointerover', onOver)
  }, [root])
}

/** На главной логотип поднимает страницу вверх, а не перезагружает её. */
function useLogoTop(root) {
  const route = useRoute()
  useEffect(() => {
    if (route !== '/' && route !== '/index.html') return
    const node = root.current
    const onClick = (e) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !e.target.closest?.('.site-header-logo')) return
      e.preventDefault()
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' })
    }
    node.addEventListener('click', onClick)
    return () => node.removeEventListener('click', onClick)
  }, [root, route])
}

export function SiteEffects({ children }) {
  const root = useRef(null)
  useSoftPairs(root)
  useHeroLight(root)
  useLoopsInView(root)
  useLinkTouch(root)
  useLogoTop(root)
  const hidden = useHeaderHidden(root)
  return (
    <div ref={root} className={hidden ? 'fx fx-header-hidden' : 'fx'}>
      {children}
      <i className="fx-line" aria-hidden="true" />
    </div>
  )
}
