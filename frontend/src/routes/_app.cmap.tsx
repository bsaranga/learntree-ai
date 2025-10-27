import { useState, useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { GraphView } from '@/components/app/graph-view'
import { InitialPromptModal } from '@/components/app/initial-prompt-modal'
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
  const [initialPrompt, setInitialPrompt] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(true)

  // Reset modal state when ID changes (new map)
  useEffect(() => {
    setShowModal(true)
    setInitialPrompt(null)
  }, [id])

  const handlePromptSubmit = (prompt: string) => {
    console.log('Concept Map ID:', id)
    console.log('Initial Prompt:', prompt)
    setInitialPrompt(prompt)
    setShowModal(false)
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <InitialPromptModal open={showModal} onSubmit={handlePromptSubmit} />

      {initialPrompt && (
        <div className="flex-1 min-h-0">
          <GraphView />
        </div>
      )}
    </div>
  )
}
