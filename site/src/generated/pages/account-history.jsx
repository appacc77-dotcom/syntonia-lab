// [object Object] (Technical/account-history): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './account-history/Section01.jsx'
import { Section02 } from './account-history/Section02.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function AccountHistoryPage() {
  return (
    <main id="main" className="relative min-h-[1261px] w-full flex flex-col items-start bg-bg-page" data-node="9312">
      <h1 className="sr-only" data-m3-hidden-h1>История</h1>
      <SiteHeader />
      <Section01 />
      <Section02 />
    </main>
  )
}
