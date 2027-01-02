import { useState } from 'react'
import { ACCOUNT } from '../../content/account.js'
import { PpButton } from '../practice/PracticeShell.jsx'
import { AccountShell, Chips, EmptyCard, QuietLink, useParam, useToast } from './AccountShell.jsx'

const FILTERS = [['all', 'Все'], ['practice', 'Практики и коллекции'], ['meeting', 'Встречи']]

/** ?state=empty: покупок ещё нет. */
export function AccountHistoryPage() {
  const empty = useParam('state', ['empty'], '') === 'empty'
  const [filter, setFilter] = useState('all')
  const [say, toast] = useToast()
  if (empty) return (
    <AccountShell>
      <EmptyCard label="Пока пусто" title="Здесь будут покупки и оплаты встреч" text="Практики, коллекции и встречи появятся здесь сразу после оплаты, вместе с чеками.">
        <PpButton to="/practice.html">Выбрать практику</PpButton><QuietLink to="/booking.html">Записаться на встречу</QuietLink>
      </EmptyCard>
    </AccountShell>
  )
  return (
    <AccountShell>
      <section className="cab-first">
        <h2 className="sr-only">История покупок</h2>
        <Chips items={FILTERS} value={filter} onChange={setFilter} />
        <table className="cab-table">
          <thead><tr><th scope="col">Дата</th><th scope="col">Покупка</th><th scope="col">Сумма</th><th scope="col">Статус</th><th scope="col">Документ</th></tr></thead>
          <tbody>
            {ACCOUNT.history.filter((item) => filter === 'all' || item.group === filter).map((item) => {
              const due = item.status === 'ожидает оплаты'
              return (
                <tr key={item.name}>
                  <td>{item.date}</td>
                  <th scope="row"><span>{item.name}</span><small>{item.note}</small></th>
                  <td className="cab-sum">{item.sum}</td>
                  <td className={due ? 'cab-due' : ''}>{item.status}</td>
                  <td><QuietLink onClick={() => say(due ? 'Это пример: оплата ещё не подключена.' : 'Это пример: чеки появятся вместе с оплатой.')}>{due ? 'Оплатить' : 'Чек'}</QuietLink></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="cab-small cab-help">Чеки и счета также приходят на твою почту. Вопрос по оплате: <a href="mailto:hello@syntonia.ru">hello@syntonia.ru</a></p>
      </section>
      {toast}
    </AccountShell>
  )
}
