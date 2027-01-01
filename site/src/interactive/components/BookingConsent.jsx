// Текст согласия для формы записи. ФИО, ИНН, адрес, срок и дата — в data/operator.json.
// Набор данных должен совпадать с полями BookingForm.jsx.
import operator from '../../../data/operator.json'
import { useHref } from '../links.jsx'

const SMALL = "w-full text-text-secondary font-['Golos_Text'] text-[14px] font-normal leading-[19px]"
const LABEL = "w-full font-['Golos_Text'] text-[13px] font-normal leading-[20px] tracking-[0.16em] uppercase"
const TEXT = "self-stretch w-full max-w-[680px] text-text-primary font-['Golos_Text'] text-[20px] font-normal leading-[34px]"
const H2 = "self-stretch w-full max-w-[680px] text-text-heading font-['Literata'] text-[22px] font-light leading-[28px]"

const PARTS = [
  ['Кому даётся согласие', [
    `Я свободно, своей волей и в своём интересе даю согласие на обработку моих персональных данных. Оператор: ${operator.name || '[ФИО]'}${operator.inn ? `, ИНН ${operator.inn}` : ''}, адрес: ${operator.address || '[АДРЕС]'}.`,
  ]],
  ['Зачем нужны данные', ['Чтобы ответить на мою заявку и согласовать встречу. Для рассылки и рекламы эти данные не используются.']],
  ['Какие данные', ['Имя, электронная почта, телефон, если я его указал, выбранный формат встречи и текст комментария. Вместе с заявкой сохраняются время отправки и отметка о согласии.',
    'Сведения о здоровье в комментарии указывать не нужно.']],
  ['Что с ними делают', ['Сбор, запись, систематизация, накопление, хранение, уточнение, извлечение, использование, передача сервису приёма заявок Tuqo (tuqo.ru), блокирование, удаление и уничтожение. С использованием автоматизации и без неё.']],
  ['Срок', [`Согласие действует, пока мы согласуем встречу, но не дольше ${operator.term || '[СРОК]'} со дня отправки заявки, либо до отзыва.`]],
  ['Как отозвать согласие', ['Напишите на hello@syntonia.ru с того адреса, который указали в заявке. Причину объяснять не нужно.']],
]
const DOCS = [
  ['Условия использования и продажи', '/legal-terms.html'],
  ['Политика конфиденциальности', '/legal-privacy.html'],
  ['Политика возвратов', '/legal-refund.html'],
]
const NODES = [10494, 10499]

export function BookingConsent() {
  const href = useHref()
  return (
    <div className="relative w-full flex flex-col pt-40 pr-space-l pb-24 pl-space-l items-center [overflow:hidden]" data-node="10461">
      <div className="w-[1056px] flex flex-row gap-space-4xl items-start relative" data-node="10462">
        <div className="w-full max-w-[280px] flex flex-col gap-space-2xl items-start relative" data-node="10463">
          <div className="w-full flex flex-col gap-space-m items-start" data-node="10464">
            <p className={`${LABEL} text-text-secondary`} data-node="10465">содержание</p>
            <div className="w-full flex flex-col gap-space-s items-start" data-node="10466">
              {PARTS.map(([title], i) => <a key={title} className={`${SMALL} no-underline`} href={`#consent-${i + 1}`}>{i + 1}. {title}</a>)}
            </div>
          </div>
          <div className="w-full flex flex-col gap-space-m items-start" data-node="10477">
            <p className={`${LABEL} text-text-secondary`} data-node="10478">документы</p>
            <div className="w-full flex flex-col gap-space-s items-start" data-node="10479">
              {DOCS.map(([title, to]) => <a key={to} className={`${SMALL} no-underline`} href={href(to)}>{title}</a>)}
            </div>
          </div>
        </div>
        <div className="w-full max-w-[680px] flex flex-col gap-space-2xl items-start relative" data-node="10484">
          <div className="self-stretch w-full flex flex-col gap-space-m items-start" data-node="10485">
            <p className={`${LABEL} text-accent`} data-node="10486">правовая информация</p>
            <h1 className="self-stretch w-full max-w-[680px] text-text-heading font-['Literata'] text-[48px] font-light leading-[60px]" data-node="10487">Согласие на обработку данных для заявки</h1>
            <p className="w-full text-text-secondary font-['Golos_Text'] text-[13px] font-normal leading-[20px]" data-node="10488">Дата публикации: {operator.published || '[ДАТА]'}</p>
          </div>
          <div className="self-stretch w-full flex flex-col gap-space-xl items-start" data-node="10489">
            {PARTS.map(([title, texts], i) => (
              <div key={title} id={`consent-${i + 1}`} className="self-stretch w-full flex flex-col gap-space-m items-start scroll-mt-28">
                <h2 className={H2} data-node={NODES[i]}>{i + 1}. {title}</h2>
                {texts.map((text) => <p key={text} className={TEXT}>{text}</p>)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
