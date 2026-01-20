# Frontend Authentication System

This document provides a comprehensive overview of the frontend authentication architecture, explaining how all components work together to provide secure, reliable, and user-friendly authentication.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Core Principles](#core-principles)
3. [Token Management](#token-management)
4. [Authentication Flow](#authentication-flow)
5. [Component Reference](#component-reference)
6. [Cross-Tab Synchronization](#cross-tab-synchronization)
7. [API Integration](#api-integration)
8. [WebSocket Authentication](#websocket-authentication)
9. [Route Protection](#route-protection)
10. [Error Handling](#error-handling)
11. [Security Considerations](#security-considerations)

---

## Architecture Overview

### High-Level Design

```
┌─────────────────────────────────────────────────────────────┐
│                      React Application                       │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              AuthProvider (Context)                 │    │
│  │  - Manages auth state                               │    │
│  │  - Provides useAuth() hook                          │    │
│  │  - Handles cross-tab sync events                    │    │
│  │  - Listens for auth failures                        │    │
│  └─────────────┬──────────────────────────────────────┘    │
│                │                                              │
│  ┌─────────────▼──────────────────────────────────────┐    │
│  │          useUserInfo (React Query)                  │    │
│  │  - Fetches user data from API                       │    │
│  │  - Single source of truth for auth state            │    │
│  │  - Handles retries and caching                      │    │
│  └─────────────┬──────────────────────────────────────┘    │
│                │                                              │
│  ┌─────────────▼──────────────────────────────────────┐    │
│  │              API Client (Fetch)                     │    │
│  │  - Proactive token refresh (before expiry)         │    │
│  │  - Reactive token refresh (on 401)                 │    │
│  │  - Request/response interceptor                     │    │
│  └─────────────┬──────────────────────────────────────┘    │
│                │                                              │
└────────────────┼──────────────────────────────────────────────┘
                 │
                 ▼
        ┌────────────────┐
        │  Backend API   │
        │  - Issues      │
        │    HttpOnly    │
        │    cookies     │
        └────────────────┘
```

### Data Flow

1. **User Login** → Backend sets HttpOnly cookies
2. **API Requests** → Cookies sent automatically by browser
3. **Auth State** → Determined by user-info API response
4. **Token Refresh** → Automatic (proactive + reactive)
5. **Cross-Tab Sync** → BroadcastChannel + localStorage events

---

## Core Principles

### 1. Single Source of Truth

**Auth state comes ONLY from the API response, not from localStorage.**

```typescript
// ✅ CORRECT: Auth state from API
const { data: user } = useUserInfo()
const isAuthenticated = !!user

// ❌ WRONG: Auth state from localStorage (old approach)
// const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true'
```

**Why?** HttpOnly cookies are managed by the backend and can't be read by JavaScript. The only way to know if the user is authenticated is to ask the API.

### 2. Metadata-Only LocalStorage

**LocalStorage stores optimization metadata, NOT auth state.**

```typescript
// What's stored in localStorage:
{
  "last_token_refresh": "2026-01-18T10:30:00.000Z",  // When token was last refreshed
  "token_expiry": "2026-01-18T10:45:00.000Z"         // When token expires
}

// What's NOT stored:
// - isAuthenticated flag
// - Access token
// - Refresh token
// - User data
```

**Why?** Storing auth state in localStorage creates a dual source of truth that can desynchronize from cookies.

### 3. Proactive + Reactive Token Refresh

**Refresh tokens BEFORE they expire (proactive) and after 401 errors (reactive).**

```typescript
// Proactive: Before every API request
if (tokenStorage.isTokenExpiringSoon(60)) {
  await refreshToken()  // Refresh if expiring in < 60 seconds
}

// Reactive: After 401 response
if (response.status === 401) {
  await refreshToken()  // Token expired, refresh it
  return retry(originalRequest)
}
```

**Why?** Proactive refresh prevents requests from failing due to expired tokens, providing a seamless user experience.

### 4. Cross-Tab Synchronization

**All browser tabs/windows stay synchronized using BroadcastChannel API.**

```typescript
// When user logs out in Tab A:
broadcastLogout()  // Sends event to all tabs

// Tab B receives the event:
onCrossTabAuthEvent((eventType) => {
  if (eventType === 'logout') {
    queryClient.clear()
    navigate({ to: '/login' })
  }
})
```

**Why?** Without cross-tab sync, logging out in one tab leaves other tabs authenticated, causing confusion.

---

## Token Management

### Token Types

The system uses three types of tokens:

#### 1. Access Token (HTTP Cookie)
- **Lifetime:** 15 minutes
- **Storage:** HttpOnly cookie (backend-managed)
- **Purpose:** Authenticate API requests
- **Renewal:** Automatic via refresh token

#### 2. Refresh Token (HTTP Cookie)
- **Lifetime:** 7 days
- **Storage:** HttpOnly cookie (backend-managed)
- **Purpose:** Obtain new access tokens
- **Rotation:** Single-use (replaced on each refresh)

#### 3. WebSocket Token (Query Parameter)
- **Lifetime:** Configurable (typically 30 seconds)
- **Storage:** In-memory only
- **Purpose:** Authenticate WebSocket connections
- **Renewal:** Automatic based on token expiry (5 seconds before expiration)

### Token Storage

```typescript
// Backend (Set-Cookie headers):
access_token=<jwt>;     HttpOnly; Secure; SameSite=None; Max-Age=900
refresh_token=<token>;  HttpOnly; Secure; SameSite=None; Max-Age=604800

// Frontend (localStorage - metadata only):
{
  "last_token_refresh": "2026-01-18T10:30:00.000Z",
  "token_expiry": "2026-01-18T10:45:00.000Z"
}

// WebSocket (in-memory):
const token = await getWebSocketToken()
ws.connect(`wss://api/ws/${clientId}?access_token=${token}`)
```

### Token Lifecycle

```
Login
  ↓
Backend sets cookies (access_token + refresh_token)
  ↓
Frontend stores expiry metadata in localStorage
  ↓
[13 minutes pass]
  ↓
Proactive refresh triggered (2 min before expiry)
  ↓
Backend issues new cookies
  ↓
Frontend updates expiry metadata
  ↓
[Repeat until user logs out or refresh token expires]
```

---

## Authentication Flow

### 1. Login Flow

```typescript
// User submits login form
const loginMutation = useLogin()
loginMutation.mutate({ email, password })

// Backend validates credentials
// ✅ Success:
1. Backend sets HttpOnly cookies (access_token, refresh_token)
2. Frontend stores token expiry metadata
3. Frontend broadcasts login event to other tabs
4. Frontend invalidates user queries
5. Frontend navigates to home page or redirect URL

// ❌ Failure:
1. Backend returns 401 with error message
2. Frontend displays error to user
3. User remains on login page
```

**Code:**
```typescript
// src/lib/api/auth.ts
export const useLogin = (redirectUrl?: string) => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: LoginRequest) =>
      apiClient.post('/api/Authentication/login', data),
    onSuccess: async () => {
      const { broadcastLogin } = await import('../cross-tab-auth')

      // Store token metadata (expiry: 15 minutes from now)
      const expiryDate = new Date(Date.now() + 15 * 60 * 1000)
      tokenStorage.setLastRefresh(expiryDate)

      // Broadcast login to other tabs
      broadcastLogin()

      // Invalidate any user-related queries
      queryClient.invalidateQueries({ queryKey: ['user'] })

      // Navigate to redirect URL or home page
      if (redirectUrl) {
        window.location.href = redirectUrl
      } else {
        navigate({ to: '/' })
      }
    },
  })
}
```

### 2. Authentication Check Flow

```typescript
// App loads
AuthProvider mounts
  ↓
useUserInfo() executes
  ↓
API call: GET /api/Authentication/user-info
  ↓
Backend validates access_token cookie
  ↓
[If valid]
  ↓
Backend returns user data
  ↓
Frontend: isAuthenticated = true
  ↓
User sees protected content

[If invalid/expired]
  ↓
Backend returns 401
  ↓
Frontend triggers token refresh
  ↓
[If refresh succeeds]
  ↓
Retry user-info request
  ↓
User sees protected content

[If refresh fails]
  ↓
Frontend triggers auth failure event
  ↓
Frontend clears queries
  ↓
Frontend redirects to login
```

**Code:**
```typescript
// src/lib/auth-context.tsx
export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: user, isLoading, isError, refetch } = useUserInfo()

  const value = {
    user: user ?? null,
    isLoading,
    isError,
    isAuthenticated: !!user && !isError,  // Single source of truth
    logout,
    refetch,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
```

### 3. Token Refresh Flow

```typescript
// Proactive Refresh (before every API request):
if (tokenStorage.isTokenExpiringSoon(60)) {
  if (isRefreshing) {
    await waitForRefresh()
  } else {
    await refreshToken()
  }
}

// Reactive Refresh (after 401 response):
if (response.status === 401) {
  if (isRefreshing) {
    return waitForRefresh().then(() => retry(request))
  } else {
    setIsRefreshing(true)
    const success = await refreshToken()
    setIsRefreshing(false)
    onTokenRefreshed(success)

    if (success) {
      return retry(request)
    } else {
      triggerAuthFailure()
    }
  }
}
```

**Refresh Token API:**
```typescript
// src/lib/api/auth.ts
export async function refreshAuthToken(): Promise<boolean> {
  const { triggerAuthFailure } = await import('../token-refresh')
  const { broadcastTokenRefresh } = await import('../cross-tab-auth')

  try {
    // Send empty request - backend reads refresh_token from cookie
    const response = await apiClient.post('/api/Authentication/refresh')

    if (response) {
      // Backend sets new cookies automatically
      const expiryDate = new Date(Date.now() + 15 * 60 * 1000)
      tokenStorage.setLastRefresh(expiryDate)
      broadcastTokenRefresh()
      return true
    }

    // Refresh failed
    tokenStorage.clearMetadata()
    triggerAuthFailure()
    return false
  } catch (error) {
    tokenStorage.clearMetadata()
    triggerAuthFailure()
    return false
  }
}
```

### 4. Logout Flow

```typescript
// User clicks logout
const logoutMutation = useLogout()
logoutMutation.mutate()

// Backend invalidates refresh token
// ✅ Success:
1. Backend clears cookies
2. Backend revokes refresh token (database)
3. Frontend clears token metadata
4. Frontend broadcasts logout event to other tabs
5. Frontend clears all queries
6. Frontend navigates to login page

// Other tabs receive logout event:
1. Tab receives 'logout' event
2. Tab clears all queries
3. Tab navigates to login page
```

**Code:**
```typescript
// src/lib/api/auth.ts
export const useLogout = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => apiClient.post('/api/Authentication/logout'),
    onSuccess: async () => {
      const { broadcastLogout } = await import('../cross-tab-auth')

      // Clear token metadata
      tokenStorage.clearMetadata()

      // Broadcast logout to other tabs
      broadcastLogout()

      // Clear all queries
      queryClient.clear()

      // Navigate to login
      navigate({ to: '/login', search: { redirect: location.pathname }})
    },
  })
}
```

---

## Component Reference

### 1. AuthProvider

**Location:** `src/lib/auth-context.tsx`

**Purpose:** Manages authentication state and provides it to the entire app via React Context.

**Key Features:**
- Wraps the entire app in `__root.tsx`
- Provides `useAuth()` hook to access auth state
- Initializes cross-tab synchronization
- Handles cross-tab auth events
- Listens for auth failures

**Usage:**
```typescript
// In any component:
const { user, isAuthenticated, isLoading, isError, logout, refetch } = useAuth()

if (isLoading) return <LoadingSpinner />
if (!isAuthenticated) return <LoginPrompt />

return <Dashboard user={user} />
```

**Context Type:**
```typescript
interface AuthContextType {
  user: User | null | undefined
  isLoading: boolean
  isError: boolean
  isAuthenticated: boolean
  logout: () => void
  refetch: () => void
}
```

### 2. useUserInfo Hook

**Location:** `src/lib/api/user.ts`

**Purpose:** Fetches current user information from the API using React Query.

**Key Features:**
- Single source of truth for auth state
- Automatic retries for network/server errors
- No retries for auth errors (401/403)
- Exponential backoff on retries
- Clears user data on auth failure

**Configuration:**
```typescript
{
  queryKey: ['user', 'info'],
  retry: (failureCount, error) => {
    // Don't retry auth errors
    if (error.status === 401 || error.status === 403) return false
    // Retry network/server errors up to 2 times
    return failureCount < 2
  },
  retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000),
  staleTime: 5 * 60 * 1000,  // 5 minutes
  refetchOnMount: true,
  refetchOnReconnect: true,
  refetchOnWindowFocus: false
}
```

### 3. API Client

**Location:** `src/lib/api/client.ts`

**Purpose:** Handles all HTTP requests with automatic token refresh.

**Key Features:**
- Proactive token refresh (before requests)
- Reactive token refresh (on 401)
- Request/response interceptor
- Error handling and retries
- Correlation ID generation

**Proactive Refresh Logic:**
```typescript
async function apiRequest<T>(endpoint: string, options: RequestInit = {}) {
  // Check if token is expiring soon (within 60 seconds)
  if (tokenStorage.isTokenExpiringSoon(60)) {
    if (getIsRefreshing()) {
      await waitForRefresh()
    } else {
      setIsRefreshing(true)
      const success = await refreshToken()
      setIsRefreshing(false)
      onTokenRefreshed(success)
    }
  }

  // Make the request with fresh token
  const response = await fetch(url, config)

  // Handle 401 (reactive refresh)
  if (response.status === 401 && !isRetry) {
    // Refresh and retry...
  }

  return response.json()
}
```

### 4. Token Storage

**Location:** `src/lib/token-storage.ts`

**Purpose:** Manages token expiry metadata in localStorage.

**API:**
```typescript
export const tokenStorage = {
  // Store when token was refreshed and when it expires
  setLastRefresh: (expiryDate?: Date) => void

  // Get when token was last refreshed
  getLastRefresh: (): Date | null

  // Get when token expires
  getTokenExpiry: (): Date | null

  // Check if token is expiring soon
  isTokenExpiringSoon: (bufferSeconds: number = 60): boolean

  // Clear all metadata
  clearMetadata: () => void
}
```

**Example Usage:**
```typescript
// After login or refresh:
const expiryDate = new Date(Date.now() + 15 * 60 * 1000)  // 15 minutes
tokenStorage.setLastRefresh(expiryDate)

// Before making a request:
if (tokenStorage.isTokenExpiringSoon(60)) {
  await refreshToken()  // Refresh if expiring in < 60 seconds
}

// On logout:
tokenStorage.clearMetadata()
```

### 5. Token Refresh Module

**Location:** `src/lib/token-refresh.ts`

**Purpose:** Manages token refresh state and auth failure events.

**Key Features:**
- Shared refresh lock (prevents concurrent refreshes)
- Auth failure event system
- Token refresh subscriptions

**API:**
```typescript
// Check if refresh is in progress
export function getIsRefreshing(): boolean

// Set refresh state
export function setIsRefreshing(value: boolean): void

// Subscribe to refresh completion
export function subscribeTokenRefresh(handler: (success: boolean) => void): void

// Notify subscribers of refresh completion
export function onTokenRefreshed(success: boolean): void

// Subscribe to auth failures
export function onAuthFailure(handler: () => void): () => void

// Trigger auth failure (when refresh fails)
export function triggerAuthFailure(): void

// Execute token refresh
export async function refreshToken(): Promise<boolean>
```

**Usage:**
```typescript
// In API interceptor:
if (getIsRefreshing()) {
  // Another request is already refreshing, wait for it
  return new Promise((resolve) => {
    subscribeTokenRefresh((success) => {
      if (success) {
        resolve(retryRequest())
      } else {
        reject(new Error('Refresh failed'))
      }
    })
  })
} else {
  // Start refresh
  setIsRefreshing(true)
  const success = await refreshToken()
  setIsRefreshing(false)
  onTokenRefreshed(success)
}

// In AuthProvider:
useEffect(() => {
  const unsubscribe = onAuthFailure(() => {
    queryClient.clear()
    navigate({ to: '/login' })
  })
  return unsubscribe
}, [])
```

---

## Cross-Tab Synchronization

**Location:** `src/lib/cross-tab-auth.ts`

**Purpose:** Keep authentication state synchronized across all browser tabs/windows.

### How It Works

The system uses two mechanisms:

#### 1. BroadcastChannel API (Modern Browsers)
```typescript
const broadcastChannel = new BroadcastChannel('auth_channel')

// Send event
broadcastChannel.postMessage({ type: 'logout', timestamp: Date.now() })

// Receive event
broadcastChannel.onmessage = (event) => {
  const { type, timestamp } = event.data
  handleAuthEvent(type)
}
```

#### 2. LocalStorage Events (Fallback)
```typescript
// Send event
localStorage.setItem('auth_logout_event', Date.now().toString())
setTimeout(() => localStorage.removeItem('auth_logout_event'), 100)

// Receive event
window.addEventListener('storage', (e) => {
  if (e.key === 'auth_logout_event' && e.newValue) {
    handleAuthEvent('logout')
  }
})
```

### Event Types

```typescript
type AuthEventType = 'logout' | 'login' | 'token_refresh'

interface AuthEvent {
  type: AuthEventType
  timestamp: number
}
```

### API

```typescript
// Initialize cross-tab sync (call once in AuthProvider)
initCrossTabAuth()

// Subscribe to events
onCrossTabAuthEvent((eventType) => {
  if (eventType === 'logout') {
    // Handle logout in this tab
  }
})

// Broadcast events
broadcastLogout()        // User logged out
broadcastLogin()         // User logged in
broadcastTokenRefresh()  // Token was refreshed

// Cleanup (on unmount)
cleanupCrossTabAuth()
```

### Event Flow Example

```
Tab A: User clicks "Logout"
  ↓
Tab A: Calls logout mutation
  ↓
Tab A: Broadcasts logout event
  ├─→ BroadcastChannel.postMessage({ type: 'logout' })
  └─→ localStorage.setItem('auth_logout_event', timestamp)
  ↓
Tab B: Receives event
  ├─→ broadcastChannel.onmessage fires
  └─→ window.storage event fires
  ↓
Tab B: Executes event handler
  ├─→ Clears all queries
  ├─→ Clears token metadata
  └─→ Redirects to login
  ↓
Tab C, Tab D, etc.: Same as Tab B
```

### Integration in AuthProvider

```typescript
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  // Initialize cross-tab sync (once)
  useEffect(() => {
    initCrossTabAuth()
  }, [])

  // Handle cross-tab events
  useEffect(() => {
    const unsubscribe = onCrossTabAuthEvent((eventType) => {
      if (eventType === 'logout') {
        // Another tab logged out - sync this tab
        console.info('Logout detected in another tab')
        queryClient.clear()
        navigate({ to: '/login', search: { redirect: window.location.pathname }})
      } else if (eventType === 'login') {
        // Another tab logged in - refetch user info
        console.info('Login detected in another tab')
        refetch()
      } else if (eventType === 'token_refresh') {
        // Another tab refreshed token - cookies are shared
        console.debug('Token refresh detected in another tab')
        // No action needed - cookies are shared across tabs
      }
    })

    return unsubscribe
  }, [navigate, refetch, queryClient])

  // ... rest of provider
}
```

---

## API Integration

### Request Flow

```
Component calls API
  ↓
apiClient.post('/api/endpoint', data)
  ↓
[Proactive Token Refresh Check]
  ↓
Is token expiring soon?
  ├─ Yes → Refresh token first
  └─ No → Continue
  ↓
fetch(url, { credentials: 'include' })  // Includes cookies
  ↓
Backend receives request with cookies
  ↓
Backend validates access_token
  ├─ Valid → Process request
  └─ Invalid → Return 401
  ↓
[Reactive Token Refresh]
  ↓
If 401: Refresh token and retry
  ↓
Return response to component
```

### Typed API Calls

The API client is fully typed using OpenAPI-generated types:

```typescript
// Auto-generated types from backend Swagger JSON
import type { paths } from './types.gen'

// Type-safe GET request
const user = await apiClient.get('/api/Authentication/user-info')
// user is typed as UserInfoResponse

// Type-safe POST request
const response = await apiClient.post('/api/Authentication/login', {
  email: 'user@example.com',
  password: 'password123'
})
// Request body and response are both typed
```

### Error Handling

```typescript
try {
  const response = await apiClient.post('/api/endpoint', data)
  return response
} catch (error) {
  if (error instanceof ApiError) {
    // API error with status code
    if (error.status === 401 || error.status === 403) {
      // Auth error - already handled by interceptor
      throw error
    } else if (error.status >= 500) {
      // Server error - will be retried
      throw error
    } else {
      // Client error (4xx) - show to user
      toast.error(error.message)
    }
  } else {
    // Network error (no response)
    toast.error('Network error. Please check your connection.')
  }
}
```

### Correlation IDs

Every request includes a unique correlation ID for tracing:

```typescript
headers: {
  'Content-Type': 'application/json',
  'X-Correlation-ID': generateCorrelationId(),  // e.g., "abc123-def456-..."
  ...options.headers
}
```

This allows backend logs to be correlated with frontend requests for debugging.

---

## WebSocket Authentication

**Location:** `src/lib/llm-service/websocket-hooks.ts`

WebSocket connections require special handling because they use short-lived tokens (typically 30 seconds).

### Token Lifecycle

```
Component mounts with useWebSocket()
  ↓
Fetch WebSocket token with expiry info
  ↓
Backend returns: { token, expiresInSeconds, expiresAt }
  ↓
Connect: wss://api/ws/{clientId}?access_token={token}
  ↓
[Connection established]
  ↓
Calculate refresh time: expiresAt - CLOCK_SKEW_BUFFER (5 seconds)
  ↓
Schedule refresh using setTimeout
  ↓
[Wait until refresh time]
  ↓
Proactive token refresh triggered
  ↓
Fetch new WebSocket token
  ↓
Disconnect old connection
  ↓
Connect with new token
  ↓
[Repeat dynamically based on each token's expiry]
```

### Implementation

```typescript
// Clock skew buffer - refresh this many seconds before actual expiry
const CLOCK_SKEW_BUFFER_SECONDS = 5

export function useWebSocket(clientId: string) {
  const tokenRefreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tokenDataRef = useRef<WebSocketTokenData | null>(null)

  const scheduleTokenRefresh = useCallback((tokenData: WebSocketTokenData) => {
    // Clear any existing timer
    if (tokenRefreshTimerRef.current) {
      clearTimeout(tokenRefreshTimerRef.current)
    }

    // Calculate time until refresh (expiry - clock skew buffer)
    const now = Date.now()
    const expiryTime = tokenData.expiresAt.getTime()
    const bufferMs = CLOCK_SKEW_BUFFER_SECONDS * 1000
    const refreshTime = expiryTime - bufferMs
    const timeUntilRefresh = Math.max(0, refreshTime - now)

    console.log(`WebSocket token expires in ${tokenData.expiresInSeconds}s, refreshing in ${(timeUntilRefresh / 1000).toFixed(1)}s`)

    // Schedule the next refresh based on actual expiry
    tokenRefreshTimerRef.current = setTimeout(async () => {
      console.log('Proactively refreshing WebSocket token')
      try {
        await connectWithToken()
      } catch (err) {
        console.error('Failed to refresh WebSocket token:', err)
        // Retry after a short delay if refresh fails
        setTimeout(() => connectWithToken(), 2000)
      }
    }, timeUntilRefresh)
  }, [])

  const connectWithToken = useCallback(async () => {
    // Fetch WebSocket token with expiry information
    const tokenData = await getWebSocketToken()
    tokenDataRef.current = tokenData

    // Create WebSocket client with token
    resetWebSocketClient()
    const client = getWebSocketClient(clientId, tokenData.token!)
    client.connect()

    // Schedule next refresh based on this token's expiry
    scheduleTokenRefresh(tokenData)

    return client
  }, [clientId, scheduleTokenRefresh])

  useEffect(() => {
    // Initial connection
    connectWithToken()

    return () => {
      if (tokenRefreshTimerRef.current) {
        clearTimeout(tokenRefreshTimerRef.current)
      }
    }
  }, [connectWithToken])

  return { connectionState, isConnected, client }
}
```

### Token Response Format

```typescript
// Backend response
interface WebSocketTokenResponse {
  token: string | null
  expiresInSeconds: number  // e.g., 30
}

// Frontend processed data
interface WebSocketTokenData {
  token: string | null
  expiresInSeconds: number
  expiresAt: Date  // Calculated: now + expiresInSeconds
}
```

### Why Not Use HTTP Cookies for WebSocket?

WebSocket connections can't use HttpOnly cookies in the same way as HTTP requests because:

1. WebSocket upgrade happens via query parameter
2. Backend needs to validate token before upgrade
3. Short-lived tokens are safer for WebSocket URLs (appear in logs)

The short expiry (typically 30 seconds) limits exposure if the token is leaked in logs or browser history.

### Clock Skew Handling

The system refreshes tokens **5 seconds before expiry** to account for:
- Network latency
- Clock differences between client and server
- Processing time

This ensures the connection never drops due to an expired token.

---

## Route Protection

**Location:** `src/routes/_app.tsx`

Protected routes are wrapped in the `_app` layout route, which checks authentication before rendering.

### Protection Flow

```typescript
export const Route = createFileRoute('/_app')({
  component: AppLayout,
})

function AppLayout() {
  const { isAuthenticated, isLoading, isError } = useAuth()
  const navigate = useNavigate()

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate({
        to: '/login',
        search: { redirect: window.location.pathname }
      })
    }
  }, [isAuthenticated, isLoading, navigate])

  // Show loading spinner while checking auth
  if (isLoading) {
    return <LoadingSpinner />
  }

  // Show error if auth check failed
  if (isError) {
    return <ErrorMessage />
  }

  // Render protected content
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Outlet />  {/* Child routes render here */}
      </SidebarInset>
    </SidebarProvider>
  )
}
```

### Route Structure

```
/                          (public, home page)
/login                     (public, login form)
/register                  (public, registration form)
/confirm-email             (public, email confirmation)
/forgot-password           (public, password reset)

