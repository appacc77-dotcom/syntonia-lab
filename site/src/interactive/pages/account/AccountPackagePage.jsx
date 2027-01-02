import { ACCOUNT, PAID } from '../../content/account.js'
import { PACKAGES } from '../../content/packages.js'
import { BackLink, PpButton, PracticeShell } from '../practice/PracticeShell.jsx'
import { DemoNote, PracticeRow, Progress, Thumb, useParam } from './AccountShell.jsx'

/** Купленная коллекция: account-package.html?id=full-life или ?id=codes. */
export function AccountPackagePage() {
  const id = useParam('id', Object.keys(ACCOUNT.collections), 'full-life')
  const state = ACCOUNT.collections[id]
  const { name, art, items } = PACKAGES[id]
  const next = items[state.done]
  const tag = (index) => (index < state.done ? '✓ Пройдено' : index === state.done ? `В процессе · ${state.current}` : 'Не начата')
  return (
    <PracticeShell className="cab">
      <div className="pp-in cab-in cab-inner">
        <BackLink to="/account-practices.html">Мой кабинет</BackLink>
        <DemoNote />
        <div className="cab-head">
          <Thumb art={art} />
          <div>
            <p className="pp-label">Моя коллекция · {state.access}</p>
            <h1>{name}</h1>
            <p className="cab-small">пройдено {state.done} из {items.length}</p>
            <Progress done={state.done} total={items.length} label="Пройдено практик" />
            <div className="cab-actions"><PpButton to={`/practice-detail.html?id=${next.id}`}>Продолжить практику</PpButton><span className="cab-small">Сейчас: {next.name}</span></div>
          </div>
        </div>
        <h2 className="sr-only">Практики коллекции</h2>
        <ol className="cab-rows">{items.map((item, index) => <PracticeRow key={item.id} index={index} note="Практика целиком" item={{ ...PAID[item.id], tag: tag(index), to: `/practice-detail.html?id=${item.id}` }} />)}</ol>
      </div>
    </PracticeShell>
  )
}
