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

  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <h1 className="text-xl font-semibold">Concept Map</h1>
        <p className="text-sm text-muted-foreground">ID: {id}</p>
      </div>
      <GraphView />
    </div>
  )
}
