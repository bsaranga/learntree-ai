import conf from '@/config'
import { AppSidebar } from '@/components/app-sidebar'
import { Separator } from '@/components/ui/separator'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar'
import { ThemeSwitcher } from '@/components/ui/theme-switcher'

export const Route = createFileRoute('/_app')({
  component: AppLayout,
  beforeLoad: async ({ location }) => {
    // Check if user is authenticated by calling the /api/Authentication/user-info endpoint
    const API_BASE_URL = conf.ApiBaseUrl

    try {
      const response = await fetch(`${API_BASE_URL}/api/Authentication/user-info`, {
        credentials: 'include',
      })

      if (!response.ok) {
        // User is not authenticated, redirect to login
        throw redirect({
          to: '/login',
          search: {
            redirect: location.href,
          },
        })
      }
    } catch (error) {
      // If it's already a redirect, re-throw it
      if (error instanceof Response && error.status === 302) {
        throw error
      }

      // Network error or other error, redirect to login
      throw redirect({
        to: '/login',
        search: {
          redirect: location.href,
        },
      })
    }
  },
})

function AppLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <ThemeSwitcher />
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