/_app                      (protected layout)
  /map                     (protected, knowledge graph)
  /history                 (protected, user history)
  /settings                (protected, user settings)
  /ws-test                 (protected, WebSocket tester)
```

All routes under `/_app` are automatically protected.

### Loading States

```typescript
// Loading (checking authentication)
<div className="flex items-center justify-center h-screen">
  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
</div>

// Error (auth check failed)
<div className="flex items-center justify-center h-screen">
  <div className="text-center">
    <p className="text-lg text-destructive">Failed to verify authentication</p>
    <p className="text-sm text-muted-foreground mt-2">Please try refreshing the page</p>
  </div>
</div>
```

---

## Error Handling

### Error Classification

The system distinguishes between different error types:

#### 1. Authentication Errors (401/403)
- **Cause:** Invalid, expired, or missing token
- **Handling:** Trigger token refresh, redirect to login if refresh fails
- **Retry:** No (refresh is the retry mechanism)

#### 2. Network Errors (status 0)
- **Cause:** No internet connection, CORS issues, DNS failure
- **Handling:** Retry with exponential backoff
- **Retry:** Yes (up to 2 times)

#### 3. Server Errors (5xx)
- **Cause:** Backend is down or experiencing issues
- **Handling:** Retry with exponential backoff
- **Retry:** Yes (up to 2 times)

#### 4. Client Errors (4xx)
- **Cause:** Invalid request, validation error, not found
- **Handling:** Show error to user
- **Retry:** No (except 429 rate limiting)

### Retry Logic

```typescript
{
  retry: (failureCount, error) => {
    // Don't retry auth errors (401/403)
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      return false
    }

    // Don't retry client errors (4xx) except rate limiting (429)
    if (error instanceof ApiError && error.status >= 400 && error.status < 500 && error.status !== 429) {
      return false
    }

    // Retry network/server errors up to 2 times
    return failureCount < 2
  },

  // Exponential backoff: 1s, 2s, 4s (max 5s)
  retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000)
}
```

### Auth Failure Event

When token refresh fails (refresh token expired/revoked), the system triggers an auth failure event:

```typescript
// Trigger auth failure
triggerAuthFailure()

