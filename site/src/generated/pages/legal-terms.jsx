// [object Object] (Technical/legal-terms): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './legal-terms/Section01.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function LegalTermsPage() {
  return (
    <main id="main" className="relative min-h-[13979px] w-full flex flex-col items-start bg-bg-page" data-node="9928">
      <SiteHeader />
      <Section01 />
      <SiteFooter />
    </main>
  )
}
