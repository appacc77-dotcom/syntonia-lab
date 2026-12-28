// [object Object] (Technical/practice-detail): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './practice-detail/Section01.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function PracticeDetailPage() {
  return (
    <main id="main" className="relative min-h-[1261px] w-full flex flex-col items-start bg-bg-page" data-node="9438">
      <h1 className="sr-only" data-m3-hidden-h1>Практика</h1>
      <SiteHeader />
      <Section01 />
      <SiteFooter />
    </main>
  )
}
