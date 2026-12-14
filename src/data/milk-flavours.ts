export type MilkFlavour = 'cow' | 'rose' | 'badam'

export const milkFlavours = {
  cow: { name: 'Cow Milk', colour: '#2555c7', milk: '#fffdf5', description: 'Fresh cow milk for the filter coffee that starts your day.' },
  rose: { name: 'Rose Milk', colour: '#9d3657', milk: '#ffe4e8', description: 'Chilled rose milk for a sweet pause on a warm afternoon.' },
  badam: { name: 'Badam Milk', colour: '#88552c', milk: '#fff0ce', description: 'Almond-flavoured milk with a mellow, comforting finish.' },
} satisfies Record<MilkFlavour, { name: string; colour: string; milk: string; description: string }>
