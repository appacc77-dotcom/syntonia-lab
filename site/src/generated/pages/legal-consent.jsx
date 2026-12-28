// [object Object] (Technical/legal-consent): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './legal-consent/Section01.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function LegalConsentPage() {
  return (
    <main id="main" className="relative min-h-[8135px] w-full flex flex-col items-start bg-bg-page" data-node="10460">
      <SiteHeader />
      <Section01 />
      <SiteFooter />
    </main>
  )
}
