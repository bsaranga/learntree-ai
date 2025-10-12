import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="flex gap-8 mb-8">
        <a
          href="https://vite.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-transform hover:scale-110"
        >
          <img src={viteLogo} className="h-24 w-24" alt="Vite logo" />
        </a>
        <a
          href="https://react.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-transform hover:scale-110 animate-spin-slow"
        >
          <img src={reactLogo} className="h-24 w-24" alt="React logo" />
        </a>
      </div>

      <h1 className="text-5xl font-bold mb-8">Vite + React</h1>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Interactive Counter</CardTitle>
          <CardDescription>Click the button to increment the count</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={() => setCount((count) => count + 1)}
            className="w-full"
            size="lg"
          >
            count is {count}
          </Button>
          <p className="text-sm text-muted-foreground text-center">
            Edit <code className="bg-muted px-2 py-1 rounded">src/App.tsx</code> and save to test HMR
          </p>
        </CardContent>
      </Card>

      <p className="text-muted-foreground mt-8 text-sm">
        Click on the Vite and React logos to learn more
      </p>
    </div>
  )
}

export default App
