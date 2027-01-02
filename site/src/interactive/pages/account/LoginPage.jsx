import { useState } from 'react'
import { PracticeShell } from '../practice/PracticeShell.jsx'
import { QuietLink } from './AccountShell.jsx'

/** Вход. Сервера нет: поля без name, ничего не отправляется и не сохраняется. */
export function LoginPage() {
  const [errors, setErrors] = useState({})
  const [note, setNote] = useState('')
  const submit = (event) => {
    event.preventDefault()
    const [email, password] = event.currentTarget.querySelectorAll('input')
    const found = { email: email.validity.valid ? '' : 'Укажи email, например anna@example.com', password: password.value ? '' : 'Введи пароль' }
    setErrors(found)
    setNote('')
    if (found.email) email.focus()
    else if (found.password) password.focus()
    else { password.value = ''; setNote('Вход ещё не подключён. Мы ничего не отправили и не сохранили.') }
  }
  const field = (id, label, rest) => (
    <div className="cab-field">
      <label htmlFor={`login-${id}`}>{label}</label>
      <input id={`login-${id}`} required aria-invalid={errors[id] ? true : undefined} aria-describedby={errors[id] ? `login-${id}-error` : undefined} {...rest} />
      {errors[id] ? <p id={`login-${id}-error`} className="cab-error">{errors[id]}</p> : null}
    </div>
  )
  return (
    <PracticeShell className="cab">
      <div className="pp-in cab-login">
        <div className="cab-door bg-[url(/assets/img-login-door.jpg)]" data-in="" aria-hidden="true" />
        <div className="cab-login-body">
          <p className="pp-label">Личный кабинет</p>
          <h1>Вход</h1>
          <p>Твои практики, закладки и результаты теста в одном месте.</p>
          <form data-m3-form="account" noValidate onSubmit={submit}>
            {field('email', 'Email', { type: 'email', autoComplete: 'username', placeholder: 'Твой email' })}
            {field('password', 'Пароль', { type: 'password', autoComplete: 'current-password' })}
            <QuietLink className="cab-link-small" onClick={() => setNote('Восстановление пароля заработает вместе со входом.')}>Не помню пароль</QuietLink>
            <button type="submit" className="pp-button [background:url(/assets/img-dcecf0bcc4-366x66.webp)_center_/_cover]">Войти <span aria-hidden="true">→</span></button>
          </form>
          <div role="status" className="cab-note" data-open={Boolean(note)}>{note}</div>
          <div className="cab-login-foot"><span className="cab-small">Вход пока не работает.</span> <QuietLink className="cab-link-small" to="/account-practices.html">Посмотреть пример кабинета</QuietLink></div>
        </div>
      </div>
    </PracticeShell>
  )
}
