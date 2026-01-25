# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**LearnTree AI** is an open-source personal knowledge operating system that transforms curiosity into structured, queryable knowledge. Users explore topics through AI-generated knowledge graphs, and the act of exploration itself builds their personal knowledge base.

*"Your knowledge, structured as a graph, queryable by AI."*

### Core Loop

```
Prompt → Instant seed graph → Curiosity → Click to expand → Graph grows → More to explore → Deeper questions → Better RAG answers → Return
```

### Architecture

The project consists of three services:

| Service | Technology | Port | Description |
|---------|------------|------|-------------|
| **Backend** | ASP.NET Core 9.0 | 5000 | Authentication, user management, data persistence |
| **Frontend** | React 19 + Vite 7 | 3000 (HTTPS) | Interactive knowledge graph UI |
| **LLM Service** | Python FastAPI + BAML | 8000 | LLM orchestration, concept graph generation, knowledge graph generation |

```
┌─────────────────────────────────────────────────────────────────────┐
│                          Frontend (React)                           │
│                       https://localhost:3000                        │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
        ▼                      ▼                      ▼
┌───────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Backend     │    │   LLM Service   │    │    WebSocket    │
│  (ASP.NET)    │◄──►│   (FastAPI)     │    │   (via YARP)    │
│  :3001        │    │   :8000         │    │                 │
└───────┬───────┘    └────────┬────────┘    └─────────────────┘
        │                     │
        └──────────┬──────────┘
                   │
                   ▼
        ┌─────────────────────┐
        │   PostgreSQL        │
        │   + pgvector        │
        │   + Apache AGE      │
        └─────────────────────┘
```

---

## Development Commands

### Frontend (`/frontend`)

```bash
npm run dev                         # Start Vite dev server on https://localhost:3000
npm run build                       # Type check with tsc and build for production
npm run lint                        # Run ESLint on all files
npm run preview                     # Preview production build locally
npm run test                        # Run Vitest tests
npm run test:ui                     # Run Vitest with UI
npm run storybook                   # Start Storybook on port 6006
npm run generate:api-types          # Generate TypeScript types from backend Swagger
npm run generate:llm-service-types  # Generate TypeScript types from LLM service Swagger
```

### Backend (`/backend`)

```bash
# Build and run
dotnet build learntree.sln                                     # Build entire solution
dotnet run --project learntree.api/learntree.api.csproj        # Run API server

# Database migrations
dotnet ef migrations add <MigrationName> \
  --project learntree.infrastructure \
  --startup-project learntree.api

dotnet ef database update \
  --project learntree.infrastructure \
  --startup-project learntree.api

# Testing
dotnet test                                                    # Run all tests
dotnet test --filter "FullyQualifiedName~<TestName>"          # Run specific test

# Swagger JSON is auto-generated on Debug build to: backend/learntree.api/swagger.json
```

### LLM Service (`/llm_service`)

```bash
# Setup (first time)
python -m venv .venv
source .venv/bin/activate   # On Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Run
python main.py              # Start FastAPI server on port 8000

# BAML (after modifying .baml files)
baml-cli generate           # Regenerate baml_client from baml_src/

# Generate Swagger
python generate_swagger.py  # Output: llm_service/swagger.json
```

---

## Project Structure

### Backend (Clean Architecture + DDD)

```
backend/
├── learntree.domain/              # Domain layer (no dependencies)
│   └── Entities/                  # Domain entities
│       ├── ApplicationUser.cs     # Extends IdentityUser
│       ├── RefreshToken.cs        # JWT refresh tokens
│       ├── ConceptGraph.cs        # User's knowledge graph metadata
│       ├── Conversation.cs        # Chat conversations (root or node-scoped)
│       ├── ConversationMessage.cs # Individual messages
│       ├── MessageEmbeddingChunk.cs # Vector embeddings for RAG
│       ├── LLMAuditLog.cs         # LLM API call tracking
│       └── ModelPricing.cs        # LLM pricing configuration
│
├── learntree.application/         # Application layer
│   ├── DTOs/                      # Data Transfer Objects
│   │   ├── Authentication/        # Auth request/response DTOs
│   │   └── ConceptGraph/          # Concept graph DTOs
│   └── Interfaces/                # Service contracts
│       ├── IAuthenticationService.cs
│       ├── IConceptGraphService.cs
│       └── IJwtTokenService.cs
│
├── learntree.infrastructure/      # Infrastructure layer
│   ├── ApplicationDbContext.cs    # EF Core DbContext (8 DbSets)
│   ├── Migrations/                # EF Core migrations (28+)
│   └── Services/                  # Service implementations
│       ├── Authentication/        # AuthenticationService (cookie + OAuth)
│       ├── JwtTokenService.cs     # JWT generation/validation
│       ├── ConceptGraphService.cs # CRUD operations
│       └── Email/                 # ResendEmailSender
│
├── learntree.api/                 # API layer
│   ├── Program.cs                 # Service configuration, middleware
│   ├── Controllers/
│   │   ├── AuthenticationController.cs  # 13 endpoints
│   │   └── ConceptGraphController.cs    # 4 endpoints
│   └── Middleware/
│       ├── WebSocketAuthMiddleware.cs   # WebSocket token validation
│       └── CorrelationIdMiddleware.cs   # Request correlation
│
└── learntree.tests/               # Unit and integration tests
```