// Components listen for auth failures
useEffect(() => {
  const unsubscribe = onAuthFailure(() => {
    // Clear queries
    queryClient.clear()

    // Redirect to login
    navigate({ to: '/login', search: { redirect: window.location.pathname }})
  })

  return unsubscribe
}, [])
```

This ensures all components respond to auth failures consistently.

---

## Security Considerations

### 1. HttpOnly Cookies

**What:** Tokens are stored in HttpOnly cookies set by the backend.

**Why:** HttpOnly cookies can't be accessed by JavaScript, preventing XSS attacks from stealing tokens.

**How:**
```
Set-Cookie: access_token=<jwt>; HttpOnly; Secure; SameSite=None; Max-Age=900
```

### 2. Token Rotation

**What:** Refresh tokens are single-use and replaced on each refresh.

**Why:** If a refresh token is stolen, it can only be used once before being revoked.

**How:**
```
POST /api/Authentication/refresh
← New access_token + new refresh_token
← Old refresh_token is revoked
```

### 3. Short-Lived Access Tokens

**What:** Access tokens expire after 15 minutes.

**Why:** Limits the window of opportunity if a token is stolen.

**How:** Automatic refresh keeps the user logged in without requiring re-authentication.

### 4. CORS Configuration

**What:** Backend allows credentials from specific origins only.

**Why:** Prevents unauthorized sites from making authenticated requests.

**How:**
```csharp
builder.Services.AddCors(options => {
  options.AddDefaultPolicy(policy => {
    policy.WithOrigins("https://localhost:3000")
          .AllowCredentials()
          .AllowAnyHeader()
          .AllowAnyMethod();
  });
});
```

### 5. SameSite=None

**What:** Cookies are sent with cross-origin requests.

**Why:** Frontend and backend are on different origins in development.

**Note:** Requires Secure flag (HTTPS only).

### 6. Token Expiry Metadata

**What:** Token expiry stored in localStorage (not the token itself).

**Why:** Enables proactive refresh without decoding tokens or storing them.

**Safe because:** Even if manipulated, doesn't grant access (real tokens in HttpOnly cookies).

### 7. WebSocket Token Expiry

**What:** WebSocket tokens expire in 30 seconds.

**Why:** Tokens appear in URL query parameters (logged), so short expiry limits exposure.

**How:** Automatic refresh every 25 seconds keeps connection alive.

### 8. Correlation IDs

**What:** Unique ID sent with every request.

**Why:** Enables request tracing without exposing sensitive data.

**How:** Generated client-side, logged server-side for debugging.

---

## Best Practices

### 1. Never Store Tokens in LocalStorage

```typescript
// ❌ BAD: Token in localStorage (vulnerable to XSS)
localStorage.setItem('access_token', token)

