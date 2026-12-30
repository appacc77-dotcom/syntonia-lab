import { CheckoutConsent } from '../../../interactive/components/CheckoutConsent.jsx'
import { OrderKind, OrderName, OrderPrice } from '../../../interactive/components/CheckoutOrder.jsx'
// checkout-modal as React + Tailwind CSS v4. Theme: variable.export {format: "tailwind"}.
export function Section03() {
  return (
    <div className="relative min-h-[672px] w-full flex flex-col gap-space-l py-space-2xl px-space-xl items-start rounded-(--radius-l) bg-bg-page [overflow:hidden]" data-node="10641">
      <div className="self-stretch min-h-[67px] w-full max-w-[456px] flex flex-col gap-space-s items-start relative [overflow:hidden]" data-node="10642">
        <h1 className="self-stretch w-full max-w-[456px] text-text-heading font-['Literata'] text-[29px] font-light leading-[39px] [white-space:nowrap]" data-node="10643">Оформление покупки</h1>
        <p className="self-stretch w-full max-w-[456px] text-text-secondary font-['Golos_Text'] text-[13px] font-normal leading-[20px] [white-space:nowrap]" data-node="10644">Проверьте заказ перед оплатой.</p>
      </div>
      <div className="self-stretch min-h-[236px] w-full max-w-[456px] flex flex-col gap-space-m p-space-l items-start rounded-m bg-bg-surface relative [overflow:hidden]" data-node="10645">
        <div className="self-stretch min-h-[52px] w-full max-w-[408px] flex flex-col gap-space-xs items-start relative [overflow:hidden]" data-node="10646">
          <p className="self-stretch w-full max-w-[408px] text-text-secondary font-['Golos_Text'] text-[13px] font-normal leading-[20px] [white-space:nowrap] tracking-[0.16em] uppercase" data-node="10647"><OrderKind /></p>
          <p className="self-stretch w-full max-w-[408px] text-text-heading font-['Literata'] text-[22px] font-light leading-[28px] [white-space:nowrap]" data-node="10648"><OrderName /></p>
        </div>
        <div className="self-stretch min-h-[52px] w-full max-w-[408px] flex flex-col gap-space-xs items-start relative [overflow:hidden]" data-node="10649">
          <p className="self-stretch w-full max-w-[408px] text-text-secondary font-['Golos_Text'] text-[13px] font-normal leading-[20px] [white-space:nowrap] tracking-[0.16em] uppercase" data-node="10650">доступ</p>
          <p className="self-stretch w-full max-w-[408px] text-text-heading font-['Literata'] text-[22px] font-light leading-[28px] [white-space:nowrap]" data-node="10651">12 месяцев</p>
        </div>
        <div className="self-stretch min-h-[52px] w-full max-w-[408px] flex flex-col gap-space-xs items-start relative [overflow:hidden]" data-node="10652">
          <p className="self-stretch w-full max-w-[408px] text-text-secondary font-['Golos_Text'] text-[13px] font-normal leading-[20px] [white-space:nowrap] tracking-[0.16em] uppercase" data-node="10653">к оплате</p>
          <p className="self-stretch w-full max-w-[408px] text-text-heading font-['Literata'] text-[22px] font-light leading-[28px] [white-space:nowrap]" data-node="10654"><OrderPrice /></p>
        </div>
      </div>
      <CheckoutConsent />
      <p className="self-stretch w-full max-w-[456px] text-text-secondary font-['Golos_Text'] text-[13px] font-normal leading-[20px]" data-node="10669">Оплата проходит в защищённом окне платёжного сервиса. Кнопка активна после отметки о согласии с Условиями.</p>
      <a href="practice.html" aria-label="Вернуться к практикам" className="absolute left-[464px] top-6 w-8 h-[25px]" data-node="10670">
        <div className="absolute left-0 top-0 w-8 h-[25px] border-[1.73px] border-accent-muted" data-node="10671"></div>
      </a>
    </div>
  );
}
