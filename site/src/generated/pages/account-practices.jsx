// [object Object] (Technical/account-practices): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './account-practices/Section01.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function AccountPracticesPage() {
  return (
    <main id="main" className="relative min-h-[1261px] w-full flex flex-col items-start bg-bg-page" data-node="9186">
      <h1 className="sr-only" data-m3-hidden-h1>Мои практики</h1>
      <SiteHeader />
      <Section01 />
      <SiteFooter />
    </main>
  )
}
