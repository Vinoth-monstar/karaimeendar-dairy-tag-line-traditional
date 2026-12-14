import { createFileRoute } from '@tanstack/react-router'
import { milkIcon } from '@/server/milk-icon.server'

export const Route = createFileRoute('/favicon.ico')({
  server: { handlers: { GET: () => milkIcon('favicon.ico') } },
})
