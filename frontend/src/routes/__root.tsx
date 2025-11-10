import { AuthProvider } from '@/lib/auth-context'
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { Toaster } from '@/components/ui/toaster'

const devToolsEnabled = false

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <div className="h-full overflow-hidden">
      <AuthProvider>
        <Outlet />
      </AuthProvider>
      <Toaster />
      {devToolsEnabled && <TanStackRouterDevtools />}
    </div>
  )
}
