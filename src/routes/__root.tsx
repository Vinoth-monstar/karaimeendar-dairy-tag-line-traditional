import type { ReactNode } from 'react'
import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import { useStorefrontPath } from '@/components/StorefrontLanguage'
import { MilkSelectionProvider } from '@/components/MilkSelection'
import { languagePages } from '@/data/storefront-language'
import { storefrontSeo } from '@/lib/storefront-seo'
import { absoluteUrl, seoConfig, seoHead } from '@/lib/monstarx/seo'

import appCss from '../styles.css?url'

export const Route = createRootRoute({
  // Titles, descriptions, social cards and structured data for every page come from the SEO/GEO tab
  // (src/seo.config.ts). A page that wants its own title sets head() in its own route file.
  head: (ctx) => {
    const path = ctx.matches.at(-1)?.pathname ?? '/'
    const config = storefrontSeo(path)
    const seo = seoHead(ctx, config)
    const pages = languagePages(path)
    const alternates = pages && config.siteUrl ? [
      { rel: 'alternate', hrefLang: 'en-IN', href: absoluteUrl(pages.en) },
      { rel: 'alternate', hrefLang: 'ta-IN', href: absoluteUrl(pages.ta) },
      { rel: 'alternate', hrefLang: 'x-default', href: absoluteUrl(pages.en) },
    ] : []
    return {
      ...seo,
      links: [
        ...seo.links,
        ...alternates,
        { rel: 'icon', href: '/favicon.ico', sizes: '16x16 32x32 48x48' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
        { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png', sizes: '180x180' },
        { rel: 'manifest', href: '/site.webmanifest' },
        ...(seoConfig.llms.enabled ? [{ rel: 'describedby', href: '/llms.txt', type: 'text/plain' }] : []),
        { rel: 'stylesheet', href: appCss },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Manrope:wght@400;500;600;650;700;750;800&display=swap' },
      ],
    }
  },
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: ReactNode }) {
  const path = useStorefrontPath()
  return (
    <html lang={storefrontSeo(path).locale || 'en'}>
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-white text-neutral-900 antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  return <MilkSelectionProvider><Outlet /></MilkSelectionProvider>
}

function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center p-8 text-center">
      <div>
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <p className="mt-2 text-neutral-500">The page you are looking for does not exist.</p>
      </div>
    </main>
  )
}