**Dependency Flow**: `API → Infrastructure → Application → Domain`

### Frontend

```
frontend/src/
├── routes/                        # TanStack Router file-based routing
│   ├── __root.tsx                 # Root layout (AuthProvider, Toaster)
│   ├── _app.tsx                   # Authenticated app layout (Sidebar)
│   ├── _auth.tsx                  # Auth layout (centered, minimal)
│   ├── _app.index.tsx             # Home page (concept graph initiator)
│   ├── _app.kg.tsx                # Knowledge graph view
│   └── _auth.login.tsx, etc.      # Auth routes
│
├── components/
│   ├── ui/                        # shadcn/ui components (25+)
│   └── app/                       # Application components
│       ├── chat.tsx               # Chat component with dual-mode conversations
│       ├── graph-view.tsx         # Resizable graph + chat panels
│       └── graph/                 # Graph visualization components
│           ├── graph.tsx          # Force-directed graph (react-force-graph-2d)
│           ├── node-context-menu.tsx
│           └── edge-context-menu.tsx
│
├── lib/
│   ├── api/                       # Backend API client
│   │   ├── client.ts              # Typed fetch wrapper with token refresh
│   │   ├── auth.ts                # Auth mutations (login, register, etc.)
│   │   ├── user.ts                # User info query
│   │   └── types.gen.ts           # Auto-generated OpenAPI types
│   │
│   ├── llm-service/               # LLM Service API client
│   │   ├── client.ts              # LLM service fetch wrapper
│   │   ├── concept-graphs.ts      # Graph creation, expansion hooks
│   │   ├── conversations.ts       # Conversation hooks
│   │   ├── websocket-client.ts    # WebSocket connection manager
│   │   └── types.gen.ts           # Auto-generated OpenAPI types
│   │
│   ├── auth-context.tsx           # Auth state + cross-tab sync
│   ├── token-storage.ts           # Token metadata in localStorage
│   ├── token-refresh.ts           # Proactive/reactive token refresh
│   └── cross-tab-auth.ts          # BroadcastChannel for tab sync
│
└── index.css                      # Tailwind v4 theme (oklch colors)
```

### LLM Service

```
llm_service/
├── main.py                        # FastAPI app with lifespan management
├── generate_swagger.py            # Swagger JSON generator
├── requirements.txt               # Python dependencies
│
├── baml_src/                      # BAML function definitions
│   ├── clients.baml               # LLM client configurations
│   ├── generators.baml            # Code generation config
│   ├── concept_graphs.baml        # Graph generation functions
│   └── guardrail.baml             # Prompt validation functions
│
├── baml_client/                   # Auto-generated BAML client (don't edit)
│
└── app/
    ├── core/
    │   ├── config.py              # Pydantic settings from .env
    │   ├── database.py            # Async PostgreSQL connection pool
    │   ├── dependencies.py        # FastAPI dependency injection
    │   └── websocket_manager.py   # WebSocket connection manager
    │
    ├── routes/
    │   ├── health.py              # Health check endpoints
    │   ├── concept_graphs.py      # Graph CRUD + streaming
    │   ├── conversations.py       # Conversation endpoints
    │   ├── guardrail.py           # Prompt validation
    │   └── websocket.py           # WebSocket handlers
    │
    ├── services/
    │   ├── concept_graph_service.py
    │   ├── conversation_service.py
    │   ├── guardrail_service.py
    │   ├── llm_audit_log_service.py
    │   └── model_pricing_service.py
    │
    ├── repositories/
    │   ├── concept_graph_repository.py
    │   ├── conversation_repository.py
    │   └── age_graph_repository.py  # Apache AGE graph queries
    │
    └── agents/
        └── tools/                 # Agent tool definitions
```

---

## Configuration

### Backend (`backend/learntree.api/appsettings.Development.json`)

