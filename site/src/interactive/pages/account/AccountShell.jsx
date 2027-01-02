import { useEffect, useState } from 'react'
import { AudioPlayer } from '../../components/AudioPlayer.jsx'
import { ACCOUNT } from '../../content/account.js'
import { TEST_AUDIO, TEST_LENGTH } from '../../content/testAudio.js'
import { useHref, useRoute } from '../../links.jsx'
import { PpButton, PracticeShell } from '../practice/PracticeShell.jsx'
import './account.css'

const TABS = [['/account-practices.html', 'Практики'], ['/account-history.html', 'История покупок'], ['/account-profile.html', 'Профиль']]

/** Параметр адреса. В готовом HTML его нет: значение приходит после загрузки. */
export function useParam(name, allowed, fallback) {
  const [value, setValue] = useState(fallback)
  useEffect(() => {
    const found = new URLSearchParams(window.location.search).get(name)
    if (allowed.includes(found)) setValue(found)
  }, [])
  return value
}

/** Короткое сообщение внизу экрана: [показать(текст), узел]. */
export function useToast() {
  const [text, setText] = useState('')
  useEffect(() => {
    if (!text) return undefined
    const timer = setTimeout(() => setText(''), 5000)
    return () => clearTimeout(timer)
  }, [text])
  return [setText, <div key="toast" className="cab-toast" role="status" data-open={Boolean(text)}>{text}</div>]
}

export const QuietLink = ({ to, children, onClick, className = '' }) => {
  const href = useHref()
  const body = <>{children} <span aria-hidden="true">→</span></>
  return to ? <a className={`cab-link ${className}`} href={href(to)}>{body}</a> : <button type="button" className={`cab-link ${className}`} onClick={onClick}>{body}</button>
}

export const Progress = ({ done, total, label }) => (
  <div className="cab-progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={label}><i style={{ width: `${(done / total) * 100}%` }} /></div>
)

export const Chips = ({ items, value, onChange }) => (
  <div className="cab-chips" role="group" aria-label="Показать">
    {items.map(([id, label]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{label}</button>)}
  </div>
)

export const Thumb = ({ art }) => <div className={`cab-thumb ${art}`} aria-hidden="true" />

/** Строка списка практик: обложка, название, плеер, кнопка. */
export function PracticeRow({ item, index, note }) {
  const href = useHref()
  return (
    <li className="cab-row">
      <span className="cab-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <Thumb art={item.art} />
      <div className="cab-row-text">
        <p className="cab-tag">{item.tag}</p>
        <h3>{item.name}</h3>
        <p>{item.text}</p>
        <p className="cab-small">{item.time}</p>
      </div>
      <div className="cab-row-play">
        <p className="cab-tag">{note ?? `Практика целиком · ${item.access}`}</p>
        <div>
          <AudioPlayer mini src={href(`/${TEST_AUDIO}`)} duration={TEST_LENGTH} title={item.name} />
          <PpButton to={item.to} aria-label={`Открыть: ${item.name}`}>Открыть</PpButton>
        </div>
      </div>
    </li>
  )
}

export const DemoNote = () => <p className="cab-demo">Это пример кабинета. Вход и покупки ещё не подключены, данные вымышленные, в плеерах тестовая запись.</p>

/** Общая рамка трёх вкладок кабинета. */
export function AccountShell({ children }) {
  const href = useHref()
  const route = useRoute()
  return (
    <PracticeShell className="cab">
      <div className="pp-in cab-in">
        <DemoNote />
        <p className="pp-label">Личный кабинет</p>
        <h1>Здравствуй, {ACCOUNT.user.name}</h1>
        <nav className="cab-tabs" aria-label="Разделы кабинета">
          {TABS.map(([to, label]) => <a key={to} href={href(to)} aria-current={route === to ? 'page' : undefined}>{label}</a>)}
        </nav>
        {children}
      </div>
    </PracticeShell>
  )
}

export const EmptyCard = ({ label, title, text, children }) => (
  <section className="cab-card cab-empty"><p className="pp-label">{label}</p><h2>{title}</h2><p>{text}</p><div className="cab-actions">{children}</div></section>
)
