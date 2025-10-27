import { createFileRoute } from '@tanstack/react-router'
import { GraphView } from '@/components/app/graph-view'
import { z } from 'zod'

// Define the search params schema
const cmapSearchSchema = z.object({
  id: z.string().min(1, 'Map ID is required'),
})

export const Route = createFileRoute('/_app/cmap')({
  component: CmapPage,
  validateSearch: cmapSearchSchema,
})

function CmapPage() {
  const { id } = Route.useSearch()
  console.log('Concept Map ID:', id)

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 min-h-0">
        <GraphView />
      </div>
    </div>
  )
}
