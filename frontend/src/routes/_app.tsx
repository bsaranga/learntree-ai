import { AppSidebar } from '@/components/app-sidebar'
import { createFileRoute, Outlet, useNavigate } from '@tanstack/react-router'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { useAuth } from '@/lib/auth-context'
import { useEffect, useRef } from 'react'

export const Route = createFileRoute('/_app')({
  component: AppLayout,
})

function AppLayout() {
  const { isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()
  const hasRedirected = useRef(false)

  useEffect(() => {
    // Only redirect once and only if not loading and not authenticated
    if (!isLoading && !isAuthenticated && !hasRedirected.current) {
      hasRedirected.current = true
      navigate({
        to: '/login',
        search: {
          redirect: window.location.pathname,
        },
      })
    }
  }, [isAuthenticated, isLoading, navigate])

  // Show nothing while checking authentication
  if (isLoading) {
    return null
  }

  // Show nothing if not authenticated (will redirect)
  if (!isAuthenticated) {
    return null
  }

  return (
    <SidebarProvider className="h-screen overflow-hidden">
      <AppSidebar />
      <SidebarInset className="flex flex-col h-screen overflow-hidden">
        <div className="flex flex-1 flex-col gap-4 p-4 min-h-0 overflow-hidden">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
