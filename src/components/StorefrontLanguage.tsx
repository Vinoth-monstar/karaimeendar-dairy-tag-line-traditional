import { Link, useRouterState } from '@tanstack/react-router'
import { cataloguePath, homePath, languageOf, languagePages } from '@/data/storefront-language'

export function useStorefrontLanguage() {
  const pathname = useRouterState({ select: state => state.location.pathname })
  const language = languageOf(pathname)
  const t = (english: string, tamil: string) => language === 'ta' ? tamil : english
  return { language, t, home: homePath[language], catalogue: cataloguePath[language] }
}

export function LanguageSwitch() {
  const pathname = useRouterState({ select: state => state.location.pathname })
  const paths = languagePages(pathname)
  if (!paths) return null
  const current = languageOf(pathname)
  return (
    <nav className="language-switch" aria-label={current === 'ta' ? 'மொழித் தேர்வு' : 'Language'}>
      {(['en', 'ta'] as const).map(language => {
        const label = language === 'en' ? 'English' : 'தமிழ்'
        return language === current
          ? <span key={language} lang={language} aria-current="page">{label}</span>
          : <Link key={language} lang={language} hrefLang={language} to={paths[language]} search={true} hash={true} resetScroll={false}>{label}</Link>
      })}
    </nav>
  )
}
