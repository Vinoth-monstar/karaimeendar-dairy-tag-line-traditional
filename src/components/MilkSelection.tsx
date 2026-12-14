import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { MilkFlavour } from '@/data/milk-flavours'

type CrateItem = { flavour: MilkFlavour; litres: number; count: number }

function useSelection() {
  const [flavour, setFlavour] = useState<MilkFlavour>('cow')
  const [litres, setLitres] = useState(1)
  const [crate, setCrate] = useState<CrateItem[]>([])
  const [motion, setMotion] = useState<boolean | null>(null)
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setMotion(!preference.matches)
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])
  return { flavour, setFlavour, litres, setLitres, crate, setCrate, motion, setMotion }
}

const MilkSelection = createContext<ReturnType<typeof useSelection> | null>(null)

export function MilkSelectionProvider({ children }: { children: ReactNode }) {
  const selection = useSelection()
  return <MilkSelection.Provider value={selection}>{children}</MilkSelection.Provider>
}

export function useMilkSelection() {
  const selection = useContext(MilkSelection)
  if (!selection) throw new Error('MilkSelectionProvider is missing')
  return selection
}
