# LearnTree LLM Service

FastAPI-based service for LLM operations in LearnTree AI.

## BAML DSL

The project uses a domain specific language for prompting and interfacing with LLMs, documentation about this can be found in the baml_reference directory

## Important: Database Management

⚠️ **This service does NOT create or manage database tables!** ⚠️

All database schema is managed by EF Core migrations in the ASP.NET Core backend (`/backend`). This FastAPI service only reads and writes to the existing database.

### Database Workflow

1. **Create/modify entities** in the backend (`learntree.domain` or `learntree.infrastructure`)
2. **Run EF Core migration** in the backend:
   ```bash
   cd backend
   dotnet ef migrations add YourMigrationName --project learntree.infrastructure --startup-project learntree.api
   dotnet ef database update --project learntree.infrastructure --startup-project learntree.api
   ```
3. **Generate Python models** in this service:
   ```bash
   cd llm_service
   python generate_models.py
   ```

This ensures both services stay in sync with the same database schema.

## Setup

### Prerequisites

- Python 3.10+
- [UV](https://docs.astral.sh/uv/) - Fast Python package installer

**Installing UV:**
```bash
# macOS/Linux
curl -LsSf https://astral.sh/uv/install.sh | sh

# Or with Homebrew
brew install uv
```

### 1. Create Virtual Environment

```bash
cd llm_service
uv venv
```

### 2. Activate Virtual Environment

```bash
# macOS/Linux
source .venv/bin/activate

# Windows
.venv\Scripts\activate
```

### 3. Install Dependencies

```bash
uv pip install -r pyproject.toml
```

## Managing Dependencies

Dependencies are defined in `pyproject.toml` under the `dependencies` array.

### Adding a New Package

1. Add the package to `pyproject.toml`:
```toml
dependencies = [
    "fastapi==0.119.0",
    "new-package==1.0.0",  # Add with pinned version
]
```

2. Install updated dependencies:
```bash
uv pip install -r pyproject.toml
```

### Upgrading a Package

1. Update the version in `pyproject.toml`
2. Run `uv pip install -r pyproject.toml`

### Useful UV Commands

```bash
uv pip list              # List installed packages
uv pip show <package>    # Show package details
uv pip freeze            # Output installed packages in requirements format
```

### 4. Configure Environment Variables
```bash
cp .env.example .env
# Edit .env with your PostgreSQL credentials
# IMPORTANT: Use the SAME database as your ASP.NET Core backend (default: learntree)
```

### 5. Generate SQLAlchemy Models

```bash
python generate_models.py
```

This creates `app/models/generated.py` with Python models matching your EF Core entities.

### 6. Run the Service

```bash
python main.py
```

Or with uvicorn directly:
```bash
uvicorn main:app --reload --port 8000
```

## API Documentation

Once running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Project Structure

```
llm_service/
├── main.py                 # Application entry point
├── generate_models.py      # Script to generate SQLAlchemy models from database
├── app/
│   ├── core/              # Core functionality
│   │   ├── config.py      # Configuration management
│   │   └── database.py    # Database setup
│   ├── models/            # SQLAlchemy models
│   │   ├── __init__.py
│   │   └── generated.py   # Auto-generated from EF Core database
│   ├── schemas/           # Pydantic schemas (DTOs)
│   │   └── conversation.py
│   └── routes/            # API routes
│       ├── health.py
│       └── llm.py
├── requirements.txt
├── .env.example
└── README.md
```

## Available Endpoints

### Health Check
- `GET /api/health` - Basic health check
- `GET /api/health/db` - Database connection check

### LLM Operations (Examples)
- `POST /api/llm/chat` - Send a chat message and get LLM response
  - Request: `{ message, user_id, conversation_id?, temperature?, max_tokens? }`
  - Response: `{ message, response, user_id, user_email }`

- `GET /api/llm/user-info` - Get current user info from AspNetUsers table
  - Uses `X-User-Id` header added by YARP interceptor
  - Response: `{ user_id, username, email, header_email }`

## Integration with ASP.NET Core

This service is designed to be accessed through the ASP.NET Core backend via YARP reverse proxy.
Requests from the frontend should go through: `https://localhost:3000` → `http://localhost:5000/api/llm/*` → `http://localhost:8000/api/llm/*`

---

## Extended Documentation

### Quick Start

**Prerequisites**: Python 3.10+, UV, PostgreSQL 14+, .NET 9.0 SDK, Node.js 18+

⚠️ The LLM service shares the SAME database (`learntree`) as the ASP.NET Core backend. Database schema is managed exclusively by EF Core migrations.

**Setup Steps**:
1. Ensure `learntree` database exists (created by backend on first run)
2. Create virtual environment: `cd llm_service && uv venv && source .venv/bin/activate`
3. Install dependencies: `uv pip install -r pyproject.toml`
4. Configure `.env` with database credentials (must match backend)
5. Generate Python models: `python generate_models.py`
6. Start service: `python main.py` (runs on port 8000)
7. Verify integration: `curl http://localhost:8000/api/health`

**Running All Services**:
- FastAPI: `cd llm_service && source .venv/bin/activate && python main.py`
- ASP.NET Core: `cd backend/learntree.api && dotnet run`
- Frontend: `cd frontend && npm run dev`

### Architecture Overview

**Request Flow**:
```
Frontend (HTTPS :3000) → ASP.NET Core (:5000) → YARP Interceptor → FastAPI (:8000) → PostgreSQL
```

**Key Design Decisions**:
- **Shared Database**: Both services use the same PostgreSQL database (`learntree`)
- **EF Core as Source of Truth**: All schema changes via EF Core migrations (never create tables in FastAPI)
- **Auto-Generated Models**: Python SQLAlchemy models generated from database using `sqlacodegen`
- **YARP Proxy Integration**: All LLM requests proxied through ASP.NET Core for authentication/authorization
- **User Context Injection**: YARP interceptor adds `X-User-Id` and `X-User-Email` headers from JWT claims

**YARP Interceptor Features**:
- Logs all LLM requests with method, path, and user ID
- Extracts user identity from JWT claims (no user impersonation possible)
- Adds authentication headers to FastAPI requests
- Can be extended for rate limiting, request validation, or response transformation

### Database Model Synchronization

**Workflow for Schema Changes**:
1. **Backend**: Create/modify entities in `learntree.domain` or `learntree.infrastructure`
2. **Backend**: Add entity to `ApplicationDbContext` with relationships
3. **Backend**: Create migration: `dotnet ef migrations add <Name> --project learntree.infrastructure --startup-project learntree.api`
4. **Backend**: Apply migration: `dotnet ef database update --project learntree.infrastructure --startup-project learntree.api`
5. **FastAPI**: Generate Python models: `cd llm_service && python generate_models.py`
6. **FastAPI**: Import and use generated models in routes

**When to Regenerate Models**:
- ✅ Add/remove tables or columns
- ✅ Modify column types or constraints
- ✅ Change relationships or foreign keys
- ❌ Data changes (INSERT/UPDATE/DELETE)
- ❌ Index-only changes

**Important Notes**:
- Generated models preserve EF Core naming conventions (PascalCase)
- DO NOT edit `app/models/generated.py` manually (it will be overwritten)
- Version control `generated.py` for team consistency
- Relationships are auto-detected from foreign keys

### Frontend Integration

**API Client Setup** (`frontend/src/lib/api/llm.ts`):
```typescript
import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from './client'

// Send chat message
export function useSendMessage() {
  return useMutation({
    mutationFn: async (request: ChatRequest) => {
      return await api<ChatResponse>('/api/llm/chat', {
        method: 'POST',
        body: request
      })
    }
  })
}

// List conversations
export function useConversations(userId: string) {
  return useQuery({
    queryKey: ['conversations', userId],
    queryFn: async () => {
      return await api<Conversation[]>(`/api/llm/conversations?user_id=${userId}`)
    }
  })
}
```

**Authentication**: All requests use `credentials: 'include'` for cookie-based auth. YARP interceptor handles user authentication.

### Security Considerations

1. **Authentication Required**: All LLM endpoints require JWT authentication
2. **User Context**: User ID extracted from JWT claims (server-side, tamper-proof)
3. **Network Isolation**: FastAPI should not be publicly exposed (only via proxy)
4. **CORS**: Configured for `https://localhost:3000` with credentials
5. **Request Logging**: All LLM requests logged with user context

### Common Workflows

**Adding New LLM Endpoint**:
1. Create Pydantic schemas in `app/schemas/`
2. Add route in `app/routes/llm.py`
3. Import generated models as needed
4. Test via Swagger UI at `http://localhost:8000/docs`

**Extending YARP Interceptor** (`backend/learntree.api/Proxy/LlmRequestTransformer.cs`):
```csharp
// Add rate limiting
context.AddRequestTransform(async transformContext => {
    var userId = transformContext.HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);
    if (await _rateLimiter.IsRateLimitExceeded(userId)) {
        transformContext.HttpContext.Response.StatusCode = 429;
        return;
    }
});
```

### Troubleshooting

| Issue | Solution |
|-------|----------|
| Database connection error | Verify PostgreSQL running, check `.env` credentials match backend |
| Models not found | Run `python generate_models.py` to generate SQLAlchemy models |
| YARP 404 errors | Verify FastAPI on port 8000, check `appsettings.json` proxy config |
| CORS errors | Ensure frontend on `https://localhost:3000`, use `credentials: 'include'` |
| Headers not received | Check user authenticated, verify JWT claims contain NameIdentifier |

### Production Deployment

**Pre-Deployment Checklist**:
- Set `DEBUG=False` in `.env`
- Use production database credentials
- Apply all EF Core migrations
- Regenerate models: `python generate_models.py`
- Enable HTTPS for FastAPI
- Configure centralized logging (ELK, Seq)
- Add health check monitoring
- Implement rate limiting
- Configure load balancing (YARP supports multiple destinations)

**Automated Deployment Script**:
```bash
# Apply migrations and generate models
cd backend && dotnet ef database update --project learntree.infrastructure --startup-project learntree.api
cd ../llm_service && source .venv/bin/activate && python generate_models.py
python main.py
```

### API Documentation

- **Swagger UI**: http://localhost:8000/docs (interactive API testing)
- **ReDoc**: http://localhost:8000/redoc (alternative documentation view)

### Key Limitations

**What this service does NOT do**:
- ❌ Create or manage database schema (handled by EF Core)
- ❌ Handle user authentication (handled by ASP.NET Core)
- ❌ Serve frontend directly (proxied through ASP.NET Core)

**What this service DOES**:
- ✅ Process LLM requests with async, high-performance endpoints
- ✅ Read/write to existing database tables
- ✅ Access authenticated user context from YARP headers
- ✅ Provide OpenAPI/Swagger documentation
