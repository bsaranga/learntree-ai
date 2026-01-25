import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { GraphView } from '@/components/app/graph-view'
import { z } from 'zod'
import { useConceptGraph } from '@/lib/llm-service'
import { useEffect } from 'react'

// Define the search params schema
const cgSearchSchema = z.object({
  id: z.string().min(1, 'Map ID is required'),
})

export const Route = createFileRoute('/_app/kg')({
  component: ConceptGraphPage,
  validateSearch: cgSearchSchema,
})

function ConceptGraphPage() {
  const { id } = Route.useSearch()
  const navigate = useNavigate()
  const { data: conceptGraph, isError } = useConceptGraph(id)

  // Redirect to home if concept graph is not in cache
  useEffect(() => {
    if (isError) {
      navigate({ to: '/' })
    }
  }, [isError, navigate])

  if (!conceptGraph) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Preparing your journey...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 min-h-0">
        <GraphView
          id={conceptGraph.id}
          title={conceptGraph.name}
          domains={conceptGraph.field_tags}
          initialUserPrompt={conceptGraph.user_prompt}
        />
      </div>
    </div>
  )
}
