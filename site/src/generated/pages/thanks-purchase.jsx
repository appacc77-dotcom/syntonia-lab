// [object Object] (Technical/thanks-purchase): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './thanks-purchase/Section01.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function ThanksPurchasePage() {
  return (
    <main id="main" className="relative min-h-[1261px] w-full flex flex-col items-start bg-bg-page" data-node="9756">
      <SiteHeader />
      <Section01 />
      <SiteFooter />
    </main>
  )
}
