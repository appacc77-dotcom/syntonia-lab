import { SiteFooter } from '../../components/SiteFooter.jsx'
import { SiteHeader } from '../../components/SiteHeader.jsx'
import { useHref } from '../../links.jsx'
import './practice-pages.css'

/** Общая рамка страниц практики и пакета. Вид: practice-pages.css. */
export function PracticeShell({ children, dark = false, className = '' }) {
  return (
    <main id="main" className={`practice-page${dark ? ' pp-dark' : ''} ${className} relative w-full flex flex-col items-start`}>
      <SiteHeader />
      {children}
      <SiteFooter />
    </main>
  )
}

export function BackLink({ to = '/practice.html', children = 'Все практики' }) {
  const href = useHref()
  return <a className="pp-back" href={href(to)}><span aria-hidden="true">← </span>{children}</a>
}

export function PpButton({ to, children, ...rest }) {
  const href = useHref()
  return <a className="pp-button [background:url(/assets/img-dcecf0bcc4-366x66.webp)_center_/_cover]" href={href(to)} {...rest}>{children} <span aria-hidden="true">→</span></a>
}

/** data-in: первая картинка видна сразу, отложенная загрузка ей не нужна */
export const Cover = ({ art }) => <div className={`pp-cover ${art}`} data-in="" aria-hidden="true"></div>