// ✅ GOOD: Token in HttpOnly cookie (protected from XSS)
// Backend: Set-Cookie: access_token=<jwt>; HttpOnly
```

### 2. Always Use Single Source of Truth

```typescript
// ❌ BAD: Checking localStorage for auth state
if (localStorage.getItem('isAuthenticated') === 'true') {
  // Can desync from actual cookies
}

// ✅ GOOD: Checking API response for auth state
const { data: user, isLoading } = useUserInfo()
const isAuthenticated = !!user && !isLoading
```

### 3. Handle Cross-Tab Sync

```typescript
// ❌ BAD: No cross-tab sync
function logout() {
  apiClient.post('/api/Authentication/logout')
  navigate('/login')
  // Other tabs still think user is logged in
}

// ✅ GOOD: Broadcast to all tabs
function logout() {
  apiClient.post('/api/Authentication/logout')
  broadcastLogout()  // Other tabs receive event
  navigate('/login')
}
```

### 4. Refresh Proactively

```typescript
// ❌ BAD: Wait for 401
fetch('/api/endpoint')
  .then(response => {
    if (response.status === 401) {
      // Request already failed, user sees error
      refreshToken().then(() => retry())
    }
  })

// ✅ GOOD: Refresh before request
if (tokenStorage.isTokenExpiringSoon(60)) {
  await refreshToken()  // Prevent 401
}
const response = await fetch('/api/endpoint')
```

### 5. Distinguish Error Types

```typescript
// ❌ BAD: Treat all errors the same
catch (error) {
  toast.error('Request failed')
  // User doesn't know if it's auth, network, or validation error
}

