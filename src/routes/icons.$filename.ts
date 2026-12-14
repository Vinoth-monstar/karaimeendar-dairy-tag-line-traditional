import { createFileRoute } from '@tanstack/react-router'
import { milkIcon } from '@/server/milk-icon.server'

export const Route = createFileRoute('/icons/$filename')({
  server: { handlers: { GET: ({ params }) => milkIcon(params.filename) } },
})
