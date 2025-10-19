import { createFileRoute } from '@tanstack/react-router'
import App from '../App'

type IndexSearch = {
  cmapId?: string
}

export const Route = createFileRoute('/_app/')({
  component: App,
  validateSearch: (search: Record<string, unknown>): IndexSearch => {
    return {
      cmapId: search.cmapId as string | undefined,
    }
  },
})
