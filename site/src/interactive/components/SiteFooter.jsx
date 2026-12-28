import { isCurrent, useHref, useRoute } from '../links.jsx'
import './SiteFooter.css'

// [название, адрес]. Без адреса пункт выводится кнопкой с сообщением note, пока адреса нет.
const NAV = [
  ['О проекте', '/'],
  ['Практики', '/practice.html'],
  ['Библиотека', '/library.html'],
  ['Форматы работы', '/#formats'],
  ['Отзывы', '/#voices'],
  ['Вопросы и ответы', '/#faq'],
]
const CONTACTS = [
  ['Telegram', null],
  ['Instagram', null],
  ['YouTube', null],
  ['hello@syntonia.com', 'mailto:hello@syntonia.com'],
]
const LEGAL = [
  ['Условия использования и продажи', '/legal-terms.html'],
  ['Политика конфиденциальности', '/legal-privacy.html'],
  ['Политика возвратов', '/legal-refund.html'],
  ['Согласия', '/legal-consent.html'],
  ['Настройки cookie', null, 'Настройки cookie пока не подключены'],
]

/** Единственный подвал сайта: его используют все страницы, включая читалку. Вид — в SiteFooter.css. */
export function SiteFooter() {
  const href = useHref()
  const route = useRoute()
  const item = ([label, to, note = 'Адрес пока не указан']) => (
    <li key={label}>
      {to
        ? <a href={href(to)} aria-current={isCurrent(route, to) ? 'page' : undefined}>{label}</a>
        : <button type="button" data-note={note}>{label}</button>}
    </li>
  )
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-top">
          <div className="site-footer-brand">
            <div className="site-footer-logo" role="img" aria-label="Syntonia" />
            <p>Состояние, из которого строится жизнь</p>
          </div>
          <nav aria-label="Подвал">
            <p className="site-footer-title">навигация</p>
            <ul>{NAV.map(item)}</ul>
          </nav>
          <div>
            <p className="site-footer-title">контакты</p>
            <ul>{CONTACTS.map(item)}</ul>
          </div>
        </div>
        <div className="site-footer-bottom">
          <p>© Syntonia, 2026</p>
          <ul>{LEGAL.map(item)}</ul>
        </div>
      </div>
    </footer>
  )
}
