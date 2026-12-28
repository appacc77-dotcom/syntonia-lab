// [object Object] (Library/book-chapter-intro): разделы — FigCraft inspect.code; ассеты — слепок.
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'
import { Section02 } from './library-book-chapter-intro/Section02.jsx'
import { Section03 } from './library-book-chapter-intro/Section03.jsx'
import { Section04 } from './library-book-chapter-intro/Section04.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'

export function LibraryBookChapterIntroPage() {
  return (
    <main id="main" className="relative min-h-[3484px] w-full flex flex-col items-start bg-bg-reader" data-node="4418">
      <SiteHeader />
      <Section02 />
      <Section03 />
      <Section04 />
      <SiteFooter />
    </main>
  )
}
