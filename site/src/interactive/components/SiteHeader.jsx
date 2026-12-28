import { isCurrent, useHref, useRoute } from '../links.jsx'
import { HeaderBurgerMenu } from './HeaderBurgerMenu.jsx'
import { HeaderLoginMenu } from './HeaderLoginMenu.jsx'
import './SiteHeader.css'

/**
 * Единственная шапка сайта: её используют все страницы, включая читалку.
 * Состав меняется здесь, вид и поведение на разных ширинах — в SiteHeader.css.
 * data-node нужны только для значков: их рисует generated/vector-*.css.
 */
export function SiteHeader({ className = 'site-header-place' }) {
  const href = useHref()
  const route = useRoute()
  const items = (list) => list.map(([label, to]) => (
    <a key={to} href={href(to)} aria-current={isCurrent(route, to) ? 'page' : undefined}>{label}</a>
  ))
  return (
    <div className={className}>
      <header className="site-header">
        <div className="site-header-side">
          <a className="site-header-cta" href={href('/booking.html')}>
            <span data-m3-link>Личная встреча</span>
            <i data-node="1374" aria-hidden="true" />
          </a>
        </div>
        <a className="site-header-logo" data-node="1368" href={href('/')} aria-label="Syntonia — на главную">
          <div data-node="1369" />
        </a>
        <nav className="site-header-nav" aria-label="Разделы">
          <div>{items([['Метод', '/method.html'], ['Мастера', '/masters.html']])}</div>
          <div>{items([['Практика', '/practice.html'], ['Библиотека', '/library.html']])}</div>
        </nav>
        <div className="site-header-side site-header-tools">
          <HeaderLoginMenu nodes={['1378', '1379', '1380', '1381']} />
          <HeaderBurgerMenu nodes={['1382', '1383', '1384', '1385']} />
        </div>
      </header>
    </div>
  )
}
