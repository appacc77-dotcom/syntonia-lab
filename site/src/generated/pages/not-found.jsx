// [object Object] (Technical/not-found): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './not-found/Section01.jsx'
import { Section02 } from './not-found/Section02.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function NotFoundPage() {
  return (
    <main id="main" className="relative min-h-[1261px] w-full flex flex-col items-start bg-bg-page" data-node="9845">
      <SiteHeader />
      <Section01 />
      <Section02 />
    </main>
  )
}