// ✅ GOOD: Handle each error type appropriately
catch (error) {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      // Auth error - redirect to login
    } else if (error.status === 0) {
      // Network error - retry
    } else if (error.status >= 400 && error.status < 500) {
      // Validation error - show to user
    }
  }
}
```

---

## Troubleshooting

### User Not Staying Logged In

**Symptoms:** User logs in successfully but appears logged out after refresh.

**Possible Causes:**
1. Cookies not being set (check browser DevTools > Application > Cookies)
2. Frontend not on HTTPS (cookies with Secure flag require HTTPS)
3. CORS misconfiguration (credentials not allowed)
4. SameSite policy blocking cookies

**Debug Steps:**
```typescript
// 1. Check if cookies are present
document.cookie  // Should include access_token and refresh_token

// 2. Check if user-info request succeeds
const response = await fetch('http://localhost:5000/api/Authentication/user-info', {
  credentials: 'include'
})
console.log(response.status, await response.json())

// 3. Check token metadata
console.log(tokenStorage.getTokenExpiry())
console.log(tokenStorage.getLastRefresh())
```

### Token Refresh Failing

**Symptoms:** User logged out after 15 minutes, refresh not happening.

**Possible Causes:**
1. Refresh token expired (7 days)
2. Refresh token revoked (user logged out on another device)
3. Token metadata incorrect (wrong expiry time)
4. Refresh endpoint not accessible

**Debug Steps:**
```typescript
// 1. Check if proactive refresh is triggering
console.log('Token expiring soon?', tokenStorage.isTokenExpiringSoon(60))
console.log('Token expiry:', tokenStorage.getTokenExpiry())

