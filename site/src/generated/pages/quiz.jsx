// [object Object] (Quiz/quiz-q1): разделы — FigCraft inspect.code; ассеты — слепок.
import { Section01 } from './quiz/Section01.jsx'
import { SiteFooter } from '../../interactive/components/SiteFooter.jsx'
import { SiteHeader } from '../../interactive/components/SiteHeader.jsx'

export function QuizPage() {
  return (
    <main id="main" className="relative min-h-[1171.5px] w-full flex flex-col items-start bg-bg-page [overflow:hidden]" data-node="5950" style={{ height: '1171.5px' }}>
      <SiteHeader />
      <Section01 />
      <SiteFooter />
    </main>
  )
}