```json
{
  "ConnectionStrings": {
    "LearnTreeDb": "Host=localhost;Port=5432;Database=learntree;Username=<user>;Password=<password>"
  },
  "Authentication": {
    "Google": {
      "ClientId": "<google-oauth-client-id>",
      "ClientSecret": "<google-oauth-client-secret>"
    }
  },
  "Jwt": {
    "Secret": "<min-32-char-secret-for-access-tokens>",
    "WebSocketSecret": "<min-32-char-secret-for-websocket-tokens>",
    "Issuer": "LearnTreeAPI",
    "Audience": "LearnTreeClient",
    "AccessTokenExpirationMinutes": "15",
    "WebSocketTokenExpirationSeconds": "30"
  },
  "EmailSettings": {
    "ResendApiKey": "<resend-api-key>"
  },
  "ReverseProxy": {
    "Clusters": {
      "llm-cluster": {
        "Destinations": {
          "llm-service": {
            "Address": "http://localhost:8000"
          }
        }
      }
    }
  }
}
```

### LLM Service (`llm_service/.env`)

```env
# Application
DEBUG=true
HOST=0.0.0.0
PORT=8000

# Database (same as backend)
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=<user>
POSTGRES_PASSWORD=<password>
POSTGRES_DB=learntree

# LLM API Keys
OPENAI_API_KEY=<openai-api-key>
ANTHROPIC_API_KEY=<anthropic-api-key>
TOGETHER_API_KEY=<together-api-key>
```

### HTTPS Certificates for Frontend

The frontend requires HTTPS for cookie authentication. It uses ASP.NET Core dev certificates:

```bash
# Generate certificates (one-time setup)
dotnet dev-certs https --export-path ~/aspnetcore_dev_cert/aspnetcore.pfx --format Pem --password ""
```

Vite reads from `~/aspnetcore_dev_cert/aspnetcore.pem` and `aspnetcore.key`.

---

## Domain Entities

### Core Entities

| Entity | Description |
|--------|-------------|
| `ApplicationUser` | Extends ASP.NET Identity user with `ProfilePictureUrl` |
| `RefreshToken` | JWT refresh tokens with rotation, expiration, revocation |
| `ConceptGraph` | User's knowledge graph with UUID, metadata (UserPrompt, FieldTags) |
| `Conversation` | Chat thread - "root" (graph-level) or "node" (concept-level) |
| `ConversationMessage` | Individual message with Role, Content, SequenceNumber |
| `MessageEmbeddingChunk` | Vector embeddings (1536d) for RAG retrieval |
| `LLMAuditLog` | LLM API call tracking (tokens, cost, correlation) |
| `ModelPricing` | LLM pricing configuration (standard + batch pricing) |

### Key Relationships

- `ConceptGraph` → `ApplicationUser` (cascade delete)
- `Conversation` → `ConceptGraph` (one root per graph, many node conversations)
- `ConversationMessage` → `Conversation` (ordered by SequenceNumber)
- `MessageEmbeddingChunk` → `Conversation` + denormalized `CgNodeId`

---

## Authentication System

### Flow

1. **Login/Register** → Backend issues HTTP-only auth cookie + stores refresh token
2. **Token Storage** → Frontend stores token metadata (not actual token) in localStorage
3. **Proactive Refresh** → Frontend refreshes token 60 seconds before expiry
4. **Reactive Refresh** → On 401, frontend retries after token refresh
5. **Cross-Tab Sync** → BroadcastChannel API syncs logout/login across tabs
6. **WebSocket Auth** → Separate short-lived tokens (30s) for WebSocket connections

### Token Types

| Token | Lifetime | Storage | Purpose |
|-------|----------|---------|---------|
| Access Token | 15 min | HTTP-only cookie | API authentication |
| Refresh Token | 7 days | Database (hashed) | Token renewal |
| WebSocket Token | 30 sec | Query parameter | WebSocket authentication |

### Important Notes

- Frontend **MUST** run on HTTPS (`https://localhost:3000`) for cookies to work
- Backend uses `SameSite=None` for cross-origin cookie support
- Correlation IDs track requests across services

---

## API Integration

### Backend API Client (`frontend/src/lib/api/client.ts`)

```typescript
import { apiClient } from '@/lib/api/client'

// Type-safe GET
const user = await apiClient.get('/api/Authentication/user-info')

// Type-safe POST
const result = await apiClient.post('/api/Authentication/login', {
  email: 'user@example.com',
  password: 'password'
})
```

### LLM Service Client (`frontend/src/lib/llm-service/client.ts`)

