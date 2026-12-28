import { useHref } from '../links.jsx'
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
        <div className="site-header-side site-header-tools">
          <HeaderLoginMenu nodes={['1378', '1379', '1380', '1381']} />
          <HeaderBurgerMenu nodes={['1382', '1383', '1384', '1385']} />
        </div>
      </header>
    </div>
  )
}
