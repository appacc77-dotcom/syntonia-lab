import { PACKAGES } from '../../content/packages.js'
import { BackLink, Cover, PpButton, PracticeShell } from './PracticeShell.jsx'

function Buy({ id }) {
  const { price, full } = PACKAGES[id]
  return (
    <div className="pp-buy">
      <p className="pp-price">{price} <small>вместо <s>{full}</s></small></p>
      <PpButton to={`/checkout-confirm.html?code=${id}`}>Купить пакет</PpButton>
    </div>
  )
}

/** Страница пакета. Состав, тексты и цены: content/packages.js. */
function PackagePage({ id }) {
  const item = PACKAGES[id]
  return (
    <PracticeShell>
      <div className="pp-in pp-narrow">
        <BackLink to="/practice.html#packages" />
        <div className="pp-hero">
          <Cover art={item.art} />
          <div className="pp-info">
            <p className="pp-label">Пакет · {item.count} · 12 месяцев</p>
            <h1>{item.name}</h1>
            <p className="pp-lead">{item.lead}</p>
            <Buy id={id} />
          </div>
        </div>
      </div>
      <section className="pp-set">
        <div className="pp-in">
          <h2>Что входит в пакет</h2>
          <ul>
            {item.items.map(({ id: key, name, text, art, time }) => (
              <li key={key}><div className={`pp-thumb ${art}`} aria-hidden="true"></div><div><h3>{name}</h3><p>{text}</p><p className="pp-time">{time}</p></div></li>
            ))}
          </ul>
        </div>
      </section>
      <section className="pp-sand pp-end">
        <div className="pp-in">
          <h2>{item.question}</h2>
          <p>«{item.name}» · {item.count} · доступ на 12 месяцев</p>
          <Buy id={id} />
        </div>
      </section>
    </PracticeShell>
  )
}

export const PackageFullLifePage = () => <PackagePage id="full-life" />
