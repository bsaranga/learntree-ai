import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { GraphView } from '@/components/app/graph-view'
import { z } from 'zod'
import { useKnowledgeGraph } from '@/lib/llm-service'
import { useEffect } from 'react'

// Define the search params schema
const kgSearchSchema = z.object({
  id: z.string().min(1, 'Map ID is required'),
})

export const Route = createFileRoute('/_app/kg')({
  component: KnowledgeGraphPage,
  validateSearch: kgSearchSchema,
})

function KnowledgeGraphPage() {
  const { id } = Route.useSearch()
  const navigate = useNavigate()
  const { data: knowledgeGraph, isError } = useKnowledgeGraph(id)

  // Redirect to home if knowledge graph is not in cache
  useEffect(() => {
    if (isError) {
      navigate({ to: '/' })
    }
  }, [isError, navigate])

  if (!knowledgeGraph) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading knowledge graph...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 min-h-0">
        <GraphView
          id={knowledgeGraph.id}
          title={knowledgeGraph.name}
          domains={knowledgeGraph.field_tags}
        />
      </div>
    </div>
  )
}
