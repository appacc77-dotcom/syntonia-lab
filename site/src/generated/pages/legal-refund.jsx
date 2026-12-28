// [object Object] (Technical/legal-refund): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './legal-refund/Section01.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function LegalRefundPage() {
  return (
    <main id="main" className="relative min-h-[10201px] w-full flex flex-col items-start bg-bg-page" data-node="10289">
      <SiteHeader />
      <Section01 />
      <SiteFooter />
    </main>
  )
}
