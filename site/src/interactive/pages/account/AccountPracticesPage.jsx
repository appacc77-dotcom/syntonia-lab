import { useState } from 'react'
import { ACCOUNT } from '../../content/account.js'
import { PACKAGES } from '../../content/packages.js'
import { PpButton } from '../practice/PracticeShell.jsx'
import { AccountShell, Chips, EmptyCard, PracticeRow, Progress, QuietLink, Thumb, useParam } from './AccountShell.jsx'

const FILTERS = [['all', 'Все'], ['single', 'Куплены отдельно'], ['pack', 'Коллекции'], ['free', 'Бесплатные']]
const STEP = 5
const BOOK_ART = 'bg-[url(/assets/img-book-cover.jpg)]'

/** ?state=empty: вид до первой покупки. */
export function AccountPracticesPage() {
  const empty = useParam('state', ['empty'], '') === 'empty'
  const [filter, setFilter] = useState('all')
  const [shown, setShown] = useState(STEP)
  const { listening, book, quiz, collections } = ACCOUNT
  const list = empty ? ACCOUNT.starter : ACCOUNT.practices.filter((item) => filter === 'all' || item.group === filter)
  const rows = <ol className="cab-rows">{list.slice(0, shown).map((item, index) => <PracticeRow key={item.id} item={item} index={index} />)}</ol>

  const library = (
    <section>
      <h2>Моя библиотека</h2>
      <div className="cab-pair">
        <div className="cab-card cab-media">
          <Thumb art={BOOK_ART} />
          <div>
            <p className="pp-label">Бесплатно · книга</p>
            <h3>{book.name}</h3>
            <p className="cab-small">{empty ? 'Введение и первые главы открыты' : book.place}</p>
            {empty ? null : <Progress done={book.done} total={book.total} label="Прочитано" />}
            <PpButton to={book.to}>{empty ? 'Начать чтение' : 'Продолжить чтение'}</PpButton>
          </div>
        </div>
      </div>
    </section>
  )

  if (empty) return (
    <AccountShell>
      <section><h2>Мои практики</h2>{rows}</section>
      <EmptyCard label="Следующий шаг" title="Когда захочется пойти глубже" text="Глубокие практики и коллекции появятся здесь сразу после оплаты.">
        <PpButton to="/practice.html">Выбрать практику</PpButton><QuietLink to="/quiz.html">Пройти тест</QuietLink>
      </EmptyCard>
      {library}
    </AccountShell>
  )

  return (
    <AccountShell>
      <section>
        <h2>Продолжить</h2>
        <div className="cab-pair">
          <div className="cab-card cab-media">
            <Thumb art={listening.art} />
            <div>
              <p className="pp-label">Слушать · практика</p>
              <h3>{listening.name}</h3>
              <p className="cab-small">{listening.label}</p>
              <Progress done={listening.done} total={listening.total} label="Прослушано" />
              <PpButton to={listening.to}>Продолжить слушать</PpButton>
            </div>
          </div>
          <div className="cab-card cab-media">
            <Thumb art={BOOK_ART} />
            <div>
              <p className="pp-label">Читать · книга</p>
              <h3>{book.name}</h3>
              <p className="cab-small">{book.place}</p>
              <Progress done={book.done} total={book.total} label="Прочитано" />
              <PpButton to={book.to}>Продолжить чтение</PpButton>
            </div>
          </div>
        </div>
      </section>
      <section>
        <h2>Мой тест состояния</h2>
        <div className="cab-card cab-quiz">
          <div>
            <p className="pp-label">Последний результат · {quiz.date}</p>
            <p className="cab-code">{quiz.name}</p>
            <p>{quiz.text}</p>
            <div className="cab-actions"><QuietLink to="/practice-pain.html">О коде Боли</QuietLink><QuietLink to="/quiz.html">Пройти тест снова</QuietLink></div>
          </div>
          <div>
            <p className="pp-label">Как менялось</p>
            <dl>{quiz.past.map(([date, name]) => <div key={date}><dt>{date}</dt><dd>{name}</dd></div>)}</dl>
          </div>
        </div>
      </section>
      <section>
        <h2>Мои коллекции</h2>
        <div className="cab-pair">
          {Object.entries(collections).map(([id, item]) => (
            <div key={id} className="cab-card cab-pack">
              <Thumb art={PACKAGES[id].art} />
              <div>
                <h3>{PACKAGES[id].name}</h3>
                <p className="cab-small"><b>Пройдено {item.done} из 7</b> · {item.access}</p>
                <Progress done={item.done} total={7} label={`Пройдено практик: ${PACKAGES[id].name}`} />
              </div>
              <QuietLink to={`/account-package.html?id=${id}`}>Открыть</QuietLink>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2>Мои практики</h2>
        <Chips items={FILTERS} value={filter} onChange={(id) => { setFilter(id); setShown(STEP) }} />
        {rows}
        <div className="cab-more" aria-live="polite">
          <p>Показано {Math.min(shown, list.length)} из {list.length}</p>
          {shown < list.length ? <button type="button" onClick={() => setShown(list.length)}>Показать ещё {list.length - shown}</button> : null}
        </div>
      </section>
      {library}
    </AccountShell>
  )
}
