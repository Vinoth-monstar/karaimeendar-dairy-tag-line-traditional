import { createFileRoute } from '@tanstack/react-router'
import { DairyCatalogue } from '@/components/DairyCatalogue'

export const Route = createFileRoute('/dairy-products')({ component: DairyCatalogue })
