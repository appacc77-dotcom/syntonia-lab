import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { isCurrent, useHref, useRoute } from '../links.jsx'
import { ACCOUNT_LINKS, CTA, MENU } from './menu.js'
import './MenuPanel.css'

const TITLES = { all: 'Меню', account: 'Личный кабинет' }

/** Что сейчас видно в шапке: видимость решает CSS (SiteHeader.fit.css), здесь её только читаем. */
function readHeader(header) {
  const shown = [...header.querySelectorAll('[data-item]')].filter((el) => el.offsetWidth).map((el) => el.dataset.item)
  return { shown, all: Boolean(header.querySelector('.site-header-burger').offsetWidth) }
}

/**
 * Панель шапки: kind="all" — меню бургера, kind="account" — личный кабинет.
 * В меню попадает только то, чего сейчас нет в шапке. trigger — кнопка, которой панель открыли.
 */
export function MenuPanel({ kind, trigger, onClose }) {
  const href = useHref()
  const route = useRoute()
  const panel = useRef(null)
  const closeButton = useRef(null)
  const [view, setView] = useState({ shown: [], top: 0, edge: 16 })

  const dismiss = () => {
    flushSync(onClose)
    trigger.focus({ preventScroll: true })
  }

  useLayoutEffect(() => {
    const header = trigger.closest('.site-header')
    const update = () => {
      const { shown, all } = readHeader(header)
      if (kind === 'all' && !all) return onClose()
      const box = header.getBoundingClientRect()
      setView({ shown, top: Math.max(8, box.bottom + 8), edge: window.innerWidth <= 640 ? 10 : Math.max(16, box.left + 8) })
    }
    update()
    document.documentElement.dataset.open = kind
    closeButton.current.focus({ preventScroll: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('resize', update)
      delete document.documentElement.dataset.open
    }
  }, [kind, trigger, onClose])

  useEffect(() => {
    // переход по ссылке (site-links.js) и возврат из истории закрывают панель без возврата фокуса
    const close = () => flushSync(onClose)
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        dismiss()
      }
      if (!['Tab', 'ArrowDown', 'ArrowUp'].includes(event.key)) return
      const controls = [...panel.current.querySelectorAll('button, a')]
      const step = event.shiftKey || event.key === 'ArrowUp' ? -1 : 1
      event.preventDefault()
      controls[(controls.indexOf(document.activeElement) + step + controls.length) % controls.length].focus()
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('site-menu:close', close)
    window.addEventListener('pageshow', close)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('site-menu:close', close)
      window.removeEventListener('pageshow', close)
    }
  })

  const link = ({ href: to, label }) => (
    <a key={to} href={href(to)} aria-current={isCurrent(route, to) ? 'page' : undefined}>
      <span>{label}</span>
    </a>
  )
  const rest = MENU.filter((item) => !view.shown.includes(item.id))
  const groups = [...new Set(rest.map((item) => item.group))]

  return createPortal(
    <div className="site-menu" data-kind={kind} style={{ '--top': `${view.top}px`, '--edge': `${view.edge}px` }}>
      <div className="site-menu-shade" onClick={dismiss} />
      <div ref={panel} id="site-menu-panel" className="site-menu-panel" role="dialog" aria-modal="true" aria-label={TITLES[kind]}>
        <div className="site-menu-head">
          <span>{TITLES[kind]}</span>
          <button ref={closeButton} type="button" className="site-menu-close" aria-label="Закрыть меню" onClick={dismiss} />
        </div>
        {kind === 'account' ? (
          <>
            <p>Личный кабинет пока недоступен. Практики и книга открываются без входа.</p>
            {MENU.filter((item) => ACCOUNT_LINKS.includes(item.id)).map(link)}
          </>
        ) : (
          <nav aria-label="Разделы сайта">
            {groups.map((group) => (
              <div key={group} className="site-menu-group">
                <h3>{group}</h3>
                {rest.filter((item) => item.group === group).map(link)}
              </div>
            ))}
            {!view.shown.includes('cta') && <div className="site-menu-group site-menu-cta">{link(CTA)}</div>}
          </nav>
        )}
      </div>
    </div>,
    document.body,
  )
}
