import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  useWebSocket,
  useWebSocketMessages,
  useWebSocketNotifications,
  useWebSocketProgress,
  type WSServerMessage,
  type WSNotification,
  type WSProgress,
} from '@/lib/llm-service'
import { useUserInfo } from '@/lib/api'

interface LogEntry {
  id: number
  timestamp: Date
  type: 'sent' | 'received' | 'system'
  message: string
  data?: unknown
}

export function WebSocketTester() {
  const {data: userInfo} = useUserInfo();

  // Simple synchronous hash function
  const hashEmail = (email: string) => {
    let hash = 0;
    for (let i = 0; i < email.length; i++) {
      const char = email.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  };

  const [clientId] = useState(() => hashEmail(userInfo?.email || 'anonymous'));
  const [channel, setChannel] = useState('')
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [nextId, setNextId] = useState(1)

  const addLog = useCallback((type: LogEntry['type'], message: string, data?: unknown) => {
    setLogs((prev) => [
      { id: nextId, timestamp: new Date(), type, message, data },
      ...prev.slice(0, 99), // Keep last 100 entries
    ])
    setNextId((n) => n + 1)
  }, [nextId])

  const {
    connectionState,
    isConnected,
    error,
    disconnect,
    reconnect,
    subscribe,
    unsubscribe,
    client,
  } = useWebSocket(clientId)

  // Log all incoming messages
  useWebSocketMessages((message: WSServerMessage) => {
    addLog('received', `[${message.type}]`, message)
  })

  // Log notifications specifically
  useWebSocketNotifications((notification: WSNotification) => {
    addLog('system', `Notification (${notification.level}): ${notification.message}`)
  })

  // Log progress updates
  useWebSocketProgress((progress: WSProgress) => {
    addLog('system', `Progress: ${progress.operation_name} - ${progress.progress}% (${progress.status})`)
  })

  const handlePing = () => {
    if (client) {
      client.ping()
      addLog('sent', 'ping')
    }
  }

  const handleSubscribe = () => {
    if (channel.trim()) {
      subscribe(channel.trim())
      addLog('sent', `subscribe: ${channel.trim()}`)
      setChannel('')
    }
  }

  const handleUnsubscribe = (ch: string) => {
    unsubscribe(ch)
    addLog('sent', `unsubscribe: ${ch}`)
  }

  const handleDisconnect = () => {
    disconnect()
    addLog('system', 'Disconnected manually')
  }

  const handleReconnect = () => {
    reconnect()
    addLog('system', 'Reconnecting...')
  }

  const handleClearLogs = () => {
    setLogs([])
  }

  const getConnectionBadgeVariant = () => {
    switch (connectionState) {
      case 'connected':
        return 'default'
      case 'connecting':
      case 'reconnecting':
        return 'secondary'
      case 'disconnected':
        return 'destructive'
      default:
        return 'outline'
    }
  }

  return (
    <div className="space-y-4 p-4 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>WebSocket Tester</span>
            <Badge variant={getConnectionBadgeVariant()}>{connectionState}</Badge>
          </CardTitle>
          <CardDescription>
            Client ID: <code className="bg-muted px-1 rounded">{clientId}</code>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Connection Controls */}
          <div className="flex gap-2 flex-wrap">
            <Button onClick={handlePing} disabled={!isConnected} size="sm">
              Ping
            </Button>
            <Button
              onClick={isConnected ? handleDisconnect : handleReconnect}
              variant={isConnected ? 'destructive' : 'default'}
              size="sm"
            >
              {isConnected ? 'Disconnect' : 'Reconnect'}
            </Button>
          </div>

          {/* Error Display */}
          {error && (
            <div className="text-destructive text-sm bg-destructive/10 p-2 rounded">
              Error: {error.message}
            </div>
          )}

          {/* Channel Subscription */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                placeholder="Channel name (e.g., concept_map:123)"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubscribe()}
                className="flex-1"
              />
              <Button onClick={handleSubscribe} disabled={!isConnected || !channel.trim()} size="sm">
                Subscribe
              </Button>
            </div>

            {/* Active Subscriptions */}
            {client && client.channels.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                <span className="text-sm text-muted-foreground">Subscribed:</span>
                {client.channels.map((ch) => (
                  <Badge key={ch} variant="outline" className="cursor-pointer" onClick={() => handleUnsubscribe(ch)}>
                    {ch} &times;
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Message Log */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between text-base">
            <span>Message Log</span>
            <Button onClick={handleClearLogs} variant="ghost" size="sm">
              Clear
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80 overflow-y-auto font-mono text-xs space-y-1 bg-muted/50 p-2 rounded">
            {logs.length === 0 ? (
              <div className="text-muted-foreground text-center py-8">No messages yet</div>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className={`p-1 rounded ${
                    log.type === 'sent'
                      ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
                      : log.type === 'received'
                        ? 'bg-green-500/10 text-green-700 dark:text-green-300'
                        : 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-300'
                  }`}
                >
                  <span className="text-muted-foreground">
                    [{log.timestamp.toLocaleTimeString()}]
                  </span>{' '}
                  <span className="font-semibold">{log.type.toUpperCase()}</span>:{' '}
                  {log.message}
                  {(log.data as object) && (
                    <pre className="mt-1 text-[10px] overflow-x-auto whitespace-pre-wrap break-all opacity-75">
                      {JSON.stringify(log.data, null, 2)}
                    </pre>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
