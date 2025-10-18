import { createFileRoute } from '@tanstack/react-router'
import App from '../App'

type IndexSearch = {
  chatId?: string
}

export const Route = createFileRoute('/_app/')({
  component: App,
  validateSearch: (search: Record<string, unknown>): IndexSearch => {
    return {
      chatId: search.chatId as string | undefined,
    }
  },
})
