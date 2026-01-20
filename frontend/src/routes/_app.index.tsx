import { createFileRoute } from '@tanstack/react-router'
import { KnowledgeGraphInitiator } from '@/components/app/knowledge-graph-initiator'

export const Route = createFileRoute('/_app/')({
  component: HomePage,
})

function HomePage() {
  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <KnowledgeGraphInitiator />
    </div>
  )
}
