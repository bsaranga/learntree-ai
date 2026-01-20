# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LearnTree AI is a full-stack application for generating interactive knowledge graphs from text prompts. The project consists of:
- **Backend**: ASP.NET Core 9.0 Web API with PostgreSQL and Entity Framework Core
- **Frontend**: React 19 + TypeScript with Vite, TanStack Router, and Tailwind CSS v4

## Development Commands

### Frontend (from `/frontend`)

```bash
npm run dev                    # Start Vite dev server on https://localhost:3000
npm run build                  # Type check with tsc and build for production
npm run lint                   # Run ESLint on all files
npm run preview                # Preview production build locally
npm run generate:api-types     # Generate TypeScript types from backend Swagger JSON
```

### Backend (from `/backend`)

```bash
# Build and run
dotnet build learntree.sln                                    # Build entire solution
dotnet run --project learntree.api/learntree.api.csproj       # Run API server (builds automatically)

# Database migrations
dotnet ef migrations add <MigrationName> --project learntree.infrastructure --startup-project learntree.api
dotnet ef database update --project learntree.infrastructure --startup-project learntree.api

# Testing
dotnet test                                                   # Run all tests
dotnet test --filter "FullyQualifiedName~ResendEmailSender"  # Run specific test

# Generate Swagger JSON (runs automatically on Debug build)
# Output: backend/learntree.api/swagger.json
```

## Backend Architecture

### Clean Architecture Structure

The backend follows Domain-Driven Design (DDD) principles with clear separation of concerns:

```
backend/
├── learntree.domain/         # Domain entities and business logic (no dependencies)
├── learntree.application/    # Application logic, DTOs, and interfaces
│   ├── DTOs/                 # Data Transfer Objects (organized by feature)
│   └── Interfaces/           # Service contracts
├── learntree.infrastructure/ # Data access, external services, EF Core
│   ├── Services/             # Service implementations
│   │   ├── Authentication/   # AuthenticationService (cookie + OAuth)
│   │   └── Email/            # ResendEmailSender
│   ├── Migrations/           # EF Core migrations
│   └── ApplicationDbContext.cs
├── learntree.api/            # API layer, controllers, Program.cs
│   └── Controllers/          # API endpoints
└── learntree.tests/          # Unit and integration tests
```

**Dependency Flow**: API → Infrastructure → Application → Domain

### Key Components

#### Authentication System
- **Cookie-based authentication** with ASP.NET Core Identity
- **Google OAuth** for external login
- **Refresh tokens** with 7-day lifetime and automatic rotation (see `backend/REFRESH_TOKEN_IMPLEMENTATION.md`)
- Cookie configuration:
  - Auth cookie: 1-hour lifetime with sliding expiration
  - External cookie: 15-minute lifetime for OAuth flow
  - Correlation cookie: CSRF protection for OAuth state
- **Frontend must use HTTPS** (`https://localhost:3000`) for cookie authentication to work correctly

#### Database
- **PostgreSQL** with Entity Framework Core 9.0
- **ApplicationDbContext** extends `IdentityDbContext<ApplicationUser>`
- Entities: `ApplicationUser` (Identity), `RefreshToken`
- Migrations are in `learntree.infrastructure/Migrations/`
- **Auto-migration on startup**: Database is migrated automatically when API starts

#### API Type Generation
- Frontend uses **openapi-typescript** to generate types from `swagger.json`
- Swagger JSON is auto-generated on Debug builds (see `.csproj` OpenAPI target)
- Types are generated to `frontend/src/lib/api/types.gen.ts`
- Run `npm run generate:api-types` after backend API changes

### Configuration

#### Required Environment Variables (backend)
Create `backend/learntree.api/appsettings.Development.json`:
```json
{
  "ConnectionStrings": {
    "LearnTreeDb": "Host=localhost;Database=learntree;Username=<user>;Password=<password>"
  },
  "Authentication": {
    "Google": {
      "ClientId": "<google-client-id>",
      "ClientSecret": "<google-client-secret>"
    }
  },
  "Resend": {
    "ApiKey": "<resend-api-key>"
  }
}
```

