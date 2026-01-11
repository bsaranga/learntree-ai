import { createFileRoute } from '@tanstack/react-router'
import { WebSocketTester } from '@/components/app/websocket-tester'

export const Route = createFileRoute('/_app/ws-test')({
  component: WebSocketTestPage,
})

function WebSocketTestPage() {
  return (
    <div className="h-full overflow-auto">
      <WebSocketTester />
    </div>
  )
}
