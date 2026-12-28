// [object Object] (Method/main): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './method/Section01.jsx'
import { Section02 } from './method/Section02.jsx'
import { Section03 } from './method/Section03.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function MethodPage() {
  return (
    <main id="main" className="relative min-h-[2737px] w-full flex flex-col items-start bg-[#FFFFFF] [overflow:hidden]" data-node="9023">
      <SiteHeader />
      <Section01 />
      <Section02 />
      <Section03 />
      <SiteFooter />
    </main>
  )
}