#### CORS Configuration
- Backend allows credentials from `https://localhost:3000`
- Update `Program.cs` if frontend URL changes
- SameSite=None required for cross-origin cookie authentication

## Frontend Architecture

### Technology Stack
- **React 19** with TypeScript in strict mode
- **Vite 7** for fast development and building
- **TanStack Router** for file-based, type-safe routing
- **TanStack Query** for server state management
- **Tailwind CSS v4** for styling (CSS-based configuration)
- **shadcn/ui** for UI components (Radix UI + Tailwind)
- **React Hook Form** + **Zod** for form validation

### Directory Structure

```
frontend/src/
├── routes/                    # File-based routes (TanStack Router)
│   ├── __root.tsx            # Root layout with navigation
│   ├── index.tsx             # Home page at /
│   └── _auth.*               # Authentication routes (prefix with _auth)
├── components/
│   ├── ui/                   # shadcn/ui components
│   └── app/                  # Application-specific components
├── lib/
│   ├── api/                  # API client and hooks
│   │   ├── client.ts         # Fetch wrapper with auto-refresh on 401
│   │   ├── auth.ts           # Authentication API hooks
│   │   └── types.gen.ts      # Auto-generated TypeScript types
│   ├── token-storage.ts      # Refresh token localStorage utilities
│   └── utils.ts              # Utility functions
└── index.css                 # Global styles, Tailwind config
```

### Authentication Flow

1. **Login/Register**: User credentials → Backend issues auth cookie + refresh token
2. **Token Storage**: Refresh token stored in localStorage
3. **Auto Refresh**:
   - API client intercepts 401 responses and refreshes token automatically
   - Scheduled refresh runs every minute (refreshes 5 minutes before expiry)
4. **Logout**: Clears cookies, revokes refresh tokens, clears localStorage

**Important**: Frontend MUST run on HTTPS for cookies to work correctly.

### Routing Architecture

- **Auto-generated route tree**: `src/routeTree.gen.ts` (gitignored, never edit manually)
- Routes use `createFileRoute('/path')` for type safety
- Add routes by creating files in `src/routes/` (no manual imports needed)
- Protected routes use `beforeLoad` to check authentication
- Route prefixes (e.g., `_auth.`) group related routes

### API Integration

#### Type-Safe API Calls
```typescript
import { api } from '@/lib/api/client'
import type { paths } from '@/lib/api/types.gen'

// Type-safe API call with auto-generated types
const response = await api<paths['/api/Authentication/login']['post']>('/api/Authentication/login', {
  method: 'POST',
  body: { email, password }
})
```

#### Using TanStack Query
```typescript
import { useQuery, useMutation } from '@tanstack/react-query'

const { data, isLoading } = useQuery({
  queryKey: ['user'],
  queryFn: () => api('/api/Authentication/user')
})

const { mutate } = useMutation({
  mutationFn: (data) => api('/api/Authentication/login', { method: 'POST', body: data })
})
```

### Styling with Tailwind v4

- **CSS-based configuration**: Theme defined in `src/index.css` using `@theme {}` directive
- **NO** `tailwind.config.js` file (v4 approach)
- PostCSS plugin: `@tailwindcss/postcss` (NOT `tailwindcss`)
- Color scheme uses CSS variables with `oklch` color space
- Custom animations defined in `@theme` block

### Adding shadcn/ui Components

```bash
npx shadcn@latest add [component-name]
```

Components are installed to `src/components/ui/` and use the `@/` path alias.

## Key Technical Notes

### Backend Best Practices

1. **Service Registration**: Services are registered in `Program.cs` with appropriate lifetimes
   - Transient: `IEmailSender`
   - Scoped: `IAuthenticationService`, `ApplicationDbContext`
   - Singleton: `ResendClient` (via HttpClient)

