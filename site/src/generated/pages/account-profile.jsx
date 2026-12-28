// [object Object] (Technical/account-profile): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './account-profile/Section01.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function AccountProfilePage() {
  return (
    <main id="main" className="relative min-h-[1261px] w-full flex flex-col items-start bg-bg-page" data-node="9375">
      <h1 className="sr-only" data-m3-hidden-h1>Профиль</h1>
      <SiteHeader />
      <Section01 />
      <SiteFooter />
    </main>
  )
}
