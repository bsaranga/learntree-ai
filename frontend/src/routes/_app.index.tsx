import { createFileRoute, redirect } from '@tanstack/react-router'
import { generateUniqueId } from '@/lib/utils'

export const Route = createFileRoute('/_app/')({
  beforeLoad: () => {
    // Generate a new unique ID and redirect to cmap route
    const id = generateUniqueId()
    throw redirect({
      to: '/cmap',
      search: { id },
    })
  },
})
