// [object Object] (Technical/not-found): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './not-found/Section01.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function NotFoundPage() {
  return (
    <main id="main" className="relative min-h-[1261px] w-full flex flex-col items-start bg-bg-page" data-node="9845">
      <SiteHeader />
      <Section01 />
      <SiteFooter />
    </main>
  )
}