```typescript
import { llmClient } from '@/lib/llm-service/client'

// Create concept graph
const graph = await llmClient.post('/api/llm/cgraphs', { prompt: 'Quantum computing' })

// Stream graph initialization
const stream = llmClient.stream('/api/llm/cgraphs/{id}/initialize')
```

### TanStack Query Hooks

```typescript
// Authentication hooks
import { useLogin, useLogout, useRegister } from '@/lib/api/auth'

// User info hook
import { useUserInfo } from '@/lib/api/user'

// Concept graph hooks
import { useConceptGraph, useCreateConceptGraph, useExpandConcept } from '@/lib/llm-service'

// Conversation hooks
import { useInitializeRootConversation, useAddMessageToRootConversation } from '@/lib/llm-service'
```

---

## Routing (TanStack Router)

### File-Based Route Structure

```
routes/
├── __root.tsx         # Root layout (wraps all routes)
├── _app.tsx           # Authenticated layout prefix
├── _auth.tsx          # Auth layout prefix
├── _app.index.tsx     # / (home, requires auth)
├── _app.kg.tsx        # /kg?id=<uuid> (knowledge graph view)
├── _app.dashboard.tsx # /dashboard
├── _auth.login.tsx    # /login
├── _auth.register.tsx # /register
└── ...
```

### Route Naming Convention

- `__root.tsx` - Root layout
- `_prefix.tsx` - Layout route (applies to children with same prefix)
- `_prefix.route.tsx` - Route under prefix (e.g., `_app.kg.tsx` → `/kg`)

### Protected Routes

```typescript
// In _app.tsx layout
export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context }) => {
    if (!context.auth.isAuthenticated) {
      throw redirect({ to: '/login', search: { redirect: window.location.pathname } })
    }
  }
})
```

### Adding a New Route

1. Create file in `src/routes/` (e.g., `_app.settings.tsx`)
2. Use `createFileRoute` with the path
3. Route tree auto-regenerates (check `routeTree.gen.ts`)

```typescript
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/settings')({
  component: SettingsPage
})

function SettingsPage() {
  return <div>Settings</div>
}
```

---

## Styling (Tailwind CSS v4)

### Configuration

- **No `tailwind.config.js`** - Uses CSS-based configuration
- Theme defined in `src/index.css` using `@theme {}` directive
- Color scheme uses `oklch` color space (perceptually uniform)
- PostCSS plugin: `@tailwindcss/postcss`

### Color System

```css
/* Light mode */
--background: oklch(1 0 0);
--foreground: oklch(0.145 0 0);
--primary: oklch(0.205 0 0);

/* Dark mode */
--background: oklch(0.145 0 0);
--foreground: oklch(0.985 0 0);
--primary: oklch(0.922 0 0);
```

### Adding shadcn/ui Components

```bash
npx shadcn@latest add <component-name>
```

Components install to `src/components/ui/` and use `@/` path alias.

---

## LLM Service (BAML)

### BAML Workflow

1. Define functions in `baml_src/*.baml`
2. Run `baml-cli generate` to update `baml_client/`
3. Import generated client in Python code

### Key BAML Functions

```baml
// baml_src/concept_graphs.baml
function GenerateConceptGraph(prompt: string) -> ConceptGraph {
  client "openai/gpt-4o"
  prompt #"..."#
}

function ExpandConcept(context: GraphContext, nodeId: string) -> SubGraph {
  client "anthropic/claude-sonnet-4-20250514"
  prompt #"..."#
}
```

### Using BAML in Code

```python
from baml_client import b

# Sync call
result = b.GenerateConceptGraph("Quantum computing")

# Streaming
for partial in b.stream.ExpandConcept(context, node_id):
    print(partial)
```

---

## Common Workflows

### Adding a New Backend API Endpoint

1. Create DTO in `learntree.application/DTOs/`
2. Add interface method in `learntree.application/Interfaces/`
3. Implement service in `learntree.infrastructure/Services/`
4. Add controller action in `learntree.api/Controllers/`
5. Build backend (generates `swagger.json`)
6. Run `npm run generate:api-types` in frontend
7. Create/update hooks in `frontend/src/lib/api/`

### Adding a New LLM Service Endpoint

1. Create route in `llm_service/app/routes/`
2. Create service in `llm_service/app/services/`
3. Run `python generate_swagger.py`
4. Run `npm run generate:llm-service-types` in frontend
5. Create/update hooks in `frontend/src/lib/llm-service/`

### Database Schema Changes

1. Modify entity in `learntree.domain/Entities/`
2. Update `ApplicationDbContext` if needed
3. Create migration:
   ```bash
   dotnet ef migrations add <MigrationName> \
     --project learntree.infrastructure \
     --startup-project learntree.api
   ```
