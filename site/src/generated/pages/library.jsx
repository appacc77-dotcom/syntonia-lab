// [object Object] (Library/main): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './library/Section01.jsx'
import { Section02 } from './library/Section02.jsx'
import { Section03 } from './library/Section03.jsx'
import { Section04 } from './library/Section04.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function LibraryPage() {
  return (
    <main id="main" className="relative min-h-[3188px] w-full flex flex-col items-start" data-node="3199">
      <SiteHeader />
      <Section01 />
      <Section02 />
      <Section03 />
      <Section04 />
      <SiteFooter />
    </main>
  )
}
