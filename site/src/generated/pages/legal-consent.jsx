// [object Object] (Technical/legal-consent): разделы — FigCraft inspect.code; ассеты — слепок.
import { BookingConsent } from '../../interactive/components/BookingConsent.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function LegalConsentPage() {
  return (
    <main id="main" className="relative w-full flex flex-col items-start bg-bg-page" data-node="10460">
      <SiteHeader />
      <BookingConsent />
      <SiteFooter />
    </main>
  )
}
