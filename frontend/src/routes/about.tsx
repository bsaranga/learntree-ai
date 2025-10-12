import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  component: AboutComponent,
})

function AboutComponent() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-gray-900 to-gray-800 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold mb-6 text-purple-300">About Us</h1>
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-8 shadow-2xl border border-purple-500/20">
          <p className="text-xl text-gray-300 leading-relaxed mb-6">
            Welcome to our application! This is a demo page built with TanStack Router.
          </p>
          <p className="text-gray-400 leading-relaxed mb-4">
            TanStack Router is a fully type-safe router with built-in data fetching,
            state management, and URL search params that just work.
          </p>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-purple-900/30 p-4 rounded-lg border border-purple-500/30">
              <h3 className="text-lg font-semibold text-purple-300 mb-2">Type-Safe</h3>
              <p className="text-sm text-gray-400">Full TypeScript support with autocomplete</p>
            </div>
            <div className="bg-purple-900/30 p-4 rounded-lg border border-purple-500/30">
              <h3 className="text-lg font-semibold text-purple-300 mb-2">Fast</h3>
              <p className="text-sm text-gray-400">Optimized for performance</p>
            </div>
            <div className="bg-purple-900/30 p-4 rounded-lg border border-purple-500/30">
              <h3 className="text-lg font-semibold text-purple-300 mb-2">Modern</h3>
              <p className="text-sm text-gray-400">Built for modern React applications</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
