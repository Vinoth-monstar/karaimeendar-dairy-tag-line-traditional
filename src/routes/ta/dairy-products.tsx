import { createFileRoute } from '@tanstack/react-router'
import { DairyCatalogue } from '@/components/DairyCatalogue'

export const Route = createFileRoute('/ta/dairy-products')({ component: DairyCatalogue })