// 2. Manually trigger refresh
const success = await refreshAuthToken()
console.log('Refresh success?', success)

// 3. Check if refresh endpoint is accessible
const response = await fetch('http://localhost:5000/api/Authentication/refresh', {
  method: 'POST',
  credentials: 'include'
})
console.log(response.status, await response.json())
```

### Cross-Tab Sync Not Working

**Symptoms:** Logout in one tab doesn't affect other tabs.

**Possible Causes:**
1. Cross-tab initialization not called
2. BroadcastChannel not supported (old browser)
3. Event handlers not registered

**Debug Steps:**
```typescript
// 1. Check if cross-tab is initialized
// In AuthProvider, add log:
useEffect(() => {
  console.log('Initializing cross-tab auth')
  initCrossTabAuth()
}, [])

// 2. Manually test event
broadcastLogout()
// Check if other tabs receive event

// 3. Check browser support
console.log('BroadcastChannel supported?', typeof BroadcastChannel !== 'undefined')
```

### WebSocket Disconnecting

**Symptoms:** WebSocket connection drops after 30 seconds.

**Possible Causes:**
1. Token refresh timer not running
2. Token fetch failing
3. WebSocket server rejecting reconnection

**Debug Steps:**
```typescript
// 1. Check if token refresh is running
// In useWebSocket, add log:
tokenRefreshTimerRef.current = setInterval(async () => {
  console.log('WebSocket token refresh triggered')
  // ...
}, 25000)

