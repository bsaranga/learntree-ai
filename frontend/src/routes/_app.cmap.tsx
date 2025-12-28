import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { GraphView } from '@/components/app/graph-view'
import { z } from 'zod'
import { useConceptMap } from '@/lib/llm-service'
import { useEffect } from 'react'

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
  const navigate = useNavigate()
  const { data: conceptMap, isError } = useConceptMap(id)

  // Redirect to home if concept map is not in cache
  useEffect(() => {
    if (isError) {
      navigate({ to: '/' })
    }
  }, [isError, navigate])

  if (!conceptMap) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading concept map...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 min-h-0">
        <GraphView
          id={conceptMap.id}
          title={conceptMap.name}
          domains={conceptMap.field_tags}
        />
      </div>
    </div>
  )
}
