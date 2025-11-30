import { createFileRoute } from '@tanstack/react-router'
import { ConceptMapInitiator } from '@/components/app/concept-map-initiator'

export const Route = createFileRoute('/_app/')({
  component: HomePage,
})

function HomePage() {
  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <ConceptMapInitiator />
    </div>
  )
}
