import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/router-devtools'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <>
      <div className="min-h-screen bg-gray-900">
        <nav className="bg-gray-800 border-b border-gray-700 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center space-x-4">
                <Link
                  to="/"
                  className="text-white hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                  activeProps={{
                    className: 'bg-gray-900 text-white px-3 py-2 rounded-md text-sm font-medium',
                  }}
                >
                  Home
                </Link>
                <Link
                  to="/about"
                  className="text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                  activeProps={{
                    className: 'bg-gray-900 text-white px-3 py-2 rounded-md text-sm font-medium',
                  }}
                >
                  About
                </Link>
                <Link
                  to="/dashboard"
                  className="text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                  activeProps={{
                    className: 'bg-gray-900 text-white px-3 py-2 rounded-md text-sm font-medium',
                  }}
                >
                  Dashboard
                </Link>
                <Link
                  to="/products"
                  className="text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                  activeProps={{
                    className: 'bg-gray-900 text-white px-3 py-2 rounded-md text-sm font-medium',
                  }}
                >
                  Products
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <Outlet />
      </div>
      <TanStackRouterDevtools />
    </>
  )
}