4. Review generated migration
5. Migration applies automatically on startup (or run `dotnet ef database update`)

### Adding a New BAML Function

1. Define types (classes/enums) in `baml_src/`
2. Define function with client and prompt
3. Run `baml-cli generate`
4. Test with `baml-cli test`
5. Use in service code via `from baml_client import b`

---

## Technical Standards

### Backend (C#)

- Follow Clean Architecture: dependencies flow inward
- Use DTOs for all API input/output (never expose domain entities)
- Return `ActionResult<T>` for type-safe responses
- Use `[Authorize]` attribute for protected endpoints
- Inject services via constructor
- Use async/await throughout
- Log significant operations with correlation IDs

### Frontend (TypeScript)

- Use TanStack Query for server state (not local state for API data)
- Use Zod for runtime validation
- Use React Hook Form for forms
- Prefer hooks over class components
- Use `cn()` utility for Tailwind class merging
- Keep components small and focused
- Use `@/` path alias for imports

### LLM Service (Python)

- Use Pydantic for data validation
- Use async/await for I/O operations
- Run `baml-cli generate` after ANY `.baml` change
- Use dependency injection via FastAPI's `Depends()`
- Keep repository/service separation

### General

- Use correlation IDs across all services
- Never commit secrets (use `.env` files, `appsettings.Development.json`)
- Generate types from OpenAPI specs (don't duplicate)
- Test authentication flows in incognito mode
- Use HTTPS for frontend development

---

## Debugging Guide

### Authentication Issues

1. Check browser DevTools > Application > Cookies
2. Verify `LearnTree.Auth` cookie exists
3. Check backend logs for auth events
4. Verify frontend is using HTTPS
5. Check CORS headers in Network tab
6. Check localStorage for token metadata

### API Issues

1. Check Network tab for request/response
2. Verify correlation ID in request headers
3. Check backend logs with correlation ID
4. Verify Swagger/OpenAPI types are up to date

### WebSocket Issues

1. Verify WebSocket token is being requested
2. Check `?access_token=` query parameter
3. Check WebSocketAuthMiddleware logs
4. Verify WebSocket route is `/ws/*`

### LLM Service Issues

1. Check BAML client is generated (`baml_client/` exists)
2. Verify `.env` has API keys
3. Check FastAPI logs
4. Test BAML functions with `baml-cli test`

---

## Testing

### Backend Tests

```bash
dotnet test                                          # All tests
dotnet test --filter "FullyQualifiedName~Auth"      # Filter by name
```

### Frontend Tests

```bash
npm run test        # Run Vitest
npm run test:ui     # Vitest with UI
```

### LLM Service Tests

```bash
baml-cli test                              # All BAML tests
baml-cli test -i "FunctionName:TestName"  # Specific test
pytest                                     # Python tests
```

### Storybook

```bash
npm run storybook   # Start on port 6006
```

---

## Documentation

| Document | Description |
|----------|-------------|
| `README.md` | Project overview, vision, getting started |
| `docs/PROJECT_VISION.md` | Knowledge graph evolution plan |
| `docs/planning/LEARNTREE_FEATURE_PLANNING.md` | Feature specifications |
| `docs/planning/PHASE_0_IMPLEMENTATION.md` | Foundation implementation guide |
| `docs/CONVERSATIONS.md` | Conversation system design |
| `backend/REFRESH_TOKEN_IMPLEMENTATION.md` | Token refresh implementation |
| `llm_service/CLAUDE.md` | BAML reference guide |

---

## Key Dependencies

### Backend

| Package | Purpose |
|---------|---------|
| Entity Framework Core 9.0 | ORM |
| Npgsql 9.0 | PostgreSQL provider |
| Pgvector.EntityFrameworkCore | Vector embeddings |
| Microsoft.AspNetCore.Identity | User authentication |
| System.IdentityModel.Tokens.Jwt | JWT handling |
| Yarp.ReverseProxy | Reverse proxy to LLM service |
| Resend | Email sending |

### Frontend

| Package | Purpose |
|---------|---------|
| React 19 | UI framework |
| TanStack Router | File-based routing |
| TanStack Query | Server state management |
| Tailwind CSS 4 | Styling |
| shadcn/ui | UI components |
| react-force-graph-2d | Graph visualization |
| react-resizable-panels | Resizable layouts |
| Zod 4 | Schema validation |
| React Hook Form | Form handling |

### LLM Service

| Package | Purpose |
|---------|---------|
| FastAPI | Web framework |
| Pydantic | Data validation |
| BAML | LLM function orchestration |
| asyncpg | Async PostgreSQL |
| uvicorn | ASGI server |
