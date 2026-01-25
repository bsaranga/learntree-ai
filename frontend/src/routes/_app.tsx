import { AppSidebar } from '@/components/app-sidebar'
import { createFileRoute, Outlet, useNavigate } from '@tanstack/react-router'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { useAuth } from '@/lib/auth-context'
import { useEffect } from 'react'
import { WebSocketProvider } from '@/lib/llm-service'

export const Route = createFileRoute('/_app')({
  component: AppLayout,
})

function AppLayout() {
  const { user, isAuthenticated, isLoading, isError } = useAuth()
  const navigate = useNavigate()

  // Redirect to login if not authenticated (after loading completes)
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate({
        to: '/login',
        search: {
          redirect: window.location.pathname,
        },
      })
    }
  }, [isAuthenticated, isLoading, navigate])

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  // Show error state if auth check failed
  if (isError) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-lg text-destructive">Failed to verify authentication</p>
          <p className="text-sm text-muted-foreground mt-2">Please try refreshing the page</p>
        </div>
      </div>
    )
  }

  // Don't render until we have user info (needed for WebSocket client ID)
  if (!user?.email) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <WebSocketProvider userEmail={user.email}>
      <SidebarProvider className="h-screen overflow-hidden">
        <AppSidebar />
        <SidebarInset className="flex flex-col h-screen overflow-hidden">
          <div className="flex flex-1 flex-col gap-4 p-4 min-h-0 overflow-hidden">
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </WebSocketProvider>
  )
}
