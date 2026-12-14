export type MilkFlavour = 'cow' | 'rose' | 'badam'

export const milkFlavours = {
  cow: { name: 'Cow Milk', colour: '#2555c7', milk: '#fffdf5', subtitle: 'An everyday classic' },
  rose: { name: 'Rose Milk', colour: '#9d3657', milk: '#ffe4e8', subtitle: 'A sip of nostalgia' },
  badam: { name: 'Badam Milk', colour: '#88552c', milk: '#fff0ce', subtitle: 'Comfort in a glass' },
} satisfies Record<MilkFlavour, { name: string; colour: string; milk: string; subtitle: string }>