// 2. Check token fetch
const token = await getWebSocketToken()
console.log('WebSocket token:', token)

// 3. Check WebSocket logs
client.onConnectionChange((state) => {
  console.log('WebSocket state:', state)
})
```

---

## Summary

The frontend authentication system is built on these core principles:

1. **Single Source of Truth**: Auth state comes only from API response
2. **Proactive + Reactive**: Refresh tokens before AND after expiry
3. **Cross-Tab Sync**: All tabs stay synchronized
4. **Error Handling**: Distinguish auth, network, and server errors
5. **Security**: HttpOnly cookies, token rotation, short expiry
6. **User Experience**: Loading states, seamless refresh, multi-tab support

This architecture provides:
- ✅ Reliable authentication state
- ✅ Seamless user experience
- ✅ Secure token management
- ✅ Cross-tab synchronization
- ✅ Automatic error recovery
- ✅ Type-safe API integration

For implementation details, see the source code in:
- `src/lib/auth-context.tsx` - Auth provider
- `src/lib/api/auth.ts` - Auth mutations and refresh
- `src/lib/api/client.ts` - API client with interceptor
- `src/lib/api/user.ts` - User info query
- `src/lib/cross-tab-auth.ts` - Cross-tab sync
- `src/lib/token-storage.ts` - Token metadata
- `src/lib/token-refresh.ts` - Refresh state management
- `src/routes/_app.tsx` - Route protection
