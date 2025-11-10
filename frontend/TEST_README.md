# Frontend Testing Guide

This document describes the testing infrastructure and practices for the LearnTree AI frontend application.

## Technology Stack

- **Vitest**: Fast, modern test runner with native ESM support
- **Testing Library**: React testing utilities for component testing
- **MSW (Mock Service Worker)**: API mocking at the network level
- **jsdom**: Browser environment simulation

## Test Structure

```
frontend/src/
├── test/
│   ├── setup.ts                 # Global test setup and configuration
│   ├── mocks/
│   │   ├── server.ts           # MSW server configuration
│   │   └── handlers.ts         # API mock handlers
│   └── utils/
│       ├── test-utils.tsx      # Custom render functions and helpers
│       └── mock-data.ts        # Reusable mock data
├── lib/
│   ├── __tests__/              # Tests for lib modules
│   │   ├── token-storage.test.ts
│   │   └── auth-context.test.tsx
│   └── api/
│       └── __tests__/          # Tests for API modules
│           ├── client.test.ts
│           ├── auth.test.ts
│           └── user.test.ts
└── components/
    └── __tests__/              # Tests for components (future)
```

## Running Tests

```bash
# Run tests in watch mode (interactive)
npm test

# Run tests once (CI mode)
npm run test:run

# Run tests with UI
npm run test:ui

# Run tests with coverage report
npm run test:coverage
```

## Test Coverage

Current test coverage includes:

### Token Storage (`lib/__tests__/token-storage.test.ts`)
- ✅ Setting and getting authentication state
- ✅ Token refresh timestamp management
- ✅ Refresh token validation logic
- ✅ LocalStorage error handling
- ✅ Token cleanup

### API Client (`lib/api/__tests__/client.test.ts`)
- ✅ GET/POST/PUT/DELETE requests
- ✅ Query parameter handling
- ✅ Error response handling (400, 401, 500)
- ✅ Automatic token refresh on 401
- ✅ Request queuing during token refresh
- ✅ Empty response handling (204 No Content)
- ✅ Credentials inclusion
- ✅ Network error handling

### Auth Mutations (`lib/api/__tests__/auth.test.ts`)
- ✅ Login flow and navigation
- ✅ Logout and cache clearing
- ✅ Registration
- ✅ Email confirmation
- ✅ Password reset flow
- ✅ Token refresh mutation
- ✅ Query invalidation after auth changes

### User Info Query (`lib/api/__tests__/user.test.ts`)
- ✅ Successful data fetching
- ✅ Infinite cache duration (staleTime: Infinity)
- ✅ No refetch on mount
- ✅ No refetch on window focus
- ✅ Manual invalidation
- ✅ Manual refetch
- ✅ Request deduplication
- ✅ Error handling without retries

### Auth Context (`lib/__tests__/auth-context.test.tsx`)
- ✅ Initial loading state
- ✅ User data fetching on mount
- ✅ Authentication state management
- ✅ Logout functionality
- ✅ Manual refetch
- ✅ Automatic token refresh triggers
- ✅ Token refresh failure handling
- ✅ Cache invalidation after token refresh
- ✅ Error handling outside provider

## Writing Tests

### Basic Test Structure

```typescript
import { describe, it, expect, beforeEach } from 'vitest'

describe('Feature Name', () => {
  beforeEach(() => {
    // Clean up before each test
    localStorage.clear()
  })

  it('should do something', () => {
    // Arrange
    const input = 'test'

    // Act
    const result = doSomething(input)

    // Assert
    expect(result).toBe('expected')
  })
})
```

### Testing React Components

```typescript
import { renderWithProviders } from '@/test/utils/test-utils'
import { screen, waitFor } from '@testing-library/react'

it('should render component', async () => {
  renderWithProviders(<MyComponent />)

  // Wait for async operations
  await waitFor(() => {
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })
})
```

### Testing React Query Hooks

```typescript
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { createTestQueryClient } from '@/test/utils/test-utils'

it('should fetch data', async () => {
  const queryClient = createTestQueryClient()

  const { result } = renderHook(() => useMyQuery(), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    ),
  })

  await waitFor(() => expect(result.current.isSuccess).toBe(true))
  expect(result.current.data).toEqual(expectedData)
})
```

### Mocking API Responses

```typescript
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'

it('should handle API error', async () => {
  // Override handler for this test
  server.use(
    http.get('/api/endpoint', () => {
      return HttpResponse.json(
        { error: 'Something went wrong' },
        { status: 500 }
      )
    })
  )

  // Test error handling
  await expect(fetchData()).rejects.toThrow()
})
```

## Testing Best Practices

### 1. Isolation
- Each test should be independent
- Use `beforeEach` to reset state
- Clear localStorage, sessionStorage, and mocks

### 2. Async Operations
- Always use `await waitFor()` for async operations
- Don't use arbitrary timeouts
- Wait for specific conditions, not fixed durations

### 3. Mock Data
- Keep mock data in centralized files
- Reuse mock data across tests
- Make mock data realistic

### 4. Error Testing
- Test both success and error paths
- Test edge cases (empty responses, network errors, etc.)
- Verify error messages and error states

### 5. Query Testing
- Test caching behavior
- Test invalidation scenarios
- Test loading and error states
- Verify refetch behavior

### 6. Component Testing
- Test user interactions
- Test accessibility
- Test conditional rendering
- Avoid testing implementation details

## Continuous Integration

The test suite is designed to run in CI environments:
- Fast execution (< 2 seconds for 48 tests)
- No flaky tests
- Clear error messages
- Deterministic behavior

## Debugging Tests

```bash
# Run a specific test file
npm test -- token-storage.test.ts

# Run tests matching a pattern
npm test -- --grep="token refresh"

# Run with verbose output
npm test -- --reporter=verbose

# Run in debug mode (with Chrome DevTools)
npm test -- --inspect-brk
```

## Common Issues

### 1. Tests Timing Out
- Check for missing `await` keywords
- Ensure MSW handlers are returning responses
- Check for infinite loops in useEffect

### 2. Tests Failing Intermittently
- Avoid relying on timing
- Use `waitFor` instead of fixed delays
- Ensure proper cleanup in `afterEach`

### 3. Mock Not Working
- Check that mock handler URL matches exactly
- Ensure MSW server is set up in setup.ts
- Verify handler is registered before test runs

## Future Improvements

- [ ] Add visual regression testing
- [ ] Add E2E tests with Playwright
- [ ] Add component screenshot testing
- [ ] Increase coverage to 80%+
- [ ] Add performance testing
- [ ] Add accessibility testing with axe-core

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [MSW Documentation](https://mswjs.io/)
- [React Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
