// [object Object] (Technical/legal-privacy): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './legal-privacy/Section01.jsx'
import { Section02 } from './legal-privacy/Section02.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function LegalPrivacyPage() {
  return (
    <main id="main" className="relative min-h-[13973px] w-full flex flex-col items-start bg-bg-page" data-node="10113">
      <SiteHeader />
      <Section01 />
      <Section02 />
    </main>
  )
}
