import { createFileRoute } from '@tanstack/react-router'
import { DairyHome } from '@/components/DairyHome'
import { homeSearch } from '@/data/home-search'

export const Route = createFileRoute('/ta/')({
  ...homeSearch,
  component: Home,
})

function Home() {
  return <DairyHome search={Route.useSearch()} />
}
