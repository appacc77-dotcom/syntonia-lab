import { useCallback, useState } from 'react'
import { isCurrent, useHref, useRoute } from '../links.jsx'
import { MenuPanel } from '../navigation/MenuPanel.jsx'
import { CTA, HEADER_ITEMS } from '../navigation/menu.js'
import './SiteHeader.css'
import './SiteHeader.fit.css'

/**
 * Единственная шапка сайта: её используют все страницы, включая читалку.
 *   пункты и их порядок        navigation/menu.js
 *   вид                        SiteHeader.css
 *   что видно на какой ширине  SiteHeader.fit.css (создаёт npm run header:fit)
 *   панель бургера и кабинета  navigation/MenuPanel.jsx
 * Как менять: docs/HEADER.md
 */
export function SiteHeader({ className = 'site-header-place' }) {
  const href = useHref()
  const route = useRoute()
  const [open, setOpen] = useState(null) // { kind, trigger }
  const close = useCallback(() => setOpen(null), [])

  const button = (kind, name, label) => (
    <button
      type="button"
      className={name}
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={open?.kind === kind}
      aria-controls={open?.kind === kind ? 'site-menu-panel' : undefined}
      onClick={(event) => setOpen({ kind, trigger: event.currentTarget })}
    />
  )

  return (
    <div className={className}>
      <header className="site-header">
        <a className="site-header-logo" href={href('/')} aria-label="Syntonia — на главную" />
        <nav className="site-header-nav" aria-label="Разделы">
          {HEADER_ITEMS.map(({ id, href: to, label, short }) => (
            <a key={id} data-item={id} href={href(to)} aria-current={isCurrent(route, to) ? 'page' : to === '/practice.html' && /^\/(practice|package)-/.test(route) ? 'true' : undefined}>
              <span>{short ?? label}</span>
            </a>
          ))}
        </nav>
        <a className="site-header-cta" data-item="cta" href={href(CTA.href)}>
          <span data-m3-link>{CTA.label}</span>
          <i aria-hidden="true" />
        </a>
        <div className="site-header-tools">
          {button('account', 'site-header-person', 'Личный кабинет')}
          {button('all', 'site-header-burger', 'Меню сайта')}
        </div>
      </header>
      {open && <MenuPanel {...open} onClose={close} />}
    </div>
  )
}