2. **Migration Workflow**:
   - Always specify `--project learntree.infrastructure` (where DbContext lives)
   - Always specify `--startup-project learntree.api` (where configuration lives)
   - Migrations run automatically on startup

3. **Controller Patterns**:
   - Use DTOs from `learntree.application/DTOs/` for all API input/output
   - Return `ActionResult<T>` for type-safe responses
   - Use `[Authorize]` attribute for protected endpoints
   - Inject `IAuthenticationService` for auth operations

### Frontend Best Practices

1. **Route Creation**:
   - Create file in `src/routes/` (e.g., `profile.tsx`)
   - Use `createFileRoute('/profile')` to define route
   - Export component via `Route.component` or inline
   - Route tree auto-regenerates

2. **API Type Generation**:
   - Run `npm run generate:api-types` after backend changes
   - Types are auto-generated to `src/lib/api/types.gen.ts`
   - Use types in API calls for compile-time safety

3. **Form Handling**:
   - Use React Hook Form + Zod for validation
   - Use shadcn/ui form components
   - Example pattern in authentication routes

4. **Cookie Authentication**:
   - API client includes `credentials: 'include'` for all requests
   - Refresh token stored in localStorage (not HttpOnly)
   - Auto-refresh happens on 401 or scheduled refresh

### Cross-Platform Development

- **Frontend HTTPS**: Use `https://localhost:3000` (required for cookies)
- **Backend HTTP**: Runs on `http://localhost:5000` in development
- **CORS**: Configured for cross-origin requests with credentials
- **Cookie Settings**:
  - SameSite=None for cross-origin
  - Secure=true in production
  - HttpOnly for auth cookies

## Common Workflows

### Adding a New API Endpoint

1. Create DTO in `learntree.application/DTOs/`
2. Add method to `IAuthenticationService` (or create new interface)
3. Implement in `learntree.infrastructure/Services/`
4. Add controller action in `learntree.api/Controllers/`
5. Build backend (generates swagger.json)
6. Run `npm run generate:api-types` in frontend
7. Use typed API in frontend

### Adding a New Protected Route

1. Create route file in `frontend/src/routes/` (e.g., `dashboard.tsx`)
2. Add `beforeLoad` to check authentication:
```typescript
export const Route = createFileRoute('/dashboard')({
  beforeLoad: async ({ context }) => {
    if (!context.auth.isAuthenticated) {
      throw redirect({ to: '/login' })
    }
  }
})
```

### Database Schema Changes

1. Modify entity in `learntree.infrastructure/` or `learntree.domain/`
2. Run migration command from backend root:
```bash
dotnet ef migrations add <MigrationName> --project learntree.infrastructure --startup-project learntree.api
```
3. Review generated migration in `learntree.infrastructure/Migrations/`
4. Run API - migration applies automatically on startup
5. Alternatively, apply manually:
```bash
dotnet ef database update --project learntree.infrastructure --startup-project learntree.api
```

### Debugging Authentication Issues

1. Check browser DevTools > Application > Cookies
2. Verify `LearnTree.Auth` cookie exists with correct domain/path
3. Check backend logs for authentication events (logged in middleware)
4. Verify frontend is using HTTPS
5. Check CORS headers in Network tab
6. Verify refresh token in localStorage (key: `auth_refresh_token`)

## Testing Strategy

### Backend Tests (learntree.tests)
- Integration tests for services (e.g., `ResendEmailSenderTests`)
- Use in-memory database for isolated tests
- Mock external dependencies (email, OAuth)

### Frontend Testing
- No test framework currently configured
- Future: Vitest + React Testing Library

## Documentation References

- **Refresh Token Implementation**: `backend/REFRESH_TOKEN_IMPLEMENTATION.md`
- **Frontend Architecture**: `frontend/CLAUDE.md` (more detailed frontend guidance)
- **Project README**: `README.md` (project vision and goals)
