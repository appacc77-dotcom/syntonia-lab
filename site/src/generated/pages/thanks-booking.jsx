// [object Object] (Technical/thanks-booking): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './thanks-booking/Section01.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function ThanksBookingPage() {
  return (
    <main id="main" className="relative min-h-[1324px] w-full flex flex-col items-start bg-bg-page" data-node="9564">
      <SiteHeader />
      <Section01 />
      <SiteFooter />
    </main>
  )
}
