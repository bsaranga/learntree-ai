import { render, type RenderOptions } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter, createRootRoute, createRoute } from '@tanstack/react-router'
import type { ReactElement, ReactNode } from 'react'

// Create a test router for components that need routing context
const rootRoute = createRootRoute({
  component: () => <div id="test-root" />,
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => <div>Test Route</div>,
})

const routeTree = rootRoute.addChildren([indexRoute])

// Custom render function that includes common providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  queryClient?: QueryClient
  withRouter?: boolean
}

export function renderWithProviders(
  ui: ReactElement,
  {
    queryClient = createTestQueryClient(),
    withRouter = false,
    ...renderOptions
  }: CustomRenderOptions = {}
) {
  function Wrapper({ children }: { children: ReactNode }) {
    const content = withRouter ? (
      <RouterProvider router={createRouter({ routeTree })}>
        {children}
      </RouterProvider>
    ) : (
      children
    )

    return <QueryClientProvider client={queryClient}>{content}</QueryClientProvider>
  }

  return { ...render(ui, { wrapper: Wrapper, ...renderOptions }), queryClient }
}

// Helper to create a test QueryClient with sensible defaults
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false, // Don't retry in tests
        gcTime: Infinity, // Don't garbage collect cache during tests
      },
      mutations: {
        retry: false, // Don't retry mutations in tests
      },
    },
    // Disable console errors during tests
    logger: {
      log: console.log,
      warn: console.warn,
      error: () => {}, // Suppress errors in tests
    },
  })
}

// Helper to wait for queries to settle
export async function waitForQueryToSettle(queryClient: QueryClient) {
  await queryClient.refetchQueries()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

// Re-export everything from testing library
export * from '@testing-library/react'
export { default as userEvent } from '@testing-library/user-event'
