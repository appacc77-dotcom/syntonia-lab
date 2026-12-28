// [object Object] (Masters/main): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './masters/Section01.jsx'
import { Section02 } from './masters/Section02.jsx'
import { Section03 } from './masters/Section03.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function MastersPage() {
  return (
    // Высота страницы — по контенту: секции можно скрывать флагами (см. VISIBLE_MASTERS
// в masters/Section02.jsx), и страница не оставляет пустоту.
    <main id="main" className="relative w-full flex flex-col items-start" data-node="2692">
      <SiteHeader />
      <Section01 />
      <Section02 />
      <Section03 />
      <SiteFooter />
    </main>
  )
}
