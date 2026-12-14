import { languageOf } from '@/data/storefront-language'
import { seoConfig } from '@/lib/monstarx/seo'

// MonstarX manages page copy and crawler policies. Its locale and default FAQ
// apply site-wide, so select the Tamil language and Tamil questions on Tamil URLs.
export function storefrontSeo(path: string) {
  if (languageOf(path) === 'en') return seoConfig
  return {
    ...seoConfig,
    locale: 'ta-IN',
    faq: seoConfig.faq.filter(question => /[\u0B80-\u0BFF]/.test(question.q)),
  }
}
