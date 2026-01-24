import { createFileRoute } from '@tanstack/react-router'
import { ConceptGraphInitiator } from '@/components/app/concept-graph-initiator'

export const Route = createFileRoute('/_app/')({
  component: HomePage,
})

function HomePage() {
  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <ConceptGraphInitiator />
    </div>
  )
}
