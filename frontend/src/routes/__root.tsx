import { AuthProvider } from '@/lib/auth-context'
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'

const devToolsEnabled = import.meta.env.TANSTACK_DEV_TOOLS_ENABLED || false

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <>
      <AuthProvider>
        <Outlet />
      </AuthProvider>
      {devToolsEnabled && <TanStackRouterDevtools />}
    </>
  )
}
