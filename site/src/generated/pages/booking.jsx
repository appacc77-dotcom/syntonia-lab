// [object Object] (Booking/main): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './booking/Section01.jsx'
import { Section02 } from './booking/Section02.jsx'
import { Section03 } from './booking/Section03.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function BookingPage() {
  return (
    <main id="main" className="relative min-h-[2416px] w-full flex flex-col items-start bg-[#FFFFFF] [overflow:hidden]" data-node="8230">
      <SiteHeader />
      <Section01 />
      <Section02 />
      <Section03 />
    </main>
  )
}
