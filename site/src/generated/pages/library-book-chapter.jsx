// [object Object] (Library/book-chapter): разделы — FigCraft inspect.code; ассеты — слепок.
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'
import { Section02 } from './library-book-chapter/Section02.jsx'
import { Section03 } from './library-book-chapter/Section03.jsx'
import { Section04 } from './library-book-chapter/Section04.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'

export function LibraryBookChapterPage() {
  return (
    <main id="main" className="relative min-h-[1930px] w-full flex flex-col items-start bg-bg-reader" data-node="4258">
      <SiteHeader />
      <Section02 />
      <Section03 />
      <Section04 />
      <SiteFooter />
    </main>
  )
}
