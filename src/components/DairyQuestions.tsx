import { languageOf } from '@/data/storefront-language'
import { storefrontSeo } from '@/lib/storefront-seo'
import { pageSeo } from '@/lib/monstarx/seo'

export function DairyQuestions({ path }: { path: string }) {
  const questions = pageSeo(path, storefrontSeo(path)).faq
  if (!questions.length) return null
  return (
    <section className="page-width py-12 sm:py-16" aria-labelledby="dairy-questions">
      <h2 id="dairy-questions" className="font-display text-3xl text-navy sm:text-4xl">{languageOf(path) === 'ta' ? 'பால் பண்ணை பற்றிய கேள்விகள்' : 'Questions about our paalpannai'}</h2>
      <div className="mt-6 divide-y divide-line border-y border-line">
        {questions.map(({ q, a }) => (
          <details key={q} className="py-1">
            <summary lang={/[\u0b80-\u0bff]/.test(q) ? 'ta' : undefined} className="cursor-pointer py-4 text-sm font-bold text-navy">{q}</summary>
            <p lang={/[\u0b80-\u0bff]/.test(a) ? 'ta' : undefined} className="max-w-2xl pb-4 text-sm leading-7 text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
