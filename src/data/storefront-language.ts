export type Language = 'en' | 'ta'

export const homePath = { en: '/', ta: '/ta' } as const
export const cataloguePath = { en: '/dairy-products', ta: '/ta/dairy-products' } as const

export function languageOf(path: string): Language {
  return path === '/ta' || path.startsWith('/ta/') ? 'ta' : 'en'
}

export function languagePages(path: string) {
  const clean = path.replace(/\/+$/, '') || '/'
  if (clean === '/' || clean === '/ta') return homePath
  if (clean === cataloguePath.en || clean === cataloguePath.ta) return cataloguePath
}
