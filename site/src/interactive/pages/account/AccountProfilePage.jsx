import { useRef, useState } from 'react'
import { ACCOUNT } from '../../content/account.js'
import { useHref } from '../../links.jsx'
import { AccountShell, QuietLink, useToast } from './AccountShell.jsx'

const TEXTURE = '[background:url(/assets/img-dcecf0bcc4-366x66.webp)_center_/_cover]'
const DEMO = 'Это пример кабинета: изменения не сохраняются.'

/** Поля без name: форма ничего не отправляет. */
const Field = ({ id, label, optional, ...rest }) => (
  <div className="cab-field"><label htmlFor={id}>{label}{optional ? <small> необязательно</small> : null}</label><input id={id} {...rest} /></div>
)

export function AccountProfilePage() {
  const href = useHref()
  const dialog = useRef(null)
  const [news, setNews] = useState(false)
  const [say, toast] = useToast()
  const { user } = ACCOUNT
  return (
    <AccountShell>
      <div className="cab-profile">
        <form data-m3-form="account" className="cab-card" onSubmit={(event) => { event.preventDefault(); say(DEMO) }}>
          <h2>Личные данные</h2>
          <div className="cab-fields">
            <Field id="cab-name" label="Имя" defaultValue={user.name} required autoComplete="off" />
            <Field id="cab-surname" label="Фамилия" optional defaultValue={user.surname} autoComplete="off" />
            <Field id="cab-email" label="Email" type="email" defaultValue={user.email} required autoComplete="off" />
            <Field id="cab-phone" label="Телефон" optional type="tel" defaultValue={user.phone} autoComplete="off" />
          </div>
          <p className="cab-small">Email — это твой логин. Если сменишь его, придёт письмо для подтверждения.</p>
          <button type="submit" className={`pp-button ${TEXTURE}`}>Сохранить изменения <span aria-hidden="true">→</span></button>
        </form>
        <div className="cab-side">
          <section className="cab-card">
            <h2>Пароль</h2>
            <p className="cab-small">Мы отправим на твою почту ссылку, по которой можно задать новый пароль.</p>
            <QuietLink onClick={() => say('Это пример кабинета: письмо не отправлено.')}>Сменить пароль</QuietLink>
          </section>
          <section className="cab-card">
            <h2>Рассылка</h2>
            <div><label className="cab-check"><input type="checkbox" className="consent-box" checked={news} onChange={(event) => setNews(event.target.checked)} /><span>Хочу получать новости и предложения Syntonia по email</span></label></div>
            <p className="cab-small" aria-live="polite">{news ? 'Подписка включена. Отписаться можно в любой момент.' : 'Отписаться можно в любой момент: здесь или по ссылке в письме.'}</p>
          </section>
          <section className="cab-card">
            <h2>Аккаунт</h2>
            <div className="cab-actions"><QuietLink to="/login.html">Выйти</QuietLink><QuietLink className="cab-link-small" onClick={() => dialog.current.showModal()}>Удалить аккаунт</QuietLink></div>
            <p className="cab-small">Удаление стирает доступ к купленным практикам. Подробнее в <a href={href('/legal-privacy.html')}>Политике конфиденциальности</a>.</p>
          </section>
        </div>
      </div>
      <dialog ref={dialog} className="cab-dialog" aria-labelledby="cab-delete" onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
        <div>
          <button type="button" className="cab-close" aria-label="Закрыть" onClick={() => dialog.current.close()} />
          <p className="pp-label">Аккаунт</p>
          <h2 id="cab-delete">Удалить аккаунт?</h2>
          <p>Доступ к купленным практикам и коллекциям пропадёт, отменить это нельзя. Чеки останутся на твоей почте.</p>
          <button type="button" className={`pp-button ${TEXTURE}`} onClick={() => dialog.current.close()}>Оставить аккаунт <span aria-hidden="true">→</span></button>
          <QuietLink className="cab-danger" onClick={() => { dialog.current.close(); say('Это пример кабинета: удалять нечего.') }}>Удалить навсегда</QuietLink>
        </div>
      </dialog>
      {toast}
    </AccountShell>
  )
}
